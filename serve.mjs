import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const types={'/handbook.pack':'application/octet-stream','/':'text/html','/index.html':'text/html','/sw.js':'application/javascript','/manifest.webmanifest':'application/manifest+json','/PharmaDesk.html':'text/html','/icon-180.png':'image/png','/icon-192.png':'image/png','/icon-512.png':'image/png'};
types['/ibcc.bin']='application/octet-stream';
// Preview-only, opt-in downloads. Never serve arbitrary files from the build directory.
const downloads={
  '/PharmaDesk.zip':process.env.PHARMA_ZIP,
  '/PharmaDesk-web.zip':process.env.PHARMA_WEB,
  '/PharmaDesk.apk':process.env.PHARMA_APK
};
const available=route=>Boolean(downloads[route] && existsSync(downloads[route]));
for(const [route,file] of Object.entries(downloads)){
  if(file)types[route]=route.endsWith('.apk')?'application/vnd.android.package-archive':'application/zip';
}
// Honor the bind address and port provided by the managed preview runner.
const option=name=>{
  const i=process.argv.indexOf(name);
  return i<0 ? undefined : process.argv[i+1];
};
const port=Number(option('--port')||process.env.PORT)||3000;
const host=option('--host')||'0.0.0.0';
createServer(async(req,res)=>{
  const route=req.url.split('?')[0], path=route==='/'?'/index.html':route;
  if(!Object.hasOwn(types,path)||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end();
  try{
    let body=await readFile(downloads[path]||'dist'+path);
    if(path==='/index.html' && available('/PharmaDesk.zip')){
      const files={apk:available('/PharmaDesk.apk'),web:available('/PharmaDesk-web.zip')};
      body=Buffer.from(body.toString().replace('/*LOCAL_DOWNLOADS*/','window.PHARMA_DOWNLOADS='+JSON.stringify(files)+';'));
    }
    res.setHeader('Content-Type',types[path]+(types[path].startsWith('text')?';charset=utf-8':''));
    res.setHeader('Cache-Control','no-cache');
    res.setHeader('X-Content-Type-Options','nosniff');
    if(downloads[path]||path==='/PharmaDesk.html')res.setHeader('Content-Disposition','attachment; filename="'+path.slice(1)+'"');
    res.setHeader('Vary','Accept-Encoding');
    if(req.headers['accept-encoding']?.includes('gzip')&&types[path]==='text/html'){
      res.setHeader('Content-Encoding','gzip');body=gzipSync(body);
    }
    res.setHeader('Content-Length',body.length);
    res.writeHead(200).end(req.method==='HEAD'?undefined:body);
  }catch{res.writeHead(404).end()}
}).listen(port,host);
