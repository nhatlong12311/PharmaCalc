/** @jsxImportSource react */
import {useState} from 'react';
import {Calculator} from 'lucide-react';
import {child} from './reference.js';
import {classes,scoreCase} from './lookup.js';
import {Disclosure,Rows,NumberField} from './Shared.jsx';

export function ClassPicker({selection,choose,previous,calculator=false}){
  const [editing,edit]=useState(false);
  const [p,change]=useState({});
  const [error,warn]=useState('');
  const score=previous?.r?.rows?.[0]?.[1];
  const group=selection.group;
  function update(name,value){
    change({...p,[name]:value});warn('');
  }
  function apply(next){
    choose(next);edit(false);warn('');
  }
  function calculate(e){
    e.preventDefault();
    try{apply(scoreCase(p))}catch(err){warn(err.message)}
  }
  return <section className="hp-class">
    <div className="hp-between">
      <h2>Child-Pugh</h2>
      <button type="button" className="hp-action" aria-expanded={editing} onClick={()=>{
        if(!editing){change(selection.labs||{});choose({})}
        edit(!editing);warn('');
      }}><Calculator size={16}/>{editing?'Đóng biểu mẫu':'Tính điểm'}</button>
    </div>
    {editing?<form onSubmit={calculate} className="hp-stack" autoComplete="off">
      <p className="hp-warn">Nhập bilirubin theo mg/dL và albumin theo g/dL. Nếu phiếu dùng µmol/L hoặc g/L, hãy đổi đơn vị trước.</p>
      <div className="hp-fields">
        {['bilirubin','albumin','inr'].map((name,i)=><NumberField key={name} name={name} label={child[i+1][0]} value={p[name]} change={update}/>)}
      </div>
      {['ascites','encephalopathy'].map((name,i)=><fieldset key={name} className="hp-criteria">
        <legend>{child[i+4][0]}</legend>
        {child[i+4].slice(1).map((value,j)=><label key={value}>
          <input type="radio" name={name} value={j+1} checked={p[name]===String(j+1)} onChange={e=>update(name,e.target.value)}/>{value}
        </label>)}
      </fieldset>)}
      <Disclosure title="Tiêu chí chấm điểm · A1"><Rows table={child}/></Disclosure>
      {error&&<p role="alert" className="hp-danger">{error}</p>}
      <button className="primary">Tính và áp dụng nhóm</button>
    </form>:<>
      <div className={'hp-switch'+(calculator?' hp-three':'')} role="group" aria-label="Nhóm Child-Pugh">
        {['',...classes].map((value,i)=>calculator&&!value?null:<button type="button" key={value} aria-pressed={(group||'')===value}
          onClick={()=>apply({group:value})}>
          <strong>{value||'Tất cả'}</strong><small>{['A, B, C','5–6','7–9','10–15'][i]}</small>
        </button>)}
      </div>
      {selection.score&&<p className="hp-score" role="status">{selection.points&&selection.points.join(' + ')+' = '}
        <b>{selection.score} điểm · Nhóm {group}</b>{selection.previous&&' · Từ thang điểm ICU'}
        {selection.labs&&<small>Bilirubin {selection.labs.bilirubin} mg/dL · Albumin {selection.albumin} g/dL · INR {selection.labs.inr}</small>}</p>}
      {score&&!selection.score&&!previous.hasExample&&<button className="hp-action" onClick={()=>
        apply({group:previous.r.rows[1][1].slice(-1),score,previous:true})}>Dùng kết quả vừa tính · {score} điểm ({previous.r.rows[1][1]})</button>}
    </>}
  </section>
}
