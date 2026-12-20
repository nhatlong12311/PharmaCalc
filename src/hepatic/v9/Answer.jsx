/** @jsxImportSource react */
import {ArrowLeft,BookOpen,CircleAlert} from 'lucide-react';
import {n} from '../../icu7/shared.js';
import {DrugRows} from './Reference.jsx';

export function Warnings({items}){
  return !items?.length?null:<div className="il-warn"><CircleAlert size={18}/>
    <div>{items.map((text,i)=><p key={i}>{text}</p>)}</div></div>;
}
export function Answer({result:r,edit,read}){
  const {percent,steps=[],text,warnings,refs=[],activeRef}=r;
  const valid=percent!=null;
  const section=r.source?.match(/\d+(?:\.\d+)?/)?.[0]||'2';
  return <>
    <div className="il-row">
      <h2>{valid?'Kết quả mô phỏng':'Hướng dẫn đối chiếu'}</h2>
      <button type="button" className="il-link" onClick={edit}><ArrowLeft size={15}/>Sửa</button>
    </div>
    <p><b>{r.label}</b></p>
    <p className="il-sub">{r.source}</p>
    {r.sample&&<p className="il-case">Ca mẫu 4 · Tài liệu làm tròn thành khoảng 33% liều duy trì.</p>}
    {text&&!valid&&<p className="il-rule">{text}</p>}
    <Warnings items={warnings}/>
    {valid?<div className="il-answer">
      <strong>{text||n(percent)+'% liều duy trì'}</strong>
      <div>Giảm {n(r.reduction??100-percent)}% so với liều thường dùng</div>
    </div>:<p className="il-sub">Không tự quy đổi thành liều cho trường hợp này.</p>}
    {r.amount!=null&&<div className="lv-amount">Quy đổi số học từ liều đã nhập
      <b>≈ {n(r.amount,8)} {r.unit}</b>
      <p>Chưa làm tròn theo dạng bào chế. Ưu tiên liều ghi trên nhãn cho đúng chỉ định.</p></div>}
    {r.observed&&<p className="il-rule">{r.observed.label} × {n(r.observed.ratio)}{r.observed.pooled?' (gộp)':''} · Mục {r.observed.source}</p>}
    {r.evidence&&<p className="il-rule">{r.activeRef?.table<=5&&<b>Số đo trong bảng · </b>}{r.evidence}</p>}
    {!!steps.length&&<div className="il-steps"><h3>Cách tính</h3>{steps.map((line,i)=><p key={i}>{line}</p>)}</div>}
    <DrugRows refs={activeRef?[activeRef,...refs.filter(ref=>ref!==activeRef)]:refs}/>
    <button type="button" className="il-link" onClick={()=>read(section)}><BookOpen size={16}/>Xem mục {section} trong tài liệu</button>
  </>;
}
