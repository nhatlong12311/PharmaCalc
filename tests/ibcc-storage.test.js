import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Uint8ArrayReader,Uint8ArrayWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import outlines from '../src/icu/ibcc/outlines.json' with {type:'json'};

const zip=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
const chapter={sections:[{title:'DKA'}]};
await zip.add('dka.json',new Uint8ArrayReader(Buffer.from(JSON.stringify(chapter))));
const dka=Buffer.from(await zip.close()).toString('base64');
const body=JSON.stringify({...Object.fromEntries(Object.keys(outlines).map(key=>[key,'unused'])),dka});
const digest=createHash('sha256').update(body).digest('hex');
const versioned='./ibcc.bin?v='+digest;
const baseURI='https://example.invalid/guide/index.html#icu/ibcc/3';
let serial=0;
function fixture(t){
  function replace(key,value){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  const calls=[],disk=new Map();
  const cache={
    async match(url){return disk.get(url)?.clone()},
    async put(url,response){disk.set(url,response)},
    async keys(){return [...disk.keys()].map(url=>new Request(new URL(url,baseURI)))},
    async delete(request){return disk.delete('./ibcc.bin'+new URL(request.url).search)}
  };
  replace('caches',{async open(name){
    assert.equal(name,'pharmacalc-ibcc:https://example.invalid/guide/');
    return cache;
  }});
  const tag={dataset:{sha256:digest,size:String(body.length)},textContent:''};
  replace('document',{baseURI,getElementById:id=>id==='ibcc-pack'?tag:null});
  let network=()=>new Response(body);
  replace('fetch',async(url,opts)=>{
    calls.push(url);
    assert.equal(url,versioned);
    assert.equal(opts.mode,'same-origin');
    assert.equal(opts.referrerPolicy,'no-referrer');
    return network();
  });
  return {calls,disk,cache,replace,network(fn){network=fn},open(mode='hosted'){
    tag.dataset.mode=mode;
    tag.textContent=mode==='inline'?body:'';
    return import('../src/icu/ibcc/storage.js?test='+(++serial));
  }};
}

test('IBCC · chỉ tải khi yêu cầu, gộp yêu cầu đồng thời, mở lại từ bộ nhớ riêng',async t=>{
  const f=fixture(t),s=await f.open();
  assert.equal(s.portableMissing,false);
  assert.equal(s.packSizeMB,(body.length/1e6).toFixed(1));
  assert.equal(await s.hasOfflinePack(),false);
  await assert.rejects(s.loadChapter('constructor'));
  assert.deepEqual(f.calls,[]);
  assert.deepEqual(await Promise.all([s.preparePack(),s.loadChapter('dka'),s.preparePack()]),[true,chapter,true]);
  f.network(()=>{throw Error('offline')});
  const reopened=await f.open();
  assert.equal(await reopened.hasOfflinePack(),true);
  assert.deepEqual(await reopened.loadChapter('dka'),chapter);
  assert.deepEqual(f.calls,[versioned]);
});

test('IBCC · bỏ dữ liệu sai trong bộ nhớ, từ chối phản hồi thiếu hoặc sai hàm băm và cho thử lại',async t=>{
  const f=fixture(t),s=await f.open();
  const corrupt=body.replace('unused','unsafe');
  f.disk.set(versioned,new Response(corrupt));
  assert.equal(await s.hasOfflinePack(),false);
  assert.equal(f.calls.length,0);
  for(const failure of [()=>{throw Error('offline')},()=>new Response(body,{status:206}),
    ()=>new Response(body,{headers:{'Content-Range':'bytes 0-5/6'}}),
    ()=>new Response(body.slice(1)),()=>new Response(corrupt)]){
    f.network(failure);
    await assert.rejects(s.preparePack());
    assert.equal(await s.hasOfflinePack(),false);
  }
  f.network(()=>new Response(body));
  assert.equal(await s.preparePack(),true);
  assert.equal(await s.hasOfflinePack(),true);
  assert.equal(f.calls.length,6);
});

test('IBCC · thiếu dung lượng vẫn đọc được trong phiên',async t=>{
  const f=fixture(t),s=await f.open();
  f.cache.put=async()=>{throw Error('quota')};
  assert.equal(await s.preparePack(),false);
  assert.equal(await s.hasOfflinePack(),false);
  assert.deepEqual(await s.loadChapter('dka'),chapter);
  assert.equal(f.calls.length,1);
});

test('IBCC · tệp đầy đủ mở ngoại tuyến cả khi thiếu Web Crypto, bản rút gọn không gọi mạng',async t=>{
  const f=fixture(t);
  f.replace('crypto',undefined);
  const standalone=await f.open('inline');
  assert.equal(await standalone.preparePack(),true);
  assert.equal(await standalone.hasOfflinePack(),true);
  assert.deepEqual(await standalone.loadChapter('dka'),chapter);
  const limited=await f.open('limited');
  assert.equal(limited.portableMissing,true);
  assert.equal(await limited.hasOfflinePack(),false);
  await assert.rejects(limited.loadChapter('dka'));
  assert.equal(f.calls.length,0);
  assert.equal(f.disk.size,0);
});
