import test from 'node:test';
import assert from 'node:assert/strict';
import {convertPotassium, products, strength} from '../src/icu7/potassium.js';

const mass=(salt,unit,amount)=>convertPotassium({mode:'mass',salt,unit,amount});
const product=(product,unit,amount,extra)=>convertPotassium({mode:'product',product,unit,amount,...extra});
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);

test('1.0 · molar mass uses each salt’s K⁺ valence count and keeps elemental K separate',()=>{
  for(const [key,molar,ions] of [
    ['kcl',74.55,1],['element',39.1,1],['acetate',98.1,1],['citrate',324.4,3],
    ['bicarbonate',100.1,1],['gluconate',234.3,1]
  ]){
    near(mass(key,'mg',molar).meq,ions);
    near(mass(key,'meq',ions).mg,molar);
    near(mass(key,'mmol',ions).elementMg,39.1*ions);
    near(mass(key,'g',1).meq,1000*ions/molar);
  }
  assert.deepEqual([1,2,3].map(g=>mass('kcl','g',g).meq.toFixed(1)),['13.4','26.8','40.2']);
  assert.equal(mass('element','g',1).meq.toFixed(1),'25.6');
  near(mass('kcl','g','0,7455').meq,10);
  near(mass('kcl','meq',40).mg,2982);
});

test('6 · 10% KCl vials use 1.34 mEq/mL. Never round the inverse result to whole ampoules',()=>{
  const vial=product('k10-10','count',1);
  near(vial.meq,13.4);
  near(vial.ml,10);
  near(vial.mg,1000);
  near(product('k10-10','count',3).meq,40.2);
  near(product('k10-5','count',1).meq,6.7);
  near(product('k10-5','g','0,5').meq,6.7);
  const target=product('k10-10','meq',40);
  near(target.ml,40/1.34);
  near(target.count,40/13.4);
  assert.equal(target.canUse,true);
  assert.equal(product('k10-10','meq',200.01).canUse,false);
});

test('1.0 · standard vial strengths, custom KCl % and volume entry',()=>{
  for(const [key,percent,expected] of [['k745','7,45',10],['k10-5',10,13.4],['k149','14,9',20],['k224',22.4,30]]){
    near(product(key,'ml',10).meq,expected);
    near(product('custom','count',1,{percent,size:10}).meq,expected);
  }
  assert.equal(product('k149','meq',20).count,undefined);
  near(product('k149','meq',20,{size:5}).count,2);
  near(product('k149','count',2,{size:10}).meq,40);
  near(strength('custom','12,5').meq,125/74.55);
  near(product('custom','ml',10,{percent:'12,5'}).meq,1250/74.55);
});

test('1.0 · premixed bags and IV fluids use the actual volume basis',()=>{
  for(const [key,meq,mg] of [['bag10',10,746],['bag20',20,1490],['bag40',40,2980]]){
    near(product(key,'count',1).meq,meq);
    near(product(key,'ml',100).mg,mg);
    near(product(key,'meq',meq/2).ml,50);
  }
  near(product('fluid20','ml',500).meq,10);
  near(product('fluid40','ml',1000).mg,2980);
  near(product('acetate','ml',1).meq,2);
  near(product('acetate','ml',1).mg,196);
});

test('1.0 and 6 · oral products use label strengths, including the exact 15 mL basis',()=>{
  for(const [key,mg,meq] of [
    ['tab600',600,8],['tab750',750,10],['tab1125',1125,15],['tab1500',1500,20],
    ['citrate540',540,5],['citrate1080',1080,10],['packet',1500,20]
  ]){
    near(product(key,'mg',mg).meq,meq);
    near(product(key,'meq',meq).count,1);
    near(product(key,'count',1).mg,mg);
  }
  near(product('tab600','count',5).meq,40);
  near(product('tab600','meq',10).count,1.25);
  near(product('oral10','ml',15).meq,20);
  near(product('oral10','meq',40).ml,30);
  near(product('oral20','ml',15).meq,40);
  near(product('oral20','ml',15).mg,3000);
  for(const [key,p] of Object.entries(products))
    if(!p.iv&&!p.phosphorus)assert.ok(!product(key,'meq',10).canUse);
});

test('6 · potassium phosphate keeps the two source ratios separate',()=>{
  const byP=product('phosphate','phosphorus',15);
  near(byP.meq,22.05);
  near(byP.ml,5);
  const byMl=product('phosphate','ml',5);
  near(byMl.meq,22);
  near(byMl.phosphorus,15);
  near(byMl.elementMg,850);
  assert.ok(!byMl.canUse);
});

test('1.0 · serum conversion is independent of total amount',()=>{
  assert.deepEqual(convertPotassium({mode:'serum',unit:'mmoll',amount:4}),{mmoll:4,mgdl:15.64});
  near(convertPotassium({mode:'serum',unit:'mgdl',amount:'15,64'}).mmoll,4);
});

test('Reject invalid numbers, unknown salts, incompatible units and missing sizes',()=>{
  for(const value of ['',null,'1e3','1 000','1,000','1.000','1,2.3','1.','0',-1,Infinity,NaN])
    assert.throws(()=>product('k10-10','ml',value));
  for(const percent of ['',0,101,-7])assert.throws(()=>product('custom','ml',1,{percent}));
  for(const key of ['phosphate','unknown','toString'])assert.throws(()=>product(key,'meq',1));
  assert.throws(()=>product('tab600','ml',1));
  assert.throws(()=>product('k149','count',1));
  assert.throws(()=>product('custom','count',1,{percent:10,size:0}));
  assert.throws(()=>mass('kcl','ml',1));
  assert.throws(()=>mass('unknown','mg',1));
  assert.throws(()=>convertPotassium({mode:'serum',unit:'meq',amount:10}));
  assert.throws(()=>convertPotassium({mode:'unknown',unit:'meq',amount:10}));
});
