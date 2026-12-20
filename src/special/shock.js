// Sổ tay ICU tình huống đặc biệt, §§1, 12–14 and 25. Keep CL in L/h
// throughout. Use unrounded clearance in downstream calculations.
import {num,pick,n} from '../icu7/shared.js';
import {cgLimits} from '../icu/renal.js';

const weight=num('kg','Cân nặng','kg',{min:10,max:300});
const auc=num('auc','AUC đích 24 giờ','mg·giờ/L',{noGrouping:true});
const css=num('css','Css đích','mg/L',{noGrouping:true});
const only=mode=>p=>p.mode===mode;
const tdm='Đối chiếu nhãn thuốc và phác đồ tại cơ sở. Ưu tiên nồng độ đo được khi có TDM.';
const aucDose=(cl,auc)=>cl*auc;
const continuous=(cl,css)=>cl*css*24/1000;

const maintenance={
  functions:['dose_from_auc','ci_dose_g_day','css_continuous'],
  id:'sp-maintenance',section:'1',title:'Liều theo AUC, Css và truyền liên tục',
  fields:[pick('mode','Cần tính',{auc:'Liều theo AUC',infusion:'Liều truyền liên tục theo Css',css:'Css từ liều truyền liên tục'}),
    num('cl','Thanh thải toàn phần của thuốc','L/giờ',{noGrouping:true}),
    {...auc,show:only('auc')},{...css,show:only('infusion')},
    num('daily','Liều truyền liên tục','mg/ngày',{show:only('css'),noGrouping:true})],
  sample:{mode:'auc',cl:8.68,auc:500},sampleNote:'Dùng CL đã làm tròn của ví dụ bỏng ở mục 12.2.',
  formulas:['Liều (mg/ngày) = CL × AUC đích 24 giờ.',
    'Truyền liên tục (g/ngày) = CL × Css × 24 / 1000. Css (mg/L) = liều (mg/ngày) / 24 / CL.'],
  notes:['Hàm dùng chung tại mục 25. Nhập CL thuốc tính bằng L/giờ, tránh nhập CrCl tính bằng mL/phút.',tdm],
  compute({mode,cl,auc,css,daily}){
    if(mode==='auc')return {rows:[['Liều theo AUC',aucDose(cl,auc),'mg/ngày']],
      steps:[n(cl)+' × '+n(auc)+' = '+n(aucDose(cl,auc))+' mg/ngày.'],warnings:[tdm]};
    if(mode==='css')return {rows:[['Css dự đoán',daily/24/cl,'mg/L']],
      steps:[n(daily)+' / 24 / '+n(cl)+' ≈ '+n(daily/24/cl)+' mg/L.'],warnings:[tdm]};
    const g=continuous(cl,css);
    return {rows:[['Liều truyền liên tục',g,'g/ngày'],['Cùng liều theo mg',g*1000,'mg/ngày']],
      steps:[n(cl)+' × '+n(css)+' × 24 / 1000 ≈ '+n(g)+' g/ngày.'],warnings:[tdm]};
  }
};

const burnFluid={
  functions:['burn_fluid'],
  id:'sp-burn-fluid',section:'12.2',title:'Bù dịch bỏng · ABA, Parkland và quy tắc số mười',
  fields:[pick('mode','Phương pháp',{aba:'ABA · 2 mL/kg/%TBSA',parkland:'Parkland · 4 mL/kg/%TBSA',ten:'Quy tắc số mười'}),
    weight,num('tbsa','Diện tích bỏng','% TBSA',{min:20,max:100,show:p=>p.mode!=='ten'}),
    num('rounded','Diện tích bỏng đã làm tròn chục','% TBSA',{min:20,max:100,show:only('ten')})],
  sample:{mode:'aba',kg:70,tbsa:40},
  formulas:['24 giờ đầu = 2 (ABA) hoặc 4 (Parkland) × kg × %TBSA. Nửa đầu trong 8 giờ, nửa còn lại trong 16 giờ.',
    'Quy tắc số mười tính mL/giờ bằng %TBSA tròn chục × 10, cộng 100 cho mỗi 10 kg trên 80 kg.'],
  notes:['Người lớn bỏng từ 20% diện tích cơ thể. Nhập 40 cho 40%. Đối chiếu từng phương pháp riêng.'],
  compute({mode,kg,tbsa,rounded}){
    const rows=[],steps=[];
    if(mode==='ten'){
      if(rounded%10)throw Error('Nhập %TBSA tròn chục cho quy tắc số mười.');
      if(kg>80&&kg%10)throw Error('Tài liệu chưa nêu cách làm tròn phần cân lẻ trên 80 kg. Chọn ABA hoặc Parkland.');
      const extra=Math.max(0,kg-80)/10*100;
      rows.push(['Tốc độ theo quy tắc số mười',rounded*10+extra,'mL/giờ']);
      steps.push(n(rounded)+' × 10 + '+n(extra)+' = '+n(rounded*10+extra)+' mL/giờ.');
    }else{
      const factor=mode==='aba'?2:4;
      const total=factor*kg*tbsa;
      rows.push(['Dịch 24 giờ đầu · '+(factor===2?'ABA':'Parkland'),total,'mL'],
        ['8 giờ đầu',total/16,'mL/giờ'],['16 giờ tiếp',total/32,'mL/giờ']);
      steps.push(factor+' × '+n(kg)+' × '+n(tbsa)+' = '+n(total)+' mL.',
        n(total/2)+' / 8 ≈ '+n(total/16)+' mL/giờ. '+n(total/2)+' / 16 ≈ '+n(total/32)+' mL/giờ.');
    }
    rows.push(['Nước tiểu đích từ',0.5*kg,'mL/giờ']);
    steps.push('Nước tiểu đích từ 0,5 × '+n(kg)+' = '+n(0.5*kg)+' mL/giờ.');
    return {rows,steps,warnings:['Mục 12.1 nêu mức khởi đầu ABA và chỉnh theo nước tiểu. Không cộng các phương pháp.']};
  }
};

const burnPK={
  functions:['vanc_cl_burn','pip_cl_burn'],
  id:'sp-burn-pk',section:'12.2',title:'Bỏng · Vancomycin và piperacilin',
  fields:[pick('mode','Mô hình',{vanc:'Vancomycin · Shi theo AUC',pip:'Piperacilin · Jeon theo Css',hill:'Vancomycin · Khoảng liều Hill'}),
    num('crcl','CrCl, ưu tiên đo từ nước tiểu','mL/phút',{noGrouping:true}),
    {...auc,show:only('vanc'),optional:true},
    {...weight,show:p=>p.mode==='hill'||p.mode==='vanc'&&!!p.auc,optional:false},
    num('days','Thời gian sau bỏng','ngày',{min:0,show:only('pip')}),
    {...css,show:only('pip'),optional:true},
    num('age','Tuổi','năm',{min:18,max:120,integer:true,show:only('hill')}),
    num('scr','Creatinin máu','mg/dL',{...cgLimits.mg,show:only('hill')})],
  sample:{mode:'vanc',kg:70,crcl:160,auc:500},
  formulas:['Shi · CL = 6,73 × (CrCl / 111,67)^0,708. Liều (mg/ngày) = CL × AUC.',
    'Jeon · CL = 16,6 × (CrCl / 132) − 0,0874 × ngày sau bỏng. Liều liên tục (g/ngày) = CL × Css × 24 / 1000.',
    'Hill · Nếu CrCl ≥80 mL/phút, 15 mg/kg mỗi 8 giờ. Đổi thành mỗi 6 giờ khi tuổi ≤40 và creatinin ≤0,8 mg/dL.'],
  notes:['Bỏng từ 20% TBSA. Phân biệt sốc bỏng với pha tăng chuyển hóa. Bỏ trống đích AUC hoặc Css nếu chỉ cần CL.',
    'Liều mô phỏng ngoài nhãn. Dùng CL chưa làm tròn. Không phối hợp các mô hình.'],
  compute({mode,crcl,kg,days,auc,css,age,scr}){
    const rows=[],steps=[],warnings=['Mô hình ngoài nhãn. Đánh giá lại pha bỏng, chức năng thận và nồng độ thuốc.'];
    if(mode==='hill'){
      if(crcl<80)throw Error('Mục 12.2 chỉ nêu thuật toán Hill khi CrCl từ 80 mL/phút.');
      const hours=age<=40&&scr<=0.8?6:8;
      rows.push(['Vancomycin theo Hill',15*kg,'mg mỗi '+hours+' giờ']);
      steps.push('15 × '+n(kg)+' = '+n(15*kg)+' mg/lần.',
        hours===6?'Đủ cả hai điều kiện tuổi và creatinin. Khoảng cách 6 giờ.':'Không đủ cả hai điều kiện rút ngắn. Khoảng cách 8 giờ.');
    }else if(mode==='vanc'){
      const cl=6.73*(crcl/111.67)**0.708;
      rows.push(['CL vancomycin · Shi',cl,'L/giờ',2]);
      steps.push('6,73 × ('+n(crcl)+' / 111,67)^0,708 ≈ '+n(cl,5)+' L/giờ.');
      if(auc!=null){
        const daily=aucDose(cl,auc);
        rows.push(['Liều theo AUC',daily,'mg/ngày',1],['Quy theo cân nặng',daily/kg,'mg/kg/ngày',2]);
        steps.push('CL × '+n(auc)+' ≈ '+n(daily,1)+' mg/ngày. Chia '+n(kg)+' kg được '+n(daily/kg,2)+' mg/kg/ngày.');
      }
    }else{
      const cl=16.6*(crcl/132)-0.0874*days;
      if(cl<=0)throw Error('CL theo Jeon không dương. Kiểm tra CrCl, thời gian sau bỏng và phạm vi áp dụng.');
      rows.push(['CL piperacilin · Jeon',cl,'L/giờ',2]);
      steps.push('16,6 × ('+n(crcl)+' / 132) − 0,0874 × '+n(days)+' ≈ '+n(cl,5)+' L/giờ.');
      if(css!=null){
        const g=continuous(cl,css);
        rows.push(['Piperacilin liên tục',g,'g/ngày',2]);
        steps.push('CL × '+n(css)+' × 24 / 1000 ≈ '+n(g,2)+' g/ngày.');
        warnings.push('Tính theo lượng piperacilin. Phân biệt với tổng lượng chế phẩm phối hợp tazobactam.');
      }
    }
    return {rows,steps,warnings};
  }
};

const volume={
  functions:['loading_dose_mg','predicted_peak'],
  id:'sp-load-peak',section:'13.2',title:'Liều nạp và đỉnh dự đoán theo Vd',
  fields:[pick('mode','Cần tính',{load:'Liều nạp theo đích',peak:'Đỉnh từ liều theo cân nặng'}),
    num('vd','Thể tích phân bố theo cân','L/kg'),
    {...weight,show:only('load')},num('target','Nồng độ đích','mg/L',{show:only('load')}),
    num('dose','Liều theo cân nặng','mg/kg',{show:only('peak')})],
  sample:{mode:'load',vd:0.41,kg:70,target:64},
  sampleNote:'Amikacin trong ví dụ mục 13.2. Đích và liều khác nhãn.',
  formulas:['Liều nạp (mg) = nồng độ đích × Vd (L/kg) × cân nặng. Đỉnh dự đoán (mg/L) = liều (mg/kg) / Vd (L/kg).'],
  notes:['Ví dụ gentamicin 7 mg/kg với Vd 0,29 và 0,48 L/kg cho đỉnh lần lượt 24,1 và 14,6 mg/L.',
    'Loại cân dùng cho amikacin thay đổi theo bối cảnh. Xem mục 21.'],
  compute({mode,target,vd,kg,dose}){
    const warnings=['Vd có thể tăng trong hồi sức dịch và giảm khi rút dịch. Đối chiếu giới hạn liều của từng thuốc và đo nồng độ.'];
    if(mode==='peak')return {rows:[['Đỉnh dự đoán',dose/vd,'mg/L',2]],warnings,
      steps:[n(dose)+' / '+n(vd)+' ≈ '+n(dose/vd,2)+' mg/L.']};
    const mg=target*vd*kg;
    warnings.push('Phép tính theo Vd chưa áp trần liều. Riêng amikacin, mục 23 nêu nhãn tối đa 1500 mg/ngày và tránh đỉnh trên 35 mcg/mL.');
    return {rows:[['Liều nạp lý thuyết',mg,'mg',2],['Liều theo cân',mg/kg,'mg/kg',2]],warnings,
      steps:[n(target)+' × '+n(vd)+' × '+n(kg)+' ≈ '+n(mg,2)+' mg.']};
  }
};

const resus={
  functions:[],
  id:'sp-resuscitation',section:'13.2',title:'Sốc nhiễm khuẩn · Dịch hoặc nạp vancomycin',
  fields:[pick('mode','Thông số ban đầu',{fluid:'Dịch tinh thể',vanc:'Vancomycin'}),
    {...weight,key:'fluidKg',label:'Cân nặng tính dịch',show:only('fluid')},
    {...weight,label:'Cân thực (TBW)',show:only('vanc')},
    num('dose','Liều nạp đã chọn','mg/kg',{min:20,max:35,show:only('vanc')})],
  sample:{mode:'vanc',kg:70,dose:25},
  formulas:['Dịch tinh thể theo mốc 30 mL/kg trong 3 giờ. Nếu BMI >30, dùng cân hiệu chỉnh hoặc lý tưởng.',
    'Vancomycin nạp 20–35 mg/kg cân thực, tối đa 3000 mg.'],
  notes:['Ví dụ 70 kg ở mục 13.2 cho 2100 mL dịch. Ba mức 20, 25 và 35 mg/kg lần lượt cho 1400, 1750 và 2450 mg vancomycin.'],
  compute({mode,fluidKg,kg,dose}){
    if(mode==='fluid')return {rows:[['Dịch trong 3 giờ theo mốc 30 mL/kg',30*fluidKg,'mL']],
      steps:['30 × '+n(fluidKg)+' = '+n(30*fluidKg)+' mL.'],
      warnings:['Nếu BMI trên 30, đối chiếu cân hiệu chỉnh hoặc cân lý tưởng theo mục 13.3.']};
    const raw=dose*kg;
    return {rows:[['Vancomycin nạp',Math.min(3000,raw),'mg']],
      steps:[n(dose)+' × '+n(kg)+' = '+n(raw)+' mg.'+(raw>3000?' Áp trần 3000 mg.':'')],
      warnings:['Liều theo y văn ngoài nhãn. Theo dõi vancomycin bằng nồng độ.']};
  }
};

const pump={
  functions:['pump_ml_h'],
  id:'sp-pressor-pump',section:'13.2',title:'Bơm vận mạch · Noradrenalin, vasopressin',
  fields:[pick('mode','Thuốc và cách nhập',{nor:'Noradrenalin dạng base',vaso:'Vasopressin',other:'Biết nồng độ theo mcg/mL'}),
    {...weight,show:p=>['nor','other'].includes(p.mode)},
    num('norDose','Liều noradrenalin base','mcg/kg/phút',{show:only('nor')}),
    num('base','Noradrenalin base trong bơm','mg',{show:only('nor'),noGrouping:true}),
    num('vasoDose','Liều vasopressin','đơn vị/phút',{show:only('vaso')}),
    num('units','Vasopressin trong bơm','đơn vị',{show:only('vaso'),noGrouping:true}),
    num('ml','Thể tích sau pha','mL',{show:p=>['nor','vaso'].includes(p.mode),noGrouping:true}),
    num('dose','Liều đã chọn','mcg/kg/phút',{show:only('other')}),
    num('conc','Nồng độ sau pha','mcg/mL',{show:only('other'),noGrouping:true})],
  sample:{mode:'nor',kg:70,norDose:0.25,base:4,ml:50},
  formulas:['mL/giờ = liều (mcg/kg/phút) × kg × 60 / nồng độ (mcg/mL).',
    'Vasopressin dùng đơn vị/phút × 60 / nồng độ (đơn vị/mL).'],
  notes:['Noradrenalin tính theo dạng base. Mục 13.1 ghi 1 mg base tương ứng khoảng 2 mg tartrat.',
    'Ví dụ vasopressin 0,03 đơn vị/phút với 20 đơn vị trong 50 mL cho 4,5 mL/giờ.'],
  compute({mode,kg,norDose,base,vasoDose,units,ml,dose,conc}){
    const vaso=mode==='vaso',nor=mode==='nor';
    const perMin=vaso?vasoDose:(nor?norDose:dose)*kg;
    const concentration=vaso?units/ml:nor?base*1000/ml:conc;
    const rate=perMin*60/concentration;
    const unit=vaso?'đơn vị':'mcg';
    const warnings=['Đối chiếu nồng độ pha của cơ sở trước khi dùng kết quả.'];
    const steps=[];
    if(nor){
      warnings.push('Chỉ dùng lượng noradrenalin đã quy về base. Kiểm tra dạng ghi trên ống.');
      steps.push(n(base)+' × 1000 / '+n(ml)+' = '+n(concentration,6)+' mcg/mL.');
    }
    if(vaso){
      warnings.push('Trong sốc nhiễm khuẩn, nhãn khởi đầu 0,01 đơn vị/phút. Mức cố định 0,03 đơn vị/phút là thực hành ngoài nhãn.');
      steps.push(n(units)+' / '+n(ml)+' = '+n(concentration,6)+' đơn vị/mL.');
    }else steps.push(n(nor?norDose:dose,6)+' × '+n(kg)+' = '+n(perMin,6)+' mcg/phút.');
    steps.push(n(perMin,6)+' × 60 / '+n(concentration,6)+' ≈ '+n(rate,4)+' mL/giờ.');
    return {rows:[['Tốc độ bơm',rate,'mL/giờ',4],['Liều mỗi phút',perMin,unit+'/phút',6],
      ['Nồng độ sau pha',concentration,unit+'/mL',6]],steps,warnings};
  }
};

// §25 gives the measured ratios as fractions. Do not multiply by the
// per-degree extrapolation or use the rounded ratios from the prose.
const coldRates={
  fentanyl:['Fentanyl',726,1331,'mcg/giờ'],
  propofol:['Propofol',2046,2665,'mg/giờ'],
  morphin:['Morphin',1201,1687,'mg/giờ']
};
const cooling={
  functions:['cl_fraction_hypothermia'],
  id:'sp-cooling',section:'14.2',title:'Hạ thân nhiệt · Thanh thải và tốc độ truyền',
  fields:[pick('mode','Cách đối chiếu',{cyp:'CYP · Ngoại suy theo nhiệt độ',
      fentanyl:'Fentanyl · 33–34 °C',propofol:'Propofol · 33–34 °C',morphin:'Morphin · 33–34 °C',ufh:'Heparin không phân đoạn (UFH)'}),
    num('temp','Nhiệt độ đích','°C',{min:32,max:37.5,show:only('cyp')}),
    num('pct','Mức giảm CL mỗi độ','%/°C',{min:7,max:22,show:only('cyp')}),
    ...Object.entries(coldRates).map(([key,[name,,,unit]])=>
      num(key,name+' trước làm lạnh',unit,{show:only(key),noGrouping:true})),
    num('ufh','UFH trước làm lạnh','đơn vị/giờ',{show:only('ufh'),noGrouping:true})],
  sample:{mode:'cyp',temp:33,pct:7},
  formulas:['Tỷ lệ CL còn lại = (1 − % giảm mỗi độ / 100)^max(0, 37 − nhiệt độ).',
    'Tốc độ mô phỏng = tốc độ cũ × tỷ số CL của thuốc. UFH dùng mức giảm nhu cầu 43–54%.'],
  notes:['Phạm vi kiểm soát chủ động 32–37,5 °C. Số liệu trên người ít và trái chiều. Hiệu ứng có thể kéo dài sau làm ấm.',
    'Ví dụ làm ấm từ 33 lên 37 °C mất 8–16 giờ. Mục 14.1 giới hạn tốc độ ở 0,5 °C/giờ.'],
  compute(p){
    const {mode,temp,pct,ufh}=p;
    if(mode==='cyp'){
      const degrees=Math.max(0,37-temp);
      const fraction=(1-pct/100)**degrees;
      return {rows:[['CL còn lại so với 37 °C',fraction*100,'%',2],['Hệ số CL',fraction,'',5]],
        steps:['(1 − '+n(pct)+' / 100)^'+n(degrees)+' ≈ '+n(fraction,5)+'.'],
        warnings:['Ngoại suy theo mục 25, chưa được thẩm định để chỉnh liều. Không nhân thêm với tỷ số riêng của từng thuốc.']};
    }
    if(mode==='ufh'){
      const low=ufh*(1-0.54),high=ufh*(1-0.43);
      return {rows:[['Khoảng UFH mô phỏng',n(low,2)+'–'+n(high,2),'đơn vị/giờ']],
        steps:[n(ufh)+' × 46% ≈ '+n(low,2)+' và '+n(ufh)+' × 57% ≈ '+n(high,2)+' đơn vị/giờ.'],
        warnings:['Khoảng giảm nhu cầu trong mục 14.1. Theo dõi aPTT mỗi 6 giờ và đánh giá lại khi làm ấm.']};
    }
    const [drug,cold,normal,unit]=coldRates[mode];
    const fraction=cold/normal,rate=p[mode]*fraction;
    return {rows:[[drug+' · Tốc độ mô phỏng ở 33–34 °C',rate,unit,2],['CL còn lại',fraction*100,'%',2]],
      steps:[n(p[mode])+' × ('+cold+' / '+normal+') ≈ '+n(rate,2)+' '+unit+'.'],
      warnings:['Tỷ số trung bình ở 33–34 °C. Đánh giá lại theo thang an thần và theo dõi cả sau khi làm ấm.']};
  }
};

export default [maintenance,burnFluid,burnPK,volume,resus,pump,cooling];
