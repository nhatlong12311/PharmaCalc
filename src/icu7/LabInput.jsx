/** @jsxImportSource react */
import {ChevronDown} from 'lucide-react';

const choicesTitle=(f,value)=>f.choices[value]||'Chọn';
export function Input({field:f,value='',change}){
  const label=f.label+(f.optional?' (tùy chọn)':'');
  const props={name:f.key,value,onChange:e=>change(f.key,e.target.value),'aria-label':label};
  return <label className={'il-field'+(f.choices||f.label.length>28||f.unit?.length>9?' il-wide':'')}>
    <span>{label}</span>
    {f.choices?<span className="il-select">
      <span aria-hidden="true" className={value===''?'il-muted':''}>{choicesTitle(f,value)}</span>
      <ChevronDown size={18}/>
      <select {...props}><option value="">Chọn</option>
        {Object.entries(f.choices).map(([k,name])=><option value={k} key={k}>{name}</option>)}
      </select>
    </span>:<span className="il-input">
      <input {...props} type="text" inputMode={f.integer?'numeric':'decimal'} autoComplete="off" placeholder="Nhập số"/>
      {f.unit&&<span>{f.unit}</span>}
    </span>}
  </label>
}
