// Reuse the source books bundled with the tools. Only resolve and render the
// selected excerpts. A section number is meaningful only within its own book.
import icu from '../special/book.json' with {type:'json'};
import liver from '../hepatic/v9/book.json' with {type:'json'};
import library from '../icu7/books.json' with {type:'json'};

import {matchesText} from './catalog.js';

const books={ICU:icu,Gan:liver,TDM:library[1]};
// Only the tables relevant to this situation appear up front. Other excerpts
// (including primary sources of cross-checks) stay available at the end.
const lookups={
  common:['13.3'],renal:['15.3'],combined:['22'],ihd:['5.4','5.5'],tpe:['6.4'],
  adsorption:['7.2'],ecmo:['8.3'],arc:['9.3'],weight:['10.3'],albumin:['11.3'],
  burns:['12.3'],shock:['13.3'],temperature:['14.3'],frailty:['15.3'],
  pregnancy:['16.3'],cardiac:['17.3'],transplant:['18.2'],neuro:['19.3'],hematology:['20.3'],
  hepatic:['4.4','8','13.4'],'hepatic-tiers':['3','4.1','4.2','4.3','4.4','5','6','7'],
  'hepatic-extraction':['4.3','12.3','12.8'],'hepatic-acute':['14.2','14.3','14.8'],
  'hepatic-infection':['14.7','14.8','C2'],'hepatic-monitoring':['14.9','14.10']
};

export function lookupEntries(item){
  const keys=lookups[item.id];
  return keys?sourcesFor(item).filter(s=>keys.includes(s.key)):[];
}

export function filterRecords(blocks,term){
  if(!term.trim())return blocks;
  // Preserve column labels, contextual notes and warnings even while filtering.
  return blocks.map(b=>b.rows?
    {...b,rows:[b.rows[0],...b.rows.slice(1).filter(r=>matchesText(r.join(' '),term))]}:b);
}

const lookupIndex=new Map();
export function lookupText(item){
  if(!lookups[item.id])return '';
  if(!lookupIndex.has(item.id)){
    const names=lookupEntries(item).flatMap(s=>s.blocks.flatMap(b=>b.rows?
      b.rows.slice(1).map(r=>r[0]):[]));
    lookupIndex.set(item.id,names.join(' '));
  }
  return lookupIndex.get(item.id);
}
const crossChecks={A1:'enoxaparin',A3:'digoxin',A4:'phenytoin',A8:'cefepim'};
function correctionFor(key){
  // Keep the reconciled conclusion next to older, study-specific thresholds.
  const topic=crossChecks[key];
  if(!topic)return;
  const {table}=icu.sections.find(s=>s.key==='21').blocks[0];
  const [issue,,conclusion]=icu.tables[table].find(row=>row[0].includes(topic));
  return {issue,conclusion};
}
// The drug notes also cite material outside the three books. For those notes,
// show the relevant ICU context separately from the full citation. In particular,
// use the corrected heart failure target in §21 instead of the older A3 range.
const drugReadings={
  vancomycin:{ICU:['3','4.5']},
  'vancomycin-crrt':{ICU:['4.5','4.4','21']},
  'vancomycin-ihd':{ICU:['5.1','5.2','5.4','5.6']},
  gentamicin:{ICU:['5.6','23','4.4']},amikacin:{ICU:['21','23','4.4','5.6']},tobramycin:{ICU:['4.3','5.3']},
  'beta-lactam':{TDM:['A8'],ICU:['4.5','4.4','11.3','23']},cefepim:{ICU:['21','3','22','4.4'],TDM:['A8']},
  linezolid:{TDM:['A6'],ICU:['4.5']},teicoplanin:{ICU:['4.3','4.5','4.4','11.3','4.1']},
  colistin:{ICU:['4.5','4.4','21','24']},'polymyxin-b':{ICU:['4.4','23']},daptomycin:{ICU:['11.3','4.4','11.1','23']},
  voriconazol:{TDM:['C2','D','C0'],ICU:['18.2','20.3']},fluconazol:{TDM:['C3'],ICU:['4.4','4.1'],Gan:['14.3','14.8']},
  posaconazol:{TDM:['C4'],ICU:['18.1','18.2']},itraconazol:{TDM:['C5','C0']},
  isavuconazol:{TDM:['C6','C0'],ICU:['8.3'],Gan:['14.8']},flucytosin:{TDM:['C7'],ICU:['4.4']},
  echinocandin:{TDM:['C8','C0'],ICU:['11.3'],Gan:['15','14.8']},'amphotericin-b':{TDM:['C8'],Gan:['8','14.8'],ICU:['20.1']},
  phenytoin:{ICU:['21','11.3','11.2','19.1'],TDM:['A4']},valproat:{Gan:['5'],TDM:['A5','A0'],ICU:['11.3','19.1','22']},
  levetiracetam:{Gan:['14.9'],TDM:['C1','D'],ICU:['9.3','19.1','23']},lacosamid:{Gan:['14.9'],ICU:['4.2','4.5','4.4','5.4']},
  phenobarbital:{Gan:['14.9'],ICU:['5.4','5.6','6.1']},carbamazepin:{Gan:['8','12.5','7'],ICU:['18.1']},
  digoxin:{ICU:['21','15.3','17.3'],TDM:['A3']},enoxaparin:{ICU:['21','12.3','23'],TDM:['A1']},heparin:{TDM:['A2'],Gan:['14.10']},
  warfarin:{Gan:['14.10'],ICU:['11.3','17.3','6.3']},argatroban:{Gan:['4.3','14.10']},
  bivalirudin:{Gan:['14.10','8'],ICU:['8.4','22']},tacrolimus:{TDM:['A7'],ICU:['18.1','18.2']},
  ciclosporin:{ICU:['18.1','18.2']},mtor:{ICU:['18.1','18.2','23']},
  mycophenolat:{ICU:['11.3','18.1','18.2','11.1']},theophylin:{Gan:['4.2','10']},lithium:{ICU:['5.3','5.6','4.4']}
};
export function sourcesFor(item){
  const refs=item.id.startsWith('tdm-')?drugReadings[item.id.slice(4)]:
    {[item.id.startsWith('hepatic')?'Gan':'ICU']:item.refs};
  if(item.id==='albumin')refs.TDM=['A4'];
  if(item.id==='hepatic-infection')refs.TDM=['C2'];
  return Object.entries(refs).flatMap(([name,keys])=>keys.map(key=>{
    const book=books[name];
    const section=book.sections.find(s=>s.key===key);
    const chapter=name==='ICU'&&key.includes('.')?book.sections.find(s=>s.key===key.split('.')[0]):null;
    return {name,key,title:section.title,context:chapter?.title,bookTitle:book.title,
      scope:chapter?.blocks[0]?.text,correction:name==='TDM'?correctionFor(key):undefined,
      blocks:section.blocks.filter(b=>b.kind!=='code').map(b=>b.table===undefined?b:{rows:book.tables[b.table]})};
  }));
}
