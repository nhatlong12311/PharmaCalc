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

// Safari 15 and older Chromium WebViews support AbortSignal but may lack
// throwIfAborted() and reason.
function checkAbort(signal){
  if(signal?.aborted)throw signal.reason ?? new DOMException('Đã hủy','AbortError');
}

// All metadata and bodies come from the same validated edition. Never trust
// bytes from disk (or a stale response) without checking the content hash.
export async function openCatalog(info,progress,signal,cache=globalThis.location?libraryCache():null,embeddedReader,catalogBytes){
  if(!globalThis.crypto?.subtle)throw new DownloadError('Mở trang bằng HTTPS để kiểm tra tệp.');
  // Some WebViews leave IndexedDB requests pending indefinitely. Bypass a
  // stalled cache for this session without deleting existing offline data.
  let stalled=false;
  async function tryCache(operation){
    if(!cache||stalled)return;
    let timer;
    try{
      return await Promise.race([
        operation(cache),
        new Promise(resolve=>{timer=setTimeout(()=>{stalled=true;resolve()},1200)})
      ]);
    }catch{/* Storage may be denied or full. */}
    finally{clearTimeout(timer)}
  }

  async function read(file,abort){
    if(!validFile(file))throw invalid();
    checkAbort(abort);
    const hash=file.sha256;
    const inline=file===info&&catalogBytes!==undefined;
    let bytes;
    if(inline)bytes=catalogBytes;
    else{
      const saved=await tryCache(store=>store.read(hash));
      checkAbort(abort);
      if(await matches(saved,file))return JSON.parse(new TextDecoder().decode(saved));
      if(embeddedReader)bytes=await embeddedReader(file,abort);
      else{
        const res=await fetch('./'+hash+'.json',{signal:abort,cache:'no-store',redirect:'error'});
        if(res.status!==200||res.headers.has('Content-Range'))throw new DownloadError('Không tải được dữ liệu thư viện.');
        bytes=await res.arrayBuffer();
      }
    }
    if(!await matches(bytes,file))throw new DownloadError('Dữ liệu không khớp. Hãy tải lại trang.');
    checkAbort(abort);
    const value=JSON.parse(new TextDecoder().decode(bytes));
    if(!inline)await tryCache(store=>store.write(hash,bytes));
    return value;
  }

  progress('Đang mở danh mục thuốc…');
  const {chunks,...book}=await read(info,signal);
  const {step,files}=chunks?.records||{};
  const {records}=book;
  if(book.edition!=='monographs'||book.pages||chunks?.pages||!book.coverage?.sections||
     !Number.isSafeInteger(step)||step<1||!Array.isArray(records)||!records.length||
     !Array.isArray(files)||files.length!==Math.ceil(records.length/step)||!files.every(validFile))throw invalid();
  // The general-purpose translation tools also accept legacy page editions.
  book.coverage.pages={done:0,total:0};
  for(const r of records)r.sections=[];
  const loaded=new Set(),pending=new Map();
  const keep=new Set([info.sha256,...files.map(file=>file.sha256)]);
  let pruned=false;

  // Concurrent searches, navigation and exports may need the same file.
  // Cancel only a caller's queue, never another reader's in-flight request.
  function load(i){
    if(!pruned){
      pruned=true;
      void tryCache(store=>store.prune(keep));
    }
    if(loaded.has(i))return;
    if(!pending.has(i)){
      const start=i*step;
      const job=read(files[i]).then(rows=>{
        if(!Array.isArray(rows)||rows.length!==Math.min(step,records.length-start)||
           !rows.every(row=>Array.isArray(row)&&row.length))throw invalid();
        rows.forEach((sections,n)=>{records[start+n].sections=sections});
        loaded.add(i);
      }).finally(()=>pending.delete(i));
      pending.set(i,job);
    }
    return pending.get(i);
  }
  const lazy={
    has(name,target){
      if(name!=='records')return false;
      return target==='all'?loaded.size===files.length:loaded.has(Math.floor(target/step));
    },
    async ensure(name,target,abort){
      if(name!=='records')throw invalid();
      checkAbort(abort);
      if(target!=='all')return load(Math.floor(target/step));
      let next=0;
      async function worker(){
        while(next<files.length){
          checkAbort(abort);
          await load(next++);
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
