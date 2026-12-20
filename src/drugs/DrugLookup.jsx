import {heading} from './titles.js';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft, Bookmark, BookOpen, ChevronRight, CircleAlert, FolderOpen, LoaderCircle, Search, SearchX, X} from 'lucide-react';
import {english} from '../i18n/translate.js';
import {demo} from './demo.js';
import {describe,fold,indexBook,search} from './catalog.js';
import {DownloadError} from './bundle.js';
import {openDefault} from './startup.js';

import {BookLabel} from './Reading.jsx';
import {Reader,Marked} from './Reader.jsx';
import {Library} from './Library.jsx';
import {ChunkStatus,useChunk,useMobile} from './useChunk.jsx';
import bottle from '../art/dispensary.svg';

// The DailyMed summaries use the same bilingual schema as the main library.
const sample={label:'Tra nhanh · DailyMed',sourceLanguage:'en',sample:true,assets:new Map(),warnings:[],
  records:demo.map(r=>({...r,groupVi:r.group,group:english(r.group),
    sections:r.sections.map(({title,text})=>({titleVi:title,textVi:text,title:english(title),text:english(text)}))}))};
const batch=60;
function initial(book=sample){
  return {book,index:indexBook(book.records),summary:describe(book.records),
    bilingual:book.coverage?!!(book.coverage.sections.done||book.coverage.pages.done):
      book.pages?.some(p=>p.textVi)||book.records.some(r=>r.sections.some(s=>s.textVi)),
    saved:new Set(),selected:null,query:'',full:!book.sample&&!book.scans&&!book.pages&&book.edition!=='monographs',onlySaved:false,limit:batch,reading:false};
}

export function useLibrary(library,setLibrary){
  const [progress,setProgress]=useState('Đang mở thư viện thuốc…');
  const loading=!library||!!library.code;
  useEffect(()=>{
    if(!loading)return;
    setProgress('Đang mở thư viện thuốc…');
    const controller=new AbortController();
    const {signal}=controller;
    openDefault(library?.code,setProgress,signal).then(book=>{
      if(!signal.aborted)setLibrary(initial(book||sample));
    }).catch(error=>{
      if(!signal.aborted)setLibrary({...initial(),loadError:error.message||'Không tải được sách.',
        retryCode:error instanceof DownloadError?library?.code:null});
    });
    return ()=>controller.abort();
  },[loading,library?.code]);
  return {loading,progress};
}

export function DrugLookup({englishUI,library,setLibrary,goToTdm}){
  const [modal,setModal]=useState(false);
  const {loading,progress}=useLibrary(library,setLibrary);
  if(loading)return <div className="panel rx-access" role="status">
    <div className="rx-busy"><LoaderCircle size={22}/>{progress}</div>
  </div>;
  const {book,previous}=library;
  const active=previous||library;
  const patch=fields=>setLibrary(prev=>({...prev,...fields}));
  function quick(){
    setModal(false);
    setLibrary({...initial(),previous:library,returnY:window.scrollY});
    requestAnimationFrame(()=>window.scrollTo(0,0));
  }
  function resume(){
    setLibrary(previous);
    requestAnimationFrame(()=>window.scrollTo(0,library.returnY));
  }
  return <>
    {library.loadError&&<div className="note" role="status">
      <CircleAlert size={16}/><span>Chưa mở được thư viện thuốc. Bạn vẫn có thể tra các tóm tắt DailyMed.</span>
      <button className="quiet" onClick={()=>setLibrary(library.retryCode?{code:library.retryCode}:null)}>Thử lại</button>
    </div>}
    {book.temporaryKey&&<p className="note"><CircleAlert size={16}/>Trình duyệt không lưu được kích hoạt. Lần sau hãy mở lại liên kết riêng.</p>}
    {previous&&<Lookup englishUI={englishUI} state={library} goToTdm={goToTdm} resume={resume} patch={patch}/>}
    {/* Preserve the open sections, filters and language during a quick lookup. */}
    <div hidden={!!previous}>
      <Lookup englishUI={englishUI} key={active.book.label} state={active} goToTdm={goToTdm}
        open={()=>setModal(true)} patch={patch}/>
    </div>
    {modal&&<Library book={book} onQuick={quick} onClose={()=>setModal(false)} onChange={value=>{
      setModal(false);
      if(value?.sessionTranslation){
        // Translation preserves record order, so keep bookmarks and the open entry.
        const bilingual=value.pages?.some(p=>p.textVi)||value.records.some(r=>r.sections.some(s=>s.textVi));
        patch({book:value,index:indexBook(value.records),bilingual});
        return;
      }
      setLibrary(value?initial(value):null);window.scrollTo(0,0);
    }}/>}
  </>
}
function secondary(record,result,query,englishUI) {
  if(result.section>=0){
    const sec=record.sections[result.section];
    const pos=result.at;
    if(pos===undefined)return result.original?sec.title:sec.titleVi||heading(sec.title);
    const text=result.original?sec.text:sec.textVi;
    const start=Math.max(0,pos-30);
    return (start?'…':'')+text.slice(start,pos+80);
  }
  if(result.rank===1||result.rank===4)return record.aliases.find(a=>fold(a).includes(fold(query.trim())))||record.aliases.join(' · ');
  return (!englishUI&&record.groupVi) || record.group || record.aliases[0] || record.source.split('/').pop();
}
function Lookup({englishUI,state,goToTdm,open,patch,resume}){
  const {book,index,summary,saved,selected,query,full,onlySaved,limit,reading}=state;
  const {records}=book;
  const mobile=useMobile('(max-width:820px)');
  const input=useRef(),list=useRef(),scroll=useRef(0);
  // Keep title matches usable while the optional full-text search loads.
  const content=useChunk(book,'records',full&&query.trim()?'all':null,180);
  const searchBody=full&&content.ready&&!!query.trim();
  const matches=useMemo(()=>search(index,query,searchBody,onlySaved?saved:null,englishUI),[index,query,searchBody,onlySaved,saved,englishUI]);
  const id=selected??matches[0]?.id;
  const record=records[id];
  const detail=useChunk(book,'records',mobile&&!reading?null:id,selected==null&&query?150:0);
  function filter(fields){
    patch({selected:null,reading:false,limit:batch,...fields});
    if(list.current)list.current.scrollTop=0;
  }
  function choose(target){
    if(!reading)scroll.current=window.scrollY;
    patch({selected:target,reading:true});
    if(mobile||window.scrollY>120)window.scrollTo(0,0);
  }
  function bookmark(){
    const next=new Set(saved);
    next.has(id)?next.delete(id):next.add(id);
    patch({saved:next,...(onlySaved&&!next.has(id)?{selected:null,reading:false}:{})});
  }
  const back=()=>{
    patch({reading:false});
    requestAnimationFrame(()=>window.scrollTo(0,scroll.current));
  };
  const libraryButton=resume?<button className="example" onClick={resume}><BookOpen size={17}/>Quay lại thư viện</button>:
    <button className="example" onClick={open}><FolderOpen size={18}/>Thư viện</button>;
  return <div className={'rx'+(reading?' rx-reading':'')}>
    <div className={"rx-intro feature-detail"+(resume?" rx-quick-intro":"")} data-feature="drugs">
      <div><h1 className="card-name">{englishUI?'Drug lookup':'Tra cứu thuốc'}</h1>
        <p><span><BookLabel text={book.label}/></span><span>{englishUI?describe(book.records,'en'):summary}</span></p>
      </div>
      <img className="card-art" src={bottle} alt=""/>
      <div className="rx-tools">
        {(!mobile||!reading)&&libraryButton}
      </div>
    </div>
    <div className="rx-grid">
      <div className="panel rx-catalog">
        <div className="rx-controls">
          <div className="rx-search"><Search size={18}/>
            <input ref={input} type="text" role="searchbox" aria-label="Tìm thuốc" autoComplete="off" autoCapitalize="off" spellCheck="false"
              placeholder={full?'Tìm trong thư viện…':'Tên thuốc, biệt dược, nhóm…'} value={query} maxLength={200}
              onChange={e=>filter({query:e.target.value})}
              onKeyDown={e=>{
                if(e.key==='Enter'&&matches.length){input.current.blur();choose(matches[0].id)}
                if(e.key==='Escape')filter({query:''});
              }}/>
            {query&&<button aria-label="Xóa tìm kiếm" onClick={()=>{filter({query:''});input.current.focus()}}><X size={16}/></button>}
          </div>
          <div className="flex-between">
            <label><input type="checkbox" checked={full} onChange={e=>filter({full:e.target.checked})}/>Tìm cả nội dung</label>
            <button aria-pressed={onlySaved} onClick={()=>filter({onlySaved:!onlySaved})}>
              <Bookmark size={15} fill={onlySaved?'currentColor':'none'}/>Đã đánh dấu{saved.size?' ('+saved.size+')':''}</button>
          </div>
        </div>
        {!content.ready?<div className="rx-count"><ChunkStatus load={content}>Đang tìm trong chuyên luận…</ChunkStatus></div>:
          (onlySaved||query)&&<div className="rx-count" role="status">{matches.length.toLocaleString(englishUI?'en':'vi')} kết quả</div>}
        <div className="rx-list" ref={list}>
          {matches.slice(0,limit).map(item=>{
            const r=records[item.id];
            return <button className="rx-row" key={item.id} aria-current={id===item.id?'true':undefined} onClick={()=>choose(item.id)}>
              <span><strong><Marked text={englishUI?r.name:r.nameVi||r.name} query={query}/></strong>
                <small lang={item.section<0?undefined:item.original?book.sourceLanguage:'vi'}><Marked text={secondary(r,item,query,englishUI)} query={query}/></small></span>
              {saved.has(item.id)?<Bookmark size={15} fill="currentColor"/>:<ChevronRight size={17}/>}
            </button>
          })}
          {matches.length>limit&&<button className="quiet rx-more" onClick={()=>patch({limit:limit+batch})}>Xem thêm {Math.min(batch,matches.length-limit)} mục</button>}
          {content.ready&&!matches.length&&<div className="rx-empty"><SearchX size={26}/>
            {(book.scans||book.pages||book.edition==='monographs')&&query&&!onlySaved&&book.warnings.filter(w=>!/(OCR|dịch máy|Mô hình dịch)/i.test(w)&&fold(w).includes(fold(query.trim()))).map((w,i)=><div key={i} className="note"><BookLabel text={w}/></div>)}
            <p>{onlySaved&&!saved.size?'Chưa có mục nào được đánh dấu.':'Không tìm thấy kết quả phù hợp.'}</p>
            <button className="quiet" onClick={()=>filter({query:'',onlySaved:false})}>Xem tất cả</button></div>}
        </div>
      </div>
      {mobile&&!reading?null:!detail.ready?<div className="panel rx-reader">
        {mobile&&<div className="rx-reader-tools">
          <button className="quiet rx-back" onClick={back}><ArrowLeft size={17}/>Danh sách</button>{libraryButton}
        </div>}
        <ChunkStatus load={detail}>Đang mở {englishUI?record.name:record.nameVi||record.name}…</ChunkStatus>
      </div>:record?<Reader key={id+'-'+query} match={matches.find(m=>m.id===id)} bilingual={state.bilingual}
        preferOriginal={englishUI}
        mobileTool={mobile&&libraryButton}
        {...{record,id,book,query,choose,back,goToTdm}} saved={saved.has(id)} onSave={bookmark}/>:
        <div className="panel rx-placeholder"><BookOpen size={33}/><p>Chọn một kết quả để đọc chi tiết.</p></div>}
    </div>
  </div>
}
