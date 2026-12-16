// Create an offline copy in a gitignored directory, never in dist.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {readBook,exportBook} from '../src/drugs/catalog.js';

const input=process.argv[2];
if(!input)throw Error('Chạy node scripts/build-private.mjs /duong-dan/book.json');
const source=await readFile(input,'utf8');
if(Buffer.byteLength(source)>128*1024*1024)throw Error('Chỉ mục vượt 128 MiB.');
const data=exportBook(readBook(source)).replaceAll('<','\\u003c');
const root=new URL('../',import.meta.url);
const app=await readFile(new URL('dist/PharmaDesk.html',root),'utf8');
const slot='<div id="app"></div>';
if(app.split(slot).length!==2)throw Error('Cần tạo lại bản dựng bằng npm run build.');
const insert='<script id="private-drugs" type="application/json">'+data+'</script>'+
  '<script>if(!location.hash)location.hash="drugs";</script>';
const target=new URL('private-library/',root);
await mkdir(target,{recursive:true,mode:0o700});
await writeFile(new URL('PharmaDesk.html',target),app.replace(slot,()=>slot+insert),{mode:0o600});
console.log('Đã tạo private-library/PharmaDesk.html. Giữ riêng tệp này và các PDF gốc.');
