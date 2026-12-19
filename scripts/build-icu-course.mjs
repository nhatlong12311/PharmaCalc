// Optional, independent offline study reader. It has no dependency on the app's
// drug library, calculators, profile, case forms, network or service worker.
import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const folder='src/icu/academy/';
const {outputFiles,metafile}=await build({
  stdin:{contents:`
    import {createRoot} from 'react-dom/client';
    import {createRef} from 'react';
    import {Academy} from './src/icu/academy/Academy.jsx';
    const back=createRef();
    document.addEventListener('keydown',e=>{if(e.key==='Escape')back.current?.()});
    createRoot(document.getElementById('reader')).render(<Academy standalone backRef={back} initial=""/>);
  `,loader:'jsx',resolveDir:process.cwd()},
  jsx:'automatic',bundle:true,metafile:true,write:false,minify:true,charset:'utf8',
  format:'iife',outfile:'reader.js',target:['safari15','chrome95'],define:{'process.env.NODE_ENV':'"production"'}
});
for(const name of Object.keys(metafile.inputs)){
  if(!name.startsWith(folder)&&!name.startsWith('node_modules/')&&
    !['<stdin>','src/i18n/locale.js'].includes(name))throw Error('Unexpected input '+name);
}
const licenses=await Promise.all(['react','react-dom','scheduler','lucide-react'].map(async dep=>
  dep+'\n'+await readFile('node_modules/'+dep+'/LICENSE','utf8')));
const code=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text;
const css=await readFile('scripts/icu-course.css','utf8');
const html=`<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; connect-src 'none'; form-action 'none'">
<title>Sổ tay ICU · Dược lâm sàng · 12 tuần</title>
<style>${css}\n${code('.css')}</style></head>
<body><main id="reader"><noscript>Bật JavaScript để đọc bài học.</noscript></main>
<script>${code('.js').replace(/<\/script/gi,'<\\/script')}</script>
<!--\n${licenses.join('\n').replaceAll('--','–')}\n-->
</body></html>`;
await mkdir('build',{recursive:true});
await writeFile('build/So-tay-ICU.html',html);
console.log('build/So-tay-ICU.html ·',Buffer.byteLength(html),'bytes');
