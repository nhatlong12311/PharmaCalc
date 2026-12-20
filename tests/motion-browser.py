"""Exercise PharmaCalc card transitions and their static mobile fallback on local builds."""
import re
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
if (dist/'client/index.html').exists():
    dist=dist/'client'
out=root/'build/design'
out.mkdir(exist_ok=True,parents=True)
html=(dist/'index.html').read_bytes()
site='https://pharmatest.invalid/'
errors=[]


def serve(route):
    if route.request.url==site:
        route.fulfill(content_type='text/html; charset=utf-8',body=html)
    elif route.request.url==site+'api/pins':
        route.fulfill(status=401,content_type='application/json',body='{}')
    elif re.fullmatch(re.escape(site)+r'[0-9a-f]{64}\.json',route.request.url):
        # On desktop the reader also loads the first matching drug monograph.
        route.fulfill(path=dist/route.request.url.removeprefix(site),content_type='application/json')
    else:
        errors.append(route.request.url)
        route.abort()


def check(p):
    loc=p.locator
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(site)
    p.wait_for_selector('.library-card .card-name:enabled')
    p.evaluate("""() => {
      window.shared=0
      const start=document.startViewTransition.bind(document)
      document.startViewTransition=callback=>{
        const t=start(callback)
        t.ready.then(()=>{
          const names=document.getAnimations().map(a=>a.effect.pseudoElement)
          if(['feature','feature-title','feature-art'].every(name=>names.includes('::view-transition-group('+name+')')))window.shared++
        },e=>window.transitionFailure=e.message)
        return t
      }
    }""")
    def settled(key):
        expect(loc('main.page-'+key)).to_be_visible()
        p.wait_for_function("!document.documentElement.hasAttribute('data-move')")
        assert p.evaluate("!document.querySelector('.in-flight') && !window.transitionFailure")
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.wait_for_timeout(750)
    p.screenshot(path=out/'home-mobile.png')
    for key,sel in [('crcl','.home-card.sky'),('tdm','.home-card.apricot'),('drugs','.art-button')]:
        p.tap(sel)
        settled(key)
        p.screenshot(path=out/(key+'-mobile.png'))
        p.tap('.lab-back')
        settled('home')
    assert p.evaluate("window.shared")==6
    p.tap('.home-card.sky')
    settled('crcl')
    calc=loc('form .submit .primary')
    assert calc.bounding_box()['y']+calc.bounding_box()['height']<=loc('.lab-dock').bounding_box()['y']
    expect(loc('.entry-progress')).to_have_attribute('aria-valuenow','0')
    p.select_option('select[name=weightType]','real')
    expect(loc('.entry-progress')).to_have_attribute('aria-valuemax','4')
    p.tap('.intro .example')
    expect(loc('.entry-progress')).to_have_attribute('aria-valuenow','5')
    calc.tap()
    expect(loc('.hero.filled .measurement strong')).to_be_visible()
    assert '—' not in loc('.hero.filled').inner_text()
    p.tap('.lab-dock a[href="#history"]')
    settled('history')
    expect(loc('.log button')).to_have_count(1)
    p.tap('.lab-dock a[href="#home"]')
    settled('home')
    p.tap('.home-card.apricot')
    settled('tdm')
    p.select_option('.tdm-settings select','v-2')
    expect(loc('.entry-progress')).to_have_attribute('aria-valuemax','4')
    p.tap('.intro .example')
    expect(loc('.entry-progress')).to_have_attribute('aria-valuenow','4')
    p.tap('.tdm-form .submit .primary')
    expect(loc('.tdm-result')).to_be_visible()
    print('Six shared transitions, patient and sample counts, example calculations, history passed.',flush=True)
    p.emulate_media(reduced_motion='reduce')
    before=p.evaluate('window.shared')
    p.tap('.lab-dock a[href="#home"]')
    settled('home')
    for w,h in [(320,640),(360,800),(375,812),(390,844),(430,932),(768,1024),(844,390),(1024,820),(1280,900)]:
        p.set_viewport_size({'width':w,'height':h})
        for lang in ['en','vi']:
            loc('[data-locale="'+lang+'"]').tap()
            for page in ['home','crcl','tdm','drugs','quick','icu']:
                p.evaluate("location.hash="+repr(page))
                settled(page)
                if page=='crcl' and w<=430:
                    button=loc('form .submit .primary').bounding_box()
                    assert button['y']+button['height']<=loc('.lab-dock').bounding_box()['y'],(w,h,lang)
                if page in ['crcl','tdm','drugs']:
                    problems=p.evaluate("""() => {
                     const area=document.querySelector('.feature-detail').getBoundingClientRect()
                     const boxes=Array.from(document.querySelectorAll('.feature-detail>*'),el=>el.getBoundingClientRect())
                     return boxes.some((a,i)=>a.width<10||a.left<area.left||a.right>area.right||
                       boxes.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))
                    }""")
                    assert not problems,(page,lang,w)
                if lang=='vi' and w in [320,1280] and page in ['home','crcl','tdm']:
                    p.screenshot(path=out/('qa-'+page+str(w)+'.png'))
            p.evaluate("location.hash='home'")
            settled('home')
        print('Reduced motion, EN/VI layouts passed',w,h,flush=True)
    assert p.evaluate('window.shared')==before
    p.set_viewport_size({'width':390,'height':844})
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate("document.startViewTransition=undefined")
    p.tap('.home-card.sky')
    settled('crcl')
    p.tap('.lab-back')
    settled('home')
    loc('[data-pin-id="colistin"] [data-grab]').press('ArrowDown')
    expect(loc('.pinned-list .pin-row').nth(1)).to_have_attribute('data-pin-id','colistin')
    print('No View Transition API and keyboard pin reorder passed.')
    assert not errors,errors


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,offline=True,service_workers='block')
    ctx.route('**/*',serve)
    p=ctx.new_page()
    p.set_default_timeout(6500)
    try:
        check(p)
    except BaseException:
        print(p.url,errors)
        p.screenshot(path=out/'failed.png')
        raise
    finally:
        b.close()
