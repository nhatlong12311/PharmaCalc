import assert from 'node:assert/strict';
import test from 'node:test';
import {dryClearance,dryExample,updateDry} from '../src/hepatic/dry-weight.js';
import {estimate} from '../src/hepatic/model.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' vs '+b);
const run=p=>dryClearance({...dryExample,...p});

test('Suy gan E1 · CrCl với cân khô không làm tròn khi đưa vào phần C',()=>{
  const {crcl,weight,percent}=run({});
  assert.equal(percent,10);
  near(weight,55.8);
  near(crcl,56.36363636363636);
  assert.equal(crcl.toFixed(1),'56.4');
  const value=estimate({id:'meropenem',group:'C',route:'iv',crcl});
  near(value.chon,0.7*56.36363636363636/100+0.3);
});

test('Suy gan A6 · trừ thêm 5% cân thực nếu phù, không trừ lần nữa trên cân khô',()=>{
  for(const [ascites,percent] of Object.entries({none:0,mild:5,moderate:10,severe:15})){
    for(const edema of ['yes','no']){
      const {weight}=run({ascites,edema,weight:80});
      near(weight,80*(1-(percent+(edema==='yes'?5:0))/100));
    }
  }
  const measured=run({basis:'dry',weight:'55,8',edema:'yes',ascites:'severe'});
  near(measured.weight,55.8);
  near(measured.crcl,run({}).crcl);
  assert.equal(measured.percent,0);
});

test('Suy gan · dùng đúng hệ số Cockcroft–Gault theo giới và đơn vị của ứng dụng',()=>{
  near(run({sex:'F'}).crcl,run({}).crcl*0.85);
  for(const [sex,k] of [['F',1.04],['M',1.23]]){
    near(run({sex,unit:'si',scr:'97,24'}).crcl,(140-60)*55.8*k/97.24);
  }
});

test('Suy gan · đổi đơn vị hoặc loại cân thì xóa dữ liệu cũ, chặn thiếu và sai đơn vị',()=>{
  const next=updateDry(dryExample,'unit','si');
  assert.equal(next.scr,undefined);
  assert.throws(()=>dryClearance(next));
  const measured=updateDry(dryExample,'basis','dry');
  for(const key of ['weight','ascites','edema'])assert.equal(measured[key],undefined);
  assert.throws(()=>dryClearance(measured));
  for(const key of Object.keys(dryExample))assert.throws(()=>run({[key]:''}));
  for(const invalid of [{sex:'x'},{age:17},{age:120.5},{age:'18,5'},{weight:301},{weight:10},
    {basis:'x'},{ascites:'-1'},{edema:'true'},{scr:88.4},{scr:'1.1',unit:'si'},{scr:'1,000',unit:'si'},
    {scr:'1e1'},{scr:'Infinity'},{unit:'unknown'}])assert.throws(()=>run(invalid));
});
