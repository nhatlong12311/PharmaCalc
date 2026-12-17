// Run after npm run build. Publish this directory only behind access control.
// No key, patient data, document title or file path is embedded in the loader.
import {readFile,writeFile,copyFile,mkdir,mkdtemp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {readOcr} from '../src/drugs/bundle.js';
import {splitLibrary} from './split-library.mjs';

const [input,extraPath]=process.argv.slice(2);
if(!input)throw Error('node scripts/build-open.mjs /path/to/Thu-vien.zip [exports.zip]');
const root=new URL('../',import.meta.url);
const privateRoot=new URL('private-library/',root);
await mkdir(privateRoot,{recursive:true,mode:0o700});
const out=await mkdtemp(new URL('web-',privateRoot));
const bytes=await readFile(input);
const book=await readOcr(bytes,()=>{},new AbortController().signal);
const put=(name,data)=>writeFile(out+'/'+name,data,{mode:0o600});
async function writeArchive(data){
  const size=data.length,chunk=16*1024**2,parts=Math.ceil(size/chunk);
  if(!size||parts>32)throw Error('Chỉ nhận tệp ZIP tối đa 512 MiB.');
  const sha256=createHash('sha256').update(data).digest('hex');
  for(let i=0;i<parts;i++)await put(sha256+'.'+i+'.bin',data.subarray(i*chunk,(i+1)*chunk));
  return {sha256,size,parts};
}
const manifest={catalog:await splitLibrary(book,put),archive:await writeArchive(bytes)};
if(extraPath)manifest.extra=await writeArchive(await readFile(extraPath));
const source=await readFile(new URL('dist/index.html',root),'utf8');
const tag=/<script id="pharma-database" [^>]*><\/script>/;
if(!tag.test(source))throw Error('Cần chạy npm run build trước.');
const html=source.replace(tag,()=>'<script id="pharma-database" type="application/json" data-format="open">'+JSON.stringify(manifest)+'</script>')
  .replace('if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});','');
if(html.includes('navigator.serviceWorker.register('))throw Error('Không dùng bộ nhớ đệm ngoại tuyến cho trang cá nhân.');
await put('index.html',html);
for(const f of ['NOTICE.txt','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'])
  await copyFile(new URL('dist/'+f,root),out+'/'+f);
console.log(book.records.length,'chuyên luận,',book.pages.length,'trang. Chỉ dùng trên máy chủ riêng.');
console.log(out);
