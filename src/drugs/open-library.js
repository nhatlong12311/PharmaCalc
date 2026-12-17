// Archives are ordinary ZIPs on a private static host. Splitting is only for
// the host's per-file limit. The hash checks integrity, it is not a password.
import {DownloadError,readOcr} from './bundle.js';
import {openCatalog} from './lazy-library.js';

export async function readArchive(info,progress,signal){
  const {sha256,size,parts}=info||{};
  const limit=16*1024**2;
  if(!/^[a-f0-9]{64}$/.test(sha256)||!Number.isSafeInteger(size)||size<=0||
     parts!==Math.ceil(size/limit)||parts>32)throw new DownloadError('Chỉ mục thư viện không hợp lệ.');
  const blocks=[];
  for(let i=0;i<parts;i++){
    progress('Đang tải dữ liệu · '+(i+1)+'/'+parts);
    const res=await fetch('./'+sha256+'.'+i+'.bin',{signal,redirect:'error',cache:'no-store'});
    if(res.status!==200||res.headers.has('Content-Range'))throw new DownloadError('Không tải được toàn bộ dữ liệu.');
    const block=await res.blob();
    if(block.size!==Math.min(limit,size-i*limit))throw new DownloadError('Gói dữ liệu không đúng kích thước.');
    blocks.push(block);
  }
  const zip=new Blob(blocks,{type:'application/zip'});
  if(!globalThis.crypto?.subtle)throw new DownloadError('Mở trang bằng HTTPS để kiểm tra tệp.');
  const digest=await crypto.subtle.digest('SHA-256',await zip.arrayBuffer());
  const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
  if(hex!==sha256)throw new DownloadError('Dữ liệu không khớp. Hãy tải lại trang.');
  if(signal.aborted)throw signal.reason;
  return zip;
}

export async function openLibrary(element,progress,signal){
  const {archive,extra,catalog}=JSON.parse(element.textContent);
  if(catalog){
    const book=await openCatalog(catalog,progress,signal);
    return {...book,embedded:true,archive,extra};
  }
  // Compatibility with older, ZIP-only private builds.
  const sourceZip=await readArchive(archive,progress,signal);
  const book=await readOcr(sourceZip,progress,signal);
  return {...book,embedded:true,sourceZip,extra};
}
