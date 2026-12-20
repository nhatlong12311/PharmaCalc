"""Exercise the compiled adult electrolyte panels in Chromium with no external requests."""
from pathlib import Path
from shutil import which
import re

from playwright.sync_api import expect, sync_playwright


root = Path(__file__).resolve().parents[1]
dist = root/'dist'
if (dist/'client/index.html').exists():
    dist = dist/'client'
out = root/'build/electrolyte-mobile'
out.mkdir(parents=True, exist_ok=True)
site = 'https://pharmatest.invalid/'
html = (dist/'index.html').read_bytes()
errors = []
# Expected rates derived from final volumes and durations, independently of the JS calculation.
example_rates = {
    'mg': 100/4, 'mg15': 500/24, 'mg10': 500/24, 'glu': 100*60/20, 'continuous': 250/4, 'chloride': 5*60/15,
    'kp': 250/4, 'nap': 250/6, 'bicarb': 500/6, 'saline': 150*60/20, 'fluid': 500/5,
}


def serve(route):
    url = route.request.url
    if url == site:
        route.fulfill(content_type='text/html; charset=utf-8', body=html)
    elif url == site+'api/pins':
        route.fulfill(status=401, content_type='application/json', body='{}')
    else:
        errors.append(url)
        route.abort()


def check_layout(box, name):
    issues = box.evaluate("""root => {
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow');
        for (const el of [root, ...root.querySelectorAll('*')]) {
            const b = el.getBoundingClientRect();
            if (!b.width || !b.height || !(el instanceof HTMLElement)) continue;
            const label = el.name || el.className || el.tagName;
            if (b.left < -1 || b.right > innerWidth + 1) problems.push(['edge',label,b.left,b.right]);
            if (!el.matches('input,select,option') && el.clientWidth && el.scrollWidth > el.clientWidth+1)
                problems.push(['overflow',label,el.clientWidth,el.scrollWidth]);
            if (el.matches('button,summary,select,input') && Math.min(b.width,b.height)<43.99)
                problems.push(['target',label,b.width,b.height]);
        }
        return problems;
    }""")
    assert not issues, (name, issues)


def capture(page, target, name):
    target.evaluate("el => el.scrollIntoView({block:'start'})")
    page.screenshot(path=out/(name+'.png'))


def check_hub(page, width):
    page.goto(site+'#icu/electro')
    hub = page.locator('details.iv-hub')
    if hub.get_attribute('open') is None:
        hub.locator(':scope > summary').tap()
    select = hub.locator('select[name=ivKind]')
    expect(select).to_be_visible()
    demo = hub.locator('.iv-demo')
    entry = hub.locator('.iv-entry')
    result = hub.locator('.iv-result')
    form = hub.locator('.iv-form')
    encountered = set()
    for kind, rate in example_rates.items():
        select.select_option(kind)
        expect(select).to_have_value(kind)
        demo.tap()
        expect(result).to_be_visible()
        expect(result).to_contain_text('mL/giờ')
        value = result.inner_text()
        flow = result.locator('.iv-flow').inner_text()
        displayed = re.search(r'([\d,]+)\s*mL/giờ', flow)
        assert displayed and abs(float(displayed[1].replace(',','.'))-rate)<0.01, (kind,flow,rate)
        assert not any(token in value for token in ('undefined', 'NaN', 'Infinity', '[object Object]')), kind
        assert value not in encountered, 'Previous result persisted after selecting '+kind
        encountered.add(value)
        check_layout(hub, (width,kind,'example'))
        if width == 390 or kind == 'kp':
            capture(page, result, f'{kind}-{width}')
        if width == 320:
            result.locator('.il-explain summary').tap()
            hub.locator('.iv-sources summary').tap()
            expect(hub.locator('.iv-sources p').first).to_be_visible()
            check_layout(hub, (width,kind,'details'))
        entry.tap()
        expect(result).to_have_count(0)
        expect(form).to_be_visible()
        check_layout(hub, (width,kind,'entry'))
    select.select_option('kcl')
    expect(result).to_have_count(0)
    expect(hub.locator('.kp-panel')).to_be_visible()
    check_layout(hub, (width,'kcl'))
    expect(page).to_have_url(site+'#icu/electro')


def check_routes(page, width):
    hub = page.locator('details.iv-hub')
    pick = hub.locator('select[name=ivKind]')
    form = hub.locator('.iv-form')
    result = hub.locator('.iv-result')
    error = hub.locator('.iv-error')

    def select(name, option):
        form.locator(f'select[name={name}]').select_option(option)

    def fill(name, value):
        form.locator(f'input[name={name}]').fill(value)

    def magnesium(line):
        pick.select_option('mg')
        hub.locator('.iv-entry').tap()
        select('line',line)
        select('size','2')
        select('renal','normal')
        fill('dose','4')
        select('fluid','ns')
        fill('volume','50')
        fill('hours','4')
        form.locator('[type=submit]').tap()

    magnesium('peripheral')
    expect(error).to_be_visible()
    expect(error).to_contain_text('50 mg/mL')
    expect(result).to_have_count(0)
    check_layout(hub,(width,'peripheral rejection'))
    magnesium('central')
    expect(result).to_contain_text('12,5 mL/giờ')
    expect(result).to_contain_text('4 ống')
    expect(error).to_have_count(0)
    check_layout(hub,(width,'central'))
    if width == 390:
        capture(page,result,'central-mg')
    fill('hours','1')
    expect(result).to_have_count(0)
    form.locator('[type=submit]').tap()
    expect(error).to_be_visible()
    expect(error).to_contain_text('2 g MgSO₄/giờ')
    expect(result).to_have_count(0)
    pick.select_option('chloride')
    hub.locator('.iv-entry').tap()
    expect(error).to_have_count(0)
    select('line','peripheral')
    expect(hub.locator('.iv-route-warning')).to_be_visible()
    expect(form.locator('[type=submit]')).to_be_disabled()
    expect(result).to_have_count(0)
    check_layout(hub,(width,'chloride warning'))
    if width == 390:
        pick.select_option('mg15')
        select('line','peripheral')
        select('size','10')
        select('renal','severe')
        select('indication','routine')
        fill('prior','0')
        fill('dose','1,5')
        select('fluid','ns')
        fill('volume','500')
        fill('hours','24')
        form.locator('[type=submit]').tap()
        expect(error).to_contain_text('chống chỉ định')
        select('renal','normal')
        form.locator('[type=submit]').tap()
        expect(result).to_contain_text('6,08 mmol')
        pick.select_option('bicarb')
        hub.locator('.iv-entry').tap()
        select('line','peripheral')
        select('stock','full')
        expect(hub.locator('.iv-route-warning')).to_be_visible()
        expect(result).to_have_count(0)
        select('stock','dilute')
        expect(hub.locator('.iv-route-warning')).to_have_count(0)
        select('size','50')
        fill('weight','70')
        fill('hours','6')
        form.locator('[type=submit]').tap()
        expect(result).to_contain_text('425 mL')
        expect(result).to_contain_text('75 mL')
        pick.select_option('saline')
        hub.locator('.iv-entry').tap()
        expect(result).to_have_count(0)
        select('line','central')
        select('protocol','us')
        form.locator('[type=submit]').tap()
        expect(result).to_contain_text('600 mL/giờ')
        select('protocol','eu')
        expect(result).to_have_count(0)
        form.locator('[type=submit]').tap()
        expect(result).to_contain_text('450 mL/giờ')
    expect(page).to_have_url(site+'#icu/electro')


def check_tools(page, width):
    tools = ['mgso4-conversion','bicarbonate-gap']
    if width in [320,390]:
        tools.extend(['potassium-phosphate','calcium-albumin','calcium-salts','phosphate-bech',
                      'salt-na-fluid','salt-na-deficit','salt-na-glucose','salt-na-water'])
    for slug in tools:
        page.goto(site+'#icu/'+slug)
        main = page.locator(f'form[data-calc="{slug}"]')
        if slug == 'calcium-salts':
            main.locator('[name=salt]').select_option('chloride')
            main.locator('[name=grams]').fill('0,5')
            main.locator('[type=submit]').tap()
        elif slug == 'phosphate-bech':
            main.locator('[name=kg]').fill('70')
            main.locator('[name=unit]').select_option('mg')
            main.locator('[name=p]').fill('1,2')
            main.locator('[type=submit]').tap()
        else:
            main.locator('.il-example').tap()
        box = page.locator('.iv-prep')
        expect(box).to_be_visible()
        check_layout(box, (width,slug,'linked'))
        if slug == 'mgso4-conversion':
            dose = box.locator('input[name=dose]')
            expect(dose).to_have_value('')
            box.locator('.iv-fill').tap()
            expect(dose).to_have_value('4')
            box.locator('.iv-clear').tap()
            expect(dose).to_have_value('')
        elif slug in ['potassium-phosphate','calcium-salts']:
            dose = box.locator('[name=dose]')
            expect(dose).to_have_value('')
            box.locator('.iv-fill').tap()
            expect(dose).to_have_value('22,4' if slug == 'potassium-phosphate' else '0,5')
            if slug == 'potassium-phosphate':
                main.locator('[name=potassium]').select_option('high')
                main.locator('[name=checked]').check()
                main.locator('[type=submit]').tap()
                page.get_by_text('Xem riêng cách pha natri phosphat').tap()
                expect(box.locator('[name=dose]')).to_have_value('')
                expect(box.locator('.iv-fill')).to_have_count(0)
                check_layout(box, (width,slug,'alternate'))
            else:
                expect(box.locator('[name=ivKind]')).to_have_value('chloride')
        else:
            expect(box.locator('.iv-fill')).to_have_count(0)
            if slug == 'salt-na-fluid':
                expect(box.locator('[name=ivKind]')).to_have_value('saline')
                expect(box.locator('[name=protocol]')).to_have_value('')
        main.locator('.il-link').tap()
        expect(box).to_have_count(0)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    try:
        for width, height in ((320,690),(390,844),(430,932),(1280,900)):
            ctx = browser.new_context(viewport={'width':width,'height':height},is_mobile=width<800,
                                      has_touch=True,offline=True,reduced_motion='reduce',service_workers='block')
            ctx.route('**/*',serve)
            page = ctx.new_page()
            page.set_default_timeout(5000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            try:
                check_hub(page,width)
                check_routes(page,width)
                check_tools(page,width)
                assert not errors, errors
                print(f'Passed {width} × {height}',flush=True)
            except BaseException:
                print(page.url,errors)
                page.screenshot(path=out/f'failed-{width}.png')
                raise
            finally:
                ctx.close()
    finally:
        browser.close()
