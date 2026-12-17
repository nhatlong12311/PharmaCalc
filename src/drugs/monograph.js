import {fold} from './catalog.js';
import {heading} from './titles.js';

// A topic routes to the original section index. A title can occur more than
// once, and a page can contain several unrelated sections.
const categories=[
  ['doses','Chỉ định và liều dùng',[
    ['use','Chỉ định','Use','Indications','Use: Labeled Indications','Chỉ định và công dụng','Chỉ định điều trị'],
    ['dose','Liều dùng','Dosing','Dose','Dosage','Dosing: Adult','Dosage and Administration'],
    ['renal','Suy thận','Renal Impairment: Adult','Dosing: Renal Impairment: Adult','Liều ở người lớn suy thận','Chỉnh liều suy thận','Điều chỉnh liều ở bệnh nhân suy thận','Renal Impairment','Renal Dosing'],
    ['liver','Suy gan','Hepatic Impairment: Adult','Dosing: Hepatic Impairment: Adult','Liều ở người lớn suy gan','Chỉnh liều suy gan','Điều chỉnh liều ở bệnh nhân suy gan','Hepatic Impairment'],
    ['weight','Béo phì','Obesity: Adult','Dosing: Obesity']]],
  ['admin','Cách dùng và bảo quản',[
    ['admin','Cách dùng','Administration: Adult','Administration','Cách dùng ở người lớn','Đường dùng'],
    ['prepare','Chuẩn bị thuốc','Preparation for Administration','Reconstitution','Hướng dẫn pha tiêm','Pha tiêm','Hoàn nguyên','Chuẩn bị trước khi dùng'],
    ['mix','Pha chế','Extemporaneous Preparations'],
    ['storage','Bảo quản','Storage/Stability','Storage','Bảo quản và độ ổn định'],
    ['diet','Chế độ ăn','Dietary Considerations']]],
  ['safety','An toàn và theo dõi',[
    ['contra','Chống chỉ định','Contraindications'],
    ['warning','Cảnh báo','Warnings/Precautions','Boxed Warning','Warnings','Warnings and Precautions','Precautions','Cảnh báo và thận trọng','Thận trọng','Cảnh báo đặc biệt'],
    ['interaction','Tương tác','Drug Interactions','Tương tác thuốc'],
    ['compat','Tương kỵ','Tương kỵ thuốc','Tương hợp và tương kỵ','Tính tương hợp','Compatibility','IV Compatibility','Incompatibilities','Incompatibility','IV Incompatibility','Tương tác và tương kỵ'],
    ['note','Lưu ý','Lưu ý khi sử dụng','Lưu ý khi dùng thuốc','Clinical Pearls'],
    ['effects','Tác dụng phụ','Adverse Reactions','Phản ứng bất lợi','Adverse effects','Tác dụng không mong muốn','ADR','Phản ứng có hại','Tác dụng không mong muốn (ADR)'],
    ['monitor','Theo dõi','Monitoring Parameters','Chỉ số cần theo dõi'],
    ['range','Khoảng tham chiếu','Reference Range'],
    ['food','Tương tác thức ăn','Food Interactions'],
    ['hazard','Thuốc nguy hại','Hazardous Drugs'],
    ['controlled','Kiểm soát đặc biệt','Controlled Substance']]],
  ['pregnancy','Sinh sản và thai kỳ',[
    ['pregnancy','Thai kỳ','Pregnancy Considerations'],
    ['nursing','Cho con bú','Breastfeeding Considerations','Lactation Considerations'],
    ['reproduction','Sinh sản','Reproductive Considerations']]],
  ['pharmacology','Dược lý',[
    ['group','Nhóm dược lý','Pharmacologic Category','Drug Class'],
    ['mechanism','Cơ chế tác dụng','Mechanism of Action'],
    ['kinetics','Dược động học','Pharmacodynamics/Kinetics','Pharmacokinetics','Pharmacodynamics']]],
  ['products','Dạng thuốc và biệt dược',[
    ['form','Dạng bào chế','Dosage Forms: US','Dosage Forms: Canada','Dosage Forms'],
    ['brand','Biệt dược','Brand Names: US','Brand Names: Canada','Brand Names'],
    ['terms','Từ khóa','Index Terms'],
    ['available','Lưu hành','Product Availability']]],
  ['extra','Tài liệu khác',[
    ['guide','Hướng dẫn dùng thuốc','Medication Guide'],
    ['extra','Thông tin bổ sung','Additional Information','Additional Appendix','Văn bản OCR']]]
];
const key=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
const topics=new Map();
for(const [group,,items] of categories){
  items.forEach(([id,short,...titles],rank)=>{
    for(const title of [short,...titles])topics.set(key(title),{id,short,rank,group});
  });
}
const unknown={id:'other',group:'extra',rank:99};

export function organize(sections){
  const totals=new Map(),seen=new Map();
  const rows=sections.map((section,index)=>{
    const title=section.title,vi=section.titleVi||heading(title);
    const topic=topics.get(key(title))||topics.get(key(vi))||unknown;
    const label=key(title);
    totals.set(label,(totals.get(label)||0)+1);
    return {...topic,section,index,title,vi,label};
  });
  for(const row of rows){
    const n=(seen.get(row.label)||0)+1;
    seen.set(row.label,n);
    row.suffix=totals.get(row.label)>1?' · '+n+'/'+totals.get(row.label):'';
  }
  const groups=categories.map(([id,name])=>({id,name,items:rows.filter(r=>r.group===id)
    .sort((a,b)=>a.rank-b.rank||a.index-b.index)})).filter(g=>g.items.length);
  return {rows,groups};
}
export function titleOf(row,original){
  return (original?row.title:row.vi)+row.suffix;
}
export function textOf(row,original){
  return !original&&row.section.textVi||row.section.text;
}

export const needle=s=>fold(s.normalize('NFC')).replace(/\s+/g,' ').trim();
export function findInDrug(rows,query,original){
  const term=needle(query);
  if(!term)return [];
  const found=[];
  for(const row of rows){
    const vi=needle(row.vi).includes(term)||needle(row.section.textVi||'').includes(term);
    const en=needle(row.title).includes(term)||needle(row.section.text).includes(term);
    if(vi||en)found.push({row,original:!!row.section.textVi&&en&&(!vi||original)});
  }
  return found;
}
export function quickTerms(text){
  if(text.length<550)return [];
  const folded=needle(text);
  const terms=['CRRT','CVVH','PIRRT','SLED','lọc máu','thẩm tách máu','hemodialysis','dialysis','liều nạp','liều duy trì',
    'loading dose','maintenance dose','AUC','CrCl','eGFR','đường uống','tĩnh mạch','oral','intravenous','nồng độ đáy','trough'];
  return terms.filter(t=>new RegExp('(^|[^a-z])'+needle(t)+'([^a-z]|$)').test(folded)).slice(0,6);
}
