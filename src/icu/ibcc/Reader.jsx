import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,BookOpen,BookOpenText,ChevronDown,ChevronLeft,ChevronRight,ExternalLink,FileText,LibraryBig,Search,X} from 'lucide-react';
import {language} from '../../i18n/locale.js';
import {isAndroidAsset} from '../../open-evidence.js';
import {chapterCount,findInChapter,groups,locateSection,readChapter,relatedTitle,relatedTopic,scanChapters,searchIBCC,sourceUrl,topicCount} from './library.js';
import './reader.css';

const label=(vi,en)=>language==='en'?en:vi;
function Source({chapter='toc',anchor,children}){
  return <a className="ib-source" href={sourceUrl(chapter,anchor)} target={isAndroidAsset(location)?'_self':'_blank'}
    rel="noopener noreferrer">{children}<ExternalLink size={14}/></a>;
}

export function IBCCLink({onOpen,hits}){
  const result=hits?.[0];
  return <button className="shortcut shortcut-ibcc" type="button" onClick={onOpen}>
    <span className="tile"><BookOpenText size={21}/></span>
    <span>{label('Tra cứu IBCC','IBCC reference')}<small translate="no">{result?
      (result.title||result.topic.title):label('Hồi sức tích cực · '+topicCount+' mục tiếng Việt','Critical care · '+topicCount+' topics in Vietnamese')}</small></span>
    <ChevronRight size={19}/>
  </button>;
}
function SearchBox({value,onChange,placeholder}){
  return <div className="drawer-search">
    <Search size={19}/>
    <input type="search" aria-label={placeholder} placeholder={placeholder} autoComplete="off" value={value} onChange={e=>onChange(e.target.value)}/>
  </div>;
}
const load=key=>readChapter(key,document.getElementById('ibcc-'+key)?.textContent);
function Directory({query,setQuery,group,setGroup,open}){
  const topics=useMemo(()=>searchIBCC(query,group),[query,group]);
  const [full,setFull]=useState(false);
  const [scan,setScan]=useState(null);
  const results=full?(scan?.results||[]):topics;
  const pending=full&&(!scan||scan.done<scan.total);
  useEffect(()=>{
    setScan(null);
    if(!full)return;
    const controller=new AbortController();
    scanChapters(query,group,load,controller.signal,setScan);
    return ()=>controller.abort();
  },[full,query,group]);
  const [limit,setLimit]=useState(40);
  const browsing=!query.trim()&&!group;
  return <div className="ib-directory">
    <div className="ib-intro">
      <h3>Internet Book of Critical Care</h3>
      <p>Josh Farkas · EMCrit · © Farkas Medical LLC</p>
      <p translate="no">{label(chapterCount+' trang nguồn · '+topicCount+' mục tra cứu',chapterCount+' source pages · '+topicCount+' topics')}</p>
      <p className="ib-warning">{label('Bản dịch máy chưa được thẩm định lâm sàng. Chỉ dùng để học.','Unreviewed machine translation for study only.')}</p>
    </div>
    <div className="ib-filters">
      <SearchBox value={query} onChange={s=>{setFull(false);setQuery(s);setLimit(40)}} placeholder={label('Tìm bệnh, thuốc, viết tắt…','Topics, drugs, abbreviations…')}/>
      {!browsing&&<div className="ib-choice">
        <select aria-label={label('Chuyên khoa','Specialty')} value={group} onChange={e=>{setFull(false);setGroup(e.target.value);setLimit(40)}}>
          <option value="">{label('Tất cả chuyên khoa','All specialties')}</option>
          {groups.map(g=><option translate="no" key={g}>{g}</option>)}
        </select><ChevronDown size={17}/>
      </div>}
    </div>
    {!!query.trim()&&<div className="ib-switch">
      <button type="button" aria-pressed={!full} onClick={()=>setFull(false)}>{label('Chủ đề','Topics')}</button>
      <button type="button" aria-pressed={full} onClick={()=>{setLimit(40);setFull(true)}}>{label('Tìm toàn văn','Full text')}</button>
    </div>}
    {browsing?<div className="ib-groups">
      {groups.map(g=><button key={g} type="button" onClick={()=>setGroup(g)}>
        <span translate="no">{g}</span><small>{results.filter(x=>x.topic.group===g).length}</small><ChevronRight size={17}/>
      </button>)}
    </div>:<>
      <div className="ib-caption"><span role="status">{pending?label('Đang tìm… ','Searching… ')+(scan?scan.done+'/'+scan.total:''):results.length+' '+label('kết quả','results')}</span>
        <button type="button" onClick={()=>{setFull(false);setGroup('');setQuery('')}}>{label('Xem mục lục','View contents')}</button>
      </div>
      <div className="ib-results">
        {full&&scan?.failed>0&&<p role="alert">{label('Số chương không mở được','Unavailable chapters')} · {scan.failed}</p>}
        {results.slice(0,limit).map(({topic,anchor,title,en,excerpt,matches,resume})=><button type="button" key={topic.id+'-'+anchor}
          data-topic={topic.id} onClick={()=>open(topic,anchor,resume)}>
          <span translate="no">
            <small>{topic.group}{topic.sub&&' · '+topic.sub}</small>
            <strong>{excerpt&&title&&title!==topic.title?topic.title+' · '+title:title||topic.title}</strong>
            {excerpt?<span>{matches} {label('đoạn phù hợp','matching passages')} · {excerpt}</span>:
              <span>{title?topic.en+' · '+en:topic.en}</span>}
          </span><ChevronRight size={17}/>
        </button>)}
        {results.length>limit&&<button className="ib-more" type="button" onClick={()=>setLimit(n=>n+40)}>{label('Xem thêm','Show more')} <ChevronDown size={17}/></button>}
        {!pending&&!results.length&&<p>{label('Không có kết quả. Thử tên tiếng Anh hoặc chữ viết tắt.','No matches. Try another name or abbreviation.')}</p>}
      </div>
    </>}
    <p className="ib-credit">
      <Source>{label('Mục lục gốc','Source contents')}</Source>
    </p>
  </div>;
}

function Section({chapter,section,go,index,count,focusRow,follow}){
  const {title,en,anchor,rows,figure}=section;
  return <section className="ib-section">
    <p className="ib-index">{label('Phần','Section')} {index+1} / {count}</p>
    <h3 translate="no">{title}</h3>
    {title!==en&&<p className="ib-en" lang="en" translate="no">{en}</p>}
    <Source chapter={chapter} anchor={anchor}>{figure?label('Xem hình và bản gốc','Figures and original text'):label('Đối chiếu phần này','Check this section')}</Source>
    <div className="ib-prose" lang="vi">
      {rows.map(({kind,text,depth,original,links,compare,caution},i)=>{
        const Tag=kind==='s'?'h4':'p';
        return <div key={i} data-row={i} className={focusRow===i?'ib-highlight':''}>
          {caution&&<p className="ib-warning" translate="no"><strong>Lưu ý về nguồn. </strong>{caution}</p>}
          <Tag className={kind==='li'?'ib-bullet':''} style={{'--depth':Math.min(depth||0,4)}} translate="no">
            {original&&<small className="ib-flag">Gốc · cần đối chiếu</small>}
            {chapter==='drugs'&&links?.length?
              <button className="ib-related" type="button" translate="no" onClick={()=>follow(...links[0],i)}>{text}<ChevronRight size={15}/></button>:text}
          </Tag>
          {compare&&<details className="ib-compare">
            <summary>{label('Đối chiếu câu gốc','Compare with the original')}</summary>
            <p translate="no" lang="en">{compare}</p>
          </details>}
          {chapter!=='drugs'&&links?.map(([key,id])=>
            <button key={key+'#'+id} type="button" translate="no" className="ib-related" onClick={()=>follow(key,id,i)}>
              <BookOpen size={14}/>{relatedTitle(key,id)}<ChevronRight size={14}/>
            </button>)}
        </div>;
      })}
    </div>
    <div className="ib-pages">
      <button type="button" disabled={index===0} onClick={()=>go(index-1)}><ChevronLeft size={17}/>{label('Phần trước','Previous')}</button>
      <button type="button" disabled={index+1===count} onClick={()=>go(index+1)}>{label('Phần sau','Next')}<ChevronRight size={17}/></button>
    </div>
  </section>;
}

function Chapter({topic,anchor,scroll,navigate,resume}){
  const {chapter}=topic;
  const [book,setBook]=useState(null);
  const [pos,setPos]=useState({section:0,row:-1});
  const [query,setQuery]=useState('');
  const [error,setError]=useState(false);
  const panel=useRef(null);
  useEffect(()=>{
    let active=true;
    load(chapter).then(data=>{
      if(!active)return;
      const section=locateSection(data.sections,anchor);
      if(section<0)throw Error('Invalid anchor');
      setPos(resume||{section,row:anchor?data.sections[section].rows.findIndex(r=>r.anchor===anchor):-1});
      setBook(data);
    }).catch(()=>{if(active)setError(true)});
    return ()=>{active=false};
  },[chapter,anchor,resume]);
  const hits=useMemo(()=>book&&findInChapter(book.sections,query),[book,query]);
  function go(section,row=-1){
    setQuery('');setPos({section,row,scroll:true});
  }
  function follow(key,id,row){
    if(key===chapter){
      const section=locateSection(book.sections,id);
      if(section>=0)go(section,id?book.sections[section].rows.findIndex(r=>r.anchor===id):-1);
    }else{
      navigate(relatedTopic(key,id),id,{section:pos.section,row});
    }
  }
  useLayoutEffect(()=>{
    if(!book)return;
    const selected=pos.row>=0?panel.current.querySelector('[data-row="'+pos.row+'"]'):null;
    if(pos.scroll||selected){
      const target=selected||panel.current;
      const box=scroll.current;
      box.scrollTop+=target.getBoundingClientRect().top-box.getBoundingClientRect().top-
        box.querySelector('.ib-reader-tools').offsetHeight-12;
    }
  },[book,pos,scroll]);
  return <article className="ib-chapter">
    <div className="ib-chapter-top">
      <p translate="no">{topic.group}{topic.sub&&' · '+topic.sub}</p>
      <h2 translate="no">{topic.title}</h2>
      <p className="ib-en" translate="no" lang="en">{topic.en}</p>
      <div className="ib-notes" lang="vi">
        <h3 translate="no"><BookOpen size={17}/>Ghi nhớ nhanh</h3>
        {topic.points.map(s=><p translate="no" key={s}>{s}</p>)}
      </div>
      <p className="ib-credit">Josh Farkas · EMCrit {book&&'· '+book.date}{' '}
        <Source chapter={chapter} anchor={anchor}>{label('Bản gốc','Original article')}</Source>
      </p>
      <p className="ib-warning">{label('Bản dịch máy chưa thẩm định. Kiểm tra tên thuốc, liều, đơn vị, dấu so sánh và chống chỉ định trong bản gốc. Chỉ dùng để học.',
        'Unreviewed machine translation for study only. Verify drug names, doses, units, comparisons and contraindications in the original.')}</p>
    </div>
    {error?<p role="alert">{label('Không mở được chương. Hãy tải lại ứng dụng hoặc xem bản gốc.','Chapter unavailable. Reload or open the original.')}</p>:
      !book?<p role="status">{label('Đang mở chương…','Opening chapter…')}</p>:<>
      <div className="ib-reader-tools">
        <div className="ib-choice"><FileText size={17}/>
          <select aria-label={label('Chọn phần trong chương','Section in chapter')} value={pos.section} onChange={e=>go(+e.target.value)}>
            {book.sections.map((s,i)=><option translate="no" key={i} value={i}>{i+1}. {s.title}</option>)}
          </select><ChevronDown size={16}/>
        </div>
        <SearchBox value={query} onChange={s=>{setQuery(s);scroll.current.scrollTop=panel.current.offsetTop-scroll.current.querySelector('.ib-reader-tools').offsetHeight}}
          placeholder={label('Tìm trong chương','Search chapter')}/>
      </div>
      <div ref={panel}>
        {query.trim()?<div className="ib-results">
          <div className="ib-caption"><span role="status">{hits.length} {label('kết quả','results')}</span>
            <button type="button" onClick={()=>go(pos.section,pos.row)}>{label('Đọc tiếp','Resume')}</button>
          </div>
          {hits.map(h=><button type="button" key={h.section+':'+h.row} onClick={()=>go(h.section,h.row)}>
            <span translate="no"><small>{book.sections[h.section].title}</small>{h.text}</span><ChevronRight size={16}/>
          </button>)}
        </div>:<Section chapter={chapter} section={book.sections[pos.section]} index={pos.section} focusRow={pos.row} follow={follow} count={book.sections.length} go={go}/>}
      </div>
    </>}
  </article>;
}

export function Reader({initialQuery,onExit,onClose,backRef}){
  const [query,setQuery]=useState(initialQuery);
  const [group,setGroup]=useState('');
  const [current,setCurrent]=useState(null);
  function navigate(topic,anchor,resume){
    setCurrent({topic,anchor,previous:{...current,resume}});
  }
  const scroll=useRef(null),top=useRef(null),previous=useRef(0);
  function back(){
    if(current)setCurrent(current.previous||null);
    else if(group){setGroup('');previous.current=0}
    else onExit();
  }
  useLayoutEffect(()=>{backRef.current=back;return ()=>{backRef.current=null}});
  useLayoutEffect(()=>{
    scroll.current.scrollTop=current?0:previous.current;
    top.current.focus({preventScroll:true});
  },[current,group]);
  return <div className="drawer-in ib-reader">
    <div className="drawer-top">
      <button type="button" className="icon-btn" onClick={back} aria-label={label('Quay lại','Back')}><ArrowLeft size={21}/></button>
      <h2 id="drawer-title" ref={top} tabIndex="-1"><LibraryBig size={19}/><span>{label('Tra cứu IBCC','IBCC reference')}
        {current&&<small>{label('Bản dịch máy · Chỉ dùng để học','Machine translation · Study only')}</small>}</span></h2>
      <button type="button" className="icon-btn" onClick={onClose} aria-label={label('Đóng sổ tay','Close ICU guide')}><X size={21}/></button>
    </div>
    <div ref={scroll} className="drawer-content ib-scroll">
      <div hidden={!!current}>
        <Directory {...{group,query,setQuery}} setGroup={g=>{previous.current=0;setGroup(g)}} open={(topic,anchor,resume)=>{
          previous.current=scroll.current.scrollTop;setCurrent({topic,anchor,resume});
        }}/>
      </div>
      {current&&<Chapter key={current.topic.chapter} {...current} navigate={navigate} scroll={scroll}/>}
    </div>
  </div>;
}
