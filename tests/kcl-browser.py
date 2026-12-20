"""Run on the built handbook with Playwright/Chromium. Serve only local assets."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
dist = root/'dist'
if (dist/'client/index.html').exists():
    dist = dist/'client'
out = root/'build/kcl-mobile'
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
    def capture(name, selector):
        target = loc(selector).first
        target.evaluate("e=>e.scrollIntoView({block:'start'})")
        page.evaluate("() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), name
        assert loc('.kp-panel').evaluate("""e=>[...e.querySelectorAll('button,select,input')].every(el=>{
            const b=el.getBoundingClientRect()
            return b.width>=44 && b.height>=44 && b.left>=0 && b.right<=innerWidth
        })"""),name
        page.screenshot(path=out/(name+'.png'))

    page.goto(site+'#icu/salt-k-deficit')
    main = loc('[data-calc=salt-k-deficit]')
    form = loc('.kp-form')
    result = loc('.kp-result')
    main.locator('[name=k]').fill('2,5')
    main.locator('[name=target]').fill('4')
    main.locator('[name=shift]').select_option('no')
    main.locator('[type=submit]').tap()
    expect(loc('.il-output>.il-answer')).to_contain_text('500')
    expect(loc('.kp-panel [role=alert]')).to_contain_text('đánh giá khẩn')
    expect(result).to_have_count(0)
    expect(form).to_have_count(0)
    capture('urgent','.il-output')
    loc('.kp-options button').last.tap()
    expect(result).to_contain_text('Mở 2 ống')
    expect(result).to_contain_text('14,925 mL')
    expect(result).to_contain_text('4 giờ')
    expect(result).to_contain_text('125 mL/giờ')
    capture('demo','.kp-result')
    loc('.kp-options button').first.tap()
    expect(form.locator('[name=dose]')).to_have_value('')
    main.locator('[name=k]').fill('2,9')
    expect(loc('.kp-panel')).to_have_count(0)
    main.locator('[type=submit]').tap()
    expect(form).to_be_visible()
    expect(form.locator('[name=dose]')).to_have_value('')
    expect(result).to_have_count(0)
    def set_input(key,value):
        form.locator('[name='+key+']').fill(value)
    def choose(key,option):
        form.locator('[name='+key+']').select_option(option)
    def submit():
        form.locator('[type=submit]').tap()
    choose('line','peripheral')
    set_input('dose','20')
    set_input('volume','500')
    set_input('rate','5')
    choose('other','no')
    submit()
    expect(result).to_contain_text('485,075 mL')
    expect(result).to_contain_text('4,925 mL')
    for w,h in ((320,690),(390,844),(430,920),(921,820),(1280,960)):
        page.set_viewport_size({'width':w,'height':h})
        capture('form-'+str(w),'.kp-form')
        capture('result-'+str(w),'.kp-result')
    page.set_viewport_size({'width':390,'height':844})
    result.locator('summary').tap()
    expect(result.locator('.il-explain')).to_contain_text('20 ÷ 1,34')
    set_input('volume','499,99')
    expect(result).to_have_count(0)
    submit()
    expect(loc('.kp-out')).to_contain_text('40 mEq/L')
    expect(result).to_have_count(0)
    set_input('volume','500')
    choose('other','yes')
    set_input('overlap','5,5')
    set_input('otherK','22')
    submit()
    expect(loc('.kp-out')).to_contain_text('10 mEq/giờ')
    expect(result).to_have_count(0)
    capture('overlap','.kp-form [name=otherK]')
    choose('other','no')
    choose('unit','count')
    set_input('count','3')
    choose('method','add')
    set_input('saline','1000')
    set_input('rate','10')
    submit()
    expect(result).to_contain_text('40,2 mEq')
    expect(result).to_contain_text('1030 mL')
    expect(result).to_contain_text('256,219 mL/giờ')
    capture('add','.kp-result')
    choose('product','k149')
    expect(form.locator('[name=count]')).to_have_value('')
    set_input('size','5')
    set_input('count','3')
    choose('by','hours')
    set_input('hours','4')
    submit()
    expect(result).to_contain_text('30 mEq')
    expect(result).to_contain_text('1015 mL')
    expect(page).to_have_url(site+'#icu/salt-k-deficit')
    main.locator('.il-link').tap()
    expect(loc('.kp-panel')).to_have_count(0)
    main.locator('.il-example').tap()
    expect(form.locator('[name=dose]')).to_have_value('')
    main.locator('.il-link').tap()
    main.locator('[name=k]').fill('2.5')
    main.locator('[name=target]').fill('4')
    main.locator('[name=shift]').select_option('possible')
    main.locator('[type=submit]').tap()
    expect(loc('.il-output [role=alert]')).to_contain_text('dịch chuyển')
    expect(loc('.kp-panel')).to_have_count(0)
    assert not errors, errors
    print('KCl deficit, separate example, preparation, warnings, reset and 5 viewports passed.')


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
