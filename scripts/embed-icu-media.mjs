// Refresh the self-contained ICU handbook before the PharmaCalc build.
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../docs/icu-lab/',import.meta.url);
const app=new URL('ICU-Lab-Viet.html',root);
const source=await readFile(app,'utf8');
const start=source.indexOf('/* ICU_MEDIA_BEGIN */'),end=source.indexOf('/* ICU_MEDIA_END */');
if(start===-1||end<=start)throw Error('Embedded media markers missing');
const files=[
  ...['M01','T06','E03','I03'].map(code=>code+'.mp4'),
  ...Array.from({length:11},(_,i)=>'scan'+i+'.mp4'),
  ...Array.from({length:5},(_,i)=>'us'+i+'.webp')
];
const lines=[];
for(const name of files){
  const bytes=await readFile(new URL('media/'+name,root));
  const video=name.endsWith('.mp4');
  if((video?bytes.toString('ascii',4,8)!=='ftyp':bytes.toString('ascii',8,12)!=='WEBP')||bytes.length<512){
    throw Error('Invalid teaching media '+name);
  }
  const mime=video?'video/mp4':'image/webp';
  lines.push(JSON.stringify(name)+':"data:'+mime+';base64,'+bytes.toString('base64')+'"');
}
const block='/* ICU_MEDIA_BEGIN */\nconst OFFLINE_MEDIA={\n'+lines.join(',\n')+'\n};\n';
await writeFile(app,source.slice(0,start)+block+source.slice(end));
console.log('Embedded '+files.length+' ICU teaching assets.');
