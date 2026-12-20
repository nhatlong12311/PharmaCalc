// Sổ tay ICU bản gộp, §§9–11, 15 và 25. Keep the argument order and units
// of the Python functions. In particular BSA is DuBois, not Mosteller.
import {num,pick,n} from '../icu7/shared.js';
import {cgLimits,devine,cockcroftGault} from '../icu/renal.js';
import {atCutoff,digitsNear} from '../icu/precision.js';

export const bmi=(kg,cm)=>kg/(cm/100)**2;
export const bsa=(cm,kg)=>0.007184*cm**0.725*kg**0.425;
export const ibw=(height,female)=>devine({height,sex:female?'F':'M'}).ideal;
export const adjbw=(tbw,i,factor=0.4)=>tbw<=i?tbw:i+factor*(tbw-i);
export const lbw=(kg,cm,female)=>9270*kg/(female?8780+244*bmi(kg,cm):6680+216*bmi(kg,cm));
export const cg=(age,weight,scr,female)=>cockcroftGault({age,weight,scr,sex:female?'F':'M',si:false}).value;
const cut=(v,...limits)=>limits.reduce((x,k)=>atCutoff(x,k),v);
const weightKind=index=>index<18.5?'TBW':index<25?'IBW':'AdjBW';
export function cg_weight(kg,cm,female){
  const kind=weightKind(cut(bmi(kg,cm),18.5,25));
  if(kind==='TBW')return kg;
  const ideal=ibw(cm,female);
  return kind==='IBW'?ideal:adjbw(kg,ideal);
}
export function ckd_epi_2021(scr,age,female){
  const r=scr/(female?0.7:0.9);
  return 142*Math.min(r,1)**(female?-0.241:-0.302)*Math.max(r,1)**-1.2*0.9938**age*(female?1.012:1);
}
export const bis1=(scr,age,female)=>3736*scr**-0.87*age**-0.95*(female?0.82:1);
export const fas=(scr,age,female)=>107.3/(scr/(female?0.7:0.9))*(age>40?0.988**(age-40):1);
export const deindex=(egfr,area)=>egfr*area/1.73;
export function crcl_measured(ucr,urine,scr,minutes,area=null){
  const cl=ucr*urine/(scr*minutes);
  return area==null?cl:cl*1.73/area;
}
export const arc_score=(age,trauma,msofa)=>(age<=50?6:0)+(trauma?3:0)+(msofa<=4?1:0);
export const arctic_score=(age,scr,male)=>(age<56?4:age<=75?3:0)+(scr<0.7?3:0)+(male?2:0);
export const meropenem_ci_pea=(crcl,css)=>(0.078*crcl+2.85)*css*24/1000;
export const vancomycin_ci_pea=(crcl,css)=>(0.029*crcl+0.94)*css*24/1000;
export const fu_at_albumin=(fu,alb,normal=40)=>1/(1+alb/normal*(1-fu)/fu);
export const phenytoin_corrected=(total,alb,x=0.2)=>total/(x*alb+0.1);
export const calcium_corrected=(ca,alb)=>ca+0.8*(4-alb);
export const anion_gap_corrected=(ag,alb)=>ag+2.5*(4-alb);
export const midazolam_cl_icu=age=>11.3-0.14*(age-57);
const criteria=(age,weight,scr)=>Number(age>=80)+Number(weight<=60)+Number(scr>=1.5);
export const apixaban_af_dose_mg=(age,kg,scr)=>criteria(age,kg,scr)>=2?2.5:5;
export const levetiracetam_band=cl=>cl>80?[500,1500]:cl>=50?[500,1000]:cl>=30?[250,750]:[250,500];

const std='mL/phút/1,73 m²',abs='mL/phút';
const age=num('age','Tuổi','tuổi',{min:18,max:120,integer:true});
const sex=pick('sex','Giới tính',{M:'Nam',F:'Nữ'});
const weight=num('weight','Cân thực','kg',{min:10,max:300});
const height=num('height','Chiều cao','cm',{min:100,max:230});
const scr=num('scr','Creatinin máu','mg/dL',cgLimits.mg);
const cgRule='Cockcroft–Gault (CG) = (140 − tuổi) × cân (kg) / (72 × creatinin máu tính bằng mg/dL). Nhân thêm 0,85 nếu là nữ.';
const bsaRule='BSA DuBois = 0,007184 × chiều cao (cm)^0,725 × cân thực (kg)^0,425.';
const weightRules=[
  'BMI = TBW / chiều cao (m)². IBW = [50 (nam) hoặc 45,5 (nữ)] + 0,91 × (chiều cao cm − 152,4).',
  'AdjBW = IBW + 0,4 × (TBW − IBW). Khi TBW ≤ IBW, dùng TBW theo mục 25.',
  'LBW = 9.270 × TBW / (6.680 + 216 × BMI) ở nam. Mẫu số ở nữ là 8.780 + 244 × BMI.'
];
const frailty='Không làm tròn creatinin. Khi khối cơ thấp, cân nhắc cystatin C hoặc đo chức năng thận.';
const sampleObese={sex:'M',height:165,weight:120};
const sampleElder={age:80,sex:'F',weight:45,height:150,scr:0.6};
const sampleNote='Giá trị minh họa theo sổ tay. Đối chiếu nhãn và điều kiện áp dụng.';
const cgLine=(p,w)=>'(140 − '+p.age+') × '+n(w,5)+' / (72 × '+n(p.scr,8)+')'+(p.sex==='F'?' × 0,85':'');
const areaLine=(p,area)=>'BSA = 0,007184 × '+n(p.height)+'^0,725 × '+n(p.weight)+'^0,425 ≈ '+n(area,4)+' m².';
function body(p){
  const female=p.sex==='F';
  const {ideal,warnings}=devine(p);
  const adjusted=adjbw(p.weight,ideal);
  const lean=lbw(p.weight,p.height,female);
  const index=cut(bmi(p.weight,p.height),18.5,25,30,35,40,50);
  const rows=[['BMI',index,'kg/m²',digitsNear(index,1,18.5,25,30,35,40,50)],
    ['IBW',ideal,'kg',2],['AdjBW',adjusted,'kg',2],['LBW',lean,'kg',2]];
  return {index,ideal,adjusted,lean,rows,warnings};
}

const measured={
  keywords:'mCrCl niệu DuBois creatinin CG Cockcroft Gault',
  functions:['bsa','crcl_measured','cg'],
  id:'sp-arc-measured',title:'CrCl đo từ nước tiểu và ngưỡng ARC',section:'9.2',
  fields:[height,weight,scr,num('ucr','Creatinin niệu','mg/dL',{noGrouping:true}),
    num('urine','Thể tích nước tiểu','mL',{noGrouping:true}),num('minutes','Thời gian thu','phút',{noGrouping:true}),
    {...age,label:'Tuổi để so với CG',optional:true},{...sex,show:p=>!!String(p.age??'').trim()}],
  sample:{height:170,weight:70,scr:0.6,ucr:45,urine:1400,minutes:480,age:35,sex:'M'},
  sampleNote:'Mục 9.2, thu nước tiểu 8 giờ. So sánh với CG theo cân thực.',
  formulas:['mCrCl = creatinin niệu × nước tiểu (mL) / (creatinin máu × phút thu).',
    bsaRule,'mCrCl chuẩn hóa = mCrCl × 1,73 / BSA. Ngưỡng ARC từ 130 mL/phút/1,73 m².',cgRule],
  notes:['Thu đủ nước tiểu 8–24 giờ khi nghi ARC. 8 giờ = 480 phút. CG có thể đánh giá thấp mức thanh thải.'],
  compute(p){
    const {ucr,urine,scr,minutes}=p,area=bsa(p.height,p.weight);
    const cl=crcl_measured(ucr,urine,scr,minutes);
    const indexed=cut(crcl_measured(ucr,urine,scr,minutes,area),130);
    const rows=[['mCrCl chuẩn hóa',indexed,std,digitsNear(indexed,2,130)],
      ['Ngưỡng ARC',indexed>=130?'Đạt (≥130)':'Dưới 130'],['mCrCl tuyệt đối',cl,abs,2],['BSA',area,'m²',3]];
    const steps=[areaLine(p,area),'mCrCl = '+n(ucr)+' × '+n(urine)+' / ('+n(scr,8)+' × '+n(minutes)+') ≈ '+n(cl)+' mL/phút.',
      'Chuẩn hóa = '+n(cl)+' × 1,73 / '+n(area,4)+' ≈ '+n(indexed,digitsNear(indexed,2,130))+' '+std+'.'];
    if(p.age!=null){
      rows.push(['CG theo cân thực',cg(p.age,p.weight,p.scr,p.sex==='F'),abs,2]);
      steps.push('CG = '+cgLine(p,p.weight)+'.');
    }
    const warnings=minutes<480||minutes>1440?['Thời gian thu ngoài khoảng 8–24 giờ nêu ở mục 1. Kiểm tra lại trước khi diễn giải.']:[];
    return {rows,steps,warnings};
  }
};
const screening={
  keywords:'Udy mSOFA chấn thương sàng lọc',
  functions:['arc_score','arctic_score'],
  id:'sp-arc-score',title:'Sàng lọc ARC và ARCTIC',section:'9.2',
  fields:[pick('normal','Creatinin máu trong giới hạn bình thường?',{yes:'Có',no:'Không hoặc chưa rõ'}),
    ...[age,sex,scr,pick('trauma','Chấn thương',{yes:'Có',no:'Không'}),num('msofa','SOFA cải biên','điểm',{min:0,integer:true})]
      .map(f=>({...f,show:p=>p.normal==='yes'}))],
  sample:{normal:'yes',age:35,sex:'M',scr:0.6,trauma:'yes',msofa:4},
  sampleNote:'Mục 9.2. Giả sử creatinin bình thường và SOFA cải biên 4 để minh họa mức ≤4.',
  formulas:['ARC = 6 nếu tuổi ≤50, cộng 3 nếu chấn thương và 1 nếu SOFA cải biên ≤4. Nguy cơ cao từ 7.',
    'ARCTIC = 4 nếu tuổi <56, 3 nếu 56–75, 0 nếu >75. Cộng 3 khi creatinin <0,7 mg/dL và 2 ở nam. Nguy cơ cao từ 6.'],
  notes:['Chỉ sàng lọc khi creatinin bình thường. Đánh giá ARC bằng mCrCl chuẩn hóa.'],
  compute(p){
    if(p.normal!=='yes')throw Error('Chỉ dùng hai thang sàng lọc khi creatinin máu bình thường. Đối chiếu mCrCl.');
    const arc=arc_score(p.age,p.trauma==='yes',p.msofa),arctic=arctic_score(p.age,p.scr,p.sex==='M');
    return {rows:[['ARC (Udy)',arc,'điểm'],['Phân loại ARC',arc>=7?'Nguy cơ cao':'Dưới ngưỡng 7'],
      ['ARCTIC',arctic,'điểm'],['Phân loại ARCTIC',arctic>=6?'Nguy cơ cao':'Dưới ngưỡng 6']],
      steps:['ARC = '+[p.age<=50?6:0,p.trauma==='yes'?3:0,p.msofa<=4?1:0].join(' + ')+' = '+arc+'.',
        'ARCTIC = '+[p.age<56?4:p.age<=75?3:0,p.scr<0.7?3:0,p.sex==='M'?2:0].join(' + ')+' = '+arctic+'.'],
      warnings:['Điểm chỉ dùng để sàng lọc. Đo CrCl từ nước tiểu và chuẩn hóa theo BSA để đối chiếu ngưỡng ARC.']};
  }
};
const pea={
  keywords:'Css truyền liên tục',
  functions:['meropenem_ci_pea','vancomycin_ci_pea'],
  id:'sp-arc-pea',title:'Meropenem và vancomycin truyền liên tục (Pea)',section:'9.2',
  fields:[pick('drug','Thuốc',{mero:'Meropenem',vanc:'Vancomycin'}),
    num('crcl','CrCl tuyệt đối',abs,{noGrouping:true}),
    ...['mero','vanc'].map(k=>num(k,'Css đích','mg/L',{show:p=>p.drug===k}))],
  sample:{drug:'mero',crcl:200,mero:8},sampleNote:'Mục 9.2, meropenem với Css đích 8 mg/L.',
  formulas:['Meropenem (g/24 giờ) = (0,078 × CrCl + 2,85) × Css × 24 / 1.000.',
    'Vancomycin (g/24 giờ) = (0,029 × CrCl + 0,94) × Css × 24 / 1.000.'],
  notes:['Dùng CrCl tính bằng mL/phút. Không nhập mức đã chuẩn hóa theo 1,73 m².'],
  compute(p){
    const mero=p.drug==='mero',css=p[p.drug];
    const dose=(mero?meropenem_ci_pea:vancomycin_ci_pea)(p.crcl,css);
    return {rows:[['Truyền liên tục theo mô hình Pea',dose,'g/24 giờ',3]],
      steps:['('+(mero?'0,078':'0,029')+' × '+n(p.crcl)+' + '+(mero?'2,85':'0,94')+') × '+n(css)+' × 24 / 1.000 ≈ '+n(dose)+' g/24 giờ.'],
      warnings:['Mô phỏng ngoài nhãn khi ARC. Chưa xác nhận lợi ích trên kết cục. Ưu tiên nồng độ đo được.']};
  }
};
const size={
  keywords:'BMI TBW IBW AdjBW LBW Devine Janmahasatian DuBois Cockcroft Gault',
  functions:['bmi','bsa','ibw','adjbw','lbw','cg','deindex'],
  id:'sp-obesity-size',title:'Cân tính liều, CrCl và bỏ chuẩn hóa eGFR',section:'10.2',
  fields:[sex,height,weight,{...scr,optional:true,label:'Creatinin để tính CG'},{...age,show:p=>!!String(p.scr??'').trim()},
    num('egfr','eGFR chuẩn hóa',std,{optional:true,min:0,noGrouping:true})],
  sample:{...sampleObese,age:50,scr:1,egfr:90},sampleNote,
  formulas:[...weightRules,bsaRule,cgRule,'eGFR tuyệt đối = eGFR chuẩn hóa × BSA / 1,73.'],
  notes:['Không áp dụng cùng một loại cân cho mọi thuốc. Xem bảng 10.3.'],
  compute(p){
    const {ideal,adjusted,lean,rows,warnings}=body(p),area=bsa(p.height,p.weight);
    rows.push(['BSA DuBois',area,'m²',3],['TBW so với IBW',100*p.weight/ideal,'%',1]);
    const steps=[areaLine(p,area),'BMI = '+n(p.weight)+' / ('+n(p.height)+' / 100)².'];
    if(p.scr!=null){
      for(const [kind,w] of [['TBW',p.weight],['AdjBW',adjusted],['LBW',lean],['IBW',ideal]])
        rows.push(['CG theo '+kind,cg(p.age,w,p.scr,p.sex==='F'),abs,2]);
      steps.push('CG theo AdjBW = '+cgLine(p,adjusted)+'.');
      warnings.push('Ở béo phì, CG theo TBW có thể quá cao, theo IBW có thể quá thấp. Đo mCrCl khi nghi ARC.');
    }
    if(p.egfr!=null){
      rows.push(['eGFR bỏ chuẩn hóa',deindex(p.egfr,area),abs,2]);
      steps.push('eGFR tuyệt đối = '+n(p.egfr)+' × '+n(area,4)+' / 1,73.');
    }
    return {rows,warnings,steps};
  }
};

const obesityDrugs={
  pheny:'Phenytoin',colistin:'Colistin',vanc:'Vancomycin',gent:'Gentamicin',amik:'Amikacin',
  acy:'Acyclovir',vori:'Voriconazol',dap:'Daptomycin',enox:'Enoxaparin điều trị'
};
const obesityDose={
  keywords:'Abernethy Garonzik '+Object.values(obesityDrugs).join(' '),
  functions:['bmi','ibw','adjbw'],
  id:'sp-obesity-dose',title:'So sánh liều theo loại cân',section:'10.2',
  fields:[pick('drug','Thuốc',obesityDrugs),sex,height,weight,num('css','Css đích','mg/L',{show:p=>p.drug==='colistin'})],
  sample:{drug:'pheny',...sampleObese},
  sampleNote:'Mục 10.2. So sánh phép tính theo cân cho người béo phì, chưa chỉnh theo chức năng thận.',
  formulas:['Phenytoin nạp theo Abernethy = 14 × IBW + 19 × (TBW − IBW) mg.',
    'Colistin nạp = Css × 2 × min(IBW, TBW), tối đa 300 mg CBA.',...weightRules],
  notes:['Các mức mg/kg dùng để đối chiếu ví dụ 10.2. Kiểm tra chỉ định, thận, nồng độ và giới hạn trong bảng 10.3 trước khi dùng.'],
  compute(p){
    const {index,ideal,adjusted,warnings}=body(p),tbw=p.weight;
    if(index<30&&tbw<=1.2*ideal)throw Error('Kiểm tra phạm vi béo phì ở mục 10.1. BMI dưới 30 và cân thực không vượt 120% IBW.');
    if(index<30)warnings.push('BMI dưới 30. Mục 10.1 còn nêu ngưỡng cân thực trên 120–130% IBW, cần đối chiếu từng tình huống.');
    const rows=[],steps=[];
    function compare(label,multiplier,kind,limit){
      const kg={TBW:tbw,IBW:ideal,AdjBW:adjusted}[kind];
      const mg=Math.min(multiplier*kg,limit??Infinity);
      rows.push([label+' · '+kind,mg,'mg',2]);
      steps.push(label+' = '+n(multiplier)+' × '+n(kg,5)+(limit?' (tối đa '+n(limit)+' mg)':'')+' ≈ '+n(mg,2)+' mg.');
    }
    switch(p.drug){
      case 'pheny': {
        if(tbw<ideal)throw Error('Cân thực dưới IBW. Kiểm tra dữ liệu trước khi dùng công thức Abernethy ở béo phì.');
        const dose=14*ideal+19*(tbw-ideal);
        rows.push(['Nạp phenytoin · Abernethy',dose,'mg',2]);
        steps.push('14 × '+n(ideal)+' + 19 × ('+n(tbw)+' − '+n(ideal)+') ≈ '+n(dose,2)+' mg.');
        compare('Nạp phenytoin',20,'AdjBW');
        warnings.push('Theo dõi phenytoin tự do. Hai cách nạp là lựa chọn thay thế, không cộng liều.');
        break;
      }
      case 'colistin': {
        const kg=Math.min(ideal,tbw);
        rows.push(['Nạp colistin · Garonzik',Math.min(300,p.css*2*kg),'mg CBA',2]);
        steps.push('Chọn cân nhỏ hơn = '+n(kg)+' kg. Liều nạp = min(300, '+n(p.css)+' × 2 × '+n(kg)+') mg CBA.');
        warnings.push('Đơn vị là colistin base hoạt tính. Bảng 10.3 ghi nhãn dùng IBW.');
        break;
      }
      case 'vanc':
        compare('Nạp vancomycin mức 20 mg/kg',20,'TBW',3000);
        compare('Nạp vancomycin mức 25 mg/kg',25,'TBW',3000);
        warnings.push('Giới hạn nạp 3 g. Duy trì theo AUC.');
        break;
      case 'gent':
        compare('Gentamicin ví dụ',5,'AdjBW');
        warnings.push('Mục 10.3 còn nêu LBW. Duy trì theo nồng độ.');
        break;
      case 'amik':
        compare('Amikacin ví dụ',25,'AdjBW');
        warnings.push('Mục 23 ghi nhãn tối đa 1,5 g/ngày. Liều ví dụ ngoài nhãn. Loại cân chưa thống nhất khi ECMO, cần đo đỉnh sau liều đầu.');
        break;
      case 'acy':
        compare('Acyclovir theo cân nhãn',10,'IBW');
        compare('Acyclovir đối chiếu',10,'AdjBW');
        warnings.push('Độc thận còn trái chiều. Không cộng hai kết quả.');
        break;
      case 'vori':
        if(index<35)throw Error('Bảng 10.3 chỉ nêu AdjBW cho voriconazol khi BMI từ 35.');
        compare('Nạp voriconazol',6,'AdjBW');
        compare('Duy trì voriconazol',4,'AdjBW');
        warnings.push('Chỉnh liều duy trì theo nồng độ đáy.');
        break;
      case 'dap':
        compare('Daptomycin theo cân nhãn',6,'TBW');
        compare('Daptomycin đối chiếu',6,'AdjBW');
        warnings.push('Bảng 10.3 nêu AdjBW khi liều cao. Đây là hai phép tính so sánh.');
        break;
      case 'enox':
        if(index<40)throw Error('Mức giảm liều mục 10.3 chỉ áp dụng cho BMI từ 40.');
        compare('Nhãn · mỗi 12 giờ',1,'TBW');
        compare('Ví dụ · mỗi 12 giờ',0.8,'TBW');
        warnings.push('Ngoài nhãn ở BMI từ 40. Bảng 10.3 ghi khoảng 0,7–0,8 mg/kg mỗi 12 giờ. Đối chiếu chức năng thận và anti-Xa.');
        break;
    }
    rows.push(['BMI',index,'kg/m²',digitsNear(index,1,30,35,40)]);
    warnings.push('Chỉ so sánh phép tính theo cân. Chưa hiệu chỉnh theo chức năng thận.');
    return {rows,steps,warnings};
  }
};
const binding={
  keywords:'fu gắn protein Vd sàng lọc',
  functions:['fu_at_albumin'],
  id:'sp-albumin-fu',title:'Tỷ lệ thuốc tự do và quy tắc Musteata',section:'11.2',
  fields:[num('fu','Tỷ lệ tự do bình thường','%',{max:100}),
    num('alb','Albumin người bệnh','g/L'),num('normal','Albumin tham chiếu','g/L',{initial:40}),
    num('vd','Vd để xét Musteata','L',{optional:true})],
  sample:{fu:5,alb:20,normal:40},sampleNote:'Mục 11.2. Thuốc gắn 95% nên nhập tỷ lệ tự do 5%.',
  formulas:['fu ước tính = 1 / [1 + (albumin người bệnh / tham chiếu) × (1 − fu) / fu]. Tỷ lệ tự do được đổi từ % sang phần đơn vị.',
    'Musteata có ý nghĩa khi 90 × tỷ lệ giảm albumin × tỷ lệ gắn ≥ Vd (L).'],
  notes:['Albumin tham chiếu mặc định 40 g/L theo mục 25. Không dùng đơn vị g/dL ở đây.'],
  compute(p){
    if(p.alb>p.normal)throw Error('Albumin người bệnh cao hơn tham chiếu. Kiểm tra đơn vị g/L và phạm vi giảm albumin.');
    const fu=p.fu/100;
    const rows=[['Tỷ lệ tự do ước tính',100*fu_at_albumin(fu,p.alb,p.normal),'%',2]];
    const steps=['fu = 1 / [1 + ('+n(p.alb)+' / '+n(p.normal)+') × (1 − '+n(fu,6)+') / '+n(fu,6)+'].'];
    if(p.vd!=null){
      const q=atCutoff(90*(1-p.alb/p.normal)*(1-fu),p.vd);
      rows.push(['Musteata',q>=p.vd?'Đạt ngưỡng':'Dưới ngưỡng']);
      steps.push('90 × (1 − '+n(p.alb)+' / '+n(p.normal)+') × (1 − '+n(fu,6)+') ≈ '+n(q,digitsNear(q,3,p.vd))+
        (q>=p.vd?' ≥ ':' < ')+n(p.vd)+' L.');
    }
    return {rows,steps,warnings:['Chỉ sàng lọc. Ưu tiên nồng độ tự do. Không tăng liều chỉ vì nồng độ toàn phần thấp.']};
  }
};
const corrected={
  keywords:'Payne Figge Kane phenytoin calci khoảng trống anion',
  functions:['phenytoin_corrected','calcium_corrected','anion_gap_corrected'],
  id:'sp-albumin-correct',title:'Hiệu chỉnh phenytoin, calci và khoảng trống anion',section:'11.2',
  fields:[num('alb','Albumin','g/dL'),num('pheny','Phenytoin toàn phần','mg/L',{optional:true,min:0}),
    num('ca','Calci toàn phần','mg/dL',{optional:true}),
    num('ag','Khoảng trống anion','mEq/L',{optional:true,min:-Infinity})],
  sample:{alb:2,pheny:8,ca:7.6,ag:10},sampleNote:'Mục 11.2, albumin 2 g/dL.',
  formulas:['Phenytoin hiệu chỉnh = toàn phần / (X × albumin + 0,1).',
    'Payne = calci + 0,8 × (4 − albumin). Figge = khoảng trống anion + 2,5 × (4 − albumin).'],
  notes:['Nhập albumin theo g/dL và ít nhất một xét nghiệm cần hiệu chỉnh. Giá trị hiệu chỉnh kém tin cậy tại ICU.'],
  compute(p){
    if(p.alb>=10)throw Error('Kiểm tra đơn vị albumin. Nhập g/dL, ví dụ 2 g/dL cho 20 g/L.');
    const rows=[],steps=[],warnings=[];
    if(p.pheny!=null){
      for(const [x,label] of [[0.2,'X = 0,2'],[0.1,'X = 0,1 · suy thận giai đoạn cuối'],[0.29,'X = 0,29 · Kane']]){
        rows.push(['Phenytoin · '+label,phenytoin_corrected(p.pheny,p.alb,x),'mg/L',2]);
      }
      steps.push('Phenytoin = '+n(p.pheny)+' / (X × '+n(p.alb)+' + 0,1) mg/L.');
      warnings.push('Ngưỡng dùng X = 0,1 chưa thống nhất. Sai số lớn ở người lọc máu. Sau truyền albumin công thức mất giá trị. Ưu tiên phenytoin tự do.');
    }
    if(p.ca!=null){
      rows.push(['Calci hiệu chỉnh · Payne',calcium_corrected(p.ca,p.alb),'mg/dL',2]);
      steps.push('Calci = '+n(p.ca)+' + 0,8 × (4 − '+n(p.alb)+') mg/dL.');
      warnings.push('Ở ICU, ưu tiên đo calci ion hóa.');
    }
    if(p.ag!=null){
      rows.push(['Khoảng trống anion · Figge',anion_gap_corrected(p.ag,p.alb),'mEq/L',2]);
      steps.push('Khoảng trống anion = '+n(p.ag)+' + 2,5 × (4 − '+n(p.alb)+') mEq/L.');
    }
    if(!rows.length)throw Error('Nhập ít nhất một xét nghiệm cần hiệu chỉnh.');
    return {rows,steps,warnings};
  }
};

const elderlyRenal={
  keywords:'Cockcroft Gault CG CKD EPI BIS1 FAS eGFR CrCl chuẩn hóa',
  functions:['bmi','bsa','ibw','adjbw','cg_weight','cg','ckd_epi_2021','bis1','fas','deindex'],
  id:'sp-elder-renal',title:'Chức năng thận ở người cao tuổi suy yếu',section:'15.2',
  fields:[age,sex,height,weight,scr],sample:sampleElder,
  sampleNote:'Nữ 80 tuổi, BMI 20. Ví dụ mục 15.2 dùng cân thực, trong khi quy tắc theo BMI chọn IBW. Xem riêng hai kết quả.',
  formulas:[cgRule,'BMI <18,5 chọn TBW. BMI từ 18,5 đến dưới 25 chọn IBW. Từ 25 chọn AdjBW.',bsaRule,
    'CKD-EPI 2021 = 142 × min(Cr/κ, 1)^α × max(Cr/κ, 1)^−1,2 × 0,9938^tuổi, nhân 1,012 ở nữ. Nữ dùng κ = 0,7 và α = −0,241. Nam dùng κ = 0,9 và α = −0,302.',
    'BIS1 = 3.736 × Cr^−0,87 × tuổi^−0,95, nhân 0,82 ở nữ.',
    'FAS = 107,3 / (Cr/Q), nhân 0,988^(tuổi − 40) khi trên 40 tuổi. Q = 0,7 ở nữ và 0,9 ở nam.'],
  notes:[frailty,'Mục 15.2 minh họa CG theo TBW bên cạnh quy tắc chọn cân theo BMI. Kiểm tra phương pháp của từng nhãn thuốc.'],
  compute(p){
    const {index,warnings}=body(p),female=p.sex==='F',area=bsa(p.height,p.weight);
    const kg=cg_weight(p.weight,p.height,female),kind=weightKind(index);
    const cl=cg(p.age,kg,p.scr,female),tbwCL=cg(p.age,p.weight,p.scr,female);
    const rows=[['CG theo BMI · '+kind,cl,abs,2],['Cân dùng cho CG',kg,'kg',3],['CG chuẩn hóa · '+kind,cl*1.73/area,std,2]];
    const steps=[areaLine(p,area),'CG theo '+kind+' = '+cgLine(p,kg)+' ≈ '+n(cl,2)+' mL/phút.',
      'CG chuẩn hóa = CG × 1,73 / BSA. Bỏ chuẩn hóa eGFR bằng cách nhân BSA / 1,73.'];
    if(kind!=='TBW'){
      rows.push(['CG theo TBW · đối chiếu',tbwCL,abs,2],['CG chuẩn hóa · TBW',tbwCL*1.73/area,std,2]);
      steps.push('CG theo TBW = '+cgLine(p,p.weight)+' ≈ '+n(tbwCL,2)+' mL/phút.');
    }
    rows.push(['BMI',index,'kg/m²',digitsNear(index,2,18.5,25)],['BSA',area,'m²',3]);
    for(const [name,fn] of [['CKD-EPI 2021',ckd_epi_2021],['BIS1',bis1],['FAS',fas]]){
      const egfr=fn(p.scr,p.age,female);
      rows.push([name,egfr,std,2],[name+' bỏ chuẩn hóa',deindex(egfr,area),abs,2]);
    }
    return {rows,steps,warnings:[frailty,...warnings]};
  }
};
const elderlySedation={
  keywords:'khởi mê thanh thải an thần',
  functions:['midazolam_cl_icu'],
  id:'sp-elder-sedation',title:'Midazolam và propofol ở người cao tuổi',section:'15.1',
  fields:[age,sex,{...weight,optional:true,label:'Cân để tính khởi mê propofol'}],
  sample:{age:80,sex:'F',weight:45},sampleNote:'Mục 15.2, nữ 80 tuổi, cân thực 45 kg.',
  formulas:['CL midazolam (L/giờ) = 11,3 − 0,14 × (tuổi − 57).',
    'CL propofol ở nữ (mL/kg/phút) = 37,87 − 0,198 × tuổi.',
    'Khởi mê propofol ở người cao tuổi theo bảng 15.3 = 1–1,5 mg/kg.'],
  notes:['Phân biệt liều khởi mê và tốc độ an thần ICU. Công thức CL propofol ở mục 15.2 chỉ nêu cho nữ.'],
  compute(p){
    const rows=[['CL midazolam',midazolam_cl_icu(p.age),'L/giờ',2]];
    const steps=['CL midazolam = 11,3 − 0,14 × ('+p.age+' − 57).'];
    if(p.sex==='F'){
      rows.push(['CL propofol ở nữ',37.87-0.198*p.age,'mL/kg/phút',3]);
      steps.push('CL propofol = 37,87 − 0,198 × '+p.age+'.');
    }
    if(p.weight!=null){
      rows.push(['Propofol khởi mê',n(p.weight)+'–'+n(1.5*p.weight),'mg']);
      steps.push('1–1,5 mg/kg × '+n(p.weight)+' kg.');
    }
    return {rows,steps,warnings:['Người cao tuổi nhạy cảm hơn với an thần. Propofol khởi đầu thấp, chỉnh chậm, không tiêm nhanh.']};
  }
};
const elderlyDose={
  keywords:'rung nhĩ ST chênh lên nhồi máu',
  functions:['apixaban_af_dose_mg','levetiracetam_band'],
  id:'sp-elder-dose',title:'Apixaban, levetiracetam và enoxaparin',section:'15.3',
  fields:[pick('drug','Thuốc và chỉ định',{apix:'Apixaban · rung nhĩ',lev:'Levetiracetam',enox:'Enoxaparin · nhồi máu ST chênh lên từ 75 tuổi'}),
    ...[age,weight].map(f=>({...f,show:p=>['apix','enox'].includes(p.drug)})),
    {...scr,show:p=>p.drug==='apix'},
    num('indexed','CrCl chuẩn hóa',std,{min:0,noGrouping:true,show:p=>p.drug==='lev'}),
    num('absolute','CrCl tuyệt đối',abs,{min:0,noGrouping:true,show:p=>p.drug==='enox'})],
  sample:{drug:'apix',age:80,weight:45,scr:0.6},sampleNote:'Mục 15.2. Đạt hai tiêu chí tuổi và cân nặng.',
  formulas:['Rung nhĩ · apixaban 2,5 mg mỗi lần khi đạt ít nhất hai tiêu chí tuổi ≥80, cân ≤60 kg, creatinin ≥1,5 mg/dL. Còn lại 5 mg theo mục 25.',
    'Levetiracetam theo CrCl chuẩn hóa mỗi 12 giờ. Trên 80 dùng khoảng 500–1.500 mg, từ 50 đến 80 là 500–1.000 mg, từ 30 đến dưới 50 là 250–750 mg, dưới 30 là 250–500 mg.',
    'Enoxaparin trong nhồi máu ST chênh lên từ 75 tuổi, không bolus. CrCl <30 dùng 1 mg/kg mỗi ngày. Còn lại 0,75 mg/kg mỗi 12 giờ, tối đa 75 mg cho mỗi liều trong hai liều đầu.'],
  notes:['Phạm vi mục 15.3 và hàm mục 25. Kiểm tra nhãn tại cơ sở, chỉ định và phương pháp đánh giá chức năng thận. Không ngoại suy cho bệnh nhân lọc máu.'],
  compute(p){
    if(p.drug==='apix'){
      const count=criteria(p.age,p.weight,p.scr);
      return {rows:[['Apixaban · rung nhĩ',apixaban_af_dose_mg(p.age,p.weight,p.scr),'mg/lần'],
        ['Tần suất','2 lần/ngày'],['Số tiêu chí đạt',count,'/ 3']],
        steps:['Tuổi ≥80 ('+Number(p.age>=80)+') + cân ≤60 kg ('+Number(p.weight<=60)+') + creatinin ≥1,5 mg/dL ('+Number(p.scr>=1.5)+') = '+count+'.'],
        warnings:['Chỉ áp dụng quy tắc giảm liều trong rung nhĩ. Đối chiếu chức năng thận và chống chỉ định trước khi dùng.']};
    }
    if(p.drug==='lev'){
      const [low,high]=levetiracetam_band(p.indexed);
      return {rows:[['Levetiracetam mỗi 12 giờ',n(low)+'–'+n(high),'mg/lần']],
        steps:['CrCl chuẩn hóa '+n(p.indexed,digitsNear(p.indexed,2,30,50,80))+' '+std+'. Phân bậc theo hàm mục 25.'],
        warnings:['Dùng CrCl chuẩn hóa, không thay bằng giá trị mL/phút. Không áp dụng cho bệnh nhân lọc máu.']};
    }
    if(p.age<75)throw Error('Mục 15.3 chỉ nêu nhánh enoxaparin này từ 75 tuổi.');
    const low=p.absolute<30;
    const rows=low?[['Enoxaparin mỗi 24 giờ',p.weight,'mg/lần']]:
      [['Hai liều đầu mỗi 12 giờ',Math.min(75,p.weight*0.75),'mg/lần'],['Từ liều thứ ba mỗi 12 giờ',p.weight*0.75,'mg/lần']];
    return {rows,steps:[low?'CrCl <30 mL/phút. 1 mg/kg × '+n(p.weight)+' kg.':
      '0,75 mg/kg × '+n(p.weight)+' kg, trần 75 mg cho từng liều trong hai liều đầu.'],
      warnings:['Chỉ cho nhồi máu ST chênh lên từ 75 tuổi. Không bolus. Theo dõi anti-Xa nếu cân dưới 45 kg.']};
  }
};

export default [measured,screening,pea,size,obesityDose,binding,corrected,elderlyRenal,elderlySedation,elderlyDose];
