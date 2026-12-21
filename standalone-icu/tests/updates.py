"""Run the merged ICU learning and simulator flows against dist/, entirely offline."""
from shutil import which
from playwright.sync_api import expect, sync_playwright
from dashboard import host, serve


def reading(page):
    assert page.evaluate('!S && pendingFrame === null')
    page.tap('#openbook')
    frame = page.frame_locator('#pages')
    nav = frame.locator('.pNav')
    nav.locator('[data-pcc=quiz]').tap()
    expect(frame.locator('#pAvailable')).to_contain_text('541')
    frame.locator('#pScope').select_option('sim')
    expect(frame.locator('#pAvailable')).to_contain_text('258')
    frame.locator('[data-pcc=begin]').tap()
    frame.locator('.pOption').first.tap()
    expect(frame.locator('#pWhy [data-pcc=next]')).to_be_visible()
    frame.locator('[data-pcc=close]').tap()

    nav.locator('[data-pcc=week]').tap()
    expect(frame.locator('#pTitle')).to_contain_text('4 tuần')
    frame.locator('[data-pcc=close]').tap()
    nav.locator('[data-pcc="gas:K01"]').tap()
    expect(frame.locator('#gasDialog option:not([value=free])')).to_have_count(21)
    ph = frame.locator('#gasDialog input').first
    ph.fill('100')
    expect(ph).to_have_attribute('aria-invalid', 'true')
    frame.locator('[data-ga-reset]').tap()
    expect(ph).to_have_attribute('aria-invalid', 'false')
    frame.locator('[data-ga-close]').tap()
    nav.locator('[data-pcc="sono:21.00"]').tap()
    expect(frame.locator('#sonoDialog option')).to_have_count(48)
    frame.locator('[data-so=A]').tap()
    expect(frame.locator('[data-so=A]')).to_have_attribute('aria-pressed', 'true')
    frame.locator('[data-so=B]').tap()
    frame.locator('#sonoDialog [data-point]').first.tap()
    expect(frame.locator('.soNote')).to_be_visible()
    frame.locator('[data-so=close]').tap()

    nav.locator('[data-med=plates]').tap()
    media = frame.locator('#icuMedia')
    expect(media.locator('[data-med^="plate:"]')).to_have_count(30)
    media.locator('[data-med="plate:0"]').tap()
    media.locator('[data-med=zoom]').tap()
    expect(media.locator('.mViewport.large svg')).to_be_visible()
    media.locator('[data-med=pics]').tap()
    images = media.locator('img[data-us]')
    expect(images).to_have_count(5)
    assert images.evaluate_all("""imgs=>Promise.all(imgs.map(async image=>{
        image.loading='eager';
        await image.decode();
        return image.naturalWidth>0;
    })).then(values=>values.every(Boolean))""")
    media.locator('[data-med=films]').tap()
    expect(media.locator('[data-med^="movie:"]')).to_have_count(4)
    expect(media.locator('[data-med^="scan:"]')).to_have_count(11)
    media.locator('[data-med="scan:0"]').tap()
    page.wait_for_function("document.querySelector('#caseFilm')?.readyState>=1")
    page.tap('#halfSpeed')
    assert page.locator('#caseFilm').evaluate('v=>v.playbackRate===0.5 && v.duration>0')
    page.tap('#stepFrame')
    page.wait_for_function("document.querySelector('#caseFilm').currentTime>0")
    page.tap('#x')

    page.tap('#openbook')
    frame.locator('.fast[data-i="26"]').tap()
    bookmark = frame.locator('[data-pcc="star:M01"]')
    bookmark.tap()
    expect(bookmark).to_have_attribute('aria-pressed', 'true')
    page.wait_for_function("""() => {
        const study=JSON.parse(localStorage.getItem('icu-study-vi.1'));
        return study?.marks.includes('M01') && study.passed.length+study.missed.length===1;
    }""")
    page.reload()
    expect(page.locator('#reader')).to_be_visible()
    expect(bookmark).to_have_attribute('aria-pressed', 'true')
    frame.locator('.fast[data-i="26"]').tap()
    frame.locator('[data-pcc="run:M01"]').tap()
    expect(page.locator('#leg')).to_contain_text('M01')
    page.tap('#vCinema')
    expect(page.locator('#reelPlot')).to_be_visible()
    page.tap('#showFilm')
    page.wait_for_function("document.querySelector('#caseFilm')?.readyState>=1")
    assert page.locator('#caseFilm').evaluate('v=>Math.abs(v.duration-20)<0.5')
    page.tap('#stayHere')
    page.tap('#leaveRoom')
    assert page.evaluate('!S && pendingFrame===null')
    print('Reader, quiz, saved progress, blood gases, POCUS, media, M01 and replay passed.', flush=True)


def load(page, room, number):
    page.evaluate("""([room,number])=>{
        const s=setup(room,number);
        s.paused=true;
        enter(s);
        tick(s,.2);
        updateUI();
    }""", [room, number])


def consoles(page):
    sessions = page.evaluate("""Object.entries(CASES).flatMap(([k,rows])=>
      [0,...rows.map(d=>d.n)].map(n=>[k,n]))""")
    assert len(sessions) == 90
    for width in [390, 320, 1280]:
        page.set_viewport_size({'width': width, 'height': 860})
        for room, number in sessions:
            load(page, room, number)
            issues = page.evaluate("""()=>{
                const report=[];
                for(const id of ['face','bedside']){
                    const el=document.getElementById(id);
                    if(!el.offsetHeight||!el.offsetWidth||el.scrollWidth>el.clientWidth+2)report.push(id+' layout');
                    if(/NaN|Infinity|undefined/.test(el.innerText))report.push(id+' value');
                }
                if(document.documentElement.scrollWidth>innerWidth+2)report.push('viewport');
                if(!document.querySelector('#face canvas, #face svg'))report.push('no chart');
                if(!document.querySelector('#instrument svg'))report.push('no illustration');
                const count={vent:28,ecmo:30,rhc:19,impella:S.n===16?22:20}[S.k];
                if(S.bedCells.length!==count)report.push('bed size');
                for(const [cell,text,m] of S.bedCells){
                    const v=S.snap.v[m.key];
                    if(!Number.isFinite(v)||!cell.offsetHeight||text.textContent!==num(v,m.digits))report.push(m.key);
                }
                return report;
            }""")
            assert not issues, (width, room, number, issues)

        load(page, 'vent', 1)
        page.tap('[data-vf-dial=vt] [data-vf-by="-1"]')
        assert page.evaluate('S.model.settings.vt') == 650
        page.tap('[data-vf-hold=insp]')
        page.tap('[data-vf-tab=loop]')
        expect(page.locator('[data-vf-tab=loop]')).to_have_attribute('aria-pressed', 'true')

        # PR #5 groups rapid changes and reports readings from the last adjustment.
        load(page, 'vent', 1)
        dial = '[data-vf-dial=vt] [data-vf-by="-1"]'
        page.tap(dial)
        page.evaluate('tick(S,.75)')
        page.tap(dial)
        samples = page.evaluate("""()=>{
            const values=[num(S.start.vte),num(S.snap.v.vte)];
            let previous=0;
            for(const t of [1,2,5,9,10,30,60]){
                tick(S,t-previous);
                previous=t;
                values.push(num(S.snap.v.vte));
            }
            updateUI();
            return values;
        }""")
        assert samples[:2] == ['700', '600']
        page.tap('[data-vital=vte]')
        assert page.locator('.responseReadings span b').all_text_contents() == samples
        assert page.locator('#modalbody').evaluate('el=>el.scrollWidth<=el.clientWidth+2')
        page.tap('#x')

        load(page, 'rhc', 1)
        page.tap('#bedside [data-spark=map]')
        expect(page.locator('#canvas')).to_be_visible()
        page.tap('#chartToggle')
        page.tap('[data-rh-trace=all]')
        expect(page.locator('.rhFace')).to_have_attribute('data-count', '4')

        load(page, 'impella', 1)
        page.tap('[data-ipfkey=up]')
        assert page.evaluate('S.model.settings.p') == 3
        page.tap('[data-ipfkey=purge]')
        page.tap('[data-ipfaction=purgecheck]')
        assert page.evaluate('!!S.recent')

        load(page, 'impella', 16)
        for key in ['coLV', 'cpoLV']:
            assert page.locator(f'[data-vital={key}] b').inner_text() == page.locator(f'[data-ipfmetric={key}] b').inner_text()

        load(page, 'ecmo', 3)
        page.tap('[data-vital=pao2]')
        page.tap('#modalbody .focused summary')
        expect(page.locator('#modalbody .focused details p')).to_be_visible()
        page.tap('#x')
        for _ in range(3):
            page.tap('[data-ec-step=rpm][data-by="1"]')
        assert page.evaluate('S.snap.v.rpm===4000 && S.snap.v.flow<4')
        page.tap('[data-ec-step=sweep][data-by="1"]')
        initial = page.evaluate('S.snap.v.paco2')
        page.tap('#pause')
        page.wait_for_function('v=>S.snap.v.paco2<v-2', arg=initial)
        page.tap('#pause')
        assert page.evaluate('S.bedCells.every(([,b,m])=>b.textContent===num(S.snap.v[m.key],m.digits))')
        page.tap('#mobileChange' if width < 961 else '#eventTrend')
        expect(page.locator('#canvas')).to_be_visible()
        print(f'{width} px, 90 sessions and four consoles passed.', flush=True)


def comparisons_and_retry(page):
    page.set_viewport_size({'width': 320, 'height': 812})
    load(page, 'ecmo', 0)
    expect(page.locator('.pccValue, [data-ec-pcc]')).to_have_count(0)
    load(page, 'ecmo', 3)
    expect(page.locator('.pccValue')).to_have_count(7)
    expect(page.locator('[data-ec-pcc]')).to_have_count(4)
    page.fill('#ecNum-rpm', '0')
    page.press('#ecNum-rpm', 'Enter')
    expect(page.locator('#pccState')).to_contain_text('Ngừng dòng máu')
    assert page.evaluate('S.snap.v.flow===0 && S.snap.v.dp===0')
    assert page.evaluate("""S.comparisons.every(([el,m])=>
        el.textContent==='PCC '+num(S.snap.v[m.key],m.digits))""")
    assert page.locator('[data-ec-pcc]').evaluate_all("""els=>els.every(el=>
        el.textContent===num(S.snap.v[el.dataset.ecPcc],0))""")
    page.tap('[data-ec-step=sweep][data-by="1"]')
    page.evaluate('tick(S,5);updateUI()')
    page.tap('[data-vital=paco2]')
    expect(page.locator('.responseReadings em')).to_have_count(5)
    page.tap('#x')

    # Let the animation loop observe the endpoint and bring up the review.
    page.evaluate("enter(setup('vent',10));tick(S,14)")
    expect(page.locator('#retryCase')).to_be_visible()
    assert page.evaluate('!!S.failure && S.paused && pendingFrame===null && !saved.M10')
    page.tap('#inspectEnd')
    page.tap('#pause')
    page.tap('#retryCase')
    assert page.evaluate('!S.failure && !S.paused && pendingFrame!==null && S.time<10')
    page.tap('#leaveRoom')
    assert page.evaluate('!S && pendingFrame===null')
    print('ECMO reference readings, stopped case, retry and exit passed.', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                      reduced_motion='reduce', offline=True, service_workers='block')
            ctx.route('**/*', serve)
            page = ctx.new_page()
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(f'https://{host}/')
            page.evaluate('document.fonts.ready')
            reading(page)
            assert not errors, errors
            consoles(page)
            assert not errors, errors
            comparisons_and_retry(page)
            assert not errors, errors
        finally:
            browser.close()
