import {sofaTable,sofa2Table} from './tables.js';

// Bảng tra theo Sổ tay thang điểm lâm sàng cho dược sĩ hồi sức.
// Giữ thông tin tóm tắt riêng với các phép tính và phần diễn giải tự động.

export const roundsGuides=[
  {
    id:"score-rounds",section:"1",title:"Chấm gì, khi nào?",
    keywords:"mỗi ngày theo tình huống loét do stress",
    lead:"Gợi ý sắp xếp công việc của dược sĩ khi đi buồng. Tần suất thực tế tùy bệnh cảnh và quy trình của khoa.",
    table:[
      ["Nhóm", "Mỗi ngày", "Theo tình huống"],
      ["An thần – đau – sảng", "RASS (hoặc SAS) · CPOT, BPS hoặc NRS · CAM-ICU hoặc ICDSC", "Glasgow hoặc FOUR khi tổn thương não · TOF (và BIS) khi dùng giãn cơ"],
      ["Suy tạng – độ nặng", "SOFA, KDIGO, PaO₂/FiO₂, MAP – lactat – liều vận mạch", "APACHE II lúc nhập · Child-Pugh, MELD · CURB-65 · mNUTRIC · thanh thải thận tăng"],
      ["Tim mạch – huyết khối – chảy máu", "QTc · nguy cơ huyết khối và chảy máu · chỉ định dự phòng loét do căng thẳng sinh lý", "CHA₂DS₂-VASc, HAS-BLED, ORBIT · GRACE, TIMI, Killip · RCRI · Wells, sPESI · 4T · DIC, SIC"],
      ["Dự phòng khác", "Braden, nguy cơ té ngã, yếu tố nguy cơ sảng", "Mehran (trước can thiệp mạch vành), Khorana (hóa trị ngoại trú)"]
    ]
  }
];

export const neuroGuides=[
  {
    id:"pain-guide",section:"4.1",title:"Chọn thang đánh giá đau",
    lead:"Ưu tiên tự báo cáo. Dùng CPOT hoặc BPS khi người bệnh không tự báo cáo được và đủ điều kiện đánh giá. Sinh hiệu đơn độc không chẩn đoán đau. Các mục nhi khoa chỉ để phân biệt đối tượng.",
    table:[
      ["Đối tượng", "Thang", "Thang điểm", "Ngưỡng", "Ghi chú"],
      ["Tự báo cáo được", "NRS (bản in phóng to)", "0–10", "1–3 nhẹ · 4–6 vừa · 7–10 nặng", "Tỷ lệ trả lời cao nhất ở ICU (khoảng 91%)"],
      ["Tự báo cáo được", "VAS", "0–100 mm", ">30 mm ít nhất mức vừa · >54 mm nặng", "Kém khả thi nhất ở ICU"],
      ["Không dùng được con số", "Thang mô tả bằng lời", "5 mức", "Không, nhẹ, vừa, nặng, rất nặng", "PADIS gợi ý khi không dùng được NRS"],
      ["Người già, ít học", "Thang khuôn mặt sửa đổi (FPS-R)", "0–10 (6 mặt)", "—", "Không có mặt cười hay nước mắt"],
      ["Trẻ từ 3 tuổi (chỉ tra cứu)", "Wong-Baker", "0–10 (6 mặt)", "—", "Ở người lớn cho điểm cao hơn NRS"],
      ["Thở máy, không tự báo cáo", "CPOT", "0–8", "≥3", "Điểm tâm trắc cao nhất (16,7/20)"],
      ["Thở máy, không tự báo cáo", "BPS", "3–12", "Ngưỡng thay đổi theo nguồn (≥5, ≥6 hoặc >6)", "Điểm tâm trắc 15,1"],
      ["Không đặt ống, không tự báo cáo", "BPS-NI", "3–12", "—", "Thay mục thở máy bằng phát âm"],
      ["Tổn thương não", "CPOT-Neuro", "—", "≥2 (≥3 cho đau vừa–nặng)", "Cần nghiên cứu lặp lại"],
      ["Sa sút trí tuệ", "PAINAD", "0–10", "≥2 có khả năng đau", "Quan sát khoảng 5 phút"],
      ["Trẻ 2 tháng – 7 tuổi (chỉ tra cứu)", "FLACC", "0–10", "1–3 nhẹ · 4–6 vừa · ≥7 nặng", "Mặt, chân, hoạt động, khóc, dỗ"],
      ["Trẻ hồi sức (chỉ tra cứu)", "COMFORT-B", "6–30", "≤10 an thần quá mức · ≥23 thiếu", "11–22 cần đánh giá thêm"],
      ["Đau thần kinh", "DN4", "0–10", "≥4", "Độ nhạy 83%, đặc hiệu 90%"],
      ["Đau thần kinh", "LANSS", "0–24", "≥12", "Cần bệnh nhân giao tiếp được"]
    ]
  },
  {
    id:"sedation-guide",section:"2–5",title:"An thần, ý thức, đau và sảng",
    lead:"Khi dùng thuốc giãn cơ, RASS, CPOT, BPS và CAM-ICU mất giá trị. Cần đánh giá giảm đau và an thần trước và trong khi giãn cơ.",
    table:[
      ["Chủ đề", "Lưu ý"],
      ["RASS", "Quan sát, sau đó gọi tên và yêu cầu mở mắt nhìn. Nếu không đáp ứng, đánh giá phản ứng với kích thích cơ học."],
      ["Đích an thần", "PADIS 2018 gợi ý an thần nhẹ. Các thử nghiệm dùng RASS −2 đến +1. Nhiều phác đồ dùng −2 đến 0, đơn vị tim mạch có thể dùng −1 đến 0. Ghi rõ đích tại khoa."],
      ["Ramsay", "Bản ICU 1–6 gộp lo lắng và kích động. Bản nội soi 0–6 khác bản ICU. Điểm tâm trắc trong sổ tay là 19,5 với RASS, 19 với SAS và 13,2 với Ramsay."],
      ["Glasgow và FOUR", "Ghi từng thành phần Glasgow. Nếu đặt ống, ghi VT và không thay V bằng 1. FOUR có thể chấm đủ bốn thành phần khi đặt ống."],
      ["Đau khi nghỉ và khi làm thủ thuật", "Chấm ở cả hai thời điểm. Độ nhạy CPOT khi nghỉ 47–63%, khi xoay trở 86%. Không quy đổi giữa CPOT và NRS."],
      ["Đau và an thần sâu", "Không dùng thang hành vi ở RASS ≤ −4. NVPS có độ tin cậy thấp hơn CPOT và BPS. PADIS không ấn định khoảng cách chấm. Gói ABCDEF dùng chỉ số ít nhất 6 lần trong 24 giờ."],
      ["CAM-ICU", "Hoãn khi RASS −4 hoặc −5. Khi dương tính ở RASS −2, cần chấm lại sau khi giảm an thần."],
      ["ICDSC", "Đánh giá cuối mỗi ca. Ngưỡng ≥4 thường dùng. Hạ xuống ≥3 có thể tăng độ nhạy và tăng chẩn đoán quá mức."],
      ["TOF và BIS", "SCCM 2016 gợi ý không dựa vào TOF đơn độc. Chưa có đích BIS thống nhất. Khoảng 40–60 lấy từ gây mê, thuốc giãn cơ cũng có thể làm giảm BIS."],
      ["Dự báo sảng", "PRE-DELIRIC sau 24 giờ và E-PRE-DELIRIC khi nhập viện. Xem bảng dự phòng ở mục 8.6."]
    ]
  }
];

export const organGuides=[
  {
    id:"sofa-guide",section:"6.1",title:"SOFA gốc · Bảng điểm theo cơ quan",
    lead:"Bảng dùng các dấu so sánh trong sổ tay. Các khoảng có thể chồng lấp hoặc bỏ trống, nhất là bilirubin 12 và creatinin 5 mg/dL. Đối chiếu phiếu gốc trước khi chấm. Sepsis-3 dùng SOFA gốc.",
    table:sofaTable
  },
  {
    id:"sofa-2-guide",section:"6.2",title:"SOFA-2 · Bảng điểm năm 2025",
    lead:"Hàng tiểu cầu ở mức 3 điểm (≤80 × 10³/µL) chưa được xác nhận. Đối chiếu toàn bộ bảng với phiếu gốc. Không dùng thay SOFA gốc trong Sepsis-3.",
    table:sofa2Table
  },
  {
    id:"sofa-notes",section:"6.2",title:"SOFA-2 · Vận mạch và hỗ trợ cơ quan",
    keywords:"noradrenalin base",
    lead:"Các lưu ý trong sổ tay liên quan đến thuốc và hỗ trợ hô hấp.",
    table:[
      ["Mục", "Lưu ý"],
      ["Vận mạch", "Chỉ tính vận mạch khi truyền liên tục ít nhất 1 giờ."],
      ["Noradrenalin dạng bazơ", "1 mg dạng bazơ = 2 mg bitartrat monohydrat = 1,89 mg bitartrat khan = 1,22 mg hydroclorid. Kiểm tra nhãn chế phẩm tại khoa."],
      ["Dopamin đơn độc", "≤20 mcg/kg/phút được 2 điểm, >20 đến ≤40 được 3 điểm, >40 được 4 điểm."],
      ["An thần", "Dùng Glasgow trước an thần. Nếu không rõ, sổ tay ghi 0 điểm cho thành phần thần kinh."],
      ["Hỗ trợ hô hấp nâng cao", "Oxy lưu lượng cao, CPAP, BiPAP, thở máy không xâm nhập và xâm nhập."],
      ["Phiên bản", "Khoảng một nửa số bệnh nhân có tổng điểm khác nhau giữa hai phiên bản. Ghi rõ phiên bản đang dùng."]
    ]
  },
  {
    id:"severity-guide",section:"6.3",title:"Suy tạng và độ nặng · Các chỉ số",
    keywords:"ARC noradrenalin base",
    lead:"Tóm tắt để tra cứu. Với KDIGO, cần kiểm tra cả cửa sổ thời gian và lượng nước tiểu. MELD, APACHE II và mNUTRIC cần công cụ phù hợp với phiên bản sử dụng.",
    table:[
      ["Chỉ số", "Thành phần", "Ngưỡng", "Ý nghĩa với thuốc"],
      ["Sepsis-3", "SOFA tăng ≥2 điểm do nhiễm trùng", "—", "Sốc nhiễm khuẩn khi cần vận mạch giữ MAP ≥65 mmHg và lactat >2 mmol/L dù đã bù đủ dịch"],
      ["qSOFA", "Nhịp thở ≥22 · rối loạn ý thức · huyết áp tâm thu ≤100", "≥2", "Dùng ngoài ICU. Trong ICU, SOFA dự báo tốt hơn."],
      ["KDIGO (tổn thương thận cấp)", "Creatinin so với nền · nước tiểu", "Độ 1 với 1,5–1,9 lần hoặc tăng ≥0,3 mg/dL · độ 2 với 2,0–2,9 lần · độ 3 với ≥3 lần, ≥4,0 mg/dL hoặc lọc máu", "Rà soát thuốc độc thận, chỉnh liều"],
      ["ARDS (Berlin)", "PaO₂/FiO₂ với PEEP ≥5", "Nhẹ 200–300, vừa 100–200, nặng ≤100. Sổ tay ghi chồng mốc. Công cụ P/F xếp 100 vào mức nặng và 200 vào mức vừa.", "Cân nhắc giãn cơ, an thần sâu"],
      ["Child-Pugh", "Bilirubin, albumin, INR, cổ trướng, bệnh não gan (mỗi mục 1–3)", "A 5–6 · B 7–9 · C 10–15", "Chỉnh liều theo gan"],
      ["MELD", "3,78 × ln(bilirubin) + 11,2 × ln(INR) + 9,57 × ln(creatinin) + 6,43. Công thức tóm tắt chưa nêu quy tắc giới hạn giá trị hoặc lọc máu.", ">15", "Tiên lượng, ghép gan"],
      ["CURB-65", "Lú lẫn · urê >7 mmol/L · nhịp thở ≥30 · huyết áp thấp · tuổi ≥65", "0–1 ngoại trú · ≥3 nặng", "Nơi điều trị, mức kháng sinh"],
      ["APACHE II", "12 chỉ số sinh lý, tuổi, bệnh mạn", "0–71", "Tiên lượng · đầu vào của mNUTRIC"],
      ["mNUTRIC", "Tuổi, APACHE II, SOFA, bệnh kèm, số ngày nằm viện trước ICU", "≥5 nguy cơ cao", "Ưu tiên dinh dưỡng"],
      ["Thanh thải thận tăng", "Thanh thải creatinin niệu", "≥130 mL/phút/1,73 m²", "Nguy cơ thiếu liều beta-lactam, vancomycin"],
      ["Liều vận mạch quy đổi theo noradrenalin", "Noradrenalin dạng bazơ + adrenalin + phenylephrin/10 + dopamin/100 + vasopressin × 2,5. Dùng mcg/kg/phút, riêng vasopressin dùng đơn vị/phút.", "—", "Theo dõi độ nặng của sốc"],
      ["Tưới máu", "MAP, lactat, thời gian đổ đầy mao mạch", "MAP ≥65 mmHg, đổ đầy ≤3 giây. Lactat >2 mmol/L cần được đánh giá.", "Theo dõi tưới máu"],
      ["Chỉ số sốc", "Mạch / huyết áp tâm thu", "0,5–0,7 bình thường · ≥1 bất thường", "Tiên lượng"],
      ["NEWS2 (0–20)", "7 thông số sinh hiệu", "≥5 đánh giá khẩn · ≥7 gọi đội hồi sức", "Dùng ngoài ICU hoặc sau chuyển khoa"]
    ]
  }
];

export const vascularGuides=[
  {
    id:"vascular-guide",section:"7",title:"Tim mạch, huyết khối và chảy máu · Ngưỡng",
    lead:"Đối chiếu hướng dẫn trước khi quyết định điều trị. Không dùng điểm chảy máu để từ chối hoặc ngừng kháng đông.",
    table:[
      ["Chỉ số", "Thành phần (điểm)", "Ngưỡng", "Ý nghĩa với thuốc"],
      ["CHA₂DS₂-VASc (0–9)", "Suy tim (+1) · tăng huyết áp (+1) · tuổi 65–74 (+1) hoặc ≥75 (+2) · đái tháo đường (+1) · đột quỵ (+2) · bệnh mạch máu (+1) · nữ (+1)", "ACC/AHA 2023 dùng ngưỡng ≥2 (nam) hoặc ≥3 (nữ)", "Kháng đông mức khuyến cáo 1 · 1 (nam) hoặc 2 (nữ) là mức 2a"],
      ["CHA₂DS₂-VA (0–8)", "Dùng cùng các mục của CHA₂DS₂-VASc, bỏ điểm giới nữ", "ESC 2024 khuyến cáo từ 2 điểm, cân nhắc khi có 1 điểm", "Kháng đông đường uống"],
      ["HAS-BLED (0–9)", "Huyết áp tâm thu >160 · thận · gan · đột quỵ · chảy máu · INR dao động · tuổi >65 · thuốc · rượu (mỗi mục 1)", "≥3 nguy cơ cao", "Sửa yếu tố thay đổi được · không dùng để ngừng kháng đông"],
      ["ORBIT (0–7)", "Thiếu máu (+2) khi Hb <13 g/dL ở nam, <12 g/dL ở nữ hoặc Hct <40% ở nam, <36% ở nữ · tiền sử chảy máu (+2) · tuổi ≥75 (+1) · mức lọc <60 (+1) · đang dùng kháng kết tập (+1)", "0–2 thấp · 3 vừa · ≥4 cao", "Như HAS-BLED · phân biệt chỉ ở mức vừa"],
      ["GRACE", "Tuổi, mạch, huyết áp, creatinin, Killip, ngừng tim, ST, men tim", ">140 nguy cơ cao", "Can thiệp sớm trong 24 giờ"],
      ["TIMI không ST chênh (0–7)", "7 mục, mỗi mục 1", "0–2 thấp · 3–4 vừa · 5–7 cao", "Lợi ích can thiệp tăng theo điểm"],
      ["Killip", "I không suy tim · II ran, T3 · III phù phổi · IV sốc tim", "III–IV", "Nguy cơ rất cao"],
      ["RCRI (0–6)", "Phẫu thuật nguy cơ cao · bệnh mạch vành · suy tim · bệnh mạch não · insulin · creatinin ≥2 mg/dL", ">1 nguy cơ tăng", "Đánh giá trước mổ"],
      ["Wells thuyên tắc phổi", "Dấu huyết khối chi (+3) · chẩn đoán khả dĩ nhất (+3) · mạch >100 (+1,5) · bất động hoặc mổ (+1,5) · tiền sử huyết khối (+1,5) · ho máu (+1) · ung thư (+1)", "≤4 ít khả năng", "D-dimer trước · >4 chụp mạch phổi"],
      ["sPESI (0–6)", "Tuổi >80 · ung thư · bệnh tim phổi · mạch ≥110 · huyết áp <100 · SaO₂ <90%", "0 nguy cơ thấp", "Ứng viên điều trị ngoại trú"],
      ["4T (0–8)", "Mức giảm tiểu cầu · thời điểm · huyết khối · nguyên nhân khác (mỗi mục 0–2)", "0–3 thấp · ≥4 cần đánh giá thêm", "Từ 4 điểm cần đánh giá ngay theo quy trình HIT, gồm heparin, kháng đông thay thế và xét nghiệm PF4."],
      ["Tisdale (0–21)", "Tuổi ≥68 (+1) · nữ (+1) · lợi tiểu quai (+1) · K ≤3,5 mEq/L (+2) · QTc ≥450 ms (+2) · nhồi máu cơ tim (+2) · nhiễm khuẩn huyết (+3) · suy tim (+3) · dùng 1 thuốc kéo dài QT (+3) hoặc ≥2 thuốc (+6)", "≤6 thấp · 7–10 vừa · ≥11 cao", "Rà soát thuốc kéo dài QT"],
      ["DIC theo ISTH", "Tiểu cầu, D-dimer, PT, fibrinogen", "≥5 DIC rõ", "Chấm lại hằng ngày"],
      ["SIC", "Tiểu cầu, INR, SOFA", "Từ 4 điểm, cần kiểm tra đủ tiêu chí SIC trên phiếu gốc", "Dấu hiệu sớm của DIC trong nhiễm khuẩn huyết"]
    ]
  },
  {
    id:"qt-guide",section:"7",title:"QTc và nguy cơ tim mạch",
    lead:"Dùng cùng công thức hiệu chỉnh cho các lần đo nối tiếp. Tìm “QTc” trong Sổ tay ICU để mở công cụ tính.",
    table:[
      ["Chỉ số", "Ghi chú"],
      ["QTc Bazett", "QT / √RR. RR tính bằng giây. Có thể ước tính quá cao khi mạch nhanh."],
      ["QTc Fridericia", "QT / ∛RR. RR tính bằng giây. Phù hợp hơn khi nhịp nhanh."],
      ["Ngưỡng cần rà soát", "QTc >500 ms hoặc tăng ≥60 ms so với nền. Rà soát thuốc, kali và magnesi. Sổ tay nêu đích K >4,0 mEq/L và Mg >2,0 mg/dL."],
      ["Tisdale ở ICU", "Độ nhạy 97%, độ đặc hiệu 16%. Điểm thấp có giá trị trấn an hơn điểm cao."],
      ["Nguy cơ xơ vữa 10 năm", "Phương trình gộp 2018 dùng mốc 5%, 7,5%, 20%. PREVENT dùng 3%, 5%, 10%. SCORE2 chia theo tuổi. Phương trình gộp có thể ước tính quá mức ở người Đông Á."],
      ["Thang chảy máu", "ESC 2024 và ACC/AHA 2023 không ủng hộ dùng điểm chảy máu để từ chối hoặc ngừng kháng đông."]
    ]
  }
];

export const preventionGuides=[
  {
    id:"prevention-guide",section:"8.1",title:"Dự phòng · Chọn thang và ngưỡng",
    keywords:"loét do stress",
    lead:"Các thang huyết khối phân biệt kém ở hồi sức. Theo sổ tay, ASH 2018 và CHEST 2012 không yêu cầu phải chấm thang trước khi đánh giá dự phòng ở bệnh nhân nặng. Cần cân nhắc cả nguy cơ chảy máu.",
    table:[
      ["Mục dự phòng", "Công cụ", "Ngưỡng", "Ý nghĩa"],
      ["Huyết khối, nội khoa", "Padua (0–20)", "≥4 nguy cơ cao", "Dự phòng bằng thuốc"],
      ["Huyết khối, nội khoa", "IMPROVE huyết khối", "0–1 thấp · 2–3 vừa · ≥4 cao", "—"],
      ["Huyết khối, ngoại khoa", "Caprini", "3–4 vừa · ≥5 cao. Kiểm tra phân loại nhóm rất thấp theo nguồn.", "Đánh giá cả nguy cơ chảy máu trước khi cân nhắc dự phòng bằng thuốc hoặc cơ học."],
      ["Huyết khối, riêng ICU", "ICU-VTE (0–18)", "0–8 thấp · 9–14 vừa · 15–18 cao", "Tỷ lệ 0,3%, 3,6% và 17,7%"],
      ["Huyết khối, hóa trị ngoại trú", "Khorana", "≥2", "Chưa thẩm định ở ICU"],
      ["Chảy máu khi dự phòng", "IMPROVE chảy máu", "≥7 nguy cơ cao", "Biện pháp cơ học đến khi nguy cơ giảm"],
      ["Loét do căng thẳng sinh lý", "3 yếu tố SCCM/ASHP 2024", "≥1 yếu tố", "PPI hoặc kháng H2 liều thấp · ngừng khi hết yếu tố"],
      ["Loét tì đè", "Braden (6–23)", "≤18 có nguy cơ", "Điểm càng thấp nguy cơ càng cao"],
      ["Té ngã", "Morse (0–125)", ">45 nguy cơ cao", "Rà soát thuốc an thần, hạ áp"],
      ["Sảng", "PRE-DELIRIC, E-PRE-DELIRIC", "Theo xác suất mô hình", "Ưu tiên biện pháp không dùng thuốc"],
      ["Thận sau thuốc cản quang", "Mehran", "≤5 · 6–10 · 11–15 · ≥16. Cần đối chiếu mốc 15–16.", "Xây trên can thiệp mạch vành, không phải CT"],
      ["Viêm phổi thở máy", "Gói chăm sóc (không có thang)", "—", "Giảm an thần, tránh benzodiazepin, đầu cao 30–45°"]
    ]
  },
  {
    id:"caprini",section:"8.5",title:"Caprini · Yếu tố nguy cơ ngoại khoa",
    keywords:"catheter trung tâm",
    lead:"Chỉ dùng cho bệnh nhân ngoại khoa. Xác định tiêu chí và mức nguy cơ rất thấp (0 hoặc 0–1 tùy nguồn) bằng phiếu gốc. Sổ tay ghi 3–4 điểm là vừa, ≥5 là cao và lợi ích dự phòng bằng thuốc rõ ở 7–8 và trên 8 điểm.",
    table:[
      ["Điểm", "Yếu tố"],
      ["1 điểm", "Tuổi 41–60 • tiểu phẫu • BMI >25 • phù chân • giãn tĩnh mạch • thai kỳ hoặc hậu sản • thuốc tránh thai hoặc hormon • nhiễm khuẩn huyết, viêm phổi, suy tim trong 1 tháng • nhồi máu cơ tim cấp • viêm ruột • bệnh nội khoa nằm tại giường"],
      ["2 điểm", "Tuổi 61–74 • phẫu thuật mở hoặc nội soi >45 phút • nội soi khớp • ung thư • nằm liệt giường >72 giờ • bó bột • ống thông tĩnh mạch trung tâm"],
      ["3 điểm", "Tuổi ≥75 • tiền sử bản thân hoặc gia đình có huyết khối • yếu tố V Leiden • đột biến prothrombin • kháng đông lupus • kháng thể kháng cardiolipin • tăng homocystein • giảm tiểu cầu do heparin"],
      ["5 điểm", "Đột quỵ trong 1 tháng • thay khớp chương trình • gãy xương chậu, háng, chân • tổn thương tủy cấp"]
    ]
  },
  {
    id:"other-prevention",section:"8.6",title:"Loét do căng thẳng sinh lý, loét tì đè, té ngã và sảng",
    keywords:"loét do stress",
    lead:"Đối chiếu hướng dẫn tại cơ sở. Hai mô hình dự báo sảng cần công cụ tính riêng.",
    table:[
      ["Chủ đề", "Ghi chú"],
      ["Loét do căng thẳng sinh lý · SCCM/ASHP 2024", "Yếu tố nguy cơ gồm rối loạn đông máu, sốc và bệnh gan mạn. Thở máy đơn thuần chưa có bằng chứng chắc chắn là yếu tố nguy cơ · nuôi ăn đường ruột có lẽ làm giảm xuất huyết."],
      ["Thời gian dự phòng", "Ngừng dự phòng khi hết bệnh nặng hoặc hết yếu tố nguy cơ, và trước khi chuyển khỏi ICU."],
      ["Rối loạn đông máu", "SCCM/ASHP không ấn định ngưỡng. AHA dùng tiểu cầu <50.000, INR >1,5 hoặc PTT >2 lần chứng."],
      ["Braden · Loét tì đè", "15–18 nhẹ, 13–14 vừa, 10–12 cao, ≤9 rất cao. Ở ICU ngưỡng 16 có độ nhạy cao nhưng độ đặc hiệu thấp. Sổ tay ghi nhận ngưỡng tối ưu được báo cáo là 13."],
      ["Morse · Té ngã", ">45 điểm là nguy cơ cao. Rà soát thuốc an thần và hạ áp."],
      ["PRE-DELIRIC (sau 24 giờ)", "Tuổi, APACHE II, nhóm nhập viện, hôn mê, nhiễm trùng, toan chuyển hóa, thuốc an thần, morphin, urê, nhập cấp cứu."],
      ["E-PRE-DELIRIC (lúc nhập)", "Thêm tiền sử suy giảm nhận thức, lạm dụng rượu, corticosteroid, suy hô hấp."]
    ]
  }
];

export const situationGuides=[
  {
    id:"situation-guide",section:"9",title:"Thang điểm theo tình huống · Ngưỡng",
    keywords:"ICH score Candida score cholinergic",
    lead:"Nhiều mục chỉ có ngưỡng tham khảo. Cần phiếu đầy đủ để đánh giá. Kiểm tra các tiêu chí và chống chỉ định trước khi cân nhắc điều trị.",
    table:[
      ["Nhóm", "Thang", "Ngưỡng", "Ý nghĩa với thuốc"],
      ["Cai rượu", "PAWSS (0–10)", "≥4", "Nguy cơ cai rượu biến chứng"],
      ["Cai rượu", "CIWA-Ar (0–67)", "ASAM 2020 dùng <10, 10–18 và ≥19 điểm", "Benzodiazepin hàng đầu · khó chấm ở bệnh nhân nặng"],
      ["Cai opioid", "COWS (11 mục)", "5–12 · 13–24 · 25–36 · >36", "Thời điểm khởi buprenorphin"],
      ["Cai do thuốc an thần – opioid", "Chưa có thang thẩm định cho người lớn", "—", "Nguy cơ khi dùng trên 72 giờ"],
      ["Dinh dưỡng", "NRS-2002 (0–7)", "≥3 có nguy cơ · ≥5 nguy cơ cao", "Nuôi ăn đạt đích sớm"],
      ["Nuôi ăn lại", "Tiêu chí ASPEN 2020", "2 tiêu chí vừa hoặc 1 tiêu chí nặng", "Thiamin trước khi nuôi · theo dõi phospho, kali, magnesi"],
      ["Xuất huyết tiêu hóa", "Glasgow-Blatchford (0–23)", "≤1 nguy cơ rất thấp", "Phân tầng trước nội soi"],
      ["Xuất huyết tiêu hóa", "AIMS65 (0–5)", "≥2 nguy cơ cao", "Dự báo tử vong"],
      ["Bệnh não gan", "West Haven (0–4)", "Độ ≥2 là rõ", "Lactulose · thêm rifaximin · rà soát thuốc hướng thần"],
      ["Viêm gan do rượu", "Maddrey · Lille", "≥32 · ≥0,45", "Xem mục Cai rượu và viêm gan do rượu"],
      ["Viêm tụy cấp", "BISAP (0–5)", "≥3", "Tiên lượng suy tạng"],
      ["Xuất huyết não", "Điểm ICH (0–6)", "—", "Không dùng đơn độc để giới hạn điều trị"],
      ["Xuất huyết dưới nhện", "Hunt-Hess (1–5) · Fisher sửa đổi (0–4)", "—", "Tiên lượng, nguy cơ co thắt mạch"],
      ["Đột quỵ thiếu máu", "NIHSS (0–42)", "≥5 thường là khiếm khuyết gây tàn tật", "Đánh giá mức độ khiếm khuyết và chỉ định điều trị theo phác đồ đột quỵ."],
      ["Nấm xâm lấn", "Điểm Candida", "≥3", "Giá trị chủ yếu là loại trừ khi <3"],
      ["Nhiễm khuẩn huyết", "Pitt (0–14) · qPitt", "≥4 · ≥2", "Tiên lượng"],
      ["C. difficile", "Tiêu chí IDSA", "Bạch cầu ≥15.000 hoặc creatinin >1,5 mg/dL", "Nặng · tối cấp khi sốc, liệt ruột, phình đại tràng"],
      ["Viêm phổi thở máy", "CPIS", ">6", "IDSA/ATS gợi ý không dùng để quyết định ngừng kháng sinh"],
      ["Cai máy", "RSBI (tần số thở / thể tích khí lưu thông tính bằng lít)", "<105", "Độ nhạy 0,83 · đặc hiệu 0,58"],
      ["Oxy lưu lượng cao", "ROX = (SpO₂ theo % / FiO₂ dạng phân số) / tần số thở", "≥4,88", "Nguy cơ đặt ống thấp hơn"],
      ["Thở máy không xâm nhập", "HACOR", ">5 lúc 1 giờ", "Dự báo thất bại"],
      ["Rút ống", "Nghiệm pháp rò bóng chèn", "Không rò", "Corticosteroid ít nhất 4 giờ trước rút ống"],
      ["Tổn thương gan do thuốc", "Tỷ số R · RUCAM", "R >5 tế bào gan · <2 ứ mật", "RUCAM ≥9 chắc chắn · 6–8 nhiều khả năng"],
      ["Hội chứng serotonin", "Tiêu chí Hunter", "Đủ 1 tiêu chí", "Độ nhạy 84%, đặc hiệu 97%"],
      ["Gánh nặng kháng cholin", "ACB", "≥3", "Liên quan sảng, té ngã"],
      ["Kháng kết tập kép", "PRECISE-DAPT · ARC-HBR", "≥25 · 1 tiêu chí chính hoặc 2 phụ", "Rút ngắn thời gian dùng kép"],
      ["Yếu cơ mắc phải tại ICU", "Tổng điểm MRC (0–60)", "<48 · <36 nặng", "Rà soát corticosteroid, giãn cơ, đường huyết"],
      ["Suy yếu", "Thang suy yếu lâm sàng", "≥5", "Tiên lượng ở người ≥65 tuổi"]
    ]
  },
  {
    id:"withdrawal-guide",section:"9.1–9.2",title:"Cai rượu và viêm gan do rượu",
    lead:"CIWA-Ar cần người bệnh tự báo cáo. Khi không thể chấm, tham khảo mMINDS hoặc BAWS theo quy định tại khoa.",
    table:[
      ["Chủ đề", "Lưu ý"],
      ["CIWA-Ar · ASAM 2020", "<10 nhẹ, 10–18 vừa, ≥19 nặng. Bản gốc không tự phân loại mức độ."],
      ["CIWA-Ar · Các nguồn khác", "Tác giả phân biệt can thiệp ở <10, 10–20 và >20. Một số tài liệu dùng 0–7 không cai, 8–15 nhẹ, 16–20 vừa, >20 nặng."],
      ["Maddrey sửa đổi", "4,6 × (PT người bệnh − PT chứng, tính bằng giây) + bilirubin (mg/dL). Từ 32 điểm là nặng."],
      ["Lille · Ngày 7 dùng corticosteroid", "Dùng công cụ chuyên biệt với tuổi, albumin, bilirubin ngày 0 và 7, PT và tình trạng suy thận. Dưới 0,45 là đáp ứng, từ 0,45 là không đáp ứng."],
      ["Lille · Hướng dẫn Pháp", "Sổ tay nêu mốc ngừng ≥0,56 và đánh giá từng trường hợp từ 0,45 đến dưới 0,56. Cần đối chiếu phác đồ trước khi quyết định điều trị."],
      ["MELD", "MELD >20 cũng được đề xuất để định nghĩa viêm gan do rượu nặng."]
    ]
  }
];

export const reviewGuides=[
  {
    id:"score-pitfalls",section:"10",title:"Điểm dễ sai",
    keywords:"noradrenalin base",
    lead:"Các tình huống có thể làm sai lệch kết quả hoặc thay đổi cách diễn giải.",
    table:[
      ["Mục", "Lưu ý"],
      ["Ramsay đảo ngược", "Bản nội soi 0–6 khác bản ICU 1–6."],
      ["Bệnh nhân giãn cơ", "RASS, CPOT, BPS, CAM-ICU mất giá trị · BIS cũng giảm do chính thuốc giãn cơ."],
      ["Glasgow ở bệnh nhân đặt ống", "Ghi VT, không cho V = 1."],
      ["CAM-ICU ở RASS −2", "Dương tính có thể do an thần · chấm lại sau khi giảm an thần."],
      ["CPOT và NRS", "Không quy đổi điểm."],
      ["SOFA và SOFA-2", "Không trộn · liều noradrenalin tính theo dạng bazơ."],
      ["Thang chảy máu", "Dùng để sửa yếu tố nguy cơ, không dùng để ngừng kháng đông."],
      ["Caprini", "Chỉ cho bệnh nhân ngoại khoa."],
      ["IMPROVE chảy máu ≥7", "Kém đặc hiệu ở ICU."],
      ["Bazett khi mạch nhanh", "Ước tính QTc quá cao · dùng Fridericia."],
      ["Thang xây cho cấp cứu hoặc ngoại trú (Wells huyết khối tĩnh mạch sâu, PERC, YEARS, HEART, MASCC)", "Ít giá trị ở ICU."],
      ["Ngưỡng BPS, CIWA-Ar, ICDSC", "Khác nhau giữa các nguồn · ghi rõ ngưỡng của khoa."]
    ]
  },
  {
    id:"score-limits",section:"11",title:"Các mục cần đối chiếu bản gốc",
    keywords:"ICH score Candida score",
    lead:"Sổ tay là tài liệu học tập. Kiểm tra phiếu gốc trước khi dùng tại khoa, đặc biệt với các mục sau.",
    table:[
      ["Mục", "Lưu ý"],
      ["SOFA-2, hàng tiểu cầu", "Mức 3 điểm (≤80 × 10³/µL) cần xác nhận từ bảng gốc."],
      ["Caprini", "Mức \"rất thấp\" là 0 hay 0–1 khác nhau giữa các nguồn."],
      ["IMPROVE huyết khối", "Ngưỡng nguy cơ dùng ≥2 hoặc ≥3 tùy nguồn."],
      ["IMPROVE chảy máu", "Mục suy thận vừa ghi 30–50 hoặc 30–59."],
      ["Mehran", "Mức điểm thứ ba ghi 11–15 hoặc 11–16."],
      ["CPOT, BPS, PAINAD, FLACC, COMFORT-B", "Mô tả từng mục ở đây là tóm tắt."],
      ["LANSS, NVPS sửa đổi, COWS, West Haven, BISAP, điểm ICH, điểm Candida, Pitt, HACOR, RUCAM", "Sổ tay chỉ ghi ngưỡng, chưa có bảng mục đầy đủ."],
      ["PRE-DELIRIC, E-PRE-DELIRIC, GRACE, APACHE II, mNUTRIC, Lille", "Cần công cụ tính, không chấm tay được."]
    ]
  },
  {
    id:"score-sources",section:"12",title:"Tài liệu tham khảo",
    lead:"Danh mục 31 nguồn chính trong sổ tay thang điểm. Chưa đối chiếu độc lập từng tài liệu.",
    table:[
      ["Tác giả", "Tài liệu"],
      ["Devlin JW, et al", "\"Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption in Adult Patients in the ICU.\" Critical Care Medicine, 2018."],
      ["Ely EW, et al", "\"Monitoring Sedation Status Over Time in ICU Patients: Reliability and Validity of the Richmond Agitation-Sedation Scale (RASS).\" JAMA, 2003."],
      ["Robinson BR, et al", "\"Psychometric Analysis of Subjective Sedation Scales in Critically Ill Adults.\" Critical Care Medicine, 2013."],
      ["Wijdicks EF, et al", "\"Validation of a New Coma Scale: The FOUR Score.\" Annals of Neurology, 2005."],
      ["Azzam PN, Alam A", "\"Pain in the ICU.\" Journal of Intensive Care Medicine, 2012."],
      ["Chanques G, et al", "\"Psychometric Comparison of Three Behavioural Scales for the Assessment of Pain in Critically Ill Patients Unable to Self-Report.\" Critical Care, 2014."],
      ["Gélinas C, et al", "\"Validation of the Critical-Care Pain Observation Tool-Neuro in Brain-Injured Adults in the Intensive Care Unit.\" Critical Care, 2021."],
      ["Miranda F, et al", "\"Confusion Assessment Method for the Intensive Care Unit (CAM-ICU) for the Diagnosis of Delirium in Adults in Critical Care Settings.\" Cochrane Database of Systematic Reviews, 2023."],
      ["Wilson JE, et al", "\"Delirium.\" Nature Reviews Disease Primers, 2020."],
      ["Murray MJ, et al", "\"Clinical Practice Guidelines for Sustained Neuromuscular Blockade in the Adult Critically Ill Patient.\" Critical Care Medicine, 2016."],
      ["Singer M, et al", "\"The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3).\" JAMA, 2016."],
      ["Ranzani OT, et al", "\"Development and Validation of the Sequential Organ Failure Assessment (SOFA)-2 Score.\" JAMA, 2025."],
      ["Moreno R, et al", "\"Rationale and Methodological Approach Underlying the Development of the Sequential Organ Failure Assessment (SOFA)–2 Score: A Consensus Statement.\" JAMA Network Open, 2025."],
      ["KDIGO", "\"Clinical Practice Guideline for Acute Kidney Injury.\" 2012."],
      ["ARDS Definition Task Force", "\"Acute Respiratory Distress Syndrome: The Berlin Definition.\" JAMA, 2012."],
      ["Van Gelder IC, et al", "\"2024 ESC Guidelines for the Management of Atrial Fibrillation.\" European Heart Journal, 2024."],
      ["Joglar JA, et al", "\"2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation.\" Journal of the American College of Cardiology, 2024."],
      ["O'Brien EC, et al", "\"The ORBIT Bleeding Score: A Simple Bedside Score to Assess Bleeding Risk in Atrial Fibrillation.\" European Heart Journal, 2015."],
      ["Tisdale JE, et al", "\"Development and Validation of a Risk Score to Predict QT Interval Prolongation in Hospitalized Patients.\" Circulation: Cardiovascular Quality and Outcomes, 2013."],
      ["Kahn SR, et al", "\"Prevention of VTE in Nonsurgical Patients: Antithrombotic Therapy and Prevention of Thrombosis, 9th Ed.\" Chest, 2012."],
      ["Gould MK, et al", "\"Prevention of VTE in Nonorthopedic Surgical Patients: Antithrombotic Therapy and Prevention of Thrombosis, 9th Ed.\" Chest, 2012."],
      ["Schünemann HJ, et al", "\"American Society of Hematology 2018 Guidelines for Management of Venous Thromboembolism: Prophylaxis for Hospitalized and Nonhospitalized Medical Patients.\" Blood Advances, 2018."],
      ["Viarasilpa T, et al", "\"Prediction of Symptomatic Venous Thromboembolism in Critically Ill Patients: The ICU-Venous Thromboembolism Score.\" Critical Care Medicine, 2020."],
      ["Villiger R, et al", "\"Prediction of In-Hospital Bleeding in Acutely Ill Medical Patients: External Validation of the IMPROVE Bleeding Risk Score.\" Thrombosis Research, 2023."],
      ["MacLaren R, et al", "\"Society of Critical Care Medicine and American Society of Health-System Pharmacists Guideline for the Prevention of Stress-Related Gastrointestinal Bleeding in Critically Ill Adults.\" Critical Care Medicine, 2024."],
      ["Mehran R, et al", "\"A Simple Risk Score for Prediction of Contrast-Induced Nephropathy After Percutaneous Coronary Intervention.\" Journal of the American College of Cardiology, 2004."],
      ["American Society of Addiction Medicine", "\"Clinical Practice Guideline on Alcohol Withdrawal Management.\" 2020."],
      ["Pace CA, Samet JH", "\"Substance Use Disorders.\" Annals of Internal Medicine, 2016."],
      ["Crabb DW, et al", "\"Diagnosis and Treatment of Alcohol-Associated Liver Diseases: 2019 Practice Guidance From the American Association for the Study of Liver Diseases.\" Hepatology, 2020."],
      ["Louvet A, et al", "\"Management of Alcohol-Related Liver Disease: The French Association for the Study of the Liver and the French Alcohol Society Clinical Guidelines.\" Liver International, 2022."],
      ["García-Cortés M, et al", "\"Evaluation of Naranjo Adverse Drug Reactions Probability Scale in Causality Assessment of Drug-Induced Liver Injury.\" Alimentary Pharmacology & Therapeutics, 2008."]
    ]
  }
];
