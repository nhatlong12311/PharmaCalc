import books from './books.json' with {type:'json'};
import salts from './salts.js';
import minerals from './minerals.js';
import insulin from './insulin.js';
import tdm1 from './tdm1.js';
import tdm2 from './tdm2.js';
import nicardipine from './nicardipine.js';

export const tabs=[
  {key:'electro',name:'Điện giải',items:[...salts,...minerals]},
  {key:'insulin',name:'Insulin',items:insulin},
  {key:'icu-tdm',name:'TDM',items:[...tdm1,...tdm2]},
  {key:'nicardipine',name:'Nicardipin',items:[nicardipine]}
];
export const tools=tabs.flatMap(t=>t.items);
export {books};
export const bookOf=section=>/^[A-D]/.test(section)?1:0;
export const topicOf=section=>books[bookOf(section)].sections.find(s=>s.key===section);
export function fold(text){
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]+/g,' ').trim();
}
export const aliases={
  '1.1':'KCl K hạ kali', '1.2':'K cao tăng kali', '2.1':'Na NaCl', '2.2':'Na nước',
  '3.1':'Mg MgSO4', '3.2':'P phospho phosphate', '3.3':'Ca canxi calcium',
  '4':'HCO3 toan kiem', '5.2':'DKA HHS', '5.3':'IV SC', '5.5':'ISF ICR',
  A2:'UFH',A5:'valproat',A8:'beta lactam',B2:'nicardipine IV uống'
};
function relevant(items,words,query){
  const q=fold(query);
  if(!q)return items;
  const parts=q.split(' ');
  const exact=[],partial=[];
  for(const item of items){
    const label=words.get(item);
    if(label.includes(q))exact.push(item);
    else if(parts.every(word=>label.includes(word)))partial.push(item);
  }
  return [...exact,...partial];
}
const names=new Map(tabs.flatMap(t=>t.items.map(c=>[c,fold([c.title,c.section,t.name,topicOf(c.section)?.title,aliases[c.section],c.keywords].join(' '))])));
export const searchTools=(query,list=tools)=>relevant(list,names,query);
const topics=new Map(books.flatMap(book=>book.sections.map(s=>[s,fold([
  s.key,s.group,s.title,...s.blocks.flatMap(b=>b.rows?b.rows.flat():Object.values(b))
].join(' '))])));
export function searchTopics(query,index){
  return relevant(books[index].sections,topics,query);
}
