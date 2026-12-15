import assert from 'node:assert/strict';
import test from 'node:test';
import {calculators,groups,searchGroups,toolsById} from '../src/icu/catalog.js';
import {evaluate} from '../src/icu/core.js';

test('Sổ tay chia theo nhu cầu sử dụng, mỗi mục xuất hiện một lần',()=>{
  const items=groups.flatMap(g=>g.items);
  assert.equal(calculators.length,38);
  assert.equal(calculators.filter(c=>!c.secondary).length,22);
  assert.equal(items.length,44);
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
