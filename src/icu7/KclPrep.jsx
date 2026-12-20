/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {ChevronDown,CircleAlert,FlaskConical} from 'lucide-react';
import {activeValues,visibleFields} from '../icu/core.js';
import {digitsNear} from '../icu/precision.js';
import {lines} from './iv-products.js';
import {n} from './shared.js';
import {products} from './potassium.js';
import {initialBag,kclBag,simulateBag,teachingBag,timeLabel} from './kcl-prep.js';
import './kcl-prep.css';

function Stock({stock,size}){
  return <p className="kp-label">
    <b>KCl {n(stock.mg/10)}% · {n(stock.mg/1000,5)} g/mL</b> ≈ {n(stock.meq)}&nbsp;mEq/mL
    {size>0&&<span>1 ống {n(size)} mL chứa {n(stock.mg*size/1000,5)} g KCl ≈ {n(stock.meq*size,5)}&nbsp;mEq K⁺.</span>}
  </p>;
}

function BagResult({bag:b,demo,urgent}){
  const quantity=n(b.ml,digitsNear(b.ml,3,b.size*b.open));
  const fraction=n(b.partial,digitsNear(b.partial,3,b.size));
  return <div className="kp-result">
    <p className="il-case"><b>{urgent?'Ca khác, không áp dụng cho ca trên. ':''}Mô phỏng K⁺ &gt; 2,5 mEq/L, không cấp cứu.</b> {demo&&'Ví dụ bài ICU 34, chỉ xét túi KCl từ 08–12 giờ. '}Không dùng làm y lệnh.</p>
    <Stock stock={b.stock} size={b.size}/>
    <ol>
      <li><h4>KCl cho một túi · {n(b.meq,5)} mEq</h4>
        <p><b>Mở {b.open} ống, rút tổng cộng ≈ {quantity}&nbsp;mL</b> (≈ {n(b.grams)}&nbsp;g KCl).</p>
        {b.partial>0?<p>{b.whole>0?'Dùng '+b.whole+' ống nguyên và rút':'Rút'} ≈ {fraction}&nbsp;mL từ ống thứ {b.open}. Không làm tròn lên nguyên ống.</p>
          :<p>Dùng đúng {b.whole} ống nguyên.</p>}
      </li>
      <li><h4>Pha với NaCl 0,9%</h4>
        {b.method==='final'?<p>NaCl 0,9% ≈ {n(b.saline)}&nbsp;mL, thêm lượng KCl trên <b>vừa đủ {n(b.total)} mL sau pha</b>. Thể tích cuối đã gồm KCl.</p>
          :<p>Thêm lượng KCl trên vào {n(b.saline)} mL NaCl 0,9% có sẵn. <b>Tổng sau pha ≈ {n(b.total)} mL.</b> Kiểm tra sức chứa của túi.</p>}
        <p>Nồng độ cuối ≈ {n(b.concentration,digitsNear(b.concentration,3,40))}&nbsp;mEq/L.</p>
      </li>
      <li><h4>Truyền qua đường {lines[b.line].toLowerCase()}</h4>
        <p><b>{timeLabel(b.hours)} · ≈ {n(b.flow)}&nbsp;mL/giờ</b> ({n(b.rate,5)}&nbsp;mEq/giờ từ túi này).</p>
        <p>Cộng mọi nguồn đã nhập · {n(b.daily,5)}&nbsp;mEq/24&nbsp;giờ. Tốc độ đồng thời cao nhất {n(b.combined,5)}&nbsp;mEq/giờ.</p>
      </li>
    </ol>
    <div className="il-warn"><CircleAlert size={18}/><p>Không tiêm trực tiếp KCl đậm đặc. Kiểm tra nhãn, độ chính xác khi đong, thể tích thực và tốc độ bơm với người kiểm tra thứ hai. Đo lại K⁺ trước khi bù tiếp.</p></div>
    <details className="il-explain">
      <summary>Xem từng phép tính<ChevronDown size={17}/></summary>
      <p>KCl · {n(b.meq,5)} ÷ {n(b.stock.meq)} ≈ {quantity} mL.</p>
      <p>Số ống tương đương · {quantity} ÷ {n(b.size)} ≈ {n(b.ml/b.size,5)} ống.</p>
      <p>{b.method==='final'?'NaCl 0,9% · '+n(b.total)+' − '+quantity+' ≈ '+n(b.saline):'Tổng thể tích · '+n(b.saline)+' + '+quantity+' ≈ '+n(b.total)} mL.</p>
      <p>Nồng độ · {n(b.meq,5)} × 1000 ÷ {n(b.total)} ≈ {n(b.concentration,5)} mEq/L.</p>
      <p>{b.by==='rate'?'Thời gian · '+n(b.meq,5)+' ÷ '+n(b.rate,5)+' ≈ '+n(b.hours,5)+' giờ.':'Tốc độ K⁺ · '+n(b.meq,5)+' ÷ '+n(b.hours,5)+' ≈ '+n(b.rate,5)+' mEq/giờ.'}</p>
      <p>Tốc độ dịch · {n(b.total)} ÷ {n(b.hours,5)} ≈ {n(b.flow)} mL/giờ.</p>
      <p>Kết quả dùng số chưa làm tròn. Thể tích lý thuyết không tính phần dịch dư trong túi.</p>
    </details>
  </div>;
}

function BagEntry({Input,urgent}){
  const [data,set]=useState(initialBag);
  const [result,report]=useState(null);
  const out=useRef(null);
  function change(key,value){
    const next={...data,[key]:value};
    if(key==='product'){delete next.size;delete next.count}
    set(activeValues(kclBag,next));
    report(null);
  }
  function run(event){
    event.preventDefault();
    try{report(simulateBag(data))}catch(e){report({error:e.message})}
    requestAnimationFrame(()=>{
      out.current?.focus({preventScroll:true});
      out.current?.scrollIntoView({block:'start'});
    });
  }
  return <>
    <form className="kp-form" autoComplete="off" onSubmit={run}>
      {visibleFields(kclBag,data).map(f=><div key={f.key}>
        <Input field={f} value={data[f.key]} change={change}/>
        {f.key==='product'&&products[data.product]&&<Stock stock={products[data.product]} size={products[data.product].size}/>}
        {f.key==='line'&&data.line&&<p className="kq-note">{data.line==='peripheral'?'Theo dõi đau và viêm tĩnh mạch tại chỗ.':'Đường trung tâm không tự nâng giới hạn. Tốc độ cao thuộc quy trình riêng.'} Mô phỏng thường quy giới hạn 40 mEq/L và 10 mEq/giờ.</p>}
        {f.key==='overlap'&&<p className="kq-note">Nhập 0 nếu các lần truyền không trùng giờ. Tính cả kali phosphat và dịch có kali.</p>}
      </div>)}
      <button className="il-calculate" type="submit">Tính cách pha và thời gian</button>
    </form>
    {result&&<div ref={out} className="kp-out" tabIndex={-1}>
      {result.error?<p role="alert" className="il-error">{result.error}</p>:<BagResult bag={result} urgent={urgent}/>}
    </div>}
  </>;
}

export function KclPrep({serum,Input}){
  const urgent=serum<=2.5;
  const [mode,select]=useState(urgent?'':'entry');
  return <section className="kp-panel" aria-label="Pha KCl cho một túi">
    <h3>Pha và truyền KCl · một túi</h3>
    {urgent&&<p className="il-error" role="alert">K⁺ ≤ 2,5 mEq/L. Cần đánh giá khẩn, kiểm tra điện tim và xử trí theo phác đồ tại cơ sở. Không áp dụng cách truyền thường quy bên dưới cho ca này.</p>}
    <p>{urgent?'Hai lựa chọn này chỉ dành cho ca khác có K⁺ trên 2,5 mEq/L.':'Nhập riêng liều đã chỉ định cho một túi. Không suy liều từ mức thiếu hụt.'}</p>
    <div className="kp-options" role="group" aria-label="Chọn cách mô phỏng">
      <button type="button" aria-pressed={mode==='entry'} onClick={()=>select('entry')}>Nhập liều từng túi</button>
      <button type="button" aria-pressed={mode==='demo'} onClick={()=>select('demo')}><FlaskConical size={16}/>Ví dụ KCl 10%</button>
    </div>
    {mode&&<>
      <p className="kp-scope"><b>{urgent||mode==='demo'?'Mô phỏng riêng · ':''}Người lớn, K⁺ &gt; 2,5 mEq/L, không cấp cứu.</b> Kiểm tra chức năng thận, nước tiểu, Mg²⁺, điện tim, đường truyền và khả năng dung nạp dịch. Chỉ dùng NaCl 0,9%, tránh glucose.</p>
      {mode==='demo'?<BagResult bag={simulateBag(teachingBag)} demo urgent={urgent}/>:<BagEntry Input={Input} urgent={urgent}/>}
    </>}
    <p className="kq-note">Bù điện giải và insulin ICU, mục 1.0, 1.1, 6–7 và bài ICU 34. Giới hạn dùng trong mô phỏng là 40 mEq/L, 10 mEq/giờ và 200 mEq/24 giờ. Đối chiếu nhãn và quy trình tại cơ sở.</p>
  </section>;
}
