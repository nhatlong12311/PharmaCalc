// A scenario has a single routable ID even when several formulas use it.
// Preserve the existing CRRT URL, history, pins and patient form.
const data=[
  ['sp-general','Công thức chung','AUC, Css và liều truyền liên tục',1],
  ['crrt','Lọc máu liên tục','CRRT · CVVH, CVVHD, CVVHDF',4],
  ['sp-ihd','Lọc máu ngắt quãng','IHD, PIRRT và SLED',5],
  ['sp-tpe','Thay huyết tương','TPE · Thể tích và liều bổ sung',6],
  ['sp-ads','Lọc hấp phụ','Thanh thải qua cột và lượng hấp phụ',7],
  ['sp-ecmo','ECMO','Hấp phụ, amikacin và argatroban',8],
  ['sp-arc','Tăng thanh thải thận','ARC, ARCTIC và CrCl niệu',9],
  ['sp-weight','Béo phì','BMI, cân lý tưởng, cân hiệu chỉnh',10],
  ['sp-albumin','Giảm albumin máu','Phần tự do, phenytoin, calci',11],
  ['sp-burn','Bỏng nặng','Bù dịch và thanh thải kháng sinh',12],
  ['sp-sepsis','Sốc nhiễm khuẩn','Hồi sức dịch, liều nạp và tốc độ bơm',13],
  ['sp-ttm','Kiểm soát thân nhiệt','Hạ thân nhiệt và làm ấm',14],
  ['sp-older','Người cao tuổi suy yếu','Thận, an thần và chống đông',15],
  ['sp-preg','Thai kỳ và sau sinh','Magnesi sulfat và thuốc qua sữa',16],
  ['sp-heart','Sốc tim và suy tim','Cung lượng thấp, CPO, VIS, milrinon',17],
  ['sp-graft','Ghép tạng và suy giảm miễn dịch','Tương tác, chuyển đường dùng, CMV',18],
  ['sp-neuro','Hồi sức thần kinh','Chống co giật và đảo ngược chống đông',19],
  ['sp-heme','Hồi sức huyết học','Sốt giảm bạch cầu hạt, MASCC và CRS',20]
];
export const scenes=data.map(([id,title,hint,chapter])=>({
  id,title,hint,chapter,part:chapter===1?'D':chapter<9?'A':chapter<15?'B':'C',
  section:String(chapter),keywords:hint,special:true
}));
export const directory={id:'special',title:'Chỉnh liều ICU đặc biệt',section:'0–25',
  keywords:'tình huống đặc biệt theo bệnh cảnh kỹ thuật ngoài cơ thể tổng hợp phối hợp',special:true};
export const specialItems=[directory,...scenes.filter(s=>s.id!=='crrt')];
export const partNames={A:'Ngoài cơ thể',B:'Bệnh cảnh',C:'Người bệnh',D:'Tổng hợp'};
export const byChapter=chapter=>scenes.find(s=>s.chapter===Number(chapter));
