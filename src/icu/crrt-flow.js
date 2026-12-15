// Tính liều thuốc trong CRRT, §2–3. Lưu lượng tính bằng mL/giờ sau
// khi đổi Qb. Các thành phần thanh thải trả về tính bằng mL/phút.
import {positive,nonnegative} from './crrt.js';

export function calculateFlow(p) {
  if (!['cvvh','cvvhd','cvvhdf'].includes(p.modality)) throw Error('Chọn phương thức CRRT.');
  const convection = p.modality !== 'cvvhd';
  const diffusion = p.modality !== 'cvvh';
  const pre = convection ? nonnegative(p.preFlow, 'Dịch bù trước màng') : 0;
  const post = convection ? nonnegative(p.postFlow, 'Dịch bù sau màng') : 0;
  if (convection) positive(pre + post, 'Tổng dịch bù trước và sau màng');
  const qd = diffusion ? positive(p.dialysate, 'Dịch thẩm tách') : 0;
  const sc = convection ? nonnegative(p.sc, 'Hệ số sàng SC', 1) : 0;
  const sa = diffusion ? nonnegative(p.sa, 'Hệ số bão hòa SA', 1) : 0;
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

  // CVVHDF tính dịch rút một lần trong phần đối lưu. Chỉ phần này
  // chịu ảnh hưởng của bù trước màng. CVVHD dùng SA cho cả Qd và Qnet.
  const convective = sc * quf * factor / 60;
  const diffusive = sa * (convection ? qd : qd + net) / 60;
  const onFilter = convective + diffusive;
  const hours = positive(p.hours, 'Thời gian máy chạy');
  if (hours > 24) throw Error('Thời gian máy chạy không được vượt quá 24 giờ.');
  const uptime = hours / 24;
  const downtime = 24 - hours;
  const membrane = onFilter * uptime;
  const meanFlow = positive(flow * uptime, 'Dịch thải trung bình');
  const intensity = p.weight == null ? null :
    positive(meanFlow / positive(p.weight, 'Cân nặng'), 'Liều lọc trung bình');

  const warnings = [];
  if (ff == null) warnings.push('Thiếu Qb hoặc Hct nên chưa tính được Qp và FF. Không có bù trước màng nên hệ số pha loãng bằng 1.');
  else if (ff >= 0.30) warnings.push('FF từ 30% trở lên. Kiểm tra nguy cơ cô đặc máu và đông màng theo quy trình tại cơ sở.');
  else if (p.modality === 'cvvh' && pre === 0 && ff > 0.25)
    warnings.push('FF vượt mốc tham khảo 25% của CVVH bù sau màng. Kiểm tra tình trạng quả lọc.');
  if (qb < 6 * pre) warnings.push('Tỷ số Qb / lưu lượng bù trước màng dưới 6 sau khi quy đổi cùng đơn vị. Kiểm tra hiệu quả lọc.');
  if (p.modality === 'cvvhd' && qb != null && qb < 2.5 * qd)
    warnings.push('Tỷ số Qb / Qd trong CVVHD dưới 2,5 sau khi quy đổi cùng đơn vị. Kiểm tra hiệu quả lọc.');
  if (pre > 0 && post > 0)
    warnings.push('Bù cả trước và sau màng. Công thức áp dụng hệ số pha loãng cho toàn bộ phần đối lưu là suy luận từ hai cách bù riêng lẻ.');
  if (downtime > 4) warnings.push((uptime <= 0.8 ? 'Dịch thải thực nhận ước tính không quá 80% mức kê đơn. ' : '') +
    'Máy ngừng trên 4 giờ. Đánh giá lại dịch thải thực nhận và nồng độ thuốc.');
  return {qp, quf, flow, meanFlow, intensity, factor, ff, convective, diffusive, onFilter, membrane, downtime, warnings};
}
