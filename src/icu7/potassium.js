// Bù điện giải và insulin ICU (1), §§1.0, 1.1, 6–7.
// Keep molar conversions distinct from the strengths printed for specific products.
export const salts = {
  kcl: {label:'Kali clorid (KCl)', molar:74.55, ions:1},
  element: {label:'Kali nguyên tố (K)', molar:39.1, ions:1},
  acetate: {label:'Kali acetat', molar:98.1, ions:1},
  citrate: {label:'Kali citrat monohydrat', molar:324.4, ions:3},
  bicarbonate: {label:'Kali bicarbonat', molar:100.1, ions:1, unverified:true},
  gluconate: {label:'Kali gluconat', molar:234.3, ions:1, unverified:true}
};

// Each strength is per volume (mL) for liquids, per unit for solids.
function vial(label,mg,meq,size){
  return {label,mg,meq,size,volume:1,count:'ống',group:'KCl tiêm',salt:'kcl',iv:true};
}
function bag(mg,meq,volume){
  return {label:'KCl '+meq+' mEq/'+(volume===1000?'L':'100 mL'),mg,meq,volume,
    size:volume===100?volume:null,count:volume===100?'túi':null,group:'Dịch truyền',salt:'kcl',iv:true};
}
function tablet(mg,meq,salt='kcl'){
  return {label:(salt==='kcl'?'KCl':'Kali citrat')+' '+mg+' mg · '+meq+' mEq',mg,meq,
    count:'viên',group:'Viên giải phóng kéo dài',salt,oral:true,xr:true};
}

export const products = {
  'k10-10': vial('KCl tiêm 10% · ống 10 mL',100,1.34,10),
  'k10-5': vial('KCl tiêm 10% · ống 5 mL',100,1.34,5),
  k745: vial('KCl tiêm 7,45%',74.5,1),
  k149: vial('KCl tiêm 14,9%',149,2),
  k224: vial('KCl tiêm 22,4%',224,3),
  custom: {...vial('KCl tiêm · tự nhập %'),custom:true},
  bag10: bag(746,10,100),
  bag20: bag(1490,20,100),
  bag40: bag(2980,40,100),
  fluid20: bag(1490,20,1000),
  fluid40: bag(2980,40,1000),
  oral10: {label:'KCl uống 10%',mg:1500,meq:20,volume:15,group:'KCl uống',salt:'kcl',oral:true},
  oral20: {label:'KCl uống 20%',mg:3000,meq:40,volume:15,group:'KCl uống',salt:'kcl',oral:true},
  packet: {label:'Bột KCl 1,5 g · 20 mEq',mg:1500,meq:20,count:'gói',group:'KCl uống',salt:'kcl',oral:true},
  tab600: tablet(600,8),
  tab750: tablet(750,10),
  tab1125: tablet(1125,15),
  tab1500: tablet(1500,20),
  citrate540: tablet(540,5,'citrate'),
  citrate1080: tablet(1080,10,'citrate'),
  acetate: {label:'Kali acetat tiêm',mg:196,meq:2,volume:1,group:'Muối tiêm khác',salt:'acetate'},
  phosphate: {label:'Kali phosphat tiêm',mg:170,meq:4.4,volume:1,group:'Muối tiêm khác',salt:'element',phosphorus:3,meqPerP:1.47}
};

export function unitsFor(mode,product){
  if(mode==='serum')return {mmoll:'mmol/L',mgdl:'mg/dL'};
  if(mode==='mass')return {mg:'mg',g:'g',meq:'mEq',mmol:'mmol'};
  if(mode!=='product'||!Object.hasOwn(products,product))throw Error('Chọn chế phẩm cần quy đổi.');
  const p=products[product];
  if(p.phosphorus)return {phosphorus:'mmol phospho',ml:'mL'};
  return {meq:'mEq',...(p.volume&&{ml:'mL'}),...(p.count&&{count:p.count}),mg:'mg',g:'g'};
}

function positive(value,name,noGrouping=false){
  const text=String(value??'').trim().replace(',','.');
  const num=Number(text);
  if(noGrouping&&typeof value==='string'&&/^0*[1-9]\d*\.\d{3}$/.test(text))
    throw Error('Dễ nhầm đơn vị. Viết 1000 thay cho 1.000 hoặc 1,000. Với số thập phân, thêm 0 ở cuối, ví dụ 1,1250.');
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)||!(num>0&&Number.isFinite(num)))
    throw Error('Nhập '+name+' lớn hơn 0. Dùng dấu phẩy hoặc chấm cho phần thập phân.');
  return num;
}

export function strength(key,percent){
  if(!Object.hasOwn(products,key))throw Error('Chọn chế phẩm cần quy đổi.');
  const p=products[key];
  if(!p.custom)return p;
  const concentration=positive(percent,'nồng độ KCl');
  if(concentration>100)throw Error('Kiểm tra lại nồng độ KCl theo % (g/100 mL).');
  const mg=concentration*10;
  // Preserve the documented label ratios at the four listed strengths.
  const known=Object.values(products).find(item=>item.count==='ống'&&item.mg===mg);
  return {...p,mg,meq:known?.meq??mg/salts.kcl.molar,byMolar:!known};
}

function checked(result){
  if(Object.values(result).some(x=>typeof x==='number'&&(!Number.isFinite(x)||x<=0)))
    throw Error('Kiểm tra lại số liệu và đơn vị.');
  return result;
}

export function convertPotassium({mode,unit,amount,salt,product,percent,size}){
  if(!Object.hasOwn(unitsFor(mode,product),unit))throw Error('Đơn vị không phù hợp với lựa chọn hiện tại.');
  const value=positive(amount,'giá trị',unit==='mg'||unit==='ml');
  if(mode==='serum'){
    const mmoll=unit==='mmoll'?value:value/3.91;
    return checked({mmoll,mgdl:unit==='mgdl'?value:mmoll*3.91});
  }
  if(mode==='mass'){
    if(!Object.hasOwn(salts,salt))throw Error('Chọn dạng kali cần quy đổi.');
    const {ions,molar}=salts[salt];
    const mg=unit==='mg'?value:unit==='g'?value*1000:value*molar/ions;
    const meq=unit==='meq'||unit==='mmol'?value:mg*ions/molar;
    return checked({meq,mg,elementMg:salt==='element'?mg:meq*salts.element.molar});
  }

  const p=strength(product,percent);
  if(p.phosphorus){
    // §6 gives 1.47 mEq/mmol P and §1.0 gives 4.4 mEq/mL. Do not mix rounded factors.
    const ml=unit==='ml'?value:value/p.phosphorus;
    const phosphorus=unit==='phosphorus'?value:value*p.phosphorus;
    const meq=unit==='phosphorus'?value*p.meqPerP:value*p.meq;
    return checked({meq,phosphorus,ml,elementMg:ml*p.mg});
  }

  let volumePerUnit=p.size;
  if(p.count==='ống'&&!volumePerUnit&&(unit==='count'||String(size??'').trim()))
    volumePerUnit=positive(size,'thể tích mỗi ống',true);
  const mlInput=unit==='ml'?value:unit==='count'&&p.volume?value*volumePerUnit:undefined;
  const mgInput=unit==='mg'?value:unit==='g'?value*1000:undefined;
  const meq=unit==='meq'?value:mgInput!==undefined?mgInput/p.mg*p.meq:
    mlInput===undefined?value*p.meq:mlInput/p.volume*p.meq;
  const ml=p.volume?(mlInput??meq/p.meq*p.volume):undefined;
  const count=unit==='count'?value:volumePerUnit?ml/volumePerUnit:!p.volume?meq/p.meq:undefined;
  const mg=mgInput??meq/p.meq*p.mg;
  return checked({meq,mg,ml,count,elementMg:meq*salts.element.molar,canUse:!!p.iv&&meq<=200});
}
