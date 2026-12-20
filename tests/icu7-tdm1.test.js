import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluate} from '../src/icu/core.js';
import calc from '../src/icu7/tdm1.js';

function run(id,p={},sample=false){
  const c=calc.find(item=>item.id===id);
  return evaluate(c,{...(sample?c.sample:{}),...p});
}
function values(id,p={},sample=false){
  return run(id,p,sample).rows.map(row=>row[1]);
}
const example=(id,p)=>values(id,p,true);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);

test('A1 · enoxaparin DVT renal cut, prevention and protamine timing',()=>{
  const tx=crcl=>values('enox-label',{crcl,use:'treat',weight:70});
  assert.deepEqual(tx(30),[70,105]);
  assert.deepEqual(tx(29.99),[70]);
  assert.deepEqual(values('enox-label',{crcl:20,use:'prevent',weight:70}),[30]);
  assert.deepEqual(values('enox-protamine',{dose:60,hours:8}),[60]);
  assert.deepEqual(values('enox-protamine',{dose:60,hours:8.1}),[30]);
});
test('A1 · preserve anti-Xa gaps and withhold signal, enforce Xa sampling and exclusions',()=>{
  const apply=(xa,p={})=>run('enox-anti-xa',{use:'tx',dose:100,peak:'yes',xa,crcl:30,obesity:'no',...p});
  for(const [x,d] of [[0.34,125],[0.35,110],[0.49,110],[0.5,100],[1.1,100],[1.2,80],[1.5,80],[1.6,70],[2,70],[2.01,60]]){
    assert.equal(apply(x).rows[1][1],d);
  }
  for(const x of [0.495,1.15,1.55])assert.throws(()=>apply(x),/khoảng trống/);
  assert.match(apply(2.01).warnings[0],/ngừng liều/);
  for(const p of [{peak:'no'},{obesity:'yes'},{crcl:29.99}])assert.throws(()=>apply(0.4,p));
  assert.equal(apply(0.25,{use:'bid'}).rows[1][1],100);
  assert.equal(apply(0.25,{use:'qd'}).rows[1][1],110);
  assert.throws(()=>apply(0.6,{use:'qd',dose:10}),/không dương/);
});
test('A2 · Raschke and aPTT example, ACS caps and protamine cap',()=>{
  assert.deepEqual(example('ufh-start'),[5600,12.6,1260]);
  assert.deepEqual(example('ufh-adjust'),[14,1400,20,2800]);
  assert.deepEqual(example('ufh-start',{use:'acs',weight:100}),[4000,10,1000]);
  assert.deepEqual(values('ufh-protamine',{dose:6100}),[50]);
  assert.throws(()=>example('ufh-start',{units:'25.000'}),/nhầm đơn vị/);
  assert.throws(()=>example('ufh-start',{volume:0}));
});
test('A2 · aPTT and anti-Xa intervals enforce literal bounds, exclusions and separate holds',()=>{
  const xa=x=>run('ufh-adjust',{type:'xa',xa:x},true);
  for(const x of [0.1,0.295,0.705])assert.throws(()=>xa(x),/hai bậc|khoảng trống/);
  for(const [x,r] of [[0.09,22],[0.11,20],[0.29,20],[0.3,18],[0.7,18],[0.71,16],[1,16],[1.01,14]]){
    assert.equal(xa(x).rows[2][1],r);
  }
  assert.match(xa(0.8).warnings[0],/ngừng 1 giờ/);
  assert.match(xa(1.01).warnings[0],/đo mỗi giờ/);
  const a=aptt=>run('ufh-adjust',{aptt},true);
  for(const [x,r] of [[34,22],[35,20],[45,20],[46,18],[70,18],[71,16],[90,16],[91,15]]){
    assert.equal(a(x).rows[2][1],r);
  }
  for(const x of [45.1,70.9])assert.throws(()=>a(x),/khoảng trống/);
  assert.equal(a(71).warnings.length,0);
  assert.match(a(91).warnings[0],/ngừng 1 giờ/);
  assert.throws(()=>example('ufh-adjust',{weight:90}),/35.000/);
  assert.throws(()=>example('ufh-adjust',{match:'no'}),/xác nhận/);
  assert.throws(()=>example('ufh-adjust',{rate:2,aptt:90}),/không dương/);
});
test('A3 · digoxin example, route constraints, CL unit and whole vials',()=>{
  assert.deepEqual(example('digoxin-crcl'),[120,600,20]);
  assert.throws(()=>example('digoxin-crcl',{load:12.1}),/tĩnh mạch/);
  assert.throws(()=>example('digoxin-crcl',{crcl:431}),/100%/);
  assert.throws(()=>example('digoxin-crcl',{route:'tab',load:9.9}),/uống/);
  near(values('digoxin-css',{route:'tab',cl:5,css:'0,7',hours:24})[0],120);
  assert.deepEqual(values('digoxin-fab',{weight:70,level:3}),[3]);
  assert.deepEqual(values('digoxin-fab',{weight:100,level:2}),[2]);
});
test('A4 · sodium loading, albumin alternatives, Michaelis–Menten Km=5 and stability gate',()=>{
  near(example('phenytoin-sodium-load')[0],684.78260869565);
  near(example('phenytoin-sodium-load',{type:'extra',measured:10})[0],42*5/0.92);
  assert.throws(()=>example('phenytoin-sodium-load',{type:'extra',measured:15}),/vượt đích/);
  const levels=example('phenytoin-albumin-icu');
  near(levels[0],12);near(levels[1],8.82352941176);near(levels[2],20);
  assert.throws(()=>example('phenytoin-albumin-icu',{alb:20}));
  const [amount,vmax]=example('phenytoin-mm-icu');
  near(vmax,448.5);near(amount,359.21052631579);
  assert.throws(()=>example('phenytoin-mm-icu',{stable:'no'}),/ổn định/);
  assert.throws(()=>example('phenytoin-mm-icu',{css:0}));
});
test('A5 · valproate example, hepatic and interaction exclusions, ESETT cap and Hermida limits',()=>{
  assert.deepEqual(example('valproate-load'),[660]);
  for(const p of [{carba:'yes'},{liver:'yes'},{target:80,measured:80}])assert.throws(()=>example('valproate-load',p));
  assert.deepEqual(example('valproate-load',{type:'esett',weight:100}),[3000]);
  const norm=(level,exclusion='no')=>values('valproate-hermida',{fraction:13,level,exclusion});
  assert.deepEqual(norm(60),[120]);
  assert.throws(()=>norm(75),/Hermida/);
  assert.throws(()=>norm(60,'yes'),/Hermida/);
});
