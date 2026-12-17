import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft,ArrowRight,BookOpen,ChevronLeft,ChevronRight,Search,X} from 'lucide-react';
import {sourceLabel} from './titles.js';
import {fold,indexPassage,matchPassage} from './catalog.js';
import {Content,Marked,ReadingLanguage} from './Reading.jsx';
import {ChunkStatus,useChunk,useMobile} from './useChunk.jsx';
import './text-pages.css';

const batch=60;
// Keep the search index separate from the data stored or exported by the reader.
// Build it in short batches on the first search and release it with the book.
const index=new WeakMap();
function find(page,needle){
  if(!index.has(page))index.set(page,indexPassage(page));
  const match=matchPassage(index.get(page),needle);
  return match&&{page,...match};
}
function useMatches(pages,kind,query){
  const candidates=useMemo(()=>pages.filter(p=>!kind||p.kind===kind),[pages,kind]);
  const [found,setFound]=useState(null);
  const needle=fold(query.trim());
  useEffect(()=>{
    if(!needle||!candidates.length)return;
    // Prefer matches in either title, preserving page order within each set.
    const titles=[],body=[];
    let position=0;
    function scan(){
      const deadline=performance.now()+8;
      do{
        const match=find(candidates[position++],needle);
        if(match)(match.at===undefined?titles:body).push(match);
      }while(position<candidates.length&&performance.now()<deadline);
      if(position<candidates.length)timer=setTimeout(scan,0);
      else setFound({needle,candidates,rows:titles.concat(body)});
    }
    let timer=setTimeout(scan,140);
    return ()=>clearTimeout(timer);
  },[candidates,needle]);
  const all=useMemo(()=>candidates.map(page=>({page})),[candidates]);
  if(!needle||!candidates.length)return all;
  return found?.needle===needle&&found.candidates===candidates?found.rows:null;
}

const refLabel=page=>page.printed?'Trang in '+page.printed:'Trang thứ '+page.number;

function PageText({page,pages,query,open,language,match,bilingual,preferOriginal,onLanguage}){
  const {number,printed,title,kind,duplicateOf}=page;
  const available=!!page.textVi;
  const original=available&&preferOriginal;
  const translated=available&&!original;
  const text=translated?page.textVi:page.text;
  const label=original?title:page.titleVi||title||refLabel(page);
  function adjacent(step){
    let i=number-1+step;
    while(pages[i]?.duplicateOf)i+=step;
    return pages[i];
  }
  const prev=adjacent(-1),next=adjacent(1);
  const before=prev?.printed,after=next?.printed;
  const gap=printed&&before&&printed>before+1?[before+1,printed-1]:
    printed&&after&&after>printed+1?[printed+1,after-1]:null;
  const repeats=!duplicateOf&&next&&next.number>number+1;
  return <div className="tp-reader">
    <div className="tp-scroll" key={number} tabIndex={0} role="region" aria-label="Văn bản trang sách">
      <p className="tp-citation">{kind} · Trang thứ {number}/{pages.length}{sourceLabel(language)&&' · '+sourceLabel(language)}</p>
      <h3><Marked text={label} query={query}/></h3>
      <ReadingLanguage {...{available,original,language,match,query,text}} title={label} onChange={onLanguage} localized={bilingual||page.titleVi}/>
      {(gap||duplicateOf||repeats)&&<div className="tp-caution">
        {gap&&<p>Thiếu trang in {gap[0]}{gap[1]!==gap[0]?'–'+gap[1]:''} trong tài liệu.</p>}
        {duplicateOf&&<p>Trang này lặp lại trang thứ {duplicateOf} trong bộ tài liệu.</p>}
        {repeats&&<p>Khi chuyển trang, ứng dụng sẽ bỏ qua {next.number-number-1} trang lặp.</p>}
      </div>}
      {text.trim()?<div lang={translated?'vi':language} className="tp-body"><Content text={text} query={query}/></div>:
        <p>Không có văn bản đọc được ở trang này.</p>}
    </div>
    <div className="tp-nav">
      <button disabled={!prev} onClick={()=>open(prev)} aria-label="Trang trước"><ChevronLeft size={19}/>Trước</button>
      <strong aria-live="polite">{refLabel(page)}</strong>
      <button disabled={!next} onClick={()=>open(next)} aria-label="Trang sau">Sau<ChevronRight size={19}/></button>
    </div>
  </div>;
}

export function TextPages({book,bilingual,preferOriginal,onLanguage,start=0,onClose}){
  const {pages}=book;
  const [number,setNumber]=useState(start);
  const [query,setQuery]=useState(''),[kind,setKind]=useState('');
  const [jump,setJump]=useState(''),[problem,setProblem]=useState('');
  const [limit,setLimit]=useState(batch);
  const dialog=useRef(),list=useRef(),search=useRef();
  const kinds=useMemo(()=>[...new Set(pages.map(p=>p.kind))],[pages]);
  const mobile=useMobile('(max-width:760px)');
  const content=useChunk(book,'pages',query.trim()?'all':null,180);
  const results=useMatches(pages,kind,content.ready?query:'');
  const matches=content.ready?results:null;
  const page=pages[number-1]||(!mobile&&matches?.[0]?.page);
  const detail=useChunk(book,'pages',page?page.number-1:null);
  useLayoutEffect(()=>{
    const el=dialog.current;
    el.showModal();
    document.body.classList.add('no-scroll');
    return ()=>{el.close();document.body.classList.remove('no-scroll')};
  },[]);
  function filter(nextKind,nextQuery){
    setNumber(0);setKind(nextKind);setQuery(nextQuery);setLimit(batch);setProblem('');
    list.current.scrollTop=0;
  }
  function open(target){
    setProblem('');
    setNumber(target.number);
    if(matchMedia('(max-width:760px)').matches)document.activeElement?.blur();
  }
  function go(event){
    event.preventDefault();
    const value=Number(jump);
    if(!/^\d+$/.test(jump.trim())||value<1)return setProblem('Nhập số trang in lớn hơn 0.');
    const target=pages.find(p=>p.printed===value&&!p.duplicateOf);
    if(!target){
      const left=pages.some(p=>p.printed&&p.printed<value);
      const right=pages.some(p=>p.printed>value);
      return setProblem(left&&right?'Thiếu trang in '+value+' trong tài liệu.':'Không tìm thấy trang in '+value+'.');
    }
    open(target);setJump('');
  }
  return createPortal(<dialog ref={dialog} className={'tp-dialog'+(number?' tp-reading':'')} aria-labelledby="tp-title"
    onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
    <div className="tp-shell">
      <div className="tp-top">
        <h2 id="tp-title"><BookOpen size={21}/>Tra theo trang</h2>
        {number>0&&<button className="tp-back" onClick={()=>setNumber(0)}><ArrowLeft size={19}/>Tìm trang</button>}
        <button aria-label="Đóng trình đọc" onClick={onClose}><X size={22}/></button>
      </div>
      <div className="tp-work">
        <div className="tp-index">
          <div className="tp-filters">
            <form onSubmit={go}>
              <input inputMode="numeric" aria-label="Số trang in" placeholder="Số trang in" value={jump} maxLength={6}
                onChange={e=>{setProblem('');setJump(e.target.value)}}/>
              <button type="submit">Đến trang<ArrowRight size={16}/></button>
            </form>
            {!!problem&&<p className="tp-problem" role="alert">{problem}</p>}
            <select aria-label="Phần sách" value={kind} onChange={e=>filter(e.target.value,query)}>
              <option value="">Tất cả các phần</option>
              {kinds.map(k=><option key={k} value={k}>{k}</option>)}
            </select>
            <label><Search size={18}/>
              <input ref={search} type="search" aria-label="Tìm trang" placeholder="Tìm tiêu đề, nội dung…" value={query}
                autoComplete="off" maxLength={180} onChange={e=>filter(kind,e.target.value)}
                onKeyDown={e=>{if(e.key==='Enter'&&matches?.length&&!e.nativeEvent.isComposing)open(matches[0].page)}}/>
            </label>
            <div className="tp-count">
              {content.ready?<span role="status">{matches?matches.length.toLocaleString('vi')+' trang':'Đang tìm trong sách…'}</span>:
                <ChunkStatus load={content}>Đang tìm trong sách…</ChunkStatus>}
              {(query||kind)&&<button onClick={()=>{filter('','');search.current.focus()}}>Xóa bộ lọc</button>}
            </div>
          </div>
          <div className="tp-list" ref={list}>
            {matches?.slice(0,limit).map(({page:item,at,original})=>{
              const from=Math.max(0,(at??0)-22);
              const text=original?item.text:item.textVi;
              return <button className="tp-item" key={item.number} onClick={()=>open(item)}
                aria-current={page===item?'page':undefined}>
                <small>{refLabel(item)} · {item.kind}{item.duplicateOf?' · Trang lặp':''}</small>
                <strong><Marked text={original?item.title:item.titleVi||item.title||refLabel(item)} query={query}/></strong>
                {at!==undefined&&<span lang={original?book.sourceLanguage:'vi'}>{from?'…':''}<Marked text={text.slice(from,at+85)} query={query}/></span>}
              </button>;
            })}
            {matches?.length>limit&&<button className="tp-more" onClick={()=>setLimit(n=>n+batch)}>Xem thêm {Math.min(batch,matches.length-limit)} trang</button>}
            {matches?.length===0&&<p>Không có trang phù hợp. Thử từ khóa ngắn hơn hoặc chọn phần khác.</p>}
          </div>
        </div>
        {!detail.ready?<div className="tp-reader"><div className="tp-scroll">
          <ChunkStatus load={detail}>Đang mở trang…</ChunkStatus>
        </div></div>:page?<PageText key={query} {...{page,pages,query,open,bilingual,preferOriginal,onLanguage}} language={book.sourceLanguage}
          match={query&&matches?.find(m=>m.page===page)}/>:
          <div className="tp-empty"><BookOpen size={30}/><p>Chọn một trang để đọc.</p></div>}
      </div>
    </div>
  </dialog>,document.body);
}
