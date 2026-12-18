import {privacyVi} from '../src/privacy.js';

function privacyPage(){
  const html=`<!DOCTYPE html><html lang="vi"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Quyền riêng tư · PharmaCalc</title>
    <style>body{font:17px/1.65 system-ui;margin:3rem auto;padding:0 1.25rem;max-width:43rem;color:#17352c}h1,h2{line-height:1.25;letter-spacing:-.03em}h2{font-size:1.15em;margin:1.6em 0 .4em}a{color:#186347}p{margin-top:0}</style>
    <main><a href="/">PharmaCalc</a>
    ${privacyVi.map(([title,body],i)=>i===0?`<h1>${title}</h1><p>${body}</p>`:`<h2>${title}</h2><p>${body}</p>`).join('')}
    <a href="https://github.com/nhatlong12311/PharmaCalc/issues" rel="noreferrer">Liên hệ qua dự án PharmaCalc</a></main></html>`;
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer'}});
}

// The build injects only the allowed IDs. No formulary or calculator code runs here.

const maxBytes=4096;
const json=(value,status=200)=>Response.json(value,{status,headers:{
  'Cache-Control':'private, no-store, max-age=0',
  'Vary':'Cookie, oai-authenticated-user-id',
  'X-Content-Type-Options':'nosniff'
}});
const error=(code,status)=>json({error:code},status);

async function actor(request){
  // Sites dispatch authenticates the visitor and supplies a per-Site identifier.
  const id=request.headers.get('oai-authenticated-user-id');
  if(!id)return null;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('pins/v1/'+id));
  const account=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  // Display only. Do not persist a name or email in D1 or local storage.
  let name=request.headers.get('oai-authenticated-user-full-name')||'';
  if(request.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'){
    try{name=decodeURIComponent(name)}catch{name=''}
  }
  const email=request.headers.get('oai-authenticated-user-email')||'';
  return {account,name:(name.trim()||email||'ChatGPT').slice(0,128)};
}
async function body(request){
  if(!request.body||Number(request.headers.get('content-length'))>maxBytes)return null;
  const reader=request.body.getReader(),decoder=new TextDecoder();
  let bytes=0,text='';
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    bytes+=value.length;
    if(bytes>maxBytes){await reader.cancel();return null}
    text+=decoder.decode(value,{stream:true});
  }
  try{return JSON.parse(text+decoder.decode())}catch{return null}
}
async function read(db,user,status=200){
  const row=await db.prepare('SELECT ids,version FROM pin_preferences WHERE account=?').bind(user.account).first();
  return json({...user,ids:row?JSON.parse(row.ids):null,version:row?.version??0},status);
}
async function pins(request,db,tools){
  const user=await actor(request);
  if(!user)return error('sign_in',401);
  if(request.method==='GET')return read(db,user);
  if(request.method!=='PUT')return error('method',405);
  const site=request.headers.get('Sec-Fetch-Site'),origin=request.headers.get('Origin');
  if((site&&site!=='same-origin')||(origin&&origin!==new URL(request.url).origin)||
    request.headers.get('X-PharmaCalc')!=='pins')return error('origin',403);
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return error('type',415);
  const data=await body(request);
  if(!data||Object.keys(data).sort().join(',')!=='account,ids,version')return error('payload',400);
  const {account,ids,version}=data;
  // A stale tab must never write preferences to a different signed-in account.
  if(account!==user.account)return error('session_changed',403);
  if(!Number.isSafeInteger(version)||version<0||!Array.isArray(ids)||ids.length>tools.size||
    ids.some(id=>!tools.has(id))||new Set(ids).size!==ids.length)return error('pins',400);
  const value=JSON.stringify(ids);
  // Atomic compare-and-swap. A stale client can present both versions to its owner.
  const result=version===0
    ?await db.prepare('INSERT INTO pin_preferences (account,ids,version) VALUES (?,?,1) ON CONFLICT(account) DO NOTHING')
        .bind(user.account,value).run()
    :await db.prepare('UPDATE pin_preferences SET ids=?,version=version+1 WHERE account=? AND version=?')
        .bind(value,user.account,version).run();
  if(!result.meta.changes)return read(db,user,409);
  return json({...user,version:version+1,ids});
}
export function createWorker(allowedIds){
  const tools=new Set(allowedIds);
  return {
    async fetch(request,env){
      const {pathname}=new URL(request.url);
      if(pathname==='/privacy')return privacyPage();
      if(pathname==='/api/pins'){
        try{return await pins(request,env.DB,tools)}
        catch{return error('unavailable',503)}
      }
      if(pathname.startsWith('/api/'))return error('not_found',404);
      return env.ASSETS.fetch(request);
    }
  };
}
