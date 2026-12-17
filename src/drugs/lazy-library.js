import {DownloadError} from './bundle.js';
import {libraryCache} from './storage.js';

const invalid=()=>new DownloadError('Chỉ mục thư viện không hợp lệ. Hãy tải lại trang.');
const validFile=file=>typeof file?.sha256==='string'&&/^[a-f0-9]{64}$/.test(file.sha256)&&
  Number.isSafeInteger(file.size)&&file.size>0&&file.size<=24*1024**2;

async function matches(bytes,file){
  if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==file.size)return false;
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===file.sha256;
}

// All metadata and bodies come from the same validated edition. Never trust
// bytes from disk (or a stale response) without checking the content hash.
export async function openCatalog(info,progress,signal,cache=globalThis.location?libraryCache():null){
  if(!globalThis.crypto?.subtle)throw new DownloadError('Mở trang bằng HTTPS để kiểm tra tệp.');
  async function read(file,abort){
    if(!validFile(file))throw invalid();
    const hash=file.sha256;
    const saved=await cache?.read(hash).catch(()=>null);
    abort?.throwIfAborted();
    if(await matches(saved,file))return JSON.parse(new TextDecoder().decode(saved));
    const res=await fetch('./'+hash+'.json',{signal:abort,cache:'no-store',redirect:'error'});
    if(res.status!==200||res.headers.has('Content-Range'))throw new DownloadError('Không tải được dữ liệu thư viện.');
    const bytes=await res.arrayBuffer();
    if(!await matches(bytes,file))throw new DownloadError('Dữ liệu không khớp. Hãy tải lại trang.');
    abort?.throwIfAborted();
    const value=JSON.parse(new TextDecoder().decode(bytes));
    // Lack of storage space or permission must not prevent reading the book.
    await cache?.write(hash,bytes).catch(()=>{});
    return value;
  }

  progress('Đang mở danh mục thuốc…');
  const {chunks,...book}=await read(info,signal);
  const keep=new Set([info.sha256]);
  const groups={};
  for(const name of ['records','pages']){
    const {step,files}=chunks[name];
    const items=book[name];
    if(!Number.isSafeInteger(step)||step<1||!Array.isArray(items)||!items.length||
       !Array.isArray(files)||files.length!==Math.ceil(items.length/step)||!files.every(validFile))throw invalid();
    for(const file of files)keep.add(file.sha256);
    if(name==='records')for(const r of items)r.sections=[];
    else for(const p of items)p.text='';
    groups[name]={items,step,files,loaded:new Set(),pending:new Map()};
  }
  cache?.prune(keep).catch(()=>{});

  // Concurrent searches, navigation and exports may need the same file.
  // Cancel only a caller's queue, never another reader's in-flight request.
  function load(name,i){
    const {items,step,files,loaded,pending}=groups[name];
    if(loaded.has(i))return;
    if(!pending.has(i)){
      const start=i*step;
      const job=read(files[i]).then(rows=>{
        if(!Array.isArray(rows)||rows.length!==Math.min(step,items.length-start))throw invalid();
        rows.forEach((body,n)=>{
          const item=items[start+n];
          if(name==='records')item.sections=body;
          else Object.assign(item,body);
        });
        loaded.add(i);
      }).finally(()=>pending.delete(i));
      pending.set(i,job);
    }
    return pending.get(i);
  }
  const lazy={
    has(name,target){
      const {loaded,step,files}=groups[name];
      return target==='all'?loaded.size===files.length:loaded.has(Math.floor(target/step));
    },
    async ensure(name,target,abort){
      const {step,files}=groups[name];
      abort?.throwIfAborted();
      if(target!=='all')return load(name,Math.floor(target/step));
      let next=0;
      async function worker(){
        while(next<files.length){
          abort?.throwIfAborted();
          await load(name,next++);
        }
      }
      try{await Promise.all(Array.from({length:Math.min(4,files.length)},worker))}
      finally{next=files.length}
    },
    async clearCache(){
      const previous=cache;
      cache=null;
      await previous?.clear();
    }
  };
  return {...book,lazy,assets:new Map()};
}
