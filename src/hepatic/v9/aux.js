// Independent Python examples in sections 12–14. None uses pct_dose.
import {n,num,pick} from '../../icu7/shared.js';
import {atCutoff} from '../../icu/precision.js';
import {pyRound} from './round.js';

const flow='L/giờ';
const pump='mL/giờ';
const citrate='mmol/giờ';
const frac={min:0,max:1};
const cl=num('cl','Thanh thải toàn thân tĩnh mạch',flow);
const fe=num('fe','Thải nguyên dạng qua thận (fe)','0–1',{...frac,initial:0});
const q=num('q','Lưu lượng máu gan (Q)',flow,{initial:90});
const ivOnly='Chỉ dùng thanh thải đường tĩnh mạch khi ngoài gan chỉ có thận thải trừ. Không dùng CL/F đường uống.';
const referenceQ='Q = 90 L/giờ là quy ước của tài liệu. fe là phần thải nguyên dạng qua thận, ví dụ 0,36 tương ứng 36%.';
const effluent=num('dich_thai','Lưu lượng dịch thải',flow);
const effluentNote='Nhập L/giờ, không nhập mL/kg/giờ. Dùng dịch siêu lọc ở CVVH, dịch thẩm tách ở CVVHD và tổng hai loại ở CVVHDF.';
const extraRenal=initial=>num('cl_ngoai_than','Thanh thải ngoài thận',flow,{initial,min:0});
const sieving=initial=>num('sc','Hệ số sàng (Sc)','0–1',{...frac,initial});
const hypothermia={propofol:0.77,fentanyl:0.55,morphin:0.71,midazolam:0.66};
const hypothermiaCaution={
  propofol:'Bảng J không đưa hệ số gan cho propofol. Theo dõi huyết áp và độ sâu an thần.',
  fentanyl:'Bảng K lưu ý thanh thải fentanyl không hồi phục ngay khi làm ấm.',
  morphin:'Mục 13.4 khuyến cáo tránh morphin ở người xơ gan. Hệ số 0,71 trong bảng K chỉ mô tả ảnh hưởng của nhiệt độ.',
  midazolam:'Bảng J khuyến cáo tránh truyền midazolam liên tục, nhất là khi có bệnh não gan. Hệ số ở 33 °C là suy diễn và số liệu còn trái chiều.'
};
const citrateDose=num('lieu','Liều citrat','mmol/L máu');
const bloodFlow=num('luu_luong_mau','Lưu lượng máu','mL/phút');
const citrateWarning='Chưa có liều citrat theo Child-Pugh. Đối chiếu phác đồ của máy và theo dõi calci ion hệ thống, khí máu cùng nhu cầu bù calci.';
const calciumSamples='Dùng calci toàn phần chưa hiệu chỉnh albumin và calci ion từ máu bệnh nhân, không lấy sau màng. Cả hai dùng mmol/L.';
const clinicalCheck='Kiểm tra lại liều, nồng độ sau pha và đơn vị trước khi cài bơm.';

// Retain Python rounding at the return boundary. Intermediate CL and ratios
// must stay unrounded when used in downstream calculations.
function positiveRounded(x,digits=0){
  const result=pyRound(x,digits);
  if(result<=0)throw Error('Giá trị quá nhỏ sau làm tròn. Kiểm tra số liệu và đơn vị, không suy ra liều hoặc tốc độ bằng 0.');
  return result;
}

export default [
  {
    id:'e_gan',title:'Hệ số chiết xuất ở gan (E)',section:'12.8',
    fields:[pick('cl_mau','Mẫu đo thanh thải',{false:'Huyết tương',true:'Máu toàn phần'},{initial:'false'}),
      cl,fe,num('bp','Tỷ số máu/huyết tương (B:P)','',{initial:1,show:p=>p.cl_mau==='false'}),q],
    sample:{cl:54.6,bp:0.74,cl_mau:'false'},
    sampleNote:'Propranolol với B:P = 0,74, fe = 0 và Q = 90 L/giờ.',
    formulas:['CL gan = CL toàn thân tĩnh mạch × (1 − fe).','Huyết tương dùng E = CL gan / (B:P × Q). Máu toàn phần dùng E = CL gan / Q.'],
    notes:[ivOnly,referenceQ,'B:P = 1 là mặc định của mã nguồn. Khi chưa biết B:P và thuốc không tập trung trong hồng cầu, có thể dùng mục Khoảng E.'],
    compute({cl,fe,bp,q,cl_mau}){
      const whole=cl_mau==='true';
      const liver=cl*(1-fe);
      const e=whole?liver/q:liver/(bp*q);
      if(e>1)throw Error('E vượt 1. Kiểm tra đơn vị, B:P và đường thải ngoài gan. Không thể suy ra E từ số liệu này.');
      const warnings=[ivOnly];
      if(!whole&&bp===1)warnings.push('Đang dùng B:P = 1. Kiểm tra giả định này trước khi diễn giải E.');
      return {rows:[['Hệ số chiết xuất E',pyRound(e,3),'',3],['Thanh thải gan',liver,flow,4]],
        steps:[n(cl)+' × (1 − '+n(fe)+') = '+n(liver,6)+' L/giờ',
          'E = '+n(liver,6)+' / '+(whole?n(q):'('+n(bp)+' × '+n(q)+')')+' ≈ '+n(pyRound(e,3))],
        warnings};
    }
  },
  {
    id:'khoang_e',title:'Khoảng E khi chưa có B:P',section:'12.8',
    fields:[pick('hong_cau','Thuốc tập trung trong hồng cầu',{no:'Không',other:'Có hoặc chưa rõ'}),
      cl,fe,q,num('hct','Hematocrit (Hct)','0–1',{initial:0.45,min:0,max:1})],
    sample:{cl:30,hong_cau:'no'},
    sampleNote:'Omeprazol với CL huyết tương 30 L/giờ, Hct = 0,45 và chưa có B:P.',
    formulas:['Cận dưới = CL huyết tương × (1 − fe) / Q.','Trần lý thuyết = cận dưới / (1 − Hct).'],
    notes:[ivOnly,referenceQ,'Giả định thuốc không tập trung trong hồng cầu và 1 − Hct ≤ B:P ≤ 1.'],
    compute({cl,fe,q,hct,hong_cau}){
      if(hong_cau!=='no')throw Error('Chỉ ước tính khoảng E khi thuốc không tập trung trong hồng cầu.');
      if(hct>=1)throw Error('Hct phải nhỏ hơn 1. Nhập 0,45 cho 45%.');
      const low=cl*(1-fe)/q,high=low/(1-hct);
      if(low>1)throw Error('Cận dưới của E vượt 1. Kiểm tra thanh thải, đơn vị và giả định của mô hình.');
      const warnings=[ivOnly];
      if(high>1)warnings.unshift('Trần lý thuyết vượt 1. Không diễn giải giá trị này là hệ số E thực tế.');
      return {rows:[['Cận dưới của E',pyRound(low,3),'',3],['Trần lý thuyết',pyRound(high,3),'',3]],
        steps:[n(cl)+' × (1 − '+n(fe)+') / '+n(q)+' ≈ '+n(low,6),
          n(low,6)+' / (1 − '+n(hct)+') ≈ '+n(pyRound(high,3))],warnings};
    }
  },
  {
    id:'f_oral_xo_gan',title:'Sinh khả dụng khi có shunt cửa–chủ',section:'13.3',
    fields:[num('E','Hệ số chiết xuất E','0–1',frac),num('f_shunt','Phần máu qua shunt','0–1',frac)],
    sample:{E:0.8,f_shunt:0.5},sampleNote:'Ví dụ có 50% dòng máu qua shunt.',
    formulas:['F đường uống ≈ f_shunt + (1 − f_shunt) × (1 − E).'],
    notes:['Nhập các phần dưới dạng thập phân. Ví dụ 0,8 tương ứng 80%.'],
    compute({E,f_shunt}){
      const f=f_shunt+(1-f_shunt)*(1-E);
      return {rows:[['Sinh khả dụng ước tính (F)',f,'',5]],
        steps:[n(f_shunt)+' + (1 − '+n(f_shunt)+') × (1 − '+n(E)+') ≈ '+n(f,5)],
        warnings:['Suy diễn dược động học chưa thẩm định. Không dùng F làm hệ số chỉnh liều.']};
    }
  },
  {
    id:'fu_moi',title:'Phần thuốc tự do khi albumin giảm',section:'13.3',
    fields:[num('fu','Phần tự do ban đầu (fu)','0–1',{max:1}),num('alb','Albumin bệnh nhân','g/L'),
      num('alb_bt','Albumin bình thường','g/L',{initial:40})],
    sample:{fu:0.05,alb:20},sampleNote:'Thuốc gắn protein 95% có fu = 0,05. Albumin giảm từ 40 xuống 20 g/L.',
    formulas:['fu mới = 1 / [1 + (albumin bệnh nhân / albumin bình thường) × (1 − fu) / fu].'],
    notes:['Nhập phần thuốc tự do ban đầu, không nhập tỷ lệ gắn protein.'],
    compute({fu,alb,alb_bt}){
      if(alb>alb_bt)throw Error('Công thức này dùng khi albumin giảm. Kiểm tra albumin bệnh nhân và giá trị bình thường.');
      const free=1/(1+(alb/alb_bt)*(1-fu)/fu);
      return {rows:[['Phần tự do mới (fu)',free,'',5]],
        steps:['1 / [1 + ('+n(alb)+' / '+n(alb_bt)+') × (1 − '+n(fu)+') / '+n(fu)+'] ≈ '+n(free,5)],
        warnings:['Ước tính phần tự do khi giảm albumin. Không suy ra liều thuốc từ giá trị này.']};
    }
  },
  {
    id:'tpe_loai_bo',title:'Thuốc bị loại khi thay huyết tương',section:'14.7',
    fields:[num('v_trao_doi','Thể tích trao đổi','L'),num('v_huyet_tuong','Thể tích huyết tương','L'),num('vd','Thể tích phân bố (Vd)','L')],
    sample:{v_trao_doi:3,v_huyet_tuong:3,vd:20},
    sampleNote:'Meropenem, Vd = 20 L. Tài liệu ghi nhận thực tế khoảng 14% lượng thuốc toàn cơ thể bị loại.',
    formulas:['Phần trong lòng mạch bị loại = 1 − exp(−V trao đổi / V huyết tương).',
      'Phần toàn cơ thể bị loại ≈ phần trong lòng mạch bị loại × V huyết tương / Vd.'],
    notes:['Các thể tích đều tính bằng lít. Kết quả là phần từ 0 đến 1. Ví dụ 0,095 tương ứng 9,5%.'],
    compute({v_trao_doi,v_huyet_tuong,vd}){
      if(vd<v_huyet_tuong)throw Error('Vd nhỏ hơn thể tích huyết tương. Kiểm tra dữ liệu trước khi dùng mô hình này.');
      const vascular=1-Math.exp(-v_trao_doi/v_huyet_tuong);
      const total=vascular*v_huyet_tuong/vd;
      return {rows:[['Phần bị loại trong lòng mạch',pyRound(vascular,3),'',3],['Phần bị loại toàn cơ thể',pyRound(total,3),'',3]],
        steps:['1 − exp(−'+n(v_trao_doi)+' / '+n(v_huyet_tuong)+') ≈ '+n(vascular,6),
          n(vascular,6)+' × '+n(v_huyet_tuong)+' / '+n(vd)+' ≈ '+n(pyRound(total,3))],
        warnings:['Ước tính bậc nhất chưa thẩm định. Bỏ qua tái phân bố trong phiên có thể làm kết quả thấp hơn thực tế. Không dùng trực tiếp để bù liều.']};
    }
  },
  {
    id:'cefiderocol_crrt',title:'Cefiderocol · Bậc liều CRRT',section:'14.7',
    fields:[effluent],sample:{dich_thai:2.5},sampleNote:'CRRT với 2,5 L dịch thải mỗi giờ.',
    formulas:['Làm tròn lưu lượng dịch thải đến 0,1 L/giờ theo mã Python rồi đối chiếu bảng E.',
      '≤ 2 L/giờ → 1,5 g mỗi 12 giờ. Từ 2,1 đến 3 L/giờ → 2 g mỗi 12 giờ.',
      'Từ 3,1 đến 4 L/giờ → 1,5 g mỗi 8 giờ. Từ 4,1 L/giờ → 2 g mỗi 8 giờ.'],
    notes:[effluentNote,'Nhãn không quy định cách xử lý lưu lượng nằm giữa hai bậc. Làm tròn là quy ước của tài liệu.'],
    compute({dich_thai}){
      const q=positiveRounded(dich_thai,1);
      const [band,dose]=q<=2?['≤ 2','1,5 g mỗi 12 giờ']:q<=3?['2,1–3','2 g mỗi 12 giờ']:
        q<=4?['3,1–4','1,5 g mỗi 8 giờ']:['≥ 4,1','2 g mỗi 8 giờ'];
      const warnings=['Liều khởi đầu theo nhãn trích trong bảng E. Cần đánh giá thêm chức năng thận tồn dư.'];
      if(q<=2)warnings.push('Bậc ≤ 2 L/giờ chưa được kiểm chứng lâm sàng theo tài liệu.');
      if([2,3,4].some(t=>dich_thai>t&&dich_thai<t+0.1))
        warnings.unshift('Giá trị nằm giữa hai bậc mà nhãn không quy định. Kết quả dựa vào quy ước làm tròn của mã Python.');
      return {rows:[['Liều khởi đầu theo bảng E',dose],['Dịch thải sau làm tròn',q,flow,1]],
        steps:[n(dich_thai,6)+' L/giờ → '+n(q)+' L/giờ → bậc '+band+' L/giờ.'],warnings};
    }
  },
  {
    id:'cl_cefiderocol_crrt',title:'Cefiderocol · Thanh thải CRRT',section:'14.7',
    fields:[effluent,extraRenal(1.298)],sample:{dich_thai:2.5},sampleNote:'Thanh thải ngoài thận 1,298 L/giờ theo Wenzler 2022.',
    formulas:['CL qua máy = 0,497 + 0,655 × lưu lượng dịch thải.','CL toàn phần = CL qua máy + CL ngoài thận.'],
    notes:[effluentNote,'Dùng lưu lượng gốc, không làm tròn theo bậc liều cefiderocol.'],
    compute({dich_thai,cl_ngoai_than}){
      const machine=0.497+0.655*dich_thai,total=machine+cl_ngoai_than;
      return {rows:[['Thanh thải qua máy',pyRound(machine,2),flow,2],['Thanh thải toàn phần',pyRound(total,2),flow,2]],
        steps:['0,497 + 0,655 × '+n(dich_thai,6)+' ≈ '+n(machine,6)+' L/giờ',
          n(machine,6)+' + '+n(cl_ngoai_than)+' ≈ '+n(pyRound(total,2))+' L/giờ'],
        warnings:['Mô hình không cộng thanh thải thận tồn dư. Không suy ra liều theo tỷ lệ từ kết quả này.']};
    }
  },
  {
    id:'fluconazol_crrt',title:'Fluconazol khi CRRT',section:'14.8',
    fields:[pick('dieu_kien','Điều kiện mô phỏng',{yes:'Vô niệu, bù dịch sau màng',other:'Khác hoặc chưa rõ'}),
      effluent,sieving(0.96),extraRenal(0.19),num('cl_khoe','Thanh thải người khỏe',flow,{initial:0.97}),
      num('lieu_chuan','Liều duy trì chuẩn','mg/ngày',{initial:400,noGrouping:true})],
    sample:{dich_thai:2,dieu_kien:'yes'},sampleNote:'Giả định vô niệu, bù dịch sau màng, Sc = 0,96 và liều chuẩn 400 mg/ngày.',
    formulas:['CL toàn phần = CL ngoài thận + Sc × lưu lượng dịch thải.',
      'Liều ngày ước tính = liều chuẩn × CL toàn phần / CL người khỏe.'],
    notes:[effluentNote,'Bảng H ở mục 14.8 nêu Sc từ 0,88 đến 0,96. Khi còn nước tiểu hoặc bù dịch trước màng, mã này không tính các hiệu chỉnh cần thiết.'],
    compute({dieu_kien,dich_thai,sc,cl_ngoai_than,cl_khoe,lieu_chuan}){
      if(dieu_kien!=='yes')throw Error('Chỉ mô phỏng fluconazol khi vô niệu và bù dịch sau màng.');
      const total=cl_ngoai_than+sc*dich_thai;
      const dose=positiveRounded(lieu_chuan*total/cl_khoe);
      const warnings=['Suy diễn theo thanh thải chưa thẩm định, chỉ dành cho vô niệu và bù dịch sau màng. Đây không phải liều nạp.'];
      if(sc<0.88||sc>0.96)warnings.push('Sc nằm ngoài khoảng 0,88–0,96 của tài liệu.');
      if(dose>1200)warnings.unshift('Kết quả vượt cả mức 1200 mg/ngày nêu trong tổng quan về CVVHDF. Không áp dụng trực tiếp.');
      else if(dose>400)warnings.push('Kết quả vượt mức 400 mg/ngày trên nhãn được trích cho nhiễm Candida toàn thân. Tài liệu nêu các mức cao hơn ngoài nhãn.');
      return {rows:[['Thanh thải toàn phần',positiveRounded(total,2),flow,2],['Liều ngày theo tỷ lệ',dose,'mg/ngày',0]],
        steps:[n(cl_ngoai_than)+' + '+n(sc)+' × '+n(dich_thai)+' ≈ '+n(total,6)+' L/giờ',
          n(lieu_chuan)+' × '+n(total,6)+' / '+n(cl_khoe)+' ≈ '+n(dose)+' mg/ngày'],warnings};
    }
  },
  {
    id:'toc_do_ha_than_nhiet',title:'Tốc độ truyền khi hạ thân nhiệt',section:'14.9',
    fields:[pick('thuoc','Thuốc',{propofol:'Propofol',fentanyl:'Fentanyl',morphin:'Morphin',midazolam:'Midazolam'}),
      pick('don_vi','Đơn vị của tốc độ truyền',{'mcg/kg/phút':'mcg/kg/phút','mcg/kg/giờ':'mcg/kg/giờ','mg/kg/giờ':'mg/kg/giờ',
        'mcg/giờ':'mcg/giờ','mg/giờ':'mg/giờ','mL/giờ':'mL/giờ'}),
      num('toc_do','Tốc độ trước hạ thân nhiệt','')],
    sample:{thuoc:'propofol',toc_do:30,don_vi:'mcg/kg/phút'},sampleNote:'Propofol 30 mcg/kg/phút, mô phỏng ở 33–34 °C.',
    formulas:['Tốc độ định hướng ở 33–34 °C = tốc độ ban đầu × hệ số hạ thân nhiệt.',
      'Propofol × 0,77. Fentanyl × 0,55. Morphin × 0,71. Midazolam × 0,66 ở 33 °C.'],
    notes:['Giữ nguyên đơn vị đầu vào và nồng độ pha. Các hệ số lấy từ người khỏe hoặc bệnh nhân sau ngừng tim.'],
    compute({thuoc,toc_do,don_vi}){
      const factor=hypothermia[thuoc],rate=positiveRounded(toc_do*factor,2);
      const warnings=[hypothermiaCaution[thuoc],'Chưa thẩm định ở bệnh nhân suy gan. Không tự nhân thêm hệ số gan. Đánh giá đáp ứng theo RASS và thang đau.'];
      return {rows:[['Tốc độ định hướng ở '+(thuoc==='midazolam'?'33':'33–34')+' °C',rate,don_vi,2]],
        steps:[n(toc_do,8)+' × '+n(factor)+' ≈ '+n(rate)+' '+don_vi],warnings};
    }
  },
  {
    id:'levetiracetam_crrt',title:'Levetiracetam khi CRRT',section:'14.9',
    fields:[pick('bu_dich','Bù dịch',{post:'Sau màng',other:'Khác hoặc chưa rõ'}),effluent,
      num('can_nang','Cân nặng','kg',{initial:70}),sieving(0.89),extraRenal(1.476),
      num('cl_than_ton_du','Thanh thải thận tồn dư',flow,{min:0,initial:0}),
      num('lieu_moi_12_gio','Liều chuẩn mỗi 12 giờ','mg',{initial:1000,noGrouping:true})],
    sample:{dich_thai:1.75,bu_dich:'post'},sampleNote:'Người 70 kg vô niệu, bù dịch sau màng, dịch thải 1,75 L/giờ và liều chuẩn 1000 mg mỗi 12 giờ.',
    formulas:['CL toàn phần = CL ngoài thận + Sc × lưu lượng dịch thải + CL thận tồn dư.',
      'CL người khỏe (L/giờ) = 0,96 × cân nặng (kg) × 60 / 1000.',
      'Tỷ lệ = CL toàn phần / CL người khỏe. Liều mỗi 12 giờ = liều chuẩn mỗi 12 giờ × tỷ lệ chưa làm tròn.'],
    notes:[effluentNote,'Mặc định Sc = 0,89 và thanh thải thận tồn dư bằng 0. Mức CL ngoài thận 0,738 L/giờ ở Child-Pugh C là giả định giảm một nửa, không tự áp dụng.'],
    compute({bu_dich,dich_thai,can_nang,sc,cl_ngoai_than,cl_than_ton_du,lieu_moi_12_gio}){
      if(bu_dich!=='post')throw Error('Chỉ mô phỏng với bù dịch sau màng. Mã nguồn không hiệu chỉnh pha loãng trước màng.');
      const total=cl_ngoai_than+sc*dich_thai+cl_than_ton_du;
      const healthy=0.96*can_nang*60/1000,ratio=total/healthy;
      const percent=pyRound(100*ratio),dose=positiveRounded(lieu_moi_12_gio*ratio);
      const warnings=['Ước tính chưa thẩm định với bù dịch sau màng. Liều tính theo tỷ lệ chưa được quy tròn theo dạng thuốc hoặc phác đồ thực hành.'];
      if(cl_ngoai_than===0.738)warnings.unshift('CL ngoài thận 0,738 L/giờ ở Child-Pugh C là giả định giảm một nửa, chưa có số đo.');
      if(dich_thai*1000/can_nang>=43)warnings.push('Tài liệu chưa có số đo ở mức dịch thải 43 mL/kg/giờ để hạ amoniac. Kiểm tra đơn vị lưu lượng.');
      return {rows:[['Thanh thải toàn phần',positiveRounded(total,2),flow,2],['So với người khỏe',percent,'%',0],
        ['Liều theo tỷ lệ mỗi 12 giờ',dose,'mg',0]],
        steps:[n(cl_ngoai_than)+' + '+n(sc)+' × '+n(dich_thai)+' + '+n(cl_than_ton_du)+' ≈ '+n(total,6)+' L/giờ',
          'CL người khỏe = 0,96 × '+n(can_nang)+' × 60 / 1000 ≈ '+n(healthy,6)+' L/giờ',
          n(total,6)+' / '+n(healthy,6)+' ≈ '+n(ratio,6)+' (≈ '+n(percent)+'%)',
          n(lieu_moi_12_gio)+' × '+n(ratio,6)+' ≈ '+n(dose)+' mg mỗi 12 giờ'],warnings};
    }
  },
  {
    id:'ty_so_calci',title:'Tỷ số calci và tích lũy citrat',section:'14.10',
    fields:[num('ca_toan_phan','Calci toàn phần chưa hiệu chỉnh albumin','mmol/L'),num('ca_ion','Calci ion hệ thống','mmol/L')],
    sample:{ca_toan_phan:2.6,ca_ion:0.95},sampleNote:'Calci toàn phần 2,60 và calci ion hệ thống 0,95 mmol/L.',
    formulas:['Tỷ số calci = calci toàn phần / calci ion hệ thống. Từ 2,5 trở lên cần nghi ngờ tích lũy citrat.'],
    notes:[calciumSamples,'Nếu calci toàn phần ghi bằng mg/dL, nhân 0,25 để chuyển sang mmol/L trước khi nhập.'],
    compute({ca_toan_phan,ca_ion}){
      if(ca_ion>ca_toan_phan)throw Error('Calci ion vượt calci toàn phần. Kiểm tra mẫu và đơn vị mmol/L của cả hai giá trị.');
      const ratio=ca_toan_phan/ca_ion,rounded=pyRound(ratio,2);
      const alert=atCutoff(ratio,2.5)>=2.5;
      const warnings=[alert?'Tỷ số từ 2,5. Nghi tích lũy citrat.':
        rounded===2.5?'Tỷ số trước làm tròn còn dưới 2,5. Giá trị hiển thị đã làm tròn.':'Tỷ số dưới ngưỡng 2,5.',
        'Đối chiếu khoảng trống anion, xu hướng calci ion và nhu cầu bù calci. Không kết luận chỉ từ tỷ số này.',calciumSamples];
      return {rows:[['Tỷ số calci sau làm tròn',rounded,'',2]],
        steps:[n(ca_toan_phan,6)+' / '+n(ca_ion,6)+' ≈ '+n(ratio,8),'Đối chiếu ngưỡng 2,5 trước khi làm tròn.'],warnings};
    }
  },
  {
    id:'tai_citrat',title:'Tải citrat vào vòng tuần hoàn',section:'14.10',
    fields:[citrateDose,bloodFlow],sample:{lieu:4,luu_luong_mau:100},sampleNote:'Liều 4 mmol/L máu và lưu lượng máu 100 mL/phút.',
    formulas:['Tải citrat (mmol/giờ) = liều (mmol/L máu) × lưu lượng máu (mL/phút) × 60 / 1000.'],
    notes:['Đây là tải đưa vào vòng tuần hoàn ngoài cơ thể, trước khi màng lọc loại một phần citrat.'],
    compute({lieu,luu_luong_mau}){
      const load=positiveRounded(lieu*luu_luong_mau*60/1000,1);
      return {rows:[['Tải citrat trước màng',load,citrate,1]],
        steps:[n(lieu)+' × '+n(luu_luong_mau)+' × 60 / 1000 ≈ '+n(load)+' mmol/giờ'],warnings:[citrateWarning]};
    }
  },
  {
    id:'toc_do_bom_citrat',title:'Tốc độ bơm dung dịch citrat',section:'14.10',
    fields:[citrateDose,bloodFlow,num('nong_do_dung_dich','Nồng độ dung dịch citrat','mmol/L')],
    sample:{lieu:4,luu_luong_mau:100,nong_do_dung_dich:136},sampleNote:'Dung dịch citrat 136 mmol/L, lưu lượng máu 100 mL/phút.',
    formulas:['Tốc độ bơm (mL/giờ) = liều citrat (mmol/L máu) × lưu lượng máu (mL/phút) × 60 / nồng độ dung dịch (mmol/L).'],
    notes:['Phân biệt liều trên mỗi lít máu với nồng độ trong dung dịch citrat.'],
    compute({lieu,luu_luong_mau,nong_do_dung_dich}){
      const rate=positiveRounded(lieu*luu_luong_mau*60/nong_do_dung_dich,1);
      return {rows:[['Tốc độ bơm quy đổi',rate,pump,1]],
        steps:[n(lieu)+' × '+n(luu_luong_mau)+' × 60 / '+n(nong_do_dung_dich)+' ≈ '+n(rate)+' mL/giờ'],
        warnings:[clinicalCheck,citrateWarning]};
    }
  },
  {
    id:'citrat_den_benh_nhan',title:'Lượng citrat đến bệnh nhân',section:'14.10',
    fields:[num('tai','Tải citrat trước màng',citrate),num('phan_bi_loai','Phần bị màng loại','0–1',{...frac,initial:0.5})],
    sample:{tai:24,phan_bi_loai:0.5},sampleNote:'Giả định màng loại 50% trong tổng tải 24 mmol/giờ.',
    formulas:['Citrat đến bệnh nhân ≈ tải citrat × (1 − phần bị màng loại).'],
    notes:['Phác đồ thường loại khoảng 0,3–0,7. Phác đồ “sốc” được trích dẫn loại trên 0,75. Nhập 0,5 cho 50%.'],
    compute({tai,phan_bi_loai}){
      const residual=pyRound(tai*(1-phan_bi_loai),1);
      return {rows:[['Citrat ước tính đến bệnh nhân',residual,citrate,1]],
        steps:[n(tai)+' × (1 − '+n(phan_bi_loai)+') ≈ '+n(residual)+' mmol/giờ'],
        warnings:['Phần bị loại là giả định và phụ thuộc kỹ thuật cùng lưu lượng. Công thức chưa thẩm định để dự báo độc tính.',citrateWarning]};
    }
  },
  {
    id:'argatroban_ml_gio',title:'Argatroban · Quy đổi tốc độ truyền',section:'14.10',
    fields:[num('lieu','Liều đã chọn','mcg/kg/phút'),num('can_nang','Cân nặng','kg'),num('nong_do','Nồng độ sau pha','mg/mL',{initial:1})],
    sample:{lieu:0.5,can_nang:70},sampleNote:'Mã nguồn dùng ví dụ 0,5 mcg/kg/phút ở người 70 kg, dung dịch sau pha 1 mg/mL.',
    formulas:['Tốc độ (mL/giờ) = liều (mcg/kg/phút) × cân nặng (kg) × 60 / 1000 / nồng độ sau pha (mg/mL).'],
    notes:['Công cụ chỉ quy đổi liều đã chọn. Argatroban làm tăng INR. Tránh dùng INR để tính MELD hay Child-Pugh trong lúc truyền.'],
    compute({lieu,can_nang,nong_do}){
      const rate=positiveRounded(lieu*can_nang*60/1000/nong_do,2);
      return {rows:[['Tốc độ truyền quy đổi',rate,pump,2]],
        steps:[n(lieu)+' × '+n(can_nang)+' × 60 / 1000 / '+n(nong_do)+' ≈ '+n(rate)+' mL/giờ'],
        warnings:['Nguy cơ chảy máu và tích lũy khi suy gan. Bảng M lưu ý không bolus ở Child-Pugh B/C, đo aPTT sau 2 giờ và lưu ý thời gian đạt ổn định kéo dài.',clinicalCheck]};
    }
  }
];
