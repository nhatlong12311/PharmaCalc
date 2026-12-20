// A single, self-contained program. No worker, service, library or API keys.
import {build} from 'esbuild';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const lab=process.argv.includes('--icu');
const special=process.argv.includes('--special');
const root=process.cwd();
const {outputFiles}=await build({
  stdin:{loader:'jsx',resolveDir:root,contents:[
    "import {createRoot} from 'react-dom/client';",
    "import './src/style.css'; import './src/icu/styles.css'; import './src/lab.css';",
    special?"import {Standalone as App} from './src/special/Standalone.jsx';":
      lab?"import {Standalone as App} from './src/icu7/Standalone.jsx';":"import {Hepatic as App} from './src/hepatic/Hepatic.jsx';",
    "import './src/features.css';",
    "createRoot(document.getElementById('dose')).render(<App/>);"
  ].join('\n')},
  jsx:'automatic',bundle:true,format:'iife',write:false,target:['safari15','chrome95'],
  minify:true,charset:'utf8',loader:{'.woff2':'dataurl','.svg':'dataurl'},
  define:{'process.env.NODE_ENV':'"production"'},outfile:'hepatic.js'
});
const js=outputFiles.find(f=>f.path.endsWith('.js')).text;
const css=outputFiles.find(f=>f.path.endsWith('.css')).text;
const icon='data:image/svg+xml;base64,'+(await readFile('public/mark.svg')).toString('base64');
const licenses=(await Promise.all(['react','react-dom','scheduler','lucide-react','@fontsource-variable/inter']
  .map(async name=>name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))).join('\n');
const html=[
  '<!doctype html><html lang="vi"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; form-action \'none\'; base-uri \'none\'">',
  '<title>PharmaCalc · '+(special?'Chỉnh liều ICU đặc biệt':lab?'Tính liều tại ICU':'Tính liều khi suy gan')+'</title><link rel="icon" href="'+icon+'">',
  '<style>'+css,
  'html{scroll-padding-bottom:20px}.app-brand{display:flex;align-items:center;gap:9px;padding-block:16px;font-size:21px;letter-spacing:-0.8px;font-weight:730}.app-brand small{font-weight:500;letter-spacing:0;color:var(--muted);font-size:14px;margin-left:auto}main.shell.page-icu{padding-block:8px 40px}.app-brand img{width:32px;height:32px}',
  '</style></head><body><div class="shell app-brand"><img src="'+icon+'" alt="">PharmaCalc<small>Ngoại tuyến</small></div>',
  '<main id="dose" class="shell page-icu"><p>Mở tệp trong trình duyệt có bật JavaScript để tính liều.</p></main>',
  '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>',
  '<!--\n'+licenses.replaceAll('--','–')+'\n--></body></html>'
].join('\n');
await mkdir('build',{recursive:true});
await writeFile(special?'build/PharmaCalc-ICU-DacBiet.html':lab?'build/PharmaCalc-ICU.html':'build/PharmaCalc-SuyGan.html',html);
console.log('Offline HTML',Buffer.byteLength(html),'bytes');
