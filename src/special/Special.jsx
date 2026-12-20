/** @jsxImportSource react */
import {useState} from 'react';
import {ArrowLeft,BookOpen,Calculator,ChevronDown,ChevronRight,CircleAlert,LayoutGrid} from 'lucide-react';
import {FeatureHeader,ToolBadge} from '../FeatureHeader.jsx';
import {LabForm} from '../icu7/LabForm.jsx';
import {scenes,partNames} from './sections.js';
import {findScenes,sectionName,toolsFor} from './index.js';
import {Reader,SearchBar,summaryKeys} from './Reader.jsx';
import '../icu7/dose-lab.css';
import './special.css';

const moveTop=()=>window.scrollTo(0,0);
function SceneLink({scene:s,go}){
  return <button type="button" data-tool={s.id} className={'sp-case sp-part-'+s.part}
    onClick={()=>go(s.id,{filter:s.filter,calc:s.calc?.id})}>
    <ToolBadge id={s.id} group="special"/>
    <span>{s.title}<small>{s.calc?.title||(s.count?s.count+' dòng phù hợp trong mục '+s.chapter:s.hint)}</small></span>
    <ChevronRight size={18}/>
  </button>;
}

function Directory({view,go}){
  const [query,type]=useState(view.browse?.text??'');
  const [part,setPart]=useState(view.browse?.part||view.specialOpen?.part||'A');
  const filtering=!!query.trim();
  const list=filtering?findScenes(query):scenes.filter(s=>s.part===part);
  function remember(text,part){
    view.browse={text,part};
    type(text);setPart(part);
  }
  return <div className="sp-directory">
    <FeatureHeader id="special" title="Chỉnh liều ICU đặc biệt" description="17 tình huống ở người lớn · Mô phỏng và tra liều"/>
    <SearchBar value={query} change={v=>remember(v,part)} label="Tìm tình huống, thuốc, công thức…"/>
    {!filtering&&<div className="sp-tabs" role="group" aria-label="Phần sổ tay">
      {Object.entries(partNames).map(([letter,title])=>
        <button key={letter} type="button" aria-pressed={part===letter} onClick={()=>remember('',letter)}>
          {title}
        </button>)}
    </div>}
    {!filtering&&<h2>{part} · {({A:'Kỹ thuật ngoài cơ thể',B:'Thay đổi sinh lý bệnh',C:'Nhóm bệnh nhân',D:'Công thức và đối chiếu'})[part]}</h2>}
    <div className="sp-cases">{list.map(s=><SceneLink key={s.id} scene={s} go={go}/>)}</div>
    {filtering&&!list.length&&<p className="sp-muted" role="status">Chưa thấy tình huống phù hợp. Thử theo tên hoạt chất hoặc tra bảng tổng hợp dưới đây.</p>}
    {(part==='D'||filtering)&&<Reader key={'summary-'+query} chapters={summaryKeys} initial={query} go={go} external/>}
    {part!=='D'&&!filtering&&<button type="button" className="il-link sp-more" onClick={()=>remember('','D')}>
      <BookOpen size={17}/>Quy tắc chung và tình huống phối hợp<ChevronRight size={17}/>
    </button>}
  </div>;
}

function Switcher({scene,go,reading,read}){
  const options=scenes.filter(s=>s.part===scene.part);
  return <div className="sp-nav">
    <button type="button" className="il-link" onClick={()=>go('special',{part:scene.part})} aria-label="Danh mục tình huống"><LayoutGrid size={17}/>Danh mục</button>
    {options.length>1?<label className="sp-choice">
      <span>{scene.chapter===4?'CRRT':scene.title}</span><ChevronDown size={16}/>
      <select name="scenario" value={scene.id} aria-label="Đổi tình huống" onChange={e=>go(e.target.value)}>
        {options.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}
      </select>
    </label>:<b>Chung</b>}
    <button type="button" className="il-link sp-read" onClick={read}>
      {reading?<><ArrowLeft size={16}/>Tính</>:<><BookOpen size={16}/>Tra cứu</>}
    </button>
  </div>;
}

function Scene({scene,view,go,children}){
  const {chapter}=scene;
  const isFilter=chapter===4;
  const options=toolsFor(chapter);
  const incoming=view.specialOpen||{};
  const [reading,read]=useState(!!(incoming.filter||incoming.focus));
  const [target,focus]=useState(incoming.focus);
  const [selected,select]=useState(incoming.calc||(isFilter?'crrt':options[0]?.id));
  const calc=options.find(c=>c.id===selected);
  const root=isFilter&&selected==='crrt';
  function toggle(key){
    focus(key);read(!reading);moveTop();
  }
  const title=isFilter?'Tính theo phương thức lọc':scene.title;
  const activeName=calc?.title||title;
  return <>
    <div className="icu-lab sp-scope">
      {(!root||reading)&&<FeatureHeader id={scene.id} group="special" title={scene.title}
        caption={reading?'Tra cứu · Mục '+chapter:'Mục '+chapter+' · Người lớn · Đối chiếu nhãn và TDM'}/>}
      <Switcher scene={scene} go={go} reading={reading} read={()=>toggle()}/>
      {reading&&<Reader chapters={[chapter]} go={go} initial={target?'':incoming.filter} focus={target}/>}
      <div hidden={reading}>
        {(isFilter||options.length>1)&&<label className="sp-choice sp-calc">
          <Calculator size={18}/><span>{activeName}</span><ChevronDown size={18}/>
          <select name="special-calc" value={selected} aria-label="Chọn phép tính" onChange={e=>select(e.target.value)}>
            {isFilter&&<option value="crrt">{title}</option>}
            {options.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>}
        {calc&&<LabForm key={calc.id} calc={calc} topic={sectionName(calc.section)}
          related={<button type="button" className="il-link il-wide" onClick={()=>toggle(String(calc.section))}>
            <BookOpen size={16}/>Xem công thức và bảng gốc · Mục {calc.section}</button>}/>}
      </div>
    </div>
    {isFilter&&<div hidden={reading||!root} className="sp-crrt">{children}</div>}
  </>;
}

// Switch between a sheet and its source without unmounting patient inputs.
export function Special({view,launch,children}){
  const id=view.tool.id;
  const scene=scenes.find(s=>s.id===id);
  function go(id,options={}){
    view.specialTarget={id,...options};
    launch(id);
  }
  return <div className="sp-page" lang="vi" translate="no">
    {scene?<Scene key={id} {...{scene,view,go}}>{children}</Scene>:
      <div className="icu-lab sp-scope"><Directory view={view} go={go}/></div>}
    <p className="sp-notice"><CircleAlert size={16}/>Bản mô phỏng chưa thẩm định lâm sàng. Không dùng làm y lệnh. Đối chiếu chỉ định, đơn vị và phác đồ tại cơ sở.</p>
  </div>;
}
