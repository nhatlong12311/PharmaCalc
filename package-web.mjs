import {execFileSync} from 'node:child_process';
import {mkdirSync,renameSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';

const files=['index.html','handbook.pack','ibcc.bin','PharmaDesk.html','manifest.webmanifest','sw.js','icon-180.png','icon-192.png','icon-512.png','NOTICE.txt'];
mkdirSync('build',{recursive:true});
const temp=mkdtempSync('build/web-');
try {
  const file=resolve(temp,'web.zip');
  execFileSync('zip',['-q','-X',file,...files],{cwd:'dist'});
  execFileSync('unzip',['-tq',file]);
  renameSync(file,'build/PharmaDesk-web.zip');
  console.log('Web → build/PharmaDesk-web.zip');
} finally {
  rmSync(temp,{recursive:true,force:true});
}
