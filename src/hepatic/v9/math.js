import {pyRound} from './round.js';

// Mục 3 và 11. Mỗi hàng lần lượt là hệ số ở Child-Pugh A, B, C.
export const H = Object.freeze({
  CYP3A4: Object.freeze([0.48, 0.25, 0.13]),
  CYP2C19: Object.freeze([0.26, 0.17, 0.06]),
  CYP2C9: Object.freeze([0.56, 0.34, 0.17]),
  CYP1A2: Object.freeze([0.51, 0.17, 0.06]),
  CYP2D6: Object.freeze([0.62, 0.21, 0.05]),
  nonCYP: Object.freeze([0.81, 0.65, 0.53]),
  UGT2B7: Object.freeze([0.65, 0.49, 0.36]),
  flow_iv: Object.freeze([1.03, 0.87, 0.88]),
});

const fmt = (x, digits=12) => String(Number(x.toPrecision(digits))).replace('.', ',');
const pathName = key => ({flow_iv:'lưu lượng máu gan',nonCYP:'không qua CYP'}[key] ?? key);

function check(ok, message) {
  if (!ok) throw new RangeError(message);
}

function positive(value, name) {
  check(Number.isFinite(value) && value > 0, name+' phải là số lớn hơn 0.');
}

function checkClass(cp) {
  check(['A','B','C'].includes(cp), 'Chọn nhóm Child-Pugh A, B hoặc C.');
}

// Bù sai số khi cộng nhiều đường chuyển hóa như sum() trên Python 3.12+.
function sum(values) {
  let total = 0, correction = 0;
  for (const x of values) {
    const next = total + x;
    correction += total >= x ? (total - next) + x : (x - next) + total;
    total = next;
  }
  return total + correction;
}

function coefficients(cp, fe, crcl, pathways) {
  check(Number.isFinite(fe) && fe >= 0 && fe <= 1, 'Nhập fe trong khoảng 0–1.');
  check(Number.isFinite(crcl) && crcl >= 0, 'Nhập CrCl từ 0 mL/phút trở lên.');
  check(pathways && typeof pathways === 'object' && !Array.isArray(pathways), 'Chọn đường thải ở gan.');
  const entries = Object.entries(pathways);
  for (const [key, weight] of entries) {
    check(Object.hasOwn(H, key), 'Đường thải này chưa có hệ số H trong mục 3.');
    check(Number.isFinite(weight) && weight >= 0 && weight <= 1, 'Tỷ lệ mỗi đường thải phải nằm trong khoảng 0–1.');
  }
  check(Math.abs(sum(Object.values(pathways)) - 1) < 1e-12, 'Tổng tỷ lệ các đường thải phải bằng 1 (100%).');
  const i = 'ABC'.indexOf(cp);
  const h = sum(entries.map(([key, weight]) => weight * H[key][i]));
  const kf = Math.min(crcl / 100, 1);
  return {h, kf, entries, i};
}

// Mục 11, pct_dose. Chỉ đối chiếu phép tính. Giao diện dùng computeEstimate
// để áp dụng điều kiện ở mục 1, 2 và 13 trước khi trả về một lượng thuốc.
function raw({cp, fe=0, crcl=100, pathways, aucRatio, clRatio, f0}, steps) {
  checkClass(cp);
  let pct;
  if (aucRatio != null) {
    positive(aucRatio, 'Tỷ số AUC');
    pct = 100 / aucRatio;
    steps?.push('100 / '+fmt(aucRatio)+' ≈ '+fmt(pct,6)+'%.');
  } else if (clRatio != null) {
    positive(clRatio, 'Tỷ số thanh thải');
    pct = 100 * clRatio;
    steps?.push('100 × '+fmt(clRatio)+' = '+fmt(pct)+'%.');
  } else if (pathways && Object.keys(pathways).length) {
    const {h, kf, entries, i} = coefficients(cp, fe, crcl, pathways);
    pct = (fe * kf + (1 - fe) * h) * 100;
    steps?.push(
      'KF = min('+fmt(crcl)+' / 100, 1) = '+fmt(kf)+'.',
      'H = '+entries.filter(([,w]) => w > 0).map(([key,w]) =>
        fmt(w)+' × '+fmt(H[key][i])+' ('+pathName(key)+')').join(' + ')+' = '+fmt(h)+'.',
      '['+fmt(fe)+' × '+fmt(kf)+' + (1 − '+fmt(fe)+') × '+fmt(h)+'] × 100 = '+fmt(pct)+'%.'
    );
  } else {
    check(cp !== 'C', 'Child-Pugh C không có quy tắc chung ở bậc 3.');
    pct = cp === 'A' ? 50 : 30;
    steps?.push('Bậc 3, Child-Pugh '+cp+' ≈ '+pct+'% liều duy trì thường dùng.');
  }
  if (f0 != null) {
    positive(f0, 'F0');
    check(f0 <= 1, 'F0 không được vượt quá 1.');
    steps?.push(fmt(pct,6)+'% × F0 ('+fmt(f0)+') ≈ '+fmt(pct*f0,6)+'%.');
    pct *= f0;
  }
  check(Number.isFinite(pct), 'Tỷ số nằm ngoài phạm vi tính toán. Kiểm tra dữ liệu.');
  return pct;
}

export function pctDose(input) {
  return pyRound(raw(input), 1);
}

// Mục 2. Chỉ dùng sau khi kiểm tra phạm vi áp dụng và liều nhãn.
// ivReference đánh dấu số đo tĩnh mạch được quy đổi sang uống (ca 6).
export function computeEstimate({cp, tier, fe, crcl, pathways, aucRatio, clRatio,
  f0, route, extraction, narrow, dose, ivReference=false}) {
  checkClass(cp);
  check([1,2,3].includes(tier), 'Chọn bậc tính 1, 2 hoặc 3.');
  if (dose != null) positive(dose, 'Liều duy trì thường dùng');

  const steps = [], warnings = [];
  function stop(reason) {
    return {percent:null, reduction:null, amount:null, steps, warnings:[reason, ...warnings]};
  }
  const highOral = extraction === 'high' && route === 'po';
  const applyF0 = highOral && (tier === 2 || (tier === 1 && ivReference === true));
  if (applyF0) check(f0 != null, 'Nhập F0 của thuốc uống chiết xuất cao ở người khỏe.');
  else check(f0 == null, 'Chỉ nhân F0 cho thuốc uống chiết xuất cao. Không nhân lại nếu đã có tỷ số đường uống.');
  const input = {cp, f0};
  if (tier === 1) {
    check((aucRatio != null) !== (clRatio != null), 'Nhập một tỷ số AUC hoặc thanh thải.');
    check(!ivReference || applyF0, 'Chỉ quy đổi số đo tĩnh mạch khi tính cho thuốc uống chiết xuất cao có F0.');
    if (aucRatio != null) {
      positive(aucRatio, 'Tỷ số AUC');
      if (aucRatio < 1) return stop('AUC giảm. Giữ liều theo nhãn, không tăng liều theo công thức.');
      if (aucRatio < 2 && !applyF0) {
        warnings.push('Tỷ số AUC dưới 2 thường giữ liều, trừ thuốc có khoảng điều trị hẹp. Đây chỉ là kết quả phép tính.');
      }
    }
    if (applyF0) steps.push('Dùng tỷ số tĩnh mạch để ước tính cho đường uống theo ca 6.');
    Object.assign(input, {aucRatio, clRatio});
  } else if (tier === 2) {
    check(['low','mid','high'].includes(extraction), 'Chọn nhóm chiết xuất ở gan.');
    check(fe != null && crcl != null, 'Nhập đủ fe và CrCl để tính theo bậc 2.');
    if (extraction !== 'low') {
      check(['iv','po'].includes(route), 'Chọn đường tĩnh mạch hoặc uống.');
      if (extraction === 'mid' && route === 'po') {
        return stop('Mục 13.1 xếp liều duy trì nhóm trung gian như nhóm cao, nhưng mục 1 chỉ dùng F0 cho nhóm cao. Cần đối chiếu từng thuốc trước khi tính cho đường uống.');
      }
      if (route === 'iv') {
        pathways = {flow_iv:1};
        steps.push('Dùng H theo lưu lượng máu gan cho liều duy trì tĩnh mạch (mục 2 và 13.1).');
      }
    } else {
      check(!pathways?.flow_iv, 'Nhóm chiết xuất thấp cần hệ số theo đường chuyển hóa.');
    }
    check(pathways && Object.keys(pathways).length, 'Chọn đường thải ở gan và nhập tỷ lệ.');
    Object.assign(input, {fe, crcl, pathways});
    if (pathways.UGT2B7 > 0) warnings.push('H của UGT2B7 là ước tính có độ tin cậy thấp.');
    if (fe > 0) warnings.push('Ở xơ gan, CrCl ước tính có thể cao hơn mức lọc thực.');
    warnings.push('Công thức bậc 2 có thể làm giảm liều quá mức đến 2 lần. Đối chiếu liều nhãn và theo dõi đáp ứng.');
  } else {
    if (cp === 'C') return stop('Child-Pugh C không có quy tắc chung ở bậc 3.');
    if (narrow !== true) return stop('Bậc 3 chỉ dành cho thuốc có khoảng điều trị hẹp khi thiếu thông số.');
    warnings.push('Ước tính theo quy tắc chung khi thiếu thông số của thuốc.');
  }
  const result = raw(input, steps);
  if (result > 100) return stop('Kết quả vượt 100%. Không tự tăng liều. Đối chiếu nhãn và dữ liệu của thuốc.');
  const percent = pyRound(result, 1);
  if (percent <= 0) return stop('Kết quả bằng 0 hoặc quá nhỏ để biểu diễn. Không suy ra ngừng thuốc.');
  if (percent !== result) steps.push('Làm tròn đến một chữ số thập phân theo mục 11 được '+fmt(percent)+'%.');
  const reduction = pyRound(100 - percent, 1);
  const amount = dose == null ? null : dose * percent / 100;
  if (amount != null) {
    positive(amount, 'Liều quy đổi');
    steps.push(fmt(dose)+' × '+fmt(percent)+' / 100 ≈ '+fmt(amount)+' (cùng đơn vị với liều nhập).');
  }
  return {percent, reduction, amount, steps, warnings};
}
