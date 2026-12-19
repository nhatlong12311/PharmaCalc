import {readFile} from 'node:fs/promises';
import {Uint8ArrayReader,Uint8ArrayWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import topics from '../src/icu/ibcc/topics.json' with {type:'json'};

// The reader shares the app's offline shell. Build one deterministic ZIP per chapter
// so a phone never has to inflate the whole book to read one section.
export async function packIBCC(){
  const scripts=[];
  for(const key of new Set(topics.map(t=>t.chapter))){
    if(!/^[a-zA-Z0-9-]+$/.test(key))throw Error('Invalid IBCC key '+key);
    const file=new URL('../docs/icu-lab/ibcc/'+key+'.json',import.meta.url);
    const bytes=Buffer.from(JSON.stringify(JSON.parse(await readFile(file,'utf8'))));
    const zip=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
    await zip.add(key+'.json',new Uint8ArrayReader(bytes),{
      level:9,lastModDate:new Date(2026,0,1),extendedTimestamp:false
    });
    const data=Buffer.from(await zip.close()).toString('base64');
    scripts.push(`<script type="application/octet-stream" id="ibcc-${key}">${data}</script>`);
  }
  return scripts.join('\n');
}

// Only ship explicit, public reference links in the Android browser allowlist.
// Use the same URL serialization as a clicked link in the web reader.
export async function ibccResources(){
  const urls=new Set();
  function add(value){
    const url=new URL(value);
    if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid IBCC resource');
    urls.add(url.href);
  }
  for(const key of new Set(topics.map(t=>t.chapter))){
    const file=new URL('../docs/icu-lab/ibcc/'+key+'.json',import.meta.url);
    const {sections,references=[]}=JSON.parse(await readFile(file,'utf8'));
    for(const section of sections){
      for(const item of [section,...section.rows]){
        for(const {url} of item.media??[])add(url);
        for(const [,url] of item.resources??[])add(url);
        for(const id of item.pmids??[])add('https://pubmed.ncbi.nlm.nih.gov/'+id+'/');
      }
    }
    for(const ref of references)for(const [,url] of ref.links)add(url);
  }
  return [...urls].sort().join('\n')+'\n';
}
