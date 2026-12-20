export const fetrojaLabel='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=75c0c785-38e0-4049-a6fb-b77581f5b35c#T2';

// FETROJA US PI, 03/2026, §2.2, Table 2. Match in mL/h without rounding
// through the gaps between the stated L/h bands.
const bands=[
  [1,2000,'≤ 2','1,5 g mỗi 12 giờ'],
  [2100,3000,'2,1–3','2 g mỗi 12 giờ'],
  [3100,4000,'3,1–4','1,5 g mỗi 8 giờ'],
  [4100,Infinity,'≥ 4,1','2 g mỗi 8 giờ']
];

function rate(value,label){
  if(!Number.isSafeInteger(value)||value<0)throw Error(label+' phải là số nguyên không âm, tính bằng mL/giờ.');
  return value;
}

export function cefiderocolDose(p){
  if(p.running!=='yes')throw Error('Chỉ tra liều cefiderocol khi CRRT chạy liên tục. Đánh giá lại nếu máy ngừng hoặc đổi phương thức.');
  if(!['cvvh','cvvhd','cvvhdf'].includes(p.modality))throw Error('Chọn phương thức CRRT.');

  // Per the label footnote CVVHD uses dialysate alone, excluding net removal.
  let quf=0,qd=0;
  if(p.modality!=='cvvhd'){
    const replacement=rate(p.preFlow,'Dịch bù trước màng')+rate(p.postFlow,'Dịch bù sau màng');
    if(!replacement)throw Error('Tổng dịch bù trước và sau màng phải lớn hơn 0 mL/giờ.');
    quf=replacement+rate(p.net,'Dịch rút ròng');
  }
  if(p.modality!=='cvvh'){
    qd=rate(p.dialysate,'Dịch thẩm tách');
    if(!qd)throw Error('Dịch thẩm tách phải lớn hơn 0 mL/giờ.');
  }
  const flow=quf+qd;
  if(!Number.isSafeInteger(flow))throw Error('Kiểm tra tổng lưu lượng và đơn vị mL/giờ.');
  const band=bands.find(([min,max])=>flow>=min&&flow<=max);
  if(!band)throw Error('Nhãn Fetroja không quy định liều cho lưu lượng '+flow+' mL/giờ. Mục 4.4 có khoảng trống dù hàm Python mục 25 chia bậc liên tục. Không làm tròn để chọn liều. Đối chiếu bảng 2 và quy trình tại cơ sở.');
  const basis={cvvh:'Quf',cvvhd:'Qd',cvvhdf:'Quf + Qd'}[p.modality];
  return {caption:'Cefiderocol',rows:[
    ['Liều ban đầu theo nhãn',band[3]],
    ['Thời gian truyền',3,'giờ'],
    [p.modality.toUpperCase()+' · '+basis,flow,'mL/giờ',0],
    ['Khoảng lưu lượng theo nhãn',band[2],'L/giờ']
  ],caveat:'Liều truyền tĩnh mạch ban đầu cho người lớn theo nhãn Fetroja Hoa Kỳ (03/2026), mục 2.2, bảng 2.',
  warnings:['Đánh giá lại liều theo chức năng thận tồn dư và tình trạng lâm sàng. Không nhân thêm tỷ lệ thanh thải.']};
}
