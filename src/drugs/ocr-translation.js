import {clinicalTerm} from './ocr-terms.js';
import {contentBudget} from './catalog.js';

const notice='Bản dịch máy chưa được thẩm định. Đối chiếu tên thuốc, liều, đơn vị, dấu so sánh và bảng với bản gốc. Đoạn có nhãn [Gốc] được giữ nguyên để kiểm tra.';
const english=/^en(-|$)/i;
const words=/[\p{L}\p{M}]+/gu;
const units=new Set(('mg mcg μg µg ug ng pg g kg mmol mol mEq mOsm Osm mL ml dL dl L IU U MIU mIU mU mcl mcL '+
  'cm mm m mmHg min hr h sec bpm C F mCi Bq kcal kJ IV PO PR IM SC SQ IVP IVPB QID BID TID PRN '+
  'CrCl eGFR GFR INR AUC Cmax Cmin MIC QT QTc CKD HD PD CRRT CVVH CVVHD CVVHDF AST ALT LDH ECG HbA').split(' '));
// Mask numbers together with their signs, ranges and separators. A translation
// may change the prose around them but must return the markers in order.
const token=/https?:\/\/[^\s]+|(?:[<>≤≥≠≈=±+−-]+\s*)?[.,]?\p{N}+(?:[.,:/–—−-]\p{N}+)*(?:\s*[%‰])?|[<>≤≥≠≈=±%‰×°]|[\p{L}\p{M}]+/gu;
const marker=/Q\d{3,}/g;
const negative=/\b(?:no|not|never|without|avoid|contraindicated|contraindication[s]?|don't|cannot)\b/i;
const negativeVi=/(?:^|[^\p{L}])(?:không|chưa|tránh|đừng|cấm|chống chỉ định)(?!\p{L})/giu;
const negatives=new RegExp(negative,'gi');
const maxChars=700;
const literalSection=/^(?:name and pronunciation|brand names?(?:\s*[:(].*)?|index terms|trade names|synonyms|pronunciation)$/i;
const countUnits={seconds:'giây',minutes:'phút',hours:'giờ',days:'ngày',weeks:'tuần',
  months:'tháng',years:'năm',tablets:'viên nén',capsules:'viên nang',doses:'liều'};


export function translationCoverage(book){
  function count(items){
    let done=0,total=0;
    for(const item of items)if(item.text.trim()){
      total++;
      if(item.textVi?.trim())done++;
    }
    return {done,total};
  }
  return {sections:count(book.records.flatMap(r=>r.sections)),pages:count(book.pages||[])};
}

function medicineNames(records){
  const names=new Set();
  for(const record of records){
    // Never treat the words of a long alias or a route as separate drug names.
    for(const raw of [record.name,...record.aliases]){
      const name=raw.split(' (')[0].trim();
      if(name.length>=3)names.add(name.toLowerCase());
    }
  }
  return names;
}

function mask(source,names){
  // Keep a whole expression (e.g. CrCl <30 mL/min or 5 mg/kg) together.
  const ranges=[];
  for(const hit of source.matchAll(token)){
    const [value]=hit;
    if(/^\p{L}+$/u.test(value)&&!names.has(value.toLowerCase())&&!units.has(value)&&
        (!/^[A-Z]{2,5}$/.test(value)||negative.test(value)))continue;
    const last=ranges[ranges.length-1];
    let end=hit.index+value.length;
    // Keep the quantity and its noun in one slot. This prevents renderings
    // such as “mỗi giờ 12” or “viên 4” after placeholder restoration.
    if(/\d$/.test(value)){
      const unit=source.slice(end).match(/^ +(seconds?|minutes?|hours?|days?|weeks?|months?|years?|tablets?|capsules?|doses?)\b/i);
      if(unit)end+=unit[0].length;
    }
    if(last&&/^[\s/.,–—−:×+-]*$/.test(source.slice(last.end,hit.index)))last.end=end;
    else ranges.push({start:hit.index,end});
  }
  let input='',pos=0;
  const saved=ranges.map(({start,end},i)=>{
    const value=source.slice(start,end).replace(/(\d) +(seconds?|minutes?|hours?|days?|weeks?|months?|years?|tablets?|capsules?|doses?)\b/gi,
      (_,digit,unit)=>digit+' '+countUnits[unit.toLowerCase().replace(/s?$/,'s')]);
    const code='Q'+(601+i);
    input+=source.slice(pos,start)+code;
    pos=end;
    return {code,value};
  });
  return {input:input+source.slice(pos),saved};
}

function restore({input,saved},raw){
  if(typeof raw!=='string')return;
  const vi=raw.trim().normalize('NFC');
  const prose=vi.replace(marker,' ');
  if(!vi||vi===input||/[\t\r\n\u2028\u2029\ufffd]/.test(vi)||
    /[\p{N}<>≤≥≠≈=±%‰×°]/u.test(prose)||vi.length>input.length*4+40||
    /(?:\b\S+\s+)(\S+\s+)\1{4}/i.test(vi))return;
  const original=input.replace(marker,' ');
  // Multiple negatives can reverse the meaning even if both versions
  // contain a negative word. Require manual review in that case.
  const negations=original.match(negatives)?.length||0;
  if(negations>1||negations!==(prose.match(negativeVi)?.length||0))return;
  // Quantities joined by punctuation are already protected as one marker.
  // Joining two separate doses could turn a list into a range or a ratio.
  if(/Q\d{3,}[\s/.,–—−:×+\-]*Q\d{3,}/.test(vi))return;
  if(/\badminister(?:ed|ing)?\b/i.test(original)&&/quản lý/iu.test(prose))return;
  if(!/\p{L}/u.test(prose)||prose.match(words)?.some(w=>units.has(w)))return;
  const codes=vi.match(marker)||[];
  if(codes.length!==saved.length||codes.some((c,i)=>c!==saved[i].code))return;
  if(/[.,]Q\d{3,}|[+−–—-]\s*Q\d{3,}/.test(vi))return;
  let index=0;
  return vi.replace(marker,()=>saved[index++].value);
}

// Cells, line endings and whitespace between sentences never enter the model.
function* parts(text){
  for(const line of text.split(/([\t\r\n\u2028\u2029]+)/)){
    if(!line)continue;
    const re=/\s+|\S[\s\S]*?(?:[.?!;](?=\s)|$)/gu;
    // Never cut a long clinical instruction in half. Flag it for review if it
    // exceeds the translation limit, preserving the scope of any negation.
    for(const match of line.matchAll(re))yield match[0];
  }
}

function fields(book){
  const result=[];
  function add(item,key,limit,path){
    if(!item[key+'Vi']&&item[key].trim())result.push({item,key,limit,path:path+'.'+key});
  }
  for(const [i,r] of book.records.entries()){
    add(r,'group',2048,'records.'+i);
    for(const [j,s] of r.sections.entries()){
      const path='records.'+i+'.sections.'+j;
      add(s,'title',512,path);
      if(!literalSection.test(s.title.trim()))add(s,'text',64*1024*1024,path);
    }
  }
  for(const p of book.pages||[]){
    const path='pages.'+(p.number-1);
    add(p,'title',2048,path);
    add(p,'text',2000000,path);
  }
  return result;
}

// Both the private packaging tool and the on-device reader use the same
// translation checks. The source book stays usable even if processing stops.
export async function translateOcr(source,{translateBatch,signal,onProgress=()=>{},onReview=()=>{}}){
  if(!source.records.length||source.sourceLanguage&&!english.test(source.sourceLanguage))
    throw Error('Cần thư viện chuyên luận tiếng Anh.');
  if(!source.pages?.length&&source.edition!=='monographs')
    throw Error('Cần thư viện OCR tiếng Anh có cả chuyên luận và trang.');
  const book={...source,sourceLanguage:source.sourceLanguage||'en',
    records:source.records.map(r=>({...r,sections:r.sections.map(s=>({...s}))})),
    ...(source.pages?{pages:source.pages.map(p=>({...p}))}:{})};
  const names=medicineNames(book.records);
  const jobs=fields(book);
  const cache=new Map();
  let done=0,reviewCount=0,changed=false;
  const progress=()=>onProgress({done,total:jobs.length});
  progress();
  try{
    while(done<jobs.length&&!signal?.aborted){
      const pending=new Map(),block=[];
      let chars=0;
      do{
        const job=jobs[done+block.length];
        const {item,key}=job;
        const pieces=[];
        for(const piece of parts(item[key])){
          const from=piece.trim();
          const term=clinicalTerm(from);
          if(!from||term||names.has(from.toLowerCase())||!/[a-z]/i.test(from)){
            pieces.push(term?piece.replace(from,()=>term):piece);
            continue;
          }
          const segment=mask(from,names);
          const {input}=segment;
          if(!/[a-z]/i.test(input.replace(marker,''))){
            let index=0;
            pieces.push(piece.replace(from,()=>input.replace(marker,()=>segment.saved[index++].value)));
            continue;
          }
          if(!cache.has(input)&&input.length<=maxChars&&!/Q\d{3,}/.test(from))pending.set(input,null);
          pieces.push({piece,from,segment});
        }
        block.push({job,pieces});
        chars+=item[key].length;
      }while(done+block.length<jobs.length&&chars<16000&&block.length<128);
      const requests=[...pending.keys()];
      for(let i=0;i<requests.length;i+=64){
        if(signal?.aborted)break;
        const batch=requests.slice(i,i+64);
        const replies=await translateBatch(batch);
        if(!Array.isArray(replies)||replies.length!==batch.length)throw Error('Số đoạn dịch không khớp với văn bản gốc.');
        batch.forEach((text,j)=>pending.set(text,replies[j]));
      }
      if(signal?.aborted)break;
      for(const {job:{item,key,path,limit},pieces} of block){
        const report=(index,reason)=>{
          reviewCount++;
          onReview({path,index,reason});
        };
        let unsafe=false;
        const output=pieces.map((entry,i)=>{
          if(typeof entry==='string')return entry;
          const {piece,from,segment}=entry;
          const raw=pending.get(segment.input)??cache.get(segment.input);
          const value=restore(segment,raw);
          if(!value){
            unsafe=true;
            report(i,'Kiểm tra bản dịch');
            return piece.replace(from,()=>'[Gốc] '+from);
          }
          return piece.replace(from,()=>value);
        }).join('');
        if(output.length>limit){report(null,'Quá giới hạn độ dài');continue}
        if(unsafe&&(key!=='text'||output.replaceAll('[Gốc] ','')===item[key]))continue;
        if(output!==item[key]){
          item[key+'Vi']=output;
          changed=true;
        }
      }
      for(const [input,output] of pending){
        if(cache.size>=20000)cache.clear();
        cache.set(input,output);
      }
      done+=block.length;
      progress();
    }
  }catch(error){
    if(!signal?.aborted||error.name!=='AbortError')throw error;
  }
  if(changed&&!source.warnings.includes(notice)){
    book.warnings=[notice,...source.warnings];
  }
  const count=contentBudget();
  if(book.pages)count(book.pages,true);
  for(const record of book.records)count(record.sections,true);
  return {book,changed,reviewCount,stopped:done<jobs.length};
}
