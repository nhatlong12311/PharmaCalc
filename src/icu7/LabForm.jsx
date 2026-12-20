/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {ArrowLeft,Calculator,ChevronDown,CircleAlert,FlaskConical,NotebookText,RotateCcw} from 'lucide-react';
import {activeValues,evaluate,initialValues,visibleFields} from '../icu/core.js';
import {n} from './shared.js';
import {Potassium} from './Potassium.jsx';
import {Input} from './LabInput.jsx';
import {LinkedPrep} from './InfusionPrep.jsx';
import {KclPrep} from './KclPrep.jsx';
import './dose-lab.css';

const rawValues=vals=>Object.fromEntries(Object.entries(vals).map(([key,v])=>[key,String(v)]));
function Output({calc,result,sample,edited,edit}){
  const [first,...rest]=result.rows;
  const value=([,v,unit,digits])=><>{typeof v==='number'?n(v,digits):v}{unit&&<> <span>{unit}</span></>}</>;
  return <>
    <div className="il-row"><h2>Kết quả mô phỏng</h2><button className="il-link" type="button" onClick={edit}>Sửa số liệu</button></div>
    <p className="il-sub">{calc.title} · Mục {calc.section}</p>
    {sample&&<p className="il-case">{edited?'Đã sửa dữ liệu ví dụ.':'Dữ liệu ví dụ. '+(calc.sampleNote||'')}</p>}
    <div className="il-answer"><div>{first[0]}</div><strong>{value(first)}</strong></div>
    {!!result.warnings?.length&&<div className="il-warn"><CircleAlert size={18}/><div>
      {result.warnings.map((w,i)=><p key={i}>{w}</p>)}</div></div>}
    {!!rest.length&&<dl className="il-more">{rest.map((row,i)=><div key={i}><dt>{row[0]}</dt><dd>{value(row)}</dd></div>)}</dl>}
    {!!result.steps?.length&&<div className="il-steps"><h3>Cách tính</h3>
      {result.steps.map((line,i)=><p key={i}>{line}</p>)}</div>}
  </>;
}

export function LabForm({calc,topic,related,submitText="Tính kết quả"}){
  const [values,set]=useState(()=>initialValues(calc));
  const [sample,mark]=useState(false);
  const [edited,revise]=useState(false);
  const [confirmed,confirm]=useState(false);
  const [result,report]=useState(null);
  const output=useRef(null),form=useRef(null);
  const [conversion,restart]=useState(0);
  const amountKey={'salt-k-bag':'bag','salt-k-rise':'dose'}[calc.id];
  function usePotassium(meq){
    change(amountKey,n(meq,10));
    restart(conversion+1);
    requestAnimationFrame(()=>form.current?.elements.namedItem(amountKey)?.focus());
  }
  function edit(){
    form.current?.scrollIntoView({block:'start'});
    form.current?.focus({preventScroll:true});
  }
  function change(key,value){
    set(activeValues(calc,{...values,[key]:value}));report(null);
    if(sample){revise(true);confirm(false)}
  }
  function reset(){
    restart(conversion+1);
    set(initialValues(calc));report(null);mark(false);revise(false);confirm(false);
  }
  function run(data){
    try{report(evaluate(calc,data))}
    catch(e){report({error:e.message})}
    requestAnimationFrame(()=>{
      const el=output.current;
      el?.focus({preventScroll:true});
      if(el&&(el.getBoundingClientRect().top<0||window.innerWidth<=820))el.scrollIntoView({block:'start'});
    });
  }
  function load(){
    restart(conversion+1);
    const data=activeValues(calc,rawValues(calc.sample));
    mark(true);revise(false);confirm(false);set(data);run(data);
  }
  return <div className="il-layout">
    {(calc.section==='1.1'||calc.id==='potassium-phosphate')&&<details key={conversion} className="il-wide kq-inline">
      <summary>Quy đổi kali nhanh · mg, mEq, chế phẩm<ChevronDown size={17}/></summary>
      <Potassium phosphate={calc.id==='potassium-phosphate'} onUse={amountKey?usePotassium:undefined}/>
    </details>}
    <form data-calc={calc.id} className="il-card il-entry" ref={form} tabIndex={-1} autoComplete="off" onSubmit={e=>{e.preventDefault();run(values)}}>
      <div className="il-row">
        {calc.sample?<button type="button" className="il-example" onClick={load}><FlaskConical size={17}/>Dùng ví dụ</button>:<h2>Thông số</h2>}
        <button type="button" className="il-link" onClick={reset}><RotateCcw size={16}/>Đặt lại</button>
      </div>
      {sample&&<p className="il-case">{edited?'Đã sửa ví dụ. Kiểm tra lại mọi thông số và giả định.':'Dữ liệu mẫu. '+(calc.sampleNote||'')} Đặt lại trước khi nhập ca khác.</p>}
      <div className="il-fields">{visibleFields(calc,values).map(f=>
        <Input key={f.key} field={f} value={values[f.key]} change={change}/>)}</div>
      {edited&&<label className="il-confirm"><input name="checked" type="checkbox" required checked={confirmed}
        onChange={e=>{confirm(e.target.checked);report(null)}}/>Tôi đã kiểm tra các thông số và giả định còn lại của ví dụ.</label>}
      <button className="il-calculate" type="submit"><Calculator size={19}/>{submitText}</button>
    </form>
    <section tabIndex={-1} className="il-card il-output" ref={output} aria-live="polite">
      {result?.error?<><div role="alert" className="il-error"><CircleAlert size={19}/>{result.error}</div>
        <button className="il-link" onClick={edit}><ArrowLeft size={16}/>Sửa số liệu</button></>:
        result?<Output {...{calc,result,sample,edited,edit}}/>:
        <><h2><NotebookText size={20}/>Công thức và lưu ý</h2><p className="il-sub">Mục {calc.section} · {topic}</p></>}
      {calc.id==='salt-k-deficit'&&result?.serumK!=null&&
        <KclPrep key={conversion} serum={result.serumK} Input={Input}/>}
      {result&&<LinkedPrep key={calc.id+conversion} id={calc.id} values={values} result={result}/>}
      <details className="il-explain" open={!result} key={result?'calculated':'empty'}>
        <summary>{result?'Công thức và lưu ý':'Xem công thức'}<ChevronDown size={16}/></summary>
        {calc.formulas.map((t,i)=><p className="il-rule" key={i}>{t}</p>)}
        {calc.notes.map((t,i)=><p key={i}>{t}</p>)}
      </details>
    </section>
    {related}
  </div>
}
