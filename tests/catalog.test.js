import assert from 'node:assert/strict';
import test from 'node:test';
import {calculators,groups,searchGroups,toolsById} from '../src/icu/catalog.js';
import {evaluate,visibleFields} from '../src/icu/core.js';
import {scoreGroups} from '../src/icu/scores/index.js';

test('Sổ tay chia theo nhu cầu sử dụng, mỗi mục xuất hiện một lần',()=>{
  const items=groups.flatMap(g=>g.items);
  assert.equal(calculators.filter(c=>!c.score).length,38);
  assert.equal(calculators.filter(c=>!c.score&&!c.secondary).length,22);
  assert.equal(items.filter(i=>!i.score).length,44);
  assert.equal(items[0].id,'crrt');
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
  assert.equal(hits('dien giai').length,13);
  assert.deepEqual(hits('dien giai KALI'),['adroguemadias','potassium']);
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
  assert.match(rows('sofa-2-guide').at(-1)[4],/đối chiếu/);
});
