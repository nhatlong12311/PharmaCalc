// Reading aid only. Never transfer a number in this table to the dose form.
// Separate the component being reported from the bibliography of the PK row.
import {crrtDrugs} from './crrt-drugs.js';
import {matchesText} from './catalog.js';

const aki='Sổ tay ICU §4.1, quy tắc 9';
const pk='Bảng hệ số CRRT §4';
const entries={
  meropenem:['40–60','Ví dụ §4.2 chọn 50. Suy thận mạn có khoảng 30–35.',aki],
  imipenem:['90–95','Suy thận mạn khoảng 50. Bảng CRRT cũ ghi 91–95 ở tổn thương cấp.',aki],
  vancomycin:['≈16','Suy thận mạn khoảng 6. Chọn riêng một cách ước tính, không cộng với Matzke.',aki],
  amikacin:[null,'Theo dõi nồng độ từ liều đầu. Chưa đủ dữ liệu để đặt lịch lặp liều chỉ theo CL.'],
  ceftolozane:[null,'Chỉ tính thành phần ceftolozan trong chế phẩm phối hợp.'],
  daptomycin:[null,'Ước tính liều theo công thức cho thuốc này là ngoại suy.'],
  levetiracetam:[null,'Mô hình bù sau màng dùng 1,476 L/giờ, tương đương 24,6 mL/phút.','Gan §14.9, Kalaria 2020'],
  acyclovir:['29 trên 1,73 m²','Chuẩn hóa theo diện tích da. Đổi sang mL/phút bằng 29 × diện tích da (m²) / 1,73 trước khi so sánh.',pk,'normalized'],
  cefiderocol:['≈21,63','Mô hình Wenzler cố định 1,298 L/giờ ngoài thận. Chỉ dùng trong mô hình đó. Liều trên nhãn tra theo dịch thải.','Gan §14.7, Wenzler 2022','model'],
  fluconazole:['≈3,17','Giả định 0,19 L/giờ cho người vô niệu, bù sau màng. Mô hình chưa thẩm định.','Gan §14.8','model']
};

const cautions={
  piperacillin:'Chỉ riêng piperacillin.',
  cazavi:'Lần lượt cho ceftazidim và avibactam. Không cộng hai số.',
  fluconazole:'Khác giả định ở mục Gan §14.8.',
  vancomycin:'Không cộng với số ở §4.1 hoặc kết quả Matzke.'
};

function row(id,kind,value,description,reference){
  const d=crrtDrugs[id];
  const terms=[id,d.name,d.aliases,d.regimen?.name].filter(Boolean).join(' ');
  return {id,kind,name:d.name,value,description,reference,acute:reference===aki,terms,authors:d.pk?.source};
}
const standalone=Object.entries(entries).map(([id,[value,description,reference=pk,kind='nonrenal']])=>
  row(id,kind,value??crrtDrugs[id].pk.outside,description,reference));
const nonfilter=Object.entries(crrtDrugs).filter(([,d])=>d.pk?.outside?.includes('‡')).map(([id,d])=>
  row(id,'nonfilter',id==='vancomycin'?'≈14–17‡':d.pk.outside,
    ['Có thể đã gồm phần thận tồn dư.',cautions[id]].filter(Boolean).join(' '),pk));
const known=new Set([...standalone,...nonfilter].map(r=>r.id));
const missing=Object.keys(crrtDrugs).filter(id=>!known.has(id)).map(id=>
  row(id,'missing','Chưa có số riêng',id==='ciprofloxacin'?'Tỷ lệ qua lọc và CL toàn phần chưa tách được phần thận tồn dư.':
    'Tra khuyến cáo riêng của thuốc. Không mặc định bằng 0.',crrtDrugs[id].pk?pk:'Sổ tay ICU §4.4'));

export const clearanceReferences=[...standalone,...nonfilter,...missing];
export const clearanceSearch=clearanceReferences.map(r=>r.terms).join(' ');
export function clearanceRows(query='',expanded=false){
  const term=query.trim();
  if(term)return clearanceReferences.filter(r=>matchesText(r.terms,term));
  return expanded?clearanceReferences:standalone.slice(0,3);
}
