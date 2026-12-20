import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createWorker} from '../worker/index.js';
import {directTools,catalogById} from '../src/tool-pins.js';
const worker=createWorker([...directTools,...catalogById.keys()]);
const schema=readFileSync(new URL('../drizzle/0000_pins.sql',import.meta.url),'utf8');
const origin = 'https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site';

function envFor(t) {
  const db = new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(schema);
  function prepare(sql, params = []) {
    const stmt = db.prepare(sql);
    return {
      bind(...p) {return prepare(sql, p)},
      async first(column) {
        const row = stmt.get(...params);
        return !row ? null : column ? row[column] : {...row};
      },
      async all() {
        const results = stmt.all(...params).map(row => ({...row}));
        return {success:true,results,meta:{changes:db.prepare('SELECT changes() AS n').get().n}};
      },
      async run() {
        if (stmt.columns().length) return this.all();
        const {changes,lastInsertRowid} = stmt.run(...params);
        return {success:true,results:[],meta:{changes,last_row_id:lastInsertRowid}};
      },
    }
  }
  return {DB:{prepare,async batch(statements){
    db.exec('BEGIN');
    try {
      const out=[];
      for (const s of statements) out.push(await s.run());
      db.exec('COMMIT');
      return out;
    } catch(e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }},db};
}

function fixture(t) {
  const env=envFor(t);
  async function request(who, method='GET', data, overrides={}) {
    const headers = new Headers({'x-pharmacalc':'pins','sec-fetch-site':'same-origin', origin});
    // Same email for two distinct users. Only the verified platform id is stable.
    if (who) {
      headers.set('oai-authenticated-user-id', 'fixture-'+who);
      headers.set('oai-authenticated-user-email', 'shared-fixture@sites.test');
    }
    const body = data === undefined ? undefined : typeof data==='string' ? data : JSON.stringify(data);
    if (body !== undefined) {
      headers.set('content-type','application/json');
      headers.set('content-length',String(Buffer.byteLength(body)));
    }
    for(const [k,v] of Object.entries(overrides))v==null ? headers.delete(k) : headers.set(k,v);
    const res = await worker.fetch(new Request(origin+'/api/pins',{method,headers,body}),env,{});
    const raw = await res.text();
    let json;
    try{json=JSON.parse(raw)}catch{}
    return {status:res.status,headers:res.headers,json,raw};
  }
  async function get(who) {
    const r=await request(who);
    assert.equal(r.status,200,r.raw.slice(0,160));
    assert.match(r.headers.get('cache-control')||'', /no-store/i);
    const {account,name,version}=r.json;
    assert.ok(account && typeof account==='string');
    assert.equal(typeof name,'string');
    assert.ok(Number.isSafeInteger(version) && version>=0);
    return r.json;
  }
  const put=(who,s,ids,extra={})=>request(who,'PUT',{account:s.account,version:s.version,ids,...extra});
  async function save(who,s,ids) {
    const r=await put(who,s,ids);
    assert.equal(r.status,200,r.raw.slice(0,160));
    assert.equal(r.json.account,s.account);
    assert.deepEqual(r.json.ids,ids);
    assert.equal(r.json.version,s.version+1);
    return r.json;
  }
  return {request,get,put,save,db:env.db};
}

test('anonymous GET and PUT require identity, including email-only requests',async t=>{
  const {request,get,put}=fixture(t);
  assert.equal((await request(null)).status,401);
  assert.equal((await request(null,'GET',undefined,{'oai-authenticated-user-email':'shared-fixture@sites.test'})).status,401);
  const a=await get('a');
  assert.equal((await put(null,a,['tdm'])).status,401);
  assert.deepEqual(await get('a'),a);
});

test('same account restores order and explicit empty lists, separate IDs with identical email do not share',async t=>{
  const {get,save}=fixture(t);
  const a=await get('a'), b=await get('b');
  assert.notEqual(a.account,b.account);
  assert.equal(a.version,0);
  assert.equal(a.ids,null);
  const a1=await save('a',a,['tdm','crcl','crrt','sofa-2']);
  assert.deepEqual(await get('a'),a1);
  assert.deepEqual(await get('b'),b);
  const b1=await save('b',b,['electro','scores']);
  const a2=await save('a',a1,[]);
  assert.deepEqual((await get('a')).ids,[]);
  const all=[...catalogById.keys(), ...directTools].reverse();
  assert.equal(all.length,196);
  assert.ok(all.includes('hepatic'));
  assert.ok(!all.includes('icu-dose'));
  for(const id of ['electro','insulin','icu-tdm','nicardipine','linezolid-matsumoto','insulin-iv'])
    assert.ok(all.includes(id),id);
  const a3=await save('a',a2,all);
  assert.deepEqual(await get('a'),a3);
  assert.deepEqual(await get('b'),b1);
});

test('mismatched account following sign-out cannot mutate either user', async t=>{
  const {get,put,save}=fixture(t);
  const a=await save('a',await get('a'),['crcl']);
  const b=await save('b',await get('b'),['scores']);
  const r=await put('b',a,['tdm']);
  assert.ok([400,403,409,412].includes(r.status),'unexpected status '+r.status);
  assert.ok(!r.raw.includes('"crcl"'),'wrong user data returned');
  assert.deepEqual(await get('a'),a);
  assert.deepEqual(await get('b'),b);
});

test('simultaneous creates and edits compare versions atomically, stale writes conflict',async t=>{
  const {get,put}=fixture(t);
  for(let round=0;round<2;round++){
    const a=await get('a');
    const writes=await Promise.all([put('a',a,['tdm']),put('a',a,['crcl'])]);
    assert.deepEqual(writes.map(r=>r.status).sort(),[200,409]);
    const accepted=writes.find(r=>r.status===200).json;
    assert.deepEqual(await get('a'),accepted);
    const stale=await put('a',a,['scores']);
    assert.equal(stale.status,409);
    assert.deepEqual(await get('a'),accepted);
  }
});

test('invalid ids, duplicates, malformed JSON, versions, missing identity guard and excessive payload rejected',async t=>{
  const {get,request,put}=fixture(t);
  const a=await get('a');
  const rejected=(r,label)=>assert.ok([400,403,409,412,413,415,422,428].includes(r.status),label+' status '+r.status);
  for(const ids of [['fake-tool'],['scores','scores'],['crcl',null],[''],[1],{},null,'crcl',undefined]){
    rejected(await put('a',a,ids),'ids '+JSON.stringify(ids));
  }
  for(const version of [-1,1.5,'0',null,undefined,Number.MAX_SAFE_INTEGER+1]){
    rejected(await put('a',a,['scores'],{version}), 'version '+String(version));
  }
  rejected(await put('a',a,['scores'],{account:undefined}),'no account guard');
  rejected(await request('a','PUT','{'),'invalid JSON');
  const padded=JSON.stringify({account:a.account,version:0,ids:['scores']})+' '.repeat(128*1024);
  for(const headers of [{},{'content-length':null}]) {
    const r=await request('a','PUT',padded,headers);
    rejected(r,'large with headers '+JSON.stringify(headers));
  }
  assert.deepEqual(await get('a'),a);
});

test('cross-site and form submissions cannot change ordering',async t=>{
  const {request,get}=fixture(t);
  const a=await get('a');
  const body={account:a.account,version:a.version,ids:['scores']};
  for(const options of [
    {'sec-fetch-site':'cross-site',origin:'https://other.invalid'},
    {'content-type':'text/plain','x-pharmacalc':null}
  ]){
    const r=await request('a','PUT',body,options);
    assert.ok([400,403,405,415].includes(r.status),'unexpected status '+r.status);
  }
  assert.deepEqual(await get('a'),a);
});
