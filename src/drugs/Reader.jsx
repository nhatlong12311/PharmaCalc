import {heading,sourceLabel} from './titles.js';
import {useEffect,useRef,useState} from 'react';
import {Activity, ArrowLeft, BookMarked, Bookmark, ChartNoAxesCombined, ChevronLeft, ChevronRight,
  CircleAlert, ExternalLink, FileText, List, Pill, ShieldAlert, Stethoscope, Waypoints, ZoomIn, ZoomOut} from 'lucide-react';
import {ScanViewer} from './ScanViewer.jsx';
import {fold} from './catalog.js';
import './language.css';

// Only a supplied textVi is a translation. A localized heading alone does not
// mean that the clinical text beneath it has been translated.
export function ReadingLanguage({available,original,language,onChange,localized,match,query,title,text,machine}){
  if(!available){
    if((!language&&!localized)||/^vi(-|$)/i.test(language))return null;
    return <p className="rx-source-only">Nội dung gốc · Chưa có bản dịch tiếng Việt</p>;
  }
  // A hit in the other language should not change the user's reading preference.
  const needle=title&&match&&match.original!==original&&fold(query.trim());
  const hiddenHit=needle&&!fold(title).includes(needle)&&!fold(text).includes(needle);
  return <div className="rx-language">
    <div role="group" aria-label="Ngôn ngữ nội dung">
      <button type="button" aria-pressed={!original} onClick={()=>onChange(false)}>Tiếng Việt</button>
      <button type="button" aria-pressed={original} onClick={()=>onChange(true)}>Bản gốc</button>
    </div>
    {(!original||hiddenHit)&&<div className="rx-language-notes">
      {hiddenHit&&<p role="status">Từ khóa chỉ khớp với {original?'bản tiếng Việt':'bản gốc'} của phần này.</p>}
      {!original&&<p>{machine?'Bản dịch máy và bản OCR chưa thẩm định. Không dùng để kê đơn hoặc chỉnh liều.':'Bản dịch chưa thẩm định. Đối chiếu liều, đơn vị và cảnh báo với bản gốc.'}</p>}
    </div>}
  </div>;
}
function sectionTitle(section,original){
  return original?section.title:section.titleVi||heading(section.title);
}
function matchesTitle(section,filter){
  const key=fold(filter.trim());
  return fold(sectionTitle(section,false)).includes(key)||fold(section.title).includes(key);
}
function SectionText({section,reading,query}){
  const translated=!reading.original&&section.textVi;
  const text=translated||section.text;
  if(!text)return <p>Không nhận dạng được chữ ở mục này.</p>;
  return <>
    {reading.available&&!reading.original&&!translated&&
      <p className="rx-source-only">Mục này chưa có bản dịch. Đang hiển thị bản gốc.</p>}
    {translated&&reading.machine&&section.text!==translated&&<details className="rx-check-en">
      <summary>Đối chiếu bản OCR tiếng Anh</summary>
      <div lang="en"><Content text={section.text} query={query}/></div>
    </details>}
    {reading.machine&&/dosing|impairment|administration|contraindication|precautions|interaction|monitoring/i.test(section.title)&&
      <p className="rx-table-warning">OCR có thể sai dấu so sánh, liều và đơn vị. Hãy kiểm tra tài liệu gốc và hướng dẫn hiện hành.</p>}
    <div lang={translated?'vi':reading.language}><Content text={text} query={query}/></div>
  </>;
}

export function Marked({text,query}){
  if(!query?.trim())return text;
  const value=text.normalize('NFC'), key=fold(query.trim()), searchable=fold(value);
  if(!key||searchable.length!==value.length)return text;
  const out=[];
  let start=0, match;
  while((match=searchable.indexOf(key,start))>=0 && out.length<200){
    out.push(value.slice(start,match),<mark key={match}>{value.slice(match,match+key.length)}</mark>);
    start=match+key.length;
  }
  out.push(value.slice(start));
  return out;
}

export function Content({text,query}){
  if(!text.includes('\t'))return <p><Marked text={text} query={query}/></p>;
  const groups=[];
  for(const row of text.split('\n')){
    const table=row.includes('\t');
    const size=table?row.split('\t').length:0;
    if(!groups.length||groups.at(-1).size!==size)groups.push({table,size,rows:[]});
    groups.at(-1).rows.push(row);
  }
  return groups.map(({table,rows},i)=>table?<div className="rx-table" key={i} tabIndex="0"><table><tbody>
    {rows.map((row,j)=><tr key={j}>{row.split('\t').map((cell,k)=>
      <td key={k}><Marked text={cell} query={query}/></td>)}</tr>)}
  </tbody></table></div>:<p key={i}><Marked text={rows.join('\n')} query={query}/></p>);
}
function Original({record,blob}){
  const canvas=useRef();
  const [state,setState]=useState('Đang mở trang…'),[zoom,setZoom]=useState(false),[image,setImage]=useState('');
  useEffect(()=>{
    if(!blob)return;
    if(record.image){
      const url=URL.createObjectURL(blob);
      setImage(url);setState('');
      return ()=>URL.revokeObjectURL(url);
    }
    const abort=new AbortController();
    const timer=setTimeout(()=>import('./pdf.js').then(pdf=>pdf.renderPdfPage(blob,record.page,canvas.current,abort.signal))
      .then(()=>setState('')).catch(()=>{if(!abort.signal.aborted)setState('Không hiển thị được trang. Hãy mở tệp gốc để đối chiếu.')}),180);
    return ()=>{clearTimeout(timer);abort.abort()};
  },[record,blob]);
  if(!blob)return <div className="note">Nhập lại sách để xem bản gốc. Tệp JSON chỉ chứa chỉ mục và văn bản.</div>;
  return <div className="rx-original">
    {state?<p role="status">{state}</p>:<button className="quiet" onClick={()=>setZoom(!zoom)}>
      {zoom?<ZoomOut size={16}/>:<ZoomIn size={16}/>}{zoom?'Thu nhỏ':'Phóng to trang'}</button>}
    <div className={zoom?'rx-zoom':''}>
      {record.image?image&&<img src={image} alt={record.name} onError={()=>setState('Không thể đọc ảnh này.')}/>:
        <canvas hidden={!!state} ref={canvas} aria-label={'Bản gốc · Trang '+record.page}/>}
    </div>
  </div>
}
function sectionIcon(title){
  const text=fold(title);
  if(/canh bao|warning|chong chi dinh|contraindication/.test(text))return ShieldAlert;
  if(/tuong tac|interaction/.test(text))return Waypoints;
  if(/theo doi|monitor/.test(text))return Activity;
  if(/chi dinh|indication/.test(text))return Stethoscope;
  if(/lieu|dos(e|ing)/.test(text))return Pill;
  return FileText;
}

function Sections({record,query,reading}){
  const refs=useRef([]);
  return <>
    {record.sections.length>4&&<label className="rx-jump"><List size={16}/>
      <select aria-label="Đến mục" value="" onChange={e=>refs.current[e.target.value]?.scrollIntoView({block:'start'})}>
        <option value="" disabled>Đến mục trong chuyên luận</option>
        {record.sections.map((s,i)=><option key={i} value={i}>{sectionTitle(s,reading.original)}</option>)}
      </select>
    </label>}
    {record.sections.map((s,i)=>{
      const Icon=sectionIcon(s.title);
      return <section key={i} className="rx-section" ref={el=>{refs.current[i]=el}}>
        <h3><Icon size={18}/><span><Marked text={sectionTitle(s,reading.original)} query={query}/></span></h3>
        <SectionText section={s} reading={reading} query={query}/>
      </section>
    })}
  </>
}

function TextSections({record,book,query,hit,showPage,reading}){
  const [filter,setFilter]=useState('');
  const priority=['Use','Dosing','Renal Impairment: Adult','Hepatic Impairment: Adult','Administration: Adult',
    'Drug Interactions','Warnings/Precautions','Contraindications','Monitoring Parameters','Adverse Reactions'];
  const rows=record.sections.map((s,i)=>{
    const label=sectionTitle(s,reading.original);
    const rank=priority.indexOf(s.title);
    return {...s,i,label,rank:i===hit?-1:rank===-1?priority.length:rank};
  }).sort((a,b)=>a.rank-b.rank);
  const [expanded,setExpanded]=useState(()=>new Set([rows[0].i]));
  const filtered=rows.filter(s=>matchesTitle(s,filter));
  const all=filtered.every(s=>expanded.has(s.i));
  function toggle(targets,open){
    setExpanded(current=>{
      const next=new Set(current);
      for(const {i} of targets)open?next.add(i):next.delete(i);
      return next;
    });
  }
  return <div className="rx-text">
    <div className="rx-section-tools">
      <label><List size={17}/><input type="search" aria-label="Lọc mục chuyên luận" placeholder="Lọc mục, ví dụ suy thận…" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
      {filtered.length>0&&<button className="quiet" onClick={()=>toggle(filtered,!all)}>{all?'Thu gọn':'Mở tất cả'}</button>}
    </div>
    {filtered.map(s=>{
      const {i,label,text,at}=s, Icon=sectionIcon(label);
      const open=expanded.has(i),page=book.pages[at-1];
      return <section key={i} className="rx-section rx-chapter">
        <h3><button aria-expanded={open} onClick={()=>toggle([s],!open)}>
          <Icon size={17}/><span><Marked text={label} query={query}/></span><ChevronRight size={17}/></button></h3>
        {open&&<div className="rx-prose">
          {page&&<button className="rx-page-ref" onClick={()=>showPage(at)}><BookMarked size={14}/>
            {page.printed?'Trang in '+page.printed:'Trang thứ '+at}</button>}
          {(text.includes('\t')||s.textVi?.includes('\t'))&&<div className="rx-table-warning">OCR có thể đặt sai cột hoặc bỏ sót ô. Kiểm tra tài liệu chính thức trước khi sử dụng bảng.</div>}
          <SectionText section={s} reading={reading} query={query}/>
        </div>}
      </section>
    })}
    {!filtered.length&&<div className="rx-empty">Không có mục phù hợp. <button onClick={()=>setFilter('')}>Xem tất cả</button></div>}
  </div>
}

function ScanIndex({record,book,query,show,hit,reading}){
  const [expanded,setExpanded]=useState(null);
  const [filter,setFilter]=useState('');
  const selected=expanded??hit;
  const priority=['Use','Dosing','Renal Impairment: Adult','Hepatic Impairment: Adult','Administration: Adult',
    'Drug Interactions','Warnings/Precautions','Contraindications','Monitoring Parameters','Adverse Reactions'];
  const rows=record.sections.map((s,i)=>{
    const position=priority.indexOf(s.title);
    const page=s.at??record.scan[0];
    const printed=page+(book.scans.offsets.filter(([start])=>page>=start).at(-1)?.[1]??0);
    return {i,s,page,printed,label:sectionTitle(s,reading.original),order:i===hit?-1:position<0?priority.length:position};
  }).filter(r=>matchesTitle(r.s,filter)).sort((a,b)=>a.order-b.order);
  return <div className="rx-scan-list">
    <div className="rx-section-tools">
      <h3><List size={17}/>Các mục tra cứu</h3>
      <input type="search" aria-label="Lọc mục chuyên luận" placeholder="Lọc mục…" value={filter} onChange={e=>setFilter(e.target.value)}/>
    </div>
    {rows.map(({i,s,page,printed,label})=>{
      const Icon=sectionIcon(label);
      const open=selected===i;
      const text=s.text||s.textVi;
      return <div key={i} className="rx-scan-item">
        <div>
          <button className="rx-scan-link" onClick={()=>show(page)} title="Xem trang gốc">
            <Icon size={17}/><span><strong><Marked text={label} query={query}/></strong></span>
            <span>Tr. {printed}</span><ChevronRight size={15}/>
          </button>
          {!!text&&<button className="rx-ocr" aria-label={'Văn bản OCR · '+label} aria-expanded={open}
            onClick={()=>setExpanded(open?-1:i)}>OCR</button>}
        </div>
        {open&&text&&<section className="rx-section">
          <p className="rx-ocr-warning">Bản nhận dạng tự động có thể sai liều, đơn vị và cột bảng. Hãy kiểm tra trang gốc.</p>
          <SectionText section={s} reading={reading} query={query}/>
          <button className="quiet" onClick={()=>show(page)}><BookMarked size={15}/>Xem trang gốc</button>
        </section>}
      </div>
    })}
    {!rows.length&&<div className="rx-empty">Không có mục phù hợp. <button onClick={()=>setFilter('')}>Xem tất cả</button></div>}
  </div>
}

export function Reader({record,id,book,query,match,bilingual,preferOriginal,onLanguage,showPage,saved,onSave,choose,back,goToTdm,mobileTool}){
  const [scan,setScan]=useState(null);
  const [more,setMore]=useState(false);
  const hit=match?.section??-1;
  const passage=record.sections[hit];
  const available=record.sections.some(s=>s.textVi);
  const original=available&&preferOriginal;
  const reading={available,original,language:book.sourceLanguage,machine:book.warnings[0]?.startsWith('Bản dịch máy')};
  const name=original?record.name:record.nameVi||record.name;
  const group=original?record.group:record.groupVi||record.group;
  const paged=record.page||record.image;
  const blob=record.indexOnly?null:book.assets.get(record.source);
  const neighbor=delta=>{
    const other=book.records[id+delta];
    return record.image?other?.image:other?.source===record.source&&other?.page===record.page+delta;
  };
  const source=sourceLabel(book.sourceLanguage);
  const names=[...record.aliases];
  if(query)names.sort((a,b)=>Number(fold(b).includes(fold(query.trim())))-Number(fold(a).includes(fold(query.trim()))));
  const tdm=new Map([['vancomycin','vanco'],['gentamicin','gentamicin'],['amikacin','amikacin']]).get(fold(record.name).replace(/ \(systemic\)$/,''));
  return <article className="panel rx-reader" aria-label="Chi tiết thuốc">
    {mobileTool&&<div className="rx-reader-tools">
      <button className="quiet rx-back" onClick={back}><ArrowLeft size={17}/>Danh sách</button>
      {mobileTool}
    </div>}
    <div className="rx-head">
      <div className="rx-title" lang={original?book.sourceLanguage:undefined}><h2><Marked text={name} query={query}/></h2>
        {!!group&&<p><Marked text={group} query={query}/></p>}</div>
      <button className="rx-save" title={saved?'Bỏ đánh dấu':'Đánh dấu'} aria-label={saved?'Bỏ đánh dấu':'Đánh dấu'} aria-pressed={saved} onClick={onSave}>
        <Bookmark size={21} fill={saved?'currentColor':'none'}/></button>
    </div>
    {!original&&(record.nameVi||record.groupVi)&&<details className="rx-origin">
      <summary>Đối chiếu tên và nhóm thuốc gốc</summary>
      <div lang={book.sourceLanguage}>
        <strong><Marked text={record.name} query={query}/></strong>
        {record.group&&<p><Marked text={record.group} query={query}/></p>}
      </div>
    </details>}
    {!!record.aliases.length&&<div className="rx-alias"><b>{paged?'Mục lục':'Tên khác'}</b> <Marked text={(more?names:names.slice(0,4)).join(' · ')} query={query}/>
      {names.length>4&&<button className="quiet" onClick={()=>setMore(!more)}>{more?'Thu gọn':'+'+(names.length-4)+' tên'}</button>}</div>}
    <div className="rx-meta">
      {book.sample?<a href={record.url} target="_blank" rel="noreferrer"><BookMarked size={15}/>{record.source}<ExternalLink size={13}/></a>:
        <span><BookMarked size={15}/>{record.source}{source&&' · '+source}</span>}
      {record.range&&<button className="quiet" onClick={()=>showPage(record.range[0])}><BookMarked size={15}/>Đọc theo trang</button>}
      {record.scan&&<button className="quiet" onClick={()=>setScan(record.scan[0])}><BookMarked size={15}/>Xem trang gốc</button>}
      {tdm?<button className="quiet" onClick={()=>goToTdm(tdm)}><ChartNoAxesCombined size={16}/>Mở TDM<ChevronRight size={14}/></button>:
        ['Colistimethate sodium','Colistimethate'].includes(record.name)?<a href="#colistin"><Pill size={15}/>Liều Colistin<ChevronRight size={14}/></a>:null}
    </div>
    {record.warning&&<div className="note error" role="alert"><CircleAlert size={16}/>{record.warning}</div>}
    {record.range?<div className="note"><CircleAlert size={16}/>Văn bản OCR chưa thẩm định. Số, đơn vị, dấu so sánh và cột bảng có thể sai. Đối chiếu nguồn lâm sàng hiện hành trước khi sử dụng.</div>:
    record.scan?<div className="note"><CircleAlert size={16}/>Chọn tên mục để xem trang gốc. OCR chỉ dùng để tìm kiếm, có thể sai số và đơn vị. Kiểm tra nguồn hiện hành trước khi dùng lâm sàng.</div>:
    !book.sample&&<div className="note"><CircleAlert size={16}/>Dữ liệu trích tự động. Đối chiếu bản gốc để xác nhận tên thuốc, bảng liều và đơn vị.</div>}
    {scan&&<ScanViewer {...{book,record}} start={scan} onClose={()=>setScan(null)}/>}
    {!record.image&&<ReadingLanguage {...reading} onChange={onLanguage} match={match} query={query}
      title={passage&&sectionTitle(passage,original)} text={passage&&(original?passage.text:passage.textVi||passage.text)}
      localized={bilingual||record.nameVi||record.groupVi||record.sections.some(s=>s.titleVi)}/>}
    {record.range?<TextSections {...{book,record,query,hit,showPage,reading}}/>:
    record.scan?<ScanIndex {...{book,record,query,hit,reading}} show={setScan}/>:paged?<><div className="rx-pages">
      <button className="quiet" disabled={!neighbor(-1)} onClick={()=>choose(id-1)}><ChevronLeft size={16}/>Trang trước</button>
      <button className="quiet" disabled={!neighbor(1)} onClick={()=>choose(id+1)}>Trang sau<ChevronRight size={16}/></button>
    </div>
    <Original record={record} blob={blob}/>
    {record.page&&(record.sections[0].text||available)&&<details className="rx-transcript" open={!blob}>
      <summary>Văn bản trích xuất để tìm kiếm</summary><Sections record={record} query={query} reading={reading}/>
    </details>}</>:<Sections record={record} query={query} reading={reading}/>}
    {book.sample&&<div className="rx-caption"><CircleAlert size={15}/>Bản tóm tắt chưa được thẩm định. Xem nhãn gốc để biết thông tin đầy đủ.</div>}
  </article>
}
