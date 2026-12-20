"""Run on built PharmaCalc with Playwright/Chromium. All requests are intercepted locally."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
out = root/'build/icu26'
out.mkdir(parents=True, exist_ok=True)
dist = root/'dist'
if (dist/'client/index.html').exists():
    dist = dist/'client'
site = 'https://pharmatest.invalid/'
pack = (dist/'ibcc.bin').read_bytes()
pack_url = site+'ibcc.bin?v='+sha256(pack).hexdigest()
html = (dist/'index.html').read_bytes()
requests, errors = [], []


def serve(route):
    url = route.request.url
    requests.append(url)
    if url == site:
        route.fulfill(content_type='text/html; charset=utf-8', body=html)
    elif url == site+'api/pins':
        route.fulfill(status=401,content_type='application/json',body='{}')
    elif url == pack_url:
        route.fulfill(content_type='application/octet-stream',body=pack)
    else:
        errors.append(url)
        route.abort()


def check(page):
    loc=page.locator
    page.goto(site+'#icu')
    page.tap('.guide-tabs button:nth-child(3)')
    expect(loc('.ib-groups button')).to_have_count(14)
    for w,h in [(320,640),(390,844),(768,970),(1200,870)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        page.screenshot(path=out/f'ibcc{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    loc('.ib-suggestions button').filter(has_text='Tăng kali').tap()
    expect(loc('[data-topic]').first).to_have_attribute('data-topic','140')
    expect(loc('.ib-match mark').first).to_be_visible()
    page.tap('.ib-caption button')
    loc('.ib-groups button').filter(has_text='Hô hấp').tap()
    loc('.ib-scope select').nth(1).select_option(label='Bệnh đường thở')
    expect(loc('[data-topic]')).to_have_count(10)
    page.screenshot(path=out/'filtered.png')
    loc('.ib-filters input').fill('dka')
    expect(loc('[data-topic]')).to_have_count(0)
    loc('.ib-empty button').first.tap()
    expect(loc('button[data-topic="47"]').first).to_be_visible()
    page.tap('.ib-caption button')
    loc('.ib-groups button').filter(has_text='Nội tiết').tap()
    expect(loc('.ib-results button[data-topic]')).to_have_count(7)
    search=loc('.ib-filters input')
    search.fill('dka')
    expect(loc('button[data-topic="47"]').first).to_be_visible()
    assert pack_url not in requests,requests
    loc('button[data-topic="47"]').first.tap()
    expect(loc('.ib-section').first).to_be_visible(timeout=18000)
    expect(page).to_have_url(site+'#icu/ibcc/47')
    assert requests.count(pack_url)==1
    page.screenshot(path=out/'article.png')
    assert loc('.ib-chapter-top .ib-source').get_attribute('href')=='https://emcrit.org/ibcc/dka/'
    expect(loc('.ib-compare, .ib-prose details')).to_have_count(0)
    expect(loc('.ib-chapter-top .ib-warning')).to_be_visible()
    assert loc('.ib-section').count()>5
    page.tap('.ib-outline-trigger')
    expect(loc('.ib-outline [data-heading]')).to_have_count(15)
    loc('.ib-reader-tools input').fill('nguyen nhan')
    expect(loc('[data-heading="3"] mark').first).to_be_visible()
    page.screenshot(path=out/'outline.png')
    page.tap('[data-heading="3"]')
    page.wait_for_timeout(200)
    target=loc('.ib-section[data-section="3"]')
    assert abs(target.bounding_box()['y']-loc('.ib-reader-tools').bounding_box()['height'])<16
    expect(loc('.ib-outline-trigger small')).to_have_text('4/15')
    page.tap('.ib-outline-trigger')
    page.tap('.ib-outline-trigger')
    expect(loc('.ib-outline-trigger small')).to_have_text('4/15')
    assert abs(target.bounding_box()['y']-loc('.ib-reader-tools').bounding_box()['height'])<16
    loc('.ib-reader-tools input').fill('insulin')
    loc('.ib-results button').first.wait_for()
    assert loc('.ib-results [role=status]').count()==1
    expect(loc('.ib-hit mark').first).to_be_visible()
    expect(loc('.ib-hit')).to_have_count(40)
    loc('.ib-results .ib-more').tap()
    expect(loc('.ib-hit')).to_have_count(80)
    loc('.ib-results .ib-more').tap()
    expect(loc('.ib-hit')).to_have_count(94)
    expect(loc('.ib-results .ib-more')).to_have_count(0)
    loc('.ib-hit').first.tap()
    expect(loc('.ib-reader-tools input')).to_have_value('')
    page.screenshot(path=out/'insulin.png')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert 'insulin' not in page.url
    page.go_back()
    expect(search).to_have_value('dka')
    expect(loc('.ib-filters select').first).to_have_value('Nội tiết')
    search.fill('insulin')
    loc('.ib-switch button').last.tap()
    expect(loc('.ib-caption [role=status]')).to_contain_text('kết quả',timeout=20000)
    expect(loc('button[data-topic="47"]').first).to_be_visible()
    loc('button[data-topic="47"]').first.tap()
    expect(loc('.ib-section').first).to_be_visible()
    page.go_back()
    expect(search).to_have_value('insulin')
    expect(loc('.ib-switch button').last).to_have_attribute('aria-pressed','true')
    page.tap('.ib-caption button')
    expect(loc('.ib-groups button')).to_have_count(14)
    page.wait_for_function("document.querySelector('.ib-offline')?.innerText.includes('Đã lưu')")
    page.reload()
    search.fill('vancomycin')
    loc('button[data-topic]').first.tap()
    expect(loc('.ib-section').first).to_be_visible(timeout=16000)
    assert requests.count(pack_url)==1,requests
    page.set_viewport_size({'width':320,'height':700})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.go_back()
    expect(search).to_have_value('vancomycin')
    page.tap('.guide-tabs button:first-child')
    page.fill('.guide-find input','insulin')
    page.tap('.guide-search-info button')
    expect(search).to_have_value('insulin')
    assert 'insulin' not in page.url
    page.go_back()
    expect(loc('.guide-find input')).to_have_value('insulin')
    # The inline citations in the adrenal crisis chapter also occur next to
    # a figure. Keep the figure and show the bibliography only on request.
    page.evaluate("location.hash='icu/ibcc/46'")
    expect(loc('.ib-section').first).to_be_visible(timeout=16000)
    expect(loc('.ib-bibliography, .ib-count button')).to_have_count(0)
    assert '39227085' not in loc('.ib-chapter').inner_text()
    expect(loc('.ib-prose a[href*="pubmed"]')).to_have_count(0)
    row=loc('[data-section="3"] [data-row="46"]')
    expect(row).to_contain_text('100 ug/dL')
    expect(row.locator('.ib-figure button')).to_be_visible()
    page.set_viewport_size({'width':390,'height':844})
    row.evaluate("el=>el.scrollIntoView({block:'center'})")
    page.screenshot(path=out/'adrenal.png')
    loc('.ib-reader-tools input').fill('hoi chung da tuyen tu mien')
    expect(loc('.ib-hit').first).to_be_visible()
    assert '39227085' not in loc('.ib-results').inner_text()
    loc('.ib-reader-tools input').fill('39227085')
    expect(loc('.ib-hit')).to_have_count(0)
    page.tap('.ib-outline-trigger')
    loc('.ib-outline button').filter(has_text='Tài liệu tham khảo').tap()
    expect(loc('.ib-bibliography')).to_be_visible()
    loc('.ib-bibliography input').fill('39227085')
    expect(loc('.ib-bibliography li').first).to_contain_text('39227085')
    page.tap('.ib-end button.ib-related')
    expect(loc('.ib-bibliography')).to_have_count(0)
    # ECMO has source cautions as well as related chapters. Both remain
    # accessible even though per-sentence comparisons have been removed.
    page.evaluate("location.hash='icu/ibcc/17'")
    expect(loc('.ib-prose .ib-warning').first).to_be_visible(timeout=16000)
    expect(loc('.ib-chapter-top .ib-source')).to_have_attribute('href','https://emcrit.org/ibcc/ecmo/')
    expect(loc('.ib-compare, .ib-prose details')).to_have_count(0)
    loc('.ib-also summary').tap()
    expect(loc('.ib-also .ib-related').first).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    print('Topics, specialties, sections, in-chapter/full search, back, cache and privacy passed.',flush=True)


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,offline=True,
                      reduced_motion='reduce',service_workers='block')
    ctx.route('**/*',serve)
    p=ctx.new_page()
    p.set_default_timeout(7500)
    p.on('pageerror',lambda e:errors.append(str(e)))
    try:
        check(p)
        if (root/'build/PharmaDesk-ibcc.html').exists():
            p.goto('about:blank')
            p.set_content((root/'build/PharmaDesk-ibcc.html').read_text(),timeout=18000)
            p.tap('.lab-dock [href="#icu"]')
            p.tap('.guide-tabs button:nth-child(3)')
            p.fill('.ib-filters input','DKA')
            p.locator('[data-topic="47"]').first.tap()
            expect(p.locator('.ib-section').first).to_be_visible(timeout=18000)
            expect(p.locator('.ib-compare, .ib-prose details')).to_have_count(0)
            expect(p.locator('.ib-bibliography, .ib-prose a[href*="pubmed"]')).to_have_count(0)
            assert requests.count(pack_url)==1 and not errors,(requests,errors)
            print('Full standalone IBCC opens without network.',flush=True)
    except BaseException:
        print(p.url,errors,requests[:8],p.locator('body').inner_text()[:160],flush=True)
        p.screenshot(path=out/'failed.png')
        raise
    finally:
        b.close()
