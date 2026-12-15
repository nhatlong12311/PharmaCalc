import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const types={'/':'text/html','/index.html':'text/html','/sw.js':'application/javascript','/manifest.webmanifest':'application/manifest+json','/PharmaDesk.html':'text/html','/icon-180.png':'image/png','/icon-192.png':'image/png','/icon-512.png':'image/png'};
const source=process.env.PHARMA_ZIP;
if(source)types['/PharmaDesk.zip']='application/zip';
createServer(async(req,res)=>{
  const route=req.url.split('?')[0], path=route==='/'?'/index.html':route;
  if(!Object.hasOwn(types,path)||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end();
  try{
    let body=await readFile(path.endsWith('.zip')?source:'dist'+path);
    if(path==='/index.html' && source && existsSync(source)) body=Buffer.from(body.toString().replace('/*LOCAL_DOWNLOADS*/','window.PHARMA_DOWNLOADS=true;'));
    res.setHeader('Content-Type',types[path]+(types[path].startsWith('text')?';charset=utf-8':''));
    res.setHeader('Cache-Control','no-cache');
    res.setHeader('X-Content-Type-Options','nosniff');
    if(path.startsWith('/PharmaDesk.'))res.setHeader('Content-Disposition','attachment; filename="'+path.slice(1)+'"');
    if(req.headers['accept-encoding']?.includes('gzip')&&types[path]==='text/html'){
      res.setHeader('Content-Encoding','gzip');body=gzipSync(body);
    }
    res.setHeader('Content-Length',body.length);
    res.writeHead(200).end(req.method==='HEAD'?undefined:body);
  }catch{res.writeHead(404).end()}
}).listen(Number(process.env.PORT)||3000,'0.0.0.0');
