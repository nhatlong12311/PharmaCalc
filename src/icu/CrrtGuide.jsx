import {locale} from '../i18n/locale.js';
import {BookOpen,ChevronDown,Table2} from 'lucide-react';
import {flowTerms,dilutionRows,flowLimits,doseLimits,crrtSources} from './crrt-guide.js';

export function Fold({title,icon:Icon=BookOpen,children}){
  return <details className="icu-info crrt-fold">
    <summary><Icon size={17}/>{title}<ChevronDown size={17}/></summary>
    <div className="explainer">{children}</div>
  </details>;
}

function Entries({rows}){
  return <dl className="crrt-terms">{rows.map(([term,text])=>
    <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
  )}</dl>;
}

export function CircuitGuide(){
  return <Fold title="Máy lọc, vị trí bù và FF" icon={Table2}>
    <Fold title="Dòng dịch và phương thức lọc">
      <Entries rows={flowTerms}/>
    </Fold>
    <Fold title="Bù trước và sau màng" icon={Table2}>
      {dilutionRows.map(([label,before,after])=><section key={label} className="hold-row">
        <strong>{label}</strong>
        <p><b>Trước màng</b> · {before}</p><p><b>Sau màng</b> · {after}</p>
      </section>)}
      <p className="source-line">Tính liều thuốc trong CRRT · Mục 1–2.2</p>
    </Fold>
    <Fold title="Phân suất lọc và tuổi thọ quả lọc">
      <Entries rows={flowLimits}/>
      <p className="source-line">Mục 2.3–2.5 · Các mốc FF thay đổi theo nguồn và vị trí bù dịch.</p>
    </Fold>
  </Fold>;
}

export function Evidence(){
  return <Fold title="Bằng chứng và tài liệu tham khảo">
    <p>Sổ tay chỉnh liều thuốc ở ICU theo tình huống đặc biệt · Mục 4, 21, 22 và 25. Trừ cefiderocol, các liều CRRT trong mục 4 đều ngoài nhãn.</p>
    <Fold title="Giới hạn khi ước tính liều">
      <Entries rows={doseLimits}/>
      <p className="source-line">Tính liều thuốc trong CRRT · Mục 8</p>
    </Fold>
    <Fold title="Nguồn tham khảo CRRT">
      <p className="source-line">Danh mục trong tài liệu, mục 9. Chưa đối chiếu độc lập từng nghiên cứu.</p>
      <ol className="crrt-bibliography">{crrtSources.map(source=><li key={source}>{source}</li>)}</ol>
    </Fold>
  </Fold>;
}

const fmt=(x,digits=2)=>x.toLocaleString(locale(),{maximumFractionDigits:digits,useGrouping:false});
export function DilutionComparison({data,compact=false}){
  const {replacement,pre,post}=data;
  const content=<>
    <p>Giữ nguyên tổng dịch bù {fmt(replacement)} mL/giờ và các dòng dịch khác. Mỗi cột giả định bù toàn bộ ở một vị trí.</p>
    <table className="cms-table crrt-compare">
      <thead><tr><th scope="col">Thông số</th><th scope="col">Trước màng</th><th scope="col">Sau màng</th></tr></thead>
      <tbody>
        <tr><th scope="row">FF</th><td>{fmt(pre.ff*100)}%</td><td>{post?fmt(post.ff*100)+'%':'≥100%'}</td></tr>
        <tr><th scope="row">Hệ số pha loãng</th><td>{fmt(pre.factor,4)}</td><td>{post?'1':'—'}</td></tr>
        {pre.convective!=null&&<tr><th scope="row">CL đối lưu khi chạy<br/>(mL/phút)</th>
          <td>{fmt(pre.convective)}</td><td>{post?fmt(post.convective):'—'}</td></tr>}
      </tbody>
    </table>
    {!post?<p className="crrt-caution">Chỉ bù sau màng sẽ cho FF ≥100%. Không thể tính thanh thải cho giả định này.</p>:
      post.convective>0&&<p>Trong mô phỏng này, bù hoàn toàn trước màng làm giảm CL đối lưu {fmt(100*(1-pre.factor))}% so với bù hoàn toàn sau màng.</p>}
    <p className="clinical-note">Mục 2.5 · Với CVVHDF, mô phỏng giữ nguyên phần khuếch tán. Bảng chỉ dùng để đối chiếu, không đề xuất đổi cài đặt máy hay liều thuốc.</p>
  </>;
  return compact?<Fold title="So sánh vị trí bù dịch" icon={Table2}>{content}</Fold>:
    <section className="panel crrt-ref"><h3><Table2 size={17}/>So sánh vị trí bù dịch</h3>{content}</section>;
}
