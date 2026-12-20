import {test} from 'node:test';
import assert from 'node:assert/strict';
import {changeSelection,profile,setChild} from '../src/hepatic/v9/assigned.js';
import {simulate,sample} from '../src/hepatic/v9/simulation.js';

const table={scope:'stable',mode:'table',drug:'propranolol',route:'po'};
const grades=(ascites,encephalopathy,inr=1)=>({method:'points',
  values:{bilirubin:1,albumin:1,inr,ascites,encephalopathy}});

test('Gán Child-Pugh · giữ điểm khi đổi thuốc, đường dùng và tra cứu',()=>{
  const p=setChild(table,grades(2,2));
  assert.equal(p.cp,'B');
  assert.match(simulate(p).label,/Child-Pugh B \(7 điểm\)/);
  assert.equal(simulate(p).percent,17);
  const iv=changeSelection(p,'route','iv');
  assert.equal(simulate(iv).percent,55);
  const query=changeSelection(iv,'query','omep');
  assert.equal(profile(query),null);
  const oral=changeSelection(query,'drug','omeprazol');
  assert.equal(simulate(oral).percent,15);
  assert.deepEqual(oral.child,p.child);
  const manual=changeSelection(oral,'cp','A');
  assert.equal(manual.child,undefined);
  assert.doesNotMatch(simulate(manual).label,/7 điểm/);
});

test('Gán Child-Pugh · xóa tiêu chí không dùng lại điểm hoặc xác nhận cũ',()=>{
  const p=setChild(table,grades(2,2));
  const partial=setChild({...p,checked:true,unit:'mg/ngày',dose:100},grades(2,''));
  assert.equal(partial.cp,undefined);
  assert.equal(partial.checked,undefined);
  assert.equal(partial.dose,undefined);
  assert.equal(profile(partial).ready,false);
  assert.throws(()=>simulate(partial),/5 tiêu chí/);
  assert.throws(()=>simulate({...partial,cp:'B'}),/5 tiêu chí/);
  assert.throws(()=>simulate({...p,cp:'A'}),/5 tiêu chí/);
  const complete=setChild(partial,grades(2,3));
  assert.equal(complete.route,'po');
  assert.equal(complete.drug,table.drug);
  assert.equal(simulate(complete).amount,null);
  const changed=setChild({...sample,checked:true},grades(2,2));
  assert.equal(changed.cp,'B');
  assert.throws(()=>simulate(changed),/Kiểm tra/);
});

test('Gán Child-Pugh · thay đổi điểm phải áp dụng lại chống chỉ định của thuốc',()=>{
  const a=setChild({...table,drug:'domperidon'},grades(1,1));
  const confirmed={...a,checked:true,fe:'0,10',crcl:50};
  assert.equal(simulate(confirmed).percent,6.7);
  for(const sheet of [grades(2,2),grades(3,3,2)]){
    const p=setChild(confirmed,sheet);
    assert.equal(profile(p).tier2,null);
    assert.equal(p.checked,undefined);
    assert.equal(p.fe,undefined);
    const result=simulate(p);
    assert.match(result.text,/chống chỉ định/);
    assert.equal(result.percent,null);
    assert.equal(result.amount,null);
  }
});
