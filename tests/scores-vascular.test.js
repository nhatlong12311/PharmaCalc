import test from 'node:test';
import assert from 'node:assert/strict';
import vascular from '../src/icu/scores/vascular.js';
import {evaluate} from '../src/icu/core.js';

const byId=id=>vascular.find(c=>c.id===id);
function score(id,answers={}){
  const calc=byId(id);
  const zero=Object.fromEntries(calc.fields.map(f=>[f.key,'0']));
  return evaluate(calc,{...zero,...answers});
}
const values=(id,input)=>score(id,input).rows.map(row=>row[1]);

test('Mục 7 · không mặc định tiêu chí trống là không, kiểm tra từng lựa chọn',()=>{
  for(const calc of vascular){
    assert.ok(evaluate(calc,calc.example).rows.length,calc.id);
    for(const {key} of calc.fields){
      for(const invalid of ['','-1','99']){
        assert.throws(()=>evaluate(calc,{...calc.example,[key]:invalid}),Error,calc.id+' '+key);
      }
    }
  }
});

test('Mục 7 · tổng tối đa theo trọng số trong sổ tay',()=>{
  const maximum={'cha2ds2-vasc':9,'has-bled':9,orbit:7,rcri:6,'wells-pe':12.5,spesi:6,'4t':8,tisdale:21};
  for(const [id,expected] of Object.entries(maximum)){
    const answers=Object.fromEntries(byId(id).fields.map(f=>[f.key,Math.max(...Object.keys(f.choices).map(Number))]));
    const result=score(id,answers);
    assert.equal(result.rows[0][1],expected,id);
    assert.equal(result.details.reduce((n,[,v])=>n+v,0),expected,id);
    assert.equal(score(id).rows[0][1],0,id);
  }
});

test('CHA₂DS₂-VASc và CHA₂DS₂-VA · nhóm tuổi loại trừ nhau và ngưỡng theo giới',()=>{
  const calc=p=>values('cha2ds2-vasc',p);
  assert.deepEqual(calc({sex:1}),[1,0,'Dưới ngưỡng 2a','Dưới ngưỡng cân nhắc']);
  assert.deepEqual(calc({age:1}),[1,1,'Mức 2a','Cân nhắc']);
  assert.deepEqual(calc({age:1,sex:1}),[2,1,'Mức 2a','Cân nhắc']);
  assert.deepEqual(calc({age:2}),[2,2,'Mức 1','Khuyến cáo']);
  assert.deepEqual(calc({stroke:2,sex:1}),[3,2,'Mức 1','Khuyến cáo']);
});

test('HAS-BLED và ORBIT · ngưỡng nguy cơ chảy máu, cảnh báo kháng đông',()=>{
  assert.deepEqual(values('has-bled',{renal:1,liver:1}),[2,'Dưới ngưỡng cao']);
  assert.deepEqual(values('has-bled',{renal:1,drugs:1,alcohol:1}),[3,'Cao']);
  assert.deepEqual(values('orbit',{anemia:2}),[2,'Thấp']);
  assert.deepEqual(values('orbit',{anemia:2,renal:1}),[3,'Vừa']);
  assert.deepEqual(values('orbit',{bleeding:2,anemia:2}),[4,'Cao']);
  for(const id of ['has-bled','orbit']){
    assert.match(evaluate(byId(id),byId(id).example).warnings.join(' '),/Không dùng.*ngừng kháng đông/);
  }
});

test('Killip và RCRI · ngưỡng III và trên 1 điểm',()=>{
  for(const grade of ['I','II','III','IV']){
    const out=score('killip',{grade});
    assert.equal(out.rows[0][1],grade);
    assert.equal(out.caveat.includes('rất cao'),['III','IV'].includes(grade));
  }
  assert.deepEqual(values('rcri',{surgery:1}),[1,'Chưa vượt ngưỡng 1 điểm']);
  assert.deepEqual(values('rcri',{surgery:1,creatinine:1}),[2,'Nguy cơ tăng']);
});

test('Wells thuyên tắc phổi · giữ nửa điểm ở ngưỡng 4, sPESI chỉ thấp khi bằng 0',()=>{
  assert.deepEqual(values('wells-pe',{dvt:3,cancer:1}),[4,'Ít khả năng']);
  assert.deepEqual(values('wells-pe',{likely:3,pulse:1.5}),[4.5,'Có khả năng']);
  assert.deepEqual(values('spesi'),[0,'Nguy cơ thấp']);
  assert.deepEqual(values('spesi',{sao2:1}),[1,'Ngoài nhóm nguy cơ thấp']);
});

test('4T · cảnh báo quy trình HIT từ 4 điểm',()=>{
  assert.equal(score('4t',{fall:2,timing:1}).warnings.length,0);
  assert.match(score('4t',{fall:2,timing:2}).warnings.join(' '),/HIT.*PF4/);
});

test('Tisdale · số thuốc tính một lần, phân mức ở 6, 7, 10 và 11 điểm',()=>{
  const calc=p=>values('tisdale',p);
  assert.deepEqual(calc({drugs:3}),[3,'Thấp']);
  assert.deepEqual(calc({drugs:6}),[6,'Thấp']);
  assert.deepEqual(calc({drugs:6,age:1}),[7,'Vừa']);
  assert.deepEqual(calc({drugs:6,qtc:2,potassium:2}),[10,'Vừa']);
  assert.deepEqual(calc({drugs:6,qtc:2,potassium:2,diuretic:1}),[11,'Cao']);
});

test('Mục 7 · không hoán đổi hệ số giữa các tiêu chí có trọng số khác nhau',()=>{
  const weights={
    'cha2ds2-vasc':{age:[1,2],sex:1,heartFailure:1,hypertension:1,diabetes:1,stroke:2,vascular:1},
    orbit:{anemia:2,bleeding:2,age:1,renal:1,antiplatelet:1},
    'wells-pe':{dvt:3,likely:3,pulse:1.5,immobile:1.5,history:1.5,hemoptysis:1,cancer:1},
    tisdale:{age:1,female:1,diuretic:1,potassium:2,qtc:2,infarction:2,sepsis:3,heartFailure:3,drugs:[3,6]}
  };
  for(const [id,criteria] of Object.entries(weights)){
    for(const [key,points] of Object.entries(criteria)){
      for(const value of [points].flat())assert.equal(values(id,{[key]:value})[0],value,id+' '+key);
    }
  }
});
