import {evaluate} from '../icu/core.js';
import {atCutoff} from '../icu/precision.js';
import {n,num,pick} from './shared.js';
import {ivProducts,bicarbStock,lines,fluids} from './iv-products.js';

const amount=(key,label,unit,extra={})=>num(key,label,unit,{noGrouping:true,...extra});
const names=items=>Object.fromEntries(Object.entries(items).map(([key,value])=>[key,value.name]));
export const boluses={us:{name:'Hoa Kỳ · 100 mL trong 10 phút',ml:100,minutes:10},eu:{name:'Châu Âu · 150 mL trong 20 phút',ml:150,minutes:20}};
const ceiling=(value,max)=>atCutoff(value,max)>max;
const below=(value,min)=>atCutoff(value,min)<min;
const within=(value,min,max)=>!below(value,min)&&!ceiling(value,max);

export function presentation(id,optionalStock){
  if(!Object.hasOwn(ivProducts,id))throw Error('Chọn thuốc hoặc dịch truyền.');
  if(id!=='bicarb')return ivProducts[id];
  return Object.hasOwn(bicarbStock,optionalStock)?bicarbStock[optionalStock]:null;
}

export function lineConflict(id,{line,stock}){
  if(line!=='peripheral')return '';
  if(id==='chloride')return 'Không dùng CaCl₂ 10% qua đường ngoại vi trong mô phỏng này. Kiểm tra lại đường truyền và chế phẩm.';
  if(id==='bicarb'&&['half','full'].includes(stock))return 'Đường ngoại vi chỉ hỗ trợ nồng độ cuối 1,26%. Kiểm tra dạng pha sẵn hoặc cách pha đã được duyệt.';
  return '';
}

export function ivFields(id,raw){
  const product=ivProducts[id];
  const pack=presentation(id,raw.stock);
  const fields=[pick('line','Đường truyền',lines)];
  if(id==='bicarb')fields.push(pick('stock','Chế phẩm và cách dùng',names(bicarbStock)));
  if(id==='fluid')fields.push(pick('solution','Dịch nguyên túi, không thêm thuốc',fluids));
  if(pack&&!pack.sizes)fields.push(amount('size','Thể tích mỗi ống hoặc lọ trên nhãn','mL'));
  else if(pack)fields.push(pick('size',pack.bag?'Thể tích mỗi túi':'Thể tích mỗi ống hoặc lọ',
    Object.fromEntries(pack.sizes.map(s=>[s,s+' mL']))));
  if(id==='saline')return [...fields,pick('protocol','Một bolus theo phác đồ đã chỉ định',names(boluses))];
  if(id==='mg')fields.push(pick('renal','Suy thận nặng',{normal:'Đã loại trừ',severe:'Có, đã được duyệt liều và theo dõi Mg²⁺',unknown:'Chưa rõ'}),
    amount('prior','MgSO₄ đã dùng từ các nguồn khác trong 48 giờ','g',{min:0,show:p=>p.renal==='severe'}));
  if(id==='mg10'||id==='mg15')fields.push(
    pick('renal','Độ thanh thải creatinin (mL/phút/1,73 m²)',{normal:'Từ 30 trở lên, đã rà liều theo thận',severe:'Dưới 30',unknown:'Chưa rõ'}),
    pick('indication','Chỉ định đã xác nhận theo nhãn Pháp',{routine:'Bổ sung điện giải · 1,5–2 g/24 giờ',lowK:'Hạ kali cấp kèm hạ magnesi · 6–8 g/24 giờ'}),
    amount('prior','MgSO₄ từ nguồn khác trong 24 giờ (nhập 0 nếu không có)','g',{min:0}));
  if(id==='continuous'||id==='bicarb')fields.push(amount('weight','Cân nặng người lớn','kg',{min:10,max:300}));
  if(id==='kp'||id==='nap')fields.push(pick('screen',id==='kp'?
    'K⁺ < 4 mEq/L, calci bình thường, eGFR ≥ 30 mL/phút/1,73 m², đã rà liều theo thận và truyền riêng với calci?':
    'K⁺ ≥ 4 mEq/L, không tăng natri, không tăng phosphat, không hạ calci, đã rà tiêu chí loại trừ và duyệt đường truyền?',
    {checked:'Đã kiểm tra, đủ điều kiện',stop:'Không hoặc chưa rõ'}));
  if(id==='kp')fields.push(amount('overlap','Kali truyền đồng thời từ nguồn khác (nhập 0 nếu không có)','mEq/giờ',{min:0}));
  if(id!=='bicarb'||raw.stock!=='dilute')fields.push(amount('dose',id==='fluid'?'Thể tích dịch đã chỉ định':'Lượng '+product.substance+' trong một lần pha',product.unit));
  if(product.mix)fields.push(pick('fluid','Dung môi đã xác nhận',fluids),
    pick('method','Cách tính thể tích',{final:'Pha vừa đủ tổng thể tích',add:'Thêm thuốc vào dịch có sẵn'}),
    amount('volume','Tổng thể tích sau pha','mL',{show:p=>p.method==='final'}),
    amount('base','Thể tích dịch trước khi thêm thuốc','mL',{show:p=>p.method==='add'}));
  fields.push(pick('by','Dữ kiện đã chỉ định',{hours:'Thời gian theo giờ',minutes:'Thời gian theo phút',flow:'Tốc độ bơm (mL/giờ)',
    ...(!product.bag&&{rate:'Tốc độ theo liều ('+product.unit+'/giờ)'})}),
    amount('hours','Thời gian truyền','giờ',{show:p=>p.by==='hours'}),
    amount('minutes','Thời gian truyền','phút',{show:p=>p.by==='minutes'}),
    amount('flow','Tốc độ bơm','mL/giờ',{show:p=>p.by==='flow'}),
    amount('rate','Tốc độ theo liều',product.unit+'/giờ',{show:p=>p.by==='rate'}));
  return fields;
}

export function initialIV(id){
  const pack=presentation(id);
  return {method:'final',by:['glu','chloride'].includes(id)?'minutes':'hours',
    ...(pack?.sizes.length===1&&{size:String(pack.sizes[0])})};
}

// Numeric guardrails use original values, not displayed volumes or rounded comparison ratios.
function clinicalChecks(id,p,r){
  const {dose,total,hours,rate,ml,flow}=r;
  const central=p.line==='central';
  const notes=[];
  const conc=dose*1000/total;
  const sodium=r.fluid==='ns'?r.base*0.154:0;
  if(ivProducts[id].mmolPerMl){
    if(p.renal==='unknown')throw Error('Cần đánh giá chức năng thận trước khi tính.');
    if(id!=='mg'){
      if(p.renal==='severe')throw Error('Nhãn Pháp chống chỉ định chế phẩm này khi độ thanh thải creatinin dưới 30 mL/phút/1,73 m².');
      const max=p.indication==='routine'?2:8;
      if(ceiling(dose+p.prior,max))throw Error('Tổng MgSO₄ vượt '+max+' g trong 24 giờ theo chỉ định trên nhãn Pháp.');
      notes.push('Tổng MgSO₄ đã nhập ≈ '+n(dose+p.prior)+' g/24 giờ. Bù kali riêng nếu có chỉ định.');
    }
    if(p.renal==='severe'&&ceiling(dose+p.prior,20))throw Error('Tổng MgSO₄ từ mọi nguồn vượt 20 g trong 48 giờ khi suy thận nặng.');
    if(ceiling(conc,central?200:50))throw Error('Nồng độ MgSO₄ vượt '+(central?'200':'50')+' mg/mL cho đường đã chọn.');
    if(ceiling(rate,2))throw Error('Vượt 2 g MgSO₄/giờ trong mô phỏng bù thường quy. Kiểm tra lại thời gian.');
    const mmol=ml*ivProducts[id].mmolPerMl;
    notes.push('Theo nhãn ≈ '+n(2*mmol)+' mEq Mg²⁺, khoảng '+n(mmol)+' mmol Mg²⁺.');
  }
  if(id==='glu'||id==='continuous'){
    if(id==='glu'){
      if(!within(dose,1,2))throw Error('Mô phỏng liều ngắt quãng dành cho 1–2 g calci gluconat.');
      if(!within(conc,10,50))throw Error('Calci gluconat ngắt quãng phải đạt 10–50 mg muối/mL sau pha.');
      if(ceiling(rate*1000/60,200))throw Error('Vượt 200 mg calci gluconat/phút.');
    }else{
      const perKg=rate*1000/p.weight;
      if(!within(conc,5.8,10))throw Error('Calci gluconat liên tục phải đạt 5,8–10 mg muối/mL.');
      if(!within(perKg,5.4,21.5))throw Error('Ngoài khoảng khởi đầu 5,4–21,5 mg calci gluconat/kg/giờ của nhãn.');
      notes.push('Tốc độ khởi đầu ≈ '+n(perKg)+' mg muối/kg/giờ.');
    }
    notes.push(n(93*dose)+' mg calci nguyên tố ≈ '+n(4.65*dose)+' mEq.');
  }
  if(id==='chloride'){
    if(!within(dose,0.2,1))throw Error('Liều nằm ngoài khoảng mô phỏng 0,2–1 g CaCl₂.');
    if(ceiling(flow,60))throw Error('Vượt 1 mL/phút của CaCl₂ 10%. Không tiêm bolus.');
    notes.push(n(270*dose)+' mg calci nguyên tố ≈ '+n(13.6*dose)+' mEq.');
  }
  if(id==='kp'||id==='nap'){
    if(p.screen!=='checked')throw Error('Chưa xác nhận đủ điều kiện dùng chế phẩm phosphat này. Kiểm tra chỉ định, xét nghiệm và đường truyền.');
    notes.push('Phospho ≈ '+n(dose*100/total)+' mmol/100 mL.');
  }
  if(id==='kp'){
    const k=ml*4.4,kRate=k/hours,allK=kRate+p.overlap;
    const [maxP,maxK,perHour,kHourly]=central?[18,26.4,15,22]:[6.8,10,6.8,10];
    if(ceiling(dose,45)||ceiling(k,66))throw Error('Vượt liều đơn 45 mmol phospho hoặc 66 mEq K⁺.');
    if(ceiling(dose*100/total,maxP)||ceiling(k*100/total,maxK))
      throw Error('Quá đậm đặc cho đường '+lines[p.line].toLowerCase()+'. Mỗi 100 mL tối đa '+n(maxP)+' mmol phospho và '+n(maxK)+' mEq K⁺.');
    if(ceiling(rate,perHour)||ceiling(allK,kHourly))throw Error('Vượt giới hạn phospho hoặc tổng tốc độ kali qua đường đã chọn. Kiểm tra nguồn kali truyền đồng thời.');
    if(!ceiling(hours,3))throw Error('Mô phỏng không áp dụng cho truyền nhanh ≤ 3 giờ. Kiểm tra lại thời gian với bác sĩ và dược sĩ.');
    notes.push('K⁺ từ lọ ≈ '+n(k)+' mEq, tương ứng '+n(k*100/total)+' mEq/100 mL.',
      'Tổng tốc độ K⁺ ≈ '+n(kRate)+' + '+n(p.overlap)+' = '+n(allK)+' mEq/giờ.');
    if(ceiling(allK,10))notes.push('Trên 10 mEq K⁺/giờ. Bắt buộc theo dõi ECG liên tục.');
  }
  if(id==='nap'){
    if(![20,30,40].includes(dose)||!within(hours,4,6)||(p.method==='final'?total:r.base)!==250)
      throw Error('Ngoài ví dụ Vanderbilt. Kiểm tra 20, 30 hoặc 40 mmol phospho, 250 mL và thời gian 4–6 giờ. Xác nhận cách tính thể tích với khoa Dược.');
    notes.push('Phác đồ Vanderbilt áp dụng khi K⁺ ≥ 4 mEq/L. Kiểm tra giới hạn đường truyền tại cơ sở.',
      'Na⁺ ≈ '+n(ml*4)+' mEq từ lọ + '+n(sodium)+' mEq từ dung môi = '+n(ml*4+sodium)+' mEq.');
  }
  if(id==='bicarb'){
    if(!within(hours,4,8))throw Error('Mô phỏng này chỉ xét khoảng 4–8 giờ ở mục 4, ngoài tình huống cấp cứu.');
    if(ceiling(rate/p.weight,1.5))throw Error('Vượt 1,5 mEq/kg/giờ. Kiểm tra lại liều và thời gian truyền.');
    if(ceiling(dose/p.weight,5))throw Error('Vượt 5 mEq/kg trong đợt truyền 4–8 giờ.');
    notes.push('Kèm '+n(dose)+' mEq Na⁺. Tốc độ ≈ '+n(rate/p.weight)+' mEq/kg/giờ.');
  }
  if(id==='saline')notes.push(n(ml*0.513)+' mEq Na⁺ và '+n(ml*0.513)+' mEq Cl⁻.');
  if(id==='fluid')notes.push(p.solution==='ns'?n(ml*0.154)+' mEq Na⁺ và '+n(ml*0.154)+' mEq Cl⁻.':n(ml*0.05)+' g glucose, không có natri.');
  return notes;
}

function compute(id,p){
  const conflict=lineConflict(id,p);
  if(conflict)throw Error(conflict);
  const product=ivProducts[id],pack=presentation(id,p.stock);
  const preset=id==='saline'?boluses[p.protocol]:null;
  const fixed=id==='bicarb'&&p.stock==='dilute';
  const dose=preset?.ml??(fixed?75:p.dose);
  const size=Number(p.size);
  const ml=dose/pack.strength;
  const units=atCutoff(ml/size,Math.round(ml/size));
  const open=Math.ceil(units),whole=Math.floor(units);
  const partial=(units-whole)*size;
  if(pack.bag&&open>1)throw Error('Thể tích vượt một túi đã chọn. Kiểm tra thể tích được chỉ định và nhãn túi.');
  const fluid=fixed?'d5':p.fluid;
  const base=fixed?425:product.mix?(p.method==='final'?p.volume-ml:p.base):0;
  if((fixed||product.mix)&&!(base>0))throw Error('Thể tích cuối phải lớn hơn thể tích thuốc cần rút.');
  const total=product.mix&&p.method==='final'?p.volume:base+ml;
  const hours=preset?preset.minutes/60:p.by==='flow'?total/p.flow:p.by==='rate'?dose/p.rate:p.by==='minutes'?p.minutes/60:p.hours;
  const flow=total/hours,rate=dose/hours;
  if(!Number.isSafeInteger(open)||![dose,open,ml,total,hours,flow,rate,rate*1000,dose*1000/total].every(x=>Number.isFinite(x)&&x>0))
    throw Error('Kiểm tra lại đơn vị và số liệu.');
  const r={dose,ml,open,whole,partial,size,base,total,hours,flow,rate,fluid,fixed,bag:!!pack.bag,
    strength:pack.strength,line:p.line,method:p.method,by:p.by,stock:p.stock,solution:p.solution,protocol:p.protocol};
  r.notes=clinicalChecks(id,p,r);
  if(ceiling(hours,24))throw Error('Thời gian vượt phạm vi mô phỏng một lần pha (24 giờ). Kiểm tra độ ổn định sau pha và thời hạn sử dụng theo nhãn.');
  // Match the one-container simulator's scope. These are not clinical targets.
  if(ceiling(base,1000)||ceiling(flow,1000))throw Error('Ngoài phạm vi mô phỏng một lần pha (tối đa 1000 mL dung môi và 1000 mL/giờ). Rà lại thể tích và khả năng dung nạp dịch.');
  return {...r,rows:[['Tốc độ dịch',flow,'mL/giờ']]};
}

export function simulateIV(id,raw){
  return evaluate({fields:ivFields(id,raw),compute:p=>compute(id,p)},raw);
}
