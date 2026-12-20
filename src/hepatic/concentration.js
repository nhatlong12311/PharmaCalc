// Part G, supplement v4. Keep every equation attached to its own medication,
// sample type and units. Use the ICU evaluator for decimal and range checks.
const input=(key,label,unit,limits={})=>({key,label,unit,...limits});
const confirm=(key,label)=>({key,label,choices:{yes:label},check:true});
const steady=confirm('steady','Mẫu lấy ở trạng thái ổn định, đúng thời điểm.');
const trough=input('measured','Nồng độ đáy','mg/L');
const troughValue=p=>Number(String(p.measured??'').replace(',','.'));

export const steadyState={
  id:'steady-state',title:'Thời gian đạt trạng thái ổn định',
  formula:'Phần đã đạt = 1 − 0,5^(số giờ / bán thải). Sau 5 bán thải đạt khoảng 97%.',
  note:'Áp dụng khi liều cố định, động học tuyến tính và không có liều nạp. Với voriconazol, kết quả chỉ gần đúng. Mẫu sớm có thể đánh giá thấp nồng độ cuối cùng.',
  fields:[input('hours','Từ lần đổi liều','giờ',{min:0}),input('halfLife','Thời gian bán thải','giờ')],
  compute:({hours,halfLife})=>({rows:[
    ['Phần đã đạt',100*(1-0.5**(hours/halfLife)),'%'],
    ['Thời gian đến 5 bán thải',5*halfLife/24,'ngày']
  ]})
};

const voriconazol={
  id:'voriconazol',title:'Bước chỉnh theo nồng độ đáy',
  formula:'Dùng bảng G5 cho đích 1–5,5 mg/L. Không chỉnh theo tỷ lệ thuận.',
  note:'G2 nêu đích riêng 2–6 mg/L khi nhiễm nặng, nhiễm thần kinh trung ương hoặc MIC cao. Ở xơ gan, biến cố tăng từ khoảng 5,1 mg/L.',
  fields:[trough,{key:'toxicity',label:'Biến cố độc tính',choices:{no:'Không',yes:'Có'}},
    {...confirm('usual','Đang dùng đích 1–5,5 mg/L.'),show:p=>p.toxicity==='no'&&troughValue(p)<=10},
    {...steady,show:p=>p.toxicity==='no'&&troughValue(p)>0&&troughValue(p)<1}],
  compute:({measured, toxicity})=>{
    // Toxicity overrides the trough band, including low or on-target levels.
    const [factor,step]=toxicity==='yes'||measured>10
      ?[0.5,'Bỏ một liều, rồi giảm 50% theo G5.']
      :measured>5.5?[0.5,'Giảm 50% theo G5. Các tổng quan nêu mức giảm 25–50%.']
      :measured<1?[1.5,'Tăng 50% theo IDSA. Thử nghiệm của Park dùng mức tăng 100%. Ở Child-Pugh C, kiểm tra trạng thái ổn định trước khi tăng.']
      :[1,'Giữ liều theo G5.'];
    return {rows:[['Hệ số chỉnh theo G5',factor,'×']],warnings:[step,'Đo lại 4 ngày sau mỗi lần đổi liều.']};
  }
};

const betaLactam={
  id:'beta-lactam',title:'Nồng độ tự do so với MIC',
  formula:'Tỷ số = nồng độ tự do ổn định / MIC. Đích G5 là 4–8 lần MIC khi truyền liên tục.',
  note:'Chỉ áp dụng khi truyền liên tục. Các ngưỡng độc tính trong G2 đến từ nghiên cứu hồi cứu. Cần đối chiếu với chức năng thận.',
  fields:[input('measured','Nồng độ tự do','mg/L'),input('mic','MIC','mg/L'),
    confirm('steady','Truyền liên tục và nồng độ tự do đã ổn định.')],
  compute:({measured,mic})=>{
    const ratio=measured/mic;
    const [factor,step]=ratio>10?[0.5,'Giảm 50%']:ratio>8?[0.75,'Giảm 25%']
      :ratio>=4?[1,'Giữ liều']:ratio>=2?[1.25,'Tăng 25%']:[1.5,'Tăng 50%'];
    return {rows:[['Nồng độ tự do / MIC',ratio,'×'],[step+' theo G5',factor,'×']]};
  }
};

const albuminCorrection={
  id:'phenytoin-albumin',title:'Hiệu chỉnh theo albumin',
  formula:'Nồng độ hiệu chỉnh = nồng độ toàn phần / (hệ số × albumin + 0,1).',
  note:'Ưu tiên đo nồng độ tự do. Cả hai công thức có thể sai lệch ở ICU và chưa được thẩm định riêng ở xơ gan. Không tự động dùng kết quả này để tính liều.',
  fields:[input('total','Nồng độ toàn phần','mcg/mL'),input('albumin','Albumin','g/dL')],
  compute:({total,albumin})=>({rows:[
    ['Sheiner–Tozer (0,2)',total/(0.2*albumin+0.1),'mcg/mL'],
    ['Kane (0,29) · hồi sức thần kinh',total/(0.29*albumin+0.1),'mcg/mL']
  ]})
};
const michaelisMenten={
  id:'phenytoin-mm',title:'Ước tính liều theo Michaelis–Menten',
  formula:'Vmax = liều × (Km + nồng độ đo) / nồng độ đo. Liều mới = Vmax × đích / (Km + đích). Km quần thể 5,7 mg/L có thể dao động khoảng 50%.',
  note:'Chỉ dùng nồng độ toàn phần ổn định khi gắn protein bình thường. Nếu albumin thấp, ưu tiên đo nồng độ tự do. Phép quy đổi nồng độ tự do × 10 chưa được thẩm định.',
  fields:[input('dose','Liều hiện tại','mg/ngày',{noGrouping:true}),input('measured','Nồng độ toàn phần','mg/L'),
    input('target','Đích toàn phần','mg/L',{min:10,max:20}),steady,confirm('binding','Gắn protein bình thường.')],
  compute:({dose,measured,target})=>{
    const km=5.7, vmax=dose*(km+measured)/measured;
    return {rows:[['Vmax',vmax,'mg/ngày'],['Liều ước tính',vmax*target/(km+target),'mg/ngày']],
      warnings:['Không đổi liều mau hơn mỗi 7–10 ngày theo nhãn. Không áp dụng tỷ lệ thuận.']};
  }
};
const linezolidAuc={
  id:'linezolid-auc',title:'Ước tính AUC 24 giờ từ đáy',
  formula:'AUC 24 giờ ≈ 18,2 × đáy + 134,4 (Matsumoto và cộng sự, 2014).',
  note:'Phương trình không xây dựng trên quần thể xơ gan. G2 ghi nhận nguy cơ độc tính khi AUC 24 giờ trên 280–300 mg·giờ/L. Theo dõi tiểu cầu.',
  fields:[trough,steady],
  compute:({measured})=>({rows:[['AUC 24 giờ ước tính',18.2*measured+134.4,'mg·giờ/L']]})
};
const clearance={A:0.0330,B:0.0280,C:0.0209};
function initialRate(group){
  const cl=Object.prototype.hasOwnProperty.call(clearance,group)?clearance[group]:null;
  return {
    id:'theophylin-rate',title:'Ước tính tốc độ truyền khởi đầu',
    formula:cl?'Child-Pugh '+group+' · Theophylin = '+String(cl).replace('.',',')+' L/giờ/kg × đích. Aminophylin = theophylin / 0,8.':'Chọn nhóm Child-Pugh A, B hoặc C ở đầu trang.',
    note:'Kurata (2022) dùng thanh thải biểu kiến từ đáy đường uống ở bệnh nhân Nhật Bản. Nhãn khởi đầu 0,2 mg/kg/giờ tính theo theophylin và cân nặng lý tưởng.',
    fields:[input('target','Đích toàn phần','mg/L',{min:10,max:15})],
    compute:({target})=>{
      if(!cl)throw Error('Chọn nhóm Child-Pugh A, B hoặc C ở đầu trang.');
      const rate=cl*target;
      return {rows:[['Theophylin',rate,'mg/kg/giờ'],['Aminophylin',rate/0.8,'mg/kg/giờ']],
        warnings:['Nếu không định lượng được mỗi 24 giờ, nhãn giới hạn 17 mg/giờ theophylin (21 mg/giờ aminophylin). Chỉnh tiếp theo nồng độ đo.']};
    }
  };
}

// Linear adjustments stay on a positive list. The source specifically
// excludes phenytoin and voriconazol from this equation.
function linear({doseUnit,unit,range:[min,max],note,checks=[],basis,guard,troughOnly=false}){
  const target=input('target',troughOnly?'Đáy đích':basis?'Đích toàn phần':'Nồng độ đích',unit,{min,max});
  const levels=basis?[
    {...target,show:p=>p.basis==='total'},
    input('targetFree','Đích tự do',unit,{min:6,max:12,show:p=>p.basis==='free'})
  ]:[target];
  return {
    id:'linear',title:'Ước tính liều từ nồng độ ổn định',
    formula:'Liều mới = liều cũ × nồng độ đích / nồng độ đo. Giữ nguyên khoảng liều.',
    note,
    fields:[...(basis?[basis]:[]),input('dose','Liều hiện tại',doseUnit,{noGrouping:true}),
      troughOnly?trough:input('measured','Nồng độ đo',unit),...levels,steady,...checks],
    compute:({dose,measured,target,targetFree})=>{
      guard?.(measured);
      return {rows:[['Liều ước tính',dose*(targetFree??target)/measured,doseUnit]]};
    }
  };
}
const linezolid=linear({
  doseUnit:'mg',unit:'mg/L',range:[2,8],troughOnly:true,
  note:'Dùng mẫu đáy. G2 ghi đích 2–7 hoặc 2–8 mg/L. Theo dõi tiểu cầu và nồng độ.'
});
const phenobarbital=linear({
  doseUnit:'mg',unit:'mg/L',range:[10,40],
  note:'Tránh dùng khi có bệnh não gan. Chỉ là lựa chọn sau cùng ở Child-Pugh A theo D5.',
  checks:[confirm('noHE','Không có bệnh não gan.')]
});
const digoxin=linear({
  doseUnit:'mcg',unit:'ng/mL',range:[0.5,0.9],
  note:'Đích cho suy tim. Lấy mẫu trước liều kế hoặc ít nhất 6 giờ sau liều. Kiểm tra chức năng thận, kali và magnesi.',
  checks:[confirm('series','Đã đánh giá nhiều mẫu, không dựa vào một mẫu đơn lẻ.')],
  guard:measured=>{if(measured>2)throw Error('Trên 2 ng/mL là mức độc theo G3. Không ngoại suy liều.')}
});
const theophylin=linear({
  doseUnit:'mg',unit:'mcg/mL',range:[10,15],
  basis:{key:'basis',label:'Loại nồng độ',choices:{total:'Toàn phần',free:'Tự do'}},
  note:'Chỉ so sánh cùng loại nồng độ. Ở xơ gan nên đo nồng độ tự do. Không tăng liều chỉ vì nồng độ toàn phần thấp khi albumin giảm.',
  checks:[confirm('below','Nồng độ toàn phần dưới 20 mcg/mL.')],
  guard:measured=>{if(measured>=20)throw Error('Chỉ chỉnh tỷ lệ thuận khi nồng độ dưới 20 mcg/mL.')}
});

const sets=new Map([
  ['voriconazol',[voriconazol]],['linezolid',[linezolidAuc,linezolid]],
  ['meropenem',[betaLactam]],['piperacilin-tazobactam',[betaLactam]],['cefepim',[betaLactam]],
  ['phenytoin',[albuminCorrection,michaelisMenten]],['phenobarbital',[phenobarbital]],
  ['digoxin',[digoxin]],['theophylin',[theophylin]]
]);
export const hasConcentration=id=>sets.has(id);
export function concentrationTools(id,group){
  const tools=sets.get(id)||[];
  return id==='theophylin'?[initialRate(group),...tools]:tools;
}
