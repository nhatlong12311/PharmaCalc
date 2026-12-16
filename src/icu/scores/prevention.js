import {addScore,choice,points,total,yesNo} from './fields.js';

const vteCaution='Khả năng phân biệt nguy cơ huyết khối của các thang điểm còn hạn chế ở ICU. Đánh giá cả nguy cơ chảy máu và chống chỉ định trước khi cân nhắc dự phòng.';
const risk=(value,warning)=>({rows:[['Nguy cơ',value]],warnings:[warning]});

const padua=addScore({
  id:'padua',section:'8.2',title:'Padua · Huyết khối nội khoa',
  keywords:'dự phòng huyết khối tĩnh mạch VTE',
  fields:[
    yesNo('cancer','Ung thư đang hoạt động',3),
    yesNo('vte','Tiền sử huyết khối tĩnh mạch (trừ tĩnh mạch nông)',3),
    yesNo('bed','Nằm tại giường ≥3 ngày',3),
    yesNo('thrombophilia','Tình trạng tăng đông đã biết',3),
    yesNo('trauma','Chấn thương hoặc phẫu thuật trong 1 tháng qua',2),
    yesNo('age','Tuổi ≥70'),
    yesNo('failure','Suy tim hoặc suy hô hấp'),
    yesNo('ischemia','Nhồi máu cơ tim cấp hoặc đột quỵ thiếu máu'),
    yesNo('infection','Nhiễm trùng cấp hoặc bệnh thấp'),
    yesNo('bmi','BMI ≥30 kg/m²'),
    yesNo('hormones','Đang dùng hormon')
  ],
  example:{cancer:0,vte:0,bed:3,thrombophilia:0,trauma:0,age:1,failure:0,ischemia:0,infection:0,bmi:0,hormones:0},
  formulas:['Cộng điểm 11 yếu tố (0–20). Từ 4 điểm là nguy cơ huyết khối cao.'],
  notes:['Mỗi dòng chỉ tính một lần, ngay cả khi có cả hai tình trạng trong dòng đó. Trong nghiên cứu gốc, tỷ lệ huyết khối khi không dự phòng là 11,0% ở nhóm ≥4 điểm và 0,3% ở nhóm dưới 4 điểm.'],
  interpret:n=>risk(n>=4?'Cao':'Dưới ngưỡng cao',vteCaution)
});

const improveVte=addScore({
  id:'improve-vte',section:'8.3',title:'IMPROVE · Huyết khối nội khoa',
  keywords:'dự phòng huyết khối tĩnh mạch VTE',
  fields:[
    yesNo('vte','Tiền sử huyết khối tĩnh mạch',3),
    yesNo('thrombophilia','Tăng đông',2),
    yesNo('paralysis','Liệt chi dưới',2),
    yesNo('cancer','Ung thư',2),
    yesNo('bed','Bất động ≥7 ngày'),
    yesNo('icu','Nằm ICU hoặc đơn vị mạch vành'),
    yesNo('age','Tuổi >60')
  ],
  example:{vte:0,thrombophilia:0,paralysis:0,cancer:2,bed:0,icu:1,age:1},
  formulas:['Theo mục 8.1, 0–1 điểm là nguy cơ thấp, 2–3 vừa và ≥4 cao.'],
  notes:[vteCaution],
  interpret:n=>risk(n>=4?'Cao':n>=2?'Vừa':'Thấp',
    'Ngưỡng xác định có nguy cơ là ≥2 hoặc ≥3 tùy nguồn. Đối chiếu quy trình của khoa trước khi sử dụng.')
});

const icuVte=addScore({
  id:'icu-vte',section:'8.3',title:'ICU-VTE · Huyết khối ở hồi sức',
  keywords:'dự phòng huyết khối tĩnh mạch icu vte catheter ống thông tĩnh mạch trung tâm Hb huyết sắc tố',
  fields:[
    yesNo('line','Ống thông tĩnh mạch trung tâm',5),
    yesNo('bed','Bất động ≥4 ngày',4),
    yesNo('vte','Tiền sử huyết khối tĩnh mạch',4),
    yesNo('ventilation','Thở máy',2),
    yesNo('hb','Huyết sắc tố (Hb) thấp nhất ≥9 g/dL',2),
    yesNo('platelets','Tiểu cầu lúc nhập >250 × 10⁹/L')
  ],
  example:{line:5,bed:4,vte:0,ventilation:2,hb:2,platelets:0},
  formulas:['0–8 điểm là nguy cơ thấp, 9–14 vừa và 15–18 cao.'],
  notes:['Tỷ lệ huyết khối tương ứng trong sổ tay là 0,3%, 3,6% và 17,7%. Đây là tỷ lệ theo nhóm nghiên cứu.'],
  interpret:n=>risk(n>=15?'Cao':n>=9?'Vừa':'Thấp',vteCaution)
});

const khorana=addScore({
  id:'khorana',section:'8.3',title:'Khorana · Huyết khối khi hóa trị',
  keywords:'dự phòng VTE ung thư hóa trị ngoại trú u lympho lymphoma Hb huyết sắc tố',
  lead:'Dành cho người bệnh ung thư hóa trị ngoại trú. Thang này chưa được thẩm định ở ICU.',
  fields:[
    choice('site','Loại ung thư',{
      0:'Khác · 0 điểm',
      1:'Phổi, u lympho, phụ khoa, bàng quang hoặc tinh hoàn · 1 điểm',
      2:'Dạ dày hoặc tụy · 2 điểm'
    }),
    yesNo('platelets','Tiểu cầu ≥350 × 10⁹/L'),
    yesNo('hb','Huyết sắc tố (Hb) <10 g/dL hoặc dùng thuốc kích tạo hồng cầu'),
    yesNo('wbc','Bạch cầu >11 × 10⁹/L'),
    yesNo('bmi','BMI ≥35 kg/m²')
  ],
  example:{site:1,platelets:1,hb:0,wbc:0,bmi:0},
  formulas:['Cộng điểm loại ung thư và bốn yếu tố còn lại. Ngưỡng tham khảo của sổ tay là ≥2.'],
  notes:['Huyết sắc tố thấp và thuốc kích tạo hồng cầu được tính chung tối đa 1 điểm.'],
  interpret:n=>({
    rows:[['Ngưỡng ≥2 điểm',n>=2?'Đạt':'Chưa đạt']],
    warnings:['Chưa thẩm định ở ICU. Không dùng kết quả này để quyết định dự phòng ở người bệnh hồi sức.']
  })
});

const improveBleeding=addScore({
  id:'improve-bleeding',section:'8.4',title:'IMPROVE · Chảy máu khi dự phòng',
  keywords:'xuất huyết bleeding huyết khối nội khoa catheter ống thông tĩnh mạch trung tâm',
  fields:[
    yesNo('ulcer','Loét dạ dày – tá tràng đang hoạt động',4.5),
    yesNo('bleeding','Chảy máu trong 3 tháng trước nhập viện',4),
    yesNo('platelets','Tiểu cầu <50 × 10⁹/L',4),
    choice('age','Tuổi',{0:'Dưới 40 · 0 điểm',1.5:'40–84 · 1,5 điểm',3.5:'Từ 85 · 3,5 điểm'}),
    yesNo('liver','Suy gan (INR >1,5)',2.5),
    choice('renal','Mức lọc cầu thận (mL/phút)',{
      0:'≥60 · 0 điểm',1:'Từ 30 đến dưới 60 · 1 điểm',2.5:'Dưới 30 · 2,5 điểm'
    }),
    yesNo('icu','Nằm ICU hoặc đơn vị mạch vành',2.5),
    yesNo('line','Ống thông tĩnh mạch trung tâm',2),
    yesNo('rheumatic','Bệnh thấp',2),
    yesNo('cancer','Ung thư hiện tại',2),
    yesNo('male','Nam giới')
  ],
  example:{ulcer:0,bleeding:0,platelets:0,age:1.5,liver:0,renal:0,icu:2.5,line:2,rheumatic:0,cancer:0,male:1},
  formulas:['Chỉ chọn một nhóm tuổi và một mức chức năng thận. Tổng ≥7 điểm là nguy cơ chảy máu cao.'],
  notes:['Nam 40–84 tuổi nằm ICU và có ống thông tĩnh mạch trung tâm đã đủ 7 điểm. Trong nghiên cứu thẩm định tiến cứu, AUC là 0,68 cho chảy máu có ý nghĩa lâm sàng và 0,73 cho chảy máu nặng.'],
  interpret:(n,p)=>{
    const result=risk(n>=7?'Cao':'Dưới ngưỡng cao',
      'Ngưỡng ≥7 kém đặc hiệu ở ICU. Không dùng điểm này đơn độc để ngừng kháng đông.');
    if(p.renal==='1')result.warnings.push('Mục 8.4 dùng khoảng 30–59 cho suy thận vừa. Một số nguồn dùng 30–50. Cần đối chiếu phiếu gốc.');
    return result;
  }
});

const stressFactor=(key,label)=>choice(key,label,{0:'Không',1:'Có'});
const stressUlcer={
  id:'stress-ulcer',section:'8.6',title:'Loét do căng thẳng sinh lý · Yếu tố nguy cơ',
  keywords:'dự phòng loét stress xuất huyết tiêu hóa SCCM ASHP',
  lead:'Bảng kiểm ba yếu tố nguy cơ theo SCCM/ASHP 2024.',
  fields:[
    stressFactor('coagulopathy','Rối loạn đông máu'),
    stressFactor('shock','Sốc'),
    stressFactor('liver','Bệnh gan mạn')
  ],
  example:{coagulopathy:0,shock:1,liver:0},
  formulas:['Có ít nhất một trong ba yếu tố là ngưỡng để đánh giá dự phòng. SCCM/ASHP không ấn định ngưỡng xét nghiệm cho rối loạn đông máu.'],
  notes:['Bằng chứng về thở máy đơn thuần còn hạn chế. Nuôi ăn đường ruột có thể làm giảm nguy cơ xuất huyết.'],
  compute:p=>{
    const count=total(p);
    return {
      rows:[['Số yếu tố nguy cơ',count,'/ 3'],['Đánh giá',count?'Có yếu tố nguy cơ':'Không có yếu tố nào trong bảng']],
      caveat:'Rà soát lại chỉ định dự phòng khi hết bệnh nặng, hết yếu tố nguy cơ và trước khi chuyển khỏi ICU.'
    };
  }
};

const braden=addScore({
  id:'braden',section:'8.6',title:'Braden · Loét tì đè',
  keywords:'dự phòng loét tỳ đè tổn thương do áp lực',
  lead:'Nhập điểm từng mục đã đánh giá theo phiếu Braden. Điểm càng thấp, nguy cơ càng cao.',
  fields:[
    points('sensation','Cảm giác',1,4),
    points('moisture','Độ ẩm',1,4),
    points('activity','Hoạt động',1,4),
    points('mobility','Vận động',1,4),
    points('nutrition','Dinh dưỡng',1,4),
    points('friction','Ma sát và trượt',1,3)
  ],
  example:{sensation:3,moisture:2,activity:2,mobility:2,nutrition:3,friction:2},
  formulas:['Tổng 6–23 điểm. Mức nguy cơ rất cao khi ≤9, cao khi 10–12, vừa khi 13–14 và nhẹ khi 15–18.'],
  notes:['Ngưỡng 16 có độ nhạy cao nhưng độ đặc hiệu thấp ở ICU. Kiểm tra ngưỡng áp dụng tại khoa.'],
  interpret:n=>n<=9?'Nguy cơ rất cao':n<=12?'Nguy cơ cao':n<=14?'Nguy cơ vừa':n<=18?'Nguy cơ nhẹ':'Ngoài nhóm nguy cơ theo ngưỡng 18 điểm'
});

const morse=addScore({
  id:'morse',section:'8.6',title:'Morse · Nguy cơ té ngã',
  keywords:'dự phòng té ngã thuốc an thần hạ áp',
  fields:[
    yesNo('falls','Tiền sử té ngã',25),
    yesNo('secondary','Chẩn đoán thứ hai',15),
    choice('aid','Dụng cụ hỗ trợ đi lại',{
      0:'Không hoặc nằm tại giường · 0 điểm',15:'Nạng, gậy hoặc khung · 15 điểm',30:'Vịn đồ đạc · 30 điểm'
    }),
    yesNo('iv','Đường truyền tĩnh mạch',20),
    choice('gait','Dáng đi',{0:'Bình thường · 0 điểm',10:'Yếu · 10 điểm',20:'Rối loạn · 20 điểm'}),
    choice('awareness','Tri giác',{0:'Biết giới hạn bản thân · 0 điểm',15:'Đánh giá quá khả năng · 15 điểm'})
  ],
  example:{falls:0,secondary:15,aid:15,iv:20,gait:10,awareness:0},
  formulas:['Cộng điểm 6 mục (0–125). Trên 45 điểm là nguy cơ té ngã cao.'],
  notes:['Rà soát thuốc an thần và thuốc hạ áp khi đánh giá nguy cơ té ngã.'],
  interpret:n=>n>45?'Nguy cơ cao':'Chưa vượt 45 điểm'
});

export default [padua,improveVte,icuVte,khorana,improveBleeding,stressUlcer,braden,morse];
