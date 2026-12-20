import book from './book.json' with {type:'json'};

// §12 is a reference for pharmacokinetic parameters. None of these fields
// establishes a dose, an indication, or eligibility to use a formula.
const index=new Map();
const slug=name=>name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replaceAll('đ','d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
for(let table=11;table<=18;table++){
  book.tables[table].forEach(([names],row)=>{
    if(!row)return;
    for(const name of names.split(', ')){
      const id=slug(name);
      if(!index.has(id))index.set(id,[]);
      index.get(id).push({table,row});
    }
  });
}
const cells=ref=>book.tables[ref.table][ref.row];

// Single explicitly stated percentages only. A zero must be literal. In
// particular a metabolite fraction, "< 1%" or "rất ít" is not a parent fe.
function fraction(value){
  if(value==='0')return 0;
  const m=value?.match(/^(\d+(?:,\d+)?)%$/);
  return m?Number(m[1].replace(',','.')+'e-2'):null;
}

// Use the book's stated class, not a class inferred from the first number
// in a range, a model, a clearance or a bound in the E column.
function extractionGroup(group){
  if(group==='Cao')return 'high';
  if(group==='Trung gian')return 'mid';
  if(group==='Thấp'||group==='Thấp, gần ngưỡng trung gian'||
    /^(?:Rất thấp|Thấp)(?:; gắn protein|, dù F)/.test(group))return 'low';
  return null;
}

// Keep the original baseline oral F, not the increase in cirrhosis, the
// hepatic availability, or the F in the expression 1−F. A range stays text.
function oralAvailability(id,columns){
  for(const text of columns){
    const value=text?.match(/(?:^|; |\(|dù )(F (?:uống )?(?:(?:chỉ )?khoảng |dưới |trên )?\d[^;]*)/)?.[1];
    if(!value)continue;
    const baseline=value.split(/, (?:lên|tăng) /)[0].replace(/%\)$/,'%');
    const exact=baseline.match(/^F (\d+(?:,\d+)?%)(?:$| gợi ý thấp$| \(phụ thuộc OATP\)$)/);
    // §7 explicitly calls labetalol F approximate with a 10–80% range.
    const f0=exact&&id!=='labetalol'?fraction(exact[1]):null;
    return {value:baseline,f0};
  }
  return null;
}

// Several rows cover multiple drugs. Do not attach one drug's measured fe,
// E or protein binding to the other drugs listed on the same row.
function parameters(id,ref){
  let [,e,group,protein,fe,notes]=cells(ref);
  if(ref.table===14&&ref.row===16&&id!=='micafungin')fe=null;
  if(ref.table===15&&ref.row===12){
    e=e.split(/; (?=methylprednisolon |hydrocortison |dexamethason )/).find(part=>slug(part).startsWith(id+'-'));
    protein=protein.split(/; | và /).find(part=>slug(part).startsWith(id+'-'));
    group=group.split('; ')[id==='methylprednisolon'?1:0];
    if(id!=='dexamethason')fe=null;
  }
  if(ref.table===16&&ref.row===13){
    // Two F values in one cell without individual labels.
    e=e.split('; ')[0];
    if(id!=='atorvastatin')fe=null;
  }
  return {e,group,protein,fe,notes};
}

export function kinetics(id){
  const refs=(index.get(id)??[]).map(ref=>({...ref}));
  const base=refs.find(ref=>ref.table<=16);
  const blood=refs.find(ref=>ref.table===17);
  const bound=refs.find(ref=>ref.table===18);
  const facts=[];
  const add=(label,value,ref)=>{
    if(value&&value!=='—')facts.push({label,value,source:ref.table>=17?'12.8':'12.'+(ref.table-10)});
  };
  const data=base?parameters(id,base):{};
  const oral=oralAvailability(id,[data.notes,data.e,data.group]);
  const group=blood?cells(blood)[5]:data.group;
  const extraction=extractionGroup(group);
  if(group)add('Nhóm E',group,blood??base);
  if(blood){
    // §12.8 table A supersedes CL-derived estimates in §§12.1–12.6.
    // Keep fe used for a clearance calculation inside its context.
    const [,bp,cl,plasmaE,bloodE]=cells(blood);
    add('E máu',bloodE,blood);
    add('E huyết tương',plasmaE,blood);
    add('B:P',bp,blood);
    add('Thanh thải',cl,blood);
  }else if(bound){
    // §12.8 table B has no measured B:P. Its hypothetical ceiling is
    // not an E measurement or a basis for changing the published class.
    const [,plasmaE,ceiling]=cells(bound);
    add('E huyết tương',plasmaE,bound);
    add('Trần E giả định',ceiling,bound);
  }else if(base){
    add('E',data.e,base);
  }
  if(base){
    add('fe',data.fe,base);
    add('F0',oral?.value,base);
    add('Gắn protein',data.protein,base);
  }
  return {refs,fe:fraction(data.fe),extraction,f0:oral?.f0??null,facts};
}
