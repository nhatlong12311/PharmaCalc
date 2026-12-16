// Leave every criterion unanswered until the user actually selects a value.
// core.evaluate validates the visible fields and keeps choice keys as strings.
export function choice(key,label,choices,extra={}){
  return {key,label,choices,wide:true,...extra};
}

export function yesNo(key,label,points=1,extra={}){
  return choice(key,label,{0:'Không', [points]:'Có (+'+String(points).replace('.',',')+')'},extra);
}

export function points(key,label,min,max,extra={}){
  const values=Array.from({length:max-min+1},(_,i)=>String(min+i));
  return choice(key,label,Object.fromEntries(values.map(v=>[v,v])),extra);
}

export function total(p){
  return Object.values(p).reduce((sum,value)=>sum+Number(value),0);
}

// Show extra decimals if rounding would hide which side of a cutoff we are on.
export function scoreDigits(value,digits,...cutoffs){
  for(const cutoff of cutoffs){
    if(Math.abs(value-cutoff)<=8*Number.EPSILON*cutoff)continue;
    while(digits<8&&Number(value.toFixed(digits))===cutoff)digits++;
  }
  return digits;
}

// For additive scales only. Each choice key is the actual contribution.
export function addScore({fields,interpret,formulas=['Cộng điểm từng mục đã đánh giá.'],notes=[],...meta}){
  return {...meta,fields,formulas,notes,compute(p){
    const sum=total(p);
    const result=interpret?.(sum,p);
    const {rows=[],...info}=typeof result==='string'?{rows:[['Phân loại',result]]}:result??{};
    const details=fields.filter(f=>Object.prototype.hasOwnProperty.call(p,f.key)).map(f=>[f.label,Number(p[f.key]),'điểm']);
    return {rows:[['Tổng điểm',sum,'điểm'],...rows],details,...info};
  }};
}
