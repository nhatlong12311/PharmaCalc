// Bù điện giải và insulin ICU, mục 3–4. Keep the two phosphate models distinct.
import {n, num, pick} from './shared.js';
import {atCutoff, digitsNear} from '../icu/precision.js';

const mg='mg/dL';
const mmol='mmol/L';
const weight=num('kg','Cân nặng dùng tính','kg',{min:10,max:300});
const sodium=num('na','Natri máu',mmol,{max:300});
const bicarbonate=num('hco3','Bicarbonat đo được',mmol,{max:100});
const albumin=num('albumin','Albumin','g/dL',{max:10});
const phosphate=num('p','Phospho máu',mg);
const phosphateCaution='Liều từ 50 mmol hoặc truyền nhanh trong 1–3 giờ từng gây ngừng tim và tử vong.';
const calciumCaution='Không pha chung calci với ceftriaxon.';

const magnesium={
  id:'mgso4-conversion',title:'Magnesi sulfat và mức tăng dự kiến',section:'3.1',
  fields:[num('grams','Lượng MgSO₄','g')],
  sample:{grams:4},
  formulas:['1 g MgSO₄ tương đương 8,12 mEq, xấp xỉ 4 mmol magnesi.',
    'Mức tăng trung vị tại ICU ≈ 0,15 mg/dL × số gam MgSO₄.'],
  notes:['Tài liệu nêu tốc độ tiêm tĩnh mạch tối đa 150 mg/phút và nồng độ sau pha ≤20%. Phác đồ tổng quan giới hạn truyền ở 2 g/giờ.',
    'Suy thận nặng giới hạn 20 g trong 48 giờ và cần theo dõi nồng độ. Mục 7 chưa xác nhận liều tính theo cân nặng.',
    'Trên 4 mEq/L có thể giảm phản xạ gân. Quanh 10 mEq/L có nguy cơ mất phản xạ và liệt hô hấp. Kiểm tra phản xạ gối trước mỗi liều lặp lại.'],
  compute({grams}){
    const warnings=['Chỉ quy đổi lượng đã nhập. Mức tăng thực tế cần xác nhận bằng xét nghiệm.'];
    if(grams>20)warnings.unshift('Lượng nhập vượt giới hạn 48 giờ của nhãn cho người suy thận nặng.');
    return {
      rows:[['Magnesi quy đổi',grams*8.12,'mEq',1],['Số mmol xấp xỉ',grams*4,'mmol',2],
        ['Mức tăng ước tính',grams*0.15,mg,3]],
      steps:[n(grams)+' × 8,12 = '+n(grams*8.12)+' mEq',n(grams)+' × 4 ≈ '+n(grams*4)+' mmol',
        n(grams)+' × 0,15 ≈ '+n(grams*0.15)+' mg/dL'],warnings
    };
  }
};

function phosphorusBand(p,lowerNormal){
  if(p<1)return [0.44,0.64];
  if(p<=1.7)return [0.32,0.43];
  if(p<1.8)throw Error('Bảng không nêu hệ số khi phospho trên 1,7 và dưới 1,8 mg/dL. Không nội suy.');
  if(p>=lowerNormal)throw Error('Phospho không dưới giới hạn bình thường đã nhập. Kiểm tra chỉ định và đơn vị.');
  return [0.16,0.31];
}

const potassiumPhosphate={
  id:'potassium-phosphate',title:'Kali phosphat tĩnh mạch',section:'3.2',
  fields:[phosphate,
    num('lowerNormal','Giới hạn dưới bình thường',mg,{show:p=>Number(String(p.p).replace(',','.'))>=1.8}),
    weight,
    pick('potassium','Kali máu (mEq/L)',{low:'Dưới 4',high:'Từ 4 trở lên',unknown:'Chưa rõ'}),
    pick('calcium','Calci bình thường và truyền riêng với dịch chứa calci?',{yes:'Có',no:'Không hoặc chưa rõ'}),
    pick('renal','Chức năng thận',{normal:'eGFR trên 60',moderate:'eGFR 30–60',other:'Dưới 30, suy thận nặng hoặc chưa rõ'}),
    num('factor','Hệ số phospho theo bảng','mmol/kg',{min:0.16,max:0.64}),
    num('stock','Nồng độ phospho trong ống','mmol/mL'),
    pick('line','Đường truyền',{peripheral:'Ngoại vi',central:'Trung tâm'})],
  sample:{p:1.4,kg:70,potassium:'low',calcium:'yes',renal:'normal',factor:0.32,stock:3,line:'peripheral'},
  sampleNote:'Giả định thêm để kiểm tra phép tính. Kali dưới 4 mEq/L, calci bình thường, truyền riêng với dịch chứa calci và eGFR trên 60.',
  formulas:['Phospho dưới 1 mg/dL dùng hệ số 0,44–0,64. Từ 1 đến 1,7 dùng 0,32–0,43. Từ 1,8 đến giới hạn dưới bình thường dùng 0,16–0,31 mmol/kg.',
    'Lượng phospho = hệ số × cân nặng. Mỗi mmol phospho kèm khoảng 1,47 mEq kali. Thể tích đậm đặc = lượng phospho / nồng độ trong ống.',
    'Giới hạn một liều là 45 mmol phospho và 66 mEq kali. Ngoại vi tối đa 6,8 mmol và 10 mEq mỗi giờ. Trung tâm tối đa 15 mmol và 22 mEq mỗi giờ.',
    'Tính thời gian tối thiểu riêng theo từng trần tốc độ. Lấy thời gian dài hơn, làm tròn lên 0,1 giờ.'],
  notes:['Dùng cân thực, cân nhắc cân hiệu chỉnh khi béo phì. Khi eGFR 30–60 chỉ dùng đầu thấp của khoảng. Dạng pha sẵn chống chỉ định trong suy thận nặng.',
    'Chỉ xét kali phosphat khi kali dưới 4 mEq/L và calci đã bình thường. Không truyền cùng dịch chứa calci.',phosphateCaution],
  compute({p,lowerNormal,kg,potassium,calcium,renal,factor,stock,line}){
    if(potassium!=='low')throw Error(potassium==='high'
      ?'Kali ≥4 mEq/L. Mục 3.2 nêu natri phosphat, không quy đổi sang liều kali phosphat.'
      :'Cần xác nhận kali dưới 4 mEq/L trước khi tính.');
    if(calcium!=='yes')throw Error('Cần xác nhận calci bình thường và không truyền chung với dịch chứa calci.');
    if(renal==='other')throw Error('Kiểm tra lại chức năng thận. Dạng pha sẵn chống chỉ định khi suy thận nặng.');
    const [low,high]=phosphorusBand(p,lowerNormal);
    if(renal==='moderate'&&factor!==low)throw Error('eGFR 30–60. Đầu thấp trong bảng là '+n(low)+' mmol/kg.');
    if(factor<low||factor>high)throw Error('Hệ số ngoài khoảng '+n(low)+'–'+n(high)+' mmol/kg của bảng cho nồng độ này.');
    const amount=atCutoff(kg*factor,45);
    const potassiumAmount=atCutoff(amount*1.47,66);
    if(amount>45||potassiumAmount>66)throw Error('Vượt trần một liều 45 mmol phospho hoặc 66 mEq kali theo quy đổi xấp xỉ. Kiểm tra hàm lượng kali thực trên nhãn.');
    const [phosphorusRate,potassiumRate]=line==='peripheral'?[6.8,10]:[15,22];
    const timeP=amount/phosphorusRate, timeK=potassiumAmount/potassiumRate;
    const tenths=Math.max(timeP,timeK)*10;
    const minimum=Math.ceil(atCutoff(tenths,Math.round(tenths)))/10;
    const warnings=[phosphateCaution,
      'Mốc thời gian chỉ phản ánh trần tốc độ. Thể tích đậm đặc cần pha loãng. Đối chiếu hàm lượng kali trên nhãn.'];
    if(line==='central')warnings.push('Theo dõi điện tim khi tốc độ kali vượt 10 mEq/giờ.');
    if(p<1.5)warnings.push('Phospho ban đầu dưới 1,5 mg/dL. Đo lại 2 giờ sau truyền, theo dõi calci, kali và magnesi.');
    return {
      rows:[['Lượng phospho',amount,'mmol',3],['Kali đi kèm ước tính',potassiumAmount,'mEq',2],
        ['Dung dịch đậm đặc',amount/stock,'mL',2],['Mốc tối thiểu theo trần tốc độ',minimum,'giờ',1]],
      steps:[n(factor)+' × '+n(kg)+' = '+n(amount)+' mmol',
        n(amount)+' × 1,47 ≈ '+n(potassiumAmount)+' mEq',
        n(amount)+' / '+n(stock)+' ≈ '+n(amount/stock,1)+' mL',
        'Phospho · '+n(amount)+' / '+n(phosphorusRate)+' ≈ '+n(timeP)+' giờ',
        'Kali · '+n(potassiumAmount)+' / '+n(potassiumRate)+' ≈ '+n(timeK)+' giờ'],
      warnings
    };
  }
};

const bech={
  id:'phosphate-bech',title:'Phosphat theo Bech',section:'3.2',
  fields:[weight,pick('unit','Đơn vị phospho máu',{mg,mmol}),
    {...phosphate,show:p=>p.unit==='mg'},num('si','Phospho máu',mmol,{show:p=>p.unit==='mmol'})],
  formulas:['1 mg/dL phospho tương đương 0,323 mmol/L.',
    'Bech (mmol) = 0,5 × cân nặng × (1,25 − phospho máu tính bằng mmol/L).'],
  notes:['Không dùng kết quả này để suy ra lượng kali hoặc thể tích truyền. Xem riêng bảng và các giới hạn của chế phẩm kali phosphat.'],
  compute({kg,p,si}){
    const level=si??p*0.323;
    if(level>=1.25)throw Error('Công thức Bech không cho lượng bù dương. Kiểm tra nồng độ và đơn vị.');
    const amount=0.5*kg*(1.25-level);
    const steps=[];
    if(p!=null)steps.push(n(p)+' × 0,323 = '+n(level,6)+' mmol/L');
    steps.push('0,5 × '+n(kg)+' × (1,25 − '+n(level,6)+') ≈ '+n(amount)+' mmol');
    const warnings=['Mô hình Bech không xác định chế phẩm hay liều truyền. '+phosphateCaution];
    if(amount>45||amount*1.47>66)warnings.unshift('Ước tính vượt trần một liều kali phosphat theo mục 3.2.');
    return {rows:[['Ước tính Bech',amount,'mmol',3]],steps,warnings};
  }
};

const calcium={
  id:'calcium-albumin',title:'Calci hiệu chỉnh theo albumin',section:'3.3',
  fields:[num('ca','Calci toàn phần',mg,{max:40}),albumin],sample:{ca:7.2,albumin:2},
  formulas:['Calci hiệu chỉnh = calci đo + 0,8 × (4 − albumin tính bằng g/dL).'],
  notes:['Dùng calci toàn phần tính bằng mg/dL. Kết quả không thay thế calci ion hóa.'],
  compute({ca,albumin}){
    const result=ca+0.8*(4-albumin);
    if(result<=0)throw Error('Calci hiệu chỉnh không dương. Kiểm tra đơn vị calci và albumin.');
    return {rows:[['Calci hiệu chỉnh',result,mg,2]],
      steps:[n(ca)+' + 0,8 × (4 − '+n(albumin)+') = '+n(result)+' mg/dL'],
      warnings:['Công thức kém tin cậy tại ICU. Ưu tiên đo calci ion hóa.']};
  }
};

const calciumSalts={
  id:'calcium-salts',title:'Quy đổi calci nguyên tố',section:'3.3',
  fields:[pick('salt','Muối calci',{gluconate:'Calci gluconat',chloride:'Calci clorid'}),num('grams','Khối lượng muối','g')],
  formulas:['1 g gluconat tương đương 93 mg calci nguyên tố (4,65 mEq).',
    '1 g clorid tương đương khoảng 270 mg calci nguyên tố (13,6 mEq).'],
  notes:['Riêng calci gluconat, mục 3.3 nêu liều 1.000–2.000 mg khi hạ calci cấp có triệu chứng. Bolus pha 10–50 mg/mL, tối đa 200 mg/phút.',
    'Truyền liên tục calci gluconat khởi đầu 5,4–21,5 mg/kg/giờ với nồng độ 5,8–10 mg/mL. Theo dõi calci mỗi 1–4 giờ khi truyền liên tục, mỗi 4–6 giờ khi dùng ngắt quãng. Suy thận bắt đầu ở liều thấp nhất và đo mỗi 4 giờ.'],
  compute({grams,salt}){
    const [mass,meq]=salt==='gluconate'?[93,4.65]:[270,13.6];
    return {rows:[['Calci nguyên tố',grams*mass,'mg',2],['Lượng tương đương',grams*meq,'mEq',3]],
      steps:[n(grams)+' × '+n(mass)+' ≈ '+n(grams*mass)+' mg',n(grams)+' × '+n(meq)+' ≈ '+n(grams*meq)+' mEq'],
      warnings:[calciumCaution+' Kiểm tra muối và hàm lượng trên nhãn.']};
  }
};

const citrate={
  id:'citrate-calcium',title:'Tỷ số calci khi chống đông citrat',section:'3.3',
  fields:[num('total','Calci toàn phần',mmol,{max:10}),num('ion','Calci ion hóa',mmol,{max:10})],
  formulas:['Tỷ số = calci toàn phần / calci ion hóa. Hai nồng độ phải cùng đơn vị.'],
  notes:['Trong CRRT chống đông citrat, tỷ số từ 2,5 trở lên gợi ý tích lũy citrat.'],
  compute({total,ion}){
    if(total<ion)throw Error('Calci toàn phần thấp hơn calci ion hóa. Kiểm tra đơn vị và mẫu xét nghiệm.');
    const ratio=atCutoff(total/ion,2.5);
    return {rows:[['Calci toàn phần / ion hóa',ratio,'',digitsNear(ratio,2,2.5)]],
      steps:[n(total)+' / '+n(ion)+' ≈ '+n(ratio,digitsNear(ratio,3,2.5))],
      warnings:ratio>=2.5?['Tỷ số ≥2,5 gợi ý tích lũy citrat khi CRRT.']:[]};
  }
};

const bicarbonateGap={
  id:'bicarbonate-gap',title:'Bicarbonat ước tính theo cân nặng',section:'4',
  fields:[weight,bicarbonate,num('target','Bicarbonat đích',mmol,{max:100})],
  sample:{kg:70,hco3:4,target:8},
  formulas:['Bicarbonat (mmol) = 0,5 × cân nặng × (bicarbonat đích − đo được).'],
  notes:['Mục 4 nêu đích pH khoảng 7,20, đánh giá lại 30 phút sau truyền. Nhãn ghi 2–5 mEq/kg trong 4–8 giờ.',
    'Nồng độ dung dịch 8,4% là 1 mEq/mL, dung dịch 4,2% là 0,5 mEq/mL.'],
  compute({kg,hco3,target}){
    if(target<=hco3)throw Error('Bicarbonat đích phải cao hơn giá trị đo để có chênh lệch bù dương.');
    const amount=0.5*kg*(target-hco3);
    const warnings=['Chỉ ước tính theo chênh lệch. Không điều chỉnh hoàn toàn trong 24 giờ đầu. Riêng toan ceton, mục 5.2 chỉ xét bicarbonat khi pH dưới 7,0.'];
    if(amount>5*kg)warnings.unshift('Kết quả vượt mức 5 mEq/kg nêu trong nhãn cho 4–8 giờ. Không dùng làm liều truyền.');
    return {rows:[['Bicarbonat ước tính',amount,'mmol',2]],warnings,
      steps:['0,5 × '+n(kg)+' × ('+n(target)+' − '+n(hco3)+') = '+n(amount)+' mmol']};
  }
};

const osmotic={
  id:'osmotic-pressure',title:'Áp lực thẩm thấu máu',section:'4',
  fields:[sodium,num('glucose','Glucose máu',mg,{noGrouping:true}),
    num('bun','BUN (tùy chọn)',mg,{min:0,optional:true})],
  sample:{na:128,glucose:600},
  formulas:['Hiệu dụng = 2 × natri + glucose / 18.',
    'Tính toán = 2 × natri + glucose / 18 + BUN / 2,8.'],
  notes:['Glucose và BUN cùng tính bằng mg/dL. Không nhập urê toàn phần vào ô BUN.'],
  compute({na,glucose,bun}){
    const effective=2*na+glucose/18;
    const rows=[['Hiệu dụng',effective,'mOsm/kg',1]];
    const base='2 × '+n(na)+' + '+n(glucose)+' / 18';
    const steps=[base+' ≈ '+n(effective,1)+' mOsm/kg'];
    if(bun!=null){
      const full=effective+bun/2.8;
      rows.push(['Tính toán gồm BUN',full,'mOsm/kg',1]);
      steps.push(base+' + '+n(bun)+' / 2,8 ≈ '+n(full,1)+' mOsm/kg');
    }
    return {rows,steps,warnings:[]};
  }
};

const anionGap={
  id:'albumin-ag',title:'Khoảng trống anion',section:'4',
  fields:[sodium,num('cl','Clo máu',mmol,{max:300}),bicarbonate,{...albumin,label:'Albumin (tùy chọn)',optional:true}],
  sample:{na:140,cl:104,hco3:18,albumin:2},
  formulas:['AG = natri − (clo + bicarbonat).','AG hiệu chỉnh = AG + 2,5 × (4 − albumin tính bằng g/dL).'],
  notes:['Để trống albumin nếu chỉ tính AG chưa hiệu chỉnh.'],
  compute({na,cl,hco3,albumin}){
    const ag=na-(cl+hco3);
    const rows=[['AG',ag,mmol,2]], steps=[n(na)+' − ('+n(cl)+' + '+n(hco3)+') = '+n(ag)+' mmol/L'];
    const warnings=[];
    if(albumin!=null){
      const adjusted=ag+2.5*(4-albumin);
      rows.unshift(['AG hiệu chỉnh',adjusted,mmol,2]);
      steps.push(n(ag)+' + 2,5 × (4 − '+n(albumin)+') = '+n(adjusted)+' mmol/L');
      warnings.push('Giá trị của hiệu chỉnh AG theo albumin còn tranh luận.');
    }
    return {rows,steps,warnings};
  }
};

const winter={
  id:'winter-paco2',title:'PaCO₂ theo Winter',section:'4',
  fields:[bicarbonate],sample:{hco3:10},
  formulas:['PaCO₂ dự kiến = 1,5 × bicarbonat + 8 ± 2 mmHg.'],
  notes:['Chỉ dùng công thức Winter trong toan chuyển hóa.'],
  compute({hco3}){
    const mean=1.5*hco3+8;
    return {rows:[['PaCO₂ dự kiến',mean,'± 2 mmHg',2],['Khoảng',n(mean-2)+'–'+n(mean+2),'mmHg']],
      steps:['1,5 × '+n(hco3)+' + 8 = '+n(mean)+' mmHg'],warnings:['Áp dụng cho toan chuyển hóa.']};
  }
};

const fena={
  id:'urine-fena',title:'Phân suất thải natri (FENa)',section:'4',
  fields:[sodium,num('una','Natri niệu',mmol,{min:0}),
    num('scr','Creatinin máu',mg,{max:25}),num('ucr','Creatinin niệu',mg,{noGrouping:true})],
  formulas:['FENa (%) = (natri niệu × creatinin máu) / (natri máu × creatinin niệu) × 100.'],
  notes:['Cả hai giá trị creatinin nhập bằng mg/dL. FENa dưới 1% gợi ý nguyên nhân trước thận.'],
  compute({na,una,scr,ucr}){
    const fraction=atCutoff(100*una*scr/(na*ucr),1);
    return {rows:[['FENa',fraction,'%',digitsNear(fraction,2,1)]],
      steps:['('+n(una)+' × '+n(scr)+') / ('+n(na)+' × '+n(ucr)+') × 100 ≈ '+n(fraction,digitsNear(fraction,3,1))+'%'],
      warnings:fraction<1?['FENa dưới 1% gợi ý nguyên nhân trước thận.']:[]};
  }
};

export default [magnesium,potassiumPhosphate,bech,calcium,calciumSalts,citrate,bicarbonateGap,osmotic,anionGap,winter,fena];
