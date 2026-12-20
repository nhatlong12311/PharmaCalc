/** @jsxImportSource react */
import {useState} from 'react';
import {ChevronDown, CircleAlert} from 'lucide-react';
import {n} from './shared.js';
import {convertPotassium, products, salts, strength, unitsFor} from './potassium.js';
import './potassium.css';

const modes={mass:'mg và g',product:'Chế phẩm',serum:'Kali máu'};
const groups=[...new Set(Object.values(products).map(p=>p.group))];
const presets=[10,20,40];
// Source table, §1.0. These are rounded comparisons, never inputs for calculations.
const comparison=[
  ['KCl · g','0,75','1,49','2,98'],
  ['Tiêm 10% · mL','7,5','14,9','29,8'],
  ['Tiêm 14,9% · mL','5','10','20'],
  ['Uống 10% · mL','7,5','15','30'],
  ['Viên 600 mg','1,25','2,5','5']
];

function Segments({name,label,options,value,change}){
  return <div className="kq-options" role="group" aria-label={label}>
    {Object.entries(options).map(([key,title])=><button key={key} type="button" name={name}
      value={key} aria-pressed={value===key} onClick={()=>value!==key&&change(key)}>{title}</button>)}
  </div>;
}

function Decimal({name,label,value,change,unit}){
  return <label className="il-field">{label}
    <span className="il-input">
      <input type="text" inputMode="decimal" autoComplete="off" name={name} aria-label={label}
        placeholder="Nhập số" value={value} onChange={e=>change(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}}}/>
      <span>{unit}</span>
    </span>
  </label>;
}

function massLabel(salt){
  if(salt===salts.kcl)return 'KCl';
  if(salt===salts.element)return 'kali nguyên tố';
  return salt.label.toLowerCase();
}

function amountLabel(mode,unit,compound,p){
  if(mode==='serum')return 'Kali huyết thanh';
  if(unit==='mg'||unit==='g')return 'Khối lượng '+massLabel(compound);
  if(unit==='count')return 'Số '+p.count;
  if(unit==='ml')return 'Thể tích';
  if(unit==='phosphorus')return 'Lượng phospho';
  return 'Lượng K⁺';
}

function Basis({mode,salt,p,percent}){
  if(mode==='serum')return <>1 mmol/L = 1 mEq/L = 3,91 mg/dL. Chỉ đổi nồng độ huyết thanh.</>;
  if(mode==='mass')return <>1 mEq K⁺ = 1 mmol K⁺ ≈ {n(salt.molar/salt.ions)} mg {massLabel(salt)}. {salt.unverified&&'Chưa đối chiếu với nhãn chế phẩm.'}</>;
  if(p.phosphorus)return <>1 mL chứa 3 mmol phospho và 4,4 mEq K⁺. Khi kê theo phospho, dùng 1,47 mEq K⁺/mmol phospho.</>;
  if(p.custom){
    try{p=strength('custom',percent)}
    catch{return <>Nhập số gam KCl trong 100 mL dung dịch.</>}
  }
  return <>{p.volume?n(p.volume)+' mL':'1 '+p.count} chứa {n(p.mg)} mg {massLabel(salts[p.salt])} ≈ {n(p.meq,5)} mEq K⁺.
    {p.size&&p.count==='ống'&&' Một ống chứa '+n(p.meq*p.size)+' mEq K⁺.'}
    {p.byMolar&&' Tính từ khối lượng mol KCl.'}</>;
}

function Comparison(){
  return <div className="kq-comparison">
    <table>
      <caption>Đối chiếu KCl · số làm tròn ở mục 1.0</caption>
      <thead><tr><th scope="col">K⁺ (mEq)</th>{presets.map(x=><th key={x} scope="col">{x}</th>)}</tr></thead>
      <tbody>{comparison.map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>
        {cells.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
    </table>
    <p className="kq-note">Chỉ so sánh hàm lượng. Không tự làm tròn số ống, chia hoặc nghiền viên giải phóng kéo dài.</p>
  </div>;
}

function Answer({data,salt,p,onUse}){
  let r;
  try{r=convertPotassium(data)}
  catch(e){return <div className="il-error" role="alert"><CircleAlert size={18}/>{e.message}</div>}
  const {unit,mode}=data;
  if(mode==='serum')return <div className="il-answer kq-result">Kali huyết thanh
    <strong>{unit==='mgdl'?n(r.mmoll,4)+' mmol/L':n(r.mgdl,4)+' mg/dL'}</strong>
    {n(r.mmoll,4)} mEq/L · mg/dL = mmol/L × 3,91
  </div>;

  const fromK=unit==='meq'||unit==='mmol';
  const byMass=mode==='mass', compound=byMass?salt:salts[p.salt];
  const massName=compound===salts.kcl?'KCl':compound.label;
  const mgText=n(r.mg??r.elementMg,3)+' mg';
  const rows=[];
  if(r.ml)rows.push([p.count==='ống'?'Thể tích trước pha':'Thể tích',n(r.ml,4)+' mL']);
  if(r.count)rows.push(['Số '+p.count+' tương đương',n(r.count,4)+' '+p.count]);
  if(r.phosphorus)rows.push(['Phospho',n(r.phosphorus,4)+' mmol']);
  if(r.mg)rows.push([massName,mgText+' · '+n(r.mg/1000,6)+' g']);
  if(compound!==salts.element||p?.phosphorus)rows.push(['Kali nguyên tố',n(r.elementMg,3)+' mg']);
  const wholeGram=byMass&&r.mg%1000===0;
  const primary=!fromK?n(r.meq,wholeGram?1:4)+' mEq K⁺':r.ml?n(r.ml,4)+' mL':r.count?n(r.count,4)+' '+p.count:mgText;
  return <div className="kq-result">
    <div className="il-answer">
      {fromK?(byMass?massName:p.label):'Lượng kali tương đương'}
      <strong>≈ {primary}</strong>
      {fromK?n(r.meq,5)+' mEq K⁺ = ':byMass?'Theo khối lượng mol · ':''}{n(r.meq,!fromK&&wholeGram?1:5)} mmol K⁺
    </div>
    <dl className="il-more">{rows.map(([title,value])=><div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
    {byMass?<p className="kq-note">mEq K⁺ = mg × {compound.ions} / {n(compound.molar)}. Với thuốc cụ thể, chọn “Chế phẩm” để tính theo nhãn.</p>:
      p.phosphorus?<p className="kq-note">Tính theo {unit==='ml'?'mL × 4,4':'mmol phospho × 1,47'}. Hai hệ số đã làm tròn nên kết quả có thể chênh nhẹ. Cộng phần kali này vào tổng ngày.</p>:
      p.volume?<p className="kq-note">Thể tích (mL) = mEq K⁺ / nồng độ (mEq/mL). {p.count&&'Không làm tròn lên nguyên '+p.count+'.'}</p>:null}
    {p===products['k10-10']&&r.meq===40&&<p className="kq-note">Mục 6 ghi xấp xỉ 29,8 mL. Ba ống nguyên chứa 40,2 mEq.</p>}
    {p?.oral&&r.meq>40&&<p className="il-warn">Vượt giới hạn uống 40 mEq một lần ở mục 1.1.</p>}
    {r.meq>200&&<p className="il-warn">Vượt mức 200 mEq/24 giờ thông thường ở mục 1.1. Kiểm tra tổng từ mọi nguồn.</p>}
    {onUse&&r.canUse&&<button type="button" className="il-calculate kq-apply" onClick={()=>onUse(r.meq)}>
      Điền {n(r.meq,5)} mEq vào phép tính</button>}
  </div>;
}

function initial(mode){
  return {mode,salt:'kcl',product:'k10-10',unit:mode==='mass'?'mg':mode==='serum'?'mmoll':'meq',amount:'',size:'',percent:''};
}

export function Potassium({onUse,demo=false,phosphate=false}){
  const [data,set]=useState(()=>demo
    ? {...initial('product'),unit:'count',amount:'1'}
    : phosphate?{...initial('product'),product:'phosphate',unit:'phosphorus'}:initial(onUse?'product':'mass'));
  const {mode,product,unit,amount,percent,size}=data;
  const p=mode==='product'?products[product]:null;
  const salt=salts[data.salt];
  const units=unitsFor(mode,product);
  function update(fields){set({...data,...fields})}
  function select(value){
    if(p)update({product:value,unit:products[value].phosphorus?'phosphorus':'meq',amount:'',size:'',percent:''});
    else update({salt:value,amount:''});
  }
  const hasInput=!!amount.trim();
  const measured=mode!=='serum'&&!p?.phosphorus;
  return <section className="kq-root" aria-label="Quy đổi nhanh kali">
    <div className="kq-layout">
      <div className="il-card kq-entry">
        <Segments name="k-mode" label="Cách quy đổi" options={modes} value={mode} change={key=>set(initial(key))}/>
        {mode!=='serum'&&<label className="il-field">{p?'Chế phẩm theo nhãn':'Dạng kali'}
          <span className="il-select"><span aria-hidden="true">{(p||salt).label}</span><ChevronDown size={18}/>
            <select name={p?'k-product':'k-salt'} aria-label={p?'Chế phẩm theo nhãn':'Dạng kali'}
              value={p?product:data.salt} onChange={e=>select(e.target.value)}>
              {p?groups.map(group=><optgroup key={group} label={group}>
                {Object.entries(products).filter(([,item])=>item.group===group).map(([key,item])=>
                  <option key={key} value={key}>{item.label}</option>)}
              </optgroup>):Object.entries(salts).map(([key,item])=><option key={key} value={key}>{item.label}</option>)}
            </select>
          </span>
        </label>}
        {p?.count==='ống'&&!p.size&&<div className={p.custom?'il-fields':''}>
          {p.custom&&<Decimal label="Nồng độ KCl" name="k-percent" value={percent} unit="%" change={v=>update({percent:v})}/>}
          <Decimal label={unit==='count'?'Thể tích mỗi ống':'Cỡ ống (tùy chọn)'} name="k-size" unit="mL" value={size} change={v=>update({size:v})}/>
        </div>}
        <p className="kq-note"><Basis mode={mode} p={p} salt={salt} percent={percent}/></p>
        <Segments name="k-unit" label="Đơn vị đầu vào" options={units} value={unit} change={key=>update({unit:key,amount:''})}/>
        <Decimal label={amountLabel(mode,unit,p?salts[p.salt]:salt,p)}
          name="k-amount" value={amount} unit={units[unit]} change={v=>update({amount:v})}/>
        {measured&&<div className="kq-presets" role="group" aria-label="Nhập nhanh lượng K⁺">
          {presets.map(x=><button type="button" key={x} name="k-quick" value={x}
            onClick={()=>update({amount:String(x),unit:'meq'})}>{x} mEq</button>)}
        </div>}
      </div>
      <div className="il-card kq-output">
        <div aria-live="polite" aria-atomic="true">
          {hasInput?<Answer data={data} p={p} salt={salt} onUse={onUse}/>:
            <p className="il-rule">{measured?'Nhập giá trị hoặc chọn mốc mEq để quy đổi.':p?'Nhập mmol phospho hoặc mL để tính kali đi kèm.':'Nhập nồng độ để xem kết quả.'}</p>}
        </div>
        {mode!=='serum'&&<>
          {p&&!p.oral&&<p className="il-warn"><CircleAlert size={18}/>Không tiêm tĩnh mạch trực tiếp dung dịch kali đậm đặc chưa pha loãng.</p>}
          {p?.xr&&<p className="il-warn">Số viên chỉ để so sánh. Không tự chia hoặc nghiền viên giải phóng kéo dài.</p>}
          <p className="kq-note">{mode==='mass'?'1 g KCl ≈ 13,4 mEq. 1 g kali nguyên tố ≈ 25,6 mEq. ':''}Kiểm tra nhãn thực tế và cộng mọi nguồn kali trong 24 giờ. Chỉ quy đổi lượng, không chỉ định liều.</p>
          {measured&&(hasInput||p?<details className="il-explain"><summary>Bảng quy đổi nhanh KCl<ChevronDown size={17}/></summary><Comparison/></details>:<Comparison/>)}
        </>}
      </div>
    </div>
  </section>;
}
