"""Check every PharmaCalc tool header and mobile transitions on the local build."""
import json
import re
from pathlib import Path
from shutil import which
from subprocess import check_output

from playwright.sync_api import expect, sync_playwright


root = Path(__file__).resolve().parents[1]
dist = root/'dist'
if (dist/'client/index.html').exists():
    dist = dist/'client'
site = 'https://pharmatest.invalid/'
html = (dist/'index.html').read_bytes()
errors = []


def serve(route):
    url = route.request.url
    if url == site:
        route.fulfill(content_type='text/html; charset=utf-8', body=html)
    elif url == site+'api/pins':
        route.fulfill(status=401, content_type='application/json', body='{}')
    elif re.fullmatch(re.escape(site)+r'ibcc\.bin\?v=[0-9a-f]{64}', url):
        route.fulfill(path=dist/'ibcc.bin', content_type='application/octet-stream')
    elif re.fullmatch(re.escape(site)+r'[0-9a-f]{64}\.json', url):
        route.fulfill(path=dist/url.removeprefix(site), content_type='application/json')
    else:
        errors.append(url)
        route.abort()


def tool_routes():
    # Include newly added tools automatically. Only test public, routable IDs.
    return json.loads(check_output(['node', '--input-type=module', '-e', """
        import {catalogById, directTools} from './src/tool-pins.js';
        import {toolPath} from './src/navigation.js';
        const ids = new Set([...directTools, ...catalogById.keys()]);
        console.log(JSON.stringify(Array.from(ids, id => [id, toolPath(id)])));
    """], cwd=root))


def start(page):
    page.goto(site)
    page.wait_for_selector('.library-card .card-name:enabled')
    page.wait_for_function("!document.getAnimations().some(a=>a instanceof CSSAnimation)")
    page.evaluate("""() => {
        const start = document.startViewTransition.bind(document);
        window.transitions = 0;
        window.failures = [];
        window.flights = [];
        window.dataMotion = [];
        document.addEventListener('animationstart', e => {
            if (!e.pseudoElement && !e.target.closest('.feature-detail,.home-cards'))
                dataMotion.push(e.animationName);
        });
        document.addEventListener('transitionrun', e => {
            if (!e.pseudoElement && !e.target.closest('.feature-detail,.home-cards') &&
                /^(transform|translate|rotate|scale|height|width|margin.*)$/.test(e.propertyName))
                dataMotion.push(e.propertyName);
        });
        document.startViewTransition = callback => {
            const transition = start(callback);
            transition.ready.then(() => {
                window.transitions++;
                const animations = document.getAnimations();
                const groups = animations.map(a => a.effect.pseudoElement);
                // Only opacity is allowed on the content snapshot, including on Back.
                const root = animations.filter(a => a.effect.pseudoElement?.endsWith('(root)'));
                const props = new Set(['offset','computedOffset','easing','composite','opacity']);
                const fading = document.documentElement.dataset.shared ? 'depart,fade-in' : 'content-enter';
                if (root.map(a=>a.animationName).sort().join(',')!==fading ||
                    root.some(a=>a.effect.getKeyframes().some(k=>Object.keys(k).some(key=>!props.has(key)))))
                    window.failures.push(['body',root.map(a=>[a.animationName,a.effect.getKeyframes()])]);
                if (groups.includes('::view-transition-group(feature-art)') &&
                    !animations.some(a=>a.animationName==='lift-art' &&
                        a.effect.pseudoElement==='::view-transition-new(feature-art)' &&
                        a.effect.getKeyframes().some(k=>k.rotate==='-5deg')))
                    window.failures.push('missing illustration tilt');
                window.flights.push([document.documentElement.dataset.shared || '',
                    groups.includes('::view-transition-group(feature-art)')]);
            }, e => window.failures.push(e.message));
            return transition;
        };
    }""")


settled = """!document.querySelector('html[data-move], html[data-shared], .in-flight')"""


def navigate(page):
    def tap(selector, target, shared=None):
        button = page.locator(selector).first
        button.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        button.tap()
        dest = 'main.page-home' if target == 'home' else f'main .feature-detail[data-feature="{target}"]'
        expect(page.locator(dest+':visible')).to_be_visible(timeout=18000 if target == 'ibcc-47' else 5000)
        page.wait_for_function(settled)
        if shared:
            assert page.evaluate('window.flights.at(-1)') == [shared, shared!='row'], (target, page.evaluate('window.flights'))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), target

    start(page)
    tap('[data-pin-id="syringe-rate"] .pin-link', 'syringe-rate', 'badge')
    count=page.evaluate('window.transitions')
    page.locator('.tool-intro .example').tap()
    page.locator('.icu-form input[name="weight"]').fill('70')
    page.locator('.icu-form .submit .primary').tap()
    expect(page.locator('.icu-result .icu-number')).to_be_visible()
    page.wait_for_function(settled)
    assert page.evaluate('window.transitions')==count
    assert not (motion:=page.evaluate('window.dataMotion')),motion
    tap('.lab-back','home','badge')
    tap('[data-pin-id="colistin"] .pin-link', 'colistin', 'badge')
    tap('.lab-back', 'home', 'badge')
    tap('.lab-dock a[href="#quick"]', 'quick')
    tap('.tool-directory [data-tool="electro"]', 'electro', 'badge')
    tap('.il-directory [data-tool="salt-kcl"]', 'salt-kcl', 'row')
    tap('.lab-back', 'electro', 'row')
    tap('.lab-back', 'quick', 'badge')
    tap('.lab-dock a[href="#icu"]', 'guide')
    tap('.guide-tabs button:nth-child(3)', 'ibcc', 'book')
    page.locator('.ib-filters input').fill('dka')
    tap('button[data-topic="47"]', 'ibcc-47', 'badge')
    expect(page.locator('.ib-section').first).to_be_visible(timeout=18000)
    tap('.lab-back', 'ibcc')
    expect(page.locator('.ib-filters input')).to_have_value('dka')
    assert page.evaluate('window.transitions > 0')
    assert not (failures := page.evaluate('window.failures')), failures
    page.evaluate("""async () => {
        for (const id of ['home','quick','icu','icu/hepatic','icu/crrt','quick']) {
            location.hash=id;
            await new Promise(resolve=>setTimeout(resolve,40));
        }
    }""")
    expect(page.locator('main.page-quick')).to_be_visible()
    page.wait_for_function(settled)
    assert not page.evaluate("document.documentElement.hasAttribute('data-fixed-actions')")
    print('Fade only, moving header and art, syringe data, toolkit, guide, IBCC and back passed.', flush=True)


def inspect_headers(page):
    tools = tool_routes()
    routes = tools + [('quick', 'quick'), ('history', 'history'), ('guide', 'icu'), ('ibcc', 'icu/ibcc')]
    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size({'width': 360, 'height': 800})
    invalid = []
    for i, (key, path) in enumerate(routes):
        # Begin a fresh document periodically to avoid Chromium's history update limit.
        if i % 60 == 0:
            start(page)
        page.evaluate("""path => new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('Navigation timed out: '+path)), 5000);
            addEventListener('hashchange', () => requestAnimationFrame(() => {
                clearTimeout(timer);
                resolve();
            }), {once:true});
            location.hash = path;
        })""", path)
        issues = page.evaluate("""key => {
            const errors = [];
            const visible = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
            const all = (el, selector) => Array.from(el.querySelectorAll(selector)).filter(visible);
            const cards = all(document, 'main .feature-detail').filter(c => c.dataset.feature === key);
            if (cards.length !== 1) return ['expected one header, found '+cards.length];
            const card = cards[0], box = card.getBoundingClientRect();
            if (document.documentElement.scrollWidth > innerWidth || box.left < -1 || box.right > innerWidth+1)
                errors.push('viewport overflow');
            for (const selector of ['.card-name', '.card-art']) {
                const nodes = all(card, selector);
                if (nodes.length !== 1 || !nodes[0].getBoundingClientRect().width)
                    errors.push('missing or duplicate '+selector);
            }
            const targets = all(card, '.card-name, button, a');
            for (const [i, el] of targets.entries()) {
                const a = el.getBoundingClientRect();
                if (a.left < box.left-1 || a.right > box.right+1 || a.top < box.top-1 ||
                    a.bottom > box.bottom+1 || el.scrollWidth > el.clientWidth+1)
                    errors.push('overflow '+el.className);
                for (const other of targets.slice(i+1)) {
                    const b = other.getBoundingClientRect();
                    if (a.left < b.right-1 && b.left < a.right-1 && a.top < b.bottom-1 && b.top < a.bottom-1)
                        errors.push('overlap '+el.className+' and '+other.className);
                }
            }
            if (window.transitions || window.failures.length || document.getAnimations().length ||
                document.querySelector('html[data-move], html[data-shared], .in-flight'))
                errors.push('unexpected transition with reduced motion');
            return errors;
        }""", key)
        if issues:
            invalid.append((key, issues))
    assert not invalid, invalid
    print(f'{len(tools)} tools plus toolkit, history, guide and IBCC passed at 360 px with reduced motion.')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                  offline=True, service_workers='block')
    context.route('**/*', serve)
    page = context.new_page()
    page.set_default_timeout(6500)
    page.on('pageerror', lambda e: errors.append(str(e)))
    try:
        navigate(page)
        inspect_headers(page)
        assert not errors, errors
    except BaseException:
        print(page.url, errors)
        raise
    finally:
        browser.close()
