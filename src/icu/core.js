// Each calculator describes its input units, visibility and validation at the field.
export function initialValues(calc) {
  return Object.fromEntries(calc.fields.filter(f=>f.initial!=null).map(f=>[f.key,f.choices?String(f.initial):f.initial]));
}
export function visibleFields(calc, p) {
  return calc.fields.filter(f=>!f.show||f.show(p));
}
const format=n=>String(n).replace('.',',');
export function evaluate(calc, raw={}) {
  const source={...initialValues(calc), ...raw}, parsed={};
  for(const f of visibleFields(calc,source)) {
    const input=String(source[f.key]??'').trim();
    const suffix=f.unit?' '+f.unit:'';
    if(!input) {
      if(!f.optional)throw Error((f.choices?'Vui lòng chọn ':'Vui lòng nhập ')+f.label+'.');
      continue;
    }
    if(f.choices){
      if(!Object.prototype.hasOwnProperty.call(f.choices,input)) throw Error('Kiểm tra lựa chọn '+f.label+'.');
      parsed[f.key]=input;
      continue;
    }
    // Reject ambiguous pasted values like "1.000" before converting them to 1.
    if(f.noGrouping&&/^0*[1-9]\d*[.,]\d{3}$/.test(input))
      throw Error(f.label+' có thể bị nhầm đơn vị. Nhập 1000 thay cho 1.000 hoặc 1,000'+suffix+'.');
    const n=Number(input.replace(',','.'));
    if(!/^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(input)||!Number.isFinite(n))throw Error(f.label+' phải là số. Không dùng dấu phân cách hàng nghìn.');
    if(f.integer && !Number.isSafeInteger(n))throw Error(f.label+' phải là số nguyên.');
    if(f.min==null && n<=0)throw Error(f.label+' phải lớn hơn 0'+suffix+'.');
    if(f.min!=null && n<f.min)throw Error(f.label+' phải từ '+format(f.min)+suffix+' trở lên.');
    if(f.max!=null && n>f.max)throw Error(f.label+' không được vượt quá '+format(f.max)+suffix+'.');
    parsed[f.key]=n;
  }
  const result=calc.compute(parsed);
  if(!result?.rows?.length || [...result.rows,...(result.details??[]),...(result.comparison??[])].some(([,v])=>!(typeof v==='string' && v.trim()) && !Number.isFinite(v)))
    throw Error('Không thể tính với dữ liệu này. Hãy kiểm tra đơn vị và các giá trị đã nhập.');
  return {warnings:[],...result};
}
