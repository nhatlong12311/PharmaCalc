import assert from 'node:assert/strict';
import test from 'node:test';
import book from '../src/special/book.json' with {type:'json'};
import {evaluate,visibleFields} from '../src/icu/core.js';
import crrt,{crrtExample,goalChoices,renalChoices,updateCrrtInputs as change} from '../src/icu/crrt-form.js';
import {crrtDrugs} from '../src/icu/crrt-drugs.js';
import {calculateDose} from '../src/icu/crrt-dose.js';
import {filterKinetics} from '../src/icu/crrt.js';

const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);
const example={drug:'meropenem',modality:'cvvh',goal:'css',css:8,sc:0.9,blood:200,hct:30,
  hours:24,preFlow:0,postFlow:1750,net:0,weight:70,renal:'anuria',outside:50};
const run=overrides=>evaluate(crrt,{...example,...overrides});
const field=(r,key)=>[...r.rows,...r.details].find(row=>row[0]===key)?.[1];

test('Bản gộp §4.2 và §25 · ví dụ CVVH khi bù trước, sau và thời gian máy chạy',()=>{
  const post=calculateDose({...example,postFlow:2000,net:100});
  const pre=calculateDose({...example,preFlow:2000,postFlow:0,net:100});
  close(pre.qp,8400);
  close(pre.factor,8400/10400);
  close(post.membrane,31.5);
  close(pre.membrane,25.442307692307693);
  const r=calculateDose(example);
  close(r.intensity,25);
  close(r.membrane,26.25);
  close(r.total,76.25);
  close(r.share,26.25/76.25);
  close(r.dose24,878.4);
  close(run().rows[0][1],878.4);
  close(calculateDose({...example,hours:18}).membrane,19.6875);
  close(run({hours:18}).rows[0][1],8*(50+19.6875)*0.06*24);
  close(run({drug:'vancomycin',sc:0.7,goal:'filter'}).rows[0][1],0.7*1750/60);
  close(evaluate(crrt,crrtExample('daptomycin')).rows[0][1],0.13*1750/60);
});

test('Bản gộp §4.2 · dùng FrEC ở dạng phân số và chặn chia cho 0',()=>{
  const p={goal:'frec',anuricDose:500,css:-1,daily:-1};
  assert.ok(goalChoices(example).frec);
  const r=run(p);
  close(r.rows[0][1],500/(1-26.25/76.25));
  close(field(r,'Tỷ lệ CL qua quả lọc'),100*26.25/76.25);
  close(run({...p,sc:0}).rows[0][1],500);
  close(run({...p,hours:18}).rows[0][1],500/(1-19.6875/69.6875));
  assert.throws(()=>run({...p,outside:0}),/FrEC/);
  assert.throws(()=>run({...p,anuricDose:''}),/vô niệu/);
  assert.throws(()=>run({...p,anuricDose:'1.000'}),/1000/);
  assert.equal(change({...example,...p},{goal:'css'}).anuricDose,undefined);
});

test('Bản gộp §25 · CL thận tồn dư nhập trực tiếp và CrCl niệu loại trừ lẫn nhau',()=>{
  const p={...example,renal:'drug',residual:10,crcl:300,renalNormal:50,renalBasis:'fe',fe:2};
  const keys=visibleFields(crrt,p).map(f=>f.key);
  assert.ok(renalChoices(p).drug&&keys.includes('residual'));
  for(const k of ['crcl','fe','renalNormal','renalBasis','volume','duration'])assert.ok(!keys.includes(k));
  const r=run(p);
  close(field(r,'CL thận tồn dư'),10);
  close(field(r,'CL toàn phần'),86.25);
  close(r.rows[0][1],8*86.25*0.06*24);
  assert.equal(field(r,'CrCl niệu'),undefined);
  assert.equal(change(p,{renal:'anuria'}).residual,undefined);
  for(const residual of [null,-1,NaN,''])assert.throws(()=>run({...p,residual}));
  const matzke={...p,drug:'vancomycin',goal:'auc',auc:500,vancoCl:'matzke'};
  assert.equal(renalChoices(matzke).drug,undefined);
  assert.throws(()=>run(matzke),/CrCl/);
  assert.equal(renalChoices({drug:'vanco'}).drug,undefined);
  assert.equal(renalChoices({drug:'model'}).drug,undefined);
});

test('Bản gộp §4.2 · chỉ pha loãng phần đối lưu, không lặp Qnet hoặc giờ chạy',()=>{
  for(const preFlow of [0,600,1000])for(const dialysate of [0,500,2000])for(const hours of [12,24]){
    const p={...example,postFlow:1000-preFlow,preFlow,net:100,hours,
      modality:dialysate?'cvvhdf':'cvvh',dialysate,sa:0.9};
    const r=calculateDose(p);
    const simple=filterKinetics({...p,flowMode:'parts',replacement:1000,dilution:preFlow?'pre':'post'});
    const expected=(0.9*1100*8400/(8400+preFlow)+0.9*dialysate)/60*hours/24;
    close(r.membrane,expected);
    close(simple.membrane,expected);
  }
  // §4.2 specifies SA × (Qd + Qnet) for CVVHD. Hidden SC is not used.
  close(run({modality:'cvvhd',goal:'filter',dialysate:2000,net:100,sa:0.6,sc:0.9}).rows[0][1],21);
});

test('Bản gộp §4.4 · cùng một bảng cho cả 48 dòng liều, bao gồm các bổ sung mục 21',()=>{
  const all=Object.values(crrtDrugs);
  let count=0;
  for(const table of [4,5,6,7])for(const [row,[,dose]] of book.tables[table].entries()){
    if(!row)continue;
    const entries=all.filter(d=>d.regimen.table===table&&d.regimen.row===row);
    assert.ok(entries.length,table+'/'+row);
    for(const d of entries)assert.equal(d.regimen.dose,dose,d.name);
    count++;
  }
  assert.equal(count,48);
  assert.match(crrtDrugs.vancomycin.regimen.dose,/750–1.000 mg.*1,5–2/);
  assert.match(crrtDrugs.colistin.regimen.target,/8,07.*3 triệu đơn vị mỗi 8 giờ/);
  assert.match(crrtDrugs.ceftriaxone.regimen.target,/CVVHDF.*albumin.*MIC/);
  assert.match(crrtDrugs.cefepime.regimen.target,/20–35 mg/);
  assert.match(evaluate(crrt,crrtExample('colistin')).warnings.join(' '),/tối đa 9 triệu/);
});

test('Bản gộp §4.4 · thuốc chỉ tra cứu có Sc cụ thể được tính CL lọc riêng, không suy liều',()=>{
  for(const [drug,sc] of [['ceftriaxone',0.69],['linezolid',0.8],['lacosamide',0.8]]){
    const start=change({},{drug});
    assert.equal(start.goal,'filter');
    const selected=change(start,{modality:'cvvh'});
    close(Number(selected.sc.replace(',','.')),sc);
    const r=run({drug,sc,goal:'css',css:500,daily:1500});
    assert.equal(r.rows.length,1);
    close(r.rows[0][1],sc*1750/60);
    assert.equal(field(r,'CL toàn phần'),undefined);
    assert.ok(!visibleFields(crrt,selected).some(f=>['goal','css','renal','loading'].includes(f.key)));
  }
});
