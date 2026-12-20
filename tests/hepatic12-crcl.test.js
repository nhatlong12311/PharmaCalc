import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dryClearance,dryExample,updateDry} from '../src/hepatic/dry-weight.js';
import {changeSelection,setChild,setRenal} from '../src/hepatic/v9/assigned.js';
import {sample,simulate,clearanceText} from '../src/hepatic/v9/simulation.js';

const dom={scope:'stable',mode:'table',cp:'A',drug:'domperidon',route:'po',fe:'0,10'};
const confirm=p=>simulate({...p,checked:true});
const e1=dryClearance(dryExample).crcl;

test('CrCl tại chỗ · giữ giá trị chưa làm tròn của E1 khi tính KF',()=>{
  const p=setRenal({...sample,checked:true},dryExample);
  assert.equal(p.crcl,e1);
  assert.deepEqual(p.renal,dryExample);
  assert.equal(p.checked,undefined);
  assert.throws(()=>simulate(p));
  assert.equal(confirm(p).percent,34.4);
  // With fe = 0.4 the displayed CrCl and the exact value give distinct doses.
  assert.equal(confirm({...p,fe:'0,4'}).percent,37.5);
  assert.equal(confirm({...sample,fe:'0,4',crcl:'56,4'}).percent,37.6);
  const high=setRenal(p,{...dryExample,basis:'dry',age:'68',weight:'120',scr:'1'});
  assert.equal(high.crcl,120);
  assert.equal(confirm(high).percent,47.5);
});

test('CrCl tại chỗ · số tính được có ba chữ số thập phân khác với chuỗi nhập mơ hồ',()=>{
  const p=setRenal(sample,{age:'68',sex:'M',basis:'dry',weight:'45,5',unit:'mg',scr:'0,8'});
  assert.equal(p.crcl,56.875);
  assert.equal(confirm(p).percent,34.6);
  const manual=setRenal({...p,checked:true},null);
  assert.ok(manual.renal==null);
  assert.equal(manual.crcl,undefined);
  assert.equal(manual.checked,undefined);
  assert.throws(()=>confirm(manual));
  assert.throws(()=>confirm({...manual,crcl:'56,875'}));
  assert.equal(confirm({...manual,crcl:'50'}).percent,32.5);
});

test('CrCl tại chỗ · không dùng lại CrCl cũ khi thiếu, sai, đổi đơn vị hoặc đổi loại cân',()=>{
  for(const base of [sample,dom]){
    const p=setRenal(base,dryExample);
    for(const sheet of [updateDry(dryExample,'unit','si'),updateDry(dryExample,'basis','dry'),
      {...dryExample,age:'17'},{...dryExample,edema:''},{...dryExample,scr:'0'}]){
      const next=setRenal({...p,checked:true},sheet);
      assert.equal(next.crcl,undefined);
      assert.equal(next.checked,undefined);
      assert.throws(()=>confirm(next));
      assert.throws(()=>confirm({...next,crcl:e1}));
    }
    assert.throws(()=>confirm({...p,crcl:56.4}));
    assert.throws(()=>confirm({...p,renal:{...dryExample,scr:'1,2'}}));
    const si=setRenal(p,{...updateDry(dryExample,'unit','si'),scr:'97,24'});
    assert.equal(si.crcl,dryClearance(si.renal).crcl);
    assert.notEqual(si.crcl,e1);
    assert.equal(confirm(si).percent,confirm({...base,crcl:si.crcl}).percent);
  }
});

test('CrCl tại chỗ · đổi Child-Pugh, thuốc hoặc đường dùng giữ phiếu thận và áp dụng đúng bậc',()=>{
  const child={method:'points',values:{bilirubin:1,albumin:1,inr:1,ascites:1,encephalopathy:1}};
  const p=setRenal({...dom,child,checked:true},dryExample);
  assert.deepEqual([p.drug,p.route,p.cp,p.child,p.fe],[dom.drug,'po','A',child,dom.fe]);
  assert.equal(confirm(p).percent,6.8);
  const next=setChild(p,{...child,values:{...child.values,bilirubin:3}});
  assert.equal(next.cp,'B');
  assert.equal(simulate(next).percent,null);
  const drug=changeSelection(next,'drug','propranolol');
  const po=changeSelection(drug,'route','po');
  const iv=changeSelection(po,'route','iv');
  for(const state of [next,drug,po,iv]){
    assert.deepEqual(state.renal,dryExample);
    assert.equal(state.crcl,e1);
  }
  assert.equal(simulate(po).percent,17);
  assert.equal(simulate(iv).percent,55);
  const incomplete=setRenal(iv,{...dryExample,scr:''});
  assert.equal(simulate(incomplete).percent,55);
  assert.equal(confirm({...incomplete,mode:'auc',kind:'auc',ratio:'2'}).percent,50);
  assert.equal(changeSelection({...dom,crcl:'50'},'drug','propranolol').crcl,undefined);
});

test('CrCl tại chỗ · hiển thị đúng phía của ngưỡng ngay trước mức KF tối đa',()=>{
  assert.equal(clearanceText(e1),'56,4');
  for(const limit of [10,30,50,100]){
    assert.ok(Number(clearanceText(limit-0.003).replace(',','.'))<limit);
    assert.equal(clearanceText(limit),String(limit));
  }
});
