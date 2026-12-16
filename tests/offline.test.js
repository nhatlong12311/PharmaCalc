import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const scope = 'https://test.invalid/app/';

// Run the actual classic worker against an in-memory HTTP server and Cache Storage.
// Sharing storage between workers reproduces upgrades and parallel installations.
function worker({revision='v1', root=scope, storage=new Map()}={}) {
  const handlers = {};
  const state = {skipped:false, claimed:false, requests:[], storage};
  state.server = () => new Response(revision);
  async function fetch(request) {
    state.requests.push(request);
    return state.server(request);
  }
  const caches = {
    async open(name) {
      if (!storage.has(name)) storage.set(name, new Map());
      const entries = storage.get(name);
      return {
        async add(request) {
          const response = await fetch(request);
          if (!response.ok) throw Error('HTTP '+response.status);
          entries.set(request.url, response);
        }
      };
    },
    async keys() {return [...storage.keys()]},
    async delete(name) {return storage.delete(name)},
    async match(url, {cacheName}) {return storage.get(cacheName)?.get(url)?.clone()}
  };
  const self = {
    registration:{scope:root},
    addEventListener(type, handler) {handlers[type] = handler},
    async skipWaiting() {state.skipped = true},
    clients:{async claim() {state.claimed = true}}
  };
  runInNewContext(source.replace('BUILD_ID', revision), {self,caches,URL,Request,Response,fetch});
  function lifecycle(type) {
    let done;
    handlers[type]({waitUntil(p) {done = p}});
    assert.ok(done, type+' did not use waitUntil');
    return done;
  }
  state.install = () => lifecycle('install');
  state.activate = () => lifecycle('activate');
  state.receive = (path, method='GET') => {
    let response;
    const request = new Request(new URL(path, root), {method});
    handlers.fetch({request,respondWith(p) {response = p}});
    return response;
  };
  return state;
}

function offline() {throw new TypeError('Offline')}
const status = code => () => new Response('HTTP '+code, {status:code});

test('Offline shell supports the start URL, hash tabs and query strings', async () => {
  const sw = worker();
  await sw.install();
  assert.ok(sw.skipped);
  assert.ok(sw.requests.every(request => request.cache==='reload'));
  await sw.activate();
  assert.ok(sw.claimed);
  sw.server = offline;
  for (const path of ['./','./#crcl','./?source=mobile#tdm','index.html#tdm','index.html?x=1#colistin']) {
    const response = await sw.receive(path);
    assert.equal(response.status,200);
    assert.equal(await response.text(),'v1');
  }
  for (const path of ['icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','PharmaDesk.html']) {
    assert.equal((await sw.receive(path)).status,200);
  }
});

test('Network takes priority. Only a failed request or 5xx can use the cached copy', async () => {
  const sw = worker();
  await sw.install();
  sw.server = () => new Response('new network content');
  assert.equal(await (await sw.receive('?source=mobile')).text(),'new network content');
  assert.equal(sw.requests.at(-1).url,scope+'?source=mobile');
  for (const code of [302,400,401,403,404,429]) {
    sw.server = status(code);
    assert.equal((await sw.receive('index.html?x=1')).status,code);
  }
  for (const code of [500,502,503,504]) {
    sw.server = status(code);
    assert.equal(await (await sw.receive('./#tdm')).text(),'v1');
  }
  assert.equal(sw.receive('./','POST'),undefined);
  for (const path of ['api','sw.js','../','../other/','https://other.invalid/app/']) {
    assert.equal(sw.receive(path),undefined);
  }
});

test('Offline installation survives missing downloads and icons, but requires the app shell', async () => {
  const sw = worker();
  sw.server = request => request.url===scope ? new Response('shell') : status(404)();
  await sw.install();
  assert.ok(sw.skipped);
  sw.server = status(503);
  assert.equal(await (await sw.receive('index.html')).text(),'shell');
  assert.equal((await sw.receive('PharmaDesk.html')).status,503);
  sw.server = offline;
  assert.equal((await sw.receive('icon-180.png')).type,'error');

  const next = worker({revision:'v2',storage:sw.storage});
  next.server = status(503);
  await assert.rejects(next.install(),/HTTP 503/);
  assert.equal(next.skipped,false);
  assert.equal(await (await sw.receive('./')).text(),'shell');
});

test('An update evicts only older versions in its own scope, including with nested paths', async () => {
  const storage = new Map([['pharmadesk-legacy',new Map()],['other-app',new Map()]]);
  const first = worker({storage});
  const other = worker({storage,root:scope+'nested/',revision:'nested'});
  const next = worker({storage,revision:'v2'});
  for (const sw of [first,other,next]) {
    await sw.install();
    await sw.activate();
    sw.server = offline;
  }
  assert.equal(storage.size,4);
  assert.ok(storage.has('pharmadesk-legacy') && storage.has('other-app'));
  assert.equal(await (await next.receive('./')).text(),'v2');
  assert.equal(await (await other.receive('./')).text(),'nested');
  assert.equal((await first.receive('./')).type,'error');
});
