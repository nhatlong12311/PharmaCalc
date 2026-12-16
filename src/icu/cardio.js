// Sổ tay ICU người lớn, mục 12 và 13. Dùng số chưa làm tròn cho các bước trung gian.
import {atCutoff} from './precision.js'

const cardio = {group:'cardio', section:'12'}
const nutrition = {group:'nutrition', section:'13'}
const perKg = 'mcg/kg/phút'

const qtc = {
  ...cardio, id:'qtc', title:'QTc và hiệu chỉnh QRS rộng',
  keywords:'điện tâm đồ ecg ekg bazett fridericia framingham hodges bogossian jt nhịp tim rr',
  fields:[
    {key:'rateMode',label:'Dữ liệu nhịp',choices:{hr:'Nhịp tim',rr:'Khoảng RR'},initial:'hr'},
    {key:'qt',label:'QT đo được',unit:'ms',min:1,max:2000},
    {key:'hr',label:'Nhịp tim',unit:'lần/phút',max:400,show:p=>p.rateMode==='hr'},
    {key:'rr',label:'Khoảng RR',unit:'giây',min:0.15,max:10,show:p=>p.rateMode==='rr'},
    {key:'adjust',label:'Hiệu chỉnh QRS',choices:{none:'Không hiệu chỉnh',wide:'QRS rộng · Bogossian'},initial:'none'},
    {key:'qrs',label:'Độ rộng QRS',unit:'ms',min:1,max:1000,show:p=>p.adjust==='wide'}
  ],
  example:{qt:440,hr:100},
  compute:p=>{
    const rr=p.rateMode==='hr'?60/p.hr:p.rr
    const hr=p.rateMode==='hr'?p.hr:60/p.rr
    const wide=p.adjust==='wide'
    if(wide && p.qrs>=p.qt) throw new Error('Độ rộng QRS phải nhỏ hơn QT đo được.')
    const qt=wide?p.qt-0.485*p.qrs:p.qt
    if(qt+154*(1-rr)<=0 || qt+1.75*(hr-60)<=0)
      throw new Error('QTc tính được không dương. Kiểm tra lại QT, đơn vị RR và nhịp tim.')
    const rows=[
      ['QTc Fridericia',qt/Math.cbrt(rr),'ms',0],
      ['QTc Framingham',qt+154*(1-rr),'ms',0],
      ['QTc Bazett',qt/Math.sqrt(rr),'ms',0],
      ['QTc Hodges',qt+1.75*(hr-60),'ms',0],
      ['Khoảng RR',rr,'giây',3],['Nhịp tim',hr,'lần/phút',1]
    ]
    const warnings=[]
    if(hr>85) warnings.push('Nhịp trên 85 lần/phút có thể khiến Bazett ước tính quá cao. Ưu tiên Fridericia hoặc Framingham.')
    if(wide){
      rows.push(['QT sau hiệu chỉnh QRS',qt,'ms',1],['Khoảng JT',p.qt-p.qrs,'ms',1])
      warnings.push('Các QTc trên dùng QT đã hiệu chỉnh theo Bogossian. Phương pháp này chưa được thẩm định với kết cục loạn nhịp.')
    }
    return {rows,warnings}
  },
  formulas:[
    'RR (giây) = 60 / nhịp tim (lần/phút). QT và QRS tính bằng ms.',
    'Với QRS rộng, có thể dùng QT theo Bogossian = QT đo − 0,485 × QRS trước khi tính QTc. JT = QT đo − QRS.',
    'Fridericia = QT / ∛RR. Framingham = QT + 154 × (1 − RR).',
    'Bazett = QT / √RR. Hodges = QT + 1,75 × (nhịp tim − 60).'
  ],
  notes:['Khi rung nhĩ, tính QTc riêng cho nhiều nhịp rồi lấy trung bình bằng cùng một công thức.']
}

const atrialFibrillation = {
  ...cardio, id:'qtc-af', title:'QTc trung bình khi rung nhĩ', keywords:'af ecg rr nhịp tim',
  fields:[1,2,3,4,5,6].map(i=>({
    key:'beat'+i,label:'QTc nhịp '+i,unit:'ms',min:1,max:2000,optional:i>2
  })),
  example:{beat1:439,beat2:448,beat3:442,beat4:451},
  compute:p=>{
    const beats=Object.values(p).filter(Number.isFinite)
    return {rows:[['QTc trung bình',beats.reduce((a,b)=>a+b,0)/beats.length,'ms',1],['Số nhịp đã nhập',beats.length,'nhịp',0]]}
  },
  formulas:['QTc trung bình = tổng QTc của các nhịp / số nhịp đã nhập.'],
  notes:['Nhập các QTc đã hiệu chỉnh theo cùng một phương pháp. Không nhập QT thô.']
}

const map = {
  ...cardio, id:'map', title:'Huyết áp trung bình (MAP)',keywords:'huyết động tâm thu tâm trương mean arterial pressure',
  fields:[
    {key:'sbp',label:'HA tâm thu',unit:'mmHg'},
    {key:'dbp',label:'HA tâm trương',unit:'mmHg'}
  ],
  example:{sbp:120,dbp:75},
  compute:p=>{
    if(p.sbp<=p.dbp) throw new Error('Huyết áp tâm thu phải lớn hơn huyết áp tâm trương.')
    return {rows:[['Huyết áp trung bình',p.dbp+(p.sbp-p.dbp)/3,'mmHg',1]]}
  },
  formulas:['MAP = HA tâm trương + (HA tâm thu − HA tâm trương) / 3.'],
  notes:['Đây là ước tính từ huyết áp tâm thu và tâm trương của cùng một lần đo.']
}

const oxygenFields = [
  {key:'oxygenUnit',label:'Đơn vị FiO₂',choices:{percent:'Phần trăm (%)',fraction:'Phân số (0,21–1)'},initial:'percent'},
  {key:'oxygenPct',label:'FiO₂',unit:'%',min:21,max:100,show:p=>p.oxygenUnit==='percent'},
  {key:'oxygenFraction',label:'FiO₂',min:0.21,max:1,placeholder:'0,21–1',show:p=>p.oxygenUnit==='fraction'},
  {key:'pao2',label:'PaO₂ động mạch',unit:'mmHg'}
]
const oxygen = p=>p.oxygenUnit==='percent'?p.oxygenPct/100:p.oxygenFraction
const pf = {
  ...cardio, id:'pf-ratio',title:'Tỷ số PaO₂/FiO₂ (P/F)',keywords:'ards pf oxy hóa máu hô hấp peep berlin pao2 fio2',
  fields:[...oxygenFields,{key:'peep',label:'PEEP',unit:'cmH₂O',min:0,optional:true}],
  example:{oxygenPct:40,pao2:80,peep:5},
  compute:p=>{
    // Correct only floating-point noise at exact boundaries such as 57 / 0.57.
    const raw=p.pao2/oxygen(p)
    const limits=[300,200,100]
    const ratio=limits.reduce((value,limit)=>atCutoff(value,limit),raw)
    const rows=[['Tỷ số P/F',ratio,'mmHg',1,[0,limits.find(x=>ratio>x)??Infinity]]]
    const warnings=[]
    if(p.peep==null || p.peep<5){
      warnings.push('Chỉ đối chiếu các mức oxy hóa của ARDS khi có PEEP ≥ 5 cmH₂O.')
    } else {
      const level=ratio<=100?'Nặng':ratio<=200?'Vừa':ratio<=300?'Nhẹ':'Trên 300 mmHg'
      rows.push(['Mức theo tiêu chí oxy hóa',level])
      warnings.push('P/F và PEEP riêng lẻ chưa đủ để chẩn đoán ARDS. Cần đánh giá đầy đủ các tiêu chí Berlin.')
    }
    return {rows,warnings}
  },
  formulas:['P/F = PaO₂ (mmHg) / FiO₂ dạng phân số. Đổi phần trăm sang phân số bằng cách chia cho 100.'],
  notes:['Dùng PaO₂ và FiO₂ tại cùng thời điểm. Với PEEP ≥ 5 cmH₂O, mức nhẹ có 200 < P/F ≤ 300, vừa có 100 < P/F ≤ 200, nặng có P/F ≤ 100.']
}

const gradient = {
  ...cardio, id:'aa-gradient',title:'Chênh áp oxy phế nang – động mạch',keywords:'a-a gradient aa pao2 paco2 fio2 hô hấp khí máu',
  fields:[
    ...oxygenFields,
    {key:'paco2',label:'PaCO₂ động mạch',unit:'mmHg'},
    {key:'pressure',label:'Áp suất khí quyển',unit:'mmHg'},
    {key:'age',label:'Tuổi khi thở khí trời',unit:'tuổi',min:18,max:120,integer:true,optional:true}
  ],
  example:{oxygenPct:21,pao2:85,paco2:40,pressure:760,age:60},
  compute:p=>{
    const fio2=oxygen(p)
    const alveolar=fio2*(p.pressure-47)-p.paco2/0.8
    if(alveolar<=0) throw new Error('PAO₂ phế nang không dương. Kiểm tra lại áp suất khí quyển, FiO₂ và PaCO₂.')
    const gap=alveolar-p.pao2
    const rows=[['Chênh áp A–a',gap,'mmHg',1],['PAO₂ phế nang',alveolar,'mmHg',1]]
    const warnings=[]
    if(p.age!=null && fio2===0.21) rows.push(['Tham khảo theo tuổi khi thở khí trời',2.5+0.21*p.age,'mmHg',1])
    if(p.age!=null && fio2!==0.21) warnings.push('Mốc theo tuổi chỉ áp dụng khi thở khí trời (FiO₂ 21%).')
    if(gap<0) warnings.push('Chênh áp âm. Kiểm tra lại FiO₂, khí máu và áp suất khí quyển tại thời điểm lấy mẫu.')
    return {rows,warnings}
  },
  formulas:[
    'PAO₂ = FiO₂ dạng phân số × (áp suất khí quyển − 47) − PaCO₂ / 0,8.',
    'Chênh áp A–a = PAO₂ phế nang − PaO₂ động mạch.',
    'Mốc tham khảo khi thở khí trời ≈ 2,5 + 0,21 × tuổi (mmHg).'
  ],
  notes:['Nhập áp suất khí quyển tại nơi đo. 760 mmHg là giá trị tham khảo ở mực nước biển.']
}

// Sổ tay bơm tiêm điện, mục 1.4 và 2. Không dùng chung hệ số giữa NEE và VIS.
const models = {goradia:'NEE · Goradia 2021',kotani:'NEE · Kotani 2023',vis:'Điểm VIS'}
const norForms = {base:'Bazơ hoặc đã quy về bazơ',tartrate:'Tartrat (÷ 2)',bitartrate:'Bitartrat (÷ 1,89)',chloride:'Hydroclorid (÷ 1,22)'}
const saltFactors = {base:1,tartrate:2,bitartrate:1.89,chloride:1.22}
const agents = [
  {key:'nor',label:'Noradrenalin'},
  {key:'epi',label:'Adrenalin'},
  {key:'dopa',label:'Dopamin'},
  {key:'phenyl',label:'Phenylephrin',show:p=>p.model!=='vis'},
  {key:'angII',label:'Angiotensin II',unit:'ng/kg/phút',show:p=>p.model==='kotani'},
  {key:'terli',label:'Terlipressin',show:p=>p.model==='kotani'},
  {key:'dobutamine',label:'Dobutamin',show:p=>p.model==='vis'},
  {key:'milrinone',label:'Milrinon',show:p=>p.model==='vis'},
  {key:'vaso',label:'Vasopressin · liều toàn thân',unit:'đơn vị/phút'}
]
const positiveInput=value=>Number(String(value).replace(',','.'))>0
const nee = {
  ...cardio, id:'norepinephrine-equivalent', title:'Noradrenalin tương đương (NEE) và VIS',
  keywords:'nee vis ne norepinephrine epinephrine base bazơ muối tartrat vận mạch adrenalin phenylephrin dopamin vasopressin sốc kotani goradia angiotensin terlipressin dobutamin milrinon',
  fields:[
    {key:'model',label:'Công thức',choices:models,initial:'goradia',wide:true},
    ...agents.flatMap(agent=>{
      const field={unit:perKg,min:0,optional:true,wide:true,...agent}
      if(agent.key!=='nor') return [field]
      return [field,{key:'norForm',label:'Dạng noradrenalin đã nhập',choices:norForms,initial:'base',
        show:p=>positiveInput(p.nor)}]
    }),
    {key:'vasoWeight',label:'Cân nặng để tính VIS',unit:'kg',show:p=>p.model==='vis'&&positiveInput(p.vaso)}
  ],
  example:{nor:0.2,vaso:0.03},
  exampleFor({model='goradia'}){
    if(model==='goradia')return this.example
    return {model,nor:0.3,epi:0.1,vaso:0.03,...(model==='vis'?{vasoWeight:60}:{})}
  },
  compute:p=>{
    if(!agents.some(({key})=>p[key]!=null)) throw new Error('Nhập ít nhất một tốc độ truyền thuốc đang dùng.')
    const {nor=0,epi=0,dopa=0,phenyl=0,angII=0,terli=0,dobutamine=0,milrinone=0,vaso=0}=p
    const base=nor/saltFactors[p.norForm??'base']
    const rows=[],warnings=[]
    if(p.model==='vis'){
      // Keep the pump input in units/min for all three models and normalize only here.
      const vasoKg=vaso>0?vaso/p.vasoWeight:0
      const vis=dopa+dobutamine+100*(epi+base)+10*milrinone+10000*vasoKg
      rows.push(['Điểm VIS',vis,'điểm',3])
      if(vaso>0){
        rows.push(['Vasopressin theo cân nặng',vasoKg,'đơn vị/kg/phút',7])
        warnings.push('VIS đã chia liều vasopressin toàn thân cho cân nặng. Chỉ nhập đơn vị/phút, không nhập đơn vị/kg/phút.')
      }
    } else {
      const sum=base+epi+dopa/100+vaso*2.5+
        (p.model==='kotani'?phenyl*0.06+angII*0.0025+terli*10:phenyl/10)
      const total=atCutoff(sum,0.5)
      rows.push([models[p.model],total,perKg,4,[0,0.5]])
      if(p.model==='goradia'&&total>0.5)
        warnings.push('Tổng liều vượt mốc 0,5 mcg/kg/phút của sổ tay. Cần đánh giá lâm sàng tình trạng sốc kháng trị.')
      warnings.push('NEE ước tính mức hỗ trợ vận mạch. Không dùng trực tiếp làm liều thay thế từng thuốc.')
    }
    if(nor>0){
      if(p.norForm!=='base') rows.push(['Noradrenalin quy về bazơ',base,perKg,5])
      warnings.push('Đối chiếu dạng muối và lượng tương đương dạng bazơ trên nhãn. Hệ số muối chỉ gần đúng. Không quy đổi hai lần.')
    }
    if(vaso>0.07) warnings.push('Kiểm tra đơn vị vasopressin. Với sốc nhiễm khuẩn, dữ liệu trên 0,07 đơn vị/phút còn hạn chế.')
    return {rows,warnings}
  },
  formulas:[
    'NEE Goradia = noradrenalin + adrenalin + dopamin / 100 + phenylephrin / 10 + 2,5 × vasopressin.',
    'NEE Kotani = noradrenalin + adrenalin + dopamin / 100 + 0,06 × phenylephrin + 2,5 × vasopressin + 0,0025 × angiotensin II + 10 × terlipressin.',
    'VIS = dopamin + dobutamin + 100 × (adrenalin + noradrenalin) + 10 × milrinon + 10 000 × vasopressin theo kg.',
    'Nhập vasopressin theo đơn vị/phút. Riêng VIS chia liều này cho cân nặng để có đơn vị/kg/phút. Angiotensin II dùng ng/kg/phút. Các thuốc khác dùng mcg/kg/phút.'
  ],
  notes:[
    'Chỉ nhập các thuốc truyền đồng thời. Các hệ số NEE chưa được thẩm định theo kết cục lâm sàng.',
    'Dùng noradrenalin dạng bazơ. Khi chỉ có hàm lượng muối, sổ tay ước tính bazơ bằng tartrat / 2, bitartrat / 1,89 hoặc hydroclorid / 1,22. Nếu nhãn đã ghi lượng tương đương bazơ thì dùng trực tiếp lượng này.'
  ]
}

// Sổ tay bơm tiêm điện, mục 1. Khóa nhập riêng cho từng đơn vị để không
// diễn giải lại liều cũ khi đổi giữa mg, mcg, đơn vị, phút, giờ và theo kg.
const doseUnits = {
  dose:{mass:'mcg',kg:true,minute:true},
  mcgMin:{mass:'mcg',minute:true},
  mgKgHour:{mass:'mg',kg:true},
  mgHour:{mass:'mg',noGrouping:true},
  mcgKgHour:{mass:'mcg',kg:true},
  mcgHour:{mass:'mcg',noGrouping:true},
  unitsKgHour:{mass:'đơn vị',kg:true},
  unitsHour:{mass:'đơn vị',noGrouping:true},
  unitsMin:{mass:'đơn vị',minute:true}
}
const doseLabel=({mass,kg,minute})=>mass+(kg?'/kg':'')+(minute?'/phút':'/giờ')
const doseChoices=Object.fromEntries(Object.entries(doseUnits).map(([key,spec])=>[key,doseLabel(spec)]))
const byUnits=p=>doseUnits[p.doseUnit]?.mass==='đơn vị'
const concentrationKeys={mcg:'concentration',mg:'concentrationMg','đơn vị':'concentrationUnits'}

// Liều, số ống, lượng mỗi ống (mg hoặc đơn vị). Mẫu 50 mL, 60 kg của sổ tay bơm tiêm.
const pumpExamples={
  dose:[0.25,10,1],mcgMin:[10,10,1],
  mgKgHour:[0.05,10,5],mgHour:[5,10,5],
  mcgKgHour:[1.4,10,0.1],mcgHour:[100,10,0.1],
  unitsKgHour:[18,1,25000],unitsHour:[1080,1,25000]
}
const syringe = {
  ...cardio, id:'syringe-rate', title:'Liều và tốc độ bơm tiêm điện',
  keywords:'vận mạch truyền dịch bơm tiêm nồng độ pha ml giờ noradrenalin adrenalin midazolam fentanyl heparin vasopressin số ống',
  fields:[
    {key:'direction',label:'Cần tính',choices:{rate:'Tốc độ bơm',dose:'Liều đang truyền'},initial:'rate'},
    {key:'doseUnit',label:'Đơn vị liều',choices:doseChoices,initial:'dose'},
    ...Object.entries(doseChoices).map(([key,unit])=>({
      key,label:'Liều đã chỉ định',unit,noGrouping:doseUnits[key].noGrouping,show:p=>p.direction==='rate'&&p.doseUnit===key
    })),
    {key:'pump',label:'Tốc độ đang chạy',unit:'mL/giờ',show:p=>p.direction==='dose'},
    {key:'weight',label:'Cân nặng tính liều',unit:'kg',show:p=>doseUnits[p.doseUnit]?.kg},
    {key:'mix',label:'Cách nhập nồng độ',choices:{amount:'Tổng lượng thuốc',ampoules:'Theo số ống',known:'Biết nồng độ'},initial:'amount'},
    {key:'ampoules',label:'Số ống nguyên',integer:true,noGrouping:true,show:p=>p.mix==='ampoules'},
    {key:'perAmpoule',label:'Hàm lượng mỗi ống',unit:'mg',noGrouping:true,show:p=>p.mix==='ampoules'&&!byUnits(p)},
    {key:'unitsPerAmpoule',label:'Hàm lượng mỗi ống',unit:'đơn vị',noGrouping:true,show:p=>p.mix==='ampoules'&&byUnits(p)},
    {key:'amount',label:'Tổng lượng thuốc',unit:'mg',noGrouping:true,show:p=>p.mix==='amount'&&!byUnits(p)},
    {key:'unitAmount',label:'Tổng lượng thuốc',unit:'đơn vị',noGrouping:true,show:p=>p.mix==='amount'&&byUnits(p)},
    {key:'volume',label:'Thể tích sau pha',unit:'mL',noGrouping:true,show:p=>p.mix!=='known'},
    ...Object.entries(concentrationKeys).map(([mass,key])=>({
      key,label:'Nồng độ sau pha',unit:mass+'/mL',noGrouping:true,show:p=>p.mix==='known'&&doseUnits[p.doseUnit]?.mass===mass
    }))
  ],
  example:{dose:0.2,weight:80,amount:4,volume:50},
  exampleFor({direction='rate',doseUnit='dose',mix='amount'}){
    if(direction==='rate'&&doseUnit==='dose'&&mix==='amount')return this.example
    const result={direction,doseUnit,mix}
    if(doseUnit==='unitsMin')return {...result,mix:'known',concentrationUnits:1,
      ...(direction==='rate'?{unitsMin:0.03}:{pump:1.8})}
    const [dose,ampoules,each]=pumpExamples[doseUnit]
    const {mass,kg}=doseUnits[doseUnit]
    if(kg)result.weight=60
    if(direction==='rate')result[doseUnit]=dose
    else result.pump=byUnits(result)?2.16:5
    if(mix==='known')result[concentrationKeys[mass]]=ampoules*each*(mass==='mcg'?1000:1)/50
    else {
      result.volume=50
      if(mix==='ampoules'){
        result.ampoules=ampoules
        result[byUnits(result)?'unitsPerAmpoule':'perAmpoule']=each
      } else result[byUnits(result)?'unitAmount':'amount']=ampoules*each
    }
    return result
  },
  compute:p=>{
    const {mass,kg,minute}=doseUnits[p.doseUnit]
    let concentration=p[concentrationKeys[mass]]
    if(p.mix!=='known'){
      const total=p.mix==='ampoules'?p.ampoules*(p.perAmpoule??p.unitsPerAmpoule):(p.amount??p.unitAmount)
      concentration=total*(mass==='mcg'?1000:1)/p.volume
    }
    const factor=(kg?p.weight:1)*(minute?60:1)
    const rows=p.direction==='rate'
      ? [['Tốc độ bơm',p[p.doseUnit]*factor/concentration,'mL/giờ',3]]
      : [['Liều đang truyền',p.pump*concentration/factor,doseChoices[p.doseUnit],5]]
    rows.push(['Nồng độ sau pha',concentration,mass+'/mL',4])
    if(p.direction==='dose'&&kg) rows.push(['Liều toàn thân',p.pump*concentration/(minute?60:1),doseLabel({mass,minute}),4])
    const warnings=['Đối chiếu y lệnh, hàm lượng, thể tích cuối và quy trình pha của khoa trước khi cài bơm.']
    if(mass==='mcg'&&minute)
      warnings.push('Noradrenalin cần dùng cùng dạng bazơ cho cả liều và nồng độ. Nhãn adrenalin dùng cân nặng lý tưởng khi tính theo kg.')
    return {rows,warnings}
  },
  formulas:[
    'Nồng độ = tổng lượng thuốc / thể tích sau pha. Nếu dùng ống nguyên, tổng lượng = số ống × hàm lượng mỗi ống. Đổi mg sang mcg bằng cách nhân 1 000.',
    'Liều = tốc độ bơm (mL/giờ) × nồng độ / hệ số. Tốc độ bơm = liều × hệ số / nồng độ.',
    'Hệ số bắt đầu bằng 1. Nhân với cân nặng khi tính theo kg và nhân với 60 khi tính theo phút.'
  ],
  notes:[
    'Nhập thể tích cuối, gồm cả thuốc và dung môi. Với ống lẻ, nhập tổng lượng thuốc thực dùng. Kiểm tra nhãn từng ống vì 10 ống 4 mg cho nồng độ gấp 4 lần 10 ống 1 mg ở cùng thể tích.',
    'Nồng độ trong ví dụ chỉ để kiểm tra phép tính. Không dùng làm chuẩn pha thuốc tại khoa.'
  ]
}

const steroids = {
  hydrocortisone:['Hydrocortison',20],prednisolone:['Prednisolon',5],
  methylprednisolone:['Methylprednisolon',4],dexamethasone:['Dexamethason',0.75]
}

const glucocorticoid = {
  ...nutrition, id:'glucocorticoid',title:'Quy đổi glucocorticoid',
  keywords:'corticosteroid corticoid hydrocortison prednisolon methylprednisolon dexamethason',
  fields:[
    {key:'steroid',label:'Thuốc ban đầu',choices:Object.fromEntries(Object.entries(steroids).map(([k,[name]])=>[k,name])),initial:'hydrocortisone'},
    {key:'dose',label:'Liều ban đầu',unit:'mg',noGrouping:true}
  ],
  example:{steroid:'hydrocortisone',dose:20},
  compute:p=>{
    const unit=p.dose/steroids[p.steroid][1]
    const rows=Object.entries(steroids).filter(([k])=>k!==p.steroid).map(([, [name,ratio]])=>[name+' tương đương',unit*ratio,'mg',3])
    return {rows,warnings:['Không áp dụng cho đường tiêm bắp hoặc tiêm nội khớp.']}
  },
  formulas:['Hydrocortison 20 mg ≈ prednisolon 5 mg ≈ methylprednisolon 4 mg ≈ dexamethason 0,75 mg.'],
  notes:['Các tỷ lệ ước tính hiệu lực chống viêm. Cần xét thêm thời gian tác dụng và chỉ định điều trị.']
}

const opioids = {
  morphine:['Morphin',10,'mg'], hydromorphone:['Hydromorphon',1.5,'mg'], fentanyl:['Fentanyl',100,'mcg']
}
const opioidChoices=Object.fromEntries(Object.entries(opioids).map(([k,[name, ,unit]])=>[k,name+' ('+unit+')']))
const opioid = {
  ...nutrition, id:'opioid-iv',title:'Quy đổi opioid tĩnh mạch',
  keywords:'morphin hydromorphon fentanyl giảm đau iv tương đương',
  fields:[
    {key:'from',label:'Opioid IV ban đầu',choices:opioidChoices,initial:'morphine',wide:true},
    ...Object.entries(opioids).map(([key,[name,,unit]])=>({
      key,label:'Liều '+name+' IV',unit,wide:true,noGrouping:unit==='mcg',show:p=>p.from===key
    })),
    {key:'to',label:'Opioid IV đối chiếu',choices:opioidChoices,initial:'hydromorphone',wide:true}
  ],
  example:{from:'morphine',morphine:10,to:'fentanyl'},
  compute:p=>{
    if(p.from===p.to) throw new Error('Chọn hai opioid tĩnh mạch khác nhau.')
    const [name,ratio,unit]=opioids[p.to]
    const value=p[p.from]*ratio/opioids[p.from][1]
    return {
      rows:[[name+' IV tương đương lý thuyết',value,unit,4]],
      warnings:[
        'Không dùng trực tiếp kết quả làm liều chuyển thuốc. Do dung nạp chéo không hoàn toàn, sổ tay lưu ý giảm 25–50% liều tương đương khi đổi opioid. Cần cá thể hóa và theo dõi an thần, hô hấp.',
        'Chỉ quy đổi giữa các thuốc tĩnh mạch trong cùng khoảng thời gian. Fentanyl tính bằng mcg, morphin và hydromorphon tính bằng mg.'
      ]
    }
  },
  formulas:['Morphin IV 10 mg ≈ hydromorphon IV 1,5 mg ≈ fentanyl IV 100 mcg.'],
  notes:['Kết quả là ước tính tương đương giảm đau trước khi điều chỉnh do dung nạp chéo. Không áp dụng cho đường uống, miếng dán hoặc các đường dùng khác.']
}

const energy = {
  ...nutrition,id:'drug-calories',title:'Năng lượng từ propofol, dextrose và citrat',
  keywords:'propofol 1% kcal calo năng lượng ngoài dinh dưỡng glucose dextrose citrat citrate',
  fields:[
    {key:'propofol',label:'Propofol 1% trung bình trong 24 giờ',unit:'mL/giờ',min:0,optional:true,wide:true},
    {key:'dextrose',label:'Dextrose',unit:'g/ngày',min:0,optional:true},
    {key:'citrate',label:'Citrat',unit:'mmol/ngày',min:0,optional:true}
  ],
  example:{propofol:15},
  compute:p=>{
    const parts=[]
    if(p.propofol!=null) parts.push(['Propofol 1%',p.propofol*24*1.1,'kcal/ngày',1])
    if(p.dextrose!=null) parts.push(['Dextrose',p.dextrose*3.4,'kcal/ngày',1])
    if(p.citrate!=null) parts.push(['Citrat',p.citrate*0.59,'kcal/ngày',1])
    if(!parts.length) throw new Error('Nhập ít nhất một nguồn năng lượng.')
    return {rows:parts.length===1?parts:[['Tổng từ các nguồn đã nhập',parts.reduce((sum,r)=>sum+r[1],0),'kcal/ngày',1],...parts]}
  },
  formulas:['Propofol 1% (kcal/ngày) = tốc độ trung bình (mL/giờ) × 24 × 1,1.',
    'Dextrose cung cấp 3,4 kcal/g. Citrat cung cấp 0,59 kcal/mmol.'],
  notes:['Nếu truyền propofol ngắt quãng, lấy tổng thể tích truyền trong ngày chia cho 24 để tính tốc độ trung bình. Chỉ cộng các nguồn đã nhập khi đánh giá tổng năng lượng cung cấp.']
}

const nitrogen = {
  ...nutrition,id:'nitrogen-balance',title:'Cân bằng nitơ',keywords:'đạm dinh dưỡng protein nitơ urê niệu uun nitrogen',
  fields:[
    {key:'protein',label:'Đạm trong 24 giờ',unit:'g',min:0},
    {key:'uun',label:'Nitơ urê niệu 24 giờ',unit:'g N',min:0}
  ],
  example:{protein:100,uun:14},
  compute:p=>({
    rows:[['Cân bằng nitơ',p.protein/6.25-(p.uun+4),'g N/ngày',2],
      ['Nitơ đưa vào',p.protein/6.25,'g N/ngày',2],['Nitơ mất ước tính',p.uun+4,'g N/ngày',2]],
    warnings:['Chưa tính lượng nitơ mất qua CRRT hoặc dẫn lưu.']
  }),
  formulas:['Cân bằng nitơ (g N/ngày) = đạm (g/ngày) / 6,25 − (nitơ urê niệu 24 giờ + 4).'],
  notes:['Dùng lượng nitơ trong urê niệu (UUN) thu đủ 24 giờ. Không nhập khối lượng toàn phần hoặc nồng độ urê.']
}

export default [qtc,atrialFibrillation,map,pf,gradient,nee,syringe,glucocorticoid,opioid,energy,nitrogen]
