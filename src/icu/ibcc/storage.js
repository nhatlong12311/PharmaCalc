import {readChapter} from './library.js';
import outlines from './outlines.json' with {type:'json'};

const tag=globalThis.document?.getElementById('ibcc-pack');
const {mode,sha256,size}=tag?.dataset||{};
const length=Number(size);
export const portableMissing=mode==='limited';
export const packSizeMB=(length/1e6).toFixed(1);

// One request per edition. Neither the search text nor chapter IDs leave the tab.
const url='./ibcc.bin?v='+sha256;
let pending;

async function verified(bytes){
  if(bytes.byteLength!==length)throw Error('Incomplete IBCC pack');
  // The inline data travels in the app itself. Older offline WebViews may
  // lack Web Crypto, but each extracted chapter still has its ZIP CRC checked.
  if(mode!=='inline'||globalThis.crypto?.subtle){
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    if(hex!==sha256)throw Error('IBCC pack does not match this edition');
  }
  const data=JSON.parse(new TextDecoder().decode(bytes));
  if(!Object.keys(outlines).every(key=>Object.hasOwn(data,key)&&typeof data[key]==='string'&&data[key]))
    throw Error('Missing IBCC chapters');
  return data;
}

async function openCache(){
  // Never share the service worker shell's eviction prefix or drug library.
  try{return await caches.open('pharmacalc-ibcc:'+new URL('./',document.baseURI).href)}
  catch{return null}
}
async function localPack(cache){
  try{
    const response=await cache?.match(url);
    if(response?.status===200)return await verified(await response.arrayBuffer());
  }catch{/* A damaged or unavailable cache can be repaired on demand. */}
  return null;
}
export async function hasOfflinePack(){
  if(mode==='inline')return true;
  if(mode!=='hosted')return false;
  return !!await localPack(await openCache());
}

async function acquire(){
  if(!Number.isSafeInteger(length)||length<=0||!/^[a-f0-9]{64}$/.test(sha256))
    throw Error('Missing IBCC metadata');
  if(mode==='inline'){
    const data=await verified(new TextEncoder().encode(tag.textContent));
    return {data,saved:true};
  }
  if(mode!=='hosted')throw Error('IBCC text is not included in this edition');
  const cache=await openCache();
  const local=await localPack(cache);
  if(local)return {data:local,saved:true};
  const response=await fetch(url,{mode:'same-origin',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
  if(response.status!==200||response.headers.has('Content-Range'))throw Error('IBCC download unavailable');
  const bytes=await response.arrayBuffer();
  const data=await verified(bytes);
  if(cache){
    try{
      await cache.put(url,new Response(bytes));
      // Remove obsolete editions only after successfully saving this one.
      const current=new URL(url,document.baseURI).href;
      cache.keys().then(keys=>Promise.all(keys.filter(r=>r.url!==current).map(r=>cache.delete(r)))).catch(()=>{});
      return {data,saved:true};
    }catch{/* Retain the verified chapters in memory if storage is full. */}
  }
  return {data,saved:false};
}
function pack(){
  return pending??=acquire().catch(error=>{pending=undefined;throw error});
}
export async function preparePack(){
  return (await pack()).saved;
}
export async function loadChapter(key){
  if(!Object.hasOwn(outlines,key))throw Error('Unknown IBCC chapter');
  const {data}=await pack();
  return readChapter(key,data[key]);
}
