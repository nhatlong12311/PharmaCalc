import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';

const path=name=>new URL('../'+name,import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

test('Sổ tay ICU · mô hình chạy trong ứng dụng khớp bản đối chiếu 86 ca',()=>{
  function model(name){
    const html=readFileSync(path(name),'utf8');
    const start=html.indexOf('const CASES=');
    const end=html.indexOf('const $=id=>document.getElementById',start);
    assert.ok(start>0&&end>start,name);
    return hash(html.slice(start,end));
  }
  assert.equal(model('standalone-icu/dist/index.html'),model('docs/icu-lab/ICU-Lab-Viet.html'));
});

test('Sổ tay ICU · học liệu dược, hình và phim khớp các tệp nguồn trong kho',()=>{
  for(const [source,target,pattern] of [
    ['src/icu/academy/','standalone-icu/src/academy/',/\.json$/],
    ['docs/icu-lab/media/','standalone-icu/dist/media/',/\.(webp|mp4)$/]
  ]){
    const files=folder=>readdirSync(path(folder)).filter(name=>pattern.test(name)).sort();
    const names=files(source);
    assert.ok(names.length>0);
    assert.deepEqual(files(target),names);
    for(const name of names)
      assert.equal(hash(readFileSync(path(target+name))),hash(readFileSync(path(source+name))),name);
  }
});
