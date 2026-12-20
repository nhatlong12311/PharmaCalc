/** @jsxImportSource react */
import {useId,useState} from 'react';
import {Calculator,ChevronUp,RotateCcw} from 'lucide-react';
import {assessChild,criteria,previousChild} from '../childPugh.js';
import './child-pugh.css';

const bands={A:'5–6',B:'7–9',C:'10–15'};
const methods={points:'Chọn mức',labs:'Nhập xét nghiệm'};
const labNames={bilirubin:'Bilirubin toàn phần',albumin:'Albumin',inr:'INR'};
const units={bilirubin:'mg/dL',albumin:'g/dL'};

function Criterion({field,method,value,update}){
  const {key,label,levels}=field;
  const name='cp-'+key;
  if(method==='labs'&&labNames[key]){
    return <label className="il-field cp-lab">
      <span>{labNames[key]}</span>
      <span className="il-input">
        <input name={name} inputMode="decimal" value={value??''} placeholder="Nhập số"
          autoComplete="off" aria-label={label} onChange={e=>update(key,e.target.value)}/>
        {units[key]&&<span>{units[key]}</span>}
      </span>
    </label>;
  }
  const title=key==='ascites'?'Cổ trướng (báng)':label;
  return <div className="cp-field" role="group" aria-label={title}>
    <b>{title}</b>
    <div className={'cp-levels'+(key==='ascites'?' cp-long':'')}>
      {levels.map((text,index)=>{
        const point=index+1;
        return <button type="button" key={point} name={name} value={point}
          aria-label={title+' · '+text+' · '+point+' điểm'} aria-pressed={String(value)===String(point)}
          onClick={()=>update(key,String(point))}>
          <span>{text}</span><small>{point} điểm</small>
        </button>
      })}
    </div>
  </div>;
}

export function ChildPugh({p,change,previous}){
  const [open,expand]=useState(false);
  const panel=useId();
  const sheet=p.child;
  const method=sheet?.method||'points';
  const values=sheet?.values||{};
  const result=assessChild(sheet);
  const prior=!sheet&&!p.cp&&previousChild(previous);
  const saved=prior&&assessChild(prior);
  function update(key,value){
    change('child',{method,values:{...values,[key]:value}});
  }
  function switchMethod(next){
    if(next===method)return;
    // The last two items are clinical grades in both entry modes.
    const {ascites,encephalopathy}=values;
    change('child',{method:next,values:{ascites,encephalopathy}});
  }
  function select(group){
    change('cp',group);
    expand(false);
  }
  return <section className="cp-panel il-wide" aria-label="Child-Pugh">
    <div className="il-row cp-heading"><h3>Child-Pugh</h3>
      <button type="button" className="il-link lv-score" aria-controls={panel} aria-expanded={open}
        onClick={()=>{
          if(!open&&!sheet)change('child',{method:'points',values:{}});
          expand(!open);
        }}>
        {open?<><ChevronUp size={17}/>Thu gọn</>:<><Calculator size={17}/>{result?.group?'Sửa điểm':'Tính điểm'}</>}
      </button>
    </div>
    <div id={panel} hidden={!open} className="cp-editor">
      <div className="cp-method" role="group" aria-label="Cách chấm điểm">
        {Object.entries(methods).map(([key,title])=>
          <button type="button" key={key} name="cp-method" value={key} aria-pressed={method===key}
            onClick={()=>switchMethod(key)}>{title}</button>)}
      </div>
      <p className="cp-hint">Đủ 5 tiêu chí, nhóm sẽ tự áp dụng cho thuốc đang chọn.</p>
      {method==='labs'&&<p className="cp-unit">Kiểm tra đơn vị trước khi nhập. Bilirubin dùng mg/dL, albumin dùng g/dL.</p>}
      {criteria.map(field=><Criterion key={field.key} field={field} method={method} value={values[field.key]} update={update}/>)}
      {p.drug==='argatroban'&&<p className="cp-unit">Không dùng INR trong lúc truyền argatroban để tính Child-Pugh (mục 14.10).</p>}
      <div className="il-row cp-foot">
        <span>Tiêu chí A1 · Bản tổng hợp suy gan ICU</span>
        <button type="button" className="il-link" onClick={()=>change('child',{method,values:{}})}>
          <RotateCcw size={14}/>Xóa điểm
        </button>
      </div>
    </div>
    <div role="status" aria-live="polite" aria-atomic="true" className="cp-state">
      {result?.error?<p className="il-error">{result.error}</p>:
        result?.group?<div className="cp-total">
          <span>{result.points.join(' + ')} = <b>{result.score} điểm</b></span>
          <b>Đã gán nhóm {result.group}</b>
          {sheet.fromICU&&<small>Từ thang điểm ICU</small>}
        </div>:sheet&&<p className="cp-hint">Đã nhập {result.count}/5 tiêu chí · Chưa phân nhóm</p>}
    </div>
    <div className="lv-choices cp-bands" role="group" aria-label="Chọn nhóm Child-Pugh">
      {Object.entries(bands).map(([key,range])=>
        <button type="button" key={key} name="cp" value={key} aria-pressed={p.cp===key}
          aria-label={'Nhóm '+key+' · '+range+' điểm'} onClick={()=>select(key)}>
          {key} <span>{range}</span>
        </button>)}
    </div>
    {prior&&<button type="button" className="il-link" onClick={()=>change('child',prior)}>
      Dùng kết quả vừa tính · {saved.score} điểm (nhóm {saved.group})</button>}
  </section>;
}
