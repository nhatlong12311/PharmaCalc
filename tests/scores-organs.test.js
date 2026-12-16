import test from 'node:test';
import assert from 'node:assert/strict';
import scores from '../src/icu/scores/organs.js';
import {evaluate} from '../src/icu/core.js';

const tool=id=>scores.find(c=>c.id===id);
const run=(id,input)=>evaluate(tool(id),input);
const values=out=>out.rows.map(row=>row[1]);

test('Độ nặng · ví dụ hợp lệ, bỏ trống một mục không cho kết quả',()=>{
  for(const calc of scores){
    const out=evaluate(calc,calc.example);
    assert.ok(Number.isFinite(out.rows[0][1]),calc.id);
    for(const f of calc.fields){
      assert.throws(()=>evaluate(calc,{...calc.example,[f.key]:''}),/Vui lòng/,calc.id+' '+f.key);
    }
  }
});

test('SOFA · chỉ cộng đúng 6 thành phần từ 0 đến 4, bắt buộc đối chiếu đúng phiên bản',()=>{
  for(const id of ['sofa','sofa-2']){
    const fields=tool(id).fields.filter(f=>f.key!=='sheet');
    assert.equal(fields.length,6);
    for(const n of [0,1,2,3,4]){
      const p=Object.fromEntries(fields.map(f=>[f.key,n]));
      const out=run(id,{...p,sheet:id});
      assert.deepEqual(values(out),[6*n]);
      assert.deepEqual(out.details.map(row=>row[1]),Array(6).fill(n));
    }
    const {example}=tool(id);
    assert.throws(()=>run(id,{...example,sheet:'pending'}),/đối chiếu/);
    assert.throws(()=>run(id,{...example,sheet:id==='sofa'?'sofa-2':'sofa'}));
    for(const renal of [-1,'1.5',5])assert.throws(()=>run(id,{...example,renal}));
  }
});

test('SOFA · giữ riêng tiêu chí từng phiên bản và nhắc các ngưỡng cần kiểm tra',()=>{
  const original=tool('sofa'),updated=tool('sofa-2');
  const criterion=(c,key,n)=>c.fields.find(f=>f.key===key).choices[n];
  assert.match(criterion(original,'neurologic',2),/10–12/);
  assert.match(criterion(updated,'neurologic',2),/9–12/);
  assert.match(criterion(original,'respiratory',4),/≤100/);
  assert.match(criterion(updated,'respiratory',4),/≤75.*ECMO/);
  assert.match(criterion(original,'coagulation',3),/≤50/);
  assert.match(criterion(updated,'coagulation',3),/≤80.*đối chiếu/);
  const one=evaluate(original,original.example);
  const two=evaluate(updated,updated.example);
  assert.match(one.warnings.join(' '),/12 mg.*5 mg/);
  assert.match(two.warnings.join(' '),/tiểu cầu.*≤80/);
  assert.match(two.caveat,/Sepsis-3/);
  assert.deepEqual(values(one),[8]);
  assert.deepEqual(values(two),[9]);
});

test('qSOFA · ngưỡng từ 2, từng tiêu chí tính một lần',()=>{
  for(let n=0;n<=3;n++){
    const result=run('qsofa',{respiratory:+(n>0),altered:+(n>1),sbp:+(n>2)});
    assert.deepEqual(values(result),[n,n>=2?'Đạt':'Chưa đạt']);
    assert.match(result.caveat,/ngoài ICU/);
  }
});

test('Child-Pugh · phân nhóm từ điểm đã chấm, chặn điểm ngoài 1–3',()=>{
  for(const [sum,group] of [[5,'A'],[6,'A'],[7,'B'],[9,'B'],[10,'C'],[15,'C']]){
    const input=Object.fromEntries(tool('child-pugh').fields.map((f,i)=>[f.key,1+Math.max(0,Math.min(2,sum-5-i*2))]));
    assert.deepEqual(values(run('child-pugh',input)),[sum,'Child-Pugh '+group]);
  }
  for(const inr of [0,1.5,4])assert.throws(()=>run('child-pugh',{...tool('child-pugh').example,inr}));
});

test('CURB-65 · giữ trống phân loại chưa nêu cho 2 điểm',()=>{
  const p={confusion:0,urea:0,respiratory:0,hypotension:0,age:1};
  assert.match(values(run('curb-65',p))[1],/ngoại trú/);
  assert.deepEqual(values(run('curb-65',{...p,urea:1})),[2,'Chưa nêu phân loại']);
  assert.deepEqual(values(run('curb-65',{...p,urea:1,hypotension:1})),[3,'Nặng']);
});

test('Chỉ số sốc · xét ngưỡng trên tỷ số chưa làm tròn và không cho chia cho 0',()=>{
  const index=pulse=>values(run('shock-index',{pulse,sbp:100}));
  for(const pulse of [50,70])assert.match(index(pulse)[1],/Bình thường/);
  assert.deepEqual(values(run('shock-index',{pulse:'70,7',sbp:101})),[0.7,'Bình thường (0,5–0,7)']);
  for(const pulse of [49,71,'99,99'])assert.match(index(pulse)[1],/Chưa nêu/);
  assert.deepEqual(index(100),[1,'Bất thường (≥1)']);
  assert.throws(()=>run('shock-index',{pulse:80,sbp:0}));
  assert.throws(()=>run('shock-index',{pulse:-1,sbp:100}));
});

test('Chỉ số sốc · định dạng tiếng Việt không làm tròn 0,4995 thành mốc 0,5',()=>{
  const {rows}=run('shock-index',{pulse:'99,9',sbp:200});
  const [,ratio,,digits]=rows[0];
  assert.match(rows[1][1],/Chưa nêu/);
  assert.equal(ratio.toLocaleString('vi-VN',{maximumFractionDigits:digits}),'0,4995');
});
