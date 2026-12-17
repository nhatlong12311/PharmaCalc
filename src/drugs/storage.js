// One private library per origin. Replace only when the user accepts a completed import.
// A single IndexedDB transaction keeps the previous library if the new one exceeds quota.
function libraryStore(mode, action) {
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('pharmadesk-drug-library-v1',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('books');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      try {
        const tx=db.transaction('books',mode);
        const request=action(tx.objectStore('books'));
        tx.oncomplete=()=>resolve(request.result);
        tx.onabort=()=>reject(tx.error);
      }catch(err){reject(err)}
      finally{db.close()}
    };
  });
}

export const readLibrary=()=>libraryStore('readonly',store=>store.get('current'));
export const storeLibrary=book=>libraryStore('readwrite',store=>book?store.put(book,'current'):store.delete('current'));

// A non-extractable CryptoKey is stored separately from manually imported books.
const credential=()=> 'ocr-key:'+new URL('.',location.href).pathname;
export const readKey=()=>libraryStore('readonly',store=>store.get(credential()));
export const storeKey=key=>libraryStore('readwrite',store=>key?store.put(key,credential()):store.delete(credential()));

// The signed-in site supplies the manifest. Cache only its verified static
// files, separately from user imports, access keys and the HTML login boundary.
export function libraryCache(){
  const prefix='catalog:'+encodeURIComponent(new URL('.',location.href).pathname)+':';
  const key=hash=>prefix+hash;
  const range=()=>IDBKeyRange.bound(prefix,prefix+'\uffff');
  return {
    read:hash=>libraryStore('readonly',store=>store.get(key(hash))),
    write:(hash,data)=>libraryStore('readwrite',store=>store.put(data,key(hash))),
    clear:()=>libraryStore('readwrite',store=>store.delete(range())),
    prune:keep=>libraryStore('readwrite',store=>{
      const request=store.getAllKeys(range());
      request.onsuccess=()=>{
        for(const name of request.result)if(!keep.has(name.slice(prefix.length)))store.delete(name);
      };
      return request;
    })
  };
}
