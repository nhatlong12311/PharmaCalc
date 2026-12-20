import book from './book.json' with {type: 'json'};

// References use the original, zero-based table and row indices in book.json.
// Row zero always contains the headings. Do not derive ratios from the PK column.
const {tables}=book;
const sections={2:'4.1',3:'4.2',4:'4.3',5:'4.4',6:'5',7:'6',8:'7',9:'8',10:'8',20:'13.4'};
const key=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const byId=new Map();
function add(name,table,row){
  const id=key(name);
  if(!byId.has(id))byId.set(id,{id,name,refs:[]});
  if(table!==undefined)byId.get(id).refs.push({table,row});
}
for(let table=2;table<=10;table++){
  tables[table].forEach(([label],row)=>{
    if(!row)return;
    for(const part of label.split(/, | và /)){
      // Keep "ngậm dưới lưỡi" and "xịt mũi" visible, outside IV/PO.
      const name=part.replace(/ (tĩnh mạch|uống)$/,'');
      add(name[0].toUpperCase()+name.slice(1),table,row);
    }
  });
}
// §8 also names drugs outside the tables. No numerical coefficient is implied.
const proseDrugs=[
  'Meropenem','Piperacilin-tazobactam','Vancomycin','Aminoglycosid','Levofloxacin',
  'Ciprofloxacin','Aciclovir','Ganciclovir','Ethambutol','Acid tranexamic',
  'Tenofovir disoproxil','Gabapentin','Pregabalin'
];
for(const name of proseDrugs)add(name);

// §13.4 cross-references. Keep conditions with each rule, including those
// which cannot be inferred from Child-Pugh class (ascites, decompensation).
const rules=[
  [1,'NSAID toàn thân'],
  [2,'Aminoglycosid'],
  [3,'Ức chế men chuyển','Chẹn thụ thể angiotensin','Chẹn alpha-1','Enalaprilat','Valsartan','Losartan'],
  [4,'Benzodiazepin','Midazolam','Diazepam','Lorazepam','Oxazepam'],
  [5,'Opioid','Codein','Morphin','Tramadol','Pethidin','Buprenorphin ngậm dưới lưỡi',
    'Buprenorphin–naloxon','Oxycodon','Hydromorphon','Fentanyl','Alfentanil','Sufentanil','Remifentanil','Methadon'],
  [6,'Propofol','Dexmedetomidin','Midazolam','Ketamin','Etomidat'],
  [7,'Paracetamol'],
  [8,'Propranolol','Nadolol','Carvedilol'],
  [9,'Omeprazol','Esomeprazol','Lansoprazol','Pantoprazol','Rabeprazol'],
  [10,'Apixaban','Dabigatran','Edoxaban','Rivaroxaban'],
  [11,'Enoxaparin','Heparin'],
  [12,'Levetiracetam','Valproat','Carbamazepin','Phenytoin','Phenobarbital','Topiramat',
    'Lamotrigin','Lacosamid','Gabapentin','Pregabalin'],
  [13,'Rocuronium','Cisatracurium','Atracurium','Vecuronium','Succinylcholin'],
  [14,'Esmolol','Clevidipin','Nicardipin','Labetalol','Urapidil','Natri nitroprussid',
    'Hydralazin','Nitroglycerin','Enalaprilat','Verapamil','Diltiazem'],
  [15,'Lorazepam','Oxazepam','Diazepam']
];
for(const [row,...names] of rules)for(const name of names)add(name,20,row);

// A few §12 substances have a kinetic row, but no dose row. Include
// them in the same search, without inferring a regimen or a route.
for(let table=11;table<=16;table++){
  tables[table].forEach(([names],row)=>{
    if(!row)return;
    for(const name of names.split(', '))if(!byId.has(key(name)))
      add(name[0].toUpperCase()+name.slice(1),table,row);
  });
}
export const drugs=[...byId.values()].sort((a,b)=>a.name.localeCompare(b.name,'vi'));
const aliases={
  theophylin:'theophylline theophylin theophyllin',valproat:'acid valproic valproic acid',
  noradrenalin:'norepinephrine',paracetamol:'acetaminophen',ciclosporin:'cyclosporine',
  'piperacilin-tazobactam':'piperacillin tazobactam','natri-nitroprussid':'sodium nitroprusside',
  'acid-tranexamic':'tranexamic acid',cotrimoxazol:'trimethoprim sulfamethoxazole',
  'nsaid-toan-than':'kháng viêm không steroid'
};
const index=drugs.map(drug=>({
  drug,terms:[drug.id,key(aliases[drug.id]),...drug.refs.filter(r=>r.table!==20)
    .flatMap(({table,row})=>tables[table][row][0].split(/, | và /).map(key)
      .filter(term=>term===drug.id||term===drug.id+'-tinh-mach'||term===drug.id+'-uong'))].filter(Boolean)
}));
export function searchDrugs(text){
  const q=key(text);
  if(!q)return drugs;
  // Alternate spellings are searchable, never substituted when resolving a dose.
  return index.filter(({drug,terms})=>terms.some(t=>t.includes(q))||drug.id+'e'===q)
    .sort((a,b)=>Number(b.drug.id===q)-Number(a.drug.id===q)||
      Number(b.drug.id.startsWith(q))-Number(a.drug.id.startsWith(q))).map(x=>x.drug);
}

const intravenous=new Set(('caspofungin micafungin anidulafungin tigecyclin eravacyclin ceftriaxon daptomycin '+
  'ceftazidim-avibactam cefiderocol remdesivir dexmedetomidin midazolam flumazenil lidocain argatroban '+
  'fentanyl alfentanil sufentanil remifentanil propofol etomidat ketamin rocuronium vecuronium cisatracurium '+
  'atracurium succinylcholin sugammadex nafcilin cefoperazon cefoperazon-sulbactam fosfomycin naloxon').split(' '));
const oral=new Set(('rifaximin entecavir lamotrigin risperidon metoprolol carvedilol valsartan atorvastatin '+
  'rosuvastatin apixaban rivaroxaban edoxaban dabigatran clopidogrel prasugrel ticagrelor warfarin bosentan '+
  'omeprazol lansoprazol empagliflozin dapagliflozin linagliptin sitagliptin sirolimus methadon oxazepam '+
  'quetiapin olanzapin topiramat amlodipin nifedipin losartan bisoprolol rabeprazol oseltamivir sildenafil '+
  'fexofenadin domperidon loratadin').split(' '));
// Same route restrictions for the picker and the calculation. Neither
// oral nor IV is inferred merely from a bioavailability measurement.
export function fixedRoute(id){
  if(intravenous.has(id))return 'iv';
  if(oral.has(id))return 'po';
  const refs=byId.get(id)?.refs;
  if(refs?.some(r=>r.table===7)&&refs.every(r=>r.table===7||r.table===20))return 'iv';
  return null;
}
function unsupportedRoute(id,route,ref){
  if(id==='buprenorphin-ngam-duoi-luoi')return 'Bảng chỉ áp dụng cho dạng ngậm dưới lưỡi.';
  if(id==='esketamin-xit-mui')return 'Bảng chỉ áp dụng cho dạng xịt mũi.';
  if(id==='fondaparinux')return 'Không áp dụng bảng này cho đường uống hoặc tĩnh mạch.';
  if(route==='po'&&(intravenous.has(id)||ref.table===7))return 'Số liệu này chỉ dành cho đường tĩnh mạch.';
  if(route==='iv'&&oral.has(id))return 'Không ngoại suy hệ số uống sang đường tĩnh mạch.';
  return '';
}

function rowData({table,row}){return tables[table][row];}
function mainReference(refs,route){
  // IV-specific instructions take precedence over oral and pooled percentages.
  return (route==='iv'&&refs.find(ref=>ref.table===7))||
    refs.find(ref=>ref.table<=6)||refs.find(ref=>ref.table===10)||
    refs.find(ref=>ref.table===8)||refs[0];
}
function percentage(id,cell,route){
  // Whole cells only. Ranges, phase-specific doses, caps, provisional models,
  // off-label-only options and missing values must stay as guidance.
  if(/^\d+%?$/.test(cell))return Number.parseInt(cell,10);
  if(id==='voriconazol'&&/^\d+ \(nhãn\); \d+ \(ngoài nhãn\)$/.test(cell))
    return Number.parseInt(cell,10);
  if(id==='propranolol'){
    const m=cell.match(/^Uống (\d+); tĩnh mạch (\d+)$/);
    if(m)return Number(m[route==='po'?1:2]);
  }
  if(route==='po'&&/^\d+ \(uống\)$/.test(cell))return Number.parseInt(cell,10);
  return null;
}
const noAutomatedDose=new Set([
  // §13.4: avoid or conditional use, when relevant clinical state is unknown.
  'valsartan','losartan','midazolam','diazepam','lorazepam','oxazepam',
  'morphin','pethidin','tramadol','codein','valproat',
  // §4–5: safety concerns or missing information for a label/phase choice.
  'lansoprazol','pantoprazol','labetalol','cloramphenicol','erythromycin'
]);

export function resolveDrug(id,cp,route){
  const drug=byId.get(id);
  const refs=drug?.refs??[];
  const warnings=[];
  let source='',text='',evidence='',pooled=false,activeRef=null;
  const result=(percent=null)=>({percent,text,warnings,blocked:percent===null,source,pooled,evidence,refs,activeRef});
  if(!drug||!['A','B','C'].includes(cp)||!['iv','po'].includes(route)){
    text='Chọn thuốc, nhóm Child-Pugh A/B/C và đường dùng hợp lệ.';
    return result();
  }
  const ref=mainReference(refs,route);
  activeRef=ref??null;
  const table=ref?.table;
  const row=ref?rowData(ref):[];
  pooled=table===6;
  source='Mục '+(sections[table]??'8')+(pooled?' · Số liệu gộp':'');
  const restriction=refs.find(r=>r.table===9);
  let restricted=noAutomatedDose.has(id);
  if(restriction){
    const [,condition]=rowData(restriction);
    warnings.push('Mục 8 · Tránh dùng hoặc chống chỉ định: '+condition+'.');
    if(!['rivaroxaban','edoxaban','bosentan','domperidon'].includes(id)||cp!=='A')restricted=true;
  }
  for(const r of refs){
    if(r.table!==20||r.row===14&&route!=='iv'||r.row===11&&cp==='A')continue;
    const [group,rule,condition]=rowData(r);
    warnings.push('Mục 13.4 · '+group+' ('+condition+'): '+rule);
    if(r.row===10&&cp==='C')restricted=true;
  }
  if(proseDrugs.includes(drug.name)&&id!=='aminoglycosid'){
    source='Mục 8';
    activeRef=null;
    text='Không chỉnh theo gan. Chỉnh theo thận nếu cần.';
    warnings.push('Child-Pugh C hoặc truyền kéo dài: chỉnh theo đáp ứng.');
    return result();
  }
  if(table>=11&&table<=16){
    text='Chỉ có thông số dược động học. Tài liệu không đưa ra hệ số liều riêng cho thuốc này.';
    source='Mục 12.'+(table-10);
    return result();
  }
  if(table===9||table===20){
    text=warnings.shift();
    return result();
  }
  const note=table<=5?row[5]:table<=7?row[3]:'';
  if(note&&note!=='—'&&id!=='tramadol')warnings.push(note);
  if(table<=7)evidence=row[1];
  // The avoidance rule comes before all three tiers in the decision tree.
  // Do not suggest a tier 2 route for a contraindicated treatment.
  if(restricted&&restriction){
    activeRef=restriction;
    source='Mục 8';
    pooled=false;
    text=warnings.shift();
    return result();
  }
  if(table===8||table===10){
    const mismatch=unsupportedRoute(id,route,ref);
    if(mismatch){
      text=mismatch;
      return result();
    }
    text=row[table===8?4:2];
    const param=refs.find(r=>r.table===8);
    if(param){
      const [,fe,path,,guidance]=rowData(param);
      evidence='fe: '+fe+' · '+path;
      if(table!==8)warnings.push('Mục 7 · '+guidance);
      if(['haloperidol','promethazin','loratadin','domperidon'].includes(id))
        warnings.push('Đối chiếu hệ số chiết xuất ở mục 12 trước khi dùng bậc 2.');
    }
    return result();
  }

  if(['morphin','tramadol'].includes(id)||(id==='paracetamol'&&route==='iv'&&cp==='C')||
     (cp==='C'&&['apixaban','dabigatran'].includes(id))){
    activeRef=refs.find(r=>r.table===20);
    source='Mục 13.4';
    pooled=false;
    text=warnings.shift();
    return result();
  }
  const mismatch=unsupportedRoute(id,route,ref);
  const cell=table<=5?row['ABC'.indexOf(cp)+2]:row[2];
  if(mismatch){
    text=mismatch;
    if(id==='buprenorphin-ngam-duoi-luoi'||id==='esketamin-xit-mui')
      warnings.push(row[0]+' · '+(/^\d+$/.test(cell)?cell+'%':cell));
    return result();
  }
  const pct=percentage(id,cell,route);
  if(table<=5){
    text=cell==='—'?'Chưa có dữ liệu cho Child-Pugh '+cp+'.':
      /^\d+$/.test(cell)?cell+'% liều duy trì':
      /^\d/.test(cell)&&!/(%| mg\b)/.test(cell)?'Bảng % liều duy trì: '+cell:cell;
    if(table===2)warnings.push('Không giảm dưới liều nhãn khi không đo được nồng độ thuốc.');
    if(id==='eravacyclin'&&cp==='C'){
      text=cell+'% tổng liều duy trì theo ngày bằng cách giãn khoảng cách từ ngày 2.';
      restricted=true;
    }
    if(id==='voriconazol'&&pct!==null)text=pct+'% liều duy trì theo nhãn';
    if(id==='propranolol'&&pct!==null)text=pct+'% liều duy trì '+(route==='po'?'đường uống':'đường tĩnh mạch');
    if(id==='carvedilol'||id==='warfarin')warnings.push('Tỷ lệ ước tính từ mô hình, chưa có số đo.');
    if(id==='omeprazol'&&cp==='B')warnings.push('Ca 1, mục 10: dùng mức thấp nhất sẵn có (10 mg), ưu tiên thuốc khác nếu được.');
  }else if(pooled){
    text=/^\d+$/.test(cell)?cell+'% liều ước tính':cell==='—'?'Chưa có hệ số.':
      /^\d/.test(cell)?'Bảng % liều ước tính: '+cell:cell;
    warnings.push('Bảng gộp không tách theo Child-Pugh. Chỉ dùng để định hướng khởi đầu, chỉnh tiếp theo đáp ứng.');
    if(cp==='C'&&['olanzapin','methylprednisolon','oseltamivir','sildenafil'].includes(id))restricted=true;
    if(id==='nicardipin'){
      warnings.push('Số đo đường uống chỉ có ở bệnh gan nặng. '+row[1]+'.');
      if(cp!=='C')restricted=true;
    }
    if(id==='cetirizin'&&route==='iv')text=note;
    if(id==='rabeprazol'&&cp==='C')text=note;
    if(id==='verapamil'&&route==='po')text=cell.split('; ')[1]+'%';
    if(id==='labetalol'&&route==='iv')text=cell.split('; ')[1];
  }else{
    text=cell;
    warnings.push('Điều chỉnh theo huyết động. Bảng chỉ định hướng tốc độ khởi đầu và mức thận trọng.');
  }
  if(restricted&&pct!==null){
    warnings.push('Mức trong bảng để đối chiếu: '+text+'.');
    text='Kiểm tra điều kiện áp dụng trước khi sử dụng tỷ lệ trong bảng.';
  }
  return result(restricted?null:pct);
}
