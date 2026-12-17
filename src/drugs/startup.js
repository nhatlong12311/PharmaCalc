import {readBook} from './catalog.js';
import {readKey,readLibrary,storeKey} from './storage.js';
import {deviceKey,openPack} from './bundle.js';

// The fragment never belongs in a request, router state, or a copied address.
export function activation(){
  const prefix='#drugs/';
  if(!location.hash.startsWith(prefix))return null;
  const code=location.hash.slice(prefix.length);
  history.replaceState(history.state,'','#drugs');
  return {code:code||'?'};
}

export async function openDefault(code,progress,signal){
  const direct=document.getElementById('private-drugs');
  if(direct)return {...readBook(direct.textContent),assets:new Map(),embedded:true};
  const element=document.getElementById('pharma-database');
  if(!element)throw Error('Thiếu gói dữ liệu. Hãy tải lại bản ứng dụng.');
  if(element.dataset.format==='open'){
    const {openLibrary}=await import('./open-library.js');
    return openLibrary(element,progress,signal);
  }
  const encrypted=element.dataset.format==='gcm';
  let key;
  if(encrypted){
    key=code?await deviceKey(code):await readKey().catch(()=>null);
    if(!key)return readLibrary().catch(()=>null);
  }
  const book=await openPack(element,key,progress,signal);
  if(signal.aborted)throw signal.reason;
  // An invalid link or failed download must never overwrite a working key.
  let remembered=encrypted;
  if(encrypted&&code){
    try{await storeKey(key)}catch{remembered=false}
  }
  return {...book,embedded:true,remembered,temporaryKey:encrypted&&!remembered};
}
