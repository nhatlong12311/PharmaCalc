import { BookOpen, ChevronRight, Info } from 'lucide-react';
import {useState} from 'react';
import {useForm,Creatinine,Field,FormHeader,Sex,Select,Submit,ResultHeader,Heading,CopyText,Dialog} from './parts.jsx';
import {fmt,num,weightTypes,mg,micro} from './calculations.js';
import {clinicalInputText} from './i18n/locale.js';
import {bmiBounds,crclRow} from './icu/renal.js';
import {reading} from './icu/reading.js';
import kidneys from './art/nephron.svg';

export function WeightHelp(){
  return <>
    <p>Mặc định theo sổ tay ICU, mục 1 và 2.2. Nếu BMI dưới 18,5 dùng cân nặng thực (TBW), từ 18,5 đến dưới 25 dùng IBW, từ 25 trở lên dùng AdjBW. Có thể chọn thủ công theo quy trình của cơ sở.</p>
    <h3>Cân nặng lý tưởng (IBW)</h3>
    <p>Theo Devine, lấy 50 kg ở nam hoặc 45,5 kg ở nữ, cộng 0,91 × (chiều cao tính bằng cm − 152,4). Thận trọng nếu thấp hơn 152,4 cm.</p>
    <h3>Cân nặng hiệu chỉnh (AdjBW)</h3>
    <p>IBW + 0,4 × (cân nặng thực − IBW). Với BMI ≥40, sổ tay cũng nêu khối nạc (LBW) như một phương án cần cân nhắc riêng.</p>
  </>
}
export function CrclForm() {
  const {p,submit}=useForm();
  const ideal=p.weightType==='ideal';
  return <form className="panel patient" onSubmit={submit} noValidate autoComplete="off">
    <FormHeader/>
    <div className="grid-fields">
      <Sex/>
      <Select wide name="weightType" label="Cân nặng dùng để tính" options={weightTypes} hint={<WeightHelp/>}/>
      <Field name="age" label="Tuổi" unit="tuổi" placeholder="Nhập tuổi" integer/>
      {!ideal&&<Field name="weight" label="Cân nặng thực" unit="kg" placeholder="Nhập cân nặng"/>}
      {p.weightType!=='real'&&<Field wide={!ideal} name="height" label="Chiều cao" unit="cm" placeholder="Nhập chiều cao"/>}
      <Creatinine/>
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
  const si=p.unit===micro;
  return <div className="equation"><span>CrCl</span><span>=</span>
    <div className="fraction"><div>{r?'(140 − '+p.age+') × '+fmt(r.wt,2):'(140 − tuổi) × cân nặng'}</div>
    <div>{!si&&'72 × '}{r?fmt(num(p.scr),si?2:3):'SCr'}</div></div>
    <span>× {r?fmt(r.k,r.k===1?0:2):(si?'F':'K')}</span></div>
}

function Explanation(){
  const {p,r}=useForm();
  const [open,setOpen]=useState(false);
  return <article className="panel formula">
    <Heading icon={BookOpen}>Công thức Cockcroft–Gault</Heading>
    <Equation p={p}/>
    <div className="expl">
      <div><b>SCr</b> là creatinin huyết thanh ({p.unit}).</div>
      <div><b>{p.unit===micro?'F':'K'}</b> bằng {p.unit===micro?'1,23 ở nam và 1,04 ở nữ':'1 ở nam và 0,85 ở nữ'}.</div>
    </div>
    <button className="link" onClick={()=>setOpen(true)}>Xem chi tiết<ChevronRight size={16}/></button>
    {open&&<Dialog title="Cách tính CrCl" icon={BookOpen} onClose={()=>setOpen(false)}>
      {r&&<><h3>{'Kết quả '+crclLabel(r.value)+' mL/phút'}</h3>
      <Equation r={r} p={p}/><p>Phép tính dùng số chưa làm tròn. Cân nặng dùng để tính là {r.kind} {fmt(r.wt,2)} kg. {r.ibw!==null&&'IBW là '+fmt(r.ibw,2)+' kg.'}</p></>}
      <p>Tuổi tính theo năm, cân nặng theo kg. CrCl tính bằng mL/phút, không chuẩn hóa theo diện tích da 1,73 m².</p>
      <p>1 mg/dL tương đương 88,4 µmol/L. Hệ số trong công thức µmol/L đã làm tròn theo sổ tay, nên đổi đơn vị có thể làm lệch nhẹ kết quả. Giữ đơn vị trên phiếu xét nghiệm, nhất là gần ngưỡng chỉnh liều.</p>
      <WeightHelp/>
      <h3>Giới hạn áp dụng</h3>
      <p>Chỉ ước tính ở người lớn có creatinin ổn định. Tránh áp dụng trực tiếp khi suy thận cấp, đang lọc máu, mang thai, khối cơ hoặc thể trạng bất thường. Kiểm tra chỉ số chức năng thận mà hướng dẫn của từng thuốc yêu cầu.</p>
      <p className="source" lang="en">Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976, 16(1), 31–41. <a href="https://pubmed.ncbi.nlm.nih.gov/1244564/" target="_blank" rel="noreferrer">PubMed 1244564</a></p>
    </Dialog>}
  </article>
}

export const crclLabel=value=>reading(crclRow('CrCl',value));
const bmiLabel=bmi=>reading(['BMI',bmi,'kg/m²',1,bmiBounds(bmi)]);

export function CrclResult() {
  const {r,p,hasExample}=useForm();
  const basis=r&&p.weightType==='auto'?'BMI '+bmiLabel(r.bmi)+' · '+r.kind:weightTypes[p.weightType];
  return <div className="result-stack">
    <section className={'hero '+(r?'filled':'')} aria-live="polite">
      <Wave/><img src={kidneys} alt="" aria-hidden="true"/>
      <div className="hero-inner">
        <ResultHeader>Kết quả CrCl</ResultHeader>
        <div className={'measurement '+(r&&r.value>=1000?'compact':'')}><strong>{r?crclLabel(r.value):'—'}</strong> mL/phút</div>
        {r?<CopyText text={(hasExample?'VÍ DỤ · ':'')+'CrCl ước tính (Cockcroft–Gault) '+crclLabel(r.value)+' mL/phút · '+(p.sex==='M'?'Nam':'Nữ')+', '+clinicalInputText(p.age)+' tuổi · '+basis+' '+fmt(r.wt,2)+' kg · SCr '+clinicalInputText(p.scr)+' '+p.unit+'. Chỉ tham khảo.'}/>:<div className="waiting"><span/>Chờ nhập dữ liệu</div>}
      </div>
    </section>
    {r&&<div className="patient-detail panel">
      {hasExample&&<div className="example-flag">Dữ liệu ví dụ</div>}
      <div><span>{basis}</span><strong>{fmt(r.wt,2)} kg</strong></div>
      <div><span>SCr quy đổi</span><strong>{p.unit===mg?fmt(r.scr*88.4,2)+' µmol/L':fmt(r.scr,3)+' mg/dL'}</strong></div>
      {r.warnings.map(warning=><p key={warning} className="note"><Info size={17}/>{warning}</p>)}
    </div>}
    <Explanation/>
  </div>
}
