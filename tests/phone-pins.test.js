import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {acceptReply,fromPhone,maxTransferLength,newNonce,parseTransfer,rememberRequest,toPhone} from '../src/phone-pins.js';
import {catalogById,directTools} from '../src/tool-pins.js';

test('Android transfer accepts only an ordered list of unique public tool identifiers',()=>{
  const nonce=newNonce(),ids=[...directTools,...catalogById.keys()].reverse();
  for(const input of [ids,[],['sofa-2']]){
    const fragment=new URL(fromPhone(nonce,input)).hash.split('=')[1];
    assert.deepEqual(parseTransfer(fragment),{nonce,ids:input});
    assert.ok(toPhone(nonce,input).includes('/'+fragment+'#Intent;'));
  }
  for(const s of ['bad','tdm,tdm','crcl,',',','crcl?extra=1','crcl/a','tdm;s=1','x'.repeat(3500)]){
    assert.equal(parseTransfer(nonce+'.'+s),null);
  }
});

test('All tools fit the shared Android fragment and return path limit',()=>{
  const java=readFileSync(new URL('../android/src/MainActivity.java',import.meta.url),'utf8');
  assert.ok(java.includes('value.length() <= '+maxTransferLength+' &&'));
  const ids=[...directTools,...catalogById.keys()],nonce=newNonce();
  const payload=nonce+'.'+ids.join(',');
  assert.ok(payload.length>1800 && payload.length<=maxTransferLength);
  assert.deepEqual(parseTransfer(payload),{nonce,ids});
  assert.equal(parseTransfer(payload.padEnd(maxTransferLength+1,'x')),null);
});

test('Old APK transfers expand the ICU shortcut only after validating the original list',()=>{
  const nonce=newNonce(),parse=s=>parseTransfer(nonce+'.'+s);
  assert.deepEqual(parse('icu-dose'),{nonce,ids:['electro','insulin','icu-tdm','nicardipine']});
  assert.deepEqual(parse('tdm,icu-dose,crcl,electro'),{nonce,ids:['tdm','insulin','icu-tdm','nicardipine','crcl','electro']});
  for(const s of ['icu-dose,icu-dose','bad,icu-dose','icu-dose,','icu-dose,,crcl','icu-dose,tdm,tdm','icu-dose/x']){
    assert.equal(parse(s),null,s);
  }
});

test('APK checks the return nonce, expiry, and unchanged local selection before accepting one reply',()=>{
  const nonce=newNonce(),old=['tdm','crcl'],data=nonce+'.crrt';
  let stored;
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem(){return stored??null},setItem(k,v){stored=v},removeItem(){stored=null}
  }});
  try{
    rememberRequest(nonce,old);
    assert.equal(acceptReply(newNonce()+'.crrt',old),null);
    assert.deepEqual(acceptReply(data,old),['crrt']);
    assert.equal(acceptReply(data,old),null);
    rememberRequest(nonce,old);
    assert.equal(acceptReply(data,[]),null);
    rememberRequest(nonce,old);
    stored=JSON.stringify({...JSON.parse(stored),at:Date.now()-16*60*1000});
    assert.equal(acceptReply(data,old),null);
  }finally{
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});
