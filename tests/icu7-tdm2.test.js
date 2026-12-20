import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluate} from '../src/icu/core.js';
import list from '../src/icu7/tdm2.js';

const byId=Object.fromEntries(list.map(c=>[c.id,c]));
const run=(id,inputs={})=>evaluate(byId[id],{...byId[id].sample,...inputs});
const values=(id,inputs)=>run(id,inputs).rows.map(row=>row[1]);

test('TDM A6–A8, C1 và C7 · tất cả ca mẫu gốc, không làm tròn sớm',()=>{
  const expected={
    'linezolid-matsumoto':[632.0216,2.804,225.4],
    'linezolid-trough':[514.2857142857143],
    'tacrolimus-trough':[4],'tacrolimus-change':[2],
    'beta-continuous':[6],'piperacilin-el-haffaf':[18.2712],
    'levetiracetam-trough':[2000],'flucytosin-renal':[1500]
  };
  assert.deepEqual(list.filter(c=>c.sample).map(c=>c.id),Object.keys(expected));
  for(const [id,numbers] of Object.entries(expected)){
    const result=run(id);
    assert.equal(result.rows.length,numbers.length);
    numbers.forEach((x,i)=>assert.ok(Math.abs(x-result.rows[i][1])<1e-9,id));
    assert.ok(result.warnings.length);
    assert.ok(result.steps.length);
  }
});

test('A6 · linezolid chỉ hạ đáy trên đích đã chọn và đo từ ngày 3',()=>{
  assert.throws(()=>run('linezolid-trough',{measured:8,range:'eight'}),/chưa vượt/);
  assert.throws(()=>run('linezolid-trough',{timed:'no'}),/ngày 3/);
  assert.throws(()=>run('linezolid-trough',{target:8,range:'seven'}),/vượt khoảng/);
  assert.deepEqual(values('linezolid-trough',{measured:8}),[900]);
  assert.deepEqual(values('linezolid-matsumoto',{target:'5,0'}),values('linezolid-matsumoto'));
  assert.throws(()=>run('linezolid-trough',{dose:'1.200'}),/phân cách|nhầm đơn vị/);
});

test('A7 · không nhân nối tiếp khi thay đổi thuốc tương tác và chưa ổn định',()=>{
  assert.throws(()=>run('tacrolimus-trough',{interaction:'yes'}),/tương tác/);
  assert.throws(()=>run('tacrolimus-trough',{stable:'no'}),/5 liều/);
  assert.deepEqual(values('tacrolimus-change',{mode:'iv',weight:60}),[0.03*60,3]);
  assert.deepEqual(values('tacrolimus-change',{mode:'oral'}),[24,30]);
  assert.deepEqual(values('tacrolimus-change',{mode:'envarsus',dose:10}),[8]);
  assert.deepEqual(values('tacrolimus-change',{mode:'sl'}),[3]);
  assert.deepEqual(values('tacrolimus-change',{mode:'rif'}),[12]);
});

test('A8 · không dùng CrCl thay thanh thải thuốc và tách hai ước lượng ceftriaxon',()=>{
  assert.deepEqual(values('beta-continuous',{method:'cl',cl:10,target:16}),[3.84]);
  assert.throws(()=>run('beta-continuous',{method:'cl',crcl:120}),/CL của thuốc/);
  assert.throws(()=>run('beta-continuous',{valid:'no'}),/liên tục/);
  assert.deepEqual(values('beta-free',{target:4,drug:'ceftri'}),[40]);
  assert.deepEqual(values('beta-free',{target:4,drug:'ceftriIcu'}),[4/0.33]);
});

test('A8 · giữ chính xác mốc 10 và không làm tròn sang mốc gần nhất',()=>{
  const gatti=(measured,mic=1)=>run('beta-css-mic',{measured,mic}).rows;
  assert.equal(gatti('4,7','0,47')[0][1],10);
  assert.equal(gatti('4,7','0,47')[1][1],'Giảm 25%');
  assert.equal(gatti(4.70001,0.47)[1][1],'Giảm 50%');
  assert.ok(gatti(4.70001,0.47)[0][3]>3);
  assert.equal(gatti(1.9)[1][1],'Tăng 50%');
  for(const value of [2,4])assert.equal(gatti(value)[1][1],'Tăng 25%');
  assert.equal(gatti(5)[1][1],'Không nêu bậc');
  assert.equal(gatti(8)[1][1],'Giảm 25%');
  assert.throws(()=>gatti(4,0),/lớn hơn/);
});

test('C1 · liều mỗi lần giữ cùng khoảng, chặn trên 6 g/ngày và giới hạn nạp',()=>{
  assert.match(run('levetiracetam-trough').warnings[0],/Ngoài nhãn/);
  assert.throws(()=>run('levetiracetam-trough',{steady:'no'}),/ổn định/);
  assert.deepEqual(values('levetiracetam-trough',{target:18}),[3000]);
  assert.throws(()=>run('levetiracetam-trough',{target:18.0001}),/6 g/);
  assert.throws(()=>run('levetiracetam-trough',{hours:'8',target:13}),/6 g/);
  assert.deepEqual(values('levetiracetam-load',{weight:90}),[4500]);
});

test('C2 · bậc phi tuyến, ngưỡng chưa nêu rõ, chống chỉ định, ưu tiên độc tính',()=>{
  const input={measured:0.9,rif:'no',tox:'no',severe:'no',asian:'no'};
  const action=delta=>values('voriconazol-trough',{...input,...delta})[0];
  assert.equal(action({}),'Tăng 25–50%');
  assert.match(action({tox:'yes'}),/Bỏ 1/);
  assert.match(action({measured:10.1}),/Bỏ 1/);
  assert.match(action({measured:1.5,severe:'yes'}),/chưa có/);
  assert.match(action({measured:4,asian:'yes'}),/biên/);
  assert.equal(action({measured:5,asian:'yes'}),'Giảm 25–50%');
  assert.equal(action({measured:5}),'Giữ nguyên');
  assert.throws(()=>action({rif:'yes'}),/chống chỉ định/);
  const iv={weight:70,rif:'no',crcl:50,liver:'ab'};
  assert.deepEqual(values('voriconazol-iv',iv),[420,140]);
  assert.throws(()=>run('voriconazol-iv',{...iv,crcl:49}),/SBECD/);
  assert.throws(()=>run('voriconazol-iv',{...iv,liver:'c'}),/Child-Pugh C/);
});

test('C3 · chỉ giảm duy trì theo thận, không dùng quy tắc CRRT hoặc liều/MIC',()=>{
  const sample={weight:70,renal:'none',crcl:50};
  assert.deepEqual(values('fluconazol-kg',sample),[840,210]);
  assert.deepEqual(values('fluconazol-kg',{...sample,renal:'ihd'}),[840,420]);
  assert.throws(()=>run('fluconazol-kg',{...sample,renal:'crrt'}),/CRRT/);
  assert.deepEqual(values('fluconazol-mic',{auc:28,mic:0.28}),[100,'Từ 100 trở lên']);
  assert.match(values('fluconazol-mic',{auc:27.999,mic:0.28})[1],/Dưới/);
});

test('C4–C6 · phân biệt dạng bào chế, phương pháp xét nghiệm và mốc >2',()=>{
  assert.match(run('posaconazol-trough',{form:'tablet',measured:2.5,goal:'treat'}).warnings[0],/2,5/);
  assert.match(run('posaconazol-trough',{form:'liquid',measured:2.5,goal:'treat'}).warnings[0],/Hỗn dịch/);
  for(const form of ['liquid','tablet'])assert.match(run('posaconazol-trough',{form,measured:3.75,goal:'treat'}).warnings[0],/3,75/);
  assert.match(run('itraconazol-trough',{method:'hplc',parent:3,metabolite:0.2}).warnings[0],/3–5/);
  assert.deepEqual(values('itraconazol-trough',{method:'mass',parent:1,metabolite:0.4})[0],1.4);
  assert.throws(()=>run('itraconazol-trough',{method:'bio',parent:1,metabolite:1}),/hệ số/);
  assert.deepEqual(values('isavuconazol-trough',{measured:2}),['Vượt','Chưa vượt']);
});

test('C7–C8 · khoảng trống CrCl, lọc chu kỳ, phân biệt mô hình caspofungin',()=>{
  for(const [crcl,h] of [[41,6],[40,12],[21,12],[20,24],[10,24],[9,48]]){
    assert.deepEqual(values('flucytosin-renal',{mode:'renal',crcl}),[1500,h]);
  }
  assert.throws(()=>run('flucytosin-renal',{mode:'renal',crcl:20.5}),/không có hàng/);
  assert.deepEqual(values('flucytosin-renal',{mode:'ihd'}),[1500,3000,'48–72']);
  assert.deepEqual(values('caspofungin-model',{weight:60}),[120,75]);
  assert.match(run('caspofungin-model',{weight:60}).warnings[0],/mô hình/);
});
