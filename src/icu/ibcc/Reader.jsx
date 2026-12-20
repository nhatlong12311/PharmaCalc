/** @jsxImportSource react */
import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {BookOpen,ChevronDown,ChevronRight,ChevronLeft,ExternalLink,List,Search,X,Download,CheckCircle2,LibraryBig,
  HeartPulse,Brain,Wind,ShieldPlus,FlaskConical,Pill,Droplets,ScanLine,Baby,Stethoscope,Microscope,Activity,ShieldAlert} from 'lucide-react';
import {language} from '../../i18n/locale.js';
import {ToolBadge} from '../../FeatureHeader.jsx';
import {isAndroidAsset} from '../../open-evidence.js';
import {chapterCount,findInChapter,groups,subgroups,locateSection,relatedTitle,relatedTopic,scanChapters,searchIBCC,sourceUrl,topicCount,topicById} from './library.js';
import {highlightParts,matchesHeading} from './highlight.js';
import {readingText,readingResources} from './citations.js';
import {loadChapter,preparePack,hasOfflinePack,portableMissing,packSizeMB} from './storage.js';
import './reader.css';

const label=(vi,en)=>language==='en'?en:vi;
const icons={'Giới thiệu':BookOpen,'Tim mạch':HeartPulse,'Nội tiết':Activity,'Tiêu hóa và gan mật':Stethoscope,
  'Huyết học và ung thư':Droplets,'Bệnh truyền nhiễm':Microscope,'Thận, điện giải và toan kiềm':FlaskConical,
  'Thần kinh':Brain,'Sản khoa':Baby,'Dược lý':Pill,'Hô hấp':Wind,'Chẩn đoán hình ảnh':ScanLine,
  'Thấp khớp và miễn dịch':ShieldPlus,'Độc chất và y học nghiện':ShieldAlert};
const suggestions=['Kháng sinh','Sốc nhiễm khuẩn','DKA','Tăng kali','Insulin','ECMO'];
function Highlight({text,query}){
  if(!query)return text;
  return highlightParts(text,query).map((part,i)=>part.hit?<mark key={i}>{part.text}</mark>:part.text);
}
function Source({chapter='toc',anchor,children}){
  return <a className="ib-source" href={sourceUrl(chapter,anchor)} target={isAndroidAsset(location)?'_self':'_blank'}
    rel="noopener noreferrer">{children}<ExternalLink size={14}/></a>;
}

const onlineGuide='https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/ibcc';

function OfflineStatus({scanned}){
  const [state,setState]=useState('initial');
  useEffect(()=>{
    let active=true;
    if(!portableMissing)hasOfflinePack().then(saved=>{
      if(active&&saved)setState(old=>old==='initial'?'saved':old);
    }).catch(()=>{});
    return ()=>{active=false};
  },[scanned]);
  async function save(){
    setState('busy');
    try{setState(await preparePack()?'saved':'session')}catch{setState('failed')}
  }
  if(portableMissing)return <p className="ib-limited">Bản gọn chỉ có mục lục. <a href={onlineGuide} target="_blank" rel="noreferrer">Mở toàn văn trên PharmaCalc</a></p>;
  return <div className="ib-offline" role="status">
    {state==='saved'?<span><CheckCircle2 size={16}/>{label('Đã lưu văn bản ngoại tuyến','Text saved offline')}</span>:
      <button type="button" disabled={state==='busy'} onClick={save}><Download size={16}/>
        {state==='busy'?label('Đang tải…','Saving…'):label('Tải để đọc ngoại tuyến','Save for offline reading')+' · '+packSizeMB+' MB'}</button>}
    {state==='failed'&&<p>Chưa tải được dữ liệu. Kiểm tra kết nối và thử lại.</p>}
    {state==='session'&&<p>Trình duyệt chỉ giữ văn bản trong lần mở này.</p>}
  </div>;
}

function SearchBox({value,onChange,placeholder}){
  return <div className="ib-search">
    <Search size={19}/>
    <input type="search" aria-label={placeholder} placeholder={placeholder} autoComplete="off" value={value} onChange={e=>onChange(e.target.value)}/>
    {value&&<button type="button" aria-label={label('Xóa từ khóa','Clear search')} onClick={()=>onChange('')}><X size={17}/></button>}
  </div>;
}
function Directory({visit,open}){
  const [query,setQuery]=useState(visit.query||'');
  const [group,setGroup]=useState(visit.group||'');
  const [sub,setSub]=useState(visit.sub||'');
  const choices=useMemo(()=>subgroups(group),[group]);
  const directory=useRef(null);
  const [limit,setLimit]=useState(visit.limit||40);
  const topics=useMemo(()=>searchIBCC(query,group,sub),[query,group,sub]);
  const [full,setFull]=useState(!!visit.full);
  const [scan,setScan]=useState(visit.scan||null);
  const [failed,setFailed]=useState(false);
  const results=full?(scan?.results||[]):topics;
  const pending=full&&!failed&&(!scan||scan.done<scan.total);
  useLayoutEffect(()=>{
    Object.assign(visit,{query,group,sub,limit,full,scan:full&&scan?.done===scan?.total?scan:null});
  },[visit,query,group,sub,limit,full,scan]);
  useEffect(()=>{
    if(!full){setScan(null);setFailed(false);return}
    if(visit.scan)return;
    const controller=new AbortController();
    preparePack().then(()=>scanChapters(query,group,loadChapter,controller.signal,setScan,sub))
      .catch(()=>{if(!controller.signal.aborted)setFailed(true)});
    return ()=>controller.abort();
  },[full,query,group,sub,visit]);
  function apply(term,specialty,category=''){
    setFull(false);setScan(null);setFailed(false);
    setQuery(term);setGroup(specialty);setSub(category);setLimit(40);
    if(directory.current.getBoundingClientRect().top<0)directory.current.scrollIntoView({block:'start'});
  }
  const browsing=!query.trim()&&!group;
  return <div ref={directory} className="ib-directory">
    {browsing&&<div className="ib-intro ib-title">
      <LibraryBig size={18}/><p>{label(topicCount+' mục · '+chapterCount+' trang nguồn',topicCount+' topics · '+chapterCount+' source pages')} · Josh Farkas</p>
    </div>}
    <div className="ib-filters">
      <SearchBox value={query} onChange={s=>apply(s,group,sub)} placeholder={label('Tìm bệnh, thuốc, viết tắt…','Topics, drugs, abbreviations…')}/>
      {!browsing&&<div className="ib-scope">
        <div className="ib-choice">
          <select aria-label={label('Chuyên khoa','Specialty')} value={group} onChange={e=>apply(query,e.target.value)}>
            <option value="">{label('Tất cả chuyên khoa','All specialties')}</option>
            {groups.map(g=><option translate="no" key={g}>{g}</option>)}
          </select><ChevronDown size={16}/>
        </div>
        {choices.length>1&&<div className="ib-choice">
          <select aria-label={label('Nhóm chủ đề','Topic group')} value={sub} onChange={e=>apply(query,group,e.target.value)}>
            <option value="">{label('Tất cả chủ đề','All topics')}</option>
            {choices.map(name=><option key={name}>{name}</option>)}
          </select><ChevronDown size={16}/>
        </div>}
      </div>}
    </div>
    {browsing&&<div className="ib-suggestions" role="group" aria-label={label('Tra nhanh','Quick search')}>
      {suggestions.map(term=><button type="button" key={term} onClick={()=>apply(term,'')}>{term}</button>)}
    </div>}
    {!!query.trim()&&!portableMissing&&<div className="ib-switch">
      <button type="button" aria-pressed={!full} onClick={()=>setFull(false)}>{label('Tên và đề mục','Topics & headings')}</button>
      <button type="button" aria-pressed={full} onClick={()=>{setLimit(40);setFull(true)}}>{label('Tìm toàn văn','Full text')}</button>
    </div>}
    <p className="ib-disclaimer">{label('Bản dịch máy chỉ để học. Kiểm tra liều và đơn vị ở bản gốc.','Machine translation for study only. Check doses and units in the original.')}</p>
    {browsing&&<div className="ib-head"><h3>{label('Chuyên khoa','Specialties')}</h3><Source>{label('Mục lục gốc','Original')}</Source></div>}
    {browsing?<div className="ib-groups">
      {groups.map(g=>{
        const Icon=icons[g]||BookOpen;
        return <button key={g} type="button" onClick={()=>apply('',g)}>
          <span className="ib-number" aria-hidden="true"><Icon size={19}/></span><span translate="no">{g}</span>
          <small>{results.filter(x=>x.topic.group===g).length}</small><ChevronRight size={17}/>
        </button>;
      })}
    </div>:<>
      <div className="ib-caption"><span role="status">{pending?label('Đang tìm… ','Searching… ')+(scan?scan.done+'/'+scan.total:''):results.length+' '+label('kết quả','results')}</span>
        <button type="button" onClick={()=>apply('','')}>{label('Xem mục lục','View contents')}</button>
      </div>
      <div className="ib-results">
        {full&&failed&&<p role="alert">Chưa mở được toàn văn. Kiểm tra mạng rồi chọn lại chế độ tìm.</p>}
        {full&&scan?.failed>0&&<p role="alert">{label('Số chương không mở được','Unavailable chapters')} · {scan.failed}</p>}
        {results.slice(0,limit).map(({topic,anchor,title,en,excerpt,matches,resume},index)=>{
          const category=topic.sub||label('Tổng quan','Overview');
          const prev=results[index-1]?.topic;
          const header=!query.trim()&&!sub&&(!prev||topic.sub!==prev.sub);
          return <div className="ib-match" key={topic.id+'-'+anchor}>
            {header&&<h3>{category}</h3>}
            <button type="button" data-topic={topic.id} data-tool={'ibcc-'+topic.id} onClick={()=>open(topic,anchor,resume,query)}>
              <ToolBadge id={'ibcc-'+topic.id}/>
              <span className="ib-match-copy" translate="no">
                {!!query.trim()&&<small>{title&&title!==topic.title?topic.title:topic.group+(topic.sub?' · '+topic.sub:'')}</small>}
                <strong className={!title||title===topic.title?'flight-title':undefined}><Highlight text={title||topic.title} query={query}/></strong>
                {excerpt?<span>{matches} {label('đoạn phù hợp','matching passages')} · <Highlight text={excerpt} query={query}/></span>:
                  <span lang="en"><Highlight text={en||topic.en} query={query}/></span>}
              </span><ChevronRight size={16}/>
            </button>
          </div>;
        })}
        {results.length>limit&&<button className="ib-more" type="button" onClick={()=>setLimit(n=>n+40)}>{label('Xem thêm','Show more')} <ChevronDown size={17}/></button>}
        {!pending&&!failed&&!results.length&&<div className="ib-empty">
          <p>{label('Không có kết quả trong phạm vi này.','No matches in this scope.')}</p>
          {group&&<button type="button" onClick={()=>apply(query,'')}>{label('Tìm ở tất cả chuyên khoa','Search all specialties')}</button>}
          {!full&&!portableMissing&&<button type="button" onClick={()=>setFull(true)}>{label('Thử tìm toàn văn','Try full text')}</button>}
        </div>}
      </div>
    </>}
    <OfflineStatus scanned={!!scan?.done}/>
    <p className="ib-credit">Josh Farkas · EMCrit · © Farkas Medical LLC {!browsing&&<Source>{label('Mục lục gốc','Source contents')}</Source>}</p>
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
  const links=readingResources(item.resources);
  return <>
    {!!links?.length&&<div className="ib-resources" translate="no">
      {links.map(([name,href],i)=><ResourceLink key={'r'+i} href={href}>{name}</ResourceLink>)}
    </div>}
    {item.media?.map((media,i)=><Media key={i} item={media} section={section}/>)}
  </>;
}
function relatedTool(key,id){
  const target=relatedTopic(key,id);
  return target?'ibcc-'+target.id:undefined;
}
function Related({item,follow,index,row,skipFirst=false}){
  return item.links?.slice(skipFirst?1:0).map(([key,id])=>
    <button key={key+'#'+id} type="button" translate="no" className="ib-related" data-tool={relatedTool(key,id)} onClick={()=>follow(key,id,index,row)}>
      <BookOpen size={14}/>{relatedTitle(key,id)}<ChevronRight size={14}/>
    </button>);
}
function Section({chapter,section,go,index,count,focusRow,follow,term}){
  const {title,en,anchor,rows}=section;
  return <section className="ib-section" data-section={index}>
    <div className="ib-section-head">
      <p className="ib-index">{label('Phần','Section')} {index+1} / {count}</p>
      <Source chapter={chapter} anchor={anchor}>{label('Bản gốc','Original')}</Source>
    </div>
    <h3 translate="no"><Highlight text={title} query={focusRow===-1?term:''}/></h3>
    {title!==en&&<p className="ib-en" lang="en" translate="no"><Highlight text={en} query={focusRow===-1?term:''}/></p>}
    <Resources item={section} section={title}/>
    <Related item={section} index={index} row={-1} follow={follow}/>
    <div className="ib-prose" lang="vi">
      {rows.map((row,i)=>{
        const {kind,depth,links,caution}=row;
        const text=readingText(row);
        if(!text&&!caution&&!links&&!row.media&&!row.resources&&!row.anchor)return null;
        const Tag=kind==='s'?'h4':'p';
        const drug=chapter==='drugs'&&!!links?.length;
        const passage=focusRow===i?<Highlight text={text} query={term}/>:text;
        return <div key={i} data-row={i} className={focusRow===i?'ib-highlight':''}>
          {caution&&<p className="ib-warning" translate="no"><strong>Lưu ý về nguồn. </strong>{caution}</p>}
          {row.fromFigure&&<small className="ib-flag" translate="no">Nội dung dịch từ hình</small>}
          {text&&<Tag className={kind==='li'?'ib-bullet':''} style={{'--depth':Math.min(depth||0,4)}} translate="no">
            {drug?<button className="ib-related" type="button" translate="no" data-tool={relatedTool(...links[0])} onClick={()=>follow(...links[0],index,i)}><span>{passage}</span><ChevronRight size={15}/></button>:passage}
          </Tag>}
          {links&&<Related item={row} index={index} row={i} follow={follow} skipFirst={drug}/>}
          {(row.media||row.resources)&&<Resources item={row} section={title}/>}
        </div>;
      })}
    </div>
    <div className="ib-pages">
      <button type="button" onClick={()=>go(index-1)}><ChevronLeft size={17}/>{index?label('Phần trước','Previous'):label('Đầu chương','Chapter start')}</button>
      {index+1<count?<button type="button" onClick={()=>go(index+1)}>{label('Phần sau','Next')}<ChevronRight size={17}/></button>:
        count>1&&<button type="button" onClick={()=>go(-1)}>{label('Đầu chương','Chapter start')}</button>}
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
function Chapter({topic,anchor,navigate,resume,restoreScroll,term}){
  const {chapter}=topic;
  const [book,setBook]=useState(null);
  const [pos,setPos]=useState({section:0,row:-1});
  const [query,setQuery]=useState('');
  const [error,setError]=useState(false);
  const [retry,setRetry]=useState(0);
  const panel=useRef(null),toolbar=useRef(null),returnTo=useRef(0);
  const [outline,setOutline]=useState(false);
  const [hitLimit,setHitLimit]=useState(40);
  const [visible,setVisible]=useState(0);
  const searching=outline||!!query.trim();
  useEffect(()=>{
    let active=true;
    setError(false);
    loadChapter(chapter).then(data=>{
      if(!active)return;
      const section=locateSection(data.sections,anchor);
      if(section<0)throw Error('Invalid anchor');
      const row=anchor?data.sections[section].rows.findIndex(r=>r.anchor===anchor):-1;
      const target=resume||{section,row,scroll:section>0||row>=0};
      setPos({...target,term,restoreVisit:restoreScroll!=null});
      setBook(data);
    }).catch(()=>{if(active)setError(true)});
    return ()=>{active=false};
  },[chapter,anchor,resume,retry,restoreScroll,term]);
  const hits=useMemo(()=>book&&!outline?findInChapter(book.sections,query):[],[book,query,outline]);
  const headings=useMemo(()=>book&&outline?book.sections.map((s,i)=>({index:i,title:s.title,en:s.en}))
    .filter(s=>matchesHeading(s.title+' '+s.en,query)):[],[book,outline,query]);
  const go=useCallback((section,row=-1,term='')=>{
    setOutline(false);setQuery('');setPos({section,row,term,scroll:true});
  },[]);
  const follow=useCallback((key,id,index,row)=>{
    if(key!==chapter){
      navigate(relatedTopic(key,id),id,{section:index,row,scroll:true});
      return;
    }
    const section=locateSection(book.sections,id);
    if(section>=0)go(section,id?book.sections[section].rows.findIndex(r=>r.anchor===id):-1);
  },[book,chapter,navigate,go]);
  // The chapter stays mounted while searching. Preserve open images
  // and the exact reading position when dismissing a search without choosing a hit.
  const content=useMemo(()=>book&&book.sections.map((section,index)=>
    <Section key={index} {...{section,index,chapter,go,follow}} count={book.sections.length}
      focusRow={pos.section===index?pos.row:null} term={pos.term}/>),[book,pos,chapter,go,follow]);
  function filter(value,showOutline=outline){
    const show=showOutline||!!value.trim();
    if(!searching&&show)returnTo.current=window.scrollY;
    if(searching&&!show)setPos(old=>({...old,restore:true}));
    setQuery(value);setOutline(showOutline);setHitLimit(40);
  }
  useLayoutEffect(()=>{
    if(!book)return;
    const targetTop=()=>{
      const style=getComputedStyle(toolbar.current);
      return style.position==='sticky'?toolbar.current.offsetHeight+(parseFloat(style.top)||0)+8:8;
    };
    if(searching){
      window.scrollBy(0,panel.current.getBoundingClientRect().top-targetTop());
      return;
    }
    const sections=Array.from(panel.current.querySelectorAll('[data-section]'));
    if(pos.restore)window.scrollTo(0,returnTo.current);
    else if(pos.restoreVisit)window.scrollTo(0,restoreScroll);
    else if(pos.section<0)window.scrollTo(0,0);
    else if(pos.scroll){
      const section=sections[pos.section];
      const target=pos.row>=0?section?.querySelector('[data-row="'+pos.row+'"]'):section;
      if(target)window.scrollBy(0,target.getBoundingClientRect().top-targetTop());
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
      setVisible(a);
    }
    track();
    window.addEventListener('scroll',track,{passive:true});
    return ()=>window.removeEventListener('scroll',track);
  },[book,pos,restoreScroll,searching,outline,query]);
  const references=book?.references;
  return <article className="ib-chapter">
    <div className="ib-chapter-top">
      <p className="ib-en" translate="no" lang="en">{book?.title||topic.en}</p>
      <p className="ib-credit">Josh Farkas · EMCrit {book&&'· '+book.date}{' '}
        <Source chapter={chapter}>{label('Bản gốc','Original article')}</Source>
      </p>
      <p className="ib-warning">{label('Bản dịch máy chưa thẩm định. Chỉ dùng để học. Đối chiếu liều, đơn vị và chống chỉ định với nguồn gốc.',
        'Unreviewed machine translation for study only. Check doses, units and contraindications in the original.')}</p>
    </div>
    {error?<div role="alert" className="ib-warning">
      {portableMissing?<a href={onlineGuide+'/'+topic.id} target="_blank" rel="noreferrer">Mở toàn văn trên PharmaCalc</a>:
      <>{label('Chưa mở được chương. Kiểm tra mạng hoặc xem bản gốc.','Check your connection or open the original.')}
        <button className="ib-related" type="button" onClick={()=>setRetry(n=>n+1)}>{label('Thử lại','Retry')}</button></>}
    </div>:
      !book?<p role="status">{label('Đang mở chương… Lần đầu cần tải '+packSizeMB+' MB văn bản.','Opening chapter… Initial download '+packSizeMB+' MB.')}</p>:<>
      <div className="ib-count">
        <strong>{label('Toàn chương','Full chapter')} · {book.sections.length} {label('phần','sections')}</strong>
      </div>
      <details className="ib-notes" lang="vi">
        <summary translate="no">Ghi nhớ nhanh · PharmaCalc</summary>
        {topic.points.map(s=><p translate="no" key={s}>{s}</p>)}
      </details>
      {!!book.related?.length&&<details className="ib-also" open={resume?.showRelated}>
        <summary>{label('Đọc thêm từ mục lục gốc','Further reading from the original contents')} · {book.related.length}</summary>
        {book.related.map(([key,id,title])=>
          <button className="ib-related" key={key+'#'+id} type="button" translate="no" data-tool={relatedTool(key,id)}
            onClick={()=>navigate(relatedTopic(key,id),id,{section:-1,row:-1,showRelated:true})}>
            <BookOpen size={14}/>{title}<ChevronRight size={14}/>
          </button>)}
      </details>}
      <div ref={toolbar} className="ib-reader-tools">
        <div className="ib-strip">
          <a href="#icu/ibcc" data-tool="ibcc"><LibraryBig size={15}/> {label('Thư viện IBCC','IBCC library')}</a>
          <span>{label('Dịch máy · Chỉ để học','Machine translation · Study only')}</span>
        </div>
        <button type="button" className="ib-outline-trigger" aria-expanded={outline} aria-controls="ib-outline"
          onClick={()=>filter('',!outline)}>
          {outline?<X size={17}/>:<List size={17}/>}
          <span>{outline?label('Đọc tiếp','Resume'):label('Mục lục','Outline')}</span>
          {!outline&&<small>{Math.min(visible+1,book.sections.length)}/{book.sections.length}</small>}
        </button>
        <SearchBox value={query} onChange={filter} placeholder={outline?
          label('Lọc tiêu đề…','Filter headings…'):label('Tìm trong chương','Search chapter')}/>
        <div className="ib-progress" aria-hidden="true"><span style={{width:Math.min(100,100*(visible+1)/book.sections.length)+'%'}}/></div>
      </div>
      <div ref={panel}>
        {outline&&<div id="ib-outline" className="ib-outline">
          <div className="ib-caption"><span role="status">{headings.length} {label('đề mục','headings')}</span>
            <button type="button" onClick={()=>go(-1)}>{label('Đầu chương','Chapter start')}</button>
          </div>
          {headings.map(({title,en,index})=><button key={index} type="button"
            aria-current={visible===index?'location':undefined} data-heading={index}
            onClick={()=>go(index,-1,query)}>
            <small>{index+1}</small>
            <span><Highlight text={title} query={query}/>{query&&en!==title&&<small lang="en"><Highlight text={en} query={query}/></small>}</span>
            <ChevronRight size={17}/>
          </button>)}
          {!headings.length&&<div className="ib-empty"><p>{label('Không có tiêu đề phù hợp.','No matching headings.')}</p>
            <button type="button" onClick={()=>filter(query,false)}>{label('Tìm trong nội dung','Search chapter text')}</button>
          </div>}
          {!query&&!!references?.length&&<button type="button" onClick={()=>go(book.sections.length)}>
            <BookOpen size={17}/><span>{label('Tài liệu tham khảo','References')} · {references.length}</span><ChevronRight size={16}/>
          </button>}
        </div>}
        {!outline&&searching&&<div className="ib-results">
          <div className="ib-caption"><span role="status">{hits.length} {label('kết quả','results')}</span>
            <button type="button" onClick={()=>filter('')}>{label('Đọc tiếp','Resume')}</button>
          </div>
          {hits.slice(0,hitLimit).map(h=>{
            const {title,en}=book.sections[h.section];
            return <button type="button" className="ib-hit" key={h.section+':'+h.row} onClick={()=>go(h.section,h.row,query)}>
              <span translate="no"><small>{h.section+1}. <Highlight text={title} query={h.row===-1?query:''}/></small>
                {h.row!==-1?<span><Highlight text={h.text} query={query}/></span>:
                  en!==title&&<span lang="en"><Highlight text={en} query={query}/></span>}
              </span><ChevronRight size={16}/>
            </button>;
          })}
          {hits.length>hitLimit&&<button className="ib-more" type="button" onClick={()=>setHitLimit(n=>n+40)}>{label('Xem thêm','Show more')} <ChevronDown size={17}/></button>}
          {!hits.length&&<p>{label('Không tìm thấy trong chương này. Thử từ khóa ngắn hơn.','No results in this chapter. Try a shorter phrase.')}</p>}
        </div>}
        <div hidden={searching} className="ib-continuous">
          {content}
          {!!references?.length&&pos.section===book.sections.length&&<section data-section={book.sections.length} className="ib-section ib-end">
            <Bibliography references={references}/>
            <button className="ib-related" type="button" onClick={()=>go(-1)}>{label('Đầu chương','Chapter start')}</button>
          </section>}
        </div>
      </div>
    </>}
  </article>;
}

// Navigation stores public topic IDs in the fragment. Filters, section
// anchors and the selected full-text match live only in the current tab.
export function Reader({view}){
  const visit=view.ibcc,topic=topicById(visit.id);
  const open=useCallback((item,anchor,resume,term='')=>{
    view.ibccTarget={id:item.id,anchor,resume,term};
    location.hash='icu/ibcc/'+item.id;
  },[view]);
  const navigate=useCallback((item,anchor,resume)=>{
    visit.resume=resume;
    open(item,anchor);
  },[visit,open]);
  return <div className="ib-reader" lang="vi" translate="no">
    {topic?<Chapter topic={topic} anchor={visit.anchor??topic.anchor} resume={visit.resume} term={visit.term}
       restoreScroll={view.scroll} navigate={navigate}/>:<Directory visit={visit} open={open}/>}
  </div>;
}
