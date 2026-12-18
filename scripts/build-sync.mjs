import {build} from 'esbuild';
import {mkdir,copyFile,cp,readFile} from 'node:fs/promises';
import {directTools,catalogById} from '../src/tool-pins.js';

const ids=[...directTools,...catalogById.keys()];
if(new Set(ids).size!==ids.length||JSON.stringify(ids).length>3500)throw Error('Invalid pin schema');
const config=JSON.parse(await readFile('.openai/hosting.json','utf8'));
if(config.static||config.d1!=='DB')throw Error('Worker requires the DB binding');
await build({stdin:{contents:`import {createWorker} from './worker/index.js';export default createWorker(${JSON.stringify(ids)});`,resolveDir:process.cwd()},outfile:'dist/server/index.js',format:'esm',
  bundle:true,platform:'neutral',target:'es2022'});
await mkdir('dist/.openai',{recursive:true});
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
await cp('drizzle','dist/drizzle',{recursive:true});
console.log('Built Sites Worker for',ids.length,'tool IDs');
