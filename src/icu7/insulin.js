// Bù điện giải và insulin ICU, mục 5–7. Các nhánh là phép mô phỏng độc lập.
import {n,num,pick} from './shared.js';
import {digitsNear} from '../icu/precision.js';

const dose='đơn vị', daily='đơn vị/ngày', rate='đơn vị/giờ', mg='mg/dL';
const yesNo={yes:'Có',no:'Không'};
const kg=num('kg','Cân nặng','kg',{min:10,max:300});
const sugar=(label='Glucose máu',extras={})=>num('glucose',label,mg,{noGrouping:true,...extras});
const result=(rows,steps,warnings=[])=>({rows,steps,warnings});
const near=(value,...cutoffs)=>n(value,digitsNear(value,3,...cutoffs));
const monitor='Theo dõi glucose mỗi giờ, mỗi 2 giờ khi ổn định. Theo dõi cả kali.';
const usualTarget='Đích glucose 140–180 mg/dL theo ADA hoặc 140–200 mg/dL theo SCCM 2024. Đích 80–110 mg/dL làm tăng nguy cơ hạ đường huyết nặng và tử vong.';
const iv={
  id:'insulin-iv',section:'5.1',title:'Khởi đầu truyền insulin',
  fields:[
    pick('method','Cách tính',{factor:'Hệ số nhân',yale:'Yale · đích 140–180 mg/dL'}),
    sugar(),pick('persistent','Glucose ≥180 mg/dL kéo dài',yesNo),
    num('factor','Hệ số khởi đầu','',{min:0.01,max:0.02,show:p=>p.method==='factor'})
  ],
  sample:{method:'factor',glucose:260,persistent:'yes',factor:0.02},
  sampleNote:'Giả định glucose từ 180 mg/dL trở lên kéo dài.',
  formulas:['Hệ số × (glucose − 60). Hệ số khởi đầu thường 0,01–0,02.','Yale dùng glucose / 200 cho liều bolus và tốc độ đầu, làm tròn đến 0,5 đơn vị.'],
  notes:[usualTarget,'Insulin thường pha trong NaCl 0,9%, nồng độ 0,1–1 đơn vị/mL. Công cụ chỉ tính lúc khởi đầu.',monitor],
  compute({method,glucose,persistent,factor}){
    if(glucose<180||persistent!=='yes')throw Error('Mục 5.1 chỉ nêu khởi đầu khi glucose từ 180 mg/dL trở lên kéo dài.');
    if(method==='factor'){
      const value=factor*(glucose-60);
      return result([['Tốc độ đầu',value,rate,3]],[n(factor,6)+' × ('+n(glucose)+' − 60) = '+n(value)+' '+rate],[monitor]);
    }
    const unrounded=glucose/200;
    const rounded=Math.round(glucose/100)/2;
    const midpoint=Math.floor(glucose/100)*100+50;
    return result([['Bolus Yale',rounded,dose],['Tốc độ đầu',rounded,rate]],
      [near(glucose,midpoint)+' / 200 = '+n(unrounded,digitsNear(unrounded,5,midpoint/200))+'. Làm tròn đến 0,5 được '+n(rounded)+'.'],
      [monitor,...(glucose%100===50?['Giá trị ở giữa hai mức. Ứng dụng làm tròn lên, tài liệu không nêu cách xử lý điểm giữa.']:[])]);
  }
};
const rescueCaution='Mục 7 ghi công thức glucose 50% lấy từ phần mềm và chưa được thẩm định tiến cứu. Đối chiếu phác đồ xử trí hạ đường huyết của cơ sở.';
const lowGlucoseLimit='Mốc 70 mg/dL được lấy từ bảng glucose đói ở mục 5.7 để giới hạn mô phỏng an toàn. Mục 5.1 không quy định ngưỡng này cho glucose 50%.';
const rescue={
  id:'insulin-glucose50',section:'5.1',title:'Glucose 50% khi hạ đường huyết',
  fields:[sugar(),pick('hypo','Đã xác nhận hạ đường huyết và đơn vị mg/dL',yesNo)],
  sample:{glucose:50,hypo:'yes'},sampleNote:'Giả định đã kiểm tra đơn vị mg/dL và xác nhận hạ đường huyết.',
  formulas:['Thể tích glucose 50% (mL) = (100 − glucose máu tính bằng mg/dL) × 0,4.'],
  notes:['Công cụ chỉ tính khi glucose dưới 70 mg/dL và đã xác nhận hạ đường huyết. '+lowGlucoseLimit,rescueCaution,'Dữ liệu hồi cứu gợi ý 0,5. Ca mẫu mục 6 dùng 0,4.'],
  compute({glucose,hypo}){
    if(hypo!=='yes'||glucose>=70)throw Error('Chỉ mô phỏng khi glucose dưới 70 mg/dL và đã xác nhận hạ đường huyết. '+lowGlucoseLimit);
    const value=(100-glucose)*0.4;
    return result([['Thể tích theo công thức',value,'mL',2]],
      ['(100 − '+near(glucose,70)+') × 0,4 ≈ '+n(value,2)+' mL'],[rescueCaution]);
  }
};
const potassiumNote='Mục 5.2 nêu đích kali 4–5 mmol/L, đo lại 2 giờ sau khởi đầu insulin, rồi mỗi 4 giờ đến khi hết toan ceton.';
const crisis={
  id:'insulin-dka',section:'5.2',title:'Toan ceton và tăng áp lực thẩm thấu',
  fields:[
    pick('scenario','Bệnh cảnh',{dka:'Toan ceton chưa hết (DKA)',hhs:'Tăng áp lực thẩm thấu, không nhiễm ceton đáng kể (HHS)'}),
    kg,num('k','Kali máu','mmol/L',{max:20}),
    sugar('Glucose máu',{show:p=>p.scenario==='dka'}),
    pick('hypo','Có hạ đường huyết',yesNo),
    pick('delay','Chậm có đường truyền khi khởi đầu',yesNo,{show:p=>p.scenario==='dka'&&Number(String(p.glucose).replace(',','.'))>=250})
  ],
  sample:{scenario:'dka',kg:70,k:4,glucose:250,hypo:'no',delay:'no'},
  sampleNote:'Ca 70 kg ở mục 6. Giả định kali 4 mmol/L, glucose 250 mg/dL, không hạ đường huyết và không chậm đường truyền. Đổi glucose xuống dưới 250 để thử ví dụ thứ hai.',
  formulas:['DKA dùng 0,1 đơn vị/kg/giờ. Khi glucose dưới 250 mg/dL, hệ số còn 0,05. HHS không nhiễm ceton đáng kể dùng 0,05 đơn vị/kg/giờ.','Bolus 0,1 đơn vị/kg chỉ khi khởi đầu DKA và chậm có đường truyền.'],
  notes:[potassiumNote,'Kali dưới 3,5 mmol/L cần bù 10 mmol/giờ và hoãn insulin đến khi kali trên 3,5 mmol/L. Bicarbonat chỉ được nêu khi pH dưới 7,0.'],
  compute({kg,k,scenario,glucose,hypo,delay}){
    if(k<3.5)throw Error('Kali dưới 3,5 mmol/L. Mục 5.2 yêu cầu hoãn insulin và bù kali, đánh giá lại khi kali trên 3,5 mmol/L.');
    if(k===3.5)throw Error('Kali đúng 3,5 mmol/L. Chưa vượt ngưỡng dùng lại sau khi hoãn. Kiểm tra với phác đồ cơ sở.');
    if(hypo!=='no'||glucose<70)throw Error('Kiểm tra lại hạ đường huyết và đơn vị mg/dL trước khi mô phỏng. Ứng dụng chặn glucose dưới 70 mg/dL để tránh nhầm đơn vị.');
    const dka=scenario==='dka',reduced=dka&&glucose<250;
    const factor=dka&&!reduced?0.1:0.05;
    const rows=[['Insulin thường truyền tĩnh mạch',kg*factor,rate,3]];
    const steps=[n(factor)+' × '+n(kg)+' = '+n(kg*factor)+' '+rate];
    const warnings=[];
    if(reduced)warnings.push('DKA với glucose dưới 250 mg/dL. Tài liệu nêu bổ sung glucose 5–10%, giữ glucose quanh 200 mg/dL đến khi hết toan ceton.');
    if(dka&&!reduced&&delay==='yes'){
      rows.push(['Bolus khi chậm đường truyền',kg*0.1,dose]);
      steps.push('Bolus = 0,1 × '+n(kg)+' = '+n(kg*0.1)+' đơn vị');
    }
    if(k<5)warnings.push('Kali dưới 5 mmol/L. Mục 5.2 nêu bù 20–30 mmol cho mỗi lít dịch và theo dõi kali.');
    warnings.push(potassiumNote);
    return result(rows,steps,warnings);
  }
};
const basalDKA={
  id:'insulin-dka-basal',section:'5.2',title:'Insulin nền trong toan ceton',
  fields:[kg,pick('diagnosis','Mới chẩn đoán, chưa dùng insulin nền tại nhà',yesNo)],
  formulas:['Khoảng insulin nền trong mục 5.2 = cân nặng × 0,15 đến 0,3 đơn vị/kg.'],
  notes:['Mục 5.2 phân biệt liều nền đang dùng tại nhà và khởi đầu ở người mới chẩn đoán.'],
  compute({kg,diagnosis}){
    if(diagnosis!=='yes')throw Error('Không tính liều khởi đầu mới thay cho liều nền đang dùng tại nhà.');
    return result([['Đầu thấp',kg*0.15,dose,3],['Đầu cao',kg*0.3,dose,3]],
      [n(kg)+' × 0,15 = '+n(kg*0.15)+' đơn vị',n(kg)+' × 0,3 = '+n(kg*0.3)+' đơn vị'],
      ['Dùng insulin nền sớm song song với truyền còn tranh luận vì nguy cơ hạ đường huyết và hạ kali. Đây chỉ là khoảng tính theo cân nặng.']);
  }
};
const resolution={
  id:'insulin-dka-end',section:'5.2',title:'Tiêu chí hết toan ceton',
  fields:[num('ketone','Ceton máu','mmol/L',{min:0}),num('ph','pH máu','',{max:14,optional:true}),num('bicarb','Bicarbonat','mmol/L',{optional:true,min:0})],
  formulas:['Ceton máu <0,6 mmol/L và ít nhất một trong hai điều kiện gồm pH ≥7,3 hoặc bicarbonat ≥18 mmol/L.'],
  notes:['Nhập ceton và ít nhất một chỉ số toan kiềm. Công cụ không quyết định ngừng truyền.'],
  compute({ketone,ph,bicarb}){
    if(ph==null&&bicarb==null)throw Error('Cần thêm pH hoặc bicarbonat để đối chiếu.');
    const ok=ph>=7.3||bicarb>=18;
    const status=ketone>=0.6?'Chưa đạt':ok?'Đạt':ph==null||bicarb==null?'Thiếu chỉ số để kết luận':'Chưa đạt';
    const steps=['Ceton '+near(ketone,0.6)+' mmol/L '+(ketone<0.6?'<':'≥')+' 0,6 mmol/L'];
    if(ph!=null)steps.push('pH '+near(ph,7.3)+(ph>=7.3?' ≥ ':' < ')+'7,3');
    if(bicarb!=null)steps.push('Bicarbonat '+near(bicarb,18)+(bicarb>=18?' ≥ ':' < ')+'18 mmol/L');
    return result([['Tiêu chí mục 5.2',status,'']],steps,['Đánh giá riêng việc chuyển sang insulin dưới da.']);
  }
};
const overlap='Tài liệu nêu tiêm insulin nền 2 giờ trước khi ngừng truyền. Với đái tháo đường typ 1, không được ngừng truyền khi chưa có insulin nền.';
const transition={
  id:'insulin-iv-sc',section:'5.3',title:'Chuyển truyền sang tiêm dưới da',
  fields:[
    num('mean','Tốc độ truyền trung bình',rate),
    pick('stable','Trung bình của 6–8 giờ ổn định gần nhất',yesNo),
    pick('naive','Không đái tháo đường và chưa từng dùng insulin trước đợt truyền',yesNo),
    pick('eating','Ăn được',yesNo)
  ],
  sample:{mean:2,stable:'yes',naive:'no',eating:'yes'},
  sampleNote:'Giả định đã ổn định 6–8 giờ, có đái tháo đường và ăn được.',
  formulas:['Ngoại suy 24 giờ = tốc độ trung bình × 24. Tổng liều ngày dưới da ≈ 60% giá trị này, trong đó 50% nền và 50% cho các bữa nếu ăn được.'],
  notes:[overlap,'Không đái tháo đường, chưa từng dùng insulin và nhu cầu ≤2 đơn vị/giờ có thể chỉ cần liều hiệu chỉnh.'],
  compute({mean,stable,naive,eating}){
    if(stable!=='yes')throw Error('Cần tốc độ truyền trung bình của 6–8 giờ ổn định gần nhất.');
    if(naive==='yes'&&mean<=2)throw Error('Theo mục 5.3, trường hợp này có thể chỉ cần liều hiệu chỉnh. Không tự chia liều nền và bữa.');
    const dailyIV=mean*24,total=dailyIV*0.6;
    const rows=[['Tổng ngoại suy dưới da',total,daily,3],['Phần nền',total/2,daily,3]];
    const warnings=[overlap];
    if(eating==='yes')rows.push(['Tổng cho các bữa',total/2,daily,3]);
    else warnings.unshift('Chưa ăn được. Không dùng phần liều theo bữa. Tổng ngoại suy bao gồm cả phần này.');
    return result(rows,[near(mean,2)+' × 24 = '+n(dailyIV)+' đơn vị truyền trong 24 giờ',n(dailyIV)+' × 60% = '+n(total)+' '+daily,n(total)+' × 50% = '+n(total/2)+' đơn vị nền'],warnings);
  }
};
const groups={
  older:['Từ 70 tuổi, gầy, mới tăng đường huyết',0.2,0.3],
  renal:['eGFR dưới 45',0.2,0.25],
  normal:['Thể trạng bình thường, có đái tháo đường',0.4],
  overweight:['Thừa cân',0.5],
  resistant:['Béo phì, dùng corticoid, kháng insulin',0.6,0.8]
};
const scStart={
  id:'insulin-sc',section:'5.4',title:'Khởi đầu dưới da theo cân nặng',
  fields:[kg,pick('group','Nhóm trong bảng 5.4',Object.fromEntries(Object.entries(groups).map(([key,[label]])=>[key,label])))],
  sample:{kg:70,group:'normal'},sampleNote:'Hệ số 0,4 của ca mẫu tương ứng nhóm thể trạng bình thường, có đái tháo đường.',
  formulas:['Tổng liều ngày = cân nặng × hệ số của nhóm. Tài liệu không xếp thứ tự ưu tiên khi thuộc nhiều nhóm.'],
  notes:['Khoảng khởi đầu thường dùng theo ADA trong tài liệu là 0,3–0,6 đơn vị/kg/ngày.'],
  compute({kg,group}){
    const [,low,high]=groups[group];
    const factors=high?[low,high]:[low];
    return result(factors.map((k,i)=>[high?(i?'Đầu cao':'Đầu thấp'):'Tổng liều ngày',kg*k,daily,3]),
      factors.map(k=>n(kg)+' × '+n(k)+' = '+n(kg*k)+' '+daily),
      ['Chỉ xét một nhóm. Nếu có nhiều yếu tố cùng lúc, cần đối chiếu phác đồ cơ sở.']);
  }
};
const empirical='Mục 7 ghi các quy tắc 1800/1500 và 500/450 dựa trên kinh nghiệm, chưa được hướng dẫn nội trú xác nhận.';
const correction={
  id:'insulin-correction',section:'5.5',title:'Hệ số nhạy và liều hiệu chỉnh',
  fields:[
    pick('type','Insulin',{rapid:'Tác dụng nhanh',regular:'Insulin thường'}),
    num('total','Tổng liều ngày',daily),
    sugar('Glucose hiện tại',{optional:true}),num('goal','Glucose đích',mg,{optional:true,noGrouping:true})
  ],
  sample:{type:'rapid',total:40,glucose:250,goal:150},
  formulas:['Hệ số nhạy = 1800 / tổng liều ngày với insulin nhanh, 1500 / tổng liều ngày với insulin thường.',
    'Số gam carbohydrat mỗi đơn vị = 500 / tổng liều ngày với insulin nhanh, 450 / tổng liều ngày với insulin thường.',
    'Liều hiệu chỉnh = (glucose hiện tại − glucose đích) / hệ số nhạy.'],
  notes:[empirical,'Bỏ trống cả hai ô glucose để chỉ tính các hệ số. Mẫu số là tổng liều insulin ngày. Không nhập cân nặng.'],
  compute({type,total,glucose,goal}){
    if((glucose==null)!==(goal==null))throw Error('Nhập cả glucose hiện tại và đích hoặc bỏ trống cả hai.');
    const [sens,carb]=type==='rapid'?[1800,500]:[1500,450];
    const factor=sens/total;
    const rows=[['Hệ số nhạy',factor,'mg/dL mỗi đơn vị',3],['Tỷ lệ carbohydrat',carb/total,'g mỗi đơn vị',3],
      ['Thang hiệu chỉnh mục 5.4',total<40?'Thấp':total<=80?'Vừa':'Cao','']];
    const totalText=near(total,40,80);
    const steps=[n(sens)+' / '+totalText+' ≈ '+n(factor)+' mg/dL mỗi đơn vị',n(carb)+' / '+totalText+' ≈ '+n(carb/total)+' g mỗi đơn vị'];
    const warnings=[empirical];
    if(glucose!=null){
      if(glucose<=goal)warnings.push('Glucose hiện tại không cao hơn đích. Không tính liều bổ sung.');
      else if(goal<70)warnings.push('Ứng dụng chặn đích dưới 70 mg/dL để tránh nhầm đơn vị. Kiểm tra lại nguy cơ hạ đường huyết.');
      else{
        const value=(glucose-goal)/factor;
        const precision=n(glucose)===n(goal)?16:3;
        rows.unshift(['Liều hiệu chỉnh ước tính',value,dose,3]);
        steps.push('('+n(glucose,precision)+' − '+n(goal,precision)+') / ('+n(sens)+' / '+totalText+') ≈ '+n(value)+' đơn vị');
        warnings.push('Kết quả phép chia chưa được làm tròn theo dụng cụ tiêm.');
      }
    }
    return result(rows,steps,warnings);
  }
};
const nutrition={
  id:'insulin-nutrition',section:'5.6',title:'Insulin và dinh dưỡng',
  fields:[
    pick('route','Đường dinh dưỡng',{iv:'Tĩnh mạch',tube:'Qua ống'}),
    num('dextrose','Glucose trong một túi','g',{show:p=>p.route==='iv'}),
    num('carb','Carbohydrat qua ống','g',{show:p=>p.route==='tube'}),
    pick('feeding','Đang duy trì nuôi ăn qua ống',yesNo,{show:p=>p.route==='tube'})
  ],
  sample:{route:'iv',dextrose:250},
  formulas:['Tĩnh mạch dùng tỷ lệ 1 đơn vị insulin thường cho mỗi 10 g glucose trong túi.','Qua ống dùng thêm 1 đơn vị cho mỗi 10–15 g carbohydrat ngoài liều nền.'],
  notes:['Chỉnh hằng ngày khi dinh dưỡng tĩnh mạch. Khi ngừng nuôi ăn đột ngột, tài liệu nêu truyền glucose trong thời gian insulin còn tác dụng.'],
  compute({route,dextrose,carb,feeding}){
    if(route==='iv')return result([['Insulin thường mỗi túi',dextrose/10,dose,3]],[n(dextrose)+' / 10 = '+n(dextrose/10)+' đơn vị'],['Mục 5.6 nêu chỉnh hằng ngày.']);
    if(feeding!=='yes')throw Error('Đã ngừng nuôi ăn. Không tính phần bổ sung. Kiểm tra nguy cơ hạ đường huyết khi insulin còn tác dụng.');
    return result([['Bổ sung ở mức 1 đơn vị/15 g',carb/15,dose,3],['Bổ sung ở mức 1 đơn vị/10 g',carb/10,dose,3]],
      [n(carb)+' / 15 ≈ '+n(carb/15)+' đơn vị',n(carb)+' / 10 = '+n(carb/10)+' đơn vị'],
      ['Khoảng bổ sung cho lượng carbohydrat đã nhập. Không cộng hai đầu khoảng. Mục 5.6 nêu giữ liều nền.']);
  }
};
const steroids={
  id:'insulin-steroid',section:'5.6',title:'Prednison và insulin NPH',
  fields:[
    pick('method','Cách tính',{kg:'NPH theo cân nặng',pred:'Theo mg prednison tương đương',meals:'Tỷ lệ theo bữa với corticoid liều cao hoặc tác dụng dài'}),
    {...kg,show:p=>p.method==='kg'},
    num('pred','Prednison tương đương','mg',{show:p=>p.method==='pred'||p.method==='kg'}),
    num('total','Tổng liều ngày đã điều chỉnh',daily,{show:p=>p.method==='meals'}),
    pick('eating','Ăn được',yesNo,{show:p=>p.method==='meals'})
  ],
  sample:{method:'kg',kg:70,pred:40},
  sampleNote:'Áp dụng ví dụ prednison với cách tính NPH theo cân nặng.',
  formulas:['NPH theo cân nặng = 0,1 đơn vị/kg cho mỗi 10 mg prednison, tối đa 0,4 đơn vị/kg.','Cách khác dùng 0,3–0,5 đơn vị cho mỗi mg prednison tương đương. Không cộng hai cách.',
    'Dexamethason, dùng corticoid nhiều lần/ngày hoặc prednison tương đương trên 40 mg có phần theo bữa 60–70% tổng liều ngày đã điều chỉnh.'],
  notes:['Mục 5.6 nêu NPH cùng lúc với corticoid tác dụng trung bình dùng một lần/ngày. Khi giảm corticoid, cần xem lại insulin trong ngày.'],
  compute({method,kg,pred,total,eating}){
    if(method==='meals'){
      if(eating!=='yes')throw Error('Không tính phần theo bữa khi chưa ăn được.');
      return result([['Theo bữa · mức 60%',total*0.6,daily,3],['Theo bữa · mức 70%',total*0.7,daily,3]],
        [n(total)+' × 60% = '+n(total*0.6)+' '+daily,n(total)+' × 70% = '+n(total*0.7)+' '+daily],
        ['Mục 5.6 không nêu hệ số tăng tổng liều. Đây là tổng phần theo bữa trong ngày.']);
    }
    const warnings=['Các cách tính theo corticoid là lựa chọn riêng biệt. Không cộng kết quả.'];
    if(pred>40)warnings.push('Trên 40 mg prednison tương đương, mục 5.6 còn nêu điều chỉnh tổng liều và phần theo bữa. Không tự tăng tổng liều từ kết quả này.');
    if(method==='pred')return result([['Đầu thấp',pred*0.3,dose,3],['Đầu cao',pred*0.5,dose,3]],
      [near(pred,40)+' × 0,3 = '+n(pred*0.3)+' đơn vị',near(pred,40)+' × 0,5 = '+n(pred*0.5)+' đơn vị'],warnings);
    const cap=kg*0.4,value=Math.min(cap,kg*0.1*(pred/10));
    return result([['NPH theo cân nặng',value,dose,3],['Mức trần',cap,dose,3]],
      ['Lấy giá trị nhỏ hơn giữa 0,1 × '+n(kg)+' × ('+near(pred,40)+' / 10) và 0,4 × '+n(kg)+', được '+n(value)+' đơn vị.'],warnings);
  }
};
const reduce={
  id:'insulin-reduction',section:'5.7',title:'Giảm liều insulin',
  fields:[
    pick('reason','Tình huống',{hypo:'Có hạ đường huyết',fasting:'Theo glucose đói',surgery:'Tối trước mổ',dialysis:'Ngày chạy thận nhân tạo'}),
    num('total','Tổng liều ngày hiện tại',daily,{show:p=>p.reason==='hypo'}),
    num('basal','Liều nền hiện tại',dose,{show:p=>['fasting','surgery','dialysis'].includes(p.reason)}),
    sugar('Glucose đói',{show:p=>p.reason==='fasting'}),
    pick('nph','Insulin nền là NPH',yesNo,{show:p=>p.reason==='surgery'})
  ],
  formulas:['Sau hạ đường huyết, tổng liều ngày còn 80–90%. Khi glucose đói dưới 54 mg/dL, liều nền còn 50%. Từ 54 đến dưới 70 mg/dL, liều nền còn 80%.',
    'Tối trước mổ, liều nền còn 75%, riêng NPH còn 50%. Ngày chạy thận nhân tạo, liều nền còn 75%.'],
  notes:['Chọn từng tình huống riêng. Tài liệu không hướng dẫn cộng dồn các mức giảm. Đây không phải công thức xử trí cấp cứu hạ đường huyết.'],
  compute({reason,glucose,nph,total,basal}){
    const warnings=['Không cộng dồn các mức giảm. Cần đánh giá riêng nếu có nhiều tình huống cùng lúc.'];
    if(reason==='hypo')return result([['Tổng liều sau giảm 20%',total*0.8,daily,3],['Tổng liều sau giảm 10%',total*0.9,daily,3]],
      [n(total)+' × 80% = '+n(total*0.8)+' '+daily,n(total)+' × 90% = '+n(total*0.9)+' '+daily],warnings);
    if(reason==='fasting'&&glucose>=70)return result([['Liều nền',glucose<100?'Cần xem lại liều':'Không có mức giảm trong bảng','']],
      ['Glucose đói '+near(glucose,100)+' mg/dL. Mục 5.7 không có tỷ lệ giảm cụ thể tại mức này.'],warnings);
    const percent=reason==='fasting'?(glucose<54?50:80):reason==='surgery'&&nph==='yes'?50:75;
    const value=basal*(percent/100);
    const context=reason==='fasting'?'Glucose đói '+near(glucose,54,70)+' mg/dL. ':'';
    return result([['Liều nền sau giảm',value,dose,3]],[context+n(basal)+' × '+percent+'% = '+n(value)+' đơn vị'],warnings);
  }
};
export default [iv,rescue,crisis,basalDKA,resolution,transition,scStart,correction,nutrition,steroids,reduce];
