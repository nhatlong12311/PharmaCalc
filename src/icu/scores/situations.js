import {choice,total,scoreDigits} from './fields.js';

// The handbook gives only four anchors for the first five symptoms.
const anchors=(zero,one,four,seven)=>[zero,one,null,null,four,null,null,seven];
const sensory=stimulus=>[
  'Không',stimulus+' rất nhẹ',stimulus+' nhẹ',stimulus+' vừa',
  'Ảo giác khá nặng','Ảo giác nặng','Ảo giác rất nặng','Ảo giác liên tục'
];
const symptoms=[
  ['nausea','Buồn nôn, nôn',anchors('Không','Buồn nôn nhẹ, không nôn','Buồn nôn từng lúc kèm nôn khan','Buồn nôn liên tục, nôn khan thường xuyên và nôn')],
  ['tremor','Run khi duỗi tay, xòe ngón',anchors('Không','Không thấy nhưng cảm nhận được ở đầu ngón','Vừa khi duỗi tay','Nặng ngay cả khi không duỗi tay')],
  ['sweats','Vã mồ hôi',anchors('Không','Lòng bàn tay hơi ẩm','Giọt mồ hôi rõ trên trán','Ướt đẫm')],
  ['anxiety','Lo âu',anchors('Không, thoải mái','Lo nhẹ','Lo vừa hoặc dè dặt','Tương đương cơn hoảng loạn cấp')],
  ['agitation','Kích động',anchors('Hoạt động bình thường','Hơi nhiều hơn bình thường','Bồn chồn, đứng ngồi không yên mức vừa','Đi tới đi lui hoặc vùng vẫy liên tục')],
  ['touch','Rối loạn xúc giác (ngứa, kim châm, bỏng rát, tê, kiến bò)',sensory('Mức')],
  ['hearing','Rối loạn thính giác',sensory('Âm thanh chói hoặc gây sợ mức')],
  ['vision','Rối loạn thị giác',sensory('Nhạy sáng mức')],
  ['headache','Đau đầu, nặng đầu (không tính chóng mặt)',['Không','Rất nhẹ','Nhẹ','Vừa','Khá nặng','Nặng','Rất nặng','Cực nặng']],
  ['orientation','Định hướng',[
    'Định hướng đúng, cộng liên tiếp được','Không cộng liên tiếp được hoặc không chắc ngày',
    'Sai ngày không quá 2 ngày','Sai ngày quá 2 ngày','Mất định hướng nơi chốn hoặc người'
  ]]
].map(([key,label,descriptions])=>choice(key,label,
  Object.fromEntries(descriptions.map((text,i)=>[i,text?i+' · '+text:String(i)])),
  {show:p=>p.canReport==='yes'}));

const ciwa={
  id:'ciwa-ar',title:'CIWA-Ar · Mức độ cai rượu',section:'9.1',
  keywords:'ciwaar hội chứng cai rượu ASAM 2020 alcohol withdrawal',
  lead:'Chỉ chấm khi người bệnh có thể tự báo cáo triệu chứng. Đối chiếu các mức điểm trung gian với phiếu gốc.',
  fields:[choice('canReport','Người bệnh tự báo cáo được triệu chứng?',{yes:'Có',no:'Không'}),...symptoms],
  example:{canReport:'yes',nausea:1,tremor:4,sweats:1,anxiety:4,agitation:1,touch:0,hearing:0,vision:0,headache:2,orientation:0},
  compute:({canReport,...answers})=>{
    if(canReport!=='yes')throw Error('Không chấm CIWA-Ar khi người bệnh không tự báo cáo được. Xem xét thang khách quan như mMINDS hoặc BAWS theo quy định của khoa.');
    const sum=total(answers);
    return {
      rows:[['Tổng điểm CIWA-Ar',sum,'điểm'],['Mức độ theo ASAM 2020',sum<10?'Nhẹ':sum<19?'Vừa':'Nặng']],
      details:symptoms.map(f=>[f.label,Number(answers[f.key]),'điểm']),
      caveat:'Bản gốc không phân loại mức độ. Ngưỡng khác nhau giữa các nguồn, cần đối chiếu quy định của khoa.'
    };
  },
  formulas:['Cộng 9 mục đầu (0–7 điểm mỗi mục) và định hướng (0–4 điểm). Tổng tối đa 67 điểm.',
    'ASAM 2020 phân mức nhẹ dưới 10 điểm, vừa từ 10 đến 18 điểm và nặng từ 19 điểm.'],
  notes:['CIWA-Ar khó áp dụng ở người bệnh nặng hoặc thở máy. RASS dùng để theo dõi an thần.']
};

const questions=[
  ['Đã có báo cáo kết luận về phản ứng này?',1,0],
  ['Biến cố xuất hiện sau khi dùng thuốc?',2,-1],
  ['Cải thiện khi ngừng thuốc hoặc dùng chất đối kháng?',1,0],
  ['Tái xuất hiện khi dùng lại thuốc?',2,-1],
  ['Có nguyên nhân khác gây ra biến cố?',-1,2],
  ['Phản ứng xuất hiện khi dùng giả dược?',-1,1],
  ['Nồng độ thuốc ở mức độc?',1,0],
  ['Phản ứng nặng hơn khi tăng liều hoặc nhẹ hơn khi giảm liều?',1,0],
  ['Từng có phản ứng tương tự với thuốc cùng loại?',1,0],
  ['Có bằng chứng khách quan về phản ứng?',1,0]
].map(([text,yes,no],i)=>({
  key:'q'+(i+1),label:(i+1)+'. '+text,scores:{yes,no,unknown:0}
}));
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
const naranjo={
  id:'naranjo',title:'Naranjo · Phản ứng có hại của thuốc',section:'9.3',
  keywords:'ADR quy kết nhân quả tác dụng phụ phản ứng bất lợi',
  lead:'Chấm riêng từng thuốc nghi ngờ. Chọn “Không rõ” nếu thiếu dữ liệu hoặc chưa thực hiện phép thử.',
  fields:questions.map(({key,label,scores})=>choice(key,label,{
    yes:'Có ('+signed(scores.yes)+')',no:'Không ('+signed(scores.no)+')',unknown:'Không rõ (0)'
  })),
  example:{q1:'yes',q2:'yes',q3:'yes',q4:'unknown',q5:'no',q6:'unknown',q7:'unknown',q8:'unknown',q9:'no',q10:'yes'},
  compute:p=>{
    const details=questions.map(({key,label,scores})=>[label,scores[p[key]],'điểm']);
    const sum=details.reduce((s,row)=>s+row[1],0);
    const level=sum>=9?'Chắc chắn':sum>=5?'Nhiều khả năng':sum>=1?'Có thể':'Nghi ngờ';
    const unknown=questions.filter(({key})=>p[key]==='unknown').length;
    return {
      rows:[['Tổng điểm Naranjo',sum,'điểm'],['Theo thang Naranjo',level],['Số câu không rõ',unknown,'/ 10']],
      details,
      warnings:unknown?['Bảng trong sổ tay chỉ nêu điểm cho “Có” và “Không”. Ứng dụng quy ước “Không rõ” là 0 điểm. Cần đối chiếu phiếu gốc trước khi quy kết.']:[],
      caveat:'Đánh giá cùng bệnh cảnh và dữ liệu còn thiếu. Nếu nghi tổn thương gan do thuốc, ưu tiên RUCAM.'
    };
  },
  formulas:['Cộng điểm của 10 câu. Ứng dụng tính 0 điểm cho câu chọn “Không rõ”.',
    'Từ 9 điểm là chắc chắn, 5–8 nhiều khả năng, 1–4 có thể, từ 0 trở xuống nghi ngờ.'],
  notes:['Chỉ ghi nhận diễn biến đã quan sát được. Không dùng lại thuốc hoặc dùng giả dược để hoàn thành thang điểm.']
};

// Normalize arithmetic noise at exact cutoffs before both interpretation and display.
const atCutoff=(value,limit)=>Math.abs(value-limit)<=8*Number.EPSILON*limit?limit:value;
const maddrey={
  id:'maddrey',title:'Maddrey sửa đổi · Viêm gan do rượu',section:'9.2',
  keywords:'mDF discriminant function bilirubin PT prothrombin',
  lead:'Dùng thời gian prothrombin (PT) tính bằng giây. Nhập PT chứng của phòng xét nghiệm, không dùng INR.',
  fields:[
    {key:'pt',label:'PT người bệnh',unit:'giây'},
    {key:'control',label:'PT chứng',unit:'giây'},
    {key:'bilirubin',label:'Bilirubin toàn phần',unit:'mg/dL',wide:true}
  ],
  example:{pt:18,control:12,bilirubin:6},
  compute:p=>{
    const difference=p.pt-p.control;
    const result=atCutoff(4.6*difference+p.bilirubin,32);
    return {
      rows:[['Maddrey sửa đổi',result,'điểm',scoreDigits(result,2,32)],['Ngưỡng 32 điểm',result>=32?'Nặng':'Dưới ngưỡng nặng']],
      details:[['PT người bệnh − PT chứng',difference,'giây',2]],
      warnings:difference<0?['PT người bệnh ngắn hơn PT chứng. Kiểm tra lại hai giá trị.']:[],
      caveat:'Phân loại theo giá trị trước khi làm tròn. Không dùng điểm số đơn độc để quyết định điều trị corticosteroid.'
    };
  },
  formulas:['Maddrey sửa đổi = 4,6 × (PT người bệnh − PT chứng) + bilirubin toàn phần (mg/dL).'],
  notes:['Ở người bệnh viêm gan do rượu, từ 32 điểm là mức nặng theo Maddrey sửa đổi.']
};

const rate={key:'rr',label:'Tần số thở',unit:'lần/phút'};
const rsbi={
  id:'rsbi',title:'RSBI · Thở nhanh nông',section:'9',
  keywords:'cai máy thở hô hấp thể tích khí lưu thông rapid shallow breathing index',
  fields:[
    rate,choice('volumeUnit','Đơn vị thể tích',{ml:'mL',l:'L'},{initial:'ml',wide:false}),
    {key:'ml',label:'Thể tích khí lưu thông',unit:'mL',wide:true,min:1,max:10000,noGrouping:true,groupingMax:10000,show:p=>p.volumeUnit==='ml'},
    {key:'litres',label:'Thể tích khí lưu thông',unit:'L',wide:true,min:0.001,max:10,show:p=>p.volumeUnit==='l'}
  ],
  example:{rr:24,ml:400},
  compute:p=>{
    const volume=p.volumeUnit==='ml'?p.ml/1000:p.litres;
    const ratio=atCutoff(p.rr/volume,105);
    return {
      rows:[['RSBI',ratio,'lần/phút/L',scoreDigits(ratio,2,105)],['Mốc tham khảo',ratio>=105?'≥105':'<105']],
      details:[['Thể tích khí lưu thông',volume,'L',3]],
      caveat:'So sánh trước khi làm tròn. Không dùng riêng RSBI để quyết định cai máy.'
    };
  },
  formulas:['RSBI = tần số thở (lần/phút) / thể tích khí lưu thông (L). Đổi mL sang L bằng cách chia cho 1.000.'],
  notes:['Với ngưỡng <105, sổ tay ghi độ nhạy 0,83 và độ đặc hiệu 0,58.']
};

const rox={
  id:'rox',title:'ROX · Oxy lưu lượng cao',section:'9',
  keywords:'HFNC HFNO SpO2 FiO2 đặt ống hô hấp',
  lead:'Dùng SpO₂, FiO₂ và tần số thở đo cùng thời điểm khi đang thở oxy lưu lượng cao.',
  fields:[
    rate,{key:'spo2',label:'SpO₂',unit:'%',min:1,max:100},
    choice('oxygenUnit','Đơn vị FiO₂',{percent:'Phần trăm (%)',fraction:'Phân số (0,21–1)'},{initial:'percent',wide:false}),
    {key:'oxygenPct',label:'FiO₂',unit:'%',min:21,max:100,show:p=>p.oxygenUnit==='percent'},
    {key:'oxygenFraction',label:'FiO₂',min:0.21,max:1,placeholder:'0,21–1',show:p=>p.oxygenUnit==='fraction'}
  ],
  example:{rr:30,spo2:94,oxygenPct:60},
  compute:p=>{
    const fio2=p.oxygenUnit==='percent'?p.oxygenPct/100:p.oxygenFraction;
    const ratio=atCutoff(p.spo2/fio2/p.rr,4.88);
    return {
      rows:[['Chỉ số ROX',ratio,'',scoreDigits(ratio,3,4.88)],['Mốc tham khảo',ratio>=4.88?'≥4,88 · Nguy cơ đặt ống thấp hơn':'<4,88']],
      details:[['SpO₂/FiO₂',p.spo2/fio2,'',2]],
      caveat:'So sánh trước khi làm tròn. Đánh giá cùng thời điểm đo, xu hướng và bệnh cảnh. Không dựa riêng vào ROX để quyết định đặt ống.'
    };
  },
  formulas:['ROX = (SpO₂ dạng phần trăm / FiO₂ dạng phân số) / tần số thở (lần/phút).'],
  notes:['ROX ≥4,88 liên quan đến nguy cơ đặt ống thấp hơn theo sổ tay.']
};

export default [ciwa,maddrey,naranjo,rsbi,rox];
