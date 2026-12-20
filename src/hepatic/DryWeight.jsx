/** @jsxImportSource react */
import {ChevronDown} from 'lucide-react';
import {dryClearance,dryFields,updateDry} from './dry-weight.js';
import './dry-weight.css';

const number=(v,digits=2)=>v.toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:digits});
export function DryWeight({values={},onChange}){
  const fields=dryFields.filter(f=>!f.show||f.show(values));
  const actual=values.basis==='actual';
  let output,error;
  if(fields.every(f=>String(values[f.key]??'').trim())){
    try{output=dryClearance(values)}catch(e){error=e.message}
  }
  function change(key,event){
    onChange(updateDry(values,key,event.target.value));
  }
  return <section className="hp-dry" aria-label="Tính CrCl theo cân khô">
    <div className="hp-dry-grid">
      {fields.map(({key,label,choices,integer,unit})=><label key={key}>
        <span>{key==='weight'&&values.basis?(actual?'Cân thực':'Cân khô'):label}{unit?' ('+unit+')':''}</span>
        {choices?<span className="hp-dry-choice">
          <select name={'dry-'+key} value={values[key]??''} onChange={e=>change(key,e)}>
            <option value="">Chọn</option>
            {Object.entries(choices).map(([id,text])=><option key={id} value={id}>{text}</option>)}
          </select><ChevronDown size={16}/>
        </span>:<input name={'dry-'+key} type="text" autoComplete="off" placeholder="Nhập số"
          inputMode={integer?'numeric':'decimal'} value={values[key]??''} onChange={e=>change(key,e)}/>}
      </label>)}
    </div>
    {!values.basis&&<p>Ưu tiên cân khô sau tháo báng. Nếu chỉ có cân thực, chọn mức báng và phù để ước tính.</p>}
    {error&&<p className="hp-danger" role="alert">{error}</p>}
    {output&&<div className="hp-dry-output" role="status">
      <span>Cân khô {actual&&<>{values.weight} × (1 − {output.percent}%) = </>}<b>{number(output.weight,4)} kg</b></span>
      <strong>CrCl ≈ {number(output.crcl,1)} mL/phút</strong>
      <span>Cockcroft–Gault · (140 − {values.age}) × {number(output.weight,4)}{output.k!==1?' × '+number(output.k):''} / {values.unit==='mg'?'(72 × '+values.scr+')':values.scr}</span>
    </div>}
    <p>A6, E1 · Creatinin có thể làm ước tính chức năng thận quá cao ở xơ gan. Không áp dụng mô hình khi tổn thương thận cấp hoặc lọc máu.</p>
  </section>
}
