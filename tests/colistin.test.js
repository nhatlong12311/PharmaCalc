import assert from 'node:assert/strict'
import test from 'node:test'
import colistin from '../src/icu/colistin.js'
import {evaluate} from '../src/icu/core.js'

// Sổ tay ICU, mục 6.1. Kết quả mong đợi lấy từ sổ tay, độc lập với bảng trong mã.
const run = input => evaluate(colistin,input)
function row(result,label) {
  const match=result.rows.find(([name])=>name===label)
  assert.ok(match,'Thiếu dòng '+label)
  return match
}
const value=(r,label)=>row(r,label)[1]
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b)
const book={input:'calc',sex:'M',age:60,height:165,weight:80,unit:'mg',mg:'1,4'}
const fda={method:'fda',kg:80,basis:'actual'}
const gar={method:'garonzik',input:'direct',crcl:55,target:2,sex:'M',weight:80,height:165}
function assertDaily(r,mg,miu){
  const dose=row(r,'Duy trì trong 24 giờ')
  assert.equal(dose[2],'mg CBA/ngày')
  close(dose[1],mg)
  const equiv=row(r,'Tương đương khoảng')
  assert.equal(equiv[2],'MIU/ngày')
  close(equiv[1],miu)
}
function consensusLoading(r) {
  assert.match(value(r,'Liều nạp theo đồng thuận'),/300 mg CBA.*9 MIU/)
  assert.match(value(r,'Thời gian truyền liều nạp'),/0,5–1 giờ/)
  assert.match(value(r,'Duy trì lần đầu'),/12–24 giờ/)
}

test('Colistin · ví dụ sổ tay, AdjBW và liều chia mỗi 12 giờ',()=>{
  const r=run(book)
  close(value(r,'IBW theo sổ tay'),61.466)
  close(value(r,'AdjBW tính CrCl'),68.8796)
  close(value(r,'CrCl dùng để tính'),54.6663492063492)
  assert.match(run({crcl:55}).warnings.join(' '),/AdjBW/)
  for(const sample of [r,run({crcl:55}),run({...book,unit:'si',si:124})]){
    assertDaily(sample,245,7.4)
    assert.equal(value(sample,'Mỗi 12 giờ'),122.5)
    assert.equal(value(sample,'Tương đương mỗi 12 giờ'),3.7)
    consensusLoading(sample)
  }
})

test('Colistin · hệ số nữ theo đơn vị, bỏ dữ liệu ẩn',()=>{
  const female={...book,sex:'F',crcl:130}
  const a=run(female), b=run({...female,unit:'si',si:124,mg:0})
  close(value(a,'IBW theo sổ tay'),56.966)
  close(value(a,'AdjBW tính CrCl'),66.1796)
  close(value(a,'CrCl dùng để tính'),80*66.1796*0.85/(72*1.4))
  close(value(b,'CrCl dùng để tính'),80*66.1796*1.04/124)
  assertDaily(a,220,6.65)
  assertDaily(b,220,6.65)
  assertDaily(run({...book,input:'direct',mg:0,weight:0,crcl:60}),275,8.35)
})

test('Colistin · nhắc kiểm tra nhầm đơn vị creatinin, không tự thay đơn vị',()=>{
  const low=run({...book,unit:'si',si:'1,4'})
  assert.match(low.warnings.join(' '),/nhầm đơn vị.*\(µmol\/L\)/)
  close(value(low,'CrCl dùng để tính'),80*68.8796*1.23/1.4)
  assertDaily(low,360,10.9)
  assert.throws(()=>run({...book,mg:124}),/nhầm đơn vị.*\(mg\/dL\).*dưới 5/)
  const high=run({...book,method:'garonzik',target:2,mg:124})
  assert.match(high.warnings.join(' '),/nhầm đơn vị.*\(mg\/dL\)/)
  for(const input of [book,{...book,si:1},{...book,unit:'si',si:124,mg:124},{crcl:55,mg:124}])
    assert.doesNotMatch(run(input).warnings.join(' '),/nhầm đơn vị|sát mốc/)
})

test('Colistin · hệ số SI làm tròn đổi bậc liều, giữ công thức theo đơn vị đã chọn',()=>{
  for(const [sex,mg,si,under,over] of [
    ['M','3,83','338,572','mg','si'],
    ['F','3,12','275,808','si','mg']
  ]){
    const input={...book,sex,mg,si}
    const low=run({...input,unit:under}),high=run({...input,unit:over})
    assertDaily(low,160,4.85)
    assertDaily(high,175,5.3)
    const units={mg:'mg/dL',si:'µmol/L'}
    for(const [r,unit] of [[low,under],[high,over]]){
      const warning=r.warnings.join(' ')
      assert.match(warning,/mốc 20 mL\/phút.*hệ số SI.*hai bậc liều/)
      assert.ok(warning.includes('<20 theo '+units[under]+' và ≥20 theo '+units[over]))
      assert.ok(warning.includes('('+units[unit]+')'))
    }
    assert.doesNotMatch(run({...input,method:'garonzik',target:2}).warnings.join(' '),/sát mốc/)
  }
})

test('Colistin · chênh lệch ở mốc 5 giữ nguyên khoảng không có liều',()=>{
  const p={...book,mg:'15,32',si:'1354,288'}
  assert.throws(()=>run(p),/mốc 5 mL\/phút.*dưới 5/)
  const r=run({...p,unit:'si'})
  assertDaily(r,145,4.4)
  assert.match(r.warnings.join(' '),/mốc 5 mL\/phút.*dưới 5/)
})

test('Colistin · mốc CrCl đồng thuận, giữ riêng MIU trong sổ tay',()=>{
  const intervals=[
    [5,10,145,4.4],[10,20,160,4.85],[20,30,175,5.3],
    [30,40,195,5.9],[40,50,220,6.65],[50,60,245,7.4],
    [60,70,275,8.35],[70,80,300,9.0],[80,90,340,10.3],[90,300,360,10.9]
  ]
  for(const [start,end,mg,miu] of intervals){
    for(const crcl of [start,end-0.0001]){
      const r=run({crcl})
      assertDaily(r,mg,miu)
      close(value(r,'Mỗi 12 giờ'),mg/2)
      close(value(r,'Tương đương mỗi 12 giờ'),miu/2)
      assert.equal(r.warnings.some(w=>w.includes('≥80')),crcl>=80)
    }
  }
  assertDaily(run({crcl:0}),130,3.95)
  const justBelow=run({crcl:'49,9999'})
  assert.equal(value(justBelow,'CrCl dùng để tính'),'<50')
  assert.equal(value(justBelow,'Nhóm CrCl tra bảng'),'40 đến <50')
  assert.equal(value(run({crcl:50}),'Nhóm CrCl tra bảng'),'50 đến <60')
  for(const crcl of ['0,00001',1,2.5,4.9999])assert.throws(()=>run({crcl}),/dưới 5/)
})

test('Colistin · sai số dấu phẩy động không được đẩy CrCl tính đúng ngưỡng xuống nhóm dưới',()=>{
  // Ở nam 68 tuổi, cao 152,4 cm, CG bằng AdjBW / SCr nếu SCr theo mg/dL.
  const p={input:'calc',sex:'M',age:68,height:'152,4',unit:'mg'}
  for(const [weight,mg,expected] of [
    [41,9.28,145],[41,4.64,160],[41,2.32,175],[42,1.56,195],[41,1.16,220],
    [65,1.12,245],[42,0.78,275],[51,0.72,300],[41,0.58,340],[42,0.52,360]
  ])assert.equal(value(run({...p,weight,mg}),'Duy trì trong 24 giờ'),expected)
  assertDaily(run({...p,weight:65,mg:'1,1200001'}),220,6.65)
})

test('Colistin · Garonzik, chọn cân nặng nhỏ hơn, giới hạn nạp và tách liều duy trì',()=>{
  const r=run(gar)
  close(value(r,'Cân nặng tính liều nạp'),61.466)
  close(value(r,'Liều nạp'),245.864)
  close(value(r,'Liều nạp quy đổi'),7.45042424242424)
  assertDaily(r,225,225/33)
  const low=run({...gar,weight:40,crcl:0})
  assert.equal(value(low,'Liều nạp'),160)
  assertDaily(low,60,60/33)
  const high=run({...gar,height:192,weight:90,crcl:100,target:'2,5'})
  assert.equal(value(high,'Liều nạp'),300)
  assertDaily(high,450,450/33)
  for(const match of [/300 mg/,/độc tính/,/360 mg/])assert.match(high.warnings.join(' '),match)
  assertDaily(run({...book,method:'garonzik',target:2}),223.99904761904762,6.787849927849928)
})

test('Colistin · nhãn FDA, đơn vị ngày và mỗi 36 giờ, không tự thêm liều nạp',()=>{
  const normal=run({...fda,category:'normal'})
  const upper=run({...fda,category:'upper',basis:'ideal',kg:'61,5',weight:120})
  const middle=run({...fda,category:'middle'})
  const lower=run({...fda,category:'lower'})
  assert.equal(value(normal,'Liều trong 24 giờ'),'200–400')
  assert.equal(value(normal,'Số lần dùng'),'2–4 lần/ngày')
  assert.equal(value(upper,'Liều trong 24 giờ'),'153,75–233,7')
  assert.equal(value(upper,'Loại cân nặng'),'IBW')
  assert.equal(value(upper,'Số lần dùng'),'2 lần/ngày')
  assertDaily(middle,200,200/33)
  assert.equal(value(middle,'Số lần dùng'),'1–2 lần/ngày')
  assert.equal(value(lower,'Mỗi 36 giờ'),120)
  close(value(lower,'Tương đương mỗi 36 giờ'),120/33)
  assert.equal(lower.rows.some(([,v,unit])=>unit?.includes('/ngày')),false)
  for(const r of [normal,upper,middle,lower])assert.match(value(r,'Liều nạp'),/Không có/)
  assert.throws(()=>run({...fda,category:'off'}),/dưới 10/)
  for(const p of [fda,{...fda,category:'upper',kg:0},{...fda,category:'middle',basis:''}]) assert.throws(()=>run(p))
})

test('Colistin · IHD chỉ cộng liều ngày lọc đúng thời lượng',()=>{
  for(const [hours,extra] of [['off',0],['h3',40],['h4',50]]){
    const r=run({rrt:'ihd',hours,crcl:120,method:'fda'})
    assertDaily(r,130+extra,(130+extra)/33)
    assert.equal(value(r,'Liều nền'),130)
    assert.equal(value(r,'Bổ sung trong ngày'),extra)
    consensusLoading(r)
  }
  for(const hours of ['',0,'h2','h5'])assert.throws(()=>run({rrt:'ihd',hours}))
})

test('Colistin · SLED tính tuyến tính theo giờ, CRRT dùng chế độ riêng',()=>{
  const sled={rrt:'sled',base:130,duration:8}
  const a=run(sled)
  assertDaily(a,234,234/33)
  assert.equal(value(a,'Phần bù SLED'),104)
  consensusLoading(a)
  assertDaily(run({...sled,duration:'6,5'}),214.5,214.5/33)
  for(const p of [{base:0},{duration:0},{duration:25},{base:''},{duration:''}]) assert.throws(()=>run({...sled,...p}))
  const b=run({...sled,rrt:'crrt',hours:'h4',crcl:0})
  assertDaily(b,440,440/33)
  assert.equal(value(b,'Mỗi 12 giờ'),220)
  consensusLoading(b)
})

test('Colistin · thiếu dữ liệu, giá trị không hợp lệ và số 0 ngoài trường CrCl',()=>{
  for(const p of [{},{crcl:-1},{crcl:''},{crcl:'NaN'},{crcl:'1e3'},{rrt:'other'},
    {...book,sex:''},{...book,sex:'X'},{...book,age:17},{...book,age:'40,5'},
    {...book,unit:'si',si:0},{...book,weight:0},{...book,height:0},{...book,mg:0},
    {...gar,target:0},{...gar,target:''},{...gar,weight:0},{...gar,sex:'F',height:100}])
    assert.throws(()=>run(p),undefined,JSON.stringify(p))
})

test('Colistin · không hỏi cân nặng khi không có liều trên nhãn, chặn dấu ngăn nghìn mơ hồ',()=>{
  assert.throws(()=>run({method:'fda',category:'off'}),/dưới 10/)
  assert.throws(()=>run({...book,unit:'si',si:'1.000'}),/nhầm đơn vị/)
  assert.throws(()=>run({rrt:'sled',base:'1,000',duration:8}),/nhầm đơn vị/)
})

test('Colistin · CrCl sát mốc hiển thị cùng bậc đã tra tại 0,0005 dưới ngưỡng',()=>{
  for(const limit of [10,20,30,40,50,60,70,80,90]){
    const r=run({crcl:limit-0.0005})
    assert.equal(value(r,'CrCl dùng để tính'),'<'+limit)
    assert.ok(value(r,'Nhóm CrCl tra bảng').endsWith('<'+limit))
  }
})
