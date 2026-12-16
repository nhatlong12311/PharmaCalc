import test from 'node:test';
import assert from 'node:assert/strict';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate,initialValues,visibleFields} from '../src/icu/core.js';

const run=p=>evaluate(crrt,p);
const sample=crrt.example;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
const calc=p=>run({...sample,...p});
const field=(r,k)=>r.details.find(row=>row[0]===k)?.[1];

test('CRRT · chưa chọn thuốc thì không điền liều, dữ liệu mô phỏng không được dùng ngầm',()=>{
  const init=initialValues(crrt);
  assert.deepEqual(visibleFields(crrt,init).map(f=>f.key),['drug']);
  assert.throws(()=>run({}),/thuốc/);
  assert.throws(()=>run({drug:'model'}),/dịch thải/);
  for(const key of ['effluent','hours','dilution','renal','crcl','normalCrcl','daily','fe','normal','outside','sc'])
    assert.throws(()=>calc({[key]:''}),Error,key);
  for(const drug of ['model','colistin','polymyxin'])assert.ok(run(crrtExample(drug)).rows.length);
});

test('CRRT · các phác đồ cụ thể không nhân thêm tỷ lệ CL',()=>{
  const cms=calc({drug:'colistin',running:'yes',daily:0,effluent:0});
  assert.deepEqual(cms.rows[0].slice(0,3),['Duy trì mỗi 12 giờ',220,'mg CBA']);
  assert.equal(cms.rows[1][1],440);
  assert.match(cms.warnings.join(' '),/440 mg CBA.ngày.*8,07 mg.L.*ngưỡng độc.*De Pascale 2024/);
  assert.equal(cms.details,undefined);
  assert.throws(()=>run({drug:'colistin',running:'no'}),/chạy liên tục/);
  assert.throws(()=>run({drug:'colistin'}),/Tình trạng/);
  const poly=calc({drug:'polymyxin',actual:80,daily:0});
  assert.deepEqual(poly.rows[0],['Duy trì mỗi 12 giờ','100–120','mg']);
  assert.equal(poly.rows[1][1],'200–240');
  assert.equal(poly.rows[2][1],'160–200');
  assert.throws(()=>calc({drug:'polymyxin'}),/Cân nặng/);
});

test('CRRT · tổng liều duy trì 24 giờ đứng đầu, thông số riêng, không suy ra khoảng liều',()=>{
  const r=run(sample);
  assert.deepEqual(r.rows,[['Tổng liều duy trì ước tính',1188,'mg/24 giờ',2]]);
  assert.equal(field(r,'CL toàn phần'),99);
  assert.equal(field(r,'Liều lọc trung bình'),26.25);
  assert.match(r.caveat,/Chưa xác định liều mỗi lần/);
  close(calc({weight:undefined,renal:'anuria',crcl:500,fe:30}).rows[0][1],978);
  close(calc({flowMode:'parts',effluent:-1,dialysate:1000,replacement:1000,net:100,hours:12}).rows[0][1],999);
  assert.throws(()=>calc({sc:'90'}),/vượt/);
  assert.throws(()=>calc({normalCrcl:0}),/lớn hơn/);
});

test('CRRT · thống nhất đơn vị giữa máu và niệu, bỏ qua dữ liệu không sử dụng',()=>{
  const p={renal:'collection',crcl:150,volume:900,duration:24,creatinineUnit:'mg',ucr:40,scr:'1,6'};
  const a=calc(p);
  const b=calc({...p,creatinineUnit:'si',ucrSI:'3,536',scrSI:'141,44',ucr:0,scr:0});
  assert.equal(field(a,'CrCl niệu'),15.625);
  assert.ok(Math.abs(field(a,'CrCl niệu')-field(b,'CrCl niệu'))<1e-10);
  assert.ok(Math.abs(a.rows[0][1]-b.rows[0][1])<1e-10);
  assert.throws(()=>calc({...p,creatinineUnit:'si'}),/Creatinin niệu/);
  assert.throws(()=>calc({...p,creatinineUnit:'si',ucrSI:'3,536',scrSI:'1.000'}),/1000/);
  close(field(calc({...p,creatinineUnit:'si',ucrSI:'3,536',scrSI:1000}),'CrCl niệu'),2.21);
  assert.throws(()=>calc({...p,duration:1}),/2 giờ/);
});
