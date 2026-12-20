import {clearanceSteps} from './clearance-steps.js';
import {locale,presetValues} from '../i18n/locale.js';
import colistin from './colistin.js';
import pk from './pk.js';
import {activeValues,evaluate,visibleFields} from './core.js';
import {estimateCrrt} from './crrt.js';
import {machineInputs,machineSnapshot} from './crrt-session.js';
import {circuitReadings} from './crrt-flow.js';
import {doseReadings} from './crrt-dose.js';
import {crrtDrugs} from './crrt-drugs.js';
import {cefiderocolDose} from './crrt-cefiderocol.js';
import {isVanco,usesFilter,usesUrine,vancomycinControls,vancomycinFilterFields,vancomycinExtras,vancomycinExample} from './vanco-fields.js';
import {vancomycinResult} from './vanco-crrt.js';

const poly=pk.find(c=>c.id==='polymyxin-dose');
export const options={
  ...Object.fromEntries(Object.entries(crrtDrugs).map(([id,d])=>[id,d.name])),
  circuit:'Thông số máy và FF',vanco:'Vancomycin',custom:'Thuốc khác',model:'Mô hình giản lược theo SC'
};
const filterOnly=p=>crrtDrugs[p.drug]?.kind==='filter';
export const detailed=p=>p.drug==='custom'||crrtDrugs[p.drug]?.kind==='model'||filterOnly(p);
export const referenceOnly=p=>['lookup','tdm'].includes(crrtDrugs[p.drug]?.kind);
export const betaLactam=p=>['meropenem','imipenem','cefepime','ceftazidime','piperacillin','ceftolozane'].includes(p.drug);
const goals={'':'Chọn mục tiêu',css:'Liều duy trì theo Css · Truyền liên tục',auc:'Liều duy trì theo AUC 24 giờ',
  ratio:'Liều duy trì theo tỷ lệ thanh thải',frec:'Liều từ liều vô niệu và FrEC',clearance:'Chỉ tính thanh thải toàn phần',filter:'Chỉ tính thanh thải quả lọc'};
export function goalChoices(p){
  if(filterOnly(p))return {filter:goals.filter};
  const allowed={...goals};
  if(!betaLactam(p)&&p.drug!=='custom')delete allowed.css;
  if(betaLactam(p))delete allowed.auc;
  return allowed;
}
// Keep the single-SC model separate from the modality-specific equations.
const model=p=>p.drug==='model';
const machine=p=>model(p)||usesFilter(p);
const components=p=>machine(p)&&p.flowMode==='parts';
const predilution=p=>machine(p)&&p.dilution==='pre';
const withCircuit=p=>detailed(p)||p.drug==='circuit';
const specified=p=>withCircuit(p)||p.drug==='cefiderocol';
const convection=p=>specified(p)&&['cvvh','cvvhdf'].includes(p.modality);
const diffusion=p=>specified(p)&&['cvvhd','cvvhdf'].includes(p.modality);
const hasSA=p=>detailed(p)&&diffusion(p);
const hasSC=p=>detailed(p)&&(convection(p)||(hasSA(p)&&p.saSource==='sc'));
const total=p=>detailed(p)&&!filterOnly(p)&&!!p.goal&&p.goal!=='filter';
const withRenal=p=>model(p)||total(p);
const renalInput=p=>withRenal(p)||usesUrine(p);
const collection=p=>renalInput(p)&&p.renal==='collection';
const commonUnit=p=>collection(p)&&p.creatinineUnit==='mg';
const siUnit=p=>collection(p)&&p.creatinineUnit==='si';
const matzke=p=>p.drug==='vancomycin'&&p.vancoCl==='matzke';
const urineMethods={'':'Chọn dữ liệu hiện có',anuria:'Đã xác nhận vô niệu',known:'Đã đo CrCl niệu',collection:'Tính từ mẫu nước tiểu'};
const renalMethods={...urineMethods,drug:'Đã biết CL thận tồn dư của thuốc'};
export const renalChoices=p=>total(p)&&!matzke(p)?renalMethods:urineMethods;
const residual=p=>withRenal(p)&&!matzke(p)&&['known','collection'].includes(p.renal);
const maintenance=p=>total(p)&&p.goal!=='clearance';
const loading=p=>maintenance(p)&&p.loading==='yes';
export const normalRequired=p=>model(p)||p.goal==='ratio'||(residual(p)&&p.renalBasis==='fe');
const fraction={min:0,max:1,placeholder:'0 đến 1'};
const rate={unit:'mL/giờ',min:0,integer:true,noGrouping:true};
const fields=[
  {key:'drug',label:'thuốc hoặc cách tính',choices:options,initial:''},
  {key:'running',label:'Tình trạng CRRT',choices:{'':'Chọn tình trạng máy',yes:'Đang chạy liên tục',no:'Gián đoạn, đã ngừng hoặc đổi phương thức'},initial:'',wide:true,show:p=>['colistin','cefiderocol'].includes(p.drug)},
  {key:'actual',label:'Cân nặng thực tế',unit:'kg',min:10,max:300,wide:true,show:p=>p.drug==='polymyxin'},
  {key:'goal',label:'Mục tiêu tính',choices:goals,initial:'',wide:true,show:p=>detailed(p)&&!filterOnly(p)},
  // The dedicated TDM form measures Css. In the general model Css is a target.
  // Both forms reset when switching modes and only one field may be active.
  ...vancomycinControls.map(f=>f.key==='css'?{...f,label:'Nồng độ ổn định (Css)',show:p=>f.show(p)||(total(p)&&p.goal==='css')}:f),
  {key:'auc',label:'AUC toàn phần đích trong 24 giờ',unit:'mg·giờ/L',noGrouping:true,wide:true,show:p=>total(p)&&p.goal==='auc'},
  {key:'anuricDose',label:'Liều duy trì khi vô niệu, chưa lọc',unit:'mg/24 giờ',noGrouping:true,wide:true,show:p=>total(p)&&p.goal==='frec'},

  {key:'modality',label:'Phương thức lọc',choices:{'':'Chọn phương thức',cvvh:'CVVH · Đối lưu',cvvhd:'CVVHD · Khuếch tán',cvvhdf:'CVVHDF · Kết hợp'},initial:'',wide:true,show:specified,heading:'Máy CRRT'},
  {key:'flowMode',label:'Dịch thải khi máy chạy',choices:{direct:'Nhập tổng lưu lượng',parts:'Tính từ các dòng dịch'},wide:true,initial:'direct',show:machine,heading:'Máy CRRT'},
  {key:'effluent',label:'Tổng dịch thải',...rate,min:1,show:p=>machine(p)&&p.flowMode==='direct'},
  {key:'dilution',label:'Pha loãng',choices:{'':'Chọn cách pha loãng',post:'Không tiền pha loãng',pre:'Có tiền pha loãng'},wide:true,initial:'',show:machine},
  {key:'blood',label:'Lưu lượng máu Qb',unit:'mL/phút',optional:true,show:p=>withCircuit(p)||predilution(p)},
  {key:'hct',label:'Tỷ lệ thể tích hồng cầu (Hct)',unit:'%',max:100,placeholder:'Ví dụ 30',optional:true,show:p=>withCircuit(p)||predilution(p)},
  {key:'replacement',label:'Tổng dịch thay thế',...rate,show:components},
  {key:'preFlow',label:'Bù trước màng',...rate,show:p=>convection(p)||predilution(p)},
  {key:'postFlow',label:'Bù sau màng',...rate,show:convection},
  {key:'dialysate',label:'Thẩm tách Qd',...rate,show:p=>diffusion(p)||components(p)},
  {key:'net',label:'Rút ròng Qnet',...rate,show:p=>components(p)||convection(p)||(withCircuit(p)&&diffusion(p))},
  {key:'hours',label:'Giờ chạy trong 24 giờ',unit:'giờ',max:24,show:p=>(machine(p)&&!(isVanco(p)&&p.vStage==='stop'))||withCircuit(p)},
  ...vancomycinFilterFields,
  {key:'weight',label:'Cân nặng thực tế',unit:'kg',min:10,max:300,optional:true,show:p=>model(p)||withCircuit(p)},
  {key:'circuitSc',label:'Hệ số sàng SC',...fraction,wide:true,optional:true,show:p=>p.drug==='circuit'&&convection(p)},

  {key:'renal',label:'Dữ liệu chức năng thận',choices:renalMethods,initial:'',wide:true,show:renalInput,heading:'Chức năng thận tồn dư'},
  {key:'residual',label:'CL thận tồn dư của thuốc (không phải CrCl)',unit:'mL/phút',min:0,wide:true,show:p=>total(p)&&!matzke(p)&&p.renal==='drug'},
  {key:'crcl',label:'CrCl niệu đo được',unit:'mL/phút',min:0,wide:true,show:p=>renalInput(p)&&p.renal==='known'},
  {key:'volume',label:'Nước tiểu thu được',unit:'mL',noGrouping:true,show:collection},
  {key:'duration',label:'Thời gian thu',unit:'giờ',min:2,show:collection},
  {key:'creatinineUnit',label:'Đơn vị creatinin',wide:true,initial:'mg',show:collection,
    choices:{mg:'Máu và nước tiểu cùng đơn vị mg/dL',si:'Máu µmol/L và nước tiểu mmol/L'}},
  {key:'ucr',label:'Creatinin niệu',unit:'mg/dL',show:commonUnit},
  {key:'scr',label:'Creatinin máu',unit:'mg/dL',show:commonUnit},
  {key:'ucrSI',label:'Creatinin niệu',unit:'mmol/L',show:siUnit},
  {key:'scrSI',label:'Creatinin máu',unit:'µmol/L',noGrouping:true,show:siUnit},

  {key:'daily',label:'Tổng liều duy trì khi thận bình thường',unit:'mg/24 giờ',noGrouping:true,wide:true,show:p=>model(p)||(total(p)&&p.goal==='ratio')},
  {key:'saSource',label:'Hệ số bão hòa (SA)',choices:{input:'Nhập SA',sc:'Thiếu SA · Giả định SA = SC khi Qd ≤ 2000 mL/giờ'},initial:'input',show:hasSA,wide:true},
  {key:'sa',label:'Hệ số bão hòa SA',...fraction,show:p=>hasSA(p)&&p.saSource==='input'},
  {key:'scSource',label:'Hệ số sàng (SC)',choices:{input:'Nhập SC',binding:'Thiếu SC · Ước tính từ tỷ lệ gắn protein'},initial:'input',show:hasSC,wide:true},
  {key:'binding',label:'Tỷ lệ gắn protein',unit:'%',min:0,max:100,wide:true,show:p=>hasSC(p)&&p.scSource==='binding'},
  {key:'sc',label:'Hệ số sàng SC',...fraction,show:p=>model(p)||(usesFilter(p)&&p.scMode==='direct')||(hasSC(p)&&p.scSource==='input')},
  {key:'vancoCl',label:'CL ngoài quả lọc của vancomycin',wide:true,initial:'',show:p=>total(p)&&p.drug==='vancomycin',
    choices:{'':'Chọn cách tính',matzke:'Matzke 1984 · 3,66 + 0,689 × CrCl niệu',manual:'Nhập riêng CL ngoài thận và phần thận'}},
  {key:'outside',label:'CL ngoài thận',unit:'mL/phút',min:0,show:p=>withRenal(p)&&!matzke(p)},
  {key:'renalBasis',label:'CL thận của thuốc khi thận bình thường',initial:'cl',wide:true,show:p=>detailed(p)&&residual(p),
    choices:{cl:'Nhập CL thận bình thường',fe:'Tính từ fe × CL bình thường'}},
  {key:'renalNormal',label:'CL thận bình thường',unit:'mL/phút',min:0,show:p=>detailed(p)&&residual(p)&&p.renalBasis==='cl'},
  {key:'fe',label:'Tỷ phần thải qua thận (fe)',...fraction,show:p=>residual(p)&&(model(p)||p.renalBasis==='fe')},
  {key:'normal',label:'CL toàn phần bình thường',unit:'mL/phút',optional:true,show:withRenal},
  {key:'normalCrcl',label:'CrCl tham chiếu khi thận bình thường',unit:'mL/phút',wide:true,show:p=>model(p)&&residual(p)},
  {key:'loading',label:'Ước tính thêm liều nạp',choices:{no:'Không tính',yes:'Tính theo nồng độ đích và Vd'},wide:true,initial:'no',show:maintenance,heading:'Liều nạp'},
  {key:'loadTarget',label:'Nồng độ đích cho liều nạp',unit:'mg/L',wide:true,show:loading},
  {key:'vdUnit',label:'Đơn vị thể tích phân bố',choices:{'':'Chọn đơn vị',kg:'L/kg',litre:'L'},wide:true,initial:'',show:loading},
  {key:'vdKg',label:'Thể tích phân bố (Vd)',unit:'L/kg',wide:true,show:p=>loading(p)&&p.vdUnit==='kg'},
  {key:'vdL',label:'Thể tích phân bố (Vd)',unit:'L',wide:true,show:p=>loading(p)&&p.vdUnit==='litre'},
  ...vancomycinExtras
];

// UI only. evaluate() still requires each visible coefficient explicitly.
const referenceSc=p=>usesFilter(p)&&p.scMode==='direct'?crrtDrugs.vancomycin.pk.scValue:
  hasSC(p)&&p.scSource==='input'&&crrtDrugs[p.drug]?.pk?.scValue;
const decimal=value=>Number(String(value).replace(',','.'));
function validExampleSA(p){
  // §7 gives meropenem SA = SC at the example flow. Do not carry that
  // estimate over to a different SC or beyond the stated Qd limit.
  return p.drug==='meropenem'&&p.scSource!=='binding'&&
    (p.modality==='cvvhd'||decimal(p.sc)===decimal(crrtDrugs.meropenem.pk.scValue))&&
    /^\d+$/.test(String(p.dialysate).trim())&&Number(p.dialysate)>0&&Number(p.dialysate)<=2000;
}
// §4 point estimates only. Keep ranges, indexed values, ‡ and individual
// case observations out of the defaults. Vd units belong to the source value.
const points={
  meropenem:{outside:50,normal:200},
  imipenem:{normal:230,vdL:35},piperacillin:{renalNormal:140},
  ceftazidime:{normal:168},ceftolozane:{outside:10,vdL:73},
  vancomycin:{sa:0.66,normal:68},levofloxacin:{sa:0.76},
  daptomycin:{vdKg:0.23},ciprofloxacin:{vdKg:1.25},
  ganciclovir:{normal:246,vdKg:0.64},
  levetiracetam:{sa:0.9,outside:24.6,vdKg:0.56}
};
export function suggestedValues(p){
  const data={...points[p.drug]};
  if(p.drug==='cefepime')data.sa=p.modality==='cvvhd'?0.69:0.78;
  const point=referenceSc(p);
  if(point)data.sc=point;
  if(p.drug==='meropenem'){
    // §7 is one worked example. Its renal parameters require explicit opt-in.
    Object.assign(data,{renalNormal:140,fe:0.7});
    if(validExampleSA({...p,sc:p.sc??point}))data.sa=point||crrtDrugs.meropenem.pk.scValue;
  }
  return Object.fromEntries(visibleFields({fields},p)
    .filter(f=>data[f.key]!=null&&(p[f.key]==null||p[f.key]===''))
    .map(f=>[f.key,String(data[f.key]).replace('.',',')]));
}

export function updateCrrtInputs(previous,diff){
  const switching='drug' in diff;
  const stage=isVanco(previous)&&('vStage' in diff||'vMode' in diff);
  const branch=stage||'stopSource' in diff;
  const drug=switching?diff.drug:previous.drug;
  let next;
  if(switching||branch){
    const m=machineSnapshot(activeValues({fields},previous));
    const base=switching?{drug}:stage?{drug,vMode:previous.vMode,vStage:previous.vStage}:previous;
    next={...base,...machineInputs(m,drug),...diff};
    if(m.modality||m.flowMode)next.reuseMachine=true;
  }else next={...previous,...diff};
  if('modality' in diff&&diff.modality&&!previous.modality&&previous.machine){
    // The single-SC form has no modality selector. Restore only compatible
    // streams after the user explicitly identifies the method.
    next={...machineInputs(previous.machine,drug),...next};
  }
  if(['hours','modality','flowMode'].some(k=>k in diff&&previous[k]&&diff[k]!==previous[k])&&
    previous.machine?.running&&!('running' in diff)){
    next.machine={...next.machine};
    delete next.machine.running;
    if('running' in next)next.running='';
  }
  if(next.renal==='drug'&&!renalChoices(next).drug)delete next.renal;
  if('modality' in diff&&diff.modality!==previous.modality){
    // SA may differ between CVVHD and CVVHDF even for the same drug.
    delete next.sa;
    next.saSource='input';
    delete next.exampleSa;
  }
  const point=points[drug];
  if(next.loading==='yes'&&previous.loading!=='yes'&&!('vdUnit' in diff)){
    if(point?.vdKg)next.vdUnit='kg';
    if(point?.vdL)next.vdUnit='litre';
  }
  const p=activeValues({fields},next);
  if(filterOnly(p))p.goal='filter';
  p.machine=machineSnapshot(p,diff);
  if('sa' in diff&&!diff.exampleSa)delete p.exampleSa;
  if(p.exampleSa&&(p.sa==null||!validExampleSA(p))){
    delete p.sa;
    delete p.exampleSa;
  }
  const filled=(p.filled||[]).filter(k=>p[k]!=null&&!(k in diff));
  const offered=presetValues(suggestedValues(p));
  for(const [key,value] of Object.entries(offered)){
    // Preserve explicit edits, including zero and a deliberately cleared input.
    if(p[key]!=null||drug==='meropenem'&&['renalNormal','fe'].includes(key))continue;
    p[key]=value;
    filled.push(key);
    if(key==='sa'&&drug==='meropenem')p.exampleSa=true;
  }
  p.filled=filled;
  if(filled.includes('sc'))p.tableSc=true;
  else delete p.tableSc;
  return p;
}

// Synthetic inputs to illustrate the interface. No preset regimen for a named drug.
const example={drug:'model',flowMode:'direct',effluent:2100,hours:24,weight:80,dilution:'post',
  renal:'known',crcl:15,normalCrcl:120,daily:2400,normal:200,outside:50,sc:0.9,fe:0.7};
// Worked example, §7. No pre-filled prescriptions or targets on drug selection.
export const meropenemExample={drug:'meropenem',modality:'cvvhdf',goal:'css',css:8,weight:80,
  blood:180,hct:30,preFlow:1000,postFlow:0,dialysate:1000,net:100,hours:24,
  renal:'known',crcl:15.6,renalBasis:'fe',fe:0.7,normal:200,outside:50,sc:0.9,sa:0.9,exampleSa:true};
export function crrtExample(drug,values){
  // Merged book §4.2: 1.75 L/h at 70 kg, no pre-dilution.
  if(drug==='daptomycin')return {drug,goal:'filter',modality:'cvvh',blood:200,hct:30,
    preFlow:0,postFlow:1750,net:0,hours:24,weight:70,sc:0.13};
  // §2.5 illustrates the convective component only.
  if(drug==='circuit')return {drug,modality:'cvvh',blood:180,hct:30,preFlow:1000,postFlow:0,net:100,circuitSc:0.9,hours:24};
  if(drug==='vanco')return vancomycinExample(values);
  if(drug==='colistin')return {drug,running:'yes'};
  if(drug==='polymyxin')return {drug,actual:80};
  if(drug==='cefiderocol')return {drug,running:'yes',modality:'cvvhdf',preFlow:1000,postFlow:0,dialysate:1000,net:100};
  if(drug==='model')return example;
  if(!drug||drug==='meropenem')return meropenemExample;
  return null;
}
const fmt=n=>n.toLocaleString(locale(),{maximumFractionDigits:3,useGrouping:false});
const range=(low,high)=>fmt(low)+'–'+fmt(high);
function compute(p){
  if(p.drug==='circuit')return circuitReadings(p);
  if(p.drug==='colistin'){
    if(p.running!=='yes')throw Error('Chỉ tra liều này khi CRRT chạy liên tục. Cần đánh giá lại theo phương thức và thời gian lọc thực tế.');
    const r=evaluate(colistin,{rrt:'crrt'});
    const [daily,miu,each,...load]=r.rows;
    return {caption:options.colistin,rows:[['Duy trì mỗi 12 giờ',each[1],each[2],2],daily,miu,...load],
      warnings:[...r.warnings,'Liều nạp tối đa 9 triệu đơn vị (300 mg CBA). Kiểm tra đơn vị trên lọ và xác nhận đã dùng liều nạp hay chưa.']};
  }
  if(p.drug==='polymyxin'){
    const r=evaluate(poly,{source:'consensus',weight:p.actual});
    const [loadLow,loadHigh,low,high]=r.rows.map(row=>row[1]);
    return {caption:options.polymyxin,rows:[
      ['Duy trì mỗi 12 giờ',range(low,high),'mg'],
      ['Tổng duy trì',range(2*low,2*high),'mg/24 giờ'],
      ['Liều nạp',range(loadLow,loadHigh),'mg'],
      ['Thời gian truyền','1 giờ']
    ],warnings:r.warnings};
  }
  if(p.drug==='cefiderocol')return cefiderocolDose(p);
  if(referenceOnly(p))throw Error('Chỉ tra cứu liều công bố và theo dõi nồng độ với thuốc này.');
  if(filterOnly(p))return doseReadings({...p,goal:'filter'},options[p.drug]);
  if(p.renal==='drug'&&!renalChoices(p).drug)throw Error('Chọn dữ liệu CrCl niệu cho phương pháp này. Không cộng CL thận tồn dư hai lần.');
  if(normalRequired(p)&&p.normal==null)throw Error('Nhập CL toàn phần bình thường của thuốc để tính tỷ lệ hoặc phần thận.');
  // The urine and serum concentrations must be in the same units for the ratio.
  if(siUnit(p))p={...p,ucr:p.ucrSI*1000,scr:p.scrSI};
  if(isVanco(p))return vancomycinResult(p);
  if(detailed(p)){
    if(!goalChoices(p)[p.goal])throw Error('Chọn mục tiêu tính phù hợp với thuốc.');
    return doseReadings(p,options[p.drug]);
  }
  if(!model(p))throw Error('Chọn thuốc hoặc cách tính.');
  const m=estimateCrrt(p);
  m.warnings.push('Mô hình giản lược dùng chung SC cho toàn bộ dịch thải. Khi biết phương thức, ưu tiên tính riêng phần đối lưu và khuếch tán.');
  const details=[
    ['Liều chuẩn đã nhập',p.daily,'mg/24 giờ',2],
    ['Tỷ lệ so với liều chuẩn',m.ratio*100,'%',2],
    ['CrCl niệu',m.crcl,'mL/phút',3],
    ['Dịch thải khi chạy',m.flow,'mL/giờ',1],
    ['Thời gian ngừng máy',m.downtime,'giờ',2],
    ['Dịch thải trung bình',m.meanFlow,'mL/giờ',1],
    ...(m.intensity!=null?[['Liều lọc trung bình',m.intensity,'mL/kg/giờ',2]]:[]),
    ...(p.dilution==='pre'?[['Hệ số tiền pha loãng',m.factor,'',4]]:[]),
    ['CL quả lọc khi chạy',m.onFilter,'mL/phút',2],
    ['CL quả lọc trung bình',m.membrane,'mL/phút',2],
    ['CL thận tồn dư',m.residual,'mL/phút',2],
    ['CL ngoài thận',p.outside,'mL/phút',2],
    ['CL toàn phần',m.total,'mL/phút',2]
  ];
  return {caption:'Mô phỏng theo độ thanh thải',rows:[['Tổng liều duy trì ước tính',m.dose24,'mg/24 giờ',2]],
    details, clearance:clearanceSteps(p,m), warnings:m.warnings,
    caveat:'Tổng trong 24 giờ. Chưa xác định liều mỗi lần, khoảng cách liều hoặc thời gian truyền. Không áp dụng cho liều nạp.'};
}

export default {
  id:'crrt',section:'8.1–8.5',title:'Liều thuốc khi CRRT',
  keywords:'lọc máu liên tục CVVH CVVHD CVVHDF thanh thải SC SA dịch thải ngừng máy liều lọc phân suất lọc FF FrEC vô niệu cô đặc Qb Qp Qd Quf Qnet Qeff Qr Hct hematocrit thể tích hồng cầu đối lưu khuếch tán bù trước màng bù sau màng tiền pha loãng thông số máy bảng hệ số liều công bố AUC Css truyền liên tục ngắt quãng TDM Matzke SMARRT '+
    Object.values(crrtDrugs).map(d=>d.name+' '+(d.aliases||'')).join(' '),
  fields,example,compute,
  formulas:[
    'Tổng liều duy trì ước tính = tổng liều chuẩn trong 24 giờ × CL toàn phần / CL thuốc bình thường.',
    'CL toàn phần = CL ngoài thận + CL thận tồn dư + CL quả lọc trung bình. CL là độ thanh thải, tính bằng mL/phút.',
    'CL thận tồn dư ≈ fe × CL thuốc bình thường × CrCl niệu / CrCl tham chiếu. fe là tỷ phần thuốc thải nguyên dạng qua thận.',
    'CrCl niệu = creatinin niệu × thể tích nước tiểu / (creatinin máu × số phút thu). Hai nồng độ phải cùng đơn vị. Ứng dụng nhân mmol/L với 1000 để đổi sang µmol/L. Khi xác nhận vô niệu, phần thanh thải thận bằng 0.',
    'Dịch thải khi chạy = dịch thẩm tách + dịch thay thế + dịch rút ròng. Sc là tỷ số nồng độ thuốc trong dịch siêu lọc và huyết tương.',
    'Khi chỉ biết tổng dịch thải, CL quả lọc trung bình ≈ Sc × dịch thải (mL/giờ) / 60 × hệ số pha loãng × số giờ chạy / 24.',
    'Khi có các dòng dịch, CL quả lọc = [Sc × (dịch thay thế + rút ròng) × hệ số pha loãng + SA × Qd] / 60 × giờ chạy / 24. Bản gộp mục 4.2 và 25. Ở đây SA được ước tính bằng Sc khi Qd ≤ 2000 mL/giờ.',
    'Nếu tiền pha loãng, hệ số = Qp / (Qp + dịch tiền pha loãng / 60), với Qp = lưu lượng máu × (1 − Hct / 100). Các trường hợp còn lại dùng hệ số 1.'
  ],
  notes:['Chỉ dùng mô hình khi có thông số phù hợp với thuốc và chỉ định. Dữ liệu minh họa không đại diện cho phác đồ của một thuốc cụ thể.',
    'Mô hình giả định lưu lượng khi chạy và các thành phần thanh thải khác không đổi. Sc có thể sai lệch khi giảm albumin hoặc màng lọc cũ. Khi đổi phương thức lọc cần đánh giá lại.']
};
