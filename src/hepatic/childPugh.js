import {evaluate} from '../icu/core.js';
import {childPugh,childPughGroup} from '../icu/scores/child-pugh.js';

// §A1 of chinh-lieu-suy-gan-icu-ban-tong-hop.docx. Only the scoring
// criteria are shared here. The current hepatic coefficient tables stay separate.
export const child=[
  [
    "Thông số",
    "1 điểm",
    "2 điểm",
    "3 điểm"
  ],
  [
    "Bilirubin toàn phần (mg/dL)",
    "<2",
    "2–3",
    ">3"
  ],
  [
    "Albumin (g/dL)",
    ">3,5",
    "2,8–3,5",
    "<2,8"
  ],
  [
    "INR",
    "<1,7",
    "1,7–2,3",
    ">2,3"
  ],
  [
    "Báng",
    "Không",
    "Nhẹ, kiểm soát bằng lợi tiểu",
    "Vừa đến căng, kháng lợi tiểu"
  ],
  [
    "Bệnh não gan",
    "Không",
    "Độ 1–2",
    "Độ 3–4"
  ]
];

export function positiveNumber(value,field){
  const text=String(value??'').trim().replace(',','.');
  const n=Number(text);
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)||!Number.isFinite(n)||n<=0)
    throw Error('Nhập '+field+' lớn hơn 0 và kiểm tra đơn vị.');
  return n;
}

// A unit check, not a model coefficient. Values such as 26 g/L must not
// silently be treated as 26 g/dL when scoring A1 or running part C.
export function albuminValue(value){
  const a=positiveNumber(value,'albumin');
  if(a>=10)throw Error('Kiểm tra đơn vị albumin. Nhập g/dL, ví dụ 2,6 g/dL nếu phiếu ghi 26 g/L.');
  return a;
}

export function scorePoints(values){
  const {rows,details}=evaluate(childPugh,values);
  const score=rows[0][1];
  return {score,group:childPughGroup(score),points:details.map(row=>row[1])};
}

export function scoreCase(p){
  const b=positiveNumber(p.bilirubin,'bilirubin');
  const a=albuminValue(p.albumin);
  const i=positiveNumber(p.inr,'INR');
  const points={bilirubin:b<2?1:b<=3?2:3,albumin:a>3.5?1:a>=2.8?2:3,
    inr:i<1.7?1:i<=2.3?2:3,ascites:p.ascites,encephalopathy:p.encephalopathy};
  return {...scorePoints(points),albumin:p.albumin,labs:{...p}};
}

export const criteria=childPugh.fields.map(({key},i)=>({
  key,label:child[i+1][0],levels:child[i+1].slice(1)
}));

// An unfinished edit has no class. The same code runs when the sheet
// changes and when a dose is submitted.
export function assessChild(sheet){
  if(!sheet)return null;
  const {method,values}=sheet;
  const count=criteria.filter(({key})=>String(values?.[key]??'').trim()!=='').length;
  if(count<5)return {count};
  try{
    if(method!=='labs'&&method!=='points')throw Error('Chọn cách tính điểm.');
    return {count,...(method==='labs'?scoreCase(values):scorePoints(values))};
  }catch(err){return {count,error:err.message}}
}

export function previousChild(previous){
  if(!previous?.r||previous.hasExample||!previous.p)return null;
  const sheet={method:'points',values:Object.fromEntries(criteria.map(({key})=>[key,previous.p[key]]))};
  const {score,group}=assessChild(sheet);
  if(!group||score!==previous.r.rows?.[0]?.[1]||'Child-Pugh '+group!==previous.r.rows?.[1]?.[1])return null;
  return {...sheet,fromICU:true};
}
