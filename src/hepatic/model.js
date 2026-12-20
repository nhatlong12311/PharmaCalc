// Part C v4, uoc_luong. This is the unrounded pharmacokinetic simulation.
// A mathematical result does not imply that a route or treatment is appropriate.
// The UI must separately check label restrictions (part D and the v4 addendum).
import {drugs, factors, cyps, referenceAlbumin} from './parameters.js';

export {drugs, factors};

function positive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(label+' phải là số hữu hạn lớn hơn 0.');
  // Reject subnormal numbers and magnitudes where a one-unit change is lost.
  if (value<2**-1022 || value>Number.MAX_SAFE_INTEGER) {
    throw new RangeError(label+' nằm ngoài giới hạn tính toán. Kiểm tra đơn vị.');
  }
  return value;
}

// Part A5, steps 1–4. Use only the CYP factors defined in the source.
// UGT1A4 is the lower-bound scenario, not a general UGT adjustment.
function hepaticRatio({E0,fu0,protein}, h, albumin, pathways, reduceUGT) {
  if (!(E0 >= 0 && E0 < 1 && fu0 > 0 && fu0 <= 1)) {
    throw new RangeError('E0 phải trong [0, 1) và fu0 trong (0, 1].');
  }
  const P = protein==='albumin' ? (albumin==null ? h.alb : Math.min(albumin/referenceAlbumin,1))
    : protein==='aag' ? h.aag : 1;
  const fu1 = fu0/(fu0+(1-fu0)*P);
  const b = fu1/fu0;
  const total = Object.values(pathways).reduce((sum,x)=>sum+x,0);
  let c = 0;
  for (const [name,share] of Object.entries(pathways)) {
    const factor = cyps.includes(name) ? h[name] : name==='UGT' && reduceUGT ? h.UGT1A4 : 1;
    c += share/total*factor;
  }
  c *= h.lvf;
  const denominator = h.q*(1-E0) + b*c*E0;
  const E1 = b*c*E0/denominator;
  const rH = h.q*b*c/denominator;
  return {P,fu1,b,c,E1,rH,rHu:rH/b};
}

// Part A5, steps 5–7 and the low/high scenarios in _mo_hinh.
function modelRange(d, h, kf, route, albumin, trace) {
  const {fe=0, f_ngoai=0, chuyen_hoa, chuyen_hoa_thap} = d;
  if (d.chi_than) {
    const r = positive(fe*kf+1-fe,'Tỷ lệ theo thận');
    return [r,r];
  }
  if (d.E0==null || !chuyen_hoa) return null;
  const scenarios = [[chuyen_hoa,false]];
  if ('UGT' in chuyen_hoa) scenarios.push([chuyen_hoa,true]);
  if (chuyen_hoa_thap) scenarios.push([chuyen_hoa_thap,'UGT' in chuyen_hoa_thap]);
  const ratios = scenarios.map(([pathways,reduceUGT])=>{
    const hepatic=hepaticRatio(d,h,albumin,pathways,reduceUGT);
    const {E1,rHu}=hepatic;
    const r = fe*kf + f_ngoai + (1-fe-f_ngoai)*rHu;
    let F=1;
    if (route==='po') {
      F = (1-(1-h.s)*E1)/(1-d.E0);
      if (d.ruot3a) F *= h.ruot3a;
    }
    const ratio=Math.min(positive(r/F,'Tỷ lệ mô hình'),1);
    trace?.push({...hepatic,kf,r,F,ratio});
    return ratio;
  });
  return [Math.min(...ratios),Math.max(...ratios)];
}

function observedRatio(type, value, fe, kf) {
  const r = type==='CL' || type==='CLu' ? value : 1/value;
  const corrected = Math.min(r,1)-fe*(1-kf);
  return corrected > 0.05 ? corrected : null;
}

// CrCl is absolute (mL/min, dry weight), albumin in g/dL. Dose, if given,
// refers to the same maintenance regimen and time basis as the output.
export function estimate({id,group,crcl,route,albumin,dose}, trace) {
  if (typeof id!=='string' || !Object.prototype.hasOwnProperty.call(drugs,id.toLowerCase())) {
    throw new RangeError('Chọn thuốc trong bảng suy gan.');
  }
  group = typeof group==='string' ? group.toUpperCase() : '';
  if (!['A','B','C'].includes(group)) throw new RangeError('Nhóm Child-Pugh phải là A, B hoặc C.');
  if (route!=='iv' && route!=='po') throw new RangeError("Đường dùng phải là 'iv' hoặc 'po'.");
  positive(crcl,'CrCl');
  const kf = Math.min(positive(crcl/100,'Tỷ lệ CrCl'),1);
  if (albumin!=null) positive(albumin,'Albumin');
  if (dose!=null) positive(dose,'Liều thường dùng');
  const d = drugs[id.toLowerCase()];
  const {fe=0} = d;
  const result = {
    nhan:d.nhan??null, theo_nhan:d.nhan_ty_le?.[group]??null,
    canh_bao:d.canh_bao ? [d.canh_bao] : [], theo_nhom:null,
    mo_hinh:modelRange(d,factors[group],kf,route,albumin,trace),
    khong_phan_nhom:null, chon:null, nguon:'không đủ dữ liệu',
    lieu_uoc_tinh:null, ly_do:d.ly_do??null, do_tin_cay:d.nguon??null
  };

  // Retain the source observation order (unbound first), matching route.
  for (const qs of d.quan_sat??[]) {
    if (qs.duong!==route && qs.duong!=='moi') continue;
    if (qs[group]!=null && result.theo_nhom==null) {
      result.theo_nhom = observedRatio(qs.loai,qs[group],fe,kf);
    } else if (qs[group]==null && qs.chung!=null && result.khong_phan_nhom==null) {
      result.khong_phan_nhom = observedRatio(qs.loai,qs.chung,fe,kf);
    }
  }

  // Part A3. The label ratio represents hepatic adjustment only.
  const {theo_nhan,theo_nhom,mo_hinh,khong_phan_nhom:general,canh_bao} = result;
  if (theo_nhan!=null) {
    result.chon = theo_nhan;
    result.nguon = 'nhãn (chỉ phần gan; chỉnh theo thận riêng theo nhãn)';
  } else if (theo_nhom!=null) {
    result.chon = theo_nhom;
    result.nguon = 'tỷ số quan sát theo nhóm';
  } else if (mo_hinh) {
    result.chon = mo_hinh[0];
    result.nguon = d.chi_than ? 'không phụ thuộc gan, chỉ chỉnh theo thận' : 'mô hình, cận thấp';
    if (!d.chi_than && general!=null && !(0.5*general<=result.chon && result.chon<=2*general)) {
      canh_bao.push('Mô hình lệch hơn 2 lần so với số liệu quan sát không phân nhóm: không dùng riêng con số mô hình; chỉnh theo đáp ứng.');
    }
  } else if (general!=null) {
    result.chon = general;
    result.nguon = 'tỷ số quan sát không phân nhóm';
  }

  if (result.chon==null) {
    canh_bao.push('Không đủ dữ liệu để ước lượng: dùng nhãn, định lượng nồng độ hoặc chỉnh theo đáp ứng.');
  } else if (dose!=null) {
    result.lieu_uoc_tinh = positive(dose*result.chon,'Liều ước tính');
  }
  if (d.kvsv && result.chon!=null && result.chon<1) {
    canh_bao.push('Thuốc kháng vi sinh vật: giảm liều có nguy cơ thiếu liều; ưu tiên nhãn và định lượng nồng độ.');
  }
  if (group==='C') {
    canh_bao.push('Child-Pugh C: mô hình chỉ bán định lượng; ưu tiên định lượng nồng độ và chỉnh theo đáp ứng.');
  }
  return result;
}
