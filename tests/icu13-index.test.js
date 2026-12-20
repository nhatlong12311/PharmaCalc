import test from 'node:test';
import assert from 'node:assert/strict';
import {book,tools,toolsFor,sectionName,findScenes,destination} from '../src/special/index.js';
import {scenes,byChapter} from '../src/special/sections.js';
import {evaluate,visibleFields,activeValues} from '../src/icu/core.js';
import {routeFor,toolPath} from '../src/navigation.js';
import {defaultPins,decodePins} from '../src/tool-pins.js';
import {tools as oldTools} from '../src/icu7/catalog.js';

test('ICU gộp · 17 tình huống, 51 bảng, 71 liên kết hàm mục 25',()=>{
  assert.equal(scenes.filter(s=>s.part!=='D').length,17);
  assert.equal(book.sections.length,82);
  assert.equal(book.tables.length,51);
  assert.equal(book.tables.reduce((n,t)=>n+t.length-1,0),578);
  const blocks=book.sections.flatMap(s=>s.blocks);
  assert.deepEqual(blocks.map(b=>b.table).filter(i=>i!=null),book.tables.map((_,i)=>i));
  assert.equal(book.functions.length,71);
  assert.deepEqual(book.functions,Object.keys(book.code));
  for(const fn of book.functions){
    const target=destination(fn);
    assert.ok(byChapter(target.chapter),fn);
    assert.ok(book.code[fn].startsWith('def '+fn+'('),fn);
    if(target.calc)assert.ok(toolsFor(target.chapter).find(t=>t.id===target.calc),fn);
  }
  assert.ok(tools.every(t=>t.functions.every(f=>book.functions.includes(f))));
});

test('ICU gộp · tất cả phép tính cùng bộ kiểm tra và ví dụ hoạt động trên giao diện',()=>{
  assert.equal(new Set(tools.map(t=>t.id)).size,57);
  for(const t of tools){
    assert.ok(sectionName(t.section)&&t.notes.length&&t.formulas.length,t.id);
    const values=activeValues(t,Object.fromEntries(Object.entries(t.sample).map(([k,v])=>[k,String(v)])));
    const result=evaluate(t,values);
    assert.ok(result.rows.length,t.id);
    for(const f of visibleFields(t,values)){
      if(f.optional)continue;
      assert.throws(()=>evaluate(t,{...values,[f.key]:''}),/Vui lòng/,t.id+' '+f.key);
    }
  }
});
test('ICU gộp · một đường dẫn CRRT, tìm đúng kỹ thuật và giữ ghim cũ',()=>{
  assert.equal(defaultPins.at(-1),'special');
  const old=defaultPins.slice(0,-1);
  assert.deepEqual(decodePins(JSON.stringify(old)),old);
  for(const {id} of scenes){
    assert.equal(routeFor('#'+toolPath(id)).tool.id,id);
    assert.deepEqual(decodePins(JSON.stringify([id])),[id]);
  }
  const hit=(q,id)=>findScenes(q).find(s=>s.id===id);
  assert.equal(hit('vancomycin SLED','sp-ihd').calc.id,'sp-vanco-pirrt');
  assert.equal(hit('Vancomycin IHD','sp-ihd').calc.id,'sp-vanco-ihd');
  assert.equal(hit('meropenem','crrt').filter,'meropenem');
  assert.ok(hit('thay huyet tuong','sp-tpe'));
  assert.ok(hit('chong co giat','sp-neuro'));
});
test('ICU gộp · các mốc cefiderocol không lọc máu và cận trên đích digoxin mục 21',()=>{
  const cef=tools.find(t=>t.id==='sp-cef-renal');
  assert.throws(()=>evaluate(cef,{filter:'yes',crcl:75}));
  for(const [crcl,band] of [[0,'0,75 g mỗi 12 giờ'],[15,'1 g mỗi 8 giờ'],[30,'1,5 g mỗi 8 giờ'],[60,'2 g mỗi 8 giờ'],[120,'2 g mỗi 6 giờ']])
    assert.equal(evaluate(cef,{filter:'no',crcl}).rows[0][1],band);
  const dig=oldTools.find(t=>t.id==='digoxin-css');
  const p={route:'iv',cl:5,hours:24};
  assert.ok(evaluate(dig,{...p,css:'0,89'}).rows.length);
  assert.throws(()=>evaluate(dig,{...p,css:'0,9'}),/dưới 0,9/);
});
