import {locale} from './i18n/locale.js';
import { vanco_empiric, vanco_two, amg_start, amg_two } from './tdm-engine.js';
import { bookExample, calculateBook, tdmBook } from './tdm-handbook.js';
import { initialValues } from './icu/core.js';
import { bodySize, cgLimits, cockcroftGault, devine } from './icu/renal.js';

export const micro = 'µmol/L', mg = 'mg/dL';
export const isVanco = key => key.startsWith('v-');
export const isInitial = key => key === 'v-emp' || key === 'a-start' || key === 'v-book-start' || key === 'a-book-start';
export const titles = {
  'v-book-start':'Khởi đầu · Sổ tay ICU', 'v-book-two':'Hai mẫu · Sổ tay ICU',
  'a-book-start':'Khởi đầu · Sổ tay ICU', 'a-book-two':'Hai mẫu · Sổ tay ICU',
  crcl: 'Độ thanh thải creatinin', 'v-emp': 'Liều khởi đầu', 'v-2': 'Hai nồng độ',
  'a-start': 'Liều khởi đầu', 'a-once': 'Một lần/ngày', 'a-trad': 'Truyền thống',
};
export const drugs = {vanco:'Vancomycin', gentamicin:'Gentamicin', amikacin:'Amikacin'};
export const weightTypes = {auto:'Theo BMI (sổ tay ICU)', real:'Cân nặng thực (TBW)', ideal:'Cân nặng lý tưởng (IBW)', adjusted:'Cân nặng hiệu chỉnh (AdjBW)'};
export const num = raw => {
  let val = String(raw??'').trim().replace(',', '.');
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(val) && Number.isFinite(+val) ? +val : NaN;
};
export const fmt = (n,d=1) => n == null || !Number.isFinite(n) ? '—' :
  n.toLocaleString(locale(),{maximumFractionDigits:d, minimumFractionDigits:d, useGrouping:false});
export function convertUnit(raw,from,to){
  if (from === to || raw == null || raw==='') return raw;
  const n = num(raw);
  if (!Number.isFinite(n)) return '';
  return String(+((to===mg ? n/88.4 : n*88.4).toPrecision(10))).replace('.',locale()==='en-US'?'.':',');
}

function requireRange(p,key,label,min,max,units='') {
  const n = num(p[key]);
  if (!Number.isFinite(n)) throw new Error('Vui lòng nhập '+label.toLowerCase()+' hợp lệ.');
  if (n < min || n > max)
    throw new Error(label+' phải trong khoảng '+String(min).replace('.',locale()==='en-US'?'.':',')+'–'+max+' '+units+'.');
  return n;
}
function demographics(p,needsWeight=true) {
  if (!['M','F'].includes(p.sex)) throw new Error('Vui lòng chọn giới tính.');
  const age = requireRange(p,'age','Tuổi',18,120,'tuổi');
  if (!Number.isInteger(age)) throw new Error('Nhập tuổi theo số năm tròn.');
  const weight = needsWeight ? requireRange(p,'weight','Cân nặng',10,300,'kg') : null;
  if (![micro,mg].includes(p.unit)) throw new Error('Hãy chọn đơn vị creatinin.');
  return {age,weight};
}
export function crcl(p) {
  const {age,weight} = demographics(p,p.weightType!=='ideal');
  const si=p.unit===micro;
  const {min,max}=cgLimits[si?'si':'mg'];
  const s = requireRange(p,'scr','Creatinin huyết thanh',min,max,p.unit);
  if (!Object.prototype.hasOwnProperty.call(weightTypes,p.weightType)) throw new Error('Hãy chọn loại cân nặng.');
  const measure=p.weightType==='ideal'?devine:bodySize;
  const size = p.weightType==='real' ? null : measure({
    height:requireRange(p,'height','Chiều cao',100,230,'cm'),weight,sex:p.sex
  });
  const [wt,kind] = {
    real:[weight,'TBW'],ideal:[size?.ideal,'IBW'],adjusted:[size?.adjusted,'AdjBW'],auto:[size?.selected,size?.kind]
  }[p.weightType];
  return {...cockcroftGault({age,sex:p.sex,weight:wt,scr:s,si}),wt,kind,ibw:size?.ideal??null,
    bmi:size?.bmi,warnings:size?.warnings??[],scr:si?s/88.4:s};
}

export function lateSample(p) {
  const t = num(p.steady==='N' && num(p.ndose)===2 ? p.tinf2 : p.tinf1);
  return t+num(p.t2) >= num(p.tau)-1e-9;
}
const before = (a,b,message) => {if (num(a)>num(b)) throw new Error(message)};
const timingError = 'Thời gian truyền không được dài hơn khoảng cách giữa hai liều.';
export function calculate(mode, input) {
  const p = {...input};
  if(mode==='crcl') return crcl(p);
  if(tdmBook(mode,p.tdrug))return calculateBook(mode,p);
  // Deactivated form sections must never influence a calculation.
  if (!p.manual) for (const k of Object.keys(p)) {
    if (/^(man_|new_)/.test(k)) delete p[k];
  }
  if(mode==='v-2' && (p.steady!=='N'||num(p.ndose)!==2)){
    delete p.dose2;
    delete p.tinf2;
  }
  const required = {
    'v-emp':['target_auc','vd_kg','thr_peak','thr_trough','hours',...(p.manual?['man_tau']:[])],
    'v-2':['thr_peak','thr_trough'],
    'a-start':['tinf','hours',p.tdrug+'_mic',p.tdrug+'_cmax',p.tdrug+'_cmin'],
    'a-trad':['tinf','mic_'+p.tdrug,'cmax_t','cmin_t'],
    'a-once':['tinf','mic_'+p.tdrug]
  };
  for(const k of required[mode]||[]) if(p[k]===''){
    const field={tinf:'thời gian truyền',target_auc:'AUC₂₄ mục tiêu',vd_kg:'thể tích phân bố',
      thr_peak:'ngưỡng đỉnh trên biểu đồ',thr_trough:'ngưỡng đáy trên biểu đồ',hours:'thời gian mô phỏng',
      man_tau:'khoảng cách liều thủ công'}[k] || (k.includes('mic')?'MIC':k.includes('cmax')?'Cmax mục tiêu':'Cmin mục tiêu');
    throw new Error('Vui lòng nhập '+field+'.');
  }
  // Normalize user-entered numbers before passing them to the original models.
  const nonNumbers = ['sex','unit','steady','intervening_dose','tdrug','tsite','mode','weightType'];
  for (const [key,x] of Object.entries(p)) {
    if (nonNumbers.includes(key) || x==='' || typeof x==='boolean') continue;
    if (/^(dose[12]?|man_ld|man_md|man_dose|new_dose)$/.test(key)&&/^0*[1-9]\d*[.,]\d{3}$/.test(String(x).trim()))
      throw new Error('Liều có thể bị nhầm đơn vị. Nhập 1000 thay cho 1.000 hoặc 1,000 mg.');
    if (!Number.isFinite(num(x))) throw new Error('Chỉ nhập số, dùng dấu phẩy hoặc dấu chấm cho phần thập phân.');
    p[key]=num(x);
  }
  if (isInitial(mode)) {
    demographics(p);
    requireRange(p,'height','Chiều cao',100,230,'cm');
    const unit = isVanco(mode) ? mg:micro;
    p.scr = convertUnit(p.scr,p.unit,unit);
    if((p.sex==='M'?50:45.5)+(isVanco(mode)? 2.3*(p.height-152.4)/2.54 : 0.9*(p.height-152)) <= 0)
      throw new Error('Cân nặng lý tưởng không hợp lệ. Kiểm tra chiều cao.');
  }
  let r;
  if (mode==='v-emp') {
    if (p.manual&&!p.man_md) throw new Error('Nhập liều duy trì của phác đồ so sánh.');
    r = vanco_empiric(p);
    if (r.manual && r.manual.ld_tinf>r.manual.tau) throw new Error('Thời gian truyền liều nạp dài hơn khoảng cách liều thủ công.');
    for (const rate of [r.manual?.rate_ld,r.manual?.rate_md]) {
      if (rate>1000) r.warnings.push('Phác đồ thủ công có tốc độ truyền trên 1000 mg/giờ.');
    }
  } else if (mode==='v-2') {
    before(p.tinf1,p.tau,timingError);
    if(p.steady==='N' && p.ndose===2) before(p.tinf2,p.tau,timingError);
    if(p.manual&&!p.man_dose) throw new Error('Nhập liều điều chỉnh cần mô phỏng.');
    r = vanco_two(p);
    if (p.steady==='N' && p.ndose===2 && p.dose1/p.tinf1>1000)
      r.warnings.push('Tốc độ truyền liều thứ nhất trên 1000 mg/giờ.');
  } else if (mode==='a-start') {
    before(p.tinf,p.tau,timingError);
    r = amg_start(p);
  } else if(mode==='a-once'||mode==='a-trad') {
    before(p.tinf,p.tau,timingError);
    before(p.t2,p.tau,'Mẫu 2 phải nằm trong cùng khoảng liều và được lấy trước khi dùng liều kế tiếp.');
    p.mode=mode.slice(2);
    if(p.manual&&!p.new_dose) throw new Error('Nhập liều mới cần mô phỏng.');
    r = amg_two(p);
  } else throw new Error('Chưa có công thức cho chế độ này.');
  if (isVanco(mode) && r.thresholds.peak<=r.thresholds.trough)
    throw new Error('Ngưỡng đỉnh phải lớn hơn ngưỡng đáy.');
  if(r.patient && (!Number.isFinite(r.patient.crcl) || r.patient.crcl<=0))
    throw new Error('Kiểm tra lại cân nặng, tuổi, chiều cao và creatinin.');
  if (isInitial(mode) && p.height<152.4) r.warnings.push('Chiều cao dưới 152,4 cm. Cần kiểm tra lại tính phù hợp của công thức cân nặng lý tưởng.');
  r.warnings = [...new Set(r.warnings)];
  return r;
}

export function defaults(key,drug=key.startsWith('a-book-')?'gentamicin':'vanco'){
  if (key==='crcl') return {unit:micro,weightType:'auto'};
  const v={tdrug:drug};
  const book=tdmBook(key,drug);
  if(book)return {...v,...initialValues(book)};
  if(key==='v-emp') return {...v,unit:mg,vd_kg:'0,7',target_auc:500,thr_peak:40,thr_trough:15,hours:48,man_tau:12};
  if(key==='v-2') return {...v,steady:'Y',ndose:'1',thr_peak:40,thr_trough:15};
  if(key==='a-start') return {...v,unit:micro,gentamicin_cmax:20,gentamicin_cmin:1,gentamicin_mic:1,
    amikacin_cmax:60,amikacin_cmin:2,amikacin_mic:2,hours:72,tinf:'0,5'};
  return {...v,tinf:'0,5',mic_gentamicin:1,mic_amikacin:2,
    ...(key==='a-trad'?{tsite:'severe', cmax_t:drug==='amikacin'?'':8,cmin_t:drug==='amikacin'?'':1}:{tsite:'resp'})};
}

export function example(key,drug) {
  if(tdmBook(key,drug))return {...defaults(key,drug),...bookExample(key,drug)};
  const a = drug==='amikacin';
  const samples = {
    crcl:{age:60,sex:'M',height:165,weight:80,scr:'1,4',unit:mg},
    'v-emp':{age:65,sex:'M',weight:70,height:165,scr:'1,0'},
    'v-2':{weight:70,dose1:1000,tinf1:1,tau:12,t1:'1,5',t2:9,c1:30,c2:14,manual:true,man_dose:750,man_tau:12,man_tinf:1},
    'a-start':{age:59,sex:'M',weight:65,height:160,scr:100,dose:a?750:320,tau:24},
    'a-once':{dose:a?750:320,tau:24,t1:1,t2:'11,5',c1:a?48:16,c2:a?5:2,manual:true,new_dose:a?1000:240,new_tau:24,new_tinf:'0,5'},
    'a-trad':{dose:a?250:80,tau:8,t1:1,t2:'7,5',c1:a?18:8,c2:a?4:'1,5',cmax_t:a?22:8,cmin_t:a?5:1,manual:true,new_dose:a?250:80,new_tau:12,new_tinf:'0,5'}
  };
  return {...defaults(key,drug),...samples[key]};
}
