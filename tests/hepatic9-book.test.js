import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import book from '../src/hepatic/v9/book.json' with {type:'json'};

const source=readFileSync(new URL('../src/hepatic/v9/book.json',import.meta.url));
const sections=new Map(book.sections.map(s=>[s.key,s]));
const blocks=book.sections.flatMap(s=>s.blocks);

test('Suy gan · giữ nguyên toàn bộ nội dung đã trích xuất và thứ tự 41 bảng',()=>{
  assert.equal(createHash('sha256').update(source).digest('hex'),
    '2916c8b9ca73d0f6b3092ec225df18a7a4d4a406fee0c550879e30c48137125f');
  assert.equal(book.file,'chinh-lieu-suy-gan-bang-he-so (2).docx');
  assert.equal(sections.size,43);
  assert.deepEqual([...sections.keys()].slice(0,5),['intro','flow','1','2','3']);
  assert.equal(book.tables.length,41);
  assert.equal(book.tables.flat().length,533);
  assert.equal(book.tables.flat(2).length,2842);
  assert.deepEqual(blocks.filter(b=>'table' in b).map(b=>b.table),book.tables.map((_,index)=>index));
  for(const table of book.tables){
    assert.ok(table.length>1);
    assert.ok(table.every(row=>row.length===table[0].length&&row.every(s=>s.trim())));
  }
  assert.deepEqual(sections.get('4.1').blocks,[{table:2}]);
  assert.deepEqual(sections.get('12.8').blocks.filter(b=>'table' in b),[{table:17},{table:18}]);
  assert.deepEqual(sections.get('14.10').blocks.filter(b=>'table' in b).map(b=>b.table),[37,38,39,40]);
});

test('Suy gan · đủ lưu đồ, sáu ca mẫu, các giới hạn và đánh dấu thay cho mã nguồn',()=>{
  assert.equal(blocks.filter(b=>b.text&&b.kind!=='code').length,330);
  const flow=sections.get('flow').blocks[0];
  assert.equal(flow.kind,'flow');
  assert.match(flow.text,/BƯỚC 0[\s\S]+NHÁNH A[\s\S]+NHÁNH B[\s\S]+B4/);
  const examples=sections.get('10').blocks;
  assert.equal(examples.length,6);
  examples.forEach(({text},i)=>assert.ok(text.startsWith('Ca '+(i+1)+' ')));
  assert.equal(sections.get('15').blocks.length,69);
  const codes=blocks.filter(b=>b.kind==='code');
  assert.equal(codes.length,8);
  assert.equal(codes[0].text,'Hàm pct_dose, mục 11');
  assert.equal(codes.flatMap(b=>b.text.split(', ').slice(0,-1)).length,16);
  assert.doesNotMatch(source.toString(),/def |import math|__main__|\/workspace\//);
});
