import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../docs/icu-lab/ICU-Lab-Viet.html',import.meta.url),'utf8');
// Load the data and physiological models, stopping before any browser UI code.
const start=source.indexOf('const HANDBOOK=');
const end=source.indexOf('const $=id=>document.getElementById',start);
assert.ok(start>0&&end>start);
const {HANDBOOK,CASES,LABS}=runInNewContext(source.slice(start,end)+'\n;({HANDBOOK,CASES,LABS})',{}, {timeout:3000});

test('ICU Lab links 369 study entries to 86 distinct cases and 258 questions',()=>{
  const links=[...HANDBOOK.matchAll(/data-lab="([^"]+)"/g)].map(match=>match[1]);
  assert.equal((HANDBOOK.match(/class="lesson /g)||[]).length,369);
  assert.equal(links.length,86);
  assert.equal(new Set(links).size,86);
  const cases=Object.values(CASES).flat();
  assert.deepEqual(cases.map(c=>c.code).sort(),links.sort());
  for(const c of cases){
    assert.equal(c.quiz.length,3,c.code);
    for(const question of c.quiz)assert.ok(question.length===4&&question.every(Boolean),c.code);
  }
});

test('All four ICU Lab models produce finite metrics and waveforms before and after an adjustment',()=>{
  for(const [key,count] of Object.entries({vent:20,rhc:20,ecmo:30,impella:16})){
    assert.equal(CASES[key].length,count);
    for(const {n,seed,code} of CASES[key]){
      const model=LABS[key](n,{...seed});
      const control=model.controls.find(c=>!c.options&&(!c.show||c.show()));
      assert.ok(control,code);
      for(let i=0;i<=60;i++){
        if(i===15){
          const {key:k,min,max,step}=control;
          const val=model.settings[k];
          model.settings[k]=val+step>max?Math.max(min,val-step):val+step;
        }
        const {v}=model.step(i?1/60:0);
        const wave=model.sample(i/60,v);
        assert.equal(model.waves.length,3);
        for(const {key} of model.metrics)assert.ok(Number.isFinite(v[key]),code+' '+key);
        for(const {key} of model.waves)assert.ok(Number.isFinite(wave[key]),code+' '+key);
      }
    }
  }
});

test('ECMO E03 illustrates the effect of sweep gas on PaCO₂',()=>{
  const model=LABS.ecmo(3,{...CASES.ecmo[2].seed});
  const initial=model.step(0).v;
  model.settings.sweep=5.5;
  let v;
  for(let i=0;i<600;i++)v=model.step(1/60).v;
  assert.ok(v.paco2<initial.paco2&&v.ph>initial.ph);
});
