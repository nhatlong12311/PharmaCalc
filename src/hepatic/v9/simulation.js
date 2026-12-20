import {assessChild} from '../childPugh.js';
import {dryClearance} from '../dry-weight.js';
import {crclRow} from '../../icu/renal.js';
import {digitsNear} from '../../icu/precision.js';
import {profile} from './assigned.js';
import {computeEstimate,H} from './math.js';
import {n} from '../../icu7/shared.js';

export const paths=Object.keys(H).filter(k=>k!=='flow_iv');
export const routes={po:'Uống',iv:'Tĩnh mạch'};
export const units=['mg/ngày','mg/lần','mg/giờ','mg/kg/ngày','mg/kg/lần','mg/kg/giờ','mcg/lần','mcg/giờ','mcg/kg/phút','mcg/kg/giờ','g/ngày','g/lần'];
export const modes={table:'Tự gán hệ số theo thuốc',auc:'Bậc 1 · Tỷ số AUC hoặc thanh thải',coeff:'Bậc 2 · Hệ số gan và thận',fallback:'Bậc 3 · Thiếu thông số'};
export const ratios={auc:'Tỷ số AUC',cl:'Tỷ số thanh thải',convert:'Từ AUC tĩnh mạch sang uống · E cao'};
export const sample={scope:'stable',cp:'B',mode:'coeff',fe:'0,30',crcl:'50',path:'CYP3A4',extraction:'low'};
function check(ok,message){if(!ok)throw new RangeError(message)}
function parse(value,name){
  const v=String(value??'').trim().replace(',','.');
  if(name==='liều duy trì thường dùng'||name==='CrCl'){
    check(!/^0*[1-9]\d*\.\d{3}$/.test(v),'Tránh nhầm hàng nghìn ở '+name+'. Viết 1000 thay cho 1.000 hoặc 1,000. Nếu là số thập phân, thêm số 0 ở cuối.');
  }
  check(/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)&&Number.isFinite(Number(v))&&(!/[1-9]/.test(v)||Number(v)>0),
    'Nhập '+name+' dưới dạng số không âm, không kèm đơn vị.');
  return Number(v);
}
const blank=v=>!String(v??'').trim();
function readPaths(p){
  if(p.path==='multi')
    return Object.fromEntries(paths.filter(k=>!blank(p[k])).map(k=>[k,parse(p[k],k)]));
  check(paths.includes(p.path),'Chọn đường thải ở gan.');
  return {[p.path]:1};
}
// Follow the ICU display precision and keep the KF cap visible as well.
export function clearanceText(value){
  const [,,,digits,[next]]=crclRow('CrCl',value);
  return n(value,digitsNear(value,digits,Math.min(next,100)));
}
export function clearanceSteps(sheet,{crcl,weight,k,percent}){
  const dry=sheet.basis==='actual'?sheet.weight+' × (1 − '+percent+'%) = ':'';
  const divisor=sheet.unit==='mg'?'(72 × '+sheet.scr+')':sheet.scr;
  return [
    'Cân khô = '+dry+n(weight,6)+' kg.',
    'CrCl (Cockcroft–Gault) = (140 − '+sheet.age+') × '+n(weight,6)+(k===1?'':' × '+n(k))+' / '+divisor+' ≈ '+clearanceText(crcl)+' mL/phút.'
  ];
}

// Revalidate the sheet at submission. Only hand-entered text passes through
// the separator checks. The displayed estimate is rounded, KF uses all digits.
function estimate(p,args){
  if(args.tier!==2)return computeEstimate(args);
  const renal=p.renal&&dryClearance(p.renal);
  if(renal)check(renal.crcl===p.crcl,'CrCl đã thay đổi. Kiểm tra lại thông số thận.');
  const out=computeEstimate({...args,crcl:renal?renal.crcl:parse(p.crcl,'CrCl')});
  if(renal&&out.percent!=null)out.steps.unshift(...clearanceSteps(p.renal,renal));
  return out;
}

function runAssigned(p,plan,base,dose){
  const {tier2:m,raw,route}=plan;
  check(m.extraction,'Xác nhận nhóm chiết xuất E của thuốc.');
  check(p.checked===true,'Xác nhận các thông số và điều kiện áp dụng trước khi tính.');
  const fe=m.fe??parse(p.fe,'fe');
  if(m.upper!=null)check(fe<m.upper,'Tài liệu ghi fe dưới '+n(m.upper)+'. Kiểm tra lại giá trị.');
  const args={tier:2,cp:p.cp,route,extraction:m.extraction,fe,
    pathways:m.pathways??readPaths(p),dose};
  if(route==='po'&&m.extraction==='high')args.f0=m.f0??parse(p.f0,'F0');
  const out=estimate(p,args);
  if(out.percent!=null)out.steps.push('Mức giảm = 100 − '+n(out.percent)+' = '+n(out.reduction)+'%.');
  const warnings=[raw.text,...raw.warnings,...m.notes,...out.warnings];
  return {...base,...out,warnings,blocked:out.percent==null,source:'Mục 7 · Bậc 2 theo mục 2, 3 và 11',
    activeRef:plan.refs.find(r=>r.table===8)};
}

export function simulate(p){
  check(p.scope==='stable','Chỉ tính phần trăm cho xơ gan mạn ổn định khi không đo được nồng độ thuốc.');
  const {cp,mode,unit,extraction}=p;
  const isTable=mode==='table',isCoeff=mode==='coeff';
  check(Object.hasOwn(modes,mode),'Chọn cách tính.');
  const plan=profile(p);
  const drug=plan?.drug,route=plan?.route??p.route;
  if(plan?.onlyPK)return {label:drug.name,source:'Mục 12',refs:plan.refs,
    text:'Tài liệu chỉ có thông số dược động học cho thuốc này. Chưa có tỷ lệ liều riêng.',
    steps:[],percent:null,amount:null,reduction:null,blocked:true};
  const assessment=assessChild(p.child);
  if(assessment){
    check(assessment.group&&assessment.group===cp,assessment.error||'Hoàn tất 5 tiêu chí Child-Pugh hoặc chọn trực tiếp nhóm A, B, C.');
  }
  if(isTable)check(drug,'Chọn một thuốc hoặc nhóm trong danh mục.');
  check(['A','B','C'].includes(cp),'Chọn nhóm Child-Pugh.');
  const needRoute=isTable||(isCoeff&&extraction!=='low')||mode==='auc';
  if(needRoute)check(Object.hasOwn(routes,route),'Chọn đường dùng.');
  const label=[drug?.name||modes[mode],'Child-Pugh '+cp+(assessment?' ('+assessment.score+' điểm)':''),needRoute&&routes[route]].filter(Boolean).join(' · ');
  const raw=plan?.raw;
  const base=plan?{label,unit,refs:plan.refs,observed:plan.observed}:{label,unit};
  if(raw?.blocked&&(!plan.tier2||plan.tier2.hold))
    return {...raw,...base,amount:null,reduction:null,steps:[],warnings:[...raw.warnings,...(plan.tier2?.notes||[])]};
  const dose=plan?.tier2?.noAmount||blank(p.dose)?null:parse(p.dose,'liều duy trì thường dùng');
  if(dose!=null){
    check(dose>0,'Liều duy trì phải lớn hơn 0.');
    check(units.includes(unit),'Chọn đơn vị của liều duy trì.');
  }
  if(plan?.tier2)return runAssigned(p,plan,base,dose);
  if(isTable){
    const {percent}=raw;
    const reduction=100-percent;
    const steps=[raw.pooled?'Mức ước tính gộp ở mục 5.':raw.activeRef?.table===7?'Hướng dẫn khởi đầu đường tĩnh mạch ở mục 6.':'Tỷ lệ cho Child-Pugh '+cp+' lấy từ '+raw.source.toLowerCase()+'.','Mức giảm = 100 − '+n(percent)+' = '+n(reduction)+'%.'];
    let amount=null;
    if(dose!=null){
      // §10 case 3: the label gives a fraction. 67% is its rounded display.
      const thirds=drug.id==='sirolimus'&&cp!=='C';
      amount=thirds?dose*2/3:dose*percent/100;
      check(Number.isFinite(amount)&&amount>0,'Kiểm tra lại độ lớn của liều và đơn vị.');
      steps.push(n(dose,10)+(thirds?' × 2/3 (theo nhãn)':' × '+n(percent)+' / 100')+' ≈ '+n(amount,8)+' '+unit+'.');
    }
    return {...raw,...base,reduction,steps,amount};
  }
  check(p.checked===true,'Kiểm tra các điều kiện áp dụng của bậc tính trước khi tiếp tục.');
  const args={cp,dose,route:needRoute?route:undefined};
  if(mode==='auc'){
    args.tier=1;
    check(Object.hasOwn(ratios,p.kind),'Chọn loại tỷ số.');
    args[p.kind==='cl'?'clRatio':'aucRatio']=parse(p.ratio,'tỷ số');
    if(p.kind==='convert'){
      check(route==='po','Ca 6 chỉ quy đổi sang đường uống.');
      Object.assign(args,{extraction:'high',ivReference:true,f0:parse(p.f0,'F0')});
    }
  }else if(isCoeff){
    Object.assign(args,{tier:2,extraction,fe:parse(p.fe,'fe')});
    if(extraction==='low'||extraction==='high'&&route==='po'){
      args.pathways=readPaths(p);
      if(extraction==='high')args.f0=parse(p.f0,'F0');
    }
  }else{
    args.tier=3;
    args.narrow=p.narrow===true;
  }
  const out=estimate(p,args);
  if(out.percent!=null)out.steps.push('Mức giảm = 100 − '+n(out.percent)+' = '+n(out.reduction)+'%.');
  return {...base,...out,source:'Mục 2 và 11',blocked:out.percent==null};
}
