// Package the same lesson book, course and media as the site in one local file.
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
const dist=new URL('./dist/',import.meta.url);
const read=(name,encoding='utf8')=>readFile(new URL(name,dist),encoding);
const media={};
for(const name of (await readdir(new URL('media/',dist))).sort()){
  const type=name.endsWith('.mp4')?'video/mp4':name.endsWith('.webp')?'image/webp':'';
  if(type)media[name]='data:'+type+';base64,'+await read('media/'+name,'base64');
}
if(Object.keys(media).length!==20)throw new Error('Expected 15 movies and five images');
async function inline(name){
  return '<script>'+(await read(name)).replace(/<\/script/gi,'<\\/script')+'</script>';
}
const scripts=await inline('transfer.js')+await inline('academy.js');
const index=(await read('index.html')).replace(/^<link .+$/gm,'')
  .replace('<script src="./transfer.js"></script>',()=>scripts)
  .replace('const OFFLINE_MEDIA={};',()=>'const OFFLINE_MEDIA='+JSON.stringify(media)+';');
if(!index.includes(scripts)||!index.includes(media['M01.mp4']))throw new Error('Missing embedded assets');
await mkdir(new URL('./build/',import.meta.url),{recursive:true});
await writeFile(new URL('./build/So-tay-ICU.html',import.meta.url),index);
console.log('build/So-tay-ICU.html',Buffer.byteLength(index),'bytes');
