// Create an offline copy in a gitignored directory. Never write clear data or keys to dist.
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {readBook,exportBook,checkBookSize,maxJsonMiB} from '../src/drugs/catalog.js';
import {deviceKey,decryptPack,readOcr} from '../src/drugs/bundle.js';

const [input,keyFile]=process.argv.slice(2);
const root=new URL('../',import.meta.url);
const app=await readFile(new URL('dist/PharmaDesk.html',root),'utf8');
const slot=/<script id="pharma-database" [^>]*>([A-Za-z0-9+/=]+)<\/script>/;
const match=slot.exec(app);
if(!match)throw Error('Cần tạo lại bản dựng bằng npm run build.');
const target=new URL('private-library/',root);
await mkdir(target,{recursive:true,mode:0o700});
const save=(name,text)=>writeFile(new URL(name,target),text,{mode:0o600});
let insert;
if(input==='--key-file'&&keyFile){
  const code=(await readFile(keyFile,'utf8')).trim();
  const pack=Buffer.from(match[1],'base64');
  const hash=createHash('sha256').update(pack).digest('hex');
  if(!match[0].includes('data-sha256="'+hash+'"'))throw Error('Gói dữ liệu không khớp với bản dựng.');
  const zip=await decryptPack(pack,await deviceKey(code));
  await readOcr(zip,()=>{},new AbortController().signal);
  insert='<script id="pharma-database" type="application/octet-stream" data-format="zip">'+Buffer.from(zip).toString('base64')+'</script>';
  const template=await readFile(new URL('activation.html',import.meta.url),'utf8');
  await save('Kich-hoat.html',template.replace('__PRIVATE_KEY__',code));
}else if(input&&input!=='--key-file'){
  if((await stat(input)).size>maxJsonMiB*1024**2)throw Error('Chỉ mục vượt '+maxJsonMiB+' MiB.');
  const source=await readFile(input,'utf8');
  const book=readBook(source);
  checkBookSize(Buffer.byteLength(source),book);
  const data=exportBook(book).replaceAll('<','\\u003c');
  insert='<script id="private-drugs" type="application/json">'+data+'</script>';
}else throw Error('node scripts/build-private.mjs --key-file /path/handbook.key hoặc node scripts/build-private.mjs /path/book.json');
await save('PharmaDesk.html',app.replace(slot,()=>insert));
console.log('Đã tạo bản ngoại tuyến. Giữ riêng mọi tệp trong private-library/.');
