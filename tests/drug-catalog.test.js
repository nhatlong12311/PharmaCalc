import test from 'node:test';
import assert from 'node:assert/strict';
import {indexBook,search,exportBook,readBook,describe} from '../src/drugs/catalog.js';
import {importBook} from '../src/drugs/import.js';
import {demo} from '../src/drugs/demo.js';

test('Ưu tiên đúng tên, biệt dược và nhóm. Tìm không dấu và lọc đánh dấu',()=>{
  const index=indexBook(demo);
  function names(q,full=false,saved=null){return search(index,q,full,saved).map(r=>demo[r.id].name)}
  assert.deepEqual(names('  tyZAVAN '),['Vancomycin']);
  assert.deepEqual(names('Acetaminophen'),['Paracetamol']);
  assert.deepEqual(names('DAI THAO DUONG'),['Metformin']);
  assert.deepEqual(names('colistin'),['Colistimethate sodium']);
  assert.deepEqual(names('aminoglycosid',false,new Set([0,2])),['Amikacin']);
  assert.deepEqual(names('valproat'),[]);
  assert.deepEqual(names('valproat',true),['Meropenem']);
  assert.deepEqual(names('tinh mach',true,new Set()),[]);
  assert.equal(names('').length,8);
  assert.ok(demo.every(d=>d.url.startsWith('https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=')));
});

test('Phân biệt trùng tên theo nguồn và xếp hạng kết quả nội dung sau tên',()=>{
  const records=['Alpha Plus','Delta','Alpha','Alpha'].map((name,i)=>({
    name,aliases:[],group:'',source:String(i),sections:[{title:'Warning',text:'Alpha, ﬂower'}]
  }));
  const index=indexBook(records);
  assert.deepEqual(search(index,'alpha',true).map(r=>r.id),[2,3,0,1]);
  assert.equal(search(index,'flower',true).length,4);
});

test('Đọc, xuất và nhập lại JSON. Không nhập liên kết hoặc mã tùy ý từ tài liệu',async()=>{
  const signal=new AbortController().signal;
  const book=await importBook(new File(['# Mẫu\nChỉ định: Thử <b>nguyên văn</b>'],'v.md'),()=>{},signal);
  assert.equal(book.records.length,1);
  assert.equal(book.records[0].name,'Mẫu');
  assert.equal(book.records[0].sections[0].text,'Thử <b>nguyên văn</b>');
  book.records[0].url='javascript:example()';
  const copy=await importBook(new File([exportBook(book)],'library.json'),()=>{},signal);
  assert.equal(copy.records[0].url,undefined);
  assert.deepEqual(copy.records,readBook(exportBook(book)).records);
  assert.equal(copy.label,'v.md');
  assert.throws(()=>readBook('{}'),/định dạng/);
  assert.throws(()=>readBook(exportBook({...book,records:[{}]})),/cấu trúc/);
});

test('Đếm trang riêng, không gọi trang PDF là chuyên luận. Báo khi thiếu bản gốc',async()=>{
  const book={label:'test',warnings:[],records:[{source:'book.pdf',page:1,group:'',aliases:[],name:'Trang 1',
    sections:[{title:'Văn bản trích xuất',text:''}]}]};
  const copy=await importBook(new File([exportBook(book)],'book.json'),()=>{},new AbortController().signal);
  assert.equal(describe(copy.records),'1 trang PDF');
  assert.equal(copy.assets.size,0);
  assert.ok(copy.warnings.some(t=>t.includes('trang gốc')));
});

test('Không nhập tệp lỗi hoặc không có nội dung',async()=>{
  for(const file of [new File([' '],'a.txt'),new File([new Uint8Array([0xFF])],'bad.txt'),new File(['{}'],'a.json')]){
    await assert.rejects(importBook(file,()=>{},new AbortController().signal));
  }
});

test('Gợi ý tiêu đề tiếng Việt để tìm nhanh, giữ nguyên trường trích xuất',async()=>{
  const file=new File(['# Test\nDosing: Kidney Impairment: Adult: Example\nDrug Interactions: Sample'],'chapter.md');
  const result=await importBook(file,()=>{},new AbortController().signal);
  assert.equal(search(indexBook(result.records),'suy than',true)[0].section,0);
  assert.equal(search(indexBook(result.records),'tuong tac thuoc',true)[0].section,1);
  assert.equal(result.records[0].sections[1].title,'Drug Interactions');
  assert.ok(!exportBook(result).includes('Tương tác thuốc'));
});

test('Giữ liên kết mục và PDF gốc sau khi nhập và xuất JSON',async()=>{
  const scans={files:[{pages:12,sha256:'a'.repeat(64)}],offsets:[[1,-2]],skip:[6]};
  const records=[{name:'Example',aliases:['Alias'],group:'Test',source:'I',scan:[4,8],
    warning:'Mục thiếu',sections:[{title:'Renal Impairment: Adult',text:'Example text',at:5}]}];
  const file=new File([exportBook({label:'Test',scans,records,warnings:[]})],'book.json');
  const copy=await importBook(file,()=>{},new AbortController().signal);
  assert.deepEqual(copy.records,records);
  assert.deepEqual(copy.scans,scans);
  assert.equal(search(indexBook(records),'suy than',true)[0].section,0);
  assert.deepEqual(readBook(exportBook(copy)).scans,scans);
});

test('Bỏ trang lặp và từ chối mốc ngoài phạm vi PDF hoặc chuyên luận',()=>{
  const scans={files:[{pages:12,sha256:'a'.repeat(64)}],offsets:[[1,-2]],skip:[6]};
  const make=(at,scan=[4,8],data=scans)=>readBook(exportBook({label:'Test',scans:data,records:[
    {name:'Example',aliases:[],group:'Test',source:'I',scan,sections:[{title:'Dosing',text:'Example',at}]}
  ]}));
  for(const at of [0,3,6,9,13,4.5,'../../page','https://example.org'])assert.throws(()=>make(at));
  for(const pair of [[6,8],[4,6],[4,15],[8,4],[1,2,3]])assert.throws(()=>make(5,pair));
  assert.throws(()=>make(5,[4,8],{...scans,offsets:[[7,-3],[1,-2]]}));
  assert.throws(()=>make(5,[4,8],{...scans,files:[{pages:8,sha256:'xyz'}]}));
});

function textEdition(){
  return {schema:'pharmadesk.drugs.v1',label:'OCR',warnings:['Đọc kỹ'],
    pages:[{number:1,printed:null,kind:'Bìa',title:'Bìa',text:''},
      {number:2,printed:1,kind:'Nội dung',title:'Example',text:'Header\tValue\nA\tB',table:true,warning:'Kiểm tra'},
      {number:3,printed:1,kind:'Nội dung',title:'Example',text:'A\tB',duplicateOf:2}],
    records:[{name:'Example',group:'Test',aliases:[],source:'Tr. 1',range:[2,2],
      sections:[{title:'Renal Impairment: Adult',text:'Header\tValue\nA\tB',at:2}]}]};
}
test('Thư viện toàn văn giữ bảng, cảnh báo, trang lặp và số trang mà không cần tệp ngoài',async()=>{
  const original=textEdition();
  const copy=await importBook(new File([JSON.stringify(original)],'book.json'),()=>{},new AbortController().signal);
  assert.equal(copy.assets.size,0);
  assert.equal(copy.scans,undefined);
  assert.deepEqual(JSON.parse(exportBook(copy)),original);
  assert.equal(search(indexBook(copy.records),'suy than',true)[0].section,0);
  assert.equal(search(indexBook(copy.records),'header value',true)[0].section,0);
});
test('Từ chối liên kết sai, trang lặp vòng và trang văn bản không hợp lệ',()=>{
  for(const mutate of [
    b=>b.pages[1].number=1,b=>b.pages[0].printed=-1,b=>b.pages[1].text={},
    b=>b.pages[2].duplicateOf=3,b=>b.pages[2].duplicateOf=1,b=>b.pages[1].duplicateOf=3,
    b=>b.records[0].range=[1,3],b=>b.records[0].range=[0,2],
    b=>b.records[0].sections[0].at=1,b=>b.records[0].sections[0].at='https://example.org',
    b=>b.records[0].image=true,b=>b.records[0].page=2,b=>b.pages=[]
  ]){
    const doc=textEdition();
    mutate(doc);
    assert.throws(()=>readBook(JSON.stringify(doc)));
  }
});
