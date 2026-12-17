import test from 'node:test';
import assert from 'node:assert/strict';
import {splitLibrary} from '../scripts/split-library.mjs';
import {openCatalog} from '../src/drugs/lazy-library.js';
import {exportBook,indexBook,readBook,search} from '../src/drugs/catalog.js';
import {translationCoverage} from '../src/drugs/ocr-translation.js';

// Enough groups for concurrent readers and an incomplete final group.
async function fixture(t){
  const numbers=Array.from({length:99},(_,i)=>i+1);
  const source=readBook(JSON.stringify({
    schema:'pharmadesk.drugs.v1',edition:'monographs',label:'Synthetic',sourceLanguage:'en',warnings:['Test'],
    records:numbers.map(n=>({name:'Item '+n,aliases:['Alias '+n],source:'Test',group:'Group',
      sections:[{title:'Example',titleVi:'Ví dụ',text:'Body '+n,textVi:'Mẫu thử '+n}]}))
  }));
  const files=new Map(),saved=new Map(),requests=[];
  const cache={
    async read(key){return saved.get(key)},
    async write(key,data){saved.set(key,data)},
    async prune(keep){for(const key of saved.keys())if(!keep.has(key))saved.delete(key)},
    async clear(){saved.clear()}
  };
  const publish=()=>splitLibrary(source,(name,data)=>files.set('./'+name,data));
  const info=await publish();
  const serve=async(url,options)=>{
    assert.equal(options.cache,'no-store');
    assert.equal(options.redirect,'error');
    assert.ok(files.has(url));
    requests.push(url);
    return new Response(files.get(url));
  };
  const network=t.mock.method(globalThis,'fetch',serve);
  const open=(edition=info,storage=cache,signal)=>openCatalog(edition,()=>{},signal,storage);
  return {source,files,saved,requests,publish,info,serve,network,open};
}

test('Chỉ tải danh mục để tìm tên, tải từng nhóm khi đọc và xuất đủ hai ngôn ngữ',async t=>{
  const {source,files,requests,info,open}=await fixture(t);
  const book=await open();
  const index=indexBook(book.records);
  assert.equal(search(index,'Alias 99')[0].id,98);
  assert.deepEqual(book.coverage,translationCoverage(source));
  assert.deepEqual(requests,['./'+info.sha256+'.json']);
  assert.equal(book.edition,'monographs');
  assert.ok(!('pages' in book));
  assert.doesNotMatch(files.get(requests[0]).toString(),/Mẫu thử/);
  for(const data of files.values())assert.doesNotMatch(data.toString(),/"(?:pages|page|range|at)":/);
  await Promise.all([book.lazy.ensure('records',0),book.lazy.ensure('records',1)]);
  assert.equal(requests.length,2);
  assert.ok(book.lazy.has('records',1));
  assert.ok(!book.lazy.has('records',98)&&!book.lazy.has('pages',0));
  assert.deepEqual(book.records[1],source.records[1]);
  await book.lazy.ensure('records','all');
  assert.ok(book.lazy.has('records','all'));
  assert.deepEqual(new Set(requests),new Set(files.keys()));
  assert.equal(requests.length,files.size);
  assert.equal(search(index,'mau thu 99',true)[0].id,98);
  assert.deepEqual(JSON.parse(exportBook(book)),JSON.parse(exportBook(source)));
});

test('Không đóng gói nhầm dữ liệu theo trang vào bản chỉ có chuyên luận',async t=>{
  const {source,publish}=await fixture(t);
  source.pages=[{number:1,text:'Page'}];
  await assert.rejects(publish(),/--monographs/);
  delete source.pages;
  source.records[0].range=[1,1];
  await assert.rejects(publish(),/--monographs/);
  delete source.records[0].range;
  source.records[0].sections[0].at=1;
  await assert.rejects(publish(),/--monographs/);
});

test('Mở lại từ bộ nhớ đệm, chỉ tải phần thay đổi và xóa dữ liệu khi có yêu cầu',async t=>{
  const {source,saved,requests,publish,open}=await fixture(t);
  async function read(edition){
    const book=await open(edition);
    await book.lazy.ensure('records',0);
    await book.lazy.ensure('records',50);
    return book;
  }
  await read();
  const oldGroup=requests[1];
  requests.length=0;
  await read();
  assert.deepEqual(requests,[]);
  source.records[0].sections[0].textVi='Bản sửa';
  const updated=await read(await publish());
  assert.deepEqual(updated.records[0],source.records[0]);
  assert.equal(requests.length,2);
  assert.ok(!saved.has(oldGroup.slice(2,-5)));
  assert.equal(saved.size,3);
  await updated.lazy.clearCache();
  await updated.lazy.ensure('records',98);
  assert.equal(saved.size,0);
});

test('Vẫn đọc được khi trình duyệt chặn lưu trữ',async t=>{
  const {source,open}=await fixture(t);
  const denied=async()=>{throw Error('Storage denied')};
  const book=await open(undefined,{read:denied,write:denied,prune:denied});
  await book.lazy.ensure('records',0);
  assert.deepEqual(book.records[0],source.records[0]);
});

test('Kiểm tra mã băm cả trên máy và trên mạng, cho thử lại sau lỗi tải',async t=>{
  const {info,saved,requests,network,serve,open,source}=await fixture(t);
  await assert.rejects(open({...info,sha256:'../data'}),/Chỉ mục/);
  assert.equal(requests.length,0);
  await open();
  new Uint8Array(saved.get(info.sha256))[0]^=1;
  const book=await open();
  assert.equal(requests.length,2);
  network.mock.mockImplementationOnce(async(...args)=>{
    const bytes=new Uint8Array(await (await serve(...args)).arrayBuffer());
    bytes[0]^=1;
    return new Response(bytes);
  });
  await assert.rejects(book.lazy.ensure('records',0),/không khớp/);
  assert.equal(saved.size,1);
  assert.ok(!book.lazy.has('records',0));
  network.mock.mockImplementationOnce(async()=>new Response('',{status:503}));
  await assert.rejects(book.lazy.ensure('records',0),/Không tải/);
  await book.lazy.ensure('records',0);
  assert.deepEqual(book.records[0],source.records[0]);
});

test('Hủy tìm toàn văn dừng hàng đợi và giữ lượt tải dùng chung với trình đọc',async t=>{
  const {open,network,serve,requests,files}=await fixture(t);
  await assert.rejects(open(undefined,null,AbortSignal.abort()),{name:'AbortError'});
  const {lazy}=await open();
  await assert.rejects(lazy.ensure('records',0,AbortSignal.abort()),{name:'AbortError'});
  assert.equal(requests.length,1);
  const gate=Promise.withResolvers(),controller=new AbortController();
  network.mock.mockImplementation(async(...args)=>{await gate.promise;return serve(...args)});
  const search=lazy.ensure('records','all',controller.signal);
  const reader=lazy.ensure('records',0);
  controller.abort();
  gate.resolve();
  await assert.rejects(search,{name:'AbortError'});
  await reader;
  assert.ok(lazy.has('records',0));
  assert.ok(!lazy.has('records','all'));
  assert.equal(requests.length,5); // Catalog and at most four in-flight groups.
  await lazy.ensure('records','all');
  assert.equal(requests.length,files.size);
});

test('Bản HTML ngoại tuyến dùng cùng danh mục và chỉ giải nén nhóm thuốc được mở',async t=>{
  const {ZipWriter,Uint8ArrayWriter,Uint8ArrayReader}=await import('@zip.js/zip.js/lib/zip-core.js');
  const {openDefault}=await import('../src/drugs/startup.js');
  const {source,files,requests,info}=await fixture(t);
  const slots=new Map();
  for(const [path,data] of files){
    const writer=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
    await writer.add(path.slice(2),new Uint8ArrayReader(data));
    slots.set('rx-'+path.slice(2,-5),Buffer.from(await writer.close()).toString('base64'));
  }
  const opened=[];
  const old=globalThis.document;
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
  globalThis.document={getElementById(id){
    if(id==='pharma-database')return {dataset:{format:'open'},textContent:JSON.stringify({catalog:info,inline:true})};
    if(slots.has(id)){opened.push(id);return {textContent:slots.get(id)}}
    return null;
  }};
  const signal=new AbortController().signal;
  const book=await openDefault(null,()=>{},signal);
  assert.deepEqual(opened,['rx-'+info.sha256]);
  await book.lazy.ensure('records',98,signal);
  assert.equal(opened.length,2);
  assert.deepEqual(book.records[98].sections,source.records[98].sections);
  assert.ok(!book.lazy.has('records',0));
  await book.lazy.ensure('records','all',signal);
  assert.deepEqual(JSON.parse(exportBook(book)),JSON.parse(exportBook(source)));
  assert.equal(opened.length,files.size);
  assert.equal(requests.length,0);
});

test('Trình duyệt cũ vẫn mở được danh mục và dừng đúng khi hủy',async t=>{
  const {open,source}=await fixture(t);
  const legacySignal={aborted:false};
  const book=await open(undefined,null,legacySignal);
  await book.lazy.ensure('records','all',legacySignal);
  assert.deepEqual(book.records[98],source.records[98]);
  legacySignal.aborted=true;
  await assert.rejects(open(undefined,null,legacySignal),{name:'AbortError'});
  await assert.rejects(book.lazy.ensure('records','all',legacySignal),{name:'AbortError'});
  const reason=Error('Stop');
  await assert.rejects(open(undefined,null,{aborted:true,reason}),err=>err===reason);
});

test('Danh mục nhúng mở không cần mạng hay lưu trữ, kiểm tra mã băm trước khi đọc',async t=>{
  const {source,files,requests,info}=await fixture(t);
  const ops=[];
  const cache={async read(){ops.push('read')},async write(){ops.push('write')},async prune(){ops.push('prune')}};
  const catalog=Uint8Array.from(files.get('./'+info.sha256+'.json'));
  const open=()=>openCatalog(info,()=>{},undefined,cache,undefined,catalog.buffer);
  const book=await open();
  assert.equal(book.records.length,source.records.length);
  catalog[0]^=1;
  await assert.rejects(open(),/không khớp/);
  assert.deepEqual(requests,[]);
  assert.deepEqual(ops,[]);
  await book.lazy.ensure('records',98);
  assert.equal(requests.length,1);
  assert.deepEqual(book.records[98],source.records[98]);
  assert.deepEqual(ops,['prune','read','write']);
});

for(const key of ['read','write']){
  test('Bỏ qua IndexedDB khi '+key+' không phản hồi và tiếp tục mở các nhóm thuốc',{timeout:5000},async t=>{
    const {source,open}=await fixture(t);
    let count=0;
    const cache={async read(){},async write(){},async prune(){},
      [key](){count++;return new Promise(()=>{})}};
    const book=await open(undefined,cache);
    await book.lazy.ensure('records','all');
    assert.equal(count,1);
    assert.deepEqual(book.records[98],source.records[98]);
  });
}
