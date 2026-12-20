import {num,pick,n} from './shared.js';

// The three label pairs are discrete. Do not fit a curve or round to a pair.
const pairs=new Map([[0.5,20],[1.2,30],[2.2,40]]);
const monitoring='Theo dõi huyết áp và mạch sát ít nhất 30–60 phút sau khi ngừng truyền, rồi trong nhiều giờ. Với viên nang, theo dõi sau 1–2 giờ và ở giờ thứ 8.';
const noStep='B5 là quy trình đề xuất. Nhãn không có lịch giảm truyền. Bước 2,5 mg/giờ là bước tăng, chưa có bước giảm được xác nhận.';
export default {
  id:'nicardipine',title:'Nicardipin truyền sang uống',section:'B2',
  fields:[
    num('rate','Tốc độ truyền','mg/giờ',{max:15}),
    pick('product','Thuốc uống',{
      ir:'Nicardipin giải phóng tức thì',er:'Nicardipin giải phóng kéo dài',other:'Thuốc hạ áp khác'
    }),
    pick('risk','Chức năng gan và thận',{usual:'Không suy gan nặng, không suy thận',liver:'Suy gan nặng',kidney:'Suy thận',both:'Cả hai hoặc chưa rõ'}),
  ],
  sample:{rate:1.2,product:'ir',risk:'usual'},
  sampleNote:'Dòng 2 bảng B2. Giả định không suy gan nặng và không suy thận.',
  formulas:['Đối chiếu bảng B2 cho viên nang phóng thích tức thì mỗi 8 giờ. Ba mức truyền 0,5 · 1,2 · 2,2 mg/giờ tương ứng 20 · 30 · 40 mg mỗi lần.',
    'Tỷ lệ = tổng mg truyền trong 24 giờ / tổng mg uống trong 24 giờ × 100%. Tỷ lệ thay đổi theo liều, không nội suy.'],
  notes:['B1 ghi thời điểm cho liều đầu của viên nang ngày 3 lần là 1 giờ trước ngừng truyền. Với thuốc hạ áp uống khác, B1 ghi khi ngừng truyền.',
    noStep,'Đối chiếu tình trạng huyết động, khả năng dùng đường tiêu hóa, chỉ định, chức năng gan thận và tương tác theo B5–B7. Chưa có dữ liệu mở nang qua ống thông.'],
  compute({rate,product,risk}){
    if(product==='other')throw Error('Không có công thức đổi sang thuốc hạ áp khác. Xem B1 về thời điểm dùng và B4–B6 về từng thuốc, bệnh cảnh.');
    if(product==='er')throw Error('Bảng B2 không áp dụng cho viên phóng thích kéo dài. Kiểm tra thông tin sản phẩm tại cơ sở.');
    if(rate>2.2)throw Error('Trên 2,2 mg/giờ, nhãn không có liều uống tương đương. Không ngoại suy sang thuốc khác hoặc tự đặt bước giảm truyền.');
    if(!pairs.has(rate))throw Error('Không có mức này ở bảng B2. Chỉ đối chiếu đúng 0,5, 1,2 hoặc 2,2 mg/giờ. Không nội suy hoặc làm tròn.');
    if(risk!=='usual')throw Error('B7 nêu lưu ý riêng khi suy gan nặng hoặc suy thận. Không tự quy đổi theo B2. Kiểm tra B7 và nhãn tại cơ sở.');
    const oral=pairs.get(rate);
    const iv=rate*24;
    return {rows:[['Viên nang tức thì theo B2',oral,'mg mỗi 8 giờ'],['Truyền trong 24 giờ',iv,'mg'],['Uống trong 24 giờ',oral*3,'mg'],['Tỷ lệ truyền/uống',iv/(oral*3)*100,'%',0]],
      steps:['Bảng B2 · '+n(rate)+' mg/giờ ↔ '+oral+' mg mỗi 8 giờ',
        '('+n(rate)+' × 24) / ('+oral+' × 3) × 100 = '+n(iv/(oral*3)*100)+'%'],
      warnings:['Đây là cặp liều tương đương trên nhãn, không xác định khi nào đủ điều kiện chuyển. B1 ghi liều uống đầu 1 giờ trước khi ngừng truyền.',monitoring,noStep]};
  }
};
