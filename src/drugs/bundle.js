// PDK1 | 12-byte random nonce | AES-256-GCM ciphertext | 16-byte tag.
// Only encrypted bytes are shipped in public builds. No key is compiled into the app.
import {importBook} from './import.js';
export const magic=new TextEncoder().encode('PDK1');
export function fromBase64(text){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
  const decoded=atob(text), bytes=new Uint8Array(decoded.length);
  for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
  return bytes;
}

export async function deviceKey(code){
  if(!globalThis.crypto?.subtle)throw Error('Hãy mở trang bằng HTTPS hoặc dùng bản HTML cá nhân.');
  if(!/^[\w-]{43}$/.test(code))throw Error('Mã kích hoạt cần đủ 43 ký tự.');
  const bytes=fromBase64(code.replaceAll('-','+').replaceAll('_','/')+'=');
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
}

export async function decryptPack(bytes,key){
  if(bytes.length<=32||!magic.every((n,i)=>bytes[i]===n))throw Error('Gói OCR không đúng định dạng.');
  try{
    return new Uint8Array(await crypto.subtle.decrypt(
      {name:'AES-GCM',iv:bytes.subarray(4,16),additionalData:magic},key,bytes.subarray(16)
    ));
  }catch{
    throw Error('Không mở được dữ liệu. Kiểm tra mã kích hoạt của phiên bản này.');
  }
}

export async function readOcr(zip,progress,signal){
  const book=await importBook(new File([zip],'handbook.zip'),progress,signal);
  if(!book.pages||book.scans||book.assets.size||book.records.some(r=>!r.range))
    throw Error('Gói OCR thiếu văn bản hoặc chỉ mục trang.');
  return book;
}

export class DownloadError extends Error {}

export async function openPack(element,key,progress,signal){
  const {sha256,format}=element.dataset;
  let bytes;
  if(element.textContent)bytes=fromBase64(element.textContent);
  else{
    progress('Đang tải thư viện OCR…');
    try{
      const response=await fetch('./handbook.pack?v='+sha256,{signal,redirect:'error'});
      if(response.status!==200)throw Error();
      bytes=new Uint8Array(await response.arrayBuffer());
    }catch{
      if(signal.aborted)throw signal.reason;
      throw new DownloadError('Không tải được thư viện OCR. Hãy kiểm tra kết nối và thử lại.');
    }
  }
  if(format==='gcm'){
    if(!globalThis.crypto?.subtle)throw Error('Hãy mở trang bằng HTTPS hoặc dùng bản HTML cá nhân.');
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
    if(hash!==sha256)throw new DownloadError('Tệp OCR bị hỏng hoặc khác phiên bản. Hãy tải lại trang.');
    bytes=await decryptPack(bytes,key);
  }else if(format!=='zip'||!element.textContent){
    throw Error('Định dạng thư viện chưa được hỗ trợ.');
  }
  return readOcr(bytes,progress,signal);
}
