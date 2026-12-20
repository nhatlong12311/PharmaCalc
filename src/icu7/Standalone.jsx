/** @jsxImportSource react */
import {useState} from 'react';
import {ArrowLeft} from 'lucide-react';
import {tabs,tools} from './catalog.js';
import {DoseDirectory,FamilyLink} from './Directory.jsx';
import {DoseLab} from './DoseLab.jsx';

export function Standalone(){
  const [stack,setStack]=useState([]);
  const key=stack.at(-1);
  const tool=tools.find(c=>c.id===key);
  const group=tabs.find(t=>t.key===key);
  function navigate(next){
    setStack(next);window.scrollTo(0,0);
  }
  const launch=id=>navigate([...stack,id]);
  if(!key)return <section className="handbook">
    <h1>Công cụ ICU</h1>
    <p className="il-scope">Mô phỏng trên người lớn · Chưa thẩm định lâm sàng</p>
    <div className="shortcuts">{tabs.map(t=><FamilyLink id={t.key} key={t.key} launch={launch}/>)}</div>
  </section>;
  return <>
    <button className="il-link" onClick={()=>navigate(stack.slice(0,-1))}><ArrowLeft size={17}/>Quay lại</button>
    {tool?<DoseLab key={tool.id} calc={tool} launch={launch}/>:<DoseDirectory key={key} compact
      group={{key,items:group.items.map(lab=>({...lab,lab}))}} launch={launch}/>}
  </>;
}
