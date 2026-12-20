// Build a two-file overlay for the existing public PharmaCalc site. No uploads.
// Input: an unmodified copy of the current public index.html. Read the public
// manifest only, never copy executable HTML or a private library from it.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Uint8ArrayReader,Uint8ArrayWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {ibccTag} from './ibcc.mjs';
import {chapterCount,readChapter} from '../src/icu/ibcc/library.js';

const pin='5c632dc8e5edf051791d3654966824868aca6cb9249d9d3e9c73631650f113d9';
const expected={
  catalog:{sha256:pin,size:668383},
  archive:{sha256:'e831ebff8f07b37daeedbb54484efcde3ab4775a6a728e497185bf4f0896d445',size:13717472,parts:1},
  extra:{sha256:'43775ef628e1d38cb5f6e2908d5aed0c505bf71e3c55daaa799ee46baf12b669',size:56948608,parts:4},
  standalone:true
};
const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
if(process.argv.length!==3)throw Error('Usage: node scripts/ibcc-update.mjs <public-index.html>');
const original=await readFile(process.argv[2],'utf8');
const live='<script id="pharma-database" type="application/json" data-format="open" data-sha256="'+pin+'">'+JSON.stringify(expected)+'</script>';
assert.ok(original.includes(live),'Public catalog, standalone flag or downloads changed. Review the host before updating.');
const web=await read('dist/index.html');
for(const page of [web,original]){
  assert.equal(page.match(/<script id="pharma-database"/g)?.length,1);
  assert.ok(page.includes('/*LOCAL_DOWNLOADS*/')&&!page.includes('<meta name="pharmacalc-sync"'));
  assert.ok(page.includes('navigator.serviceWorker.register("./sw.js")'));
}
const slot=/<script id="pharma-database" type="application\/octet-stream" data-format="gcm" data-sha256="[0-9a-f]{64}"><\/script>/;
assert.ok(slot.test(web),'Expected a hosted web build without an inline library');
// The two-file overlay cannot rely on ibcc.bin being present on the old host.
// Verify the hosted and offline packs before inlining the offline edition.
const pack=await readFile(new URL('dist/ibcc.bin',root));
const hosted=ibccTag(pack,true);
assert.equal(web.split(hosted).length,2,'Missing or inconsistent hosted IBCC pack');
const payload=pack.toString('utf8');
const chapters=JSON.parse(payload);
assert.ok(JSON.stringify(chapters)===payload,'Invalid or duplicate IBCC chapter entries');
assert.equal(Object.keys(chapters).length,chapterCount);
for(const [key,bytes] of Object.entries(chapters)){
  assert.match(key,/^[A-Za-z0-9-]+$/);
  assert.match(bytes,/^[A-Za-z0-9+/=]+$/);
  assert.deepEqual(await readChapter(key,bytes),JSON.parse(await read('docs/icu-lab/ibcc/'+key+'.json')),key);
}
const inline=ibccTag(pack,false);
const offline=await read('dist/PharmaDesk.html');
assert.ok(offline.includes(inline),'Missing or inconsistent offline IBCC pack');
const page=web.replace(slot,live).replace(hosted,inline);
const template=await read('public/sw.js');
for(const token of ['HANDBOOK_SHA256','BUILD_ID'])assert.equal(template.split(token).length,2);
const worker=template.replace('HANDBOOK_SHA256','catalog:'+pin);
const version=createHash('sha256').update(page).update(worker).update(await read('dist/manifest.webmanifest')).digest('hex').slice(0,12);
const zip=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
for(const [file,text] of [['index.html',page],['sw.js',worker.replace('BUILD_ID',version)]]){
  const data=Buffer.from(text);
  assert.ok(data.length<25*1024**2,file+' exceeds the hosting limit');
  await zip.add(file,new Uint8ArrayReader(data),{level:9,lastModDate:new Date(2026,0,1),extendedTimestamp:false});
}
const overlay=await zip.close();
await writeFile(new URL('docs/icu-lab/PharmaCalc-IBCC-update.zip',root),overlay);
console.log(chapterCount,'chapters, worker',version,'ZIP SHA-256',createHash('sha256').update(overlay).digest('hex'));
