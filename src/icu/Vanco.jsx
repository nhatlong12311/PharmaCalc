import {BookOpen,ChevronDown,Info} from 'lucide-react';
import {useForm} from '../parts.jsx';
import {modes,usesFilter,usesUrine,vancomycinExtras} from './vanco-fields.js';

function stageHint(p){
  const ci=p.vMode==='ci';
  switch(p.vStage){
    case 'tdm':return ci?
      'Chỉ dùng Css khi đã ổn định, máy chạy đều và dịch thải không đổi. Lấy mẫu ở vị trí khác nòng truyền vancomycin.':
      'Cần trạng thái ổn định, thanh thải không đổi và hai mẫu cùng khoảng liều, không có liều xen giữa.';
    case 'start':return 'Dùng TDM trước khi bắt đầu lọc và thông số máy mới. Chỉ tính liều duy trì.';
    case 'stop':return 'Ưu tiên đo CrCl từ mẫu nước tiểu thu trong 2–6 giờ trước khi ngừng CRRT. Nếu dùng CL từ TDM, cần thông số máy tại thời điểm đo trước ngừng.';
    default:return 'Dành cho người lớn đang CRRT. Đo nồng độ trong 24 giờ đầu để đánh giá lại liều.';
  }
}
function hint(key,p){
  switch(key){
    case 'clSource':return p.vStage==='start'?'Dùng kết quả đo khi chưa lọc máu.':'Dùng kết quả đo trong khi lọc máu, trước khi ngừng.';
    case 'rate':return 'Nhập tốc độ tính bằng mg/giờ. Vd chỉ dùng cho ước tính thời gian bán thải và thời gian giảm nồng độ.';
    case 'c1':return <><b>Tính giờ từ đầu truyền.</b> Lấy mẫu 1 sau khi truyền xong 1–2 giờ, mẫu 2 ngay trước liều kế.</>;
    case 'flowMode':return (p.vStage==='stop'?'Dùng lưu lượng khi máy còn chạy trước khi ngừng.':'Nhập lưu lượng khi máy chạy, chưa trừ thời gian ngừng.')+' Dùng chung SC cho toàn bộ dịch thải.'+(p.flowMode==='parts'?' Nhập 0 cho dòng dịch không dùng.':'');
    case 'renal':return 'Chỉ dùng CrCl niệu, không thay bằng Cockcroft–Gault hay eGFR.';
    case 'initialVd':return p.vMode==='ci'?'Đối chiếu liều nạp theo Vd với liều theo cân nặng. Không cộng hai liều.':'Chỉ cần Vd khi muốn tính thêm thời gian bán thải.';
    case 'bagDose':return 'Nhập cả hai thông số nếu cần tính mL/giờ. Dùng thể tích cuối cùng sau khi pha.';
    case 'planDaily':case 'planDose':return 'Có thể thử một liều riêng để xem AUC dự kiến nếu thanh thải không đổi.';
    default:return null;
  }
}
const extras=vancomycinExtras.map(f=>f.key);
export function VancoFields({fields,renderField}){
  const {p,update}=useForm();
  // Keep the Sc input beside its source selector in vancomycin forms.
  const ordered=fields.filter(f=>f.key!=='sc');
  const sc=fields.find(f=>f.key==='sc');
  if(sc)ordered.splice(ordered.findIndex(f=>f.key==='scMode')+1,0,sc);
  const options=fields.filter(f=>extras.includes(f.key));
  const summary=[p.vStage==='initial'&&'Vd',p.vMode==='ci'&&'Tốc độ bơm','Liều đối chiếu'].filter(Boolean).join(' · ');
  const group=items=>items.map(f=>{
    const text=hint(f.key,p);
    return [
      f.heading&&<div key={f.key+'-heading'} className="crrt-block wide"><h3>{f.heading}</h3>{text&&<p>{text}</p>}</div>,
      renderField(f)
    ];
  });
  return <div className="vanco-form">
    <div role="group" className="vanco-toggle" aria-label="Cách truyền">
      {Object.entries(modes).map(([mode,label])=><button key={mode} type="button" data-vmode={mode} aria-pressed={mode===p.vMode}
        onClick={()=>{if(mode!==p.vMode)update({vMode:mode})}}>{label}</button>)}
    </div>
    {renderField(fields.find(f=>f.key==='vStage'))}
    <p className="vanco-hint"><Info size={16}/><span>{stageHint(p)}</span></p>
    <div className="grid-fields">{group(ordered.filter(f=>!['drug','vMode','vStage',...extras].includes(f.key)))}</div>
    <details className="icu-info vanco-options" key={p.vMode+p.vStage} open={options.some(f=>p[f.key]!=null&&p[f.key]!=='')||undefined}>
      <summary>{summary}<ChevronDown size={17}/></summary>
      <div className="grid-fields">{group(options)}</div>
    </details>
  </div>;
}

export function VancoNotes({p}){
  const ci=p.vMode==='ci',tdm=p.vStage==='tdm';
  return <div className="icu-notes">
    <details className="icu-info"><summary><BookOpen size={18}/>Công thức và giới hạn<ChevronDown size={17}/></summary>
      <div className="explainer">
        <p>Vancomycin tĩnh mạch ở người lớn. Đích AUC₂₄ 400–600 mg·giờ/L giả định MIC 1 mg/L. AUC trên khoảng 650 mg·giờ/L liên quan đến nguy cơ tổn thương thận cấp.</p>
        {ci&&<p>Css đích 20–25 mg/L tương ứng AUC₂₄ 480–600 mg·giờ/L. Bằng chứng kết cục cho đích truyền liên tục còn hạn chế. Dùng nòng riêng, tránh truyền chung với beta-lactam.</p>}
        {tdm?ci?<><p>AUC₂₄ = Css đo × 24. CL thực = tốc độ hiện tại / Css đo. Tốc độ theo tỷ lệ = tốc độ cũ × Css đích / Css đo.</p>
          <p>Khi có Vd, ke = CL / Vd. Thời gian lý thuyết giảm từ Css cao về đích khi không đưa thêm thuốc = ln(Css đo / Css đích) / ke.</p></>:
          <><p>ke = ln(C₁ / C₂) / (t₂ − t₁). Giờ lấy mẫu tính từ đầu truyền. Ngoại suy đỉnh cuối truyền và đáy trước liều kế theo thải trừ bậc một.</p>
          <p>AUC một khoảng liều = thời gian truyền × (đỉnh + đáy) / 2 + (đỉnh − đáy) / ke. AUC₂₄ bằng kết quả này nhân 24 / khoảng liều theo giờ. CL thực = tổng liều ngày / AUC₂₄.</p></>:
          <>{usesUrine(p)&&<p>CL ngoài quả lọc (L/giờ) = (3,66 + 0,689 × CrCl niệu) × 0,06. Đã bao gồm phần thận tồn dư.</p>}
          {usesFilter(p)&&<><p>CL quả lọc = SC × dịch thải (L/giờ) × hệ số pha loãng × số giờ chạy / 24. SC = nồng độ dịch siêu lọc / nồng độ huyết thanh, thường 0,65–0,8.</p>
            {p.dilution==='pre'&&<p>Hệ số = Qp / (Qp + dịch bù trước màng), với Qp = lưu lượng máu (mL/phút) × 60 × (1 − Hct / 100). Cả hai lưu lượng tính bằng mL/giờ. Mô hình này áp dụng hệ số cho toàn bộ dịch thải. Mô hình CVVHDF trong bảng hệ số CRRT chỉ hiệu chỉnh phần đối lưu.</p>}</>}
          {p.vStage==='initial'&&<p>CL toàn phần = CL ngoài quả lọc + CL quả lọc. Liều nạp 20–25 mg/kg cân nặng thực, tối đa 3000 mg.{!ci&&' Ở mức dịch thải 20–25 mL/kg/giờ, liều duy trì khởi đầu tham khảo là 7,5–10 mg/kg mỗi 12 giờ. Không cộng hai cách tính liều.'}</p>}
          {p.vStage==='initial'&&<p>Bán thải dự đoán = 0,693 × Vd / CL. Vd khi CRRT thường 0,4–1,4 L/kg.{ci&&' Liều nạp lý thuyết = Css đích × Vd. Tài liệu ưu tiên nạp theo cân nặng.'}</p>}
          {p.vStage==='start'&&<p>CL mới = CL trước lọc + CL quả lọc.</p>}
          {p.vStage==='stop'&&<p>CL sau ngừng = {usesUrine(p)?'CL ngoài quả lọc theo CrCl niệu.':'CL thực trước ngừng − CL quả lọc trước ngừng.'}</p>}</>}
        <p>{ci?'Tốc độ truyền (mg/giờ) = Css đích × CL (L/giờ). Chia cho nồng độ sau pha (mg/mL) để tính mL/giờ.':'Tổng liều duy trì trong 24 giờ = AUC₂₄ đích × CL (L/giờ).'} Không tự động làm tròn thành phác đồ.</p>
        <p>Đo nồng độ trong 24 giờ đầu và sau khi đổi liều hoặc chế độ lọc. {ci?'Theo dõi hằng ngày đến khi có hai kết quả liên tiếp trong đích.':'Mỗi liều truyền ít nhất 60 phút và không quá 10 mg/phút.'}</p>
        <hr/><p className="source-line">Vancomycin khi lọc máu liên tục (CRRT) · Mục 1–6
          <span>Tài liệu cung cấp dẫn Rybak và cộng sự (2020), Matzke và cộng sự (1984), Nolin và cộng sự (2015), Aljefri và cộng sự (2019) và nhãn vancomycin. Chưa thẩm định độc lập.</span></p>
      </div>
    </details>
  </div>;
}
