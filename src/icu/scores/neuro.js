import {choice,yesNo,points,total,addScore,scoreDigits} from './fields.js';

// Prefix keys to keep the clinical order (+4 down to −5) in the selector.
const rassLevels=[
  [4,'Hung hãn','Bạo lực, nguy hiểm cho nhân viên'],
  [3,'Rất kích động','Hung hăng, giằng hoặc rút các ống, kể cả ống thông'],
  [2,'Kích động','Thường xuyên cử động không mục đích, chống máy'],
  [1,'Bồn chồn','Lo lắng, cử động không mạnh bạo'],
  [0,'Tỉnh, yên'],
  [-1,'Ngủ gà','Mở mắt và nhìn theo tiếng gọi trên 10 giây'],
  [-2,'An thần nhẹ','Mở mắt và nhìn theo tiếng gọi dưới 10 giây'],
  [-3,'An thần vừa','Cử động hoặc mở mắt khi gọi, không nhìn theo'],
  [-4,'An thần sâu','Chỉ đáp ứng với kích thích cơ học'],
  [-5,'Không đánh thức được','Không đáp ứng với tiếng gọi và kích thích cơ học']
];
const rassChoices=Object.fromEntries(rassLevels.map(([score,...description])=>[
  'r'+score,[score>0?'+'+score:score,...description].join(' · ')
]));
const rass={
  id:'rass',title:'RASS · Kích động và an thần',section:'2.1',keywords:'Richmond Agitation Sedation Scale',
  lead:'Quan sát, gọi tên và yêu cầu mở mắt nhìn. Nếu không đáp ứng, đánh giá đáp ứng với kích thích cơ học. Không chấm khi đang giãn cơ.',
  fields:[choice('level','Biểu hiện quan sát được',rassChoices)],
  example:{level:'r-2'},
  compute:p=>{
    const [score,term]=rassLevels.find(([value])=>'r'+value===p.level);
    return {rows:[['RASS',score,'điểm'],['Mức độ',term]],warnings:score<=-4?['Hoãn CAM-ICU. Không dùng thang đau hành vi ở mức an thần này.']:[]};
  },
  formulas:['Quan sát từ 0 đến +4, đáp ứng tiếng gọi từ −1 đến −3, kích thích cơ học từ −4 đến −5.'],
  notes:['Sổ tay chưa phân định trường hợp nhìn theo đúng 10 giây. Đối chiếu phiếu RASS của khoa.',
    'Đích an thần tùy người bệnh và quy trình của khoa. Các thử nghiệm trong PADIS 2018 dùng khoảng −2 đến +1 cho an thần nhẹ.']
};

function graded(key,label,start,descriptions,extra){
  const options=descriptions.map((text,i)=>[start+i,(start+i)+' · '+text]);
  return choice(key,label,Object.fromEntries(options),extra);
}
const ramsay={
  id:'ramsay',title:'Ramsay · An thần',section:'2.2',keywords:'kích động',
  lead:'Dùng bản ICU 1–6. Bản nội soi 0–6 có cách chấm khác.',
  fields:[graded('level','Đáp ứng',1,[
    'Lo lắng, kích động, bồn chồn','Hợp tác, định hướng, yên','Chỉ đáp ứng với mệnh lệnh',
    'Ngủ, đáp ứng nhanh khi gõ gian mày hoặc có tiếng động lớn','Ngủ, đáp ứng chậm','Không đáp ứng'
  ])],
  example:{level:'3'},
  compute:({level})=>({rows:[['Ramsay',+level,'điểm'],['Mức độ',level==='1'?'Kích động':+level<=3?'An thần nhẹ':'An thần sâu']]}),
  formulas:['Chọn một mức đáp ứng từ 1 đến 6.'],
  notes:['Ramsay gộp lo lắng và kích động vào cùng một mức. Ưu tiên RASS hoặc SAS khi cần phân độ kích động.']
};

const glasgow={
  id:'glasgow',title:'Glasgow và GCS-P',section:'3',keywords:'GCS E V M ý thức hôn mê đồng tử VT',
  lead:'Nếu đặt ống và không đánh giá được lời nói, chọn VT. Chỉ nhập số đồng tử mất phản xạ khi đã đánh giá.',
  fields:[
    graded('eye','Mắt (E)',1,['Không mở','Khi kích thích đau','Khi gọi','Tự nhiên']),
    choice('verbal','Lời nói (V)',{1:'1 · Không đáp ứng',2:'2 · Âm thanh vô nghĩa',3:'3 · Từ ngữ không phù hợp',4:'4 · Lú lẫn',5:'5 · Định hướng đúng',T:'VT · Đặt ống, không đánh giá được'}),
    graded('motor','Vận động (M)',1,['Không đáp ứng','Duỗi','Gấp bất thường','Rút chi (gấp bình thường)','Định vị kích thích đau','Làm theo lệnh']),
    points('pupils','Số đồng tử mất phản xạ',0,2,{optional:true,show:p=>p.verbal!=='T'})
  ],
  example:{eye:'4',verbal:'4',motor:'6',pupils:'1'},
  compute:p=>{
    const components='E'+p.eye+' V'+p.verbal+' M'+p.motor;
    if(p.verbal==='T')return {rows:[['Thành phần Glasgow',components]],warnings:['Ghi VT khi đặt ống. Không quy V thành 1, không tính tổng GCS hay GCS-P.']};
    const score=total([p.eye,p.verbal,p.motor]);
    const rows=[['Glasgow',score,'điểm'],['Thành phần',components],['Phân độ GCS',score<=8?'Nặng':score<=12?'Vừa':'Nhẹ']];
    if(p.pupils!=null)rows.push(['GCS-P',score-p.pupils,'điểm']);
    return {rows};
  },
  formulas:['GCS = E + V + M. Mức nhẹ 13–15, vừa 9–12, nặng ≤8.','GCS-P = GCS trừ số đồng tử mất phản xạ, từ 1 đến 15 điểm.'],
  notes:['Luôn ghi từng thành phần. Có thể dùng FOUR ở người bệnh đặt ống.']
};
const four=addScore({
  id:'four',title:'FOUR · Ý thức',section:'3',keywords:'hôn mê đặt ống phản xạ thân não',
  lead:'Nhập từng điểm đã chấm theo phiếu FOUR gốc. Có thể đánh giá khi người bệnh đặt ống.',
  fields:[points('eye','Mắt',0,4),points('motor','Vận động',0,4),points('brainstem','Phản xạ thân não',0,4),points('breathing','Hô hấp',0,4)],
  example:{eye:'3',motor:'4',brainstem:'4',breathing:'1'},
  formulas:['Cộng 4 thành phần, mỗi phần 0–4 điểm. Tổng từ 0 đến 16.'],
  notes:['Sổ tay chỉ nêu các thành phần và khoảng điểm.']
});

const selfReport='Dùng khi người bệnh có thể tự báo cáo đau.';
const nrs={
  id:'nrs',title:'NRS · Đau tự báo cáo',section:'4.1',keywords:'đánh giá đau bằng số',
  lead:selfReport,fields:[points('score','Mức đau từ 0 đến 10',0,10)],example:{score:'4'},
  compute:({score})=>({rows:[['NRS',+score,'điểm'],['Mức đau',score==='0'?'Không đau':+score<=3?'Nhẹ':+score<=6?'Vừa':'Nặng']]}),
  formulas:['1–3 nhẹ, 4–6 vừa, 7–10 nặng.'],
  notes:['Không quy đổi điểm giữa NRS và CPOT.']
};
const vas={
  id:'vas',title:'VAS · Đau tự báo cáo',section:'4.1',keywords:'thang nhìn tương tự',
  lead:selfReport,fields:[{key:'distance',label:'Khoảng cách trên thang VAS',unit:'mm',min:0,max:100,wide:true}],example:{distance:45},
  compute:({distance})=>({rows:[['VAS',distance,'mm',scoreDigits(distance,2,30,54)],['Mức đau',distance>54?'Nặng':distance>30?'Ít nhất mức vừa':'Chưa vượt 30 mm']]}),
  formulas:['Trên thang 100 mm, >30 mm ít nhất mức vừa, >54 mm nặng.'],
  notes:['Ưu tiên NRS nếu người bệnh có thể dùng thang số.']
};

const behaviorCaution='Không dùng khi giãn cơ hoặc RASS ≤−4.';
const airway=choice('airway','Tình trạng đường thở',{tube:'Đặt ống, thở máy',voice:'Không đặt ống'});
const intubated={show:p=>p.airway==='tube'};
const speaking={show:p=>p.airway==='voice'};
const cpot={
  id:'cpot',title:'CPOT · Đau qua hành vi',section:'4.2',keywords:'đau thở máy không tự báo cáo',
  lead:'Chấm cả lúc nghỉ và khi làm thủ thuật. '+behaviorCaution,
  fields:[
    airway,
    graded('face','Nét mặt',0,['Thư giãn','Căng, nhíu hoặc hạ mày, co quanh mắt','Nhăn nhó, kèm nhắm chặt mắt']),
    graded('movement','Cử động',0,['Không cử động hoặc tư thế bình thường','Bảo vệ, chậm, thận trọng, chạm vào chỗ đau','Bồn chồn, giật ống, cố ngồi dậy, vùng vẫy']),
    graded('tone','Trương lực cơ khi gấp duỗi thụ động chi trên',0,['Không kháng lại','Kháng lại','Kháng mạnh, không hoàn tất động tác']),
    graded('vent','Theo máy',0,['Dễ thở máy, không báo động','Ho nhưng dung nạp, báo động tự hết','Chống máy, báo động thường xuyên'],intubated),
    graded('voice','Phát âm',0,['Giọng bình thường hoặc im lặng','Thở dài, rên','Kêu la, khóc nức nở'],speaking)
  ],
  example:{airway:'tube',face:'1',movement:'1',tone:'1',vent:'0'},
  compute:({airway,...scores})=>{
    const score=total(scores);
    return {rows:[['CPOT',score,'điểm'],['Nhận định',score>=3?'Có khả năng đau':'Dưới ngưỡng 3 điểm']]};
  },
  formulas:['Cộng nét mặt, cử động, trương lực cơ và một trong hai mục theo máy hoặc phát âm. Tổng 0–8, từ 3 điểm có khả năng đau.'],
  notes:['Mô tả tóm tắt, cần đối chiếu phiếu gốc. Độ nhạy thấp hơn khi nghỉ. Không quy đổi sang NRS.']
};
const bps={
  id:'bps',title:'BPS và BPS-NI · Đau qua hành vi',section:'4.3',keywords:'đau thở máy không tự báo cáo',
  lead:'Chọn BPS khi thở máy qua ống, BPS-NI khi không đặt ống. '+behaviorCaution,
  fields:[
    airway,
    graded('face','Nét mặt',1,['Thư giãn','Căng một phần, hạ mày','Căng hoàn toàn, nhắm mắt','Nhăn nhó']),
    graded('arms','Chi trên',1,['Không cử động','Gấp một phần','Gấp hoàn toàn kèm co ngón','Co rút liên tục']),
    graded('vent','Theo máy',1,['Dung nạp','Ho nhưng phần lớn vẫn dung nạp','Chống máy','Không kiểm soát được thông khí'],intubated),
    graded('voice','Phát âm',1,['Không phát âm','Rên thưa (≤3 lần/phút) và ngắn (≤3 giây)','Rên thường xuyên hoặc kéo dài','La hét, than đau hoặc nín thở'],speaking)
  ],
  example:{airway:'voice',face:'2',arms:'1',voice:'2'},
  compute:({airway,...scores})=>({
    rows:[[airway==='tube'?'BPS':'BPS-NI',total(scores),'điểm']],
    warnings:['Ngưỡng BPS khác nhau giữa các nguồn (≥5, ≥6 hoặc >6). Đối chiếu ngưỡng của khoa cho đúng phiên bản.']
  }),
  formulas:['Cộng 3 mục từ 1 đến 4, tổng từ 3 đến 12. BPS-NI thay mục theo máy bằng phát âm.'],
  notes:['Mô tả tóm tắt, cần đối chiếu phiếu gốc.']
};
const painad=addScore({
  id:'painad',title:'PAINAD · Đau ở người sa sút trí tuệ',section:'4.4',keywords:'đau hành vi',
  lead:'Quan sát khoảng 5 phút, nhập điểm từng mục theo phiếu PAINAD gốc. '+behaviorCaution,
  fields:[points('breathing','Kiểu thở',0,2),points('voice','Phát âm tiêu cực',0,2),points('face','Nét mặt',0,2),points('body','Ngôn ngữ cơ thể',0,2),points('consolability','Khả năng dỗ dành',0,2)],
  example:{breathing:'0',voice:'1',face:'1',body:'0',consolability:'0'},
  interpret:score=>score>=2?'Có khả năng đau':'Dưới ngưỡng 2 điểm',
  formulas:['Cộng 5 mục, mỗi mục 0–2 điểm. Tổng 0–10, từ 2 điểm có khả năng đau.'],
  notes:['Sổ tay chỉ tóm tắt các mục. Sinh hiệu đơn thuần không đủ để chẩn đoán đau.']
});

// Visibility is evaluated on raw input, before core.evaluate parses decimal commas.
const rawRass=p=>Number(String(p.rass??'').trim().replace(',','.') || NaN);
const assessable=p=>{
  const score=rawRass(p);
  return Number.isInteger(score)&&score>=-3&&score<=4;
};
const camFeature={0:'Không',1:'Có'};
const cam={
  id:'cam-icu',title:'CAM-ICU · Sàng lọc sảng',section:'5',keywords:'camicu mê sảng RASS',
  lead:'Chỉ chấm khi RASS ≥−3 và không dùng thuốc giãn cơ. Mục 3 xác định từ RASS.',
  fields:[
    {key:'rass',label:'RASS hiện tại (−5 đến +4)',min:-5,max:4,integer:true,wide:true},
    choice('acute','1. Khởi phát cấp hoặc diễn tiến dao động',camFeature,{show:assessable}),
    choice('inattention','2. Mất chú ý (>2 lỗi với chuỗi chữ)',camFeature,{show:p=>assessable(p)&&p.acute==='1'}),
    choice('thinking','4. Tư duy rối loạn (>1 lỗi với câu hỏi và mệnh lệnh)',camFeature,
      {show:p=>rawRass(p)===0&&p.acute==='1'&&p.inattention==='1'})
  ],
  example:{rass:-2,acute:'1',inattention:'1'},
  compute:p=>{
    if(p.rass<-3)throw Error('Hoãn CAM-ICU khi RASS là −4 hoặc −5. Đánh giá lại khi RASS ≥−3.');
    const altered=p.rass!==0;
    const positive=p.acute==='1' && p.inattention==='1' && (altered || p.thinking==='1');
    return {
      rows:[['CAM-ICU',positive?'Dương tính':'Âm tính'],['3. Thay đổi ý thức',altered?'Có':'Không']],
      warnings:positive && p.rass===-2?['An thần có thể ảnh hưởng kết quả. Chấm lại sau khi giảm an thần.']:[]
    };
  },
  formulas:['Dương tính khi có cả mục 1 và 2, kèm mục 3 (RASS khác 0) hoặc mục 4.',
    'Dừng khi mục 1 hoặc 2 là “Không”. Chỉ hỏi mục 4 khi cả hai là “Có” và RASS bằng 0.'],
  notes:['Kết quả sàng lọc cần được đánh giá cùng bệnh cảnh lâm sàng.']
};
const icdsc=addScore({
  id:'icdsc',title:'ICDSC · Sàng lọc sảng',section:'5',keywords:'mê sảng cuối ca',
  lead:'Chấm vào cuối mỗi ca theo phiếu ICDSC. Đánh giá đủ 8 mục.',
  fields:[
    yesNo('awareness','Thay đổi ý thức'),yesNo('inattention','Mất chú ý'),yesNo('orientation','Mất định hướng'),
    yesNo('perception','Ảo giác hoặc hoang tưởng'),yesNo('motor','Kích động hoặc chậm chạp tâm thần vận động'),
    yesNo('speech','Lời nói hoặc cảm xúc không phù hợp'),yesNo('sleep','Rối loạn thức – ngủ'),yesNo('fluctuation','Triệu chứng dao động')
  ],
  example:{awareness:'1',inattention:'1',orientation:'0',perception:'0',motor:'0',speech:'0',sleep:'1',fluctuation:'1'},
  interpret:score=>score>=4?'Gợi ý sảng':score>=1?'Sảng dưới ngưỡng':'Không ghi nhận dấu hiệu',
  formulas:['Cộng 1 điểm cho mỗi dấu hiệu hiện diện. Tổng 0–8, từ 4 điểm gợi ý sảng, 1–3 điểm dưới ngưỡng.'],
  notes:['Một số nguồn đề xuất ngưỡng 3 để tăng độ nhạy, có thể làm tăng chẩn đoán quá mức. Đối chiếu quy trình của khoa.']
});
const tof={
  id:'tof',title:'TOF · Theo dõi giãn cơ',section:'5',keywords:'train of four BIS thuốc giãn cơ',
  lead:'Bảo đảm giảm đau và an thần sâu trước và trong khi giãn cơ.',
  fields:[points('responses','Số đáp ứng trên 4 kích thích',0,4)],example:{responses:'2'},
  compute:p=>({
    rows:[['TOF',+p.responses,'/ 4'],['So với đích thường dùng',+p.responses===0?'Dưới 1 đáp ứng':+p.responses<=2?'Trong khoảng 1–2':'Trên 2 đáp ứng']],
    warnings:['Không dựa vào TOF đơn độc. Khi giãn cơ, RASS, CPOT, BPS và CAM-ICU mất giá trị.']
  }),
  formulas:['Đếm 0–4 đáp ứng trên 4 kích thích. Đích thường dùng là 1–2 đáp ứng.'],
  notes:['Chưa có đích BIS thống nhất khi giãn cơ. Chính thuốc giãn cơ cũng có thể làm giảm BIS.']
};

export default [rass,ramsay,glasgow,four,nrs,vas,cpot,bps,painad,cam,icdsc,tof];
