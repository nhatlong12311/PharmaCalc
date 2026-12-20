/** @jsxImportSource react */
import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import {BookOpen,ChevronDown,ChevronRight,ChevronUp,FlaskConical,Search,Table2,X} from 'lucide-react';
import {criteria} from '../hepatic/childPugh.js';
import {FeatureHeader,ToolBadge} from '../FeatureHeader.jsx';
import {matchesText} from './catalog.js';
import {dosePrinciples} from './dose-principles.js';
import {tdmPrinciples} from './tdm-principles.js';
import {ClearanceTable} from './ClearanceTable.jsx';
import {clearanceRows,clearanceSearch} from './guide-clearance-data.js';
import {ReadingVisit,Disclosure,goTo,measured} from './GuideControls.jsx';
import {GuideSources,QuickReference} from './GuideSources.jsx';
import {lookupText} from './guide-sources.js';
import {PracticeCase,ClearanceExample} from './GuideExample.jsx';
import {practiceFor,practiceText,lessonTools,relatedCases} from './guide-practice.js';
import {catalogById} from '../tool-pins.js';
import {toolPath} from '../navigation.js';
import {LearningLink} from './StudyLinks.jsx';
import {Reader} from './ibcc/Reader.jsx';
import {topicById} from './ibcc/library.js';
import './guide.css';
import './guide-look.css';

const art={common:'common',renal:'renal',combined:'combined',crrt:'crrt',
  'tdm-vancomycin-crrt':'crrt','tdm-vancomycin-ihd':'ihd','tdm-colistin':'colistin'};
const drugArt={'Kháng khuẩn':'tdm','Kháng nấm':'icu-tdm','Chống động kinh':'neuro','Tim mạch và chống đông':'cardio','Ghép tạng và thuốc khác':'special'};
const groups=new Map();
for(const item of tdmPrinciples){
  if(!groups.has(item.group))groups.set(item.group,[]);
  groups.get(item.group).push(item);
}
const readings=new Map([...dosePrinciples,...tdmPrinciples].map(x=>[x.id,x]));
function ToolLink({id,children}){
  return <a className="guide-action" data-tool={id} href={'#'+toolPath(id)}>
    <ToolBadge id={id} group={catalogById.get(id)?.group}/><span>{children}</span><ChevronRight size={18}/>
  </a>;
}
function Actions({id}){
  const tool=lessonTools[id];
  const label={tdm:'TDM thuốc',crcl:'Tính độ thanh thải creatinin',colistin:'Liều colistin'}[tool]||catalogById.get(tool)?.title;
  const related=readings.get(relatedCases[id]);
  const slug=related?.id.replace(/^tdm-/,'tdm/');
  return <>
    {tool==='tdm'&&<p className="case-tool-note">Để tính lại ca, chọn {readings.get(id).title}, chọn <b>Hai nồng độ</b>, sau đó mở <b>Nâng cao</b> và chọn <b>Sổ tay ICU</b>. Nhập giờ từ {id==='tdm-vancomycin'?'cuối':'đầu'} truyền.</p>}
    {tool&&<ToolLink id={tool}>Mở công cụ · {label}</ToolLink>}
    {related&&<a href={'#icu/so-tay/'+slug} className="case-connection">
      <BookOpen size={18}/>{related.example?'TDM':'Chỉnh liều'} · {related.title}
    </a>}
  </>;
}
const topics=[['Chỉnh liều',dosePrinciples],...groups];
const doseGroups=[...new Set(dosePrinciples.map(item=>item.group))];
const openingArticles=new Set(['common','crrt','hepatic','renal','combined']);
function findTopics(filter){
  if(!filter)return topics;
  // A number after a drug name can be a level, separate from the name.
  const terms=filter.split(/\s+/);
  const matches=text=>matchesText(text,filter)||(terms.length>1&&terms.every(word=>matchesText(text,word)));
  const body=[];
  const direct=topics.map(([title,items],i)=>[title,items.filter(item=>{
    const label=[i?'TDM':'chỉnh liều',title,item.title,item.subtitle,item.keywords].join(' ');
    if(matches(label))return true;
    const example=item.example?['Ca mô phỏng ví dụ cách lấy mẫu đọc kết quả chỉnh liều',...Object.values(item.example)]:[];
    const notes=item.sections.flatMap(([name,body,meta])=>[name,body,meta?.extra,meta?.detail]);
    notes.push(practiceText(item.id),lookupText(item));
    if(item.id==='crrt')notes.push(clearanceSearch,'Thu nước tiểu 12 giờ 360 mL SCr UCr 48 mg/dL');
    if(matches([label,...notes,...example].join(' ')))body.push(item);
    return false;
  })]);
  return [...direct,['Trong nội dung bài',body]];
}
function ChildPughCriteria(){
  return <Disclosure name="childPugh" className="guide-excerpt">
    <summary>Tra điểm của từng thông số<ChevronDown size={17}/></summary>
    <div className="guide-passage">
      {criteria.map(({key,label,levels})=><div key={key} className="guide-record">
        <strong>{label}</strong>
        <ol>{levels.map((value,i)=><li key={value}><b>{i+1} điểm</b> · {value}</li>)}</ol>
      </div>)}
      <p>Đổi albumin từ g/L sang g/dL bằng cách chia 10. Nếu thuốc chống đông làm thay đổi INR, cần xem lại độ tin cậy của điểm số.</p>
    </div>
  </Disclosure>;
}

function Paragraphs({text}){
  return text.split('\n').map((line,i)=>{
    const formula=/^(?:CL |CrCl niệu |CVVH|Qp |F =|FrEC =|Truyền tĩnh mạch liên tục ổn định ·|Theo AUC₂₄ ·|Phần liều duy trì còn lại)/.test(line)&&/[=≈]/.test(line);
    return <p key={i} className={formula?'guide-formula':undefined}>{measured(line)}</p>;
  });
}

function Reading({item,active,onSelect,filter,alternate,setAlternate}){
  const artwork=item.id.startsWith('hepatic')?'hepatic':art[item.id]||drugArt[item.group]||lessonTools[item.id]||'guide';
  const button=useRef(null);
  const practice=useRef(null);
  const tables=useRef(null);
  const isCRRT=item.id==='crrt';
  const example=practiceFor(item.id);
  const exampleTitle=item.example?.title||example?.title||(isCRRT?'Meropenem · Từ nước tiểu đến liều duy trì':'');
  const drugQuery=filter.replace(/\b(?:CL|CRRT)\b|ngoài thận|ngoai than/gi,' ').trim();
  const query=active&&isCRRT&&drugQuery&&clearanceRows(drugQuery).length?drugQuery:'';
  function fold(){
    onSelect('');
    goTo(button.current);
  }
  function toggle(){
    onSelect(active?'':item.id);
    if(!active)requestAnimationFrame(()=>{
      const el=button.current;
      if(!el)return;
      const top=el.getBoundingClientRect().top;
      if(top<0||top>window.innerHeight*.38)el.scrollIntoView({block:'start'});
    });
  }
  return <article className={'guide-row'+(active?' is-open':'')}>
    <h3><button ref={button} type="button" data-reading={item.id} aria-expanded={active}
        aria-controls={'read-'+item.id} onClick={toggle}>
      <ToolBadge id={artwork}/>
      <span className="guide-caption">{item.title}<small>{item.subtitle}</small></span>
      <ChevronDown size={18}/>
    </button></h3>
    <div className="guide-text" id={'read-'+item.id} hidden={!active}>
      {active&&<>
        <div className="guide-nav" role="group" aria-label={'Thao tác trong bài '+item.title}>
          <button type="button" className="guide-table-link" onClick={()=>goTo(tables.current)}><Table2 size={17}/>Bảng tra</button>
          {exampleTitle&&<button className="guide-case-link" type="button" onClick={()=>goTo(practice.current)}
            aria-label={'Ví dụ · Xem ca mô phỏng · '+exampleTitle}><FlaskConical size={17}/>Ví dụ</button>}
          <button type="button" onClick={fold}>Thu gọn<ChevronUp size={17}/></button>
        </div>
        {example&&<QuickReference practice={example} item={item} target={tables}/>}
        {item.sections.map(([label,body,extra],i)=><section key={label}
            className={label.startsWith('Ví dụ ·')?'guide-illustration':undefined}
            ref={extra?.practice?practice:null} tabIndex={-1}>
          <h4><span>{i+1}</span>{label}</h4>
          <Paragraphs text={body}/>
          {extra?.childPugh&&<ChildPughCriteria/>}
          {extra?.lookup&&<ClearanceTable initialQuery={query} target={tables}/>}
          {extra?.detail&&<Disclosure name={'detail:'+i} className="guide-excerpt">
            <summary>{extra.detail}<ChevronDown size={17}/></summary>
            <div className="guide-passage"><Paragraphs text={extra.extra}/></div>
          </Disclosure>}
          {extra?.practice&&<ClearanceExample/>}
        </section>)}
        {example&&<section ref={practice} tabIndex={-1}>
          <h4><span>{item.sections.length+1}</span>Ví dụ thực hành</h4>
          <PracticeCase practice={example} data={item.example} topic={item.title}
            other={alternate===item.id} onChange={value=>setAlternate(value?item.id:'')}/>
        </section>}
        {isCRRT&&<ToolLink id="crrt">Mở công cụ tính liều khi CRRT</ToolLink>}
        {item.id.startsWith('hepatic')&&<ToolLink id="hepatic">Mở công cụ chỉnh liều khi suy gan</ToolLink>}
        <Actions id={item.id}/>
        <GuideSources item={item}/>
        <button type="button" className="guide-fold" onClick={fold}>Thu gọn</button>
      </>}
    </div>
  </article>;
}

function TdmIntro(){
  return <div className="guide-intro">
    <p><b>Theo dõi nồng độ thuốc (TDM)</b> giúp đánh giá mức phơi nhiễm, hiệu quả và nguy cơ độc tính. Mỗi bài có bảng tra, ca lấy mẫu và một tình huống khác để so sánh.</p>
    <ol>
      <li><b>Chọn đích</b> theo thuốc, chỉ định và cách truyền.</li>
      <li><b>Ghi giờ thực tế</b> của từng liều, lần lấy máu và phiên lọc.</li>
      <li><b>Kiểm tra mẫu</b> trước khi so với đích, chọn cách chỉnh liều và hẹn đo lại.</li>
    </ol>
    <Disclosure name="tdmHint" className="guide-hint">
      <summary><BookOpen size={19}/>Cách lấy mẫu và xử trí khi lệch đích<ChevronDown size={17}/></summary>
      <div>
        <p><b>Đáy hay đỉnh?</b> Nếu liều kế tiếp bắt đầu lúc 20:00, lấy đáy sát trước liều, ví dụ 19:55. Giờ lấy mẫu đỉnh tùy thuốc. Ghi giờ bắt đầu và kết thúc truyền. Mẫu lấy sau pha phân bố có thể cần mô hình tính ngược để ước tính đỉnh (Cmax).</p>
        <p><b>Truyền liên tục.</b> Kiểm tra tốc độ bơm và thời gian gián đoạn. Lấy ở vị trí khác đường truyền thuốc. Chỉ diễn giải là Css khi đã đạt trạng thái ổn định. Với Css ổn định suốt ngày, AUC₂₄ = Css × 24. Không thay Css bằng đáy của truyền ngắt quãng.</p>
        <p><b>Đúng chỉ số và đơn vị.</b> AUC₂₄ là diện tích dưới đường cong nồng độ trong 24 giờ (mg·giờ/L). MIC là nồng độ ức chế tối thiểu của kháng sinh đối với vi sinh vật. Với nồng độ, 1 mg/L = 1 µg/mL = 1.000 ng/mL. INR, aPTT và anti-Xa phản ánh tác dụng chống đông, cần đọc theo phác đồ riêng.</p>
        <p><b>Mẫu có đáng tin?</b> Kiểm tra liều bỏ sót, giờ lấy, nguy cơ lẫn thuốc trong đường truyền và liều xen giữa hai mẫu. Nếu mẫu sai thời điểm, xác minh hoặc lấy lại trước khi dùng để tính liều. Khi albumin thấp, ưu tiên đo phenytoin tự do nếu có thể.</p>
        <p><b>Đang lọc máu.</b> Ghi giờ ngừng máy, chạy lại hoặc thay màng. Sau lọc ngắt quãng, nồng độ vancomycin có thể tăng trở lại trong 3–6 giờ do tái phân bố. Không so mẫu ngay sau lọc với đích trước phiên.</p>
        <p><b>Trong đích.</b> Nếu đáp ứng tốt, chưa có độc tính và tình trạng ổn định, cân nhắc giữ phác đồ và hẹn kiểm tra. Nếu đáp ứng kém, xem lại chẩn đoán, tác nhân và khả năng thuốc đến vị trí điều trị.</p>
        <p><b>Dưới hoặc trên đích.</b> Khi kết quả thấp, kiểm tra liều thực nhận và các yếu tố làm tăng thải trừ. Khi cao, xem lại chức năng gan thận, tương tác và dấu hiệu tích lũy. Nếu nghi độc tính, đánh giá ngay trước liều kế tiếp, không chờ đủ mẫu.</p>
        <p className="guide-formula">Với AUC₂₄ hợp lệ, dược động học tuyến tính và thanh thải ổn định, liều ngày mới ≈ liều ngày cũ × AUC₂₄ đích / AUC₂₄ hiện tại.</p>
        <p><b>Giới hạn.</b> Chỉ dùng nếu hướng dẫn của thuốc cho phép, cùng đường dùng và sinh khả dụng. Tránh áp tỷ lệ đơn giản cho phenytoin, voriconazol hoặc khi chức năng thận và chế độ lọc đang thay đổi. Xem ca từng thuốc để chọn thay đổi lượng dùng, khoảng liều hoặc tốc độ truyền và thời điểm đo lại.</p>
        <div className="guide-source">Nguồn · Chỉnh liều và TDM tại ICU, A0–A2, A4, A7–A8, C0. Sổ tay ICU, mục 3–5, 11.3, 17.3, 18 và 21. Sổ tay công thức ICU, mục 3 và 4.2. Vancomycin khi lọc máu liên tục, mục 1–6.</div>
      </div>
    </Disclosure>
  </div>;
}
export function Guide({view}){
  const [query,setQuery]=useState(view.guide?.query||'');
  const [tdm,setTdm]=useState(view.guide?.tdm||false);
  const [category,setCategory]=useState(view.guide?.category||'');
  const [doseGroup,setDoseGroup]=useState(view.guide?.doseGroup||'');
  const [open,setOpen]=useState(view.guide?.open||'');
  const [alternate,setAlternate]=useState(view.guide?.alternate||'');
  const [reading,setReading]=useState(()=>view.guide?.reading||{});
  const [intro]=useState(()=>view.guide?.intro||{});
  function select(id){setOpen(id);setAlternate('');setReading({})}
  const input=useRef(null);
  const filter=query.trim();
  const results=useMemo(()=>findTopics(filter),[filter]);
  const count=results.reduce((n,[,items])=>n+items.length,0);
  useLayoutEffect(()=>{view.guide={query,tdm,open,category,doseGroup,alternate,reading,intro}},[view,query,tdm,open,category,doseGroup,alternate,reading,intro]);
  useLayoutEffect(()=>{
    // Open a validated lesson link below the fold. Back restores scroll instead.
    if(!view.guide?.open||view.scroll!==undefined)return;
    const frame=requestAnimationFrame(()=>document.querySelector('.guide-row.is-open h3 button')?.scrollIntoView({block:'start'}));
    return ()=>cancelAnimationFrame(frame);
  },[view]);
  function change(text){setQuery(text);select('')}
  function browseIBCC(){
    view.ibccTarget={query:filter.replace(/^(?:ibcc|emcrit)\b\s*/i,'')};
    location.hash='icu/ibcc';
  }
  function changeTab(i){
    if(i===2){
      if(view.ibcc&&!view.ibcc.id)return;
      browseIBCC();
    }else if(view.ibcc)location.hash=i?'icu/so-tay/tdm':'icu';
    else {setTdm(!!i);change('')}
  }
  const topic=view.ibcc?.id?topicById(view.ibcc.id):null;
  const page=topic?'ibcc-'+topic.id:view.ibcc?'ibcc':'guide';
  const heading=view.ibcc
    ?{title:topic?.title||'Internet Book of Critical Care',caption:topic?[topic.group,topic.sub].filter(Boolean).join(' · '):'Sổ tay chỉnh liều'}
    :{title:'Sổ tay chỉnh liều',caption:'Hồi sức tích cực người lớn'};
  const tab=view.ibcc?2:Number(tdm);
  return <div lang="vi" translate="no" className="dose-guide">
    <FeatureHeader id={page} className="guide-heading" {...heading}><LearningLink/></FeatureHeader>
    <div className="guide-tabs" role="group" aria-label="Chủ đề">
      {['Chỉnh liều','TDM theo thuốc','IBCC'].map((label,i)=><button key={label} type="button"
        data-tool={i===2?'ibcc':view.ibcc?'guide':undefined}
        aria-pressed={tab===i} onClick={()=>changeTab(i)}>{label}</button>)}
    </div>
    {view.ibcc?<Reader view={view}/>:<>
    <div className="guide-find">
      <Search size={19}/><input ref={input} type="search" placeholder="Tìm thuốc, CRRT, suy gan…" aria-label="Tìm trong nguyên tắc chỉnh liều và TDM" value={query} onChange={e=>change(e.target.value)}/>
      {query&&<button aria-label="Xóa tìm kiếm" onClick={()=>{change('');input.current.focus()}}><X size={18}/></button>}
    </div>
    {filter&&<div className="guide-search-info">
      <p className="guide-count" role="status">{count?count+' mục chỉnh liều và TDM':'Chưa tìm thấy. Thử tên hoạt chất hoặc tên kỹ thuật lọc.'}</p>
      <button type="button" data-tool="ibcc" onClick={browseIBCC}>Tra trong IBCC <ChevronRight size={16}/></button>
    </div>}
    {!filter&&<>
      {tdm?<ReadingVisit.Provider value={intro}><TdmIntro/></ReadingVisit.Provider>:<p className="guide-about">Mở một bài để tra thông số, xem cách tính liều và so sánh khi dữ kiện thay đổi. Các ca mô phỏng chỉ dùng để học.</p>}
      <div className="guide-filter">
        <select aria-label={tdm?'Nhóm thuốc':'Nhóm nguyên tắc'} value={tdm?category:doseGroup}
          onChange={e=>{(tdm?setCategory:setDoseGroup)(e.target.value);select('')}}>
          <option value="">{tdm?'Tất cả nhóm thuốc':'Tất cả '+dosePrinciples.length+' chủ đề'}</option>
          {(tdm?[...groups.keys()]:doseGroups).map(name=><option key={name}>{name}</option>)}
        </select>
        <ChevronDown size={18}/>
      </div>
    </>}
    <ReadingVisit.Provider value={reading}>
    {results.map(([group,items],i)=>{
      if(!items.length||(!filter&&(tdm!==!!i||(tdm&&category&&group!==category))))return null;
      return <section className="guide-group" key={group}>
        {(filter||(i>0&&!category))&&<h2>{group}</h2>}
        {items.filter(item=>filter||tdm||!doseGroup||item.group===doseGroup).map((item,index)=>{
          const title=!filter&&!tdm&&!doseGroup&&(index===0?'Bắt đầu chỉnh liều':
            !openingArticles.has(item.id)&&items[index-1].group!==item.group?item.group:'');
          return <div key={item.id}>
            {title&&<h2>{title}</h2>}
            <Reading item={item} active={item.id===open} onSelect={select} filter={filter}
              alternate={alternate} setAlternate={setAlternate}/>
          </div>;
        })}
      </section>
    })}
    </ReadingVisit.Provider>
    <p className="guide-limit">Dùng để tra cứu và học tập. Đối chiếu nguồn, nhãn thuốc và quy trình tại cơ sở trước khi áp dụng.</p>
    </>}
  </div>;
}
