// Sổ tay ICU, §6.1. Keep the table's MIU values alongside CBA as printed.
// A single conversion factor would not reproduce the original table.
import {bodySize,cgLimits,cockcroftGault} from './renal.js';
import {atCutoff} from './precision.js';
import {nvi} from './reading.js';

export const cmsTable=[
  [90,360,10.9],[80,340,10.3],[70,300,9],[60,275,8.35],[50,245,7.4],
  [40,220,6.65],[30,195,5.9],[20,175,5.3],[10,160,4.85],[5,145,4.4],[0,130,3.95]
];
const methods={consensus:'Đồng thuận 2019',garonzik:'Garonzik 2011',fda:'Nhãn FDA'};
const opts={none:'Không lọc máu',ihd:'Thẩm tách ngắt quãng (IHD)',sled:'Lọc máu kéo dài (SLED)',crrt:'Lọc máu liên tục (CRRT)'};
const normal=p=>p.rrt==='none';
const useCg=p=>normal(p)&&p.method!=='fda';
const estimate=p=>useCg(p)&&p.input==='calc';
const needsSize=p=>estimate(p)||(normal(p)&&p.method==='garonzik');
const fda=p=>normal(p)&&p.method==='fda';
const fdaWeight=p=>fda(p)&&!!p.category&&p.category!=='off';
const fields=[
  {key:'rrt',label:'Phương thức lọc máu',choices:opts,initial:'none',wide:true},
  {key:'method',label:'Cách tính liều',choices:methods,initial:'consensus',wide:true,show:normal},
  {key:'input',label:'Độ thanh thải creatinin',wide:true,choices:{direct:'Nhập CrCl đã tính',calc:'Tính theo Cockcroft–Gault với AdjBW'},initial:'direct',show:useCg},
  {key:'crcl',label:'CrCl theo Cockcroft–Gault',min:0,unit:'mL/phút',wide:true,show:p=>useCg(p)&&p.input==='direct'},
  {key:'sex',label:'Giới tính',initial:'',choices:{'':'Chọn giới tính',M:'Nam',F:'Nữ'},show:needsSize,wide:true},
  {key:'weight',label:'Cân nặng thực',min:10,max:300,unit:'kg',show:needsSize},
  {key:'height',label:'Chiều cao',min:100,max:230,unit:'cm',show:needsSize},
  {key:'age',label:'Tuổi',min:18,max:120,integer:true,unit:'tuổi',show:estimate},
  {key:'unit',label:'Đơn vị creatinin',choices:{mg:'mg/dL',si:'µmol/L'},initial:'mg',show:estimate},
  {key:'mg',label:'Creatinin huyết thanh',unit:'mg/dL',wide:true,show:p=>estimate(p)&&p.unit==='mg'},
  {key:'si',label:'Creatinin huyết thanh',unit:'µmol/L',wide:true,noGrouping:true,groupingMax:cgLimits.si.max,show:p=>estimate(p)&&p.unit==='si'},
  {key:'target',label:'Nồng độ đích',unit:'mg/L',show:p=>normal(p)&&p.method==='garonzik',wide:true},
  {key:'category',label:'Phân nhóm theo nhãn FDA',choices:{'':'Chọn nhóm chức năng thận',normal:'Chức năng thận bình thường',upper:'CrCl 50–79 mL/phút',middle:'CrCl 30–49 mL/phút',lower:'CrCl 10–29 mL/phút',off:'CrCl dưới 10 mL/phút'},initial:'',wide:true,show:fda},
  {key:'basis',label:'Cân nặng theo nhãn',choices:{'':'Chọn loại cân nặng',actual:'Cân nặng thực tế',ideal:'IBW khi béo phì'},initial:'',wide:true,show:fdaWeight},
  {key:'kg',label:'Cân nặng đã chọn',min:1,max:300,unit:'kg',show:fdaWeight,wide:true},
  {key:'hours',label:'Lịch IHD trong ngày',choices:{'':'Chọn lịch lọc','off':'Ngày không lọc',h3:'Buổi lọc 3 giờ',h4:'Buổi lọc 4 giờ'},initial:'',wide:true,show:p=>p.rrt==='ihd'},
  {key:'base',label:'Liều nền trước bù SLED',unit:'mg CBA/ngày',wide:true,noGrouping:true,show:p=>p.rrt==='sled'},
  {key:'duration',label:'Thời gian SLED trong ngày',unit:'giờ',max:24,wide:true,show:p=>p.rrt==='sled'}
];
const display=x=>nvi(x,2);
const daily=(dose,miu=dose/33)=>[['Duy trì trong 24 giờ',dose,'mg CBA/ngày',2],['Tương đương khoảng',miu,'MIU/ngày',3]];
const loading=[['Liều nạp theo đồng thuận','300 mg CBA (≈ 9 MIU)'],['Thời gian truyền liều nạp','0,5–1 giờ'],['Duy trì lần đầu','12–24 giờ sau liều nạp']];
const noDose='Sổ tay không có liều tra bảng cho CrCl lớn hơn 0 và dưới 5 mL/phút.';
// Correct floating point cancellation only within a few ULPs of a positive
// lookup threshold. Never round an entered CrCl before selecting the row.
function atBoundary(crcl){
  return cmsTable.reduce((value,[limit])=>atCutoff(value,limit),crcl);
}
function estimatedCrcl(p,adj,warnings){
  const inMg=p.unit==='mg',scr=p[p.unit];
  const unit=inMg?'mg/dL':'µmol/L';
  // Use the same input range as the main CrCl calculator as a warning only.
  const {min,max}=cgLimits[p.unit];
  if(scr<min||scr>max)
    warnings.push('Creatinin huyết thanh ngoài khoảng nhập của bộ tính CrCl. Có thể nhầm đơn vị mg/dL và µmol/L. Đối chiếu đơn vị đã chọn ('+unit+') với phiếu xét nghiệm.');
  const params={age:p.age,sex:p.sex,weight:adj};
  const mg=atBoundary(cockcroftGault({...params,scr:inMg?scr:scr/88.4,si:false}).value);
  const si=atBoundary(cockcroftGault({...params,scr:inMg?scr*88.4:scr,si:true}).value);
  // Only the result for the selected unit enters the dose calculation.
  const selected=inMg?mg:si;
  if(p.method==='consensus'){
    const split=cmsTable.find(([x])=>x>0 && (mg>=x)!==(si>=x));
    if(split){
      const threshold=split[0];
      const below=mg<si?'mg/dL':'µmol/L',above=mg<si?'µmol/L':'mg/dL';
      warnings.push('CrCl sát mốc '+threshold+' mL/phút. Do hệ số SI làm tròn, CrCl <'+threshold+' theo '+below+' và ≥'+threshold+' theo '+above+'. '+
        (threshold===5?'':'Hai kết quả thuộc hai bậc liều khác nhau. ')+
        'Kiểm tra lại đơn vị đã chọn ('+unit+') trước khi chọn liều.');
      if(threshold===5 && selected>=5)warnings.push(noDose);
    }
  }
  return selected;
}
function compute(p){
  const warnings=[],rows=[],info=[];
  if(p.rrt!=='none'){
    if(p.rrt==='ihd'){
      const extra={off:0,h3:40,h4:50}[p.hours];
      rows.push(...daily(130+extra),['Liều nền',130,'mg CBA/ngày',0],['Bổ sung trong ngày',extra,'mg CBA',0]);
    }else if(p.rrt==='sled'){
      const extra=p.base*0.1*p.duration;
      rows.push(...daily(p.base+extra),['Liều nền',p.base,'mg CBA/ngày',2],['Phần bù SLED',extra,'mg CBA',2]);
      warnings.push('SLED dùng liều nền do bạn nhập. Xác nhận lại liều nền và số giờ lọc thực tế.');
    }else{
      rows.push(...daily(440),['Mỗi 12 giờ',220,'mg CBA',0]);
      warnings.push('Trong một nghiên cứu, 440 mg CBA/ngày cho nồng độ ổn định trung bình 8,07 mg/L, vượt ngưỡng độc được báo cáo (De Pascale 2024). Đối chiếu nồng độ đo được và nguy cơ độc tính.');
    }
    rows.push(...loading);
    warnings.push('Liều lọc máu theo đồng thuận 2019, ngoài nhãn. Tính lại ngay khi đổi phương thức lọc.');
    return {rows,warnings};
  }
  if(fda(p)){
    if(p.category==='off')throw Error('Bảng FDA trong sổ tay không có liều cho CrCl dưới 10 mL/phút.');
    const kg=p.kg;
    if(p.category==='lower'){
      rows.push(['Mỗi 36 giờ',1.5*kg,'mg CBA',2],['Tương đương mỗi 36 giờ',1.5*kg/33,'MIU',3]);
      warnings.push('Khoảng cách giữa hai liều là 36 giờ. Không quy thành liều hằng ngày.');
    }else if(p.category==='middle'){
      rows.push(...daily(2.5*kg),['Số lần dùng','1–2 lần/ngày']);
    }else{
      const top=p.category==='normal'?5:3.8;
      rows.push(['Liều trong 24 giờ',display(2.5*kg)+'–'+display(top*kg),'mg CBA/ngày'],
        ['Số lần dùng',p.category==='normal'?'2–4 lần/ngày':'2 lần/ngày']);
    }
    rows.push(['Loại cân nặng',p.basis==='ideal'?'IBW':'Thực tế'],['Liều nạp','Không có trong bảng FDA']);
    if(p.category==='lower')warnings.push('Theo sổ tay, khả năng đạt đích ở CrCl dưới 30 mL/phút theo liều nhãn FDA còn thấp.');
    return {rows,warnings};
  }
  let crcl=p.crcl,ibw;
  if(needsSize(p)){
    const size=bodySize(p);
    ibw=size.ideal;
    if(p.height<152.4)warnings.push('Chiều cao dưới 152,4 cm. Cần kiểm tra độ phù hợp của IBW.');
    info.push(['IBW theo sổ tay',ibw,'kg',2]);
    if(estimate(p)){
      // §6.1 specifies AdjBW regardless of the BMI rule in §2.2.
      const adj=size.adjusted;
      crcl=estimatedCrcl(p,adj,warnings);
      info.push(['AdjBW tính CrCl',adj,'kg',2]);
    }
  }
  info.push(['CrCl dùng để tính',crcl,'mL/phút',3]);
  if(p.method==='garonzik'){
    const kg=Math.min(ibw,p.weight);
    const raw=p.target*2*kg;
    const load=Math.min(300,raw),dose=p.target*(1.5*crcl+30);
    rows.push(...daily(dose),['Liều nạp',load,'mg CBA',2],['Liều nạp quy đổi',load/33,'MIU',3],['Cân nặng tính liều nạp',kg,'kg',2],...info);
    if(raw>300)warnings.push('Đã giới hạn liều nạp ở 300 mg CBA.');
    if(p.target>2)warnings.push('Nồng độ đích trên 2 mg/L có nguy cơ tăng độc tính trên thận.');
    if(dose>360)warnings.push('Kết quả phương trình vượt 360 mg CBA/ngày, là mức cao nhất trong bảng đồng thuận cho người không lọc máu. Cần thẩm định lại.');
    warnings.push('Ước tính riêng theo Garonzik. Không phối hợp với bảng đồng thuận hoặc liều theo nhãn.');
  }else{
    if(crcl>0&&crcl<5)throw Error([...warnings,noDose].join(' '));
    const index=cmsTable.findIndex(([lower])=>crcl>=lower);
    const [lower,dose,miu]=cmsTable[index];
    const range=lower===0?'0':index===0?'≥90':lower+' đến <'+cmsTable[index-1][0];
    const crclRow=info[info.length-1];
    // Make sure a value immediately below a threshold never looks like the next band.
    if(index>0 && crcl>0 && nvi(crcl,3)===nvi(cmsTable[index-1][0],3))
      crclRow[1]='<'+cmsTable[index-1][0];
    rows.push(...daily(dose,miu),['Mỗi 12 giờ',dose/2,'mg CBA',2],['Tương đương mỗi 12 giờ',miu/2,'MIU',3],...loading,...info,['Nhóm CrCl tra bảng',range,'mL/phút']);
    if(crcl>=80)warnings.push('Với CrCl ≥80 mL/phút, khả năng đạt nồng độ trung bình 2 mg/L còn thấp ngay cả ở liều cao nhất trong bảng.');
    warnings.push('Đồng thuận 2019, ngoài nhãn. '+(estimate(p)?'':'Kiểm tra CrCl đã tính với AdjBW. ')+'Xác nhận đã dùng liều nạp hay chưa trước khi xem xét phác đồ.');
  }
  return {rows,warnings};
}
export default {
 id:'colistin',group:'main',section:'6.1',title:'Liều Colistin',fields,compute,
 example:{rrt:'none',method:'consensus',input:'calc',sex:'M',age:60,height:165,weight:80,unit:'mg',mg:'1,4'},
 formulas:[
   'Đồng thuận 2019 dùng bảng CrCl theo Cockcroft–Gault với AdjBW. Đích nồng độ trung bình 2 mg/L. Chia liều duy trì làm hai lần, cách nhau 12 giờ.',
   'Garonzik tính liều duy trì (mg CBA/ngày) = đích × (1,5 × CrCl + 30). Liều nạp = đích × 2 × min(IBW, cân nặng thực), tối đa 300 mg CBA.',
   'Nhãn FDA dùng mg CBA/kg và dùng cân nặng lý tưởng khi béo phì. Nhãn không có liều nạp.'
 ],
 notes:['Đối chiếu hoạt chất và đơn vị trên nhãn. 1 MIU ≈ 33 mg CBA ≈ 80 mg CMS. Bảng đồng thuận dùng số MIU đã làm tròn theo sổ tay.',
   'CG cần creatinin ổn định. Chọn đúng phương thức khi đang lọc máu. Không áp dụng bảng thường quy cho người đang lọc.']
};
