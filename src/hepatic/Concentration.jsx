import {useState} from 'react';
import {Calculator,ChevronDown} from 'lucide-react';
import {evaluate,visibleFields} from '../icu/core.js';
import {concentrationTools,steadyState} from './concentration.js';
import './concentration.css';

export const format=value=>value.toLocaleString('vi-VN',{useGrouping:false,maximumSignificantDigits:6});
export function ConcentrationField({field,value,change}){
  const {key,label,unit,choices,check,min,max}=field;
  if(check)return <label className="htdm-check" translate="no">
    <input name={key} type="checkbox" checked={value==='yes'} onChange={e=>change(key,e.target.checked?'yes':'')}/>{label}
  </label>;
  if(choices)return <label className="htdm-field" translate="no">
    {label}
    <span className="select">
      <select name={key} value={value} onChange={e=>change(key,e.target.value)}>
        <option value="" translate="no">Chọn</option>
        {Object.entries(choices).map(([k,text])=><option key={k} value={k} translate="no">{text}</option>)}
      </select><ChevronDown size={17}/>
    </span>
  </label>;
  return <label className="htdm-field" translate="no">
    {label}
    <span className="entry">
      <input name={key} type="text" inputMode="decimal" value={value} autoComplete="off"
        placeholder={max?format(min)+'–'+format(max):'Nhập số'} onChange={e=>change(key,e.target.value)}/>
      <span className="suffix" translate="no">{unit}</span>
    </span>
  </label>;
}

export function updateConcentration(calc,previous,key,value){
  const next=key==='basis'?{basis:value}:{...previous,[key]:value};
  // Keep confirmations valid only while their clinical conditions apply.
  for(const f of calc.fields)if(f.show&&!f.show(next))delete next[f.key];
  return next;
}
export function calculateConcentration(calc,values){
  try{
    const result=evaluate(calc,values);
    if(result.rows.some(([,n])=>n<=0&&calc!==steadyState)){
      throw Error('Kiểm tra lại đơn vị và số liệu trước khi tính.');
    }
    return result;
  }catch(error){return {error:error.message}}
}
function Tool({calc}){
  const [values,setValues]=useState({});
  const [state,setState]=useState(null);
  function change(key,value){
    setState(null);
    setValues(previous=>updateConcentration(calc,previous,key,value));
  }
  function submit(e){
    e.preventDefault();
    setState(calculateConcentration(calc,values));
  }
  return <details className="icu-info htdm-tool" lang="vi" translate="no" data-concentration={calc.id}>
    <summary translate="no"><Calculator size={18}/>{calc.title}<ChevronDown size={17}/></summary>
    <form className="htdm-body" onSubmit={submit} autoComplete="off">
      <p className="htdm-formula" translate="no">{calc.formula}</p>
      <p className="htdm-note" translate="no">{calc.note}</p>
      <div className="htdm-grid">
        {visibleFields(calc,values).map(f=><ConcentrationField key={f.key} field={f} value={values[f.key]||''} change={change}/>)}
      </div>
      <div className="htdm-buttons">
        <button type="submit" className="primary" translate="no">Tính thử</button>
        <button type="button" className="quiet" translate="no" onClick={()=>{setState(null);setValues({})}}>Đặt lại</button>
      </div>
      {state?.error&&<p className="note error" role="alert" translate="no">{state.error}</p>}
      {state?.rows&&<div role="status" className="htdm-result">
        <dl>{state.rows.map(([label,value,unit])=><div key={label}>
          <dt translate="no">{label}</dt><dd translate="no">{format(value)} {unit}</dd>
        </div>)}</dl>
        {state.warnings.map(w=><p key={w} className="htdm-note" translate="no">{w}</p>)}
      </div>}
    </form>
  </details>;
}
export function SteadyState(){
  return <Tool calc={steadyState}/>;
}
export function Concentration({id,group}){
  return concentrationTools(id,group).map(calc=><Tool key={[id,group,calc.id].join('/')} calc={calc}/>);
}
