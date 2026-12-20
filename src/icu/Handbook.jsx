import {t} from '../i18n/translate.js';
import {useLayoutEffect, useState} from 'react';
import {ChevronDown,ChevronRight,Search,SquareFunction} from 'lucide-react';
import {FeatureHeader,ToolBadge} from '../FeatureHeader.jsx';
import {handbookGroups,matchesText,searchGroups} from './catalog.js';
import {scoreGroups} from './scores/index.js';
import {DoseDirectory,families} from '../icu7/Directory.jsx';
import {DoseLab} from '../icu7/DoseLab.jsx';
import {Hepatic} from '../hepatic/Hepatic.jsx';
import {IcuCalculator,Source} from './Calculator.jsx';
import {Special} from '../special/Special.jsx';

function Reference({item,query,launch}){
  const merged={'ihd-drugs':'sp-ihd','ecmo-drugs':'sp-ecmo','ecmo-sedation':'sp-ecmo'}[item.id];
  const [checked,setChecked]=useState([]);
  const rows=item.table?.slice(1)??[];
  const [filter,setFilter]=useState(()=>(item.score||item.source)&&rows.some(row=>matchesText(row.flatMap(s=>[s,t(s)]).join(' '),query))?query:'');
  const visible=rows.filter(row=>matchesText(row.flatMap(s=>[s,t(s)]).join(' '),filter));
  return <article className="reference">
    <FeatureHeader id={item.id} group={item.group} title={item.title} caption={item.checks?'Bảng kiểm':'Tra cứu'}/>
    <p>{item.lead}</p>
    {merged&&<button type="button" className="il-link" onClick={()=>launch(merged)}>
      <SquareFunction size={17}/>Tính và tra bảng đã gộp · Mục {merged==='sp-ihd'?'5':'8'}<ChevronRight size={16}/></button>}
    {item.table&&<>
      {(item.score||rows.length>6)&&<div className="icu-search"><Search size={18}/><input type="search" placeholder="Tìm trong bảng" aria-label="Tìm trong bảng" value={filter} onChange={e=>setFilter(e.target.value)}/></div>}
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
export function Handbook({view,launch,...props}){
  const {tool}=view;
  if(tool?.special||tool?.id==='crrt')return <Special key={tool.id} {...{view,launch}}>
    {tool.id==='crrt'&&<IcuCalculator calc={tool} {...props}/>}
  </Special>;
  if(tool?.lab)return <DoseLab calc={tool.lab} launch={launch}/>;
  if(view.category&&families[view.category]){
    const group=handbookGroups.find(g=>g.key===view.category);
    return <DoseDirectory {...{group,view,launch}}/>;
  }
  if(tool?.id==='hepatic')return <Hepatic launch={launch} query={view.filter} previous={props.forms['child-pugh']}/>;
  if(tool)return tool.fields?<IcuCalculator calc={tool} {...props}/>:<Reference item={tool} query={view.filter||''} launch={launch}/>;
  return <Index {...{view,launch}}/>;
}

function Index({view,launch}){
  const {category,browse}=view;
  const scores=category==='scores';
  const group=handbookGroups.find(g=>g.key===category);
  const [query,setQuery]=useState(browse?.query||'');
  const [current,setCurrent]=useState(browse?.current||null);
  const [more,setMore]=useState(browse?.more||false);
  const searching=!!query.trim();
  const scope=group?[group]:scoreGroups;
  const filtered=searchGroups(query,scope,t);
  useLayoutEffect(()=>{view.browse={query,current,more}},[view,query,current,more]);
  function open(item){launch(item.id)}
  return <section className="handbook">
    <FeatureHeader id={category} title={group?group.title:'Thang điểm lâm sàng'}
      caption={scores?'SOFA, GCS, 4T…':'MAP, QTc, P/F…'}/>
    <div className="icu-search"><Search size={19}/><input type="search" value={query} placeholder={scores?'Tìm thang điểm, bệnh cảnh…':'Tìm công thức, thuốc, thang điểm…'} aria-label={scores?'Tìm thang điểm':'Tìm trong nhóm'} onChange={e=>setQuery(e.target.value)}/></div>
    {scores&&!searching&&<p className="icu-count">Chọn nhóm để chấm điểm hoặc tra cứu. Cần đối chiếu phiếu gốc trước khi dùng tại khoa.</p>}
    {searching&&<p className="icu-count" role="status">{filtered.reduce((n,g)=>n+g.items.length,0)} kết quả</p>}
    <div className="categories">
      {filtered.map(({key,title,items})=>{
        const expanded=!!group||searching||current===key;
        if(key==='daily')return <div className="shortcuts" key={key}>
          <button data-tool={items[0].id} className="shortcut shortcut-daily" onClick={()=>open(items[0])}>
            <ToolBadge id={items[0].id} group={key}/>
            <span>{items[0].title}</span><ChevronRight size={19}/>
          </button>
        </div>;
        const secondary=items.filter(item=>item.secondary);
        return <section className={'category cat-'+key} key={key}>
          {!group&&(searching?<h2 className="cat-head"><ToolBadge id={key}/>{title}</h2>:
            <button aria-expanded={expanded} className="cat-head" onClick={()=>{
              setMore(false);setCurrent(expanded?null:key)
            }}><ToolBadge id={key}/><span>{title}</span><ChevronDown size={18}/></button>)}
          {expanded&&<div className="cat-links">
            {items.filter(item=>group||searching||more||!item.secondary).map(item=><button key={item.id} data-tool={item.id} onClick={()=>open(item)}><span className="flight-title">{item.title}</span>{item.table&&<small>Tra cứu</small>}<ChevronRight size={16}/></button>)}
            {!group&&!searching&&!!secondary.length&&<button className="more-links" aria-expanded={more} onClick={()=>setMore(!more)}>
              {more?'Thu gọn':'Xem thêm ('+secondary.length+')'}<ChevronDown size={16}/>
            </button>}
          </div>}
        </section>
      })}
    </div>
    {!filtered.length&&<div className="empty-list"><Search/><p>Không tìm thấy mục phù hợp.</p><button className="link" onClick={()=>setQuery('')}>Xóa tìm kiếm</button></div>}
    <p className="clinical-note">Dành cho người lớn tại ICU. Kiểm tra đơn vị, giả định của công thức và hướng dẫn tại cơ sở. Chưa thẩm định lâm sàng.</p>
  </section>
}
