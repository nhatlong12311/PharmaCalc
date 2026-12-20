import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import sharp from 'sharp';
import {ibccTag,packIBCC} from './scripts/ibcc.mjs';

await mkdir('dist',{recursive:true});
const {outputFiles}=await build({
  entryPoints:['src/main.jsx'],bundle:true,jsx:'automatic',jsxImportSource:'pharmadesk',
  alias:{'pharmadesk/jsx-runtime':'./src/i18n/jsx-runtime.js'},format:'iife',target:['safari15','chrome95'],
  define:{'process.env.NODE_ENV':'"production"'},write:false,outfile:'site.js',minify:true,charset:'utf8',
  loader:{'.woff2':'dataurl','.svg':'dataurl'},
  plugins:[{
    name:'pdf-worker',
    setup(b){
      b.onResolve({filter:/^pdfjs-dist\/legacy\/build\/pdf\.worker\.mjs\?raw$/},()=>{
        return {path:import.meta.resolve('pdfjs-dist/legacy/build/pdf.worker.min.mjs'),namespace:'pdf-worker'};
      });
      b.onLoad({filter:/.*/,namespace:'pdf-worker'},async ({path})=>({
        contents:await readFile(new URL(path)),loader:'text'
      }));
    }
  },{name:'image-size',setup(b){ b.onLoad({filter:/kidneys\.png$/},async args=>({
    contents:await sharp(args.path).resize(600).webp({quality:92}).toBuffer(),loader:'dataurl'
  }))}}]
});
const js=outputFiles.find(f=>f.path.endsWith('.js')).text;
const css=outputFiles.find(f=>f.path.endsWith('.css')).text;
const svg=await readFile('public/mark.svg');
for (const size of [180,192,512]) {
  const side=Math.round(size*.72);
  const icon=await sharp(svg,{density:1200}).resize(side,side).png().toBuffer();
  await sharp({create:{width:size,height:size,channels:4,background:'#ffffff'}})
    .composite([{input:icon}]).png().toFile('dist/icon-'+size+'.png');
}
const licenses=(await Promise.all(['react','react-dom','scheduler','lucide-react','@fontsource-variable/inter',
  '@zip.js/zip.js','pdfjs-dist','htmlparser2','domelementtype','domhandler','domutils',
  'dom-serializer','entities','dom-serializer/node_modules/entities'].map(async dep=>dep+'\n'+await readFile('node_modules/'+dep+'/LICENSE','utf8')))).join('\n');
await writeFile('dist/NOTICE.txt',licenses);
const pack=await readFile('public/handbook.pack');
if(pack.length<=32||pack.toString('ascii',0,4)!=='PDK1')throw Error('Cần có gói OCR đã mã hóa.');
const sha=createHash('sha256').update(pack).digest('hex');
await writeFile('dist/handbook.pack',pack);
const ibcc=await packIBCC();
await writeFile('dist/ibcc.bin',ibcc);
const html=hosted=>`<!doctype html>
<html lang="vi"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>PharmaCalc · Tra thuốc và công cụ dược lâm sàng</title>
<meta name="theme-color" content="#ffffff"><meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="data:image/svg+xml;base64,${svg.toString('base64')}">
${hosted?'<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes">':''}
<style>${css}</style></head><body>
<div id="app"></div><noscript>Vui lòng bật JavaScript để dùng PharmaDesk.</noscript>
<script id="pharma-database" type="application/octet-stream" data-format="gcm" data-sha256="${sha}">${hosted?'':pack.toString('base64')}</script>
${ibccTag(ibcc,hosted)}
<script>${hosted?'/*LOCAL_DOWNLOADS*/':''}
${js.replace(/<\/script/gi,'<\\/script')}
${hosted?'if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});':''}</script>
<!--\n${licenses.replaceAll("--","–")}\n--></body></html>`;
await writeFile('dist/index.html',html(true));
await writeFile('dist/PharmaDesk.html',html(false));
await copyFile('public/manifest.webmanifest','dist/manifest.webmanifest');
const sw=(await readFile('public/sw.js','utf8')).replace('HANDBOOK_SHA256',sha);
const hash=createHash('sha256').update(html(true)).update(sw).update(await readFile('public/manifest.webmanifest')).digest('hex').slice(0,12);
await writeFile('dist/sw.js',sw.replace('BUILD_ID',hash));
console.log('PharmaDesk',hash);
