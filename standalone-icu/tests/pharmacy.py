"""Offline interaction checks for both reading tracks and PharmaCalc links."""
from pathlib import Path
from shutil import which
from playwright.sync_api import expect, sync_playwright
from dashboard import serve, host

root = f'https://{host}/'
screens = Path(__file__).resolve().parents[1]/'build'
screens.mkdir(exist_ok=True)
key = 'pharmacalc.icu.course.completed.v1'


def check_page(page):
    page.goto(root)
    page.wait_for_function('document.fonts.status==="loaded"')
    page.screenshot(path=screens/'course-cover.png')
    page.tap('#openbook')
    page.frame_locator('#pages').locator('#query').wait_for()
    assert page.evaluate('!window.ICUCourse')
    page.tap('#drugTrack')
    weeks = page.locator('.study-week')
    rows = page.locator('.study-row')
    expect(weeks).to_have_count(12)
    expect(rows).to_have_count(7)
    page.screenshot(path=screens/'course-library.png')
    for w in (320,360,390,480,768,1200):
        page.set_viewport_size({'width': w, 'height': 844})
        assert page.evaluate("""() => ['#reader','#pharmacy','.study','.study-body','.study-tabs','.study-welcome']
          .every(sel=>{const el=document.querySelector(sel);return el.scrollWidth<=el.clientWidth+1})"""), w
        if w in [320,1200]:
            page.screenshot(path=screens/f'course-{w}.png')
    page.set_viewport_size({'width': 390, 'height': 844})
    for i,count in [(1,33),(2,21),(3,20),(4,5),(0,7)]:
        page.locator('.study-tabs button').nth(i).tap()
        expect(rows).to_have_count(count)
    weeks.nth(11).tap()
    rows.nth(6).tap()
    expect(page.locator('.study-heading h1')).to_have_text('Bài 84')
    expect(page).to_have_url(root+'#icu/hoc-icu/bai-84')
    assert page.evaluate('pharmacy.scrollTop') == 0
    page.screenshot(path=screens/'course-lesson.png')
    page.tap('.study-end > button')
    expect(page.locator('#readTotal')).to_have_text('1')
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)=='[84]'
    page.tap('#icuTrack')
    expect(page.locator('#pages')).to_be_visible()
    page.tap('#drugTrack')
    expect(page.locator('.study-heading h1')).to_have_text('Bài 84')
    page.go_back()
    expect(weeks.nth(11)).to_have_attribute('aria-expanded','true')
    search = page.locator('#pharmacy [type=search]')
    search.fill('bài 09')
    expect(rows).to_have_count(1)
    rows.first.tap()
    expect(page.locator('.study-heading h1')).to_have_text('Bài 09')
    page.locator('.study-heading button').tap()
    expect(weeks).to_have_count(12)
    expect(search).to_have_value('')
    page.tap('#returnLab')
    page.tap('#studyStats')
    expect(page.locator('#modalbody')).to_contain_text('1 / 84')
    page.tap('#x')
    for query in ['vancomycin','Bài 34']:
        page.locator('#bookTerm').fill(query)
        page.locator('#bookTerm').press('Enter')
        if query=='vancomycin':
            expect(page.locator('#drugCount')).to_contain_text('kết quả')
            page.tap('#drugTrack')
        expect(search).to_have_value(query)
        expect(rows.first).to_be_visible()
        rows.first.tap()
        page.tap('#returnLab')
        page.wait_for_function('!location.hash')
    page.goto(root+'?test=direct#icu/hoc-icu/chuyen-de-09')
    expect(page.locator('.study-heading h1')).to_have_text('Chuyên đề 09')
    assert page.locator('.study-related').get_attribute('href').endswith('/#icu/so-tay/tdm')
    page.go_back()
    expect(weeks).to_have_count(12)
    page.go_back()
    expect(page.locator('#reader')).not_to_be_visible()
    page.once('dialog',lambda d:d.accept())
    page.goto(root+'?test=import#nhap-duoc=1,3,84')
    expect(page.locator('.study-welcome b')).to_have_text('3/84 bài')
    assert 'nhap-duoc' not in page.url
    page.reload()
    expect(page.locator('.study-welcome b')).to_have_text('3/84 bài')
    expect(page.locator('#readTotal')).to_have_text('3')
    assert page.evaluate('pendingFrame === null')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
                                    offline=True,reduced_motion='reduce',service_workers='block')
        context.route('**/*',serve)
        page=context.new_page()
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        try:
            check_page(page)
            assert not errors,errors
            print('Course, tabs, reading progress, search, imports and back navigation passed.')
        except Exception:
            print(page.url,errors)
            page.screenshot(path=screens/'course-error.png')
            raise
        finally:
            browser.close()
