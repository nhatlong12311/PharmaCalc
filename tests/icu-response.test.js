import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

// Readings from the public simulator UI in Free play. See docs/icu-lab/doi-chieu-mo-phong.md and doi-chieu-ecmo.md.
// Each row contains the case ID, control, new setting and successive displays, in field order.
// A null sample means the reference stopped or skipped that second.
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
  ecmo:{map:[2,.22],flow:[.07,.04],pven:[4,.6],spo2:[3,.55],paco2Sim:[1,.25],pao2Sim:[2,1.2],
    pintSim:[1,1],partSim:[1,1],dpSim:[1,.12],phSim:[.02,.005],hco3Sim:[1,.25]},
  impella:{map:[4,1],flow:[.3,.08],co:[.3,.1],pcwp:[2,.4],urine:[12,1.3],lactate:[.6,.1]}
};

// Oscillating inlet pressure and blood flow cannot be phase-aligned using
// integer timestamps. Keep strict pointwise bounds for stable-flow trials.
function chatter(code,key){
  return ['E04','E10','E12','E29'].includes(code)||key==='rpm'&&['E03','E13','E23'].includes(code);
}
const pulsatile={map:5,flow:.7,pven:13,spo2:3,pao2Sim:21,pintSim:18,partSim:18,hr:6};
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
            const precision=name==='phSim'||name==='flow'&&room==='ecmo'?2:['co','flow','lac','lactate'].includes(name)?1:0;
            const actual=Number(frame.v[field].toFixed(precision));
            const error=Math.abs(actual-expected[j]);
            const stat=stats[name]??={sum:0,n:0};
            stat.sum+=error;
            stat.n++;
            const max=chatter(code,key)?pulsatile[name]??limits[room][name][0]:limits[room][name][0];
            assert.ok(error<=max+1e-8,`${code} ${key} +${seconds}s ${field} ${actual} vs ${expected[j]}`);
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
  const bounds={map:2,hr:2,spo2:1,paco2:1,co:.1,flow:.01,urine:2,pao2Sim:2,paco2Sim:1,pintSim:1,partSim:1,dpSim:1};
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
        const max=chatter(code,key)?pulsatile[name]??bounds[name]:bounds[name];
        assert.ok(Math.abs(actual-expected[j])<=max+1e-8,
          `${code} ${key} +${30*(index+1)}s ${field} ${actual} vs ${expected[j]}`);
      }
    }
  }
  assert.deepEqual(counts,[78,70]);
});

test('Late loss of pulsatility triggers a rhythm warning, then responds to the simulated team',()=>{
  for(const n of [5,6,14,16,19,25,26]){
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

// Case, first change at second 2, reference clock, result, readouts,
// then the second run's additional actions (at 4 and 6 s) and result.
const endpoints=JSON.parse(read('./fixtures/icu-endpoints.json'));
test('17 short cases and 17 early interventions match the recording through its final reading',()=>{
  assert.equal(new Set(endpoints.map(row=>row[0])).size,17);
  assert.equal(endpoints.filter(row=>row[4]==='Case failed').length,15);
  for(const [code,key,value,time,status,ref,actions,otherTime,otherStatus,otherRef] of endpoints){
    const room=Object.keys(CASES).find(k=>CASES[k].some(d=>d.code===code));
    const {n,seed}=CASES[room].find(d=>d.code===code);
    for(const [end,result,expected,extra] of [[time,status,ref,[]],[otherTime,otherStatus,otherRef,actions]]){
      const m=LABS[room](n,{...seed});
      let frame=m.step(0),tick=0;
      const failed=result==='Case failed';
      const desc=code+(extra.length?' '+extra.join('+'):'')+' at '+end+'s';
      // Capture failure on the first frame within the reference second.
      // Do not keep advancing after the case has stopped.
      for(;tick<60*(end+1);tick++){
        if(tick===120){
          if(key==='volume')m.actions.find(a=>a.id==='volumeup').run();
          else m.settings[key]=value;
          frame=m.step(0);
        }
        const index=tick/120-2;
        if(extra[index]){
          m.actions.find(a=>a.id===extra[index]).run();
          frame=m.step(0);
        }
        if(frame.failure||!failed&&tick===60*end)break;
        frame=m.step(1/60);
      }
      assert.equal(!!frame.failure,failed,desc);
      assert.equal(Math.floor(tick/60),end,desc);
      const bounds={hr:3,map:1,co:.1,spo2:1,pao2:1,flow:.1,paco2:1,pfhb:1,pint:1,part:1,dp:1,temp:.1};
      for(const [field,target] of Object.entries(expected)){
        const precision=field==='flow'&&room==='ecmo'?2:['co','flow','temp'].includes(field)?1:0;
        const actual=Number((frame.v[field+'Sim']??frame.v[field]).toFixed(precision));
        const bound=code==='E04'?({pao2:10,flow:.4,pint:10,part:10}[field]??bounds[field]):bounds[field];
        assert.ok(Math.abs(actual-target)<=bound+1e-6,[desc,field,actual,target].join(' '));
      }
    }
  }
});

test('Late I14 failure, sustained support in I10 and improved oxygenation in E24',()=>{
  for(const [room,n,key,value,seconds] of [['impella',14,'p',6,65],['impella',10,'p',7,100],['ecmo',24,'sweep',5.5,62]]){
    const {seed,code}=CASES[room][n-1];
    const m=LABS[room](n,{...seed});
    let frame=m.step(0),tick=0;
    for(;tick<seconds*60&&!frame.failure;tick++){
      if(tick===120){m.settings[key]=value;m.step(0)}
      frame=m.step(1/60);
    }
    if(code==='I14'){
      assert.ok(frame.failure);
      assert.equal(Math.floor(tick/60),64);
    }else assert.ok(!frame.failure,code);
    if(code==='E24')assert.ok(frame.v.hr>90&&frame.v.spo2>=81&&frame.circuit.phase!=='pea');
  }
});

test('ECMO distinguishes sweep-off, stopped pump and restart, including a failing membrane',()=>{
  // UI observations at +9 s with repeated -RPM presses, followed by +RPM.
  // Stopped readings keep the reference display separate from the circuit.
  for(const [n,oxygen,map,rpm,flow,pint,part,dp,after] of [
    [1,58,63,2600,3.07,94,108,14,100],
    [3,58,63,3400,4.01,116,132,16,145],
    [5,46,64,3600,4.25,150,173,23,108],
    [7,118,42,2200,2.60,81,95,14,167],
    [8,105,45,3600,4.25,122,138,16,190]
  ]){
    const {seed,code}=CASES.ecmo[n-1];
    const m=LABS.ecmo(n,{...seed});
    let frame=m.step(0);
    const wait=sec=>{for(let j=0;j<sec*60;j++)frame=m.step(1/60)};
    const set=(key,val)=>{m.settings[key]=val;frame=m.step(0)};
    wait(2);
    while(m.settings.rpm>0)set('rpm',Math.max(0,m.settings.rpm-200));
    wait(9);
    const v=frame.v;
    for(const key of ['qa','qv','flow','qeff','dp','pint','part','post'])assert.equal(v[key],0,code+' '+key);
    assert.deepEqual([v.pintSim,v.partSim,v.dpSim],[2,3,1]);
    assert.equal(Math.round(v.pao2Sim),oxygen,code);
    assert.equal(Math.round(v.map),map,code);
    assert.ok(Math.abs(v.temp-33.4)<.4);
    wait(51);
    assert.ok(Math.abs(frame.v.temp-26.2)<.3);
    while(m.settings.rpm<rpm)set('rpm',m.settings.rpm+200);
    const u=frame.v;
    assert.equal(+u.flow.toFixed(2),flow,code);
    assert.deepEqual([u.pintSim,u.partSim,u.dpSim],[pint,part,dp],code);
    assert.ok(Math.abs(Math.round(u.pao2Sim)-after)<=1,code);
    assert.ok(Math.abs(u.pint-u.part-u.dp)<1e-6&&u.post>0,code);
    set('sweep',0);
    assert.equal(frame.v.flow,u.flow);
    wait(5);
    assert.ok(frame.v.paco2>u.paco2&&frame.v.flow>0,code);
  }
});

test('No support from sweep or FdO₂ when there is no flow, across all circuit types',()=>{
  for(const {n,seed,code} of CASES.ecmo){
    const check=(sweep,fdo2)=>{
      const m=LABS.ecmo(n,{...seed});
      m.step(0);Object.assign(m.settings,{rpm:0,sweep,fdo2});
      let frame=m.step(0);
      for(let j=0;j<300;j++)frame=m.step(1/60);
      const v=frame.v;
      assert.ok(m.metrics.every(metric=>Number.isFinite(v[metric.key])),code);
      assert.equal(v.flow,0,code);
      return [v.pao2,v.spo2,v.paco2,v.ph,v.map,v.dp,v.temp];
    };
    assert.deepEqual(check(0,.21),check(10,1),code);
  }
});
