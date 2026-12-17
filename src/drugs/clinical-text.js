import {conditions} from './conditions.js';

// Match only words present in the source. This is a reading aid, not a list of
// approved indications. Long names take precedence over overlapping short names.
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const names=[...new Set(conditions)].sort((a,b)=>b.length-a.length)
  .map(s=>s.split(/\s+/).map(escape).join('\\s+'));
const illnesses=new RegExp('(?:^|[^\\p{L}\\p{N}])('+names.join('|')+')(?![\\p{L}\\p{N}])','giu');

// Include decimal and thousands separators, bounds, both ends of a range,
// and all its written denominators. No conversion or rounding is involved.
const number=String.raw`(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+|[.,]\d+)(?:[.,]\d+)*`;
const unit=String.raw`(?:mcg|[µμu]g|ng|pg|mg|g|mL|dL|L|mEq|mmol|µmol|μmol|mIU|MIU|IU|UI|U|triệu\s+(?:đơn\s+vị|IU|UI)|đơn\s+vị(?:\s+quốc\s+tế)?|units?|%)`;
const denominator=String.raw`(?:kg|m(?:²|2|\^2)|mL|dL|L|mg|g|liều|lần|phút|giờ|ngày|tuần|tháng|dose|minute|min|hr|hour|h|day|week|month)s?`;
const separator=String.raw`(?:-|−|–|—|đến|tới|to)`;
const value=String.raw`(?:[<>≤≥≈~]=?\s*)?${number}(?:\s*${separator}\s*${number})?\s*${unit}(?:\s*\/\s*(?:${number}\s*)?${denominator}){0,4}`;
const dose=new RegExp(String.raw`(?:^|[^\p{L}\p{N}])(${value}(?:\s*${separator}\s*${value})?)(?![\p{L}\p{N}])`,'giu');
// A missing line break in the scan can attach a heading to the previous
// paragraph. Only format a bounded prefix ending in an actual colon.
const subheading=/(?:^|[\n\r]|[.!?]\s+)([\p{Lu}][\p{L}\p{M}\d ,/'’()–-]{2,108}:)(?=\s|$)/gu;
const doseLabel=/\d\s*(?:mg|kg|g|mL|mcg|IU|U)\b/iu;
function* spans(text,regex,kind){
  for(const m of text.matchAll(regex)){
    const end=m.index+m[0].length;
    yield {start:end-m[1].length,end,kind,tag:'strong'};
  }
}
export function clinicalRuns(text,includeConditions){
  const runs=Array.from(spans(text,dose,'amount'));
  if(includeConditions){
    for(const r of spans(text,illnesses,'condition'))runs.push(r);
    for(const r of spans(text,subheading,'subheading')){
      const title=text.slice(r.start,r.end);
      if(doseLabel.test(title))continue;
      if(/^ *[\r\n]/.test(text.slice(r.end))&&title.length>6)r.kind='line-heading';
      runs.push(r);
    }
  }
  return runs;
}
export function mentionedConditions(text){
  const seen=new Map();
  for(const m of text.matchAll(illnesses)){
    const name=m[1].replace(/\s+/g,' ');
    if(!seen.has(name.toLowerCase()))seen.set(name.toLowerCase(),name);
  }
  return [...seen.values()];
}
