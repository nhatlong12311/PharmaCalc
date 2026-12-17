import {heading} from './titles.js';

// Whole labels, cells and sentences only. Never expand ambiguous abbreviations
// (e.g. "IV" or "NO") or replace a phrase inside a longer instruction.
const terms=new Map(Object.entries({
  'name and pronunciation':'Tên và cách phát âm',
  'table of contents':'Mục lục',
  'appendix':'Phụ lục',
  'index':'Chỉ mục',
  'abbreviations':'Chữ viết tắt',
  'selected references':'Tài liệu tham khảo chọn lọc',
  'see also':'Xem thêm',
  'note':'Lưu ý',
  'comments':'Ghi chú',
  'age':'Tuổi',
  'weight':'Cân nặng',
  'body weight':'Cân nặng',
  'body surface area':'Diện tích bề mặt cơ thể',
  'indication':'Chỉ định',
  'concentration':'Nồng độ',
  'dosage form':'Dạng bào chế',
  'recommended dose':'Liều khuyến cáo',
  'initial dose':'Liều khởi đầu',
  'loading dose':'Liều nạp',
  'maintenance dose':'Liều duy trì',
  'maximum dose':'Liều tối đa',
  'maximum daily dose':'Liều tối đa trong ngày',
  'total daily dose':'Tổng liều trong ngày',
  'duration of therapy':'Thời gian điều trị',
  'dosing interval':'Khoảng cách giữa các liều',
  'frequency':'Tần suất',
  'once daily':'Một lần mỗi ngày',
  'twice daily':'Hai lần mỗi ngày',
  'three times daily':'Ba lần mỗi ngày',
  'four times daily':'Bốn lần mỗi ngày',
  'every other day':'Cách ngày',
  'once weekly':'Một lần mỗi tuần',
  'as needed':'Khi cần',
  'at bedtime':'Trước khi đi ngủ',
  'with food':'Cùng thức ăn',
  'take with food':'Dùng cùng thức ăn',
  'the drug should be taken with food':'Nên dùng thuốc cùng thức ăn',
  'do not administer as a rapid iv bolus':'Không tiêm tĩnh mạch nhanh',
  'pregnancy and lactation':'Mang thai và cho con bú',
  "there are no dosage adjustments provided in the manufacturer's labeling":'Nhãn của nhà sản xuất không nêu cách điều chỉnh liều',
  'with or without food':'Cùng hoặc không cùng thức ăn',
  'on an empty stomach':'Khi bụng đói',

  'route':'Đường dùng',
  'route of administration':'Đường dùng',
  'oral':'Đường uống',
  'sublingual':'Đặt dưới lưỡi',
  'intravenous':'Đường tĩnh mạch',
  'intravenous injection':'Tiêm tĩnh mạch',
  'intravenous infusion':'Truyền tĩnh mạch',
  'intermittent infusion':'Truyền ngắt quãng',
  'continuous infusion':'Truyền liên tục',
  'infusion rate':'Tốc độ truyền',
  'intramuscular':'Tiêm bắp',
  'subcutaneous':'Tiêm dưới da',
  'inhalation':'Đường hít',
  'intranasal':'Đường mũi',
  'topical':'Dùng tại chỗ',
  'transdermal':'Qua da',
  'ophthalmic':'Dùng cho mắt',
  'otic':'Dùng cho tai',
  'rectal':'Đường trực tràng',
  'vaginal':'Đường âm đạo',

  'adult':'Người lớn',
  'adults':'Người lớn',
  'older adults':'Người cao tuổi',
  'older adult':'Người cao tuổi',
  'elderly patients':'Người bệnh cao tuổi',
  'geriatric patients':'Người bệnh cao tuổi',
  'children':'Trẻ em',
  'pregnancy':'Thai kỳ',
  'breastfeeding':'Cho con bú',
  'renal function':'Chức năng thận',
  'hepatic function':'Chức năng gan',
  'serum creatinine':'Creatinin huyết thanh',
  'creatinine clearance':'Độ thanh thải creatinin',
  'hemodialysis':'Thẩm tách máu',
  'peritoneal dialysis':'Thẩm phân phúc mạc',
  'continuous renal replacement therapy':'Liệu pháp thay thế thận liên tục',

  'use with caution':'Thận trọng khi dùng',
  'avoid use':'Tránh dùng',
  'do not use':'Không dùng',
  'do not crush':'Không nghiền',
  'do not crush or chew':'Không nghiền hoặc nhai',
  'do not administer':'Không dùng thuốc',
  'do not exceed the recommended dose':'Không vượt quá liều khuyến cáo',
  'contraindicated':'Chống chỉ định',
  'use is contraindicated':'Chống chỉ định sử dụng',
  'not recommended':'Không khuyến cáo',
  'use is not recommended':'Không khuyến cáo sử dụng',
  'not applicable':'Không áp dụng',
  'not available':'Không có thông tin',
  'no data available':'Chưa có dữ liệu',
  'no known contraindications':'Chưa ghi nhận chống chỉ định nào',
  'no known drug interactions':'Chưa ghi nhận tương tác thuốc nào'
}));

for(const [organ,vi] of [['renal','thận'],['kidney','thận'],['hepatic','gan']]){
  for(const [severity,level] of [['',''],['mild ',' nhẹ'],['moderate ',' vừa'],['severe ',' nặng']]){
    terms.set(severity+organ+' impairment','Suy '+vi+level);
  }
}
for(const noun of ['dose','dosage']){
  terms.set(noun+' adjustment','Điều chỉnh liều');
  for(const verb of ['necessary','required','needed']){
    terms.set(noun+' adjustment is '+verb,'Cần điều chỉnh liều');
    terms.set('no '+noun+' adjustment is '+verb,'Không cần điều chỉnh liều');
    terms.set('no '+noun+' adjustment '+verb,'Không cần điều chỉnh liều');
  }
}

export function clinicalTerm(text){
  if(!text||text.length>128||/[\t\r\n]/.test(text))return;
  const suffix=/[.:]$/.test(text)?text.slice(-1):'';
  const term=suffix?text.slice(0,-1):text;
  if(!/^[a-z]/i.test(term)||!/[a-z)]$/i.test(term))return;
  const vi=terms.get(term.toLowerCase())||heading(term);
  if(vi!==term)return vi+suffix;
}
