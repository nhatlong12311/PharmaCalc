import { BookOpen, ChevronRight, Info } from 'lucide-react';
import {useState} from 'react';
import {useForm,Creatinine,Field,FormHeader,Sex,Select,Submit,ResultHeader,Heading,CopyText,Dialog} from './parts.jsx';
import {fmt,weightTypes,mg} from './calculations.js';
import kidneys from './kidneys.png';

export function WeightHelp(){
  return <>
    <p>Chọn loại cân nặng theo quy trình chuyên môn của cơ sở. Công thức Cockcroft–Gault ban đầu dùng cân nặng thực tế.</p>
    <h3>Cân nặng lý tưởng (IBW)</h3>
    <p>Theo Devine, lấy 50 kg ở nam hoặc 45,5 kg ở nữ, cộng 2,3 kg cho mỗi 2,54 cm chênh lệch so với 152,4 cm. Thận trọng khi ngoại suy dưới chiều cao này.</p>
    <h3>Cân nặng hiệu chỉnh (AdjBW)</h3>
    <p>IBW + 0,4 × (cân nặng thực tế − IBW). Không tự động áp dụng hệ số theo BMI.</p>
  </>
}
export function CrclForm() {
  const {p,submit}=useForm();
  return <form className="panel patient" onSubmit={submit} noValidate autoComplete="off">
    <FormHeader/>
    <div className="grid-fields">
      <Sex/>
      <Field name="age" label="Tuổi" unit="tuổi" placeholder="Nhập tuổi" integer/>
      <Field name="weight" label="Cân nặng" unit="kg" placeholder="Nhập cân nặng"/>
      <Creatinine/>
      <Select wide name="weightType" label="Cân nặng dùng để tính" options={weightTypes} hint={<WeightHelp/>}/>
      {p.weightType!=='real'&&<Field wide name="height" label="Chiều cao" unit="cm" placeholder="Nhập chiều cao"/>}
    </div>
    <Submit/>
  </form>
}

function Wave(){
  return <svg className="wave" aria-hidden="true" viewBox="0 0 500 230" preserveAspectRatio="none">
    <defs><linearGradient id="fade"><stop stopColor="white" stopOpacity="0"/><stop offset=".52" stopColor="white" stopOpacity=".44"/><stop offset="1" stopColor="white" stopOpacity=".87"/></linearGradient></defs>
    {Array.from({length:22},(_,i)=><path key={i} fill="none" stroke="url(#fade)" strokeWidth=".85" opacity={.37+i*.009} d={'M-10 '+(150+i*4)+' C150 '+(310-i*5)+' 233 '+(60+i*6)+' 367 '+(162+i*2)+' S510 '+(69+i*6)+' 570 '+(60+i*2)}/>)}
  </svg>
}

function Equation({r,p}) {
  return <div className="equation"><span>CrCl</span><span>=</span>
    <div className="fraction"><div>{r?'(140 − '+p.age+') × '+fmt(r.wt,2):'(140 − tuổi) × cân nặng'}</div>
    <div>72 × {r?fmt(r.scr,3):'SCr'}</div></div>
    <span>× {r?r.k===1?'1':'0,85':'K'}</span></div>
}

function Explanation(){
  const {p,r}=useForm();
  const [open,setOpen]=useState(false);
  return <article className="panel formula">
    <Heading icon={BookOpen}>Công thức Cockcroft–Gault</Heading>
    <Equation/>
    <div className="expl">
      <div><b>SCr</b> là creatinin huyết thanh (mg/dL).</div>
      <div><b>K</b> bằng 1 ở nam và 0,85 ở nữ.</div>
    </div>
    <button className="link" onClick={()=>setOpen(true)}>Xem chi tiết<ChevronRight size={16}/></button>
    {open&&<Dialog title="Cách tính CrCl" icon={BookOpen} onClose={()=>setOpen(false)}>
      {r&&<><h3>{'Kết quả '+fmt(r.value)+' mL/phút'}</h3>
      <Equation r={r} p={p}/><p>Tính bằng các giá trị chưa làm tròn. Cân nặng dùng để tính là {fmt(r.wt,2)} kg. {r.ibw!==null&&'IBW là '+fmt(r.ibw,2)+' kg.'}</p></>}
      <p>Tuổi tính theo năm, cân nặng theo kg. Chia SCr tính bằng µmol/L cho 88,4 để đổi sang mg/dL. CrCl tính bằng mL/phút, không chuẩn hóa theo diện tích da 1,73 m².</p>
      <WeightHelp/>
      <h3>Giới hạn áp dụng</h3>
      <p>Chỉ ước tính ở người lớn có creatinin ổn định. Tránh áp dụng trực tiếp khi suy thận cấp, đang lọc máu, mang thai, khối cơ hoặc thể trạng bất thường. Kiểm tra chỉ số chức năng thận mà hướng dẫn của từng thuốc yêu cầu.</p>
      <p className="source" lang="en">Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976, 16(1), 31–41. <a href="https://pubmed.ncbi.nlm.nih.gov/1244564/" target="_blank" rel="noreferrer">PubMed 1244564</a></p>
    </Dialog>}
  </article>
}

export function CrclResult() {
  const {r,p,hasExample}=useForm();
  return <div className="result-stack">
    <section className={'hero '+(r?'filled':'')} aria-live="polite">
      <Wave/><img src={kidneys} alt="" aria-hidden="true"/>
      <div className="hero-inner">
        <ResultHeader>Kết quả CrCl</ResultHeader>
        <div className={'measurement '+(r&&r.value>=1000?'compact':'')}><strong>{r?fmt(r.value):'—'}</strong> mL/phút</div>
        {r?<CopyText text={(hasExample?'VÍ DỤ · ':'')+'CrCl (Cockcroft–Gault) ≈ '+fmt(r.value)+' mL/phút · '+(p.sex==='M'?'Nam':'Nữ')+', '+p.age+' tuổi · '+weightTypes[p.weightType]+' '+fmt(r.wt,2)+' kg · SCr '+p.scr+' '+p.unit+'. Chỉ tham khảo.'}/>:<div className="waiting"><span/>Chờ nhập dữ liệu</div>}
      </div>
    </section>
    {r&&<div className="patient-detail panel">
      {hasExample&&<div className="example-flag">Dữ liệu ví dụ</div>}
      <div><span>{weightTypes[p.weightType]}</span><strong>{fmt(r.wt,2)} kg</strong></div>
      <div><span>SCr quy đổi</span><strong>{p.unit===mg?fmt(r.scr*88.4,2)+' µmol/L':fmt(r.scr,3)+' mg/dL'}</strong></div>
      {r.ibw!==null&&p.height<152.4&&<p className="note"><Info size={17}/>Chiều cao dưới 152,4 cm. Kiểm tra lại tính phù hợp của cân nặng lý tưởng.</p>}
    </div>}
    <Explanation/>
  </div>
}
