// Sổ tay ICU §8.1–8.5. Mọi lưu lượng dịch tính bằng mL/giờ,
// mọi thanh thải tính bằng mL/phút, liều duy trì tính bằng mg/24 giờ.
export function positive(n, label) {
  if (!Number.isFinite(n) || n <= 0) throw Error(label + ' phải lớn hơn 0 và hữu hạn.');
  return n;
}

export function nonnegative(n, label, max = Infinity) {
  if (!Number.isFinite(n) || n < 0) throw Error(label + ' phải là số hữu hạn không âm.');
  if (n > max) throw Error(label + ' không được vượt quá ' + max + '.');
  return n;
}

function runningFlow(p) {
  if (p.flowMode === 'direct') return positive(p.effluent, 'Lưu lượng dịch thải');
  if (p.flowMode !== 'parts') throw Error('Chọn cách nhập lưu lượng dịch thải.');
  const sum = nonnegative(p.dialysate, 'Dịch thẩm tách') +
    nonnegative(p.replacement, 'Dịch thay thế') + nonnegative(p.net, 'Dịch rút ròng');
  return positive(sum, 'Tổng lưu lượng dịch thải');
}

// Qp giữ nguyên đơn vị của Qb. Chặn Hct dạng phân số ở tất cả các mẫu nhập %.
export function plasmaFlow(qb, hct) {
  if (!Number.isFinite(hct) || hct <= 1 || hct >= 100)
    throw Error('Hct phải lớn hơn 1% và dưới 100%. Nhập 30 cho 30%, không nhập 0,3.');
  return qb == null ? null : positive(qb * (100 - hct) / 100, 'Lưu lượng huyết tương');
}

export function preDilution(p, flow) {
  const qp = plasmaFlow(positive(p.blood, 'Lưu lượng máu'), p.hct);
  positive(p.preFlow, 'Dịch tiền pha loãng');
  if (p.preFlow > flow) throw Error('Dịch tiền pha loãng vượt tổng dịch thải. Kiểm tra đơn vị mL/giờ.');
  // Qp theo mL/phút, dịch bù nhập theo mL/giờ.
  return {qp, factor:positive(qp / (qp + p.preFlow / 60), 'Hệ số tiền pha loãng')};
}

function dilutionFactor(p, flow) {
  if (p.dilution === 'post') return 1;
  if (p.dilution !== 'pre') throw Error('Chọn vị trí pha loãng.');
  const {factor} = preDilution(p, flow);
  if (p.flowMode === 'parts' && p.preFlow > p.replacement)
    throw Error('Dịch tiền pha loãng không được vượt tổng dịch thay thế.');
  return factor;
}

// Bản gộp §4.2, §25. The net removal belongs to one route only. In
// CVVHD the whole effluent is handled by SA. All flows are in mL/h.
export function filterComponents(sc,sa,ultrafiltration,dialysate,factor){
  const convective=sc*ultrafiltration*factor/60;
  const diffusive=sa*dialysate/60;
  return {convective,diffusive,onFilter:convective+diffusive};
}

// §8.1 và §8.4. So sánh trực tiếp số giờ chạy để giữ đúng các mốc 90% và 80%.
export function downtimeWarnings(hours) {
  if (hours > 21.6) return [];
  const quality = hours <= 19.2 ? ' Dịch thải thực nhận ước tính không quá 80% mức kê đơn.' : '';
  const review = hours < 20 ? ' Máy ngừng trên 4 giờ. Đánh giá lại liều khi ngừng trên 4–6 giờ trong 24 giờ (bản gộp mục 4.1).' : '';
  return ['Máy ngừng ít nhất 10% thời gian trong ngày.' + quality + review];
}

/**
 * CrCl niệu (mL/phút). ucr và scr cùng đơn vị (mg/dL hoặc µmol/L).
 * Nếu mẫu dùng hai đơn vị khác nhau, nơi gọi phải quy đổi trước.
 */
export function urinaryCrcl(p, warnings = [], {beforeStop = false} = {}) {
  if (p.renal === 'anuria') return 0;
  if (p.renal === 'known') return nonnegative(p.crcl, 'CrCl niệu đo được');
  if (p.renal !== 'collection') throw Error('Chọn cách xác định chức năng thận tồn dư.');
  positive(p.volume, 'Thể tích nước tiểu');
  positive(p.duration, 'Thời gian thu nước tiểu');
  positive(p.ucr, 'Creatinin niệu');
  positive(p.scr, 'Creatinin máu');
  if (p.duration < 2) throw Error('Thời gian thu nước tiểu phải từ 2 giờ trở lên.');
  if (beforeStop) {
    // Vancomycin §5 specifies a shorter timed collection when stopping CRRT.
    if (p.duration > 6) warnings.push('Thời gian thu nước tiểu vượt 6 giờ. Sổ tay vancomycin mục 5 dùng mẫu 2–6 giờ, ưu tiên trước khi ngừng. Xác nhận mẫu còn phản ánh chức năng thận.');
  } else if (p.duration < 8) {
    warnings.push('Mẫu nước tiểu dưới 8 giờ. Kiểm tra độ đầy đủ của mẫu và cân nhắc đo lại.');
  }
  const concentrationRatio = p.ucr / p.scr;
  return positive(concentrationRatio * p.volume / (60 * p.duration), 'CrCl niệu');
}

/**
 * flow và meanFlow dùng mL/giờ. onFilter (khi chạy) và membrane
 * (trung bình 24 giờ) dùng mL/phút. Nơi gọi nhân 0,06 nếu cần L/giờ.
 * Khi ngừng hẳn, dùng CL lúc máy chạy trong giai đoạn TDM trước ngừng.
 */
export function runningFilter(p) {
  const warnings = [];
  const sc = nonnegative(p.sc, 'Hệ số sàng Sc', 1);
  const flow = runningFlow(p);
  const factor = dilutionFactor(p, flow);
  const qd=p.flowMode==='parts'?p.dialysate:0;
  if(qd>2000)throw Error('Qd trên 2000 mL/giờ. Chọn cách tính theo phương thức lọc và nhập SA riêng.');
  if(qd>0)warnings.push('Giả định SA = SC khi Qd ≤ 2000 mL/giờ. Chỉ pha loãng phần đối lưu, giữ nguyên phần thẩm tách (mục 4.2).');
  if(p.flowMode==='direct'&&p.dilution==='pre')warnings.push('Chỉ biết tổng dịch thải nên hệ số pha loãng áp dụng cho toàn bộ dòng dịch. Với CVVHDF, nhập riêng từng dòng để tránh giảm nhầm phần thẩm tách.');
  const {onFilter}=filterComponents(sc,sc,flow-qd,qd,factor);
  return {flow,factor,onFilter,sc,warnings};
}

export function filterKinetics(p) {
  positive(p.hours, 'Thời gian máy chạy');
  if (p.hours > 24) throw Error('Thời gian máy chạy không được vượt quá 24 giờ.');
  const {flow,factor,onFilter,sc,warnings}=runningFilter(p);
  const uptime = p.hours / 24;
  const downtime = 24 - p.hours;
  const meanFlow = positive(flow * uptime, 'Dịch thải trung bình');
  const membrane = onFilter * uptime;
  warnings.push(...downtimeWarnings(p.hours));
  return {flow, meanFlow, membrane, onFilter, downtime, sc, factor, warnings};
}

/**
 * Mô phỏng tổng liều duy trì khi CRRT. Đầu vào đã qua core.evaluate().
 * Không áp dụng cho liều nạp và không suy ra khoảng cách liều.
 */
export function estimateCrrt(p) {
  positive(p.daily, 'Liều duy trì bình thường trong 24 giờ');
  positive(p.normal, 'CL thuốc bình thường');
  nonnegative(p.outside, 'CL ngoài thận');
  const filter = filterKinetics(p);
  const warnings = ['Mô hình suy diễn, chưa thẩm định riêng. Đối chiếu nồng độ thuốc và quy trình tại cơ sở trước khi chỉnh liều duy trì.',
    ...filter.warnings];
  const intensity = p.weight == null ? null :
    positive(filter.meanFlow / positive(p.weight, 'Cân nặng'), 'Liều lọc trung bình');
  const crcl = urinaryCrcl(p, warnings);
  let residual = 0;
  if (p.renal !== 'anuria') {
    nonnegative(p.fe, 'Tỷ phần thải qua thận fe', 1);
    positive(p.normalCrcl, 'CrCl bình thường');
    residual = p.fe * p.normal * (crcl / p.normalCrcl);
  }

  // Only the filter clearance is time-weighted. Neither the residual renal
  // component nor the extrarenal component stops when the machine does.
  const total = positive(p.outside + residual + filter.membrane, 'CL toàn phần');
  const ratio = positive(total / p.normal, 'Tỷ lệ liều');
  const dose24 = positive(p.daily * ratio, 'Liều duy trì mô phỏng trong 24 giờ');

  if (ratio > 1) warnings.push('Liều mô phỏng vượt liều duy trì bình thường. Kiểm tra lại các thành phần thanh thải và giới hạn liều của thuốc.');
  return {...filter, dose24, ratio, total, residual, crcl, intensity, warnings};
}
