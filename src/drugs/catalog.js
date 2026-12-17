import {heading} from './titles.js';
// Keep the display text intact. Vietnamese and English search share the same index.
export const fold = text => text.toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^\S ]/g,' ');
const terms = text => fold(text).replace(/[\s\-‐–/]+/g,' ').trim();

// Keep languages and fields separate. A match must not straddle two versions
// of a sentence. Prefer excerpts in the current language for shared terms.
export function indexPassage(item,section=false){
  const titleVi=item.titleVi||(section?heading(item.title):'');
  return {title:fold(item.title),titleVi:fold(titleVi),text:fold(item.text),textVi:fold(item.textVi||'')};
}
export function matchPassage(index,phrase,preferOriginal=false){
  if(preferOriginal&&index.title.includes(phrase))return {original:true};
  if(index.titleVi.includes(phrase))return {original:false};
  if(index.title.includes(phrase))return {original:true};
  const at=index.text.indexOf(phrase);
  if(preferOriginal&&at>=0)return {original:true,at};
  const vi=index.textVi.indexOf(phrase);
  if(vi>=0)return {original:false,at:vi};
  if(at>=0)return {original:true,at};
}

export function indexBook(records) {
  return records.map((r,id)=>{
    let body;
    return {
      id, name:terms(r.name), nameVi:r.nameVi?terms(r.nameVi):'', aliases:r.aliases.map(terms),
      group:terms(r.group), groupVi:r.groupVi?terms(r.groupVi):'',
      get body(){return body??=r.sections.map(s=>indexPassage(s,true))}
    };
  });
}

export function search(index, query, full=false, saved=null, preferOriginal=false) {
  const needle=terms(query), phrase=fold(query.trim());
  const results=[];
  for(const entry of index){
    const {name,nameVi,aliases,id,group,groupVi}=entry;
    if(saved && !saved.has(id)) continue;
    let section=-1, rank=0, hit;
    if(phrase) {
      if(needle && (name===needle||nameVi===needle)) rank=0;
      else if(needle && aliases.includes(needle)) rank=1;
      else if(needle && (name.startsWith(needle)||nameVi.startsWith(needle))) rank=2;
      else if(needle && (name.includes(needle)||nameVi.includes(needle))) rank=3;
      else if(needle && aliases.some(a=>a.includes(needle))) rank=4;
      else if(needle && (group.includes(needle)||groupVi.includes(needle))) rank=5;
      else if(full){
        section=entry.body.findIndex(s=>{
          hit=matchPassage(s,phrase,preferOriginal);
          return !!hit;
        });
        if(section<0)continue;
        rank=6;
      }else continue;
    }
    results.push({id,rank,section,...hit});
  }
  return results.sort((a,b)=>a.rank-b.rank);
}

const schema='pharmadesk.drugs.v1';
export function exportBook(book) {
  return JSON.stringify({schema,edition:book.edition,label:book.label,sourceLanguage:book.sourceLanguage,warnings:book.warnings,scans:book.scans,pages:book.pages,records:book.records});
}
function requireString(value,limit,required=false) {
  if(typeof value!=='string'||value.length>limit||required&&!value.trim())
    throw Error('Trường văn bản trống, quá dài hoặc sai kiểu.');
  return value;
}
// Only full OCR libraries with translated text need a second JSON allowance.
// Apply the hard cap before decompression, then check the type after parsing.
export const maxJsonMiB=256;
export function checkBookSize(bytes,book){
  const bilingual=book.pages&&(book.pages.some(p=>p.textVi)||book.records.some(r=>r.sections.some(s=>s.textVi)));
  const limit=bilingual?maxJsonMiB:128;
  if(bytes>limit*1024**2)throw Error('Tệp JSON vượt giới hạn '+limit+' MiB.');
}

const originalSize=item=>item.text.length+item.title.length;
const translatedSize=item=>(item.textVi?.length||0)+(item.titleVi?.length||0);
export function contentSize(item){
  return originalSize(item)+translatedSize(item);
}

// Count pages AND sections. Importing multiple files must not reset the budget.
export function contentBudget(){
  let original=0,translated=0;
  return (items,ocr)=>{
    for(const item of items){
      original+=originalSize(item);
      translated+=translatedSize(item);
    }
    if(original>80000000||translated>80000000||(!ocr&&original+translated>80000000))
      throw Error(ocr?'Bản gốc và bản dịch OCR mỗi phần được phép chứa tối đa 80 triệu ký tự.':
        'Tổng số ký tự của bản gốc và bản dịch vượt quá 80 triệu.');
  };
}
function readContent(item,titleLimit,textLimit){
  const out={title:requireString(item.title,titleLimit,true),text:requireString(item.text,textLimit)};
  if(item.titleVi!==undefined)out.titleVi=requireString(item.titleVi,titleLimit,true);
  if(item.textVi!==undefined)out.textVi=requireString(item.textVi,textLimit,true);
  return out;
}
// A scan reference is always a page number in a validated local file set.
// No URLs or filenames from a book are used to fetch or open files.
function readScans(scans){
  const invalid=()=>{throw Error('Chỉ mục trang gốc không hợp lệ.')};
  if(!Array.isArray(scans?.files)||!scans.files.length||scans.files.length>500)invalid();
  let total=0;
  const files=scans.files.map(({pages,sha256})=>{
    if(!Number.isSafeInteger(pages)||pages<1||(total+=pages)>100000||
      typeof sha256!=='string'||!/^[a-f0-9]{64}$/i.test(sha256))invalid();
    return {pages,sha256};
  });
  const valid=n=>Number.isSafeInteger(n)&&n>=1&&n<=total;
  if(!Array.isArray(scans.skip)||scans.skip.length>total||!scans.skip.every(valid)||
    !Array.isArray(scans.offsets)||scans.offsets.length>total)invalid();
  const skip=new Set(scans.skip);
  let prev=0;
  const offsets=scans.offsets.map(pair=>{
    if(!Array.isArray(pair)||pair.length!==2||!valid(pair[0])||pair[0]<=prev||
      !Number.isSafeInteger(pair[1])||Math.abs(pair[1])>100000)invalid();
    prev=pair[0];
    return pair;
  });
  return {data:{files,offsets,skip:[...skip]},contains:n=>valid(n)&&!skip.has(n)};
}

// Text-only editions have a complete sequence of pages, including empty leaves.
// Page positions are one-based. Printed numbers can skip or repeat.
function readPages(raw){
  const invalid=()=>{throw Error('Dữ liệu trang văn bản không hợp lệ.')};
  if(!Array.isArray(raw)||!raw.length||raw.length>30000)invalid();
  return raw.map((p,i)=>{
    if(!p||p.number!==i+1||p.printed!==null&&(!Number.isSafeInteger(p.printed)||p.printed<1))invalid();
    const page={number:p.number,printed:p.printed,kind:requireString(p.kind,256,true),
      ...readContent(p,2048,2000000)};
    if(p.warning!==undefined)page.warning=requireString(p.warning,4096);
    if(p.table!==undefined){
      if(typeof p.table!=='boolean')invalid();
      page.table=p.table;
    }
    if(p.duplicateOf!==undefined){
      const target=raw[p.duplicateOf-1];
      if(!Number.isSafeInteger(p.duplicateOf)||!target||target.printed!==p.printed||
        target.duplicateOf!==undefined||p.duplicateOf===p.number)invalid();
      page.duplicateOf=p.duplicateOf;
    }
    return page;
  });
}

export function readBook(json) {
  let doc;
  try{doc=JSON.parse(json)}
  catch{throw Error('Không đọc được JSON. Hãy kiểm tra cấu trúc tệp thư viện.')}
  if(doc?.schema!==schema||!Array.isArray(doc.records)||!doc.records.length||doc.records.length>30000)
    throw Error('JSON phải dùng định dạng '+schema+'.');
  let sourceLanguage;
  if(doc.sourceLanguage!==undefined){
    try {
      [sourceLanguage]=Intl.getCanonicalLocales(requireString(doc.sourceLanguage,64,true));
    }catch{throw Error('Mã ngôn ngữ nguồn không hợp lệ.')}
  }
  const monographs=doc.edition==='monographs';
  if(monographs&&(doc.pages!==undefined||doc.scans!==undefined))
    throw Error('Tệp chuyên luận chỉ chứa dữ liệu theo thuốc.');
  const scans=doc.scans===undefined?null:readScans(doc.scans);
  const pages=doc.pages===undefined?null:readPages(doc.pages);
  if(pages&&scans)throw Error('Vui lòng nhập riêng từng phiên bản sách.');
  const count=contentBudget();
  if(pages)count(pages,true);
  const records=doc.records.map((item,i)=>{
    try{
      if(!Array.isArray(item.sections)||!item.sections.length||item.sections.length>20000||
        !Array.isArray(item.aliases)||item.aliases.length>5000) throw Error();
      const record={
        name:requireString(item.name,512,true), source:requireString(item.source,4096,true),
        aliases:item.aliases.map(a=>requireString(a,512)), group:requireString(item.group,1024),
        sections:item.sections.map(s=>readContent(s,512,64*1024*1024))
      };
      if(item.nameVi!==undefined)record.nameVi=requireString(item.nameVi,512,true);
      if(item.groupVi!==undefined)record.groupVi=requireString(item.groupVi,2048,true);
      if(item.warning!==undefined)record.warning=requireString(item.warning,4096,true);
      if(monographs&&(item.page!==undefined||item.image||item.range||item.scan||item.sections.some(s=>s.at!==undefined)))throw Error();
      if(item.range!==undefined){
        const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=pages.length&&!pages[n-1].duplicateOf;
        if(!pages||!Array.isArray(item.range)||item.range.length!==2||item.range[0]>item.range[1]||
           !item.range.every(valid)||item.page!==undefined||item.image||item.scan)throw Error();
        record.range=item.range;
        item.sections.forEach(({at},j)=>{
          if(at===undefined)return;
          if(!valid(at)||at<item.range[0]||at>item.range[1])throw Error();
          record.sections[j].at=at;
        });
      }
      if(item.scan!==undefined){
        if(!scans||!Array.isArray(item.scan)||item.scan.length!==2||item.scan[0]>item.scan[1]||
          !item.scan.every(scans.contains)||item.page!==undefined||item.image)throw Error();
        record.scan=item.scan;
        item.sections.forEach(({at},i)=>{
          if(at===undefined)return;
          if(!scans.contains(at)||at<item.scan[0]||at>item.scan[1])throw Error();
          record.sections[i].at=at;
        });
      }
      if(item.page!==undefined) {
        if(!Number.isSafeInteger(item.page)||item.page<1)throw Error();
        record.page=item.page;
      }
      if(item.image===true)record.image=true;
      return record;
    } catch {
      throw Error('Kiểm tra cấu trúc mục JSON thứ '+(i+1)+'.');
    }
  });
  for(const record of records)count(record.sections,!!pages);
  return {records,...(monographs?{edition:'monographs'}:{}),...(sourceLanguage?{sourceLanguage}:{}),...(pages?{pages}:{}),...(scans?{scans:scans.data}:{}),label:requireString(doc.label,1024,true),
    warnings:Array.isArray(doc.warnings)?doc.warnings.slice(0,100).map(w=>requireString(w,8192)):[]};
}

export function describe(records,lang='vi'){
  const pages=records.filter(r=>r.page).length, images=records.filter(r=>r.image).length;
  const entries=records.length-pages-images;
  return [entries && entries.toLocaleString(lang)+' mục',pages && pages.toLocaleString(lang)+' trang PDF',
    images && images.toLocaleString(lang)+' ảnh'].filter(Boolean).join(' · ');
}
