import {lessonIndex,validateStudy} from '../src/icu/study.js';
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

test('Each ICU learning entry includes its own extended section or debrief and a quiz',()=>{
  const lessons=HANDBOOK.split('<details id="b').slice(1);
  assert.equal(lessons.length,369);
  let count=0;
  for(const html of lessons){
    const id=html.split('"',1)[0];
    assert.ok((html.match(/class="para deep"/g)||[]).length>=2,id);
    if(html.includes('class="lesson lab"')){
      assert.ok(html.includes('Sau 60 s'),id);
    }else{
      count++;
      assert.equal((html.match(/data-pick="[10]"/g)||[]).length,3,id);
      assert.equal((html.match(/data-pick="1"/g)||[]).length,1,id);
      assert.ok(html.includes('class="reason"'),id);
    }
  }
  assert.equal(count,283);
});

test('The bedside display, trend picker and export use the same complete data in every case',()=>{
  const {BEDS}=runInNewContext(source.slice(start,end)+'\n;({BEDS})',{}, {timeout:3000});
  for(const [room, cases] of Object.entries(CASES)){
    const required=BEDS[room].flatMap(([,keys])=>keys.split(' '));
    assert.equal(required.length,{vent:28,rhc:19,ecmo:30,impella:20}[room]);
    for(const {n,seed,code} of [{n:0,seed:{},code:room},...cases]){
      const model=LABS[room](n,seed);
      const keys=model.metrics.map(m=>m.key);
      assert.equal(new Set(keys).size,keys.length,code);
      const {v}=model.step(0);
      for(const key of required){
        assert.ok(keys.includes(key)&&Number.isFinite(v[key]),code+' '+key);
      }
      for(const action of model.actions){
        assert.equal(typeof action.run(),'string',code+' '+action.id);
        const frame=model.step(.1);
        assert.ok(required.every(k=>Number.isFinite(frame.v[k])),code+' '+action.id);
      }
    }
  }
});

test('Ventilator bedside measurements reflect settings immediately and blood gases over time',()=>{
  const model=LABS.vent(0,{});
  const a=model.step(0).v;
  assert.equal(a.crs,50);
  assert.equal(a.raw,10);
  assert.equal(a.fio2,.4);
  model.settings.vt=550;
  const b=model.step(0).v;
  assert.ok(b.plat>a.plat&&b.vtkg>a.vtkg);
  assert.equal(a.paco2,b.paco2);
  let v;
  for(let i=0;i<600;i++)v=model.step(1/60).v;
  assert.ok(v.paco2<b.paco2&&v.ph>b.ph);
  model.actions.find(a=>a.id==='off').run();
  assert.equal(model.step(.1).v.vte,0);
  model.actions.find(a=>a.id==='reconnect').run();
  assert.equal(model.step(0).v.vte,550);
});

test('All 86 step-by-step demonstrations reach their targets and match their numerical debriefs',()=>{
  for(const [room,cases] of Object.entries(CASES))for(const {n,seed,plan,demo,code} of cases){
    const m=LABS[room](n,seed);
    let frame=m.step(0);
    const advance=seconds=>{for(let i=0;i<seconds*20;i++)frame=m.step(.05)};
    const lines=demo[1][1].split('\n').slice(1).map(line=>line.split('\t'));
    function verify(column){
      for(const row of lines){
        const metric=m.metrics.find(a=>a.label+(a.unit?' ('+a.unit+')':'')===row[0]);
        assert.ok(metric,code+' '+row[0]);
        assert.equal(frame.v[metric.key].toFixed(metric.digits).replace('.',','),row[column],code+' '+row[0]);
      }
    }
    verify(1);
    for(const item of plan){
      if(typeof item==='number')advance(item);
      else if(typeof item==='string')m.actions.find(a=>a.id===item).run();
      else Object.assign(m.settings,item);
      frame=m.step(0);
    }
    advance(10);verify(2);
    advance(50);verify(3);
    assert.ok(frame.goals.every(a=>a.ok),code);
    if(room==='ecmo'){
      const v=frame.v;
      assert.ok(Math.abs(v.qa+v.qv-v.flow)<1e-7);
      assert.ok(Math.abs(v.pint-v.part-v.dp)<1e-7);
    }
  }
});

test('Reader index and saved progress agree with handbook and simulations',()=>{
  const rows=lessonIndex(source);
  const codes=new Set(rows.map(row=>row.code));
  assert.equal(codes.size,369);
  assert.equal(rows.filter(x=>x.code.startsWith('21.')).length,48);
  assert.equal(rows.filter(x=>x.code.startsWith('K')).length,21);
  const questions=rows.flatMap(({code})=>/^[MTEI]/.test(code)?[0,1,2].map(i=>code+':'+i):code);
  assert.equal(questions.length,541);
  const state={marks:[...codes],last:'K01',completed:Object.values(CASES).flat().map(c=>c.code),missed:[],passed:questions};
  assert.ok(validateStudy(state,codes));
  for(const bad of [{marks:['xx']},{completed:['K01']},{last:'xxx'},{missed:['M01:3']},{passed:['K01:0']}]){
    assert.ok(!validateStudy({...state,...bad},codes));
  }
  for(const {code} of rows)assert.ok(HANDBOOK.includes('id="b'+code+'"'),code);
  for(const tool of ['window.gasWorkshop','window.sonoLab','reader:visit','reader:launch','reader:study'])
    assert.ok(HANDBOOK.includes(tool),tool);
});

test('Free practice events keep finite readouts and waveforms across four devices',()=>{
  const options=[['vent',{},11],['rhc',{},21],['ecmo',{},9],
    ...['CP','5.5','RP','ecmella'].map(mode=>['impella',{mode},2])];
  for(const [room,seed,minimum] of options){
    const practice=LABS[room](0,{...seed});
    assert.ok(practice.faults.length>=minimum,room);
    assert.equal(new Set(practice.faults.map(f=>f.id)).size,practice.faults.length);
    for(const {id} of practice.faults){
      const m=LABS[room](0,{...seed});
      m.step(0);
      const fault=m.faults.find(f=>f.id===id);
      assert.ok(fault.label&&typeof fault.run()==='string',room+' '+id);
      for(let i=0;i<40;i++){
        const state=m.step(.05);
        for(const {key} of m.metrics)assert.ok(Number.isFinite(state.v[key]),room+' '+id+' '+key);
        const wave=m.sample(i*.05,state.v);
        for(const {key} of m.waves)assert.ok(Number.isFinite(wave[key]),room+' '+id+' '+key);
      }
    }
  }
});

test('Practice engine reveals loss of compliance and ECMO air alarms',()=>{
  const v=LABS.vent(0,{});
  const start=v.step(0).v;
  v.settings.ptC=25;
  const stiff=v.step(0).v;
  assert.ok(stiff.crs<start.crs&&stiff.plat>start.plat);
  const circuit=LABS.ecmo(0,{});
  circuit.step(0);
  circuit.faults.find(x=>x.id==='air').run();
  const alarm=circuit.step(.1);
  assert.ok(alarm.circuit.bubble&&alarm.alarms.length>0);
});

test('The 30 chapter diagrams and 4 device illustrations are wired into the handbook',()=>{
  const plates=HANDBOOK.slice(HANDBOOK.indexOf(';(()=>{\n// Sơ đồ tự biên soạn.'),HANDBOOK.indexOf('window.pccPlate=i=>plates[i];')+'window.pccPlate=i=>plates[i];\n})();'.length);
  const {pccPlate}=runInNewContext(plates+'\n;({pccPlate:window.pccPlate})',{window:{}});
  const drawings=new Set();
  for(let i=1;i<=30;i++){
    const {title,svg,caption}=pccPlate(i);
    assert.ok(title&&caption&&svg.includes('<svg')&&!svg.includes('NaN'));
    drawings.add(svg);
  }
  assert.equal(drawings.size,30);
  for(const room of Object.keys(CASES))assert.ok(source.includes('deviceViews.'+room+'='));
});

test('Each of the 86 replays matches the reference table for that particular simulation',()=>{
  const build=source.slice(source.indexOf('function playback(k,d){'),source.indexOf('let movieFrame=0;'));
  const {playback}=runInNewContext(build+'\n;({playback})',{LABS,getVal:(knob,value)=>String(value)});
  for(const [key,rows] of Object.entries(CASES)){
    for(const d of rows){
      const {model,frames,intervention,end}=playback(key,d);
      for(const [t,col] of [[0,1],[intervention+10,2],[end,3]]){
        const at=frames.find(f=>Math.abs(f.t-t)<.001);
        for(const line of d.demo[1][1].split('\n').slice(1)){
          const cells=line.split('\t');
          const m=model.metrics.find(a=>a.label+(a.unit?' ('+a.unit+')':'')===cells[0]);
          assert.equal(at.v[m.key].toFixed(m.digits).replace('.',','),cells[col],d.code+' '+cells[0]);
        }
      }
    }
  }
});

test('Embedded teaching media and the original offline files match byte for byte',()=>{
  const block=source.slice(source.indexOf('/* ICU_MEDIA_BEGIN */'),source.indexOf('/* ICU_MEDIA_END */'));
  const assets=JSON.parse(block.slice(block.indexOf('{'),block.lastIndexOf('}')+1));
  assert.equal(Object.keys(assets).length,20);
  for(const file of Object.keys(assets)){
    assert.ok(/^(?:us[0-4]\.webp|(?:M01|T06|E03|I03|scan(?:\d|10))\.mp4)$/.test(file));
    const bytes=readFileSync(new URL('../docs/icu-lab/media/'+file,import.meta.url));
    assert.ok(bytes.length>512&&bytes.equals(Buffer.from(assets[file].split(',')[1],'base64')),file);
  }
});
