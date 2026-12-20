/** @jsxImportSource react */
import {useId,useState} from 'react';
import {Calculator,ChevronUp,RotateCcw} from 'lucide-react';
import {assessRenal,dryFields,updateDry} from '../dry-weight.js';
import {clearanceSteps,clearanceText} from './simulation.js';
import './crcl.css';

function RenalField({field,sheet,update}){
  const {key,choices,unit,integer}=field;
  const label=key==='weight'?(sheet.basis==='actual'?'Cân thực':'Cân khô'):field.label;
  const name='dry-'+key;
  if(choices)return <div role="group" aria-label={label} className="il-field">
    <span>{label}</span>
    <div className="cp-levels rc-options">
      {Object.entries(choices).map(([value,text])=>
        <button key={value} type="button" name={name} value={value}
          aria-pressed={sheet[key]===value} onClick={()=>update(key,value)}>{text}</button>)}
    </div>
  </div>;
  return <label className="il-field">
    <span>{label}</span>
    <span className="il-input">
      <input name={name} inputMode={integer?'numeric':'decimal'} autoComplete="off"
        value={sheet[key]??''} placeholder="Nhập số" onChange={e=>update(key,e.target.value)}/>
      {unit&&<span>{unit}</span>}
    </span>
  </label>;
}

export function CrCl({p,change,needed}){
  const panel=useId();
  const [expanded,expand]=useState(false);
  const sheet=p.renal;
  const open=expanded&&!!sheet;
  const result=assessRenal(sheet);
  const ready=result?.crcl!=null;
  function update(key,value){
    if(sheet[key]!==value)change('renal',updateDry(sheet,key,value));
  }
  function field(key){
    const field=dryFields.find(f=>f.key===key&&(!f.show||f.show(sheet)));
    return field&&<RenalField field={field} sheet={sheet} update={update}/>;
  }
  function toggle(){
    if(!sheet)change('renal',{});
    expand(!open);
  }
  return <section className="cp-panel rc-panel il-wide" aria-label="Độ thanh thải creatinin">
    <div className="il-row rc-head">
      <h3>{needed?'CrCl':'Chức năng thận'}</h3>
      <button className="il-link rc-toggle" type="button" aria-controls={panel} aria-expanded={open} onClick={toggle}>
        {open?<><ChevronUp size={16}/>Thu gọn</>:<><Calculator size={16}/>{ready?'Sửa CrCl':'Tính CrCl'}</>}
      </button>
    </div>
    {!sheet&&needed&&<label className="il-input">
      <input name="crcl" aria-label="CrCl" inputMode="decimal" autoComplete="off"
        placeholder="Nhập CrCl đã biết" value={p.crcl??''} onChange={e=>change('crcl',e.target.value)}/>
      <span>mL/phút</span>
    </label>}
    <div className="cp-editor rc-editor" id={panel} hidden={!open}>
      {open&&<>
        <p className="cp-hint"><b>Cockcroft–Gault</b> · Người lớn có creatinin ổn định. Không dùng khi tổn thương thận cấp hoặc lọc máu.</p>
        <div className="rc-pair">{field('age')}{field('sex')}</div>
        {field('unit')}
        {field('scr')}
        {field('basis')}
        {sheet.basis?field('weight'):<p className="cp-hint">Ưu tiên cân khô sau tháo báng. Nếu chỉ có cân thực, chọn thêm mức báng và phù.</p>}
        {field('ascites')}
        {field('edema')}
        {ready&&<div className="rc-equation">{clearanceSteps(sheet,result).map(step=><p key={step}>{step}</p>)}</div>}
        <div className="il-row cp-foot">
          <span>A6, E1 · Bản tổng hợp suy gan ICU</span>
          <button type="button" className="il-link rc-clear" onClick={()=>change('renal',{})}><RotateCcw size={14}/>Xóa số liệu</button>
        </div>
      </>}
    </div>
    {sheet&&<>
      <div role="status" aria-live="polite" aria-atomic="true">
        {result.error?<p className="il-error">{result.error}</p>:ready?
          <div className="cp-total rc-result">
            <strong>CrCl ≈ {clearanceText(result.crcl)} mL/phút</strong>
            <b>{needed?'Đã gán CrCl':'Chỉ áp dụng ở bậc 2'}</b>
            {needed&&<small>Tính liều bằng CrCl chưa làm tròn.</small>}
          </div>:<p className="cp-hint">Chưa đủ dữ liệu để tính CrCl.</p>}
      </div>
      {ready&&<p className="cp-hint">Ở xơ gan, CrCl ước tính có thể cao hơn mức lọc thực. Ưu tiên CrCl đo từ nước tiểu nếu có.</p>}
      <button type="button" className="il-link rc-manual" onClick={()=>{change('renal',null);expand(false)}}>
        {needed?'Nhập CrCl thủ công':'Bỏ phép tính CrCl'}
      </button>
    </>}
  </section>;
}
