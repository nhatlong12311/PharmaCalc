import { useState } from 'react';
import { BookOpen, ChevronDown, Info, SlidersHorizontal, Syringe, Target } from 'lucide-react';
import { useForm, Field, Sex, Select, Creatinine, FormHeader, Submit, Heading, Dialog } from './parts.jsx';
import { drugs, titles, isInitial, isVanco, lateSample } from './calculations.js';
import { tdmBook } from './tdm-handbook.js';

export function TdmSettings({selectDrug,selectMode}){
  const {mode,drug}=useForm();
  const van=isVanco(mode);
  const book=mode.includes('-book-'),start=isInitial(mode);
  const original=van?['v-emp','v-2']:['a-start','a-once'];
  const handbook=van?['v-book-start','v-book-two']:['a-book-start','a-book-two'];
  const modes=book?handbook:original;
  return <div className="tdm-settings panel">
    <div className="drug-tabs" role="group" aria-label="Thuốc theo dõi">{Object.entries(drugs).map(([key,name])=>
      <button key={key} onClick={()=>selectDrug(key)} aria-pressed={drug===key}>{name}</button>)}</div>
    <div className="select">
      <select aria-label="Chế độ tính" value={start?modes[0]:modes[1]} onChange={e=>selectMode(e.target.value)}>
        <option value={modes[0]}>Liều khởi đầu</option>
        <option value={modes[1]}>Hai nồng độ</option>
      </select><ChevronDown size={18}/>
    </div>
    {!van&&!book&&!start&&<div className="tdm-regimen">
      <span>Chế độ dùng thuốc</span>
      <div className="drug-tabs" role="group" aria-label="Chế độ dùng thuốc">
        {['a-once','a-trad'].map(k=><button key={k} aria-pressed={mode===k} onClick={()=>selectMode(k)}>{titles[k]}</button>)}
      </div>
    </div>}
    <details className="tdm-advanced" key={drug}>
      <summary><SlidersHorizontal size={16}/>Nâng cao <span>{book?'Sổ tay ICU':'PharmaDesk gốc'}</span><ChevronDown size={16}/></summary>
      <div className="drug-tabs" role="group" aria-label="Mô hình TDM">
        <button aria-pressed={!book} onClick={()=>book&&selectMode(original[start?0:1])}>PharmaDesk gốc</button>
        <button aria-pressed={book} onClick={()=>!book&&selectMode(handbook[start?0:1])}>Sổ tay ICU</button>
      </div>
    </details>
  </div>
}

const weight=<Field name="weight" label="Cân nặng thực tế" unit="kg" placeholder="Cân nặng"/>;
const tau=<Field name="tau" label="Khoảng cách liều" unit="giờ" placeholder="Số giờ"/>;
function Actual(){
  return <>
    <Field name="dose" label="Liều thực tế" unit="mg" placeholder="Liều dùng"/>
    {tau}
    <Field name="tinf" label="Thời gian truyền" unit="giờ" placeholder="Số giờ"/>
  </>
}
function Initial(){
  const {mode,drug}=useForm();
  return <>
    <div className="grid-fields">
      <Sex/>
      <Field name="age" label="Tuổi" placeholder="Nhập tuổi" unit="tuổi" integer/>
      {weight}
      <Field name="height" label="Chiều cao" unit="cm" placeholder="Chiều cao" wide/>
      <Creatinine/>
    </div>
    {isVanco(mode)?<><h3>Mục tiêu và mô hình</h3>
      <div className="grid-fields">
        <Field name="target_auc" label="AUC₂₄ mục tiêu" unit="mg·h/L"/>
        <Field name="vd_kg" label="Thể tích phân bố" unit="L/kg"/>
      </div></>:<>
      <h3>Phác đồ đang dùng</h3>
      <div className="grid-fields"><Actual/><Field name={drug+'_mic'} label="MIC" unit="mg/L"/></div>
      <h3>Nồng độ mục tiêu</h3>
      <div className="grid-fields">
        <Field name={drug+'_cmax'} label="Cmax mục tiêu" unit="mg/L"/>
        <Field name={drug+'_cmin'} label="Cmin mục tiêu" unit="mg/L"/>
      </div></>}
  </>
}

function Two(){
  const {p,drug,mode}=useForm();
  const van=isVanco(mode),once=mode==='a-once',two=p.steady==='N'&&p.ndose==='2';
  return <>
    <div className="grid-fields">
      {van?<><Select name="steady" wide={p.steady!=='N'} label="Trạng thái ổn định" options={{Y:'Đã đạt',N:'Chưa đạt'}}/>
        {p.steady==='N'&&<Select name="ndose" label="Số liều đã dùng" options={{'1':'1 liều','2':'2 liều'}}/>}
        <Field name="dose1" label={two?'Liều thứ nhất':'Liều hiện tại'} unit="mg" placeholder="Liều dùng"/>
        <Field name="tinf1" label={two?'Truyền liều 1':'Thời gian truyền'} unit="giờ" placeholder="Số giờ"/>
        {two&&<><Field name="dose2" label="Liều thứ hai" unit="mg" placeholder="Liều dùng"/>
          <Field name="tinf2" label="Truyền liều 2" unit="giờ" placeholder="Số giờ"/></>}
        {tau}{weight}
      </>:<>
        <Actual/><Field name={'mic_'+drug} label="MIC" unit="mg/L"/>
        {once && drug==='amikacin'&&<Select wide name="tsite" label="Vị trí nhiễm khuẩn" options={{resp:'Hô hấp',other:'Khác'}}/>}
        {!once&&<Select wide name="tsite" label="Mức độ hoặc vị trí nhiễm khuẩn" options={{life:'Đe dọa tính mạng',severe:'Nặng',uti:'Tiết niệu'}}/>}
      </>}
    </div>
    <h3>Nồng độ đo được</h3>
    <div className="timing"><Info size={17}/><span>Thời gian tính từ lúc <b>{van?'kết thúc truyền liều gần nhất':'bắt đầu truyền'}</b>{van?'.':once?' của liều đầu tiên.':' khi đã đạt trạng thái ổn định.'} Hai mẫu phải cùng pha thải trừ, không có liều xen giữa.</span></div>
    <div className="grid-fields">
      {[1,2].map(n=><Pair key={n} n={n}/>)}
      {van&&lateSample(p)&&<Select wide name="intervening_dose" label="Có dùng thêm liều trước mẫu 2 không?" options={{'':'Chọn để xác nhận',held:'Chưa dùng thêm liều',given:'Đã dùng thêm liều'}}/>}
    </div>
    {mode==='a-trad'&&<>
      <h3>Mục tiêu để ước tính liều</h3>
      <div className="grid-fields"><Field name="cmax_t" label="Cmax mục tiêu" unit="mg/L"/><Field name="cmin_t" label="Cmin mục tiêu" unit="mg/L"/></div>
    </>}
  </>
}
function Pair({n}){
  return <>
    <Field name={'t'+n} label={'Thời điểm mẫu '+n} unit="giờ" placeholder="Số giờ"/>
    <Field name={'c'+n} label={'Nồng độ mẫu '+n} unit="mg/L" placeholder="Nồng độ"/>
  </>
}
function Extras(){
  const {mode,p,update}=useForm();
  return <div className="extras">
    {mode!=='a-start'&&<>
      <label className="check"><input type="checkbox" checked={!!p.manual} onChange={e=>update({manual:e.target.checked})}/>
        {mode==='v-emp'?'So sánh phác đồ thủ công':'Mô phỏng liều điều chỉnh'}</label>
      {p.manual&&<div className="grid-fields subfields">
        {mode==='v-emp'?<>
          <Field name="man_ld" label="Liều nạp" unit="mg" placeholder="Không nạp" optional/>
          <Field name="man_md" label="Liều duy trì" unit="mg" placeholder="Liều dùng"/>
          <Field name="man_tau" label="Khoảng cách liều" unit="giờ"/>
        </>:<>
          <Field name={mode==='v-2'?'man_dose':'new_dose'} label="Liều mới" unit="mg" placeholder="Liều dùng"/>
          <Field name={mode==='v-2'?'man_tinf':'new_tinf'} label="Thời gian truyền" unit="giờ" placeholder="Như cũ" optional/>
          <Field name={mode==='v-2'?'man_tau':'new_tau'} label="Khoảng cách liều" unit="giờ" placeholder="Như cũ" optional/>
          {mode==='v-2'&&<Field name="man_gap" label="Sau liều cuối" unit="giờ" placeholder="Theo lịch cũ" optional
            hint={<p>Số giờ từ lúc bắt đầu truyền liều lấy mẫu đến lúc bắt đầu liều mới. Khi điền ô này, mô hình giả định không có liều xen giữa. Để trống để bắt đầu ở mốc kế tiếp sau mẫu 2 theo lịch cũ.</p>}/>}
        </>}
      </div>}
    </>}
    {(isVanco(mode)||mode==='a-start')&&<details>
      <summary><SlidersHorizontal size={17}/>Tùy chỉnh biểu đồ<ChevronDown size={17}/></summary>
      <div className="grid-fields subfields">
        {isVanco(mode)&&<>
          <Field name="thr_peak" label="Ngưỡng đỉnh" unit="mg/L"/>
          <Field name="thr_trough" label="Ngưỡng đáy" unit="mg/L"/>
          <div className="wide tiny">Các đường ngưỡng chỉ dùng để hiển thị trên biểu đồ.</div>
        </>}
        {isInitial(mode)&&<Field name="hours" label="Thời gian mô phỏng" unit="giờ" wide/>}
      </div>
    </details>}
  </div>
}
function BookInput({book}){
  const {p,update}=useForm();
  return <>
    <div className="timing"><Info size={17}/><span>{book.intro}</span></div>
    <div className="grid-fields">{book.fields.map(({key,label,unit,optional,wide,choices,placeholder})=>
      choices?<Select key={key} name={key} label={label} wide={wide} options={choices} placeholder="Chọn"/>:
        <Field key={key} name={key} label={label} unit={unit} wide={wide} optional={optional} placeholder={placeholder}/>
    )}</div>
    {book.confirm&&<div className="extras"><label className="check">
      <input type="checkbox" checked={p.confirmed===true} onChange={e=>update({confirmed:e.target.checked})}/>
      <span>{book.confirm}</span>
    </label></div>}
  </>
}

export function TdmInput(){
  const {mode,drug,submit}=useForm();
  const book=tdmBook(mode,drug);
  return <form className="panel tdm-form" noValidate onSubmit={submit} autoComplete="off">
    <FormHeader title={book?.title||(isInitial(mode)?'Thông tin bệnh nhân':'Phác đồ đang dùng')} icon={isInitial(mode)?undefined:Syringe}/>
    {book?<BookInput book={book}/>:<>
      {isInitial(mode)?<Initial/>:<Two/>}
      <Extras/>
    </>}
    <Submit text="Tính TDM"/>
  </form>
}

function targetFor(mode,drug,site){
  const g=drug==='gentamicin';
  if(mode==='a-once')return {peak:g?[16,20]:site==='resp'?[60,80]:[40,60],low:g?1:2,auc:g?'70–100':'80–100'};
  const values=g?{life:[8,10],severe:[6,8],uti:[4,6]}:{life:[25,30],severe:[20,25],uti:[15,20]};
  return {peak:values[site]||values.severe,low:g?2:8};
}

function Guidance(){
  const {mode,drug,p}=useForm();
  const [open,setOpen]=useState(false);
  const van=isVanco(mode),target=targetFor(mode,drug,p.tsite);
  return <article className="panel guide">
    <Heading icon={BookOpen}>Lưu ý về mô hình</Heading>
    {isInitial(mode)?<p>CrCl ở đây dùng cân nặng do mô hình {van?'vancomycin':'aminoglycosid'} chọn dựa trên tỷ lệ so với cân nặng lý tưởng. Kết quả có thể khác mục Tính CrCl.</p>:
      <p>Mẫu 1 phải có nồng độ cao hơn mẫu 2. {van?'Tính số giờ sau khi kết thúc truyền của liều gần nhất.':mode==='a-once'?'Đo trên liều đầu tiên, tính số giờ từ khi bắt đầu truyền.':'Đo ở trạng thái ổn định, tính số giờ từ khi bắt đầu truyền.'}</p>}
    {van?<p>Mốc đối chiếu AUC₂₄ trong PharmaDesk gốc là 400–600 mg·h/L. Giả định thuốc vào tuần hoàn tức thời chỉ dùng để tính toán. Không dùng giả định này làm hướng dẫn tiêm nhanh.</p>:
      !isInitial(mode)&&<p>Ngưỡng đối chiếu của {drugs[drug]} theo lựa chọn hiện tại là Cmax {target.peak.join('–')} mg/L và Cmin &lt; {target.low} mg/L.</p>}
    <p>Kiểm tra lại phác đồ và mục tiêu tại cơ sở. Chưa thẩm định để kê đơn hoặc sử dụng cho người bệnh lọc máu hay có chức năng thận biến động.</p>
    <button className="link" onClick={()=>setOpen(true)}><Target size={16}/> Xem mục tiêu TDM</button>
    {open&&<Dialog title="Mục tiêu TDM" icon={Target} onClose={()=>setOpen(false)}>
      <p>Các giá trị tham khảo lấy từ PharmaDesk gốc. Đơn vị nồng độ là mg/L.</p>
      <p>AUC₂₄ là diện tích dưới đường cong nồng độ theo thời gian trong 24 giờ. Cmax và Cmin lần lượt là nồng độ đỉnh và nồng độ đáy. MIC là nồng độ ức chế tối thiểu.</p>
      <h3>Vancomycin</h3>
      <p>AUC₂₄ từ 400 đến 600 mg·h/L. Mốc đáy ở phần liều khởi đầu là 5–15 và ở phần hai nồng độ là 5–20. Mốc đỉnh là 40–50.</p>
      <h3>Aminoglycosid một lần/ngày</h3>
      <p>Gentamicin hoặc tobramycin có đỉnh 16–20, đáy dưới 1, AUC₂₄/MIC 70–100. Amikacin có đỉnh 60–80 với nhiễm khuẩn hô hấp hoặc 40–60 ở vị trí khác, đáy dưới 2, AUC₂₄/MIC 80–100. Cả hai có mục tiêu đỉnh/MIC trên 10.</p>
      <h3>Aminoglycosid truyền thống</h3>
      <p>Với nhiễm khuẩn đe dọa tính mạng, nhiễm khuẩn nặng và nhiễm khuẩn tiết niệu, đỉnh tương ứng của gentamicin hoặc tobramycin là 8–10, 6–8 và 4–6. Với amikacin là 25–30, 20–25 và 15–20. Giới hạn đáy theo tài liệu gốc lần lượt là dưới 1–2 và dưới 4–8.</p>
      <p className="source">Nguồn tham khảo trong PharmaDesk gốc, bảng Mục tiêu TDM của Aminoglycosid_BvTN. Ngưỡng đối chiếu không thay đổi mục tiêu do bạn nhập.</p>
    </Dialog>}
  </article>
}

export { Guidance, targetFor };
