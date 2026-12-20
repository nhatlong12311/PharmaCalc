import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

// Readings from the public simulator UI in Free play. See docs/icu-lab/doi-chieu-mo-phong.md.
// Each row contains the case ID, control, new setting and successive displays, in field order.
// A null sample means the reference clock stopped before that observation.
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const data=JSON.parse(read('./fixtures/icu-response.json'));
const app=read('../docs/icu-lab/ICU-Lab-Viet.html');
const src=app.slice(app.indexOf('const HANDBOOK='),app.indexOf('const $=id=>document.getElementById'));
const {LABS,CASES}=runInNewContext(src+'\n;({LABS,CASES})',{}, {timeout:3000});

// Maximum absolute difference for a single observation and mean over the room.
// These are software regression limits in display units, not clinical thresholds.
const limits={
  vent:{pip:[2,.3],auto:[1,.1],spo2:[2,.55],map:[4,.7],paco2:[3,.4],pao2:[28,2.5]},
  rhc:{map:[2,.4],co:[.2,.04],ra:[1,.15],pcwp:[1,.15],urine:[5,.7],lac:[.3,.09]},
  ecmo:{map:[2,.4],flow:[.07,.01],pven:[4,.4],spo2:[4,.6],paco2:[20,1.4],pao2Sim:[5,.75]},
  impella:{map:[5,1.1],flow:[.1,.05],co:[.3,.1],pcwp:[1,.1],urine:[8,1.4],lactate:[.2,.1]}
};

for(const [room,cases] of Object.entries(CASES)){
  test(room+' bedside response against recorded baselines and single-control trials',()=>{
    const stats={};
    for(const {code,n,seed} of cases){
      const trials=data.trials.filter(row=>row[0]===code);
      assert.equal(new Set(trials.map(row=>row[1])).size,room==='vent'?5:4,code);
      for(const [,key,value,...samples] of trials){
        const model=LABS[room](n,{...seed});
        let frame=model.step(0);
        const advance=seconds=>{
          for(let i=0;i<seconds*60;i++)frame=model.step(1/60);
        };
        if(key!=='rest'){
          advance(2);
          const action={volume:room==='rhc'?'volumeup':'fluid',pressor:'pressorup',ino:'inoup'}[key];
          if(action)model.actions.find(item=>item.id===action).run();
          else model.settings[key]=value;
          frame=model.step(0);
          assert.equal(model.settings[key],value,code+' '+key);
        }
        let previous=0;
        const times=key==='rest'?data.rest:data.after;
        assert.equal(samples.length,times.length);
        for(const [index,seconds] of times.entries()){
          advance(seconds-previous);
          previous=seconds;
          const expected=samples[index];
          if(!expected)continue;
          for(const [j,name] of data.fields[room].entries()){
            const field=code==='I16'&&name==='co'?'coLV':name;
            const precision=name==='flow'&&room==='ecmo'?2:['co','flow','lac','lactate'].includes(name)?1:0;
            const actual=Number(frame.v[field].toFixed(precision));
            const error=Math.abs(actual-expected[j]);
            const stat=stats[name]??={sum:0,n:0};
            stat.sum+=error;
            stat.n++;
            assert.ok(error<=limits[room][name][0]+1e-8,`${code} ${key} +${seconds}s ${field} ${actual} vs ${expected[j]}`);
          }
        }
      }
    }
    for(const [name,[,bound]] of Object.entries(limits[room])){
      const {sum,n}=stats[name];
      assert.ok(sum/n<=bound,`${name} mean absolute error ${sum/n} exceeds ${bound}`);
    }
  });
}

test('M02 suction lowers resistance first and clears trapped gas over several breaths',()=>{
  const m=LABS.vent(2,CASES.vent[1].seed);
  const initial=m.step(0).v;
  assert.equal(initial.raw,24);
  assert.equal(Math.round(initial.auto),6);
  m.actions.find(a=>a.id==='suction').run();
  const next=m.step(0).v;
  assert.equal(next.raw,12);
  assert.equal(Math.round(next.auto),4);
  for(let j=0;j<240;j++)m.step(1/60);
  assert.equal(Math.round(m.step(0).v.auto),0);
});

test('No membrane clearance without blood flow, even with higher indicated sweep',()=>{
  for(const n of [14,19]){
    const m=LABS.ecmo(n,CASES.ecmo[n-1].seed);
    const start=m.step(0).v;
    m.settings.sweep+=1;
    m.settings.rpm+=200;
    for(let j=0;j<300;j++)m.step(1/60);
    const v=m.step(0).v;
    assert.equal(v.flow,0);
    assert.equal(v.dp,0);
    assert.ok(v.paco2>=start.paco2);
    assert.ok(v.temp<start.temp);
  }
});

test('Longer single adjustments at 30 s and 60 s where the reference case kept running',()=>{
  const counts=[0,0];
  const bounds={map:2,hr:2,spo2:1,paco2:1,co:.1,flow:.01,urine:2};
  assert.equal(new Set(data.extended.map(row=>row[0])).size,86);
  for(const [code,key,value,...samples] of data.extended){
    const room=Object.keys(CASES).find(k=>CASES[k].some(d=>d.code===code));
    const {n,seed}=CASES[room].find(d=>d.code===code);
    const m=LABS[room](n,{...seed});
    let frame=m.step(0);
    for(let i=0;i<120;i++)frame=m.step(1/60);
    if(key==='volume')m.actions.find(a=>a.id==='volumeup').run();
    else m.settings[key]=value;
    frame=m.step(0);
    for(const [index,expected] of samples.entries()){
      if(!expected)break;
      for(let i=0;i<1800;i++)frame=m.step(1/60);
      counts[index]++;
      for(const [j,name] of data.extendedFields[room].entries()){
        const field=code==='I16'&&name==='co'?'coLV':name;
        const precision=name==='flow'?2:name==='co'?1:0;
        const actual=Number(frame.v[field].toFixed(precision));
        assert.ok(Math.abs(actual-expected[j])<=bounds[name]+1e-8,
          `${code} ${key} +${30*(index+1)}s ${field} ${actual} vs ${expected[j]}`);
      }
    }
  }
  assert.deepEqual(counts,[78,69]);
});

test('Late loss of pulsatility triggers a rhythm warning, then responds to the simulated team',()=>{
  for(const n of [5,6,14,16,19,24,25,26]){
    const {seed,plan,code}=CASES.ecmo[n-1];
    const m=LABS.ecmo(n,{...seed});
    let frame=m.step(0);
    assert.notEqual(frame.circuit.phase,'pea',code);
    for(let i=0;i<1200;i++)frame=m.step(.05);
    assert.equal(frame.circuit.phase,'pea',code);
    assert.equal(frame.v.pp,0);
    assert.ok(frame.alarms.length);
    m.actions.find(a=>a.id==='cpr').run();
    const support=m.step(.05);
    assert.ok(support.circuit.cpr&&support.v.map>frame.v.map,code);
    for(const step of plan){
      if(typeof step==='string')m.actions.find(a=>a.id===step).run();
      else Object.assign(m.settings,step);
      m.step(0);
    }
    for(let i=0;i<300;i++)frame=m.step(.05);
    assert.notEqual(frame.circuit.phase,'pea',code);
    assert.ok(frame.v.pp>0&&!frame.circuit.cpr,code);
  }
});
