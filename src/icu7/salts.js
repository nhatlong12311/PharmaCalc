// Bù điện giải và insulin ICU, mục 1–2. Dữ liệu mẫu từ mục 6.
import {n,num,pick} from './shared.js';
import {strength} from './potassium.js';
import {atCutoff,digitsNear} from '../icu/precision.js';

const eq='mEq/L';
const body=num('kg','Cân nặng','kg',{min:10,max:300});
const sodium=num('na','Natri máu',eq,{max:300});
const waterFields=[pick('sex','Giới tính',{f:'Nữ',m:'Nam'}),body,sodium];
const waterFactor=sex=>sex==='m'?0.6:0.5;
const waterFormula='Tổng nước cơ thể (L) = cân nặng (kg) × hệ số nước. Mục 2.1 dùng 0,6 ở nam và 0,5 ở nữ.';
const sodiumRisk='Giới hạn tăng Na⁺ trong 24 giờ đầu là 10 mEq/L ở nhóm nguy cơ thấp. Ở nhóm nguy cơ hủy myelin cao, giới hạn là 8 mEq/L trong bất kỳ 24 giờ nào.';
const riskFactors='Nguy cơ cao khi Na⁺ ≤105 mEq/L, nghiện rượu, hạ kali, suy dinh dưỡng hoặc bệnh gan.';
const kLimit='Khi K⁺ >2,5 mEq/L, nhãn được trích dẫn giới hạn 10 mEq/giờ, 40 mEq/L và 200 mEq trong 24 giờ. Không áp dụng phép tính này cho truyền cấp cứu.';
const noPush='Không tiêm tĩnh mạch trực tiếp kali đậm đặc chưa pha loãng.';
const rate=num('rate','Tốc độ kali','mEq/giờ',{max:10});
const adultK=num('k','Kali máu',eq,{max:20});
const waterLoss='Trong tăng natri mạn hoặc không rõ thời gian, tài liệu nêu tốc độ kinh điển không quá 0,5 mmol/L/giờ, khoảng 10 mmol/L/ngày. Cần đo lại natri.';

export default [
  {
    id:'salt-kcl',title:'Quy đổi kali nhanh',section:'1.0',
    keywords:'KCl ống kali clorid kali nguyên tố mg g mEq mmol chế phẩm mL viên nén túi gói phosphat citrat gluconat bicarbonat acetat huyết thanh mg/dL',
    fields:[num('percent','Nồng độ KCl (g/100 mL)','%',{max:100}),num('ml','Thể tích ống','mL')],
    sample:{percent:10,ml:10},
    formulas:['KCl (g) = nồng độ theo g/100 mL × thể tích (mL) / 100.',
      'Lượng kali (mEq) = nồng độ trên nhãn (mEq/mL) × thể tích (mL).'],
    notes:['Chỉ dùng cho nồng độ khối lượng trên thể tích. Đối chiếu hàm lượng ghi trên ống.'],
    compute({percent,ml}){
      const grams=percent*ml/100;
      const {meq}=strength('custom',percent);
      return {rows:[['Kali trong ống',meq*ml,'mEq',2],['Khối lượng KCl',grams,'g',3]],
        steps:[n(percent)+' × '+n(ml)+' / 100 = '+n(grams)+' g',n(meq,5)+' × '+n(ml)+' ≈ '+n(meq*ml)+' mEq'],
        warnings:[noPush]};
    }
  },
  {
    id:'salt-k-deficit',title:'Thiếu hụt kali toàn cơ thể',section:'1.1',
    keywords:'pha truyền KCl 10% số ống kali clorid NaCl thời gian tốc độ',
    fields:[adultK,num('target','Kali đích',eq,{max:20}),
      pick('shift','Kali dịch chuyển vào tế bào',{no:'Đã loại trừ',possible:'Có hoặc chưa loại trừ'})],
    sample:{k:2.9,target:4,shift:'no'},
    sampleNote:'Giả định đã loại trừ kali dịch chuyển vào tế bào.',
    formulas:['Thiếu hụt toàn cơ thể ≈ (K⁺ đích − K⁺ đo) / 0,3 × 100 mEq.'],
    notes:['Insulin, thuốc chủ vận beta, kiềm máu và liệt chu kỳ có thể làm kali vào tế bào.',kLimit,
      'Tài liệu không xác định tỷ lệ giảm liều cố định khi suy thận.'],
    compute({k,target,shift}){
      if(shift!=='no')throw Error('Không ước tính thiếu hụt khi có hoặc chưa loại trừ kali dịch chuyển vào tế bào.');
      if(k>=5||target>5)throw Error('Kali máu từ 5 mEq/L hoặc đích trên 5 mEq/L nằm ngoài phạm vi mô phỏng bù kali. Kiểm tra lại kết quả và đánh giá nguy cơ tăng kali.');
      if(target<=k)throw Error('Kali đích phải cao hơn kali đo được để ước tính thiếu hụt.');
      const deficit=(target-k)/0.3*100;
      return {serumK:k,rows:[['Thiếu hụt ước tính',deficit,'mEq',0]],
        steps:['('+n(target)+' − '+n(k)+') / 0,3 × 100 ≈ '+n(deficit,1)+' mEq'],
        warnings:['Không dùng con số này làm liều bù một lần hay tổng liều ngày. Kiểm tra magnesi và đo lại kali trước khi bù tiếp.']};
    }
  },
  {
    id:'salt-k-rise',title:'Mức tăng kali và thời gian truyền',section:'1.1',
    fields:[num('dose','Lượng kali mô phỏng','mEq',{max:200}),rate],
    sample:{dose:40,rate:10},
    formulas:['Mức tăng K⁺ ≈ lượng kali / 10 × 0,05 đến 0,1 mEq/L.',
      'Thời gian (giờ) = lượng kali (mEq) / tốc độ (mEq/giờ).'],
    notes:[kLimit,'Hệ số 0,05 là trung vị ghi nhận ở bệnh nhân nội trú. Hệ số 0,1 là ước tính tổng quan.',
      'Mức tăng đỉnh trong nghiên cứu Hamill không được dùng để suy ra tốc độ truyền.'],
    compute({dose,rate}){
      const low=dose/10*0.05,high=dose/10*0.1;
      return {rows:[['Tăng theo trung vị',low,eq,3],['Tăng theo quy tắc tổng quan',high,eq,3],['Thời gian ở tốc độ đã nhập',dose/rate,'giờ',3]],
        steps:[n(dose)+' / 10 × (0,05 đến 0,1) ≈ '+n(low)+' đến '+n(high)+' mEq/L',
          n(dose)+' / '+n(rate)+' = '+n(dose/rate)+' giờ'],
        warnings:['Đáp ứng khác nhau giữa các bệnh nhân. Không suy ngược liều bù. Hạ kali nặng cần đo lại mỗi 2–4 giờ.',kLimit]};
    }
  },
  {
    id:'salt-k-bag',title:'Kiểm tra túi truyền kali',section:'1.1',
    fields:[num('bag','Kali trong túi','mEq',{max:200}),num('ml','Thể tích sau pha','mL',{noGrouping:true}),rate],
    sample:{bag:20,ml:100,rate:10},
    sampleNote:'Túi mẫu vượt giới hạn 40 mEq/L. Chỉ kiểm tra số học ở mục 6.',
    formulas:['Nồng độ (mEq/L) = kali trong túi × 1000 / thể tích sau pha (mL).',
      'Tốc độ (mL/giờ) = tốc độ kali (mEq/giờ) / nồng độ (mEq/mL).'],
    notes:[kLimit,'Đường ngoại vi không quá 10 mEq/giờ. Tài liệu nêu khoảng 40 mmol/L nhằm hạn chế viêm tĩnh mạch.',
      'Mục 1.1 ghi pha trong NaCl 0,9%, tránh pha trong glucose.'],
    compute({bag,ml,rate}){
      const c=atCutoff(bag*1000/ml,40);
      const digits=digitsNear(c,3,40);
      const rows=[['Nồng độ sau pha',c,eq,digits]];
      const steps=[n(bag,digits)+' × 1000 / '+n(ml,digits)+' ≈ '+n(c,digits)+' mEq/L'];
      const warnings=[noPush,kLimit];
      if(c>40){
        warnings.unshift('Nồng độ vượt 40 mEq/L. Không dùng túi này cho đường ngoại vi. Công cụ không tính tốc độ bơm ở nồng độ này.');
        if(bag===20&&ml===100&&rate===10)
          warnings.push('Ca mẫu ở mục 6 ghi 10 / (20 / 100) = 50 mL/giờ. Chỉ đối chiếu phép chia, không cài tốc độ này.');
      }else{
        const flow=rate/(bag/ml);
        rows.push(['Tốc độ quy đổi',flow,'mL/giờ',3]);
        steps.push(n(rate)+' / ('+n(bag)+' / '+n(ml)+') = '+n(flow)+' mL/giờ');
      }
      return {rows,steps,warnings};
    }
  },
  {
    id:'salt-k-insulin',title:'Insulin trong tăng kali cấp',section:'1.2',
    fields:[body],
    sample:{kg:60},
    formulas:['Phương án theo cân nặng = 0,1 đơn vị insulin thường/kg, tối đa 10 đơn vị.'],
    notes:['Phương án theo cân nặng được nêu trong phân tích gộp Moussavi 2021. Bảng ở mục 1.2 còn nêu phương án liều cố định kết hợp glucose. Không cộng hai phương án.',
      'Tài liệu ghi nhận hạ đường huyết ở khoảng 17% người bệnh, trung bình 2 giờ sau insulin.'],
    compute({kg}){
      const dose=Math.min(kg/10,10);
      return {rows:[['Insulin thường theo cân nặng',dose,'đơn vị',digitsNear(dose,2,10)]],
        steps:['0,1 × '+n(kg,digitsNear(kg,3,100))+' = '+n(kg/10,digitsNear(kg/10,3,10))+' đơn vị'+(kg>100?', giới hạn ở 10 đơn vị':'')],
        warnings:['Chỉ mô phỏng trong tăng kali cấp. Phải kiểm tra đường huyết và đối chiếu glucose phối hợp theo phác đồ.',
          'Theo dõi glucose mỗi 30 phút trong giờ đầu, rồi mỗi giờ ít nhất 4–6 giờ và lâu hơn nếu suy thận.']};
    }
  },
  {
    id:'salt-na-deficit',title:'Thiếu hụt natri',section:'2.1',
    fields:[...waterFields,num('target','Natri đích',eq,{max:300})],
    sample:{sex:'f',kg:60,na:112,target:120},
    formulas:[waterFormula,'Thiếu hụt Na⁺ = tổng nước cơ thể × (Na⁺ đích − Na⁺ đo).'],
    notes:[riskFactors,'Tài liệu không xác nhận hệ số 0,45 cho nữ cao tuổi.'],
    compute({kg,sex,na,target}){
      if(target<=na)throw Error('Cần natri đích cao hơn natri đo được để tính thiếu hụt.');
      const factor=waterFactor(sex),water=kg*factor,diff=atCutoff(target-na,8,target);
      const digits=digitsNear(diff,2,8,10);
      const warnings=['Đây là thiếu hụt lý thuyết. Không bù toàn bộ theo con số này. Đo lại sau từng đợt.',sodiumRisk];
      if(na<=105)warnings.unshift('Natri ≤105 mEq/L thuộc nhóm nguy cơ hủy myelin cao.');
      if(diff>8)warnings.unshift('Chênh lệch vượt giới hạn tăng trong 24 giờ của nhóm nguy cơ cao.');
      return {rows:[['Thiếu hụt lý thuyết',water*diff,'mEq',2],['Chênh lệch natri',diff,eq,digits],['Tổng nước cơ thể',water,'L',2]],
        steps:[n(factor)+' × '+n(kg)+' × ('+n(target,Math.max(3,digits))+' − '+n(na,digitsNear(na,Math.max(3,digits),105))+') = '+n(water*diff)+' mEq'],warnings};
    }
  },
  {
    id:'salt-na-fluid',title:'Thay đổi natri theo Adrogué–Madias',section:'2.1',
    fields:[...waterFields,num('fluidNa','Natri trong dịch',eq,{min:0,noGrouping:true}),num('fluidK','Kali trong dịch',eq,{min:0,noGrouping:true}),
      num('volume','Thể tích khảo sát','mL',{optional:true,noGrouping:true}),num('rise','Mức tăng sớm khảo sát',eq,{optional:true,max:6})],
    sample:{sex:'f',kg:60,na:112,fluidNa:513,fluidK:0,volume:150,rise:5},
    sampleNote:'Ca NaCl 3% ở mục 6 dùng 513 mEq/L. Tính thể tích từ giá trị chưa làm tròn.',
    formulas:[waterFormula,'ΔNa⁺ cho 1 L = (Na⁺ dịch + K⁺ dịch − Na⁺ máu) / (tổng nước cơ thể + 1).',
      'ΔNa⁺ theo thể tích = ΔNa⁺ cho 1 L × thể tích (mL) / 1000.',
      'Thể tích lý thuyết (mL) = mức tăng khảo sát / ΔNa⁺ cho 1 L × 1000.'],
    notes:['Đích tăng sớm ở hạ natri có triệu chứng nặng là 4–6 mEq/L theo hội đồng Hoa Kỳ hoặc 5 mmol/L theo hướng dẫn châu Âu.',
      'Thể tích bolus NaCl 3% trong tài liệu là 100 mL (Hoa Kỳ) hoặc 150 mL (châu Âu).',sodiumRisk,riskFactors],
    compute({kg,sex,na,fluidNa,fluidK,volume,rise}){
      const factor=waterFactor(sex),water=kg*factor;
      // Cancel float noise in the numerator before using the result as a divisor.
      const delta=atCutoff(fluidNa+fluidK-na,0,Math.max(na,fluidNa+fluidK))/(water+1);
      const rows=[['ΔNa⁺ với 1 L dịch',delta,eq,digitsNear(delta,2,0,8,10)],['Tổng nước cơ thể',water,'L',2]];
      const shown=n(delta,digitsNear(delta,4,0,8,10));
      const steps=[n(factor)+' × '+n(kg)+' = '+n(water)+' L',
        '('+n(fluidNa)+' + '+n(fluidK,digitsNear(fluidK,3,40))+' − '+n(na,digitsNear(na,3,105))+') / ('+n(water)+' + 1) ≈ '+shown+' mEq/L'];
      const warnings=['Mô hình hệ kín có thể sai 5–6 mmol/L. Không dùng thể tích lý thuyết làm liều bolus. Đo lại sau mỗi bolus.'];
      if(fluidK>40)warnings.push('Dịch chứa trên 40 mEq kali/L. Không dùng phép mô phỏng natri để chọn nồng độ hoặc tốc độ truyền kali.');
      if(na<=105)warnings.push('Natri ≤105 mEq/L thuộc nhóm nguy cơ hủy myelin cao. Giới hạn tăng 8 mEq/L trong bất kỳ 24 giờ nào.');
      if(volume!=null){
        const change=atCutoff(volume/1000*delta,8);
        rows.push(['ΔNa⁺ với '+n(volume)+' mL',change,eq,digitsNear(change,2,0,8,10)]);
        steps.push(n(volume)+' / 1000 × ('+shown+') ≈ '+n(change,digitsNear(change,3,0,8,10))+' mEq/L');
        if(change>8)warnings.push(sodiumRisk);
      }
      if(rise!=null){
        if(delta>0){
          const ml=rise/delta*1000;
          rows.push(['Thể tích lý thuyết để tăng '+n(rise)+' mEq/L',ml,'mL',1]);
          steps.push(n(rise)+' / '+shown+' × 1000 ≈ '+n(ml,1)+' mL');
        }else warnings.push('Dịch đã nhập không làm tăng natri theo mô hình. Không tính thể tích để tăng natri.');
      }
      return {rows,steps,warnings};
    }
  },
  {
    id:'salt-na-glucose',title:'Hiệu chỉnh natri theo glucose',section:'2.1',
    fields:[sodium,num('glucose','Glucose máu','mg/dL',{min:100,noGrouping:true})],
    sample:{na:128,glucose:600},
    formulas:['Natri hiệu chỉnh = natri đo + hệ số × (glucose − 100) / 100. Glucose tính bằng mg/dL.'],
    notes:['Ca mẫu ở mục 6 so sánh hệ số 1,6 và 2,4. Mục 2.1 còn nêu hệ số 4,0 khi glucose trên 400 mg/dL, không kèm ca tính riêng.'],
    compute({na,glucose}){
      const scale=(glucose-100)/100;
      const rows=[],steps=[],warnings=[];
      for(const factor of [1.6,2.4]){
        const corrected=na+factor*scale;
        rows.push(['Na⁺ hiệu chỉnh · hệ số '+n(factor),corrected,eq,2]);
        steps.push(n(na)+' + '+n(factor)+' × ('+n(glucose,digitsNear(glucose,3,400))+' − 100) / 100 = '+n(corrected)+' mEq/L');
      }
      if(glucose>400)warnings.push('Mục 2.1 cũng nêu hệ số 4,0 trên 400 mg/dL nhưng không mô tả cách áp dụng theo từng khoảng. Chỉ hiển thị hai phép tính được minh họa tại mục 6.');
      return {rows,steps,warnings};
    }
  },
  {
    id:'salt-na-water',title:'Thiếu nước tự do trong tăng natri',section:'2.2',
    fields:[body,sodium,num('urine','Nước tiểu trong kỳ đo','mL',{min:0,optional:true,noGrouping:true}),
      num('uNa','Natri niệu',eq,{min:0,optional:true}),num('uK','Kali niệu',eq,{min:0,optional:true})],
    sample:{kg:70,na:160},
    formulas:['Nước tự do thiếu (L) = 0,6 × cân nặng × (Na⁺ máu / 140 − 1).',
      'Thanh thải nước tự do điện giải = thể tích nước tiểu × [1 − (Na⁺ niệu + K⁺ niệu) / Na⁺ máu].'],
    notes:['Mục 2.2 dùng cố định hệ số 0,6. Có thể nhập cả ba số đo nước tiểu cho cùng một khoảng thời gian để tính thêm phần mất qua thận.'],
    compute({kg,na,urine,uNa,uK}){
      if(na<140)throw Error('Natri dưới 140 mEq/L. Không áp dụng công thức thiếu nước với mốc này.');
      const deficit=0.6*kg*(na/140-1);
      const rows=[['Thiếu nước tự do',deficit,'L',3]];
      const steps=['0,6 × '+n(kg)+' × ('+n(na)+' / 140 − 1) ≈ '+n(deficit)+' L'];
      if([urine,uNa,uK].some(x=>x!=null)){
        if([urine,uNa,uK].some(x=>x==null))throw Error('Nhập đủ thể tích nước tiểu, natri niệu và kali niệu, hoặc bỏ trống cả ba.');
        const loss=urine*atCutoff(1-(uNa+uK)/na,0,1);
        rows.push(['Thanh thải nước tự do điện giải trong kỳ',loss,'mL',2]);
        steps.push(n(urine)+' × [1 − ('+n(uNa)+' + '+n(uK)+') / '+n(na)+'] ≈ '+n(loss,2)+' mL');
        if(loss>0){
          rows.push(['Thiếu hụt cộng phần mất trong kỳ',deficit+loss/1000,'L',3]);
          steps.push(n(deficit)+' + '+n(loss,2)+' / 1000 ≈ '+n(deficit+loss/1000)+' L');
        }else steps.push('Chỉ cộng phần thanh thải dương vào thiếu hụt.');
      }
      return {rows,steps,warnings:['Không dùng thiếu hụt ước tính làm thể tích truyền một lần.',waterLoss]};
    }
  }
];
