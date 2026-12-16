// Các công thức lấy từ mục 3, 6 và 7 của sổ tay ICU người lớn.
const volume = {key:'vd',label:'Thể tích phân bố (Vd)',unit:'L'}
const elimination = {key:'ke',label:'Hằng số thải trừ (ke)',unit:'giờ⁻¹'}
const actualWeight = {key:'weight',label:'Cân nặng thực tế',unit:'kg',min:10,max:300,wide:true}
const oneCompartment = 'Giả định mô hình một ngăn, thải trừ bậc nhất và các thông số dược động học ổn định.'
const polymyxinNotice = 'Polymyxin B khác với colistin. Không dùng hệ số quy đổi của colistin cho polymyxin B.'
const pk = [
  {
    id:'pk-elimination',section:'3',title:'Thải trừ và thời gian bán thải',
    keywords:'ke t1/2 t½ CL Vd thanh thải nồng độ trạng thái ổn định dược động học',
    fields:[
      {key:'method',label:'Dữ liệu sẵn có',wide:true,choices:{pair:'Hai nồng độ đo được',known:'Đã biết ke'},initial:'pair'},
      {key:'c1',label:'Nồng độ đầu (C₁)',unit:'mg/L',show:p=>p.method==='pair'},
      {key:'c2',label:'Nồng độ sau (C₂)',unit:'mg/L',show:p=>p.method==='pair'},
      {key:'hours',label:'Thời gian giữa hai mẫu',unit:'giờ',show:p=>p.method==='pair'},
      {...elimination,show:p=>p.method==='known'},
      {...volume,optional:true,placeholder:'Nếu có'}
    ],
    example:{method:'pair',c1:30,c2:15,hours:6,vd:50},
    compute:p=>{
      if(p.method==='pair' && p.c2>=p.c1) throw new Error('C₂ phải nhỏ hơn C₁. Kiểm tra thứ tự, thời điểm lấy mẫu và liều xen giữa.')
      const ke=p.method==='pair'?Math.log(p.c1/p.c2)/p.hours:p.ke
      const half=0.693/ke
      const rows=[
        ['Thời gian bán thải',half,'giờ',2],
        ['Hằng số thải trừ',ke,'giờ⁻¹',5]
      ]
      if(p.vd!==undefined) rows.push(['Thanh thải (CL)',ke*p.vd,'L/giờ',3])
      rows.push(['Đạt ổn định sau khoảng 4 × t½',4*half,'giờ',1],['Mốc 5 × t½',5*half,'giờ',1])
      return {rows}
    },
    formulas:['ke = ln(C₁ / C₂) / Δt','t½ = 0,693 / ke','CL = ke × Vd','Thời gian đạt trạng thái ổn định ≈ 4–5 × t½.'],
    notes:[oneCompartment,'Hai mẫu cần ở cùng pha thải trừ, sau phân bố và không có liều xen giữa. Nhập Vd bằng lít để tính CL.']
  },
  {
    id:'pk-loading',section:'3',title:'Liều nạp và liều thay thế',
    keywords:'LD loading dose Vd nồng độ đích bù thuốc',
    fields:[
      {key:'kind',label:'Phép tính',wide:true,choices:{load:'Liều nạp',replace:'Liều thay thế theo nồng độ'},initial:'load'},
      volume,
      {key:'target',label:'Nồng độ đích',unit:'mg/L'},
      {key:'measured',label:'Nồng độ đo',unit:'mg/L',min:0,show:p=>p.kind==='replace'}
    ],
    example:{kind:'replace',vd:40,target:20,measured:12},
    compute:p=>{
      if(p.kind==='load')return {rows:[['Liều nạp lý thuyết',p.vd*p.target,'mg',2]]}
      const delta=p.target-p.measured
      if(delta<=0)return {rows:[['Nồng độ đo','Bằng hoặc cao hơn đích']],warnings:['Không có chênh lệch dương để tính liều bù. Kiểm tra lại nồng độ và thời điểm lấy mẫu.']}
      return {rows:[['Liều thay thế lý thuyết',p.vd*delta,'mg',2],['Chênh lệch nồng độ',delta,'mg/L',3]]}
    },
    formulas:['Liều nạp = Vd × nồng độ đích.','Liều thay thế = Vd × (nồng độ đích − nồng độ đo).'],
    notes:[oneCompartment,'Nhập tổng Vd của người bệnh bằng lít, không dùng L/kg. Công thức lý thuyết chưa xét tốc độ truyền, sinh khả dụng hay giới hạn liều riêng của thuốc.']
  },
  {
    id:'pk-css',section:'3',title:'Nồng độ khi truyền liên tục',
    keywords:'Css trạng thái ổn định CL tốc độ truyền',
    fields:[{key:'rate',label:'Tốc độ truyền',unit:'mg/giờ',noGrouping:true},{key:'cl',label:'Thanh thải (CL)',unit:'L/giờ'}],
    example:{rate:100,cl:5},
    compute:p=>({rows:[['Nồng độ ổn định (Css)',p.rate/p.cl,'mg/L',3]]}),
    formulas:['Css = tốc độ truyền / CL.'],
    notes:[oneCompartment,'Dùng cho truyền liên tục với tốc độ không đổi. Nhập tốc độ theo khối lượng thuốc mỗi giờ, không dùng mL/giờ.']
  },
  {
    id:'pk-extrapolation',section:'3',title:'Ngoại suy đỉnh và đáy',
    keywords:'Cmax Cmin Cpeak trough nồng độ cuối truyền khoảng liều',
    fields:[
      {key:'measured',label:'Nồng độ đo',unit:'mg/L'},elimination,
      {key:'back',label:'Từ cuối truyền đến lấy mẫu',unit:'giờ',min:0,optional:true,placeholder:'Để tính đỉnh',wide:true},
      {key:'forward',label:'Từ lấy mẫu đến liều kế tiếp',unit:'giờ',min:0,optional:true,placeholder:'Để tính đáy',wide:true}
    ],
    example:{measured:15,ke:0.1,back:2,forward:8},
    compute:p=>{
      if(p.back===undefined && p.forward===undefined)throw new Error('Nhập ít nhất một khoảng thời gian để ngoại suy đỉnh hoặc đáy.')
      const rows=[]
      if(p.back!==undefined){
        const peak=p.measured*Math.exp(p.ke*p.back)
        if(!Number.isFinite(peak))throw new Error('Giá trị ngoại suy quá lớn. Kiểm tra ke và đơn vị thời gian.')
        rows.push(['Đỉnh cuối truyền (Cmax)',peak,'mg/L',3])
      }
      if(p.forward!==undefined){
        const trough=p.measured*Math.exp(-p.ke*p.forward)
        if(!trough)throw new Error('Giá trị ngoại suy quá nhỏ. Kiểm tra ke và đơn vị thời gian.')
        rows.push(['Đáy trước liều kế (Cmin)',trough,'mg/L',3])
      }
      return {rows}
    },
    formulas:['Cmax = C đo / exp(−ke × thời gian từ cuối truyền đến mẫu).','Cmin = C đo × exp(−ke × thời gian từ mẫu đến liều kế).'],
    notes:[oneCompartment,'Dùng mẫu sau pha phân bố trong cùng khoảng liều. Không ngoại suy qua một liều xen giữa.']
  },
  {
    id:'pk-filter',section:'3',title:'Phần thuốc thải trong buổi lọc',
    keywords:'thẩm tách CL lọc thanh thải buổi lọc IHD SLED CRRT Vd',
    fields:[
      {key:'filter',label:'CL qua lọc',unit:'L/giờ',min:0},
      {key:'patient',label:'CL người bệnh',unit:'L/giờ',min:0},
      volume,{key:'hours',label:'Thời gian lọc',unit:'giờ'}
    ],
    example:{filter:5,patient:1,vd:40,hours:4},
    compute:p=>{
      const total=p.filter+p.patient
      return {rows:[
        ['Tổng phần thải trừ',-100*Math.expm1(-total*p.hours/p.vd),'%',2],
        ['Tổng thanh thải',total,'L/giờ',2]
      ],warnings:['Kết quả bao gồm cả phần thải trừ của người bệnh. Không coi đây là tỷ lệ chỉ do máy lọc.']}
    },
    formulas:['Phần thải (%) = 100 × [1 − exp(−(CL lọc + CL người bệnh) × thời gian / Vd)].'],
    notes:[oneCompartment,'Giả định không đưa thêm thuốc trong buổi lọc. CL người bệnh là phần ngoài máy lọc. Cả hai giá trị CL đều tính bằng L/giờ.']
  },
  {
    id:'cms-units',section:'6.1',title:'Quy đổi đơn vị colistin',
    keywords:'colistimethat natri CMS CBA MIU triệu đơn vị base bazơ',
    fields:[
      {key:'unit',label:'Đơn vị trên chế phẩm',wide:true,choices:{miu:'MIU · triệu đơn vị',cba:'mg CBA · hoạt tính colistin dạng bazơ',cms:'mg CMS · colistimethat natri'},initial:'miu'},
      {key:'miu',label:'Số triệu đơn vị',wide:true,unit:'MIU',show:p=>p.unit==='miu'},
      {key:'cba',noGrouping:true,label:'Hoạt tính colistin dạng bazơ',wide:true,unit:'mg CBA',show:p=>p.unit==='cba'},
      {key:'cms',noGrouping:true,label:'Colistimethat natri',wide:true,unit:'mg CMS',show:p=>p.unit==='cms'}
    ],
    example:{unit:'miu',miu:1},
    compute:p=>{
      const miu=p.unit==='miu'?p.miu:p.unit==='cba'?p.cba/33:p.cms/80
      return {rows:[
        ['Triệu đơn vị',miu,'MIU',3],
        ['Hoạt tính colistin dạng bazơ',miu*33,'mg CBA',2],
        ['Colistimethat natri',miu*80,'mg CMS',2]
      ],warnings:['Chỉ kê theo MIU hoặc mg CBA. Không thay mg CBA bằng mg CMS. Đối chiếu quy đổi trên nhãn chế phẩm.']}
    },
    formulas:['1 MIU ≈ 33 mg CBA ≈ 80 mg CMS.'],
    notes:['Phép tính dùng hệ số 33 mg CBA/MIU trong sổ tay. Một số tài liệu dùng 30 mg CBA/MIU. Các giá trị quy đổi gần đúng có thể lệch nhẹ so với bảng liều colistin đã làm tròn.']
  },
  {
    id:'polymyxin-units',section:'6.2',title:'Quy đổi polymyxin B',
    keywords:'polymyxin b đơn vị IU lọ 500000 mg',
    fields:[
      {key:'unit',label:'Đơn vị đầu vào',choices:{mg:'Miligam',units:'Đơn vị'},wide:true,initial:'mg'},
      {key:'mg',label:'Khối lượng polymyxin B',unit:'mg',wide:true,show:p=>p.unit==='mg'},
      {key:'units',noGrouping:true,label:'Hoạt lực polymyxin B',unit:'đơn vị',wide:true,show:p=>p.unit==='units'}
    ],
    example:{unit:'units',units:500000},
    compute:p=>{
      const mg=p.unit==='mg'?p.mg:p.units/10000
      const rows=[['Khối lượng',mg,'mg',4],['Hoạt lực',mg*10000,'đơn vị',0]]
      if(p.unit==='mg')rows.reverse()
      return {rows,warnings:[polymyxinNotice]}
    },
    formulas:['1 mg polymyxin B = 10.000 đơn vị.'],
    notes:['Lọ 500.000 đơn vị chứa 50 mg polymyxin B.']
  },
  {
    id:'polymyxin-dose',section:'6.2',title:'Liều polymyxin B',
    keywords:'polymyxin b liều nạp duy trì đồng thuận 2019 nhãn FDA',
    fields:[
      {key:'source',label:'Nguồn đối chiếu',wide:true,choices:{consensus:'Đồng thuận 2019 · ngoài nhãn',fda:'Nhãn FDA'},initial:'consensus'},
      {key:'renal',label:'Chức năng thận',wide:true,choices:{unknown:'Chọn để xác nhận',normal:'Không suy thận',reduced:'Suy thận'},initial:'unknown',show:p=>p.source==='fda'},
      actualWeight
    ],
    example:{source:'consensus',weight:80},
    compute:p=>{
      const w=p.weight
      if(p.source==='fda'){
        if(p.renal==='unknown')throw new Error('Cần xác nhận chức năng thận trước khi tính theo nhãn FDA.')
        if(p.renal==='reduced')throw new Error('Nhãn FDA yêu cầu giảm liều khi suy thận. Sổ tay không nêu cách giảm cụ thể nên không thể tính liều này.')
        return {rows:[
          ['Tổng ngày · mức thấp',15000*w,'đơn vị/ngày',0],
          ['Tổng ngày · mức cao',25000*w,'đơn vị/ngày',0]
        ],warnings:['Khoảng liều theo nhãn FDA cho người không suy thận. Đây là tổng liều ngày.',polymyxinNotice]}
      }
      return {rows:[
        ['Nạp · mức thấp',2*w,'mg',2],['Nạp · mức cao',2.5*w,'mg',2],
        ['Duy trì · mức thấp',1.25*w,'mg mỗi 12 giờ',2],['Duy trì · mức cao',1.5*w,'mg mỗi 12 giờ',2]
      ],warnings:['Đồng thuận 2019 ngoài nhãn dùng cân nặng thực tế, truyền 1 giờ và không chỉnh theo thận hay lọc máu. Không kết hợp với cách tính theo nhãn FDA.',polymyxinNotice]}
    },
    formulas:['Đồng thuận 2019 ngoài nhãn dùng liều nạp 2,0–2,5 mg/kg và duy trì 1,25–1,5 mg/kg mỗi 12 giờ.','Nhãn FDA ghi 15.000–25.000 đơn vị/kg/ngày, giảm khi suy thận.'],
    notes:['Hai mức là hai đầu của cùng một khoảng liều, không cộng lại. Sổ tay nêu đích AUC₂₄ 50–100 mg·h/L và lưu ý tránh dùng polymyxin B cho nhiễm khuẩn tiết niệu.']
  },
  {
    id:'beta-lactam',section:'7',title:'Đích PK/PD của beta-lactam',
    keywords:'beta lactam β-lactam MIC Cmin fT>MIC cefepim piperacillin',
    fields:[
      {key:'mic',label:'MIC',unit:'mg/L'},
      {key:'free',label:'Nồng độ tự do',unit:'mg/L',min:0,optional:true,placeholder:'Nếu có'},
      {key:'interval',label:'Khoảng liều',unit:'giờ',optional:true,placeholder:'Nếu có'},
      {key:'above',label:'Thời gian trên MIC',unit:'giờ',min:0,optional:true,placeholder:'Nếu có'}
    ],
    example:{mic:2,free:10,interval:8,above:6},
    compute:p=>{
      const rows=[['Nồng độ tự do 4 × MIC',4*p.mic,'mg/L',3],['Nồng độ tự do 8 × MIC',8*p.mic,'mg/L',3]]
      if(p.free!==undefined)rows.push(['Nồng độ tự do / MIC',p.free/p.mic,'lần',2])
      if((p.interval===undefined)!==(p.above===undefined))throw new Error('Để tính fT>MIC, nhập cả thời gian trên MIC và khoảng liều, hoặc để trống cả hai.')
      if(p.interval!==undefined){
        if(p.above>p.interval)throw new Error('Thời gian trên MIC không thể dài hơn khoảng liều.')
        rows.push(['fT>MIC',p.above===p.interval?100:100*p.above/p.interval,'%',2,[100,Infinity]])
      }
      return {rows,warnings:['Một mẫu đơn lẻ không xác định được fT>MIC. Chỉ nhập thời gian nồng độ tự do vượt MIC khi đã có dữ liệu theo thời gian.']}
    },
    formulas:['Đích nồng độ tự do theo SFPT/SFAR 2019 là 4–8 × MIC trong toàn bộ khoảng liều.','fT>MIC (%) = 100 × thời gian nồng độ tự do vượt MIC / khoảng liều.'],
    notes:['Sổ tay ghi mục tiêu 100% fT>MIC. Cần phân biệt nồng độ tự do với nồng độ toàn phần.','Sổ tay nêu ngưỡng độc tính tham khảo của cefepim đáy >22 mg/L và piperacillin >157 mg/L. Đối chiếu loại mẫu, phương pháp đo và tình trạng người bệnh trước khi diễn giải.','Theo sổ tay, đo nồng độ sau 24–48 giờ từ khi bắt đầu và đánh giá lại sau mỗi lần đổi liều, thay đổi dịch, lọc máu hoặc ECMO.']
  }
]

export default pk.map(calc=>({...calc,group:'pk'}))
