/** @jsxImportSource react */
import {useState} from 'react';
import {BookOpen,Calculator,ChevronDown,ChevronRight,Search} from 'lucide-react';
import {books,bookOf,searchTopics,tools,topicOf} from './catalog.js';

function SourceTable({rows:[headers,...data]}){
  return <div className="il-table">{data.map(([label,...cells],i)=><div key={i}>
    <h4><small>{headers[0]}</small>{label}</h4>
    <dl>{cells.map((value,j)=><div key={j}><dt>{headers[j+1]}</dt><dd>{value}</dd></div>)}</dl>
  </div>)}</div>;
}

function Topic({section:s,index,go}){
  const toolsHere=go&&tools.filter(c=>bookOf(c.section)===index&&c.section===s.key);
  return <details className="il-source">
    <summary><span>{s.key==='intro'?'':s.key+' · '}{s.title}</span><ChevronDown size={17}/></summary>
    <div className="il-blocks">
      {s.key==='A3'&&<p className="il-case">Mục 21 bản gộp ICU cập nhật đích digoxin trong suy tim thành 0,5 đến dưới 0,9 ng/mL. Bên dưới là trích dẫn của sổ tay trước.</p>}
      {toolsHere&&toolsHere.map(c=><button type="button" key={c.id} onClick={()=>go(c)}><Calculator size={17}/>{c.title}<ChevronRight size={16}/></button>)}
      {s.blocks.map((b,i)=>b.rows?<SourceTable key={i} rows={b.rows}/>:b.label?<h4 key={i}>{b.label}</h4>:
        <p key={i} className={b.case?'il-case':b.source?'il-cite':''}>{b.text||b.case||b.source}</p>)}
    </div>
  </details>
}

export function Related({calc,open}){
  const {section}=calc;
  const index=bookOf(section);
  const keys=section==='B2'?['B1','B2','B5','B7','D']:[section,index?'D':'7'];
  return <section className="il-sources">
    <div className="il-row"><h2><BookOpen size={18}/>Đối chiếu tài liệu</h2>
      <button className="il-link" onClick={open}>Xem tất cả<ChevronRight size={16}/></button>
    </div>
    <p>{books[index].title}</p>
    {keys.map(key=><Topic key={key} section={topicOf(key)} index={index}/>)}
  </section>;
}

export function Library({initial,go}){
  const [index,book]=useState(initial);
  const [query,filter]=useState('');
  const found=searchTopics(query,index);
  return <div className="il-library">
    <div className="il-books">
      {['Điện giải và insulin','TDM và nicardipin'].map((label,i)=><button key={label} aria-pressed={index===i}
        onClick={()=>{book(i);filter('')}}>{label}</button>)}
    </div>
    <div className="il-search"><Search size={19}/><input type="search" aria-label="Tìm trong tài liệu" placeholder="Tìm nội dung trong tài liệu" value={query} onChange={e=>filter(e.target.value)}/></div>
    <div className="il-sources" key={index}>
      <h2>{books[index].title}</h2>
      <p>Trích từ {books[index].file}</p>
      {found.map(s=><Topic section={s} key={s.key} index={index} go={go}/>)}
      {!found.length&&<p role="status">Không tìm thấy trong tài liệu này.</p>}
    </div>
  </div>
}
