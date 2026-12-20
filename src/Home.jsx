import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,ChevronRight,BookOpen,Bookmark,CircleHelp,Clock3,House,LibraryBig,Pill,Plus,Search,Tablets,X} from 'lucide-react';
import {QuickTools,PinToggle} from './Pins.jsx';
import {useLibrary} from './drugs/DrugLookup.jsx';
import {search} from './drugs/catalog.js';
import {locale} from './i18n/locale.js';
import mark from '../public/mark.svg';
import bottle from './art/dispensary.svg';
import kidney from './art/nephron.svg';
import assay from './art/assay.svg';

export function Header({view,lang,pins,onLanguage,open}){
  const {page,tool,category,from}=view,en=lang==='en';
  const pinned=tool?.id||category||(['crcl','tdm','colistin'].includes(page)?page:null);
  const labels={
    home:en?'Home':'Trang chủ',icu:en?'Guide':'Sổ tay',scores:en?'Scores':'Thang điểm',
    electro:en?'Electrolytes':'Điện giải',insulin:'Insulin','icu-tdm':'TDM',cardio:en?'Cardiopulmonary':'Tim mạch',
    quick:en?'Toolkit':'Bộ công cụ',history:en?'History':'Lịch sử',colistin:'Colistin',
    special:en?'ICU cases':'ICU đặc biệt'
  };
  const parent=view.academy||view.ibcc?'icu':page==='icu'&&(tool||category)?(tool?.score?'scores':'quick'):'home';
  const back=labels[from]?from:parent;
  const goBack=from?()=>window.history.back():view.ibcc?.id?()=>{location.hash='icu/ibcc'}:()=>open(parent);
  return <header className="lab-header"><div className="lab-wrap">
    {page==='home'?<a className="lab-wordmark" href="#home"><img src={mark} alt="" width="40" height="40"/>PharmaCalc</a>:
      <button type="button" className="lab-back" onClick={goBack}><ArrowLeft size={20}/>{(view.studyParent||view.ibcc&&from||from&&!labels[from])?(en?'Back':'Quay lại'):view.ibcc?.id?'IBCC':labels[back]}</button>}
    <div className="lab-actions">
      {pinned&&<PinToggle id={pinned} pins={pins}/>}
      <div className="language-switch" role="group" aria-label="Ngôn ngữ">
        {['vi','en'].map(code=><button key={code} data-locale={code} lang={code} type="button"
          aria-label={code==='vi'?'Tiếng Việt':'English'} translate="no"
          aria-pressed={lang===code} onClick={()=>onLanguage(code)}>{code.toUpperCase()}</button>)}
      </div>
      <button className="lab-round" title="Hướng dẫn" aria-label="Hướng dẫn" onClick={()=>open('help')}><CircleHelp size={21}/></button>
    </div>
  </div></header>
}

export function Dock({page,lang}){
  const en=lang==='en',inCalc=['crcl','tdm','colistin','quick'].includes(page);
  const current=id=>page===id?'page':undefined;
  return <nav className="lab-dock" aria-label="Công cụ" data-section-id={inCalc?'quick':page}>
    <a href="#home" aria-current={current('home')}><House/>{en?'Home':'Trang chủ'}</a>
    <a href="#drugs" aria-current={current('drugs')}><Tablets/>{en?'Drugs':'Tra thuốc'}</a>
    <a href="#quick" className={'lab-plus'+(inCalc?' in-calc':'')} aria-current={current('quick')} title={en?'Toolkit':'Bộ công cụ'} aria-label={en?'Toolkit':'Bộ công cụ'}><Plus/></a>
    <a href="#history" aria-current={current('history')}><Clock3/>Lịch sử</a>
    <a href="#icu" aria-current={current('icu')}><BookOpen/>{en?'Guide':'Sổ tay'}</a>
  </nav>
}

function DrugCard({lang,library,setLibrary}){
  const {loading}=useLibrary(library,setLibrary);
  const en=lang==='en';
  const [text,setText]=useState(''),[focused,focus]=useState(false),[cursor,move]=useState(-1);
  const searchRef=useRef();
  const current=library?.previous||library;
  const hits=useMemo(()=>!loading&&text.trim()?search(current.index,text,false,null,en):[],[current,loading,text,en]);
  const show=focused&&!!text.trim()&&!loading;
  const options=hits.slice(0,5);
  function lookUp(query='',onlySaved=false,selected=null){
    if(loading)return;
    setLibrary({...current,query,onlySaved,selected,reading:selected!==null,full:false,limit:60});
    location.hash='drugs';
  }
  function keys(e){
    if(e.key==='Escape'){focus(false);move(-1)}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&options.length){
      e.preventDefault();focus(true);
      move(n=>e.key==='ArrowDown'?(n+1)%options.length:n<=0?options.length-1:n-1);
    }
  }
  useEffect(()=>{move(-1)},[text]);
  return <section className="library-card" data-feature="drugs">
    <div className="library-top">
      <div className="library-caption"><BookOpen size={17}/>{current?.book?.sample?'DailyMed':current?.bilingual?(en?'English & Vietnamese':'Thư viện Anh – Việt'):(en?'Drug library':'Thư viện thuốc')}</div>
      <h1><button className="card-name" disabled={loading} type="button" onClick={()=>lookUp()}>{en?'Drug lookup':'Tra cứu thuốc'}</button></h1>
      <button type="button" disabled={loading} className="art-button" aria-label={en?'Browse drugs':'Mở danh mục thuốc'} onClick={()=>lookUp()}><img className="card-art" src={bottle} alt=""/></button>
      <form className="library-search" role="search" onSubmit={e=>{e.preventDefault();if(!loading)lookUp(text.trim(),false,show&&cursor>=0?options[cursor]?.id??null:null)}}
        onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))focus(false)}}>
        <Search size={19}/>
        <input ref={searchRef} value={text} placeholder={en?'Search by name…':'Tìm tên thuốc…'} aria-label="Tìm thuốc" enterKeyHint="search" maxLength={200}
          role="combobox" aria-expanded={show} aria-controls={show?'drug-options':undefined} aria-autocomplete="list" autoCapitalize="off" autoComplete="off"
          aria-activedescendant={show&&cursor>=0?'hit-'+cursor:undefined} onFocus={()=>focus(true)}
          onChange={e=>{setText(e.target.value);focus(true)}} onKeyDown={keys}/>
        {text&&<button type="button" aria-label="Xóa tìm kiếm" onClick={()=>{setText('');searchRef.current.focus()}}><X size={17}/></button>}
        {show&&<div className="drug-hits" id="drug-options" role="listbox" aria-label="Tìm thuốc">
          {options.map(({id},i)=>{
            const r=current.book.records[id];
            return <button type="button" id={'hit-'+i} role="option" key={id} aria-selected={cursor===i}
              onPointerDown={e=>e.preventDefault()} onClick={()=>lookUp(text.trim(),false,id)}>
              <Pill size={17}/><span translate="no">{en?r.name:r.nameVi||r.name}</span></button>
          })}
          <button role="option" aria-selected="false" type="submit" onPointerDown={e=>e.preventDefault()}>{hits.length?(en?'All results':'Tất cả kết quả')+' ('+hits.length+')':(en?'No match · Open library':'Không tìm thấy · Mở thư viện')}</button>
        </div>}
      </form>
    </div>
    <div className="library-stats">
      <button disabled={loading} type="button" onClick={()=>lookUp()}><span><LibraryBig/></span><span>{en?'Monographs':'Chuyên luận'}<b>{loading?'…':current.book.records.length.toLocaleString(locale())}</b></span></button>
      <button disabled={loading} type="button" onClick={()=>lookUp('',true)}><span><Bookmark/></span><span>Đã đánh dấu<b>{loading?'…':current.saved.size}</b></span></button>
    </div>
  </section>
}
export function Home({lang,library,setLibrary,launch,history,restore,pins}){
  const en=lang==='en';
  return <div className="home-grid">
    <div className="home-cards">
      <DrugCard {...{lang,library,setLibrary}}/>
      <div className="small-cards">
        <a className="home-card sky" data-feature="crcl" href="#crcl">
          <span>{en?'Kidney function':'Chức năng thận'}</span><strong className="card-name">Tính CrCl</strong>
          <small>Cockcroft–Gault</small>
          <img className="card-art" src={kidney} alt=""/>
        </a>
        <a className="home-card apricot" data-feature="tdm" href="#tdm">
          <span>{en?'Drug levels':'Nồng độ thuốc'}</span><strong className="card-name">TDM thuốc</strong>
          <small>{en?'3 antibiotics':'3 kháng sinh'}</small>
          <img className="card-art" src={assay} alt=""/>
        </a>
      </div>
    </div>
    <QuickTools {...{pins,lang,launch}}/>
    {history.length>0&&<section className="recent-home">
      <div className="home-heading"><h2>{en?'Recent calculations':'Tính gần đây'}</h2><button onClick={()=>launch('history')}>{en?'See all':'Xem tất cả'}</button></div>
      <div className="recent-list">{history.slice(0,3).map(h=><button key={h.at} onClick={()=>restore(h)}>
        <Clock3 size={17}/><span><strong>{h.title}</strong><small>{h.hasExample?'Ví dụ · ':''}{h.subtitle}</small></span></button>)}</div>
    </section>}
  </div>
}
