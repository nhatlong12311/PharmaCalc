import test from 'node:test'
import assert from 'node:assert/strict'
import calculators from '../src/icu/cardio.js'
import {evaluate} from '../src/icu/core.js'

const run=(id,input)=>evaluate(calculators.find(c=>c.id===id),input)
const values=out=>out.rows.map(row=>row[1])
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9, x+' ≠ '+y)
const warnings=out=>out.warnings.join(' ')

test('Mục 12 và 13 · ví dụ hợp lệ, không tạo kết quả khi để trống',()=>{
  for(const c of calculators){
    const result=evaluate(c,c.example)
    assert.ok(Number.isFinite(result.rows[0][1]),c.id)
    assert.throws(()=>evaluate(c,{}),Error,c.id)
  }
})

test('QTc · nhịp 100 hoặc RR 0,6 giây cho cùng bốn kết quả của sổ tay',()=>{
  const out=run('qtc',{qt:440,hr:100})
  const measured=Object.fromEntries(out.rows.map(([label,n])=>[label,Math.round(n)]))
  assert.equal(measured['QTc Bazett'],568)
  assert.equal(measured['QTc Fridericia'],522)
  assert.equal(measured['QTc Framingham'],502)
  assert.equal(measured['QTc Hodges'],510)
  assert.match(warnings(out),/Bazett/)
  assert.deepEqual(run('qtc',{rateMode:'rr',qt:440,rr:'0,6',hr:70}),out)
  assert.equal(run('qtc',{hr:85,qt:400}).warnings.length,0)
  assert.throws(()=>run('qtc',{hr:0,qt:400}))
  assert.throws(()=>run('qtc',{rateMode:'rr',qt:440,rr:600}))
})

test('QTc · Bogossian, JT và trung bình các nhịp đã hiệu chỉnh',()=>{
  const out=run('qtc',{qt:460,hr:60,adjust:'wide',qrs:160})
  for(const qt of values(out).slice(0,4))near(qt,382.4)
  near(values(out).at(-1),300)
  assert.match(warnings(out),/Bogossian/)
  assert.throws(()=>run('qtc',{qt:440,hr:60,adjust:'wide',qrs:450}))
  assert.deepEqual(values(run('qtc-af',{beat1:400,beat2:401,beat3:'',beat4:408})),[403,3])
  assert.throws(()=>run('qtc-af',{beat1:441}))
})

test('MAP · từ chối huyết áp đảo ngược',()=>{
  near(values(run('map',{sbp:120,dbp:75}))[0],90)
  assert.throws(()=>run('map',{sbp:75,dbp:120}))
})

test('P/F · FiO₂ dạng phần trăm, phân số và ranh giới oxy hóa khi PEEP ≥ 5',()=>{
  for(const [pao2,level] of [[57,'Nặng'],[114,'Vừa'],[171,'Nhẹ'],[172,'Trên 300 mmHg']]){
    const out=run('pf-ratio',{oxygenPct:57,pao2,peep:5})
    assert.equal(out.rows[1][1],level)
  }
  const frac={oxygenUnit:'fraction',oxygenFraction:'0,4',oxygenPct:100,pao2:80}
  assert.deepEqual(values(run('pf-ratio',{...frac,peep:5})),[200,'Vừa'])
  assert.deepEqual(values(run('pf-ratio',{...frac,peep:4})),[200])
  assert.match(warnings(run('pf-ratio',frac)),/PEEP/)
  assert.throws(()=>run('pf-ratio',{...frac,oxygenFraction:40}))
  assert.throws(()=>run('pf-ratio',{pao2:80,oxygenPct:0.4}))
})

test('Chênh áp A–a · áp suất theo nơi đo và mốc tuổi chỉ dành cho khí trời',()=>{
  const air={oxygenPct:21,pao2:85,paco2:40,pressure:760,age:60}
  const out=values(run('aa-gradient',air))
  near(out[0],14.73)
  near(out[1],99.73)
  near(out[2],15.1)
  const other=run('aa-gradient',{...air,oxygenPct:50,pressure:700})
  assert.deepEqual(values(other),[191.5,276.5])
  assert.match(warnings(other),/khí trời/)
  assert.match(warnings(run('aa-gradient',{...air,pao2:110})),/âm/)
  assert.throws(()=>run('aa-gradient',{...air,pressure:47}))
})

test('Noradrenalin tương đương · vasopressin tính bằng đơn vị/phút',()=>{
  const calc=p=>run('norepinephrine-equivalent',p)
  const out=calc({nor:'0,2',vaso:'0,03'})
  near(values(out)[0],0.275)
  assert.equal(out.rows[0][2],'mcg/kg/phút')
  assert.match(warnings(out),/dạng bazơ/)
  const combo=calc({nor:0.1,epi:0.1,phenyl:1,dopa:10,vaso:0.04})
  near(values(combo)[0],0.5)
  assert.doesNotMatch(warnings(combo),/kháng trị/)
  assert.match(warnings(calc({nor:0.51})),/kháng trị/)
  assert.throws(()=>calc({nor:-1}))
})

test('Bơm tiêm điện · 4 mg pha thành 50 mL tương đương 80 mcg/mL',()=>{
  const dose={dose:0.2,weight:80,amount:4,volume:50}
  const out=run('syringe-rate',dose)
  assert.deepEqual(values(out),[12,80])
  assert.deepEqual(run('syringe-rate',{...dose,mix:'known',concentration:80,amount:0}),out)
  assert.throws(()=>run('syringe-rate',{...dose,volume:0}))
  assert.throws(()=>run('syringe-rate',{...dose,mix:'known',concentration:0}))
})

test('Glucocorticoid · quy đổi cả hai chiều và cảnh báo đường tiêm',()=>{
  assert.deepEqual(values(run('glucocorticoid',{dose:20})),[5,4,0.75])
  const out=run('glucocorticoid',{steroid:'dexamethasone',dose:'0,75'})
  assert.deepEqual(values(out),[20,5,4])
  assert.match(warnings(out),/tiêm bắp/)
  assert.throws(()=>run('glucocorticoid',{dose:-20}))
})

test('Opioid IV · 6 hướng quy đổi, phân biệt mg/mcg và chưa điều chỉnh dung nạp chéo',()=>{
  const equivalents={morphine:10,hydromorphone:1.5,fentanyl:100}
  for(const [from,source] of Object.entries(equivalents)){
    for(const [to,target] of Object.entries(equivalents)){
      const p={from,to,[from]:source}
      if(from===to){assert.throws(()=>run('opioid-iv',p));continue}
      const out=run('opioid-iv',p)
      assert.deepEqual(values(out),[target])
      assert.equal(out.rows[0][2],to==='fentanyl'?'mcg':'mg')
      assert.match(warnings(out),/25–50%/)
      assert.match(warnings(out),/dung nạp chéo/)
    }
  }
  assert.throws(()=>run('opioid-iv',{from:'fentanyl',morphine:10,to:'morphine'}))
  assert.throws(()=>run('opioid-iv',{from:'morphine',morphine:0,to:'fentanyl'}))
})

test('Năng lượng · tách các nguồn và cộng theo ngày',()=>{
  near(values(run('drug-calories',{propofol:15}))[0],396)
  const result=values(run('drug-calories',{propofol:15,dextrose:100,citrate:200}))
  for(const [i,n] of [854,396,340,118].entries())near(result[i],n)
  assert.deepEqual(values(run('drug-calories',{dextrose:0})),[0])
  assert.throws(()=>run('drug-calories',{citrate:-1}))
})

test('Cân bằng nitơ · giữ kết quả âm và lưu ý CRRT',()=>{
  const out=run('nitrogen-balance',{protein:100,uun:14})
  assert.deepEqual(values(out),[-2,16,18])
  assert.match(warnings(out),/CRRT/)
  assert.throws(()=>run('nitrogen-balance',{protein:100,uun:-14}))
})
