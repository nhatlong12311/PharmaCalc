import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptReply,fromPhone,newNonce,parseTransfer,rememberRequest,toPhone} from '../src/phone-pins.js';
import {catalogById,directTools} from '../src/tool-pins.js';

test('Android transfer accepts only an ordered list of unique public tool identifiers',()=>{
  const nonce=newNonce(),ids=[...directTools,...catalogById.keys()].reverse();
  for(const input of [ids,[],['sofa-2']]){
    const fragment=new URL(fromPhone(nonce,input)).hash.split('=')[1];
    assert.deepEqual(parseTransfer(fragment),{nonce,ids:input});
    assert.ok(toPhone(nonce,input).includes('/'+fragment+'#Intent;'));
  }
  for(const s of ['bad','tdm,tdm','crcl,',',','crcl?extra=1','crcl/a','tdm;s=1','x'.repeat(1800)]){
    assert.equal(parseTransfer(nonce+'.'+s),null);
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
