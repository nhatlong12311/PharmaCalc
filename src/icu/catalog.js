import renal from './renal.js';
import pk from './pk.js';
import dialysis from './dialysis.js';
import electro from './electro.js';
import cardio from './cardio.js';
import colistin from './colistin.js';
import { references } from './references.js';

export const calculators=[...renal,...pk,...dialysis,...electro,...cardio];
export const toolsById=new Map([...calculators,colistin].map(c=>[c.id,c]));
export const groups=[
  ['renal','Thể trạng và chức năng thận'],
  ['pk','Dược động học và kháng sinh'],
  ['dialysis','Lọc máu và ECMO'],
  ['electro','Điện giải và toan kiềm'],
  ['cardio','Tim mạch, hô hấp và vận mạch'],
  ['nutrition','Quy đổi thuốc và dinh dưỡng'],
  ['refs','Bảng tra và bảng kiểm']
].map(([key,title])=>({key,title,items:key==='refs'?references:calculators.filter(c=>c.group===key)}));

function simplify(text){
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
}
export function matches(item,query,category=''){
  const words=simplify(query).split(' ');
  const haystack=simplify([category,item.title,item.keywords,item.section,item.table?.flat().join(' ')].join(' '));
  return words.every(word=>haystack.includes(word));
}

export function searchGroups(query){
  return groups.map(g=>({...g,items:g.items.filter(c=>matches(c,query,g.title))})).filter(g=>g.items.length);
}
