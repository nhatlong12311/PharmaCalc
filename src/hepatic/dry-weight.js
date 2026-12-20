// Part A6 and case E1. The percentages apply to the same measured weight.
// Reuse the app's Cockcroft–Gault coefficients, adult input limits and units.
import {evaluate} from '../icu/core.js';
import {cgLimits,cockcroftGault} from '../icu/renal.js';

export const dryExample=Object.freeze({
  age:'60',sex:'M',unit:'mg',scr:'1,1',basis:'actual',weight:'62',ascites:'moderate',edema:'no'
});

const ascitesLoss={none:0,mild:5,moderate:10,severe:15};
const actual=p=>p.basis==='actual';
export const dryFields=[
  {key:'age',label:'Tuổi',integer:true,min:18,max:120},
  {key:'sex',label:'Giới tính',choices:{M:'Nam',F:'Nữ'}},
  {key:'unit',label:'Đơn vị creatinin',choices:{mg:'mg/dL',si:'µmol/L'}},
  {key:'scr',label:'Creatinin máu',unit:'mg/dL',show:p=>p.unit==='mg',...cgLimits.mg},
  {key:'scr',label:'Creatinin máu',unit:'µmol/L',show:p=>p.unit==='si',...cgLimits.si,noGrouping:true,groupingMax:cgLimits.si.max},
  {key:'basis',label:'Loại cân nặng',choices:{dry:'Cân khô',actual:'Cân thực'}},
  {key:'weight',label:'Cân nặng',unit:'kg',min:10,max:300},
  {key:'ascites',label:'Mức độ báng',show:actual,
    choices:{none:'Không',mild:'Nhẹ (−5%)',moderate:'Vừa (−10%)',severe:'Nặng (−15%)'}},
  {key:'edema',label:'Phù hai chân tới gối',show:actual,choices:{no:'Không',yes:'Có (−5%)'}}
];

const calculator={
  fields:dryFields,
  compute(p){
    const percent=actual(p)?ascitesLoss[p.ascites]+(p.edema==='yes'?5:0):0;
    const weight=p.weight*(1-percent/100);
    if(weight<10)throw Error('Cân khô dưới 10 kg, ngoài phạm vi công cụ CrCl.');
    const {value:crcl,k}=cockcroftGault({...p,weight,si:p.unit==='si'});
    return {crcl,weight,percent,k,rows:[['Cân khô',weight,'kg'],['CrCl',crcl,'mL/phút']]};
  }
};

export function dryClearance(values){
  const {crcl,weight,percent,k}=evaluate(calculator,values);
  return {crcl,weight,percent,k};
}

// An unfinished edit must never supply the previous estimate to a dose.
export function assessRenal(values){
  if(!values)return null;
  if(dryFields.some(f=>(!f.show||f.show(values))&&!String(values[f.key]??'').trim()))return {};
  try{return dryClearance(values)}
  catch(error){return {error:error.message}}
}

// A change of units or weight basis invalidates the previous measurement.
export function updateDry(values,key,value){
  const next={...values,[key]:value};
  if(key==='unit'&&values.unit!==value)delete next.scr;
  if(key==='basis'&&values.basis!==value){
    delete next.weight;
    delete next.ascites;
    delete next.edema;
  }
  return next;
}
