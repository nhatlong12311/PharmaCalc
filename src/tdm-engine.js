// PharmaDesk TDM, bản chạy trong trình duyệt.
// Nguồn đối chiếu: PharmaDesk/tdm.py @ 810388a9ae9c94b461c07373627328ccde6c708e.
// Liều tính bằng mg, thời gian theo giờ, nồng độ thuốc theo mg/L.
// Bộ số liệu mô phỏng chỉ tồn tại trong một lần gọi hàm.

const EPS = 1e-9
const DIV_ZERO = 'Số liệu nhập gây phép chia cho 0 - kiểm tra lại.'
const OUT_OF_RANGE = 'Số liệu nhập quá lớn/nhỏ bất thường - kiểm tra lại.'
const { exp, log, LN2 } = Math

function field(raw, name, low, high, fallback) {
  if (raw == null || raw === '') {
    if (fallback !== undefined) return fallback
    throw new Error(`Thiếu giá trị: ${name}`)
  }
  const str = String(raw).trim().replaceAll(',', '.')
  if (/^[+-]?(?:nan|inf(?:inity)?)$/i.test(str)) throw new Error(`${name} phải là số hữu hạn.`)
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(str))
    throw new Error(`Giá trị không hợp lệ: ${name}`)
  const value = Number(str)
  if (!Number.isFinite(value)) throw new Error(`${name} phải là số hữu hạn.`)
  if (value < low) throw new Error(`${name} phải ≥ ${low}`)
  if (value > high) throw new Error(`${name} phải ≤ ${high}`)
  return value
}

function checked(value) {
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error(OUT_OF_RANGE)
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) checked(item)
  }
  return value
}

// Python round(): làm tròn về chữ số chẵn tại đúng điểm giữa hai giá trị.
function round(value, places) {
  const scaled = value * 2 ** (places + 1)
  if (Number.isSafeInteger(scaled) && Math.abs(scaled % 2) === 1) {
    const factor = 10 ** places
    const floor = Math.floor(value * factor)
    return (floor % 2 === 0 ? floor : floor + 1) / factor
  }
  return Number(value.toFixed(places))
}

function general(value) {
  const n = Number(value.toPrecision(6))
  if (n === 0 || (Math.abs(n) >= 0.0001 && Math.abs(n) < 1e6)) return String(n)
  return n.toExponential().replace(/e([+-])(\d)$/, 'e$10$2')
}

function floorDiv(a, b) {
  return Math.round((a - a % b) / b)
}

function previousDoses(dose, tau, tinf, k) {
  const count = Math.max(8, Math.min(600, Math.ceil(27.6 / (k * tau)) + 1))
  return Array.from({length: count}, (_, i) => [(i - count) * tau, dose, tinf])
}

function followingDoses(start, dose, tau, tinf, count) {
  return Array.from({length: count}, (_, i) => [start + i * tau, dose, tinf])
}

// Với aminoglycosid, luôn dùng mô hình truyền đều (không truyền t12 vào hàm).
function bolus(tinf, t12) {
  return t12 !== undefined && 6 * tinf <= t12
}

function modelName(tinf, t12) {
  return bolus(tinf, t12) ? 'Bolus' : 'Truyền ngắn (short infusion)'
}

// Mỗi phần tử đầu vào là [giờ bắt đầu, liều, thời gian truyền], đã sắp xếp.
function concentration(doses, k, volume, t12) {
  const cl = k * volume
  if (!cl) throw new Error(DIV_ZERO)
  const terms = doses.map(([start, dose, tinf]) => {
    if (bolus(tinf, t12) || tinf <= 0) return [start, 0, 0, dose / volume]
    const scale = dose / (cl * tinf)
    return [start, tinf, scale, scale * (1 - exp(-k * tinf))]
  })
  return (time, inclusive = true) => {
    let total = 0
    for (const [start, duration, scale, peak] of terms) {
      if (time < start || (!inclusive && time === start)) break
      const dt = time - start
      total += duration && dt <= duration
        ? scale * (1 - exp(-k * dt))
        : peak * exp(-k * (dt - duration))
    }
    return total
  }
}

function curve(doses, k, volume, end, t12) {
  const vanco = t12 !== undefined
  const c = concentration(doses, k, volume, t12)
  const count = round(end / 0.1, 0)
  const times = new Set()
  const starts = new Set()
  for (let i = 0; i <= count; i++) times.add(round(i * 0.1, 6))
  for (const [ts, , tinf] of doses) {
    const marker = vanco ? ts : ts + tinf
    if (marker >= 0 && marker <= end) times.add(round(marker, 6))
    if (vanco && Math.abs(round(ts, 6) - ts) < EPS) starts.add(round(ts, 6))
  }
  const points = []
  let index = 0
  for (const t of [...times].sort((a, b) => a - b)) {
    const x = round(t, 3)
    if (vanco) {
      while (index + 1 < doses.length && doses[index + 1][0] <= t + EPS) index++
      if (t + EPS < doses[0][0]) continue
      if (bolus(doses[index][2], t12) && t > 0 && starts.has(t))
        points.push([x, round(c(t, false), 4)])
    }
    points.push([x, round(c(t), 4)])
  }
  return points
}

// AUC tích phân chính xác, gồm cả phần thuốc còn lại từ các liều trước.
function doseAuc(start, end, doses, k, volume, t12) {
  let total = 0
  for (const [ts, dose, tinf] of doses) {
    if (end <= ts || end <= start) continue
    const a = Math.max(start, ts)
    if (tinf <= 0 || bolus(tinf, t12)) {
      total += dose / (volume * k) * (exp(-k * (a - ts)) - exp(-k * (end - ts)))
      continue
    }
    const scale = dose / (k * volume * tinf)
    const during = Math.min(end, ts + tinf)
    if (during > a)
      total += scale * ((during - a) + (exp(-k * (during - ts)) - exp(-k * (a - ts))) / k)
    const after = Math.max(a, ts + tinf)
    if (end > after)
      total += scale * -Math.expm1(-k * tinf) / k * (exp(-k * (after - ts - tinf)) - exp(-k * (end - ts - tinf)))
  }
  return total
}

function windows(doses, k, volume, t12, start, end) {
  const auc = at => at + 24 > end + EPS ? null : doseAuc(at, at + 24, doses, k, volume, t12)
  return {auc0_24: auc(start), auc24_48: auc(start + 24)}
}

function steadyLevels(dose, tau, tinf, k, volume, t12) {
  if (tau <= 0 || tinf < 0 || tinf > tau)
    throw new Error('Thời gian truyền phải nằm trong khoảng cách giữa hai liều.')
  const cl = k * volume
  const factor = 1 - exp(-k * tau)
  if (!cl || !factor) throw new Error(DIV_ZERO)
  const instant = bolus(tinf, t12)
  const peak = instant
    ? dose / (volume * factor)
    : dose * (1 - exp(-k * tinf)) / (cl * tinf * factor)
  const trough = peak * exp(-k * (instant ? tau : tau - tinf))
  return {peak, trough, auc24: dose * 24 / (tau * cl)}
}

function status(value, low, high) {
  return value > high ? 'high' : value < low ? 'low' : 'ok'
}

function vancoStatus({peak, trough, auc24}, maxTrough) {
  return {
    peak: status(peak, -Infinity, 50),
    trough: status(trough, 5, maxTrough),
    auc: status(auc24, 400, 600)
  }
}

// Các ngưỡng hiển thị trên đồ thị độc lập với phân loại trong vancoStatus.
function thresholds(p) {
  return {
    peak: field(p.thr_peak, 'Ngưỡng đỉnh', 1, 200, 40),
    trough: field(p.thr_trough, 'Ngưỡng đáy', 0.1, 100, 15)
  }
}

function infusionTime(dose) {
  return dose <= 1000 ? 1 : dose <= 1500 ? 1.5 : dose <= 2000 ? 2 : dose <= 2500 ? 2.5 : 3
}

function roundDose(dose) {
  return 250 * Math.floor(dose / 250 + 0.5)
}

function interval(t12) {
  if (t12 > 4 && t12 <= 5) return [6, '6 giờ']
  if (t12 <= 8) return [8, '8 – 12 giờ']
  if (t12 <= 12) return [12, '12 – 24 giờ']
  if (t12 <= 24) return [24, '24 – 48 giờ']
  return [48, '≥ 48 giờ']
}

/** Vancomycin khởi đầu, creatinin máu (scr) theo mg/dL. */
export function vanco_empiric(p) {
  const age = field(p.age, 'Tuổi', 1, 120)
  const male = String(p.sex === undefined ? 'M' : p.sex).toUpperCase().startsWith('M')
  const w = field(p.weight, 'Cân nặng thực', 10, 300)
  const h = field(p.height, 'Chiều cao', 100, 230)
  const scr = field(p.scr, 'Creatinin máu (mg/dL)', 0.1, 20)
  const vdkg = field(p.vd_kg, 'Vd (L/kg)', 0.2, 2, 0.7)
  const target = field(p.target_auc, 'AUC24 mục tiêu', 100, 1000, 500)
  const limits = thresholds(p)
  const hours = field(p.hours, 'Số giờ vẽ', 12, 168, 48)

  const ibw = (male ? 50 : 45.5) + 2.3 * (h - 152.4) / 2.54
  const pct_ibw = 100 * w / ibw
  let condition, wt
  if (pct_ibw <= 75) {
    condition = 'Suy kiệt (≤75% IBW)'
    wt = 1.13 * w
  } else if (pct_ibw < 100) {
    condition = 'Thiếu cân (75–100% IBW)'
    wt = w
  } else if (pct_ibw > 120) {
    condition = 'Béo phì (>120% IBW)'
    wt = ibw + 0.4 * (w - ibw)
  } else {
    condition = 'Bình thường (100–120% IBW)'
    wt = ibw
  }
  const crcl = (140 - age) * wt / (72 * scr) * (male ? 1 : 0.85)
  const vd = vdkg * w
  const cl = (crcl * 0.689 + 3.66) * 0.06
  const k = cl / vd
  const t12 = LN2 / k
  const [tau, tau_text] = interval(t12)
  const md = roundDose(target * cl * tau / 24)
  if (md <= 0) throw new Error('Liều duy trì tính ra bằng 0 - kiểm tra lại số liệu.')
  const mdTime = infusionTime(md)
  const ld = Math.min(roundDose(vd * steadyLevels(md, tau, mdTime, k, vd, t12).peak), 3000)

  function regimen(ld, md, tau) {
    const ld_tinf = ld ? infusionTime(ld) : 0
    const md_tinf = infusionTime(md)
    const levels = steadyLevels(md, tau, md_tinf, k, vd, t12)
    const doses = ld ? [[0, ld, ld_tinf]] : []
    for (let t = ld ? tau : 0; t <= hours + EPS; t += tau) doses.push([t, md, md_tinf])
    return {
      ld, ld_kg: ld / w, ld_tinf, md, md_kg: md / w, md_tinf, tau,
      peak: levels.peak, trough: levels.trough, auc_ss: levels.auc24,
      ...windows(doses, k, vd, t12, 0, doses[doses.length - 1][0] + tau),
      rate_ld: ld ? ld / ld_tinf : 0, rate_md: md / md_tinf,
      status: vancoStatus(levels, 15), curve: curve(doses, k, vd, hours, t12)
    }
  }

  const result = {
    patient: {
      ibw, pct_ibw, condition, dosing_weight: wt, crcl, vd, cl, k, t12, tau_text,
      model: modelName(mdTime, t12)
    },
    with_ld: regimen(ld, md, tau), without_ld: regimen(0, md, tau),
    thresholds: limits, hours, warnings: []
  }
  const manualLd = field(p.man_ld, 'Liều nạp thủ công', 0, 5000, 0)
  const manualMd = field(p.man_md, 'Liều duy trì thủ công', 0, 5000, 0)
  const manualTau = field(p.man_tau, 'Khoảng cách liều thủ công', 1, 72, 12)
  if (manualMd > 0) result.manual = regimen(manualLd, manualMd, manualTau)
  for (const [key, name] of [['with_ld', 'có liều nạp'], ['without_ld', 'không liều nạp']]) {
    const rate = result[key].rate_md
    if (rate > 1000)
      result.warnings.push(`Phác đồ ${name}: tốc độ truyền duy trì ${round(rate, 0)} mg/h > 1000 mg/h.`)
  }
  if (ld >= 3000) result.warnings.push('Liều nạp đã bị giới hạn ở 3000 mg.')
  if (crcl > 130)
    result.warnings.push('CrCl rất cao (>130 mL/phút): công thức dân số có thể ước lượng kém - nên đo nồng độ sớm.')
  return checked(result)
}

/** Vancomycin, t1 và t2 tính từ khi kết thúc truyền liều cuối. */
export function vanco_two(p) {
  const steady = String(p.steady === undefined ? 'Y' : p.steady).toUpperCase().startsWith('Y')
  const nd = steady ? 1 : Math.trunc(field(p.ndose, 'Số liều đã dùng', 1, 2, 1))
  const firstDose = field(p.dose1, 'Liều (mg)', 1, 10000)
  const firstTime = field(p.tinf1, 'Thời gian truyền (h)', 0.1, 24)
  const tau = field(p.tau, 'Khoảng cách liều (h)', 1, 96)
  const weight = field(p.weight, 'Cân nặng (kg)', 10, 300)
  const t1 = field(p.t1, 'Thời điểm lấy mẫu 1 (h)', 0, 200)
  const t2 = field(p.t2, 'Thời điểm lấy mẫu 2 (h)', 0, 200)
  const c1 = field(p.c1, 'Nồng độ 1 (mg/L)', 0.1, 500)
  const c2 = field(p.c2, 'Nồng độ 2 (mg/L)', 0.05, 500)
  const limits = thresholds(p)
  if (t2 <= t1) throw new Error('Mẫu 2 phải lấy sau mẫu 1.')
  if (c2 >= c1)
    throw new Error('Nồng độ mẫu 2 phải thấp hơn mẫu 1 (cùng trong pha thải trừ) để tính hằng số thải trừ.')
  const k = checked(log(c1 / c2) / (t2 - t1))
  if (!k) throw new Error(DIV_ZERO)
  const t12 = LN2 / k

  const history = [[0, firstDose, firstTime]]
  if (!steady && nd === 2) {
    history.push([
      tau,
      field(p.dose2, 'Liều thứ 2 (mg)', 1, 10000),
      field(p.tinf2, 'Thời gian truyền liều 2 (h)', 0.1, 24)
    ])
  }
  const [lastStart, dose, tinf] = history[history.length - 1]
  const previous = steady ? previousDoses(firstDose, tau, firstTime, k) : []
  const sample1 = lastStart + tinf + t1
  const sample2 = lastStart + tinf + t2
  const late = sample2 >= lastStart + tau - EPS
  if (late && p.intervening_dose !== 'held') {
    if (p.intervening_dose === 'given')
      throw new Error('Đã dùng thêm liều trước mẫu 2. Hãy chọn hai mẫu cùng pha thải trừ sau cùng một liều.')
    throw new Error('Mẫu 2 ở hoặc sau giờ liều kế tiếp. Hãy xác nhận có dùng thêm liều trước mẫu 2 hay không.')
  }
  const hours = Math.max(48, sample2 + tau)
  const plan = [...history]
  for (let j = 1; j <= Math.ceil((hours - lastStart) / tau); j++) {
    const ts = lastStart + j * tau
    if (!late || ts > sample2 + EPS) plan.push([ts, dose, tinf])
  }
  const known = previous.concat(history)
  const vd = checked(concentration(known, k, 1, t12)(sample2) / c2)
  if (!vd) throw new Error(DIV_ZERO)
  const cl = k * vd
  const pred_c1 = concentration(known, k, vd, t12)(sample1)
  const levels = steadyLevels(dose, tau, tinf, k, vd, t12)
  const current = previous.concat(plan).filter(([ts]) => ts <= hours + EPS)
  const result = {
    pk: {
      k, t12, cl, cl_ml: cl / 0.06, vd, vd_kg: vd / weight, model: modelName(tinf, t12), pred_c1,
      state: steady ? 'Đã đạt trạng thái ổn định' : `Chưa ổn định (${nd} liều đã dùng)`
    },
    current: {
      dose, tinf, tau, dose_kg: dose / weight, ...levels,
      ...(steady ? {auc0_24: null, auc24_48: null} : windows(current, k, vd, t12, 0, hours + tau)),
      rate: dose / tinf, status: vancoStatus(levels, 20), curve: curve(current, k, vd, hours, t12)
    },
    samples: [[sample1, c1], [sample2, c2]], thresholds: limits, hours, warnings: []
  }

  const newDose = field(p.man_dose, 'Liều điều chỉnh', 0, 10000, 0)
  if (newDose > 0) {
    const newTinf = field(p.man_tinf, 'TG truyền điều chỉnh', 0.1, 24, tinf)
    const newTau = field(p.man_tau, 'Khoảng cách liều điều chỉnh', 1, 96, tau)
    const next = lastStart + Math.ceil((sample2 - lastStart + EPS) / tau) * tau
    const held = p.man_gap != null && p.man_gap !== ''
    const gap = held ? field(p.man_gap, 'Thời gian từ liều cuối đến liều mới', 0, 336) : 0
    const start = held ? lastStart + gap : next
    if (held && start < sample2 - EPS) {
      const earliest = round(sample2 - lastStart, 1).toFixed(1)
      throw new Error(`Liều mới phải bắt đầu sau thời điểm lấy mẫu 2: tối thiểu ${earliest} giờ sau liều cuối (đang nhập ${general(gap)} giờ).`)
    }
    const past = known.filter(([ts]) => ts < start)
    const continued = held ? [] : plan.filter(([ts]) => ts > lastStart && ts < next - EPS)
    const revised = followingDoses(start, newDose, newTau, newTinf, floorDiv(120, newTau) + 2)
    const horizon = start + Math.min(4 * newTau, 96)
    const all = past.concat(continued, revised).filter(([ts]) => ts <= horizon + EPS)
    const updated = steadyLevels(newDose, newTau, newTinf, k, vd, t12)
    const c = concentration(all, k, vd, t12)
    result.revised = {
      dose: newDose, tinf: newTinf, tau: newTau, gap, held, start, hold_from: held ? lastStart + tinf : next,
      dose_kg: newDose / weight, ...updated,
      ...windows(all, k, vd, t12, start, horizon + newTau),
      rate: newDose / newTinf,
      first_peak: c(start + (bolus(newTinf, t12) ? 0 : newTinf)),
      first_trough: c(start + newTau, false),
      status: vancoStatus(updated, 20), curve: curve(all, k, vd, horizon, t12), hours: horizon
    }
    if (newDose / newTinf > 1000)
      result.warnings.push(`Liều điều chỉnh: tốc độ truyền ${round(newDose / newTinf, 0)} mg/h > 1000 mg/h.`)
  }
  if (dose / tinf > 1000)
    result.warnings.push(`Liều hiện tại: tốc độ truyền ${round(dose / tinf, 0)} mg/h > 1000 mg/h.`)
  if (late)
    result.warnings.push('Đã xác nhận chưa dùng thêm liều trước mẫu 2. Đường dự đoán tiếp tục theo lịch từ mốc kế tiếp sau mẫu.')
  if (Math.abs(pred_c1 - c1) / c1 > 0.10)
    result.warnings.push(`Nồng độ mẫu 1 mô hình dự đoán ${round(pred_c1, 1).toFixed(1)} mg/L lệch >10% so với đo ${general(c1)} mg/L: kiểm tra thời điểm lấy mẫu / ghi chép liều.`)
  return checked(result)
}

const DRUGS = {
  gentamicin: {doses: [80, 120, 240, 320], cmax: 20, cmin: 1, mic: 1},
  amikacin: {doses: [250, 500, 750, 1000], cmax: 60, cmin: 2, mic: 2}
}

function amgSteadyCurve(dose, tau, tinf, hours, ke, vd) {
  const past = previousDoses(dose, tau, tinf, ke)
  const future = followingDoses(0, dose, tau, tinf, floorDiv(hours, tau) + 1)
  return curve(past.concat(future), ke, vd, hours)
}

function amgLevels(dose, tau, tinf, ke, vd) {
  if (tinf <= 0 || tinf > tau)
    throw new Error('Thời gian truyền phải lớn hơn 0 và không vượt khoảng cách liều.')
  const cmax = (dose / tinf) / (vd * ke) * (1 - exp(-ke * tinf)) / (1 - exp(-ke * tau))
  return {cmax, cmin: cmax * exp(-ke * (tau - tinf))}
}

function timeAboveMic(cmax, mic, ke) {
  return cmax > mic ? (log(cmax) - log(mic)) / ke : 0
}

function closest(value, options) {
  return options.reduce((best, n) => Math.abs(value / n - 1) < Math.abs(value / best - 1) ? n : best)
}

/** Aminoglycosid khởi đầu, creatinin máu (scr) theo µmol/L. */
export function amg_start(p) {
  const age = field(p.age, 'Tuổi', 1, 120)
  const weight = field(p.weight, 'Cân nặng thực', 10, 300)
  const height = field(p.height, 'Chiều cao', 100, 230)
  const scr = field(p.scr, 'Creatinin máu (µmol/L)', 10, 2000)
  const female = ['1', 'F', 'f', 'Nu', 'Nữ'].includes(String(p.sex))
  const dose = field(p.dose, 'Liều thực tế đã dùng', 1, 5000)
  const tau = field(p.tau, 'Khoảng cách liều thực tế', 1, 96)
  const tinf = field(p.tinf, 'Thời gian truyền', 0.1, 6, 0.5)
  const hours = field(p.hours, 'Số giờ vẽ', 12, 168, 72)

  const bmi = weight / (height / 100) ** 2
  const ibw = (female ? 45.5 : 50) + 0.9 * (height - 152)
  const adw = ibw + 0.4 * (weight - ibw)
  const ratio = weight / ibw
  const weight_used = ratio > 1.2 ? adw : ratio >= 0.9 ? weight : ratio > 0.75 ? ibw : weight * 1.13
  const vd = 0.26 * (bmi < 30 ? weight_used : adw)
  const crcl = (140 - age) * weight_used * (female ? 1.04 : 1.23) / scr
  const cl = crcl * 60 / 1000
  const ke = cl / vd
  const t12 = 0.693 / ke
  const result = {
    patient: {bmi, ibw, adw, weight_used, vd, crcl, cl, ke, t12},
    drugs: {}, hours,
    actual: {
      dose, tau, tinf, ...amgLevels(dose, tau, tinf, ke, vd),
      curve: amgSteadyCurve(dose, tau, tinf, hours, ke, vd)
    },
    warnings: []
  }
  for (const [name, defaults] of Object.entries(DRUGS)) {
    const cmax_t = field(p[`${name}_cmax`], `Cmax mục tiêu ${name}`, 0.5, 500, defaults.cmax)
    const cmin_t = field(p[`${name}_cmin`], `Cmin mục tiêu ${name}`, 0.01, 100, defaults.cmin)
    const mic = field(p[`${name}_mic`], `MIC ${name}`, 0.01, 64, defaults.mic)
    if (cmin_t >= cmax_t) throw new Error(`${name}: Cmin mục tiêu phải nhỏ hơn Cmax mục tiêu.`)
    const tau_est = tinf + (log(cmax_t) - log(cmin_t)) / ke
    const tau = closest(tau_est, [8, 12, 24, 48])
    const dose_est = cmax_t * vd * ke * tinf * (1 - exp(-ke * tau)) / (1 - exp(-ke * tinf))
    const dose = closest(dose_est, defaults.doses)
    const {cmax, cmin} = amgLevels(dose, tau, tinf, ke, vd)
    const auc24 = dose / cl * 24 / tau
    const tmic = timeAboveMic(cmax, mic, ke)
    result.drugs[name] = {
      cmax_t, cmin_t, mic, tau_est, tau, dose_est, dose, cmax, cmin, auc24,
      auc_mic: auc24 / mic, cmax_mic: cmax / mic, tmic, dfp: tau - tinf - tmic,
      curve: amgSteadyCurve(dose, tau, tinf, hours, ke, vd)
    }
  }
  if (crcl < 30)
    result.warnings.push('CrCl < 30 mL/phút: thải trừ aminoglycosid giảm nhiều - nên kiểm tra nồng độ sớm.')
  return checked(result)
}

/** Aminoglycosid, t1 và t2 tính từ lúc bắt đầu truyền. */
export function amg_two(p) {
  const mode = (p.mode === undefined || p.mode === 'once') ? 'once' : 'trad'
  const dose = field(p.dose, 'Liều thực tế (mg)', 1, 5000)
  const tau = field(p.tau, 'Khoảng cách liều thực tế (h)', 1, 96)
  const tinf = field(p.tinf, 'Thời gian truyền (h)', 0.1, 6, 0.5)
  const t1 = field(p.t1, 'Thời điểm lấy mẫu 1 (h, từ lúc bắt đầu truyền)', 0, 200)
  const t2 = field(p.t2, 'Thời điểm lấy mẫu 2 (h, từ lúc bắt đầu truyền)', 0, 200)
  const c1 = field(p.c1, 'Nồng độ 1 (mg/L)', 0.05, 500)
  const c2 = field(p.c2, 'Nồng độ 2 (mg/L)', 0.01, 500)
  const mics = {
    gentamicin: field(p.mic_gentamicin, 'MIC gentamicin', 0.01, 64, 1),
    amikacin: field(p.mic_amikacin, 'MIC amikacin', 0.01, 64, 2)
  }
  const newDose = field(p.new_dose, 'Liều mới (mg)', 1, 5000, dose)
  const newTau = field(p.new_tau, 'Khoảng cách liều mới (h)', 1, 96, tau)
  const newTinf = field(p.new_tinf, 'Thời gian truyền mới (h)', 0.1, 6, tinf)
  if (t2 <= t1) throw new Error('Mẫu 2 phải lấy sau mẫu 1.')
  if (c2 >= c1) throw new Error('Nồng độ mẫu 2 phải thấp hơn mẫu 1.')
  if (t1 < tinf)
    throw new Error('Mẫu 1 phải lấy sau khi kết thúc truyền (thời điểm mẫu 1 ≥ thời gian truyền).')

  const ke = checked((log(c1) - log(c2)) / (t2 - t1))
  if (!ke) throw new Error(DIV_ZERO)
  const t12 = 0.693 / ke
  const cmax = checked(c1 * exp(ke * (t1 - tinf)))
  const cmin = checked(cmax * exp(-ke * (tau - tinf)))
  const vd = mode === 'once'
    ? dose * (1 - exp(-ke * tinf)) / (tinf * cmax * ke)
    : dose * (1 - exp(-ke * tinf)) / (tinf * ke * cmax * (1 - exp(-ke * tau)))
  const cl = checked(vd * ke)
  if (!cl) throw new Error(DIV_ZERO)

  function times(peak, spacing, duration) {
    const tmic = {}, dfp = {}
    for (const [name, mic] of Object.entries(mics)) {
      tmic[name] = timeAboveMic(peak, mic, ke)
      dfp[name] = spacing - duration - tmic[name]
    }
    return {tmic, dfp}
  }

  const current = {dose, tau, tinf, cmax, cmin, auc24: dose / cl * 24 / tau}
  if (mode === 'once') {
    const hours = Math.max(tau * 2, t2 + 4)
    const doses = followingDoses(0, dose, tau, tinf, floorDiv(hours, tau) + 1)
    Object.assign(current, {hours, curve: curve(doses, ke, vd, hours), ...times(cmax, tau, tinf)})
  } else {
    current.hours = tau * 3
    current.curve = amgSteadyCurve(dose, tau, tinf, current.hours, ke, vd)
  }

  const next = amgLevels(newDose, newTau, newTinf, ke, vd)
  const auc24 = newDose / cl * 24 / newTau
  const hours = newTau * 3
  const result = {
    mode, pk: {ke, t12, cmax, cmin, vd, cl}, samples: [[t1, c1], [t2, c2]], mics, warnings: [],
    current,
    new: {
      dose: newDose, tau: newTau, tinf: newTinf, ...next, auc24,
      auc_mic: {gentamicin: auc24 / mics.gentamicin, amikacin: auc24 / mics.amikacin},
      cmax_mic: {gentamicin: next.cmax / mics.gentamicin, amikacin: next.cmax / mics.amikacin},
      ...times(next.cmax, newTau, newTinf), hours,
      curve: amgSteadyCurve(newDose, newTau, newTinf, hours, ke, vd)
    }
  }
  if (mode === 'trad') {
    const cmax_t = field(p.cmax_t, 'Cmax mục tiêu', 0.5, 500, 3)
    const cmin_t = field(p.cmin_t, 'Cmin mục tiêu', 0.01, 100, 1)
    if (cmin_t >= cmax_t) throw new Error('Cmin mục tiêu phải nhỏ hơn Cmax mục tiêu.')
    const tau_est = tinf + log(cmax_t / cmin_t) / ke
    const dose_est = cmax_t * vd * ke * tinf * (1 - exp(-ke * tau_est)) / (1 - exp(-ke * tinf))
    result.target = {cmax_t, cmin_t, tau_est, dose_est}
  }
  if (cmax <= 0 || vd <= 0) result.warnings.push('Kết quả bất thường - kiểm tra lại dữ liệu nhập.')
  if (t1 < tinf + 0.5 && mode === 'once')
    result.warnings.push('Mẫu 1 nên lấy ≥ 30 phút sau khi kết thúc truyền (pha phân bố).')
  return checked(result)
}
