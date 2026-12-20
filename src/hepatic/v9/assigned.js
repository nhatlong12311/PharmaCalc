// One profile for the UI and the calculation. Known values come from the
// reviewed tables on every call and are never stored in editable form state.
import book from './book.json' with {type:'json'};
import {drugs,fixedRoute,resolveDrug} from './drugs.js';
import {assessChild} from '../childPugh.js';
import {assessRenal} from '../dry-weight.js';
import {measurement} from './measurements.js';
import {kinetics} from './kinetics.js';
import {H} from './math.js';
import {n} from '../../icu7/shared.js';

const groups={low:'Thấp',mid:'Trung gian',high:'Cao'};
const flow={flow_iv:1};
const find=(id)=>drugs.find(d=>d.id===id);
const cpIndex=cp=>['A','B','C'].indexOf(cp);
const labelPath=k=>k==='flow_iv'?'Lưu lượng máu gan':k;
const decimal=s=>Number(s.replace(',','.'));

// Only §7 drugs for which the book permits a model. Numeric cutoffs for fe
// are upper bounds, not defaults. The patient's CrCl is never inferred.
function model(id,cp,route,pk,row,p){
  if(!row||cpIndex(cp)<0||!['po','iv'].includes(route))return null;
  const [,feText,,,rule]=row;
  const m={extraction:pk.extraction,fe:null,f0:null,pathways:null,notes:[]};
  if(/^0,\d+$/.test(feText))m.fe=decimal(feText);
  const bound=/^Dưới (0,\d+)$/.exec(feText);
  if(bound)m.upper=decimal(bound[1]);

  switch(id){
    case 'domperidon':
      if(cp!=='A'||route!=='po')return null;
      m.extraction='high';
      m.f0=decimal(row[3].match(/F (\d+)%/)[1])/100;
      m.pathways={[rule.split(' ')[0]]:1};
      break;
    case 'diphenhydramin':
      // The class straddles the boundary in §12.6. Only the low-E
      // scenario uses the CYP2D6 row; the original interval rule stays.
      m.groups={low:groups.low,mid:groups.mid};
      m.notes.push('Mục 12.6 ghi E khoảng 0,27 và xếp thấp–trung gian. Xác nhận nhóm E để mô phỏng. Mục 5 hướng dẫn giãn khoảng cách liều.');
      m.noAmount=true;
      break;
    case 'haloperidol':
      if(route!=='iv'||m.extraction!=='mid')return null;
      m.notes.push('E máu 0,31–0,37 theo mục 12.8. Mục 13.1 dùng hàng lưu lượng cho liều duy trì tĩnh mạch nhóm trung gian.');
      break;
    case 'promethazin':
      if(m.extraction!=='high')return null;
      if(route==='po'){
        // F0 is explicitly approximate. The presence of CYP2D6 does not
        // imply that its share is 100%.
        m.f0=decimal(row[3].match(/khoảng (\d+)%/)[1])/100;
        m.approximateF=true;
        m.notes.push('F0 khoảng 25% theo mục 7. Tài liệu chỉ nhắc đến CYP2D6, chưa có tỷ trọng chuyển hóa. Chỉ nhập khi đã xác minh đường thải.');
      }
      break;
    default:return null;
  }
  if(m.groups){
    m.extraction=Object.hasOwn(m.groups,p.extraction)?p.extraction:null;
    if(m.extraction==='low')m.pathways={[rule]:1};
  }
  if(route==='iv'&&['high','mid'].includes(m.extraction))m.pathways=flow;
  m.hold=route==='po'&&m.extraction==='mid';
  if(m.hold)m.notes.push('Mục 1 và 13.1 chưa thống nhất về F0 cho đường uống nhóm trung gian. Không tự quy đổi.');
  m.ready=!!m.extraction&&!m.hold;
  return m;
}

function uniqueRefs(refs){
  return refs.filter(({table,row},i)=>refs.findIndex(r=>r.table===table&&r.row===row)===i);
}
export function profile(p){
  const drug=p.mode==='table'&&p.scope==='stable'&&find(p.drug);
  if(!drug)return null;
  const {id}=drug;
  const fixed=fixedRoute(id);
  const route=p.route||fixed;
  const cp=p.cp;
  const pk=kinetics(id);
  const refs=uniqueRefs([...drug.refs,...pk.refs]);
  const onlyPK=drug.refs.length>0&&drug.refs.every(r=>r.table>=11&&r.table<=18);
  const ready=cpIndex(cp)>=0&&['iv','po'].includes(route);
  const raw=ready?resolveDrug(id,cp,route):null;
  const observed=ready?measurement(id,cp,route):null;
  const param=drug.refs.find(r=>r.table===8);
  const row=param&&book.tables[8][param.row];
  const tier2=raw?.blocked&&raw.activeRef?.table!==9&&(!fixed||fixed===route)
    ?model(id,cp,route,pk,row,p):null;
  const assigned=[];
  const add=(label,value,source)=>assigned.push({label,value,source});
  const details=[...pk.facts];
  if(row){
    for(let i=1;i<5;i++)if(row[i]!=='—')details.push({label:book.tables[8][0][i],value:row[i],source:'7'});
  }
  if(fixed)add('Đường dùng',fixed==='po'?'Uống':'Tĩnh mạch','');
  // §7 proposes an average for loratadine but gives only a trace for fe.
  // Keep the source coefficient visible without inferring fe or a dose.
  if(id==='loratadin'&&ready&&route==='po'){
    const i=cpIndex(cp);
    const h=(H.CYP3A4[i]+H.CYP2D6[i])/2;
    add('H trung bình đề xuất',n(h),'3, 7');
    raw.text='Mục 7 chỉ ghi fe ở mức vết và chưa xác định nhóm E. Hệ số liều riêng chưa được xác nhận ở mục 15. Chỉ tra cứu.';
  }
  if(observed)add(observed.label,'× '+n(observed.ratio)+(observed.pooled?' (gộp)':''),observed.source);
  if(raw?.percent!=null)add(raw.pooled?'Tỷ lệ gộp':'Tỷ lệ theo bảng',n(raw.percent)+'%',raw.source.match(/\d+(?:\.\d+)?/)?.[0]);
  if(tier2){
    const {extraction,fe,f0,pathways,approximateF,groups:options}=tier2;
    if(extraction&&!options)add('Chiết xuất (E)',groups[extraction],pk.facts.find(f=>f.label==='Nhóm E')?.source||'7');
    if(fe!=null)add('fe',n(fe),'7');
    if(f0!=null)add('F0',(approximateF?'≈ ':'')+n(f0),'7');
    if(pathways&&!tier2.hold){
      const parts=Object.entries(pathways);
      const h=parts.reduce((sum,[key,w])=>sum+w*H[key][cpIndex(cp)],0);
      add(parts.map(([key])=>labelPath(key)).join(' + '),'H = '+n(h),'3');
    }
  }
  // Show known PK values even if a higher-priority label or measured
  // ratio already sets the result. They must never be multiplied twice.
  const referenceValues=[];
  if(pk.fe!=null&&tier2?.fe==null)referenceValues.push('fe '+n(pk.fe));
  if(pk.f0!=null&&tier2?.f0==null&&route!=='iv')referenceValues.push('F0 '+n(pk.f0));
  if(pk.extraction&&!tier2)referenceValues.push('E '+groups[pk.extraction].toLowerCase());
  return {drug,route,fixed,onlyPK,ready,assigned,details,refs,raw,observed,tier2,pk,referenceValues};
}

// Reuse the patient's clinical sheets, never a previous drug's parameters.
export function changeSelection(p,key,value){
  const next={scope:p.scope,mode:p.mode,cp:p.cp,query:p.query,drug:p.drug};
  if(p.child&&key!=='cp')next.child=p.child;
  if(key==='query')delete next.drug;
  if(key==='cp'||key==='extraction')next.route=p.route;
  next[key]=value;
  return p.renal?setRenal(next,p.renal):next;
}

export function setRenal(p,sheet){
  const next={...p};
  delete next.checked;
  delete next.crcl;
  delete next.renal;
  if(sheet){
    next.renal=sheet;
    const result=assessRenal(sheet);
    if(result.crcl!=null)next.crcl=result.crcl;
  }
  return next;
}

// A score is patient-specific. Recheck the active drug if the band changes
// and invalidate any previous confirmation even within the same band.
export function setChild(p,sheet){
  const cp=assessChild(sheet)?.group;
  const next=p.mode==='table'&&p.cp!==cp?changeSelection(p,'cp',cp):{...p,cp};
  delete next.checked;
  if(sheet)next.child=sheet;
  else delete next.child;
  return next;
}
