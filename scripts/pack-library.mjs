// Offline packaging. The base64url key belongs in a separate, private directory.
import {readFile,writeFile} from 'node:fs/promises';
import {randomBytes,createCipheriv,timingSafeEqual} from 'node:crypto';
import {magic,readOcr,deviceKey,decryptPack} from '../src/drugs/bundle.js';

const [zipPath,keyPath]=process.argv.slice(2);
if(!zipPath||!keyPath)throw Error('node scripts/pack-library.mjs /path/Thu-vien.zip /private/handbook.key');
const key=(await readFile(keyPath,'utf8')).trim();
const decrypt=await deviceKey(key);
const bytes=await readFile(zipPath);
const book=await readOcr(bytes,()=>{},new AbortController().signal);
const nonce=randomBytes(12);
const cipher=createCipheriv('aes-256-gcm',Buffer.from(key,'base64url'),nonce);
cipher.setAAD(magic);
const pack=Buffer.concat([magic,nonce,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]);
if(!timingSafeEqual(bytes,await decryptPack(pack,decrypt)))throw Error('Không xác minh được gói OCR.');
await writeFile(new URL('../public/handbook.pack',import.meta.url),pack);
console.log(book.records.length,'mục,',book.pages.length,'trang OCR. Đã kiểm tra gói mã hóa.');
