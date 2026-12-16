// Sổ tay ICU, mục 1–2. Giữ nguyên các hệ số làm tròn của tài liệu ở mục 2.2.
// Mục Tính CrCl và colistin dùng chung các hệ số này. TDM có mô hình riêng.
import {atCutoff,digitsNear} from './precision.js';

const age = {key:'age', label:'Tuổi', unit:'tuổi', min:18, max:120, integer:true};
const sex = {key:'sex', label:'Giới tính', initial:'', choices:{'':'Chọn giới tính', M:'Nam', F:'Nữ'}};
const height = {key:'height', label:'Chiều cao', unit:'cm', min:100, max:230};
const weight = {key:'weight', label:'Cân nặng thực', unit:'kg', min:10, max:300};
const unit = {key:'unit', label:'Đơn vị creatinin', choices:{mg:'mg/dL', umol:'µmol/L'}, initial:'mg', wide:true};
// Guardrails from the main CrCl input form, not diagnostic or dose cutoffs.
export const cgLimits = {mg:{min:0.1,max:25},si:{min:8.84,max:2210}};
const example = {age:60, sex:'M', height:165, weight:80, unit:'mg', scr:1.4};
const perMinute = 'mL/phút';
// Preserve the side of the dose cutoffs used by Hartford and the CMS table.
// Use the same rendering in the main tab, history and ICU calculators.
export function crclRow(label,value) {
  const next=[5,10,20,30,40,50,60,70,80,90].find(limit=>value<limit)??Infinity;
  const digits=Number.isFinite(next)?Math.min(4,digitsNear(value,1,next)):1;
  return [label,value,perMinute,digits,[next,Infinity]];
}
const normalized = 'mL/phút/1,73 m²';
const bsa = p => Math.sqrt(p.weight * p.height / 3600);
const bsaFormula = 'BSA (Mosteller) = √(chiều cao tính bằng cm × cân nặng tính bằng kg / 3600).';
const ibwFormula = 'IBW (Devine) = 50 ở nam hoặc 45,5 ở nữ, cộng 0,91 × (chiều cao tính bằng cm − 152,4).';
const adjFormula = 'AdjBW = IBW + 0,4 × (cân nặng thực − IBW).';
const bmiFormula = 'BMI = cân nặng tính bằng kg / (chiều cao tính bằng m)².';
const selection = 'BMI <18,5 dùng cân nặng thực. Từ 18,5 đến dưới 25 dùng IBW. Từ 25 trở lên dùng AdjBW.';
const limits = 'Các ước tính dựa trên creatinin có thể sai lệch nhiều khi khối cơ bất thường. Cân nhắc CrCl niệu hoặc phương trình có cystatin C.';
const postFilter = 'Trong những ngày đầu sau ngừng CRRT, creatinin có thể còn thấp do lọc máu. Tránh dùng Cockcroft–Gault hoặc eGFR tĩnh trong giai đoạn này.';

// Separate numeric fields prevent reinterpreting an existing value after a unit change.
function creatinine(key, label, options={}) {
  return [
    {key, label, unit:'mg/dL', show:p=>p.unit==='mg', ...options},
    // SCr can legitimately have three decimal places after conversion. Only
    // block a thousands separator within the supported range of serum values.
    {key:key+'SI', label, unit:'µmol/L', noGrouping:true, groupingMax:key==='urine'?undefined:cgLimits.si.max,
      show:p=>p.unit==='umol', ...options}
  ];
}
const mgdl = (p,key='scr') => p.unit==='mg' ? p[key] : p[key+'SI']/88.4;
const serum = creatinine('scr','Creatinin máu');
const paired = [
  ...creatinine('first','Creatinin lần 1'),
  ...creatinine('second','Creatinin lần 2')
];
const bmiLimits=[18.5,25,40];
export const bmiBounds = bmi=>[bmiLimits.find(limit=>bmi<limit)??Infinity,Infinity];
export function devine({sex,height}){
  const ideal=(sex==='M'?50:45.5)+0.91*(height-152.4);
  if(ideal<=0) throw new Error('IBW không dương. Kiểm tra chiều cao và phạm vi áp dụng của Devine.');
  const warnings=[];
  if(height<152.4) warnings.push('Chiều cao dưới 152,4 cm. Kiểm tra lại tính phù hợp của IBW theo Devine.');
  return {ideal,warnings};
}
export function bodySize(p) {
  const male = p.sex==='M';
  const bmi = bmiLimits.reduce((x,limit)=>atCutoff(x,limit),p.weight*10000/(p.height*p.height));
  const {ideal,warnings}=devine(p);
  const adjusted = ideal+0.4*(p.weight-ideal);
  const lean = 9270*p.weight/(male?6680+216*bmi:8780+244*bmi);
  const [selected,kind] = bmi<18.5?[p.weight,'TBW']:bmi<25?[ideal,'IBW']:[adjusted,'AdjBW'];
  if(bmi>=40) warnings.push('Ở BMI ≥40, sổ tay nêu khối nạc (LBW) như một phương án thay thế. Kiểm tra cách chọn cân nặng cho từng thuốc.');
  return {bmi, ideal, adjusted, lean, selected, kind, warnings};
}
// Pass the measured SCr in the selected unit. SI coefficients are rounded in §2.2.
export function cockcroftGault({age,sex,weight,scr,si}) {
  const k=si ? (sex==='F'?1.04:1.23) : (sex==='F'?0.85:1);
  return {k,value:(140-age)*weight*k/(si?scr:72*scr)};
}
const ckd = p => {
  const female = p.sex==='F';
  const ratio = mgdl(p)/(female?0.7:0.9);
  return 142 * Math.min(ratio,1)**(female?-0.241:-0.302) * Math.max(ratio,1)**-1.2 *
    0.9938**p.age * (female?1.012:1);
};
const kineticWarning = 'Kết quả không dương theo mô hình. Kiểm tra thời điểm, đơn vị và giả định của phép tính. Không dùng giá trị này để chỉnh liều.';

export default [
  {
    id:'body-size', group:'renal', section:'1', title:'Cân nặng, BMI và diện tích da',
    keywords:'IBW AdjBW cân nặng lý tưởng hiệu chỉnh TBW LBW khối nạc BSA Devine Janmahasatian Mosteller',
    fields:[{...sex,wide:true},height,weight],
    example:{sex:'M',height:165,weight:80},
    compute:p=>{
      const {bmi,ideal,adjusted,lean,selected,kind,warnings}=bodySize(p);
      return {rows:[
        ['BMI',bmi,'kg/m²',1,bmiBounds(bmi)],['Diện tích da (BSA)',bsa(p),'m²',2],
        ['Cân nặng thực (TBW)',p.weight,'kg',1],['Cân nặng lý tưởng (IBW)',ideal,'kg',1],
        ['Cân nặng hiệu chỉnh (AdjBW)',adjusted,'kg',1],['Khối nạc (LBW)',lean,'kg',1],
        ['Tỷ lệ TBW / IBW',100*p.weight/ideal,'%',1],['Cân nặng theo BMI cho CG ('+kind+')',selected,'kg',1]
      ],warnings};
    },
    formulas:[bmiFormula,bsaFormula,ibwFormula,adjFormula,
      'LBW (Janmahasatian) ở nam = 9270 × TBW / (6680 + 216 × BMI).',
      'LBW ở nữ = 9270 × TBW / (8780 + 244 × BMI).'],
    notes:[selection,'Hệ số hiệu chỉnh trong sổ tay là 0,4. Các thuốc và mô hình khác có thể dùng quy tắc riêng.']
  },
  {
    id:'cg-bmi', group:'renal', section:'2.2', title:'Cockcroft–Gault theo BMI',
    keywords:'CG CrCl thanh thải creatinin cân nặng IBW AdjBW TBW',
    fields:[age,sex,height,weight,unit,...serum.map(f=>({...f,...cgLimits[f.key==='scr'?'mg':'si']}))],
    example,
    compute:p=>{
      const {bmi,selected,kind,warnings}=bodySize(p);
      const si=p.unit==='umol';
      const {value}=cockcroftGault({age:p.age,sex:p.sex,weight:selected,scr:si?p.scrSI:p.scr,si});
      return {rows:[crclRow('CrCl theo sổ tay',value),['Cân nặng tính ('+kind+')',selected,'kg',2],['BMI',bmi,'kg/m²',2,bmiBounds(bmi)]],warnings};
    },
    formulas:['Với SCr tính bằng mg/dL, CrCl = (140 − tuổi) × cân nặng / (72 × SCr). Nhân thêm 0,85 nếu là nữ.',
      'Với SCr tính bằng µmol/L, CrCl = (140 − tuổi) × cân nặng × F / SCr. F bằng 1,23 ở nam và 1,04 ở nữ.',
      bmiFormula,ibwFormula,adjFormula],
    notes:[selection,'Chọn theo BMI chưa làm tròn. Hệ số 1,23 và 1,04 đã làm tròn nên CrCl có thể chênh nhẹ khi đổi đơn vị creatinin.',
      'Dùng ở người lớn có creatinin ổn định với thuốc có ngưỡng chỉnh liều theo Cockcroft–Gault. Không làm tròn creatinin thấp lên 1 mg/dL ở người cao tuổi.',postFilter,limits]
  },
  {
    id:'ckd-epi-2021', group:'renal', section:'2.3', title:'CKD-EPI 2021 và eGFR tuyệt đối',
    keywords:'lọc cầu thận eGFR creatinin SCr BSA diện tích da chuẩn hóa',
    fields:[
      {key:'method',label:'Dữ liệu đầu vào',choices:{calc:'Tính từ creatinin máu',known:'Đã có eGFR chuẩn hóa'},initial:'calc',wide:true},
      ...[age,sex,unit,...serum].map(f=>({...f,show:p=>p.method==='calc'&&(!f.show||f.show(p))})),
      {key:'indexed',label:'eGFR chuẩn hóa',unit:normalized,wide:true,show:p=>p.method==='known'},
      {key:'surface',label:'Diện tích da',choices:{measure:'Từ chiều cao và cân nặng',input:'Đã có BSA',skip:'Chỉ tính eGFR chuẩn hóa'},initial:'measure',wide:true},
      ...[height,weight].map(f=>({...f,show:p=>p.surface==='measure'})),
      {key:'bsa',label:'BSA',unit:'m²',show:p=>p.surface==='input'}
    ],
    example:{...example,method:'calc',surface:'measure'},
    compute:p=>{
      if(p.method==='known'&&p.surface==='skip') throw new Error('Chọn cách nhập diện tích da để quy đổi eGFR đã có.');
      const egfr=p.method==='known'?p.indexed:ckd(p);
      const rows=[['eGFR chuẩn hóa',egfr,normalized,1]];
      if(p.surface!=='skip'){
        const area=p.surface==='measure'?bsa(p):p.bsa;
        rows.unshift(['eGFR tuyệt đối',egfr*area/1.73,perMinute,1]);
        rows.push(['Diện tích da (BSA)',area,'m²',2]);
      }
      return {rows};
    },
    formulas:['eGFR = 142 × min(SCr/κ, 1)^α × max(SCr/κ, 1)^(−1,200) × 0,9938^tuổi. Nhân thêm 1,012 nếu là nữ.',
      'Ở nữ κ = 0,7 và α = −0,241. Ở nam κ = 0,9 và α = −0,302. SCr tính bằng mg/dL, quy đổi từ µmol/L bằng cách chia 88,4.',
      bsaFormula,'eGFR tuyệt đối = eGFR chuẩn hóa × BSA / 1,73.'],
    notes:['Dùng khi creatinin ổn định. Kiểm tra chỉ số chức năng thận mà hướng dẫn từng thuốc yêu cầu. Phương trình này không dùng hệ số chủng tộc.',limits,postFilter]
  },
  {
    id:'urine-crcl', group:'renal', section:'2.4', title:'CrCl đo qua nước tiểu',
    keywords:'creatinin niệu tồn dư ARC tăng thanh thải thận BSA',
    fields:[{...unit,label:'Đơn vị chung của creatinin máu và niệu'},...serum,
      ...creatinine('urine','Creatinin niệu'),
      {key:'volume',label:'Nước tiểu thu được',unit:'mL',noGrouping:true},
      {key:'hours',label:'Thời gian thu',unit:'giờ',min:2},
      {key:'bsa',label:'BSA để đánh giá ARC (nếu có)',unit:'m²',optional:true,wide:true}],
    example:{unit:'mg',scr:1.4,urine:45,volume:800,hours:8,bsa:1.91},
    compute:p=>{
      const ratio=p.unit==='mg'?p.urine/p.scr:p.urineSI/p.scrSI;
      const value=ratio*p.volume/(60*p.hours);
      const rows=[crclRow('CrCl đo được',value),['Thời gian thu',p.hours*60,'phút',1]];
      const warnings=[];
      if(p.hours<8) warnings.push('Mẫu thu dưới 8 giờ. Kiểm tra độ đầy đủ của mẫu và cân nhắc đo lại với khoảng thu dài hơn.');
      if(p.bsa!=null){
        const indexed=atCutoff(value*1.73/p.bsa,130);
        rows.push(['CrCl chuẩn hóa',indexed,normalized,1,[130,Infinity]],['Ngưỡng ARC',indexed>=130?'Đạt ngưỡng ≥130':'Dưới 130']);
      }
      return {rows,warnings};
    },
    formulas:['CrCl = creatinin niệu × thể tích nước tiểu (mL) / (creatinin máu × thời gian thu tính bằng phút).',
      'CrCl chuẩn hóa = CrCl đo được × 1,73 / BSA. Mốc ARC là 130 mL/phút/1,73 m².'],
    notes:['Hai nồng độ creatinin phải cùng đơn vị. Ưu tiên thu đủ 8–24 giờ. Sổ tay đề cập mẫu 2–6 giờ khi cần nhanh.',
      'CrCl niệu có thể cao hơn GFR thật 10–20% do bài tiết ở ống thận. Chú ý khả năng thu thiếu nước tiểu.']
  },
  {
    id:'kegfr', group:'renal', section:'2.5', title:'GFR động học (KeGFR)',
    keywords:'Chen 2013 suy thận cấp tăng giảm creatinin eGFR',
    fields:[unit,...creatinine('base','Creatinin nền'),{key:'egfr',label:'eGFR nền tuyệt đối',unit:perMinute},...paired,
      {key:'hours',label:'Khoảng cách hai mẫu',unit:'giờ'},
      {key:'limit',label:'Mức tăng tối đa',unit:'mg/dL/ngày',initial:1.5,show:p=>p.unit==='mg'},
      {key:'limitSI',label:'Mức tăng tối đa',unit:'µmol/L/ngày',initial:132.6,show:p=>p.unit==='umol'}],
    example:{unit:'mg',base:1,egfr:80,first:1.4,second:2,hours:12,limit:1.5},
    compute:p=>{
      const first=mgdl(p,'first'),second=mgdl(p,'second');
      const mean=(first+second)/2, limit=mgdl(p,'limit');
      const rise=24*(second-first)/p.hours;
      const change=rise>0?atCutoff(rise,limit,24*second/p.hours):rise;
      const value=mgdl(p,'base')*p.egfr/mean*(1-change/limit);
      if(value<0) throw new Error('Mức tăng creatinin vượt giả định tối đa mỗi ngày. KeGFR âm, không thể diễn giải. Kiểm tra lại hai mẫu và giả định.');
      return {rows:[['KeGFR',value,perMinute,1],['Creatinin trung bình',mean,'mg/dL',2],['Thay đổi mỗi ngày',change,'mg/dL/ngày',2]],
        warnings:value===0?[kineticWarning]:[]};
    },
    formulas:['KeGFR = SCr nền × eGFR nền / SCr trung bình × [1 − 24 × (SCr₂ − SCr₁) / (số giờ × mức tăng tối đa mỗi ngày)].',
      'SCr trung bình = (SCr₁ + SCr₂) / 2.'],
    notes:['Dùng khi creatinin thay đổi. Nhập lần 1 trước lần 2 theo thời gian và eGFR nền ở đơn vị mL/phút.',
      'Kết quả rất nhạy với mức tăng tối đa, mặc định 1,5 mg/dL/ngày (132,6 µmol/L/ngày) theo Chen 2013. Tính lại khi creatinin đạt đỉnh.']
  },
  {
    id:'arctic', group:'renal', section:'2.6', title:'Điểm ARCTIC sàng lọc ARC',
    keywords:'tăng thanh thải thận creatinin chấn thương',
    fields:[age,sex,unit,...serum],
    example:{age:60,sex:'M',unit:'mg',scr:1.4},
    compute:p=>{
      const a=p.age<56?4:p.age<=75?3:0;
      const c=(p.unit==='mg'?p.scr<0.7:p.scrSI<61.88)?3:0;
      const s=p.sex==='M'?2:0;
      const score=a+c+s;
      return {rows:[['ARCTIC',score,'điểm',0],['Sàng lọc',score>=6?'Đạt ngưỡng ≥6':'Dưới ngưỡng 6'],
        ['Tuổi',a,'điểm',0],['Creatinin máu',c,'điểm',0],['Giới tính',s,'điểm',0]]};
    },
    formulas:['Tuổi dưới 56 cộng 4 điểm. Từ 56 đến 75 tuổi cộng 3 điểm. Nam cộng 2 điểm.',
      'Creatinin dưới 0,7 mg/dL (61,88 µmol/L) cộng 3 điểm.'],
    notes:['Công cụ sàng lọc phát triển trên bệnh nhân chấn thương. Ngưỡng ≥6 điểm có độ nhạy 0,84 và độ đặc hiệu 0,68 theo sổ tay.',
      'Điểm thấp vẫn có thể có ARC. Khi nghi ngờ, đo CrCl niệu và chuẩn hóa theo diện tích da. Ngưỡng ARC là ≥130 mL/phút/1,73 m².']
  },
  {
    id:'d3c', group:'renal', section:'2.7', title:'CrCl sau ngừng CRRT (D3C)',
    keywords:'Pieters 2020 2024 D3Ccreat động học hai creatinin hồi phục thận',
    source:'Pieters và cộng sự (2024), phương trình 1, Hình 1 và Bảng 4. DOI 10.1038/s41598-024-72069-9. Phương pháp D3C gốc (2020), mục 2.3, phương trình 2, 3 và 5. DOI 10.1007/s40262-020-00893-z.',
    fields:[age,sex,{...weight,wide:true},unit,
      ...paired.map(f=>({...f,...cgLimits[f.key.endsWith('SI')?'si':'mg'],
        label:f.key.startsWith('first')?'SCr ngay khi ngừng CRRT':'SCr lần 2 sau ngừng CRRT'})),
      {key:'hours',label:'Khoảng cách hai mẫu (nghiên cứu dùng 4 giờ)',unit:'giờ',min:4,wide:true}],
    example:{age:60,sex:'M',weight:80,unit:'mg',first:1.6,second:1.8,hours:4},
    compute:p=>{
      // Pieters 2020, Eq. 2–3 and 5. Work in µmol/L and hours until the last conversion.
      const first=p.unit==='mg'?p.first*88.4:p.firstSI;
      const second=p.unit==='mg'?p.second*88.4:p.secondSI;
      const generation=(140-p.age)*p.weight*0.07362*(p.sex==='F'?0.85:1);
      const volume=0.6*p.weight;
      const mean=Math.sqrt(first*second);
      const rate=volume/p.hours;
      const accumulation=second>first?atCutoff(rate*(second-first),generation,rate*second):rate*(second-first);
      const value=(generation-accumulation)/mean*1000/60;
      if(value<0) throw new Error('D3C cho CrCl âm. Kiểm tra thời điểm lấy mẫu, đơn vị và cân nặng. Không dùng kết quả này để chỉnh liều.');
      const warnings=value===0?[kineticWarning]:[];
      if(p.hours!==4) warnings.push('Khoảng lấy mẫu khác 4 giờ. Nghiên cứu năm 2024 chỉ đối chiếu CrCl niệu với D3C từ mẫu ngay khi ngừng CRRT và sau 4 giờ.');
      warnings.push('Chỉ 24% ước tính D3C trong nghiên cứu nằm trong khoảng ±30% so với CrCl niệu 4 giờ. Không dùng riêng kết quả này để chỉnh liều hoặc quyết định lọc máu.');
      return {rows:[crclRow('CrCl động học (D3Ccreat)',value),['Tốc độ sinh creatinin (Pcr)',generation,'µmol/giờ',3],
        ['Thể tích phân bố (Vd)',volume,'L',1],['Trung bình nhân của hai mẫu',mean,'µmol/L',3]],warnings};
    },
    formulas:['CrCl (mL/phút) = [Pcr − Vd × (C₂ − C₁) / Δt] / √(C₁ × C₂) × 1000 / 60.',
      'C₁ và C₂ là creatinin máu (SCr) theo µmol/L. Nhân giá trị mg/dL với 88,4 để quy đổi. Δt tính bằng giờ.',
      'Pcr (µmol/giờ) = (140 − tuổi) × cân nặng (kg) × 0,07362. Nhân thêm 0,85 nếu là nữ.',
      'Vd (L) = 0,6 × cùng cân nặng (kg) dùng cho Pcr. Kết quả là CrCl tuyệt đối, chưa chuẩn hóa theo diện tích da.'],
    notes:['Chỉ dùng sau ngừng CRRT. Theo phần Phương pháp và Hình 1 năm 2024, hai mẫu lấy ngay khi ngừng và sau 4 giờ. Sổ tay mục 2.7 quy định khoảng cách ít nhất 4 giờ.',
      'Bài năm 2024 không nêu rõ loại trung bình. Công cụ dùng trung bình nhân theo phương pháp D3C gốc năm 2020. Ví dụ trong sổ tay không khớp khi dùng cùng một cân nặng cho Pcr và Vd.',
      'Nghiên cứu đối chiếu CrCl niệu ở 25 người lớn có ít nhất 20 mL nước tiểu trong 4 giờ. Mô hình giả định Vd ổn định. Teo cơ và phù có thể làm sai lệch ước tính.',postFilter]
  },
  {
    id:'creatinine-half-life', group:'renal', section:'2.7', title:'Bán thải creatinin sau CRRT',
    keywords:'thời gian ổn định lọc máu 95% t½',
    fields:[weight,{key:'crcl',label:'CrCl thực đo',unit:perMinute}],
    example:{weight:80,crcl:20},
    compute:p=>{
      const volume=0.6*p.weight;
      const half=0.693*volume*1000/p.crcl/60;
      return {rows:[['Bán thải creatinin',half,'giờ',1],['Đạt 95% trạng thái mới',4.3*half,'giờ',1],['Thể tích ước tính',volume,'L',1]]};
    },
    formulas:['V ≈ 0,6 L/kg × cân nặng thực. Bán thải (phút) = 0,693 × V (mL) / CrCl (mL/phút).',
      'Thời gian đạt khoảng 95% trạng thái ổn định mới ≈ 4,3 lần bán thải.'],
    notes:['Dùng CrCl thực đo ở đơn vị mL/phút. Ước tính giả định thể tích phân bố và thanh thải không đổi.',postFilter]
  }
];
