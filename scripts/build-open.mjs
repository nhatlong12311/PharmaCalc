// Run after npm run build. Publish this directory only behind access control.
// No key, patient data, document title or file path is embedded in the loader.
import {readFile,writeFile,copyFile,mkdir,mkdtemp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {BlobWriter,Uint8ArrayReader,ZipReader} from '@zip.js/zip.js/lib/zip-core.js';
import {checkBookSize,maxJsonMiB,readBook} from '../src/drugs/catalog.js';
import {checkEdition,splitLibrary} from './split-library.mjs';

const [input,extraPath]=process.argv.slice(2);
if(!input)throw Error('node scripts/build-open.mjs /path/to/Thu-vien.zip [exports.zip]');
// Both ZIPs are distributed verbatim. Reject legacy page exports and stray
// files even if the regular app importer would skip them while reading.
async function readArchive(path,extra=false){
  const bytes=await readFile(path);
  if(!bytes.length||bytes.length>512*1024**2)throw Error('Chỉ nhận tệp ZIP tối đa 512 MiB.');
  const reader=new ZipReader(new Uint8ArrayReader(bytes),{useWebWorkers:false});
  try{
    const expected=new Set(extra?['PharmaDesk.sqlite','records.csv','sections.csv',
      'records-en.txt','records-vi.txt','README.txt']:['book.json']);
    const entries=await reader.getEntries();
    if(entries.some(e=>e.encrypted||e.directory||e.symlink||!expected.delete(e.filename))||expected.size)
      throw Error('Hãy tạo lại gói ZIP bằng scripts/export-open.py với --monographs.');
    if(extra)return {bytes};
    const [entry]=entries;
    if(entry.uncompressedSize>maxJsonMiB*1024**2)throw Error('Tệp JSON quá lớn.');
    const blob=await entry.getData(new BlobWriter(),{checkCrc32:true});
    const json=new TextDecoder('utf-8',{fatal:true}).decode(await blob.arrayBuffer());
    checkEdition(JSON.parse(json));
    const book=readBook(json);
    checkBookSize(blob.size,book);
    return {bytes,book};
  }finally{await reader.close()}
}
const {bytes,book}=await readArchive(input);
const extra=extraPath&&await readArchive(extraPath,true);
const root=new URL('../',import.meta.url);
const privateRoot=new URL('private-library/',root);
await mkdir(privateRoot,{recursive:true,mode:0o700});
const out=await mkdtemp(new URL('web-',privateRoot));
const put=(name,data)=>writeFile(out+'/'+name,data,{mode:0o600});
async function writeArchive(data){
  const size=data.length,chunk=16*1024**2,parts=Math.ceil(size/chunk);
  const sha256=createHash('sha256').update(data).digest('hex');
  for(let i=0;i<parts;i++)await put(sha256+'.'+i+'.bin',data.subarray(i*chunk,(i+1)*chunk));
  return {sha256,size,parts};
}
const manifest={catalog:await splitLibrary(book,put),archive:await writeArchive(bytes)};
if(extra)manifest.extra=await writeArchive(extra.bytes);
const source=await readFile(new URL('dist/index.html',root),'utf8');
const tag=/<script id="pharma-database" [^>]*><\/script>/;
if(!tag.test(source))throw Error('Cần chạy npm run build trước.');
const html=source.replace(tag,()=>'<script id="pharma-database" type="application/json" data-format="open">'+JSON.stringify(manifest)+'</script>')
  .replace('if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});','');
if(html.includes('navigator.serviceWorker.register('))throw Error('Không dùng bộ nhớ đệm ngoại tuyến cho trang cá nhân.');
await put('index.html',html);
for(const f of ['NOTICE.txt','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'])
  await copyFile(new URL('dist/'+f,root),out+'/'+f);
console.log(book.records.length,'chuyên luận. Chỉ dùng trên máy chủ riêng.');
console.log(out);
