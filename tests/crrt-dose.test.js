import test from 'node:test';
import assert from 'node:assert/strict';
import crrt,{crrtExample,suggestedValues} from '../src/icu/crrt-form.js';
import {evaluate,initialValues,visibleFields} from '../src/icu/core.js';

const sample=crrtExample('meropenem');
const run=overrides=>evaluate(crrt,{...sample,...overrides});
const value=(r,label,unit)=>[...r.rows,...r.details].find(row=>row[0]===label&&(!unit||row[2]===unit))?.[1];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
const filterCL=29.572429906542055;
const totalCL=97.77242990654206;

test('CRRT §7 · meropenem CVVHDF, hai đích Css và các bước tính không làm tròn',()=>{
  const r=run();
  assert.match(r.caption,/Meropenem.*CVVHDF/);
  close(value(r,'Lưu lượng huyết tương Qp'),7560);
  close(value(r,'Phân suất lọc FF','%'),1100/8560*100);
  close(value(r,'CL đối lưu khi chạy'),14.572429906542055);
  close(value(r,'CL khuếch tán khi chạy'),15);
  close(value(r,'CL quả lọc trung bình'),filterCL);
  close(value(r,'CL thận tồn dư'),18.2);
  close(value(r,'CL toàn phần','mL/phút'),totalCL);
  close(value(r,'CL toàn phần','L/giờ'),5.866345794392523);
  close(value(r,'Tỷ lệ CL qua quả lọc','%'),30.246184875234782);
  close(value(r,'CL so với bình thường','%'),48.88621495327103);
  assert.equal(r.rows[0][2],'mg/24 giờ');
  close(r.rows[0][1],1126.3383925233645);
  close(run({css:16}).rows[0][1],2252.676785046729);
});

test('CRRT · chỉ giảm CL lọc theo giờ chạy, đối chiếu liều theo tỷ lệ CL',()=>{
  const r=run({goal:'ratio',daily:3000,css:-1,hours:18,renalBasis:'cl',renalNormal:140,fe:-1});
  const total=50+18.2+0.75*filterCL;
  close(value(r,'CL quả lọc khi chạy'),filterCL);
  close(value(r,'CL quả lọc trung bình'),0.75*filterCL);
  close(value(r,'CL toàn phần','mL/phút'),total);
  close(value(r,'Tỷ lệ CL qua quả lọc'),0.75*filterCL/total*100);
  close(r.rows[0][1],3000*total/200);
  assert.match(r.warnings.join(' '),/80%/);
  assert.throws(()=>run({goal:'ratio',daily:3000,renal:'anuria',normal:''}),/CL/);
  assert.throws(()=>run({goal:'ratio',daily:''}),/liều/);
});

test('CRRT · AUC₂₄ nhân CL tính bằng L/giờ, Matzke chỉ tính phần thận một lần',()=>{
  const p={drug:'vancomycin',goal:'auc',auc:500,vancoCl:'matzke',modality:'cvvhd',
    sa:0.66,crcl:20,normal:'',outside:-1,fe:10,renalNormal:900};
  const r=run(p);
  const membrane=0.66*1100/60;
  close(value(r,'CL ngoài quả lọc (Matzke)'),3.66+0.689*20);
  assert.ok(!r.details.some(([key])=>['CL ngoài thận','CL thận tồn dư'].includes(key)));
  close(r.rows[0][1],500*0.06*(3.66+0.689*20+membrane));
  assert.match(r.warnings.join(' '),/Matzke/);
  const manual=run({...p,vancoCl:'manual',renal:'anuria',outside:15});
  close(manual.rows[0][1],500*0.06*(15+membrane));
  assert.throws(()=>run({...p,vancoCl:''}),/vancomycin/);
  assert.throws(()=>run({...p,auc:0}),/AUC/);
  assert.throws(()=>run({...p,goal:'css'}),/mục tiêu/);
  assert.throws(()=>run({goal:'auc',auc:500}),/mục tiêu/);
});

test('CRRT · liều nạp riêng theo Vd tuyệt đối hoặc L/kg, không nhân tỷ lệ CL',()=>{
  const kg={loading:'yes',loadTarget:20,vdUnit:'kg',vdKg:'0,4',vdL:-1};
  const a=run(kg);
  const b=run({...kg,vdUnit:'litre',vdL:32,vdKg:-1,weight:'',hours:12,renal:'anuria'});
  for(const r of [a,b]){
    close(value(r,'Vd','L'),32);
    close(value(r,'Liều nạp ước tính riêng','mg'),640);
  }
  close(a.rows[0][1],run().rows[0][1]);
  assert.notEqual(a.rows[0][1],b.rows[0][1]);
  for(const key of ['weight','vdUnit','vdKg','loadTarget'])
    assert.throws(()=>run({...kg,[key]:''}),Error,key);
});

test('CRRT · tính riêng CL lọc hoặc CL toàn phần, bỏ qua dữ liệu đã ẩn',()=>{
  const hidden={loading:'yes',loadTarget:-1,vdKg:-1,css:-1,daily:-1};
  const filter=run({...hidden,goal:'filter',renal:'',crcl:-1,outside:-1,normal:-1,fe:-1});
  assert.equal(filter.rows.length,1);
  close(filter.rows[0][1],filterCL);
  assert.equal(value(filter,'CrCl niệu'),undefined);
  const r=run({...hidden,goal:'clearance',renal:'anuria',normal:'',fe:5,crcl:100});
  close(r.rows[0][1],50+filterCL);
  close(value(r,'CL thận tồn dư'),0);
  assert.equal(value(r,'CL so với bình thường'),undefined);
  assert.ok(!r.rows.some(row=>row[2].startsWith('mg')));
});

test('CRRT · hai hệ đơn vị creatinin cho cùng CrCl niệu và tổng liều',()=>{
  const p={renal:'collection',duration:24,volume:900,crcl:99,ucr:40,scr:'1,6'};
  const mg=run(p);
  const si=run({...p,creatinineUnit:'si',ucrSI:'3,536',scrSI:'141,44',ucr:-1,scr:-1});
  close(value(si,'CrCl niệu'),15.625);
  close(value(si,'CL thận tồn dư'),140*15.625/120);
  close(si.rows[0][1],mg.rows[0][1]);
  assert.throws(()=>run({...p,creatinineUnit:'si'}),/Creatinin niệu/);
});

test('CRRT · thay SA bằng SC chỉ khi chọn rõ và Qd ≤ 2000, ước tính SC từ gắn protein',()=>{
  const p={drug:'custom',goal:'filter',modality:'cvvhd',dialysate:2000,saSource:'sc',sa:-1,
    scSource:'binding',binding:25,sc:-1};
  const r=run(p);
  close(value(r,'Hệ số sàng SC'),0.75);
  close(value(r,'Hệ số bão hòa SA'),0.75);
  close(r.rows[0][1],0.75*2100/60);
  assert.match(r.warnings.join(' '),/tự do/);
  assert.match(r.warnings.join(' '),/thay SA/);
  assert.throws(()=>run({...p,dialysate:2001}),/2000/);
  assert.throws(()=>run({...p,binding:101}),/100/);
  assert.throws(()=>run({...p,binding:''}),/protein/);
  close(run({...p,dialysate:2500,saSource:'input',sa:0.6,binding:101}).rows[0][1],26);
  close(run({...p,modality:'cvvh',dialysate:9999}).rows[0][1],0.75*1100*7560/8560/60);
});

test('CRRT · không thế dữ liệu thiếu bằng mẫu, kiểm tra hệ số và các thành phần CL',()=>{
  for(const key of ['modality','goal','blood','hct','preFlow','postFlow','dialysate','net',
    'hours','sc','sa','renal','crcl','fe','normal','outside','css'])
    assert.throws(()=>run({[key]:''}),Error,key);
  for(const p of [{sc:90},{sa:-1},{fe:70},{scSource:'other'},{saSource:'other'},
    {renalBasis:'cl',renalNormal:201},{renal:'anuria',sc:0,sa:0,outside:0}])
    assert.throws(()=>run(p),Error,JSON.stringify(p));
});

test('CRRT · chỉ gợi ý hệ số đúng phương thức, tách thuốc tra cứu và TDM',()=>{
  const p={...initialValues(crrt),drug:'cefepime',goal:'filter',modality:'cvvhd'};
  assert.deepEqual(suggestedValues(p),{sa:'0,69'});
  assert.deepEqual(suggestedValues({...p,modality:'cvvhdf'}),{sc:'0,86',sa:'0,78'});
  assert.deepEqual(suggestedValues({...p,sa:'0,7'}),{});
  for(const drug of ['voriconazole','echinocandin','cazavi','amikacin','teicoplanin']){
    assert.deepEqual(visibleFields(crrt,{...sample,drug}).map(f=>f.key),['drug']);
    assert.throws(()=>run({drug}),/tra cứu/);
  }
});

test('CRRT · phát hiện cách viết hàng nghìn dễ nhầm và cân nặng ngoài phạm vi',()=>{
  for(const v of ['1.000','1,000','2.100']){
    assert.throws(()=>run({preFlow:v}),/1000/);
    assert.throws(()=>run({renal:'collection',volume:v,duration:24,ucr:40,scr:1.6}),/1000/);
    assert.throws(()=>run({goal:'ratio',daily:v}),/1000/);
    assert.throws(()=>evaluate(crrt,{drug:'cefiderocol',running:'yes',modality:'cvvhd',dialysate:v}),/1000/);
  }
  assert.throws(()=>run({weight:80000,loading:'yes',loadTarget:20,vdUnit:'kg',vdKg:0.4}),/300 kg/);
  close(run({sc:'0,900',sa:'0.900'}).rows[0][1],1126.3383925233645);
});

test('CRRT · gợi ý meropenem không áp đặt SA lên SC đã sửa',()=>{
  const p={...initialValues(crrt),drug:'meropenem',modality:'cvvhdf',goal:'filter'};
  assert.deepEqual(suggestedValues(p),{sc:'0,9'});
  assert.deepEqual(suggestedValues({...p,dialysate:2000}),{sc:'0,9',sa:'0,9'});
  assert.deepEqual(suggestedValues({...p,sc:'0,8'}),{});
  assert.deepEqual(suggestedValues({...p,scSource:'binding',binding:25}),{});
  assert.match(run({sc:0.7}).warnings.join(' '),/SC và SA/);
});

test('CRRT §4.2 · đồng nhất thanh thải CVVHDF khi biết cả thẩm tách và bù trước màng',()=>{
  const p={...crrt.example,flowMode:'parts',dilution:'pre',blood:180,hct:30,
    preFlow:1000,replacement:1000,dialysate:1000,net:100};
  close(value(evaluate(crrt,p),'CL quả lọc trung bình'),filterCL);
  assert.throws(()=>evaluate(crrt,{...p,dialysate:2001}),/SA/);
});

test('CRRT · thiếu Qb và Hct chỉ chặn ước tính thanh thải khi có bù trước màng',()=>{
  const missing={blood:'',hct:'',goal:'filter'};
  for(const modality of ['cvvhd','cvvh']){
    const r=run({...missing,modality,preFlow:0,postFlow:1000});
    close(r.rows[0][1],16.5);
    assert.equal(value(r,'Phân suất lọc FF'),undefined);
    assert.match(r.warnings.join(' '),/Qp và FF/);
  }
  assert.throws(()=>run(missing),/Qb và Hct/);
});

test('CRRT §5 · tách mô phỏng ngoài nhóm tính liều theo đích khỏi phép tính CL',()=>{
  const simulation={goal:'auc',auc:500};
  for(const drug of ['daptomycin','levofloxacin','ciprofloxacin','acyclovir','ganciclovir']){
    assert.match(run({drug,...simulation}).warnings.join(' '),/ngoại suy/,drug);
    assert.doesNotMatch(run({drug,goal:'clearance'}).warnings.join(' '),/ngoại suy/,drug);
  }
  for(const drug of ['fluconazole','levetiracetam'])
    assert.doesNotMatch(run({drug,...simulation}).warnings.join(' '),/ngoại suy/,drug);
  assert.match(run({drug:'fluconazole',...simulation}).warnings.join(' '),/AUC tự do\/MIC/);
});
