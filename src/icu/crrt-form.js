import colistin from './colistin.js';
import pk from './pk.js';
import {evaluate} from './core.js';
import {estimateCrrt} from './crrt.js';
import {isVanco,usesFilter,usesUrine,vancomycinControls,vancomycinFilterFields,vancomycinExtras,vancomycinExample} from './vanco-fields.js';
import {vancomycinResult} from './vanco-crrt.js';

const poly=pk.find(c=>c.id==='polymyxin-dose');
export const options={
  vanco:'Vancomycin', colistin:'Colistin (CMS)', polymyxin:'Polymyxin B', model:'Thuốc khác'
};
const model=p=>p.drug==='model';
const machine=p=>model(p)||usesFilter(p);
const renalInput=p=>model(p)||usesUrine(p);
const components=p=>machine(p)&&p.flowMode==='parts';
const predilution=p=>machine(p)&&p.dilution==='pre';
const collection=p=>renalInput(p)&&p.renal==='collection';
const commonUnit=p=>collection(p)&&p.creatinineUnit==='mg';
const siUnit=p=>collection(p)&&p.creatinineUnit==='si';
const residual=p=>model(p)&&['known','collection'].includes(p.renal);
const fraction={min:0,max:1,placeholder:'0 đến 1'};
const rate={unit:'mL/giờ',min:0,show:components};
const fields=[
  {key:'drug',label:'thuốc hoặc cách tính',choices:options,initial:''},
  ...vancomycinControls,
  {key:'running',label:'Tình trạng CRRT',choices:{'':'Chọn tình trạng máy',yes:'Đang chạy liên tục',no:'Gián đoạn, đã ngừng hoặc đổi phương thức'},initial:'',wide:true,show:p=>p.drug==='colistin'},
  {key:'actual',label:'Cân nặng thực tế',unit:'kg',min:10,max:300,wide:true,show:p=>p.drug==='polymyxin'},

  {key:'flowMode',label:'Dịch thải khi máy chạy',choices:{direct:'Nhập tổng lưu lượng',parts:'Tính từ các dòng dịch'},wide:true,initial:'direct',show:machine,heading:'Máy CRRT'},
  {key:'effluent',label:'Tổng dịch thải',unit:'mL/giờ',show:p=>machine(p)&&p.flowMode==='direct'},
  {key:'dialysate',label:'Dịch thẩm tách',...rate},
  {key:'replacement',label:'Dịch thay thế',...rate},
  {key:'net',label:'Dịch rút ròng',...rate},
  {key:'hours',label:'Máy chạy trong 24 giờ',unit:'giờ',max:24,show:machine},
  {key:'dilution',label:'Pha loãng',choices:{'':'Chọn cách pha loãng',post:'Không tiền pha loãng',pre:'Có tiền pha loãng'},wide:true,initial:'',show:machine},
  {key:'blood',label:'Lưu lượng máu',unit:'mL/phút',show:predilution},
  {key:'hct',label:'Hematocrit',unit:'%',max:100,show:predilution},
  {key:'preFlow',label:'Dịch tiền pha loãng',unit:'mL/giờ',wide:true,show:predilution},
  ...vancomycinFilterFields,
  {key:'weight',label:'Cân nặng để tính liều lọc',unit:'kg',optional:true,wide:true,show:model},

  {key:'renal',label:'Cách xác định CrCl niệu',choices:{'':'Chọn dữ liệu hiện có',known:'Đã đo CrCl niệu',collection:'Tính từ mẫu nước tiểu',anuria:'Đã xác nhận vô niệu'},initial:'',wide:true,show:renalInput,heading:'Chức năng thận tồn dư'},
  {key:'crcl',label:'CrCl niệu đo được',unit:'mL/phút',min:0,wide:true,show:p=>renalInput(p)&&p.renal==='known'},
  {key:'volume',label:'Nước tiểu thu được',unit:'mL',show:collection},
  {key:'duration',label:'Thời gian thu',unit:'giờ',min:2,show:collection},
  {key:'creatinineUnit',label:'Đơn vị creatinin',wide:true,initial:'mg',show:collection,
    choices:{mg:'Máu và nước tiểu cùng đơn vị mg/dL',si:'Máu µmol/L và nước tiểu mmol/L'}},
  {key:'ucr',label:'Creatinin niệu',unit:'mg/dL',show:commonUnit},
  {key:'scr',label:'Creatinin máu',unit:'mg/dL',show:commonUnit},
  {key:'ucrSI',label:'Creatinin niệu',unit:'mmol/L',show:siUnit},
  {key:'scrSI',label:'Creatinin máu',unit:'µmol/L',show:siUnit},

  {key:'daily',label:'Tổng liều duy trì khi thận bình thường',unit:'mg/24 giờ',wide:true,show:model,heading:'Thông số của thuốc'},
  {key:'normal',label:'CL thuốc bình thường',unit:'mL/phút',show:model},
  {key:'outside',label:'CL ngoài thận',unit:'mL/phút',min:0,show:model},
  {key:'sc',label:'Hệ số sàng (Sc)',...fraction,show:p=>model(p)||(usesFilter(p)&&p.scMode==='direct')},
  {key:'fe',label:'Tỷ phần thải qua thận (fe)',...fraction,show:residual},
  {key:'normalCrcl',label:'CrCl tham chiếu khi thận bình thường',unit:'mL/phút',wide:true,show:residual},
  ...vancomycinExtras
];

// Synthetic inputs to illustrate the interface. No preset regimen for a named drug.
const example={drug:'model',flowMode:'direct',effluent:2100,hours:24,weight:80,dilution:'post',
  renal:'known',crcl:15,normalCrcl:120,daily:2400,normal:200,outside:50,sc:0.9,fe:0.7};
export function crrtExample(drug,values){
  if(drug==='vanco')return vancomycinExample(values);
  if(drug==='colistin')return {drug,running:'yes'};
  if(drug==='polymyxin')return {drug,actual:80};
  return example;
}
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:3,useGrouping:false});
const range=(low,high)=>fmt(low)+'–'+fmt(high);
function compute(p){
  // Normalize urinary and serum concentrations once before any CrCl calculation.
  if(siUnit(p))p={...p,ucr:p.ucrSI*1000,scr:p.scrSI};
  if(isVanco(p))return vancomycinResult(p);
  if(p.drug==='colistin'){
    if(p.running!=='yes')throw Error('Chỉ tra liều này khi CRRT chạy liên tục. Cần đánh giá lại theo phương thức và thời gian lọc thực tế.');
    const r=evaluate(colistin,{rrt:'crrt'});
    const [daily,miu,each,...load]=r.rows;
    return {caption:options.colistin,rows:[['Duy trì mỗi 12 giờ',each[1],each[2],2],daily,miu,...load],
      warnings:[...r.warnings,'Kiểm tra đơn vị trên lọ và xác nhận đã dùng liều nạp hay chưa.']};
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
  if(!model(p))throw Error('Chọn thuốc hoặc cách tính.');
  const m=estimateCrrt(p);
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
    details, warnings:m.warnings,
    caveat:'Tổng trong 24 giờ. Chưa xác định liều mỗi lần, khoảng cách liều hoặc thời gian truyền. Không áp dụng cho liều nạp.'};
}

export default {
  id:'crrt',section:'8.1–8.5',title:'Liều thuốc khi CRRT',
  keywords:'lọc máu liên tục CVVH CVVHD CVVHDF thanh thải Sc dịch thải ngừng máy liều lọc vancomycin vanco truyền liên tục ngắt quãng TDM AUC Css Matzke colistin CMS polymyxin B meropenem piperacillin',
  fields,example,compute,
  formulas:[
    'Tổng liều duy trì ước tính = tổng liều chuẩn trong 24 giờ × CL toàn phần / CL thuốc bình thường.',
    'CL toàn phần = CL ngoài thận + CL thận tồn dư + CL quả lọc trung bình. CL là độ thanh thải, tính bằng mL/phút.',
    'CL thận tồn dư ≈ fe × CL thuốc bình thường × CrCl niệu / CrCl tham chiếu. fe là tỷ phần thuốc thải nguyên dạng qua thận.',
    'CrCl niệu = creatinin niệu × thể tích nước tiểu / (creatinin máu × số phút thu). Hai nồng độ phải cùng đơn vị. Ứng dụng nhân mmol/L với 1000 để đổi sang µmol/L. Khi xác nhận vô niệu, phần thanh thải thận bằng 0.',
    'Dịch thải khi chạy = dịch thẩm tách + dịch thay thế + dịch rút ròng. Sc là tỷ số nồng độ thuốc trong dịch siêu lọc và huyết tương.',
    'CL quả lọc trung bình = Sc × dịch thải (mL/giờ) / 60 × hệ số pha loãng × số giờ chạy / 24.',
    'Nếu tiền pha loãng, hệ số = Qp / (Qp + dịch tiền pha loãng / 60), với Qp = lưu lượng máu × (1 − Hct / 100). Các trường hợp còn lại dùng hệ số 1.'
  ],
  notes:['Chỉ dùng mô hình khi có thông số phù hợp với thuốc và chỉ định. Dữ liệu minh họa không đại diện cho phác đồ của một thuốc cụ thể.',
    'Mô hình giả định lưu lượng khi chạy và các thành phần thanh thải khác không đổi. Sc có thể sai lệch khi giảm albumin hoặc màng lọc cũ. Khi đổi phương thức lọc cần đánh giá lại.']
};
