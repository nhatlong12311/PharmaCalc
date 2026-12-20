import assert from 'node:assert/strict';
import test from 'node:test';
import {catalogById,directTools} from '../src/tool-pins.js';
import {pageVisits,routeFor,toolPath} from '../src/navigation.js';

test('Every pinned ICU calculator and reference has a direct page, including CRRT and rounds',()=>{
  for(const [id,tool] of catalogById){
    assert.deepEqual(routeFor('#'+toolPath(id)),{page:'icu',tool});
  }
  for(const id of directTools){
    assert.deepEqual(routeFor('#'+toolPath(id)),['scores','electro','insulin','icu-tdm','cardio'].includes(id)
      ?{page:'icu',category:id}:{page:id});
  }
  for(const page of ['home','icu','quick','history'])assert.deepEqual(routeFor('#'+page),{page});
});

test('Activation fragments and malformed paths never become tool IDs',()=>{
  assert.deepEqual(routeFor('#drugs/private-fragment'),{page:'drugs'});
  assert.deepEqual(routeFor('#android-pins=demo'),{page:'home'});
  for(const key of ['','missing','crrt/other','%','__proto__','colistin'])
    assert.deepEqual(routeFor('#icu/'+key),{page:'icu'});
});

test('Back and Forward return to the same search, with separate in-memory visits',()=>{
  const history={state:null,replaceState(value){this.state=value}};
  const list=routeFor('#icu');
  const visit=pageVisits(list,history);
  list.browse={query:'dien',current:'infusion',more:true};
  const first=history.state;
  history.state=null;
  const syringe=visit('#icu/syringe-rate',330);
  const second=history.state;
  assert.equal(syringe.from,'icu');
  assert.equal(syringe.filter,'dien');
  assert.deepEqual(Object.keys(second),['pharmaVisit']);
  assert.equal(typeof second.pharmaVisit,'number');
  history.state=first;
  assert.equal(visit('#icu',10),list);
  assert.equal(list.scroll,330);
  assert.equal(list.browse.query,'dien');
  history.state=second;
  assert.equal(visit('#icu/syringe-rate',330),syringe);
  history.state=null;
  assert.equal(visit('#icu',20).browse,undefined);
});
