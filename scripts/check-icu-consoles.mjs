// Optional Chromium smoke test, using the same Playwright installation as render-icu-media.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const src=await readFile(new URL('../docs/icu-lab/ICU-Lab-Viet.html',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome'});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(5000);
  await page.context().setOffline(true);
  await page.setContent(src);
  await page.evaluate(()=>document.fonts.ready);
  const load=async(room,n)=>page.evaluate(([k,n])=>{
    const s=setup(k,n);
    s.paused=true;
    enter(s);
    tick(s,.2);
    updateUI();
  },[room,n]);
  const click=sel=>page.locator(sel).click();
  const cases=await page.evaluate(()=>Object.entries(CASES).flatMap(([room,rows])=>[0,...rows.map(d=>d.n)].map(n=>[room,n])));
  assert.equal(cases.length,90);
  for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:860});
    for(const [room,n] of cases){
      await load(room,n);
      const issues=await page.evaluate(()=>{
        const result=[];
        for(const id of ['face','bedside']){
          const el=$(id);
          if(!el.offsetHeight||!el.offsetWidth||el.scrollWidth>el.clientWidth+2)result.push(id+' layout');
          if(/NaN|Infinity|undefined/.test(el.innerText))result.push(id+' invalid value');
        }
        if(document.documentElement.scrollWidth>innerWidth+2)result.push('viewport');
        if(!document.querySelector('#face canvas, #face svg'))result.push('no chart or circuit');
        for(const [cell,text,metric] of S.bedCells){
          const value=S.snap.v[metric.key];
          if(!Number.isFinite(value)||!cell.offsetHeight||text.textContent!==num(value,metric.digits))result.push(metric.key);
        }
        return result;
      });
      assert.deepEqual(issues,[],[width,room,n,issues].join(' '));
    }
    await load('vent',1);
    await click('[data-vf-dial="vt"] [data-vf-by="-1"]');
    assert.equal(await page.evaluate(()=>S.model.settings.vt),650);
    await click('[data-vf-hold="insp"]');
    await click('[data-vf-tab="loop"]');
    assert.equal(await page.locator('[data-vf-tab="loop"]').getAttribute('aria-pressed'),'true');
    // Group rapid clicks on the same knob. Take the baseline before the first click,
    // while elapsed time is measured from the last click.
    await load('vent',1);
    const down='[data-vf-dial="vt"] [data-vf-by="-1"]';
    await click(down);
    await page.evaluate(()=>tick(S,.75));
    await click(down);
    const samples=await page.evaluate(()=>{
      const data=[num(S.start.vte),num(S.snap.v.vte)];
      let previous=0;
      for(const t of [1,2,5,9,10,30,60]){
        tick(S,t-previous);
        previous=t;
        data.push(num(S.snap.v.vte));
      }
      updateUI();
      return data;
    });
    assert.deepEqual(samples.slice(0,2),['700','600']);
    await click('[data-vital="vte"]');
    assert.deepEqual(await page.locator('.responseReadings span b').allTextContents(),samples);
    assert.ok(await page.evaluate(()=>$('modalbody').scrollWidth<=$('modalbody').clientWidth+2));
    await click('#x');
    await load('vent',18);
    await click('[data-vf-dial="ps"] [data-vf-by="1"]');
    assert.equal(await page.evaluate(()=>S.model.settings.ps),10);
    await load('rhc',1);
    await click('#bedside [data-spark="map"]');
    await click('#chartToggle');
    await click('[data-rh-trace="all"]');
    assert.ok(await page.locator('#face').isVisible());
    assert.equal(await page.locator('.rhFace').getAttribute('data-count'),'4');
    await load('impella',1);
    await click('[data-ipfkey="up"]');
    assert.equal(await page.evaluate(()=>S.model.settings.p),3);
    await click('[data-ipfkey="purge"]');
    await click('[data-ipfaction="purgecheck"]');
    assert.ok(await page.evaluate(()=>!!S.recent));
    await load('impella',16);
    assert.ok(await page.evaluate(()=>['coLV','cpoLV'].every(k=>
      document.querySelector('[data-vital="'+k+'"] b').textContent===
      document.querySelector('[data-ipfmetric="'+k+'"] b').textContent)));
    await load('ecmo',3);
    await click('[data-vital="pao2"]');
    await click('#modalbody .focused summary');
    assert.ok(await page.locator('#modalbody .focused details p').isVisible());
    await click('#x');
    for(let i=0;i<3;i++)await click('[data-ec-step="rpm"][data-by="1"]');
    assert.ok(await page.evaluate(()=>S.snap.v.rpm===4000&&S.snap.v.flow<4));
    await click('[data-ec-step="sweep"][data-by="1"]');
    const initial=await page.evaluate(()=>S.snap.v.paco2);
    await click('#pause');
    await page.waitForFunction(v=>S.snap.v.paco2<v-2,initial);
    await click('#pause');
    assert.ok(await page.evaluate(()=>S.bedCells.every(([,b,m])=>b.textContent===num(S.snap.v[m.key],m.digits))));
    await click(width<961?'#mobileChange':'#eventTrend');
    assert.ok(await page.locator('#canvas').isVisible());
    assert.deepEqual(errors,[]);
    console.log(width+' px · '+cases.length+' sessions · 4 consoles OK');
  }
}finally{
  await browser.close();
}
