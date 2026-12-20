/** @jsxImportSource react */
import {CheckCircle2,ChevronDown} from 'lucide-react';

function Facts({items}){
  return <dl>{items.map(({label,value,source},i)=>
    <div key={i}><dt>{label}{source&&<small> · Mục {source}</small>}</dt><dd>{value}</dd></div>)}</dl>
}
export function Autofill({plan}){
  if(!plan)return null;
  const {assigned,details,onlyPK,tier2,raw}=plan;
  const note=raw?.blocked&&!tier2?raw.text:'';
  if(!assigned.length&&!details.length&&!note)return null;
  return <div className="lv-auto il-wide" aria-live="polite">
    {!!assigned.length&&<div className="lv-picked">
      <h3><CheckCircle2 size={17}/>Đã tự gán{tier2?' · Bậc 2':''}</h3>
      <Facts items={assigned}/>
    </div>}
    {raw?.percent!=null&&<p className="lv-note">Ưu tiên liều ghi trên nhãn theo chỉ định. Xem lưu ý kèm kết quả.</p>}
    {note&&<p className="il-warn">{note}</p>}
    {tier2?.notes.map((s,i)=><p key={i} className="lv-note">{s}</p>)}
    {!!details.length&&<details className="lv-facts" open={onlyPK}>
      <summary><span>Thông số trong tài liệu
        {!!plan.referenceValues.length&&<small>{plan.referenceValues.join(' · ')}</small>}
      </span><ChevronDown size={16}/></summary>
      <Facts items={details}/>
    </details>}
  </div>;
}
