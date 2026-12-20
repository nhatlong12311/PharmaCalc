import {urineStep} from './clearance-steps.js';
import {locale} from '../i18n/locale.js';
// Vancomycin IV in adults on CRRT. Filter CL from the shared machine model is
// in mL/min. All subsequent pharmacokinetic calculations here use L/h.
import {filterKinetics,runningFilter,urinaryCrcl} from './crrt.js';
import {intermittentTdm,continuousTdm} from './vanco-tdm.js';
import {continuous,usesFilter,usesUrine} from './vanco-fields.js';

const day='mg/24 giờ',aucUnit='mg·giờ/L',clUnit='L/giờ',rateUnit='mg/giờ';
const fmt=n=>n.toLocaleString(locale(),{maximumFractionDigits:2,useGrouping:false});
const range=(a,b)=>a===b?fmt(a):fmt(a)+'–'+fmt(b);
function minimumMinutes(mg,floor=60){
  // 80.4 kg × 25 mg/kg can evaluate to 2010.0000000000002 mg.
  const minutes=mg/10;
  return Math.max(floor,Math.ceil(minutes-Number.EPSILON*minutes));
}
function positive(x){
  if(!(x>0&&Number.isFinite(x)))throw Error('Không tính được kết quả dương, hữu hạn. Kiểm tra lại đơn vị và dữ liệu.');
  return x;
}
function predictedClearance(p,details,warnings){
  const stop=p.vStage==='stop';
  let filter=0, base, intensity, interceptOnly=false;
  const clearance=[];
  if(usesFilter(p)){
    const sc=p.scMode==='sample'?p.ufLevel/p.serumLevel:p.sc;
    if(sc>1)throw Error('Sc vượt 1. Kiểm tra nồng độ dịch siêu lọc và huyết thanh.');
    if(stop&&p.priorMatched!=='yes')
      throw Error('Chỉ trừ CL quả lọc khi TDM và thông số máy cùng giai đoạn ổn định, máy chạy liên tục. Không dùng AUC qua thời gian gián đoạn lọc.');
    const f=stop?runningFilter({...p,sc}):filterKinetics({...p,sc});
    filter=(stop?f.onFilter:f.membrane)*0.06;
    details.push(['Hệ số sàng',sc,'',3],['Dịch thải khi chạy',f.flow,'mL/giờ',1]);
    if(!stop)details.push(['Dịch thải trung bình',f.meanFlow,'mL/giờ',1],['Thời gian ngừng máy',f.downtime,'giờ',2]);
    if(p.vWeight!=null){
      intensity=f.meanFlow/p.vWeight;
      details.push(['Liều lọc trung bình',intensity,'mL/kg/giờ',2]);
    }
    if(p.dilution==='pre')details.push(['Hệ số tiền pha loãng',f.factor,'',4]);
    details.push(['CL quả lọc khi chạy',f.onFilter*0.06,clUnit,3]);
    if(!stop)details.push(['CL quả lọc trung bình',filter,clUnit,3]);
    if(!stop)clearance.push(['CL quả lọc trung bình',[f.onFilter*0.06,'×',p.hours,'/',24],filter,clUnit]);
    else clearance.push(['CL quả lọc khi chạy',[],filter,clUnit]);
    warnings.push(...f.warnings);
    if(sc<0.65||sc>0.8)warnings.push('Sc ngoài khoảng tham khảo 0,65–0,8 trong tài liệu. Kiểm tra lại hệ số và màng lọc.');
    if(f.downtime>0)warnings.push('CL quả lọc đã hiệu chỉnh theo số giờ máy chạy. '+(continuous(p)
      ?'Khi máy ngừng, nồng độ có thể tăng nếu bơm vẫn chạy. Cần đánh giá lại ngay.'
      :'Đánh giá lại nồng độ nếu máy ngừng.'));
  }
  if(usesUrine(p)){
    const crcl=urinaryCrcl(p,warnings,{beforeStop:p.vStage==='stop'});
    base=(3.66+0.689*crcl)*0.06;
    clearance.unshift(['CL ngoài quả lọc (Matzke)',['(',3.66,'+',0.689,'×',crcl,')','×',0.06],base,clUnit]);
    if(p.renal==='collection')clearance.unshift(urineStep(p,crcl));
    details.push(['CrCl niệu',crcl,'mL/phút',2],['CL ngoài quả lọc (Matzke)',base,clUnit,4]);
    if(crcl===0){
      interceptOnly=stop;
      warnings.push('Vô niệu hoặc CrCl bằng 0. Hệ số chặn 3,66 mL/phút của Matzke và khoảng 14–17 mL/phút trong sổ tay không phải CL đo ở người bệnh này. Không cộng hoặc thay thế hai giá trị.');
    }
    if(stop)details.push(['Cơ sở ước tính','Hồi quy Matzke theo CrCl niệu. Không trừ thêm CL quả lọc.']);
  }else{
    base=positive(p.clSource==='cl'?p.priorCl:p.priorDose/p.priorAuc);
    details.push(['CL thực trước thay đổi',base,clUnit,4]);
    clearance.unshift(['CL thực trước thay đổi',[],base,clUnit]);
    if(p.vStage==='stop'&&base-filter<=8*Number.EPSILON*Math.max(base,filter))
      throw Error('CL thực phải lớn hơn CL quả lọc trước khi ngừng. Kiểm tra bộ số đo hoặc dùng CrCl niệu có định giờ.');
  }
  // Matzke already includes residual renal and nonrenal clearance. Previous
  // TDM before stopping already includes the machine. Subtract it only once.
  const cl=positive(stop?base-filter:base+filter);
  if(stop){
    if(usesFilter(p))details.push(['Cơ sở ước tính','CL toàn thân từ TDM trừ CL quả lọc khi đo. Giả định phần thanh thải còn lại không đổi.']);
    if(usesFilter(p))warnings.push('Khi CL toàn thân gần bằng CL quả lọc, sai số nhỏ của từng phép đo có thể làm thay đổi lớn ước tính sau ngừng.');
    details.push(['CL quả lọc sau ngừng',0,clUnit,0]);
    warnings.push('Ngoại suy sau ngừng hẳn CRRT khi không chuyển sang liệu pháp thay thế thận khác. Đánh giá lại chức năng thận và đo lại nồng độ vancomycin. Không dùng riêng kết quả này để quyết định liều kế tiếp hoặc thời điểm truyền.');
  }
  if(filter&&p.vStage!=='stop'){
    details.push(['Tỷ trọng của quả lọc',100*filter/cl,'%',1],
      ['Mốc xem xét chỉnh liều','Khi quả lọc chiếm trên 25–30% CL toàn phần.']);
  }
  details.push(['CL sau tính toán',cl,clUnit,4]);
  if(usesFilter(p))clearance.push(['CL toàn phần',[base,stop?'−':'+',filter],cl,clUnit]);
  return {cl,intensity,interceptOnly,clearance};
}

function measured(p,ci,details,warnings){
  if(p.stable!=='yes')
    throw Error('Không chỉnh theo tỷ lệ khi chưa ổn định, vừa đổi dịch thải, thay màng, ngừng máy hoặc chức năng thận đang thay đổi. Đánh giá lại và đo lại nồng độ.');
  if(ci&&p.line!=='other')throw Error('Cần mẫu lấy ở vị trí khác nòng truyền vancomycin. Kiểm tra lại mẫu trước khi tính.');
  const r=ci?continuousTdm(p):intermittentTdm(p);
  warnings.push(...r.warnings);
  details.push(['CL từ nồng độ đo',r.cl,clUnit,4],['Liều hiện tại',r.daily,day,2]);
  if(!ci)details.push(['Đỉnh cuối truyền',r.peak,'mg/L',2],['Đáy trước liều tiếp',r.trough,'mg/L',2],
    ['AUC pha truyền mỗi khoảng',r.aucInfusion,aucUnit,2],['AUC pha thải trừ mỗi khoảng',r.aucElimination,aucUnit,2],
    ['Vd ước tính',r.vd,'L',2]);
  if(r.ke!=null)details.push(['Hằng số thải trừ',r.ke,'giờ⁻¹',5],['Thời gian bán thải',r.halfLife,'giờ',2]);
  if(r.holdHours!=null){
    details.push(['Thời gian giảm về đích nếu ngừng đưa thuốc (lý thuyết)',r.holdHours,'giờ',2]);
    details.push(['Giới hạn mô hình','Giả định CL không đổi. Không dùng kết quả này để tự quyết định ngừng hoặc chạy lại bơm.']);
  }
  return r;
}

function solution(p,warnings,details){
  if(p.bagDose==null&&p.bagVolume==null)return null;
  if(p.bagDose==null||p.bagVolume==null)throw Error('Nhập cả lượng thuốc và thể tích sau pha, hoặc bỏ trống cả hai.');
  const strength=positive(p.bagDose/p.bagVolume);
  if(strength>10)throw Error('Dung dịch vượt 10 mg/mL. Kiểm tra lại lượng thuốc và thể tích sau pha.');
  if(strength>5)warnings.push('Nồng độ trên 5 mg/mL chỉ được đề cập khi cần hạn chế dịch, tăng nguy cơ phản ứng truyền và biến chứng đường ngoại vi.');
  details.push(['Nồng độ sau pha',strength,'mg/mL',3,[0,5]]);
  return strength;
}
function alternative(p,ci,cl,strength,warnings){
  if(!ci&&(p.planDose==null)!==(p.planInterval==null))throw Error('Nhập cả liều dự kiến và khoảng liều, hoặc bỏ trống cả hai.');
  if(ci?p.planDaily==null:p.planDose==null)return [];
  const daily=positive(ci?p.planDaily:p.planDose*24/p.planInterval);
  const auc=positive(daily/cl);
  const rows=[['Tổng liều đối chiếu',daily,day,2]];
  if(ci){
    if(daily/24>600)warnings.push('Tốc độ trong phương án đối chiếu vượt 10 mg/phút. Không quy đổi sang tốc độ bơm. Kiểm tra lại dữ liệu.');
    rows.push(['Tốc độ đối chiếu',daily/24,rateUnit,2,[0,600]]);
    if(strength&&daily/24<=600)rows.push(['Bơm theo liều đối chiếu',daily/24/strength,'mL/giờ',2]);
    rows.push(['Css dự kiến',auc/24,'mg/L',2,[20,25]]);
  }else{
    const minutes=minimumMinutes(p.planDose);
    if(minutes>=p.planInterval*60)throw Error('Thời gian truyền tối thiểu phải ngắn hơn khoảng liều dự kiến.');
    rows.push(['Phương án đã nhập',fmt(p.planDose)+' mg mỗi '+fmt(p.planInterval)+' giờ']);
    rows.push(['Truyền ít nhất mỗi lần',minutes,'phút',0]);
  }
  rows.push(['AUC₂₄ dự kiến',auc,aucUnit,1,[ci?480:400,auc>650?650:600]]);
  if(auc>650)warnings.push('Phương án đối chiếu có AUC₂₄ dự kiến trên 650 mg·giờ/L, liên quan đến nguy cơ tổn thương thận cấp.');
  else if(auc<(ci?480:400)||auc>600)warnings.push('Phương án đối chiếu nằm ngoài khoảng đích của cách truyền đã chọn.');
  return rows;
}

export function vancomycinResult(p){
  const ci=continuous(p),tdm=p.vStage==='tdm',initial=p.vStage==='initial';
  const details=[],warnings=[],rows=[];
  const target=ci?p.cssTarget*24:p.aucTarget;
  const r=tdm?measured(p,ci,details,warnings):predictedClearance(p,details,warnings);
  if(r.interceptOnly){
    return {caption:'Vancomycin · Ngừng CRRT',rows:[['Liều sau ngừng CRRT','Cần TDM']],details,warnings,
      caveat:'Không suy ra liều hoặc tốc độ bơm từ hệ số chặn của hồi quy. Giá trị CL trong chi tiết chỉ để đối chiếu toán học.'};
  }
  const cl=r.cl, theoretical=positive(tdm?r.nextDaily:target*cl);
  const within=tdm&&ci&&p.css>=20&&p.css<=25;
  // The protocol keeps a stable in-range continuous infusion. The exact
  // point-target calculation is informational only in this case.
  const daily=within?r.daily:theoretical;
  const excessRate=ci&&((tdm&&p.rate>600)||daily/24>600);
  const strength=ci&&p.vStage!=='stop'?solution(p,warnings,details):null;
  let chart=null,aucStatus=null;
  if(tdm){
    const lower=ci?480:400;
    const band=r.auc<lower?'Dưới':r.auc>600?'Trên':'Trong';
    aucStatus={tone:band==='Trong'?'ok':'review',label:band+' khoảng '+lower+'–600 mg·giờ/L'};
    rows.push(['AUC₂₄ từ nồng độ đo',r.auc,aucUnit,1,[lower,r.auc>650?650:600]]);
    chart=ci?{kind:'continuous',css:p.css,cssTarget:p.cssTarget}:
      {kind:'intermittent',peak:r.peak,trough:r.trough,ke:r.ke,interval:p.interval,infusion:p.infusion,c1:p.c1,c2:p.c2,t1:p.t1,t2:p.t2};
  }
  const dailyLabel=within ? (excessRate?'Liều hiện tại':'Duy trì hiện tại trong đích')
    : tdm?'Liều theo tỷ lệ đích':p.vStage==='stop'?'Duy trì lý thuyết sau ngừng':'Duy trì ước tính';
  rows.push([dailyLabel,daily,day,2]);
  if(ci){
    rows.push([within?'Tốc độ hiện tại':'Tốc độ lý thuyết',daily/24,rateUnit,2,[0,600]]);
    if(within&&!excessRate&&theoretical/24<=600)
      details.push(['Tốc độ lý thuyết theo Css đã chọn',theoretical/24,rateUnit,2]);
    if(strength&&!excessRate)rows.push(['Tốc độ bơm tương ứng',daily/24/strength,'mL/giờ',2]);
    details.push(['Css đích',p.cssTarget,'mg/L',2],['AUC₂₄ tương ứng đích',target,aucUnit,1]);
    if(excessRate)warnings.push('Tốc độ vượt 10 mg/phút. Không quy đổi sang tốc độ bơm. Kiểm tra lại dữ liệu và giới hạn tốc độ truyền.');
  }else details.push(['Đích AUC₂₄ đã chọn',target,aucUnit,1]);
  if(tdm&&!ci){
    const perDose=positive(daily*p.interval/24),minutes=minimumMinutes(perDose);
    if(minutes>=p.interval*60){
      warnings.push('Không thể giữ khoảng liều cũ. Thời gian truyền tối thiểu theo liều lý thuyết bằng hoặc vượt khoảng liều. Kiểm tra lại dữ liệu.');
    }else{
      rows.push(['Nếu giữ khoảng '+fmt(p.interval)+' giờ',perDose,'mg/lần',2]);
      details.push(['Truyền tối thiểu nếu giữ khoảng liều',minutes,'phút',0]);
      if(p.infusion<1||perDose>600*p.infusion)
        warnings.push('Thời gian truyền cũ quá ngắn cho liều theo tỷ lệ. Cần ít nhất '+minutes+' phút để bảo đảm tối thiểu 60 phút và không quá 10 mg/phút.');
    }
  }
  if(initial){
    const low=Math.min(3000,20*p.vWeight), high=Math.min(3000,25*p.vWeight);
    rows.push(['Liều nạp tham khảo',range(low,high),'mg']);
    details.push(['Truyền nạp '+fmt(low)+' mg tối thiểu',minimumMinutes(low),'phút',0]);
    if(high!==low){
      const fullLoad=high===25*p.vWeight;
      const minutes=minimumMinutes(high,fullLoad?120:60);
      details.push(['Truyền nạp '+fmt(high)+' mg tối thiểu',minutes,'phút',0]);
      if(fullLoad)details.push(['Giới hạn khi nạp 25 mg/kg','Tài liệu nêu ít nhất 2–3 giờ. Kéo dài hơn nếu cần để không vượt 10 mg/phút.']);
    }
    if(p.initialVd!=null){
      const perKg=positive(p.initialVd/p.vWeight);
      details.push(['Vd theo cân nặng',perKg,'L/kg',3,[0.4,1.4]],
        ['Bán thải dự đoán',positive(0.693*p.initialVd/cl),'giờ',2]);
      if(perKg<0.4||perKg>1.4)warnings.push('Vd nằm ngoài khoảng 0,4–1,4 L/kg trong tài liệu. Kiểm tra đơn vị L và cân nặng thực.');
      if(ci){
        const pkLoad=positive(p.cssTarget*p.initialVd);
        details.push(['Css đích × Vd (chỉ đối chiếu)',pkLoad,'mg',2],
          ['Cách dùng kết quả','Ưu tiên liều nạp theo cân nặng. Không cộng hai cách tính.']);
        if(pkLoad>3000)warnings.push('Giá trị Css đích × Vd vượt giới hạn nạp 3000 mg. Chỉ dùng để đối chiếu.');
      }
    }
    if(high===3000)warnings.push('Đã áp dụng mức tối đa 3000 mg cho liều nạp.');
    if(!ci&&r.intensity>=20&&r.intensity<=25)
      details.push(['Tham khảo theo cân nặng ở mức lọc 20–25 mL/kg/giờ',range(7.5*p.vWeight,10*p.vWeight),'mg mỗi 12 giờ']);
    warnings.push('Xác nhận liều nạp đã dùng. Truyền ít nhất 60 phút và không quá 10 mg/phút. Đo nồng độ trong 24 giờ đầu.');
  }
  if(p.vStage==='start')
    warnings.push('Mô phỏng khi đổi trạng thái lọc. Chỉ áp dụng nếu thanh thải ngoài quả lọc còn phù hợp. Cần đo lại nồng độ sau thay đổi.');
  const comparison=alternative(p,ci,cl,strength,warnings);
  let caveat=ci?'Dùng nòng truyền riêng. Đo lại sau mỗi lần đổi tốc độ hoặc đổi dịch thải.':'Tổng liều lý thuyết theo AUC, giả định MIC 1 mg/L. Kiểm tra khoảng liều và thời gian truyền.';
  if(within&&!excessRate)caveat='Css đang trong khoảng 20–25 mg/L. Bảng theo dõi trong tài liệu giữ nguyên tốc độ và tiếp tục theo dõi.';
  if(tdm&&!ci)caveat='Ước tính ở trạng thái ổn định, giả định MIC 1 mg/L. Không áp dụng nếu có liều xen giữa hoặc thanh thải thay đổi.';
  const stage={initial:'Khởi đầu',tdm:'TDM',start:'Bắt đầu CRRT',stop:'Ngừng CRRT'}[p.vStage];
  return {caption:'Vancomycin · '+(ci?'Liên tục':'Ngắt quãng')+' · '+stage,rows,details,warnings,caveat,chart,aucStatus,comparison,clearance:r.clearance};
}
