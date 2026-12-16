import test from 'node:test'
import assert from 'node:assert/strict'
import calculators from '../src/icu/cardio.js'
import {evaluate, initialValues, visibleFields} from '../src/icu/core.js'
import {reading} from '../src/icu/reading.js'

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
  for(const limit of [100,200,300]){
    const out=run('pf-ratio',{pao2:limit+0.01,oxygenPct:100,peep:5})
    assert.equal(reading(out.rows[0]),'>'+limit)
  }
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

test('NEE · tách hệ số Goradia, Kotani và dạng muối noradrenalin',()=>{
  const calc=p=>run('norepinephrine-equivalent',p)
  const sample={nor:'0,3',epi:0.1,vaso:'0,03'}
  for(const model of ['kotani','goradia'])near(values(calc({...sample,model}))[0],0.475)
  const combo={...sample,dopa:8,phenyl:0.5,angII:22,terli:0.005}
  near(values(calc({...combo,model:'kotani'}))[0],0.69)
  near(values(calc({...combo,model:'goradia'}))[0],0.605)
  for(const [norForm,nor] of [['tartrate',0.6],['bitartrate',0.567],['chloride',0.366]]){
    const out=calc({...sample,nor,norForm})
    near(values(out)[0],0.475)
    near(values(out)[1],0.3)
    assert.match(warnings(out),/hai lần/)
  }
  const over=calc({nor:0.50001})
  assert.equal(reading(over.rows[0]),'>0,5')
  assert.match(warnings(over),/kháng trị/)
  near(values(calc({nor:'1,125'}))[0],1.125)
  assert.throws(()=>calc({model:'goradia',angII:22}),/ít nhất/)
  assert.throws(()=>calc({nor:1,norForm:'invalid'}),/Kiểm tra lựa chọn/)
})

test('VIS · quy vasopressin về đơn vị/kg/phút đúng một lần, bỏ thuốc thuộc NEE',()=>{
  const calc=p=>run('norepinephrine-equivalent',{model:'vis',...p})
  const out=calc({dopa:3,dobutamine:5,epi:0.1,nor:0.6,norForm:'tartrate',milrinone:0.4,
    vaso:'0,03',vasoWeight:60,phenyl:2,angII:22,terli:0.005})
  near(values(out)[0],57)
  near(values(out)[1],0.0005)
  assert.equal(out.rows[1][2],'đơn vị/kg/phút')
  near(values(calc({vaso:0.03,vasoWeight:60}))[0],5)
  near(values(calc({vaso:0,epi:0.1}))[0],10)
  assert.throws(()=>calc({vaso:0.03}),/Cân nặng/)
  assert.throws(()=>calc({vaso:0.03,vasoWeight:0}),/lớn hơn 0/)
  assert.throws(()=>calc({phenyl:2}),/ít nhất/)
})

test('Bơm tiêm điện · 4 mg pha thành 50 mL tương đương 80 mcg/mL',()=>{
  const dose={dose:0.2,weight:80,amount:4,volume:50}
  const out=run('syringe-rate',dose)
  assert.deepEqual(values(out),[12,80])
  assert.deepEqual(run('syringe-rate',{...dose,mix:'known',concentration:80,amount:0}),out)
  assert.throws(()=>run('syringe-rate',{...dose,volume:0}))
  assert.throws(()=>run('syringe-rate',{...dose,mix:'known',concentration:0}))
})

test('Bơm tiêm điện · từ số ống và tốc độ, đối chiếu bảng 50 mL ở 60 kg',()=>{
  const calc=p=>run('syringe-rate',{direction:'dose',mix:'ampoules',ampoules:10,weight:60,
    volume:50,pump:5,...p})
  const cases=[
    ['dose',1,5/18,200,1000/60],['dose',4,10/9,800,4000/60],
    ['mgKgHour',5,1/12,1,5],['mcgKgHour','0,1',5/3,20,100]
  ]
  for(const [doseUnit,perAmpoule,dose,concentration,absolute] of cases){
    const result=values(calc({doseUnit,perAmpoule}))
    near(result[0],dose)
    near(result[1],concentration)
    near(result[2],absolute)
  }
  near(values(calc({perAmpoule:1,pump:7,weight:70}))[0],1/3)
  near(values(calc({perAmpoule:1,direction:'rate',dose:0.25}))[0],4.5)
  near(values(calc({doseUnit:'unitsKgHour',direction:'rate',unitsKgHour:2,
    ampoules:1,unitsPerAmpoule:25000}))[0],0.24)
  assert.throws(()=>calc({ampoules:1.5,perAmpoule:1}),/số nguyên/)
  assert.throws(()=>calc({doseUnit:'unitsKgHour',ampoules:1,unitsPerAmpoule:'25.000'}),/nhầm đơn vị/)
  assert.throws(()=>calc({doseUnit:'unitsKgHour',perAmpoule:1}),/mỗi ống/)
})

test('Bơm tiêm điện · bảng hệ số theo cân nặng và tốc độ heparin đầu',()=>{
  const calc=p=>values(run('syringe-rate',{mix:'known',direction:'dose',pump:1,...p}))[0]
  for(const [weight,nor,midazolam,fentanyl,heparin] of [
    [40,0.083],[50,0.067,0.020,0.4,1.8],[60,0.056,0.017,0.33,2.16],
    [70,0.048,0.014,0.29,2.52],[80,0.042,0.0125,0.25,2.88]
  ]){
    near(+calc({weight,concentration:200}).toFixed(3),nor)
    if(weight===40)continue
    near(+calc({weight,doseUnit:'mgKgHour',concentrationMg:1}).toFixed(weight===80?4:3),midazolam)
    near(+calc({weight,doseUnit:'mcgKgHour',concentration:20}).toFixed(2),fentanyl)
    near(calc({weight,direction:'rate',doseUnit:'unitsKgHour',unitsKgHour:18,
      concentrationUnits:500}),heparin)
  }
})

test('Bơm tiêm điện · đổi hai chiều theo 9 đơn vị, không dùng lại dữ liệu ẩn',()=>{
  const calc=p=>run('syringe-rate',{mix:'known',...p})
  for(const [doseUnit,dose,concentration,rate] of [
    ['dose',0.25,{weight:60,concentration:200},4.5],['mcgMin',10,{concentration:200},3],
    ['mgKgHour',0.05,{weight:60,concentrationMg:1},3],['mgHour',5,{concentrationMg:1},5],
    ['mcgKgHour',1.4,{weight:60,concentration:20},4.2],['mcgHour',100,{concentration:20},5],
    ['unitsKgHour',18,{weight:60,concentrationUnits:500},2.16],
    ['unitsHour',1080,{concentrationUnits:500},2.16],['unitsMin',0.03,{concentrationUnits:1},1.8]
  ]){
    const input={doseUnit,[doseUnit]:dose,...concentration}
    near(values(calc({...input,pump:-1,unitAmount:0}))[0],rate)
    near(values(calc({...input,direction:'dose',pump:rate,[doseUnit]:-1}))[0],dose)
  }
  assert.throws(()=>calc({doseUnit:'mgHour',dose:0.2,weight:60,concentration:80}),/Liều/)
  assert.throws(()=>calc({doseUnit:'mgHour',mgHour:2,concentration:80}),/Nồng độ/)
  near(values(calc({dose:'1,125',weight:60,concentration:200}))[0],20.25)
  near(values(calc({doseUnit:'mcgKgHour',mcgKgHour:'1,667',weight:60,concentration:20}))[0],5.001)
  assert.throws(()=>calc({doseUnit:'unitsHour',unitsHour:'1,080',concentrationUnits:500}),/nhầm đơn vị/)
  assert.throws(()=>calc({direction:'dose',doseUnit:'mcgMin',pump:0,concentration:200}),/lớn hơn 0/)
})

test('Bơm tiêm và NEE · ví dụ theo lựa chọn hiện tại có đủ dữ liệu hiển thị',()=>{
  const pump=calculators.find(c=>c.id==='syringe-rate')
  const choices=key=>Object.keys(pump.fields.find(f=>f.key===key).choices)
  for(const direction of choices('direction'))for(const doseUnit of choices('doseUnit'))for(const mix of choices('mix')){
    const p={...initialValues(pump),...pump.exampleFor({direction,doseUnit,mix})}
    assert.equal(p.direction,direction)
    assert.equal(p.doseUnit,doseUnit)
    const visible=visibleFields(pump,p)
    assert.ok(visible.every(f=>p[f.key]!=null))
    assert.ok(values(evaluate(pump,p))[0]>0)
  }
  const nee=calculators.find(c=>c.id==='norepinephrine-equivalent')
  for(const [model,n] of [['goradia',0.275],['kotani',0.475],['vis',45]]){
    near(values(evaluate(nee,nee.exampleFor({model})))[0],n)
  }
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
