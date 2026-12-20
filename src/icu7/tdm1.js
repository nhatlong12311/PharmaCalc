// Adult ICU reference, sections A1–A5. Tables are literal intervals. Gaps
// and overlaps must not be filled by rounding to the nearest published band.
import {n,num,pick} from './shared.js';

// Reuse adult data-entry bounds from icu/renal.js, not dose cutoffs.
const weight=num('weight','Cân nặng','kg',{min:10,max:300});
const lean={...weight,label:'Cân nặng nạc'};
const crcl=num('crcl','CrCl','mL/phút',{min:0});
const yesNo={yes:'Có',no:'Không'};
const bag=[
  num('units','Heparin trong túi','đơn vị',{noGrouping:true}),
  num('volume','Thể tích sau pha','mL',{noGrouping:true})
];
const bagSample={weight:70,units:25000,volume:250};
const group=(x,rows)=>{
  const hits=rows.filter(([lo,hi])=>x>=lo&&x<=hi);
  if(hits.length!==1)throw Error(hits.length
    ?'Giá trị nằm ở hai bậc khác nhau trong tài liệu. Cần đối chiếu quy trình của cơ sở.'
    :'Giá trị nằm trong khoảng trống của bảng. Không làm tròn để chọn bậc.');
  return hits[0].slice(2);
};
function enoxPercent(x){
  if(x<0.35)return 25;
  if(x>2)return -40;
  return group(x,[[0.35,0.49,10],[0.5,1.1,0],[1.2,1.5,-20],[1.6,2,-30]])[0];
}
const enoxLabel={
  id:'enox-label',title:'Enoxaparin · Liều theo nhãn',section:'A1',
  fields:[pick('use','Chỉ định',{prevent:'Dự phòng nội khoa',treat:'Điều trị huyết khối tĩnh mạch sâu'}),
    {...weight,label:'Cân nặng thực'},crcl],
  formulas:['Dự phòng 40 mg/ngày, còn 30 mg/ngày khi CrCl <30 mL/phút.',
    'Điều trị 1 mg/kg mỗi 12 giờ hoặc 1,5 mg/kg mỗi ngày. CrCl <30 mL/phút chỉ có 1 mg/kg mỗi ngày.'],
  notes:['Không tự phối hợp liều ngoài nhãn ở người béo phì hoặc dưới 50 kg. Xem mục A1.'],
  compute({use,weight:w,crcl}){
    const renal=crcl<30;
    if(use==='prevent'){
      const dose=renal?30:40;
      return {rows:[['Dự phòng theo nhãn',dose,'mg/ngày']],
        warnings:w<50?['Dưới 50 kg. Xem lưu ý riêng ngoài nhãn của A1.']:[],
        steps:['CrCl '+n(crcl)+(renal?' <30':' ≥30')+' mL/phút. Theo nhãn '+dose+' mg ngày một lần.']};
    }
    const rows=[['Điều trị',w,renal?'mg mỗi 24 giờ':'mg mỗi 12 giờ']];
    const steps=['1 × '+n(w)+' = '+n(w)+' mg.'];
    if(!renal){
      rows.push(['Phương án khác',1.5*w,'mg mỗi 24 giờ']);
      steps.push('1,5 × '+n(w)+' = '+n(1.5*w)+' mg.');
    }
    return {rows,steps,warnings:renal?['CrCl <30 mL/phút. Khoảng liều trong nhãn là một ngày.']:['Hai phương án thay thế nhau. Không cộng liều.']};
  }
};
const enoxAnti={
  id:'enox-anti-xa',title:'Enoxaparin · Anti-Xa đỉnh',section:'A1',
  fields:[pick('use','Chế độ',{qd:'Dự phòng mỗi ngày',bid:'Dự phòng mỗi 12 giờ',tx:'Điều trị'}),
    num('dose','Liều mỗi lần','mg'),num('xa','Anti-Xa đỉnh','IU/mL',{min:0}),
    pick('peak','Mẫu 3–5 giờ sau tiêm, đã dùng ít nhất 3 liều?',yesNo),
    crcl,pick('obesity','Béo phì?',yesNo)],
  formulas:['Dự phòng ngày một lần, đích 0,3–0,5 IU/mL. Mỗi 12 giờ, đích 0,2–0,4 IU/mL. Ngoài đích thay đổi 10 mg.',
    'Điều trị dùng bậc phần trăm của bảng A1. Liều mô phỏng = liều cũ × (100 + % thay đổi) / 100.'],
  notes:['Đích anti-Xa chưa được thẩm định với kết cục lâm sàng. Bảng chỉnh A1 khác khoảng đích tóm tắt A0.'],
  compute({use,dose,xa,peak,crcl,obesity}){
    if(peak!=='yes')throw Error('A1 yêu cầu mẫu đỉnh 3–5 giờ sau tiêm, sau ít nhất 3 liều.');
    if(crcl<30||obesity==='yes')throw Error('A1 dẫn ASH 2018 đề nghị không chỉnh theo anti-Xa khi CrCl <30 mL/phút hoặc béo phì.');
    const tx=use==='tx', [lo,hi]=use==='qd'?[0.3,0.5]:[0.2,0.4];
    const delta=tx?enoxPercent(xa):xa<lo?10:xa>hi?-10:0;
    const next=tx?dose*(100+delta)/100:dose+delta;
    if(next<=0)throw Error('Bậc trong tài liệu cho liều không dương. Cần kiểm tra lại.');
    const hold=tx&&xa>2;
    const warnings=[tx?'A1 nêu đo lại 4 giờ sau liều kế tiếp.':'A1 nêu đo lại sau liều thứ 3.'];
    if(hold)warnings.unshift('Anti-Xa >2 IU/mL. Theo bảng, ngừng liều kế tiếp đến khi anti-Xa còn 0,5 IU/mL. Không dùng con số dưới đây cho liều kế tiếp.');
    return {rows:[['Thay đổi theo bảng',delta,tx?'%':'mg'],[hold?'Sau khi đạt điều kiện dùng lại':'Liều mô phỏng',next,'mg/lần']],
      steps:[tx?n(dose)+' × '+n(100+delta)+'% = '+n(next)+' mg.':n(dose)+' + ('+n(delta)+') = '+n(next)+' mg.'],warnings};
  }
};
const enoxReversal={
  id:'enox-protamine',title:'Protamin · Sau enoxaparin',section:'A1',
  fields:[num('dose','Enoxaparin đã tiêm','mg'),num('hours','Thời gian sau tiêm','giờ',{min:0})],
  formulas:['Trong 8 giờ, 1 mg protamin mỗi mg enoxaparin. Quá 8 giờ, 0,5 mg mỗi mg.'],
  notes:['Đây là tỷ lệ quy đổi. Cần đối chiếu giới hạn liều và cách dùng tại cơ sở.'],
  compute({dose,hours}){
    const factor=hours<=8?1:0.5;
    return {rows:[['Theo tỷ lệ A1',dose*factor,'mg protamin']],
      steps:[n(dose)+' × '+n(factor)+' = '+n(dose*factor)+' mg.'],
      warnings:['Protamin trung hòa tối đa khoảng 60% hoạt tính anti-Xa.',
        'Đây là tỷ lệ A1 chưa áp trần. Trong hồi sức thần kinh, đối chiếu mục 19.2 và 25 bản gộp ICU về trần 50 mg và thời gian sau tiêm.']};
  }
};
const pumpFormula='Tốc độ bơm = số đơn vị mỗi giờ × thể tích túi / tổng số đơn vị.';
function pump({volume,units},hourly){
  const ml=hourly*volume/units;
  const warnings=[];
  if(hourly*24>35000)warnings.push('Trên 35.000 đơn vị/ngày nếu duy trì tốc độ này. A2 nêu chuyển sang chỉnh theo anti-Xa.');
  return {rows:[['Tốc độ bơm',ml,'mL/giờ'],['Lượng heparin',hourly,'đơn vị/giờ']],
    steps:[n(hourly)+' × '+n(volume)+' / '+n(units)+' = '+n(ml)+' mL/giờ.'],warnings};
}
const ufhStart={
  id:'ufh-start',title:'Heparin · Nạp và bắt đầu truyền',section:'A2',
  fields:[pick('use','Chỉ định',{vte:'Huyết khối tĩnh mạch',acs:'Hội chứng vành cấp'}),weight,...bag],
  sample:{use:'vte',...bagSample},sampleNote:'Theo phác đồ Raschke của ca A2.',
  formulas:['Huyết khối tĩnh mạch, nạp 80 đơn vị/kg và truyền 18 đơn vị/kg/giờ.',
    'Hội chứng vành cấp, nạp 60 đơn vị/kg (tối đa 4000), truyền 12 đơn vị/kg/giờ (tối đa 1000 đơn vị/giờ).',pumpFormula],
  notes:['Xét nghiệm nền aPTT, INR và tiểu cầu. Đo lại sau 6 giờ. Khi béo phì, A2 chưa xác định loại cân nặng.'],
  compute(p){
    const acs=p.use==='acs',w=p.weight;
    const loading=acs?Math.min(4000,60*w):80*w;
    const hourly=acs?Math.min(1000,12*w):18*w;
    const out=pump(p,hourly);
    out.rows.unshift(['Liều nạp',loading,'đơn vị']);
    out.steps.unshift((acs?'min(4000, 60 × '+n(w)+')':'80 × '+n(w))+' = '+n(loading)+' đơn vị.',
      (acs?'min(1000, 12 × '+n(w)+')':'18 × '+n(w))+' = '+n(hourly)+' đơn vị/giờ.');
    if(acs)out.warnings.push('Đích aPTT cho hội chứng vành cấp 60–80 giây. Không dùng bảng có đích khác.');
    return out;
  }
};
function heparinBand(type,x){
  // [change per kg per hour, repeat bolus per kg, pause condition]
  const hour='Bảng A2 nêu ngừng 1 giờ trước khi áp dụng mức giảm.';
  if(type==='xa'){
    if(x>1)return [-4,0,'Bảng A2 nêu ngừng, đo mỗi giờ đến khi anti-Xa còn 0,7 IU/mL.'];
    return group(x,[[0,0.1,4,80],[0.1,0.29,2,40],[0.3,0.7,0,0],[0.71,1,-2,0,hour]]);
  }
  if(x<35)return [4,80];
  if(x>90)return [-3,0,hour];
  return group(x,[[35,45,2,40],[46,70,0,0],[71,90,-2,0]]);
}
const ufhAdjust={
  id:'ufh-adjust',title:'Heparin · aPTT hoặc anti-Xa',section:'A2',
  fields:[pick('type','Chỉ số',{aptt:'aPTT',xa:'Anti-Xa'}),
    num('aptt','aPTT','giây',{show:p=>p.type==='aptt'}),
    num('xa','Anti-Xa','IU/mL',{min:0,show:p=>p.type==='xa'}),
    num('rate','Đang truyền','đơn vị/kg/giờ'),weight,...bag,
    pick('match','Đã kiểm tra thời điểm lấy mẫu, đích và hiệu chuẩn phù hợp bảng A2?',yesNo)],
  sample:{type:'aptt',aptt:40,rate:18,match:'yes',...bagSample},
  sampleNote:'Chọn 40 giây trong khoảng 35–45 của ca A2. Giả định xét nghiệm phù hợp bảng.',
  formulas:['Tốc độ mới theo cân nặng = tốc độ đang truyền + mức thay đổi trong bảng A2.',pumpFormula],
  notes:['Bảng aPTT giữ nguyên ở 46–70 giây. Khoảng này phụ thuộc thuốc thử, cần hiệu chuẩn tại cơ sở.',
    'Đo sau 6 giờ, lặp lại sau khi chỉnh cho tới khi có hai kết quả liên tiếp trong đích, sau đó hằng ngày.'],
  compute(p){
    if(p.match!=='yes')throw Error('Chưa xác nhận điều kiện áp dụng bảng A2.');
    const {type,rate,weight:w}=p;
    if(type==='aptt'&&rate*w*24>35000)throw Error('Trên 35.000 đơn vị/ngày. A2 nêu chuyển sang chỉnh theo anti-Xa.');
    const [delta,bolus,hold]=heparinBand(type,p[type]);
    const next=rate+delta;
    if(next<=0)throw Error('Tốc độ sau chỉnh không dương. Kiểm tra lại quy trình và đơn vị.');
    const out=pump(p,next*w);
    if(hold){
      out.warnings.unshift(hold);
      out.rows[0][0]='Tốc độ sau khi đủ điều kiện';
    }
    out.rows.push(['Tốc độ theo cân nặng',next,'đơn vị/kg/giờ']);
    out.steps.unshift(n(rate)+' + ('+n(delta)+') = '+n(next)+' đơn vị/kg/giờ.',
      n(next)+' × '+n(w)+' = '+n(next*w)+' đơn vị/giờ.');
    if(bolus){
      out.rows.push(['Nạp lại theo bảng',bolus*w,'đơn vị']);
      out.steps.push('Nạp lại '+n(bolus)+' × '+n(w)+' = '+n(bolus*w)+' đơn vị.');
    }
    return out;
  }
};
const ufhReversal={
  id:'ufh-protamine',title:'Protamin · Sau heparin',section:'A2',
  fields:[num('dose','Heparin đã truyền trong 2–3 giờ gần nhất','đơn vị',{noGrouping:true})],
  formulas:['1 mg protamin cho mỗi 100 đơn vị heparin đã truyền trong 2–3 giờ gần nhất, tối đa 50 mg mỗi liều.'],
  notes:['Áp dụng cho heparin không phân đoạn.'],
  compute({dose}){
    const mg=Math.min(dose/100,50);
    return {rows:[['Protamin sau giới hạn',mg,'mg']],steps:['min(50, '+n(dose)+' / 100) = '+n(mg)+' mg.'],
      warnings:['A2 nêu tiêm chậm trong 10 phút.']};
  }
};

const digoxinRoute=pick('route','Đường dùng',{iv:'Tĩnh mạch',tab:'Viên nén'});
const digoxinNotes=['Suy tim có đích từ 0,5 đến dưới 0,9 ng/mL theo mục 21 bản gộp ICU. Rung nhĩ chưa có khoảng đích hiệu quả. Lấy mẫu trước liều hoặc ít nhất 6 giờ sau liều.',
  'A3 lưu ý giảm liều khi béo phì hoặc phù và tương tác với amiodaron. Phần D chưa xác nhận các hệ số Jusko và Koup–Jusko.'];
const digoxin={
  id:'digoxin-crcl',title:'Digoxin · Duy trì theo CrCl',section:'A3',
  fields:[digoxinRoute,lean,crcl,num('load','Hệ số liều nạp','mcg/kg',{min:8,max:15})],
  sample:{route:'iv',weight:60,crcl:30,load:10},
  sampleNote:'Giả định 60 kg là cân nặng nạc và chọn đường tĩnh mạch cho hệ số 10 mcg/kg.',
  formulas:['Tổng liều nạp = cân nặng nạc × hệ số (8–12 mcg/kg tĩnh mạch, 10–15 mcg/kg uống).',
    'Phần trăm thải mỗi ngày = 14 + CrCl / 5. Liều duy trì = tổng liều nạp × % thải / 100.'],
  notes:digoxinNotes,
  compute({route,weight:w,load,crcl}){
    const iv=route==='iv';
    if(iv&&load>12)throw Error('Liều nạp tĩnh mạch theo A3 từ 8 đến 12 mcg/kg.');
    if(!iv&&load<10)throw Error('Liều nạp uống theo A3 từ 10 đến 15 mcg/kg.');
    const total=w*load,loss=14+crcl/5,amount=total*loss/100;
    if(loss>100)throw Error('Tỷ lệ thải tính được vượt 100%. Kiểm tra CrCl và đơn vị.');
    return {rows:[['Duy trì ước tính',amount,'mcg/ngày'],['Tổng liều nạp',total,'mcg'],['Tỷ lệ thải',loss,'%/ngày']],
      steps:[n(w)+' × '+n(load)+' = '+n(total)+' mcg.', '14 + '+n(crcl)+' / 5 = '+n(loss)+'%.',
        n(total)+' × '+n(loss)+' / 100 = '+n(amount)+' mcg/ngày.'],
      warnings:iv?['Tổng nạp tĩnh mạch chia ra 1/2 trước, sau đó hai lần 1/4 cách nhau 6–8 giờ theo A3.']:[]};
  }
};
const digoxinCss={
  id:'digoxin-css',title:'Digoxin · Duy trì theo Css',section:'A3',
  fields:[digoxinRoute,num('css','Css đích trong suy tim','ng/mL',{min:0.5,max:0.9}),
    num('cl','Thanh thải digoxin','L/giờ'),num('hours','Khoảng liều','giờ')],
  formulas:['Liều mỗi lần = Css × CL × khoảng liều / F. F ≈ 0,7 với viên nén và 1 với tĩnh mạch. 1 ng/mL = 1 mcg/L.'],
  notes:digoxinNotes,
  compute({route,css,cl,hours}){
    if(css>=0.9)throw Error('Đích trong suy tim từ 0,5 đến dưới 0,9 ng/mL theo mục 21 bản gộp ICU.');
    const f=route==='iv'?1:0.7,value=css*cl*hours/f;
    return {rows:[['Mỗi khoảng liều',value,'mcg']],
      steps:[n(css)+' × '+n(cl)+' × '+n(hours)+' / '+n(f)+' = '+n(value)+' mcg.'],
      warnings:['CL là thanh thải của digoxin theo L/giờ. Không thay bằng CrCl.']};
  }
};
const digoxinFab={
  id:'digoxin-fab',title:'Kháng thể kháng digoxin · Số lọ',section:'A3',
  fields:[weight,num('level','Nồng độ digoxin','ng/mL')],
  formulas:['Số lọ = nồng độ × cân nặng / 100, làm tròn lên.'],
  notes:['Phép tính A3 khi có nồng độ. Trường hợp ngộ độc cần đánh giá chuyên khoa khẩn cấp.'],
  compute({weight:w,level}){
    const raw=level*w/100;
    // Avoid rounding up an exact decimal multiple represented one ULP high.
    const count=Math.ceil(Number(raw.toPrecision(15)));
    if(!Number.isSafeInteger(count)||count<1)throw Error('Kiểm tra nồng độ và cân nặng.');
    return {rows:[['Ước tính kháng thể',count,'lọ']],steps:[n(level)+' × '+n(w)+' / 100 = '+n(raw,6)+'. Làm tròn lên '+n(count)+' lọ.'],warnings:[]};
  }
};
const albuminWarning='A4 ưu tiên đo phenytoin tự do (đích 1–2 mcg/mL) tại ICU. Nồng độ toàn phần có thể không phản ánh phần tự do.';
const phenyTarget=num('target','Đích toàn phần','mg/L',{min:10,max:20});
const phenyLoad={
  id:'phenytoin-sodium-load',title:'Phenytoin natri · Nạp tĩnh mạch',section:'A4',
  fields:[pick('type','Phép tính',{load:'Nạp ban đầu',extra:'Nạp bổ sung'}),weight,phenyTarget,
    num('measured','Nồng độ toàn phần đo được','mg/L',{min:0,show:p=>p.type==='extra'})],
  sample:{type:'load',weight:60,target:15},sampleNote:'Theo ca A4, giả định muối natri đường tĩnh mạch (S = 0,92 và F = 1).',
  formulas:['Vd = 0,7 × cân nặng. Liều nạp = Vd × đích / (S × F). Nạp bổ sung dùng chênh lệch đích − đo được.',
    'Chỉ tính muối natri tĩnh mạch (S = 0,92 và F = 1), không áp dụng cho fosphenytoin.'],
  notes:['Theo nhãn trong A4, nạp tĩnh mạch 10–15 mg/kg, không quá 50 mg/phút.'],
  compute({weight:w,target,measured=0,type}){
    if(measured>=target)throw Error('Nồng độ đo đã đạt hoặc vượt đích. Không tính nạp bổ sung.');
    const vd=0.7*w,amount=vd*(target-measured)/0.92;
    const warnings=[albuminWarning,'Giới hạn phenytoin tĩnh mạch trong A4 là 50 mg/phút.'];
    if(type==='load'&&(amount<10*w||amount>15*w))warnings.unshift('Ước tính nằm ngoài khoảng nạp trên nhãn 10–15 mg/kg.');
    return {rows:[[type==='load'?'Ước tính nạp':'Ước tính nạp bổ sung',amount,'mg'],['Thể tích phân bố',vd,'L']],
      steps:['0,7 × '+n(w)+' = '+n(vd)+' L.',n(vd)+' × ('+n(target)+' − '+n(measured)+') / (0,92 × 1) = '+n(amount)+' mg.'],warnings};
  }
};
const phenyAlbumin={
  id:'phenytoin-albumin-icu',title:'Phenytoin · Hiệu chỉnh albumin',section:'A4',
  fields:[num('level','Phenytoin toàn phần','mg/L'),num('alb','Albumin','g/dL',{max:8})],
  sample:{level:6,alb:2},
  formulas:['Nồng độ hiệu chỉnh = nồng độ đo / (X × albumin + 0,1).'],
  notes:['Ba hệ số ứng với ba bối cảnh khác nhau. Không dùng giá trị hiệu chỉnh thay cho phép đo nồng độ tự do.'],
  compute({level,alb}){
    const rows=[],steps=[];
    for(const [x,label] of [[0.2,'Thông thường'],[0.29,'Hồi sức thần kinh'],[0.1,'Bệnh thận giai đoạn cuối']]){
      const value=level/(x*alb+0.1);
      rows.push([label+' (X = '+n(x)+')',value,'mg/L']);
      steps.push(n(level)+' / ('+n(x)+' × '+n(alb)+' + 0,1) = '+n(value)+' mg/L.');
    }
    return {rows,steps,warnings:[albuminWarning]};
  }
};
const phenyMaintain={
  id:'phenytoin-mm-icu',title:'Phenytoin · Michaelis–Menten',section:'A4',
  fields:[num('dose','Phenytoin natri hiện tại','mg/ngày',{noGrouping:true}),num('css','Css toàn phần đo được','mg/L'),
    phenyTarget,num('km','Km giả định','mg/L',{min:5,max:6}),
    pick('stable','Cặp liều và nồng độ ở trạng thái ổn định?',yesNo)],
  sample:{dose:300,css:8,target:14,km:5,stable:'yes'},
  sampleNote:'Ca A4 dùng Km = 5 mg/L, giả định muối natri và cặp liều–Css đã ổn định.',
  formulas:['Vmax = liều × S × (Km + Css) / Css. Muối natri có S = 0,92. Khoảng Km quần thể 5–6 mg/L.',
    'Liều mới = Vmax × Css đích / (Km + Css đích) / S.'],
  notes:['Động học phi tuyến. A4 lưu ý không đổi liều sớm hơn 7–10 ngày. Quy tắc 100/50/30 mg chưa được xác nhận ở phần D.'],
  compute({dose,css,target,km,stable}){
    if(stable!=='yes')throw Error('Mô hình cần cặp liều và nồng độ ở trạng thái ổn định.');
    const vmax=dose*0.92*(km+css)/css,amount=vmax*target/(km+target)/0.92;
    return {rows:[['Liều theo mô hình',amount,'mg/ngày'],['Vmax',vmax,'mg/ngày']],
      steps:[n(dose)+' × 0,92 × ('+n(km)+' + '+n(css)+') / '+n(css)+' = '+n(vmax)+' mg/ngày.',
        n(vmax)+' × '+n(target)+' / ('+n(km)+' + '+n(target)+') / 0,92 = '+n(amount)+' mg/ngày.'],
      warnings:[albuminWarning,'Tăng liều từ 10% đã có thể làm nồng độ tăng không tương xứng.']};
  }
};
const valproate={
  id:'valproate-load',title:'Acid valproic · Liều nạp',section:'A5',
  fields:[pick('type','Cách tính',{vd:'Theo thay đổi nồng độ',esett:'Trạng thái động kinh · Ngoài nhãn'}),
    weight,num('measured','Nồng độ toàn phần','mg/L',{min:0,show:p=>p.type==='vd'}),
    num('target','Đích toàn phần','mg/L',{min:50,max:100,show:p=>p.type==='vd'}),
    pick('liver','Rối loạn chức năng gan đáng kể?',yesNo),pick('carba','Đang dùng carbapenem?',yesNo)],
  sample:{type:'vd',weight:60,measured:30,target:80,liver:'no',carba:'no'},
  sampleNote:'Ca A5 giả định không rối loạn chức năng gan đáng kể và không dùng carbapenem.',
  formulas:['Liều nạp = 0,22 × cân nặng × (đích − đo được).',
    'ESETT ngoài nhãn cho trạng thái động kinh dùng 40 mg/kg, tối đa 3000 mg.'],
  notes:['Khi albumin thấp, ưu tiên đo trực tiếp nồng độ tự do. Carbapenem làm giảm nồng độ và tăng liều không bù được.'],
  compute({type,weight:w,measured,target,liver,carba}){
    if(liver==='yes')throw Error('A5 ghi chống chỉ định khi rối loạn chức năng gan đáng kể.');
    if(carba==='yes')throw Error('Carbapenem làm giảm nồng độ valproat. Không dùng phép tính tăng liều để bù tương tác.');
    if(type==='esett'){
      const amount=Math.min(40*w,3000);
      return {rows:[['ESETT ngoài nhãn',amount,'mg']],steps:['min(3000, 40 × '+n(w)+') = '+n(amount)+' mg.'],
        warnings:['ESETT nêu truyền trong 10 phút cho trạng thái động kinh, ngoài nhãn. Không áp dụng cách truyền này cho liều theo nhãn.']};
    }
    if(measured>=target)throw Error('Nồng độ đo đã đạt hoặc vượt đích.');
    const amount=0.22*w*(target-measured);
    const warnings=['Phép tính theo thể tích phân bố. Theo nhãn trong A5, tối đa 60 mg/kg/ngày, truyền trong 60 phút, không quá 20 mg/phút.'];
    if(amount/60>20)warnings.unshift('Lượng ước tính vượt tốc độ 20 mg/phút nếu truyền trong 60 phút. Không suy ra lịch truyền.');
    return {rows:[['Ước tính theo Vd',amount,'mg']],steps:['0,22 × '+n(w)+' × ('+n(target)+' − '+n(measured)+') = '+n(amount)+' mg.'],warnings};
  }
};
const hermida={
  id:'valproate-hermida',title:'Acid valproic · Hermida',section:'A5',
  fields:[num('level','Nồng độ toàn phần','mg/L'),num('fraction','Phần tự do theo albumin','%',{max:100}),
    pick('exclusion','Urê huyết cao hoặc vàng da?',yesNo)],
  formulas:['Nồng độ chuẩn hóa = phần tự do theo albumin (%) × nồng độ đo / 6,5.'],
  notes:['Tài liệu không cung cấp bảng tra phần tự do theo albumin. Chỉ nhập phần trăm đã xác định, không dùng trung vị của quần thể.'],
  compute({level,fraction,exclusion}){
    if(level>=75||exclusion==='yes')throw Error('Hermida chỉ áp dụng khi toàn phần <75 mg/L, không urê huyết cao và không vàng da.');
    const result=fraction*level/6.5;
    return {rows:[['Nồng độ chuẩn hóa',result,'mg/L']],steps:[n(fraction)+' × '+n(level)+' / 6,5 = '+n(result)+' mg/L.'],
      warnings:['Độ tương hợp 57–72%. Không coi đây là nồng độ tự do đo trực tiếp.']};
  }
};
export default [enoxLabel,enoxAnti,enoxReversal,ufhStart,ufhAdjust,ufhReversal,digoxin,digoxinCss,digoxinFab,
  phenyLoad,phenyAlbumin,phenyMaintain,valproate,hermida];
