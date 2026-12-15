import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {ArrowLeft,BookOpen,ChevronDown,ChevronRight,ClipboardCheck,Droplets,FlaskConical,HeartPulse,Pill,Search,SquareFunction,Weight,X} from 'lucide-react';
import {searchGroups} from './catalog.js';
import {IcuCalculator,Source} from './Calculator.jsx';

const icons={renal:Weight,pk:Pill,crrt:Droplets,electro:FlaskConical,cardio:HeartPulse,nutrition:SquareFunction,rounds:ClipboardCheck};
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function Reference({item}){
  const [checked,setChecked]=useState([]);
  const [filter,setFilter]=useState('');
  return <article className="reference">
    <h2>{item.title}</h2><p>{item.lead}</p>
    {item.table&&<>
      {item.table.length>7&&<div className="drawer-search"><Search size={18}/><input type="search" placeholder="Tìm trong bảng" aria-label="Tìm trong bảng" value={filter} onChange={e=>setFilter(e.target.value)}/></div>}
      {item.table.slice(1).filter(row=>normal(row.join(' ')).includes(normal(filter))).map(([label,...cells],i)=><section className="panel" key={i}>
        <h3>{label}</h3>{cells.map((cell,j)=><p key={j}>{cells.length>1&&<b>{item.table[0][j+1]}</b>}{cell}</p>)}
      </section>)}
      {!item.table.slice(1).some(row=>normal(row.join(' ')).includes(normal(filter)))&&<p>Không tìm thấy mục phù hợp.</p>}
    </>}
    {item.checks&&<div className="panel rounds">
      <div className="flex-between"><b>Đã kiểm tra {checked.length}/{item.checks.length}</b>
      <button className="quiet" onClick={()=>setChecked([])}>Đặt lại</button></div>
      {item.checks.map((label,i)=><label key={i}><input type="checkbox" checked={checked.includes(i)}
        onChange={e=>setChecked(e.target.checked?[...checked,i]:checked.filter(x=>x!==i))}/>{label}</label>)}
    </div>}
    <Source section={item.section}/>
  </article>
}
export function Drawer({onClose,tool,choose,...props}){
  const ref=useRef(null),body=useRef(null),main=useRef(null);
  const [query,setQuery]=useState(''),[current,setCurrent]=useState(null);
  const [more,setMore]=useState(false);
  const searching=!!query.trim(), filtered=searchGroups(query);
  useEffect(()=>{
    const el=ref.current;
    el.showModal();
    document.body.classList.add('no-scroll');
    return ()=>{el.close();document.body.classList.remove('no-scroll')};
  },[]);
  useLayoutEffect(()=>{
    if(body.current)body.current.scrollTop=0;
    main.current?.focus({preventScroll:true});
  },[tool]);
  return <dialog className="icu-drawer" aria-labelledby="drawer-title" ref={ref} onCancel={e=>{e.preventDefault();tool?choose(null):onClose()}}
      onClick={e=>{if(e.target===ref.current)onClose()}}>
    <div className="drawer-in">
      <div className="drawer-top">
        {tool?<button className="icon-btn" aria-label="Trở lại sổ tay" onClick={()=>choose(null)}><ArrowLeft size={21}/></button>:<span className="tile"><BookOpen size={21}/></span>}
        <h2 id="drawer-title" ref={main} tabIndex="-1">Sổ tay ICU</h2>
        <button className="icon-btn" aria-label="Đóng sổ tay" onClick={onClose}><X size={22}/></button>
      </div>
      <div className="drawer-content" ref={body}>
      {tool?(tool.fields?<IcuCalculator key={tool.id} calc={tool} {...props}/>:<Reference item={tool}/>):<>
        <div className="drawer-search"><Search size={19}/><input type="search" value={query} placeholder="Tìm công thức, thuốc, chỉ số…" aria-label="Tìm trong sổ tay" onChange={e=>setQuery(e.target.value)}/></div>
        {searching&&<p className="drawer-count" role="status">{filtered.reduce((n,g)=>n+g.items.length,0)} kết quả</p>}
        <div className="categories">
          {filtered.map(({key,title,items})=>{
            const Icon=icons[key], expanded=searching||current===key;
            if(key==='crrt'||key==='rounds')return <button key={key} data-tool={key} className={'shortcut shortcut-'+key} onClick={()=>choose(items[0])}>
              <span className="tile"><Icon size={21}/></span>
              <span>{items[0].title}{key==='crrt'&&<small>Chọn thuốc và tính liều duy trì</small>}</span><ChevronRight size={19}/>
            </button>;
            const secondary=items.filter(item=>item.secondary);
            return <section className={'category cat-'+key} key={key}>
              <button aria-expanded={expanded} className="cat-head" onClick={()=>{
                setMore(false);
                if(searching){setQuery('');setCurrent(key)}else setCurrent(expanded?null:key)
              }}><span className="tile"><Icon size={20}/></span><span>{title}</span><ChevronDown size={18}/></button>
              {expanded&&<div className="cat-links">
                {items.filter(item=>searching||more||!item.secondary).map(item=><button key={item.id} data-tool={item.id} onClick={()=>{setCurrent(key);choose(item)}}>{item.title}<ChevronRight size={16}/></button>)}
                {!searching&&!!secondary.length&&<button className="more-links" aria-expanded={more} onClick={()=>setMore(!more)}>
                  {more?'Thu gọn':'Xem thêm ('+secondary.length+')'}<ChevronDown size={16}/>
                </button>}
              </div>}
            </section>
          })}
        </div>
        {!filtered.length&&<div className="empty-list"><Search/><p>Không tìm thấy công thức phù hợp.</p><button className="link" onClick={()=>setQuery('')}>Xóa tìm kiếm</button></div>}
        <p className="clinical-note">Dành cho người lớn tại ICU. Kiểm tra đơn vị, giả định của công thức và hướng dẫn tại cơ sở. Chưa thẩm định lâm sàng.</p>
      </>}
      </div>
    </div>
  </dialog>
}
