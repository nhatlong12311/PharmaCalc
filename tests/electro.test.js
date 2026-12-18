import test from 'node:test'
import assert from 'node:assert/strict'
import calculators from '../src/icu/electro.js'
import {evaluate} from '../src/icu/core.js'
import {reading} from '../src/icu/reading.js'

const byId = new Map(calculators.map(c => [c.id,c]))
function run(id,inputs=byId.get(id).example) {
  return evaluate(byId.get(id),inputs)
}
function near(actual,expected,tolerance=1e-8) {
  assert.ok(Math.abs(actual-expected) < tolerance, actual+' ≠ '+expected)
}
const value = (id,inputs,i=0) => run(id,inputs).rows[i][1]

test('Mục 11 · Mỗi công cụ có ví dụ tính được và giới hạn áp dụng', () => {
  assert.equal(byId.size,14)
  assert.equal(byId.size,calculators.length)
  for (const c of calculators) {
    assert.equal(c.section,'11')
    assert.equal(c.group,'electro')
    assert.ok(c.formulas.length && c.notes.length)
    assert.ok(Number.isFinite(evaluate(c,c.example).rows[0][1]),c.id)
    assert.throws(()=>evaluate(c,{}))
  }
})
test('Calci và phenytoin · Đổi hệ đơn vị, bệnh thận giai đoạn cuối, cảnh báo ICU', () => {
  near(value('calcium'),9.2)
  near(value('calcium',{unit:'si',caSI:'1,9',albSI:20,ca:77}),2.3)
  assert.match(run('calcium').warnings.join(' '),/ion hóa/)
  assert.throws(()=>run('calcium',{unit:'us',ca:7.6,alb:20}))
  assert.throws(()=>run('calcium',{unit:'si',caSI:0.2,albSI:80}))
  near(value('phenytoin'),16)
  near(value('phenytoin',{level:8,albuminL:20,renal:'esrd'}),80/3)
  assert.match(run('phenytoin').warnings.join(' '),/phenytoin tự do/)
})
test('Khoảng trống anion · Tự động dùng AG hiệu chỉnh cho tỷ số delta khi có albumin', () => {
  const result = run('anion-gap')
  assert.equal(result.rows[0][1],26)
  assert.equal(result.rows[1][1],31)
  near(result.rows[2][1],19/12)
  assert.match(result.warnings.join(' '),/lactat/)
  const sample={na:138,hco3:12,cl:100}
  near(value('anion-gap',{...sample,albuminL:20},2),19/12)
  near(value('anion-gap',sample,1),14/12)
  assert.equal(run('anion-gap',{...sample,hco3:24}).rows.length,1)
  near(value('delta-ratio'),19/12)
  assert.match(value('delta-ratio',{ag:18,hco3:12},1),/bình thường/)
  for (const ag of [24,36]) assert.match(value('delta-ratio',{ag,hco3:12},1),/đơn thuần/)
  assert.match(value('delta-ratio',{ag:37,hco3:12},1),/kiềm chuyển hóa/)
  assert.throws(()=>run('delta-ratio',{ag:31,hco3:24}))
  assert.throws(()=>run('delta-ratio',{ag:12,hco3:12}))
})
test('Tỷ số delta · chính xác ở mốc thập phân, hiển thị bên ngoài ngưỡng khi làm tròn',()=>{
  for(const [ag,hco3,ratio] of [[35.8,0.2,1],[43.2,8.4,2]]){
    const rows=run('delta-ratio',{ag,hco3}).rows
    assert.equal(rows[0][1],ratio)
    assert.match(rows[1][1],/đơn thuần/)
  }
  assert.equal(reading(run('delta-ratio',{ag:23.99,hco3:12}).rows[0]),'<1')
  assert.equal(reading(run('delta-ratio',{ag:36.01,hco3:12}).rows[0]),'>2')
})
test('PaCO₂ · Công thức Winter và kiềm chuyển hóa với giới hạn ±2 mmHg', () => {
  assert.deepEqual(run('paco2').rows.map(r=>r[1]),[26,24,28])
  near(value('paco2',{hco3:30,disorder:'alk'}),42)
  assert.match(run('paco2').warnings.join(' '),/máy kiểm soát/)
})
test('Thẩm thấu · Glucose và urê SI tương đương glucose và BUN quy ước', () => {
  const result=run('osmolality')
  assert.equal(result.rows[0][1],296)
  assert.equal(result.rows[1][1],24)
  const sample={unit:'si',na:138,glucoseSI:10,urea:10}
  assert.deepEqual(run('osmolality',{...sample,measured:320}).rows,result.rows)
  assert.equal(run('osmolality',sample).rows.length,1)
  near(value('osmolality',{...sample,measured:290},1),-6)
  assert.throws(()=>run('osmolality',{...sample,unit:'us'}))
})
test('Natri hiệu chỉnh · Trên 400 mg/dL hiển thị hai hệ số, tại 400 dùng 1,6', () => {
  assert.deepEqual(run('na-glucose').rows.map(r=>r[1]),[140,136])
  near(value('na-glucose',{na:128,glucoseSI:30}),138.56)
  const result=run('na-glucose',{unit:'us',na:128,glucose:400})
  assert.equal(result.rows.length,1)
  near(result.rows[0][1],132.8)
  assert.throws(()=>run('na-glucose',{unit:'us',na:128,glucose:70}))
  assert.throws(()=>run('na-glucose',{unit:'us',na:128,glucose:'1.200'}),/nhầm đơn vị/)
  near(value('na-glucose',{unit:'us',na:128,glucose:'1200'}),154.4)
})
test('Nước tự do và Adrogué–Madias · Hệ số nước cơ thể, dịch NaCl 3%, K⁺ dịch', () => {
  near(value('free-water'),48/7)
  near(value('free-water',{na:160,waterSource:'other',kg:80}),40/7)
  near(value('free-water',{na:140,water:40}),0)
  assert.throws(()=>run('free-water',{na:132,water:40}))
  near(value('adroguemadias'),401/49)
  near(value('adroguemadias',{water:48,na:112,naFluid:513,kFluid:0}),401/49)
  near(value('adroguemadias',{water:40,na:150,naFluid:90,kFluid:19}),-1)
  assert.throws(()=>run('adroguemadias',{water:48,na:112,naFluid:513}))
  assert.match(run('adroguemadias').warnings.join(' '),/Đo lại Na⁺ sau mỗi lần truyền nhanh/)
})
test('Hạ natri mạn · So sánh trong 24 giờ, các mốc 8, 10 và 12 mmol/L', () => {
  for(const [change,n] of [[8,1],[9,2],[10,2],[11,3],[12,3],[13,3]]) {
    const result=run('na-change',{start:110,end:110+change})
    assert.equal(result.rows[0][1],change)
    assert.equal(result.warnings.length,n)
    if (change>12) assert.match(result.warnings.at(-1),/vượt 12/)
  }
  for(const [end,limit,n] of [[128.3,8,1],[130.3,10,2],[132.3,12,3]]){
    const result=run('na-change',{start:'120,3',end})
    assert.equal(result.rows[0][1],limit)
    assert.equal(result.warnings.length,n)
    const over=run('na-change',{start:120.3,end:end+0.001})
    assert.equal(reading(over.rows[0]),'>'+limit)
    assert.match(over.warnings.at(-1),new RegExp('vượt .*'+limit))
  }
})
test('FENa, FEUrê · Creatinin cùng đơn vị và khác đơn vị, chia cho 0', () => {
  near(value('fena'),0.2717391304347826)
  const mixed={crBloodSI:176.8,crUrineMilli:7.072}
  const micro={crUnit:'micro',crBloodSI:176.8,crUrineMicro:7072}
  for (const pair of [mixed,micro]) {
    near(value('fena',{na:138,naUrine:15,...pair}),value('fena'))
    near(value('feurea',{ureaBloodSI:10,ureaUrineSI:140,...pair}),35)
    near(value('feurea',{ureaUnit:'us',ureaBlood:60,ureaUrine:840,...pair}),35)
  }
  assert.throws(()=>run('fena',{na:138,naUrine:15,...mixed,crUrineMilli:0}))
  assert.throws(()=>run('feurea',{ureaBloodSI:0,ureaUrineSI:140,...mixed}))
  assert.throws(()=>run('fena',{na:138,naUrine:15,...micro,crUrineMicro:'7.072'}),/nhầm đơn vị/)
  near(value('fena',{na:138,naUrine:15,...mixed,crUrineMilli:'7,072'}),value('fena'))
  assert.equal(reading(run('fena',{na:140,naUrine:55.99,...mixed}).rows[0]),'<1')
  assert.equal(reading(run('feurea',{ureaBloodSI:10,ureaUrineSI:140.01,...mixed}).rows[0]),'>35')
})
test('KCl và MgSO₄ · giữ các mốc quan sát trong ghi chú, không ngoại suy từ trung vị', () => {
  assert.match(byId.get('potassium').notes.join(' '), /10 mEq KCl.*0,05 mEq\/L/)
  assert.match(byId.get('magnesium').notes.join(' '), /1 g MgSO₄.*0,15 mg\/dL/)
  assert.deepEqual(run('potassium').rows.map(r=>r[1]),[0.1])
  assert.deepEqual(run('potassium',{kcl:20}).rows.map(r=>r[1]),[0.2])
  assert.deepEqual(run('magnesium').rows.map(r=>r[1]),[8.12,4.06])
  assert.deepEqual(run('magnesium',{mgso4:'0,5'}).rows.map(r=>r[1]),[4.06,2.03])
  assert.throws(()=>run('potassium',{kcl:-10}))
  assert.throws(()=>run('magnesium',{mgso4:-1}))
})
