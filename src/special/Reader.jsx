/** @jsxImportSource react */
import {useState} from 'react';
import {Calculator,ChevronDown,Search,X} from 'lucide-react';
import {book,sectionName,destination,hit,top} from './index.js';
import {byChapter} from './sections.js';

export function SearchBar({value,change,label='Tìm thuốc, chỉ số hoặc công thức'}){
  return <div className="il-search sp-search">
    <Search size={19}/><input type="search" value={value} placeholder={label} aria-label={label}
      autoComplete="off" onChange={e=>change(e.target.value)}/>
    {value&&<button type="button" onClick={()=>change('')} aria-label="Xóa tìm kiếm"><X size={17}/></button>}
  </div>;
}

function SourceTable({index,filter}){
  const [header,...items]=book.tables[index];
  const numbered=header[0]==='#';
  const rows=filter?items.filter(row=>hit(row.join(' '),filter)):items;
  if(!rows.length)return null;
  return <div className="sp-rows" data-table={index}>
    {rows.map((row,i)=>{
      const label=numbered?row[0]+'. '+row[1]:row[0];
      const start=numbered?2:1;
      return <section key={i} className="sp-entry">
        <h4>{label}</h4>
        {row.map((cell,j)=>!cell||j<start?null:<p key={j}>
          {header.length-start>1&&<b>{header[j]} </b>}{cell}
        </p>)}
      </section>;
    })}
  </div>;
}

function SourceIndex({query,go}){
  const names=book.functions.filter(fn=>hit(fn+' '+book.code[fn],query));
  return <>
    <p className="sp-muted">Mã gốc để đối chiếu. Chọn tên hàm để xem công thức và mở phép tính tương ứng.</p>
    {book.constants.filter(line=>hit(line,query)).map(line=><pre key={line}>{line}</pre>)}
    {names.map(fn=>{
      const target=destination(fn);
      const scene=target&&byChapter(target.chapter);
      return <details className="sp-code" key={fn}>
        <summary>{fn}<ChevronDown size={16}/></summary>
        <pre>{book.code[fn]}</pre>
        {scene&&<button type="button" className="il-link" onClick={()=>go(scene.id,{calc:target.calc})}>
          <Calculator size={16}/>Mở mục {target.chapter} · {scene.title}</button>}
      </details>;
    })}
  </>;
}

const blockHit=(b,q)=>b.text?hit(b.text,q):book.tables[b.table].slice(1).some(row=>hit(row.join(' '),q));
export const summaryKeys=[0,1,2,3,21,22,23,24,25];
export function Reader({chapters,initial='',focus,go,external=false}){
  const [query,change]=useState(initial);
  const q=query.trim();
  const sections=book.sections.filter(s=>chapters.includes(top(s.key))&&
    (s.blocks.length||s.key==='25'));
  const list=sections.filter(s=>!q||hit(s.title,q)||s.blocks.some(b=>blockHit(b,q))||
    s.key==='25'&&(book.functions.some(fn=>hit(book.code[fn],q))||book.constants.some(line=>hit(line,q))));
  return <div className="sp-reader">
    {!external&&<SearchBar value={query} change={change} label="Tìm trong tài liệu"/>}
    <p className="sp-muted">Liều khởi đầu để đối chiếu ở người lớn. Chỉ các mục ghi “nhãn” là theo nhãn Hoa Kỳ. Ưu tiên nồng độ đo được.</p>
    {!list.length&&<p role="status">Không có kết quả. Thử tên hoạt chất hoặc bỏ bớt từ khóa.</p>}
    {list.map(s=>{
      const filter=hit(s.title,q)?'':q;
      const blocks=s.blocks.filter(b=>!filter||blockHit(b,filter));
      const numbered=blocks.every(b=>b.kind==='step');
      return <details className="sp-section" key={s.key+'-'+q+'-'+focus} data-section={s.key}
        open={!!q||s.key===focus||(!focus&&list.length===1)}>
        <summary><span>{s.key}</span>{s.title}<ChevronDown size={18}/></summary>
        <div className="sp-body">
          {blocks.map((b,i)=>b.table!=null?<SourceTable key={i} index={b.table} filter={filter}/>:
            <p key={i} className={b.kind==='text'&&blocks[i+1]?.table!=null&&b.text.length<75?'sp-sub':''}>
              {numbered&&<b>{s.blocks.indexOf(b)+1}. </b>}{b.text}</p>)}
          {s.key==='25'&&<SourceIndex query={filter} go={go}/>}
        </div>
      </details>;
    })}
    <p className="sp-source">{book.title} · {chapters.length===1?'Mục '+chapters[0]+' · '+sectionName(chapters[0]):'Mục 0–3 và 21–25'}</p>
  </div>;
}
