import assert from 'node:assert/strict';
import test from 'node:test';
import {calculators,groups,searchGroups,toolsById} from '../src/icu/catalog.js';
import {evaluate} from '../src/icu/core.js';

test('Sổ tay có 51 công cụ và 7 bảng, mỗi mục xuất hiện một lần',()=>{
  const items=groups.flatMap(g=>g.items);
  assert.equal(calculators.length,51);
  assert.equal(items.length,58);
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
  assert.equal(hits('dien giai').length,14);
  assert.deepEqual(hits('dien giai KALI'),['adroguemadias','potassium']);
  assert.ok(hits('pao2').includes('pf-ratio'));
  assert.ok(hits('colistin').includes('cms-units'));
  assert.deepEqual(hits('xyzxyz'),[]);
});
