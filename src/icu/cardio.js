// Sổ tay ICU người lớn, mục 12 và 13. Dùng số chưa làm tròn cho các bước trung gian.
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
    const ratio=p.pao2/oxygen(p)
    const rows=[['Tỷ số P/F',ratio,'mmHg',1]]
    const warnings=[]
    if(p.peep==null || p.peep<5){
      warnings.push('Chỉ đối chiếu các mức oxy hóa của ARDS khi có PEEP ≥ 5 cmH₂O.')
    } else {
      // A decimal FiO₂ such as 57% can push an exact cut-off one ULP upwards.
      const within=limit=>ratio<=limit*(1+2*Number.EPSILON)
      const level=within(100)?'Nặng':within(200)?'Vừa':within(300)?'Nhẹ':'Trên 300 mmHg'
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

const agents = [
  ['nor','Noradrenalin dạng bazơ',1],['epi','Adrenalin',1],
  ['phenyl','Phenylephrin',0.1],['dopa','Dopamin',0.01],['vaso','Vasopressin',2.5]
]
const nee = {
  ...cardio, id:'norepinephrine-equivalent', title:'Liều noradrenalin tương đương',
  keywords:'nee ne norepinephrine epinephrine base bazơ vận mạch adrenalin phenylephrin dopamin vasopressin sốc',
  fields:agents.map(([key,label])=>({key,label,unit:key==='vaso'?'đơn vị/phút':perKg,min:0,optional:true,wide:true})),
  example:{nor:0.2,vaso:0.03},
  compute:p=>{
    const entered=agents.filter(([key])=>p[key]!=null)
    if(!entered.length) throw new Error('Nhập ít nhất một tốc độ truyền thuốc vận mạch.')
    const total=entered.reduce((sum,[key,,factor])=>sum+p[key]*factor,0)
    const warnings=['Nhập noradrenalin theo khối lượng dạng bazơ. Kiểm tra nhãn vì khối lượng muối bitartrat có thể gấp khoảng hai lần khối lượng dạng bazơ.']
    if(total>0.5+1e-12) warnings.push('Tổng liều vượt mốc 0,5 mcg/kg/phút của sổ tay. Cần đánh giá lâm sàng tình trạng sốc kháng trị.')
    return {rows:[['Noradrenalin tương đương',total,perKg,4]],warnings}
  },
  formulas:['Tổng tương đương = noradrenalin dạng bazơ + adrenalin + phenylephrin / 10 + dopamin / 100 + vasopressin × 2,5.'],
  notes:['Vasopressin tính bằng đơn vị/phút. Các thuốc còn lại tính bằng mcg/kg/phút. Chỉ cộng các thuốc đã nhập và đang truyền đồng thời.', 'Dùng để ước tính tổng mức hỗ trợ vận mạch. Không dùng trực tiếp làm liều thay thế từng thuốc.']
}

const syringe = {
  ...cardio, id:'syringe-rate', title:'Tốc độ bơm tiêm điện',keywords:'vận mạch truyền dịch bơm tiêm nồng độ pha ml giờ noradrenalin',
  fields:[
    {key:'dose',label:'Liều đã chỉ định',unit:perKg,wide:true},
    {key:'weight',label:'Cân nặng tính liều',unit:'kg'},
    {key:'mix',label:'Nồng độ thuốc',choices:{amount:'Từ cách pha',known:'Đã biết'},initial:'amount'},
    {key:'amount',label:'Lượng thuốc',unit:'mg',show:p=>p.mix==='amount'},
    {key:'volume',label:'Thể tích sau pha',unit:'mL',show:p=>p.mix==='amount'},
    {key:'concentration',label:'Nồng độ sau pha',unit:'mcg/mL',show:p=>p.mix==='known'}
  ],
  example:{dose:0.2,weight:80,amount:4,volume:50},
  compute:p=>{
    const concentration=p.mix==='amount'?p.amount*1000/p.volume:p.concentration
    const rate=p.dose*p.weight*60/concentration
    return {rows:[['Tốc độ bơm',rate,'mL/giờ',3],['Nồng độ sau pha',concentration,'mcg/mL',3]],
      warnings:['Đối chiếu y lệnh, đơn vị, hàm lượng và thể tích cuối trước khi cài bơm. Liều và nồng độ phải cùng tính theo dạng bazơ hoặc cùng tính theo dạng muối.']}
  },
  formulas:['Nồng độ (mcg/mL) = lượng thuốc (mg) × 1.000 / thể tích sau pha (mL).',
    'Tốc độ (mL/giờ) = liều (mcg/kg/phút) × cân nặng (kg) × 60 / nồng độ (mcg/mL).'],
  notes:['Chỉ dùng cho y lệnh tính bằng mcg/kg/phút. Không nhập liều theo đơn vị/phút hoặc mcg/phút.']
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
    {key:'dose',label:'Liều ban đầu',unit:'mg'}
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
      key,label:'Liều '+name+' IV',unit,wide:true,show:p=>p.from===key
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
