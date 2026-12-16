import test from 'node:test';
import assert from 'node:assert/strict';
import scores from '../src/icu/scores/organs.js';
import {organGuides} from '../src/icu/scores/guides.js';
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
  assert.equal(criterion(updated,'coagulation',3),'3 · >50 đến ≤80');
  const one=evaluate(original,original.example);
  const two=evaluate(updated,updated.example);
  assert.match(one.warnings.join(' '),/12 mg.*5 mg/);
  assert.match(two.warnings.join(' '),/24 giờ.*cao nhất/);
  assert.match(two.caveat,/Sepsis-3/);
  assert.deepEqual(values(one),[8]);
  assert.deepEqual(values(two),[9]);
});

test('SOFA-2 · tiểu cầu và bilirubin mỗi mốc chỉ thuộc một khoảng trên phiếu',()=>{
  // Phiếu nhận điểm đã chấm. Kiểm tra trực tiếp các khoảng hiển thị trên phiếu.
  const calc=tool('sofa-2');
  const zero={...calc.example};
  for(const f of calc.fields)if(f.key!=='sheet')zero[f.key]=0;
  for(const [key,limits] of [
    ['coagulation',[[0,4],[50,4],[50.1,3],[80,3],[80.1,2],[100,2],[100.1,1],[150,1],[150.1,0]]],
    ['liver',[[1.2,0],[1.21,1],[3,1],[3.01,2],[6,2],[6.01,3],[12,3],[12.01,4]]]
  ]){
    const {choices}=calc.fields.find(f=>f.key===key);
    for(const [x,n] of limits){
      const matches=Object.keys(choices).filter(score=>
        choices[score].split(' · ')[1].split(' đến ').every(bound=>{
          const limit=Number(bound.slice(1).replace(',','.'));
          return bound[0]==='>'?x>limit:bound[0]==='≤'&&x<=limit;
        }));
      assert.deepEqual(matches,[String(n)],key+' '+x);
      assert.deepEqual(values(evaluate(calc,{...zero,[key]:matches[0]})),[n]);
    }
  }
});

test('SOFA-2 · bảng tra và phiếu dùng cùng tiêu chí đã đối chiếu, không trộn hai phiên bản',()=>{
  const calc=tool('sofa-2');
  const guide=organGuides.find(item=>item.id==='sofa-2-guide');
  const notes=organGuides.find(item=>item.id==='sofa-notes');
  assert.match(calc.source,/Ranzani.*10\.1001\/jama\.2025\.20516.*Moreno.*10\.1001\/jamanetworkopen\.2025\.45040/);
  assert.match(calc.source,/10\.1001\/jamanetworkopen\.2025\.60466/);
  assert.equal(guide.source,calc.source);
  assert.equal(notes.source,calc.source);
  for(const [i,[name,...criteria]] of guide.table.slice(1).entries()){
    assert.equal(calc.fields[i].label,name);
    assert.deepEqual(Object.values(calc.fields[i].choices),criteria.map((text,points)=>points+' · '+text));
  }
  const rule=prefix=>notes.table.find(([label])=>label.startsWith(prefix))[1];
  assert.match(rule('An thần'),/trước an thần.*chấm 0.*ít nhất 1/);
  assert.match(rule('SpO₂'),/SpO₂ <98%.*>250 đến ≤300.*>200 đến ≤250.*>120 đến ≤200.*≤120/);
  assert.doesNotMatch(rule('SpO₂'),/mm *Hg/);
  assert.match(rule('Ngoại lệ hô hấp'),/tối đa 2.*giới hạn điều trị/);
  assert.match(rule('ECMO'),/suy hô hấp.*Không tính.*tim mạch.*4 điểm tim mạch và 4 điểm hô hấp/);
  assert.match(rule('Ngoại lệ tim mạch'),/≥70.*60–69.*50–59.*40–49.*<40/);
  assert.match(rule('Dopamin'),/≤20.*>20 đến ≤40.*>40/);
  assert.match(rule('Điều trị thay thế'),/mạn tính.*ngày không lọc.*ngoài thận/);
  assert.match(rule('Chưa điều trị'),/>1,2.*<0,3.*>6 giờ.*≥6 mmol\/L.*pH ≤7,20.*≤12 mmol\/L/);
  assert.match(rule('Bilirubin'),/≤20,6.*≤51,3.*≤102,6.*≤205.*>205/);
  assert.match(rule('Creatinin'),/≤110.*≤170.*≤300.*>300/);
});

test('SOFA-2 · ngưỡng hỗ trợ hô hấp, phối hợp vận mạch và thiểu niệu',()=>{
  const choices=key=>tool('sofa-2').fields.find(f=>f.key===key).choices;
  const resp=choices('respiratory'),cv=choices('cardiovascular'),renal=choices('renal');
  assert.match(resp[1],/>225 đến ≤300/);
  assert.match(resp[2],/>150 đến ≤225.*≤150.*không hỗ trợ/);
  assert.match(resp[3],/>75 đến ≤150.*hỗ trợ/);
  assert.match(resp[4],/≤75.*ECMO/);
  assert.match(cv[2],/>0 đến ≤0,2 không kèm/);
  assert.match(cv[3],/>0,2 đến ≤0,4 không kèm.*>0 đến ≤0,2 kèm/);
  assert.match(cv[4],/>0,4.*>0,2 đến ≤0,4 kèm.*cơ học/);
  assert.match(renal[1],/>1,2 đến ≤2.*<0,5.*6 đến <12 giờ/);
  assert.match(renal[2],/>2 đến ≤3,5.*<0,5.*≥12 giờ/);
  assert.match(renal[3],/>3,5.*<0,3.*≥24 giờ.*vô niệu ≥12 giờ/);
  assert.match(renal[4],/thay thế thận.*đủ tiêu chí/);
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
