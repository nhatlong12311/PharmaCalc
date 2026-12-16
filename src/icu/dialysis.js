// Sổ tay ICU, mục 8–10. Nhập dịch thải theo mL/giờ và CL theo mL/phút
// trừ khi nhãn trường nêu đơn vị khác. Không làm tròn kết quả trung gian.
const hours = {key:'hours', label:'Máy chạy trong 24 giờ', unit:'giờ', min:0, max:24};
const effluent = {key:'effluent', label:'Dịch thải khi máy chạy', unit:'mL/giờ'};
const sc = {key:'sc', label:'Hệ số sàng Sc', min:0, max:1, placeholder:'Từ 0 đến 1'};
const crcl = {key:'crcl', label:'CrCl niệu đo được', unit:'mL/phút', min:0};
const outside = {key:'outside', label:'CL ngoài thận', unit:'mL/phút', min:0};
const residual = {key:'residual', label:'CL thận tồn dư', unit:'mL/phút', min:0};
const binding = {key:'binding', label:'Gắn protein', unit:'%', min:0, max:100};
const blood = {key:'blood', label:'Lưu lượng máu', unit:'mL/phút'};
const estimated = 'Công thức suy diễn, chưa được thẩm định riêng. Cần đối chiếu với nồng độ thuốc và quy trình của cơ sở.';
const stable = 'Dùng CrCl niệu đo được để ước tính chức năng thận tồn dư. Creatinin máu có thể mất khoảng 48 giờ để ổn định khi lọc liên tục.';
const clearanceFormula = 'CL toàn phần = CL ngoài thận + CL thận tồn dư + CL qua quả lọc.';
const crrtDose = {
  id:'crrt-dose', section:'8.1', title:'Liều dịch thải CRRT',
  keywords:'liều lọc thực nhận kê đơn máy chạy hiệu suất ngừng máy KDIGO',
  fields:[
    {key:'dialysate',label:'Dịch thẩm tách',unit:'mL/giờ',min:0},
    {key:'replacement',label:'Dịch thay thế',unit:'mL/giờ',min:0},
    {key:'net',label:'Dịch rút ròng',unit:'mL/giờ',min:0},
    {key:'weight',label:'Cân nặng',unit:'kg'},
    {...hours,wide:true}
  ],
  example:{dialysate:1000,replacement:1000,net:100,weight:80,hours:24},
  compute:p=>{
    const flow=p.dialysate+p.replacement+p.net;
    if(flow===0) throw new Error('Tổng lưu lượng dịch thải phải lớn hơn 0.');
    const dose=flow/p.weight, ratio=p.hours/24;
    return {rows:[
      ['Liều trung bình 24 giờ',dose*ratio,'mL/kg/giờ',1],
      ['Liều kê khi máy chạy',dose,'mL/kg/giờ',1],
      ['Dịch thải khi máy chạy',flow,'mL/giờ',1],
      ['Dịch thải trung bình',flow*ratio,'mL/giờ',1],
      ['Tỷ lệ thực nhận ước tính',ratio*100,'%',1],
      ['Thời gian ngừng máy',24-p.hours,'giờ',1],
      ['Tỷ lệ ngừng máy',(1-ratio)*100,'%',1]
    ],warnings:p.hours<=21.6?['Máy ngừng ít nhất 10% thời gian trong ngày. Kiểm tra lượng dịch thải thực nhận.']:[]};
  },
  formulas:[
    'Dịch thải = dịch thẩm tách + dịch thay thế + dịch rút ròng.',
    'Liều kê = dịch thải / cân nặng. Liều trung bình = liều kê × số giờ máy chạy / 24.'
  ],
  notes:[
    'Nhập 0 cho dòng dịch không sử dụng. Phép tính giả định lưu lượng không đổi khi máy chạy.',
    'Sổ tay dẫn mốc KDIGO 20–25 mL/kg/giờ thực nhận, tỷ lệ thực nhận so với kê đơn trên 80% và thời gian ngừng máy dưới 10%.'
  ]
};
const pre = p=>p.dilution==='pre';
const filter = {
  id:'crrt-filter', section:'8.2', title:'Thanh thải qua quả lọc CRRT',
  keywords:'Sc hệ số sàng tiền pha loãng hậu pha loãng Hct Qp gắn protein',
  fields:[
    {key:'source',label:'Xác định hệ số sàng',choices:{known:'Nhập Sc',measured:'Đo hai nồng độ',binding:'Ước tính từ gắn protein'},initial:'known',wide:true},
    {...sc,show:p=>p.source==='known'},
    {key:'uf',label:'Nồng độ dịch siêu lọc',unit:'mg/L',min:0,show:p=>p.source==='measured'},
    {key:'plasma',label:'Nồng độ huyết tương',unit:'mg/L',show:p=>p.source==='measured'},
    {...binding,show:p=>p.source==='binding'},
    effluent,
    {key:'dilution',label:'Vị trí pha loãng',choices:{post:'Hậu pha loãng',pre:'Tiền pha loãng'},initial:'post',wide:true},
    {...blood,show:pre},
    {key:'hct',label:'Tỷ lệ thể tích hồng cầu (Hct)',unit:'%',max:100,show:pre},
    {key:'preFlow',label:'Dịch tiền pha loãng',unit:'mL/giờ',wide:true,show:pre}
  ],
  example:{source:'known',sc:0.8,effluent:2100,dilution:'pre',blood:200,hct:30,preFlow:1000},
  compute:p=>{
    const s=p.source==='measured'?p.uf/p.plasma:p.source==='binding'?1-p.binding/100:p.sc;
    if(s>1) throw new Error('Sc tính được vượt 1. Kiểm tra lại mẫu và đơn vị nồng độ.');
    const uncorrected=s*p.effluent/60;
    const rows=[],warnings=[];
    if(pre(p)){
      if(p.hct>=100) throw new Error('Hct phải nhỏ hơn 100%.');
      if(p.hct<=1) warnings.push('Hct nhập theo phần trăm. Kiểm tra lại nếu bạn đã nhập 0,3 thay cho 30%.');
      if(p.preFlow>p.effluent) throw new Error('Dịch tiền pha loãng vượt tổng dịch thải. Kiểm tra đơn vị mL/giờ.');
      const qp=p.blood*(1-p.hct/100);
      const factor=qp/(qp+p.preFlow/60);
      rows.push(['CL tiền pha loãng',uncorrected*factor,'mL/phút',2],
        ['Lưu lượng huyết tương Qp',qp,'mL/phút',2],
        ['Hệ số pha loãng',factor,'',3]);
    }
    rows.push(['CL hậu pha loãng',uncorrected,'mL/phút',2],['Hệ số sàng Sc',s,'',3]);
    if(p.source==='binding')warnings.push('Ước tính Sc từ tỷ lệ gắn protein chỉ phù hợp với phân tử nhỏ.');
    return {rows,warnings};
  },
  formulas:[
    'Sc = nồng độ dịch siêu lọc / nồng độ huyết tương. Với phân tử nhỏ, Sc ≈ 1 − % gắn protein / 100.',
    'CL hậu pha loãng = Sc × dịch thải / 60.',
    'Qp = lưu lượng máu × (1 − Hct / 100). CL tiền pha loãng = CL hậu pha loãng × Qp / (Qp + dịch tiền pha loãng / 60).'
  ],
  notes:[
    'Dịch thải và dịch tiền pha loãng nhập theo mL/giờ. Ứng dụng chia cho 60 trước khi kết hợp với Qp tính bằng mL/phút.',
    'Giảm albumin hoặc màng lọc cũ có thể làm Sc sai lệch. Thuốc có Vd trên 1 L/kg thường bị loại bỏ rất ít.'
  ]
};
const total = {
  id:'crrt-total', section:'8.3', title:'CL toàn phần và tỷ lệ liều',
  keywords:'CRRT suy diễn Dettli thận tồn dư thanh thải chỉnh liều fe',
  fields:[
    {key:'normal',label:'CL thuốc bình thường',unit:'mL/phút'},
    {key:'fe',label:'Tỷ phần thải qua thận (fe)',min:0,max:1,placeholder:'Từ 0 đến 1'},
    crcl,
    {key:'normalCrcl',label:'CrCl bình thường',unit:'mL/phút'},
    outside,sc,effluent,
    {key:'dose',label:'Liều duy trì bình thường',unit:'mg',optional:true,placeholder:'Tùy chọn'}
  ],
  example:{normal:200,fe:0.7,crcl:15.625,normalCrcl:120,outside:50,sc:0.9,effluent:2100},
  compute:p=>{
    const kidney=p.fe*p.normal*p.crcl/p.normalCrcl;
    const membrane=p.sc*p.effluent/60;
    const cl=p.outside+kidney+membrane;
    const ratio=cl/p.normal;
    if(!cl) throw new Error('CL toàn phần bằng 0. Kiểm tra lại các thành phần thanh thải.');
    const rows=[
      ['CL toàn phần',cl,'mL/phút',2],
      ['CL thận tồn dư',kidney,'mL/phút',2],
      ['CL qua quả lọc',membrane,'mL/phút',2],
      ['Tỷ trọng của quả lọc',100*membrane/cl,'%',1],
      ['Tỷ lệ liều so với bình thường',ratio,'',2],
      ['Tỷ lệ nếu bỏ qua tồn dư',(cl-kidney)/p.normal,'',2]
    ];
    if(p.dose!==undefined)rows.push(['Liều duy trì mô phỏng',p.dose*ratio,'mg',2]);
    return {rows,warnings:[estimated]};
  },
  formulas:[
    'CL thận tồn dư ≈ fe × CL thuốc bình thường × CrCl niệu / CrCl bình thường.',
    'CL qua quả lọc = Sc × dịch thải / 60. '+clearanceFormula,
    'Tỷ lệ liều = CL toàn phần / CL thuốc bình thường. Liều mô phỏng = liều duy trì bình thường × tỷ lệ liều.'
  ],
  notes:[
    'fe là phần thuốc thải nguyên dạng qua thận, nhập từ 0 đến 1. Ví dụ dùng CrCl bình thường giả định 120 mL/phút vì sổ tay chưa ghi giá trị này.',
    'Mô phỏng khi máy chạy liên tục, chưa hiệu chỉnh tiền pha loãng. Giữ cùng khoảng liều khi so sánh. Không áp dụng tỷ lệ cho liều nạp.',
    'Khi quả lọc chiếm hơn 25–30% CL toàn phần, cần lưu ý ảnh hưởng của lọc máu. CL ngoài thận có thể thay đổi theo thời gian.',stable
  ]
};
const quick = {
  id:'crrt-quick', section:'8.3', title:'CrCl toàn phần ước tính nhanh',
  keywords:'CRRT dịch thải chức năng thận tồn dư CrCl niệu',
  fields:[effluent,crcl],
  example:{effluent:2100,crcl:15.625},
  compute:p=>({rows:[
    ['CrCl toàn phần ước tính',p.effluent/60+p.crcl,'mL/phút',2],
    ['Lưu lượng dịch thải',p.effluent/60,'mL/phút',2]
  ],warnings:['Cách tính nhanh có thể ước tính quá cao khi Sc thấp. Đây không phải CrCl sinh lý đo được.']}),
  formulas:['CrCl toàn phần ước tính = dịch thải (mL/giờ) / 60 + CrCl niệu đo được (mL/phút).'],
  notes:[stable]
};
const meropenem = {
  id:'crrt-meropenem', section:'8.3', title:'Thanh thải meropenem',
  keywords:'CRRT Ulldemolins 2015 nước tiểu 24 giờ',
  fields:[{key:'urine',label:'Thể tích nước tiểu 24 giờ',unit:'mL',min:0,wide:true}],
  example:{urine:900},
  compute:p=>({rows:[['CL meropenem',3.68+0.22*p.urine/100,'L/giờ',2]]}),
  formulas:['CL meropenem (L/giờ) = 3,68 + 0,22 × (thể tích nước tiểu 24 giờ / 100).'],
  notes:['Mô hình Ulldemolins 2015 trong CRRT. Lợi tiểu có thể làm tăng lượng nước tiểu mà không tăng thanh thải thuốc.']
};
const interrupted = {
  id:'crrt-interrupted', section:'8.4', title:'CRRT gián đoạn',
  keywords:'thanh thải trung bình CL thời gian ngừng máy dịch thải',
  fields:[outside,residual,effluent,sc,{...hours,wide:true}],
  example:{outside:50,residual:18,effluent:2100,sc:0.9,hours:18},
  compute:p=>{
    const membrane=p.sc*p.effluent/60, mean=membrane*p.hours/24;
    const warnings=[estimated];
    if(24-p.hours>4)warnings.push('Máy đã ngừng trên 4 giờ. Sổ tay dẫn mốc xem xét lại liều 4–6 giờ từ tổng quan nhi khoa, chưa được xác nhận cho người lớn.');
    return {rows:[
      ['CL trung bình trong ngày',p.outside+p.residual+mean,'mL/phút',2],
      ['CL qua quả lọc trung bình',mean,'mL/phút',2],
      ['CL qua quả lọc khi máy chạy',membrane,'mL/phút',2],
      ['Thời gian ngừng máy',24-p.hours,'giờ',1]
    ],warnings};
  },
  formulas:['CL trung bình = CL ngoài thận + CL thận tồn dư + (Sc × dịch thải / 60) × số giờ máy chạy / 24.'],
  notes:['Dùng lưu lượng khi máy chạy. Không nhập lại giá trị đã hiệu chỉnh theo thời gian. Mô hình giả định các thành phần CL khác không đổi và chưa hiệu chỉnh tiền pha loãng.','Với vancomycin, sổ tay lưu ý đo nồng độ trước liều kế tiếp.']
};
const intermittent = {
  id:'ihd-sled-filter', section:'9.1', title:'Thanh thải qua IHD và SLED',
  keywords:'lọc máu thẩm tách ngắt quãng quả lọc hệ số chiết tách',
  fields:[
    {...blood,wide:true},
    {key:'inlet',label:'Nồng độ đầu vào',unit:'mg/L'},
    {key:'outlet',label:'Nồng độ đầu ra',unit:'mg/L',min:0}
  ],
  example:{blood:200,inlet:10,outlet:7},
  compute:p=>{
    if(p.outlet>p.inlet)throw new Error('Nồng độ đầu ra cao hơn đầu vào. Kiểm tra lại vị trí lấy mẫu và đơn vị.');
    const fraction=(p.inlet-p.outlet)/p.inlet;
    return {rows:[['CL qua quả lọc',p.blood*fraction,'mL/phút',2],['Tỷ lệ chiết xuất mỗi lượt',100*fraction,'%',1]]};
  },
  formulas:['CL qua quả lọc = lưu lượng máu × (nồng độ vào − nồng độ ra) / nồng độ vào.'],
  notes:['Tỷ lệ chiết xuất một lượt qua quả lọc khác với tỷ lệ thuốc bị loại bỏ trong cả buổi lọc. Không dùng tỷ lệ một lượt để tính liều bổ sung.','Theo sổ tay, vancomycin có thể hồi nồng độ trong 3–6 giờ sau IHD màng thông lượng cao. Tránh lấy mẫu trong 2 giờ đầu sau lọc.']
};
const supplement = {
  id:'ihd-sled-supplement', section:'9.1', title:'Liều bổ sung sau lọc',
  keywords:'IHD SLED bù liều phần bị thải thẩm tách',
  fields:[
    {key:'dose',label:'Liều đã dùng',unit:'mg'},
    {key:'removed',label:'Tỷ lệ thải cả buổi',unit:'%',min:0,max:100}
  ],
  example:{dose:500,removed:40},
  compute:p=>({rows:[['Liều bổ sung lý thuyết',p.dose*p.removed/100,'mg',2]],
    warnings:['Dùng tỷ lệ thuốc bị thải trong toàn buổi lọc. Đối chiếu với phác đồ của thuốc và phương thức lọc trước khi xem xét bù liều.']}),
  formulas:['Liều bổ sung lý thuyết = liều đã dùng × tỷ lệ thải cả buổi (%) / 100.'],
  notes:['Tỷ lệ cần nhập là phần thuốc mất qua lọc trong toàn buổi. Phép tính tổng phần thải trừ ở mục 3 còn tính cả thanh thải của người bệnh.',
    'Sổ tay nêu mốc cân nhắc khi tỷ lệ thải trên 30–40%. IHD và SLED có khả năng thải thuốc khác nhau.']
};
const ecmo = {
  id:'ecmo', section:'10.1', title:'ECMO và hấp phụ thuốc',
  keywords:'ECMO nguy cơ hấp phụ logP gắn protein CRRT CL toàn phần liều nạp thể tích phân bố',
  fields:[
    {key:'mode',label:'Nội dung',choices:{risk:'Nguy cơ hấp phụ',clearance:'CL toàn phần',loading:'Liều nạp theo Vd'},initial:'risk',wide:true},
    {...binding,show:p=>p.mode==='risk'},
    {key:'logP',label:'logP',min:-100,show:p=>p.mode==='risk'},
    {...outside,show:p=>p.mode==='clearance'},
    {...residual,show:p=>p.mode==='clearance'},
    {key:'filter',label:'CL qua quả lọc',unit:'mL/phút',placeholder:'0 nếu không lọc',min:0,wide:true,show:p=>p.mode==='clearance'},
    {key:'vd',label:'Vd toàn cơ thể',unit:'L',show:p=>p.mode==='loading'},
    {key:'target',label:'Nồng độ đích',unit:'mg/L',show:p=>p.mode==='loading'}
  ],
  example:{mode:'risk',binding:85,logP:3},
  compute:p=>{
    if(p.mode==='clearance') return {rows:[['CL toàn phần',p.outside+p.residual+p.filter,'mL/phút',2]]};
    if(p.mode==='loading') return {rows:[['Liều nạp lý thuyết',p.vd*p.target,'mg',2]],
      warnings:['ECMO có thể làm thay đổi Vd. Kiểm tra Vd theo lít và nồng độ đích của từng thuốc.']};
    const risk=p.binding>70 && p.logP>2?'Cao':p.binding<30 && p.logP<1?'Thấp':'Chưa phân loại';
    return {rows:[['Nguy cơ hấp phụ',risk]]};
  },
  formulas:[
    'Nguy cơ cao khi gắn protein >70% và logP >2. Nguy cơ thấp khi gắn protein <30% và logP <1.',
    clearanceFormula+' Không cộng thêm CL cho ECMO.',
    'Liều nạp lý thuyết (mg) = Vd (L) × nồng độ đích (mg/L).'
  ],
  notes:[
    'Hai tiêu chí phải cùng thỏa mãn. Sổ tay không xác định mức nguy cơ cho các tổ hợp còn lại.',
    'Hấp phụ qua dây và màng có thể thay đổi khi thay hệ thống. Sổ tay lưu ý đo nồng độ sau 24–48 giờ, khi thay màng, bắt đầu hoặc ngừng CRRT và khi rút ECMO.'
  ]
};
export default [crrtDose,filter,total,quick,meropenem,interrupted,intermittent,supplement,ecmo]
  .map(calc=>({...calc,group:'dialysis'}));
