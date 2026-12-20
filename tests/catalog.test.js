import assert from 'node:assert/strict';
import test from 'node:test';
import {calculators,groups,searchGroups,toolsById} from '../src/icu/catalog.js';
import {activeValues,evaluate,visibleFields} from '../src/icu/core.js';
import {scoreGroups} from '../src/icu/scores/index.js';

test('Sổ tay chia theo nhu cầu sử dụng, mỗi mục xuất hiện một lần',()=>{
  const items=groups.flatMap(g=>g.items);
  assert.equal(calculators.filter(c=>!c.score).length,38);
  assert.equal(calculators.filter(c=>!c.score&&!c.secondary).length,22);
  assert.equal(items.filter(i=>!i.score).length,130);
  assert.equal(items[0].id,'crrt');
  assert.deepEqual(searchGroups('chinh lieu khi suy gan').flatMap(g=>g.items.map(x=>x.id)),['hepatic']);
  assert.ok(!items.some(c=>/^(pk-|crrt-)/.test(c.id)));
  assert.ok(!items.some(c=>['creatinine-half-life','ihd-sled-filter','ecmo'].includes(c.id)));
  assert.ok(items.find(c=>c.id==='d3c').secondary);
  assert.equal(new Set(items.map(c=>c.id)).size,items.length);
  for(const calc of calculators)assert.ok(items.includes(calc),calc.id);
  assert.ok(!items.some(c=>['crcl','tdm','colistin'].includes(c.id)));
  assert.ok(toolsById.has('colistin'));
});

test('Tất cả ví dụ dùng được với bộ kiểm tra dữ liệu của biểu mẫu',()=>{
  for(const calc of toolsById.values()){
    assert.equal(new Set(calc.fields.map(f=>f.key)).size,calc.fields.length,calc.id);
    assert.ok(calc.formulas.length && calc.section && calc.example,calc.id);
    assert.ok(evaluate(calc,calc.example).rows.length,calc.id);
  }
});

test('Tìm không dấu theo tên nhóm, công thức, thuốc và ký tự chỉ số dưới',()=>{
  const hits=q=>searchGroups(q).flatMap(g=>g.items.map(i=>i.id));
  assert.deepEqual(hits('dien giai'),hits('ĐIỆN GIẢI'));
  assert.equal(hits('dien giai').length,33);
  const kali=hits('dien giai KALI');
  for(const id of ['adroguemadias','potassium','salt-k-deficit','potassium-phosphate'])assert.ok(kali.includes(id));
  assert.ok(hits('linezolid').includes('linezolid-matsumoto'));
  assert.ok(hits('insulin DKA').includes('insulin-dka'));
  assert.ok(hits('nicardipin').includes('nicardipine'));
  assert.ok(hits('pao2').includes('pf-ratio'));
  assert.ok(hits('colistin').includes('cms-units'));
  assert.deepEqual(hits('xyzxyz'),[]);
  assert.deepEqual(hits(' CRRT '),['crrt']);
  assert.deepEqual(hits('loc mau lien tuc'),['crrt']);
  assert.ok(hits('D3C').includes('d3c'));
  assert.deepEqual(hits('ngoại suy'),[]);
  for(const q of ['liều nạp','thải trừ','thanh thải','PK','ngừng máy','meropenem'])
    assert.ok(hits(q).every(id=>!/^(pk-|crrt-)/.test(id)));
});

test('Thang điểm · tìm không dấu từ cả hai menu, phân biệt phiên bản và phạm vi',()=>{
  const ids=(q,scope)=>searchGroups(q,scope).flatMap(g=>g.items.map(i=>i.id));
  for(const [q,id] of [
    ['sofa-2','sofa-2'],['sofa2','sofa-2'],['cha2ds2-vasc','cha2ds2-vasc'],
    ['rass','rass'],['thang diem Naranjo','naranjo'],['chay mau khi du phong','improve-bleeding'],
    ['ciwa ar','ciwa-ar'],['loet ti de','braden'],['camicu','cam-icu'],
    ['diem Candida','situation-guide'],['Candida score','situation-guide'],
    ['loet do cang thang sinh ly','stress-ulcer'],['loet do stress','stress-ulcer'],
    ['RUCAM','situation-guide'],['mnutric','severity-guide'],['Khorana','khorana']
  ]){
    assert.ok(ids(q).includes(id),q);
    assert.ok(ids(q,scoreGroups).includes(id),q);
  }
  assert.equal(ids('rass')[0],'rass');
  assert.ok(!ids('sofa-2').includes('sofa'));
  assert.deepEqual(ids('CRRT',scoreGroups),[]);
  assert.ok(!ids('qtc',scoreGroups).includes('qtc'));
  assert.ok(ids('qtc').includes('qtc'));
});

test('Thang điểm · mỗi biểu mẫu có ví dụ, có thể khôi phục và bắt buộc trả lời đủ',()=>{
  const scores=calculators.filter(c=>c.score);
  assert.equal(scores.length,40);
  for(const calc of scores){
    assert.equal(toolsById.get(calc.id),calc);
    assert.throws(()=>evaluate(calc),/Vui lòng/,calc.id);
    const sample=JSON.parse(JSON.stringify(calc.example));
    assert.deepEqual(evaluate(calc,sample),evaluate(calc,calc.example));
    for(const field of visibleFields(calc,sample)){
      if(field.optional)continue;
      const invalid={...sample,[field.key]:''};
      assert.throws(()=>evaluate(calc,invalid),/Vui lòng/,calc.id+' '+field.key);
      if(field.choices)assert.throws(()=>evaluate(calc,{...sample,[field.key]:'__proto__'}),/Kiểm tra lựa chọn/);
    }
  }
});

test('Thang điểm · các bảng tra đủ cột, đúng chủ đề và tách khỏi công cụ tính',()=>{
  const guides=scoreGroups.flatMap(g=>g.items).filter(i=>!i.fields);
  assert.equal(guides.length,17);
  for(const {id,section,lead,table} of guides){
    assert.ok(section&&lead&&table.length>1,id);
    assert.ok(!toolsById.has(id));
    assert.ok(table.every(row=>row.length===table[0].length&&row.every(c=>c.trim())),id);
  }
  const rows=id=>guides.find(item=>item.id===id).table.slice(1);
  assert.equal(rows('score-sources').length,31);
  assert.match(rows('situation-guide').find(row=>row[1]==='Điểm Candida')[3],/loại trừ khi <3/);
  assert.match(rows('situation-guide').find(row=>row[1].includes('NIHSS'))[3],/đột quỵ/);
  assert.deepEqual(rows('sofa-2-guide').find(([name])=>name.includes('tiểu cầu')).slice(1),
    ['>150','>100 đến ≤150','>80 đến ≤100','>50 đến ≤80','≤50']);
});

test('CPOT · khoảng trắng trong lựa chọn không làm mất tiêu chí theo đường thở',()=>{
  const c=toolsById.get('cpot'), partial={airway:' tube ',face:1,movement:1,tone:0};
  assert.ok(visibleFields(c,partial).some(f=>f.key==='vent'));
  assert.throws(()=>evaluate(c,partial),/Vui lòng/);
  assert.deepEqual(evaluate(c,{...partial,vent:1,voice:2}),evaluate(c,{...partial,airway:'tube',vent:1}));
});

test('Trường số · phân biệt 2.100 với phần thập phân hợp lệ theo ngưỡng của đơn vị',()=>{
  const c={fields:[{key:'x',label:'SCr',noGrouping:true,groupingMax:2210}],compute:({x})=>({rows:[['SCr',x]]})};
  for(const x of ['2.100','1,000'])assert.throws(()=>evaluate(c,{x}),/nhầm đơn vị/);
  for(const x of ['338,572','0,123','2100'])assert.equal(evaluate(c,{x}).rows[0][1],Number(x.replace(',','.')));
});

test('Đổi đơn vị và đổi nhánh không làm xuất hiện lại trị số của nhánh cũ',()=>{
  const c=toolsById.get('urine-crcl');
  const si=activeValues(c,{...c.example,unit:'umol'});
  assert.equal(si.scr,undefined);
  const mg=activeValues(c,{...si,scrSI:124,unit:'mg'});
  assert.equal(mg.scrSI,undefined);
  assert.throws(()=>evaluate(c,mg),/Vui lòng/);
  const score=toolsById.get('cpot');
  assert.equal(activeValues(score,{...score.example,airway:'voice'}).vent,undefined);
});

test('Có thể tính lại toàn bộ ví dụ sau khi loại đầu vào bị ẩn',()=>{
  for(const c of toolsById.values()){
    const clean=activeValues(c,c.example);
    assert.deepEqual(evaluate(c,clean),evaluate(c,c.example),c.id);
  }
});

test('Bơm tiêm · tách bảng kiểm khỏi phép tính và tìm cặp thuốc trong cùng dòng',()=>{
  const items=groups.find(g=>g.key==='infusion').items;
  const guides=items.filter(c=>c.table);
  assert.ok(items.every(c=>c.source));
  assert.equal(guides.length,2);
  assert.equal(guides[0].table.length-1,18);
  for(const c of guides){
    assert.ok(c.secondary&&!toolsById.has(c.id));
    assert.ok(c.table.every(row=>row.length===c.table[0].length&&row.every(cell=>cell.trim())));
  }
  const hits=q=>searchGroups(q).flatMap(g=>g.items.map(i=>i.id));
  assert.ok(hits('amiodaron heparin').includes('infusion-safety'));
  assert.ok(!hits('ceftriaxon fentanyl').includes('infusion-safety'));
  assert.ok(hits('heparin aptt').includes('anticoagulation-review'));
});
