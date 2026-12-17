import {scoreGroups} from './scores/index.js';
import {infusionGuides,infusionSources} from './infusion.js';
import renal from './renal.js';
import pk from './pk.js';
import dialysis from './dialysis.js';
import electro from './electro.js';
import cardio from './cardio.js';
import colistin from './colistin.js';
import crrt from './crrt-form.js';
import { references } from './references.js';

// An explicit menu keeps intermediate calculations out of navigation and search.
// Each secondary item lives under "Xem thêm" within its clinical group.
const index=new Map([...renal,...pk,...dialysis,...electro,...cardio,...infusionGuides,...references,crrt].map(c=>[c.id,c]));
function group(key,title,common,extra=[]){
  const items=[...common,...extra].map(id=>{
    if(!index.has(id)) throw Error('Không tìm thấy mục '+id);
    const item=index.get(id);
    return {...item,source:item.source??infusionSources[id],group:key,secondary:extra.includes(id)};
  });
  return {key,title,items};
}
export const handbookGroups=[
  group('crrt','Lọc máu liên tục',['crrt']),
  group('renal','Thận và cân nặng',
    ['urine-crcl','ckd-epi-2021','body-size','kegfr'],
    ['d3c','cg-bmi','arctic','choose-renal','renal-recovery']),
  group('pk','Kháng sinh và lọc máu',
    ['ihd-drugs','polymyxin-dose','beta-lactam','ecmo-drugs'],
    ['ihd-sled-supplement','ecmo-sedation']),
  group('electro','Điện giải và toan kiềm',
    ['na-glucose','free-water','adroguemadias','calcium','anion-gap','paco2'],
    ['na-change','osmolality','delta-ratio','fena','feurea','potassium','magnesium']),
  group('infusion','Bơm tiêm và chống đông',
    ['syringe-rate','norepinephrine-equivalent'],['infusion-safety','anticoagulation-review']),
  group('cardio','Tim mạch và hô hấp',
    ['map','qtc','pf-ratio'],
    ['qtc-af','aa-gradient']),
  group('nutrition','Quy đổi thuốc và dinh dưỡng',
    ['cms-units','glucocorticoid','opioid-iv','drug-calories'],
    ['phenytoin','polymyxin-units','nitrogen-balance']),
  group('rounds','Đi buồng',['rounds'])
];
export const groups=[...handbookGroups,...scoreGroups];
export const calculators=groups.flatMap(g=>g.items).filter(c=>c.fields);
export const toolsById=new Map([...calculators,colistin].map(c=>[c.id,c]));

function simplify(text){
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
}
export function matchesText(text,query){
  const haystack=simplify(text);
  // Keep a scale's version number with its name (SOFA-2, CURB-65).
  const words=simplify(query).replace(/([a-z]) (\d+)\b/g,'$1$2').split(' ');
  return words.every(word=>haystack.includes(word)||haystack.replace(/([a-z]) (\d+)\b/g,'$1$2').includes(word));
}
export function matches(item,query,category='',translate=s=>s){
  const include=parts=>parts.filter(Boolean).flatMap(value=>{
    const label=translate(value);
    return label===value?[value]:[value,label];
  }).join(' ');
  if(!item.score&&item.group!=='infusion')return matchesText(include([category,item.title,item.keywords,item.section,...(item.table?.flat()||[])]),query);
  const title=item.score?'Thang điểm lâm sàng '+category:category;
  const label=include([title,category,item.title,item.keywords,item.section]);
  // Do not match unrelated words from two different rows in a long table.
  return matchesText(label,query)||!!item.table?.slice(1).some(row=>matchesText(include(row),query));
}
export function searchGroups(query,scope=groups,translate){
  if(!query.trim())return scope;
  // A search for the procedure itself opens a single workflow. More specific
  // queries can still find the separate guides for renal recovery or ECMO.
  if(['crrt','loc mau lien tuc'].includes(simplify(query)))return scope.filter(g=>g.key==='crrt');
  return scope.map(g=>({...g,items:g.items.filter(c=>matches(c,query,g.title,translate))})).filter(g=>g.items.length)
    .sort((a,b)=>Number(b.items.some(i=>i.fields))-Number(a.items.some(i=>i.fields)));
}
