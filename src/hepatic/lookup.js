import {entries, guidance, categories} from './reference.js';
import {drugs,estimate} from './model.js';
import {matchesText} from '../icu/catalog.js';
import {positiveNumber,albuminValue} from './childPugh.js';
export {positiveNumber,scoreCase} from './childPugh.js';

export const classes=['A','B','C'];
export const example={bilirubin:'3,2',albumin:'2,6',inr:'1,9',ascites:'3',encephalopathy:'2'};

export function displayName(id){
  return id==='amphotericin b'?'Amphotericin B':id[0].toUpperCase()+id.slice(1);
}

const aliases={
  theophylin:'aminophylin theophylline aminophylline',acetylcystein:'N-acetylcystein NAC',
  'piperacilin-tazobactam':'piperacillin tazobactam',paracetamol:'acetaminophen',
  heparin:'heparin không phân đoạn UFH',colistin:'colistimethat CMS',
  cotrimoxazol:'trimethoprim sulfamethoxazol',valproat:'valproic acid',mycophenolat:'mycophenolate mofetil',
  dexmedetomidin:'dexmedetomidine',phenytoin:'fosphenytoin',gentamicin:'aminoglycosid',amikacin:'aminoglycosid'
};
const ids=Object.keys(entries).sort((a,b)=>a.localeCompare(b,'vi'));
function alias(id){
  return [id,aliases[id],id.replace(/-/g,' '),entries[id].monitor!=null?'tdm':''].filter(Boolean).join(' ');
}
export function searchDrugs(query='',category=''){
  return ids.filter(id=>(!category||String(entries[id].category)===String(category))&&
    (matchesText(alias(id)+' '+categories[entries[id].category-1],query)||
     (query.toLowerCase().endsWith('e')&&query.toLowerCase().slice(0,-1)===id)))
    .sort((a,b)=>Number(b.startsWith(query.toLowerCase()))-Number(a.startsWith(query.toLowerCase())));
}

// Resolve references like "Như nhóm A; tăng liều chậm" even in a filtered view.
export function recommendations(id){
  return entries[id].guidance.map(index=>{
    const [section,scope,A,B,C,note]=guidance[index];
    const byGroup={A,B,C};
    for(const group of ['B','C'])byGroup[group]=byGroup[group].replace(/^Như nhóm ([AB])/,(_,key)=>byGroup[key]);
    return {section,scope,byGroup,note};
  });
}

export const restricted=text=>/chống chỉ định|tránh|không khuyến cáo|không có khuyến cáo|không đưa khuyến cáo/i.test(text);
const noSimulation=new Set(['gentamicin','amikacin','atorvastatin','fondaparinux']);
export function restriction(id,group,score){
  if(!classes.includes(group))return 'Chọn nhóm Child-Pugh trước khi mô phỏng.';
  if(id==='tacrolimus'&&group==='C'&&!(score>10))return 'Quan sát tĩnh mạch ở bảng B6 chỉ gồm người trên 10 điểm. Cần tính điểm cụ thể để đối chiếu. Ưu tiên nồng độ đáy.';
  if(id==='fondaparinux')return 'Phần C không có lựa chọn đường tiêm dưới da. Xem hướng dẫn theo nhóm bên dưới.';
  if(recommendations(id).some(r=>restricted(r.byGroup[group])) ||
    (group==='C'&&['carvedilol','diazepam','lorazepam'].includes(id)) || noSimulation.has(id))
    return 'Chỉ tra cứu. Xem cảnh báo và điều kiện dùng thuốc trước khi cân nhắc liều.';
  const d=drugs[id];
  if(!d.chuyen_hoa&&!d.chi_than&&!d.nhan_ty_le?.[group]&&
    !d.quan_sat?.some(q=>q[group]!=null||q.chung!=null))
    return 'Phần C không đủ dữ liệu để tính tỷ lệ cho nhóm này. Đối chiếu hướng dẫn và nồng độ nếu có.';
  return '';
}

// The formula accepts IV and oral routes mathematically. Limit the picker
// for route-specific observations/forms instead of silently defaulting to IV.
const ivOnly=new Set(['propofol','dexmedetomidin','fentanyl','sufentanil','remifentanil','rocuronium',
  'vecuronium','cisatracurium','lidocain','esmolol','argatroban','bivalirudin','caspofungin','micafungin',
  'anidulafungin','tigecyclin','eravacyclin','ceftriaxon','meropenem','piperacilin-tazobactam','vancomycin',
  'daptomycin','cefepim','ceftazidim-avibactam','acetylcystein','octreotid','tacrolimus','furosemid','terlipressin']);
const oralOnly=new Set(['quetiapin','carvedilol','amlodipin','nimodipin','apixaban','rivaroxaban',
  'edoxaban','dabigatran','perampanel','clobazam','topiramat','rifaximin','mycophenolat','paracetamol']);
export function routes(id){
  return ivOnly.has(id)?['iv']:oralOnly.has(id)?['po']:['iv','po'];
}
export function simulate(id,group,p,trace){
  if(!Object.prototype.hasOwnProperty.call(drugs,id))throw Error('Chọn một thuốc trong danh sách.');
  const stop=restriction(id,group,p.score);
  if(stop)throw Error(stop);
  if(p.confirmed!==true)throw Error('Kiểm tra phạm vi áp dụng của mô hình trước khi tính.');
  if(!routes(id).includes(p.route))throw Error('Chọn đường dùng phù hợp.');
  const crcl=positiveNumber(p.crcl,'CrCl');
  const albumin=String(p.albumin??'').trim()?albuminValue(p.albumin):undefined;
  if(id==='phenobarbital'&&!p.noEncephalopathy)throw Error('Phần C lưu ý tránh phenobarbital khi có bệnh não gan.');
  if(id==='terlipressin'){
    const spo2=positiveNumber(p.spo2,'SpO₂');
    if(spo2>100)throw Error('Kiểm tra SpO₂ (%).');
    if(spo2<90)throw Error('D3 bản 4 ghi không dùng terlipressin khi SpO₂ dưới 90%.');
  }
  let dose;
  if(String(p.dose??'').trim()){
    if(/^0*[1-9]\d*[.,]\d{3}$/.test(String(p.dose).trim()))
      throw Error('Liều dễ nhầm dấu thập phân và hàng nghìn. Nhập 1000 cho một nghìn, hoặc thêm số 0 sau phần thập phân.');
    dose=positiveNumber(p.dose,'liều thường dùng');
    if(!unitsFor(id,p.route).includes(p.unit))throw Error('Chọn đơn vị của liều thường dùng.');
  }
  return estimate({id,group,route:p.route,crcl,albumin,dose},trace);
}

// The Python code multiplies the usual value by a dimensionless ratio. A
// change of unit must never reinterpret or convert a previously typed dose.
export function unitsFor(id,route){
  if(id==='eravacyclin')return ['mg/kg/ngày','mg/ngày'];
  if(id==='argatroban')return ['mcg/kg/phút'];
  if(id==='nimodipin')return ['mg mỗi 4 giờ'];
  if(id==='theophylin'&&route==='iv')return ['mg/kg/giờ','mg/giờ'];
  if(id==='dexmedetomidin')return ['mcg/kg/giờ','mcg/giờ'];
  const oral=['mg/lần','mg/ngày','mg/kg/lần','mg/kg/ngày','g/ngày','mcg/lần','mcg/ngày'];
  return route==='po'?oral:[...oral,'mg/giờ','mg/kg/giờ','mcg/giờ','mcg/kg/giờ','mcg/kg/phút'];
}

export function calculatedDose(result,dose){
  if(result.lieu_uoc_tinh==null)return null;
  if(result.mo_hinh&&/\bG\b/.test(result.do_tin_cay||'')&&result.nguon.startsWith('mô hình')){
    return result.mo_hinh.map(x=>x*positiveNumber(dose,'liều'));
  }
  return [result.lieu_uoc_tinh];
}
