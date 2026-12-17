import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCipheriv,createHash,randomBytes} from 'node:crypto';
import {BlobReader,BlobWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {deviceKey,decryptPack,openPack,readOcr} from '../src/drugs/bundle.js';
import {activation} from '../src/drugs/startup.js';

const key=randomBytes(32);
const code=key.toString('base64url');
const progress=()=>{};
const signal=new AbortController().signal;
const book={schema:'pharmadesk.drugs.v1',label:'Synthetic',warnings:['Check'],
  pages:[{number:1,printed:8,kind:'test',title:'Section',text:'Hello'}],
  records:[{name:'Example',source:'Test',group:'',aliases:['Alias'],range:[1,1],
    sections:[{title:'Heading',text:'Hello',at:1}]}]};
async function zip(doc){
  const writer=new ZipWriter(new BlobWriter());
  await writer.add('book.json',new BlobReader(new Blob([JSON.stringify(doc)])));
  return Buffer.from(await (await writer.close()).arrayBuffer());
}
function encrypt(zip){
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from('PDK1'));
  return Buffer.concat([Buffer.from('PDK1'),iv,cipher.update(zip),cipher.final(),cipher.getAuthTag()]);
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

test('Trang web mở danh mục kèm theo khi mạng bị chặn, vẫn kiểm tra SHA-256',async t=>{
  const {openLibrary}=await import('../src/drugs/open-library.js');
  const {splitLibrary}=await import('../scripts/split-library.mjs');
  const files=new Map();
  const catalog=await splitLibrary({edition:'monographs',label:'Test',records:[
    {name:'Synthetic',group:'Test',aliases:[],source:'Test',sections:[{title:'Example',text:'Example'}]}
  ]},(name,bytes)=>files.set(name,bytes));
  const bytes=files.get(catalog.sha256+'.json');
  const request=t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const read=()=>openLibrary({textContent:JSON.stringify({catalog,catalogBase64:bytes.toString('base64')})},progress,signal);
  const loaded=await read();
  assert.equal(loaded.records[0].name,'Synthetic');
  assert.equal(loaded.lazy.has('records',0),false);
  bytes[0]^=1;
  await assert.rejects(read(),/không khớp/);
  assert.equal(request.mock.callCount(),0);
});

test('Mở cùng bộ trang và chuyên luận từ bản cá nhân hoặc gói mã hóa',async()=>{
  const clear=await zip(book);
  const pack=encrypt(clear);
  const credential=await deviceKey(code);
  assert.equal(credential.extractable,false);
  assert.deepEqual(credential.usages,['decrypt']);
  for(const [format,bytes] of [['zip',clear],['gcm',pack]]){
    const result=await openPack({dataset:{format,sha256:hash(pack)},textContent:bytes.toString('base64')},
      format==='zip'?null:credential,progress,signal);
    assert.deepEqual(result.records,book.records);
    assert.deepEqual(result.pages,book.pages);
    assert.equal(result.assets.size,0);
    assert.deepEqual(result.warnings,book.warnings);
  }
});
test('Từ chối mã sai, gói sửa đổi, gói sai phiên bản và sách không có OCR',async()=>{
  const clear=await zip(book);
  const pack=encrypt(clear);
  const credential=await deviceKey(code);
  await assert.rejects(deviceKey('a'.repeat(42)));
  await assert.rejects(decryptPack(pack,await deviceKey(randomBytes(32).toString('base64url'))));
  await assert.rejects(decryptPack(clear,credential));
  for(const offset of [0,4,16,pack.length-1]){
    const damaged=Buffer.from(pack);
    damaged[offset]^=1;
    await assert.rejects(decryptPack(damaged,credential));
  }
  await assert.rejects(openPack({dataset:{format:'gcm',sha256:hash(clear)},textContent:pack.toString('base64')},
    credential,progress,signal),/khác phiên bản/);
  await assert.rejects(readOcr(await zip({...book,pages:undefined,records:[{...book.records[0],range:undefined}]}),
    progress,signal),/thiếu văn bản/);
});
test('Chỉ đọc mã từ phần sau dấu # và xóa ngay khỏi địa chỉ',()=>{
  globalThis.location=new URL('https://example.invalid/app/?id=app#tdm');
  globalThis.history={state:1,replaceState(state,title,next){
    assert.equal(state,1);
    location.hash=next;
  }};
  try{
    assert.equal(activation(),null);
    assert.equal(location.hash,'#tdm');
    location.hash='#drugs/'+code;
    assert.deepEqual(activation(),{code});
    assert.equal(location.href,'https://example.invalid/app/?id=app#drugs');
    assert.equal(activation(),null);
  }finally{delete globalThis.location;delete globalThis.history}
});
test('Bản dựng công khai chỉ đóng gói cùng bản mã hóa và kiểm tra đúng SHA-256',async()=>{
  const get=(file,enc)=>readFile(new URL('../'+file,import.meta.url),enc);
  const pack=await get('public/handbook.pack');
  assert.equal(pack.slice(0,4).toString(),'PDK1');
  assert.equal((await get('dist/handbook.pack')).equals(pack),true);
  const digest=hash(pack);
  assert.ok((await get('dist/sw.js','utf8')).includes(digest));
  for(const name of ['index','PharmaDesk']){
    const html=await get('dist/'+name+'.html','utf8');
    const slot=html.match(/<script id="pharma-database" type="application\/octet-stream" data-format="gcm" data-sha256="([0-9a-f]+)">([A-Za-z0-9+/=]*)<\/script>/);
    assert.ok(slot);
    assert.equal(slot[1],digest);
    assert.ok(name==='index'?slot[2]==='':Buffer.from(slot[2],'base64').equals(pack));
    assert.ok(!html.includes('<script id="private-drugs"'));
  }
});

test('Kho riêng mở ZIP song ngữ không cần khóa và cho tải nguyên tệp',async t=>{
  const {openDefault}=await import('../src/drugs/startup.js');
  const data=structuredClone(book);
  data.sourceLanguage='en';
  data.pages[0].textVi=data.records[0].sections[0].textVi='Xin chào';
  const zipBytes=await zip(data);
  const archive={sha256:hash(zipBytes),parts:1,size:zipBytes.length};
  const el={dataset:{format:'open'},textContent:JSON.stringify({archive})};
  const oldDocument=globalThis.document;
  globalThis.document={getElementById:id=>id==='pharma-database'?el:null};
  t.after(()=>{if(oldDocument)globalThis.document=oldDocument;else delete globalThis.document});
  let requests=0;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    requests++;
    assert.equal(url,'./'+archive.sha256+'.0.bin');
    assert.equal(options.cache,'no-store');
    assert.equal(options.redirect,'error');
    return new Response(zipBytes);
  });
  const result=await openDefault(undefined,progress,signal);
  assert.equal(requests,1);
  assert.equal(result.embedded,true);
  assert.equal(result.records[0].sections[0].textVi,'Xin chào');
  assert.equal(result.pages[0].text,'Hello');
  assert.equal(result.pages[0].textVi,'Xin chào');
  assert.ok(Buffer.from(await result.sourceZip.arrayBuffer()).equals(zipBytes));
});

test('Ngăn tải sai đường dẫn và từ chối phần thiếu, sai kích thước hoặc sai mã băm',async t=>{
  const {readArchive}=await import('../src/drugs/open-library.js');
  const bytes=Buffer.from('test');
  const meta={sha256:hash(bytes),size:bytes.length,parts:1};
  const request=t.mock.method(globalThis,'fetch',async()=>new Response('Test'));
  for(const change of [{sha256:'../../test'},{size:-1},{size:0},{parts:2},{parts:0},{parts:33,size:33*16777216}]){
    await assert.rejects(readArchive({...meta,...change},progress,signal),/Chỉ mục/);
  }
  assert.equal(request.mock.callCount(),0);
  await assert.rejects(readArchive(meta,progress,signal),/không khớp/);
  request.mock.mockImplementation(async()=>new Response('tes'));
  await assert.rejects(readArchive(meta,progress,signal),/kích thước/);
  request.mock.mockImplementation(async()=>new Response(bytes,{status:206}));
  await assert.rejects(readArchive(meta,progress,signal),/Không tải/);
});

test('Ghép nhiều phần theo số thứ tự kể cả với lượt tải chậm',async t=>{
  const {readArchive}=await import('../src/drugs/open-library.js');
  const size=16*1024**2;
  const all=Buffer.alloc(size+3,1);
  all.write('END',size);
  const sha256=hash(all);
  const urls=[];
  t.mock.method(globalThis,'fetch',async url=>{
    urls.push(url);
    return new Response(urls.length===1?all.subarray(0,size):all.subarray(size));
  });
  const file=await readArchive({size:all.length,parts:2,sha256},progress,signal);
  assert.deepEqual(urls,['./'+sha256+'.0.bin','./'+sha256+'.1.bin']);
  assert.equal(file.size,all.length);
  assert.equal(await file.slice(size).text(),'END');
});
