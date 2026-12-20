import test from 'node:test';
import assert from 'node:assert/strict';
import {pageVisits,routeFor} from '../src/navigation.js';
import topics from '../src/icu/ibcc/topics.json' with {type:'json'};

test('IBCC · only known chapter identifiers can appear in a bookmark',()=>{
  for(const prefix of ['#ibcc','#icu/ibcc']){
    assert.deepEqual(routeFor(prefix),{page:'icu',ibcc:{}});
    for(const {id} of topics)assert.deepEqual(routeFor(prefix+'/'+id),{page:'icu',ibcc:{id}});
    for(const suffix of ['/0','/01','/136','/209','/430','/47?search=test','/47/1','//47','/47#abc'])
      assert.equal(routeFor(prefix+suffix).ibcc,undefined);
  }
});

test('IBCC · preserve a match and scroll on Back, keep a query out of history',()=>{
  const history={state:null,replaceState(value){this.state=value}};
  const guide=routeFor('#icu');
  const visit=pageVisits(guide,history);
  const initial=history.state;
  guide.ibccTarget={query:'insulin'};
  history.state=null;
  const list=visit('#icu/ibcc',140);
  const saved=history.state;
  assert.equal(list.ibcc.query,'insulin');
  assert.deepEqual(Object.keys(saved),['pharmaVisit']);
  list.ibcc.group='Nội tiết';
  list.ibccTarget={id:47,anchor:'test',resume:{section:1,row:2,scroll:true}};
  history.state=null;
  const article=visit('#icu/ibcc/47',210);
  assert.equal(article.ibcc.anchor,'test');
  assert.deepEqual(article.ibcc.resume,{section:1,row:2,scroll:true});
  assert.deepEqual(Object.keys(history.state),['pharmaVisit']);
  history.state=saved;
  const back=visit('#icu/ibcc',540);
  assert.equal(back.scroll,210);
  assert.equal(back.ibcc.query,'insulin');
  assert.equal(back.ibcc.group,'Nội tiết');
  history.state=initial;
  assert.equal(visit('#icu',210).scroll,140);
  assert.equal(guide.ibccTarget,undefined);
});
