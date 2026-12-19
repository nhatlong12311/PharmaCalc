import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,BookOpen,BookOpenText,ChevronDown,ChevronRight,ExternalLink,FileText,LibraryBig,Search,X} from 'lucide-react';
import {language} from '../../i18n/locale.js';
import {isAndroidAsset} from '../../open-evidence.js';
import {chapterCount,findInChapter,groups,locateSection,readChapter,relatedTitle,relatedTopic,scanChapters,searchIBCC,sourceUrl,topicCount,topicById,sectionCount} from './library.js';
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
            <small>{topic.group}{topic.sub&&' · '+topic.sub} · {sectionCount(topic.chapter)} {label('phần','sections')}</small>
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

const android=isAndroidAsset(location);
function ResourceLink({href,children}){
  if(!href.startsWith('https://'))return null;
  return <a href={href} rel="noopener noreferrer" referrerPolicy="no-referrer" target={android?'_self':'_blank'}>{children}<ExternalLink size={12}/></a>;
}
function Media({item,section}){
  const [shown,setShown]=useState(false),[failed,setFailed]=useState(false);
  const {kind,url,number,alt,width,height}=item;
  const name=({
    image:label('Hình','Figure'),video:'Video',audio:'Audio',sheet:label('Bảng tính','Spreadsheet')
  })[kind]+' '+number;
  const inline=!android&&kind==='image';
  return <figure className="ib-figure">
    <figcaption>
      {inline&&<button type="button" aria-expanded={shown} onClick={()=>{setFailed(false);setShown(!shown)}}>
        {shown?label('Ẩn hình','Hide figure'):label('Xem hình','Show figure')} {number}
      </button>}
      <ResourceLink href={url}>{inline?label('Mở ảnh gốc','Open image'):name}</ResourceLink>
      <small>{label('Cần mạng','Online')}</small>
    </figcaption>
    {shown&&(failed?<p role="status">{label('Không tải được ảnh. Xem bản gốc của phần này.','Image unavailable. See the original section.')}</p>:
      <img src={url} alt={alt||name+' · '+section} width={width} height={height}
        referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>)}
  </figure>;
}
function Resources({item,section}){
  return <>
    {(item.resources||item.pmids)&&<div className="ib-resources" translate="no">
      {item.pmids?.map(id=><ResourceLink key={id} href={'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'}>PMID {id}</ResourceLink>)}
      {item.resources?.map(([name,href],i)=><ResourceLink key={'r'+i} href={href}>{name}</ResourceLink>)}
    </div>}
    {item.media?.map((media,i)=><Media key={i} item={media} section={section}/>)}
  </>;
}
function Related({item,follow,index,row,skipFirst=false}){
  return item.links?.slice(skipFirst?1:0).map(([key,id])=>
    <button key={key+'#'+id} type="button" translate="no" className="ib-related" onClick={()=>follow(key,id,index,row)}>
      <BookOpen size={14}/>{relatedTitle(key,id)}<ChevronRight size={14}/>
    </button>);
}
function Section({chapter,section,go,index,count,focusRow,follow}){
  const {title,en,anchor,rows}=section;
  return <section className="ib-section" data-section={index}>
    <div className="ib-section-head">
      <p className="ib-index">{label('Phần','Section')} {index+1} / {count}</p>
      <Source chapter={chapter} anchor={anchor}>{label('Bản gốc','Original')}</Source>
    </div>
    <h3 translate="no">{title}</h3>
    {title!==en&&<p className="ib-en" lang="en" translate="no">{en}</p>}
    <Resources item={section} section={title}/>
    <Related item={section} index={index} row={-1} follow={follow}/>
    <div className="ib-prose" lang="vi">
      {rows.map((row,i)=>{
        const {kind,text,depth,links,compare,caution}=row;
        const Tag=kind==='s'?'h4':'p';
        const drug=chapter==='drugs'&&!!links?.length;
        return <div key={i} data-row={i} className={focusRow===i?'ib-highlight':''}>
          {caution&&<p className="ib-warning" translate="no"><strong>Lưu ý về nguồn. </strong>{caution}</p>}
          {row.fromFigure&&<small className="ib-flag" translate="no">Nội dung dịch từ hình</small>}
          <Tag className={kind==='li'?'ib-bullet':''} style={{'--depth':Math.min(depth||0,4)}} translate="no">
            {drug?<button className="ib-related" type="button" translate="no" onClick={()=>follow(...links[0],index,i)}>{text}<ChevronRight size={15}/></button>:text}
          </Tag>
          {compare&&<details className="ib-compare">
            <summary>{label('Đối chiếu câu gốc','Compare with the original')}</summary>
            <p translate="no" lang="en">{compare}</p>
          </details>}
          {links&&<Related item={row} index={index} row={i} follow={follow} skipFirst={drug}/>}
          {(row.media||row.pmids||row.resources)&&<Resources item={row} section={title}/>}
        </div>;
      })}
    </div>
    <div className="ib-pages">
      <button type="button" onClick={()=>go(-1)}>{label('Đầu chương','Chapter start')}</button>
      {index+1<count&&<button type="button" onClick={()=>go(index+1)}>{label('Phần sau','Next')}<ChevronRight size={17}/></button>}
    </div>
  </section>;
}

function Bibliography({references}){
  const [filter,setFilter]=useState('');
  const rows=references.filter(ref=>ref.text.toLowerCase().includes(filter.trim().toLowerCase())||
    ref.links.some(([,url])=>url.includes(filter.trim())));
  return <div className="ib-bibliography">
    <h3>{label('Tài liệu tham khảo','References')} · {references.length}</h3>
    <SearchBox value={filter} onChange={setFilter} placeholder={label('Tác giả, tên bài, PMID, DOI…','Author, title, PMID, DOI…')}/>
    {!rows.length&&<p role="status">{label('Không có kết quả','No results')}</p>}
    <ol translate="no">{rows.map((ref,i)=><li key={i}>{ref.text}
      <div className="ib-resources">{ref.links.map(([name,url],j)=><ResourceLink key={j} href={url}>{name}</ResourceLink>)}</div>
    </li>)}</ol>
  </div>;
}
function Chapter({topic,anchor,scroll,navigate,resume}){
  const {chapter}=topic;
  const [book,setBook]=useState(null);
  const [pos,setPos]=useState({section:0,row:-1});
  const [query,setQuery]=useState('');
  const [error,setError]=useState(false);
  const panel=useRef(null),selector=useRef(null),toolbar=useRef(null),returnTo=useRef(0);
  const searching=!!query.trim();
  useEffect(()=>{
    let active=true;
    load(chapter).then(data=>{
      if(!active)return;
      const section=locateSection(data.sections,anchor);
      if(section<0)throw Error('Invalid anchor');
      const row=anchor?data.sections[section].rows.findIndex(r=>r.anchor===anchor):-1;
      setPos(resume||{section,row,scroll:section>0||row>=0});
      setBook(data);
    }).catch(()=>{if(active)setError(true)});
    return ()=>{active=false};
  },[chapter,anchor,resume]);
  const hits=useMemo(()=>book&&findInChapter(book.sections,query),[book,query]);
  const go=useCallback((section,row=-1)=>{
    setQuery('');setPos({section,row,scroll:true});
  },[]);
  const follow=useCallback((key,id,index,row)=>{
    if(key!==chapter){
      navigate(relatedTopic(key,id),id,{section:index,row,scroll:true});
      return;
    }
    const section=locateSection(book.sections,id);
    if(section>=0)go(section,id?book.sections[section].rows.findIndex(r=>r.anchor===id):-1);
  },[book,chapter,navigate,go]);
  // The chapter stays mounted while searching. Preserve open images, comparisons
  // and the exact reading position when dismissing a search without choosing a hit.
  const content=useMemo(()=>book&&book.sections.map((section,index)=>
    <Section key={index} {...{section,index,chapter,go,follow}} count={book.sections.length}
      focusRow={pos.section===index?pos.row:-1}/>),[book,pos,chapter,go,follow]);
  function filter(value){
    if(!searching&&value.trim())returnTo.current=scroll.current.scrollTop;
    if(searching&&!value.trim())setPos(old=>({...old,restore:true}));
    setQuery(value);
  }
  useLayoutEffect(()=>{
    if(!book)return;
    const box=scroll.current;
    const targetTop=()=>box.getBoundingClientRect().top+toolbar.current.offsetHeight+8;
    if(searching){
      box.scrollTop+=panel.current.getBoundingClientRect().top-targetTop();
      return;
    }
    const sections=Array.from(panel.current.querySelectorAll('[data-section]'));
    if(pos.restore)box.scrollTop=returnTo.current;
    else if(pos.section<0)box.scrollTop=0;
    else if(pos.scroll){
      const section=sections[pos.section];
      const target=pos.row>=0?section.querySelector('[data-row="'+pos.row+'"]'):section;
      if(target)box.scrollTop+=target.getBoundingClientRect().top-targetTop();
    }
    // Track the visible section without rerendering thousands of rows on scroll.
    function track(){
      const y=targetTop()+20;
      let a=0,b=sections.length;
      while(a+1<b){
        const m=(a+b)>>1;
        if(sections[m].getBoundingClientRect().top<=y)a=m;
        else b=m;
      }
      selector.current.value=String(a);
    }
    track();
    box.addEventListener('scroll',track,{passive:true});
    return ()=>box.removeEventListener('scroll',track);
  },[book,pos,scroll,searching]);
  const references=book?.references;
  return <article className="ib-chapter">
    <div className="ib-chapter-top">
      <p translate="no">{topic.group}{topic.sub&&' · '+topic.sub}</p>
      <h2 translate="no">{topic.title}</h2>
      <p className="ib-en" translate="no" lang="en">{book?.title||topic.en}</p>
      <p className="ib-credit">Josh Farkas · EMCrit {book&&'· '+book.date}{' '}
        <Source chapter={chapter}>{label('Bản gốc','Original article')}</Source>
      </p>
      <p className="ib-warning">{label('Bản dịch máy chưa thẩm định. Chỉ dùng để học. Đối chiếu liều, đơn vị và chống chỉ định với nguồn gốc.',
        'Unreviewed machine translation for study only. Check doses, units and contraindications in the original.')}</p>
    </div>
    {error?<p role="alert">{label('Không mở được chương. Hãy tải lại ứng dụng hoặc xem bản gốc.','Chapter unavailable. Reload or open the original.')}</p>:
      !book?<p role="status">{label('Đang mở chương…','Opening chapter…')}</p>:<>
      <div className="ib-count">
        <strong>{label('Toàn chương','Full chapter')} · {book.sections.length} {label('phần','sections')}</strong>
        {!!references?.length&&<button type="button" onClick={()=>go(book.sections.length)}>
          {references.length} {label('tài liệu tham khảo','references')}
        </button>}
      </div>
      {!!book.related?.length&&<details className="ib-compare ib-also" open={resume?.showRelated}>
        <summary>{label('Đọc thêm từ mục lục gốc','Further reading from the original contents')} · {book.related.length}</summary>
        {book.related.map(([key,id,title])=>
          <button className="ib-related" key={key+'#'+id} type="button" translate="no"
            onClick={()=>navigate(relatedTopic(key,id),id,{section:-1,row:-1,showRelated:true})}>
            <BookOpen size={14}/>{title}<ChevronRight size={14}/>
          </button>)}
      </details>}
      <div ref={toolbar} className="ib-reader-tools">
        <div className="ib-choice"><FileText size={17}/>
          <select ref={selector} aria-label={label('Chọn phần trong chương','Section in chapter')} defaultValue={0} onChange={e=>go(+e.target.value)}>
            <option value={-1}>{label('Đầu chương','Chapter start')}</option>
            {book.sections.map((s,i)=><option translate="no" key={i} value={i}>{i+1}. {s.title}</option>)}
            {!!references?.length&&<option value={book.sections.length}>{label('Tài liệu tham khảo','References')}</option>}
          </select><ChevronDown size={16}/>
        </div>
        <SearchBox value={query} onChange={filter} placeholder={label('Tìm trong chương','Search chapter')}/>
      </div>
      <div ref={panel}>
        {searching&&<div className="ib-results">
          <div className="ib-caption"><span role="status">{hits.length} {label('kết quả','results')}</span>
            <button type="button" onClick={()=>filter('')}>{label('Đọc tiếp','Resume')}</button>
          </div>
          {hits.map(h=><button type="button" key={h.section+':'+h.row} onClick={()=>go(h.section,h.row)}>
            <span translate="no"><small>{book.sections[h.section].title}</small>{h.text}</span><ChevronRight size={16}/>
          </button>)}
        </div>}
        <div hidden={searching} className="ib-continuous">
          {content}
          {!!references?.length&&<section data-section={book.sections.length} className="ib-section ib-end">
            <Bibliography references={references}/>
            <button className="ib-related" type="button" onClick={()=>go(-1)}>{label('Đầu chương','Chapter start')}</button>
          </section>}
          <details className="ib-notes" lang="vi">
            <summary translate="no">Ghi nhớ nhanh · PharmaCalc</summary>
            {topic.points.map(s=><p translate="no" key={s}>{s}</p>)}
          </details>
        </div>
      </div>
    </>}
  </article>;
}

export function Reader({initialId,initialQuery,onExit,onClose,backRef}){
  const [query,setQuery]=useState(initialQuery);
  const [group,setGroup]=useState('');
  const [current,setCurrent]=useState(()=>{
    const topic=topicById(initialId);
    return topic?{topic,anchor:topic.anchor}:null;
  });
  useEffect(()=>{
    if(!location.hash.startsWith('#ibcc'))return;
    const hash=current?'#ibcc/'+current.topic.id:'#ibcc';
    if(location.hash!==hash)window.history.replaceState(null,'',hash);
  },[current]);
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
