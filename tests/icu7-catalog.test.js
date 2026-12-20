import assert from 'node:assert/strict';
import test from 'node:test';
import {activeValues,evaluate,visibleFields} from '../src/icu/core.js';
import {routeFor} from '../src/navigation.js';
import {books,tools,topicOf,searchTopics,searchTools} from '../src/icu7/catalog.js';
test('ICU · tuyến riêng, tìm không dấu, 32 bảng trong 2 tệp, 65 công cụ gắn mục nguồn',()=>{
  assert.deepEqual(routeFor('#icu/icu-dose'),{page:'icu'});
  for(const c of tools)assert.equal(routeFor('#icu/'+c.id).tool.lab,c);
  assert.equal(tools.length,65);
  assert.equal(new Set(tools.map(c=>c.id)).size,65);
  assert.deepEqual(books.map(book=>book.sections.flatMap(s=>s.blocks).filter(b=>b.rows).length),[20,12]);
  assert.equal(searchTopics('quy doi don vi kali',0)[0].key,'1.0');
  assert.equal(searchTools('kali che pham mg')[0].id,'salt-kcl');
  assert.equal(searchTopics('chuyển hóa qua gan',1)[0].key,'B2');
  assert.ok(searchTopics('tiem tinh mach truc tiep',0).some(s=>s.key==='1.1'));
  assert.ok(searchTopics('nhan khong co lich giam',1).some(s=>s.key==='B1'));
  for(const [q,id] of [['he so nhay','insulin-correction'],['meropenem','beta-continuous'],['nicardipin','nicardipine'],['natrI','salt-na-fluid']])
    assert.ok(searchTools(q).some(c=>c.id===id),q);
  for(const c of tools){
    assert.ok(topicOf(c.section)?.blocks.length,c.id);
    assert.ok(c.notes.length&&c.formulas.length,c.id);
    assert.equal(new Set(c.fields.map(f=>f.key)).size,c.fields.length,c.id);
    assert.throws(()=>evaluate(c),undefined,c.id);
  }
});
test('ICU · 40 ví dụ dùng được khi nhập dấu phẩy, chặn số thiếu và lựa chọn lạ',()=>{
  const cases=tools.filter(c=>c.sample);
  assert.equal(cases.length,40);
  for(const c of cases){
    const raw=activeValues(c,Object.fromEntries(Object.entries(c.sample).map(([k,v])=>[k,String(v).replace('.',',')])));
    const r=evaluate(c,raw);
    assert.deepEqual(r,evaluate(c,c.sample),c.id);
    assert.ok(r.steps.length,c.id);
    for(const f of visibleFields(c,raw)){
      if(!f.optional)assert.throws(()=>evaluate(c,{...raw,[f.key]:''}),undefined,c.id+' '+f.key);
      assert.throws(()=>evaluate(c,{...raw,[f.key]:f.choices?'__proto__':'Infinity'}),undefined,c.id+' '+f.key);
    }
  }
});
