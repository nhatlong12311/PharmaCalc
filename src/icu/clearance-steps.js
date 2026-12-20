// Numeric terms stay unrounded until display. This is an explanation of a
// validated result, not a second calculator. All terms below are in mL/min.
export function urineStep(p,crcl){
  return ['CrCl niệu',['(',p.ucr,'×',p.volume,')','/','(',p.scr,'×',p.duration,'×',60,')'],crcl];
}

export function clearanceSteps(p,m){
  if(m.total==null)return;
  const steps=p.renal==='collection'?[urineStep(p,m.crcl)]:[];
  const matzke=p.drug==='vancomycin'&&p.vancoCl==='matzke';
  if(matzke){
    steps.push(['CL ngoài quả lọc (Matzke)',[3.66,'+',0.689,'×',m.crcl],m.outside+m.residual]);
  }else{
    steps.push(['CL ngoài thận',[],m.outside??p.outside]);
    if(p.renal==='anuria'||p.renal==='drug'){
      steps.push([p.renal==='anuria'?'CL thận khi vô niệu':'CL thận tồn dư',[],m.residual]);
    }else{
      const normal=p.renalNormal??p.fe*p.normal;
      if(p.fe!=null)steps.push(['CL thận bình thường',[p.fe,'×',p.normal],normal]);
      steps.push(['CL thận tồn dư',[normal,'×',m.crcl,'/',p.normalCrcl??120],m.residual]);
    }
  }
  if(p.modality){
    const terms=[];
    if(p.modality!=='cvvhd')terms.push(m.sc,'×',m.quf,'×',m.factor,'/',60);
    if(p.modality==='cvvhdf')terms.push('+');
    if(p.modality!=='cvvh')terms.push(m.sa,'×',p.modality==='cvvhd'?m.qd+m.net:m.qd,'/',60);
    steps.push(['CL quả lọc khi chạy',terms,m.onFilter]);
  }else steps.push(['CL quả lọc khi chạy',[],m.onFilter]);
  steps.push(['CL quả lọc trung bình',[m.onFilter,'×',p.hours,'/',24],m.membrane]);
  const sum=matzke?[m.outside+m.residual]:[m.outside??p.outside,'+',m.residual];
  steps.push(['CL toàn phần',[...sum,'+',m.membrane],m.total],
    ['Đổi sang L/giờ',[m.total,'×',0.06],m.total*0.06,'L/giờ'],
    ['Tỷ lệ CL qua quả lọc',[m.membrane,'/',m.total,'×',100],100*m.membrane/m.total,'%']);
  const litres=m.total*0.06;
  if(m.dose24!=null){
    if(p.goal==='css'){
      steps.push(['Tốc độ truyền theo Css',[p.css,'×',litres],m.dose24/24,'mg/giờ'],
        ['Duy trì truyền liên tục ước tính',[m.dose24/24,'×',24],m.dose24,'mg/24 giờ']);
    }else if(p.goal==='auc'){
      steps.push(['Duy trì theo AUC₂₄ ước tính',[p.auc,'×',litres],m.dose24,'mg/24 giờ']);
    }else if(p.goal==='frec'){
      steps.push(['Duy trì theo FrEC ước tính',[p.anuricDose,'/','(',1,'−',m.share,')'],m.dose24,'mg/24 giờ']);
    }else if(p.normal!=null&&p.daily!=null){
      steps.push(['Duy trì theo tỷ lệ CL ước tính',[p.daily,'×',m.total,'/',p.normal],m.dose24,'mg/24 giờ']);
    }
  }
  return steps;
}
