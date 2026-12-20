// Sổ tay ICU tình huống đặc biệt, phần C §§16–20. Numerical models follow
// §25. Reference-table calculations are marked with the corresponding section.
import {n,num,pick} from '../icu7/shared.js';
import {cgLimits,cockcroftGault} from '../icu/renal.js';
import {digitsNear} from '../icu/precision.js';

const kg=num('kg','Cân nặng','kg',{min:10,max:300});
const crcl=num('crcl','CrCl tuyệt đối','mL/phút',{min:0,noGrouping:true});
const age=num('age','Tuổi','năm',{min:18,max:120,integer:true});
const yesNo={yes:'Có',no:'Không'};
const rateUnit='mcg/kg/phút';
const optional={optional:true};
const noteSample='Số liệu giả định để kiểm tra phép tính.';
const check=(condition,text)=>{if(!condition)throw Error(text)};
const calc=(id,section,title,functions,details)=>({
  id:'sp-'+id,section,title,functions,
  keywords:details.fields.flatMap(f=>[f.label,...Object.values(f.choices||{})]).join(' '),...details
});

// §16
const pregnancyRenal=calc('pregnancy-cg','16.2','CrCl trong thai kỳ · So sánh hai loại cân',['cg'],{
  fields:[age,num('scr','Creatinin máu','mg/dL',cgLimits.mg),{...kg,label:'Cân trước mang thai'},
    {...kg,key:'current',label:'Cân hiện tại',optional:true}],
  sample:{age:30,scr:0.5,kg:58,current:70},
  formulas:['Cockcroft–Gault nữ = (140 − tuổi) × cân nặng × 0,85 / (72 × creatinin).'],
  notes:['Không làm tròn creatinin. Mục 16.1 không dùng eGFR trong thai kỳ. Nếu buộc phải ước tính, dùng cân trước mang thai.',
    'CrCl nước tiểu có ý kiến trái chiều giữa các hướng dẫn ở mục 21.'],
  compute({age,scr,kg,current}){
    const cg=weight=>cockcroftGault({age,scr,weight,sex:'F',si:false}).value;
    const rows=[['CrCl theo cân trước mang thai',cg(kg),'mL/phút',1]];
    if(current)rows.push(['Theo cân hiện tại · Chỉ so sánh',cg(current),'mL/phút',1]);
    return {rows,steps:[...new Set([kg,current].filter(Boolean))].map(w=>
      '(140 − '+age+') × '+n(w)+' × 0,85 / (72 × '+n(scr)+') ≈ '+n(cg(w),1)+' mL/phút.'),
      warnings:['Chỉ ước tính khi cần. Cân hiện tại có thể cho kết quả cao. Không dùng eGFR trong thai kỳ.']};
  }
});

const pregnancyDrug=calc('pregnancy-drug','16.3','Thuốc theo cân nặng trong thai kỳ',[],{
  fields:[pick('drug','Thuốc và chỉ định',{vanco:'Vancomycin · Dự phòng liên cầu nhóm B',
    gent:'Gentamicin',enox:'Enoxaparin · Điều trị',ufh:'Heparin không phân đoạn (UFH)'}),
    {...kg,label:'Cân đã chọn để tính liều'}],
  sample:{drug:'vanco',kg:70},
  formulas:['Vancomycin dự phòng liên cầu nhóm B = 20 mg/kg mỗi 8 giờ, tối đa 2 g/lần.',
    'Gentamicin = 5 mg/kg/ngày. Enoxaparin trong ví dụ 16.2 = 1 mg/kg mỗi 12 giờ.',
    'UFH = 80 đơn vị/kg nạp, sau đó 18 đơn vị/kg/giờ.'],
  notes:['Mục 24 chưa thống nhất loại cân cho gentamicin và heparin trọng lượng phân tử thấp. Xác minh loại cân và chức năng thận trước khi áp dụng.'],
  compute({drug,kg}){
    if(drug==='ufh')return {rows:[['UFH · Liều nạp',80*kg,'đơn vị'],['Truyền',18*kg,'đơn vị/giờ']],
      steps:['80 × '+n(kg)+' = '+n(80*kg)+' đơn vị.','18 × '+n(kg)+' = '+n(18*kg)+' đơn vị/giờ.'],
      warnings:['Mục 16.3 nêu mức lọc dưới 30 hoặc gần sinh, anti-Xa 0,3–0,7. Đối chiếu thời điểm thủ thuật.']};
    if(drug==='vanco')return {rows:[['Dự phòng liên cầu nhóm B',Math.min(20*kg,2000),'mg mỗi 8 giờ']],
      steps:['min(20 × '+n(kg)+', 2000) mg.'],
      warnings:['Ngoài nhãn, chỉ cho dự phòng liên cầu nhóm B. Điều trị vancomycin theo AUC.']};
    const gent=drug==='gent',factor=gent?5:1;
    return {rows:[[gent?'Gentamicin':'Enoxaparin',factor*kg,gent?'mg một lần/ngày':'mg mỗi 12 giờ']],
      steps:[factor+' × '+n(kg)+' = '+n(factor*kg)+' mg.'],
      warnings:['Loại cân chưa thống nhất (mục 24). Kiểm tra lại chức năng thận.',
        gent?'Phác đồ một lần mỗi ngày khác với nhãn chia ba lần.':'Mô phỏng liều điều trị theo ví dụ 16.2. Kiểm tra mốc gây tê trục thần kinh.']};
  }
});

const magnesium=calc('ob-mgso4','16.2','Magnesi sulfat · Kiểm tra tổng 24 giờ',['mgso4_total_24h'],{
  fields:[num('load','Liều nạp','g',{min:0}),num('rate','Tốc độ duy trì','g/giờ',{min:0}),
    pick('renal','Suy thận nặng hoặc nước tiểu dưới 0,5 mL/kg/giờ',yesNo)],
  sample:{load:4,rate:1,renal:'no'},
  formulas:['Tổng magnesi sulfat = liều nạp + 24 × tốc độ truyền mỗi giờ.'],
  notes:['Kiểm tra tổng giả định truyền đủ 24 giờ. Mục 16.3 ghi nhãn tối đa 30–40 g/24 giờ, giảm còn 20 g/48 giờ khi suy thận nặng hoặc nước tiểu dưới 0,5 mL/kg/giờ.',
    'Creatinin 1,0–1,5 mg/dL hoặc thiểu niệu, ACOG nêu duy trì 1 g/giờ và đo mỗi 4 giờ.'],
  compute({load,rate,renal}){
    const total=load+rate*24;
    const warnings=[];
    if(renal==='yes'){
      warnings.push(total>20?'Riêng 24 giờ đã vượt trần 20 g/48 giờ. Không áp dụng tốc độ này suốt 24 giờ.':
        'Nhãn giới hạn tổng 20 g/48 giờ. Cần tính cả lượng đã dùng trong khoảng 48 giờ.');
    }else{
      warnings.push(total>40?'Vượt trần 30–40 g/24 giờ ghi trên nhãn.':'Đối chiếu giới hạn tối đa 30–40 g/24 giờ trên nhãn.');
    }
    warnings.push('Kiểm tra lượng tích lũy và nồng độ magnesi. Đây là tổng giả định, không phải phác đồ truyền.');
    return {rows:[['Tổng giả định trong 24 giờ',total,'g']],warnings,
      steps:[n(load)+' + '+n(rate)+' × 24 = '+n(total)+' g.']};
  }
});

const rid=calc('rid','16.2','Cho con bú · Liều tương đối ở trẻ (RID)',['rid_percent'],{
  fields:[num('milk','Nồng độ thuốc trong sữa','mg/L',{min:0}),
    num('daily','Tổng liều mẹ','mg/ngày',{noGrouping:true}),{...kg,label:'Cân nặng mẹ'},
    num('volume','Lượng sữa trẻ bú','L/kg/ngày',{initial:'0,15'})],
  sample:{milk:1,daily:500,kg:70,volume:0.15},sampleNote:noteSample,
  formulas:['RID (%) = nồng độ thuốc trong sữa × lượng sữa trẻ bú / (liều mẹ mỗi ngày / cân nặng mẹ) × 100.'],
  notes:['Mục 25 dùng mặc định 0,15 L/kg/ngày. Kiểm tra đơn vị lít, không nhập mL.'],
  compute({milk,daily,kg,volume}){
    const infant=milk*volume,mother=daily/kg,percent=infant/mother*100;
    return {rows:[['RID',percent,'%',digitsNear(percent,2,10)],['Liều ở trẻ',infant,'mg/kg/ngày'],['Liều ở mẹ',mother,'mg/kg/ngày']],
      steps:['('+n(milk)+' × '+n(volume)+') / ('+n(daily)+' / '+n(kg)+') × 100 ≈ '+n(percent,digitsNear(percent,2,10))+'%.'],
      warnings:['Mục 16.1 nêu RID dưới 10% thường tương thích, nhưng phải xét riêng từng thuốc. Tránh codein, tramadol, amiodaron và thuốc chống đông uống trực tiếp.']};
  }
});

// §17
const cardiac=calc('cardiac-power','17.2','Công suất tim, chỉ số tim và PAPi',['cpo'],{
  fields:[num('map','MAP','mmHg'),num('co','Cung lượng tim','L/phút'),num('bsa','Diện tích da BSA','m²',optional),
    num('rap','Áp lực nhĩ phải (RAP)','mmHg',{min:0,optional:true}),
    num('pas','Áp lực ĐMP tâm thu','mmHg',optional),num('pad','Áp lực ĐMP tâm trương','mmHg',{...optional,min:0})],
  sample:{map:60,co:3,bsa:1.81},sampleNote:'MAP và cung lượng theo mục 17.2. BSA 1,81 m² là giả định minh họa.',
  formulas:['Công suất tim (CPO) = MAP × cung lượng / 451. Mục 25 còn cho phép trừ RAP khỏi MAP.',
    'Chỉ số tim = cung lượng / BSA. PAPi = (áp lực động mạch phổi tâm thu − tâm trương) / RAP.'],
  notes:['Mục 17.2 nêu CPO dưới 0,6 W gợi ý sốc tim. Chỉ xét mốc này cho công thức dùng MAP chưa trừ RAP.'],
  compute({map,co,bsa,rap,pas,pad}){
    const cpo=map*co/451;
    const rows=[['Công suất tim',cpo,'W',digitsNear(cpo,2,0.6)]];
    const steps=[n(map)+' × '+n(co)+' / 451 ≈ '+n(cpo,digitsNear(cpo,2,0.6))+' W.'];
    if(rap!=null){
      check(rap<map,'Kiểm tra MAP và RAP để có chênh áp dương.');
      rows.push(['CPO có trừ RAP · Mục 25',(map-rap)*co/451,'W']);
      steps.push('('+n(map)+' − '+n(rap)+') × '+n(co)+' / 451.');
    }
    if(bsa){
      rows.push(['Chỉ số tim',co/bsa,'L/phút/m²',2]);
      steps.push(n(co)+' / '+n(bsa)+' ≈ '+n(co/bsa,2)+' L/phút/m².');
    }
    if(pas!=null||pad!=null){
      check(pas!=null&&pad!=null&&rap>0&&pas>pad,'PAPi cần đủ hai áp lực động mạch phổi, tâm thu lớn hơn tâm trương và RAP dương.');
      rows.push(['PAPi',(pas-pad)/rap,'',2]);
      steps.push('PAPi = ('+n(pas)+' − '+n(pad)+') / '+n(rap)+'.');
    }
    return {rows,steps,warnings:cpo<0.6?['CPO dưới 0,6 W gợi ý sốc tim theo mục 17.2.']:[]};
  }
});

const agents=[
  ['dopamine','Dopamin',1],['dobutamine','Dobutamin',1],['epinephrine','Adrenalin',100],
  ['norepinephrine','Noradrenalin',100],['milrinone','Milrinon',10],['vasopressin','Vasopressin',10000]
];
const vis=calc('vis','17.2','Điểm vận mạch và tăng co bóp (VIS)',['vis'],{
  fields:agents.map(([key,name])=>num(key,name,key==='vasopressin'?'đơn vị/kg/phút':rateUnit,{min:0,optional:true})),
  sample:{norepinephrine:0.1,dobutamine:5},
  formulas:['VIS = dopamin + dobutamin + 100 × adrenalin + 100 × noradrenalin + 10 × milrinon + 10000 × vasopressin.'],
  notes:['Chỉ điền thuốc đang dùng. Ô trống được tính bằng 0. Vasopressin phải tính theo từng kg mỗi phút.'],
  compute(p){
    check(Object.keys(p).length>0,'Nhập ít nhất một tốc độ. Nhập 0 nếu đã xác nhận không dùng thuốc vận mạch.');
    const used=agents.filter(([key])=>p[key]!=null);
    const score=used.reduce((s,[key,,factor])=>s+p[key]*factor,0);
    return {rows:[['VIS',score,'điểm']],steps:[used.map(([key,,factor])=>factor+' × '+n(p[key],8)).join(' + ')+' = '+n(score)+'.'],
      warnings:['Vasopressin tính bằng đơn vị/kg/phút. Các thuốc bỏ trống được tính bằng 0.']};
  }
});

const renalRates=[[5,0.20],[10,0.23],[20,0.28],[30,0.33],[40,0.38],[50,0.43]];
const milrinone=calc('milrinone-label','17.2','Milrinon · Nội suy bảng thận',['milrinone_rate_label','pump_ml_h'],{
  fields:[num('indexed','CrCl đã chuẩn hóa','mL/phút/1,73 m²',{min:0}),
    {...kg,optional:true},num('concentration','Nồng độ pha','mcg/mL',{optional:true,noGrouping:true})],
  sample:{indexed:35,kg:70,concentration:200},
  formulas:['CrCl 5 / 10 / 20 / 30 / 40 / 50 ứng với 0,20 / 0,23 / 0,28 / 0,33 / 0,38 / 0,43 mcg/kg/phút.',
    'Nội suy tuyến tính giữa hai mốc. Tốc độ bơm = liều × cân nặng × 60 / nồng độ pha.'],
  notes:['Chỉ nội suy để so sánh, không phải liều khởi đầu trong sốc tim. Mục 24 yêu cầu kiểm tra nồng độ pha tại cơ sở.',
    'Nhập cả cân nặng và nồng độ pha để tính tốc độ bơm.'],
  compute({indexed,kg,concentration}){
    check(!!kg===!!concentration,'Cần đủ cân nặng và nồng độ pha để quy đổi tốc độ bơm.');
    const i=renalRates.findIndex(([x])=>indexed<=x);
    const [x0,y0]=renalRates[Math.max(i-1,0)];
    const [x1,y1]=renalRates[i<0?renalRates.length-1:i];
    const rate=i<=0?y1:y0+(y1-y0)*(indexed-x0)/(x1-x0);
    const rows=[['Đối chiếu bảng thận',rate,rateUnit,5]];
    const steps=[i<=0?'Mục 25 dùng giá trị tại mốc '+x1+'.':
      n(y0)+' + ('+n(y1)+' − '+n(y0)+') × ('+n(indexed)+' − '+x0+') / ('+x1+' − '+x0+').'];
    const warnings=[indexed<10?'CrCl dưới 10. Mục 17.3 nêu chọn thuốc khác khi sốc tim.':
      indexed<=50?'Sốc tim và CrCl 10–50, thực hành bỏ nạp và dùng mức 0,0625–0,125 mcg/kg/phút. Không lấy tốc độ nội suy làm liều thực hành.':
        'CrCl trên 50 nằm ngoài bảng. Hàm ở mục 25 giữ mốc cuối, không dùng giá trị này để kê liều.'];
    if(kg&&indexed>=10&&indexed<=50){
      const pump=r=>r*kg*60/concentration;
      rows.push(['Bơm theo nội suy',pump(rate),'mL/giờ',2],
        ['So sánh mức 0,0625',pump(0.0625),'mL/giờ',2],['So sánh mức 0,125',pump(0.125),'mL/giờ',2]);
      steps.push(n(rate,5)+' × '+n(kg)+' × 60 / '+n(concentration)+' ≈ '+n(pump(rate),2)+' mL/giờ.');
    }
    return {rows,steps,warnings};
  }
});
const furosemide=calc('furosemide-dose','17.2','Furosemid · Từ liều uống tại nhà',[],{
  fields:[num('daily','Liều uống tại nhà','mg/ngày',{noGrouping:true})],
  sample:{daily:80},
  formulas:['Liều tĩnh mạch ngày theo thử nghiệm DOSE = 2,5 × tổng liều uống tại nhà.'],
  notes:['Mục 17.3 đối chiếu natri niệu giờ 2 và lượng nước tiểu.'],
  compute({daily}){
    return {rows:[['Tĩnh mạch theo DOSE',2.5*daily,'mg/ngày']],steps:['2,5 × '+n(daily)+' = '+n(2.5*daily)+' mg/ngày.'],
      warnings:['Mức theo thử nghiệm DOSE, khác liều ghi nhãn cho phù phổi cấp. Theo dõi đáp ứng và chức năng thận.']};
  }
});

// §18
const azole=calc('cni-azole','18.1','Tacrolimus, ciclosporin và azol',['tac_with_azole','csa_with_azole'],{
  fields:[pick('drug','Thuốc nền',{tac:'Tacrolimus',csa:'Ciclosporin'}),
    pick('azole','Azol bắt đầu dùng',{vori:'Voriconazol',posa:'Posaconazol',isa:'Isavuconazol',flu:'Fluconazol'}),
    num('tac','Tacrolimus hiện tại','mg/ngày',{show:p=>p.drug==='tac'}),
    num('csa','Ciclosporin hiện tại','mg/ngày',{show:p=>p.drug==='csa',noGrouping:true})],
  sample:{drug:'tac',azole:'vori',tac:10},
  formulas:['Thêm voriconazol hoặc posaconazol, tacrolimus còn 1/3. Ciclosporin còn 1/2 với voriconazol, 3/4 với posaconazol.'],
  notes:['Đo đáy sau 1–3 ngày. Chỉnh theo nồng độ và tạng ghép. Lập kế hoạch chỉnh lại khi ngừng azol.'],
  compute(p){
    check(['vori','posa'].includes(p.azole),'Mục 18.1 không có tỷ lệ giảm định sẵn cho azol này. Đối chiếu tương tác và theo dõi nồng độ đáy.');
    const tac=p.drug==='tac',daily=p[p.drug],factor=p.azole==='vori'?0.5:0.75;
    const value=tac?daily/3:daily*factor;
    return {rows:[[tac?'Tacrolimus':'Ciclosporin',value,'mg/ngày',3]],
      steps:[n(daily)+(tac?' / 3':' × '+n(factor))+' ≈ '+n(value)+' mg/ngày.'],
      warnings:['Theo dõi đáy trong 1–3 ngày. Đánh giá lại liều khi ngừng azol. Không cộng dồn với phép chỉnh theo đáy.',
        'Mục 18.2 ghi chống chỉ định phối hợp sirolimus hoặc everolimus với hai azol này.']};
  }
});

const conversion=calc('transplant-conversion','18.1','Ghép tạng · Chuyển dạng bào chế',['tac_po_to_iv','mmf_to_ecmps'],{
  fields:[pick('mode','Chuyển dạng',{iv:'Tacrolimus uống sang truyền liên tục',xr:'Tacrolimus sang Envarsus XR',ec:'MMF sang EC-MPS'}),
    num('daily','Tacrolimus uống','mg/ngày',{show:p=>p.mode==='iv'||p.mode==='xr'}),
    num('mmf','Mycophenolat mofetil (MMF)','mg',{show:p=>p.mode==='ec',noGrouping:true})],
  sample:{mode:'iv',daily:10},
  formulas:['Tacrolimus truyền liên tục ≈ liều uống ngày / 4. Envarsus XR = 80% liều uống ban đầu.',
    'EC-MPS (mg) = MMF (mg) × 0,72.'],
  notes:['Kiểm tra đúng dạng bào chế. Các dạng không thay thế trực tiếp theo mg.'],
  compute({mode,daily,mmf}){
    if(mode==='ec')return {rows:[['EC-MPS',mmf*0.72,'mg']],steps:[n(mmf)+' × 0,72 = '+n(mmf*0.72)+' mg.'],
      warnings:['Tỷ lệ quy đổi MMF sang EC-MPS. Đối chiếu dạng bào chế.']};
    const iv=mode==='iv',v=iv?daily/4:daily*0.8;
    return {rows:[[iv?'Tacrolimus truyền liên tục':'Envarsus XR',v,'mg/ngày']],
      steps:[n(daily)+(iv?' / 4':' × 0,8')+' = '+n(v)+' mg/ngày.'],
      warnings:['Tỷ lệ quy đổi chỉ để đối chiếu. Kiểm tra nồng độ và tương tác. Tacrolimus tĩnh mạch chỉ truyền liên tục.']};
  }
});

const ganciclovir=calc('ganciclovir','18.2','Ganciclovir · Liều tấn công theo thận',['ganciclovir_induction'],{
  fields:[kg,crcl,pick('after','Đã xác nhận dùng sau phiên lọc máu',yesNo,{show:p=>String(p.crcl??'').trim()!==''&&Number(String(p.crcl).replace(',','.'))<10})],
  sample:{kg:70,crcl:70},
  formulas:['CrCl ≥70 dùng 5 mg/kg mỗi 12 giờ. Từ 50 đến dưới 70 dùng 2,5 mg/kg mỗi 12 giờ.',
    'Từ 25 đến dưới 50 dùng 2,5 mg/kg mỗi 24 giờ. Từ 10 đến dưới 25 dùng 1,25 mg/kg mỗi 24 giờ. Dưới 10 chỉ có mức sau lọc.'],
  notes:['Chỉ xét liều tấn công. Dòng sau lọc không áp dụng cho CRRT.'],
  compute({kg,crcl,after}){
    if(crcl<10)check(after==='yes','CrCl dưới 10, mục 18.2 chỉ ghi lịch sau lọc máu. Không suy ra lịch khác.');
    const factor=crcl>=70?5:crcl>=25?2.5:1.25;
    const interval=crcl>=50?'Mỗi 12 giờ':crcl>=10?'Mỗi 24 giờ':'Ba lần mỗi tuần sau lọc máu';
    return {rows:[['Ganciclovir tấn công',factor*kg,'mg/lần'],['Lịch theo bảng',interval]],
      steps:[n(factor)+' × '+n(kg)+' = '+n(factor*kg)+' mg.'],warnings:['Đối chiếu lịch theo CrCl và kỹ thuật lọc. Không dùng lịch này cho CRRT.']};
  }
});

const cotrim=calc('cotrim-pcp','18.2','Cotrimoxazol · Viêm phổi do Pneumocystis',[],{
  fields:[kg,crcl],sample:{kg:70,crcl:70},
  formulas:['Trimethoprim điều trị = 15–20 mg/kg/ngày. CrCl 15–30 dùng nửa mức này.'],
  notes:['Tính theo thành phần trimethoprim. Nhãn không khuyến cáo khi CrCl dưới 15 mL/phút.'],
  compute({kg,crcl}){
    check(crcl>=15,'CrCl dưới 15 mL/phút. Nhãn không khuyến cáo theo mục 18.2.');
    const f=crcl<=30?0.5:1;
    return {rows:[['Trimethoprim',n(15*kg*f)+'–'+n(20*kg*f),'mg/ngày']],
      steps:['(15–20) × '+n(kg)+' × '+n(f)+' mg/ngày.'],
      warnings:['Chỉ tính lượng trimethoprim điều trị, không dùng khối lượng toàn viên hoặc liều dự phòng.']};
  }
});

// §19
const seizureDoses={
  lorazepam:['Lorazepam',0.1,4,'Bậc 1. Mục 19.1 ghi có thể lặp lại một lần.'],
  levetiracetam:['Levetiracetam',60,4500,'Bậc 2 theo ESETT, ngoài nhãn. Tài liệu nêu truyền trong 10 phút.'],
  fosphenytoin:['Fosphenytoin',20,1500,'Bậc 2 theo ESETT. Đơn vị là mg PE, không quá 150 mg PE/phút.'],
  valproat:['Valproat',40,3000,'Bậc 2 theo ESETT. Tránh phối hợp carbapenem. Tăng liều không khắc phục tương tác.']
};
const seizure=calc('esett','19.1','Trạng thái động kinh · Lorazepam và ESETT',['esett_dose','lorazepam_dose'],{
  fields:[pick('drug','Thuốc',Object.fromEntries(Object.entries(seizureDoses).map(([key,[label]])=>
    [key,(key==='lorazepam'?'Bậc 1 · ':'Bậc 2 · ')+label]))),kg],
  sample:{drug:'levetiracetam',kg:70},
  formulas:['Lorazepam 0,1 mg/kg, tối đa 4 mg/lần.',
    'ESETT dùng một trong ba thuốc. Levetiracetam 60 mg/kg, tối đa 4500 mg. Fosphenytoin 20 mg PE/kg, tối đa 1500 mg PE. Valproat 40 mg/kg, tối đa 3000 mg.'],
  notes:['Phân biệt liều cho trạng thái động kinh với liều duy trì. PE là đương lượng phenytoin.'],
  compute({drug,kg}){
    const [name,factor,cap,warning]=seizureDoses[drug];
    const dose=Math.min(factor*kg,cap),unit=drug==='fosphenytoin'?'mg PE':'mg';
    const rows=[[name,dose,unit]];
    const steps=['min('+n(factor)+' × '+n(kg)+', '+cap+') = '+n(dose)+' '+unit+'.'];
    if(drug==='fosphenytoin'){
      rows.push(['Thời gian tối thiểu',Math.ceil(dose/150*100)/100,'phút']);
      steps.push(n(dose)+' mg PE / 150 mg PE/phút, làm tròn lên 0,01 phút để không vượt tốc độ tối đa.');
    }
    return {rows,steps,warnings:[warning]};
  }
});
const osmolality=calc('neuro-osm','19.2','Áp lực và khoảng trống thẩm thấu',['calc_osm'],{
  fields:[num('na','Natri','mmol/L',{max:300}),num('glucose','Glucose','mg/dL',{min:0}),
    num('bun','BUN','mg/dL',{min:0}),num('measured','Thẩm thấu đo được','mOsm/kg',optional)],
  sample:{na:138,glucose:180,bun:28,measured:320},sampleNote:noteSample,
  formulas:['Áp lực thẩm thấu tính = 2 × natri + glucose / 18 + BUN / 2,8. Khoảng trống = đo − tính.'],
  notes:['Nhập BUN, không nhập urê. Các nguồn ở mục 19.2 nêu ngưỡng ngừng mannitol khác nhau.'],
  compute({na,glucose,bun,measured}){
    const osm=2*na+glucose/18+bun/2.8;
    const rows=[['Áp lực thẩm thấu tính',osm,'mOsm/kg',digitsNear(osm,2,320)]];
    const steps=['2 × '+n(na)+' + '+n(glucose)+' / 18 + '+n(bun)+' / 2,8.'];
    if(measured){
      const gap=measured-osm;
      rows.push(['Khoảng trống',gap,'mOsm/kg',digitsNear(gap,2,10,20)]);
      steps.push(n(measured)+' − '+n(osm)+' ≈ '+n(gap)+' mOsm/kg.');
    }
    return {rows,steps,warnings:['Mục 19.1 ghi natri dưới 155 mmol/L và thẩm thấu dưới 320 mOsm/kg. Ngưỡng khoảng trống để ngừng mannitol khác nhau, trên 10 hoặc từ 20 tùy nguồn.']};
  }
});
const osmLoad=calc('osm-load','19.2','Tải thẩm thấu · Mannitol và muối ưu trương',[],{
  fields:[kg,num('dose','Mannitol','g/kg',{min:0.25,max:1})],
  sample:{kg:70,dose:0.5},
  formulas:['Mannitol = 5,5 mOsm/g. Muối 3% = 1,026 mOsm/mL. Muối 23,4% = 8 mOsm/mL.'],
  notes:['Khoảng 0,25–1 g/kg theo mục 19.3. Nhãn nêu mannitol 0,25 g/kg mỗi 6–8 giờ.'],
  compute({kg,dose}){
    const g=kg*dose,load=g*5.5;
    return {rows:[['Tải thẩm thấu',load,'mOsm'],['Mannitol',g,'g'],['Muối 3% cùng tải',load/1.026,'mL',2],
      ['Muối 23,4% cùng tải',load/8,'mL',2]],steps:[n(kg)+' × '+n(dose)+' × 5,5 = '+n(load)+' mOsm.','Chia tải cho 1,026 hoặc 8 để tính thể tích tương đương.'],
      warnings:['Chỉ so sánh tải thẩm thấu, không dùng thể tích quy đổi làm liều thay thế. Mục 19.3 nêu muối 23,4% đường trung tâm.']};
  }
});
const pcc=calc('pcc-warfarin','19.2','PCC bốn yếu tố · Đảo ngược warfarin',['pcc_warfarin'],{
  fields:[num('inr','INR',''),kg],sample:{inr:5,kg:70},
  formulas:['Tính tối đa 100 kg. INR từ 2 đến dưới 4 dùng 25 đơn vị/kg, INR 4–6 dùng 35, trên 6 dùng 50.',
    'Giới hạn tương ứng 2500, 3500 và 5000 đơn vị.'],
  notes:['Mục 19.3 ghi PCC cho warfarin kèm vitamin K 10 mg. Không áp dụng công thức theo INR cho thuốc ức chế Xa.'],
  compute({inr,kg}){
    if(inr<2)return {rows:[['PCC theo hàm mục 25',0,'đơn vị']],steps:['INR dưới 2.'],
      warnings:['INR dưới 2 nằm ngoài các mức ở bảng 19.2. Hàm trả về 0, không suy ra quyết định điều trị.']};
    const factor=inr<4?25:inr<=6?35:50,w=Math.min(kg,100);
    return {rows:[['PCC bốn yếu tố',factor*w,'đơn vị'],['Giới hạn',factor*100,'đơn vị']],
      steps:[factor+' × min('+n(kg)+', 100) = '+n(factor*w)+' đơn vị.'],
      warnings:['Chỉ dùng bảng này cho warfarin. Mục 19.3 ghi kèm vitamin K 10 mg.']};
  }
});
const protamine=calc('protamine','19.2','Protamin · Đảo ngược enoxaparin',['protamine_for_enoxaparin'],{
  fields:[num('dose','Enoxaparin đã tiêm','mg'),num('hours','Thời gian sau tiêm','giờ',{min:0})],
  sample:{dose:80,hours:9},sampleNote:noteSample,
  formulas:['Trong 8 giờ dùng tỷ lệ 1 mg/mg. Quá 8 đến 12 giờ dùng 0,5 mg/mg. Tối đa 50 mg. Hàm ở mục 25 trả 0 sau 12 giờ.'],
  notes:['Đối chiếu mốc 12 giờ trong mã Python vì mục 19.2 chỉ nêu mốc 8 giờ. Không áp dụng cho heparin không phân đoạn.'],
  compute({dose,hours}){
    const factor=hours>12?0:hours<=8?1:0.5;
    return {rows:[['Protamin theo hàm mục 25',Math.min(50,dose*factor),'mg']],
      steps:['min('+n(dose)+' × '+n(factor)+', 50) mg.'],
      warnings:factor?['Chỉ mô phỏng sau enoxaparin. Giới hạn trong bản gộp là 50 mg.']:
        ['Sau 12 giờ, mã mục 25 trả 0. Mục 19.2 không nêu mốc này. Đối chiếu phác đồ đảo ngược tại cơ sở.']};
  }
});

// §20
const mascc=calc('mascc','20.2','MASCC · Sốt giảm bạch cầu hạt',['mascc'],{
  fields:[pick('burden','Mức độ triệu chứng',{mild:'Nhẹ · 5 điểm',moderate:'Vừa · 3 điểm',none:'Không cộng điểm · 0'}),
    pick('hypotension','Tụt huyết áp',yesNo),pick('copd','Bệnh phổi tắc nghẽn mạn tính',yesNo),
    pick('solid','U đặc hoặc chưa nhiễm nấm',yesNo),pick('dehydration','Mất nước',yesNo),
    pick('outpatient','Ngoại trú',yesNo),age],
  sample:{burden:'moderate',hypotension:'yes',copd:'no',solid:'yes',dehydration:'no',outpatient:'no',age:45},
  formulas:['Cộng điểm triệu chứng, không tụt huyết áp (5), không COPD (4), u đặc hoặc chưa nhiễm nấm (4), không mất nước (3), ngoại trú (3), tuổi dưới 60 (2).'],
  notes:['MASCC dưới 21 là nguy cơ cao theo mục 20.1.'],
  compute(p){
    const scores=[{mild:5,moderate:3,none:0}[p.burden],p.hypotension==='no'?5:0,p.copd==='no'?4:0,
      p.solid==='yes'?4:0,p.dehydration==='no'?3:0,p.outpatient==='yes'?3:0,p.age<60?2:0];
    const total=scores.reduce((sum,v)=>sum+v,0);
    return {rows:[['MASCC',total,'điểm'],['Phân tầng',total<21?'Nguy cơ cao':'Từ 21 điểm']],
      steps:[scores.join(' + ')+' = '+total+' điểm.'],
      warnings:['Đối chiếu toàn cảnh lâm sàng. Mục 20.1 nêu kháng sinh trong 1 giờ.']};
  }
});
const lee=calc('meropenem-lee','20.2','Meropenem · Mô hình Lee và Css',['meropenem_lee','css_continuous'],{
  fields:[crcl,kg,num('daily','Liều truyền liên tục','g/ngày',optional)],
  sample:{crcl:150,kg:70,daily:6},
  formulas:['CL = 9,7 × CrCl / 120. Vd = 14,6 × cân nặng / 61.',
    'Css = liều mỗi ngày (mg) / 24 / CL (L/giờ).'],
  notes:['Mô hình cho sốt giảm bạch cầu hạt. Mục 20.3 nêu truyền liên tục đến 6 g/ngày khi ARC hoặc MIC cao.'],
  compute({crcl,kg,daily}){
    const cl=9.7*crcl/120,vd=14.6*kg/61;
    const rows=[['Thanh thải meropenem',cl,'L/giờ',2],['Thể tích phân bố',vd,'L',2]];
    const steps=['9,7 × '+n(crcl)+' / 120 ≈ '+n(cl,4)+' L/giờ.','14,6 × '+n(kg)+' / 61 ≈ '+n(vd,4)+' L.'];
    const warnings=['Mô hình Lee. Truyền liên tục ngoài nhãn. Nếu có nồng độ đo được, ưu tiên nồng độ thực.'];
    if(daily){
      check(cl>0,'Không thể tính Css khi thanh thải bằng 0.');
      rows.push(['Css mô phỏng',daily*1000/24/cl,'mg/L',2]);
      steps.push(n(daily)+' × 1000 / 24 / CL, dùng CL chưa làm tròn.');
      if(daily>6)warnings.unshift('Liều nhập vượt mức 6 g/ngày nêu ở mục 20.3.');
    }
    return {rows,steps,warnings};
  }
});
const tocilizumab=calc('tocilizumab-crs','20.1','Tocilizumab · Hội chứng giải phóng cytokin',['tocilizumab_crs'],{
  fields:[kg],sample:{kg:70},
  formulas:['Mục 20.1 ghi 8 mg/kg, tối đa 800 mg. Mục 25 có thêm nhánh dưới 30 kg dùng 12 mg/kg.'],
  notes:['Chỉ xét người lớn. Tài liệu nêu khoảng cách ít nhất 8 giờ, tối đa bốn liều.'],
  compute({kg}){
    const low=kg<30,factor=low?12:8;
    const rows=[['Theo hàm mục 25',Math.min(factor*kg,800),'mg/lần']];
    const warnings=['Chỉ người lớn. Khoảng cách ít nhất 8 giờ, tối đa bốn liều.'];
    if(low){
      rows.push(['Theo bảng 20.1',8*kg,'mg/lần']);
      warnings.unshift('Dưới 30 kg, hai phần của tài liệu khác nhau. Chưa chọn được liều từ bản gộp, cần xác minh trước khi dùng.');
    }
    return {rows,warnings,steps:['min('+factor+' × '+n(kg)+', 800) mg.']};
  }
});
const glucarpidase=calc('glucarpidase','20.1','Glucarpidase · Methotrexat liều cao',[],{
  fields:[kg],sample:{kg:70},
  formulas:['Glucarpidase = 50 đơn vị/kg.'],
  notes:['Mục 20.1 nêu dịch ít nhất 2,5 L/m²/ngày và pH nước tiểu từ 7. Leucovorin theo nồng độ.'],
  compute({kg}){
    return {rows:[['Glucarpidase',50*kg,'đơn vị']],steps:['50 × '+n(kg)+' = '+n(50*kg)+' đơn vị.'],
      warnings:['Chỉ quy đổi theo cân nặng, không xác định chỉ định. Đối chiếu nồng độ methotrexat và phác đồ tại cơ sở.']};
  }
});

export default [
  pregnancyRenal,pregnancyDrug,magnesium,rid,
  cardiac,vis,milrinone,furosemide,
  azole,conversion,ganciclovir,cotrim,
  seizure,osmolality,osmLoad,pcc,protamine,
  mascc,lee,tocilizumab,glucarpidase
];
