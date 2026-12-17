import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash, webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const scope = 'https://test.invalid/app/';
const originalPack = new Uint8Array([0, 0xff, 0x1f, 0x8b, 0x7f]);

// Run the actual classic worker against an in-memory HTTP server and Cache Storage.
// Sharing storage between workers reproduces upgrades and parallel installations.
function worker({revision='v1', root=scope, storage=new Map(), pack=originalPack, open=false}={}) {
  const handlers = {};
  const digest = createHash('sha256').update(pack).digest('hex');
  const packURL = root + 'handbook.pack?v=' + digest;
  const shell = '<title>'+revision+'</title><script id="pharma-database" data-sha256="'+digest+'"></script>';
  const state = {skipped:false, claimed:false, requests:[], storage, packURL, shell};
  state.server = request => new Response(request.url === packURL ? pack : request.url === root ? shell : revision);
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
        },
        async put(url, response) {
          if (state.quotaExceeded) throw Error('Quota exceeded');
          entries.set(url, response);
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
  const built = source.replace('BUILD_ID', revision).replace('HANDBOOK_SHA256', open ? 'catalog:'+digest : digest);
  runInNewContext(built, {self,caches,URL,Request,Response,fetch,crypto:webcrypto});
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
    assert.equal(await response.text(),sw.shell);
  }
  for (const path of ['icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest']) {
    assert.equal((await sw.receive(path)).status,200);
  }
  assert.ok(sw.requests.every(request => !request.url.endsWith('PharmaDesk.html')));
  assert.equal(sw.receive('PharmaDesk.html'),undefined);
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
    assert.equal(await (await sw.receive('./#tdm')).text(),sw.shell);
  }
  assert.equal(sw.receive('./','POST'),undefined);
  for (const path of ['api','sw.js','../','../other/','https://other.invalid/app/']) {
    assert.equal(sw.receive(path),undefined);
  }
});

test('Offline installation survives missing icons, but requires the app shell', async () => {
  const sw = worker();
  sw.server = request => request.url===scope ? new Response(sw.shell)
    : request.url===sw.packURL ? new Response(originalPack) : status(404)();
  await sw.install();
  assert.ok(sw.skipped);
  sw.server = status(503);
  assert.equal(await (await sw.receive('index.html')).text(),sw.shell);
  sw.server = offline;
  assert.equal((await sw.receive('icon-180.png')).type,'error');

  const next = worker({revision:'v2',storage:sw.storage});
  next.server = status(503);
  await assert.rejects(next.install(),/HTTP 503/);
  assert.equal(next.skipped,false);
  assert.equal(await (await sw.receive('./')).text(),sw.shell);
});

test('A stale or unrelated 200 shell cannot replace a working offline release', async () => {
  const old = worker();
  await old.install();
  await old.activate();
  old.server = offline;
  for (const html of [old.shell, '<html>Sign in</html>']) {
    const next = worker({storage:old.storage,revision:'v2',pack:new Uint8Array([3,2,1])});
    const server = next.server;
    next.server = request => request.url === scope ? new Response(html) : server(request);
    await assert.rejects(next.install(), /shell does not match/);
    assert.equal(next.skipped, false);
    assert.equal(next.requests.length, 1);
    assert.equal(old.storage.size, 1);
    assert.equal(await (await old.receive('./')).text(), old.shell);
    assert.deepEqual(new Uint8Array(await (await old.receive(old.packURL)).arrayBuffer()), originalPack);
  }
});

test('The full binary is available offline and cache-first only for its exact version URL', async () => {
  const sw = worker();
  await sw.install();
  await sw.activate();
  assert.equal(sw.requests.filter(request => request.url === sw.packURL).length, 1);
  sw.requests.length = 0;
  for (const server of [status(404), offline]) {
    sw.server = server;
    const result = await sw.receive(sw.packURL);
    assert.deepEqual(new Uint8Array(await result.arrayBuffer()), originalPack);
  }
  assert.equal(sw.requests.length, 0);
  for (const path of ['handbook.pack', 'handbook.pack?v=other', sw.packURL+'&x=1', sw.packURL.replace('/app/', '/other/')]) {
    assert.equal(sw.receive(path), undefined);
  }
  assert.equal(sw.receive(sw.packURL,'POST'), undefined);
});

test('Failed updates never activate a missing, partial, stale or uncached pack', async () => {
  const old = worker();
  await old.install();
  await old.activate();
  old.server = offline;
  const storage = old.storage;
  const nextPack = new Uint8Array([9,8,7,6]);
  for (const [download, error] of [
    [offline, /Offline/],
    [status(404), /HTTP 404/],
    [() => new Response(nextPack, {status:206}), /HTTP 206/],
    [() => new Response(nextPack, {headers:{'Content-Range':'bytes 0-3/8'}}), /Incomplete/],
    [() => new Response(nextPack.slice(0,2)), /checksum/],
    [() => new Response(originalPack), /checksum/],
    [() => new Response('<html>fallback</html>'), /checksum/],
    [null, /Quota/]
  ]) {
    // A data-only update must be isolated even if the shell revision stays the same.
    const next = worker({storage,pack:nextPack});
    if (download) next.server = request => request.url === next.packURL ? download() : new Response(next.shell);
    else next.quotaExceeded = true;
    await assert.rejects(next.install(), error);
    assert.equal(next.skipped, false);
    assert.equal(storage.size, 1);
    assert.equal(await (await old.receive('./')).text(), old.shell);
    assert.deepEqual(new Uint8Array(await (await old.receive(old.packURL)).arrayBuffer()), originalPack);
  }
  const next = worker({storage,pack:nextPack});
  await next.install();
  assert.equal(storage.size, 2);
  await next.activate();
  next.server = offline;
  assert.equal(storage.size, 1);
  assert.equal(next.receive(old.packURL), undefined);
  assert.deepEqual(new Uint8Array(await (await next.receive(next.packURL)).arrayBuffer()), nextPack);
});

test('An evicted pack can be restored online only from verified bytes', async () => {
  const sw = worker();
  await sw.install();
  const server = sw.server;
  sw.storage.clear();
  sw.server = () => new Response('wrong version');
  assert.equal((await sw.receive(sw.packURL)).type, 'error');
  sw.server = server;
  sw.quotaExceeded = true;
  assert.deepEqual(new Uint8Array(await (await sw.receive(sw.packURL)).arrayBuffer()), originalPack);
  sw.quotaExceeded = false;
  await sw.receive(sw.packURL);
  sw.server = offline;
  assert.deepEqual(new Uint8Array(await (await sw.receive(sw.packURL)).arrayBuffer()), originalPack);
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
  assert.equal(await (await next.receive('./')).text(),next.shell);
  assert.equal(await (await other.receive('./')).text(),other.shell);
  assert.equal((await first.receive('./')).type,'error');
});

test('Switching to the public catalog removes the old pack without downloading any library data', async () => {
  const old=worker();
  await old.install();
  await old.activate();
  const fresh=worker({revision:'v2', storage:old.storage, open:true});
  await fresh.install();
  await fresh.activate();
  assert.equal(fresh.storage.size,1);
  assert.ok(fresh.claimed);
  assert.equal(fresh.receive(old.packURL),undefined);
  assert.equal(fresh.receive('catalog.json'),undefined);
  assert.equal(fresh.receive('archive.0.bin'),undefined);
  assert.ok(!fresh.requests.some(r=>/\.(pack|bin|json)\b/.test(r.url)));
  fresh.server=offline;
  for(const tab of ['drugs','tdm','colistin','crcl'])
    assert.equal(await (await fresh.receive('./#'+tab)).text(),fresh.shell);
});
