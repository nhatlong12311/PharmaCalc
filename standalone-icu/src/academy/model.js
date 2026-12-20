import weeks from './weeks.json' with {type:'json'};
import topics from './topics.json' with {type:'json'};
import chapters from './chapters.json' with {type:'json'};
import sources from './sources.json' with {type:'json'};
import rounds from './rounds.json' with {type:'json'};
import checklist from './checklist.json' with {type:'json'};
import workshops from './workshops.json' with {type:'json'};
import digest from './digest.json' with {type:'json'};

export {weeks,topics,chapters,sources,rounds,checklist,workshops,digest};
export const lessons=weeks.flatMap(week=>week.lessons);
export const num=n=>String(n).padStart(2,'0');
export const weekOf=n=>Math.ceil(n/7);
export const relatedTopics=n=>topics.filter(t=>t.related.includes(n));
export const relatedStudies=(kind,n)=>digest.filter(s=>s[kind].includes(n));
export const progressKey='pharmacalc.icu.course.completed.v1';

// Only explicit confirmations can reach storage. The last screen, search,
// clinical checklist, answers, first-attempt scores and notes are never stored.
export function confirmations(value){
  return [...new Set(Array.isArray(value)?value.filter(n=>Number.isInteger(n)&&n>0&&n<=lessons.length):[])];
}
export function readProgress(){
  try{return {done:confirmations(JSON.parse(localStorage.getItem(progressKey))),saved:true}}
  catch{return {done:[],saved:false}}
}
export function toggleProgress(current,id){
  const done=confirmations(current.includes(id)?current.filter(n=>n!==id):[...current,id]);
  try{localStorage.setItem(progressKey,JSON.stringify(done));return {done,saved:true}}
  catch{return {done,saved:false}}
}
export function recordChoice(attempts,round,key){
  if(!round.choices.some(choice=>choice.key===key))return attempts;
  return {...attempts,[round.id]:{first:attempts[round.id]?.first??key,last:key}};
}

const normalize=text=>String(text).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
  .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const general=new Set(['','icu','hoc','hoc icu','icu academy','academy','khoa hoc','duoc lam sang icu','duoc lam sang','hoc duoc lam sang','84 bai','12 tuan','bai hoc','bai hoc icu','so tay icu','hoc duoc lam sang icu','dashboard icu','critical care pharmacy']);
export function initialQuery(value=''){return general.has(normalize(value))?'':value.trim()}

// Build this once, on demand. Keep the title and a full-text field separate
// so a direct match ranks ahead of mentions in case answers or citations.
let index;
function makeIndex(){
  const entries=[];
  function add(kind,id,title,extra,aliases=''){
    entries.push({kind,id,title,head:normalize(title+' '+aliases),text:normalize(JSON.stringify(extra))});
  }
  for(const l of lessons){
    const w=weekOf(l.id);
    add('lesson',l.id,l.title,[l.goal,l.blocks,l.accp,l.challenge,l.quiz,l.points,workshops[l.id],l.refs.map(r=>sources[r].label),relatedTopics(l.id).map(t=>t.title)],
      'Bài '+num(l.id)+' Tuần '+num(w)+' '+weeks[w-1].title+' '+l.accp.title+' ACCP 2023');
  }
  for(const t of topics)add('topic',t.id,t.title,[t.intro,t.question,t.answer,t.handover],t.group+' chuyên đề '+num(t.id)+(t.id===9?' Bayesian AUC vancomycin':''));
  for(const c of chapters)add('chapter',c.id,c.title,c.keywords,'ACCP 2023 chương '+num(c.id)+' '+c.english);
  for(const r of rounds)add('round',r.id,r.when,r.stem,'Hồ sơ K ca mô phỏng '+num(r.id));
  for(const s of digest)add('study',s.id,s.title,s,'Bản tin y văn '+s.doi);
  add('check',1,'Rà soát cuối ngày',checklist,'checklist đi buồng tổng kết thực hành');
  return entries;
}
export function findStudy(raw){
  const q=normalize(raw);
  if(!q)return [];
  const exact=q.match(/^(bai|tuan|chuong|cd|chuyen de|ho so k|k|lesson|week|chapter)?\s*0*(\d{1,2})$/);
  index??=makeIndex();
  const groups={'ho so k':'round','chuyen de':'topic','y van':'study','ban tin':'study','accp':'chapter','accp 2023':'chapter'};
  if(Object.prototype.hasOwnProperty.call(groups,q))return index.filter(x=>x.kind===groups[q]);
  if(exact){
    const [,prefix='bai',digits]=exact,n=Number(digits);
    if(prefix==='tuan'||prefix==='week')return index.filter(x=>x.kind==='lesson'&&weekOf(x.id)===n);
    const kind=({bai:'lesson',lesson:'lesson',chuong:'chapter',chapter:'chapter',cd:'topic','chuyen de':'topic','ho so k':'round',k:'round'})[prefix];
    return index.filter(x=>x.kind===kind&&x.id===n);
  }
  const words=q.split(' '),top=[],rest=[];
  const has=(text,w)=>w.length<=2?(' '+text+' ').includes(' '+w+' '):text.includes(w);
  for(const x of index){
    if(words.every(w=>has(x.head,w)))top.push(x);
    else if(words.every(w=>has(x.head,w)||has(x.text,w)))rest.push(x);
  }
  return top.concat(rest);
}
export function showStudyLink(q){
  return !initialQuery(q)||findStudy(q).length>0;
}
