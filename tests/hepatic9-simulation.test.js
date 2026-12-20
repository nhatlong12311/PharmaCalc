import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sample,simulate} from '../src/hepatic/v9/simulation.js';

const base={scope:'stable',cp:'B',route:'po',mode:'table',drug:'theophylin',dose:'100',unit:'mg/ngày'};
const coeff={...sample,checked:true};
test('Hepatic · no automatic percentage outside branch A or without an explicit class and route',()=>{
  for(const scope of ['',null,'b1','b3','circuit','monitored','enzymes','suspected']){
    for(const p of [base,coeff])assert.throws(()=>simulate({...p,scope}));
  }
  for(const key of ['drug','route','mode','unit','cp'])assert.throws(()=>simulate({...base,[key]:''}));
  assert.throws(()=>simulate(sample),/điều kiện/);
});
test('Hepatic · leave the unit unchanged, reject nonnumeric and ambiguous doses',()=>{
  for(const dose of ['-1','0','1.000','1,000','1..','1.2.3','1e3','40 mg','Infinity','1.','+3','nan']){
    assert.throws(()=>simulate({...base,dose}));
  }
  assert.equal(simulate({...base,dose:'  ',unit:''}).amount,null);
  assert.equal(simulate({...base,cp:'C',dose:'12,5'}).amount,5.5);
  const out=simulate({...base,drug:'sirolimus',dose:'3'});
  assert.deepEqual([out.percent,out.amount,out.unit],[67,2,'mg/ngày']);
  assert.equal(simulate({...base,drug:'propranolol'}).percent,17);
  assert.equal(simulate({...base,drug:'propranolol',route:'iv'}).percent,55);
});
test('Hepatic · table priority and conditions prevent inappropriate amount calculation',()=>{
  for(const drug of ['rivaroxaban','morphin','tramadol','verapamil','vancomycin']){
    const r=simulate({...base,drug,mode:'table',ratio:2,checked:true});
    assert.ok(r.blocked&&r.text&&r.amount==null&&r.percent==null,drug);
  }
  const r=simulate({...base,mode:'auc',kind:'auc',ratio:'6,47',checked:true,dose:'40'});
  assert.deepEqual([r.percent,r.amount],[15.5,6.2]);
  assert.equal(simulate({...base,mode:'auc',kind:'cl',ratio:'0.44',checked:true}).percent,44);
  assert.equal(simulate({...base,mode:'auc',kind:'convert',ratio:'1.8',f0:'0,27',checked:true}).percent,15);
  assert.equal(simulate({...base,mode:'auc',kind:'auc',ratio:'6',f0:'0,27',checked:true}).percent,16.7);
});
test('Hepatic · exercise all pathways and missing-parameter endpoints',()=>{
  assert.equal(simulate(coeff).percent,32.5);
  const multi={...coeff,path:'multi',CYP3A4:'0.5',nonCYP:'0,5'};
  assert.equal(simulate(multi).percent,46.5);
  assert.throws(()=>simulate({...multi,nonCYP:''}),/Tổng tỷ lệ/);
  assert.throws(()=>simulate({...multi,crcl:''}));
  assert.equal(simulate({...multi,extraction:'mid',route:'po'}).percent,null);
  assert.equal(simulate({...multi,extraction:'high',route:'iv'}).percent,75.9);
  assert.equal(simulate({...coeff,mode:'fallback',narrow:false}).percent,null);
  assert.equal(simulate({...coeff,mode:'fallback',narrow:true}).percent,30);
  assert.equal(simulate({...coeff,mode:'fallback',cp:'C',narrow:true}).percent,null);
});
