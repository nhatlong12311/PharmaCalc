import topics from './topics.json' with {type:'json'};
import outlines from './outlines.json' with {type:'json'};
import {Uint8ArrayReader,Uint8ArrayWriter,ZipReader} from '@zip.js/zip.js/lib/zip-core.js';
import {fromBase64} from '../../drugs/bundle.js';
import {readingText} from './citations.js';

export const topicById=id=>topics.find(topic=>topic.id===id);
export const sectionCount=key=>outlines[key].length;
export const groups=[...new Set(topics.map(t=>t.group))];
export const subgroups=group=>[...new Set(topics.filter(t=>t.group===group&&t.sub).map(t=>t.sub))];
export const chapterCount=Object.keys(outlines).length;
export const topicCount=topics.length;
export const sourceUrl=(key,anchor='')=>
  'https://emcrit.org/'+(key==='app'?'pulmcrit/app':'ibcc/'+key)+'/'+(anchor?'#'+encodeURIComponent(anchor):'');

const fold=text=>text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const words=text=>fold(text).split(' ').filter(Boolean);
// Short terms (PE, AF, K) should match a whole word, including in parentheses.
const contains=(text,parts)=>parts.every(w=>w.length<4?(' '+text+' ').includes(' '+w+' '):text.includes(w));
let entries;
const getEntries=()=>entries??=topics.map(topic=>({
  topic,name:fold(topic.title+' '+topic.en),exact:[fold(topic.title),fold(topic.en)],
  terms:fold([topic.title,topic.en,topic.keywords,topic.group,topic.sub].join(' ')),
  notes:fold(topic.points.join(' '))
}));
const bySource=new Map();
for(const topic of topics){
  const key=topic.chapter;
  if(!bySource.has(key)||(!topic.anchor&&bySource.get(key).anchor))bySource.set(key,topic);
  if(topic.anchor)bySource.set(key+'#'+topic.anchor,topic);
}
export function relatedTopic(chapter,anchor){
  return bySource.get(chapter+'#'+anchor)||bySource.get(chapter);
}
export function relatedTitle(chapter,anchor){
  return (anchor&&outlines[chapter]?.find(([, ,id])=>id===anchor)?.[0])||relatedTopic(chapter,anchor)?.title;
}
// One article can cover distinct conditions. Use the relevant topic for a
// section hit, even when the generic chapter entry points to another condition.
function sectionTopic(defaultTopic,anchor,group,sub){
  const key=defaultTopic.chapter;
  const specific=bySource.get(key+'#'+anchor);
  if(specific&&(!group||specific.group===group)&&(!sub||specific.sub===sub))return specific;
  if(key==='hypercapnia'&&anchor.includes('hypocapnia'))
    return topics.find(t=>t.chapter===key&&t.anchor.includes('hypocapnia')&&(!group||t.group===group)&&(!sub||t.sub===sub))||defaultTopic;
  return defaultTopic;
}
let sectionIndex;
function sections(){
  return sectionIndex??=Object.entries(outlines).flatMap(([chapter,items])=>
    items.map(([title,en,anchor])=>({chapter,title,en,anchor,name:fold(title+' '+en)})));
}

// Search across systems but keep all of the original routes when browsing by specialty.
// Index headings independently so two unrelated paragraphs cannot jointly match.
export function searchIBCC(input='',group='',sub=''){
  const parts=words(input).filter(w=>w!=='ibcc'&&w!=='emcrit');
  const matches=[],seen=new Set(),byChapter=new Map();
  const query=parts.join(' '),phrase=' '+query+' ';
  for(const {topic,name,exact,terms,notes} of getEntries()){
    if((group&&topic.group!==group)||(sub&&topic.sub!==sub))continue;
    const {chapter,anchor}=topic;
    if(!byChapter.has(chapter)||!anchor)byChapter.set(chapter,topic);
    const score=parts.length&&exact.includes(query)?-2:
      parts.length&&(' '+name+' ').includes(phrase)?0:
      contains(name,parts)?1:contains(terms,parts)?2:contains(notes,parts)?4:-1;
    if(score===-1)continue;
    matches.push({topic,anchor,score});
  }
  if(parts.join('').length>=3){
    for(const {chapter,title,en,anchor,name} of sections()){
      const topic=byChapter.get(chapter);
      if(!topic||!anchor||!contains(name,parts))continue;
      matches.push({topic:sectionTopic(topic,anchor,group,sub),anchor,title,en,score:3});
    }
  }
  if(!parts.length)return matches;
  // Score all aliases first so an exact title wins over an earlier, weaker hit.
  return matches.sort((a,b)=>a.score-b.score).filter(({topic,anchor})=>{
      const key=topic.chapter+'#'+anchor;
      if(seen.has(key))return false;
      seen.add(key);
      return true;
  });
}

export function locateSection(sections,anchor){
  return anchor?sections.findIndex(s=>s.anchor===anchor||s.rows.some(r=>r.anchor===anchor)) : 0;
}
export function findInChapter(sections,query){
  const parts=words(query);
  if(!parts.length)return [];
  return sections.flatMap(({title,en,rows},section)=>{
    const results=contains(fold(title+' '+en),parts)?[{section,row:-1,text:title}]:[];
    rows.forEach((item,row)=>{
      const {caution}=item,text=readingText(item);
      if(contains(fold(text),parts))results.push({section,row,text:caution?'Cần đối chiếu nguồn. '+caution:text});
    });
    return results;
  });
}

export async function readChapter(key,encoded){
  if(!encoded||!Object.hasOwn(outlines,key))throw Error('Missing chapter');
  const reader=new ZipReader(new Uint8ArrayReader(fromBase64(encoded)),{useWebWorkers:false});
  try{
    const [file,extra]=await reader.getEntries();
    if(!file||extra||file.filename!==key+'.json'||file.encrypted||file.uncompressedSize>4*1024**2)
      throw Error('Invalid chapter');
    const bytes=await file.getData(new Uint8ArrayWriter(),{checkSignature:true});
    return JSON.parse(new TextDecoder().decode(bytes));
  }finally{await reader.close()}
}

// Full-text search is opt-in. Keep one matching excerpt per chapter and release
// each book before reading the next. A changed query invalidates earlier results.
export async function scanChapters(query,group,load,signal,progress,sub=''){
  const scope=new Map();
  for(const t of topics){
    if((group&&t.group!==group)||(sub&&t.sub!==sub))continue;
    if(!scope.has(t.chapter)||(!t.anchor&&scope.get(t.chapter).anchor))scope.set(t.chapter,t);
  }
  const results=[];
  let done=0,failed=0;
  for(const [key,topic] of scope){
    if(signal.aborted)return;
    try{
      const {sections}=await load(key);
      if(signal.aborted)return;
      const hits=findInChapter(sections,query);
      if(hits.length){
        const {row,section,text}=hits[0];
        const {anchor,title}=sections[section];
        results.push({topic:sectionTopic(topic,anchor,group,sub),anchor,title,excerpt:text,matches:hits.length,resume:{row,section,scroll:true}});
      }
    }catch{failed++}
    if(++done%10===0||done===scope.size){
      progress({results:[...results],done,total:scope.size,failed});
      if(done<scope.size)await new Promise(resolve=>setTimeout(resolve,0));
    }
  }
}
