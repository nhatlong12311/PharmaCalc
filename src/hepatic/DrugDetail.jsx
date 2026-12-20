/** @jsxImportSource react */
import {Activity,Calculator,TriangleAlert} from 'lucide-react';
import {classes,displayName,recommendations,restricted,calculatedDose} from './lookup.js';
import {entries,monitoring,sedation,anticoag,legend,principles,steps,offLabel,voriNote,monitoringLimits,
  timingNote,citations,renal,rules,method,physiology,physiologyNotes} from './reference.js';
import {drugs} from './model.js';
import {Concentration,SteadyState} from './Concentration.jsx';
import {Disclosure,Pairs,Paragraphs,Rows} from './Shared.jsx';

export function Guidance({id,group}){
  const rows=recommendations(id);
  const drug=drugs[id];
  const category=entries[id].category;
  return <>
    {rows.map(({section,scope,byGroup,note})=><section className="hp-label hp-stack" key={scope}>
      <h3>{scope} <small>{section}</small></h3>
      {classes.filter(key=>!group||key===group).map(key=>{
        const text=byGroup[key];
        const critical=restricted(text);
        const cautious=/chưa |thận trọng|chỉ dùng|không có|không nêu|không đưa|ngoài nhãn|không đổi lịch.*theo dõi/i.test(text);
        return <div key={key} className={'hp-recommend '+(critical?'hp-danger':cautious?'hp-warn':'')} data-class={key}>
          <span>{critical&&<TriangleAlert size={16}/>}Child-Pugh {key}</span>
          <b>{text}</b>
        </div>;
      })}
      {(id==='voriconazol'||(id==='linezolid'&&(!group||group==='C'))||id==='bivalirudin')&&
        <p className="hp-warn">{id==='bivalirudin'?'Liều từ tổng quan dưới đây là ngoài nhãn.':'Liều từ mô hình quần thể là ngoài nhãn và bắt buộc kèm định lượng nồng độ.'}</p>}
      {note&&<p>{note}</p>}
    </section>)}
    {!rows.length&&<p className="hp-warn">Bảng D không nêu liều theo nhóm Child-Pugh cho thuốc này. Chưa thể kết luận có cần chỉnh liều theo gan hay không.</p>}
    {drug.canh_bao&&<p className="hp-warn">{drug.canh_bao}</p>}
    {id==='atorvastatin'&&<p className="hp-danger">{drug.nhan}</p>}
    <p className="hp-caption">Bảng D gồm nhãn FDA và khuyến cáo. {rows.some(row=>(group?[group]:classes).some(key=>row.byGroup[key].startsWith('Không chỉnh')))&&'“Không chỉnh” chỉ áp dụng cho chức năng gan. '}Vẫn phải xem xét chức năng thận.</p>
    {category===3&&<p className="hp-warn">{anticoag}</p>}
    {category===1&&<p className="hp-caption">{sedation}</p>}
  </>;
}

const specialLimits={voriconazol:[7],linezolid:[2],meropenem:[0,1],cefepim:[0,1,5],
  'piperacilin-tazobactam':[0,1],valproat:[3,4],phenytoin:[3],theophylin:[6]};
function Monitoring({id,group}){
  const {monitor,timing}=entries[id];
  if(monitor==null)return null;
  const [section,title,rows]=monitoring[monitor];
  const time=monitoring[timing];
  const step=id==='voriconazol'?steps.voriconazol:monitor===3?steps.beta:null;
  return <>
    <Disclosure title={'Theo dõi nồng độ · '+section} icon={Activity}>
      <h3>{title}</h3><Pairs rows={rows}/>
      {(specialLimits[id]||[]).map(index=><p className="hp-warn" key={index}>{monitoringLimits[index]}</p>)}
      {time&&<><h3>{time[1]} · G4</h3><Pairs rows={time[2]}/><p className="hp-caption">{timingNote}</p></>}
      {step&&<Disclosure title="Các bước chỉnh · G5">
        <b>{id==='voriconazol'?'Nồng độ đáy (mg/L). Ưu tiên hàng cuối khi có biến cố hoặc đáy trên 10 mg/L.':
          'Beta-lactam truyền liên tục. Dùng nồng độ tự do ở trạng thái ổn định.'}</b>
        <Rows table={step}/>
      </Disclosure>}
      <Disclosure title="Nguyên tắc và nguồn định lượng"><Paragraphs lines={principles}/>
        <p className="hp-caption">{citations[section==='G2'?0:2]}</p></Disclosure>
      <SteadyState/>
    </Disclosure>
    {id==='phenytoin'&&<p className="hp-warn">Các phép tính G5 chỉ áp dụng cho phenytoin. Tài liệu không cung cấp phép quy đổi liều fosphenytoin.</p>}
    <Concentration id={id} group={group}/>
    {offLabel[id]&&<Disclosure title="Mô hình quần thể ngoài nhãn · G6" icon={TriangleAlert}>
      <p className="hp-warn">Chỉ tham khảo theo đúng quần thể nghiên cứu. Bắt buộc kèm định lượng nồng độ.</p>
      <Rows table={offLabel[id]}/>{id==='voriconazol'&&<p>{voriNote}</p>}
    </Disclosure>}
  </>;
}

export function Parameters({id}){
  const {params,category}=entries[id];
  const d=drugs[id];
  return <Disclosure title={'Thông số và công thức · B'+category+', A3–A6'}>
    <h3>{params[0]}</h3>
    <Pairs rows={['E0','fu0','fe','Đường thải','Độ tin cậy','Tỷ số quan sát'].map((label,i)=>[label,params[i+1]])}/>
    <Paragraphs lines={legend}/>
    {d.nhan&&<p><b>Ghi chú nhãn trong phần C. </b>{d.nhan}</p>}
    {d.ly_do&&<p>{d.ly_do}</p>}
    <Disclosure title="Ưu tiên nguồn và giới hạn mô hình"><Paragraphs lines={rules}/>
      <p>Phần C chỉ tính khi có dữ liệu của thuốc. Không tự gán hệ số mặc định theo nhóm.</p>
    </Disclosure>
    <Disclosure title="Công thức tính · A5 và C">
      <Paragraphs lines={method}/>
      <p>Mã phần C chuẩn hóa tỷ lệ đường chuyển hóa theo tổng. Tỷ lệ albumin so với 4,5 g/dL và tỷ lệ liều theo mô hình tối đa bằng 1. Khi không nhập albumin, mã dùng hệ số theo nhóm.</p>
      <p>Với tỷ số quan sát, phần C lấy CL hoặc 1/AUC, giới hạn ở 1 rồi trừ fe × (1 − min(CrCl/100, 1)). Chỉ nhận kết quả trên 0,05. Với thuốc chỉ chỉnh theo thận, tỷ lệ = fe × min(CrCl/100, 1) + 1 − fe.</p>
      {d.fe!=null&&<p>fe sử dụng trong phần C của thuốc này là {String(d.fe).replace('.',',')}.</p>}
    </Disclosure>
    <Disclosure title="Hệ số sinh lý · A4"><Rows table={physiology}/><p>{physiologyNotes}</p></Disclosure>
    <Disclosure title="Thận và cân nặng khô · A6"><Rows table={renal}/></Disclosure>
  </Disclosure>;
}

function percent(x){
  return (100*x).toLocaleString('vi-VN',{maximumSignificantDigits:4})+'%';
}
const number=x=>x.toLocaleString('vi-VN',{useGrouping:false,maximumSignificantDigits:6});
const pretty=values=>[...new Set(values.map(number))].join(' – ');
export function Result({result:r,id,route,group,input={},trace=[]}){
  const value=calculatedDose(r,input.dose);
  const name=displayName(id);
  const basis=id==='eravacyclin'?'Tổng liều duy trì theo ngày':
    id==='argatroban'?'Tốc độ khởi đầu theo nhãn':id==='nimodipin'?'Liều khởi đầu theo nhãn':'Liều duy trì ước tính';
  const assumed=r.mo_hinh&&/\bG\b/.test(r.do_tin_cay||'');
  const showRange=assumed&&r.nguon.startsWith('mô hình');
  const observations=(drugs[id].quan_sat||[]).filter(q=>
    [route,'moi'].includes(q.duong)&&(q[group]!=null||q.chung!=null));
  const onlyRenal=drugs[id].chi_than;
  const [lo,hi]=r.mo_hinh||[];
  const model=lo==null?'':lo===hi?percent(lo):percent(lo)+' – '+percent(hi);
  const label=id==='nimodipin'?'Tỷ lệ liều khởi đầu':id==='argatroban'?'Tỷ lệ tốc độ khởi đầu':id==='eravacyclin'?'Tỷ lệ tổng liều duy trì theo ngày':
    onlyRenal&&r.nguon.startsWith('không phụ')?'Tỷ lệ theo chức năng thận':'Tỷ lệ liều duy trì';
  return <section className="hp-out hp-stack" role="status">
    <b>{name} · Child-Pugh {group} · {route==='iv'?'Tĩnh mạch':'Uống'}</b>
    {assumed&&<p className="hp-warn">Có thông số giả định (G). Chỉ đọc khoảng cận thấp đến cận cao của mô hình.</p>}

    {r.chon!=null&&<>
      <div className="hp-sim-result">
        <span>{value?basis:label} · Mô phỏng</span>
        {value?<><strong>{pretty(value)} <span>{input.unit}</span></strong>
          <p className="hp-equation">{input.dose} × {showRange?'('+model+')':percent(r.chon)} ≈ {pretty(value)} {input.unit}</p>
        </>:<strong>{showRange?model:percent(r.chon)}</strong>}
        <p>Nguồn · {showRange?'khoảng mô hình':r.nguon}</p>
      </div>
      {id==='theophylin'&&route==='iv'&&<p className="hp-warn">Kết quả tính theo theophylin. Không dùng giá trị này thay cho liều khởi đầu theo nhãn. Hiệu chỉnh theo nồng độ đo được.</p>}
      {id==='eravacyclin'&&<p>Đối chiếu lịch liều theo ngày trong D1. Thay đổi khoảng cách liều, giữ nguyên mg/kg mỗi lần.</p>}
      {r.nhan&&<p className="hp-label-note"><b>Ghi chú nhãn</b> {r.nhan}</p>}
      {r.canh_bao.map((warning,i)=><p className="hp-warn" key={i}>{warning}</p>)}
      <Pairs rows={[
        ['Nhãn · chỉ phần gan',r.theo_nhan!=null&&percent(r.theo_nhan)],
        ['Quan sát trong phần C',r.theo_nhom!=null&&percent(r.theo_nhom)],
        [onlyRenal?'Chỉ theo thận':'Khoảng mô hình',model],
        ['Quan sát chung',r.khong_phan_nhom!=null&&percent(r.khong_phan_nhom)]
      ]}/>
      {observations.map((q,index)=>q.ghi&&<p className="hp-caption" key={index}>{q.loai} · {q.ghi}</p>)}
      <Disclosure title="Xem từng bước tính" icon={Calculator}>
        <p>CrCl {number(Number(String(input.crcl??0).replace(',','.')))} mL/phút · kf = min(CrCl / 100, 1) = {number(Math.min(Number(String(input.crcl??0).replace(',','.'))/100,1))}.</p>
        {onlyRenal&&<p>Chỉ theo thận · fe × kf + 1 − fe = {number(drugs[id].fe)} × kf + 1 − {number(drugs[id].fe)} ≈ {percent(lo)}.</p>}
        {observations.map((q,j)=>{
          const observation=q[group]??q.chung;
          return <p key={j}>{q.loai} {q[group]!=null?'nhóm '+group:'chung'} · {number(observation)}. Tỷ lệ trước hiệu chỉnh thận = min({['CL','CLu'].includes(q.loai)?'':'1 / '}{number(observation)}, 1). Trừ phần thận {number(drugs[id].fe??0)} × (1 − kf).</p>;
        })}
        {trace.map((g,i)=><div key={i} className="hp-row"><h4>Mô hình {i+1} · {percent(g.ratio)}</h4>
          <Pairs rows={[['fu₁ · Tỷ lệ tự do',number(g.fu1)],['b = fu₁ / fu₀',number(g.b)],['c · Chuyển hóa',number(g.c)],
            ['E₁ · Chiết xuất gan',number(g.E1)],['rH · Toàn phần',number(g.rH)],['rH,u = rH / b',number(g.rHu)],
            ['r · Các đường thải',number(g.r)],['Tỷ số F',number(g.F)],['min(r / F, 1)',number(g.ratio)]]}/>
        </div>)}
        {!trace.length&&r.ly_do&&<p>{r.ly_do}</p>}
        {r.do_tin_cay&&<p>Độ tin cậy · {r.do_tin_cay}</p>}
        <p>Phần C ưu tiên nhãn, sau đó đến quan sát theo nhóm, mô hình và quan sát chung. Dùng số chưa làm tròn khi tính.</p>
      </Disclosure>
      <p className="hp-caption">Các tỷ lệ là những cách ước tính riêng. Không cộng hoặc nhân các tỷ lệ với nhau. Ưu tiên bảng D và nồng độ đo được.</p>
    </>}
    {r.chon==null&&<p className="hp-warn">{r.canh_bao.join(' ')}</p>}
  </section>;
}

export function DrugDetail({id,selection}){
  return <div className="hp-stack hp-detail">
    <Guidance id={id} group={selection.group}/>
    <Monitoring id={id} group={selection.group}/>
    <Parameters id={id}/>
  </div>
}
