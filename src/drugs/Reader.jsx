import {heading,sourceLabel} from './titles.js';
import {citationIndex} from './citations.js';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Activity, ArrowLeft, BookMarked, Bookmark, ChartNoAxesCombined, ChevronLeft, ChevronRight,
  CircleAlert, ExternalLink, FileText, List, Pill, ShieldAlert, Stethoscope, Waypoints, ZoomIn, ZoomOut} from 'lucide-react';
import {OpenEvidence} from '../OpenEvidence.jsx';
import {ScanViewer} from './ScanViewer.jsx';
import {fold} from './catalog.js';
import './language.css';

import {Marked,Content,LanguageNote} from './Reading.jsx';
import {Monograph} from './Monograph.jsx';
export {Marked,Content,LanguageNote} from './Reading.jsx';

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
    <div lang={translated?'vi':reading.language}><Content text={text} query={query} references={reading.citations.get(section)}/></div>
  </>;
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
        {record.sections.map((s,i)=><option translate="no" key={i} value={i}>{sectionTitle(s,reading.original)}</option>)}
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
          {!!text&&<button className="rx-ocr" aria-label={'Văn bản · '+label} aria-expanded={open}
            onClick={()=>setExpanded(open?-1:i)}>Văn bản</button>}
        </div>
        {open&&text&&<section className="rx-section">
          <SectionText section={s} reading={reading} query={query}/>
          <button className="quiet" onClick={()=>show(page)}><BookMarked size={15}/>Xem trang gốc</button>
        </section>}
      </div>
    })}
    {!rows.length&&<div className="rx-empty">Không có mục phù hợp. <button onClick={()=>setFilter('')}>Xem tất cả</button></div>}
  </div>
}

export function Reader({record,id,book,query,match,bilingual,preferOriginal,saved,onSave,choose,back,goToTdm,mobileTool}){
  const [scan,setScan]=useState(null);
  const [more,setMore]=useState(false);
  const hit=match?.section??-1;
  const passage=record.sections[hit];
  const available=record.sections.some(s=>s.textVi);
  const original=preferOriginal&&!/^vi(-|$)/i.test(book.sourceLanguage||'');
  const citations=useMemo(()=>citationIndex(record.sections,original),[record,original]);
  const reading={available,original,language:book.sourceLanguage,citations};
  const name=original?record.name:record.nameVi||record.name;
  const group=original?record.group:record.groupVi||record.group;
  const paged=record.page||record.image;
  if(!paged&&!record.scan)return <Monograph {...{record,book,query,match,reading,bilingual,saved,onSave,back,goToTdm,mobileTool}}/>;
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
    {!!record.aliases.length&&<div className="rx-alias"><b>{paged?'Mục lục':'Tên khác'}</b> <Marked text={(more?names:names.slice(0,4)).join(' · ')} query={query}/>
      {names.length>4&&<button className="quiet" onClick={()=>setMore(!more)}>{more?'Thu gọn':'+'+(names.length-4)+' tên'}</button>}</div>}
    <div className="rx-meta">
      {book.sample?<a href={record.url} target="_blank" rel="noreferrer"><BookMarked size={15}/><Marked text={record.source}/><ExternalLink size={13}/></a>:
        <span><BookMarked size={15}/><Marked text={record.source}/>{source&&' · '+source}</span>}
      {record.scan&&<button className="quiet" onClick={()=>setScan(record.scan[0])}><BookMarked size={15}/>Xem trang gốc</button>}
      {record.scan&&<OpenEvidence drug={record.name}/>}
      {tdm?<button className="quiet" onClick={()=>goToTdm(tdm)}><ChartNoAxesCombined size={16}/>Mở TDM<ChevronRight size={14}/></button>:
        ['Colistimethate sodium','Colistimethate'].includes(record.name)?<a href="#colistin"><Pill size={15}/>Liều Colistin<ChevronRight size={14}/></a>:null}
    </div>
    {scan&&<ScanViewer {...{book,record}} start={scan} onClose={()=>setScan(null)}/>}
    {!record.image&&<LanguageNote {...reading} match={match} query={query}
      title={passage&&sectionTitle(passage,original)} text={passage&&(original?passage.text:passage.textVi||passage.text)}
      localized={bilingual||record.nameVi||record.groupVi||record.sections.some(s=>s.titleVi)}/>}
    {record.scan?<ScanIndex {...{book,record,query,hit,reading}} show={setScan}/>:paged?<><div className="rx-pages">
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
