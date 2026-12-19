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
