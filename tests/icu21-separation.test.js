import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {courseLink,courseProgressLink,studyURL,transferLinks} from '../src/icu/guide-links.js';
import {routeFor} from '../src/navigation.js';
import {studyHash} from '../src/icu/academy/routes.js';

const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Sổ tay chỉnh liều · chỉ giữ bộ nhận diện đường dẫn của khóa học',()=>{
  const visited=new Set();
  function follow(url){
    if(visited.has(url.href)||!url.pathname.match(/\.jsx?$/))return;
    visited.add(url.href);
    const code=readFileSync(url,'utf8');
    for(const [,path] of code.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)){
      const next=new URL(path,url);
      if(next.pathname.includes('/icu/academy/'))assert.ok(next.pathname.endsWith('/icu/academy/routes.js'),path);
      follow(next);
    }
  }
  follow(new URL('../src/main.jsx',import.meta.url));
  assert.ok([...visited].some(path=>path.endsWith('/icu/academy/routes.js')));
  const guide=source('src/icu/Guide.jsx');
  assert.match(guide,/title:'Sổ tay chỉnh liều'/);
  assert.match(guide,/<FeatureHeader [^>]*className="guide-heading" [^>]*heading/);
  assert.doesNotMatch(guide,/guide-course|guide-related|findStudy|Luyện ca liên quan|StudyTransfer|transferLinks|academy\//);
  assert.equal(guide.match(/<LearningLink\/>/g).length,1);
  assert.match(source('src/Pins.jsx'),/learning&&<LearningLink\/>/);
  const links=source('src/icu/StudyLinks.jsx');
  assert.match(links,/href=\{studyURL\}>Sổ tay ICU/);
  assert.match(links,/<StudyTransfer\/>/);
  assert.match(source('src/main.jsx'),/<StudyTransfer\/>/);
  assert.doesNotMatch(links,/location\.(?:href|assign|replace)|fetch\(|window\.open|<iframe/);
});

test('Đường dẫn học cũ · chuyển đúng mã mục sau khi kiểm tra, không kèm dữ liệu cục bộ',()=>{
  const root='#icu/hoc-icu';
  assert.equal(courseLink(routeFor(root).academy),studyURL+root);
  for(const [kind,limit] of Object.entries({lesson:84,round:21,check:1,chapter:20,topic:33,study:5})){
    for(let id=1;id<=limit;id++){
      const hash=studyHash(kind,id);
      assert.equal(courseLink(routeFor(hash).academy),studyURL+hash);
    }
    assert.equal(courseLink({kind,id:limit+1}),studyURL+root);
  }
  for(const hash of [root+'?id=3',root+'/bai-09?note=x',root+'/../',root+'/bai-01%23x'])
    assert.equal(routeFor(hash).academy,undefined);
  assert.equal(courseLink({kind:'lesson',id:'1&x'}),studyURL+root);
});

test('Chuyển tiến độ học dược · chỉ đưa mã bài riêng biệt từ 1 đến 84 vào liên kết',()=>{
  assert.equal(courseProgressLink('[1,2,1,84]'),studyURL+'#nhap-duoc=1,2,84');
  const all=Array.from({length:84},(_,i)=>i+1);
  assert.equal(courseProgressLink(JSON.stringify(all)),studyURL+'#nhap-duoc='+all.join(','));
  for(const value of [null,'','[]','{}','bad','[0]','[-1]','[1,85]','[1,2.1]','["3"]','[1,"2#tag"]','[1,{"id":2}]',JSON.stringify([...all,1])])
    assert.equal(courseProgressLink(value),'');
  const desc=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem:key=>key==='pharmacalc.icu.course.completed.v1'?'[3]':'{"cases":["M01"],"lessons":[]}'
    }});
    assert.deepEqual(transferLinks(),{course:studyURL+'#nhap-duoc=3',simulator:studyURL+'#tien-do=M01~'});
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('denied')}});
    assert.deepEqual(transferLinks(),{});
  }finally{
    if(desc)Object.defineProperty(globalThis,'localStorage',desc);
    else delete globalThis.localStorage;
  }
  const wrapper=source('android/src/MainActivity.java');
  assert.match(wrapper,/validCourseFragment\(progress\)/);
  assert.match(wrapper,/id > 84 \|\| seen\[id\]/);
});
