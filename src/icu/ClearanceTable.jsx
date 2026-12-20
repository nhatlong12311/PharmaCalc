/** @jsxImportSource react */
import {Search,ChevronDown} from 'lucide-react';
import {Disclosure,useTableFilter,PagedRows,TableSearch} from './GuideControls.jsx';
import {clearanceRows} from './guide-clearance-data.js';

const captions={
  nonrenal:'CL ngoài thận',
  normalized:'CL ngoài thận chuẩn hóa',
  model:'Giả định riêng của mô hình',
  nonfilter:'CL ngoài quả lọc ‡',
  missing:'Thiếu số liệu'
};

export function ClearanceTable({initialQuery='',target}){
  const {term:query,search,at}=useTableFilter('clearanceQuery',initialQuery);
  const rows=clearanceRows(query,true);
  return <div className="guide-lookup" ref={target} tabIndex={-1} role="region" aria-label="Tra CL theo hoạt chất">
    <TableSearch label="Tra CL theo hoạt chất" placeholder="Tra CL theo tên thuốc…" icon={<Search size={18}/>} value={query} onChange={search}/>
    <p className="lookup-notice"><b>Đơn vị mL/phút.</b> Dấu ‡ chỉ CL ngoài quả lọc. Không nhập số này vào ô CL ngoài thận rồi cộng thêm phần thận. “Chưa có số riêng” nghĩa là tài liệu đang dùng chưa tách được thành phần này.</p>
    {query.trim()&&rows.length>0&&<div className="lookup-count" role="status">Tìm thấy {rows.length} dòng</div>}
    {rows.length?<PagedRows rows={rows} {...at(0)}>{page=>
    <div className="lookup-rows">
      <table>
        <caption>Tra theo thuốc và nguồn số liệu</caption>
        <thead><tr><th scope="col">Hoạt chất</th><th scope="col">Giá trị và nguồn</th></tr></thead>
        <tbody>{page.map(r=><tr key={r.id+r.kind}>
          <th scope="row">{r.name}</th>
          <td>
            <small className={'kind-'+r.kind}>{captions[r.kind]}{r.acute?' khi tổn thương thận cấp':''}{r.kind==='normalized'&&' (mL/phút)'}</small>
            <strong>{r.value}{r.kind!=='missing'&&r.kind!=='normalized'&&' mL/phút'}</strong>
            <span>{r.reference}</span>
            <span>{r.description}</span>
            {r.kind!=='missing'&&<Disclosure name={'reference:'+r.id+r.kind}>
              <summary>Tài liệu đối chiếu <ChevronDown size={15}/></summary>
              <span>Bảng hệ số CRRT §4 · {r.authors}</span>
            </Disclosure>}
          </td>
        </tr>)}</tbody>
      </table>
    </div>}</PagedRows>:<p role="status">Chưa có tên này trong bảng. Thử tên hoạt chất hoặc tra chuyên luận của thuốc.</p>}
  </div>;
}
