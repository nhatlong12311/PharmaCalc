// The order keeps the most frequently used chapters at the top of the guide.
// Section keys point to the source texts already packaged with the calculators.
import {filterGuide} from './guide-filters.js';
import {hepaticGuide} from './guide-hepatic.js';
import {physiologyGuide} from './guide-physiology.js';
import {populationGuide} from './guide-populations.js';

const icu='Sổ tay chỉnh liều thuốc ở ICU theo tình huống đặc biệt (bản gộp)';
const common={
  id:'common',title:'Trước khi chỉnh liều',
  subtitle:'Bảy bước từ nhận diện tình huống đến đánh giá lại',
  keywords:'liều nạp duy trì Vd CL khoảng liều đường truyền TDM bước chung',
  sections:[
    ['Xác định điều gì vừa thay đổi','Bắt đầu từ giai đoạn bệnh và thời điểm dùng thuốc. Một người đang được bù dịch vì sốc có thể phân bố thuốc rất khác khi đã ổn định và bắt đầu rút dịch. Nếu có lọc máu, ghi phương thức, giờ máy thực chạy và thời điểm đổi màng hoặc cột.'],
    ['Chọn dữ liệu có ý nghĩa','Đặt cân nặng hiện tại cạnh cân trước bệnh, chiều cao và mức phù. Xem diễn biến creatinin, nước tiểu, albumin, hematocrit, đường dùng và thuốc phối hợp. Khi nghi thận thải thuốc nhanh hoặc khối cơ thấp, một giá trị creatinin đơn lẻ dễ gây nhầm.'],
    ['Tách riêng quyết định về liều nạp','Liều nạp giúp sớm đạt nồng độ cần thiết và phụ thuộc nhiều vào thể tích phân bố (Vd). Thuốc tan trong nước có thể phân bố vào lượng dịch tăng thêm sau hồi sức. Suy thận hoặc lọc máu đơn độc chưa đủ để giảm liều nạp. Kiểm tra ngoại lệ như digoxin, hoặc lidocain và propofol ở người cao tuổi hay sốc tim.'],
    ['Xác định các đường thải thuốc','Liều duy trì phụ thuộc vào độ thanh thải (CL). Xét lần lượt phần do thận còn lại, các đường ngoài thận và phần do quả lọc hay cột hấp phụ. Với thuốc gan chiết xuất mạnh, cung lượng tim thấp cũng có thể làm giảm thanh thải.'],
    ['Chọn cách đưa thuốc','Giảm lượng mỗi lần và giãn khoảng cách liều tạo ra diễn biến nồng độ khác nhau. Cần biết mục tiêu của thuốc trước khi thay đổi cách dùng. Ví dụ, với beta-lactam trong nhiễm khuẩn nặng, tài liệu nhấn mạnh thời gian nồng độ tự do ở trên MIC và vai trò truyền kéo dài sau liều nạp.'],
    ['Đặt mốc xem lại ngay từ đầu','Đánh dấu các thời điểm có thể làm đổi thanh thải như ngừng lọc, thay cột, hết sốc, làm ấm, sau sinh hoặc thêm thuốc tương tác. Khi bắt đầu thuốc ức chế hay cảm ứng chuyển hóa, ghi cả kế hoạch theo dõi lúc ngừng thuốc đó.'],
    ['Kiểm tra đáp ứng và giới hạn của số liệu','Mỗi ngày đối chiếu hiệu quả, dấu hiệu độc tính và nồng độ lấy đúng thời điểm nếu đo được. Nhiều con số trong sổ tay là ước tính ban đầu hoặc dữ liệu ngoài nhãn. Nếu kết quả đo khác dự kiến, kiểm tra thời điểm, đơn vị và bối cảnh trước khi diễn giải.']
  ],
  source:icu+' · Mục 0–3, 13.1, 21 và 24.',refs:['1','3','4.2','5.2','13.2','13.3','23','24']
};

const renal={
  id:'renal',title:'Suy thận',
  subtitle:'Đọc CrCl và eGFR khi thận ổn định, tổn thương cấp hoặc vừa ngừng lọc',
  keywords:'AKI CKD Cockcroft Gault CKD EPI creatinin cystatin C đo nước tiểu KeGFR D3C',
  sections:[
    ['Đọc đúng chỉ số trên nhãn','Tìm xem ngưỡng của thuốc dựa trên độ thanh thải creatinin (CrCl) hay mức lọc cầu thận ước tính (eGFR). Phân biệt số tuyệt đối theo mL/phút và số chuẩn hóa theo mL/phút/1,73 m². Ở người có diện tích da khác nhiều so với 1,73 m², nhầm hai đơn vị có thể làm đổi nhóm liều.'],
    ['Khi creatinin ổn định','Nếu nhãn dùng Cockcroft–Gault, kiểm tra tuổi, giới, loại cân nặng và đơn vị creatinin trước khi đối chiếu. Không tự làm tròn creatinin thấp lên 1 mg/dL. Ví dụ ở mục 15.1, cách làm tròn cho kết quả 44 mL/phút trong khi CrCl đo được là 56 mL/phút.'],
    ['Khi creatinin đang tăng hoặc giảm','Một mẫu máu có thể chưa phản ánh tốc độ thay đổi chức năng thận. Đặt các kết quả theo giờ, xem diễn biến nước tiểu và giai đoạn hồi sức. Ước tính động học cần hai mẫu theo thứ tự thời gian, có giả định riêng và cần đánh giá lại khi creatinin đạt đỉnh.'],
    ['Khi nào nên đối chiếu bằng nước tiểu?','Nếu nghi tăng thanh thải thận hoặc ít khối cơ, tài liệu gợi ý đo CrCl qua nước tiểu thu đủ trong 8–24 giờ. Ghi thời gian thu thực, tổng thể tích và dùng cùng đơn vị cho creatinin máu và niệu. Đừng suy ra độ thanh thải chỉ từ lượng nước tiểu.'],
    ['Creatinin thấp có thể mang hai ý nghĩa','Ở người trẻ sau chấn thương, creatinin thấp có thể đi kèm tăng thanh thải và thiếu phơi nhiễm thuốc. Ở người suy yếu mất cơ, cơ thể tạo ít creatinin nên kết quả ước tính có thể cao giả. Cystatin C giúp đối chiếu nhưng cũng có thể tăng do viêm hoặc corticoid.'],
    ['Tổn thương thận cấp trong sốc nhiễm khuẩn','Tài liệu bàn đến việc trì hoãn giảm liều beta-lactam theo thận trong 24–48 giờ đầu vì thể tích phân bố tăng và chức năng thận có thể hồi phục sớm. Dữ liệu này chủ yếu là quan sát. Không áp dụng đồng loạt cho mọi trường hợp suy thận. Với vancomycin và aminoglycosid, cần đánh giá nồng độ cho liều tiếp theo.'],
    ['Ngay sau khi ngừng CRRT','Xác định máy chỉ tạm dừng, ngừng hẳn hay chuyển sang lọc theo phiên. Creatinin máu còn thấp do vừa được lọc nên các ước tính tĩnh có thể quá cao. Đối chiếu CrCl niệu và diễn biến sau ngừng lọc trước khi chọn lịch duy trì. Không tiếp tục mặc định lịch liều khi máy còn chạy.'],
    ['Khi suy thận đi kèm suy gan','Xác định thuốc thải chủ yếu qua thận hay qua gan. Trong suy gan cấp hoặc cấp trên nền mạn, tài liệu lưu ý chưa có công thức ước tính mức lọc được thẩm định riêng cho nhóm này. Đối chiếu kỹ thuật xét nghiệm, các biện pháp lọc và nồng độ thuốc nếu có.']
  ],
  source:'Sổ tay ICU người lớn · Mục 1 và 2.2–2.7. '+icu+' · Mục 1, 5.6, 9.1, 13.1, 15.1 và 24. Bảng hệ số suy gan · Mục 15.',
  refs:['9.1','13.1','15.1','15.2','15.3','10.2']
};

const combined={
  id:'combined', title:'Khi nhiều tình huống cùng xuất hiện',
  subtitle:'Phân tích từng cơ chế trước khi thay đổi lịch thuốc',
  keywords:'phối hợp sốc bỏng thận gan hấp phụ ECMO CRRT ARC albumin ghép tạng',
  sections:[
    ['Bắt đầu bằng một dòng thời gian','Ghi lúc dùng thuốc, thay đổi huyết động, bắt đầu hay ngừng lọc và thời điểm lấy mẫu. Xét yếu tố nào làm đổi phân bố, yếu tố nào làm đổi thải trừ và yếu tố nào chỉ làm thay đổi cách đọc nồng độ. Không nhân nối tiếp các tỷ lệ chỉnh liều vốn dành cho những bệnh cảnh độc lập.'],
    ['ECMO cùng với CRRT','Một phần thuốc có thể bị giữ trong vòng ECMO, đồng thời phần thuốc tự do có thể đi qua quả lọc. Với kháng sinh tan trong nước, xem riêng ảnh hưởng của dịch hồi sức lên liều đầu và dịch thải thực nhận lên liều duy trì. Ghi rõ vừa thay vòng hay vừa thay màng khi đọc nồng độ.'],
    ['Cột hấp phụ nối cùng máy lọc','Dịch thải không đổi vẫn có thể đi kèm lượng thuốc mất khác nhau khi đổi cột. Cột mới chưa bão hòa có thể giữ thêm thuốc. Mục 22 lưu ý vancomycin, linezolid và fluconazol khi phối hợp CytoSorb với CRRT. Đối chiếu loại cột, tuổi cột và thời điểm lấy mẫu.'],
    ['Tăng thanh thải thận kèm giảm albumin','Với ceftriaxon, cefazolin hoặc ertapenem, giảm gắn protein làm thay đổi tỷ lệ thuốc tự do. Thận đồng thời có thể thải phần tự do nhanh hơn. Một nồng độ toàn phần thấp chưa phân biệt được hai cơ chế. Xem CrCl đo được và ưu tiên nồng độ tự do nếu có.'],
    ['Bỏng nặng rồi xuất hiện sốc nhiễm khuẩn','Khi phải hồi sức dịch trở lại, đánh giá lại thể tích phân bố cho liều đầu. Không tiếp tục giả định người bệnh vẫn ở pha tăng chuyển hóa với mức thanh thải cũ. Đối chiếu CrCl đo được và tính lại phần thuốc qua lọc nếu vừa bắt đầu CRRT.'],
    ['Ghép tạng và thay đổi thuốc kháng nấm','Voriconazol có thể làm tăng nồng độ tacrolimus. Tài liệu lưu ý theo dõi đáy trong 1–3 ngày sau khi thêm thuốc và lập trước kế hoạch khi ngừng azol. Ghi mốc dùng cuối, giờ lấy máu và các thay đổi đường tiêu hóa để giải thích kết quả.'],
    ['Bàn giao khi chuyển giai đoạn','Tóm tắt vì sao từng thay đổi liều, kết quả nào phản ánh giai đoạn cũ, lần đo kế tiếp cần thực hiện khi nào và dấu hiệu nào buộc đánh giá sớm. Ví dụ, sau khi hết sốc và bắt đầu rút dịch, thể tích phân bố có thể co lại trong khi thanh thải thận lại tăng.']
  ],
  source:icu+' · Mục 1, 3, 4, 7–13, 18, 22 và 24.',refs:['22','24','4.2','4.4','4.5','8.3']
};

const withGroup=(group,items)=>items.map(item=>({...item,group}));
const basic=withGroup('Nguyên tắc chung và chức năng thận',[common,renal,combined]);
const liver=withGroup('Suy gan',hepaticGuide);
const filters=withGroup('Lọc máu và kỹ thuật ngoài cơ thể',filterGuide);
const physiology=withGroup('Thay đổi sinh lý bệnh',physiologyGuide);
const patients=withGroup('Nhóm người bệnh đặc biệt',populationGuide);

export const dosePrinciples=[
  basic[0],filters[0],liver[0],basic[1],basic[2],
  ...liver.slice(1),...filters.slice(1),...physiology,...patients
];
