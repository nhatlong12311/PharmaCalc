import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../src/icu/core.js';
import salts from '../src/icu7/salts.js';
import {ampoules,initialBag,teachingBag,simulateBag,timeLabel} from '../src/icu7/kcl-prep.js';

const near=(v,n)=>assert.ok(Math.abs(v-n)<1e-9,v+' ≠ '+n);
const bag=overrides=>simulateBag({...teachingBag,...overrides});

test('Thiếu hụt 500 mEq không được chuyển thành liều của túi',()=>{
  const tool=salts.find(c=>c.id==='salt-k-deficit');
  const r=evaluate(tool,{k:'2,5',target:4,shift:'no'});
  assert.equal(r.serumK,2.5);
  assert.equal(r.rows[0][1],500);
  assert.throws(()=>simulateBag({...initialBag,...r}),/liều/i);
  assert.throws(()=>bag({dose:500}),/200 mEq/);
  for(const [k,target] of [[6.5,7],[3,6],[5,6]])assert.throws(()=>evaluate(tool,{k,target,shift:'no'}),/phạm vi/);
});

test('Bài 34 · KCl tiêm 10% cho 20 mEq, NaCl vừa đủ 500 mL, 5 mEq mỗi giờ',()=>{
  const b=bag({});
  near(b.ml,20/1.34);
  near(b.grams,20/1.34*0.1);
  assert.deepEqual([b.open,b.whole],[2,1]);
  near(b.partial,b.ml-10);
  near(b.saline+b.ml,500);
  assert.deepEqual([b.total,b.concentration,b.flow,b.hours],[500,40,125,4]);
  assert.equal(timeLabel(b.hours),'4 giờ');
  const small=bag({product:'k10-5',by:'hours',hours:4});
  assert.equal(small.open,3);
  assert.equal(small.flow,b.flow);
  near(small.ml,b.ml);
});

test('Mục 6 · thêm ba ống vào 1000 mL khác pha vừa đủ và khác liều 40 mEq',()=>{
  const b=bag({unit:'count',count:3,method:'add',saline:'1000',rate:10});
  near(b.meq,40.2);
  assert.deepEqual([b.open,b.whole,b.partial,b.total,b.grams],[3,3,0,1030,3]);
  near(b.concentration,40.2/1.03);
  near(b.flow,1030/4.02);
  assert.equal(timeLabel(b.hours),'4 giờ 1 phút 12 giây');
  assert.throws(()=>bag({unit:'count',count:3,volume:1000}),/40 mEq/);
  const t=bag({dose:40,volume:1000});
  assert.deepEqual([t.open,t.whole],[3,2]);
  near(t.ml,40/1.34);
  near(t.partial,t.ml-20);
  assert.equal(bag({dose:'13,4'}).open,1);
  assert.equal(bag({dose:'13,4001'}).open,2);
});

test('Không đưa liều sai đơn vị, dịch uống, pha sẵn, phosphat, hay sai cỡ ống vào túi',()=>{
  assert.deepEqual(Object.keys(ampoules),['k10-10','k10-5','k745','k149','k224']);
  for(const product of ['oral10','phosphate','custom','bag10','acetate','toString','unknown','k149'])
    assert.throws(()=>bag({product}));
  for(const [product,ml] of [['k745',20],['k149',10],['k224',20/3]])
    near(bag({product,size:5}).ml,ml);
  for(const patch of [{volume:'1.000'},{rate:'1e1'},{dose:0},{hours:0,by:'hours'},
    {unit:'count',count:1.5},{unit:'g'},{other:''},{other:'yes'},{volume:NaN},{product:'k745',size:-1}])
    assert.throws(()=>bag(patch));
});

test('Đối chiếu trước khi hiển thị. Chặn vượt trần dù chỉ lệch ở số lẻ',()=>{
  assert.throws(()=>bag({volume:499.99}),/40 mEq/);
  assert.throws(()=>bag({rate:10.0001}),/10 mEq/);
  assert.throws(()=>bag({by:'hours',hours:1.9999}),/10 mEq/);
  assert.throws(()=>bag({other:'yes',overlap:'5,5',otherK:22}),/10 mEq/);
  assert.throws(()=>bag({other:'yes',overlap:0,otherK:'180,0010'}),/200 mEq/);
  const b=bag({other:'yes',overlap:5,otherK:180});
  assert.deepEqual([b.combined,b.daily],[10,200]);
  assert.throws(()=>bag({rate:0.3}),/24 giờ/);
  assert.equal(bag({dose:'16,8',rate:'0,7'}).hours,24);
  assert.throws(()=>bag({volume:1000,dose:1,rate:10}),/phạm vi/);
  assert.throws(()=>bag({method:'add',saline:5000}),/phạm vi/);
})
