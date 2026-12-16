// Vietnamese navigation labels are separate from the original text and search terms.
const labels=new Map(Object.entries({
  'pharmacologic category':'Nhóm dược lý',
  'therapeutic category':'Nhóm điều trị',
  'drug class':'Nhóm thuốc',
  'boxed warning':'Cảnh báo đóng khung',
  'us boxed warning':'Cảnh báo đóng khung tại Mỹ',
  'use labeled indications':'Chỉ định theo nhãn',
  'use off label':'Sử dụng ngoài nhãn',
  'indications':'Chỉ định',
  'dosing':'Liều dùng',
  'administration':'Cách dùng',
  'contraindications':'Chống chỉ định',
  'warnings':'Cảnh báo',
  'warnings precautions':'Cảnh báo và thận trọng',
  'adverse reactions':'Phản ứng bất lợi',
  'drug interactions':'Tương tác thuốc',
  'food interactions':'Tương tác với thức ăn',
  'monitoring parameters':'Chỉ số cần theo dõi',
  'pregnancy considerations':'Lưu ý khi mang thai',
  'breastfeeding considerations':'Lưu ý khi cho con bú',
  'pharmacokinetics':'Dược động học',
  'mechanism of action':'Cơ chế tác dụng',
  'storage stability':'Bảo quản và độ ổn định',
  'reconstitution':'Hoàn nguyên',
  'index terms':'Từ khóa',
  'use':'Chỉ định và công dụng',
  'reproductive considerations':'Lưu ý về sinh sản',
  'preparation for administration':'Chuẩn bị trước khi dùng',
  'pharmacodynamics kinetics':'Dược lực học và dược động học',
  'renal impairment adult':'Liều ở người lớn suy thận',
  'hepatic impairment adult':'Liều ở người lớn suy gan',
  'obesity adult':'Liều ở người lớn béo phì',
  'dosage forms us':'Dạng bào chế tại Mỹ',
  'dosage forms canada':'Dạng bào chế tại Canada',
  'additional information':'Thông tin bổ sung',
  'additional appendix':'Phụ lục bổ sung',
  'reference range':'Khoảng tham chiếu',
  'dietary considerations':'Lưu ý về chế độ ăn',
  'hazardous drugs':'Thuốc nguy hại',
  'extemporaneous preparations':'Pha chế theo đơn',
  'controlled substance':'Thuốc kiểm soát đặc biệt',
  'medication guide':'Hướng dẫn dùng thuốc',
  'product availability':'Tình trạng lưu hành',
  'references':'Tài liệu tham khảo',
  'pharmacological category':'Nhóm dược lý',
  'pronunciation':'Cách phát âm',
  'brand name':'Biệt dược',
  'brand names':'Biệt dược',
  'trade names':'Tên thương mại',
  'synonyms':'Tên khác',
  'drug name':'Tên thuốc',
  'generic name':'Tên hoạt chất',
  'generic drug name':'Tên hoạt chất',
  'black box warning':'Cảnh báo đóng khung',
  'alert':'Lưu ý an toàn',
  'medication safety issues':'Các vấn đề an toàn khi dùng thuốc',
  'use off label adult':'Sử dụng ngoài nhãn ở người lớn',
  'off label uses':'Sử dụng ngoài nhãn',
  'dose':'Liều dùng',
  'dosage':'Liều dùng',
  'dosing adjusted for toxicity':'Điều chỉnh liều khi có độc tính',
  'dosing obesity':'Liều ở người béo phì',
  'dosage and administration':'Liều dùng và cách dùng',
  'warnings and precautions':'Cảnh báo và thận trọng',
  'precautions':'Thận trọng',
  'metabolism transport effects':'Ảnh hưởng đến chuyển hóa và vận chuyển thuốc',
  'test interactions':'Ảnh hưởng đến xét nghiệm',
  'lactation considerations':'Lưu ý khi cho con bú',
  'pharmacodynamics':'Dược lực học',
  'pharmacokinetics additional considerations':'Lưu ý bổ sung về dược động học',
  'dosage forms':'Dạng bào chế',
  'storage':'Bảo quản',
  'patient education':'Hướng dẫn người bệnh',
  'patient counseling information':'Thông tin tư vấn cho người bệnh',
  'pricing us':'Giá thuốc tại Mỹ',
  'compatibility':'Tính tương hợp',
  'iv compatibility':'Tương hợp khi dùng đường tĩnh mạch'
}));

for(const [country,vi] of [['us','Mỹ'],['canada','Canada'],['canadian','Canada']]){
  for(const term of ['brand name','brand names']){
    labels.set(country+' '+term,'Biệt dược tại '+vi);
    labels.set(term+' '+country,'Biệt dược tại '+vi);
  }
}
const populations={adult:'người lớn','older adult':'người cao tuổi',geriatric:'người cao tuổi',
  pediatric:'trẻ em',neonatal:'trẻ sơ sinh'};
const adjustments={'renal impairment':'suy thận','kidney impairment':'suy thận','hepatic impairment':'suy gan'};
for(const [group,population] of Object.entries(populations)){
  labels.set('administration '+group,'Cách dùng cho '+population);
  labels.set('dosing '+group,'Liều dùng cho '+population);
  for(const [term,condition] of Object.entries(adjustments)){
    const label='Liều ở '+population+' '+condition;
    labels.set('dosing '+term+' '+group,label);
    labels.set('dosing '+group+' '+term,label);
  }
}
for(const [term,condition] of Object.entries(adjustments))labels.set('dosing '+term,'Liều khi '+condition);

export function heading(title) {
  const key=title.toLowerCase().replace(/u\.s\./g,'us').replace(/[().:/\s–—-]+/g,' ').trim();
  return labels.get(key)||title;
}

export function headingIndex(title){
  const label=heading(title);
  return label===title?title:label+'\n'+title;
}

// Imported material without a declared language inherits the Vietnamese interface.
export function sourceLabel(language){
  if(!language)return '';
  if(/^en(-|$)/i.test(language))return 'Nguồn tiếng Anh';
  if(/^vi(-|$)/i.test(language))return 'Nguồn tiếng Việt';
  return '';
}
