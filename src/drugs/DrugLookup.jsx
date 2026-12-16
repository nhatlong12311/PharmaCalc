import {heading} from './titles.js';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Bookmark, BookOpen, ChevronRight, CircleAlert, FolderOpen, Search, SearchX, X} from 'lucide-react';
import {demo} from './demo.js';
import {describe,fold,indexBook,search,readBook} from './catalog.js';
import {readLibrary} from './storage.js';
import {Reader,Marked} from './Reader.jsx';
import {TextPages} from './TextPages.jsx';
import {Library} from './Library.jsx';

const sample={label:'Dữ liệu mẫu',sample:true,records:demo,assets:new Map(),warnings:[]};
const batch=60;
function initial(book=sample){
  return {book,index:indexBook(book.records),summary:describe(book.records),
    saved:new Set(),selected:null,query:'',full:!book.sample&&!book.scans&&!book.pages,onlySaved:false,limit:batch,reading:false};
}

async function openLibrary(){
  const embedded=document.getElementById('private-drugs');
  if(embedded||window.PHARMA_PRIVATE===true){
    const response=embedded?null:await fetch('./reference.json',{cache:'no-store'});
    if(response&&!response.ok)throw Error();
    const data=readBook(embedded?embedded.textContent:await response.text());
    return {...data,assets:new Map(),embedded:true};
  }
  return readLibrary();
}

export function DrugLookup({library,setLibrary,goToTdm}){
  const [loadError,setLoadError]=useState(false);
  const [modal,setModal]=useState(false);
  const [openPage,setPage]=useState(null);
  useEffect(()=>{
    let active=true;
    if(!library)openLibrary().then(book=>{
      if(active)setLibrary(initial(book));
    }).catch(()=>{
      if(active){setLoadError(true);setLibrary(initial())}
    });
    return ()=>{active=false};
  },[!!library]);
  if(!library)return <p role="status">Đang mở thư viện và lập chỉ mục thuốc…</p>;
  if(loadError&&(window.PHARMA_PRIVATE||document.getElementById('private-drugs')))return <div className="note error" role="alert">
    <CircleAlert size={16}/>Không tải được thư viện riêng. <button onClick={()=>location.reload()}>Thử lại</button>
  </div>;
  const {book}=library;
  return <>
    {openPage!==null&&book.pages&&<TextPages book={book} start={openPage} onClose={()=>setPage(null)}/>}
    <Lookup showPage={setPage} key={book.label} state={library} goToTdm={goToTdm} open={()=>setModal(true)}
      patch={fields=>setLibrary(prev=>({...prev,...fields}))}/>
    {loadError&&<p className="note"><CircleAlert size={16}/>Không truy cập được nơi lưu sách. Bạn vẫn có thể nhập tệp cho phiên này.</p>}
    {modal&&<Library book={book} onClose={()=>setModal(false)} onChange={value=>{
      setLibrary(initial(value||sample));setLoadError(false);setModal(false);window.scrollTo(0,0);
    }}/>}
  </>
}
function secondary(record,result,query) {
  if(result.section>=0){
    const sec=record.sections[result.section];
    const pos=fold(sec.text).indexOf(fold(query.trim()));
    if(pos<0)return heading(sec.title);
    const start=Math.max(0,pos-30);
    return (start?'…':'')+sec.text.slice(start,pos+80);
  }
  if(result.rank===1||result.rank===4)return record.aliases.find(a=>fold(a).includes(fold(query.trim())))||record.aliases.join(' · ');
  return record.group || record.aliases[0] || record.source.split('/').pop();
}
function Lookup({state,goToTdm,open,patch,showPage}){
  const {book,index,summary,saved,selected,query,full,onlySaved,limit,reading}=state;
  const {records}=book;
  const [mobile,setMobile]=useState(()=>matchMedia('(max-width:820px)').matches);
  useEffect(()=>{
    const mq=matchMedia('(max-width:820px)');
    const resize=()=>setMobile(mq.matches);
    mq.addEventListener('change',resize);
    return ()=>mq.removeEventListener('change',resize);
  },[]);
  const input=useRef(),list=useRef(),scroll=useRef(0);
  const matches=useMemo(()=>search(index,query,full,onlySaved?saved:null),[index,query,full,onlySaved,saved]);
  const id=selected??matches[0]?.id;
  const record=records[id];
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
  return <div className={'rx'+(reading?' rx-reading':'')}>
    <div className={"rx-intro"+(book.pages?" rx-text-edition":"")}>
      <div><h1>Tra cứu thuốc</h1>
        <p><span>{book.label}</span><span>{summary}</span></p>
      </div>
      <div className="rx-tools">
        {book.pages&&<button className="example" onClick={()=>showPage(0)}><BookOpen size={18}/>Tra theo trang</button>}
        <button className="example" onClick={open}><FolderOpen size={18}/>Thư viện</button>
      </div>
    </div>
    <div className="rx-grid">
      <div className="panel rx-catalog">
        <div className="rx-controls">
          <div className="rx-search"><Search size={18}/>
            <input ref={input} type="text" role="searchbox" aria-label="Tìm thuốc" autoComplete="off" autoCapitalize="off" spellCheck="false"
              placeholder={full?'Tìm trong sách…':'Tên thuốc, biệt dược, nhóm…'} value={query} maxLength={200}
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
        {(onlySaved||query)&&<div className="rx-count" role="status">{matches.length.toLocaleString('vi')} kết quả</div>}
        <div className="rx-list" ref={list}>
          {matches.slice(0,limit).map(item=>{
            const r=records[item.id];
            return <button className="rx-row" key={item.id} aria-current={id===item.id?'true':undefined} onClick={()=>choose(item.id)}>
              <span><strong><Marked text={r.name} query={query}/></strong>
                <small><Marked text={secondary(r,item,query)} query={query}/></small></span>
              {saved.has(item.id)?<Bookmark size={15} fill="currentColor"/>:<ChevronRight size={17}/>}
            </button>
          })}
          {matches.length>limit&&<button className="quiet rx-more" onClick={()=>patch({limit:limit+batch})}>Xem thêm {Math.min(batch,matches.length-limit)} mục</button>}
          {!matches.length&&<div className="rx-empty"><SearchX size={26}/>
            {(book.scans||book.pages)&&query&&!onlySaved&&book.warnings.filter(w=>fold(w).includes(fold(query.trim()))).map((w,i)=><div key={i} className="note">{w}</div>)}
            <p>{onlySaved&&!saved.size?'Chưa có mục nào được đánh dấu.':'Không tìm thấy kết quả phù hợp.'}</p>
            <button className="quiet" onClick={()=>filter({query:'',onlySaved:false})}>Xem tất cả</button></div>}
        </div>
      </div>
      {mobile&&!reading?null:record?<Reader key={id} hit={matches.find(m=>m.id===id)?.section} {...{record,id,book,query,choose,back,goToTdm,showPage}} saved={saved.has(id)} onSave={bookmark}/>:
        <div className="panel rx-placeholder"><BookOpen size={33}/><p>Chọn một kết quả để đọc chi tiết.</p></div>}
    </div>
  </div>
}
