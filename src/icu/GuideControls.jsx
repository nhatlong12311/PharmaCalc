/** @jsxImportSource react */
import {createContext,useContext,useLayoutEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,X} from 'lucide-react';

// pageVisits restores scroll on the first render. Restore the exact content
// at the same time, without writing searches or case choices to the URL.
export const ReadingVisit=createContext(null);
export function useReadingState(key,initial){
  const visit=useContext(ReadingVisit);
  const state=useState(()=>visit?.[key]??initial);
  const value=state[0];
  useLayoutEffect(()=>{if(visit)visit[key]=value},[visit,key,value]);
  return state;
}
export function Disclosure({name,children,...props}){
  const [open,setOpen]=useReadingState(name,false);
  return <details {...props} open={open} onToggle={e=>setOpen(e.currentTarget.open)}>{children}</details>;
}

export function goTo(el){
  el?.focus({preventScroll:true});
  el?.scrollIntoView({block:'start'});
}

// Keep number and unit together wherever they fit, including on 320 px phones.
// Text and copy/paste retain the original spaces, digits and punctuation.
const quantity=/(\d{1,2}:\d{2}|\d+(?:[.,]\d+)*(?:[–−-]\d+(?:[.,]\d+)*)? (?:mcg|[µμunmk]?g|mmol|mEq|[md]?L|IU|UI|mmHg|giờ|phút|ngày|tuần|giây|điểm)(?:·giờ)?(?:\/(?:[md]?L|kg|giờ|ngày|phút|liều|24 giờ|h)){0,2})(?!\p{L})/gu;
export function measured(text){
  if(typeof text!=='string')return text;
  return text.split(quantity).map((part,i)=>i%2?<span className="guide-quantity" key={i}>{part}</span>:part);
}

export function TableSearch({label,placeholder,value,onChange,icon}){
  const input=useRef(null);
  return <div className="guide-find">
    {icon}
    <input type="search" aria-label={label} ref={input} placeholder={placeholder}
      value={value} onChange={e=>onChange(e.target.value)}/>
    {value&&<button type="button" aria-label="Xóa bộ lọc" onClick={()=>{
      onChange('');
      input.current.focus({preventScroll:true});
    }}><X size={18}/></button>}
  </div>;
}

export function useTableFilter(name,initial=''){
  const [{term,pages},save]=useReadingState(name,{term:initial,pages:{}});
  return {
    term,
    search:value=>save({term:value,pages:{}}),
    at:key=>({page:pages[key]||0,onPage:page=>save({term,pages:{...pages,[key]:page}})})
  };
}

// Filter the entire source first. Each subtable keeps its own headings,
// notes and page so a citation never appears under another table's heading.
export function PagedRows({rows,page,onPage,children}){
  const start=useRef(null);
  const size=4;
  const last=Math.ceil(rows.length/size)-1;
  const offset=page*size;
  function move(next){
    onPage(next);
    requestAnimationFrame(()=>goTo(start.current));
  }
  if(last<=0)return children(rows);
  const controls=<div className="guide-pages" role="group" aria-label="Chuyển trang trong bảng">
    <button type="button" aria-label="Trang trước" disabled={!page} onClick={()=>move(page-1)}><ChevronLeft size={16}/>Trước</button>
    <span>
      {offset+1}–{Math.min(offset+size,rows.length)} / {rows.length}
    </span>
    <button type="button" aria-label="Trang sau" disabled={page===last} onClick={()=>move(page+1)}>Sau<ChevronRight size={16}/></button>
  </div>;
  return <div className="guide-page" ref={start} tabIndex={-1} role="group"
    aria-label={'Dòng '+(offset+1)+' đến '+Math.min(offset+size,rows.length)+' trên '+rows.length}>
    {controls}
    {children(rows.slice(offset,offset+size))}
    {controls}
  </div>;
}
