import test from 'node:test';
import assert from 'node:assert/strict';
import {weeks,lessons,workshops,topics,chapters,rounds,checklist,digest,sources,relatedTopics,
  findStudy,showStudyLink,recordChoice,confirmations,readProgress,toggleProgress,progressKey} from '../src/icu/academy/model.js';

function ordered(list,count){
  assert.deepEqual(list.map(row=>row.id),Array.from({length:count},(_,i)=>i+1));
}
function blocks(rows){
  assert.ok(rows.length>0);
  for(const row of rows){
    if(typeof row==='string')assert.ok(row.trim());
    else if(row.table){
      assert.ok(row.table.length>=2);
      assert.ok(row.table.every(cells=>cells.length===row.table[0].length));
    }else if(row.case){
      assert.ok(row.answer);blocks(row.body);
    }else assert.ok(['formula','heading','warning'].includes(row[0])&&row[1]);
  }
}
test('ICU course has complete, ordered weeks, solved cases, quizzes and weekly review',()=>{
  ordered(lessons,84);
  assert.equal(weeks.length,12);
  for(const w of weeks){
    assert.equal(w.lessons.length,7);assert.equal(w.skills.length,5);
    assert.match(w.lessons[6].title,/Ôn tập|cuối chương trình/);
  }
  assert.equal(lessons.flatMap(l=>l.blocks.filter(b=>b.case)).length,121);
  for(const l of lessons){
    assert.ok(l.pre&&l.goal&&l.title&&l.blocks.some(b=>b.case));
    blocks(l.blocks);
    assert.equal(l.points.length,3);assert.equal(l.quiz.length,3);
    for(const qa of [...l.quiz,l.challenge])assert.ok(qa.length===2&&qa.every(Boolean));
    if(l.plot)for(const row of l.plot.rows){
      assert.equal(row.length,l.plot.units.length+1);
      assert.ok(row.slice(1).every(n=>Number.isFinite(n)&&n>0));
    }
  }
  assert.equal(lessons.filter(l=>l.plot).length,10);
  assert.deepEqual(Object.keys(workshops).map(Number),[1,2,3,4,5,6,7,8]);
  for(const w of Object.values(workshops)){
    blocks(w.scenario); assert.equal(w.tasks.length,3);
    assert.ok(w.tasks.every(pair=>pair.length===2&&pair.every(Boolean))&&w.discussion);
  }
});
test('All 84 ACCP applications, 33 supplements and 20 chapter indexes have bidirectional paths',()=>{
  ordered(topics,33);ordered(chapters,20);
  const mapped=lessons.map(l=>l.accp);
  assert.equal(new Set(mapped.map(a=>a.title)).size,84);
  assert.ok(mapped.every(a=>a.stem&&a.question&&a.answer));
  for(const t of topics){
    assert.ok(t.intro&&t.question&&t.answer&&t.handover&&t.related.length);
    for(const n of t.related)assert.ok(lessons[n-1]&&relatedTopics(n).includes(t));
  }
  const index=[...mapped,...topics];
  for(const o of index)assert.ok(o.chapters.length&&o.chapters.every(n=>chapters[n-1]));
  for(const c of chapters)assert.ok(index.some(o=>o.chapters.includes(c.id)));
  assert.equal(chapters.flatMap(c=>c.keywords).length,173);
  assert.doesNotMatch(JSON.stringify([chapters,topics,lessons,rounds,workshops,checklist]),/trang (in|PDF)|data-page|data-attach|pharmadesk-icu-workspace-v1|@gmail|<script/i);
});
test('Sources and dated bulletin are addressable and linked to actual study items',()=>{
  const keys=new Set();
  for(const o of [...lessons,...topics,...Object.values(workshops)]){
    assert.ok(o.refs.length);for(const key of o.refs)keys.add(key);
  }
  assert.deepEqual(keys,new Set(Object.keys(sources)));
  for(const k of keys){
    const {url,label}=sources[k];
    assert.ok(label.trim());assert.equal(new URL(url).protocol,'https:');
  }
  ordered(digest,5);
  assert.equal(new Set(digest.map(s=>s.doi)).size,5);
  for(const s of digest){
    assert.match(s.doi,/^10\.\d{4,9}\/.+/);
    assert.ok(s.original&&s.results&&s.limits&&s.apply&&s.design);
    assert.ok(s.lessons.length&&s.lessons.every(n=>lessons[n-1]));
    assert.ok(s.topics.every(n=>topics[n-1]));
  }
  assert.equal(checklist.flatMap(group=>group[1]).length,18);
});
test('Vietnamese search honors exact lesson numbers, anatomy of the index and clinical terms',()=>{
  for(const q of ['bai 08','Bài 8','08','lesson 8'])assert.deepEqual(findStudy(q).map(x=>x.id),[8]);
  assert.deepEqual(findStudy('tuần 3').map(x=>x.id),[15,16,17,18,19,20,21]);
  assert.equal(findStudy('ho so K').length,21);assert.equal(findStudy('ACCP 2023').length,20);
  assert.equal(findStudy('y van').length,5);
  assert.equal(findStudy('Bayesian')[0].kind,'topic');
  assert.equal(findStudy('vancomycin')[0].id,9);
  assert.ok(findStudy('vancomycin').some(x=>x.id===78&&x.kind==='lesson'));
  assert.ok(findStudy('ScvO2').some(x=>x.id===5));
  assert.ok(findStudy('tho may').some(x=>x.kind==='lesson'));
  assert.ok(showStudyLink('')&&showStudyLink('ICU Academy'));
  assert.ok(!showStudyLink('bai 85')&&!showStudyLink('zzzzxxxx'));
});
test('All 21 bedside choices give feedback, retry does not replace the first choice',()=>{
  ordered(rounds,21);
  for(const r of rounds){
    assert.deepEqual(r.choices.map(c=>c.key),['A','B','C']);
    assert.ok(r.choices.every(c=>c.why&&c.label));
    assert.ok(r.choices.some(c=>c.key===r.key));
    const wrong=r.choices.find(c=>c.key!==r.key).key;
    const a=recordChoice({},r,wrong);
    assert.deepEqual(recordChoice(a,r,r.key)[r.id],{first:wrong,last:r.key});
    assert.equal(recordChoice(a,r,'invalid'),a);
  }
});
test('Only confirmed lesson IDs are persisted and denied storage falls back to the open session',()=>{
  assert.deepEqual(confirmations([1,1,0,2.5,85,'history',84,{}]),[1,84]);
  let stored=null;
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem(k){assert.equal(k,progressKey);return stored},
      setItem(k,v){assert.equal(k,progressKey);stored=v}
    }});
    assert.deepEqual(readProgress().done,[]);
    toggleProgress([],8);assert.equal(stored,'[8]');assert.deepEqual(readProgress().done,[8]);
    assert.deepEqual(toggleProgress([8],8).done,[]);
    stored='not json';assert.deepEqual(readProgress().done,[]);
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('disabled')}});
    assert.deepEqual(readProgress(),{done:[],saved:false});
    assert.deepEqual(toggleProgress([3],5),{done:[3,5],saved:false});
  }finally{
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});

test('Every GitHub reading path and local anchor resolves, including all 84 lesson entries',async()=>{
  const {readFile,readdir}=await import('node:fs/promises');
  const folder=new URL('../docs/icu-academy/',import.meta.url);
  const docs=new Map();
  for(const name of await readdir(folder))if(name.endsWith('.md'))docs.set(name,await readFile(new URL(name,folder),'utf8'));
  assert.equal(docs.size,18);
  assert.equal([...docs.get('README.md').matchAll(/#bai-\d+/g)].length,84);
  for(const [file,text] of docs){
    for(const [,other,anchor] of text.matchAll(/\]\(([\w-]+\.md)(?:#([\w-]+))?\)/g)){
      assert.ok(docs.has(other),file+' → '+other);
      if(anchor)assert.ok(docs.get(other).includes('<a name="'+anchor+'"></a>'),file+' → '+other+'#'+anchor);
    }
    assert.equal(text.match(/<details>/g)?.length,text.match(/<\/details>/g)?.length);
    assert.doesNotMatch(text,/\b(?:undefined|NaN)\b|javascript:|<script|trang PDF|trang in \d+/i);
  }
});
