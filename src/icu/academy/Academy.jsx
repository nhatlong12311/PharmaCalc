/** @jsxImportSource react */
import {useImperativeHandle,useLayoutEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,ChevronDown,ChevronRight,ClipboardCheck,GraduationCap,Search,X,ExternalLink} from 'lucide-react';
import {language} from '../../i18n/locale.js';
import {lessons,weeks,topics,chapters,rounds,checklist,digest,workshops,sources,
  num,weekOf,readProgress,toggleProgress,recordChoice,relatedTopics,relatedStudies,
  initialQuery,findStudy} from './model.js';
import './academy.css';

const names={lesson:'Bài',topic:'Chuyên đề',round:'Hồ sơ K',chapter:'Chương',study:'Y văn',check:'Thực hành'};
const tabs=[['lesson','12 tuần'],['topic','Chuyên đề'],['round','Hồ sơ K'],['chapter','ACCP'],['study','Y văn']];
const disclaimer='Chỉ tự học với ca giả định ở người lớn. Kiểm tra nguồn, chế phẩm, đơn vị và quy trình bệnh viện với ê-kíp. Không dùng làm y lệnh hay tự chỉnh máy thở.';

export function AcademyLink({onOpen,query}){
  const en=language==='en',find=initialQuery(query);
  return <button className="shortcut shortcut-course" onClick={onOpen}>
    <span className="tile"><GraduationCap size={22}/></span>
    <span>{en?'ICU pharmacy course':'Học dược lâm sàng ICU'}
      <small>{find?(en?'See matches in Vietnamese lessons':'Xem kết quả trong học liệu'):(en?'12 weeks · 84 lessons in Vietnamese':'12 tuần · 84 bài · 33 chuyên đề')}</small>
    </span><ChevronRight size={19}/>
  </button>
}

function Row({onClick,label,title,checked,icon}){
  return <button className="study-row" onClick={onClick}>
    {icon}<span>{label&&<small>{label}</small>}{title}</span>
    {checked&&<Check size={18} aria-label="Đã học"/>}<ChevronRight size={16}/>
  </button>
}
function Entry({kind,item,ctx}){
  const {id}=item,lesson=kind==='lesson';
  const label=names[kind]+(kind==='check'?'':' '+num(id))+
    (lesson?' · Tuần '+num(weekOf(id))+(id%7?'':' · Tổng kết'):kind==='round'?' · Bài '+num(id):'');
  return <Row label={label} title={item.title||item.when} checked={lesson&&ctx.done.includes(id)}
    onClick={()=>ctx.go(kind,id)}/>;
}
function Entries({kind,items,ctx,label}){
  if(!items.length)return null;
  return <section className="study-links">{label&&<h3>{label}</h3>}
    <div className="study-card">{items.map(item=><Entry key={item.id} {...{kind,item,ctx}}/>)}</div>
  </section>;
}
function Score({attempts}){
  const total=Object.keys(attempts).length;
  const right=rounds.filter(r=>attempts[r.id]?.first===r.key).length;
  return <p className="st-muted">Đã thử {total}/21 · Đúng lần đầu {right}/{total}. Điểm chỉ giữ trong lần mở này.</p>;
}
function Library({ctx,query,setQuery,tab,setTab,expanded,setExpanded}){
  const {done,attempts,saved}=ctx;
  const next=lessons.find(l=>!done.includes(l.id));
  const results=query.trim()?findStudy(query):null;
  const count=done.length;
  return <>
    <section className="study-welcome">
      <div className="st-between"><strong>Dược lâm sàng ICU</strong><b>{count}/84 bài</b></div>
      <progress aria-label="Bài tự xác nhận đã học" max={84} value={count}/>
      <div className="st-between">
        <span className="st-muted">{saved?'Tự đánh dấu trên thiết bị':'Không lưu được trên thiết bị'}</span>
        <button className="st-primary" onClick={()=>{setQuery('');setTab('lesson');setExpanded(weekOf(next?.id||84)-1);ctx.go('lesson',next?.id||84)}}>
          {next?(count?'Học tiếp · ':'Bắt đầu · ')+num(next.id):'Ôn bài 84'} <ArrowRight size={16}/>
        </button>
      </div>
    </section>
    <div className="drawer-search">
      <Search size={18}/><input type="search" aria-label="Tìm trong học liệu" value={query}
        placeholder="Bài 08, sốc, ARDS, vancomycin…" onChange={e=>setQuery(e.target.value)}/>
      {query&&<button aria-label="Xóa từ khóa" className="st-clear" onClick={()=>setQuery('')}><X size={17}/></button>}
    </div>
    <div role="group" aria-label="Chọn nhóm học liệu" className="study-tabs">
      {tabs.map(([key,label])=><button key={key} aria-pressed={!results&&tab===key} onClick={()=>{setQuery('');setTab(key)}}>{label}</button>)}
    </div>
    {results?<>
      <p role="status" className="st-muted">{results.length?'Tìm thấy '+results.length+' mục':'Không có kết quả. Thử tên thuốc hoặc số bài từ 01 đến 84.'}</p>
      <div className="study-card">{results.map(item=><Entry key={item.kind+item.id} kind={item.kind} {...{item,ctx}}/>)}</div>
    </>:tab==='lesson'?<>
      <div className="study-weeks">{weeks.map((week,i)=>{
        const complete=week.lessons.filter(l=>done.includes(l.id)).length;
        return <section key={i} className="study-card">
          <button className="study-week" aria-expanded={expanded===i} onClick={()=>setExpanded(expanded===i?-1:i)}>
            <span className="study-num">{num(i+1)}</span>
            <span>{week.title}<small>Bài {num(i*7+1)}–{num(i*7+7)} · Đã học {complete}/7</small></span>
            <ChevronDown size={17}/>
          </button>
          {expanded===i&&week.lessons.map(item=><Entry key={item.id} kind="lesson" {...{item,ctx}}/>)}
        </section>
      })}</div>
    </>:tab==='topic'?<>
      <p className="st-muted">33 chuyên đề có ca riêng, lời giải và gợi ý giao ban. Học thêm tùy nhu cầu.</p>
      {[...new Set(topics.map(t=>t.group))].map(group=><Entries key={group} kind="topic" label={group}
        items={topics.filter(item=>item.group===group)} ctx={ctx}/>)}
    </>:tab==='chapter'?<>
      <p className="st-muted">Tra 20 chương theo mục lục ACCP Updates in Therapeutics® 2023, Critical Care Pharmacy Preparatory Review and Recertification Course. Chọn chương để xem bài và chuyên đề liên quan.</p>
      <Entries kind="chapter" items={chapters} ctx={ctx}/>
    </>:tab==='round'?<>
      <p>Ca mô phỏng người 68 tuổi, 64 kg sau mổ ổ bụng. Luyện 21 quyết định trong ba tuần đầu. Mỗi mốc có ba phương án và phản hồi riêng.</p>
      <Score attempts={attempts}/>
      <Entries kind="round" items={rounds} ctx={ctx}/>
    </>:<>
      <h3>Bản tin 01 · 14/12/2026</h3>
      <p className="st-muted">5 nghiên cứu công bố từ 07 đến 13/12/2026. Đây là số lưu trữ. Các bài nghiên cứu được tách riêng với hướng dẫn chuyên ngành.</p>
      <Entries kind="study" items={digest} ctx={ctx}/>
      <h3>Ba điểm thực hành</h3>
      <ol><li>Xác nhận đích MAP và tiêu chí đánh giá lại khi thay đổi mức hỗ trợ.</li>
      <li>Đọc glucose, kali, toan kiềm và insulin theo cùng mốc thời gian.</li>
      <li>Rà độc lập chức năng thận, thời gian dùng kháng sinh và dữ liệu đầu vào của mô hình Bayesian.</li></ol>
    </>}
    {!results&&<div className="study-card"><Row label="Thực hành · 5–10 phút" title="Rà soát cuối ngày" icon={<ClipboardCheck size={20}/>} onClick={()=>ctx.go('check',1)}/></div>}
    <p className="st-muted">Tiến độ chỉ tính các bài tự xác nhận, tách khỏi lịch gửi, Workspace, đồng bộ ghim và điểm làm ca. {disclaimer}</p>
  </>;
}

function Answer({title,children}){
  return <details className="study-answer"><summary>{title}</summary><div>{children}</div></details>;
}
function Quiz({pair}){
  return <Answer title={pair[0]}><p>{pair[1]}</p></Answer>;
}
function References({ids}){
  return <section data-section="refs" tabIndex={-1}>
    <h3>Nguồn đối chiếu</h3>
    <p className="st-muted">Các hướng dẫn, nghiên cứu và nhãn thuốc dưới đây được dẫn riêng với phần ACCP 2023. Cần mạng để mở nguồn gốc.</p>
    <ul className="study-refs">{[...new Set(ids)].map(id=>{
      const {url,label}=sources[id];
      return <li key={id}><a href={url} target="_blank" rel="noopener noreferrer">{label} <ExternalLink size={13}/></a></li>;
    })}</ul>
  </section>;
}
function Blocks({list}){
  return list.map((block,i)=>{
    if(typeof block==='string')return <p key={i}>{block}</p>;
    if(Array.isArray(block)){
      const [kind,text]=block;
      return kind==='heading'?<h3 key={i}>{text}</h3>:<p key={i} className={'st-'+kind}>{text}</p>;
    }
    if(block.table){
      const [heads,...rows]=block.table;
      return <div key={i} className="study-grid">
        {heads.length>3&&<small className="st-pan">Cuộn ngang để xem đủ {heads.length} cột</small>}
        <div className="study-table" role="region" tabIndex={0} aria-label={'Bảng '+heads[0]}>
        <table><thead><tr>{heads.map((cell,j)=><th scope="col" key={j}>{cell}</th>)}</tr></thead>
          <tbody>{rows.map((row,k)=><tr key={k}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody>
        </table>
        </div>
      </div>;
    }
    return <section className="study-case" key={i}>
      <span className="st-kicker">Ca giả định</span><h3>{block.case}</h3>
      <Blocks list={block.body}/><Answer title="Mở lời giải và cách trao đổi"><p>{block.answer}</p></Answer>
    </section>;
  });
}
function Plot({plot}){
  return <Answer title={'Xem biểu đồ · '+plot.title}>
    {plot.units.map((unit,j)=>{
      const max=Math.max(...plot.rows.map(row=>row[j+1]));
      return <div className="st-plot" key={j}><b>{unit}</b>{plot.rows.map(([label,...values])=>
        <div key={label}><span>{label}</span><i aria-hidden="true" style={{width:values[j]*100/max+'%'}}/>
          <b>{values[j].toLocaleString('vi-VN')}</b></div>)}</div>;
    })}<p>{plot.caption}</p>
  </Answer>;
}
function SelfCheck({items}){
  const [marked,setMarked]=useState([]);
  return <Answer title={'Tự chấm giao ban · '+marked.length+'/'+items.length}>
    <p className="st-muted">Tự trình bày trong 30 giây. Đánh dấu điều đã làm được và nói lại phần còn thiếu. Dấu chọn sẽ mất khi rời mục này.</p>
    {items.map((criterion,i)=><label className="st-check" key={i}>
      <input type="checkbox" checked={marked.includes(i)} onChange={e=>setMarked(e.target.checked?[...marked,i]:marked.filter(k=>k!==i))}/>
      {criterion}</label>)}
  </Answer>;
}
function ChapterLinks({ids,ctx}){
  return <div className="study-chapters">{ids.map(id=>
    <button key={id} onClick={()=>ctx.go('chapter',id)}>Chương {num(id)} · {chapters[id-1].title} <ChevronRight size={14}/></button>)}</div>;
}
function Round({round,ctx,standalone=false}){
  const {id,choices,key}=round,choice=choices.find(c=>c.key===ctx.attempts[id]?.last);
  return <section data-section="round" tabIndex={-1} className="study-case">
    <span className="st-kicker">Hồ sơ K · {num(id)}/21</span>
    <h3>{round.when}</h3><p className="st-muted">Ca mô phỏng xuyên suốt ba tuần đầu, độc lập với ca trong bài. Người 68 tuổi, 64 kg sau mổ ổ bụng.</p>
    <p>{round.stem}</p>
    {choices.map(c=><button className="study-choice" key={c.key} aria-pressed={choice===c}
      onClick={()=>ctx.choose(round,c.key)}><b>{c.key}</b>{c.label}</button>)}
    <div role="status">{choice&&<p className={choice.key===key?'st-formula':'st-warning'}>
      <b>{choice.key===key?'Phù hợp. ':'Cần xem lại. '}</b>{choice.why}</p>}</div>
    <Answer title="Đối chiếu cả ba phương án">{choices.map(c=>
      <p key={c.key}><strong>{c.key} · {c.key===key?'Phù hợp':'Cần xem lại'}</strong> — {c.why}</p>)}</Answer>
    <Score attempts={ctx.attempts}/>
    {standalone&&<div className="st-between">
      <button className="st-outline" onClick={()=>ctx.go('lesson',id)}>Bài {num(id)}</button>
      {id<21&&<button className="st-primary" onClick={()=>ctx.go('round',id+1,true)}>Mốc {num(id+1)} <ArrowRight size={15}/></button>}
    </div>}
  </section>;
}

function Workshop({extra}){
  return <section data-section="extra" tabIndex={-1} className="study-case">
    <span className="st-kicker">Luyện chuyên sâu · Ca giả định</span>
    <h3>{extra.title}</h3><Blocks list={extra.scenario}/>
    {extra.tasks.map((pair,i)=><Quiz key={i} pair={pair}/>)}
    <h4>Đối chiếu bằng chứng</h4><p>{extra.discussion}</p>
  </section>;
}
function Lesson({lesson,ctx}){
  const {id,title,goal,pre,blocks,plot,accp,challenge,quiz,points,refs}=lesson;
  const week=weekOf(id),done=ctx.done.includes(id),extra=workshops[id],round=rounds[id-1];
  const start=blocks.findIndex(b=>b.case);
  const steps=[['base','Nền tảng'],['accp','ACCP 2023'],['case','Giải ca'],...(extra?[['extra','Chuyên sâu']]:[]),
    ...(round?[['round','Hồ sơ K']]:[]),['quiz','Tự kiểm tra'],['refs','Nguồn']];
  const review=[id-1,id-7,id-21].filter(n=>n>0);
  return <article>
    <div className="st-kicker">Tuần {num(week)} · Bài {num(id)}/84 · Buổi {(id-1)%7+1}/7</div>
    <h2>{title}</h2>
    <p className="st-muted">{weeks[week-1].title} · {id%7?'Tự học':'Tổng kết tuần'}</p>
    <p className="st-goal">{goal}</p>
    <div className="study-jumps">{steps.map(([key,name])=><button key={key} onClick={e=>{
      const target=e.currentTarget.closest('article').querySelector('[data-section="'+key+'"]');
      target?.scrollIntoView({block:'start'});
      target?.focus({preventScroll:true});
    }}>{name}</button>)}</div>
    <Answer title="Chuẩn bị buổi học 45 phút">
      <p><b>Kiến thức nền</b> · {pre}</p>
      <ol><li>10 phút đọc phần nền tảng và làm lại ví dụ, kiểm từng đơn vị.</li>
        <li>7 phút giải câu ACCP, nêu giả định và dữ liệu thiếu.</li>
        <li>18 phút xử lý ca{extra?' và bài tính mở rộng':''}{round?', chọn phương án ở Hồ sơ K':''}. Viết lời giao ban, chỉ rõ dấu hiệu buộc thay đổi nhận định.</li>
        <li>10 phút phản biện, làm ba câu rồi mở lời giải và tự chấm. Ôn lại một câu cũ nếu có.</li></ol>
      <p className="st-muted">{disclaimer}</p>
    </Answer>
    <section data-section="base" tabIndex={-1}><Blocks list={blocks.slice(0,start)}/>{plot&&<Plot plot={plot}/>}</section>
    <section className="study-bridge" data-section="accp" tabIndex={-1}>
      <span className="st-kicker">Đọc kèm ACCP 2023</span>
      <h3>{accp.title}</h3><p>{accp.stem}</p><p><b>{accp.question}</b></p>
      <Answer title="Đối chiếu lập luận"><p>{accp.answer}</p></Answer>
      <p className="st-muted">Bài tập biên soạn theo chủ đề của ACCP 2023. Xem riêng hướng dẫn và nghiên cứu cập nhật ở cuối bài.</p>
      <ChapterLinks ids={accp.chapters} ctx={ctx}/>
    </section>
    <section data-section="case" tabIndex={-1}><Blocks list={blocks.slice(start)}/></section>
    {extra&&<Workshop extra={extra}/>}
    {round&&<Round round={round} ctx={ctx}/>}
    <section data-section="quiz" tabIndex={-1}>
      <h3>Phản biện khi đi buồng</h3><p>{challenge[0]}</p>
      <Answer title="So với lập luận gợi ý"><p>{challenge[1]}</p></Answer>
      <h3>Tự kiểm tra</h3>
      {quiz.map((pair,i)=><Quiz key={i} pair={pair}/>)}
      {!!review.length&&<Answer title="Ôn cách quãng">
        {review.map((n,i)=><Quiz key={n} pair={['Bài '+num(n)+' · '+lessons[n-1].quiz[i][0],lessons[n-1].quiz[i][1]]}/>)}
      </Answer>}
      <h3>Ba điểm cần nhớ</h3><ol>{points.map((p,i)=><li key={i}>{p}</li>)}</ol>
      <SelfCheck items={weeks[week-1].skills}/>
    </section>
    <Entries kind="topic" items={relatedTopics(id)} label="Chuyên đề liên quan" ctx={ctx}/>
    <Entries kind="study" items={relatedStudies('lessons',id)} label="Y văn liên quan" ctx={ctx}/>
    <References ids={[...refs,...(extra?.refs||[])]}/>
    <p className="st-muted">{disclaimer}</p>
    <div className="study-end">
      <button className={done?'st-outline':'st-primary'} aria-pressed={done} onClick={()=>ctx.toggle(id)}>
        <Check size={18}/> {done?'Đã học · Bỏ đánh dấu':'Đánh dấu đã học'}
      </button>
      <span role="status" className="st-muted">{ctx.done.length}/84 bài tự xác nhận{ctx.saved?' trên thiết bị.':'. Không lưu được, chỉ giữ trong lần mở này.'}</span>
      <div className="st-between">
        {id>1&&<button className="st-outline" onClick={()=>ctx.go('lesson',id-1,true)}><ArrowLeft size={15}/> Bài {num(id-1)}</button>}
        <button className="st-outline" onClick={ctx.home}>Mục lục</button>
        {id<84&&<button className="st-outline" onClick={()=>ctx.go('lesson',id+1,true)}>Bài {num(id+1)} <ArrowRight size={15}/></button>}
      </div>
    </div>
  </article>;
}

function Reading({item,ctx,kind}){
  const {id,title}=item;
  return <article>
    <div className="st-kicker">{names[kind]} {num(id)} · {kind==='topic'?item.group:kind==='study'?item.date:'ACCP 2023'}</div>
    <h2>{title}</h2>
    {kind==='topic'?<>
      <p>{item.intro}</p><section className="study-case"><h3>Ca giả định</h3><p>{item.question}</p>
        <Answer title="Lời giải và gợi ý giao ban"><p>{item.answer}</p><p><b>Khi đi buồng</b> · {item.handover}</p></Answer>
      </section>
      <h3>Đọc kèm ACCP 2023</h3><ChapterLinks ids={item.chapters} ctx={ctx}/>
      <Entries kind="lesson" items={item.related.map(n=>lessons[n-1])} label="Bài liên quan" ctx={ctx}/>
      <Entries kind="study" items={relatedStudies('topics',id)} label="Y văn liên quan" ctx={ctx}/>
      <References ids={item.refs}/>
    </>:kind==='chapter'?<>
      <p lang="en">{item.english}</p>
      <p className="st-muted">Chỉ mục chủ đề và bài tự học do người soạn xây dựng dựa trên ACCP Critical Care Pharmacy 2023. Khuyến cáo mới được ghi riêng trong từng bài.</p>
      <Answer title="Chủ đề trong chương"><ul>{item.keywords.map((k,i)=><li key={i}>{k}</li>)}</ul></Answer>
      <Entries kind="lesson" items={lessons.filter(l=>l.accp.chapters.includes(id))} label="Bài học" ctx={ctx}/>
      <Entries kind="topic" items={topics.filter(t=>t.chapters.includes(id))} label="Chuyên đề" ctx={ctx}/>
    </>:<>
      <p lang="en"><i>{item.original}</i></p>
      <p className="st-muted">{item.journal} · Bản tin 01 ngày 14/12/2026</p>
      <a className="st-doi" href={'https://doi.org/'+item.doi} target="_blank" rel="noopener noreferrer">DOI {item.doi} <ExternalLink size={14}/></a>
      <h3>Thiết kế và quần thể</h3><p>{item.design}</p>
      <h3>Kết quả chính</h3><p>{item.results}</p>
      <h3>Hạn chế và độ chắc chắn</h3><p>{item.limits}</p>
      <h3>Dược sĩ cần rà soát</h3><p>{item.apply}</p>
      <Entries kind="lesson" items={item.lessons.map(n=>lessons[n-1])} label="Liên hệ bài học" ctx={ctx}/>
      <Entries kind="topic" items={item.topics.map(n=>topics[n-1])} label="Chuyên đề" ctx={ctx}/>
    </>}
    <p className="st-muted">{disclaimer}</p>
  </article>;
}
function DayReview(){
  return <article>
    <div className="st-kicker">Thực hành · 5–10 phút</div><h2>Rà soát cuối ngày</h2>
    <p>Chọn nhóm liên quan để tự rà soát. Dấu chọn mất khi rời mục này. Chỉ ghi tại hệ thống được bệnh viện cho phép, bỏ thông tin nhận diện.</p>
    {checklist.map(([name,items],i)=><section key={i} className="study-case">
      <h3>{name}</h3>{items.map((text,j)=><label className="st-check" key={j}><input type="checkbox"/>{text}</label>)}
    </section>)}
    <h3>Mẫu bàn giao trống</h3>
    <div className="st-template">{[
      'Dữ kiện thực và mốc giờ …','Nhận định cần xác minh …','Thông tin còn thiếu …',
      'Thuốc, xét nghiệm và dấu hiệu cần theo dõi …','Đề xuất cần ê-kíp thẩm định …',
      'Đã trao đổi / chờ xác nhận / người phản hồi …','Một câu hỏi cần tra cứu …',
      'Tối đa ba việc cho ngày tới …','Liên hệ bài đang học và một điều cần kiểm chứng …'
    ].map(line=><p key={line}>{line}</p>)}</div>
  </article>;
}

export function Academy({backRef,onReturn,onClose,initial,standalone=false}){
  const [progress,setProgress]=useState(readProgress);
  const [expanded,setExpanded]=useState(()=>{
    const next=lessons.find(l=>!progress.done.includes(l.id));
    return weekOf(next?.id||84)-1;
  });
  const [attempts,setAttempts]=useState({});
  const [query,setQuery]=useState(()=>initialQuery(initial)),[tab,setTab]=useState('lesson');
  const [page,setPage]=useState(null);
  const body=useRef(null),head=useRef(null),stack=useRef([]),restore=useRef(null);
  function go(kind,id,replace=false){
    if(!replace){
      const opened=Array.from(body.current.querySelectorAll('details'),node=>node.open);
      stack.current.push({page,y:body.current.scrollTop,opened});
    }
    restore.current=null;
    setPage({kind,id});
  }
  function back(){
    const previous=stack.current.pop();
    if(!previous)return onReturn?.();
    restore.current=previous;
    setPage(previous.page);
  }
  function home(){
    stack.current=[];restore.current=null;
    setQuery('');setTab('lesson');setExpanded(weekOf(page.id)-1);setPage(null);
  }
  useImperativeHandle(backRef,()=>back);
  useLayoutEffect(()=>{
    const prev=restore.current;
    if(prev)body.current.querySelectorAll('details').forEach((node,i)=>{node.open=!!prev.opened[i]});
    body.current.scrollTop=prev?.y||0;
    head.current.focus({preventScroll:true});
  },[page]);
  const ctx={...progress,go,home,attempts,
    toggle:id=>setProgress(toggleProgress(progress.done,id)),
    choose:(r,k)=>setAttempts(a=>recordChoice(a,r,k))};
  const {kind,id}=page||{};
  const title=!page?'Học dược lâm sàng ICU':names[kind]+(kind==='check'?'':' '+num(id));
  // On a rapid series of Back/Escape requests a native dialog can issue a
  // non-cancelable close. Handle keyboard navigation before that default action.
  function escape(event){
    if(standalone||event.key!=='Escape'||event.nativeEvent.isComposing)return;
    event.preventDefault();
    event.stopPropagation();
    if(event.repeat)return;
    if(event.target.type==='search'&&query)setQuery('');
    else back();
  }
  return <div className="drawer-in study" lang="vi" onKeyDown={escape}>
    <div className="drawer-top">
      {(!standalone||page)&&<button className="icon-btn" aria-label={page?'Quay lại':'Trở lại sổ tay'} onClick={back}><ArrowLeft size={21}/></button>}
      <h2 id="drawer-title" ref={head} tabIndex={-1}>{title}</h2>
      {standalone?(page&&<button className="st-outline" onClick={()=>{stack.current=[];restore.current=null;setPage(null)}}>Mục lục</button>):
        <button className="icon-btn" aria-label="Đóng sổ tay" onClick={onClose}><X size={21}/></button>}
    </div>
    <div className="drawer-content" ref={body}>
      <div className="study-body" key={kind?kind+id:'index'}>
        {!page?<Library {...{ctx,query,setQuery,tab,setTab,expanded,setExpanded}}/>:
          kind==='lesson'?<Lesson lesson={lessons[id-1]} ctx={ctx}/>:
          kind==='round'?<Round round={rounds[id-1]} ctx={ctx} standalone/>:
          kind==='check'?<DayReview/>:
          <Reading item={{topic:topics,chapter:chapters,study:digest}[kind][id-1]} ctx={ctx} kind={kind}/>}
        {page&&<button className="st-outline st-page-back" onClick={back}><ArrowLeft size={15}/> Quay lại</button>}
      </div>
    </div>
  </div>;
}
