"""Run on the built handbook with Playwright/Chromium. Serve only local assets."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
dist = root/'dist'
if (dist/'client/index.html').exists():
    dist = dist/'client'
out = root/'build/mobile-after'
out.mkdir(parents=True, exist_ok=True)
site = 'https://pharmatest.invalid/'
html = (dist/'index.html').read_bytes()
errors = []


def serve(route):
    url = route.request.url
    if url == site:
        route.fulfill(content_type='text/html; charset=utf-8', body=html)
    elif url == site+'api/pins':
        route.fulfill(status=401, content_type='application/json', body='{}')
    else:
        errors.append(url)
        route.abort()


def check(page):
    loc = page.locator

    def frame():
        page.evaluate("() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")

    def capture(name, selector=None):
        if selector:
            loc(selector).first.evaluate("e=>e.scrollIntoView({block:'start'})")
        frame()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), name
        page.screenshot(path=out/(name+'.png'))

    def lesson(slug):
        page.goto(site+'#icu/so-tay/'+slug)
        expect(loc('.guide-row.is-open button[data-reading]')).to_have_attribute('data-reading', slug.replace('/','-'))
        frame()

    def tool_back(path):
        tool = loc('.guide-action').first
        tool.evaluate("e=>e.scrollIntoView({block:'center'})")
        frame()
        y = tool.bounding_box()['y']
        tool.tap()
        expect(page).to_have_url(site+'#icu/'+path)
        page.go_back()
        expect(tool).to_be_visible()
        frame()
        assert abs(tool.bounding_box()['y']-y)<2, (path, tool.bounding_box()['y'], y)

    def jump(button, target):
        loc(button).tap()
        frame()
        dest = loc(target).first
        expect(dest).to_be_focused()
        assert dest.evaluate("""e=>{
            const b=e.getBoundingClientRect()
            return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+5))
        }"""), target

    page.goto(site+'#icu')
    expect(loc('.guide-heading')).to_be_visible()
    capture('home')
    lesson('ihd')
    capture('ihd')
    jump('.guide-table-link','.guide-tables')
    table = loc('.quick-reference details').first
    table.locator('summary').tap()
    search = table.locator('input')
    expect(search).to_be_visible()
    frame()
    print('IHD first page height', table.bounding_box()['height'])
    rows = table.locator('.guide-record')
    expect(rows).to_have_count(4)
    capture('drug-table','.quick-reference summary')
    table.locator('[aria-label="Trang sau"]').last.tap()
    expect(table.locator('.guide-pages span').first).to_have_text('5–8 / 34')
    expect(table.locator('.guide-page')).to_be_focused()
    search.fill('Loremipsum')
    expect(rows).to_have_count(0)
    expect(table.locator('[role=status]')).to_contain_text('Không có dòng phù hợp')
    table.locator('[aria-label="Xóa bộ lọc"]').tap()
    expect(search).to_be_focused()
    expect(table.locator('.guide-pages span').first).to_have_text('1–4 / 34')
    search.fill('vancomycin')
    expect(rows).to_have_count(1)
    expect(rows.first.locator('strong')).to_have_text('Vancomycin')
    expect(table.locator('.guide-scope')).to_be_visible()
    capture('vancomycin-ihd','.quick-reference summary')
    jump('.guide-case-link','section:has(> .guide-case)')
    choice = loc('.guide-choice button').last
    choice.tap()
    loc('.case-context summary').tap()
    tool_back('sp-ihd')
    expect(choice).to_have_attribute('aria-pressed','true')
    expect(loc('.case-context[open]')).to_be_visible()
    expect(search).to_have_value('vancomycin')
    assert 'vancomycin' not in page.url
    capture('back')
    jump('.guide-table-link','.guide-tables')
    table.locator('.guide-close').tap()
    expect(table.locator('summary')).to_be_focused()
    expect(search).to_have_count(0)

    lesson('tdm/vancomycin')
    jump('.guide-case-link','section:has(> .guide-case)')
    capture('vanco')
    capture('vanco-auc','.case-steps li:nth-child(3)')
    capture('vanco-dose','.case-answer')
    expect(loc('.case-steps .guide-quantity').filter(has_text='18 mg/L').first).to_be_visible()
    lesson('crrt')
    jump('.guide-table-link','.guide-lookup')
    capture('crrt-table')
    lookup = loc('.guide-lookup')
    look = lookup.locator('input')
    look.fill('vancomycin')
    expect(lookup.locator('tbody tr')).to_have_count(2)
    expect(lookup.locator('.kind-nonfilter')).to_have_count(1)
    capture('crrt-vancomycin','.guide-lookup')
    look.fill('meropenem')
    lookup.locator('summary').tap()
    jump('.guide-case-link','section:has(> .guide-case)')
    choices = loc('.guide-choice')
    for i in (0,1):
        choices.nth(i).locator('button').last.tap()
    total = loc('.guide-case .guide-sum')
    before = total.inner_text()
    capture('crrt-choice','.guide-choice')
    tool_back('crrt')
    for i in (0,1):
        expect(choices.nth(i).locator('button').last).to_have_attribute('aria-pressed','true')
    assert total.inner_text()==before
    expect(look).to_have_value('meropenem')
    expect(lookup.locator('details[open]')).to_have_count(1)
    lookup.locator('[aria-label="Xóa bộ lọc"]').tap()
    lookup.locator('[aria-label="Trang sau"]').first.tap()
    tool_back('crrt')
    expect(lookup.locator('.guide-pages span').first).to_have_text('5–8 / 52')
    loc('.guide-nav button').last.tap()
    expect(loc('.guide-row.is-open')).to_have_count(0)
    expect(loc('[data-reading=crrt]')).to_be_focused()

    lesson('hepatic-monitoring')
    jump('.guide-table-link','.guide-tables')
    table.locator('summary').tap()
    search.fill('levetiracetam')
    expect(table.locator('.guide-match')).to_be_visible()
    table.locator('.guide-match').tap()
    expect(table.locator('.guide-records').first).to_be_focused()
    expect(rows.first).to_contain_text('Levetiracetam',ignore_case=True)
    capture('liver-filter')
    assert rows.first.bounding_box()['y']<page.viewport_size['height']/2
    for width,height in [(320,640),(360,800),(390,844),(430,932),(844,390),(1280,900)]:
        page.set_viewport_size({'width':width,'height':height})
        lesson('hepatic-monitoring')
        jump('.guide-case-link','section:has(> .guide-case)')
        capture(f'liver-{width}')
        y = choices.bounding_box()['y']
        choice.tap()
        frame()
        assert abs(choices.bounding_box()['y']-y)<1, width
        capture(f'liver-alt-{width}')
        lesson('crrt')
        jump('.guide-table-link','.guide-lookup')
        look.fill('piper')
        capture(f'piper-{width}', '.guide-lookup')
        expect(lookup.locator('tbody th')).to_have_text('Piperacillin')
        lesson('tdm/beta-lactam')
        jump('.guide-case-link','section:has(> .guide-case)')
        capture(f'beta-{width}')
        assert loc('.guide-row.is-open').evaluate("""root=>
            [...root.querySelectorAll('button,input,summary,a')].every(el=>{
                const b=el.getBoundingClientRect()
                return !b.width || Math.min(b.height,b.width)>=44
            })"""),width
        print('Passed',width,height)
    assert not errors, errors


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    ctx = browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
                              offline=True,reduced_motion='reduce',service_workers='block')
    ctx.route('**/*',serve)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        check(page)
    except BaseException:
        print(page.url,errors)
        page.screenshot(path=out/'failed.png')
        raise
    finally:
        browser.close()
