// Sổ tay ICU người lớn, mục 11. Mỗi phép tính giữ nguyên đơn vị được ghi trên trường nhập.
import {atCutoff} from './precision.js'

const mmol = 'mmol/L'
const mg = 'mg/dL'
const osmol = 'mOsm/kg'
const field = (key, label, unit, extra = {}) => ({key, label, unit, ...extra})
const choice = (key, label, choices, initial) => ({key, label, choices, initial, wide: true})
const sodium = field('na', 'Na⁺ máu', mmol, {max: 300})
const bicarbonate = field('hco3', 'Bicarbonat (HCO₃⁻)', mmol, {max: 100})
const units = (si, us) => choice('unit', 'Hệ đơn vị', {si, us}, 'si')
const si = p => p.unit === 'si'
const us = p => p.unit === 'us'
const glucose = [
  field('glucoseSI', 'Glucose máu', mmol, {show: si}),
  field('glucose', 'Glucose máu', mg, {show: us, noGrouping:true})
]

function albuminFields(optional = false) {
  const label = optional ? 'Albumin (tùy chọn)' : 'Albumin'
  return [
    choice('albuminUnit', 'Đơn vị albumin', {l:'g/L', dl:'g/dL'}, 'l'),
    field('albuminL', label, 'g/L', {optional, min:0, max:100, show:p => p.albuminUnit === 'l'}),
    field('albumin', label, 'g/dL', {optional, min:0, max:10, show:p => p.albuminUnit === 'dl'})
  ]
}
const albuminDL = p => p.albuminL == null ? p.albumin : p.albuminL / 10

function deltaRows(ag, hco3) {
  if (hco3 >= 24 || ag <= 12) {
    throw new Error('Chỉ diễn giải tỷ số delta khi AG > 12 và HCO₃⁻ < 24 mmol/L.')
  }
  const gap = 24 - hco3
  const ratio = [1,2].reduce((v,limit)=>atCutoff(v,limit,Math.max(ag,24)/gap),(ag-12)/gap)
  const finding = ratio < 1 ? 'Có thể kèm toan chuyển hóa AG bình thường'
    : ratio <= 2 ? 'Phù hợp với toan tăng AG đơn thuần'
    : 'Có thể kèm kiềm chuyển hóa'
  return [['Tỷ số delta', ratio, '', 2, [1,2]], ['Gợi ý', finding]]
}
const deltaFormula = 'Tỷ số delta = (AG − 12) / (24 − HCO₃⁻)'
const sodiumLimit = 'Khi chỉnh hạ natri mạn, sổ tay nêu giới hạn tăng 10–12 mmol/L trong 24 giờ, tối đa 8 mmol/L nếu nguy cơ hủy myelin cao. Đây là giới hạn, không phải mục tiêu.'
const waterFields = [
  choice('waterSource','Cách xác định tổng nước cơ thể', {
    known:'Nhập tổng nước đã biết', young:'Nam trẻ (0,6 × cân nặng)', other:'Nữ hoặc nam lớn tuổi (0,5 × cân nặng)'
  }, 'known'),
  field('water','Tổng nước cơ thể','L',{show:p => p.waterSource === 'known'}),
  field('kg','Cân nặng','kg',{show:p => p.waterSource !== 'known'})
]
const totalWater = p => p.waterSource === 'known' ? p.water : p.kg * (p.waterSource === 'young' ? 0.6 : 0.5)
const waterFormula = 'Tổng nước cơ thể (L) ≈ cân nặng (kg) × 0,6 ở nam trẻ hoặc × 0,5 ở nữ và nam lớn tuổi.'

// Với các tỷ số, đổi hai giá trị creatinin về cùng đơn vị trước khi chia.
const creatinineFields = [
  choice('crUnit','Đơn vị creatinin máu và niệu',{
    mixed:'Máu µmol/L, niệu mmol/L', micro:'Cả hai µmol/L', mg:'Cả hai mg/dL'
  },'mixed'),
  field('crBloodSI','Creatinin máu','µmol/L',{show:p => p.crUnit !== 'mg',noGrouping:true}),
  field('crUrineMilli','Creatinin niệu',mmol,{show:p => p.crUnit === 'mixed'}),
  field('crUrineMicro','Creatinin niệu','µmol/L',{show:p => p.crUnit === 'micro',noGrouping:true}),
  field('crBlood','Creatinin máu',mg,{show:p => p.crUnit === 'mg'}),
  field('crUrine','Creatinin niệu',mg,{show:p => p.crUnit === 'mg'})
]
function crRatio(p) {
  if (p.crUnit === 'mg') return p.crBlood / p.crUrine
  return p.crBloodSI / (p.crUnit === 'mixed' ? p.crUrineMilli * 1000 : p.crUrineMicro)
}
const feNote = 'Dùng mẫu máu và nước tiểu lấy cùng thời điểm. Ứng dụng quy đổi creatinin niệu từ mmol/L sang µmol/L khi cần.'

const tools = [
  {
    id:'calcium', title:'Calci hiệu chỉnh theo albumin', keywords:'calcium canxi ca hạ calci ion hóa',
    fields:[
      units('Calci mmol/L, albumin g/L','Calci mg/dL, albumin g/dL'),
      field('caSI','Calci toàn phần',mmol,{show:si,max:10}),
      field('albSI','Albumin','g/L',{show:si,min:0,max:100}),
      field('ca','Calci toàn phần',mg,{show:us,max:40}),
      field('alb','Albumin','g/dL',{show:us,min:0,max:10})
    ],
    example:{unit:'us',ca:7.6,alb:2},
    compute(p) {
      const value = si(p) ? p.caSI + 0.02 * (40 - p.albSI) : p.ca + 0.8 * (4 - p.alb)
      if (value <= 0) throw new Error('Calci hiệu chỉnh không dương. Kiểm tra lại số đo và đơn vị.')
      return {rows:[['Calci hiệu chỉnh',value,si(p) ? mmol : mg,2]],
        warnings:['Trong ICU, calci hiệu chỉnh dễ bỏ sót hạ calci. Ưu tiên đo calci ion hóa.']}
    },
    formulas:[
      'Ca hiệu chỉnh (mmol/L) = Ca đo được + 0,02 × (40 − albumin g/L)',
      'Ca hiệu chỉnh (mg/dL) = Ca đo được + 0,8 × (4 − albumin g/dL)'
    ],
    notes:['Dùng calci toàn phần. Sổ tay ghi nhận độ nhạy phát hiện hạ calci trong ICU chỉ 15,2%.']
  },
  {
    id:'phenytoin', title:'Phenytoin hiệu chỉnh', keywords:'Sheiner Tozer albumin bệnh thận giai đoạn cuối TDM',
    fields:[
      choice('renal','Hệ số Sheiner–Tozer',{standard:'Thông thường (0,2)',esrd:'Bệnh thận giai đoạn cuối (0,1)'},'standard'),
      field('level','Phenytoin toàn phần','mg/L',{min:0}),...albuminFields()
    ],
    example:{level:8,albuminUnit:'dl',albumin:2,renal:'standard'},
    compute(p) {
      const coefficient = p.renal === 'esrd' ? 0.1 : 0.2
      return {rows:[
        ['Phenytoin hiệu chỉnh',p.level / (coefficient * albuminDL(p) + 0.1),'mg/L',2],
        ['Hệ số albumin',coefficient,'',1]
      ],warnings:['Trong ICU hoặc sau truyền albumin, công thức ít tin cậy. Ưu tiên đo phenytoin tự do.']}
    },
    formulas:['Nồng độ hiệu chỉnh = nồng độ toàn phần đo được / (hệ số × albumin g/dL + 0,1)'],
    notes:['Hệ số thông thường là 0,2. Dùng 0,1 ở bệnh thận giai đoạn cuối. Albumin g/L chia 10 để đổi sang g/dL.',
      'Kết quả là nồng độ toàn phần hiệu chỉnh, không phải nồng độ phenytoin tự do.']
  },
  {
    id:'anion-gap', title:'Khoảng trống anion (AG)', keywords:'anion gap clorid natri AG hiệu chỉnh albumin tỷ số delta bicarbonat',
    fields:[
      sodium,field('cl','Cl⁻ máu',mmol,{max:300}),bicarbonate,...albuminFields(true)
    ],
    example:{na:138,cl:100,hco3:12,albuminUnit:'dl',albumin:2},
    compute(p) {
      const ag = atCutoff(p.na - (p.cl + p.hco3),12,p.na)
      const alb = albuminDL(p)
      const used = alb == null ? ag : atCutoff(ag + 2.5 * (4 - alb),12,p.na)
      const rows = [['AG',ag,mmol,2]]
      if (alb != null) rows.push(['AG hiệu chỉnh albumin',used,mmol,2])
      if (used > 12 && p.hco3 < 24) {
        rows.push(...deltaRows(used,p.hco3),['AG dùng cho tỷ số delta',alb == null ? 'Chưa hiệu chỉnh' : 'Đã hiệu chỉnh albumin'])
      }
      return {rows,warnings:['AG không thay thế phép đo lactat.']}
    },
    formulas:['AG = Na⁺ − (Cl⁻ + HCO₃⁻)','AG hiệu chỉnh = AG + 2,5 × (4 − albumin g/dL)',deltaFormula],
    notes:['Khoảng tham chiếu AG trong sổ tay là 10–12 mmol/L khi không tính K⁺.',
      'Điền albumin để tính AG hiệu chỉnh. Tỷ số delta dùng AG đã hiệu chỉnh nếu có, chỉ hiện khi AG > 12 và HCO₃⁻ < 24 mmol/L.']
  },
  {
    id:'delta-ratio', title:'Tỷ số delta', keywords:'AG anion gap toan kiềm chuyển hóa bicarbonat',
    fields:[field('ag','AG dùng để tính',mmol,{min:-100,max:300}),bicarbonate],
    example:{ag:31,hco3:12},
    compute:p => ({rows:deltaRows(p.ag,p.hco3)}),
    formulas:[deltaFormula],
    notes:['Dùng trong toan chuyển hóa tăng AG. Nếu đã hiệu chỉnh albumin, nhập AG sau hiệu chỉnh.',
      'Dưới 1 gợi ý kèm toan chuyển hóa AG bình thường. Từ 1 đến 2 phù hợp toan tăng AG đơn thuần. Trên 2 gợi ý kèm kiềm chuyển hóa.']
  },
  {
    id:'paco2', title:'PaCO₂ dự kiến theo HCO₃⁻', keywords:'Winter toan kiềm chuyển hóa khí máu bù hô hấp',
    fields:[choice('disorder','Rối loạn chuyển hóa',{acid:'Toan chuyển hóa (Winter)',alk:'Kiềm chuyển hóa'},'acid'),bicarbonate],
    example:{disorder:'acid',hco3:12},
    compute(p) {
      const acid = p.disorder === 'acid'
      const expected = acid ? 1.5 * p.hco3 + 8 : 0.7 * p.hco3 + 21
      const warnings = ['Thở máy kiểm soát có thể làm PaCO₂ khác mức bù dự kiến.']
      if (acid ? p.hco3 >= 24 : p.hco3 <= 24) warnings.push('Kiểm tra lại loại rối loạn chuyển hóa và giá trị HCO₃⁻ đã nhập.')
      return {rows:[['PaCO₂ dự kiến',expected,'mmHg',1],['Giới hạn dưới',expected-2,'mmHg',1],['Giới hạn trên',expected+2,'mmHg',1]],warnings}
    },
    formulas:['Toan chuyển hóa (Winter) dùng PaCO₂ = 1,5 × HCO₃⁻ + 8 (±2 mmHg)',
      'Kiềm chuyển hóa dùng PaCO₂ = 0,7 × HCO₃⁻ + 21 (±2 mmHg)'],
    notes:['So sánh với PaCO₂ đo được trên khí máu động mạch khi đã xác định rối loạn chuyển hóa chính.']
  },
  {
    id:'osmolality', title:'Áp lực thẩm thấu và khoảng trống', keywords:'osmolality osmolar gap áp lực thẩm thấu máu BUN urê glucose',
    fields:[
      units('Glucose và urê mmol/L','Glucose và BUN mg/dL'),sodium,...glucose,
      field('urea','Urê máu',mmol,{show:si,min:0}),field('bun','BUN',mg,{show:us,min:0}),
      field('measured','Độ thẩm thấu đo được (tùy chọn)',osmol,{optional:true,wide:true})
    ],
    example:{unit:'us',na:138,glucose:180,bun:28,measured:320},
    compute(p) {
      const calculated = 2 * p.na + (si(p) ? p.glucoseSI + p.urea : p.glucose / 18 + p.bun / 2.8)
      const rows = [['Độ thẩm thấu tính',calculated,osmol,1]]
      if (p.measured != null) rows.push(['Khoảng trống thẩm thấu',p.measured - calculated,osmol,1])
      return {rows,warnings:['Ở người bệnh đến muộn, khoảng trống thẩm thấu có thể đã về bình thường.']}
    },
    formulas:['Hệ SI dùng 2 × Na⁺ + glucose + urê (đều tính bằng mmol/L)',
      'Khi glucose và BUN tính bằng mg/dL, dùng 2 × Na⁺ + glucose / 18 + BUN / 2,8',
      'Khoảng trống = độ thẩm thấu đo được − độ thẩm thấu tính'],
    notes:['BUN là nitơ urê máu. Phân biệt BUN tính bằng mg/dL và urê tính bằng mmol/L.']
  },
  {
    id:'na-glucose', title:'Natri hiệu chỉnh theo glucose', keywords:'natri Na tăng đường huyết Hillier',
    fields:[choice('unit','Đơn vị glucose',{si:mmol,us:mg},'si'),sodium,...glucose],
    example:{unit:'us',na:128,glucose:600},
    compute(p) {
      const glucoseMg = si(p) ? atCutoff(atCutoff(p.glucoseSI * 18,100),400) : p.glucose
      if (glucoseMg < 100) throw new Error('Công thức dùng cho tăng đường huyết. Kiểm tra glucose và đơn vị.')
      const corrected = coefficient => p.na + coefficient * (glucoseMg - 100) / 100
      const rows = [['Na⁺ hiệu chỉnh (hệ số 1,6)',corrected(1.6),mmol,1]]
      if (glucoseMg > 400) rows.unshift(['Na⁺ hiệu chỉnh (hệ số 2,4)',corrected(2.4),mmol,1])
      return {rows}
    },
    formulas:['Na⁺ hiệu chỉnh = Na⁺ đo được + hệ số × (glucose mg/dL − 100) / 100'],
    notes:['Đổi glucose từ mmol/L sang mg/dL bằng cách nhân 18. Trên 400 mg/dL, sổ tay dùng hệ số 2,4 và có đối chiếu hệ số 1,6.']
  },
  {
    id:'free-water', title:'Thiếu nước tự do', keywords:'tăng natri máu Na tổng nước cơ thể TBW',
    fields:[...waterFields,sodium],
    example:{waterSource:'young',kg:80,na:160},
    compute(p) {
      if (p.na < 140) throw new Error('Na⁺ dưới 140 mmol/L. Không áp dụng công thức thiếu nước với mốc này.')
      const water = totalWater(p)
      return {rows:[['Thiếu nước tự do',water * (p.na / 140 - 1),'L',2],['Tổng nước cơ thể',water,'L',2]],
        warnings:['Công thức bỏ qua lượng nước tiếp tục mất. Kết quả không xác định thể tích hoặc tốc độ truyền dịch.']}
    },
    formulas:['Thiếu nước tự do (L) = tổng nước cơ thể × (Na⁺ / 140 − 1)',waterFormula],
    notes:['Ước tính trong tăng natri máu với mốc Na⁺ 140 mmol/L.']
  },
  {
    id:'adroguemadias', title:'Biến thiên Na⁺ theo Adrogué–Madias', keywords:'natri máu NaCl kali dịch truyền hạ Na',
    fields:[...waterFields,sodium,
      choice('fluid','Thành phần dịch',{custom:'Nhập Na⁺ và K⁺ của dịch',saline:'NaCl 3% (Na⁺ 513 mmol/L, không K⁺)'},'custom'),
      field('naFluid','Na⁺ dịch',mmol,{min:0,show:p => p.fluid === 'custom'}),
      field('kFluid','K⁺ dịch',mmol,{min:0,show:p => p.fluid === 'custom'})
    ],
    example:{waterSource:'young',kg:80,na:112,fluid:'saline'},
    compute(p) {
      const water = totalWater(p)
      const sum = p.fluid === 'saline' ? 513 : p.naFluid + p.kFluid
      return {rows:[
        ['ΔNa⁺ cho 1 L dịch',(sum - p.na) / (water + 1),mmol,2],
        ['Tổng nước cơ thể',water,'L',2],['Na⁺ + K⁺ trong dịch',sum,mmol,1]
      ],warnings:['Mức tăng Na⁺ thực tế có thể vượt dự đoán. Đo lại Na⁺ sau mỗi lần truyền nhanh.',sodiumLimit]}
    },
    formulas:['ΔNa⁺ cho 1 L dịch = (Na⁺ dịch + K⁺ dịch − Na⁺ máu) / (tổng nước cơ thể + 1)',waterFormula],
    notes:['Một lít là thể tích quy ước trong công thức, không phải thể tích truyền đề xuất. NaCl 3% chứa 513 mmol Na⁺/L.']
  },
  {
    id:'na-change', title:'Mức tăng Na⁺ trong 24 giờ', keywords:'hạ natri mạn hủy myelin giới hạn 24 giờ',
    fields:[field('start','Na⁺ ban đầu',mmol,{max:300}),field('end','Na⁺ sau 24 giờ',mmol,{max:300})],
    example:{start:112,end:121},
    compute(p) {
      const limits=[12,10,8]
      const change=limits.reduce((v,limit)=>atCutoff(v,limit,p.end),p.end-p.start)
      const warnings = [sodiumLimit]
      if (change > 8) warnings.push('Mức tăng đã vượt giới hạn 8 mmol/L áp dụng cho nhóm nguy cơ hủy myelin cao.')
      if (change > 12) warnings.push('Mức tăng đã vượt 12 mmol/L trong 24 giờ.')
      else if (change > 10) warnings.push('Mức tăng đã vượt mốc 10 mmol/L trong 24 giờ.')
      return {rows:[['Thay đổi Na⁺ trong 24 giờ',change,mmol,2,[-Infinity,limits.find(x=>change>x)??Infinity]]],warnings}
    },
    formulas:['ΔNa⁺ = Na⁺ sau 24 giờ − Na⁺ ban đầu'],
    notes:['Chỉ so sánh các mẫu cách nhau 24 giờ. Chênh lệch hai mẫu có thể bỏ sót mức tăng cao hơn giữa hai thời điểm.']
  },
  {
    id:'fena', title:'Phân suất thải natri (FENa)', keywords:'trước thận lợi tiểu nhiễm khuẩn huyết natri niệu creatinin',
    fields:[sodium,field('naUrine','Na⁺ niệu',mmol,{min:0}),...creatinineFields],
    example:{na:138,naUrine:15,crUnit:'mg',crBlood:2,crUrine:80},
    compute:p => ({rows:[['FENa',atCutoff(100 * p.naUrine / p.na * crRatio(p),1),'%',2,[1,Infinity]]],
      warnings:['Lợi tiểu hoặc nhiễm khuẩn huyết có thể làm FENa kém tin cậy.']}),
    formulas:['FENa (%) = 100 × (Na⁺ niệu × creatinin máu) / (Na⁺ máu × creatinin niệu)'],
    notes:['FENa < 1% gợi ý nguyên nhân trước thận. Cần đối chiếu với bệnh cảnh.',feNote]
  },
  {
    id:'feurea', title:'Phân suất thải urê (FEUrê)', keywords:'FEUrea trước thận BUN creatinin niệu',
    fields:[
      choice('ureaUnit','Đơn vị urê máu và niệu',{si:mmol,us:mg},'si'),
      field('ureaBloodSI','Urê máu',mmol,{show:p => p.ureaUnit === 'si'}),
      field('ureaUrineSI','Urê niệu',mmol,{min:0,show:p => p.ureaUnit === 'si'}),
      field('ureaBlood','Urê máu',mg,{show:p => p.ureaUnit === 'us'}),
      field('ureaUrine','Urê niệu',mg,{min:0,show:p => p.ureaUnit === 'us',noGrouping:true}),
      ...creatinineFields
    ],
    example:{ureaUnit:'si',ureaBloodSI:10,ureaUrineSI:140,crUnit:'mg',crBlood:2,crUrine:80},
    compute(p) {
      const ratio = p.ureaUnit === 'si' ? p.ureaUrineSI / p.ureaBloodSI : p.ureaUrine / p.ureaBlood
      return {rows:[['FEUrê',atCutoff(100 * ratio * crRatio(p),35),'%',2,[0,35]]]}
    },
    formulas:['FEUrê (%) = 100 × (urê niệu × creatinin máu) / (urê máu × creatinin niệu)'],
    notes:['FEUrê ≤ 35% gợi ý nguyên nhân trước thận. Theo sổ tay, FEUrê không ưu thế hơn FENa.',
      'Dùng cùng đơn vị cho urê máu và niệu. Không ghép BUN với urê toàn phần.',feNote]
  },
  {
    id:'potassium', title:'Ước tính thay đổi kali sau KCl', keywords:'bù kali KCl mEq K',
    fields:[field('kcl','Lượng KCl đã dùng','mEq')],
    example:{kcl:10},
    compute:p => ({rows:[
      ['Mức tăng K⁺ ước tính',p.kcl / 10 * 0.1,'mEq/L',2],
      ['Ngoại suy theo trung vị',p.kcl / 10 * 0.05,'mEq/L',2]
    ],warnings:['Đáp ứng từng người có thể khác xa ước tính. Đối chiếu kali máu đo lại, không suy ngược liều bù.']}),
    formulas:['Mức tăng K⁺ ước tính (mEq/L) = lượng KCl (mEq) / 10 × 0,1'],
    notes:['Mức tăng trung vị ghi nhận trong sổ tay là 0,05 mEq/L mỗi 10 mEq KCl. Ngoại suy tuyến tính chỉ để tham khảo.']
  },
  {
    id:'magnesium', title:'Quy đổi magnesi sulfat', keywords:'magnesi MgSO4 MgSO₄ mmol mEq magnesium',
    fields:[field('mgso4','Lượng MgSO₄','g')],
    example:{mgso4:1},
    compute:p => ({rows:[
      ['Mg²⁺ quy đổi',p.mgso4 * 8.12,'mEq',2],
      ['Lượng Mg²⁺',p.mgso4 * 8.12 / 2,'mmol',2],
      ['Ngoại suy mức tăng Mg máu',p.mgso4 * 0.15,mg,2]
    ],warnings:['Kiểm tra hàm lượng trên nhãn chế phẩm. Mức tăng magnesi máu thực tế cần xác nhận bằng xét nghiệm.']}),
    formulas:['1 g MgSO₄ theo sổ tay tương ứng 8,12 mEq Mg²⁺, xấp xỉ 4 mmol. Mg²⁺ có hóa trị 2 nên số mmol = số mEq / 2.'],
    notes:['Sổ tay ghi nhận mức tăng trung vị 0,15 mg/dL với 1 g MgSO₄ ở ICU. Ngoại suy tuyến tính chỉ để tham khảo.']
  }
]

export default tools.map(tool => ({...tool, group:'electro', section:'11'}))
