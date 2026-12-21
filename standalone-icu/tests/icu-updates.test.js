// Exercises the simulation engine shipped on the standalone site. The reference
// model is docs/icu-lab/ICU-Lab-Viet.html in the same PharmaCalc release.
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
// Load the data and physiological models, stopping before any browser UI code.
const start=source.indexOf('const HANDBOOK=');
const end=source.indexOf('const $=id=>document.getElementById',start);
assert.ok(start>0&&end>start);
const {HANDBOOK,CASES,LABS,BEDS}=runInNewContext(source.slice(start,end)+'\n;({HANDBOOK,CASES,LABS,BEDS})',{}, {timeout:3000});

test('Case data and models match the ICU Lab reference in this release',()=>{
  // Hash the reference from const CASES= up to the first UI declaration.
  // Check the original reference again before advancing the expected digest.
  const data=source.slice(source.indexOf('const CASES='),end);
  assert.equal(createHash('sha256').update(data).digest('hex'),
    'c90fe4e5615b09e71dec9204c2e87b25de6fbab45b7f78dd162f287e657d04aa');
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

test('Reader exercises and the question bank cover all chapters and cases',()=>{
  const codes=[...HANDBOOK.matchAll(/<details id="b([^"]+)"/g)].map(([,code])=>code);
  assert.equal(new Set(codes).size,369);
  assert.equal(codes.filter(x=>x.startsWith('21.')).length,48);
  assert.equal(codes.filter(x=>x.startsWith('K')).length,21);
  const scenarioCodes=new Set(Object.values(CASES).flat().map(c=>c.code));
  const questions=codes.flatMap(code=>scenarioCodes.has(code)?[0,1,2].map(i=>code+':'+i):code);
  assert.equal(new Set(questions).size,541);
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

test('Offline teaching films and sonograms match the merged ICU media sources',()=>{
  const hashes={
    'E03.mp4':'3f9157fbe2166219c2725e60fc1c8e0497b0fba89e00fdb8d7feefe434de8417',
    'I03.mp4':'014d640cf4d68fb4b111bb3386a63d61bd62e3607fd1a6d3737debe325b92506',
    'M01.mp4':'07f1cafd0d0d362a9238c71b90c9617c2a4e8e6bfd53f8ffd6bfd967213ff1b3',
    'T06.mp4':'159b8c6341a09a1491ef393a36494070da3006877d349f0191cd9793c1c5cbb0',
    'scan0.mp4':'eb00bc79ee2f014a8eb0836132bb5ad4180382cc0fcf2114eeb3934e4530d05a',
    'scan1.mp4':'dacde923e3b736897143ffebec9d2b0f52d7f10b11c6740c9ebc04a661d03fd8',
    'scan10.mp4':'9100ee2aa42e15e45d4720991572cefaa5790420c7eb0ba8c913eafe1789746f',
    'scan2.mp4':'4f3fb338ef435e936099f1b40ecae72a730f93133551400542df4af5f5f733ba',
    'scan3.mp4':'09d77958a1adf62dacdad34ed539b0d4d4c1d860ec5da03e201b346567824744',
    'scan4.mp4':'a2ab4883d4b28c3992fa8cd739becce4f4aa0eb8a32b30bf01d7c5f4fc05e6d9',
    'scan5.mp4':'d607674aa3755b3cb50006902556dbc85ea29bdd5fbc80eb0702d1e68313dcfd',
    'scan6.mp4':'ba7dc7051be39673f23dccfaf85776aaab2bc2659171d1114caf52065489179f',
    'scan7.mp4':'3803b1b3c947b10d396e01c2ebfa949396e642e16042fd27c0f0d66e4a521233',
    'scan8.mp4':'ef65c3238eb5449998e0484e5711b36d64e8f708790b815a796134cdfce7fae4',
    'scan9.mp4':'8e9bfb5fed107e7e45ddbb07961f422b794956b1db874ca52c448f77d2fe1cad',
    'us0.webp':'94b779fb2d86d8162ce566517e6af046e37de759c2bec2e7eb4f73475cf90297',
    'us1.webp':'0339672f9702835410aae574ab29b114225ba8f9fd53d60abb885497712d0c9a',
    'us2.webp':'e900dffe0c53dbf910084113ab8c9747fa7beb28ec8b5e8c1f04b21ad6b8f876',
    'us3.webp':'0ec683136ae73fd895ae0d12f6aa1c382eaa83ef26060a718269b67d1422fb80',
    'us4.webp':'79fee739773d4fd3354f038a7922fbe1071c3fedfcc45baf340671100d5bca89',
  };
  for(const [name,hash] of Object.entries(hashes)){
    const bytes=readFileSync(new URL('../dist/media/'+name,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,name);
  }
});

function simulatedCase(room,n){
  const model=LABS[room](n,{...CASES[room][n-1].seed});
  const advance=(seconds=0)=>{
    let frame=model.step(0);
    for(let i=0;i<60*seconds;i++)frame=model.step(1/60);
    return frame;
  };
  const action=id=>model.actions.find(a=>a.id===id).run();
  return {settings:model.settings,advance,action};
}

test('M01 separates the mechanical response from gas exchange and updates oxygen after FiO₂',()=>{
  assert.ok(HANDBOOK.includes(CASES.vent[0].brief));
  assert.ok(!HANDBOOK.includes('Áp lực đỉnh 34 cmH₂O.'));
  const {settings,advance}=simulatedCase('vent',1);
  const a=advance(1).v;
  assert.equal(Math.round(a.pip),32);
  assert.equal(Math.round(a.plat),24);
  assert.equal(a.crs,44);
  assert.equal(a.raw,10);
  settings.vt=650;
  const b=advance().v;
  assert.ok(b.plat<a.plat&&b.pip<a.pip);
  assert.equal(b.paco2,a.paco2);
  const c=advance(4).v;
  assert.ok(c.paco2>b.paco2&&c.ph<b.ph);
  settings.rr=18;
  const d=advance(4).v;
  assert.ok(d.paco2<c.paco2&&d.ph>c.ph);
  settings.fio2=70;
  assert.equal(advance().v.pao2,d.pao2);
  assert.ok(advance(4).v.pao2>d.pao2+30);
});

test('E03 separates suction, sweep and oxygen fraction, and E25 conserves split flow',()=>{
  const {settings,advance}=simulatedCase('ecmo',3);
  const baseline=advance().v;
  settings.rpm=4000;
  const {v,alarms}=advance(5);
  assert.ok(alarms.some(s=>s.includes('Hút xẹp')));
  assert.ok(v.flow<baseline.flow&&v.pven<baseline.pven&&v.pfhb>baseline.pfhb);
  assert.ok(Math.abs(v.pint-v.part-v.dp)<1e-7);
  settings.rpm=3400;
  assert.ok(advance().v.flow>v.flow);
  const before=advance(5).v;
  settings.fdo2=.9;
  const after=advance(4).v;
  assert.ok(after.post>before.post&&after.spo2>before.spo2);
  assert.equal(after.paco2,before.paco2);
  settings.sweep=4.5;
  const gas=advance(4).v;
  assert.ok(gas.paco2<50&&gas.ph>after.ph);
  assert.equal(gas.flow,after.flow);
  const hybrid=simulatedCase('ecmo',25);
  const low=hybrid.advance().v;
  hybrid.settings.res=48;
  const high=hybrid.advance().v;
  assert.ok(high.qa>low.qa&&high.qv<low.qv);
  assert.ok(Math.abs(high.qa+high.qv-high.flow)<1e-7);
});

test('A failed ECMO drive cannot deliver flow even when the operator raises the setpoint',()=>{
  const circuit=LABS.ecmo(0,{});
  circuit.step(0);
  circuit.faults.find(a=>a.id==='drive').run();
  circuit.settings.rpm=4400;
  const {v,alarms}=circuit.step(1/60);
  for(const key of ['rpm','flow','qa','qv','dp','qeff'])assert.equal(v[key],0,key);
  assert.equal(circuit.settings.rpm,4400);
  assert.ok(alarms.length);
  circuit.actions.find(a=>a.id==='drive').run();
  assert.ok(circuit.step(.05).v.flow>0);
});

test('T01 volume response evolves with time and T06 invalid wedge resolves only after confirmation',()=>{
  const {advance,action}=simulatedCase('rhc',1);
  const a=advance().v;
  action('volumeup');
  const b=advance(1).v,c=advance(4).v;
  assert.ok(a.co<b.co&&b.co<c.co&&c.co>4);
  assert.ok(c.map>a.map&&c.ra>a.ra&&c.pcwp>a.pcwp);
  assert.ok(Math.abs(c.cpo-c.map*c.co/451)<1e-7);
  const t6=simulatedCase('rhc',6);
  const before=t6.advance(3).v;
  assert.ok(before.flat&&before.pcwp>before.pa);
  t6.action('confirm');
  const after=t6.advance(3).v;
  assert.ok(!after.flat&&after.pcwp<after.pa);
  assert.equal(after.pcwp,12);
  assert.equal(after.pvr,2.5);
});

test('Impella P-level supports a filled ventricle but a depleted inlet is flow limited',()=>{
  const {settings,advance}=simulatedCase('impella',1);
  const a=advance(1).v;
  settings.p=4;
  const b=advance(5).v;
  assert.ok(b.co>a.co&&b.flow>a.flow&&b.map>a.map&&b.lactate>a.lactate);
  settings.p=6;
  const c=advance(5).v;
  assert.ok(c.cpo>b.cpo&&c.pcwp<b.pcwp&&c.lactate<b.lactate);
  assert.ok(Math.abs(c.cpo-c.map*c.co/451)<1e-7);
  const depleted=simulatedCase('impella',2);
  const low=depleted.advance(4).v;
  assert.ok(low.suction>.5&&low.flow<1);
  depleted.settings.p=7;
  const lower=depleted.advance(4).v;
  assert.ok(lower.flow<low.flow&&lower.suction>.5&&lower.pfhb>low.pfhb);
  depleted.settings.p=5;
  depleted.action('fluid');depleted.action('fluid');
  const recovered=depleted.advance(6).v;
  assert.ok(recovered.suction<.1&&recovered.flow>2);
});
