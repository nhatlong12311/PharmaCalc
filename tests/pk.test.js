import test from 'node:test'
import assert from 'node:assert/strict'
import calculators from '../src/icu/pk.js'
import { evaluate } from '../src/icu/core.js'
import {reading} from '../src/icu/reading.js'

const get=(id,inputs)=>evaluate(calculators.find(calc=>calc.id===id),inputs)
const values=(id,inputs)=>get(id,inputs).rows.map(([,value])=>value)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b)

test('Dược động học · mọi ví dụ điền đủ trường, không trả số vô hạn',()=>{
  for(const calc of calculators){
    const {rows}=evaluate(calc,calc.example)
    assert.ok(rows.length>0,calc.id)
    assert.ok(rows.every(([,n])=>typeof n==='string'||Number.isFinite(n)),calc.id)
  }
})

test('Hai mẫu, hằng số thải trừ và thanh thải theo Vd',()=>{
  const [half,ke,cl,four,five]=values('pk-elimination',{c1:30,c2:15,hours:6,vd:50})
  close(ke,0.11552453009332421)
  close(half,5.9987259798)
  close(cl,5.77622650466621)
  close(four,half*4)
  close(five,half*5)
  const known=values('pk-elimination',{method:'known',ke:'0,1',c1:10,c2:15})
  assert.equal(known.length,4)
  close(known[0],6.93)
  for(const c2 of [15,20,0])assert.throws(()=>get('pk-elimination',{c1:15,c2,hours:2}))
  assert.throws(()=>get('pk-elimination',{c1:15,c2:10,hours:0}))
})

test('Liều nạp và liều thay thế không tạo liều âm',()=>{
  assert.equal(values('pk-loading',{vd:40,target:20,measured:18})[0],800)
  const p={kind:'replace',vd:40,target:20,measured:12}
  assert.deepEqual(values('pk-loading',p),[320,8])
  for(const measured of [20,22]){
    const result=get('pk-loading',{...p,measured})
    assert.equal(typeof result.rows[0][1],'string')
    assert.ok(result.warnings.length)
  }
  assert.throws(()=>get('pk-loading',{kind:'replace',vd:20,target:10}))
})

test('Truyền liên tục và ngoại suy đỉnh hoặc đáy',()=>{
  assert.equal(values('pk-css',{rate:100,cl:5})[0],20)
  assert.throws(()=>get('pk-css',{rate:100,cl:0}))
  const p={measured:15,ke:'0,1'}
  const [max,min]=values('pk-extrapolation',{...p,back:2,forward:8})
  close(max,18.3210413724)
  close(min,6.7399344618)
  assert.deepEqual(values('pk-extrapolation',{...p,forward:0}),[15])
  assert.throws(()=>get('pk-extrapolation',p))
  assert.throws(()=>get('pk-extrapolation',{...p,back:-1}))
  assert.throws(()=>get('pk-extrapolation',{...p,back:20000}))
})

test('Buổi lọc · tổng phần thải trừ gồm cả hai nguồn thanh thải',()=>{
  const p={filter:5,patient:1,vd:40,hours:4}
  const [fraction,cl]=values('pk-filter',p)
  close(fraction,45.1188363906)
  assert.equal(cl,6)
  assert.equal(values('pk-filter',{...p,filter:0,patient:0})[0],0)
  assert.throws(()=>get('pk-filter',{...p,vd:0}))
})

test('Colistin · phân biệt MIU, mg CBA và mg CMS theo hệ số 33',()=>{
  for(const input of [{unit:'miu',miu:1},{unit:'cba',cba:33},{unit:'cms',cms:80}]){
    assert.deepEqual(values('cms-units',input),[1,33,80])
  }
  close(values('cms-units',{unit:'miu',miu:'7,4'})[1],244.2)
  assert.throws(()=>get('cms-units',{unit:'cms',cba:33}))
})

test('Polymyxin B · lọ 500.000 đơn vị, khoảng liều theo cân nặng thực, tách nguồn',()=>{
  assert.deepEqual(values('polymyxin-units',{unit:'units',units:500000}),[50,500000])
  assert.deepEqual(values('polymyxin-units',{mg:50}),[500000,50])
  assert.deepEqual(values('polymyxin-dose',{weight:80}),[160,200,100,120])
  assert.throws(()=>get('polymyxin-dose',{weight:800}))
  const p={source:'fda',weight:80}
  assert.deepEqual(values('polymyxin-dose',{...p,renal:'normal'}),[1200000,2000000])
  assert.throws(()=>get('polymyxin-dose',p),/xác nhận/)
  assert.throws(()=>get('polymyxin-dose',{...p,renal:'reduced'}),/giảm liều/)
})

test('Beta-lactam · một mẫu không đủ tính fT>MIC',()=>{
  assert.deepEqual(values('beta-lactam',{mic:2,free:10}),[8,16,5])
  assert.deepEqual(values('beta-lactam',{mic:2,free:10,interval:8,above:6}),[8,16,5,75])
  assert.deepEqual(values('beta-lactam',{mic:1,interval:8,above:0}),[4,8,0])
  assert.throws(()=>get('beta-lactam',{mic:2,above:1}))
  assert.throws(()=>get('beta-lactam',{mic:2,interval:8,above:9}))
  assert.throws(()=>get('beta-lactam',{mic:0}))
})

test('PK · chặn nhầm đơn vị hàng nghìn và ngoại suy đáy về số 0 do tràn số',()=>{
  for(const [id,p] of [
    ['pk-css',{rate:'1,000',cl:5}],
    ['cms-units',{unit:'cba',cba:'1.000'}],
    ['cms-units',{unit:'cms',cms:'1,000'}],
    ['polymyxin-units',{unit:'units',units:'500.000'}]
  ])assert.throws(()=>get(id,p),/nhầm đơn vị|phân cách/)
  assert.throws(()=>get('pk-extrapolation',{measured:15,ke:1,forward:1000}),/quá nhỏ/)
  assert.equal(values('pk-css',{rate:1000,cl:5})[0],200)
})

test('Beta-lactam · fT>MIC chưa đủ toàn khoảng không hiện đạt 100%',()=>{
  const percent=above=>reading(get('beta-lactam',{interval:8,mic:2,above}).rows.at(-1))
  assert.equal(percent(8),'100')
  assert.equal(percent(7.9999),'<100')
})
