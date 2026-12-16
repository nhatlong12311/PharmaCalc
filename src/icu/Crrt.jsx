import {useState} from 'react';
import {VancoFields,VancoNotes} from './Vanco.jsx';
import {Syringe,BookOpen, ChevronDown, ClipboardCheck, Droplets, Pill, SlidersHorizontal} from 'lucide-react';
import {useForm} from '../parts.jsx';
import {options} from './crrt-form.js';
import {references} from './references.js';

const paths={
  vanco:[Syringe,'Truyền liên tục, ngắt quãng và TDM'],
  colistin:[Pill,'Liều theo đồng thuận 2019'],
  polymyxin:[Droplets,'Tính theo cân nặng thực tế'],
  model:[SlidersHorizontal,'Ước tính từ thông số máy, thận và thuốc']
};
const notes={
  colistin:'Chỉ áp dụng khi CRRT đang chạy liên tục. Không dùng tỷ lệ thanh thải để chỉnh thêm liều trong bảng.',
  polymyxin:'Đồng thuận 2019 dùng cân nặng thực tế và không chỉnh thêm theo lọc máu. Đối chiếu chỉ định, đặc biệt khi nhiễm khuẩn tiết niệu.',
  model:'Cần liều chuẩn và thông số dược động học của cùng một thuốc. Chỉ mô phỏng tổng liều duy trì trong 24 giờ.'
};
const hints={
  flowMode:'Dùng lưu lượng lúc máy chạy, chưa trừ thời gian ngừng.',
  renal:'Dùng CrCl đo qua nước tiểu. Không thay bằng Cockcroft–Gault hoặc eGFR.',
  daily:'Nhập liều chuẩn theo chỉ định, chưa chỉnh theo thận. Sc và fe nhập từ 0 đến 1.'
};
export function CrrtFields({fields,renderField}){
  const {p,update}=useForm();
  const [list,setList]=useState(false);
  const vanco=p.drug==='vanco';
  const compact=vanco&&!list;
  return <>
    {compact&&<div className="current-vanco"><Syringe size={19}/> Vancomycin <button type="button" onClick={()=>setList(true)}>Đổi thuốc</button></div>}
    <div className="crrt-paths" style={compact?{display:'none'}:undefined} role="radiogroup" aria-label="Chọn thuốc hoặc cách tính">
      {Object.entries(options).map(([value,name])=>{
        const [Icon,note]=paths[value];
        return <label key={value} className={p.drug===value?'selected':''}>
          <Icon size={19}/><span>{name}<small>{note}</small></span>
          <input type="radio" name="drug" value={value} checked={value===p.drug} onClick={()=>setList(false)} onChange={()=>update({drug:value})}/>
        </label>
      })}
    </div>
    {vanco?<VancoFields fields={fields} renderField={renderField}/>:<>
    {p.drug&&<p className="method-note">{notes[p.drug]}</p>}
    <div className="grid-fields">
      {fields.filter(f=>f.key!=='drug').map(f=>[
        f.heading&&<div key={f.key+'-heading'} className="crrt-block wide"><h3>{f.heading}</h3>
          <p>{hints[f.key]}{f.key==='flowMode'&&p.flowMode==='parts'&&' Nhập 0 cho dòng dịch không sử dụng.'}</p>
        </div>,
        renderField(f)
      ])}
    </div></>}
  </>;
}

const hold=references.find(r=>r.id==='crrt-hold');
export function CrrtNotes({calc,p,Source}){
  if(p.drug==='vanco')return <VancoNotes p={p}/>;
  const model=p.drug==='model';
  const poly=p.drug==='polymyxin';
  return <div className="icu-notes">
    {p.drug&&<details key={p.drug} className="icu-info">
      <summary><BookOpen size={18}/>{model?'Công thức và giới hạn':'Căn cứ tính liều'}<ChevronDown size={17}/></summary>
      <div className="explainer">
        {model?[...calc.formulas,...calc.notes].map((s,i)=><p key={i}>{s}</p>):<p>{poly?
          'Theo đồng thuận 2019, liều nạp 2–2,5 mg/kg, duy trì 1,25–1,5 mg/kg mỗi 12 giờ theo cân nặng thực. Hai đầu khoảng liều là các mức lựa chọn, không cộng lại.':
          'Theo đồng thuận 2019, liều duy trì trong CRRT là 440 mg CBA/ngày, chia hai lần cách 12 giờ. Đối chiếu dạng chế phẩm. 1 MIU tương đương khoảng 33 mg CBA.'}</p>}
        <hr/><Source section={model?calc.section:poly?'6.2':'6.1'}/>
      </div>
    </details>}
    {(!p.drug||model)&&<details className="icu-info crrt-hold">
      <summary><ClipboardCheck size={18}/>Khi máy ngừng đúng 6 giờ<ChevronDown size={17}/></summary>
      <div className="explainer">
        <p><strong>Meropenem và piperacillin</strong></p>
        <p>{hold.lead} Bảng này không xác định liều khởi đầu hay liều nên dùng. Sổ tay ghi hai phạm vi chồng lấp của piperacillin khi còn nước tiểu. Cần đối chiếu nghiên cứu gốc trước khi diễn giải.</p>
        {hold.table.slice(1).map(([status,flow,mero,pip],i)=><div className="hold-row" key={i}>
          <strong>{status} · {flow}</strong>
          <p>Meropenem tối đa/24 giờ · {mero}</p><p>Piperacillin tối đa/24 giờ · {pip}</p>
        </div>)}
        <Source section={hold.section}/>
      </div>
    </details>}
  </div>;
}
