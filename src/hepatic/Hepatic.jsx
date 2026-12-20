/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {BookOpen,ChevronRight} from 'lucide-react';
import {language} from '../i18n/locale.js';
import {FeatureHeader} from '../FeatureHeader.jsx';
import {LabForm} from '../icu7/LabForm.jsx';
import {Calculator} from './v9/Calculator.jsx';
import {Reference} from './v9/Reference.jsx';
import {Warnings} from './v9/Answer.jsx';
import {Pick} from './v9/Fields.jsx';
import {cases} from './v9/examples.js';
import tools from './v9/aux.js';
import book from './v9/book.json';
import './v9/liver.css';

const topic=k=>book.sections.find(s=>s.key===k).title;
const tabs={main:'Tính liều',aux:'Tính thêm',cases:'Ca mẫu',reference:'Tra cứu'};
function Examples({read,index,choose}){
  const output=useRef(null);
  function change(i){
    choose(i);
    if(innerWidth<=820)requestAnimationFrame(()=>output.current?.scrollIntoView({block:'start'}));
  }
  const item=cases[index],r=item.result();
  return <div className="il-layout">
    <section className="il-card">
      <h2>Sáu ca mẫu</h2>
      <div className="lv-index">{cases.map(({name},i)=>
        <button key={i} aria-pressed={index===i} onClick={()=>change(i)}><span>{i+1} · {name}</span><ChevronRight size={17}/></button>)}</div>
    </section>
    <section ref={output} className="il-card il-output" aria-live="polite">
      <h2>Ca {index+1} · {item.name}</h2>
      <p className="il-case">{item.inputs}</p>
      <div className="il-answer"><b>{r.headline}</b></div>
      <p>{r.detail}</p>
      <div className="il-steps"><h3>Cách tính</h3>{r.steps.map((s,i)=><p key={i}>{s}</p>)}</div>
      <Warnings items={r.warnings}/>
      <button className="il-link" onClick={()=>read('10')}><BookOpen size={17}/>Đọc ca mẫu gốc</button>
    </section>
  </div>
}
const extraOptions=Object.fromEntries(tools.map(c=>[c.id,c.title]));
// Keep calculations mounted when the user checks a paragraph or table.
export function Hepatic({query,previous,launch}){
  const [tab,select]=useState('main'),[ref,open]=useState({}),[aux,choose]=useState(null);
  const [index,setIndex]=useState(0);
  const calc=tools.find(c=>c.id===aux);
  function go(key){
    if(key==='aux'&&!aux)choose(tools[0].id);
    select(key);window.scrollTo(0,0);
  }
  function read(initial,query=''){
    open({initial,query});go('reference');
  }
  function extra(id){choose(id);select('aux');window.scrollTo(0,0)}
  return <article className="icu-lab liver9" lang="vi" translate="no">
    <FeatureHeader id="hepatic" title="Chỉnh liều khi suy gan" description="Người lớn · Mô phỏng theo bảng hệ số và quy tắc"/>
    {language==='en'&&<p lang="en" className="il-case">Clinical text is shown in the original Vietnamese. For adult simulations only.</p>}
    <div role="group" className="il-books" aria-label="Chọn chức năng">{Object.entries(tabs).map(([key,title])=>
      <button type="button" key={key} aria-pressed={tab===key} onClick={()=>go(key)}>{title}</button>)}</div>
    <div hidden={tab!=='main'}><Calculator {...{query,previous,launch,read,extra}}/></div>
    {calc&&<div hidden={tab!=='aux'}>
      <div className="lv-select"><Pick name="aux" label="Phép tính bổ sung" options={extraOptions}
        value={calc.id} change={(_,id)=>choose(id)}/></div>
      <LabForm calc={calc} key={calc.id} topic={topic(calc.section)}
        related={<button className="il-link il-wide" onClick={()=>read(calc.section)}><BookOpen size={16}/>Đối chiếu mục {calc.section}</button>}/>
    </div>}
    {tab==='cases'&&<Examples read={read} index={index} choose={setIndex}/>}
    {tab==='reference'&&<Reference initial={ref.initial} query={ref.query} onCalculate={()=>go('main')}/>}
    <p className="il-end">Chưa thẩm định lâm sàng. Đối chiếu nhãn thuốc, đơn vị và phác đồ tại cơ sở. Không dùng kết quả mô phỏng làm y lệnh.</p>
  </article>
}
