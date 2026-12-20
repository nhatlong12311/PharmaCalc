import test from 'node:test';
import assert from 'node:assert/strict';
import tools from '../src/icu7/insulin.js';
import {activeValues,evaluate} from '../src/icu/core.js';

const get=id=>tools.find(tool=>tool.id==='insulin-'+id);
const calc=(id,values={})=>evaluate(get(id),{...get(id).sample,...values});
const values=(id,params)=>calc(id,params).rows.map(row=>row[1]);
function check(id,params,outputs){
  const result=values(id,params);
  assert.equal(result.length,outputs.length,id);
  outputs.forEach((expected,i)=>typeof expected==='number'
    ?assert.ok(Math.abs(result[i]-expected)<1e-9,id+' '+result[i]+' ≠ '+expected)
    :assert.equal(result[i],expected));
}

test('Insulin · các phép tính trong 10 dòng ca mẫu phần 6',()=>{
  check('iv',{},[4]);
  check('dka',{},[7]);
  check('dka',{glucose:'249,9'},[3.5]);
  check('iv-sc',{},[28.8,14.4,14.4]);
  check('sc',{},[28]);
  check('correction',{},[100/45,45,12.5,'Vừa']);
  assert.equal(Math.round(values('correction')[0]),2);
  check('glucose50',{},[20]);
  check('nutrition',{},[25]);
  check('steroid',{},[28,28]);
});
test('Insulin · không có kết quả trước khi nhập dữ liệu, không thể dùng hệ số ngoài khoảng khởi đầu',()=>{
  for(const tool of tools)assert.throws(()=>evaluate(tool,{}),/Vui lòng/);
  assert.throws(()=>calc('iv',{glucose:179}),/180/);
  assert.throws(()=>calc('iv',{persistent:'no'}),/kéo dài/);
  assert.throws(()=>calc('iv',{factor:0.03}),/0,02/);
  assert.throws(()=>calc('iv',{glucose:'1.000'}),/nhầm đơn vị/);
  check('iv',{glucose:180,factor:'0,01'},[1.2]);
  check('iv',{method:'yale',glucose:260},[1.5,1.5]);
  check('iv',{method:'yale',glucose:249},[1,1]);
  assert.match(calc('iv',{method:'yale',glucose:250}).warnings.join(' '),/điểm giữa/);
  assert.throws(()=>calc('glucose50',{hypo:'no'}),/xác nhận/);
  for(const glucose of [70,97,100])assert.throws(()=>calc('glucose50',{glucose,hypo:'yes'}),/dưới 70 mg\/dL.*5\.7/);
  assert.match(get('glucose50').notes.join(' '),/Mục 5\.1 không quy định/);
  assert.match(calc('glucose50',{glucose:'69,99999'}).steps[0],/69,99999/);
  assert.match(calc('glucose50').warnings.join(' '),/chưa được thẩm định/);
});
test('Insulin · DKA/HHS, kali và nhánh bolus',()=>{
  assert.throws(()=>calc('dka',{k:'3,4'}),/hoãn/);
  assert.throws(()=>calc('dka',{k:'3,5'}),/đúng 3,5/);
  assert.throws(()=>calc('dka',{glucose:50}),/hạ đường huyết/);
  assert.throws(()=>calc('dka',{scenario:'hhs',hypo:'yes'}),/hạ đường huyết/);
  check('dka',{k:'3,51',delay:'yes'},[7,7]);
  check('dka',{glucose:240,delay:'yes'},[3.5]);
  check('dka',{scenario:'hhs',delay:'yes'},[3.5]);
  assert.match(calc('dka',{glucose:249}).warnings.join(' '),/5–10%/);
  assert.doesNotMatch(calc('dka',{k:5}).warnings.join(' '),/20–30/);
  assert.throws(()=>calc('dka-basal',{diagnosis:'no',kg:70}),/tại nhà/);
  check('dka-basal',{diagnosis:'yes',kg:70},[10.5,21]);
});
test('Insulin · phân biệt chưa đạt tiêu chí hết toan ceton với thiếu chỉ số',()=>{
  const status=p=>values('dka-end',p)[0];
  assert.equal(status({ketone:0.6,ph:7.3,bicarb:18}),'Chưa đạt');
  assert.equal(status({ketone:0.5,ph:'7,3'}),'Đạt');
  assert.equal(status({ketone:0.5,ph:7.2,bicarb:18}),'Đạt');
  assert.equal(status({ketone:0.5,ph:7.2,bicarb:17}),'Chưa đạt');
  assert.equal(status({ketone:0.5,bicarb:17}),'Thiếu chỉ số để kết luận');
  assert.throws(()=>calc('dka-end',{ketone:0.5}),/pH/);
});
test('Insulin · các bước tính bảo toàn phía của ngưỡng khi hiển thị',()=>{
  const end=calc('dka-end',{ketone:'0,59999',ph:'7,29999',bicarb:'17,99999'});
  assert.equal(end.rows[0][1],'Chưa đạt');
  assert.deepEqual(end.steps,['Ceton 0,59999 mmol/L < 0,6 mmol/L','pH 7,29999 < 7,3','Bicarbonat 17,99999 < 18 mmol/L']);
  assert.equal(calc('dka-end',{ketone:0.59999,ph:7.30001}).rows[0][1],'Đạt');
  assert.match(calc('iv',{method:'yale',glucose:249.99999}).steps[0],/249,99999 .*1,24999995.*được 1\./);
  assert.match(calc('iv-sc',{mean:2.00001,naive:'yes'}).steps[0],/2,00001/);
  assert.match(calc('correction',{total:39.99999}).steps[0],/39,99999/);
  assert.match(calc('correction',{glucose:150.0004,goal:149.9996}).steps.at(-1),/150,0004 − 149,9996/);
  assert.match(calc('steroid',{pred:40.00001}).steps[0],/40,00001/);
  assert.match(calc('reduction',{reason:'fasting',glucose:99.99999,basal:20}).steps[0],/99,99999/);
  assert.match(calc('reduction',{reason:'fasting',glucose:53.99999,basal:20}).steps[0],/53,99999/);
});
test('Insulin · ổn định, liều nền, không chia cho bữa khi chưa ăn được',()=>{
  assert.throws(()=>calc('iv-sc',{stable:'no'}),/6–8/);
  assert.throws(()=>calc('iv-sc',{naive:'yes'}),/hiệu chỉnh/);
  check('iv-sc',{eating:'no'},[28.8,14.4]);
  assert.match(calc('iv-sc',{eating:'no'}).warnings.join(' '),/typ 1/);
  check('sc',{group:'older'},[14,21]);
  check('sc',{group:'renal'},[14,17.5]);
  check('sc',{group:'overweight'},[35]);
  check('sc',{group:'resistant'},[42,56]);
});
test('Insulin · hệ số 1500/450, không cho liều âm, cần cặp glucose đầy đủ',()=>{
  check('correction',{type:'regular',glucose:200,goal:125},[2,37.5,11.25,'Vừa']);
  check('correction',{total:30,glucose:100,goal:120},[60,500/30,'Thấp']);
  check('correction',{total:80,glucose:'',goal:''},[22.5,6.25,'Vừa']);
  check('correction',{total:100,glucose:300,goal:6},[18,5,'Cao']);
  assert.throws(()=>calc('correction',{total:0}),/lớn hơn/);
  assert.throws(()=>calc('correction',{goal:''}),/cả/);
  assert.match(calc('correction').warnings.join(' '),/kinh nghiệm/);
});
test('Insulin · ngừng nuôi ăn, thay đường nuôi, giới hạn NPH và các cách tính riêng biệt',()=>{
  assert.throws(()=>calc('nutrition',{route:'tube',carb:90,feeding:'no'}),/ngừng/);
  check('nutrition',{route:'tube',carb:90,feeding:'yes'},[6,9]);
  assert.deepEqual(activeValues(get('nutrition'),{route:'tube',dextrose:250}),{route:'tube'});
  check('steroid',{pred:50},[28,28]);
  check('steroid',{pred:20},[14,28]);
  check('steroid',{pred:20,method:'pred'},[6,10]);
  check('steroid',{method:'meals',total:50,eating:'yes'},[30,35]);
  assert.throws(()=>calc('steroid',{method:'meals',total:50,eating:'no'}),/ăn/);
});
test('Insulin · ngưỡng giảm liều độc lập và loại bỏ liều cũ khi đổi nhánh',()=>{
  const fasting=glucose=>values('reduction',{reason:'fasting',glucose,basal:20})[0];
  assert.equal(fasting(53),10);
  assert.equal(fasting(54),16);
  assert.equal(fasting(69),16);
  assert.equal(fasting(70),'Cần xem lại liều');
  assert.equal(fasting(100),'Không có mức giảm trong bảng');
  check('reduction',{reason:'dialysis',basal:20},[15]);
  check('reduction',{reason:'surgery',basal:20,nph:'yes'},[10]);
  check('reduction',{reason:'surgery',basal:20,nph:'no'},[15]);
  check('reduction',{reason:'hypo',total:50},[40,45]);
  assert.deepEqual(activeValues(get('reduction'),{reason:'hypo',basal:20}),{reason:'hypo'});
});
