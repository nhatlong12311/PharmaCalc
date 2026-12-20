"""Optional offline browser regression test for the study dashboard and reader."""
import mimetypes
import re
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

assets = Path(__file__).resolve().parents[1] / 'dist'
host = 'sotayicu.invalid'


def serve(route):
    url = urlsplit(route.request.url)
    name = url.path.lstrip('/') or 'index.html'
    assert url.netloc == host
    if name.startswith('media/'):
        assert re.fullmatch(r'media/(?:us[0-4]\.webp|(?:M01|T06|E03|I03|scan(?:[0-9]|10))\.mp4)', name)
        # Chromium needs a 206 response for seek controls on a paused local film.
        requested = route.request.headers.get('range')
        if requested and name.endswith('.mp4'):
            start, end = re.fullmatch(r'bytes=(\d+)-(\d*)', requested).groups()
            data = (assets / name).read_bytes()
            first, last = int(start), min(int(end or len(data)), len(data) - 1)
            if first > last:
                route.fulfill(status=416, headers={'Content-Range': f'bytes */{len(data)}'})
                return
            route.fulfill(status=206, body=data[first:last+1], content_type='video/mp4',
                          headers={'Content-Range': f'bytes {first}-{last}/{len(data)}', 'Accept-Ranges': 'bytes'})
            return
    else:
        assert Path(name).name == name and name not in {'.', '..'}
    route.fulfill(path=assets / name, content_type=mimetypes.guess_type(name)[0])


def check_dashboard(page):
    page.goto(f'https://{host}/')
    page.evaluate('document.fonts.ready')
    for width in [320, 360, 375, 390, 430, 560, 680, 768, 791, 820, 960, 965, 1100, 1366]:
        page.set_viewport_size({'width': width, 'height': 844})
        # The simulator moves its tab bar to the cover, where it becomes a
        # vertical list. Never let the original tab height obscure a room.
        assert page.evaluate("""() => {
            const box = s => document.querySelector(s).getBoundingClientRect();
            const rooms = box('#rooms');
            return document.documentElement.scrollWidth <= innerWidth &&
                rooms.bottom <= box('#nextLesson').top &&
                rooms.width >= box('#practiceRooms').width - 1 &&
                box('#studyStats').top >= box('#bookSearch').bottom &&
                box('#studyCover strong').bottom <= box('#bookSearch').top &&
                box('#rooms button>svg').width >= 40 &&
                [...document.querySelectorAll('#rooms button')].every(button => {
                    const rect = button.getBoundingClientRect();
                    return rect.height >= 44 && rect.bottom <= rooms.bottom + 1;
                }) &&
                ['#allcases', '#quizzes'].every(s =>
                    box(s + ' strong').bottom <= box(s + ' .tile-art').top + 4);
        }"""), width

    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('pendingFrame === null')
    frame = page.frame_locator('#pages')
    for query in ['ECMO', 'thong khi', 'zzznomatch']:
        page.locator('#bookTerm').fill(query)
        page.locator('#bookTerm').press('Enter')
        expect(frame.locator('#query')).to_have_value(query)
        assert (frame.locator('.lesson:visible').count() == 0) == (query == 'zzznomatch')
        page.locator('#returnLab').tap()

    page.locator('#quizzes').tap()
    expect(page.locator('#list .caseitem')).to_have_count(86)
    page.locator('[data-filter=rhc]').tap()
    page.locator('[data-case=rhc]').first.tap()
    expect(page.locator('.qanswer')).to_have_count(3)
    page.locator('#skip').tap()
    expect(page.locator('#knobtitle')).to_contain_text('huyết động')
    page.locator('#leaveRoom').tap()
    page.locator('#studyStats').tap()
    page.locator('[data-library=vent]').tap()
    expect(page.locator('#list .caseitem')).to_have_count(20)
    page.locator('#x').tap()
    page.locator('#dockRooms').tap()
    expect(page.locator('[data-session=rhc]')).to_contain_text('Tiếp tục')
    page.locator('[data-session=impella]').tap()
    expect(page.locator('#knobtitle')).to_contain_text('Impella')
    page.locator('#leaveRoom').tap()
    for selector in ['#pickRandom', '#suggestion']:
        page.locator(selector).tap()
        expect(page.locator('#goQuiz')).to_be_visible()
        page.locator('#x').tap()
    page.locator('#dockHome').tap()
    page.locator('#dockBook').tap()
    expect(frame.locator('main .lesson')).to_have_count(369)
    page.locator('#returnLab').tap()
    page.locator('#dockCases').tap()
    expect(page.locator('#list .caseitem')).to_have_count(86)
    page.locator('#x').tap()
    page.locator('#dockProgress').tap()
    expect(page.locator('#modalTitle')).to_contain_text('Tiến độ')
    page.locator('#x').tap()
    assert page.evaluate('pendingFrame === null')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        context = browser.new_context(is_mobile=True, has_touch=True, offline=True,
                                      reduced_motion='reduce', service_workers='block')
        context.route('**/*', serve)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(9000)
        check_dashboard(page)
        assert not errors, errors
        browser.close()
        print('Dashboard, reader, quiz, sessions and progress passed offline.')
