import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
const root='https://icu.invalid/';
async function install({missing='',network}={}){
  const events={};
  const entries=new Map();
  const cached=new Map([['unrelated',new Map()],['so-tay-icu:'+root+':old',new Map()]]);
  let active=false;
  const self={registration:{scope:root},addEventListener:(event,fn)=>events[event]=fn,
    clients:{async claim(){active=true}},async skipWaiting(){}};
  const caches={
    async open(name){
      cached.set(name,entries);
      return {
        async add(request){
          assert.ok(entries.has(root),'cache the shell before media');
          assert.equal(request.headers.has('Range'),false);
          if(request.url===root+missing)throw new TypeError('Failed to fetch');
          entries.set(request.url,read(new URL(request.url).pathname.slice(1)));
        },
        async put(url,file){
          entries.set(url,Buffer.from(await file.arrayBuffer()));
        },
        async addAll(requests){
          for(const req of requests){
            const url=new URL(req.url);
            assert.equal(url.origin+'/',root);
            entries.set(req.url,read(url.pathname.slice(1)||'index.html'));
          }
        }
      };
    },
    async match(key,{cacheName}){
      const bytes=cached.get(cacheName)?.get(key);
      if(bytes)return new Response(bytes);
    },
    async keys(){return [...cached.keys()]},
    async delete(key){return cached.delete(key)}
  };
  const fetch=network|| (async()=>{throw new Error('offline')});
  runInNewContext(read('sw.js').toString(),{self,caches,fetch,URL,Request,Response});
  for(const stage of ['install','activate']){
    let result;
    events[stage]({waitUntil:job=>result=job});
    await result;
  }
  assert.ok(active);
  assert.ok(cached.has('unrelated'));
  assert.equal(cached.size,2);
  const get=(path,range)=>{
    let result;
    events.fetch({request:new Request(new URL(path,root),{headers:range?{Range:range}:{}}),respondWith:job=>result=job});
    return result;
  };
  return {get,entries};
}

test('PWA installs all local assets, including the installed app launch URL, and can open the guide offline',async()=>{
  const {get}=await install();
  const manifest=JSON.parse(read('manifest.webmanifest'));
  for(const path of [manifest.start_url,'/index.html','/#E03','/#icu/hoc-icu/bai-08']){
    assert.equal(await (await get(path)).text(),read('index.html').toString());
  }
  for(const file of ['transfer.js','academy.js','manifest.webmanifest',...manifest.icons.map(icon=>icon.src)]){
    assert.ok((await get(file)).ok);
  }
  assert.equal(get('https://other.invalid/'),undefined);
});

test('Cache contains the complete media library and serves full files offline',async()=>{
  const {get,entries}=await install();
  const files=readdirSync(new URL('../dist/media/',import.meta.url)).sort();
  assert.equal(files.filter(file=>file.endsWith('.mp4')).length,15);
  assert.equal(files.filter(file=>file.endsWith('.webp')).length,5);
  assert.deepEqual([...entries.keys()].filter(key=>key.startsWith(root+'media/')).sort(),
    files.map(name=>root+'media/'+name));
  for(const name of files){
    const response=await get('media/'+name);
    assert.equal(response.status,200);
    assert.equal(response.headers.get('Content-Type'),name.endsWith('.mp4')?'video/mp4':'image/webp');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),read('media/'+name));
  }
  assert.equal(get('media/unknown.mp4'),undefined);
  assert.equal(get('https://other.invalid/media/E03.mp4'),undefined);
});

test('Offline video seeking supports partial, suffix and open-ended ranges',async()=>{
  const {get}=await install();
  const path='media/E03.mp4',bytes=read(path),n=bytes.length;
  for(const [range,start,end] of [['0-1',0,1],['847-984',847,984],['-2048',n-2048,n-1],
    [n-99+'-',n-99,n-1],[n-99+'-'+(n+100),n-99,n-1],['0-',0,n-1]]){
    const response=await get(path,'bytes='+range);
    assert.equal(response.status,206);
    assert.equal(response.headers.get('Content-Range'),`bytes ${start}-${end}/${n}`);
    assert.equal(response.headers.get('Content-Length'),String(end-start+1));
    assert.equal(response.headers.get('Accept-Ranges'),'bytes');
    assert.equal(response.headers.get('Content-Type'),'video/mp4');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes.subarray(start,end+1));
  }
  for(const range of [n+'-','101-100','-0']){
    const response=await get(path,'bytes='+range);
    assert.equal(response.status,416);
    assert.equal(response.headers.get('Content-Range'),'bytes */'+n);
  }
});

test('One failed media download leaves the shell usable and retries the full file for the next range',async()=>{
  const path='media/scan1.mp4',bytes=read(path);
  let requests=0;
  const {get,entries}=await install({missing:path,network:async url=>{
    assert.equal(url,root+path);
    requests++;
    return new Response(bytes);
  }});
  assert.equal(entries.has(root+path),false);
  assert.equal((await get('/')).status,200);
  const response=await get(path,'bytes=0-5');
  assert.equal(response.status,206);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes.subarray(0,6));
  assert.deepEqual(entries.get(root+path),bytes);
  assert.equal((await get(path,'bytes=-22')).status,206);
  assert.equal(requests,1);
});
