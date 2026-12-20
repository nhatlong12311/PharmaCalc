// Only public numeric course identifiers are allowed in location.hash.
const labels={lesson:'bai',topic:'chuyen-de',round:'ho-so-k',study:'y-van',chapter:'accp',check:'cuoi-ngay'};
const sizes={lesson:84,topic:33,round:21,study:5,chapter:20,check:1};
export const academyPath='icu/hoc-icu';
export function academyPage(path){
  if(path===academyPath)return {};
  for(const [kind,label] of Object.entries(labels)){
    const prefix=academyPath+'/'+label+'-';
    if(!path.startsWith(prefix))continue;
    const value=path.slice(prefix.length);
    if(/^\d{2}$/.test(value)&&Number(value)>=1&&Number(value)<=sizes[kind])return {kind,id:Number(value)};
  }
  return null;
}
export function studyHash(kind,id){
  if(!Object.hasOwn(labels,kind)||!Number.isInteger(id)||id<1||id>sizes[kind])return '#'+academyPath;
  return '#'+academyPath+'/'+labels[kind]+'-'+String(id).padStart(2,'0');
}
export const handbooks={
  8:['Chọn liều nạp và liều duy trì','#icu'],
  9:['Cách lấy mẫu và đọc TDM','#icu/so-tay/tdm'],
  10:['Tra CL và tính liều khi CRRT','#icu/so-tay/crrt'],
  23:['Chỉnh liều khi suy gan','#icu/so-tay/suy-gan'],
  33:['Theo dõi nồng độ thuốc','#icu/so-tay/tdm']
};
