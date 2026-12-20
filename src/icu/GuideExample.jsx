/** @jsxImportSource react */
import {useReadingState,Disclosure,measured} from './GuideControls.jsx';
import {guideMeropenem,meropenemCase,urineSample} from './clearance-example.js';

function Walkthrough({steps}){
  return <ol className="case-steps">{steps.map(([title,body],i)=>
    <li key={i}><strong>{title}</strong><p>{measured(body)}</p></li>
  )}</ol>;
}

export function PracticeCase({practice,data,topic,other,onChange}){
  const selected=other?practice.alt:practice;
  const baseDrug=data&&!other;
  const title=data?.title||practice.title;
  return <div className="guide-case">
    <header><small>Ca mô phỏng · Không dùng làm y lệnh</small></header>
    <Choice name="So sánh hai tình huống" value={other} onChange={onChange}
      options={[[false,'Ca ban đầu'],[true,practice.alt.title]]}/>
    <h5 aria-live="polite" aria-atomic="true">{other?topic+' · '+practice.alt.title:title}</h5>
    <div>
      {other&&<>
        <p className="case-branch">Đọc riêng từng tình huống, không cộng hai phác đồ.</p>
        <Disclosure name="caseContext" className="case-context">
          <summary>Xem lại dữ kiện ban đầu</summary>
          <strong>{title}</strong>
          {data?<p>{measured(data.sample)}</p>:<Walkthrough steps={practice.steps}/>}
        </Disclosure>
      </>}
      {baseDrug&&<dl>
        <div><dt>Cách lấy mẫu</dt><dd>{measured(data.sample)}</dd></div>
        <div><dt>Đọc kết quả</dt><dd>{measured(data.read)}</dd></div>
      </dl>}
      <Walkthrough steps={selected.steps}/>
      {baseDrug&&<dl><div><dt>Cân nhắc chỉnh liều</dt><dd>{measured(data.adjust)}</dd></div></dl>}
      <div className="case-answer"><b>Kết luận trong ca</b><p>{measured(selected.result)}</p></div>
      <dl><div><dt>Khi nào kiểm tra lại?</dt><dd>{measured(baseDrug?data.repeat:selected.monitor)}</dd></div></dl>
    </div>
    <footer><b>Đối chiếu</b> · {practice.ref}
      {data&&practice.ref!==data.ref&&<div>{data.ref}</div>}
    </footer>
  </div>;
}

function Choice({name,options,value,onChange}){
  return <fieldset className="guide-choice">
    <legend>{name}</legend>
    <div>{options.map(([n,label])=><button key={label} type="button"
      aria-pressed={n===value} onClick={()=>onChange(n)}><span>{typeof n==='number'?label:measured(label)}</span></button>)}</div>
  </fieldset>;
}

const fmt=(n,digits=5)=>n.toLocaleString('vi-VN',{maximumFractionDigits:digits});
export function ClearanceExample(){
  const [hours,setHours]=useReadingState('hours',24);
  const [withRenal,setWithRenal]=useReadingState('withRenal',true);
  const {renalNormal,css,weight,sc}=meropenemCase;
  const {volume,ucr,scr,duration}=urineSample;
  const m=guideMeropenem(hours,withRenal,'css');
  const rate=m.dose24/24;
  return <div className="guide-case">
    <header><small>Ca mô phỏng · Không dùng làm y lệnh</small><h5>Meropenem từ mẫu nước tiểu đến liều duy trì</h5></header>
    <p>Người lớn {weight}&nbsp;kg, tổn thương thận cấp, CVVH bù sau màng, không rút ròng. Giả sử truyền tĩnh mạch liên tục với nồng độ toàn phần đích ở trạng thái ổn định (Css) {css}&nbsp;mg/L để tập tính.</p>
    <Choice name="Chức năng thận" options={[[true,'Còn nước tiểu'],[false,'Vô niệu']]} value={withRenal} onChange={setWithRenal}/>
    <Choice name="Thời gian máy chạy trong ngày" options={[[24,'Chạy đủ 24 giờ'],[18,'Chạy 18 giờ']]} value={hours} onChange={setHours}/>
    <div>
      <dl>
        <div><dt>1 · Tra CL ngoài thận</dt>
          <dd>Chọn {m.outside}&nbsp;mL/phút trong khoảng <span className="guide-quantity">40–60</span> ở tổn thương thận cấp, theo ví dụ ICU §4.2.</dd>
        </div>
        {withRenal?<div><dt>2 · Đo CrCl niệu trong {duration}&nbsp;giờ</dt>
          <dd>08:00 làm trống bàng quang hoặc túi thu theo quy trình, bỏ phần nước tiểu có sẵn. Thu đủ đến 20:00, kể cả phần cuối kỳ. Đo tổng thể tích {volume}&nbsp;mL, trộn đều rồi gửi mẫu định lượng creatinin niệu.</dd>
          <dd>UCr {ucr}&nbsp;mg/dL. Giả định creatinin máu ổn định, SCr lúc 14:00 là {scr}&nbsp;mg/dL. Thời gian thu {duration} × 60 = {duration*60}&nbsp;phút.</dd>
          <dd><b>CrCl = ({ucr} × {volume}) / ({scr} × {duration*60}) = {fmt(m.crcl)}&nbsp;mL/phút.</b></dd>
        </div>:<div><dt>2 · Xác nhận vô niệu</dt><dd>Đã loại trừ tắc đường dẫn lưu và bỏ sót mẫu. Mô hình dùng CrCl bằng 0.</dd></div>}
        <div><dt>3 · Ước tính CL thận tồn dư của meropenem</dt>
          {withRenal?<><dd>Bảng hệ số CRRT ghi phần thận bình thường <span className="guide-quantity">130–140 mL/phút</span>. Lấy {renalNormal} để minh họa. Mô hình dùng CrCl tham chiếu 120&nbsp;mL/phút.</dd>
            <dd><b>{renalNormal} × {fmt(m.crcl)} / 120 = {fmt(m.residual)}&nbsp;mL/phút.</b> Chỉ cộng số này vào CL thuốc.</dd></>:<dd>Phần thận bằng 0&nbsp;mL/phút.</dd>}
        </div>
        <div><dt>4 · Tính CL qua quả lọc</dt>
          <dd>Bù sau màng nên F = 1. Dịch thải khi chạy là 25 × {weight} = {fmt(m.quf)}&nbsp;mL/giờ.</dd>
          <dd>Khi chạy · {fmt(sc)} × {fmt(m.quf)} / 60 = {fmt(m.onFilter)}&nbsp;mL/phút.</dd>
          <dd>Trung bình · {fmt(m.onFilter)} × {hours} / 24 = <b>{fmt(m.membrane)}&nbsp;mL/phút.</b></dd>
        </div>
        <div className="guide-sum"><dt>5 · Cộng ba thành phần và đổi đơn vị</dt>
          <dd>Ngoài thận + thận tồn dư + qua lọc</dd>
          <dd><b>{m.outside} + {fmt(m.residual)} + {fmt(m.membrane)} = {fmt(m.total)}&nbsp;mL/phút</b></dd>
          <dd>{fmt(m.total)} × 0,06 = <b>{fmt(m.litres,6)}&nbsp;L/giờ</b></dd>
          <dd>Máy đóng góp {fmt(m.membrane)} / {fmt(m.total)} × 100 ≈ {fmt(m.share*100,1)}% (FrEC).</dd>
        </div>
        <div><dt>6 · Tính duy trì lý thuyết theo Css</dt>
          {hours===18&&<dd>Trong 6 giờ dừng máy, CL qua lọc bằng 0 và CL toàn phần còn {m.outside+m.residual}&nbsp;mL/phút. Phép tính dưới đây chỉ so sánh trung bình ngày, không dự báo được Css thực khi máy dừng.</dd>}
          <dd>Tốc độ truyền · {css}&nbsp;mg/L × {fmt(m.litres,6)}&nbsp;L/giờ = {fmt(rate,6)}&nbsp;mg/giờ.</dd>
          <dd aria-live="polite" aria-atomic="true">Tổng duy trì · {fmt(rate,6)} × 24 = <b><span className="guide-quantity">{fmt(m.dose24,4)} mg/24 giờ.</span></b></dd>
          {hours===24&&!withRenal&&<dd>Làm tròn được khoảng 880&nbsp;mg/ngày, đúng với ví dụ §4.2.</dd>}
        </div>
      </dl>
      <div className="guide-math-note"><b>Vì sao chưa thể kê theo kết quả này?</b>
        <p>Đích 8&nbsp;mg/L là giả định để học phép tính. Kết quả thấp hơn mức truyền liên tục <span className="guide-quantity">2–4 g/24 giờ</span> trong bảng ICU §4.4. Cần đối chiếu vị trí nhiễm, MIC, đích thuốc tự do, phác đồ tại cơ sở và TDM. Tính liều nạp riêng.</p>
      </div>
    </div>
    <footer><b>Đối chiếu</b> · ICU §4.1–4.5, §9.2 và Tính liều thuốc trong CRRT §3–4. Nhánh có nước tiểu dùng dữ liệu giả định bổ sung. Có thể đổi hai lựa chọn ở trên để so sánh.</footer>
  </div>;
}
