// Run after npm run build. The default build is for access-controlled hosting.
// No key, patient data, document title or file path is embedded in the loader.
import {readFile,writeFile,copyFile,mkdir,mkdtemp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {BlobWriter,Uint8ArrayReader,Uint8ArrayWriter,ZipReader,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {checkBookSize,maxJsonMiB,readBook} from '../src/drugs/catalog.js';
import {ibccTag} from './ibcc.mjs';
import {checkEdition,splitLibrary} from './split-library.mjs';

const args=process.argv.slice(2);
const isPublic=args[0]==='--public';
if(isPublic)args.shift();
const [input,extraPath]=args;
if(!input||args.length>2)throw Error('node scripts/build-open.mjs [--public] /path/to/Thu-vien.zip [exports.zip]');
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
const destination=new URL(isPublic?'build/':'private-library/',root);
await mkdir(destination,{recursive:true,mode:0o700});
const out=await mkdtemp(new URL(isPublic?'unified-':'web-',destination));
const put=(name,data)=>writeFile(out+'/'+name,data,{mode:0o600});
async function writeArchive(data){
  const size=data.length,chunk=16*1024**2,parts=Math.ceil(size/chunk);
  const sha256=createHash('sha256').update(data).digest('hex');
  for(let i=0;i<parts;i++)await put(sha256+'.'+i+'.bin',data.subarray(i*chunk,(i+1)*chunk));
  return {sha256,size,parts};
}
const catalog=await splitLibrary(book,put);
const manifest={catalog,archive:await writeArchive(bytes)};
if(extra)manifest.extra=await writeArchive(extra.bytes);
const source=await readFile(new URL('dist/index.html',root),'utf8');
const ibcc=await readFile(new URL('dist/ibcc.bin',root));
const hosted=ibccTag(ibcc,true);
if(source.split(hosted).length!==2)throw Error('Gói IBCC không khớp. Hãy chạy npm run build trước.');
await put('ibcc.bin',ibcc);
const tag=/<script id="pharma-database" [^>]*><\/script>/;
if(!tag.test(source))throw Error('Cần chạy npm run build trước.');
const registration='if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});';
if(!source.includes(registration))throw Error('Thiếu mã cài đặt bộ nhớ đệm.');
const dataTag=info=>'<script id="pharma-database" type="application/json" data-format="open" data-sha256="'+catalog.sha256+'">'+JSON.stringify(info)+'</script>';
if(isPublic){
  // Embed the exact bytes checked by the reader. Base64 keeps arbitrary drug
  // names out of the HTML parser and doesn't change the catalog digest.
  const index=await readFile(out+'/'+catalog.sha256+'.json');
  const html=source.replace(tag,()=>dataTag({...manifest,standalone:true,catalogBase64:index.toString('base64')}));
  await put('index.html',html);
  const sw=(await readFile(new URL('public/sw.js',root),'utf8')).replace('HANDBOOK_SHA256','catalog:'+catalog.sha256);
  const revision=createHash('sha256').update(html).update(sw).update(await readFile(new URL('dist/manifest.webmanifest',root))).digest('hex').slice(0,12);
  await put('sw.js',sw.replace('BUILD_ID',revision));

  // Keep the portable edition self-contained without unpacking the whole book
  // on startup. Each group uses the exact same JSON and hash as the web app.
  const blocks=[dataTag({catalog,inline:true})];
  const {chunks}=JSON.parse(index);
  for(const {sha256} of [catalog,...chunks.records.files]){
    const name=sha256+'.json';
    const writer=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
    await writer.add(name,new Uint8ArrayReader(await readFile(out+'/'+name)),{
      level:9,lastModDate:new Date(2021,0,1),extendedTimestamp:false
    });
    const encoded=Buffer.from(await writer.close()).toString('base64');
    blocks.push('<script type="application/octet-stream" id="rx-'+sha256+'">'+encoded+'</script>');
  }
  const portable=source.replace(hosted,()=>ibccTag(ibcc,false)).replace(registration,'').replace(/<link rel="manifest"[^>]*><link rel="apple-touch-icon"[^>]*>/,'')
    .replace(tag,()=>blocks.join('\n'));
  await put('PharmaDesk.html',portable);
}else{
  await put('index.html',source.replace(tag,()=>dataTag(manifest)).replace(registration,''));
}
for(const f of ['NOTICE.txt','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'])
  await copyFile(new URL('dist/'+f,root),out+'/'+f);
console.log(book.records.length,isPublic?'chuyên luận · Web công khai và HTML ngoại tuyến.':'chuyên luận. Chỉ dùng trên máy chủ riêng.');
console.log(out);
