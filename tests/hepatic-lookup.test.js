import test from 'node:test';
import assert from 'node:assert/strict';
import {entries,guidance,monitoring,quick,offLabel} from '../src/hepatic/reference.js';
import {classes,calculatedDose,scoreCase,example,searchDrugs,restriction,routes,simulate,recommendations} from '../src/hepatic/lookup.js';
import {drugs} from '../src/hepatic/model.js';
import {decodePins} from '../src/tool-pins.js';
import {routeFor} from '../src/navigation.js';

test('Suy gan · B, C, D và G khớp theo đúng 102 mã, không suy ra liều khi bảng D thiếu',()=>{
  assert.deepEqual(Object.keys(entries).sort(),Object.keys(drugs).sort());
  assert.equal(Object.keys(entries).length,102);
  assert.equal(guidance.length,86);
  assert.equal(new Set(Object.values(entries).flatMap(e=>e.guidance)).size,86);
  assert.equal(quick.length-1,7);
  assert.equal(monitoring.length,18);
  assert.equal(new Set(Object.values(entries).flatMap(e=>[e.monitor,e.timing]).filter(n=>n!=null)).size,18);
  assert.deepEqual(Object.keys(offLabel),['voriconazol','linezolid']);
  assert.equal(searchDrugs().filter(id=>!recommendations(id).length).length,11);
  assert.deepEqual(recommendations('omeprazol'),[]);
  assert.deepEqual(recommendations('sufentanil'),[]);
  assert.equal(recommendations('esomeprazol').length,2);
  assert.match(recommendations('esomeprazol')[0].byGroup.C,/4 mg\/giờ/);
  assert.match(recommendations('esomeprazol')[1].byGroup.C,/20 mg/);
  for(const id of searchDrugs())for(const row of recommendations(id))
    for(const key of classes)assert.ok(row.byGroup[key]&&!row.byGroup[key].includes('Như nhóm'));
});

test('Suy gan · D3, D4 đã sửa và ức chế miễn dịch bản 4',()=>{
  for(const id of ['digoxin','octreotid','terlipressin','atorvastatin','acetylcystein','rifaximin','tacrolimus','mycophenolat'])
    assert.match(recommendations(id)[0].section,/Bổ sung bản 4/);
  for(const key of classes)assert.equal(recommendations('bivalirudin')[0].byGroup[key],'Nhãn không có phát biểu về suy gan');
  assert.match(recommendations('bivalirudin')[0].note,/ngoài nhãn/);
  assert.match(recommendations('amlodipin')[0].byGroup.C,/2,5 mg.*tăng liều chậm/);
  assert.match(recommendations('argatroban')[0].byGroup.C,/0,5 mcg\/kg\/phút/);
  assert.match(recommendations('eravacyclin')[0].byGroup.C,/12 giờ ngày 1.*24 giờ/);
});

test('Suy gan · tra cứu không dấu, từ đồng nghĩa, công cụ ghim được',()=>{
  for(const [query,id] of [['aminophylin','theophylin'],['fosphenytoin','phenytoin'],['voriconazole','voriconazol'],
    ['PIPERACILLIN','piperacilin-tazobactam'],['colistimethat','colistin'],['uc che mien dich','tacrolimus']])
    assert.ok(searchDrugs(query).includes(id));
  assert.equal(searchDrugs('','6').length,2);
  assert.equal(searchDrugs('tdm').length,14);
  assert.equal(routeFor('#icu/hepatic').tool.id,'hepatic');
  assert.deepEqual(decodePins('["hepatic","hepatic","lorazepam"]'),['hepatic']);
});

test('Suy gan · A1 chấm đúng các điểm biên, kiểm tra cả 243 tổ hợp và ca E1',()=>{
  for(const [a,b,c] of [[2,2.8,1.7],[3,3.5,2.3]])assert.deepEqual(
    scoreCase({...example,bilirubin:a,albumin:b,inr:c}).points.slice(0,3),[2,2,2]);
  const points=[1,2,3];
  for(const a of points)for(const b of points)for(const c of points)for(const d of points)for(const e of points){
    const result=scoreCase({bilirubin:[0,1.9,3,3.1][a],albumin:[0,3.6,2.8,2.7][b],inr:[0,1.6,2.3,2.4][c],ascites:d,encephalopathy:e});
    const expected=a+b+c+d+e;
    assert.equal(result.score,expected);
    assert.equal(result.group,expected<7?'A':expected<10?'B':'C');
  }
  const sample=scoreCase(example);
  assert.equal(sample.score,13);
  assert.equal(sample.group,'C');
  assert.equal(simulate('dexmedetomidin',sample.group,{crcl:'56,4',route:'iv',albumin:sample.albumin,confirmed:true}).chon,0.32);
  for(const key of Object.keys(example))assert.throws(()=>scoreCase({...example,[key]:''}));
  for(const bad of ['0','26','1e1','NaN','2.1.3','2,','-2'])assert.throws(()=>scoreCase({...example,albumin:bad}));
});

test('Suy gan · tách cảnh báo nhãn khỏi các tỷ lệ thô phần C',()=>{
  const p={route:'iv',crcl:56.4,confirmed:true};
  for(const [id,groups] of [['valproat','ABC'],['clonazepam','ABC'],['rivaroxaban','BC'],['edoxaban','BC'],
    ['lacosamid','C'],['paracetamol','C'],['carvedilol','C'],['perampanel','C'],['midazolam','C'],['morphin','C']])
    for(const key of groups){
      assert.ok(restriction(id,key));
      assert.throws(()=>simulate(id,key,{...p,route:routes(id)[0]}));
    }
  assert.throws(()=>simulate('tacrolimus','C',{...p,score:10}),/trên 10/);
  assert.equal(simulate('tacrolimus','C',{...p,score:11}).chon,0.4);
  assert.throws(()=>simulate('tacrolimus','C',{...p,score:11,route:'po'}));
  for(const bad of [{route:'po'},{crcl:''},{crcl:0},{albumin:'26'},{confirmed:false}])
    assert.throws(()=>simulate('meropenem','B',{...p,...bad}));
  assert.ok(Math.abs(simulate('meropenem','C',p).chon-0.6948)<1e-8);
});

test('Phần C · liều thường dùng, liều duy trì ước tính và thứ tự ưu tiên',()=>{
  const raw={crcl:'70',route:'iv',unit:'mg/kg/giờ',dose:'0,4',confirmed:true};
  const trace=[];
  const answer=simulate('theophylin','B',raw,trace);
  assert.equal(answer.theo_nhom,0.59);
  assert.equal(answer.chon,0.59);
  assert.equal(answer.lieu_uoc_tinh,0.236);
  assert.deepEqual(calculatedDose(answer,raw.dose),[0.236]);
  assert.equal(trace.length,1);
  assert.ok(Math.abs(trace[0].ratio-0.4276497966505507)<1e-12);
  assert.equal(trace[0].F,1);
  assert.equal(simulate('theophylin','B',{...raw,dose:''}).lieu_uoc_tinh,null);
  for(const dose of ['NaN','-1','0','1,000','1.000','1e8','2,3,4','Infinity','1,'])
    assert.throws(()=>simulate('theophylin','B',{...raw,dose}));
  for(const unit of ['','mg/kg/lần','mL/giờ','mg/ngày'])
    assert.throws(()=>simulate('theophylin','B',{...raw,unit}));
  assert.throws(()=>simulate('eravacyclin','C',{...raw,unit:'mg/kg/lần'}));
  assert.equal(simulate('eravacyclin','C',{...raw,dose:2,unit:'mg/kg/ngày'}).lieu_uoc_tinh,1);
});

test('Phần C · nhóm G hiển thị khoảng ước tính và điều kiện riêng theo nhãn',()=>{
  const p={crcl:100,route:'iv',unit:'mg/lần',dose:1,confirmed:true};
  const r=simulate('ketamin','C',p);
  assert.deepEqual(calculatedDose(r,p.dose),r.mo_hinh);
  assert.throws(()=>simulate('phenobarbital','B',p),/não gan/);
  assert.throws(()=>simulate('terlipressin','C',{...p,spo2:89}),/SpO₂/);
  assert.equal(simulate('terlipressin','C',{...p,spo2:90}).chon,1);
  const trace=[];
  const oral=simulate('metoprolol','B',{...p,route:'po'},trace);
  assert.ok(trace[0].F>1);
  assert.equal(oral.mo_hinh[0],trace[0].r/trace[0].F);
});
