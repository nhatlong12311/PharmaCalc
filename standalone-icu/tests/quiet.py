"""Offline preview of calm navigation, reader, room controls and case dialogs."""
from pathlib import Path
from shutil import which
from playwright.sync_api import expect, sync_playwright
from dashboard import host, serve

screens = Path(__file__).resolve().parents[1]/'build/quiet'
screens.mkdir(exist_ok=True,parents=True)

def check_css(root, body, heading=None):
    # Inspect the keyframes even if the short entrance already completed.
    frames = root.evaluate("""el => {
        const rules=Array.from(el.ownerDocument.styleSheets, sheet=>[...sheet.cssRules]).flat();
        return Object.fromEntries(rules.filter(r=>r.type===CSSRule.KEYFRAMES_RULE).map(r=>[
            r.name,Array.from(r.cssRules,frame=>Object.fromEntries(
                Array.from(frame.style,key=>[key,frame.style.getPropertyValue(key)])))
        ]));
    }""")
    assert frames[body]==[{'opacity':'0.83'}],frames[body]
    if heading:
        start=frames[heading][0]
        assert start['opacity']=='0.82'
        assert start['transform'].replace('0.965','.965')=='translateY(5px) scale(.965)'


def check(p):
    p.goto(f'https://{host}/')
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(460)
    p.evaluate("""() => {
        window.log=[];
        const start=Element.prototype.animate;
        Element.prototype.animate=function(frames,opts){
            log.push([this.id||this.getAttribute('class'),frames,opts.duration]);
            return start.call(this,frames,opts)
        }
    }""")

    def shot(name):
        p.wait_for_timeout(460)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
        p.screenshot(path=screens/(name+'.png'))

    def sized(w,h=844):
        p.set_viewport_size(dict(width=w,height=h))

    def check_flight(body):
        entries=p.evaluate('log')
        frames=[fs for target,fs,ms in entries if target=='flight-art' and ms==390]
        assert frames and 'translate(' in frames[-1][0]['transform'], entries
        assert any(ms==410 and '-5deg' in str(fs) for target,fs,ms in entries),entries
        assert [fs for target,fs,ms in entries if target==body]==[[{'opacity':0},{'opacity':1}]],entries
        p.evaluate('log.length=0')
    check_css(p.locator('html'),'open-content','open-heading')
    shot('home')
    p.tap('#openbook')
    reader=p.frame_locator('#pages')
    expect(reader.locator('.lesson')).to_have_count(369)
    check_css(reader.locator('html'),'book-body')
    p.wait_for_function('readerReady')
    check_flight('pages')
    expect(reader.locator('.fast .device-art')).to_have_count(4)
    assert reader.locator('.book-art').evaluate('async img=>{await img.decode();return img.naturalWidth>0}')
    expect(reader.locator('header .kicker')).to_have_text('30 chương · 369 mục')
    for w in [320,390,768,1180]:
        sized(w)
        assert reader.locator('html').evaluate('el=>el.scrollWidth<=el.clientWidth'),w
        shot(f'reading{w}')
    sized(390)
    reader.locator('.fast[data-i="26"]').tap()
    expect(reader.locator('#jump')).to_have_value('26')
    shot('lesson')
    p.evaluate('log.length=0')
    p.tap('#drugTrack')
    expect(p.locator('.study-welcome')).to_be_visible()
    check_css(p.locator('html'),'st-read-in')
    check_flight('pharmacy')
    p.locator('.study-row').first.tap()
    expect(p.locator('.study-body[data-page=lesson]')).to_be_visible()
    check_flight('pharmacy')
    p.tap('#icuTrack')
    assert all(set(frame)=={'opacity'} for name,frames,_ in p.evaluate('log')
               if name=='pages' for frame in frames)
    p.evaluate('log.length=0')
    p.tap('#returnLab')
    p.tap('#allcases')
    shot('library')
    check_flight('modalbody')
    assert not p.locator('.card-flight').count()
    p.evaluate('log.length=0')
    p.fill('#find','M01')
    assert p.evaluate('!log.length')
    p.locator('[data-case]').first.tap()
    shot('preview')
    p.tap('#goQuiz')
    shot('quiz')
    p.evaluate('log.length=0')
    p.locator('.qanswer').first.tap()
    p.tap('#nextQ')
    assert p.evaluate('!log.length')
    p.tap('#x')
    for room in ['vent','ecmo','rhc','impella']:
        p.evaluate('log.length=0')
        p.tap('#studyStart [data-room='+room+']')
        expect(p.locator('#simulator .titleblock')).to_have_attribute('data-tint',room)
        check_flight('workspace')
        p.tap('#pause')
        assert p.evaluate('S.paused&&pendingFrame===null')
        p.evaluate('log.length=0')
        for w,h in [(320,680),(390,844),(430,932),(768,1024),(844,390),(1024,768),(1366,900)]:
            sized(w,h)
            p.wait_for_timeout(70)
            ok=p.evaluate("""() => {
                const rect=s=>document.querySelector(s).getBoundingClientRect()
                const title=rect('#caseTitle'), art=rect('#simulator .hero-art'), timer=rect('.timebar')
                return document.documentElement.scrollWidth<=innerWidth &&
                    title.right<=art.left+1 && timer.right<=innerWidth+1 &&
                    timer.bottom<=rect('#screen').top+1 &&
                    [...document.querySelectorAll('#rooms button')].every(el=>el.scrollWidth<=el.clientWidth+1)
            }""")
            assert ok,(room,w)
            if w in [320,390,1366]:shot(f'{room}{w}')
        sized(390)
        p.tap('#pause')
        assert p.evaluate('!S.paused&&pendingFrame!==null')
        p.tap('#returnknobs')
        assert p.evaluate('!log.length')
        p.tap('#leaveRoom')
    p.tap('#dockRooms')
    shot('rooms')
    p.tap('#x')
    p.tap('#dockProgress')
    shot('progress')
    p.tap('#x')
    p.emulate_media(reduced_motion='reduce')
    p.evaluate('log.length=0')
    p.tap('#quizzes')
    p.tap('#x')
    p.tap('#studyStart [data-room=vent]')
    p.tap('#leaveRoom')
    assert p.evaluate('!log.length&&!document.getAnimations().length&&pendingFrame===null')
    print('Reader, quizzes, motion, pause/resume and four rooms at seven sizes passed.')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,offline=True,service_workers='block')
        ctx.route('**/*',serve)
        p=ctx.new_page()
        p.set_default_timeout(7500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        try:
            check(p)
            assert not errors,errors
        except BaseException:
            print(errors)
            p.screenshot(path=screens/'failure.png')
            raise
        finally:
            b.close()
