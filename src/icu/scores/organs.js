import {addScore,choice,points,total,yesNo,scoreDigits} from './fields.js';
import {sofaTable,sofa2Table} from './tables.js';

// The handbook's ranges overlap and some cutoffs need the original sheet.
// Use the table as a guide to entering scores, never to assign them from labs.
function sofaScore({id,title,table,keys,warning,example,caveat,notes=[],...meta}){
  const organs=table.slice(1).map(([label,...criteria],i)=>
    choice(keys[i],label,Object.fromEntries(criteria.map((text,n)=>[n,n+' · '+text]))));
  const confirm=choice('sheet','Đối chiếu 6 điểm thành phần với phiếu '+title,{
    [id]:'Đã đối chiếu đúng phiên bản',pending:'Chưa đối chiếu'
  });
  return {
    ...meta,id,title,fields:[...organs,confirm],example:{...example,sheet:id},
    lead:'Chọn điểm đã chấm theo phiếu '+title+'. '+warning,
    formulas:[
      'Cộng điểm 6 cơ quan, mỗi cơ quan từ 0 đến 4 điểm. Tổng từ 0 đến 24 điểm.',
      'Các mô tả rút gọn có thể chồng lấp. Dùng cùng một phiên bản cho cả 6 cơ quan.'
    ],
    notes:[warning,...notes,caveat],
    compute({sheet,...scores}){
      if(sheet!==id)throw Error('Cần đối chiếu đủ 6 điểm với phiếu '+title+' trước khi cộng.');
      return {
        rows:[[title,total(scores),'điểm']],
        details:organs.map(f=>[f.label,Number(scores[f.key]),'điểm']),
        warnings:[warning],caveat
      };
    }
  };
}

const sofa=sofaScore({
  id:'sofa',title:'SOFA gốc',section:'6.1',table:sofaTable,
  keywords:'suy đa tạng nhiễm khuẩn huyết sepsis 3 Glasgow MAP PaO2 FiO2 tiểu cầu',
  keys:['respiratory','coagulation','liver','cardiovascular','neurologic','renal'],
  example:{respiratory:2,coagulation:1,liver:0,cardiovascular:2,neurologic:1,renal:2},
  warning:'Bảng tóm tắt chưa nêu rõ điểm khi bilirubin đúng 12 mg/dL hoặc creatinin đúng 5 mg/dL.',
  caveat:'Sepsis-3 xét mức tăng SOFA gốc ≥2 điểm do nhiễm trùng. Một tổng điểm đơn lẻ chưa đủ để kết luận.'
});

const sofa2=sofaScore({
  id:'sofa-2',title:'SOFA-2 (2025)',section:'6.2',table:sofa2Table,
  keywords:'sofa2 suy đa tạng vận mạch noradrenalin Glasgow MAP PaO2 FiO2 tiểu cầu',
  keys:['neurologic','respiratory','cardiovascular','liver','renal','coagulation'],
  example:{neurologic:1,respiratory:2,cardiovascular:3,liver:1,renal:0,coagulation:2},
  warning:'Cần kiểm tra mốc tiểu cầu ≤80 × 10³/µL cho 3 điểm với bảng SOFA-2 gốc.',
  caveat:'Không dùng SOFA-2 thay cho SOFA gốc khi đánh giá mức tăng điểm theo Sepsis-3.',
  notes:[
    'Chỉ tính vận mạch truyền liên tục ít nhất 1 giờ. Các mốc liều tính bằng mcg/kg/phút. Cộng liều noradrenalin dạng bazơ và adrenalin.',
    'Kiểm tra nhãn chế phẩm. 1 mg noradrenalin dạng bazơ tương đương 2 mg bitartrat monohydrat, 1,89 mg bitartrat khan hoặc 1,22 mg hydroclorid.',
    'Nếu chỉ dùng dopamin, liều ≤20 mcg/kg/phút được 2 điểm, trên 20 đến 40 được 3 điểm, trên 40 được 4 điểm.',
    'Khi an thần, dùng Glasgow trước an thần. Theo sổ tay, nếu không rõ thì chấm 0 điểm cho thành phần thần kinh.',
    'Hỗ trợ hô hấp nâng cao gồm oxy lưu lượng cao, CPAP, BiPAP, thở máy không xâm nhập hoặc xâm nhập.'
  ]
});

const qsofa=addScore({
  id:'qsofa',title:'qSOFA',section:'6.3',keywords:'sepsis nhiễm khuẩn huyết huyết áp tâm thu',
  lead:'Dùng ngoài ICU. Trong ICU, SOFA có giá trị dự báo tốt hơn.',
  fields:[
    yesNo('respiratory','Nhịp thở ≥22 lần/phút'),
    yesNo('altered','Rối loạn ý thức'),
    yesNo('sbp','Huyết áp tâm thu ≤100 mmHg')
  ],
  example:{respiratory:1,altered:0,sbp:1},
  formulas:['Mỗi tiêu chí có 1 điểm. Ngưỡng tham khảo là 2 trên 3 điểm.'],
  notes:['Không dùng qSOFA đơn độc để chẩn đoán hoặc loại trừ nhiễm khuẩn huyết.'],
  interpret:sum=>({
    rows:[['Ngưỡng ≥2 điểm',sum>=2?'Đạt':'Chưa đạt']],
    caveat:'Dùng ngoài ICU. Không thể chẩn đoán hoặc loại trừ nhiễm khuẩn huyết chỉ từ qSOFA.'
  })
});

const childPugh=addScore({
  id:'child-pugh',title:'Child-Pugh',section:'6.3',keywords:'child pugh xơ gan suy gan cổ trướng INR albumin',
  lead:'Chọn điểm từng mục từ phiếu Child-Pugh. Không nhập trực tiếp giá trị xét nghiệm.',
  fields:[
    points('bilirubin','Điểm bilirubin',1,3),
    points('albumin','Điểm albumin',1,3),
    points('inr','Điểm INR',1,3),
    points('ascites','Điểm cổ trướng',1,3),
    points('encephalopathy','Điểm bệnh não gan',1,3)
  ],
  example:{bilirubin:2,albumin:2,inr:1,ascites:2,encephalopathy:1},
  formulas:['Mỗi mục từ 1 đến 3 điểm. Nhóm A từ 5 đến 6, nhóm B từ 7 đến 9 và nhóm C từ 10 đến 15.'],
  notes:['Sổ tay không cung cấp ngưỡng chấm từng mục. Đối chiếu hướng dẫn của từng thuốc khi xem xét chỉnh liều.'],
  interpret:sum=>'Child-Pugh '+(sum<=6?'A':sum<=9?'B':'C')
});

const curb65=addScore({
  id:'curb-65',title:'CURB-65',section:'6.3',keywords:'curb65 viêm phổi cộng đồng urê hô hấp',
  lead:'Đánh giá viêm phổi cộng đồng. Đối chiếu tiêu chí huyết áp thấp trên phiếu CURB-65.',
  fields:[
    yesNo('confusion','Lú lẫn'),
    yesNo('urea','Urê >7 mmol/L'),
    yesNo('respiratory','Nhịp thở ≥30 lần/phút'),
    yesNo('hypotension','Huyết áp thấp theo phiếu CURB-65'),
    yesNo('age','Tuổi ≥65')
  ],
  example:{confusion:0,urea:1,respiratory:1,hypotension:0,age:1},
  formulas:['Mỗi tiêu chí có 1 điểm. Sổ tay nêu mức 0–1 điểm và mức nặng từ 3 điểm.'],
  notes:['Sổ tay không ghi ngưỡng huyết áp thấp hay phân loại cho đúng 2 điểm.'],
  interpret:sum=>({
    rows:[['Theo sổ tay',sum>=3?'Nặng':sum===2?'Chưa nêu phân loại':'Có thể cân nhắc ngoại trú']],
    caveat:'Không quyết định nơi điều trị hoặc chọn kháng sinh chỉ dựa vào điểm số.'
  })
});

const shockIndex={
  id:'shock-index',title:'Chỉ số sốc',section:'6.3',keywords:'shock index mạch nhịp tim huyết áp tâm thu tưới máu',
  fields:[
    {key:'pulse',label:'Mạch',unit:'lần/phút'},
    {key:'sbp',label:'Huyết áp tâm thu',unit:'mmHg'}
  ],
  example:{pulse:110,sbp:100},
  formulas:['Chỉ số sốc = mạch (lần/phút) / huyết áp tâm thu (mmHg).'],
  notes:['Dùng số đo tại cùng thời điểm. Sổ tay chỉ nêu khoảng bình thường 0,5–0,7 và ngưỡng bất thường ≥1.'],
  compute:({pulse,sbp})=>{
    // Decimal measurements like 70.7 / 101 can cross 0.7 by a single ULP.
    const raw=pulse/sbp;
    const ratio=Math.abs(raw-0.7)<=Number.EPSILON?0.7:raw;
    const normal=ratio>=0.5&&ratio<=0.7;
    const level=ratio>=1?'Bất thường (≥1)':normal?'Bình thường (0,5–0,7)':'Chưa nêu phân loại';
    return {
      rows:[['Chỉ số sốc',ratio,'',scoreDigits(ratio,3,0.5,0.7,1)],['Theo sổ tay',level]],
      caveat:'Phân loại theo giá trị trước khi làm tròn.'
    };
  }
};

export default [sofa,sofa2,qsofa,childPugh,curb65,shockIndex];
