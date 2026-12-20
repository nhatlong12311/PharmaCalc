import assert from 'node:assert/strict';
import test from 'node:test';
import {crrtDrugs as drugs} from '../src/icu/crrt-drugs.js';

test('CRRT · bảng hệ số và liều đối chiếu giữ đủ cột, nguồn và đơn vị Vd',()=>{
  const items=Object.values(drugs);
  assert.equal(items.filter(d=>d.pk).length,22);
  assert.equal(items.filter(d=>d.regimen).length,50);
  for(const {name,pk,regimen,note} of items){
    assert.ok(pk||regimen||note,name);
    if(pk){
      for(const key of ['sc','sa','outside','vd','normal','source'])assert.ok(pk[key].trim(),name+' '+key);
      if(pk.vd!=='—')assert.match(pk.vd,/ L(\/kg)?$/,name);
    }
    if(regimen){
      for(const key of ['dose','target','source'])assert.ok(regimen[key].trim(),name+' '+key);
    }
  }
  assert.equal(drugs.imipenem.pk.vd,'Khoảng 35 L');
  assert.equal(drugs.meropenem.pk.vd,'0,35–0,45 L/kg');
  assert.match(drugs.acyclovir.pk.outside,/1,73 m²/);
  assert.match(drugs.cefepime.pk.sa,/0,78 \(CVVHDF\).*0,69 \(CVVHD\)/);
  assert.match(drugs.vancomycin.pk.outside,/0,689 × CrCl niệu.*14–17‡/);
});

test('CRRT · tách phác đồ đặc hiệu, thuốc phối hợp và theo dõi nồng độ khỏi mô hình chung',()=>{
  const paths={cefiderocol:'cefiderocol',colistin:'colistin',polymyxin:'polymyxin',linezolid:'filter',
    echinocandin:'lookup',cazavi:'lookup',amikacin:'tdm',teicoplanin:'tdm'};
  for(const [id,kind] of Object.entries(paths))assert.equal(drugs[id].kind,kind,id);
  assert.equal(drugs.cazavi.pk.normal,'168 / 223');
  assert.match(drugs.piperacillin.regimen.name,/Piperacillin\/tazobactam/);
  assert.match(drugs.colistin.regimen.dose,/220 mg CBA mỗi 12 giờ/);
  assert.match(drugs.amikacin.regimen.dose,/lặp lại khi dưới 2,5–5 mg/);
  assert.match(drugs.vancomycin.regimen.target,/24 giờ đầu/);
  assert.match(drugs.echinocandin.regimen.dose,/Liều chuẩn/);
});

test('CRRT · tìm được mọi hoạt chất từ sổ tay, kể cả các thuốc vừa có liều đối chiếu',async()=>{
  const {searchGroups}=await import('../src/icu/catalog.js');
  for(const {name} of Object.values(drugs)){
    assert.ok(searchGroups(name).some(g=>g.key==='crrt'),name);
  }
  for(const key of ['voriconazole','ceftriaxone','echinocandin']){
    assert.equal(drugs[key].kind,key==='ceftriaxone'?'filter':'lookup');
    assert.equal(drugs[key].regimen.table,key==='ceftriaxone'?4:6);
  }
});
