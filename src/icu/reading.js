import {locale} from '../i18n/locale.js';
// Compare with the very same locale and precision used to render the result.
// toFixed can round decimal ties differently from Intl.NumberFormat.
export const nvi=(n,digits=1)=>n.toLocaleString(locale(),{maximumFractionDigits:digits,useGrouping:false});
export function reading([,value,,d=1,bounds]){
  if(typeof value!=='number')return value;
  const text=nvi(value,d);
  if(bounds){
    const [low,high]=bounds;
    if(value<low && text===nvi(low,d))return '<'+text;
    if(value>high && text===nvi(high,d))return '>'+text;
  }
  if(value!==0 && Math.abs(value)<0.5*10**(-d))return value.toPrecision(3).replace('.',locale()==='en-US'?'.':',');
  return text;
}
