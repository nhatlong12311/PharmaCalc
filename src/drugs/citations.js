// Inline references in a drug monograph. Never alter the underlying book, the
// search index, or export data. A date alone is not evidence of a citation.
const year=/\b(?:19\d{2}|20[0-2]\d)[a-z]?\b/gu;
const normal=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const dates=s=>s.match(year)||[];
const endYear=/^(.*?)\s*,?\s+((?:19\d{2}|20[0-2]\d)[a-z]?)\.?[\]}]?$/u;
const particle=/^(?:de|da|di|del|der|des|du|dos|la|le|den|van|von|ten|ter|et|al\.?|and|&|of|the|for|in|on|y)$/u;
const author=/^(?:de|van|von)?\p{Lu}[\p{L}\p{M}.'’–-]*$/u;
const clinical=/(?:^|[^\p{L}])(?:mg|mcg|µg|kg|g|mL|mmol|mEq|mIU|IU|vitamin|PEG|PEGylated|units?|U|doses?|dosing|IV|IM|SC|PO|CrCl|eGFR|TDM|MIC|AUC|CVVH(?:D|DF)?|CRRT|PIRRT|IHD|SLED|maximum|minimum|daily|every|hours?|minutes?|days?|adult dose|weight|infusion|oral|treatment|patients?|months?|weeks?|limited data|off.label|expert opinion|see|since|until|before|after|between|from|years?|tuổi|bệnh nhân|điều trị|ý kiến chuyên gia|ngoài nhãn|cảnh báo|tránh|liều|truyền|tiêm|ngày|giờ|phút|lần|tuần|tháng|đơn vị|tối đa|tối thiểu|mỗi|xem|trước|sau|kể từ|đến năm)(?!\p{L})/iu;

// Only source-like names, societies, publication numbers and guideline labels.
// A parenthesis containing a dose, a timing instruction, a clinical qualifier
// or an unidentified clause stays visible, even when it also contains a year.
function source(label,paired){
  if(label.length>125||clinical.test(label))return false;
  const match=endYear.exec(label);
  if(!match)return false;
  const name=match[1].replace(/\s*-\s+/gu,'-').replace(/[“”"]/gu,'');
  if(/^ACOG \d{1,4}$/u.test(name))return true;
  if(!/^\p{L}[\p{L}\p{M}\s/.'’&,[\]{}–-]*$/u.test(name))return false;
  const words=name.replace(/\bet al\.?$/u,'').split(/[\s/,[\]{}]+/u).filter(Boolean);
  if(!words.length||words.length>8||!words.some(w=>author.test(w)))return false;
  if(words.length===1&&words[0].length===1)return false;
  return words.every(w=>author.test(w)||particle.test(w)||paired||
    /^(?:adults?|nPEP|perinatal|pediatric|pediatrics|opportunistic|infections)$/u.test(w));
}

function candidates(text){
  if(!/(?:19|20)\d\d/u.test(text))return [];
  const groups=[];
  // Look at both levels. If a sentence encloses a square-bracketed citation
  // alongside clinical details, only the inner reference can be collapsed.
  for(const regex of [/\(([^()\t]{1,600})\)/gu,/\[([^[\]()\t]{1,600})\]/gu]){
    for(const m of text.matchAll(regex)){
      if(!/(?:19|20)\d\d/u.test(m[1]))continue;
      const sources=m[1].split(';').map(normal);
      groups.push({start:m.index,end:m.index+m[0].length,raw:m[0],sources});
    }
  }
  // An explicit attribution may end with a bare list of sources. Retain
  // the label and any statement of expert opinion or off-label use in prose.
  const list=/(?:manufacturer['’]s labeling|nhãn (?:của )?nhà sản xuất|references?|nguồn|tài liệu tham khảo)[,:] +([^()\t:.\r\n]{1,240}\d{4}[a-z]?)(?=\.|$)/giu;
  for(const m of text.matchAll(list)){
    const raw=m[1],end=m.index+m[0].length;
    const sources=raw.split(/,\s+(?:and |và )?|\s+(?:and|và)\s+|;\s*/iu).map(normal);
    if(sources.length>=2)groups.push({start:end-raw.length,end,raw,sources});
  }
  return groups.sort((a,b)=>a.start-b.start||b.end-a.end);
}

export function citationSpans(text,originalText){
  const groups=candidates(text);
  if(!groups.length)return [];
  // Some translated names are ordinary words in Vietnamese. Use the source
  // spellings only with corresponding full citation groups and the exact
  // same sequence of years across this section, never a lookup by year alone.
  let pairs;
  if(originalText&&text!==originalText&&dates(text).join()===dates(originalText).join()){
    const originals=candidates(originalText);
    if(groups.length===originals.length)pairs=originals;
  }
  const out=[];
  let end=0;
  for(const [i,g] of groups.entries()){
    if(g.start<end)continue;
    const en=pairs?.[i];
    const paired=en&&en.sources.length===g.sources.length&&en.sources.every((s,j)=>
      source(s,false)&&dates(s).join()===dates(g.sources[j]).join());
    if(!g.sources.every(s=>source(s,paired)))continue;
    out.push({start:g.start,end:g.end,raw:g.raw,sources:paired?en.sources:g.sources});
    end=g.end;
  }
  return out;
}

// One number per source group in the drug, identical in quick and full views.
// Resolve numbers before rendering so search, scrolling and rerenders cannot
// renumber a reference. Only the active drug is indexed.
export function citationIndex(sections,original){
  const numbers=new Map(),bySection=new Map();
  const allocate=sources=>{
    const key=sources.join('; ');
    if(!numbers.has(key))numbers.set(key,numbers.size+1);
    return numbers.get(key);
  };
  // Reserve the original numbers first. A translation-only group cannot
  // shift the subsequent numbers when the user switches languages.
  const originals=sections.map(section=>citationSpans(section.text));
  for(const groups of originals)for(const {sources} of groups)allocate(sources);
  for(const [i,section] of sections.entries()){
    const groups=!original&&section.textVi?citationSpans(section.textVi,section.text):originals[i];
    if(!groups.length)continue;
    const lookup=new Map();
    for(const {raw,sources} of groups){
      const key=normal(raw),number=allocate(sources);
      // If the same translated label stands for different originals within
      // a section, avoid pointing the reader to an ambiguous source.
      if(lookup.has(key)&&lookup.get(key)?.number!==number)lookup.set(key,null);
      else lookup.set(key,{number,sources});
    }
    bySection.set(section,lookup);
  }
  return bySection;
}

export function referenceRuns(text,lookup){
  if(!lookup)return [];
  const out=[];
  let end=0;
  for(const {start,end:stop,raw} of candidates(text)){
    if(start<end)continue;
    const entry=lookup.get(normal(raw));
    if(!entry)continue;
    out.push({start,end:stop,entry});
    end=stop;
  }
  return out;
}
