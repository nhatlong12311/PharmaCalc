// Recompute the isolated service worker cache revision before packaging dist/.
import {createHash} from 'node:crypto';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,relative,sep} from 'node:path';

const dir=new URL('./dist/',import.meta.url);
const hash=createHash('sha256');
const files=(await readdir(dir,{recursive:true,withFileTypes:true}))
  .filter(entry=>entry.isFile())
  .map(entry=>relative(fileURLToPath(dir),join(entry.parentPath,entry.name)).split(sep).join('/'))
  .sort();
for(const file of files){
  if(file!=='sw.js')hash.update(file).update(await readFile(new URL(file,dir)));
}
const media=files.filter(file=>/^media\/.+\.(mp4|webp)$/.test(file));
const version=hash.digest('hex').slice(0,20);
const path=new URL('sw.js',dir);
const sw=await readFile(path,'utf8');
if(!/^const version='[^']+';/m.test(sw))throw new Error('Missing worker revision');
if(!/^const media=\[.*\]\.map\(url\);/m.test(sw))throw new Error('Missing media manifest');
await writeFile(path,sw
  .replace(/^const version='[^']+';/m,"const version='"+version+"';")
  .replace(/^const media=\[.*\]\.map\(url\);/m,()=>`const media=${JSON.stringify(media)}.map(url);`));
console.log('Sổ tay ICU',version,media.length,'media');
