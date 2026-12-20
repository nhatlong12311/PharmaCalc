// Tính liều thuốc trong CRRT, mục 3–4. Inputs have been validated and
// filtered by core.evaluate. No fallback to a population PK value here.
import {clearanceSteps} from './clearance-steps.js';
import {calculateFlow,circuitDetails,dilutionComparison} from './crrt-flow.js';
import {nonnegative,urinaryCrcl} from './crrt.js';
import {crrtDrugs} from './crrt-drugs.js';

export function calculateDose(p){
  const warnings=[];
  if(crrtDrugs[p.drug]?.inferredDose&&['ratio','auc','css','frec'].includes(p.goal))
    warnings.push('Phép tính liều này là ngoại suy. Mục 5 của tài liệu CRRT chưa xếp thuốc này vào nhóm tính liều theo công thức và đích.');
  if(p.drug==='fluconazole'&&p.goal==='auc')
    warnings.push('Phép tính dùng AUC₂₄ toàn phần. Đích AUC tự do/MIC ≥100 của fluconazol là một tỷ số, không dùng 100 thay cho AUC₂₄.');
  const needsSc=p.modality!=='cvvhd'||p.saSource==='sc';
  let sc=p.sc,sa=p.sa;
  if(needsSc&&p.scSource==='binding'){
    sc=1-p.binding/100;
    warnings.push('Giả định SC bằng phần thuốc tự do. Tương quan với SC đo được chỉ ở mức vừa. Kiểm tra lại khi albumin thay đổi.');
  }
  if(p.modality!=='cvvh'&&p.saSource==='sc'){
    if(p.dialysate>2000)throw Error('Chỉ giả định SA bằng SC khi Qd ≤ 2000 mL/giờ. Hãy nhập SA phù hợp với lưu lượng này.');
    sa=sc;
    warnings.push('Đã dùng SC thay SA vì thiếu số liệu bão hòa. Giả định này chỉ áp dụng khi Qd ≤ 2000 mL/giờ.');
  }
  if(p.drug==='meropenem'&&p.modality==='cvvhdf'&&sc!==sa)
    warnings.push('SC và SA khác nhau. Ví dụ meropenem trong tài liệu dùng SA bằng SC. Kiểm tra nguồn của từng hệ số.');
  if(p.drug==='vancomycin'&&p.goal==='auc'&&(p.auc<400||p.auc>600))
    warnings.push('AUC₂₄ đã nhập nằm ngoài khoảng tham khảo 400–600 mg·giờ/L cho nhiễm MRSA nặng khi MIC là 1 mg/L. Kiểm tra chỉ định và đích.');
  const f=calculateFlow({...p,sc,sa});
  warnings.push(...f.warnings);
  const result={...f,sc,sa,warnings};
  if(p.goal==='filter')return result;

  const crcl=p.renal==='drug'?null:urinaryCrcl(p,warnings);
  const matzke=p.drug==='vancomycin'&&p.vancoCl==='matzke';
  // Matzke already includes renal clearance. Do not add Dettli to it.
  const outside=matzke?3.66:p.outside;
  let residual=0;
  if(matzke){
    if(crcl==null)throw Error('Cần CrCl niệu cho công thức Matzke.');
    residual=0.689*crcl;
    warnings.push('Matzke 1984 ước tính CL ngoài quả lọc bằng 3,66 + 0,689 × CrCl niệu. Không cộng thêm CL thận hoặc giá trị 14–17 mL/phút.');
  }else if(p.renal==='drug'){
    residual=nonnegative(p.residual,'CL thận tồn dư của thuốc');
  }else if(p.renal!=='anuria'){
    const renalNormal=p.renalBasis==='fe'?p.normal*p.fe:p.renalNormal;
    if(p.normal!=null&&renalNormal>p.normal)throw Error('CL thận bình thường của thuốc không thể lớn hơn CL toàn phần bình thường.');
    residual=renalNormal*crcl/120;
  }
  const total=outside+residual+f.membrane;
  if(!(total>0&&Number.isFinite(total)))throw Error('CL toàn phần phải lớn hơn 0 và hữu hạn. Kiểm tra thông số thuốc.');
  const litres=total*0.06;
  const share=f.membrane/total;
  const ratio=p.normal!=null?total/p.normal:null;
  if(ratio>1)warnings.push('CL toàn phần vượt CL bình thường. Kiểm tra các thành phần thanh thải và giới hạn liều của thuốc.');
  let dose24=null;
  switch(p.goal){
    case 'ratio': dose24=p.daily*ratio; break;
    case 'frec':
      // §4.2 uses the baseline *anuric* maintenance dose. Guard the
      // denominator when the filter accounts for all clearance.
      if(!(share<1))throw Error('FrEC = 100%. Không thể tính liều theo FrEC. Kiểm tra CL ngoài quả lọc.');
      dose24=p.anuricDose/(1-share);
      if(residual>0)warnings.push('Còn thanh thải thận tồn dư. Mục 4.2 dùng liều nền khi vô niệu. Kiểm tra lại tính phù hợp của liều nền.');
      break;
    case 'css': dose24=p.css*litres*24; break;
    case 'auc': dose24=p.auc*litres; break;
    case 'clearance': break;
    default: throw Error('Chọn mục tiêu tính.');
  }
  if(dose24!==null&&!(dose24>0&&Number.isFinite(dose24)))throw Error('Kiểm tra lại đích và đơn vị liều duy trì.');
  let volumeL=null,load=null;
  if(p.loading==='yes'){
    if(p.vdUnit==='kg'&&!p.weight)throw Error('Nhập cân nặng thực tế để đổi Vd từ L/kg sang L.');
    volumeL=p.vdUnit==='kg'?p.vdKg*p.weight:p.vdL;
    load=p.loadTarget*volumeL;
    if(!(load>0&&Number.isFinite(load)))throw Error('Kiểm tra nồng độ đích và Vd dùng cho liều nạp.');
  }
  return {...result,crcl,residual,outside,total,litres,share,ratio,dose24,volumeL,load};
}

export function doseReadings(p,name){
  const m=calculateDose(p);
  const rows=[],details=[];
  const clearance=(key,value)=>[key,value,'mL/phút',2];
  if(p.goal==='css')rows.push(['Duy trì truyền liên tục ước tính',m.dose24,'mg/24 giờ',2]);
  if(p.goal==='auc')rows.push(['Duy trì theo AUC₂₄ ước tính',m.dose24,'mg/24 giờ',2]);
  if(p.goal==='ratio')rows.push(['Duy trì theo tỷ lệ CL ước tính',m.dose24,'mg/24 giờ',2]);
  if(p.goal==='frec')rows.push(['Duy trì theo FrEC ước tính',m.dose24,'mg/24 giờ',2]);
  if(m.load!=null)rows.push(['Liều nạp ước tính riêng',m.load,'mg',2]);
  if(m.total!=null)rows.push(clearance('CL toàn phần',m.total));
  rows.push(clearance('CL quả lọc trung bình',m.membrane));
  if(m.share!=null){
    rows.push(['Tỷ lệ CL qua quả lọc',m.share*100,'%',1]);
    details.push(['FrEC = CL lọc trung bình / CL toàn phần',m.share,'',5]);
  }
  if(m.ratio!=null)rows.push(['CL so với bình thường',m.ratio*100,'%',2]);
  if(m.qp!=null)details.push(['Lưu lượng huyết tương Qp',m.qp,'mL/giờ',1]);
  details.push(['Tổng siêu lọc Quf',m.quf,'mL/giờ',1]);
  if(m.ff!=null)details.push(['Phân suất lọc FF',m.ff*100,'%',1]);
  details.push(['Dịch thải khi chạy',m.flow,'mL/giờ',1],['Thời gian ngừng máy',m.downtime,'giờ',2],
    ['Dịch thải trung bình',m.meanFlow,'mL/giờ',1],
    ['Tỷ lệ thời gian chạy',100*p.hours/24,'%',2]);
  if(m.intensity!=null)details.push(['Liều lọc trung bình',m.intensity,'mL/kg/giờ',2]);
  details.push(...circuitDetails(m));
  if(m.sc!=null)details.push(['Hệ số sàng SC',m.sc,'',4]);
  if(m.sa!=null)details.push(['Hệ số bão hòa SA',m.sa,'',4]);
  if(p.modality!=='cvvhd')details.push(['Hệ số pha loãng',m.factor,'',4],clearance('CL đối lưu khi chạy',m.convective));
  if(p.modality!=='cvvh')details.push(clearance('CL khuếch tán khi chạy',m.diffusive));
  details.push(clearance('CL quả lọc khi chạy',m.onFilter));
  if(m.total!=null){
    if(m.crcl!=null)details.push(['CrCl niệu',m.crcl,'mL/phút',3]);
    // Regression coefficients are not two independently measured routes of elimination.
    if(p.drug==='vancomycin'&&p.vancoCl==='matzke')
      details.push(clearance('CL ngoài quả lọc (Matzke)',m.outside+m.residual));
    else details.push(clearance('CL thận tồn dư',m.residual),clearance('CL ngoài thận',m.outside));
    details.push(['CL toàn phần',m.litres,'L/giờ',3]);
  }
  if(p.renalNormal!=null||p.fe!=null){
    if(p.fe!=null)details.push(['Tỷ phần thải qua thận fe',p.fe,'',3]);
    details.push(clearance('CL thận bình thường',p.renalNormal??p.fe*p.normal),clearance('CrCl tham chiếu',120));
  }
  if(p.normal!=null)details.push(clearance('CL bình thường',p.normal));
  if(p.daily!=null)details.push(['Liều chuẩn',p.daily,'mg/24 giờ',2]);
  if(p.goal==='frec')details.push(['Liều vô niệu / (1 − FrEC)',m.dose24,'mg/24 giờ',2],['Liều nền khi vô niệu',p.anuricDose,'mg/24 giờ',2]);
  if(p.css!=null)details.push(['Css đích',p.css,'mg/L',3]);
  if(p.auc!=null)details.push(['AUC₂₄ đích',p.auc,'mg·giờ/L',2]);
  if(m.load!=null)details.push(['Vd',m.volumeL,'L',3],['Đích cho liều nạp',p.loadTarget,'mg/L',3]);
  const caveat=m.dose24==null?'Chỉ ước tính thanh thải. Chưa tính liều dùng.':
    'Mô phỏng ban đầu, chưa thẩm định. Không suy ra lịch dùng từ tổng liều ngày. Xác nhận bằng nồng độ thuốc và quy trình tại cơ sở.';
  return {caption:name+' · '+p.modality.toUpperCase(),rows,details,clearance:clearanceSteps(p,m),dilution:dilutionComparison(m,m.sc),caveat,warnings:m.warnings};
}
