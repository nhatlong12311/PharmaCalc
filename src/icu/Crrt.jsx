import {Fragment,useState} from 'react';
import {language,presetValues} from '../i18n/locale.js';
import {Activity,BookOpen,ChevronDown,ChevronRight,ClipboardCheck,FlaskConical,NotebookPen,Pill,Search,SlidersHorizontal,Table2} from 'lucide-react';
import {CircuitGuide,DilutionComparison,Evidence,Fold} from './CrrtGuide.jsx';
import {VancoFields,VancoNotes} from './Vanco.jsx';
import {useForm} from '../parts.jsx';
import {matchesText} from './catalog.js';
import {options,detailed,referenceOnly,goalChoices,normalRequired,suggestedValues,betaLactam} from './crrt-form.js';
import {crrtDrugs} from './crrt-drugs.js';
import {fetrojaLabel} from './crrt-cefiderocol.js';
import {references} from './references.js';

const modes={
  model:'Tính theo thanh thải',tdm:'Theo dõi nồng độ',lookup:'Tra cứu',
  colistin:'Đồng thuận 2019',polymyxin:'Theo cân nặng',cefiderocol:'Theo nhãn Fetroja'
};
const shortcuts=['meropenem','vancomycin','cefiderocol','colistin','polymyxin'];
const drugIds=Object.keys(crrtDrugs).sort((a,b)=>options[a].localeCompare(options[b],'vi'));
function DrugPicker(){
  const {update}=useForm();
  const [query,setQuery]=useState(''),[all,setAll]=useState(false);
  const [view,setView]=useState('choose');
  const filtering=!!query.trim();
  const browse=view!=='choose';
  const ids=(filtering||browse||all?drugIds:shortcuts).filter(id=>{
    const drug=crrtDrugs[id];
    return (!browse||drug[view])&&matchesText(drug.name+' '+(drug.aliases||''),query);
  });
  return <div className="crrt-picker">
    <div className="crrt-views" role="group" aria-label="Nội dung CRRT">
      {Object.entries({choose:'Chọn thuốc',pk:'Hệ số',regimen:'Liều công bố'}).map(([key,label])=>
        <button key={key} type="button" aria-pressed={view===key} onClick={()=>setView(key)}>{label}</button>)}
    </div>
    <div className="drawer-search"><Search size={18}/>
      <input type="search" aria-label="Tìm thuốc CRRT" placeholder="Tìm thuốc, ví dụ cefepim…" value={query}
        onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}/>
    </div>
    {browse?<div className="crrt-lookup" key={view}>
      <p className="clinical-note" role="status">{ids.length} mục · {view==='pk'?
        'Giá trị tham khảo phụ thuộc màng lọc và bệnh cảnh. Kiểm tra đơn vị của từng thuốc.':
        'Các liều dưới đây là dữ liệu công bố, ngoài nhãn trừ cefiderocol. Kiểm tra chỉ định và nồng độ thực đo.'}</p>
      {ids.map(id=>{
        const d=crrtDrugs[id];
        return view==='pk'?<Coefficients key={id} pk={d.pk} title={d.name} note={d.note}/>:
          <Fold key={id} title={d.regimen.name||d.name}><Published d={d}/></Fold>;
      })}
    </div>:<>
    <div className="crrt-list">
      {ids.map(id=><button key={id} type="button" onClick={()=>update({drug:id})}>
        <span>{options[id]}</span><small>{id==='vancomycin'?'Thanh thải và TDM':crrtDrugs[id].inferredDose?'Liều ngoại suy':modes[crrtDrugs[id].kind]}</small><ChevronRight size={16}/>
      </button>)}
      {!ids.length&&<p className="clinical-note">Không thấy thuốc trong danh mục. Kiểm tra tên hoạt chất.</p>}
    </div>
    {!filtering&&<button type="button" className="crrt-all" aria-expanded={all} onClick={()=>setAll(!all)}>
      {all?'Thu gọn':'Xem cả '+drugIds.length+' thuốc và nhóm thuốc'}<ChevronDown size={16}/>
    </button>}
    <button className="crrt-custom" type="button" onClick={()=>update({drug:'custom'})}>
      <SlidersHorizontal size={18}/><span>Thuốc khác<small>Nhập hệ số theo phương thức lọc</small></span><ChevronRight size={17}/>
    </button>
    <button type="button" className="crrt-custom crrt-circuit" onClick={()=>update({drug:'circuit'})}>
      <Activity size={18}/><span>{options.circuit}<small>So sánh bù trước và sau màng, không cần chọn thuốc</small></span><ChevronRight size={17}/>
    </button>
    <button className="crrt-legacy" type="button" onClick={()=>update({drug:'model'})}>Chỉ biết tổng dịch thải · Mô hình giản lược</button>
    </>}
  </div>;
}

function Coefficients({pk,title="Bảng hệ số của thuốc",note}){
  return <Fold title={title} icon={Table2}>
    <dl className="crrt-pk">
      <div><dt>Hệ số sàng SC</dt><dd>{pk.sc}</dd></div>
      <div><dt>Hệ số bão hòa SA</dt><dd>{pk.sa}</dd></div>
      <div><dt>CL ngoài quả lọc khi vô niệu</dt><dd>{pk.outside}</dd></div>
      <div><dt>Vd</dt><dd>{pk.vd}</dd></div>
      <div><dt>CL bình thường</dt><dd>{pk.normal}</dd></div>
    </dl>
    <p className="clinical-note">CL tính bằng mL/phút, trừ khi có ghi chú khác. Dấu gạch ngang chỉ dữ liệu còn thiếu.</p>
    {note&&<p>{note}</p>}
    {pk.outside.includes('‡')&&<p>‡ Giá trị suy ra từ CL toàn phần trừ CL qua quả lọc, có thể đã bao gồm một phần CL thận tồn dư.</p>}
    <p className="source-line">Bảng hệ số CRRT · Mục 4<span>{pk.source}</span></p>
  </Fold>;
}
const infoFields=[
  ['drugName','Tên hoạt chất'],
  ['currentDose','Phác đồ đang dùng và giờ dùng gần nhất'],
  ['infection','Vị trí nhiễm khuẩn, tác nhân và MIC (mg/L)'],
  ['filterType','Loại màng lọc'],
  ['sampleTime','Nồng độ đo được (mg/L) và giờ lấy mẫu']
];
function CaseNotes(){
  const {p,update}=useForm();
  return <Fold title="Ghi chú ca mô phỏng" icon={NotebookPen}>
    <p className="clinical-note">Tùy chọn. Chỉ để đối chiếu, các ghi chú không thay đổi kết quả tính. Không nhập thông tin định danh.</p>
    {infoFields.filter(([key])=>key!=='drugName'||p.drug==='custom').map(([key,label])=><label key={key} className="crrt-case">{label}
      <input type="text" maxLength={160} name={key} value={p[key]||''} onChange={e=>update({[key]:e.target.value})}/>
    </label>)}
  </Fold>;
}

const hints={
  flowMode:'Nhập lưu lượng khi máy chạy. Viết 2100 cho 2,1 L/giờ, không dùng dấu phân cách hàng nghìn.',
  modality:'Dùng lưu lượng lúc máy chạy. Nhập 2100 cho 2,1 L/giờ. Nhập 0 cho dòng dịch không sử dụng.',
  renal:'Dùng CrCl đo qua nước tiểu. Không thay bằng Cockcroft–Gault hoặc eGFR.',
  loading:'Tính riêng theo Vd và đích của liều nạp. Kiểm tra liều đã dùng trước đó.'
};
const notes={
  circuit:'Nhập Qb và Hct để tính FF. Thêm cân nặng nếu muốn xem liều lọc theo kg. Chỉ nhập SC khi muốn tính thêm thanh thải đối lưu.',
  colistin:'Chỉ tra khi CRRT chạy liên tục. Kiểm tra đơn vị CBA và liều nạp đã dùng.',
  polymyxin:'Dùng cân nặng thực tế. Không chỉnh thêm bằng tỷ lệ thanh thải.',
  model:'Cách tính cũ dùng một SC chung cho toàn bộ dịch thải. Nếu biết phương thức lọc, hãy chọn thuốc để tách đối lưu và khuếch tán.',
  cefiderocol:'Tra liều ban đầu theo nhãn Fetroja. Với CVVHD chỉ tính dịch thẩm tách (Qd).',
  custom:'Cần xác nhận thuốc phù hợp với mô hình. Các thuốc có hướng dẫn riêng cần tra theo tên.'
};
const shortNames={sc:'SC',sa:'SA',outside:'CL ngoài thận',normal:'CL bình thường',renalNormal:'CL thận bình thường',fe:'fe'};
function DrugInputs(){
  const {p,update}=useForm(),suggestions=presetValues(suggestedValues(p));
  // Never offer §7 SA until Qd has been entered.
  if(p.drug==='meropenem'&&p.dialysate==null)delete suggestions.sa;
  const values=Object.entries(suggestions).map(([k,v])=>shortNames[k]+' '+v);
  const indirect=crrtDrugs[p.drug]?.pk?.outside.includes('‡');
  return <div className="crrt-block wide">
    <h3>Thông số của thuốc</h3>
    <p>SC, SA và fe từ 0 đến 1. Nhập CL tuyệt đối theo mL/phút.</p>
    {indirect&&p.goal!=='filter'&&<p className="crrt-caution">CL có dấu ‡ có thể đã gồm phần thận tồn dư. Kiểm tra trước khi nhập để tránh tính hai lần.</p>}
    {!!values.length&&<button type="button" className="crrt-suggest" onClick={()=>update(p.drug==='meropenem'&&suggestions.sa?{...suggestions,exampleSa:true}:suggestions)}>
      <FlaskConical size={17}/><span>Điền hệ số tham khảo vào ô trống<small>{values.join(' · ')}</small></span>
    </button>}
  </div>;
}

export function CrrtFields({fields,renderField}){
  const {p,update}=useForm();
  if(!p.drug)return <DrugPicker/>;
  const d=crrtDrugs[p.drug];
  const circuit=p.drug==='circuit';
  const renderVancoField=f=>{
    if(f.key==='css')return renderField({...f,label:'Css đo được'});
    if(['blood','hct'].includes(f.key))return renderField({...f,optional:false});
    return renderField(f);
  };
  const sources=fields.filter(f=>['saSource','scSource'].includes(f.key));
  const inputs=fields.filter(f=>f.key!=='drug'&&!sources.includes(f));
  const start=inputs.find(f=>['daily','sa','sc','binding','outside','vancoCl'].includes(f.key));
  const assumed=sources.some(f=>p[f.key]!==f.initial);
  return <>
    <div className="crrt-selected">{circuit?<Activity size={19}/>:<Pill size={19}/>}<strong>{options[p.drug]}</strong><button className="quiet" type="button" onClick={()=>update({drug:''})}>{circuit?'Quay lại':'Đổi thuốc'}</button></div>
    {['vancomycin','vanco'].includes(p.drug)&&<div className="vanco-toggle vanco-path" role="group" aria-label="Cách tính vancomycin">
      {Object.entries({vancomycin:'Theo phương thức lọc',vanco:'Liều và TDM vancomycin'}).map(([drug,label])=>
        <button type="button" key={drug} aria-pressed={p.drug===drug} onClick={()=>{if(p.drug!==drug)update({drug})}}>{label}</button>)}
    </div>}
    {notes[p.drug]&&<p className="method-note">{notes[p.drug]}</p>}
    {['piperacillin','acyclovir','ceftolozane'].includes(p.drug)&&<p className="method-note">{d.note}</p>}
    {d?.pk&&<Coefficients pk={d.pk}/>}
    {d?.regimen&&detailed(p)&&<Fold title="Liều công bố và đích theo dõi"><Published d={d}/></Fold>}
    {p.drug==='vanco'?<VancoFields fields={fields} renderField={renderVancoField}/>:!referenceOnly(p)&&<div className="grid-fields">
      {inputs.map(f=>{
        let field=f;
        if(f.key==='css')field={...f,label:'Nồng độ ổn định đích (Css)',wide:true};
        if(f.key==='goal')field={...f,choices:goalChoices(p)};
        if(['blood','hct'].includes(f.key)&&(circuit||p.drug==='model'||Number(p.preFlow)>0))field={...f,optional:false};
        if(f.key==='normal'&&normalRequired(p))field={...f,optional:false};
        if(f.key==='weight'&&p.loading==='yes'&&p.vdUnit==='kg')field={...f,optional:false};
        return <Fragment key={f.key}>
          {f===start&&<>
            <DrugInputs/>
            {!!sources.length&&<div className="crrt-sources wide">
              <Fold title={assumed?'Đang ước tính hệ số · Xem giả định':'Khi thiếu hệ số SC hoặc SA'} icon={SlidersHorizontal}>
                {sources.map(renderField)}
              </Fold>
              {p.saSource==='sc'&&<p className="clinical-note">Giả định SA bằng SC khi Qd ≤ 2000 mL/giờ.</p>}
              {p.scSource==='binding'&&<p className="clinical-note">SC ước tính bằng 1 − tỷ lệ gắn protein / 100.</p>}
            </div>}
          </>}
          {f.heading&&<div className="crrt-block wide"><h3>{f.heading}</h3>
            <p>{hints[f.key]}{f.key==='modality'&&detailed(p)&&' Cần Qb và Hct khi bù trước màng hoặc để tính FF.'}{f.key==='flowMode'&&p.flowMode==='parts'&&' Nhập 0 cho dòng dịch không sử dụng.'}</p>
          </div>}
          {renderField(field)}
          {f.key==='sa'&&p.exampleSa&&<p className="clinical-note wide">{language==='en'?
            'SA = SC in the meropenem example (§7). Only for Qd ≤ 2000 mL/h.':
            'SA = SC theo ví dụ meropenem mục 7. Chỉ áp dụng khi Qd ≤ 2000 mL/giờ.'}</p>}
          {f.key==='sc'&&d?.pk&&<p className="clinical-note wide">
            {p.tableSc?(language==='en'?'SC filled from the CRRT table (§4). Check the filter and edit as needed.':'SC tự điền từ bảng CRRT mục 4. Kiểm tra màng lọc và sửa nếu cần.'):
              !d.pk.scValue?(language==='en'?'No single SC in the CRRT table (§4).':'Bảng CRRT mục 4 không có một giá trị SC cụ thể.'):(language==='en'?'SC reference (§4)':'SC tham khảo (mục 4)')}
            {' · '}{d.pk.sc}
          </p>}
          {f.key==='circuitSc'&&<p className="clinical-note wide">Nút “Dùng ví dụ” minh họa mục 2.5 với SC meropenem 0,9, giả định CVVH chạy đủ 24 giờ. CL đối lưu được tính khi máy chạy.</p>}
          {f.key==='auc'&&<p className="clinical-note wide">Nhập AUC toàn phần trong 24 giờ, không dùng AUC/MIC hoặc AUC tự do.</p>}
          {f.key==='renalBasis'&&<p className="clinical-note wide">Theo mục 3, CrCl tham chiếu là 120 mL/phút. CL thận bình thường là của thuốc.</p>}
        </Fragment>;
      })}
    </div>}
    {detailed(p)&&<CaseNotes/>}
  </>;
}
function Published({d}){
  const r=d.regimen;
  return <>
    {r&&<><p>{r.dose}</p><p><strong>Theo dõi</strong> · {r.target}</p></>}
    {d.note&&<p>{d.note}</p>}
    {r&&<p className="source-line">{r.source}</p>}
  </>;
}
function ReferenceDose({p}){
  const d=crrtDrugs[p.drug];
  return <section className="panel crrt-ref">
    <h3><BookOpen size={17}/>{d.kind==='tdm'?'Liều công bố và TDM':d.regimen?'Liều công bố để đối chiếu':'Lưu ý khi lọc máu'}</h3>
    <Published d={d}/>
    {d.regimen?.target.includes('đáy')&&p.goal!=='css'?<p className="clinical-note">Nếu theo dõi nồng độ đáy khi dùng ngắt quãng, lấy mẫu ngay trước liều tiếp theo.</p>:
      d.regimen&&d.kind==='model'&&p.drug!=='vancomycin'&&<p className="clinical-note">Tài liệu chưa quy định giờ lấy mẫu cho tình huống này. Đối chiếu quy trình TDM tại cơ sở.</p>}
    {d.kind==='tdm'&&<p className="crrt-caution">Cần nồng độ đo được để quyết định liều tiếp theo. Xác nhận thời điểm lấy mẫu theo quy trình TDM tại cơ sở.</p>}
    <p className="clinical-note">Tài liệu CRRT · Mục 4–5. {d.regimen&&p.drug!=='cefiderocol'&&'Dữ liệu ngoài nhãn. '}Đối chiếu chỉ định, phương thức lọc và nồng độ thuốc.</p>
  </section>;
}
function NewFormulas(){
  return <Fold title="Công thức và giới hạn">
    <p><b>Lưu lượng</b> · Qp = Qb × 60 × (1 − Hct/100). Quf = bù trước + bù sau + rút ròng. Qeff = Quf + Qd. Các dòng dịch tính bằng mL/giờ.</p>
    <p>FF = Quf / (Qp + bù trước). Hệ số pha loãng F = Qp / (Qp + bù trước). Với bù kết hợp, áp dụng F cho toàn bộ phần đối lưu là suy luận.</p>
    <p><b>CL quả lọc khi chạy</b> · SC là hệ số sàng, SA là hệ số bão hòa. Chia lưu lượng cho 60 để đổi sang mL/phút.</p>
    <p>CVVH = SC × Quf × F / 60<br/>CVVHD = SA × (Qd + rút ròng) / 60<br/>CVVHDF = (SC × Quf × F + SA × Qd) / 60</p>
    <p>Chỉ CL quả lọc được nhân với số giờ chạy thực / 24. Liều lọc trung bình = Qeff × giờ chạy / (24 × cân nặng). Mức thực nhận tham khảo theo KDIGO 2012 là 20–25 mL/kg/giờ.</p>
    <p><b>Thận tồn dư</b> · CrCl niệu = creatinin niệu × thể tích nước tiểu / (creatinin máu × số phút thu). Hai nồng độ cùng đơn vị. Đổi mmol/L sang µmol/L bằng cách nhân 1000.</p>
    <p>CL thận tồn dư ≈ CL thận bình thường của thuốc × CrCl niệu / 120. Có thể tính CL thận bình thường bằng fe × CL bình thường. Khi xác nhận vô niệu, CL thận tồn dư bằng 0.</p>
    <p><b>CL toàn phần</b> = CL ngoài thận + CL thận tồn dư + CL quả lọc trung bình. Tỷ lệ qua quả lọc = CL quả lọc trung bình / CL toàn phần. Mốc 25–30% chỉ gợi ý cần đánh giá lại liều.</p>
    <p><b>Duy trì</b> · Đổi CL toàn phần từ mL/phút sang L/giờ bằng cách nhân 0,06. Khi truyền liên tục, liều 24 giờ = Css × CL × 24. Theo AUC, liều 24 giờ = AUC₂₄ × CL. Theo tỷ lệ, liều 24 giờ = liều chuẩn × CL toàn phần / CL bình thường.</p>
    <p><b>Liều nạp</b> = nồng độ đích × Vd (L). Nếu Vd tính bằng L/kg, nhân thêm cân nặng. Không áp dụng tỷ lệ CL cho liều nạp.</p>
    <p><b>Khi thiếu hệ số</b> · Ước tính SC từ phần thuốc tự do chỉ tương quan vừa với SC đo được (R² 0,41–0,55, Farrar 2022). Chỉ giả định SA = SC nếu Qd ≤2000 mL/giờ. SA có thể giảm khi Qd tăng.</p>
    <p>Màng AN69/PAN có thể hấp phụ aminoglycosid, levofloxacin, colistin và teicoplanin. Quá trình này có thể bão hòa.</p>
    <p>Hệ số phụ thuộc loại màng, tuổi màng và albumin. Mô hình chưa tính hấp phụ trên màng. Đánh giá lại khi máy ngừng, Hct thay đổi hoặc có nồng độ đo được.</p>
    <p className="source-line">Tính liều thuốc trong CRRT · Mục 1–4, 7–8<span>Choi 2009, Claure-Del Granado và Clark 2021, Jang và Awdishu 2021, Rybak 2020. Phép tính suy diễn, chưa thẩm định lâm sàng.</span></p>
  </Fold>;
}

const hold=references.find(r=>r.id==='crrt-hold');
export function CrrtNotes({calc,p,Source}){
  const {r}=useForm();
  if(p.drug==='vanco')return <VancoNotes p={p}/>;
  const model=p.drug==='model';
  const poly=p.drug==='polymyxin';
  const d=crrtDrugs[p.drug];
  return <div className="icu-notes">
    {r?.dilution&&<DilutionComparison data={r.dilution}/>}
    {(referenceOnly(p)||(r&&d?.regimen))&&<ReferenceDose p={p}/>}
    {r&&detailed(p)&&infoFields.some(([key])=>p[key])&&<Fold title="Ghi chú đã nhập" icon={NotebookPen}>
      {infoFields.map(([key,label])=>p[key]&&<p key={key}><b>{label}</b><br/>{p[key]}</p>)}
      <p className="clinical-note">Các ghi chú này không tham gia tính liều.</p>
    </Fold>}
    {r&&detailed(p)&&!d?.regimen&&<p className="clinical-note">Tài liệu chưa nêu liều đối chiếu cho lựa chọn này. Kiểm tra phác đồ và thời điểm lấy mẫu theo hướng dẫn của cơ sở.</p>}
    {r&&betaLactam(p)&&<p className="clinical-note">Thận trọng khi cân nhắc giảm liều β-lactam trong 24–48 giờ đầu của nhiễm khuẩn nặng. Không thay phác đồ truyền ngắt quãng bằng truyền liên tục chỉ dựa trên tổng liều ngày.</p>}
    {p.drug==='cefiderocol'&&<Fold title="Tra cứu theo nhãn Fetroja">
      <Published d={d}/><p><a href={fetrojaLabel} target="_blank" rel="noreferrer">Nhãn Hoa Kỳ · Mục 2.2, bảng 2 (03/2026)</a></p>
    </Fold>}
    {(!p.drug||p.drug==='circuit')&&<CircuitGuide/>}
    {(!p.drug||detailed(p))&&<NewFormulas/>}
    {!p.drug&&<Evidence/>}
    {(model||poly||p.drug==='colistin')&&<details key={p.drug} className="icu-info">
      <summary><BookOpen size={18}/>{model?'Công thức và giới hạn':'Căn cứ tính liều'}<ChevronDown size={17}/></summary>
      <div className="explainer">
        {model?[...calc.formulas,...calc.notes].map((s,i)=><p key={i}>{s}</p>):<p>{poly?
          'Theo đồng thuận 2019, liều nạp 2–2,5 mg/kg, duy trì 1,25–1,5 mg/kg mỗi 12 giờ theo cân nặng thực. Hai đầu khoảng liều là các mức lựa chọn, không cộng lại.':
          'Theo đồng thuận 2019, liều duy trì trong CRRT là 440 mg CBA/ngày, chia hai lần cách 12 giờ. Đối chiếu dạng chế phẩm. 1 MIU tương đương khoảng 33 mg CBA.'}</p>}
        <hr/><Source section={model?calc.section:poly?'6.2':'6.1'}/>
      </div>
    </details>}
    {(!p.drug||model||['meropenem','piperacillin','custom'].includes(p.drug))&&<details className="icu-info crrt-hold">
      <summary><ClipboardCheck size={18}/>Khi máy ngừng đúng 6 giờ<ChevronDown size={17}/></summary>
      <div className="explainer">
        <p><strong>Meropenem và piperacillin</strong></p>
        <p>{hold.lead} Bảng này không xác định liều khởi đầu hay liều nên dùng. Sổ tay ghi hai phạm vi chồng lấp của piperacillin khi còn nước tiểu. Cần đối chiếu nghiên cứu gốc trước khi diễn giải.</p>
        {hold.table.slice(1).map(([status,flow,mero,pip],i)=><div className="hold-row" key={i}>
          <strong>{status} · {flow}</strong>
          <p>Meropenem tối đa/24 giờ · {mero}</p><p>Piperacillin tối đa/24 giờ · {pip}</p>
        </div>)}
        <Source section={hold.section}/>
      </div>
    </details>}
  </div>;
}
