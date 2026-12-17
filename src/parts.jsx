import {language} from './i18n/locale.js';
import {t} from './i18n/translate.js';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Activity, Calculator, Check, ChevronDown, CircleAlert, CircleHelp, Copy, FlaskConical, Info, Mars, RotateCcw, UserRound, Venus, X } from 'lucide-react';
import { micro, mg, convertUnit } from './calculations.js';

export const Form = createContext(null);
export const useForm = () => useContext(Form);
// Safari 15.0–15.3 does not implement showModal. Keep the same close
// controls, cancel event and blocking overlay in those versions.
export function useModal(ref) {
  useEffect(()=>{
    const el=ref.current;
    const native=typeof el.showModal==='function';
    const escape=e=>{
      if(e.key==='Escape')el.dispatchEvent(new Event('cancel',{cancelable:true}));
    };
    if(native)el.showModal();
    else {
      el.classList.add('modal-fallback');
      document.body.classList.add('fallback-open');
      el.setAttribute('open','');
      el.setAttribute('aria-modal','true');
      el.setAttribute('role','dialog');
      document.addEventListener('keydown',escape);
    }
    document.body.classList.add('no-scroll');
    return ()=>{
      if(native)el.close();
      else document.removeEventListener('keydown',escape);
      document.body.classList.remove('no-scroll','fallback-open');
    };
  },[ref]);
}
export function Dialog({title,icon:Icon=CircleHelp,onClose,children}) {
  const entry=useRef(null);
  useModal(entry);
  return <dialog ref={entry} aria-labelledby="dialog-title" onCancel={onClose}
    onClick={e=>{if(e.target===entry.current)onClose()}}>
    <div className="dialog-in">
      <div className="flex-between"><Heading id="dialog-title" icon={Icon}>{title}</Heading>
        <button className="icon-btn" aria-label="Đóng" onClick={onClose}><X/></button></div>
      <div className="modal-content">{children}</div>
    </div>
  </dialog>
}
export function Heading({icon:Icon=UserRound,children,id}) {
  return <h2 id={id}><span className="tile"><Icon size={21}/></span>{children}</h2>
}
export function Hint({label,children}) {
  const [open,setOpen]=useState(false);
  return <><button type="button" className="hint" aria-label={'Tìm hiểu về '+label} onClick={()=>setOpen(true)}><Info size={15}/></button>
  {open&&<Dialog title={label} icon={Info} onClose={()=>setOpen(false)}>{children}</Dialog>}</>
}
export function Field({name,label,unit,placeholder='Nhập giá trị',integer,wide=false,hint,optional=false,signed=false,children}){
  const {p,update,prefix=''}=useForm(),id=prefix+name;
  return <div className={'field '+(wide?'wide':'')}>
    <div className="label"><label htmlFor={id}>{label}</label>{hint&&<Hint label={label}>{hint}</Hint>}</div>
    <div className="entry-line"><div className="entry"><input id={id} name={name} type="text" inputMode={signed?'text':integer?'numeric':'decimal'}
      autoComplete="off" placeholder={placeholder} value={p[name]??''} maxLength={18} spellCheck="false" aria-required={!optional}
      aria-describedby={unit?id+'-unit':undefined} onChange={e=>update({[name]:e.target.value})}/>
      {!!unit&&<span className="suffix" id={id+'-unit'}>{unit}</span>}</div>{children}</div>
  </div>
}
export function Select({name,label,options,wide=false,hint,placeholder,optional}) {
  const {p,update,prefix=''}=useForm(),id=prefix+name;
  return <div className={'field '+(wide?'wide':'')}>
    <div className="label"><label htmlFor={id}>{label}</label>{hint&&<Hint label={label}>{hint}</Hint>}</div>
    <div className={'select'+(prefix?' wrapping-select':'')}>{prefix&&<span aria-hidden="true">{options[p[name]??'']??placeholder}</span>}<select name={name} id={id} value={p[name]??''} aria-required={placeholder?!optional:undefined} onChange={e=>update({[name]:e.target.value})}>
      {placeholder&&<option value="">{placeholder}</option>}
      {Object.entries(options).map(([value,text])=><option key={value} value={value}>{text}</option>)}
    </select><ChevronDown size={18}/></div>
  </div>
}
export function Sex(){
  const {p,update}=useForm();
  return <div className="field wide">
    <div className="label" id="sex-label">Giới tính</div>
    <div className="sex" role="group" aria-labelledby="sex-label">{[['M',Mars,'Nam'],['F',Venus,'Nữ']].map(([s,Icon,text])=>
      <button type="button" key={s} aria-pressed={p.sex===s} onClick={()=>update({sex:s})}><Icon size={19}/>{text}</button>)}</div>
  </div>
}
export function Creatinine(){
  const {p,update}=useForm();
  const change = unit=>{
    if(unit===p.unit)return;
    update({unit,scr:convertUnit(p.scr,p.unit,unit)});
  };
  return <Field name="scr" label="Creatinin huyết thanh" wide placeholder="Nhập creatinin"
      hint={<><p>Dùng kết quả creatinin huyết thanh (SCr) khi chức năng thận ổn định. Kiểm tra đơn vị trên phiếu xét nghiệm.</p><p>1 mg/dL tương đương 88,4 µmol/L. Khi đổi đơn vị, ứng dụng tự quy đổi số đã nhập.</p></>}>
      <div className="toggle" role="group" aria-label="Đơn vị creatinin">{[micro,mg].map(unit=>
        <button type="button" key={unit} aria-pressed={unit===p.unit} onClick={()=>change(unit)}>{unit}</button>)}</div>
  </Field>
}
export function FormHeader({title='Thông tin bệnh nhân',icon}){
  const {clear}=useForm();
  return <div className="flex-between form-heading"><Heading icon={icon}>{title}</Heading>
    <button className="quiet reset" type="button" onClick={clear}><RotateCcw size={16}/>Đặt lại</button></div>
}
export function Submit({text='Tính CrCl'}){
  const {error,hasExample}=useForm();
  return <div className="submit">
    {hasExample&&<div className="note sample"><FlaskConical size={17}/>Dữ liệu ví dụ. Đặt lại trước khi nhập ca khác.</div>}
    {error&&<div className="note error" role="alert"><CircleAlert size={18}/>{error}</div>}
    <button className="primary" type="submit"><Calculator size={20}/>{text==='Tính CrCl'&&language==='en'?'Calculate CrCl':text}</button>
  </div>
}
export function CopyText({text:source}){
  const text=t(source);
  const [status,setStatus]=useState('');
  const handle=async()=>{
    try{
      if(!navigator.clipboard) throw Error();
      await navigator.clipboard.writeText(text);
      setStatus('Đã sao chép');
    }catch{
      const field=document.createElement('textarea');field.value=text;field.readOnly=true;
      field.setAttribute('style','position:fixed;top:0;left:-2000px');document.body.appendChild(field);
      field.select();let ok=false;
      try{ok=document.execCommand('copy')}catch{}
      field.remove();
      setStatus(ok?'Đã sao chép':'Không sao chép được');
    }
    setTimeout(()=>setStatus(''),2200);
  };
  return <button type="button" className="copy" onClick={handle} aria-live="polite">{status==='Đã sao chép'?<Check size={16}/>:<Copy size={16}/>}{status||'Sao chép'}</button>
}
export function ResultHeader({children}){return <h2><Activity size={21}/>{children}</h2>}
