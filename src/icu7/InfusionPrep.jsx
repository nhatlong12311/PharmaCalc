/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {ChevronDown,FlaskConical,RotateCcw,Syringe} from 'lucide-react';
import {activeValues,visibleFields} from '../icu/core.js';
import {digitsNear} from '../icu/precision.js';
import {Input} from './LabInput.jsx';
import {KclPrep} from './KclPrep.jsx';
import {timeLabel} from './kcl-prep.js';
import {n,pick} from './shared.js';
import {ivProducts,lines,fluids,bicarbStock} from './iv-products.js';
import {ivFields,initialIV,lineConflict,simulateIV,boluses} from './iv-model.js';
import './iv-prep.css';

const kinds=Object.keys(ivProducts);
const nameOf=k=>k==='kcl'?'Kali clorid · KCl':ivProducts[k].title;
const kindField=keys=>pick('ivKind','Chọn chế phẩm',Object.fromEntries(keys.map(k=>[k,nameOf(k)])));
const numeric=v=>Number(String(v).replace(',','.'));
function forEntry(value){
  // Drop only multiplication noise, and avoid ambiguous thousands separators on transfer.
  const shown=String(Number(value.toPrecision(15))).replace('.',',');
  return /^[1-9]\d*,\d{3}$/.test(shown)?shown+'0':shown;
}

function Volume({value}){
  return <span className="iv-quantity">{n(value,4)} mL</span>;
}
function Sources({product}){
  return <details className="il-explain iv-sources">
    <summary>Nguồn và giới hạn <ChevronDown size={17}/></summary>
    <p>Bù điện giải và insulin ICU, mục {product.section}. Các ví dụ dùng giả định riêng về liều, đường truyền và quy cách. Luôn đối chiếu nhãn tại khoa.</p>
    {product.links.map(([text,url])=><a key={url} target="_blank" rel="noopener noreferrer" href={url}>{text} ↗</a>)}
  </details>;
}
function Access({product,selected}){
  return <div className="iv-route">
    {Object.entries(lines).map(([k,label],i)=><p key={k} className={k===selected?'iv-active':''}>
      <b>{label}</b> · {product.routes[i]}</p>)}
  </div>;
}

function InfusionResult({id,result:b,demo}){
  const p=ivProducts[id];
  const liquid=b.solution?fluids[b.solution]:p.title;
  const label=b.stock?bicarbStock[b.stock].name:liquid;
  const ml=n(b.ml,digitsNear(b.ml,4,b.open*b.size));
  const grams=p.unit==='g';
  const perHour=grams&&['glu','chloride'].includes(id)?n(b.rate*1000/60)+' mg/phút':n(b.rate,4)+' '+p.unit+'/giờ';
  return <div className="kp-result iv-result">
    <div className="iv-ribbon">
      <span>{demo?'Ví dụ độc lập':'Mô phỏng theo số đã nhập'} · Không dùng làm y lệnh</span>
      <strong>{liquid} · {lines[b.line]}</strong>
      {b.stock&&<span>{label}</span>}
      {b.protocol&&<span>{boluses[b.protocol].name} · Một bolus</span>}
      {demo&&p.mmolPerMl&&<span>Giả sử đã loại trừ suy thận nặng.{id!=='mg'&&' Ví dụ bổ sung điện giải, không có nguồn MgSO₄ khác trong ngày.'}</span>}
      {demo&&['continuous','bicarb'].includes(id)&&<span>Người lớn {p.example.weight} kg.</span>}
      {demo&&id==='kp'&&<span>Giả sử K⁺ dưới 4 mEq/L, đủ điều kiện dùng thuốc và không có nguồn kali khác.</span>}
      {demo&&id==='nap'&&<span>Giả sử đủ tiêu chí Vanderbilt và đã duyệt đường truyền tại cơ sở.</span>}
      {id==='saline'&&<span>Chỉ khi hạ natri có triệu chứng nặng, đã có chỉ định và được giám sát.</span>}
    </div>
    <ol>
      <li><h4>{b.bag?'Dịch pha sẵn':'Lượng cần rút'} · {n(b.dose,5)} {p.unit}</h4>
        {b.bag?<p>Một túi {b.size} mL. <b>Thể tích đã chọn <Volume value={b.ml}/></b> theo chỉ định. Không cần mở ống hay pha thêm.</p>:<>
          <p><b>Mở {b.open} {id==='chloride'?'lọ hoặc bơm tiêm':'ống/lọ'} loại {b.size} mL. {id==='chloride'?'Dùng':'Rút'} tổng cộng ≈ <span className="iv-quantity">{ml} mL</span>.</b></p>
          {b.partial>0&&<p>{b.whole>0?b.whole+' ống/lọ nguyên và rút thêm':'Chỉ dùng'} ≈ <span className="iv-quantity">{n(b.partial,digitsNear(b.partial,4,b.size))} mL</span> {b.open>1?'từ ống/lọ cuối':'trong '+b.size+' mL'}. Không làm tròn lên nguyên {id==='chloride'?'lọ':'ống'}.</p>}
          <p>{b.stock?n(b.strength)+' mEq/mL.':p.stock}</p>
        </>}
      </li>
      <li><h4>{b.fluid?'Pha với '+fluids[b.fluid]:'Thể tích truyền'}</h4>
        {b.fixed?<p>Khi không có túi pha sẵn 1,26%, ví dụ Galway rút bỏ 75 mL từ túi glucose 5% 500 mL. Thêm 75 mL NaHCO₃ 8,4% vào 425 mL còn lại, trộn đều. <b>Thể tích cuối 500 mL.</b></p>
          :b.fluid?<p>{b.method==='final'?<>Dùng ≈ <Volume value={b.base}/> {fluids[b.fluid]} với lượng thuốc trên, <b>vừa đủ <Volume value={b.total}/></b> sau pha.</>:<>Thêm lượng thuốc trên vào <Volume value={b.base}/> {fluids[b.fluid]} có sẵn. <b>Tổng ≈ <Volume value={b.total}/>.</b> Kiểm tra sức chứa của túi.</>}</p>
          :<p>{id==='chloride'?'Dạng 10% dùng riêng theo nhãn. Truyền chậm, không tiêm bolus. ':b.bag?'Dùng nguyên nồng độ trên nhãn. ':'Dùng theo đúng nhãn chế phẩm, không thêm thuốc khác. '}Đặt giới hạn thể tích <b><Volume value={b.total}/></b>.</p>}
        {grams&&<p>Nồng độ muối ≈ {n(b.dose*1000/b.total,4)} mg/mL.</p>}
        {id==='bicarb'&&<p>Nồng độ cuối ≈ {n(b.dose/b.total,4)} mEq/mL.</p>}
        {b.notes.map(note=><p key={note}>{note}</p>)}
      </li>
      <li><h4>Truyền trong {timeLabel(b.hours)}</h4>
        <p className="iv-flow">≈ {n(b.flow,4)} mL/giờ</p>
        {!p.bag&&<p>Tốc độ theo liều ≈ {perHour}.</p>}
        <p>{lines[b.line]} · {p.routes[b.line==='central'?1:0]}</p>
      </li>
    </ol>
    <p className="il-warn">{p.caution} {p.monitor}</p>
    <details className="il-explain">
      <summary>Xem từng phép tính <ChevronDown size={17}/></summary>
      {!p.bag&&<p>Thể tích thuốc · {n(b.dose,5)} {p.unit} ÷ {n(b.strength,5)} {p.unit}/mL ≈ {ml} mL.</p>}
      {!b.bag&&<p>Số ống tương đương · {ml} ÷ {n(b.size)} ≈ {n(b.ml/b.size,5)}. Cần mở {b.open}.</p>}
      {b.fluid&&<p>{b.method==='add'?'Tổng sau pha · '+n(b.base,4)+' + '+ml+' ≈ '+n(b.total,4):'Dung môi · '+n(b.total,4)+' − '+ml+' ≈ '+n(b.base,4)} mL.</p>}
      {b.by==='rate'&&<p>Thời gian · {n(b.dose,5)} ÷ {n(b.rate,5)} ≈ {n(b.hours,6)} giờ.</p>}
      {b.by==='flow'?<p>Thời gian · {n(b.total,4)} ÷ {n(b.flow,4)} ≈ {n(b.hours,6)} giờ.</p>:
        <p>Tốc độ bơm · {n(b.total,4)} mL ÷ {n(b.hours,6)} giờ ≈ {n(b.flow,4)} mL/giờ.</p>}
      <p>Tính trên giá trị chưa làm tròn. Kiểm tra thể tích thực, phần dư của túi và độ chính xác của bơm.</p>
    </details>
  </div>;
}

function Entry({id,previous}){
  const product=ivProducts[id];
  const [data,set]=useState(()=>initialIV(id));
  const [out,show]=useState(null);
  const answer=useRef(null);
  const fields=ivFields(id,data);
  const conflict=lineConflict(id,data);
  function change(key,value){
    const next={...data,[key]:value};
    if(key==='stock'){
      const sizes=bicarbStock[value]?.sizes;
      next.size=sizes?.length===1?String(sizes[0]):'';
      delete next.dose;
    }
    if(key==='line'&&['kp','nap'].includes(id))delete next.screen;
    if(key==='solution')delete next.dose;
    set(activeValues({fields:ivFields(id,next)},next));
    show(null);
  }
  function run(event){
    event.preventDefault();
    try{show(simulateIV(id,data))}catch(e){show({error:e.message})}
    requestAnimationFrame(()=>{
      answer.current?.focus({preventScroll:true});
      answer.current?.scrollIntoView({block:'start'});
    });
  }
  return <>
    <form className="iv-form" autoComplete="off" onSubmit={run}>
      {visibleFields({fields},data).map(field=><div key={field.key}>
        <Input field={field} value={data[field.key]} change={change}/>
        {field.key==='line'&&<>
          <Access product={product} selected={data.line}/>
          {conflict&&<p className="iv-route-warning il-error" role="alert">{conflict}</p>}
        </>}
        {field.key==='dose'&&previous&&<button className="iv-fill" type="button"
          onClick={()=>change('dose',forEntry(previous))}>Điền {forEntry(previous)} {product.unit} từ phép tính trên</button>}
        {field.key==='stock'&&data.stock==='dilute'&&<p className="iv-tip">Chỉ cho ví dụ pha đủ 500 mL chứa 75 mEq từ NaHCO₃ 8,4% và glucose 5%.</p>}
        {field.key==='screen'&&id==='kp'&&<p className="iv-tip">Nếu eGFR từ 30 đến dưới 60 mL/phút/1,73 m², nhãn hướng dẫn khởi đầu ở mức thấp của khoảng liều. Không dùng trong bệnh thận giai đoạn cuối.</p>}
        {field.key==='screen'&&id==='nap'&&<p className="iv-tip">Vanderbilt loại trừ lọc máu, CrCl dưới 20 mL/phút, suy thượng thận mạn, bỏng điện, tiêu cơ vân, DKA, chấn thương đè ép, hạ thân nhiệt hoặc đang chuyển khỏi đơn vị hồi sức.</p>}
      </div>)}
      <p className="iv-tip">{product.limits} {product.caution}</p>
      <button className="il-calculate" type="submit" disabled={!!conflict}>Tính thể tích và tốc độ</button>
    </form>
    {out&&<div className="iv-output" ref={answer} tabIndex={-1}>
      {out.error?<p className="il-error iv-error" role="alert">{out.error}</p>:<InfusionResult id={id} result={out}/>}
    </div>}
  </>;
}

function Prep({id,previous}){
  const [demo,example]=useState(false);
  const [version,reset]=useState(0);
  const product=ivProducts[id];
  if(id==='kcl')return <KclPrep Input={Input}/>;
  return <div className="iv-body">
    <div className="kp-options" role="group" aria-label="Chọn cách tính">
      <button type="button" className="iv-entry" aria-pressed={!demo} onClick={()=>example(false)}>Nhập chỉ định</button>
      <button type="button" className="iv-demo" aria-pressed={demo} onClick={()=>example(true)}><FlaskConical size={16}/>Xem ví dụ</button>
    </div>
    {demo?<><InfusionResult id={id} result={simulateIV(id,product.example)} demo/>
      <Access product={product} selected={product.example.line}/><p className="iv-tip">{product.limits}</p></>:<>
      <p className="kp-label">{product.stock}</p>
      <Entry key={version} id={id} previous={previous}/>
      <button className="il-link iv-clear" type="button" onClick={()=>reset(v=>v+1)}><RotateCcw size={16}/>Xóa dữ liệu pha</button>
    </>}
    <Sources product={product}/>
  </div>;
}
function Choose({options,previous,first,priorLine}){
  const [id,select]=useState(first||options[0]);
  return <div className="iv-prep">
    <p className="iv-scope">Mô phỏng cho người lớn. Nhập chỉ định đã xác nhận cho một lần truyền. Không tự đổi mức thiếu hụt hay nồng độ máu thành liều.</p>
    {options.length>1?<Input field={kindField(options)} value={id} change={(_,v)=>select(v)}/>:<b>{nameOf(id)}</b>}
    {id==='kp'&&priorLine&&<p className="iv-tip">Đường đã chọn ở trên là {lines[priorLine].toLowerCase()}. Xác nhận lại đường và nhãn lọ. Lượng K⁺ ở đây tính trực tiếp từ 4,4 mEq/mL, nên có thể chênh nhẹ với ước tính 1,47 mEq/mmol.</p>}
    {id&&<Prep key={id} id={id} previous={previous?.[id]}/>}
  </div>;
}

export function InfusionHub(){
  return <details className="iv-hub icu-lab">
    <summary><Syringe size={20}/>Pha truyền điện giải <ChevronDown size={18}/></summary>
    <Choose options={[...kinds,'kcl']}/>
  </details>;
}

const linked={
  'mgso4-conversion':['mg','mg15','mg10'],'calcium-albumin':['glu','continuous','chloride'],
  'calcium-salts':['glu','continuous','chloride'],'potassium-phosphate':['kp'],
  'phosphate-bech':['kp','nap'],'bicarbonate-gap':['bicarb'],
  'salt-na-deficit':['saline','fluid'],'salt-na-fluid':['fluid','saline'],
  'salt-na-water':['fluid'],'salt-na-glucose':['fluid']
};
export function LinkedPrep({id,values,result}){
  if(!Object.hasOwn(linked,id))return null;
  if(result.error){
    if(id!=='potassium-phosphate'||values.potassium!=='high')return null;
    return <details className="il-explain">
      <summary>Xem riêng cách pha natri phosphat <ChevronDown size={17}/></summary>
      <p>Chỉ mở khi đã có chỉ định natri phosphat. Kiểm tra lại toàn bộ điều kiện. Không chuyển liều từ kali phosphat.</p>
      <Choose options={['nap']}/>
    </details>;
  }
  const options=linked[id];
  let first=options[0],previous={};
  if(id==='salt-na-fluid'&&numeric(values.fluidNa)===513&&numeric(values.fluidK)===0)first='saline';
  if(id==='mgso4-conversion')for(const k of options)previous[k]=numeric(values.grams);
  if(id==='calcium-salts'){
    if(values.salt==='chloride')first='chloride';
    previous[first]=numeric(values.grams);
    if(first==='glu')previous.continuous=previous.glu;
  }
  if(id==='potassium-phosphate'&&numeric(values.stock)===3)previous.kp=result.rows[0][1];
  return <section className="iv-linked">
    <h3>Pha và truyền · một lần</h3>
    {id==='potassium-phosphate'&&numeric(values.stock)!==3?
      <p className="il-warn">Nhãn vừa nhập khác 3 mmol phospho/mL. Không áp hệ số kali và hướng dẫn pha của lọ mẫu.</p>:
      <Choose options={options} first={first} previous={previous} priorLine={values.line}/>}
  </section>;
}
