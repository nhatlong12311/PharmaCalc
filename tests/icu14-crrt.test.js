import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluate} from '../src/icu/core.js';
import crrt,{updateCrrtInputs as change} from '../src/icu/crrt-form.js';

// The Back button opens the drug picker before the next selection.
const choose=(p,drug)=>change(change(p,{drug:''}),{drug});
const circuit=machine=>change(change({},{drug:'circuit'}),machine);
const number=value=>Number(String(value).replace(',','.'));
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);
const combined={modality:'cvvhdf',blood:'180',hct:'30',weight:'70',preFlow:'600',postFlow:'400',
  dialysate:'1000',net:'100',hours:'21,5'};

test('CRRT §4.2 · nhập máy một lần, thay SC và tính lại CL đúng từng thuốc',()=>{
  const machine={modality:'cvvh',blood:'200',hct:'30',preFlow:'0',postFlow:'1750',net:'0',hours:'24'};
  let p=change(circuit(machine),{circuitSc:'0,5'});
  for(const [drug,sc] of [['meropenem',0.9],['vancomycin',0.7],['daptomycin',0.13]]){
    p=choose(p,drug);
    for(const [key,value] of Object.entries(machine))assert.equal(p[key],value,drug+' '+key);
    assert.equal(p.circuitSc,undefined);
    assert.equal(p.sa,undefined);
    p=change(p,{goal:'filter'});
    close(evaluate(crrt,p).rows[0][1],sc*1750/60);
  }
  close(evaluate(crrt,change(p,{hours:'18'})).rows[0][1],0.13*1750/60*18/24);
});

test('CRRT · đi qua nhánh ẩn máy, TDM và mô hình giản lược vẫn giữ đúng máy, bỏ dữ liệu thuốc cũ',()=>{
  let p=choose(circuit(combined),'meropenem');
  p=change(p,{goal:'css',css:'8',renal:'known',crcl:'15,6',renalBasis:'fe',fe:'0,7',
    loading:'yes',loadTarget:'16',vdUnit:'kg',vdKg:'0,4'});
  p=choose(p,'ertapenem');
  p=choose(p,'model');
  assert.equal(p.flowMode,'parts');
  assert.equal(p.replacement,'1000');
  assert.equal(p.dilution,'pre');
  p=choose(p,'vanco');
  assert.equal(p.vWeight,'70');
  assert.equal(p.replacement,'1000');
  p=change(p,{scMode:'sample',ufLevel:'10',serumLevel:'20',cssTarget:'22'});
  assert.equal(p.sc,undefined);
  p=change(p,{vStage:'tdm',rate:'50',css:'26,6',stable:'yes',line:'other'});
  p=choose(p,'custom');
  for(const [key,value] of Object.entries(combined))assert.equal(p[key],value,key);
  p=change(p,{goal:'css'});
  for(const key of ['sc','sa','outside','normal','fe','renalNormal','crcl','loadTarget','vdKg',
    'css','cssTarget','ufLevel','serumLevel','rate','stable','line','exampleSa'])
    assert.equal(p[key],undefined,key);
  assert.ok(!p.renal);
  assert.equal(p.loading,'no');
});

test('CRRT · tổng bù chỉ có khi đủ hai dòng, sửa tổng ở mô hình giản lược cập nhật bù sau',()=>{
  let p=choose(circuit({...combined,postFlow:''}),'model');
  assert.equal(p.replacement,undefined);
  assert.equal(p.preFlow,'600');
  p=change(p,{replacement:'1500'});
  p=choose(p,'cefepime');
  assert.equal(p.preFlow,'600');
  assert.equal(p.postFlow,'900');
  assert.equal(p.dialysate,'1000');
  assert.equal(p.net,'100');
  p=change(p,{postFlow:'0',dialysate:'2100'});
  p=choose(p,'model');
  assert.equal(p.replacement,'600');
  assert.equal(p.dialysate,'2100');
  assert.equal(p.flowMode,'parts');
  p=change(p,{daily:'1000',renal:'anuria',normal:'100',outside:'50',sc:'0,8'});
  assert.throws(()=>evaluate(crrt,p),/Qd trên 2000/);
});

test('CRRT · không chuyển CL thận của thuốc trước vào mô hình Matzke',()=>{
  const machine={modality:'cvvh',preFlow:'0',postFlow:'1750',net:'0',hours:'24'};
  let p=change(choose(circuit(machine),'meropenem'),{goal:'clearance',renal:'drug',residual:'20'});
  p=choose(p,'vancomycin');
  p=change(p,{goal:'clearance',vancoCl:'matzke'});
  assert.ok(!p.renal);
  assert.equal(p.residual,undefined);
  assert.equal(p.outside,undefined);
  assert.throws(()=>evaluate(crrt,p),/chức năng thận/);
  p=change(p,{renal:'known',crcl:'15,6'});
  close(evaluate(crrt,p).rows[0][1],3.66+0.689*15.6+0.7*1750/60);
});

test('CRRT · CVVHD dùng Qd riêng cho cefiderocol, trả Qnet về đúng một lần khi đổi thuốc',()=>{
  const start=circuit({modality:'cvvhd',dialysate:'1900',net:'100',hours:'24'});
  let p=change(choose(start,'cefiderocol'),{running:'yes',dialysate:'2000'});
  assert.equal(evaluate(crrt,p).rows[2][1],2000);
  p=change(choose(p,'cefepime'),{goal:'filter'});
  assert.equal(p.sc,undefined);
  assert.equal(number(p.sa),0.69);
  close(evaluate(crrt,p).rows[0][1],0.69*2100/60);
  p=change(p,{modality:'cvvhdf',preFlow:'0',postFlow:'1000'});
  assert.equal(number(p.sc),0.86);
  assert.equal(number(p.sa),0.78);
  close(evaluate(crrt,p).rows[0][1],(0.86*1100+0.78*2000)/60);
});

test('CRRT §4 · tự gán các hệ số có giá trị điểm đúng đơn vị, bỏ khoảng, CL ‡ và CL theo 1,73 m²',()=>{
  const table={
    meropenem:{sc:0.9,sa:0.9,outside:50,normal:200},
    imipenem:{normal:230,vdL:35},
    piperacillin:{sc:0.8,renalNormal:140},
    cefepime:{sc:0.86,sa:0.78},
    ceftazidime:{normal:168},
    ceftolozane:{sc:0.94,outside:10,vdL:73},
    vancomycin:{sc:0.7,sa:0.66,normal:68},
    daptomycin:{sc:0.13,vdKg:0.23},
    levofloxacin:{sa:0.76},
    ciprofloxacin:{sc:0.76,vdKg:1.25},
    ganciclovir:{normal:246,vdKg:0.64},
    levetiracetam:{sc:0.89,sa:0.9,outside:24.6,vdKg:0.56},
    fluconazole:{},acyclovir:{},custom:{}
  };
  let p=circuit(combined);
  for(const [drug,expected] of Object.entries(table)){
    p=choose(p,drug);
    p=change(p,{goal:'ratio',renal:'known',loading:'yes'});
    for(const key of ['sc','sa','outside','normal','renalNormal','fe','vdL','vdKg','daily','loadTarget','crcl']){
      if(key in expected)assert.equal(number(p[key]),expected[key],drug+' '+key);
      else assert.equal(p[key],undefined,drug+' '+key);
    }
    if(expected.vdL)assert.equal(p.vdUnit,'litre',drug);
    if(expected.vdKg)assert.equal(p.vdUnit,'kg',drug);
    if(drug==='meropenem')assert.equal(change(p,{renalBasis:'fe'}).fe,undefined);
  }
});

test('CRRT · SA giả định của meropenem phụ thuộc Qd và SC, tôn trọng SA nhập tay',()=>{
  const start=choose(circuit({...combined,dialysate:'2000'}),'meropenem');
  assert.equal(start.exampleSa,true);
  assert.equal(number(start.sa),0.9);
  for(const diff of [{dialysate:'2001'},{dialysate:''},{dialysate:'0'},{dialysate:'2.000'},
    {sc:'0,85'},{scSource:'binding'}]){
    const next=change(start,diff);
    assert.equal(next.sa,undefined);
    assert.ok(!next.exampleSa);
  }
  const measured=change(start,{sa:'0,81'});
  assert.ok(!measured.exampleSa);
  assert.equal(change(measured,{dialysate:'2100',sc:'0,8'}).sa,'0,81');
  const other=choose(start,'levetiracetam');
  assert.ok(!other.exampleSa);
  assert.equal(number(change(other,{dialysate:'2100'}).sa),0.9);
});

test('CRRT · sửa hay xóa hệ số không bị ghi đè khi thay đổi số giờ chạy',()=>{
  const p=change(choose(circuit(combined),'levetiracetam'),{goal:'auc',loading:'yes'});
  const edits={sc:'0',sa:'',outside:'0',vdKg:'0,62'};
  const next=change(change(p,edits),{hours:'18'});
  for(const [key,value] of Object.entries(edits))assert.equal(next[key],value,key);
  const switched=change(next,{vdUnit:'litre'});
  assert.equal(switched.vdKg,undefined);
  assert.equal(switched.vdL,undefined);
  assert.equal(switched.vdUnit,'litre');
});

test('CRRT · từ mô hình giản lược chỉ khôi phục dòng dịch sau khi chọn phương thức',()=>{
  const m=change(choose({},'model'),{flowMode:'parts',dilution:'post',replacement:'900',
    dialysate:'1200',net:'0',hours:'20'});
  const p=choose(m,'cefepime');
  assert.ok(!p.modality);
  assert.equal(p.dialysate,undefined);
  const combined=change(p,{modality:'cvvhdf',goal:'filter'});
  assert.equal(combined.preFlow,'0');
  assert.equal(combined.postFlow,'900');
  assert.equal(combined.dialysate,'1200');
  close(evaluate(crrt,combined).rows[0][1],(0.86*900+0.78*1200)/60*20/24);
  assert.equal(change(p,{modality:'cvvh'}).dialysate,undefined);
  const direct=change(m,{flowMode:'direct',effluent:'2100'});
  const specific=change(choose(direct,'cefepime'),{modality:'cvvhdf'});
  for(const key of ['dialysate','preFlow','postFlow','net'])assert.equal(specific[key],undefined);
});

test('CRRT · đổi thời gian chạy yêu cầu xác nhận lại tình trạng máy',()=>{
  const first=change(choose({},'cefiderocol'),{running:'yes'});
  const method=change(first,{modality:'cvvh'});
  assert.equal(method.running,'yes');
  assert.equal(change(method,{modality:'cvvhd'}).running,'');
  const p=change(choose(circuit(combined),'cefiderocol'),{running:'yes'});
  assert.equal(choose(p,'colistin').running,'yes');
  const changed=change(choose(p,'meropenem'),{hours:'12'});
  assert.equal(choose(changed,'colistin').running,'');
});
