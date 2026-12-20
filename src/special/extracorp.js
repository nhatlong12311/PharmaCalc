// Sổ tay chỉnh liều ICU, bản gộp §§5–8 and §25. Time and units are
// explicit. Keep intermittent, continuous and plasma exchange models apart.
import {n,num,pick} from '../icu7/shared.js';
import {plasmaFlow} from '../icu/crrt.js';
import dialysis from '../icu/dialysis.js';
import colistin from '../icu/colistin.js';
import {atCutoff} from '../icu/precision.js';

const original=id=>dialysis.find(c=>c.id===id);
const kg=num('kg','Cân nặng','kg',{min:10,max:300});
const hct=num('hct','Hematocrit (Hct)','%');
const blood=num('blood','Lưu lượng máu','mL/phút');
const vd=num('vd','Vd toàn cơ thể','L');
const vdKg=num('vdKg','Vd theo cân nặng','L/kg');
const inlet=num('inlet','Nồng độ đầu vào','mg/L');
const outlet=num('outlet','Nồng độ đầu ra','mg/L',{min:0});
const mg=(label,value)=>[label,value,'mg',2];
const longBreak=pick('pause','Khoảng nghỉ kế tiếp',{usual:'Thông thường',long:'72 giờ'});
const tdm='Ưu tiên nồng độ đo được. Không lấy mẫu trong phiên hoặc trong 2 giờ đầu sau lọc.';
const interval='Không chuyển liều CRRT sang IHD hoặc PIRRT. Đánh giá lại khi phiên lọc bị rút ngắn.';
const tpeLimit='Tỷ lệ loại khỏi cơ thể chỉ là ước tính trần, chưa thẩm định. Không dùng trực tiếp để bù liều.';
const ecmoLimit='Số liệu ECMO còn hạn chế. Nếu có CRRT, đánh giá riêng từng kỹ thuật theo mục 22.';
const percentage=(label,x)=>[label,x*100,'%',2];

// Public parity functions keep the argument order and units of §25.
// UI exposes only the schedules actually described in the relevant tables.
export const removed_fraction=(filter,base,vd,hours)=>1-Math.exp(-(filter+base)*hours/vd);
export const half_life=(cl,vd)=>0.693*vd/cl;
export const supplemental_dose=(vdKg,kg,target,after)=>Math.max(0,vdKg*kg*(target-after));
const vancomycinRates={
  sau:{thap:[25,7.5,7.5],cao:[25,10,10]},
  trong:{thap:[30,7.5,10],cao:[35,10,15]}
};
export function vancomycin_ihd(kg,timing='sau',membrane='cao',before72=false){
  const [load,a,b]=vancomycinRates[timing][membrane];
  const k=before72?1.25:1;
  return [load*kg,[a*kg*k,b*kg*k]];
}
export const vancomycin_pirrt=pre=>pre>30?'hoãn liều':pre>=20?'500 mg':'1.000 mg';
export function colistin_cba_day(mode='khong_loc',hours=0,base=130){
  if(mode==='SLED')return colistin.compute({rrt:'sled',duration:hours,base}).rows[0][1];
  if(mode==='IHD'){
    const rows=colistin.compute({rrt:'ihd',hours:hours<=3?'h3':'h4'}).rows;
    return base+rows[3][1];
  }
  return base;
}
export const plasma_volume=(kg,hct,k=0.065)=>k*kg*(1-hct);
export const tpe_removed_plasma=volumes=>1-Math.exp(-volumes);
export const tpe_removed_body=(pv,vd,volumes)=>Math.min(1,pv/vd)*tpe_removed_plasma(volumes);
export function eculizumab_tpe(last){
  // §25's else is broader than the label. Never infer a missing band.
  if(last!==300&&!(last>=600))throw Error('Mục 6.4 chỉ ghi liều gần nhất 300 mg hoặc từ 600 mg.');
  return last===300?300:600;
}
export function ravulizumab_tpe(kg,last){
  if(kg<40)throw Error('Bảng ravulizumab không có liều dưới 40 kg.');
  const {band,doses}=ravuBands.find(b=>kg<b.limit);
  if(!Object.hasOwn(doses,last))throw Error('Bảng '+band+' chỉ có liều gần nhất '+Object.keys(doses).join(' hoặc ')+' mg.');
  return doses[last];
}
export const column_cl=(qb,hct,inlet,outlet)=>qb*(1-hct)*(inlet-outlet)/inlet;
export const amikacin_ecmo_mg_kg=(positive,bmi)=>positive?(bmi>=22?30:35):25;
export const argatroban_ecmo=msofa=>Math.max(0,0.54-0.012*msofa);
export function ecmo_sequestration(logP,binding){
  const risk=original('ecmo').compute({mode:'risk',logP,binding}).rows[0][1];
  return risk==='Chưa phân loại'?'khó đoán':risk.toLowerCase();
}

const session={
  id:'sp-ihd-removal',section:'5.2',title:'IHD và PIRRT · Thanh thải và tỷ lệ loại',
  functions:['removed_fraction','half_life'],keywords:'SLED bán thải SA ER tỷ lệ phần trăm bổ sung',
  fields:[
    pick('method','Thanh thải qua quả lọc',{known:'Đã biết CL lọc',er:'Từ nồng độ vào và ra',sa:'Từ SA và dịch thẩm tách'},{initial:'known'}),
    num('filter','CL lọc','L/giờ',{min:0,show:p=>p.method==='known'}),
    ...[blood,inlet,outlet].map(f=>({...f,show:p=>p.method==='er'})),
    num('sa','Hệ số bão hòa SA','0–1',{min:0,max:1,show:p=>p.method==='sa'}),
    num('qd','Dịch thẩm tách','mL/phút',{show:p=>p.method==='sa'}),
    num('base','CL nền','L/giờ',{min:0}),vd,num('hours','Thời gian lọc','giờ',{max:24}),
    num('dose','Liều thường dùng','mg',{optional:true,noGrouping:true})
  ],
  sample:{method:'known',filter:6,base:0.23,vd:21,hours:4},
  sampleNote:'Gentamicin ở người 70 kg. Mô hình cho 69%, sau dội đo được 50–54%.',
  formulas:['ER = (nồng độ vào − nồng độ ra) / nồng độ vào. CL lọc ≈ Qb × ER hoặc SA × Qd. Từ mL/phút nhân 0,06 để ra L/giờ.',
    'Phần bị loại = 1 − exp[−(CL nền + CL lọc) × giờ / Vd]. Bán thải = 0,693 × Vd / CL.',
    'Bù lý thuyết = liều thường dùng × phần bị loại trong cả phiên.'],
  notes:['ER chỉ tính cho một lượt qua quả lọc. Mô hình cả phiên tính cả thải trừ nền.',tdm],
  compute(p){
    let filter=p.filter;
    const details=[],steps=[];
    if(p.method==='er'){
      const {rows}=original('ihd-sled-filter').compute(p);
      filter=rows[0][1]*0.06;
      details.push(rows[1]);
      steps.push('CL lọc ≈ '+n(p.blood)+' × ('+n(p.inlet)+' − '+n(p.outlet)+') / '+n(p.inlet)+' × 0,06 = '+n(filter)+' L/giờ.');
    }else if(p.method==='sa'){
      filter=p.sa*p.qd*0.06;
      steps.push('CL lọc ≈ '+n(p.sa)+' × '+n(p.qd)+' × 0,06 = '+n(filter)+' L/giờ.');
    }
    const cl=p.base+filter;
    if(!cl)throw Error('CL nền và CL lọc không thể cùng bằng 0 để tính bán thải.');
    const removed=removed_fraction(filter,p.base,p.vd,p.hours);
    const rows=[percentage('Bị loại trong cả phiên',removed),...details,['CL lọc',filter,'L/giờ'],['CL trong phiên',cl,'L/giờ'],
      ['Bán thải trong phiên',half_life(cl,p.vd),'giờ',2]];
    steps.push('1 − exp[−('+n(p.base)+' + '+n(filter)+') × '+n(p.hours)+' / '+n(p.vd)+'] ≈ '+n(removed,5)+'.',
      'Bán thải trong phiên = 0,693 × '+n(p.vd)+' / '+n(cl)+' ≈ '+n(half_life(cl,p.vd),2)+' giờ.');
    if(p.base>0){
      const between=half_life(p.base,p.vd);
      rows.push(['Bán thải giữa các phiên',between,'giờ',2]);
      steps.push('Bán thải giữa các phiên = 0,693 × '+n(p.vd)+' / '+n(p.base)+' ≈ '+n(between,2)+' giờ.');
    }
    if(p.dose!=null){
      rows.push(original('ihd-sled-supplement').compute({dose:p.dose,removed:100*removed}).rows[0]);
      steps.push('Bù lý thuyết ≈ '+n(p.dose)+' × '+n(removed,5)+' ≈ '+n(p.dose*removed,2)+' mg.');
    }
    return {rows,steps,warnings:['Mô hình một ngăn có thể ước tính cao khi tái phân bố chậm. Kiểm tra nồng độ sau dội trước khi bù.',
      ...(p.dose!=null?['Mục 5.2 tính cả CL nền trong phần bị loại. Lượng bù lý thuyết không phải lượng mất riêng qua máy.']:[]),interval]};
  }
};

// Same volume × concentration deficit, different sampling requirements.
function supplement(tpe){
  const label=tpe?'Từ 2 giờ sau TPE':'Sau dội nồng độ';
  const warning=tpe?'Chỉ dùng mẫu từ 2 giờ sau phiên TPE. Ưu tiên lịch bổ sung trên nhãn nếu có.':
    'Vancomycin có thể dội nồng độ trong 3–6 giờ sau IHD. '+tdm;
  return {
    id:tpe?'sp-tpe-supplement':'sp-ihd-supplement',title:'Bù theo nồng độ · '+label,section:tpe?'6.2':'5.2',
    functions:['supplemental_dose'],keywords:'liều bổ sung nồng độ đích',
    fields:[kg,vdKg,num('target','Nồng độ đích','mg/L'),num('after',label,'mg/L',{min:0})],
    sample:tpe?{kg:70,vdKg:0.15,target:10,after:8}:{kg:70,vdKg:0.7,target:17.5,after:8},
    sampleNote:tpe?'Số liệu minh họa phép tính, không phải đích điều trị.':'Vancomycin, ví dụ mục 5.2.',
    formulas:['Vd toàn cơ thể = Vd theo kg × cân nặng. Liều bù = max(0, Vd × (nồng độ đích − nồng độ đo đúng thời điểm)).'],
    notes:[warning],
    compute({kg,vdKg,target,after}){
      const volume=vdKg*kg,dose=supplemental_dose(vdKg,kg,target,after);
      return {rows:[mg('Liều bù lý thuyết',dose),['Vd toàn cơ thể',volume,'L']],
        steps:['max(0, '+n(vdKg)+' × '+n(kg)+' × ('+n(target)+' − '+n(after)+')) = '+n(dose,2)+' mg.'],
        warnings:[warning]};
    }
  };
}

const vancoIHD={
  id:'sp-vanco-ihd',title:'Vancomycin · IHD',section:'5.4',functions:['vancomycin_ihd'],
  fields:[kg,pick('timing','Thời điểm dùng',{sau:'Sau lọc',trong:'Trong 60–90 phút cuối'}),
    pick('membrane','Thông lượng màng',{thap:'Thấp',cao:'Cao'}),longBreak],
  sample:{kg:70,timing:'sau',membrane:'cao',pause:'long'},sampleNote:'Sau lọc màng thông lượng cao, trước nghỉ 72 giờ.',
  formulas:['Sau lọc, nạp 25 mg/kg. Duy trì 7,5 mg/kg (màng thấp) hoặc 10 mg/kg (cao).',
    'Trong phiên, màng thấp nạp 30 rồi duy trì 7,5–10 mg/kg. Màng cao nạp 35 rồi duy trì 10–15 mg/kg.',
    'Trước khoảng nghỉ 72 giờ chỉ nhân liều duy trì với 1,25.'],
  notes:['ASHP/IDSA 2020 theo bản gộp. Đích trước IHD 15–20 mg/L.',tdm],
  compute({kg,timing,membrane,pause}){
    const [load,a,b]=vancomycinRates[timing][membrane];
    const k=pause==='long'?1.25:1;
    const [amount,[low,high]]=vancomycin_ihd(kg,timing,membrane,pause==='long');
    const rows=[mg('Nạp',amount),mg(a===b?'Duy trì':'Duy trì · đầu thấp',low)];
    if(a!==b)rows.push(mg('Duy trì · đầu cao',high));
    return {rows,steps:['Nạp = '+load+' × '+n(kg)+' = '+n(load*kg)+' mg.',
      'Duy trì = '+(a===b?n(a):'('+n(a)+'–'+n(b)+')')+' × '+n(kg)+' × '+n(k)+' mg.'],
      warnings:['Ngoài nhãn. Duy trì theo nồng độ trước IHD, đích 15–20 mg/L. '+tdm]};
  }
};
const dapto={
  id:'sp-dapto-ihd',section:'5.4',title:'Daptomycin · IHD',
  fields:[kg,longBreak],sample:{kg:70,pause:'long'},sampleNote:'Ví dụ mục 5.2, phác đồ ba lần một tuần.',
  formulas:['Sau IHD, 6 mg/kg. Trước khoảng nghỉ 72 giờ, 6 × 1,5 = 9 mg/kg.'],
  notes:['Tính riêng cho phác đồ 6 mg/kg sau IHD ba lần mỗi tuần trong y văn.'],
  compute({kg,pause}){
    const d=pause==='long'?9:6;
    return {rows:[mg('Sau IHD',kg*d),['Hệ số',d,'mg/kg']],steps:[n(kg)+' × '+d+' = '+n(kg*d)+' mg.'],
      warnings:['Phác đồ ngoài nhãn. Phân biệt với liều nhãn mỗi 48 giờ theo chỉ định.']};
  }
};
const vancoPirrt={
  id:'sp-vanco-pirrt',section:'5.5',title:'Vancomycin · PIRRT/SLED',functions:['vancomycin_pirrt'],
  fields:[pick('stage','Giai đoạn',{first:'Ban đầu theo cân',tdm:'Liều kế tiếp dựa trên TDM'}),
    {...kg,show:p=>p.stage==='first'},num('pre','Nồng độ trước phiên','mg/L',{min:0,show:p=>p.stage==='tdm'})],
  sample:{stage:'tdm',pre:25},sampleNote:'Nồng độ giả định trong khoảng 20–30 mg/L.',
  formulas:['Nạp 20–25 mg/kg. Duy trì ban đầu 15 mg/kg sau phiên hoặc trong 60–90 phút cuối.',
    'Nồng độ trước phiên trên 30 mg/L thì hoãn liều. Từ 20 đến 30 mg/L dùng 500 mg, dưới 20 mg/L dùng 1.000 mg.'],
  notes:['Chỉ áp dụng cho PIRRT/SLED. Không dùng bảng này cho IHD.',tdm],
  compute({stage,kg,pre}){
    const warnings=['Ngoài nhãn. '+tdm];
    if(stage==='first')return {rows:[mg('Nạp · đầu thấp',20*kg),mg('Nạp · đầu cao',25*kg),mg('Duy trì ban đầu',15*kg)],
      steps:['Nạp = (20–25) × '+n(kg)+' mg. Duy trì = 15 × '+n(kg)+' mg sau phiên hoặc trong 60–90 phút cuối.'],warnings};
    const row=['Theo bảng',vancomycin_pirrt(pre)];
    return {rows:[row],steps:['Mức trước phiên '+(pre>30?'> 30':pre>=20?'20–30':'< 20')+' mg/L.'],warnings};
  }
};
const cms={
  id:'sp-colistin-intermittent',section:'5.4',title:'Colistin · IHD và SLED',functions:['colistin_cba_day'],keywords:'CBA CMS colistin base',
  fields:[pick('schedule','Lịch lọc trong ngày',{off:'Ngày nghỉ giữa các phiên IHD',h3:'IHD 3 giờ',h4:'IHD 4 giờ',sled:'SLED'}),
    num('hours','Thời gian SLED','giờ',{max:24,show:p=>p.schedule==='sled'})],
  sample:{schedule:'sled',hours:8},sampleNote:'Ví dụ SLED 8 giờ, mục 5.2.',
  formulas:['Liều nền 130 mg CBA/ngày. Sau IHD, cộng 40 mg CBA nếu phiên 3 giờ hoặc 50 mg nếu 4 giờ.',
    'SLED = 130 × (1 + 0,1 × số giờ lọc) mg CBA/ngày.'],
  notes:['Chỉ chọn thời lượng IHD nêu ở mục 5.4. SLED theo mục 5.5. Không áp dụng cho CRRT.'],
  compute({schedule,hours}){
    const sled=schedule==='sled';
    const dose=colistin_cba_day(sled?'SLED':schedule==='off'?'khong_loc':'IHD',sled?hours:schedule==='h3'?3:4);
    const rows=[['Duy trì trong 24 giờ',dose,'mg CBA/ngày',2],['Liều nền',130,'mg CBA/ngày'],
      [sled?'Phần bù SLED':'Phần bù sau IHD',dose-130,'mg CBA',2]];
    const warnings=['Ngoài nhãn. Kiểm tra đơn vị mg colistin base có hoạt tính (CBA), khác mg CMS. Không cộng phần bù lần nữa.'];
    if(sled&&(hours<6||hours>12))warnings.push('Ngoài khung SLED 6–12 giờ mô tả ở mục 5.5. Cần đánh giá lại.');
    return {rows,steps:[(sled?'130 × (1 + 0,1 × '+n(hours)+')':'130 + '+n(dose-130))+
      ' = '+n(dose)+' mg CBA/ngày.'],warnings};
  }
};

const tpe={
  id:'sp-tpe-removal',section:'6.2',title:'Thể tích huyết tương và tỷ lệ loại',
  functions:['plasma_volume','tpe_removed_plasma','tpe_removed_body'],keywords:'Vd Hct PV Kaplan Nadler trao đổi',
  fields:[pick('method','Tính thể tích huyết tương (PV)',{kaplan:'Kaplan',nadler:'Nadler',known:'Đã biết PV'},{initial:'kaplan'}),
    ...[kg,hct].map(f=>({...f,show:p=>p.method!=='known'})),
    num('height','Chiều cao','cm',{min:100,max:230,show:p=>p.method==='nadler'}),
    pick('sex','Giới tính',{M:'Nam',F:'Nữ'},{show:p=>p.method==='nadler'}),
    num('pv','PV đã biết','L',{show:p=>p.method==='known'}),
    num('volumes','Số PV trao đổi','PV'),
    {...vdKg,optional:true,show:p=>p.method!=='known'},
    {...vd,optional:true,show:p=>p.method==='known'}],
  sample:{method:'kaplan',kg:70,hct:35,volumes:1.5,vdKg:0.15},
  sampleNote:'Mục 6.2, trao đổi 1,5 PV. Hct 0,35 nhập là 35%.',
  formulas:['PV Kaplan (L) = 0,065 × kg × (1 − Hct / 100).',
    'Nadler (nam), V máu = 0,3669 × cao(m)³ + 0,03219 × kg + 0,6041.',
    'Nadler (nữ), V máu = 0,3561 × cao(m)³ + 0,03308 × kg + 0,1833. PV = V máu × (1 − Hct / 100).',
    'Phần loại khỏi huyết tương = 1 − exp(−số PV). Phần toàn cơ thể ≈ min(1, PV / Vd) × phần loại khỏi huyết tương.'],
  notes:['Để ước tính phần loại khỏi toàn cơ thể, nhập Vd theo kg khi tính PV, hoặc Vd theo lít khi đã biết PV.',tpeLimit],
  compute(p){
    let pv=p.pv;
    const steps=[],rows=[];
    if(p.method!=='known'){
      // The plasma fraction is the same Hct convention as the CRRT form.
      const fraction=plasmaFlow(1,p.hct);
      let volume=0.065*p.kg;
      if(p.method==='nadler'){
        const [a,b,c]=p.sex==='M'?[0.3669,0.03219,0.6041]:[0.3561,0.03308,0.1833];
        const m=p.height/100;
        volume=a*m**3+b*p.kg+c;
        steps.push('V máu = '+n(a,4)+' × '+n(m)+'³ + '+n(b,5)+' × '+n(p.kg)+' + '+n(c,4)+' ≈ '+n(volume,4)+' L.');
      }
      pv=p.method==='nadler'?volume*fraction:plasma_volume(p.kg,p.hct/100);
      steps.push('PV = '+(p.method==='nadler'?n(volume,4):'0,065 × '+n(p.kg))+' × (1 − '+n(p.hct)+' / 100) ≈ '+n(pv,4)+' L.');
    }
    const part=tpe_removed_plasma(p.volumes);
    rows.push(['Thể tích huyết tương',pv,'L',4],['Thể tích trao đổi',pv*p.volumes,'L',3],percentage('Loại khỏi huyết tương',part));
    steps.push('1 − exp(−'+n(p.volumes)+') ≈ '+n(100*part,2)+'%.');
    if(p.vdKg!=null||p.vd!=null){
      const total=p.vd??p.vdKg*p.kg,body=tpe_removed_body(pv,total,p.volumes);
      rows.unshift(percentage('Loại khỏi toàn cơ thể · ước tính trần',body));
      rows.push(['Vd toàn cơ thể',total,'L']);
      if(p.vdKg!=null)steps.push('Vd = '+n(p.vdKg)+' × '+n(p.kg)+' = '+n(total)+' L.');
      steps.push('min(1, '+n(pv,4)+' / '+n(total)+') × '+n(part,5)+' ≈ '+n(100*body,2)+'%.');
    }
    return {rows,steps,warnings:[tpeLimit]};
  }
};
const ravuBands=[
  {limit:60,band:'40 đến dưới 60 kg',doses:{2400:1200,3000:1500}},
  {limit:100,band:'60 đến dưới 100 kg',doses:{2700:1500,3300:1800}},
  {limit:Infinity,band:'Từ 100 kg',doses:{3000:1500,3600:1800}}
];
const tpeSchedule={
  id:'sp-tpe-label',section:'6.4',title:'Thuốc ức chế bổ thể và caplacizumab',
  functions:['eculizumab_tpe','ravulizumab_tpe'],keywords:'gefurulimab eculizumab ravulizumab liều bổ sung',
  fields:[
    pick('drug','Thuốc',{ecu:'Eculizumab',ravu:'Ravulizumab',gefu:'Gefurulimab',cap:'Caplacizumab'}),
    {...kg,show:p=>p.drug==='ravu'||p.drug==='gefu'},
    num('lastEcu','Liều eculizumab gần nhất','mg',{noGrouping:true,show:p=>p.drug==='ecu'}),
    num('lastRavu','Liều ravulizumab gần nhất','mg',{noGrouping:true,show:p=>p.drug==='ravu'}),
    pick('stage','Giai đoạn TPE',{first:'Ngày 1',next:'Ngày có TPE tiếp theo',end:'Sau đợt TPE'},{show:p=>p.drug==='cap'})],
  sample:{drug:'ravu',kg:70,lastRavu:2700},sampleNote:'Đối chiếu một cặp cân nặng và liều gần nhất trong bảng 6.4.',
  formulas:['Eculizumab và ravulizumab theo liều gần nhất. Ravulizumab còn phụ thuộc bậc cân nặng.',
    'Gefurulimab theo cân nặng. Caplacizumab theo giai đoạn TPE.'],
  notes:['Áp dụng cho thay huyết tương, không dùng lịch này cho truyền huyết tương tươi đông lạnh hoặc IVIG.',
    'Nhãn Hoa Kỳ theo tài liệu. Chưa đối chiếu nhãn Việt Nam.'],
  compute({drug,kg,lastEcu,lastRavu,stage}){
    const warnings=['Lịch TPE theo nhãn ghi ở mục 6.4. Đối chiếu chỉ định và thời điểm dùng.'];
    if(drug==='cap'){
      const rows=stage==='first'?[mg('Tĩnh mạch trước TPE ít nhất 15 phút',11),mg('Dưới da sau phiên',11)]:
        stage==='next'?[mg('Dưới da sau phiên',11)]:[['Mỗi ngày sau đợt',11,'mg'],['Thời gian',30,'ngày']];
      if(stage==='end')warnings.push('Tài liệu nêu có thể kéo dài thêm tối đa 28 ngày. Kiểm tra lại chỉ định.');
      return {rows,warnings,steps:['Tra mục 6.4 cho '+({first:'ngày 1.',next:'ngày TPE tiếp theo.',end:'giai đoạn sau đợt TPE.'})[stage]]};
    }
    if(drug==='gefu')return {rows:[mg('Liều theo lịch',300),['Tần suất',kg<80?'Sau mỗi hai phiên':'Sau mỗi phiên'],
      ['Thời điểm','Trong 4 giờ sau phiên']],steps:['Bậc cân nặng '+(kg<80?'dưới 80 kg.':'từ 80 kg.')],warnings};
    if(drug==='ecu'){
      return {rows:[mg('Bổ sung sau mỗi phiên',eculizumab_tpe(lastEcu)),['Thời điểm','Trong 60 phút sau phiên']],
        steps:['Liều gần nhất '+n(lastEcu)+' mg thuộc nhóm '+(lastEcu===300?'300 mg.':'từ 600 mg.')],warnings};
    }
    const dose=ravulizumab_tpe(kg,lastRavu);
    const {band}=ravuBands.find(b=>kg<b.limit);
    return {rows:[mg('Bổ sung sau TPE',dose),['Thời điểm','Trong 4 giờ sau phiên']],
      steps:[band+'. Liều gần nhất '+lastRavu+' mg → bổ sung '+dose+' mg.'],warnings};
  }
};
const column={
  id:'sp-column-clearance',section:'7.1',title:'Thanh thải qua cột hấp phụ',functions:['column_cl'],keywords:'ER Hct Qp tỷ lệ chiết xuất',
  fields:[blood,hct,pick('method','Tỷ lệ chiết xuất',{measured:'Tính từ nồng độ',known:'Đã biết ER'},{initial:'measured'}),
    ...[inlet,outlet].map(f=>({...f,show:p=>p.method==='measured'})),
    num('er','ER','0–1',{min:0,max:1,show:p=>p.method==='known'}),
    num('total','CL toàn phần gồm cả cột','mL/phút',{optional:true})],
  sample:{blood:120,hct:30,method:'measured',inlet:100,outlet:10},sampleNote:'Ví dụ HA380, ER 0,90. Nghiên cứu trên cừu.',
  formulas:['ER = (nồng độ vào − nồng độ ra) / nồng độ vào. CL cột = Qb × (1 − Hct / 100) × ER.'],
  notes:['Hấp phụ thay đổi theo tuổi cột, có thể giải phóng thuốc trở lại. HA380 chưa có số liệu ở người trong bản gộp.'],
  compute(p){
    const qp=plasmaFlow(p.blood,p.hct);
    const er=p.method==='known'?p.er:(p.inlet-p.outlet)/p.inlet;
    const cl=p.method==='known'?qp*er:column_cl(p.blood,p.hct/100,p.inlet,p.outlet);
    const rows=[['CL qua cột',cl,'mL/phút',3],['ER',er,'',4],['Qp',qp,'mL/phút']];
    const warnings=['Ước tính tại thời điểm đo, không ngoại suy cho cả phiên hoặc cột mới.'];
    if(cl<0)warnings.push('Nồng độ ra cao hơn đầu vào. Kiểm tra mẫu và khả năng giải phóng thuốc trở lại, không suy ra liều bù.');
    if(p.total!=null&&cl>=0){
      if(atCutoff(cl,p.total)>p.total)throw Error('CL toàn phần phải bao gồm cả CL qua cột.');
      const share=atCutoff(cl/p.total,0.3);
      rows.push(percentage('Tỷ trọng của cột',share));
      if(share>0.3)warnings.push('Cột chiếm trên 30% CL toàn phần theo quy ước ở mục 7.1.');
    }
    const steps=[];
    if(p.method==='measured')steps.push('ER = ('+n(p.inlet)+' − '+n(p.outlet)+') / '+n(p.inlet)+' ≈ '+n(er,4)+'.');
    steps.push('CL cột = '+n(p.blood)+' × (1 − '+n(p.hct)+' / 100) × '+n(er,4)+' ≈ '+n(cl)+' mL/phút.');
    return {rows,steps,warnings};
  }
};
const adsorption={
  id:'sp-column-mass',section:'7.1',title:'Lượng thuốc hấp phụ theo thời gian',
  fields:[blood,hct,
    pick('periods','Số khoảng đo',{one:'Một khoảng',two:'Hai khoảng'},{initial:'one'}),
    ...[1,2].flatMap(i=>{
      const show=({periods})=>i===1||periods==='two';
      return [num('delta'+i,'Chênh lệch '+i,'mg/L',{min:0,show}),num('hours'+i,'Khoảng '+i,'giờ',{show})];
    })],
  sample:{blood:120,hct:30,periods:'two',delta1:8,hours1:1,delta2:3,hours2:3},
  sampleNote:'Hai khoảng đo ở cùng lưu lượng và Hct, ví dụ mục 7.1.',
  formulas:['Qp (L/giờ) = Qb × (1 − Hct / 100) × 0,06. Lượng hấp phụ = tổng Qp × (nồng độ vào − nồng độ ra) × giờ.'],
  notes:['Chỉ áp dụng khi nồng độ vào ≥ nồng độ ra và Qp ổn định trong các khoảng đo. Không dùng khi thuốc được giải phóng trở lại.'],
  compute(p){
    const qp=plasmaFlow(p.blood,p.hct)*0.06;
    const a=p.delta1*p.hours1,b=p.periods==='two'?p.delta2*p.hours2:0;
    return {rows:[['Tổng lượng hấp phụ',qp*(a+b),'mg',2],['Qp',qp,'L/giờ']],
      steps:[n(qp)+' × ('+n(p.delta1)+' × '+n(p.hours1)+(p.periods==='two'?' + '+n(p.delta2)+' × '+n(p.hours2):'')+') ≈ '+n(qp*(a+b),2)+' mg.'],
      warnings:['Liều bù xấp xỉ lượng hấp phụ theo mục 7.1. Không tự động bù theo số này. Kiểm tra thiết bị và TDM.']};
  }
};

const ecmoRisk={
  id:'sp-ecmo-risk',section:'8.1',title:'Nguy cơ giữ thuốc trong vòng ECMO',functions:['ecmo_sequestration'],keywords:'logP gắn protein hấp phụ',
  fields:[num('logp','logP','',{min:-100}),num('binding','Gắn protein','%',{min:0,max:100})],
  sample:{logp:3,binding:85},sampleNote:'Thông số giả định để minh họa ngưỡng.',
  formulas:['Cao khi logP > 2 và gắn protein > 70%. Thấp khi logP < 1 và gắn protein < 30%. Các trường hợp khác khó đoán.'],
  notes:['Vòng mới giữ thuốc nhiều hơn. Không quy đổi nguy cơ thành tỷ lệ tăng liều.'],
  compute({logp,binding}){
    const risk=ecmo_sequestration(logp,binding);
    return {rows:[['Nguy cơ giữ thuốc',risk]],steps:['logP '+n(logp)+' và gắn protein '+n(binding)+'% → '+risk+'.'],
      warnings:['Số liệu ngoài cơ thể có thể phóng đại mức mất thuốc thực tế.']};
  }
};
const ecmoPrime={
  id:'sp-ecmo-dilution',section:'8.2',title:'Pha loãng do dịch mồi ECMO',keywords:'Vd thể tích mồi',
  fields:[vd,num('prime','Thể tích dịch mồi','L',{min:0}),num('before','Nồng độ trước mồi','mg/L',{optional:true})],
  sample:{vd:49,prime:0.5},sampleNote:'Mồi 0,5 L, minh họa với Vd 49 L của vancomycin ở mục 5.2.',
  formulas:['Nồng độ sau mồi = nồng độ trước mồi × Vd / (Vd + thể tích mồi).'],
  notes:['Chỉ xét pha loãng, chưa tính hấp phụ trong vòng.'],
  compute({vd,prime,before}){
    const part=vd/(vd+prime),rows=[percentage('Nồng độ còn lại',part)];
    const steps=[n(vd)+' / ('+n(vd)+' + '+n(prime)+') ≈ '+n(part*100,2)+'%.'];
    if(before!=null){
      rows.unshift(['Nồng độ sau mồi',before*part,'mg/L']);
      steps.push(n(before)+' × '+n(part,5)+' ≈ '+n(before*part)+' mg/L.');
    }
    return {rows,steps,warnings:[ecmoLimit]};
  }
};
const ecmoAmikacin={
  id:'sp-ecmo-amikacin',section:'8.2',title:'Amikacin · Cân bằng dịch 24 giờ',functions:['amikacin_ecmo_mg_kg'],
  fields:[{...kg,label:'Cân thực (TBW)'},pick('balance','Cân bằng dịch 24 giờ',{negative:'Âm',positive:'Dương'}),
    num('bmi','BMI','kg/m²',{show:p=>p.balance==='positive'})],
  sample:{kg:70,balance:'negative'},sampleNote:'Ví dụ 70 kg, cân bằng dịch âm.',
  formulas:['Touchard dùng TBW tối đa 120 kg. Cân bằng âm dùng 25 mg/kg. Dương và BMI ≥ 22 dùng 30 mg/kg, BMI < 22 dùng 35 mg/kg.'],
  notes:['Bản gộp không phân bậc cân bằng dịch bằng 0. Loại cân có thể khác ở bệnh cảnh khác theo mục 21.'],
  compute({kg,balance,bmi}){
    const weight=Math.min(kg,120),rate=amikacin_ecmo_mg_kg(balance==='positive',bmi);
    return {rows:[mg('Nạp mô phỏng theo Touchard',rate*weight),['Hệ số',rate,'mg/kg'],['TBW dùng tính',weight,'kg']],
      steps:['min('+n(kg)+', 120) × '+rate+' = '+n(rate*weight)+' mg.'],
      warnings:['Ngoài nhãn. Mục 23 ghi nhãn 15 mg/kg/ngày, tối đa 1,5 g. Đo đỉnh sau liều đầu, chú ý độc tính khi đỉnh trên 80 mg/L.',ecmoLimit]};
  }
};
const ecmoArgatroban={
  id:'sp-ecmo-argatroban',section:'8.2',title:'Argatroban · SOFA sửa đổi',functions:['argatroban_ecmo'],keywords:'Dingman mSOFA',
  fields:[num('msofa','SOFA sửa đổi','điểm',{min:0,max:24,integer:true})],
  sample:{msofa:10},sampleNote:'Mô hình Dingman, một trung tâm.',
  formulas:['Tốc độ theo mô hình = max(0, 0,54 − 0,012 × điểm SOFA sửa đổi).'],
  notes:['Kiểm tra đúng phiên bản điểm SOFA sửa đổi của mô hình. Xem thêm mục 8.4.'],
  compute({msofa}){
    const rate=argatroban_ecmo(msofa);
    return {rows:[['Ước tính Dingman',rate,'mcg/kg/phút',3]],
      steps:['0,54 − 0,012 × '+msofa+' = '+n(rate)+' mcg/kg/phút.'],
      warnings:['Ngoài nhãn, mô hình một trung tâm. Mục 8.4 ghi phần lớn khởi đầu 0,1–0,3 mcg/kg/phút. Liều nhãn 2 mcg/kg/phút cho chỉ định khác đã gây chảy máu nặng.']};
  }
};
const ecmoUFH={
  id:'sp-ecmo-ufh',section:'8.4',title:'Heparin không phân đoạn · ECMO',keywords:'UFH bolus chống đông',
  fields:[kg],sample:{kg:70},sampleNote:'Ví dụ đặt ống ECMO ở người 70 kg.',
  formulas:['Lúc đặt ống, bolus 50–100 đơn vị/kg. Truyền thường 5–20 đơn vị/kg/giờ.'],
  notes:['Thông số tham khảo qua nguồn thứ cấp. Đích anti-Xa 0,3–0,7 đơn vị/mL, aPTT 1,5–2,5 lần nền.'],
  compute({kg}){
    return {rows:[['Bolus khi đặt ống',n(50*kg)+'–'+n(100*kg),'đơn vị'],
      ['Truyền thường',n(5*kg)+'–'+n(20*kg),'đơn vị/giờ']],
      steps:['Bolus = (50–100) × '+n(kg)+' đơn vị. Truyền = (5–20) × '+n(kg)+' đơn vị/giờ.'],
      warnings:['Tham khảo qua nguồn thứ cấp. Theo dõi chống đông, aPTT trên 70 giây liên quan chảy máu.']};
  }
};

export default [
  session,supplement(false),vancoIHD,dapto,cms,vancoPirrt,
  tpe,supplement(true),tpeSchedule,column,adsorption,
  ecmoRisk,ecmoPrime,ecmoAmikacin,ecmoArgatroban,ecmoUFH
].map(tool=>({functions:[],...tool}));
