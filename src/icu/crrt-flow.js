// Tính liều thuốc trong CRRT, §2–3. Lưu lượng tính bằng mL/giờ sau
// khi đổi Qb. Các thành phần thanh thải trả về tính bằng mL/phút.
import {positive,nonnegative} from './crrt.js';

// The same circuit is used by the dosing model and by the drug-independent
// FF worksheet. A missing drug coefficient must never imply zero clearance.
function circuitFlow(p) {
  if (!['cvvh','cvvhd','cvvhdf'].includes(p.modality)) throw Error('Chọn phương thức CRRT.');
  const convection = p.modality !== 'cvvhd';
  const diffusion = p.modality !== 'cvvh';
  const pre = convection ? nonnegative(p.preFlow, 'Dịch bù trước màng') : 0;
  const post = convection ? nonnegative(p.postFlow, 'Dịch bù sau màng') : 0;
  if (convection) positive(pre + post, 'Tổng dịch bù trước và sau màng');
  const qd = diffusion ? positive(p.dialysate, 'Dịch thẩm tách') : 0;
  const net = nonnegative(p.net, 'Dịch rút ròng');
  // Qp is essential for pre-dilution. Otherwise it only affects FF.
  if (pre > 0 && (p.blood == null || p.hct == null))
    throw Error('Có bù trước màng. Cần nhập lưu lượng máu Qb và Hct để tính hệ số pha loãng.');
  const qb = p.blood == null ? null : positive(p.blood, 'Lưu lượng máu') * 60;
  if (p.hct != null && (!Number.isFinite(p.hct) || p.hct <= 1 || p.hct >= 100))
    throw Error('Hct phải lớn hơn 1% và dưới 100%. Nhập 30 cho 30%, không nhập 0,3.');
  const qp = qb == null || p.hct == null ? null :
    positive(qb * (100 - p.hct) / 100, 'Lưu lượng huyết tương');
  const quf = pre + post + net;
  const flow = positive(quf + qd, 'Tổng dịch thải');
  const inlet = qp == null ? null : positive(qp + pre, 'Tổng lưu lượng huyết tương và dịch bù trước màng');
  const ff = inlet == null ? null : quf / inlet;
  if (ff >= 1) throw Error('Phân suất lọc (FF) phải dưới 100%. Kiểm tra Qb, Hct và các dòng dịch.');
  const factor = pre > 0 ? qp / inlet : 1;
  // The concentration ratio uses whole blood, not plasma. It is still
  // available without a hematocrit if the access flow is known.
  const concentrationRatio = qb == null ? null : quf / (qb + pre);
  if (concentrationRatio >= 1)
    throw Error('Tổng siêu lọc phải nhỏ hơn lưu lượng máu cộng bù trước màng. Kiểm tra Qb và đơn vị mL/giờ.');
  const bloodToPre = pre > 0 ? qb / pre : null;
  const bloodToDialysate = p.modality === 'cvvhd' && qb != null ? qb / qd : null;

  const hours = positive(p.hours, 'Thời gian máy chạy');
  if (hours > 24) throw Error('Thời gian máy chạy không được vượt quá 24 giờ.');
  const uptime = hours / 24;
  const downtime = 24 - hours;
  const meanFlow = positive(flow * uptime, 'Dịch thải trung bình');
  const intensity = p.weight == null ? null :
    positive(meanFlow / positive(p.weight, 'Cân nặng'), 'Liều lọc trung bình');

  const warnings = [];
  if (ff == null) warnings.push('Thiếu Qb hoặc Hct nên chưa tính được Qp và FF. Không có bù trước màng nên hệ số pha loãng bằng 1.');
  else if (ff >= 0.30) warnings.push('FF từ 30% trở lên. Kiểm tra nguy cơ cô đặc máu và đông màng theo quy trình tại cơ sở.');
  else if (p.modality === 'cvvh' && pre === 0 && ff > 0.25)
    warnings.push('FF vượt mốc tham khảo 25% của CVVH bù sau màng. Kiểm tra tình trạng quả lọc.');
  if (bloodToPre != null && bloodToPre < 6) warnings.push('Tỷ số Qb / lưu lượng bù trước màng dưới 6 sau khi quy đổi cùng đơn vị. Kiểm tra hiệu quả lọc.');
  if (bloodToDialysate != null && bloodToDialysate < 2.5)
    warnings.push('Tỷ số Qb / Qd trong CVVHD dưới 2,5 sau khi quy đổi cùng đơn vị. Kiểm tra hiệu quả lọc.');
  if (pre > 0 && post > 0)
    warnings.push('Bù cả trước và sau màng. Công thức áp dụng hệ số pha loãng cho toàn bộ phần đối lưu là suy luận từ hai cách bù riêng lẻ.');
  if (downtime > 4) warnings.push((uptime <= 0.8 ? 'Dịch thải thực nhận ước tính không quá 80% mức kê đơn. ' : '') +
    'Máy ngừng trên 4 giờ. Đánh giá lại dịch thải thực nhận và nồng độ thuốc.');
  return {qb,qp,quf,pre,post,qd,net,flow,meanFlow,intensity,factor,ff,uptime,downtime,
    concentrationRatio,bloodToPre,bloodToDialysate,warnings};
}

const convectiveCl = (sc,quf,factor) => sc * quf * factor / 60;

export function calculateFlow(p) {
  const f = circuitFlow(p);
  const convection = p.modality !== 'cvvhd';
  const diffusion = p.modality !== 'cvvh';
  const sc = convection ? nonnegative(p.sc, 'Hệ số sàng SC', 1) : 0;
  const sa = diffusion ? nonnegative(p.sa, 'Hệ số bão hòa SA', 1) : 0;
  // CVVHDF counts Qnet once in convection. Only convection is diluted.
  const convective = convectiveCl(sc,f.quf,f.factor);
  const diffusive = sa * (convection ? f.qd : f.qd + f.net) / 60;
  const onFilter = convective + diffusive;
  return {...f,convective,diffusive,onFilter,membrane:onFilter * f.uptime};
}

// §2.5. Compare placement only, holding total replacement, Qnet and Qd fixed.
// The hypothetical post-only configuration can be impossible despite a valid
// actual circuit. Do not reject the actual case or give CL for that endpoint.
export function dilutionComparison(f,sc) {
  const replacement = f.pre + f.post;
  if (!replacement || f.qp == null) return null;
  const endpoint = pre => {
    const inlet = f.qp + pre;
    const ff = f.quf / inlet;
    if (ff >= 1) return null;
    const factor = f.qp / inlet;
    const convective = sc == null ? null : convectiveCl(sc,f.quf,factor);
    return {ff,factor,convective};
  };
  return {replacement,pre:endpoint(replacement),post:endpoint(0)};
}

export function circuitDetails(f) {
  const details=[];
  if(f.qb!=null)details.push(['Lưu lượng máu Qb',f.qb,'mL/giờ',1]);
  if(f.concentrationRatio!=null)details.push(['Tỷ số cô đặc',f.concentrationRatio*100,'%',2]);
  if(f.bloodToPre!=null)details.push(['Qb / bù trước màng',f.bloodToPre,'lần',2]);
  if(f.bloodToDialysate!=null)details.push(['Qb / Qd',f.bloodToDialysate,'lần',2]);
  if(f.pre>0)details.push(['Mức pha loãng (1 − F)',100*(1-f.factor),'%',2]);
  if(f.intensity!=null)details.push(['Liều lọc khi chạy',f.intensity/f.uptime,'mL/kg/giờ',2]);
  return details;
}

export function circuitReadings(p) {
  if(p.blood==null||p.hct==null)throw Error('Nhập lưu lượng máu Qb và Hct để tính phân suất lọc FF.');
  const f=circuitFlow(p);
  const rows=[
    ['Phân suất lọc FF',f.ff*100,'%',2],
    ['Dịch thải khi chạy',f.flow,'mL/giờ',1],
    ['Dịch thải trung bình',f.meanFlow,'mL/giờ',1]
  ];
  if(f.intensity!=null)rows.push(['Liều lọc trung bình',f.intensity,'mL/kg/giờ',2]);
  const details=[
    ['Lưu lượng huyết tương Qp',f.qp,'mL/giờ',1],
    ['Tổng siêu lọc Quf',f.quf,'mL/giờ',1],
    ['Thời gian ngừng máy',f.downtime,'giờ',2],
    ['Tỷ lệ thời gian chạy',100*f.uptime,'%',2],
    ...circuitDetails(f)
  ];
  const sc=p.circuitSc;
  if(p.modality!=='cvvhd'){
    rows.push(['Hệ số pha loãng',f.factor,'',4]);
    if(sc!=null){
      nonnegative(sc,'Hệ số sàng SC',1);
      rows.push(['CL đối lưu khi chạy',convectiveCl(sc,f.quf,f.factor),'mL/phút',2]);
      details.push(['Hệ số sàng SC',sc,'',4]);
    }
  }
  return {caption:'Thông số máy · '+p.modality.toUpperCase(),rows,details,
    dilution:dilutionComparison(f,sc),warnings:f.warnings,
    caveat:'FF dùng lưu lượng huyết tương. Tỷ số cô đặc dùng lưu lượng máu toàn phần. Các chỉ số này không xác định liều thuốc.'};
}
