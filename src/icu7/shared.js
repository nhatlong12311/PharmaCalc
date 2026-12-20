// Match ICU field validation and the Vietnamese decimal notation used in both books.
const formatters=new Map();
export function n(value,places=3){
  if(!Number.isFinite(value))throw Error('Không thể tính. Kiểm tra lại số liệu và đơn vị.');
  if(!formatters.has(places))formatters.set(places,new Intl.NumberFormat('vi-VN',{maximumFractionDigits:places,useGrouping:false}));
  const formatted=formatters.get(places).format(value);
  if(value!==0&&Number(formatted.replace(',','.'))===0)
    return value.toExponential(2).replace('.',',');
  return formatted;
}
export function num(key,label,unit,extras={}){return {key,label,unit,...extras}}
export function pick(key,label,choices,extras={}){return {key,label,choices,...extras}}
