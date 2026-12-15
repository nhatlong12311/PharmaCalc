import {addScore,choice,points,total,yesNo} from './fields.js';

// Sổ tay thang điểm ICU, mục 7. Nhóm tuổi và số thuốc loại trừ nhau.
const chaFields=[
  choice('age','Tuổi',{0:'Dưới 65 tuổi',1:'65–74 tuổi',2:'Từ 75 tuổi'}),
  choice('sex','Giới tính',{0:'Nam',1:'Nữ'}),
  yesNo('heartFailure','Suy tim'),
  yesNo('hypertension','Tăng huyết áp'),
  yesNo('diabetes','Đái tháo đường'),
  yesNo('stroke','Tiền sử đột quỵ',2),
  yesNo('vascular','Bệnh mạch máu')
];
const cha={
  id:'cha2ds2-vasc',section:'7',title:'CHA₂DS₂-VASc và CHA₂DS₂-VA',
  keywords:'cha2ds2vasc cha2ds2va rung nhĩ đột quỵ kháng đông ACC AHA ESC',
  lead:'Đánh giá nguy cơ đột quỵ ở người lớn rung nhĩ. Đối chiếu từng yếu tố với định nghĩa trong hướng dẫn.',
  fields:chaFields,
  example:{age:'1',sex:'1',heartFailure:'0',hypertension:'1',diabetes:'0',stroke:'0',vascular:'0'},
  compute(p){
    const vasc=total(p), va=vasc-Number(p.sex);
    const acc=va>=2?'Mức 1':va===1?'Mức 2a':'Dưới ngưỡng 2a';
    const esc=va>=2?'Khuyến cáo':va===1?'Cân nhắc':'Dưới ngưỡng cân nhắc';
    return {
      rows:[['CHA₂DS₂-VASc',vasc,'điểm'],['CHA₂DS₂-VA',va,'điểm'],
        ['Kháng đông · ACC/AHA 2023',acc],['Kháng đông uống · ESC 2024',esc]],
      details:chaFields.map(f=>[f.label,Number(p[f.key]),'điểm']),
      caveat:'Đối chiếu nguy cơ và chỉ định kháng đông theo hướng dẫn áp dụng tại cơ sở.'
    };
  },
  formulas:[
    'CHA₂DS₂-VASc (0–9). Tuổi 65–74 cộng 1, từ 75 cộng 2. Tiền sử đột quỵ cộng 2. Giới nữ và mỗi yếu tố còn lại cộng 1.',
    'CHA₂DS₂-VA (0–8) bỏ điểm giới nữ.'
  ],
  notes:[
    'ACC/AHA 2023 dùng CHA₂DS₂-VASc. Mức 1 từ 2 điểm ở nam hoặc 3 ở nữ. Mức 2a ở nam 1 điểm hoặc nữ 2 điểm.',
    'ESC 2024 dùng CHA₂DS₂-VA. Cân nhắc ở 1 điểm và khuyến cáo từ 2 điểm.'
  ]
};

const bleedingWarning='Rà soát các yếu tố nguy cơ có thể sửa đổi. Không dùng điểm chảy máu để từ chối hoặc ngừng kháng đông.';
const bleedingRisk=level=>({rows:[['Nguy cơ chảy máu',level]],warnings:[bleedingWarning]});
const hasBled=addScore({
  id:'has-bled',section:'7',title:'HAS-BLED · Nguy cơ chảy máu',
  keywords:'hasbled rung nhĩ kháng đông xuất huyết INR',
  lead:'Chọn theo phiếu HAS-BLED gốc, đặc biệt với các tiêu chí thận, gan, INR, thuốc và rượu.',
  fields:[
    yesNo('pressure','Huyết áp tâm thu >160 mmHg'),
    yesNo('renal','Bất thường chức năng thận'),
    yesNo('liver','Bất thường chức năng gan'),
    yesNo('stroke','Tiền sử đột quỵ'),
    yesNo('bleeding','Tiền sử hoặc khuynh hướng chảy máu'),
    yesNo('inr','INR dao động'),
    yesNo('age','Tuổi >65'),
    yesNo('drugs','Dùng thuốc tăng nguy cơ chảy máu'),
    yesNo('alcohol','Sử dụng rượu quá mức')
  ],
  example:{pressure:'1',renal:'1',liver:'0',stroke:'0',bleeding:'0',inr:'0',age:'1',drugs:'0',alcohol:'0'},
  formulas:['Cộng 1 điểm cho mỗi tiêu chí. Thận và gan tính riêng, thuốc và rượu tính riêng. Tổng 0–9 điểm.'],
  notes:['Từ 3 điểm là nguy cơ cao.',bleedingWarning],
  interpret:sum=>bleedingRisk(sum>=3?'Cao':'Dưới ngưỡng cao')
});

const orbit=addScore({
  id:'orbit',section:'7',title:'ORBIT · Nguy cơ chảy máu',
  keywords:'rung nhĩ kháng đông xuất huyết thiếu máu Hb Hct',
  lead:'Tính điểm thiếu máu một lần nếu Hb hoặc Hct dưới ngưỡng theo giới.',
  fields:[
    yesNo('anemia','Thiếu máu (nam Hb <13 g/dL hoặc Hct <40%, nữ Hb <12 g/dL hoặc Hct <36%)',2),
    yesNo('bleeding','Tiền sử chảy máu',2),
    yesNo('age','Tuổi ≥75'),
    yesNo('renal','Mức lọc cầu thận <60 mL/phút/1,73 m²'),
    yesNo('antiplatelet','Đang dùng thuốc kháng kết tập tiểu cầu')
  ],
  example:{anemia:'2',bleeding:'0',age:'1',renal:'0',antiplatelet:'0'},
  formulas:['Thiếu máu và tiền sử chảy máu mỗi mục 2 điểm. Các mục khác mỗi mục 1 điểm. Tổng 0–7 điểm.'],
  notes:['0–2 điểm nguy cơ thấp, 3 vừa, từ 4 cao. Khả năng phân biệt ở mức vừa.',bleedingWarning],
  interpret:sum=>bleedingRisk(sum>=4?'Cao':sum===3?'Vừa':'Thấp')
});

const killip={
  id:'killip',section:'7',title:'Killip · Phân độ suy tim',
  keywords:'nhồi máu cơ tim phù phổi sốc tim T3',
  lead:'Chọn mức nặng nhất phù hợp ở người bệnh nhồi máu cơ tim cấp.',
  fields:[choice('grade','Biểu hiện lâm sàng',{
    I:'Không suy tim',II:'Ran phổi, tiếng T3',III:'Phù phổi',IV:'Sốc tim'
  })],
  example:{grade:'III'},
  compute:({grade})=>({
    rows:[['Độ Killip',grade]],
    caveat:['III','IV'].includes(grade)?'Nguy cơ rất cao.':'Chưa thuộc nhóm III–IV.'
  }),
  formulas:['I khi không có suy tim, II khi có ran phổi hoặc tiếng T3, III khi phù phổi, IV khi sốc tim.'],
  notes:['Độ III và IV thuộc nhóm nguy cơ rất cao.']
};

const rcri=addScore({
  id:'rcri',section:'7',title:'RCRI · Nguy cơ tim mạch trước mổ',
  keywords:'Lee phẫu thuật đánh giá chu phẫu',
  lead:'Đánh giá trước phẫu thuật ngoài tim. Sổ tay dùng mốc creatinin ≥2 mg/dL.',
  fields:[
    yesNo('surgery','Phẫu thuật nguy cơ cao'),
    yesNo('coronary','Bệnh mạch vành'),
    yesNo('heartFailure','Suy tim'),
    yesNo('cerebrovascular','Bệnh mạch não'),
    yesNo('insulin','Điều trị bằng insulin'),
    yesNo('creatinine','Creatinin huyết thanh ≥2 mg/dL')
  ],
  example:{surgery:'1',coronary:'0',heartFailure:'0',cerebrovascular:'0',insulin:'1',creatinine:'0'},
  formulas:['Mỗi yếu tố 1 điểm. Tổng 0–6 điểm.'],
  notes:['Trên 1 điểm là nguy cơ tăng. Kiểm tra tiêu chí creatinin theo phiên bản RCRI đang dùng.'],
  interpret:sum=>sum>1?'Nguy cơ tăng':'Chưa vượt ngưỡng 1 điểm'
});

const wells=addScore({
  id:'wells-pe',section:'7',title:'Wells · Thuyên tắc phổi',
  keywords:'PE huyết khối tĩnh mạch sâu D-dimer thuyên tắc động mạch phổi',
  lead:'Dùng phân nhóm hai mức khi nghi thuyên tắc phổi. Xác định từng tiêu chí theo phiếu Wells cho thuyên tắc phổi.',
  fields:[
    yesNo('dvt','Dấu hiệu huyết khối tĩnh mạch sâu ở chi',3),
    yesNo('likely','Thuyên tắc phổi là chẩn đoán khả dĩ nhất',3),
    yesNo('pulse','Mạch >100 lần/phút',1.5),
    yesNo('immobile','Bất động hoặc phẫu thuật',1.5),
    yesNo('history','Tiền sử huyết khối tĩnh mạch sâu hoặc thuyên tắc phổi',1.5),
    yesNo('hemoptysis','Ho ra máu'),
    yesNo('cancer','Ung thư')
  ],
  example:{dvt:'3',likely:'0',pulse:'0',immobile:'0',history:'0',hemoptysis:'1',cancer:'0'},
  formulas:['Hai mục đầu mỗi mục 3 điểm. Mạch nhanh, bất động hoặc mổ và tiền sử huyết khối mỗi mục 1,5 điểm. Ho máu và ung thư mỗi mục 1 điểm.'],
  notes:['≤4 điểm ít khả năng, >4 điểm có khả năng thuyên tắc phổi.'],
  interpret:sum=>({
    rows:[['Thuyên tắc phổi',sum>4?'Có khả năng':'Ít khả năng']],
    caveat:'Điểm Wells đơn độc không xác nhận hay loại trừ thuyên tắc phổi.'
  })
});

const spesi=addScore({
  id:'spesi',section:'7',title:'sPESI · Tiên lượng thuyên tắc phổi',
  keywords:'PE thuyên tắc động mạch phổi SaO2',
  lead:'Phân tầng nguy cơ khi đã chẩn đoán thuyên tắc phổi.',
  fields:[
    yesNo('age','Tuổi >80'),
    yesNo('cancer','Ung thư'),
    yesNo('cardiopulmonary','Bệnh tim phổi'),
    yesNo('pulse','Mạch ≥110 lần/phút'),
    yesNo('pressure','Huyết áp tâm thu <100 mmHg'),
    yesNo('sao2','SaO₂ <90%')
  ],
  example:{age:'0',cancer:'0',cardiopulmonary:'0',pulse:'1',pressure:'0',sao2:'0'},
  formulas:['Mỗi mục 1 điểm. Tổng 0–6 điểm. Chỉ 0 điểm thuộc nhóm nguy cơ thấp.'],
  notes:['Cần đánh giá đầy đủ các điều kiện điều trị ngoại trú.'],
  interpret:sum=>sum===0?'Nguy cơ thấp':'Ngoài nhóm nguy cơ thấp'
});

const fourT=addScore({
  id:'4t',section:'7',title:'4T · Giảm tiểu cầu do heparin',
  keywords:'4Ts HIT PF4 huyết khối',
  lead:'Nhập từng điểm đã xác định trên phiếu 4T gốc. Sổ tay chỉ tóm tắt tên các thành phần.',
  fields:[
    points('fall','Mức giảm tiểu cầu',0,2),
    points('timing','Thời điểm giảm tiểu cầu',0,2),
    points('thrombosis','Huyết khối',0,2),
    points('other','Khả năng có nguyên nhân khác',0,2)
  ],
  example:{fall:'2',timing:'2',thrombosis:'0',other:'1'},
  formulas:['Bốn thành phần, mỗi mục 0–2 điểm. Tổng 0–8 điểm.'],
  notes:['0–3 điểm là xác suất thấp. Từ 4 điểm cần đánh giá thêm theo quy trình giảm tiểu cầu do heparin (HIT).'],
  interpret:sum=>({
    rows:[['Xác suất HIT',sum<4?'Thấp':'Ngoài nhóm thấp']],
    warnings:sum>=4?['Cần đánh giá ngay theo quy trình HIT tại cơ sở, gồm rà soát heparin và xét nghiệm kháng thể PF4.']:[]
  })
});

const tisdale=addScore({
  id:'tisdale',section:'7',title:'Tisdale · Nguy cơ kéo dài QTc',
  keywords:'QT thuốc loạn nhịp hạ kali điện tâm đồ',
  lead:'Chọn một mức cho tổng số thuốc kéo dài QT.',
  fields:[
    yesNo('age','Tuổi ≥68'),
    yesNo('female','Giới nữ'),
    yesNo('diuretic','Dùng lợi tiểu quai'),
    yesNo('potassium','Kali máu ≤3,5 mEq/L',2),
    yesNo('qtc','QTc lúc nhập viện ≥450 ms',2),
    yesNo('infarction','Nhồi máu cơ tim cấp',2),
    yesNo('sepsis','Nhiễm khuẩn huyết',3),
    yesNo('heartFailure','Suy tim',3),
    choice('drugs','Số thuốc kéo dài QT',{0:'Không dùng',3:'1 thuốc',6:'Từ 2 thuốc'})
  ],
  example:{age:'1',female:'0',diuretic:'1',potassium:'2',qtc:'0',infarction:'0',sepsis:'3',heartFailure:'0',drugs:'3'},
  formulas:[
    'Ba mục đầu mỗi mục 1 điểm. Kali thấp, QTc kéo dài và nhồi máu cơ tim mỗi mục 2 điểm. Nhiễm khuẩn huyết và suy tim mỗi mục 3 điểm.',
    'Một thuốc kéo dài QT cộng 3 điểm, từ hai thuốc cộng tổng cộng 6 điểm. Tổng điểm toàn thang từ 0 đến 21.'
  ],
  notes:['≤6 điểm nguy cơ thấp, 7–10 vừa, từ 11 cao.'],
  interpret:sum=>({
    rows:[['Nguy cơ kéo dài QTc',sum>=11?'Cao':sum>=7?'Vừa':'Thấp']],
    caveat:'Độ đặc hiệu thấp ở ICU. Rà soát thuốc kéo dài QT, điện giải và QTc thực đo.'
  })
});

export default [cha,hasBled,orbit,killip,rcri,wells,spesi,fourT,tisdale];
