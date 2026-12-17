import {locale} from '../i18n/locale.js';
// Vancomycin khi CRRT, §1, §3.2, §4.1. Dữ liệu đã xác nhận trạng thái ổn định.
// Giờ, mg, mg/L, L, L/giờ. Không làm tròn kết quả hoặc quy thành lịch dùng thuốc.
function positive(value, label) {
  if (!Number.isFinite(value) || value <= 0)
    throw Error(label + ' phải là số hữu hạn lớn hơn 0.');
  return value;
}

function exposureWarnings(auc) {
  if (auc > 650)
    return ['AUC₂₄ trên 650 mg·giờ/L liên quan đến tăng nguy cơ tổn thương thận cấp.'];
  return [];
}

/**
 * Hai mẫu cùng pha thải trừ, đo theo giờ kể từ lúc BẮT ĐẦU truyền.
 * dose là mg mỗi lần. aucInfusion và aucElimination thuộc một khoảng liều.
 * auc được quy về 24 giờ, daily và nextDaily tính bằng mg/24 giờ.
 */
export function intermittentTdm({dose, interval, infusion, c1, c2, t1, t2, aucTarget}) {
  positive(dose, 'Liều mỗi lần');
  positive(interval, 'Khoảng cách liều');
  positive(infusion, 'Thời gian truyền');
  positive(c1, 'Nồng độ mẫu 1');
  positive(c2, 'Nồng độ mẫu 2');
  positive(t1, 'Thời điểm mẫu 1');
  positive(t2, 'Thời điểm mẫu 2');
  positive(aucTarget, 'AUC₂₄ đích');
  if (aucTarget < 400 || aucTarget > 600)
    throw Error('AUC₂₄ đích phải trong khoảng 400–600 mg·giờ/L, giả định MIC 1 mg/L.');
  if (infusion >= interval)
    throw Error('Thời gian truyền phải ngắn hơn khoảng cách liều để còn pha thải trừ.');
  if (t1 < infusion + 1)
    throw Error('Mẫu 1 phải lấy ít nhất 1 giờ sau khi kết thúc truyền. Nhập thời gian tính từ lúc bắt đầu truyền.');
  if (t2 <= t1)
    throw Error('Mẫu 2 phải lấy sau mẫu 1.');
  if (t2 > interval)
    throw Error('Hai mẫu phải cùng khoảng liều. Lấy mẫu 2 trước khi bắt đầu liều kế tiếp.');
  if (c2 >= c1)
    throw Error('C₁ phải lớn hơn C₂. Kiểm tra nồng độ, thời điểm lấy mẫu và liều xen giữa.');

  const ke = positive(Math.log(c1 / c2) / (t2 - t1), 'Hằng số thải trừ');
  const peak = positive(c1 * Math.exp(ke * (t1 - infusion)), 'Nồng độ đỉnh');
  const trough = positive(c2 * Math.exp(-ke * (interval - t2)), 'Nồng độ đáy');
  const aucInfusion = positive(infusion * (peak + trough) / 2, 'AUC pha truyền');
  // (peak − trough) / ke, tránh mất chính xác khi hai nồng độ rất gần nhau.
  const aucElimination = positive(peak * -Math.expm1(-ke * (interval - infusion)) / ke, 'AUC pha thải trừ');
  const auc = positive((aucInfusion + aucElimination) * 24 / interval, 'AUC₂₄');
  const daily = positive(dose * 24 / interval, 'Liều trong 24 giờ');
  const cl = positive(daily / auc, 'Độ thanh thải');
  const vd = positive(cl / ke, 'Thể tích phân bố');
  const halfLife = positive(0.693 / ke, 'Thời gian bán thải');
  const nextDaily = positive(daily * aucTarget / auc, 'Liều ngày theo tỷ lệ');

  const warnings = exposureWarnings(auc);
  if (t1 > infusion + 2)
    warnings.push('Mẫu 1 lấy muộn hơn 2 giờ sau truyền. Kiểm tra lại đỉnh ngoại suy.');
  if (t2 < interval) {
    const gap = (interval - t2).toLocaleString(locale(), {maximumSignificantDigits: 6, useGrouping: false});
    warnings.push('Mẫu 2 lấy trước liều kế ' + gap + ' giờ. Nồng độ đáy được ngoại suy từ mẫu này. Ưu tiên lấy mẫu ngay trước liều kế.');
  }
  if (infusion < 1 || dose > 600 * infusion)
    warnings.push('Kiểm tra lại liều đã truyền dưới 60 phút hoặc nhanh hơn 10 mg/phút.');
  return {ke, peak, trough, aucInfusion, aucElimination, auc, cl, vd, halfLife, daily, nextDaily, warnings};
}

/**
 * Truyền liên tục ở trạng thái ổn định, thanh thải không đổi.
 * rate và nextRate tính bằng mg/giờ, daily và nextDaily tính bằng mg/24 giờ.
 * holdHours chỉ là thời gian suy giảm lý thuyết khi không đưa thêm thuốc.
 */
export function continuousTdm({rate, css, cssTarget, vd}) {
  positive(rate, 'Tốc độ truyền');
  positive(css, 'Css đo được');
  if (css > 40)
    throw Error('Css trên 40 mg/L. Cần kiểm tra lại mẫu và loại trừ lấy máu từ nòng đang truyền vancomycin trước khi tính.');
  positive(cssTarget, 'Css đích');
  if (cssTarget < 20 || cssTarget > 25)
    throw Error('Css đích phải trong khoảng 20–25 mg/L.');
  if (vd !== undefined) positive(vd, 'Thể tích phân bố');

  const auc = positive(css * 24, 'AUC₂₄');
  const cl = positive(rate / css, 'Độ thanh thải');
  const daily = positive(rate * 24, 'Liều trong 24 giờ');
  const nextRate = positive(rate * cssTarget / css, 'Tốc độ theo tỷ lệ');
  const nextDaily = positive(nextRate * 24, 'Liều ngày theo tỷ lệ');
  const ke = vd === undefined ? null : positive(cl / vd, 'Hằng số thải trừ');
  const halfLife = ke === null ? null : positive(0.693 / ke, 'Thời gian bán thải');
  const holdHours = ke !== null && css > 25 && css > cssTarget
    ? positive(Math.log(css / cssTarget) / ke, 'Thời gian giảm về đích')
    : null;
  const warnings = exposureWarnings(auc);
  if (css > 25)
    warnings.push('Css trên 25 mg/L. Kiểm tra lại thanh thải và máy lọc.');
  if (css < 20)
    warnings.push('Css dưới 20 mg/L. Kiểm tra thời điểm lấy mẫu và trạng thái ổn định.');
  return {auc, cl, daily, nextRate, nextDaily, ke, halfLife, holdHours, warnings};
}
