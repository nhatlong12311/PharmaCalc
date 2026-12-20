import {test} from 'node:test';
import assert from 'node:assert/strict';
import {profile,changeSelection} from '../src/hepatic/v9/assigned.js';
import {simulate} from '../src/hepatic/v9/simulation.js';
import {drugs,resolveDrug,fixedRoute} from '../src/hepatic/v9/drugs.js';

const selection=(drug,options={})=>({scope:'stable',mode:'table',cp:'B',drug,...options});
const calc=(drug,data)=>simulate(selection(drug,data));
const values=p=>profile(p).assigned.map(f=>f.value);

test('Tự gán · không đổi liều nhãn theo tỷ số hoặc F0 đã có',()=>{
  const p=selection('omeprazol',{dose:'40',unit:'mg/ngày'});
  assert.deepEqual(values(p),['Uống','× 6,47','15%']);
  assert.equal(simulate({...p,ratio:'2',f0:0.9,fe:1}).amount,6);
  assert.equal(calc('sirolimus',{dose:3,unit:'mg/ngày'}).amount,2);
  const po=selection('propranolol',{route:'po'});
  const iv=changeSelection(po,'route','iv');
  assert.equal(simulate(po).percent,17);
  assert.ok(profile(po).referenceValues.includes('F0 0,27'));
  assert.equal(simulate(iv).percent,55);
  assert.ok(!profile(iv).referenceValues.includes('F0 0,27'));
  assert.equal(profile(iv).observed.ratio,1.8);
  assert.equal(profile(po).observed.ratio,6);
  assert.throws(()=>calc('propranolol',{}),/đường dùng/);
});
test('Tự gán · thay thuốc, nhóm, đường dùng hoặc tìm kiếm xóa dữ liệu của lựa chọn cũ',()=>{
  const p=selection('promethazin',{route:'po',path:'multi',CYP3A4:0.7,nonCYP:0.3,extraction:'high',
    checked:true,fe:.005,f0:.25,crcl:100,unit:'mg/ngày',dose:10});
  for(const [key,value] of Object.entries({drug:'haloperidol',query:'theophylin',cp:'A',route:'iv',extraction:'low'})){
    const next=changeSelection(p,key,value);
    for(const k of ['fe','f0','crcl','path','unit','dose','checked','CYP3A4','nonCYP'])assert.equal(next[k],undefined,k);
    if(key==='query')assert.equal(profile(next),null);
    if(key==='drug')assert.equal(next.route,undefined);
  }
});
test('Tự gán · dùng đúng fe và H khi đã biết, không điền CrCl giả định',()=>{
  const p=selection('diphenhydramin',{route:'po',checked:true,extraction:'low'});
  assert.equal(profile(p).tier2.fe,0.02);
  assert.deepEqual(profile(p).tier2.pathways,{CYP2D6:1});
  assert.throws(()=>simulate(p),/CrCl/);
  const r=simulate({...p,fe:1,path:'CYP3A4',crcl:'50',dose:3});
  assert.equal(r.percent,21.6);
  assert.equal(r.amount,null);
  assert.match(r.warnings.join(' '),/giãn khoảng cách/i);
  assert.equal(simulate({...p,extraction:'mid'}).percent,null);
  assert.throws(()=>simulate({...p,extraction:undefined}),/nhóm chiết xuất/);
  const d=selection('domperidon',{cp:'A',crcl:'50',fe:'0,10',checked:true});
  assert.equal(profile(d).tier2.f0,0.14);
  assert.equal(simulate({...d,f0:.9,extraction:'low',path:'CYP2D6'}).percent,6.7);
  assert.throws(()=>simulate({...d,fe:''}),/fe/);
  assert.throws(()=>simulate({...d,checked:false}),/Xác nhận/);
  for(const cp of ['B','C']){
    const result=simulate({...d,cp});
    assert.equal(result.percent,null);
    assert.match(result.text,/chống chỉ định/);
    assert.equal(profile({...d,cp}).tier2,null);
  }
});
test('Tự gán · bảo toàn dấu dưới và giá trị gần đúng, tách đường uống và IV',()=>{
  const p=selection('promethazin',{route:'iv',crcl:50,checked:true});
  const oral={...p,route:'po',fe:0.005};
  assert.equal(profile(p).tier2.f0,null);
  assert.equal(profile(oral).tier2.f0,0.25);
  assert.ok(profile(oral).tier2.approximateF);
  assert.throws(()=>simulate(oral),/đường thải/);
  assert.throws(()=>simulate({...p,fe:'0,01'}),/dưới/);
  assert.throws(()=>simulate({...p,drug:'haloperidol',fe:.03}),/dưới/);
  assert.equal(simulate({...p,drug:'haloperidol',fe:.02}).percent,86.3);
  const trace=calc('loratadin',{fe:1,extraction:'low',checked:true,crcl:100,dose:20,unit:'mg/ngày'});
  assert.equal(trace.percent,null);
  assert.equal(trace.amount,null);
  assert.match(trace.text,/vết/);
});
test('Tự gán · không áp bậc 2 cho thuốc chỉ tra cứu hay ngoài phạm vi',()=>{
  const allowed=new Set(['domperidon','diphenhydramin','promethazin','haloperidol']);
  for(const {id} of drugs)for(const cp of 'ABC')for(const route of ['po','iv']){
    const p=selection(id,{cp,route});
    const info=profile(p),expected=resolveDrug(id,cp,route);
    if(info.tier2){
      assert.ok(allowed.has(id));
      assert.equal(expected.percent,null);
    }else assert.equal(simulate(p).percent,expected.percent,id);
    if(fixedRoute(id)===route){
      assert.equal(profile({...p,route:undefined}).route,route);
      assert.deepEqual(profile({...p,route:undefined}).raw,info.raw);
    }
  }
  for(const scope of ['circuit','suspected','monitored','b1','b2','b3','enzymes']){
    const p=selection('domperidon',{cp:'A',scope});
    assert.equal(profile(p),null);
    assert.throws(()=>simulate(p),/xơ gan/);
  }
});
