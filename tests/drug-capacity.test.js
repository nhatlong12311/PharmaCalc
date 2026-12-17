import test from 'node:test';
import assert from 'node:assert/strict';
import {checkBookSize,contentBudget,exportBook} from '../src/drugs/catalog.js';
import {importBook} from '../src/drugs/import.js';

test('Ngân sách riêng cho hai ngôn ngữ OCR, cộng dồn trang và các chuyên luận',()=>{
  // Reuse one string to exercise the actual limits without a large allocation.
  const chars='A'.repeat(999999);
  const both={title:'A',text:chars,titleVi:'B',textVi:chars};
  const half=Array(40).fill(both);
  for(const extra of [{title:'A',text:''},{title:'',text:'',titleVi:'B'}]){
    const count=contentBudget();
    count(half,true);
    count(half,true);
    assert.throws(()=>count([extra],true),/80 triệu/);
  }
  const ordinary=contentBudget();
  ordinary(half,false);
  assert.throws(()=>ordinary([{title:'A',text:''}],false),/80 triệu/);
});

test('Chỉ tăng dung lượng JSON cho sách OCR có dịch nội dung',async()=>{
  const MiB=1024**2;
  const section={title:'Dosing',text:'Source',at:1};
  const page={number:1,printed:1,kind:'Mẫu',title:'Page',text:'Source',titleVi:'Trang'};
  const book={label:'OCR',pages:[page],records:[{
    name:'Test',source:'OCR',range:[1,1],group:'',aliases:[],sections:[section]
  }]};
  // Fake the size of a direct file, preserving the real JSON path and decoding.
  const load=size=>importBook({name:'book.json',size,
    arrayBuffer:()=>new Blob([exportBook(book)]).arrayBuffer()},()=>{},new AbortController().signal);
  await load(128*MiB);
  await assert.rejects(load(128*MiB+1),/128 MiB/);
  section.textVi='Bản dịch';
  assert.throws(()=>checkBookSize(128*MiB+1,{...book,pages:undefined}),/128 MiB/);
  assert.equal((await load(128*MiB+1)).records[0].sections[0].textVi,section.textVi);
  delete section.textVi;
  page.textVi='Nội dung trang';
  assert.equal((await load(256*MiB)).pages[0].textVi,page.textVi);
  await assert.rejects(load(256*MiB+1),/256 MiB/);
  assert.throws(()=>checkBookSize(256*MiB+1,book),/256 MiB/);
});
