import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluate} from '../src/icu/core.js';
import salts from '../src/icu7/salts.js';

function calculate(key,changes={}){
  const calc=salts.find(c=>c.id==='salt-'+key);
  return evaluate(calc,{...calc.sample,...changes});
}
const values=output=>output.rows.map(row=>row[1]);
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);

test('Mục 6 · kali 2,9 → 4,0 chỉ tính thiếu hụt khi đã loại trừ dịch chuyển',()=>{
  const result=calculate('k-deficit',{k:'2,9',target:'4,0'});
  assert.equal(Math.round(values(result)[0]),367);
  assert.match(result.warnings[0],/Không dùng/);
  assert.throws(()=>calculate('k-deficit',{shift:'possible'}),/dịch chuyển/);
  assert.throws(()=>calculate('k-deficit',{shift:''}),/chọn/);
  assert.throws(()=>calculate('k-deficit',{target:2.9}),/cao hơn/);
  assert.throws(()=>calculate('k-deficit',{k:29}),/vượt/);
});

test('Mục 6 · 40 mEq, 10 mEq/giờ, tăng 0,2–0,4 mEq/L và 4 giờ. Chặn tốc độ ngoài phạm vi',()=>{
  assert.deepEqual(values(calculate('k-rise')),[0.2,0.4,4]);
  for(const rate of ['0',10.1,20,-1,'1e3'])assert.throws(()=>calculate('k-rise',{rate}));
  assert.throws(()=>calculate('k-rise',{dose:201}));
});

test('Mục 6 · 20 mEq/100 mL là 200 mEq/L. Phép tính mẫu 50 mL/giờ chỉ trong cảnh báo',()=>{
  const sample=calculate('k-bag');
  assert.deepEqual(values(sample),[200]);
  assert.match(sample.warnings[0],/vượt 40/);
  assert.match(sample.warnings.join(' '),/50 mL\/giờ.*không cài/);
  const unsafe=calculate('k-bag',{bag:20,ml:499.99});
  assert.equal(unsafe.rows.length,1);
  assert.doesNotMatch(unsafe.warnings.join(' '),/50 mL/);
  assert.deepEqual(values(calculate('k-bag',{ml:500})),[40,250]);
  assert.throws(()=>calculate('k-bag',{ml:0}));
  assert.throws(()=>calculate('k-bag',{ml:'1.000'}),/nhầm đơn vị/);
  assert.throws(()=>calculate('k-bag',{rate:10.1}));
});

test('Mục 6 · KCl 10% và insulin theo cân nặng khi tăng kali cấp',()=>{
  assert.deepEqual(values(calculate('kcl')),[13.4,1]);
  assert.match(calculate('kcl').warnings[0],/Không tiêm/);
  assert.deepEqual(values(calculate('k-insulin')),[6]);
  assert.deepEqual(values(calculate('k-insulin',{kg:110})),[10]);
  assert.throws(()=>calculate('k-insulin',{kg:0}));
});

test('Mục 6 · natri 112, nữ 60 kg. Tính thể tích từ hệ số chưa làm tròn',()=>{
  assert.deepEqual(values(calculate('na-deficit')),[240,8,30]);
  const [perL,tbw,bolus,volume]=values(calculate('na-fluid'));
  assert.equal(tbw,30);
  close(perL,401/31);
  close(bolus,0.15*401/31);
  close(volume,5000*31/401);
  assert.equal(Math.round(volume),387);
  assert.equal(bolus.toFixed(1),'1.9');
  assert.equal(perL.toFixed(1),'12.9');
});

test('Mục 2.1 · dấu của ΔNa⁺, hệ số theo giới, giới hạn tăng và nguy cơ hủy myelin',()=>{
  assert.deepEqual(values(calculate('na-deficit',{sex:'m'})),[288,8,36]);
  assert.throws(()=>calculate('na-deficit',{sex:''}),/chọn/);
  assert.throws(()=>calculate('na-deficit',{target:110}),/cao hơn/);
  assert.match(calculate('na-deficit',{na:105}).warnings.join(' '),/≤105/);
  assert.match(calculate('na-fluid',{na:104}).warnings.join(' '),/≤105/);
  assert.throws(()=>calculate('na-fluid',{rise:7}));
  for(const fluidNa of [0,112]){
    const output=calculate('na-fluid',{fluidNa});
    assert.equal(output.rows.length,3);
    assert.match(output.warnings.join(' '),/Không tính thể tích/);
  }
  const withK=calculate('na-fluid',{fluidNa:125,fluidK:18,rise:'',volume:''});
  assert.deepEqual(values(withK),[1,30]);
});

test('Mục 2.1 và 6 · hiệu chỉnh natri theo glucose với hai hệ số minh họa',()=>{
  assert.deepEqual(values(calculate('na-glucose')),[136,140]);
  assert.deepEqual(values(calculate('na-glucose',{glucose:100})),[128,128]);
  assert.equal(calculate('na-glucose',{glucose:400}).warnings.length,0);
  assert.match(calculate('na-glucose',{glucose:401}).warnings[0],/4,0/);
  assert.throws(()=>calculate('na-glucose',{glucose:99}));
  assert.throws(()=>calculate('na-glucose',{glucose:'1,000'}),/nhầm đơn vị/);
});

test('Mục 2.2 và 6 · thanh thải nước tự do đúng kỳ đo, chỉ cộng phần dương',()=>{
  close(values(calculate('na-water'))[0],6);
  const urine={urine:1000,uNa:60,uK:20};
  const [,loss,total]=values(calculate('na-water',urine));
  close(loss,500);close(total,6.5);
  const negative=values(calculate('na-water',{...urine,uNa:180}));
  assert.equal(negative.length,2);
  close(negative[1],-250);
  assert.throws(()=>calculate('na-water',{na:130}),/140/);
  assert.throws(()=>calculate('na-water',{urine:1000}),/đủ/);
  assert.throws(()=>calculate('na-water',{uNa:20,uK:20}),/đủ/);
});

test('Adrogué–Madias · không chia cho sai số khi tổng natri và kali dịch bằng natri máu',()=>{
  const params={kg:60,sex:'f',na:110.6,fluidNa:110.2,fluidK:0.4,rise:5};
  const result=calculate('na-fluid',params);
  assert.deepEqual(values(result),[0,30,0]);
  assert.match(result.warnings.join(' '),/Không tính thể tích/);
  assert.deepEqual(values(calculate('na-fluid',{...params,volume:''})),[0,30]);
  assert.equal(calculate('na-fluid',{...params,fluidK:0.401}).rows.length,4);
  assert.equal(calculate('na-fluid',{...params,fluidK:0.399}).rows.length,3);
});

test('Kali · nồng độ sát 40 giữ đúng phía giới hạn cả khi hiển thị',()=>{
  const unsafe=calculate('k-bag',{ml:'499,9990'});
  assert.equal(unsafe.rows.length,1);
  assert.ok(unsafe.rows[0][3]>3);
  assert.match(unsafe.steps[0],/40,0001 mEq\/L/);
  const safe=calculate('k-bag',{ml:'500,0010'});
  assert.equal(safe.rows.length,2);
  assert.ok(safe.rows[0][3]>3);
  assert.match(safe.steps[0],/39,9999 mEq\/L/);
  const equal=calculate('k-bag',{bag:8.028,ml:200.7});
  assert.equal(equal.rows[0][1],40);
  assert.equal(equal.rows.length,2);
});

test('Natri · loại sai số sát giới hạn tăng 8 mEq/L và khi thanh thải bằng 0',()=>{
  const exact=calculate('na-deficit',{na:120.3,target:128.3});
  assert.equal(exact.rows[1][1],8);
  assert.doesNotMatch(exact.warnings.join(' '),/vượt giới hạn/);
  const high=calculate('na-deficit',{na:120.3,target:128.3001});
  assert.ok(high.rows[1][3]>3);
  assert.match(high.warnings.join(' '),/vượt giới hạn/);
  const noLoss=calculate('na-water',{na:140.3,urine:1000,uNa:130.2,uK:10.1});
  assert.equal(noLoss.rows.length,2);
  assert.equal(noLoss.rows[1][1],0);
});
