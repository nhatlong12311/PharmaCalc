import assay from './art/assay.svg';
import {locale} from './i18n/locale.js';
import { useRef, useEffect, useLayoutEffect } from 'react';
import { Activity, ChevronDown, CircleAlert, ListFilter } from 'lucide-react';
import { useForm, Heading } from './parts.jsx';
import { drugs, titles, fmt } from './calculations.js';
import { drawChart } from './chart.js';
import { Guidance, targetFor } from './tdm.jsx';
import { tdmBook } from './tdm-handbook.js';
import { Outcomes } from './icu/Calculator.jsx';

function Graph({spec,caption}){
  const box=useRef(null);
  useEffect(()=>{drawChart(box.current,spec)},[spec]);
  return <article className="panel graph"><div ref={box}/>{caption&&<p className="tiny">{caption}</p>}</article>;
}
function Metrics(){
  const {r,drug,mode,hasExample}=useForm();
  const p=r.patient||r.pk;
  const details = [
    ['CrCl',p.crcl,'mL/phút',1],['Cân nặng tính',p.dosing_weight??p.weight_used,'kg',2],
    ['Độ thanh thải',p.cl,'L/giờ',2],['Thời gian bán thải',p.t12,'giờ',2],
    ['Thể tích phân bố',p.vd,'L',2],['Hằng số thải trừ',p.k??p.ke,'giờ⁻¹',4],
    ['Cân nặng lý tưởng',p.ibw,'kg',2],['BMI',p.bmi,'kg/m²',1],['Tỷ lệ so với IBW',p.pct_ibw,'%',1],
    ['Vd theo cân nặng',p.vd_kg,'L/kg',2],['C₁ mô hình',p.pred_c1,'mg/L',2]
  ].filter(([,n])=>n!=null);
  return <article className="panel metrics">
    <Heading icon={Activity}>Kết quả {drugs[drug]}</Heading>
    <div className="sub">{hasExample?'Ví dụ · ':''}{titles[mode]}{p.state?' · '+p.state:''}</div>
    <dl>{details.map(([label,value,unit,d])=><div key={label}><dt>{label}</dt>
      <dd>{fmt(value,d)} <small>{unit}</small></dd></div>)}</dl>
    {p.condition&&<p className="tiny">{p.condition}</p>}
    {p.model&&<p className="tiny">{p.model==='Bolus'
      ?'Mô hình giả định toàn bộ liều vào tuần hoàn tức thời. Thời gian truyền vẫn theo bảng.'
      :'Mô hình truyền ngắn.'}</p>}
  </article>
}

function Compare({title,columns,rows,foot}){
  return <article className="panel compare"><h3>{title}</h3>
    <div className="compare-scroll"><table><thead><tr><th>Thông số</th>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map(([label,...values])=><tr key={label}><th scope="row">{label}</th>{values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div>
    {foot&&<p className="tiny">{foot}</p>}
  </article>
}
const strip = n=>n==null?'—':(+n).toLocaleString(locale(),{maximumFractionDigits:3,useGrouping:false});
const row=(objects,label,key,d)=>[label,...objects.map(o=>typeof key==='function'?key(o):d==null?strip(o[key]):fmt(o[key],d))];
const vanLines=r=>[{name:'Ngưỡng đỉnh',y:r.thresholds.peak},{name:'Ngưỡng đáy',y:r.thresholds.trough}];
function flagged(value,level,d=2){
  if(value==null||!level||level==='ok')return fmt(value,d);
  const high=level==='high';
  return <span className={'flagged '+level} title={high?'Trên ngưỡng tham khảo':'Dưới ngưỡng tham khảo'}>
    {fmt(value,d)}<span aria-label={high?'Cao':'Thấp'}>{high?'↑':'↓'}</span>
  </span>
}
const rangeFlag=(n,min,max)=>n>max?'high':n<min?'low':'ok';
function vancoRows(opts,initial){
  return [
    row(opts,'Đỉnh ổn định (mg/L)',v=>flagged(v.peak,v.status.peak)),
    row(opts,'Đáy ổn định (mg/L)',v=>flagged(v.trough,v.status.trough)),
    row(opts,'AUC₂₄ ổn định',v=>flagged(initial?v.auc_ss:v.auc24,v.status.auc,1)),
    ...(initial||opts.length>1||opts[0].auc0_24!=null ? [
      row(opts,'AUC 0–24 giờ',v=>flagged(v.auc0_24,rangeFlag(v.auc0_24,400,600),1)),
      row(opts,'AUC 24–48 giờ',v=>flagged(v.auc24_48,rangeFlag(v.auc24_48,400,600),1))
    ]:[])
  ];
}
function VancoStart(){
  const {r}=useForm(), opts=[r.with_ld,r.without_ld], cols=['Có nạp','Không nạp'];
  if(r.manual){opts.push(r.manual);cols.push('Thủ công')}
  const rows=[
    row(opts,'Liều nạp (mg)',v=>v.ld?strip(v.ld):'—'),row(opts,'Truyền nạp (giờ)',v=>v.ld?strip(v.ld_tinf):'—'),
    row(opts,'Duy trì (mg)','md'),row(opts,'Truyền duy trì (giờ)','md_tinf'),row(opts,'Khoảng cách liều (giờ)','tau'),
    row(opts,'Tốc độ duy trì (mg/giờ)','rate_md',1),...vancoRows(opts,true)
  ];
  return <Compare title="So sánh liều khởi đầu" columns={cols} rows={rows}
    foot="Mũi tên đánh dấu giá trị ngoài mốc đỉnh ≤ 50 mg/L, đáy 5–15 mg/L hoặc AUC 400–600 mg·h/L. Dấu gạch ngang chỉ thông số không áp dụng hoặc thiếu thời gian mô phỏng."/>;
}
function VancoTwo(){
  const {r}=useForm(),opts=[r.current],cols=['Hiện tại'],rv=r.revised;
  if(rv){opts.push(rv);cols.push('Điều chỉnh')}
  const rows=[row(opts,'Liều (mg)','dose'),row(opts,'Liều (mg/kg)','dose_kg',2),
    row(opts,'Thời gian truyền (giờ)','tinf'),row(opts,'Khoảng cách liều (giờ)','tau'),
    row(opts,'Tốc độ truyền (mg/giờ)','rate',1),...vancoRows(opts,false)];
  if(rv)rows.push(['Bắt đầu liều mới (giờ)','—',strip(rv.start)],['Đỉnh đầu tiên (mg/L)','—',fmt(rv.first_peak,2)],['Đáy đầu tiên (mg/L)','—',fmt(rv.first_trough,2)]);
  return <Compare title="Phác đồ vancomycin" columns={cols} rows={rows} foot="Mũi tên đánh dấu giá trị ngoài mốc đỉnh ≤ 50 mg/L, đáy 5–20 mg/L hoặc AUC 400–600 mg·h/L. Các khoảng AUC tính từ khi bắt đầu từng phác đồ. Mốc 0 trên biểu đồ là lúc bắt đầu truyền liều thứ nhất đang xét."/>;
}
function AmgStart(){
  const {r,drug}=useForm(),cur=r.actual,v=r.drugs[drug],opts=[cur,v];
  const rows=[row(opts,'Liều (mg)','dose'),row(opts,'Khoảng cách liều (giờ)','tau'),
    row(opts,'Cmax (mg/L)','cmax',2),row(opts,'Cmin (mg/L)','cmin',2),
    ['AUC₂₄ (mg·h/L)','—',fmt(v.auc24,1)],['AUC₂₄/MIC','—',fmt(v.auc_mic,1)],
    ['Cmax/MIC','—',fmt(v.cmax_mic,1)],['Trên MIC (giờ)','—',fmt(v.tmic,1)],['Khoảng không thuốc (giờ)','—',v.dfp>0?fmt(v.dfp,1):'Không có']];
  return <Compare columns={['Hiện tại','Mô hình']} title={'Liều khởi đầu · '+drugs[drug]} rows={rows}
    foot={'Liều ước tính trước làm tròn là '+fmt(v.dose_est,1)+' mg, khoảng cách '+fmt(v.tau_est,1)+' giờ. Thời gian truyền '+strip(cur.tinf)+' giờ. So sánh ở trạng thái ổn định.'}/>;
}
function AmgTwo(){
  const {p,r,drug,mode}=useForm(), cur=r.current,rev=r.new,t=targetFor(mode,drug,p.tsite),m=r.mics[drug];
  const once=mode==='a-once';
  const opts=once||p.manual?[cur,rev]:[cur];
  const rows=[row(opts,'Liều (mg)','dose'),row(opts,'Khoảng cách liều (giờ)','tau'),row(opts,'Thời gian truyền (giờ)','tinf'),
    row(opts,'Cmax (mg/L)',o=>flagged(o.cmax,rangeFlag(o.cmax,...t.peak))),row(opts,'Cmin (mg/L)',o=>flagged(o.cmin,o.cmin>=t.low?'high':'ok')),row(opts,'AUC₂₄ (mg·h/L)','auc24',1),
    row(opts,'AUC₂₄/MIC',o=>fmt(o.auc24/m,1)),row(opts,'Cmax/MIC',o=>fmt(o.cmax/m,1))];
  if(once){
    // Original PharmaDesk UI 810388a, lines 1561–62. These summarize the regimen.
    for(const metric of rows.slice(-3))metric[1]='—';
    rows.push(row(opts,'Khoảng không thuốc (giờ)',o=>o.dfp[drug]>0?fmt(o.dfp[drug],1):'Không có'));
  }
  const foot='Cmax đối chiếu '+t.peak.join('–')+' mg/L, Cmin < '+t.low+' mg/L.'+(once?' AUC₂₄/MIC '+t.auc+'. Cmax/MIC > 10. Cột đầu là liều đầu tiên, cột sau là trạng thái ổn định.':'');
  return <><Compare title={drugs[drug]+' · Hai nồng độ'} columns={[once?'Liều đầu':'Hiện tại',p.manual?'Liều mới':'Ổn định'].slice(0,opts.length)} rows={rows} foot={foot}/>
    {r.target&&<div className="panel estimates"><h3>Ước tính theo mục tiêu đã nhập</h3>
      <p>Với Cmax {strip(r.target.cmax_t)} và Cmin {strip(r.target.cmin_t)} mg/L, liều tính theo mô hình là <b>{fmt(r.target.dose_est,1)} mg</b> mỗi <b>{fmt(r.target.tau_est,1)} giờ</b>, trước làm tròn.</p></div>}
  </>
}

// AUC values come from the same unrounded model outputs as the full tables.
// Retain each regimen's own time range rather than extrapolating shorter curves.
function present({mode,drug,p,r}){
  const series=[], auc=[];
  function add(name,regimen,showAuc=true){
    series.push({name,points:regimen.curve});
    if(showAuc) auc.push({name,value:regimen.auc_ss??regimen.auc24,
      first:regimen.auc0_24,second:regimen.auc24_48,level:regimen.status?.auc});
  }
  let lines,band,hours=r.hours,caption;
  if(mode==='v-emp'){
    add('Có nạp',r.with_ld);
    add('Không nạp',r.without_ld);
    if(r.manual)add('Thủ công',r.manual);
    lines=vanLines(r);
  }else if(mode==='v-2'){
    add('Hiện tại',r.current);
    if(r.revised){
      add('Điều chỉnh',r.revised);
      hours=Math.max(hours,r.revised.hours);
      caption='Phác đồ điều chỉnh bắt đầu ở giờ thứ '+strip(r.revised.start)+'.';
    }
    lines=vanLines(r);
  }else if(mode==='a-start'){
    const v=r.drugs[drug];
    add('Mô hình',v);
    // The original engine returns only peak/trough and a curve for the actual regimen.
    add('Hiện tại',r.actual,false);
    lines=[{name:'Cmax mục tiêu',y:v.cmax_t},{name:'Cmin mục tiêu',y:v.cmin_t},{name:'MIC',y:v.mic}];
  }else{
    const t=targetFor(mode,drug,p.tsite);
    add('Hiện tại',r.current);
    hours=r.current.hours;
    if(p.manual || mode==='a-once'){
      add(p.manual?'Điều chỉnh':'Ổn định',r.new,!!p.manual);
      hours=Math.max(hours,r.new.hours);
    }
    lines=[{name:'MIC',y:r.mics[drug]},{name:'Giới hạn đáy',y:t.low}];
    band=t.peak;
  }
  return {auc,caption,chart:{title:'Nồng độ theo thời gian',series,lines,band,samples:r.samples,hours}};
}

function Overview(){
  const context=useForm();
  const {r,drug,hasExample,mode}=context;
  const {auc,chart,caption}=present(context);
  const windows=[['first','0–24 giờ'],['second','24–48 giờ']].filter(([k])=>auc.some(item=>item[k]!=null));
  const van=drug==='vanco';
  return <>
    <article className="auc-summary panel" aria-live="polite">
      <div className="auc-heading"><h2><Activity size={20}/>{drugs[drug]}</h2>
        {hasExample&&<span className="auc-demo">Ví dụ</span>}</div>
      <div className="auc-title">AUC₂₄ ở trạng thái ổn định <span>(mg·h/L)</span></div>
      <div className={'auc-main count-'+auc.length}>
        {auc.map(item=><div key={item.name}>
          <div className="auc-label">{item.name}</div>
          <strong>{flagged(item.value,item.level,1)}</strong>
        </div>)}
      </div>
      {van&&<p className="auc-reference">Khoảng tham khảo 400–600 mg·h/L</p>}
      {windows.length>0&&<table className="auc-windows">
        <thead><tr><th scope="col">AUC (mg·h/L)</th>{auc.map(item=><th key={item.name} scope="col">{item.name}</th>)}</tr></thead>
        <tbody>{windows.map(([key,label])=><tr key={key}><th scope="row">{label}</th>{auc.map(item=>
          <td key={item.name}>{flagged(item[key],rangeFlag(item[key],400,600),1)}</td>)}</tr>)}</tbody>
      </table>}
      {mode==='v-2'&&r.revised&&windows.length>0&&<p className="auc-origin">Tính từ lúc bắt đầu từng phác đồ.</p>}
    </article>
    {r.warnings.length>0&&<div className="alerts" role="status">{r.warnings.map((s,i)=>
      <p className="note" key={i}><CircleAlert size={18}/>{s}</p>)}</div>}
    <Graph spec={chart} caption={caption}/>
  </>
}

function BookReport({book}){
  const {r,p,hasExample,drug}=useForm();
  return <div className="result-stack tdm-result">
    {r&&<Outcomes calc={book} r={r} p={p} hasExample={hasExample}/>}
    <article className="panel guide">
      <Heading icon={ListFilter}>Sổ tay ICU · Mục {book.section}</Heading>
      {book.formulas.map(line=><p key={line}>{line}</p>)}
      <p className="tiny">Chỉ dùng để kiểm tra phép tính {drugs[drug]} ở người lớn. Đối chiếu phác đồ tại cơ sở.</p>
    </article>
  </div>
}

export function TdmReport(){
  const {r,mode,drug}=useForm();
  const details=useRef(null);
  useLayoutEffect(()=>{if(details.current) details.current.open=false},[r]);
  const book=tdmBook(mode,drug);
  if(book)return <BookReport book={book}/>;
  const Report={'v-emp':VancoStart,'v-2':VancoTwo,'a-start':AmgStart,'a-once':AmgTwo,'a-trad':AmgTwo}[mode];
  if(!r)return <div className="result-stack">
    <div className="awaiting panel">
      <span className="illustrated"><img src={assay} alt=""/></span><h2>{drugs[drug]} · {titles[mode]}</h2>
      <p>Nhập thông số và chọn <b>Tính TDM</b> để xem AUC và biểu đồ nồng độ theo thời gian.</p>
    </div>
    <Guidance/>
  </div>
  return <div className="result-stack tdm-result">
    <Overview/>
    <details className="tdm-details" ref={details}>
      <summary><ListFilter size={19}/>Thông số chi tiết<ChevronDown size={19}/></summary>
      <div className="result-stack">
        <Metrics/>
        <Report/>
        <Guidance/>
      </div>
    </details>
  </div>
}
