// Only stable public tool identifiers belong in this preference. Never retain
// a case, a result, a drug selection or a localized display name here.
import {groups} from './icu/catalog.js';

export const pinStorageKey='pharmacalc.home.pins.v1';
export const dosingSections=Object.freeze(['electro','insulin','icu-tdm','nicardipine']);
export const dosingPins=Object.freeze([...dosingSections,'hepatic','special']);
export const defaultPins=Object.freeze(['colistin','crrt','scores','syringe-rate','cardio',...dosingPins]);
export const catalogById=new Map(groups.flatMap(g=>g.items.map(item=>[item.id,item])));
export const directTools=['crcl','tdm','colistin','drugs','scores','electro','insulin','icu-tdm','cardio'];
const allowed=new Set([...directTools,...catalogById.keys()]);

// Only expand the previous combined shortcut. Keep existing pins in their
// chosen places, including an explicitly pinned electrolyte group.
export function migrateDosePins(ids){
  const missing=dosingSections.filter(id=>!ids.includes(id));
  return [...new Set(ids.flatMap(id=>id==='icu-dose'?missing:[id]))];
}
export function decodePins(value){
  try {
    const raw=JSON.parse(value);
    if(!Array.isArray(raw))return defaultPins;
    const valid=migrateDosePins(raw).filter(id=>allowed.has(id));
    // A deliberately empty list is a valid preference, unlike all-obsolete IDs.
    return raw.length&&!valid.length?defaultPins:valid;
  } catch {return defaultPins}
}
export function togglePin(ids,id){
  if(!allowed.has(id))return ids;
  return ids.includes(id)?ids.filter(key=>key!==id):[...ids,id];
}
export function movePin(ids,id,index){
  const from=ids.indexOf(id);
  if(from<0||!Number.isInteger(index))return ids;
  const to=Math.max(0,Math.min(index,ids.length-1));
  if(from===to)return ids;
  const result=ids.slice();
  result.splice(from,1);
  result.splice(to,0,id);
  return result;
}
// Work in document coordinates so scrolling doesn't change the reference
// geometry. Rows can wrap to different heights for long clinical tool names.
export function dropIndex(rects,from,dy){
  const row=rects[from];
  let to=from;
  while(dy>0 && to+1<rects.length && row.top+row.height+dy>rects[to+1].top+rects[to+1].height/2)to++;
  while(dy<0 && to>0 && row.top+dy<rects[to-1].top+rects[to-1].height/2)to--;
  return to;
}
