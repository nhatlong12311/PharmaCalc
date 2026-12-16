// Sổ tay công thức dược lâm sàng ICU người lớn, mục 1 và 3–5.
// Các biểu mẫu này độc lập với thông số, quy tắc làm tròn và đích của mô hình cũ.
import {bodySize} from './icu/renal.js';
import {intermittentTdm} from './icu/vanco-tdm.js';
import {evaluate} from './icu/core.js';
import {reading} from './icu/reading.js';

const day='mg/24 giờ', exposure='mg·giờ/L';
const weight={key:'weight',label:'Cân nặng thực',unit:'kg',min:10,max:300};
const crcl={key:'crcl',label:'CrCl',unit:'mL/phút',min:0};
const target={key:'target_auc',label:'AUC₂₄ đích',unit:exposure,min:400,max:600,initial:500};
const concentrations=[
  {key:'t1',label:'Thời điểm mẫu 1',unit:'giờ'},
  {key:'c1',label:'Nồng độ mẫu 1',unit:'mg/L',max:500},
  {key:'t2',label:'Thời điểm mẫu 2',unit:'giờ'},
  {key:'c2',label:'Nồng độ mẫu 2',unit:'mg/L',max:500}
];
const infusion=[
  {key:'dose',label:'Liều mỗi lần',unit:'mg',max:10000,noGrouping:true},
  {key:'tau',label:'Khoảng cách liều',unit:'giờ',min:1,max:96},
  {key:'tinf',label:'Thời gian truyền',unit:'giờ',min:0.1,max:24}
];
const twoSamples='ke = ln(C₁/C₂) / (t₂ − t₁). Ngoại suy đỉnh về cuối truyền và đáy đến ngay trước liều kế tiếp.';
const targetNote='Giả định MIC 1 mg/L. Đích AUC₂₄ từ 400 đến 600 mg·giờ/L.';
const vancoStart={
  title:'Vancomycin · Khởi đầu',section:'4.1',
  fields:[weight,crcl,{key:'load',label:'Hệ số nạp',unit:'mg/kg',min:20,max:35,initial:25},target],
  example:{weight:80,crcl:55},
  intro:'Dùng cân nặng thực và CrCl tuyệt đối khi chức năng thận ổn định, không lọc máu. Chỉ để ước tính ban đầu.',
  formulas:['Nạp 20–35 mg/kg, tối đa 3000 mg. Vd = 0,7 L/kg. ke = 0,00083 × CrCl + 0,0044. CL = ke × Vd.',
    'Duy trì mỗi ngày = CL × AUC₂₄ đích. '+targetNote],
  compute:({weight,crcl,load,target_auc})=>{
    if(!crcl)throw Error('Không áp dụng ước tính khởi đầu này khi CrCl bằng 0. Kiểm tra tình trạng vô niệu và lọc máu.');
    const vd=0.7*weight, ke=0.00083*crcl+0.0044, cl=ke*vd;
    const loading=weight*load, daily=cl*target_auc;
    return {
      rows:[['Liều nạp ngoài nhãn',Math.min(3000,loading),'mg',1],['Duy trì lý thuyết',daily,day,1]],
      details:[['CrCl',crcl,'mL/phút',2],['Thể tích phân bố',vd,'L',2],['Hằng số thải trừ',ke,'giờ⁻¹',5],
        ['Thanh thải ước tính',cl,'L/giờ',4],['AUC₂₄ đích',target_auc,exposure,1]],
      warnings:[...(loading>3000?['Đã giới hạn liều nạp ở 3000 mg.']:[]),
        'Sổ tay lưu ý CL theo CrCl có thể cao hơn thực tế 40–50%. Đối chiếu tốc độ truyền và đo nồng độ trước khi chỉnh liều.']
    };
  }
};
const vancoTwo={
  title:'Vancomycin · Hai nồng độ',section:'3, 4.2',
  fields:[...infusion,target,...concentrations],
  example:{dose:1000,tau:12,tinf:1,t1:1,t2:'10,5',c1:38,c2:20},
  intro:'Cả hai thời điểm đều tính từ cuối truyền. Ví dụ truyền 1 giờ mỗi 12 giờ, lấy mẫu 2 trước liều kế 30 phút thì nhập 10,5 giờ.',
  confirm:'Đã ổn định, hai mẫu cùng pha thải trừ, không dùng thêm liều giữa hai mẫu.',
  formulas:[twoSamples,'AUC₂₄ = [thời gian truyền × (Cmax + Cmin) / 2 + (Cmax − Cmin) / ke] × 24 / khoảng cách liều.',
    'Liều ngày tính theo tỷ lệ = liều ngày hiện tại × AUC₂₄ đích / AUC₂₄ đo. '+targetNote,
    'Mốc lấy mẫu 1 ít nhất 1 giờ sau truyền và cảnh báo về tốc độ truyền theo sổ tay vancomycin khi CRRT. Ưu tiên mô hình Bayes trong 24–48 giờ đầu hoặc khi chức năng thận thay đổi.'],
  compute:({dose,tau,tinf,target_auc,c1,c2,t1,t2})=>{
    if(t1<1)throw Error('Mẫu 1 phải lấy ít nhất 1 giờ sau khi kết thúc truyền.');
    // Chỉ đổi mốc thời gian tại đây. Hàm dùng chung và biểu đồ tính từ đầu truyền.
    const data={dose,interval:tau,infusion:tinf,aucTarget:target_auc,c1,c2,t1:tinf+t1,t2:tinf+t2};
    if(Math.abs(data.t2-tau)<=8*Number.EPSILON*tau)data.t2=tau;
    const r=intermittentTdm(data);
    const status=r.auc<400?'Dưới':r.auc>600?'Trên':'Trong';
    return {
      rows:[['AUC₂₄ từ hai mẫu',r.auc,exposure,1,[400,r.auc>650?650:600]],['Liều ngày hiện tại',r.daily,day,1],['Liều ngày theo tỷ lệ đích',r.nextDaily,day,1]],
      details:[['Hai mẫu cách nhau',t2-t1,'giờ',3],['Hằng số thải trừ',r.ke,'giờ⁻¹',5],
        ['Đỉnh cuối truyền',r.peak,'mg/L',2],['Đáy trước liều kế',r.trough,'mg/L',2],
        ['AUC pha truyền mỗi khoảng',r.aucInfusion,exposure,2],['AUC pha thải trừ mỗi khoảng',r.aucElimination,exposure,2],
        ['AUC₂₄ đích',target_auc,exposure,1]],
      chart:{kind:'intermittent',...data,peak:r.peak,trough:r.trough,ke:r.ke},
      aucStatus:{tone:status==='Trong'?'ok':'review',label:status+' khoảng 400–600 mg·giờ/L'},
      warnings:r.warnings,caveat:'Thời gian trên biểu đồ tính từ đầu truyền. Liều theo tỷ lệ giả định thanh thải không đổi và chưa quy thành lịch dùng thuốc.'
    };
  }
};
const hartford={
  title:'Gentamicin · Hartford',section:'1, 5.1',
  fields:[{key:'sex',label:'Giới tính',choices:{M:'Nam',F:'Nữ'}},{key:'height',label:'Chiều cao',unit:'cm',min:100,max:230},weight,crcl],
  example:{sex:'M',height:165,weight:80,crcl:55},
  intro:'Phác đồ Hartford ngoài nhãn. Dùng CrCl theo mL/phút, không nhập eGFR chuẩn hóa theo 1,73 m².',
  confirm:'Đã loại trừ lọc máu, thai kỳ, cổ trướng, bỏng và viêm nội tâm mạc.',
  formulas:['Dùng 7 mg/kg theo cân nặng thực. Khi cân nặng thực vượt 120% IBW, dùng AdjBW = IBW + 0,4 × (cân nặng thực − IBW).',
    'Khoảng cách ban đầu 24 giờ khi CrCl ≥60, 36 giờ khi từ 40 đến dưới 60 và 48 giờ khi từ 20 đến dưới 40 mL/phút. Không dùng khi CrCl <20 mL/phút.'],
  compute:p=>{
    if(p.crcl<20)throw Error('Không dùng Hartford khi CrCl dưới 20 mL/phút.');
    const {ideal,adjusted,warnings}=bodySize(p);
    const over=p.weight-1.2*ideal>8*Number.EPSILON*p.weight;
    const kg=over?adjusted:p.weight;
    return {
      rows:[['Liều đầu ngoài nhãn',7*kg,'mg',1],['Khoảng cách ban đầu',p.crcl>=60?24:p.crcl>=40?36:48,'giờ',0],
        ['Cân nặng tính liều ('+(over?'AdjBW':'TBW')+')',kg,'kg',2]],
      details:[['Cân nặng lý tưởng (IBW)',ideal,'kg',2],['Cân nặng thực / IBW',100*p.weight/ideal,'%',2,[120,120]],['CrCl',p.crcl,'mL/phút',2,[p.crcl<40?40:60,Infinity]]],
      warnings:[...warnings,'Lấy mẫu 6–14 giờ từ đầu truyền để đối chiếu toán đồ Hartford. Toán đồ có độ chính xác hạn chế ở người bệnh nặng.']
    };
  }
};
const amikacinStart={
  title:'Amikacin · Khởi đầu',section:'5.3',
  fields:[{key:'regimen',label:'Phác đồ',wide:true,choices:{q12:'Theo nhãn · mỗi 12 giờ',q8:'Theo nhãn · mỗi 8 giờ',shock:'Sốc nhiễm khuẩn · ngoài nhãn'}},
    {...weight,label:'Cân nặng tính liều',wide:true}],
  example:{regimen:'q12',weight:80},
  intro:'Nhập cân nặng tính liều đã xác nhận. Mục 5.3 không quy định cách chọn cân nặng. Kiểm tra chức năng thận trước khi áp dụng.',
  formulas:['Theo nhãn, 15 mg/kg/ngày chia 2 hoặc 3 lần, tối đa 1500 mg/ngày.',
    'Sốc nhiễm khuẩn ở người bệnh nặng, liều đầu ngoài nhãn 25–30 mg/kg, đích Cmax 60–80 mg/L.'],
  compute:({regimen,weight})=>{
    if(regimen==='shock')return {
      rows:[['Liều đầu ngoài nhãn · mức thấp',25*weight,'mg',1],['Liều đầu · mức cao',30*weight,'mg',1]],
      details:[['Cân nặng tính liều',weight,'kg',2],['Cmax đích','60–80 mg/L']],
      warnings:['Hai đầu của cùng khoảng liều, không cộng lại. Liều và khoảng cách tiếp theo phụ thuộc nồng độ đo.']
    };
    const interval=regimen==='q12'?12:8, daily=Math.min(1500,15*weight);
    return {
      rows:[['Tổng liều theo nhãn',daily,day,1],['Mỗi lần',daily/(24/interval),'mg mỗi '+interval+' giờ',1]],
      details:[['Cân nặng tính liều',weight,'kg',2],['Số lần mỗi ngày',24/interval,'lần',0]],
      warnings:[...(weight>100?['Đã giới hạn tổng liều ở 1500 mg/ngày.']:[]),'Phép tính theo nhãn chưa hiệu chỉnh theo chức năng thận.']
    };
  }
};
const amgTwo={
  title:'Hai mẫu sau liều đầu',section:'3, 5.2',
  fields:[...infusion,{key:'mic',label:'MIC',unit:'mg/L',optional:true,placeholder:'Nếu có'},...concentrations],
  intro:'Tính giờ từ đầu truyền liều đầu tiên. Lấy hai mẫu sau phân bố, cách nhau ít nhất 6–8 giờ.',
  confirm:'Hai mẫu sau liều đầu, cùng pha thải trừ, không có liều xen giữa.',
  formulas:[twoSamples,'Sau liều đầu truyền tĩnh mạch đều, suy ra Vd = liều × [1 − exp(−ke × thời gian truyền)] / (thời gian truyền × ke × Cmax). CL = ke × Vd.',
    'Theo mục 5.2, đích Cmax/MIC ≥8–10. Đáy gentamicin <0,5 mg/L, amikacin <2,5 mg/L.'],
  compute:({tdrug,dose,tau,tinf,t1,t2,c1,c2,mic})=>{
    if(t1<=tinf)throw Error('Mẫu 1 phải lấy sau khi kết thúc truyền và sau pha phân bố.');
    if(t2<=t1||t2>tau)throw Error('Mẫu 2 phải sau mẫu 1 và trong cùng khoảng liều.');
    if(t2-t1<6-8*Number.EPSILON*t2)throw Error('Hai mẫu phải cách nhau ít nhất 6 giờ.');
    if(c2>=c1)throw Error('Nồng độ mẫu 2 phải thấp hơn mẫu 1.');
    const ke=Math.log(c1/c2)/(t2-t1);
    const peak=c1*Math.exp(ke*(t1-tinf)),trough=c2*Math.exp(-ke*(tau-t2));
    const vd=dose*(-Math.expm1(-ke*tinf))/(tinf*ke*peak), limit=tdrug==='amikacin'?2.5:0.5;
    if(!(vd>0&&trough>0))throw Error('Giá trị ngoại suy ngoài phạm vi. Kiểm tra khoảng cách mẫu và đơn vị.');
    return {
      rows:[['Đỉnh cuối truyền',peak,'mg/L',2],['Đáy trước liều kế',trough,'mg/L',3,[limit,limit]],
        ...(mic===undefined?[]:[['Cmax / MIC',peak/mic,'lần',2,[8,10]]])],
      details:[['Hằng số thải trừ',ke,'giờ⁻¹',5],['Thời gian bán thải',0.693/ke,'giờ',2],
        ['Thể tích phân bố',vd,'L',2],['Thanh thải',ke*vd,'L/giờ',3]],
      warnings:[...(trough>=limit?['Đáy ngoại suy bằng hoặc cao hơn giới hạn trong sổ tay.']:[]),
        ...(mic!==undefined&&peak/mic<8?['Cmax/MIC dưới 8. Đối chiếu thời điểm lấy mẫu và MIC.']:[])],
      caveat:'Đích đáy <'+(limit===0.5?'0,5':'2,5')+' mg/L. Đích Cmax/MIC ≥8–10. Không tự suy ra liều tiếp theo.'
    };
  }
};
export function tdmBook(mode,drug){
  if(mode==='v-book-start')return vancoStart;
  if(mode==='v-book-two')return vancoTwo;
  if(mode==='a-book-start')return drug==='amikacin'?amikacinStart:hartford;
  if(mode==='a-book-two')return amgTwo;
}
export function bookExample(key,drug){
  const calc=tdmBook(key,drug);
  const samples=drug==='amikacin'?{dose:1000,c1:48,c2:5,mic:2}:{dose:480,c1:16,c2:2,mic:1};
  const sample=calc===amgTwo?{...samples,tinf:'0,5',tau:24,t1:1,t2:'11,5'}:calc.example;
  return {...sample,...(calc.confirm?{confirmed:true}:{})};
}
export function calculateBook(mode,p){
  const {tdrug}=p;
  if(mode.startsWith('v-')?tdrug!=='vanco':!['gentamicin','amikacin'].includes(tdrug))
    throw Error('Thuốc không phù hợp với chế độ tính.');
  const calc=tdmBook(mode,tdrug);
  if(calc.confirm&&p.confirmed!==true)throw Error('Cần xác nhận điều kiện áp dụng trước khi tính.');
  const r=evaluate({...calc,compute:values=>calc.compute({...values,tdrug})},p);
  const first=r.rows[0];
  const summary=first[0]+' '+reading(first)+' '+first[2];
  const caption=calc===amgTwo?(tdrug==='amikacin'?'Amikacin':'Gentamicin')+' · Hai mẫu':calc.title;
  return {...r,summary,caption,handbook:true};
}
