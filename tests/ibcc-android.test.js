import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {sourceUrl} from '../src/icu/ibcc/library.js';
import outlines from '../src/icu/ibcc/outlines.json' with {type:'json'};

const read=name=>readFileSync(new URL('../android/'+name,import.meta.url),'utf8');

test('IBCC Android · đóng gói cả mục lục, chương và từng liên kết gốc',()=>{
  const script=read('build.mjs');
  assert.match(script,/await ibccResources\(\)/);
  assert.match(script,/links\.add\(sourceUrl\('toc'\)\)/);
  assert.match(script,/links\.add\(sourceUrl\(chapter\)\)/);
  assert.match(script,/links\.add\(sourceUrl\(chapter,anchor\)\)/);
  assert.match(script,/join\(assets,'ibcc-resources.txt'\),await ibccAllowlist\(\)/);
  for(const [chapter,sections] of Object.entries(outlines)){
    for(const [,,anchor] of sections){
      const href=sourceUrl(chapter,anchor);
      assert.equal(new URL(href).href,href);
      assert.match(href,/^https:\/\/emcrit\.org\/(?:ibcc\/[a-zA-Z0-9-]+|pulmcrit\/app)\/(?:#[^?#\s]+)?$/);
    }
  }
});

test('IBCC Android · chỉ mở nguyên địa chỉ trong danh sách khi chạm liên kết',()=>{
  const activity=read('src/MainActivity.java');
  const gate=activity.slice(activity.indexOf('if (request.isForMainFrame() && request.hasGesture())'));
  assert.match(gate,/String approved = findIbccResource\(uri\.toString\(\)\);\s*if \(approved != null\) openBrowser\(approved\);/);
  assert.match(activity,/getAssets\(\)\.open\("ibcc-resources.txt"\)/);
  assert.match(activity,/catalog\.put\(line, line\)/);
  assert.match(activity,/return ibccLinks\.get\(address\);/);
  assert.doesNotMatch(activity,/openBrowser\(uri|openBrowser\(address|isIbccSource|emcrit\.org/);
  assert.doesNotMatch(read('AndroidManifest.xml'),/android\.permission\.INTERNET/);
});
