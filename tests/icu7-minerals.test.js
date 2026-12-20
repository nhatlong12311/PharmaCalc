import test from 'node:test';
import assert from 'node:assert/strict';
import minerals from '../src/icu7/minerals.js';
import {evaluate,activeValues} from '../src/icu/core.js';

const tools=Object.fromEntries(minerals.map(t=>[t.id,t]));
const run=(id,raw={})=>evaluate(tools[id],{...tools[id].sample,...raw});
const values=out=>out.rows.map(row=>row[1]);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);
const phosphate=p=>run('potassium-phosphate',p);

test('Điện giải mục 6 · tái hiện cả 10 dòng magnesi, phosphat, calci và toan kiềm',()=>{
  const examples=minerals.filter(t=>t.sample);
  assert.equal(examples.length,7);
  for(const t of examples){
    const result=evaluate(t,t.sample);
    assert.ok(result.steps.length);
    assert.ok(result.steps.every(s=>!s.match(/undefined|Infinity|NaN/)));
  }
  const [meq,mmol,delta]=values(run('mgso4-conversion'));
  near(meq,32.48); near(mmol,16); near(delta,0.6);
  const [amount,k,volume,hours]=values(phosphate());
  near(amount,22.4); near(k,32.928); near(volume,22.4/3); near(hours,3.3);
  assert.equal(Math.round(k),33);
  assert.equal(volume.toFixed(1),'7.5');
  near(values(run('calcium-albumin'))[0],8.8);
  near(values(run('bicarbonate-gap'))[0],140);
  assert.deepEqual(values(run('albumin-ag')),[23,18]);
  assert.deepEqual(values(run('winter-paco2')),[23,'21–25']);
  near(values(run('osmotic-pressure'))[0],2*128+600/18);
  assert.equal(Math.round(values(run('osmotic-pressure'))[0]),289);
});

test('Kali phosphat · không bỏ qua điều kiện kali, calci, thận và thiếu dữ liệu',()=>{
  for(const potassium of ['high','unknown'])assert.throws(()=>phosphate({potassium}),/kali/i);
  assert.throws(()=>phosphate({calcium:'no'}),/calci/i);
  assert.throws(()=>phosphate({renal:'other'}),/thận/i);
  for(const key of Object.keys(tools['potassium-phosphate'].sample))assert.throws(()=>phosphate({[key]:''}));
  assert.throws(()=>phosphate({renal:'moderate',factor:0.33}),/0,32/);
  near(values(phosphate({renal:'moderate'}))[0],22.4);
  assert.throws(()=>phosphate({stock:0}));
});

test('Kali phosphat · đúng ranh giới, không tự điền khoảng thiếu',()=>{
  const amount=(p,factor,lowerNormal)=>values(phosphate({p,factor,lowerNormal}))[0];
  near(amount(0.99,0.44),30.8);
  near(amount(1,0.32),22.4);
  near(amount('1,7',0.43),30.1);
  assert.throws(()=>amount(1.75,0.32),/Không nội suy/);
  assert.throws(()=>amount(1.8,0.16),/Giới hạn dưới/);
  near(amount('1,8','0,16',2.5),11.2);
  assert.throws(()=>amount(2.51,0.2,2.5),/không dưới/);
  assert.throws(()=>amount(1.5,0.44),/0,32–0,43/);
  assert.ok(phosphate().warnings.some(s=>s.includes('2 giờ')));
  assert.ok(!phosphate({p:1.5}).warnings.some(s=>s.includes('2 giờ')));
});

test('Kali phosphat · so cả trần liều và thời gian tối thiểu, không làm tròn xuống',()=>{
  assert.throws(()=>phosphate({kg:150}),/45 mmol/);
  // 45 × 1.47 = 66.15, so the nominal phosphate ceiling alone is insufficient.
  assert.throws(()=>phosphate({kg:125,factor:0.36}),/66 mEq/);
  const central=phosphate({kg:75,factor:0.4,line:'central'});
  near(values(central)[3],2.1);
  assert.ok(central.warnings.some(s=>s.includes('điện tim')));
  assert.ok(central.warnings.some(s=>s.includes('ngừng tim')));
  near(values(phosphate({kg:68,factor:0.4}))[3],4);
});

test('Bech · mg/dL và mmol/L tách biệt, không tự tính chế phẩm kali',()=>{
  const id='phosphate-bech', kg=70, p=1.4;
  const expected=0.5*kg*(1.25-p*0.323);
  const mass=values(run(id,{kg,p,unit:'mg'}));
  assert.equal(mass.length,1); near(mass[0],expected);
  near(values(run(id,{kg,unit:'mmol',si:0.4522}))[0],expected);
  assert.equal(activeValues(tools[id],{p,unit:'mmol'}).p,undefined);
  assert.throws(()=>run(id,{kg,unit:'mmol',si:1.25}),/không cho/);
});

test('Magnesi và calci · giới hạn thận, phân biệt các muối, bảo vệ đơn vị',()=>{
  assert.ok(run('mgso4-conversion',{grams:21}).warnings.some(s=>s.includes('48 giờ')));
  assert.deepEqual(values(run('calcium-salts',{grams:1,salt:'gluconate'})),[93,4.65]);
  assert.deepEqual(values(run('calcium-salts',{grams:1,salt:'chloride'})),[270,13.6]);
  assert.throws(()=>run('calcium-albumin',{albumin:20}),/g\/dL/);
  assert.throws(()=>run('calcium-albumin',{albumin:8,ca:1}),/không dương/);
  const ratio=total=>run('citrate-calcium',{total,ion:1.1});
  assert.equal(ratio(2.749).warnings.length,0);
  assert.ok(ratio(2.75).warnings[0].includes('citrat'));
  assert.throws(()=>ratio(1));
});

test('Bicarbonat, AG và thẩm thấu · dữ liệu tùy chọn, giới hạn, dấu phẩy',()=>{
  assert.throws(()=>run('bicarbonate-gap',{target:4}),/cao hơn/);
  assert.ok(run('bicarbonate-gap',{target:15}).warnings[0].includes('vượt'));
  assert.deepEqual(values(run('albumin-ag',{albumin:''})),[18]);
  assert.throws(()=>run('albumin-ag',{albumin:30}),/g\/dL/);
  assert.deepEqual(values(run('osmotic-pressure',{na:140,glucose:180,bun:'2,8'})),[290,291]);
  assert.throws(()=>run('osmotic-pressure',{glucose:'1.000'}),/nhầm đơn vị/);
});

test('FENa · cùng đơn vị creatinin, phân biệt 1% và dưới 1%',()=>{
  const result=una=>run('urine-fena',{na:140,scr:1,una,ucr:50});
  assert.equal(result(70).warnings.length,0); near(values(result(70))[0],1);
  assert.ok(result(69.999).warnings[0].includes('trước thận'));
  assert.throws(()=>run('urine-fena',{na:140,scr:1,una:70,ucr:0}));
});
