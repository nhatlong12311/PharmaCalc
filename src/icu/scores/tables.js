// Mục 6.1. Giữ riêng các dấu bất đẳng thức của phiếu SOFA gốc trong sổ tay.
export const sofaTable=[
  ["Cơ quan", "0", "1", "2", "3", "4"],
  ["PaO2/FiO2", ">400", "≤400", "≤300", "≤200 kèm hỗ trợ hô hấp", "≤100 kèm hỗ trợ hô hấp"],
  ["Tiểu cầu (×10³/µL)", ">150", "≤150", "≤100", "≤50", "≤20"],
  ["Bilirubin (mg/dL)", "<1,2", "1,2–1,9", "2,0–5,9", "6,0–11,9", ">12"],
  ["Tim mạch (mcg/kg/phút)", "Không tụt áp", "MAP <70", "Dopamin ≤5 hoặc dobutamin", "Dopamin >5, hoặc adrenalin hay noradrenalin ≤0,1", "Dopamin >15, hoặc adrenalin hay noradrenalin >0,1"],
  ["Glasgow", "15", "13–14", "10–12", "6–9", "<6"],
  ["Creatinin (mg/dL) hoặc nước tiểu", "<1,2", "1,2–1,9", "2,0–3,4", "3,5–4,9 hoặc <500 mL/ngày", ">5,0 hoặc <200 mL/ngày"]
];

// Mục 6.2. Đọc các ngưỡng tích lũy theo chú thích a (lấy điểm cao nhất).
// Tim mạch 4 điểm phối hợp dùng định nghĩa liều trung bình trong Bảng 3
// của Moreno et al. Bản PMC của Ranzani et al. in “>.02” ở riêng ô này.
export const sofa2Source='Ranzani OT, Singer M, Salluh JIF và cộng sự. JAMA. 2025, 334(23), 2090–2103, bảng 2 và chú thích a–q. DOI 10.1001/jama.2025.20516. Moreno R và cộng sự. JAMA Network Open. 2025, bảng 3. DOI 10.1001/jamanetworkopen.2025.45040. Đính chính về SpO₂/FiO₂, DOI 10.1001/jamanetworkopen.2025.60466. Bản dịch tóm tắt chưa được thẩm định lâm sàng.';
export const sofa2Timing='Trong cùng 24 giờ, mỗi cơ quan chỉ tính một lần theo mức điểm cao nhất.';
export const sofa2Table=[
  ["Cơ quan", "0", "1", "2", "3", "4"],
  ["Thần kinh (Glasgow)", "15, không dùng thuốc trị sảng", "13–14 hoặc 15 khi dùng thuốc trị sảng", "9–12", "6–8", "3–5"],
  ["Hô hấp (PaO₂/FiO₂, mmHg)", ">300", ">225 đến ≤300", ">150 đến ≤225 hoặc ≤150 khi không hỗ trợ nâng cao và không thuộc ngoại lệ", ">75 đến ≤150 có hỗ trợ nâng cao hoặc thuộc ngoại lệ", "≤75 có hỗ trợ nâng cao hoặc thuộc ngoại lệ, hoặc ECMO"],
  ["Tim mạch (tổng noradrenalin và adrenalin, mcg/kg/phút)",
    "MAP ≥70 mmHg, không dùng vận mạch hay thuốc tăng co bóp",
    "MAP <70 mmHg, không dùng vận mạch hay thuốc tăng co bóp (xem ngoại lệ khi thiếu thuốc hoặc giới hạn điều trị)",
    "Tổng >0 đến ≤0,2 không kèm thuốc khác, hoặc chỉ dùng vận mạch hay thuốc tăng co bóp khác (dopamin đơn độc chỉ khi ≤20)",
    "Tổng >0,2 đến ≤0,4 không kèm thuốc khác, hoặc >0 đến ≤0,2 kèm thuốc khác, hoặc dopamin đơn độc >20 đến ≤40",
    "Tổng >0,4, hoặc >0,2 đến ≤0,4 kèm thuốc khác, hoặc dopamin đơn độc >40, hoặc hỗ trợ tuần hoàn cơ học"],
  ["Gan (bilirubin toàn phần, mg/dL)", "≤1,2", ">1,2 đến ≤3", ">3 đến ≤6", ">6 đến ≤12", ">12"],
  ["Thận (creatinin, mg/dL)", "≤1,2 và không có tiêu chí điểm cao hơn", ">1,2 đến ≤2 hoặc nước tiểu <0,5 mL/kg/giờ từ 6 đến <12 giờ", ">2 đến ≤3,5 hoặc nước tiểu <0,5 mL/kg/giờ ≥12 giờ", ">3,5 hoặc nước tiểu <0,3 mL/kg/giờ ≥24 giờ hoặc vô niệu ≥12 giờ", "Đang điều trị thay thế thận hoặc đủ tiêu chí theo SOFA-2"],
  ["Đông máu (tiểu cầu ×10³/µL)", ">150", ">100 đến ≤150", ">80 đến ≤100", ">50 đến ≤80", "≤50"]
];

// Dùng cùng bộ chú thích trong phiếu chấm và bảng tra cứu.
export const sofa2Rules=[
  ["Thiếu dữ liệu", "Ngày đầu, khuyến nghị chung là chấm 0 cho mục thiếu dữ liệu, tùy mục đích đánh giá. Từ ngày thứ hai, dùng giá trị ghi nhận gần nhất nếu thiếu số liệu. Ứng dụng không tự điền điểm."],
  ["An thần và sảng", "Dùng Glasgow cuối cùng trước an thần. Nếu không biết điểm trước an thần, chấm 0. Điều trị sảng bằng thuốc, kể cả ngắn hạn, được ít nhất 1 điểm dù Glasgow là 15."],
  ["Không đánh giá đủ ba thành phần Glasgow", "Dùng đáp ứng vận động tốt nhất. Làm theo lệnh được 0 điểm, định vị đau được 1, rút chi khi đau được 2, gấp bất thường khi đau được 3. Duỗi khi đau, không đáp ứng đau hoặc giật cơ toàn thân được 4 điểm."],
  ["Hỗ trợ hô hấp nâng cao", "Gồm oxy lưu lượng cao qua mũi, CPAP, BiPAP, thở máy không xâm nhập hoặc xâm nhập và thở máy dài hạn tại nhà. Bỏ qua thay đổi tỷ số thoáng qua dưới 1 giờ, chẳng hạn sau hút đờm."],
  ["Ngoại lệ hô hấp", "Không có hỗ trợ nâng cao thì tối đa 2 điểm. Nếu phương tiện không sẵn có hoặc không thể dùng do giới hạn điều trị, chấm theo tỷ số như khi có hỗ trợ. ECMO luôn được 4 điểm hô hấp."],
  ["SpO₂/FiO₂", "Chỉ thay PaO₂/FiO₂ khi thiếu tỷ số này và SpO₂ <98%. Dùng SpO₂ theo % và FiO₂ dạng phân số. Trên 300 được 0 điểm, >250 đến ≤300 được 1, >200 đến ≤250 được 2, >120 đến ≤200 được 3, ≤120 được 4. Mức 3 và 4 áp dụng cùng điều kiện hỗ trợ và ngoại lệ như PaO₂/FiO₂."],
  ["ECMO", "ECMO vì suy hô hấp được 4 điểm hô hấp. Không tính ECMO này vào điểm tim mạch. ECMO vì chỉ định tim mạch được 4 điểm tim mạch và 4 điểm hô hấp, bất kể tỷ số oxy hóa."],
  ["Vận mạch", "Chỉ tính thuốc vận mạch truyền tĩnh mạch liên tục ít nhất 1 giờ. Cộng liều noradrenalin dạng bazơ và adrenalin, tính bằng mcg/kg/phút. Thuốc khác là thuốc vận mạch hoặc tăng co bóp khác."],
  ["Noradrenalin dạng bazơ", "Kiểm tra nhãn chế phẩm. 1 mg dạng bazơ tương đương 2 mg bitartrat monohydrat, 1,89 mg bitartrat khan hoặc 1,22 mg hydroclorid."],
  ["Dopamin là vận mạch duy nhất", "Liều ≤20 mcg/kg/phút được 2 điểm, >20 đến ≤40 được 3 điểm, >40 được 4 điểm."],
  ["Ngoại lệ tim mạch", "Chỉ khi không có sẵn thuốc vận mạch hoặc không thể dùng do giới hạn điều trị, chấm theo MAP (mmHg). Mức ≥70 được 0 điểm, 60–69 được 1, 50–59 được 2, 40–49 được 3, <40 được 4."],
  ["Hỗ trợ tuần hoàn cơ học", "Chấm 4 điểm tim mạch khi dùng ECMO vì chỉ định tim mạch, bóng đối xung động mạch chủ, thiết bị hỗ trợ thất trái hoặc phương tiện hỗ trợ tuần hoàn cơ học khác."],
  ["Điều trị thay thế thận", "Chấm 4 điểm kể cả khi điều trị mạn tính. Với lọc ngắt quãng, tính cả ngày không lọc cho đến khi kết thúc điều trị. Loại trừ lọc chỉ vì nguyên nhân ngoài thận, ví dụ để loại độc chất."],
  ["Chưa điều trị thay thế thận", "Chấm 4 điểm nếu thỏa cả hai nhóm sau. (1) Creatinin >1,2 mg/dL (>110 µmol/L) hoặc nước tiểu <0,3 mL/kg/giờ trong >6 giờ. (2) Kali máu ≥6 mmol/L hoặc toan chuyển hóa với cả pH ≤7,20 và bicarbonat máu ≤12 mmol/L. Không dùng điểm này để quyết định lọc máu."],
  ["Bilirubin toàn phần theo µmol/L", "Theo các mốc in trong bảng gốc, ≤20,6 được 0 điểm, >20,6 đến ≤51,3 được 1, >51,3 đến ≤102,6 được 2, >102,6 đến ≤205 được 3, >205 được 4."],
  ["Creatinin theo µmol/L", "Theo các mốc in trong bảng gốc, ≤110 được 0 điểm, >110 đến ≤170 được 1, >170 đến ≤300 được 2, >300 được 3. Vẫn xét cả nước tiểu và điều trị thay thế thận để chọn điểm cao nhất."],
  ["Mốc liều phối hợp", "Khi phối hợp thuốc khác, tổng liều noradrenalin và adrenalin >0,2 đến ≤0,4 mcg/kg/phút được 4 điểm theo bảng 3 của Moreno và cộng sự. Bản lưu trên PubMed Central của bảng 2 trong bài Ranzani ghi >0,02 ở ô này, khác với định nghĩa liều trung bình trong cùng bảng."]
];
