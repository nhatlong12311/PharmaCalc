import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {
  Activity,ArrowLeft,ArrowUp,BookMarked,Bookmark,ChartNoAxesCombined,ChevronDown,ChevronLeft,ChevronRight,
  ClipboardList,Droplet,ExternalLink,FileText,FlaskConical,HeartPulse,List,Milk,Pill,Search,
  ShieldAlert,ShieldBan,Stethoscope,Syringe,TestTubeDiagonal,Waypoints,X
} from 'lucide-react';
import {OpenEvidence} from '../OpenEvidence.jsx';
import {fold} from './catalog.js';
import {Content,Marked,ReadingLanguage} from './Reading.jsx';
import {organize,titleOf,textOf,findInDrug,quickTerms,needle} from './monograph.js';
import {quickReference} from './quick-reference.js';
import {mentionedConditions} from './clinical-text.js';
import './monograph.css';

const clinical=row=>row.group==='doses'||['admin','other'].includes(row.id);
const icons={use:Stethoscope,dose:Pill,renal:Droplet,liver:Activity,admin:Syringe,
  contra:ShieldBan,warning:ShieldAlert,interaction:Waypoints,effects:HeartPulse,monitor:Activity,
  storage:BookMarked,compat:FlaskConical,note:ClipboardList,prepare:FlaskConical,range:TestTubeDiagonal,nursing:Milk};
const tdmByName=new Map(['Vancomycin','Gentamicin','Amikacin'].map((name,i)=>[fold(name),['vanco','gentamicin','amikacin'][i]]));

function Topic({row,original,choose,query='',other=false}){
  const Icon=icons[row.id]||FileText;
  const label=titleOf(row,original);
  return <button className={'mg-topic mg-'+row.id} onClick={choose}>
    <Icon size={17}/><span><Marked text={label} query={query}/></span>
    {other&&<small>{original?'EN':'VI'}</small>}<ChevronRight size={15}/>
  </button>;
}

function Overview({rows,reading,open,all,name}){
  const items=useMemo(()=>quickReference(rows,reading.original),[rows,reading.original]);
  const list=useRef();
  const [pinned,setPinned]=useState(false);
  useEffect(()=>{
    if(!window.IntersectionObserver)return;
    const observer=new IntersectionObserver(([entry])=>setPinned(entry.boundingClientRect.bottom<=0));
    observer.observe(list.current.closest('article').querySelector('.rx-head'));
    return ()=>observer.disconnect();
  },[]);
  function jump(value){
    const anchor=value==='top'?list.current.closest('article'):list.current.children[Number(value)];
    anchor?.scrollIntoView({block:'start'});
  }
  return <>
    <div className="mg-quick-tools">
      <label className="mg-picker">
        <List size={16}/>
        <select aria-label="Đến mục tra nhanh" value="" onChange={e=>jump(e.target.value)}>
          <option disabled value="">{pinned?name:'Tra nhanh'}</option>
          <option value="top">Đầu trang · {name}</option>
          {items.map(({row,title},i)=><option key={row.index} value={i}>{title}</option>)}
        </select>
        <ChevronDown size={15}/>
      </label>
      <button className="mg-all" onClick={all}><BookMarked size={16}/>Chuyên sâu</button>
    </div>
    <div ref={list} className="mg-quick">
      {items.map(({row,title,text,excerpt,boxed,notice})=>{
        const Icon=icons[row.id]||FileText;
        if(notice)return <section key={row.index} className="mg-summary mg-compat mg-notice">
          <h3><Icon size={16}/>{title}</h3><p>{text}</p>
        </section>;
        const translated=!reading.original&&!!row.section.textVi;
        return <section className={'mg-summary mg-'+row.id} key={row.index}>
          <h3><button onClick={()=>open(row)} aria-label={'Đọc đầy đủ · '+title}>
            <Icon size={17}/><span>{title}</span>
            {excerpt&&<small>Trích đoạn</small>}<ChevronRight size={15}/>
          </button></h3>
          {boxed&&<button className="mg-boxed" onClick={()=>open(row)}><ShieldAlert size={15}/>Đọc đầy đủ cảnh báo đặc biệt</button>}
          {reading.available&&!reading.original&&!translated&&<p className="rx-source-only">Mục này chỉ có bản gốc.</p>}
          <div className="mg-copy" lang={translated?'vi':reading.language}>
            <Content text={text} clinical={clinical(row)}/>
          </div>
        </section>;
      })}
    </div>
    <div className="mg-bottom">
      <button onClick={all}><BookMarked size={16}/>Chuyên sâu · {rows.length} mục</button>
      <button onClick={()=>jump('top')}>Đầu trang<ArrowUp size={15}/></button>
    </div>
  </>;
}

function Directory({groups,rows,filter,original,open,reset}){
  const hits=filter.trim()?findInDrug(rows,filter,original):null;
  if(hits&&!hits.length)return <div className="rx-empty" role="status">
    Không tìm thấy nội dung phù hợp.<button onClick={reset}>Xóa tìm kiếm</button></div>;
  return <div className="mg-directory">
    {hits&&<p role="status">{hits.length} mục khớp với “{filter.trim()}”</p>}
    {groups.map(g=>{
      const found=hits?hits.filter(h=>h.row.group===g.id):g.items.map(row=>({row,original}));
      if(!found.length)return null;
      return <section key={g.id}>
        <h3>{g.name}</h3>
        {found.map(h=><Topic key={h.row.index} row={h.row} query={filter} original={h.original}
          other={h.original!==original} choose={()=>open(h.row,h.original)}/>)}
      </section>;
    })}
  </div>;
}

function Detail({row,groups,reading,book,showPage,close,change,term,record}){
  const [search,setSearch]=useState(term);
  const [position,setPosition]=useState(0);
  const [count,setCount]=useState(0);
  const [seek,setSeek]=useState(0);
  const frame=useRef(),input=useRef();
  const original=reading.original;
  const text=textOf(row,original);
  const tips=useMemo(()=>quickTerms(text),[text]);
  const diseases=useMemo(()=>text.length>=550&&clinical(row)?mentionedConditions(text):[],[text,row]);
  const page=book.pages?.[row.section.at-1];
  const title=titleOf(row,original);
  function navigate(delta){
    if(!count)return;
    setPosition((position+delta+count)%count);
    setSeek(n=>n+1);
  }
  function lookFor(value){
    setPosition(0);setSearch(value);setSeek(n=>n+1);
    if(!value)frame.current.scrollIntoView({block:'start'});
  }
  useLayoutEffect(()=>{
    const marks=frame.current.querySelectorAll('.mg-detail-title mark, .mg-body mark');
    setCount(marks.length);
    const at=marks[position]||marks[0];
    if(marks.length&&position>=marks.length)setPosition(0);
    if(!at)return;
    at.classList.add('mg-current');
    if(seek||term)at.scrollIntoView({block:'center',inline:'nearest'});
    return ()=>at.classList.remove('mg-current');
  },[search,position,text,title,seek,term]);
  const withSearch=text.length>450||!!search;
  const siblings=row.suffix?groups.flatMap(g=>g.items).filter(r=>r.label===row.label&&r.index!==row.index):[];
  return <section ref={frame} className="mg-detail">
    <div className="mg-sticky">
      <span className="mg-drug-label">{original?record.name:record.nameVi||record.name}</span>
      <div className="mg-control">
        <button onClick={close} className="mg-home"><ArrowLeft size={16}/>Quay lại</button>
        <label className="mg-picker">
          <select aria-label="Chuyển mục" value={row.index} onChange={e=>change(Number(e.target.value))}>
            {groups.map(g=><optgroup key={g.id} label={g.name}>{g.items.map(r=>
              <option key={r.index} value={r.index}>{titleOf(r,original)}</option>)}</optgroup>)}
          </select>
          <ChevronDown size={16}/>
        </label>
      </div>
      {withSearch&&<div className="mg-search mg-local"><Search size={16}/>
        <input ref={input} aria-label="Tìm trong mục này" placeholder="Tìm trong mục này…" type="search" value={search} maxLength={160}
          onChange={e=>lookFor(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();navigate(e.shiftKey?-1:1)}}}/>
        {search&&<>
          <small aria-live="polite">{count?position+1:0}/{count}</small>
          <button aria-label="Kết quả trước" disabled={!count} onClick={()=>navigate(-1)}><ChevronLeft size={16}/></button>
          <button aria-label="Kết quả sau" disabled={!count} onClick={()=>navigate(1)}><ChevronRight size={16}/></button>
          <button aria-label="Xóa từ trong mục" onClick={()=>{lookFor('');input.current.focus()}}><X size={16}/></button>
        </>}
      </div>}
    </div>
    <div className="mg-locator">
      <h3 className="mg-detail-title"><Marked text={title} query={search}/></h3>
      {page&&<button className="mg-page" onClick={()=>showPage(row.section.at)}>
        <BookMarked size={14}/>{page.printed?'Trang '+page.printed:'Trang thứ '+page.number}</button>}
    </div>
    {siblings.map(s=><button key={s.index} className="mg-sibling" onClick={()=>change(s.index)}>
      {titleOf(s,original)}{book.pages?.[s.section.at-1]?.printed?' · Tr. '+book.pages[s.section.at-1].printed:''}<ChevronRight size={16}/>
    </button>)}
    {diseases.length>1&&<label className="mg-find-condition">
      <Stethoscope size={16}/>
      <select aria-label="Tìm theo tên bệnh" value="" onChange={e=>lookFor(e.target.value)}>
        <option value="" disabled>Tìm theo tên bệnh ({diseases.length})</option>
        {diseases.map(d=><option key={d} value={d}>{d}</option>)}
      </select>
      <ChevronDown size={15}/>
    </label>}
    {!!tips.length&&<div className="mg-terms">{tips.map(t=>
      <button key={t} aria-pressed={needle(t)===needle(search)} onClick={()=>lookFor(t)}>{t}</button>)}</div>}
    {reading.available&&!original&&!row.section.textVi&&<p className="rx-source-only">Mục này chỉ có bản gốc.</p>}
    <div className="mg-body" lang={original||!row.section.textVi?reading.language:'vi'}>
      {text.trim()?<Content text={text} query={search} clinical={clinical(row)}/>:<p>Không có văn bản trong mục này.</p>}
    </div>
    <div className="mg-bottom"><button onClick={close}><ArrowLeft size={15}/>Quay lại</button>
      <button onClick={()=>frame.current.scrollIntoView({block:'start'})}>Đầu mục<ArrowUp size={15}/></button></div>
  </section>;
}

export function Monograph({record,book,query,match,reading,bilingual,onLanguage,showPage,saved,onSave,back,goToTdm,mobileTool}){
  const {rows,groups}=useMemo(()=>organize(record.sections),[record]);
  const hit=match?.section??-1;
  const [selected,setSelected]=useState(hit);
  const [directory,setDirectory]=useState(false);
  const [filter,setFilter]=useState('');
  const [term,setTerm]=useState(hit>=0?query:'');
  const [matchLanguage,setMatchLanguage]=useState(null);
  const top=useRef(),nav=useRef(),search=useRef(),focus=useRef(false);
  const active=rows[selected];
  const original=reading.available&&(matchLanguage??reading.original);
  const options={...reading,original};
  const name=original?record.name:record.nameVi||record.name;
  const group=original?record.group:record.groupVi||record.group;
  const canonical=fold(record.name).replace(/ \(systemic\)$/,'');
  const tdm=tdmByName.get(canonical);
  const index=directory||!!filter.trim();
  const aliases=record.aliases;
  const returnTo=useRef(null);
  function remember(){
    returnTo.current={scroll:window.scrollY,element:document.activeElement};
  }
  function open(row,language){
    if(!index)remember();
    focus.current=true;
    setSelected(row.index);
    setTerm(filter.trim());
    setMatchLanguage(language??null);
  }
  function close(){
    focus.current=true;
    setSelected(-1);setTerm('');setMatchLanguage(null);
  }
  function switchIndex(value){
    if(value)remember();
    focus.current=true;
    setFilter('');setDirectory(value);
  }
  useLayoutEffect(()=>{
    if(!focus.current)return;
    focus.current=false;
    if(!active&&!index&&returnTo.current){
      const {scroll,element}=returnTo.current;
      returnTo.current=null;
      if(element?.isConnected)element.focus({preventScroll:true});
      else top.current.focus({preventScroll:true});
      window.scrollTo(0,scroll);
      return;
    }
    const anchor=active||index?nav.current:top.current;
    anchor.focus({preventScroll:true});
    if(!active||!term||!anchor.querySelector('.mg-current'))anchor.scrollIntoView({block:'start'});
  },[selected,directory,term]);
  const hidden=active&&hit===selected?match:null;
  return <article className="panel rx-reader mg" aria-label="Chi tiết thuốc" ref={top} tabIndex={-1}>
    {mobileTool&&<div className="rx-reader-tools">
      <button className="quiet rx-back" onClick={back}><ArrowLeft size={17}/>Danh sách</button>{mobileTool}
    </div>}
    <div className="rx-head">
      <div className="rx-title"><h2><Marked text={name} query={query}/></h2>
        {!!group&&<p><Marked text={group} query={query}/></p>}
      </div>
      <button className="rx-save" title={saved?'Bỏ đánh dấu':'Đánh dấu'} aria-label={saved?'Bỏ đánh dấu':'Đánh dấu'} aria-pressed={saved} onClick={onSave}>
        <Bookmark size={20} fill={saved?'currentColor':'none'}/>
      </button>
    </div>
    {aliases.length>0&&<details className="mg-alias" open={!!query&&match?.rank===1||!!query&&match?.rank===4}>
      <summary>Tên khác ({aliases.length})</summary>
      <p><Marked text={aliases.join(' · ')} query={query}/></p>
    </details>}
    <div className="mg-actions">
      <ReadingLanguage {...options} onChange={value=>{setMatchLanguage(null);onLanguage(value)}} match={hidden} query={query}
        title={active&&titleOf(active,original)} text={active&&textOf(active,original)}
        localized={bilingual||record.nameVi||record.groupVi}/>
      <OpenEvidence drug={record.name} section={active?.id}/>
      {tdm?<button onClick={()=>goToTdm(tdm)}><ChartNoAxesCombined size={16}/>Mở TDM<ChevronRight size={14}/></button>:
        ['colistimethate sodium','colistimethate'].includes(canonical)?<a href="#colistin"><Pill size={15}/>Liều Colistin<ChevronRight size={14}/></a>:null}
    </div>
    {record.warning&&/thiếu (phần|trang)|mất trang/i.test(record.warning)&&<p className="mg-missing">{record.warning}</p>}
    <div className="mg-work" tabIndex={-1} ref={nav}>
      {active?<Detail key={selected} {...{groups,book,showPage,term,record,close}} row={active} reading={options}
        change={i=>{focus.current=true;setSelected(i);setTerm('')}}/>:<>
        {index&&<div className="mg-tools">
          <div className="mg-search"><Search size={17}/>
            <input type="search" ref={search} value={filter} placeholder="Tìm trong thuốc này…" aria-label="Tìm trong chuyên luận" maxLength={160}
              onChange={e=>setFilter(e.target.value)}
              onKeyDown={e=>{
                if(e.key==='Escape'){setFilter('');setDirectory(false)}
                if(e.key==='Enter'){
                  const first=findInDrug(groups.flatMap(g=>g.items),filter,original)[0];
                  if(first){search.current.blur();open(first.row,first.original)}
                }
              }}/>
            {filter&&<button aria-label="Xóa tìm trong chuyên luận" onClick={()=>{setFilter('');search.current.focus()}}><X size={16}/></button>}
          </div>
          <button className="mg-all" onClick={()=>switchIndex(false)}>
            <ArrowLeft size={16}/>Tra nhanh
          </button>
        </div>}
        {index?<Directory {...{groups,rows,filter,original,open}} reset={()=>switchIndex(false)}/>:
          <Overview name={name} rows={rows} reading={options} open={open} all={()=>switchIndex(true)}/>}
        {index&&<button className="mg-index-link" onClick={()=>switchIndex(false)}><ArrowLeft size={16}/>Về tra nhanh</button>}
      </>}
    </div>
    <div className="mg-source">
      {book.sample?<a href={record.url} target="_blank" rel="noreferrer"><BookMarked size={14}/>{record.source}<ExternalLink size={13}/></a>:
        <span><BookMarked size={14}/>{record.source}</span>}
      {record.range&&<button onClick={()=>showPage(active?.section.at||record.range[0])}>Đọc theo trang<ChevronRight size={14}/></button>}
    </div>
  </article>;
}
