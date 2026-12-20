import {IBCCLink, Reader} from './ibcc/Reader.jsx';
import {searchIBCC} from './ibcc/library.js';
import {LearningLab, LearningLink, matchesLearning} from './LearningLab.jsx';
import {PinToggle} from '../Pins.jsx';
import {t} from '../i18n/translate.js';
import {useLayoutEffect, useRef, useState} from 'react';
import {Activity,ArrowLeft,BookOpen,Brain,ClipboardList,ListChecks,ShieldCheck,Stethoscope,ChevronDown,ChevronRight,ClipboardCheck,Droplets,FlaskConical,HeartPulse,Pill,Search,SquareFunction,Syringe,Weight,X} from 'lucide-react';
import {handbookGroups,matchesText,searchGroups as searchTools} from './catalog.js';
import {scoreGroups} from './scores/index.js';
import {useModal} from '../parts.jsx';
import {IcuCalculator,Source} from './Calculator.jsx';
import {Academy,AcademyLink} from './academy/Academy.jsx';
import {showStudyLink} from './academy/model.js';

const icons={
  renal:Weight,infusion:Syringe,pk:Pill,crrt:Droplets,electro:FlaskConical,cardio:HeartPulse,nutrition:SquareFunction,rounds:ClipboardCheck,
  daily:ListChecks,neuro:Brain,organs:Activity,vascular:HeartPulse,prevention:ShieldCheck,situations:Stethoscope,review:BookOpen
};
// The course counts as one drawer shortcut, independent of the pin and score registries.
function searchGroups(query,scope,translate){
  const groups=searchTools(query,scope,translate);
  if(scope===scoreGroups||!showStudyLink(query))return groups;
  return [{key:'academy',items:[{id:'academy'}]},...groups];
}
function Reference({item,query}){
  const [checked,setChecked]=useState([]);
  const rows=item.table?.slice(1)??[];
  const [filter,setFilter]=useState(()=>(item.score||item.source)&&rows.some(row=>matchesText(row.flatMap(s=>[s,t(s)]).join(' '),query))?query:'');
  const visible=rows.filter(row=>matchesText(row.flatMap(s=>[s,t(s)]).join(' '),filter));
  return <article className="reference">
    <h2>{item.title}</h2><p>{item.lead}</p>
    {item.table&&<>
      {(item.score||rows.length>6)&&<div className="drawer-search"><Search size={18}/><input type="search" placeholder="Tìm trong bảng" aria-label="Tìm trong bảng" value={filter} onChange={e=>setFilter(e.target.value)}/></div>}
      {visible.map(([label,...cells],i)=><section className="panel" key={i}>
        <h3>{label}</h3>{cells.map((cell,j)=><p key={j}>{cells.length>1&&<b>{item.table[0][j+1]}</b>}{cell}</p>)}
      </section>)}
      {!visible.length&&<p>Không tìm thấy mục phù hợp.</p>}
    </>}
    {item.checks&&<div className="panel rounds">
      <div className="flex-between"><b>Đã kiểm tra {checked.length}/{item.checks.length}</b>
      <button className="quiet" onClick={()=>setChecked([])}>Đặt lại</button></div>
      {item.checks.map((label,i)=><label key={i}><input type="checkbox" checked={checked.includes(i)}
        onChange={e=>setChecked(e.target.checked?[...checked,i]:checked.filter(x=>x!==i))}/>{label}</label>)}
    </div>}
    <Source section={item.section} score={item.score} source={item.source}/>
  </article>
}
export function Drawer({onClose,tool,choose,category,pins,...props}){
  const ref=useRef(null),body=useRef(null),main=useRef(null);
  const [query,setQuery]=useState(''),[current,setCurrent]=useState(category||null);
  const [studying,setStudying]=useState(false);
  const studyBack=useRef(null),studyTrigger=useRef(null);
  const [more,setMore]=useState(false);
  const [scores,setScores]=useState(!!tool?.score||category==='scores');
  const [learning,setLearning]=useState(false);
  const labFrame=useRef(null),readerBack=useRef(null);
  const [reading,setReading]=useState(!!category?.startsWith('ibcc'));
  const searching=!!query.trim();
  const showLab=!scores&&matchesLearning(query);
  const ibQuery=/^\s*(?:ibcc|emcrit)\s*$/i.test(query)?'':query;
  const hits=!scores&&searching&&!tool&&!reading&&ibQuery?searchIBCC(ibQuery):[];
  const showIBCC=!scores&&(!searching||!ibQuery||hits.length>0);
  const filtered=searchGroups(query,scores?scoreGroups:searching?undefined:handbookGroups,t);
  const lastPosition=useRef(0);
  function browseScores(value){
    lastPosition.current=0;
    setQuery('');setCurrent(null);setMore(false);setScores(value);
  }
  function open(item){
    lastPosition.current=body.current.scrollTop;
    choose(item);
  }
  function back(){
    if(reading){readerBack.current?.();return}
    if(learning){
      labFrame.current?.contentWindow?.postMessage({type:'icu:back'},'*');
      return;
    }
    if(tool)choose(null);
    else if(studying)studyBack.current?.();
    else if(scores)browseScores(false);
    else onClose();
  }
  useModal(ref);
  useLayoutEffect(()=>{
    if(!studying&&studyTrigger.current)studyTrigger.current.focus({preventScroll:true});
  },[studying]);

  useLayoutEffect(()=>{
    if(body.current)body.current.scrollTop=tool?0:lastPosition.current;
    if(!tool&&category&&current===category)body.current?.querySelector('.cat-head[aria-expanded=true]')?.scrollIntoView({block:'start'});
    if(!reading)main.current?.focus({preventScroll:true});
  },[tool,scores,learning,reading]);
  return <dialog className={reading?'icu-drawer with-ibcc':learning?'icu-drawer with-learning':'icu-drawer'} aria-labelledby="drawer-title" ref={ref} onCancel={e=>{e.preventDefault();back()}}
      onKeyDown={e=>{
        // Repeated native dialog cancels can become non-cancelable in Chromium.
        if(e.key==='Escape'&&ref.current?.showModal&&!e.defaultPrevented){e.preventDefault();back()}
      }}
      onClick={e=>{if(e.target===ref.current)onClose()}}>
    {reading&&<Reader initialId={reading&&location.hash.startsWith('#ibcc/')?Number(location.hash.slice(6)):0} backRef={readerBack} initialQuery={learning?'':ibQuery} onExit={()=>setReading(false)} onClose={onClose}/>}
    {learning?<LearningLab destination={learning} query={query} frame={labFrame} reading={reading} onRead={()=>setReading(true)} onReturn={()=>setLearning(false)} onClose={onClose}/>:!reading&&<div className="drawer-in">
      <div className="drawer-top">
        {!studying&&<>
        {tool||scores?<button className="icon-btn" aria-label={tool&&scores?'Trở lại danh sách thang điểm':'Trở lại sổ tay'} onClick={back}><ArrowLeft size={21}/></button>:<span className="tile"><BookOpen size={21}/></span>}
        <h2 id="drawer-title" ref={main} tabIndex="-1">{scores?'Thang điểm lâm sàng':'Sổ tay ICU'}</h2>
        {tool&&<PinToggle id={tool.id} pins={pins}/>}
        <button className="icon-btn" aria-label="Đóng sổ tay" onClick={onClose}><X size={22}/></button>
        </>}
      </div>
      {studying&&<Academy backRef={studyBack} onReturn={()=>setStudying(false)} onClose={onClose} initial={query}/>}
      <div className="drawer-content" ref={body} hidden={studying}>
      {tool?(tool.fields?<IcuCalculator key={tool.id} calc={tool} {...props}/>:<Reference key={tool.id} item={tool} query={query}/>):<>
        <div className="drawer-search"><Search size={19}/><input type="search" value={query} placeholder={scores?'Tìm thang điểm, bệnh cảnh…':'Tìm công thức, thuốc, thang điểm…'} aria-label={scores?'Tìm thang điểm':'Tìm trong sổ tay'} onChange={e=>setQuery(e.target.value)}/></div>
        {scores&&!searching&&<p className="drawer-count">Chọn nhóm để chấm điểm hoặc tra cứu. Cần đối chiếu phiếu gốc trước khi dùng tại khoa.</p>}
        {searching&&<p className="drawer-count" role="status">{filtered.reduce((n,g)=>n+g.items.length,Number(showLab)+Number(showIBCC))} kết quả</p>}
        <div className="categories">
          {showLab&&<LearningLink query={query} onOpen={destination=>{
            lastPosition.current=body.current.scrollTop;
            setLearning(destination);
          }}/>}
          {showIBCC&&<IBCCLink hits={hits} onOpen={()=>{
            lastPosition.current=body.current.scrollTop;
            setReading(true);
          }}/>}
          {filtered.map(({key,title,items})=>{
            if(key==='academy')return <AcademyLink key={key} query={query} onOpen={event=>{
              studyTrigger.current=event.currentTarget;
              lastPosition.current=body.current.scrollTop;
              setStudying(true);
            }}/>;
            const Icon=icons[key], expanded=searching||current===key;
            if(key==='crrt'||key==='rounds'||key==='daily')return <div className="shortcuts" key={key}>
              <button data-tool={items[0].id} className={'shortcut shortcut-'+key} onClick={()=>open(items[0])}>
                <span className="tile"><Icon size={21}/></span>
                <span>{items[0].title}{key==='crrt'&&<small>Tính theo phương thức lọc hoặc tra liều</small>}</span><ChevronRight size={19}/>
              </button>
              {key==='crrt'&&!searching&&<button className="shortcut shortcut-scores" onClick={()=>browseScores(true)}>
                <span className="tile"><ClipboardList size={21}/></span>
                <span>Thang điểm lâm sàng<small>Chấm điểm và tra cứu theo tình huống</small></span><ChevronRight size={19}/>
              </button>}
            </div>;
            const secondary=items.filter(item=>item.secondary);
            return <section className={'category cat-'+key} key={key}>
              <button aria-expanded={expanded} className="cat-head" onClick={()=>{
                setMore(false);
                if(searching){browseScores(!!items[0].score);setCurrent(key)}else setCurrent(expanded?null:key)
              }}><span className="tile"><Icon size={20}/></span><span>{title}</span><ChevronDown size={18}/></button>
              {expanded&&<div className="cat-links">
                {items.filter(item=>searching||more||!item.secondary).map(item=><button key={item.id} data-tool={item.id} onClick={()=>{setCurrent(key);open(item)}}>{item.title}{item.table&&<small>Tra cứu</small>}<ChevronRight size={16}/></button>)}
                {!searching&&!!secondary.length&&<button className="more-links" aria-expanded={more} onClick={()=>setMore(!more)}>
                  {more?'Thu gọn':'Xem thêm ('+secondary.length+')'}<ChevronDown size={16}/>
                </button>}
              </div>}
            </section>
          })}
        </div>
        {!showLab&&!showIBCC&&!filtered.length&&<div className="empty-list"><Search/><p>Không tìm thấy mục phù hợp.</p><button className="link" onClick={()=>setQuery('')}>Xóa tìm kiếm</button></div>}
        <p className="clinical-note">Dành cho người lớn tại ICU. Kiểm tra đơn vị, giả định của công thức và hướng dẫn tại cơ sở. Chưa thẩm định lâm sàng.</p>
      </>}
      </div>
    </div>}
  </dialog>
}
