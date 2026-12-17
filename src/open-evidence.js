// The external destination never includes a search, a fragment or a patient record.
export const evidenceUrl='https://www.openevidence.com/';

// The APK serves its UI from this one local asset. A standalone HTML file
// opened elsewhere uses the browser flow even on an Android device.
export function isAndroidAsset({protocol,host,pathname}){
  return protocol==='file:'&&!host&&pathname==='/android_asset/PharmaDesk.html';
}

// Only accept the drug label and a known topic. Never interpolate the selected
// passage, calculator state, free-text search, or a document's file name.
const prompts=[
  ['use','Chỉ định','Ở người lớn, {drug} có những chỉ định nào và khi nào nên chọn thuốc này so với các lựa chọn khác?','What are the indications for {drug} in adults and how does it compare with alternatives?'],
  ['dose','Liều dùng','Liều và đường dùng của {drug} ở người lớn thay đổi thế nào theo từng chỉ định?','How do adult dosing and routes of administration of {drug} vary by indication?'],
  ['renal','Suy thận','Ở người lớn suy thận, khi nào cần chỉnh liều {drug}? Nên dùng chỉ số chức năng thận nào và theo dõi gì?','When should {drug} be adjusted in adults with renal impairment? Which measure of renal function and monitoring are appropriate?'],
  ['crrt','Lọc máu liên tục','Ở người lớn đang lọc máu liên tục (CRRT), phương thức lọc và lưu lượng dịch thải ảnh hưởng thế nào đến liều và theo dõi {drug}?','In adults receiving continuous renal replacement therapy (CRRT), how do modality and effluent flow affect dosing and monitoring of {drug}?'],
  ['liver','Suy gan','Ở người lớn suy gan, cần lưu ý gì về chống chỉ định, chỉnh liều và theo dõi {drug}?','What contraindications, dose adjustments and monitoring apply to {drug} in adults with hepatic impairment?'],
  ['admin','Cách dùng','Có những lưu ý nào khi chuẩn bị và sử dụng {drug} ở người lớn theo từng dạng bào chế?','What formulation-specific precautions apply to preparing and administering {drug} in adults?'],
  ['compat','Tương hợp đường truyền','Với {drug}, có dữ liệu nào về tương hợp khi truyền chung qua chạc chữ Y? Nêu rõ thuốc phối hợp, dung môi, nồng độ và các giới hạn của dữ liệu.','What evidence is available on Y-site compatibility of {drug}? Specify the co-infused drugs, diluents, concentrations and limitations of the data.'],
  ['pregnancy','Thai kỳ','Lợi ích và nguy cơ của {drug} thay đổi thế nào theo giai đoạn thai kỳ? Khi nào nên cân nhắc thuốc khác?','How do the benefits and risks of {drug} vary by stage of pregnancy? When should alternatives be considered?'],
  ['nursing','Cho con bú','Có dữ liệu nào về mức độ bài tiết {drug} vào sữa mẹ, nguy cơ cho trẻ bú mẹ và cách theo dõi?','What evidence is available on transfer of {drug} into breast milk, risks to the breastfed infant and monitoring?'],
  ['weight','Béo phì','Ở người lớn béo phì, có cần chỉnh liều {drug} không? Nếu cần, nên dùng loại cân nặng nào để tính liều?','Does {drug} require dose adjustment in adults with obesity? If so, which weight measure should be used?'],
  ['interaction','Tương tác','Những tương tác thuốc nào của {drug} có ý nghĩa lâm sàng ở người lớn? Nên xử trí từng tương tác thế nào?','Which drug interactions with {drug} are clinically important in adults and how should each be managed?'],
  ['safety','An toàn','Chống chỉ định, cảnh báo và tác dụng bất lợi quan trọng của {drug} ở người lớn là gì?','What are the key contraindications, warnings and adverse effects of {drug} in adults?'],
  ['monitor','Theo dõi','Cần theo dõi những chỉ số nào trước và trong khi dùng {drug} ở người lớn, vào thời điểm nào?','What should be monitored before and during {drug} therapy in adults, and when?'],
  ['tdm','Theo dõi nồng độ','Khi nào nên theo dõi nồng độ {drug} ở người lớn? Thời điểm lấy mẫu, mục tiêu và cách diễn giải kết quả là gì?','When is therapeutic drug monitoring indicated for {drug} in adults? What sampling times, targets and interpretation are recommended?']
];
const crcl=['crcl','Chức năng thận','Khi chỉnh liều thuốc ở người lớn, khi nào nên dùng CrCl theo Cockcroft–Gault và khi nào nên dùng eGFR? Mỗi phương pháp có giới hạn gì?','When should Cockcroft–Gault creatinine clearance or eGFR be used for adult drug dosing? What are the limitations of each method?'];
const custom=['custom','Tự viết','',''];

export function evidenceOptions(name,section){
  const drug=typeof name==='string'?name.trim():'';
  const items=drug?prompts:section==='crcl'?[crcl]:[];
  const preferred=['contra','effects','warning'].includes(section)?'safety':
    ['prepare','mix'].includes(section)?'admin':section;
  const topic=items.find(row=>row[0]===preferred)?.[0]||items[0]?.[0]||custom[0];
  const choices=[...items,custom].map(([id,label,vi,en])=>({
    id,label,
    vi:vi&&vi.replaceAll('{drug}',()=>drug)+' Vui lòng dẫn nguồn và ghi năm công bố.',
    en:en&&en.replaceAll('{drug}',()=>drug)+' Please cite sources and publication years.'
  }));
  return {choices,topic};
}
