// Synthetic cases, expected values from PharmaDesk/tdm.py @ 810388a9.
// To compare every result field with the Python source, run tdm-parity.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { vanco_empiric, vanco_two, amg_start, amg_two } from '../src/tdm-engine.js'

function near(actual, expected) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`)
}

const baseline = {age: 58, sex: 'M', weight: 65, height: 168, scr: '1,1'}
const van = {dose1: 1000, tinf1: 2, tau: 12, weight: 70, t1: 2, c1: 30, t2: 9.9, c2: 15}
const amg = {dose: 240, tau: 24, t1: 1, c1: 15, t2: 8, c2: 2}

test('Vancomycin khởi đầu • tích phân AUC khi có, không có và tùy chỉnh liều nạp', () => {
  const r = vanco_empiric({...baseline, man_ld: 1750, man_md: 1250, man_tau: 12.25})
  near(r.patient.crcl, 66.39306450330072)
  near(r.with_ld.auc0_24, 537.3069454407703)
  near(r.without_ld.auc0_24, 337.2720371076938)
  near(r.manual.auc24_48, 808.9772630562591)
  assert.equal(r.manual.status.auc, 'high')
  assert.equal(r.with_ld.curve.filter(([t]) => t === 12).length, 2)
})

test('Vancomycin hai mẫu • mốc sau kết thúc truyền, tính cả lượng thuốc còn lại', () => {
  const r = vanco_two({...van, steady: 'N', ndose: 2, dose2: 750, tinf2: 1,
    man_dose: 500, man_tau: 8, man_gap: 12.5})
  assert.deepEqual(r.samples, [[15, 30], [22.9, 15]])
  near(r.pk.vd, 28.98589471341354)
  near(r.current.auc24, 589.8019158478102)
  near(r.revised.first_peak, 30.285133283860347)
  near(r.revised.auc0_24, 550.607767697536)
  assert.equal(r.revised.auc24_48, null)
})

test('Vancomycin hai mẫu • xác nhận liều xen giữa khi mẫu 2 trùng giờ liều kế', () => {
  const late = {...van, t2: 10}
  assert.throws(() => vanco_two(late), /Hãy xác nhận/)
  assert.throws(() => vanco_two({...late, intervening_dose: 'given'}), /Đã dùng thêm liều/)
  const r = vanco_two({...late, intervening_dose: 'held'})
  assert.match(r.warnings.join(' '), /chưa dùng thêm liều/)
})

test('Aminoglycosid khởi đầu • CrCl theo µmol/L và chỉ số cho từng thuốc', () => {
  const r = amg_start({age: 52, weight: 63, height: 168, scr: 88, dose: 240, tau: 24})
  near(r.patient.crcl, 77.49)
  near(r.actual.cmax, 13.674819911656607)
  near(r.drugs.gentamicin.cmin, 0.720102152912237)
  near(r.drugs.amikacin.auc_mic, 215.08151589452402)
})

test('Aminoglycosid hai mẫu • mốc bắt đầu truyền và cả hai chế độ liều', () => {
  const r = amg_two(amg)
  assert.deepEqual(r.samples, [[1, 15], [8, 2]])
  near(r.pk.vd, 12.904410689140748)
  near(r.new.auc_mic.amikacin, 32.30628067746734)
  const trad = amg_two({...amg, dose: 80, tau: 12, c1: 5, c2: 1.4, mode: 'trad'})
  near(trad.pk.vd, 15.740195510532766)
  near(trad.target.dose_est, 34.3644666684539)
})

test('Từ chối dữ liệu không hữu hạn, mẫu sai thứ tự và tràn số', () => {
  assert.throws(() => vanco_empiric({...baseline, thr_peak: 'NaN'}), /số hữu hạn/)
  assert.throws(() => amg_two({...amg, t1: 0.2}), /kết thúc truyền/)
  assert.throws(() => amg_two({...amg, t2: 1}), /sau mẫu 1/)
  assert.throws(() => amg_two({...amg, t1: 10, t2: 10.001}), /quá lớn/)
})
