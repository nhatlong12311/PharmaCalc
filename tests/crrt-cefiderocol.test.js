import test from 'node:test';
import assert from 'node:assert/strict';
import {cefiderocolDose} from '../src/icu/crrt-cefiderocol.js';

const dialysis=dialysate=>cefiderocolDose({running:'yes',modality:'cvvhd',dialysate});
const combined={running:'yes',modality:'cvvhdf',preFlow:1000,postFlow:1000,net:100,dialysate:2000};

test('Cefiderocol · bảng 2 tính cả hai đầu của từng khoảng lưu lượng',()=>{
  for(const [rates,dose] of [
    [[1500,2000],'1,5 g mỗi 12 giờ'],[[2100,3000],'2 g mỗi 12 giờ'],
    [[3100,4000],'1,5 g mỗi 8 giờ'],[[4100,5000],'2 g mỗi 8 giờ']
  ])for(const flow of rates){
    const r=dialysis(flow);
    assert.deepEqual(r.rows[0],['Liều ban đầu theo nhãn',dose]);
    assert.deepEqual(r.rows[1],['Thời gian truyền',3,'giờ']);
    assert.equal(r.rows[2][1],flow);
    assert.match(r.warnings.join(' '),/thận tồn dư/);
  }
});

test('Cefiderocol · không làm tròn hay nội suy trong khoảng trống của nhãn',()=>{
  for(const base of [2000,3000,4000])for(const delta of [1,50,99])
    assert.throws(()=>dialysis(base+delta),/không quy định liều/);
  assert.throws(()=>cefiderocolDose({...combined,net:50}),/4050 mL/);
});

test('Cefiderocol · dùng Quf cho CVVH, Qd cho CVVHD và tổng hai dòng cho CVVHDF',()=>{
  const cvvh=cefiderocolDose({...combined,modality:'cvvh',dialysate:NaN});
  assert.equal(cvvh.rows[2][1],2100);
  assert.equal(cvvh.rows[0][1],'2 g mỗi 12 giờ');
  const cvvhd=cefiderocolDose({...combined,modality:'cvvhd',preFlow:-1});
  assert.deepEqual(cvvhd,dialysis(2000));
  const cvvhdf=cefiderocolDose({...combined,hours:12,sc:0.5,sa:0.5});
  assert.equal(cvvhdf.rows[2][1],4100);
  assert.equal(cvvhdf.rows[0][1],'2 g mỗi 8 giờ');
  assert.deepEqual(cefiderocolDose({...combined,preFlow:0,postFlow:2100,net:0}),cvvhdf);
});

test('Cefiderocol · cần máy chạy liên tục và đủ dòng dịch đúng đơn vị cho từng phương thức',()=>{
  const invalid=[{running:'no'},{modality:'unknown'},{preFlow:0,postFlow:0},
    {dialysate:0},{postFlow:-1},{preFlow:NaN},{net:0.5},{dialysate:Infinity},{net:Number.MAX_SAFE_INTEGER}];
  for(const key of Object.keys(combined))invalid.push({[key]:undefined});
  for(const change of invalid)assert.throws(()=>cefiderocolDose({...combined,...change}),Error);
  for(const flow of [0,-1,2.1,2000.1,NaN,undefined])assert.throws(()=>dialysis(flow),Error);
});
