// Synthetic examples. The TDM regression inputs are from PharmaDesk
// tests/test_regressions.py @ 810388a9. Test the form adapter, including units.
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculate, convertUnit, crcl, defaults, example, fmt, isInitial, isVanco,
  lateSample, mg, micro, num
} from '../src/calculations.js'

const near = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`)
const adult = {age: '65', weight: '70', sex: 'M', unit: micro, scr: '88,4', weightType: 'real'}
const initial = {...defaults('v-emp'), sex: 'M', age: 60, weight: 70, height: 170, scr: 1}
const two = {...defaults('v-2'), dose1: 1000, tinf1: 2, tau: 12, weight: 70, t1: 2, c1: 30, c2: 15}

test('Nhập số thập phân và hiển thị theo tiếng Việt', () => {
  for (const input of [' 0.75 ', ',75', '0,75', 0.75]) assert.equal(num(input), 0.75)
  for (const input of ['', null, '1,2,3', '1.000,5', '-1', '2e2', '30 kg', 'Infinity', NaN])
    assert.ok(Number.isNaN(num(input)), String(input))
  assert.equal(fmt(1234.567, 2), '1234,57')
  for (const value of [null, NaN, Infinity]) assert.equal(fmt(value), '—')
})

test('Đổi đơn vị creatinin theo hệ số 88,4, không tự gán số cho ô trống', () => {
  assert.equal(convertUnit('88,4', micro, mg), '1')
  assert.equal(convertUnit('1,25', mg, micro), '110,5')
  assert.equal(convertUnit('1.25', mg, mg), '1.25')
  assert.equal(convertUnit('', mg, micro), '')
  assert.equal(convertUnit('abc', mg, micro), '')
  for (const n of [8.84, 22.1, 88.4, 95, 161.3, 2210])
    near(num(convertUnit(convertUnit(n, micro, mg), mg, micro)), n, 1e-6)
})

test('CrCl Cockcroft–Gault theo cân nặng thực, hệ số riêng cho từng đơn vị và giới tính', () => {
  const r = crcl(adult)
  near(r.value, 73.04864253393664)
  assert.equal(r.scr, 1)
  assert.equal(r.ibw, null)
  assert.equal(r.kind, 'TBW')
  assert.equal(r.wt, 70)
  assert.equal(r.k, 1.23)
  const female = crcl({...adult, sex:'F'})
  near(female.value, 61.764705882352935)
  assert.equal(female.k, 1.04)
  near(crcl({...adult, scr: 176.8}).value, r.value / 2)
  // The SI coefficients printed in §2.2 are rounded. Do not infer them from mg/dL.
  const metric = {...adult, unit:mg, scr:'1.0', height:'bỏ qua'}
  near(calculate('crcl', metric).value, 72.91666666666667)
  assert.equal(crcl(metric).k, 1)
  near(crcl({...metric, sex:'F'}).value, 61.97916666666667)
  assert.equal(crcl({...metric, sex:'F'}).k, 0.85)
})

test('CrCl theo cân nặng Devine 0,91 kg/cm và hiệu chỉnh 40% chênh lệch', () => {
  const p = {...adult, age:68, unit:mg, scr:1, height:'177,8', weight:100, weightType:'ideal'}
  const ideal = crcl(p)
  near(ideal.ibw, 73.114)
  near(ideal.wt, 73.114)
  near(ideal.value, 73.114)
  assert.deepEqual(crcl({...p, weight:''}), ideal)
  assert.deepEqual(crcl({...p, weight:'bỏ qua'}), ideal)
  const adjusted = crcl({...p, weightType:'adjusted'})
  near(adjusted.ibw, 73.114)
  near(adjusted.wt, 83.8684)
  near(adjusted.value, 83.8684)
  const female = crcl({...p, sex:'F', weightType:'adjusted'})
  near(female.ibw, 68.614)
  near(female.wt, 81.1684)
  near(female.value, 68.99314)
})

test('CrCl mặc định theo BMI khớp mục 2.2, vẫn có thể chủ động đổi cân nặng', () => {
  assert.equal(defaults('crcl').weightType, 'auto')
  const p = example('crcl')
  const r = calculate('crcl', p)
  assert.equal(r.kind, 'AdjBW')
  near(r.ibw, 61.466)
  near(r.wt, 68.8796)
  near(r.value, 54.6663492063492)
  near(crcl({...p, weightType:'real'}).value, 63.49206349206349)
  near(crcl({...p, sex:'F'}).value, 44.64496825396825)
  near(crcl({...p, unit:micro, scr:124}).value, 80*68.8796*1.23/124)
  near(crcl({...p, unit:micro, scr:124, sex:'F'}).value, 80*66.1796*1.04/124)
  for(const [weight,kind] of [[44.44624,'TBW'],[44.44625,'IBW'],[60.06249,'IBW'],[60.0625,'AdjBW']])
    assert.equal(crcl({...p, height:155, weight}).kind, kind)
  assert.match(crcl({...p, height:155, weight:'96,1'}).warnings.join(' '), /LBW/)
  assert.match(crcl({...p, height:'152,39'}).warnings.join(' '), /152,4/)
  assert.throws(()=>crcl({...p, height:''}), /chiều cao/)
})

test('CrCl từ chối thiếu thông tin, đơn vị sai và giá trị ngoài giới hạn', () => {
  for (const bad of [
    {sex: ''}, {sex: 'unknown'}, {age: 17}, {age: 20.5}, {age: 121},
    {weight: ' '}, {weight: 9}, {weight: 301}, {unit: 'mg/L'}, {scr: 0},
    {scr: '8,83'}, {scr: 2211}, {scr: 'Infinity'}, {unit: mg, scr: 25.1},
    {weightType: 'other'}, {weightType: 'toString'}, {weightType: 'ideal'}, {weightType: 'adjusted', height: 231},
    {weightType: 'ideal', sex: 'F', height: 100},
  ]) assert.throws(() => crcl({...adult, ...bad}), Error, JSON.stringify(bad))
  for (const edge of [{age: 18, scr: '8,84'}, {age: 120, scr: 2210}, {unit: mg, scr: 0.1}])
    assert.ok(crcl({...adult, ...edge}).value > 0)
})

test('Ví dụ tám tổ hợp thuốc, chế độ TDM chạy được và giữ nguyên dữ liệu nhập', () => {
  for (const key of ['v-emp', 'v-2', 'a-start', 'a-once', 'a-trad']) {
    assert.equal(isVanco(key), ['v-emp', 'v-2'].includes(key))
    assert.equal(isInitial(key), ['v-emp', 'a-start'].includes(key))
    for (const drug of isVanco(key) ? ['vanco'] : ['gentamicin', 'amikacin']) {
      const p = Object.freeze(example(key, drug))
      assert.equal(p.tdrug, drug)
      const r = calculate(key, p)
      assert.ok(Array.isArray(r.warnings))
      const line = (r.with_ld || r.actual || r.current).curve
      assert.ok(line.length > 2 && line.every(([t, c]) => Number.isFinite(t) && Number.isFinite(c)))
      if (isInitial(key)) assert.ok(r.patient.crcl > 0)
      else assert.equal(r.samples.length, 2)
      if (key === 'a-start') assert.ok(r.drugs[drug].cmax > 0)
      if (key === 'a-once' || key === 'a-trad') {
        assert.equal(r.mode, key.slice(2))
        near(r.new.auc_mic[drug], r.new.auc24 / p['mic_' + drug])
        if (key === 'a-trad') assert.equal(r.target.cmax_t, p.cmax_t)
      }
    }
  }
})

test('Biểu mẫu khởi đầu chưa có dữ liệu không tự tạo kết quả', () => {
  for (const key of ['crcl', 'v-emp', 'v-2', 'a-start', 'a-once', 'a-trad'])
    assert.throws(() => calculate(key, defaults(key)))
  assert.throws(() => calculate('colistin', {}), /Chưa có công thức/)
})

test('TDM khởi đầu kiểm tra tuổi, giới tính, chiều cao và tự đổi đúng đơn vị cho từng mô hình', () => {
  for (const [key, drug] of [['v-emp', 'vanco'], ['a-start', 'gentamicin']]) {
    const p = example(key, drug)
    assert.equal(p.unit, key === 'v-emp' ? mg : micro)
    const a = calculate(key, {...p, unit: micro, scr: '110,5'})
    const b = calculate(key, {...p, unit: mg, scr: '1.25'})
    assert.deepEqual(a.patient, b.patient)
    for (const bad of [{age: 17}, {sex: ''}, {height: 99}, {unit: 'mg/L'}, {scr: 0}])
      assert.throws(() => calculate(key, {...p, ...bad}))
    const short = calculate(key, {...p, height: 150})
    assert.match(short.warnings.join(' '), /152,4/)
  }
})

test('Vancomycin • ca gốc 18 đối chiếu AUC từng ngày với đường nồng độ', () => {
  // Trapezoids from the rendered series (0.1 h grid, concentrations rounded to 4 decimals).
  // Consecutive points at the same time mark a bolus and contribute zero area.
  function integrate(points, start) {
    let total = 0
    for (let i = 1; i < points.length; i++) {
      const [t0, c0] = points[i - 1], [t1, c1] = points[i]
      if (t0 >= start && t1 <= start + 24) total += (t1 - t0) * (c0 + c1) / 2
    }
    return total
  }
  for (const scr of [0.5, 1, 4]) {
    const r = calculate('v-emp', {...initial, scr, manual: true, man_ld: 3000, man_md: 500, man_tau: 12})
    for (const regimen of [r.with_ld, r.without_ld, r.manual]) {
      near(regimen.auc0_24, integrate(regimen.curve, 0), 0.003)
      near(regimen.auc24_48, integrate(regimen.curve, 24), 0.003)
    }
    if (scr === 4) {
      assert.equal(r.with_ld.tau, 48)
      assert.ok(r.with_ld.auc0_24 > r.with_ld.auc24_48)
    }
  }
})

test('Vancomycin khởi đầu • ca gốc 19 và 20 kiểm tra NaN, AUC 0–24 và 24–48 giờ', () => {
  assert.throws(() => calculate('v-emp', {...initial, thr_peak: 'NaN'}))
  assert.throws(() => calculate('v-emp', {...initial, thr_peak: 15, thr_trough: 15}))
  const r = calculate('v-emp', initial)
  near(r.with_ld.auc0_24, 433.0977404079262)
  near(r.without_ld.auc24_48, 430.9664266069848)
})

test('Vancomycin • ca gốc lấy mẫu muộn cần xác nhận lịch sử liều', () => {
  for (const steady of ['Y', 'N']) {
    for (const t2 of [10, 11]) {
      const p = {...two, steady, t2}
      assert.equal(lateSample(p), true)
      assert.throws(() => calculate('v-2', {...p, intervening_dose: ''}), /xác nhận/)
      assert.throws(() => calculate('v-2', {...p, intervening_dose: 'given'}), /Đã dùng thêm liều/)
      const held = calculate('v-2', {...p, intervening_dose: 'held'})
      assert.match(held.warnings.join(' '), /chưa dùng thêm liều/)
    }
  }
  const onTime = {...two, t2: '9,9'}
  assert.equal(lateSample(onTime), false)
  assert.deepEqual(calculate('v-2', onTime).samples, [[4, 30], [11.9, 15]])
})

test('Vancomycin • hai liều chưa ổn định dùng thời gian truyền liều thứ hai', () => {
  const p = {...two, steady: 'N', ndose: '2', dose2: 750, tinf2: 1, t2: 10}
  assert.equal(lateSample(p), false)
  assert.equal(lateSample({...p, t2: 11}), true)
  assert.deepEqual(calculate('v-2', p).samples, [[15, 30], [23, 15]])
  assert.throws(() => calculate('v-2', {...p, tinf1: 13}), /khoảng cách/)
  assert.throws(() => calculate('v-2', {...p, tinf2: 13}), /khoảng cách/)
})

test('Phác đồ thủ công chỉ tác động khi bật tùy chọn và có liều điều chỉnh', () => {
  const manual = {...initial, man_ld: 4500, man_md: 3500, man_tau: 12}
  assert.equal(calculate('v-emp', {...manual, manual: false}).manual, undefined)
  assert.throws(() => calculate('v-emp', {...initial, manual: true}))
  const v = calculate('v-emp', {...manual, manual: true})
  assert.equal(v.manual.md, 3500)
  assert.equal(v.warnings.filter(s => s.includes('1000 mg/giờ')).length, 1)
  const vp = example('v-2', 'vanco')
  assert.equal(calculate('v-2', {...vp, manual: false}).revised, undefined)
  assert.throws(() => calculate('v-2', {...vp, manual: true, man_dose: ''}))
  const ap = example('a-once', 'amikacin')
  assert.equal(calculate('a-once', {...ap, manual: false}).new.dose, ap.dose)
  assert.throws(() => calculate('a-once', {...ap, manual: true, new_dose: ''}))
})

test('Aminoglycosid • kiểm tra khoảng truyền và thời điểm lấy mẫu trong cùng khoảng liều', () => {
  for (const key of ['a-once', 'a-trad']) {
    const p = example(key, 'gentamicin')
    assert.throws(() => calculate(key, {...p, t2: p.tau + 1}), /cùng khoảng liều/)
    assert.throws(() => calculate(key, {...p, t1: 0.1}), /kết thúc truyền/)
    assert.throws(() => calculate(key, {...p, tinf: 2, tau: 1}), /khoảng cách/)
    assert.throws(() => calculate(key, {...p, c2: p.c1}), /thấp hơn/)
  }
})

test('Không sử dụng dữ liệu ở các phần đã tắt', () => {
  const p=example('v-2','vanco')
  const r=calculate('v-2',{...p,manual:false,man_dose:'abc',tinf2:'lỗi',dose2:'?'})
  assert.equal(r.revised,undefined)
  assert.equal(lateSample({...p,steady:'N',ndose:2,tinf2:3}),true)
  assert.throws(()=>calculate('v-emp',{...initial,manual:true,man_tau:1,man_md:500,man_ld:2500}),/liều nạp/)
})

test('Không tự gán lại mục tiêu sau khi xóa',()=>{
  assert.throws(()=>calculate('v-emp',{...initial,target_auc:''}),/AUC/)
  assert.throws(()=>calculate('a-start',{...example('a-start','amikacin'),amikacin_mic:''}),/MIC/)
  assert.throws(()=>calculate('a-trad',{...example('a-trad','amikacin'),cmax_t:''}),/Cmax/)
})
