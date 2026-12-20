// Only circuit settings and actual body weight may follow a drug change.
// The snapshot lives in the open form, including while a lookup hides the inputs.
const common=['blood','hct','hours','running'];
const streams=['preFlow','postFlow','dialysate','net'];
const simple=['flowMode','dilution','replacement','effluent'];
const weightKeys=['weight','actual','vWeight'];
export const machineKeys=[...common,...streams,...simple,...weightKeys,'modality'];
const present=v=>v!=null&&String(v).trim()!=='';
const rate=v=>/^\d+$/.test(String(v).trim())&&Number.isSafeInteger(Number(v));
const pick=(source,keys)=>Object.fromEntries(keys.filter(k=>present(source[k])).map(k=>[k,source[k]]));

// A recorded zero is meaningful. A missing stream is never a zero, except
// when the selected modality explicitly excludes that entire route.
function fromCircuit(m){
  const {modality,preFlow,postFlow}=m;
  for(const key of simple)delete m[key];
  if(!modality){
    for(const key of streams)delete m[key];
    return;
  }
  m.flowMode='parts';
  if(modality==='cvvhd'){
    delete m.preFlow;
    delete m.postFlow;
    m.dilution='post';
    m.replacement='0';
  }else{
    if(modality==='cvvh')delete m.dialysate;
    if(rate(preFlow))m.dilution=Number(preFlow)>0?'pre':'post';
    if(rate(preFlow)&&rate(postFlow))m.replacement=String(Number(preFlow)+Number(postFlow));
  }
}

function fromSimplified(m){
  delete m.postFlow;
  if(m.dilution!=='pre')delete m.preFlow;
  if(m.flowMode==='direct'){
    for(const k of ['modality','replacement','dialysate','net'])delete m[k];
    return;
  }
  delete m.effluent;
  const {replacement,dialysate}=m;
  if(m.dilution==='post')m.preFlow='0';
  if(rate(replacement)&&rate(m.preFlow)&&Number(replacement)>=Number(m.preFlow))
    m.postFlow=String(Number(replacement)-Number(m.preFlow));
  // Do not guess a prescribed modality from the flows alone.
  if((m.modality==='cvvhd'&&(Number(replacement)>0||m.dilution==='pre'))||
     (m.modality==='cvvh'&&Number(dialysate)>0))delete m.modality;
}

export function machineSnapshot(p,changed={}){
  const m=pick(p.machine||{},machineKeys);
  const assign=(key,value)=>{
    if(present(value))m[key]=value;
    else delete m[key];
  };
  for(const k of machineKeys){
    if(k in p)assign(weightKeys.includes(k)?'weight':k,p[k]);
  }
  if(p.modality||'modality' in changed){
    fromCircuit(m);
  }else if(p.flowMode&&(!m.modality||[...simple,...streams].some(k=>k in changed))){
    fromSimplified(m);
  }
  return m;
}

export function machineInputs(m,drug){
  const p={...pick(m,common),machine:m};
  if(present(m.weight))p[drug==='vanco'?'vWeight':drug==='polymyxin'?'actual':'weight']=m.weight;
  if(drug==='vanco'||drug==='model'){
    Object.assign(p,pick(m,[...simple,'preFlow','dialysate','net']));
    if(m.modality==='cvvh')p.dialysate='0';
  }else{
    Object.assign(p,pick(m,['modality',...streams]));
  }
  return p;
}

export function machineSummary(m){
  const labels={blood:'Qb',hct:'Hct',preFlow:'Trước',postFlow:'Sau',dialysate:'Qd',net:'Qnet',
    replacement:'Bù',effluent:'Thải',hours:'Chạy',weight:'Cân nặng'};
  const units={blood:'mL/phút',hct:'%',hours:'giờ',weight:'kg'};
  const keys=m.modality?streams:m.flowMode==='parts'?['replacement','preFlow','dialysate','net']:['effluent','preFlow'];
  const flows=keys.filter(k=>present(m[k])).map(k=>labels[k]+' '+m[k]);
  const parts=['blood','hct','hours','weight'].filter(k=>present(m[k])).map(k=>labels[k]+' '+m[k]+' '+units[k]);
  return [[m.modality?.toUpperCase(),...parts].filter(Boolean).join(' · '),
    flows.length&&'Dịch (mL/giờ) · '+flows.join(' · ')].filter(Boolean).join('\n');
}
