import assert from 'node:assert/strict';
import test from 'node:test';
import prevention from '../src/icu/scores/prevention.js';
import {evaluate} from '../src/icu/core.js';

const find=id=>prevention.find(item=>item.id===id);
const values=out=>out.rows.map(row=>row[1]);
// Start each test case with all factors explicitly absent or at minimum.
const answers=(calc,limit)=>Object.fromEntries(calc.fields.map(f=>
  [f.key,limit(...Object.keys(f.choices).map(Number))]));
const run=(id,input={})=>evaluate(find(id),{...answers(find(id),Math.min),...input});

test('Dự phòng · đủ tiêu chí, đúng giới hạn điểm và không tự điền câu bỏ trống',()=>{
  const ranges={
    padua:[0,20],'improve-vte':[0,12],'icu-vte':[0,18],khorana:[0,6],
    'improve-bleeding':[0,30.5],'stress-ulcer':[0,3],braden:[6,23],morse:[0,125]
  };
  for(const calc of prevention){
    const limits=[Math.min,Math.max].map(limit=>values(evaluate(calc,answers(calc,limit)))[0]);
    assert.deepEqual(limits,ranges[calc.id],calc.id);
    for(const {key} of calc.fields){
      assert.throws(()=>evaluate(calc,{...calc.example,[key]:''}),/Vui lòng chọn/,calc.id+' '+key);
    }
  }
});

test('Padua · nằm tại giường và tuổi ≥70 đủ 4 điểm',()=>{
  assert.deepEqual(values(run('padua',{bed:3})),[3,'Dưới ngưỡng cao']);
  assert.deepEqual(values(run('padua',{bed:3,age:1})),[4,'Cao']);
  assert.throws(()=>run('padua',{failure:2}));
});

test('IMPROVE huyết khối · phân tầng mục 8.1 và nhắc ngưỡng khác nhau giữa nguồn',()=>{
  for(const [input,n,level] of [
    [{age:1},1,'Thấp'],[{cancer:2},2,'Vừa'],[{vte:3},3,'Vừa'],[{vte:3,icu:1},4,'Cao']
  ]){
    const result=run('improve-vte',input);
    assert.deepEqual(values(result),[n,level]);
    assert.match(result.warnings.join(' '),/≥2 hoặc ≥3/);
  }
});

test('ICU-VTE · mốc 9 và 15 điểm',()=>{
  const base={bed:4,vte:4};
  assert.deepEqual(values(run('icu-vte',base)),[8,'Thấp']);
  assert.deepEqual(values(run('icu-vte',{...base,platelets:1})),[9,'Vừa']);
  assert.deepEqual(values(run('icu-vte',{...base,line:5,platelets:1})),[14,'Vừa']);
  assert.deepEqual(values(run('icu-vte',{...base,line:5,hb:2})),[15,'Cao']);
});

test('Khorana · một loại ung thư, không tính gấp đôi yếu tố thiếu máu',()=>{
  assert.deepEqual(values(run('khorana',{site:1})),[1,'Chưa đạt']);
  const result=run('khorana',{site:2});
  assert.deepEqual(values(result),[2,'Đạt']);
  assert.match(result.warnings.join(' '),/Chưa thẩm định ở ICU/);
  assert.throws(()=>run('khorana',{site:3}));
  assert.throws(()=>run('khorana',{hb:2}));
});

test('IMPROVE chảy máu · đúng ví dụ 7 điểm và phân nhóm tuổi, chức năng thận loại trừ nhau',()=>{
  const calc=find('improve-bleeding');
  const result=evaluate(calc,calc.example);
  assert.deepEqual(values(result),[7,'Cao']);
  assert.match(result.warnings.join(' '),/kém đặc hiệu/);
  const moderate=run(calc.id,{ulcer:4.5,renal:1,male:1});
  assert.deepEqual(values(moderate),[6.5,'Dưới ngưỡng cao']);
  assert.match(moderate.warnings.join(' '),/30–59.*30–50/);
  assert.deepEqual(values(run(calc.id,{age:3.5,renal:2.5,male:1})),[7,'Cao']);
  assert.throws(()=>run(calc.id,{renal:3.5}));
  assert.throws(()=>run(calc.id,{age:5}));
});

test('Loét do stress · chỉ đếm 3 yếu tố SCCM/ASHP, không cộng thở máy',()=>{
  assert.deepEqual(values(run('stress-ulcer',{ventilation:1})),[0,'Không có yếu tố nào trong bảng']);
  for(const key of ['coagulopathy','shock','liver']){
    assert.deepEqual(values(run('stress-ulcer',{[key]:1})),[1,'Có yếu tố nguy cơ']);
  }
});

test('Braden · điểm thấp nguy cơ cao, ma sát và trượt tối đa 3',()=>{
  for(const [n,level] of [
    [9,'rất cao'],[10,'cao'],[12,'cao'],[13,'vừa'],[14,'vừa'],[15,'nhẹ'],[18,'nhẹ'],[19,'Ngoài nhóm']
  ]){
    const common=Math.floor(n/6);
    const input=Object.fromEntries(find('braden').fields.map((field,i)=>[field.key,common+Number(i<n%6)]));
    const [score,category]=values(run('braden',input));
    assert.equal(score,n);
    assert.ok(category.includes(level),n+' '+category);
  }
  assert.throws(()=>run('braden',{friction:4}));
  assert.throws(()=>run('braden',{activity:0}));
});

test('Morse · đúng 45 điểm chưa vượt ngưỡng cao',()=>{
  assert.deepEqual(values(run('morse',{falls:25,iv:20})),[45,'Chưa vượt 45 điểm']);
  assert.deepEqual(values(run('morse',{aid:30,iv:20})),[50,'Nguy cơ cao']);
  assert.throws(()=>run('morse',{aid:45}));
});

test('Mục 8 · kiểm tra trọng số từng yếu tố, kể cả lựa chọn cùng nhóm và nửa điểm',()=>{
  // A correct maximum alone would not detect two swapped weights.
  const weights={
    padua:{cancer:3,vte:3,bed:3,thrombophilia:3,trauma:2,age:1,failure:1,ischemia:1,infection:1,bmi:1,hormones:1},
    'improve-vte':{vte:3,thrombophilia:2,paralysis:2,cancer:2,bed:1,icu:1,age:1},
    'icu-vte':{line:5,bed:4,vte:4,ventilation:2,hb:2,platelets:1},
    khorana:{site:[1,2],platelets:1,hb:1,wbc:1,bmi:1},
    'improve-bleeding':{ulcer:4.5,bleeding:4,platelets:4,age:[1.5,3.5],liver:2.5,renal:[1,2.5],icu:2.5,line:2,rheumatic:2,cancer:2,male:1},
    morse:{falls:25,secondary:15,aid:[15,30],iv:20,gait:[10,20],awareness:15}
  };
  for(const [id,criteria] of Object.entries(weights)){
    for(const [key,points] of Object.entries(criteria)){
      for(const value of [points].flat())assert.equal(values(run(id,{[key]:value}))[0],value,id+' '+key);
    }
  }
});
