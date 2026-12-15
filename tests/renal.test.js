import test from 'node:test';
import assert from 'node:assert/strict';
import renal from '../src/icu/renal.js';
import { evaluate } from '../src/icu/core.js';

const byId = id=>renal.find(c=>c.id===id);
const run = (id,more={})=>evaluate(byId(id),{...byId(id).example,...more});
const values = (id,more)=>run(id,more).rows.map(r=>r[1]);
const near = (actual,expected,tol=1e-6)=>assert.ok(Math.abs(actual-expected)<tol,actual+' ≠ '+expected);
const fails = (id,more)=>assert.throws(()=>run(id,more));

test('Sổ tay 1 • Devine, Janmahasatian, Mosteller và AdjBW',()=>{
  const [bmi,bsa,tbw,ibw,adj,lean]=values('body-size');
  near(bmi,29.384756657);
  near(bsa,1.914854216);
  near(tbw,80);
  near(ibw,61.466);
  near(adj,68.8796);
  near(lean,56.92744944);
  const female=values('body-size',{sex:'F'});
  near(female[3],56.966);
  near(female[4],66.1796);
  near(female[5],46.4956458);
  fails('body-size',{sex:''});
  fails('body-size',{sex:'F',height:100});
  fails('body-size',{height:0});
  assert.ok(run('body-size',{height:145}).warnings.length);
});

test('Sổ tay 2.2 • chọn cân nặng khi BMI qua ngưỡng, không làm tròn sớm',()=>{
  near(values('cg-bmi')[0],54.6663492);
  near(values('cg-bmi',{sex:'F'})[0],44.64496825);
  near(values('cg-bmi',{unit:'umol',scrSI:124})[0],80*68.8796*1.23/124);
  near(values('cg-bmi',{unit:'umol',scrSI:124,sex:'F'})[0],80*66.1796*1.04/124);
  assert.equal(values('cg-bmi',{height:200,weight:73.99})[1],73.99);
  near(values('cg-bmi',{height:200,weight:74})[1],93.316);
  near(values('cg-bmi',{height:200,weight:99.99})[1],93.316);
  near(values('cg-bmi',{height:200,weight:100})[1],95.9896);
  near(values('cg-bmi',{scr:0.5})[0],values('cg-bmi',{scr:1})[0]*2);
  fails('cg-bmi',{age:17});
  fails('cg-bmi',{scr:0});
  fails('cg-bmi',{unit:'umol'});
});

test('Sổ tay 2.3 • CKD-EPI 2021, hai nhánh SCr và quy đổi BSA',()=>{
  const [absolute,indexed,surface]=values('ckd-epi-2021');
  near(absolute,63.68759799);
  near(indexed,57.53939053);
  near(surface,1.9148542);
  near(values('ckd-epi-2021',{sex:'F'})[1],43.06975553);
  near(values('ckd-epi-2021',{surface:'skip',scr:0.5})[0],116.76701697);
  near(values('ckd-epi-2021',{sex:'F',surface:'skip',unit:'umol',scrSI:'44,2'})[0],107.30630932);
  const p={method:'known',surface:'input',indexed:58,bsa:1.73,scr:0,age:0};
  near(values('ckd-epi-2021',p)[0],58);
  fails('ckd-epi-2021',{...p,bsa:0});
  fails('ckd-epi-2021',{...p,surface:'skip'});
});

test('Sổ tay 2.4 • CrCl niệu, thời lượng thu và chuẩn hóa trước khi so với ngưỡng ARC',()=>{
  near(values('urine-crcl')[0],53.57142857);
  near(values('urine-crcl',{unit:'umol',scrSI:123.76,urineSI:3978})[0],53.57142857);
  const p={scr:1,urine:130,volume:480,hours:8,bsa:1.73};
  assert.match(values('urine-crcl',p)[3],/≥130/);
  assert.match(values('urine-crcl',{...p,bsa:2.3})[3],/Dưới/);
  assert.equal(values('urine-crcl',{bsa:''}).length,2);
  assert.ok(run('urine-crcl',{hours:4}).warnings.length);
  fails('urine-crcl',{hours:0});
  fails('urine-crcl',{scr:0});
  fails('urine-crcl',{volume:0});
});

test('Sổ tay 2.5 • KeGFR tăng, giảm, đứng yên và vượt mức tăng tối đa',()=>{
  near(values('kegfr')[0],9.411764705);
  near(values('kegfr',{unit:'umol',baseSI:88.4,firstSI:123.76,secondSI:176.8})[0],9.411764705);
  near(values('kegfr',{first:2,second:1.4})[0],84.70588235);
  near(values('kegfr',{first:1,second:1})[0],80);
  fails('kegfr',{second:3});
  fails('kegfr',{limit:0});
  fails('kegfr',{hours:0});
});

test('Sổ tay 2.6 • ARCTIC chính xác tại các ngưỡng',()=>{
  assert.equal(values('arctic')[0],5);
  assert.equal(values('arctic',{age:55,scr:0.7})[0],6);
  assert.equal(values('arctic',{age:56,scr:'0,69'})[0],8);
  assert.equal(values('arctic',{age:75,unit:'umol',scrSI:'61,88'})[0],5);
  assert.equal(values('arctic',{age:76,unit:'umol',scrSI:61.87,sex:'F'})[0],3);
  assert.equal(values('arctic',{age:80,sex:'F'})[0],0);
  assert.match(values('arctic',{age:50})[1],/≥6/);
});

test('Sổ tay 2.7 • D3C tách cân nặng sinh Cr và thể tích phân bố',()=>{
  const [crcl,rate,volume,mean]=values('d3c');
  near(crcl,21.50326797);
  near(rate,0.76555556);
  near(volume,480);
  near(mean,0.017);
  near(values('d3c',{sex:'F'})[0],14.748366);
  near(values('d3c',{unit:'umol',firstSI:141.44,secondSI:159.12})[0],crcl);
  near(values('d3c',{generationWeight:80,first:1.8})[0],80*80/(72*1.8));
  assert.ok(run('d3c').warnings.length);
  assert.equal(run('d3c',{generationWeight:80}).warnings.length,0);
  fails('d3c',{hours:3.99});
  fails('d3c',{second:3});
});

test('Sổ tay 2.7 • bán thải creatinin và mốc 95% sau CRRT',()=>{
  const [half,t95,volume]=values('creatinine-half-life');
  near(half,27.72);
  near(t95,119.196);
  near(volume,48);
  fails('creatinine-half-life',{crcl:0});
});
