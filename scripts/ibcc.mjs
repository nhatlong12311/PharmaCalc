import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Uint8ArrayReader,Uint8ArrayWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import topics from '../src/icu/ibcc/topics.json' with {type:'json'};

// A single, byte-identical pack for on-demand hosting and the offline HTML.
// ZIPs are stored separately inside it to inflate only the selected chapter.
export async function packIBCC(){
  const chapters=Object.create(null);
  for(const key of new Set(topics.map(t=>t.chapter))){
    if(!/^[a-zA-Z0-9-]+$/.test(key))throw Error('Invalid IBCC key '+key);
    const file=new URL('../docs/icu-lab/ibcc/'+key+'.json',import.meta.url);
    const bytes=Buffer.from(JSON.stringify(JSON.parse(await readFile(file,'utf8'))));
    if(bytes.length>4*1024**2)throw Error('IBCC chapter exceeds reader limit: '+key);
    const zip=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
    await zip.add(key+'.json',new Uint8ArrayReader(bytes),{
      level:9,lastModDate:new Date(2026,0,1),extendedTimestamp:false
    });
    chapters[key]=Buffer.from(await zip.close()).toString('base64');
  }
  // Validated keys and Base64 are safe inside the inert script tag.
  return Buffer.from(JSON.stringify(chapters));
}

// Keep the generated web page, the two-file overlay and portable editions in sync.
export function ibccTag(pack,hosted){
  const digest=createHash('sha256').update(pack).digest('hex');
  if(!pack.length||pack.includes(60)||pack.some(byte=>byte>127))throw Error('Unsafe IBCC data');
  return `<script id="ibcc-pack" type="application/octet-stream" data-mode="${hosted?'hosted':'inline'}" data-size="${pack.length}" data-sha256="${digest}">${hosted?'':pack.toString('ascii')}</script>`;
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
