// Tính liều thuốc trong CRRT, mục 1–2 và 8–9. Các mốc theo từng nguồn
// giúp đối chiếu khi đọc kết quả, không tự thay đổi thông số hoặc liều.
export const flowTerms=[
  ['Qb · Lưu lượng máu', 'Tốc độ bơm máu qua quả lọc (blood flow rate), thường 150–250 mL/phút ở người lớn. Dùng ở cả ba phương thức.'],
  ['Qr · Dịch thay thế', 'Dịch bù vô khuẩn (replacement fluid) truyền vào đường máu ngoài cơ thể để bù lượng huyết tương đã siêu lọc trong CVVH và CVVHDF.'],
  ['Qd · Dịch thẩm tách', 'Dịch thẩm tách (dialysate) chảy ngược chiều máu ở phía bên kia màng trong CVVHD và CVVHDF. Dịch này không trộn vào máu.'],
  ['Qnet · Dịch rút ròng', 'Lượng dịch thực sự lấy khỏi người bệnh (net ultrafiltration) ở cả ba phương thức.'],
  ['Qeff · Dịch thải', 'Tổng lưu lượng vào túi thải (effluent) ở cả ba phương thức. Qeff = bù trước màng + bù sau màng + Qd + Qnet.'],
  ['CVVH · Đối lưu', 'Chênh lệch áp lực đẩy nước huyết tương qua màng và kéo theo chất tan. CVVH cần dịch thay thế để bù lượng siêu lọc lớn.'],
  ['CVVHD · Khuếch tán', 'Chất tan đi từ máu sang dịch thẩm tách theo chênh lệch nồng độ. CVVHD không dùng dịch thay thế nên không có bù trước hoặc sau màng.'],
  ['CVVHDF · Kết hợp', 'Cả đối lưu và khuếch tán cùng tham gia lọc. Máy dùng cả dịch thay thế và dịch thẩm tách.'],
  ['Vị trí bù dịch', 'Với CVVH và phần đối lưu của CVVHDF, có thể bù trước màng, sau màng hoặc chia dịch bù cho cả hai vị trí nếu máy cho phép.'],
  ['Dịch thải trung bình trong 24 giờ', 'Lấy Qeff khi chạy nhân số giờ chạy thực tế rồi chia 24. Nếu máy luôn chạy đúng lưu lượng kê đơn, tỷ lệ thời gian chạy tương ứng với tỷ lệ dịch thải thực nhận so với kê đơn. Tài liệu nêu mốc trên 80%.'],
  ['Thanh thải đối lưu khi chạy', 'Hệ số pha loãng F = Qp / (Qp + bù trước màng). Với Quf tính bằng mL/giờ, CL đối lưu (mL/phút) = SC × Quf × F / 60. SC là hệ số sàng của thuốc.'],
  ['Liều lọc thực nhận', 'Tính theo lưu lượng dịch thải trên mỗi kg cân nặng. KDIGO 2012 khuyến cáo thực nhận 20–25 mL/kg/giờ. Mức kê thường là 25–30 mL/kg/giờ để bù thời gian máy ngừng.']
];

// Mỗi hàng lần lượt là đặc điểm, bù trước màng, bù sau màng.
export const dilutionRows=[
  ['Vị trí truyền', 'Tiền pha loãng (pre-dilution). Bù dịch trước khi máu vào quả lọc.', 'Hậu pha loãng (post-dilution). Bù dịch khi máu đã ra khỏi quả lọc.'],
  ['Nồng độ chất tan và thuốc lúc vào', 'Thấp hơn nồng độ trong huyết tương do pha loãng.', 'Bằng nồng độ trong huyết tương.'],
  ['Thanh thải với cùng lượng dịch', 'Thấp hơn. Cần nhiều dịch bù hơn để đạt cùng thanh thải.', 'Cao nhất. Thanh thải chất tan nhỏ gần bằng lưu lượng siêu lọc.'],
  ['Hematocrit và protein', 'Giảm trước khi máu vào màng.', 'Tăng dần dọc quả lọc do cô đặc máu.'],
  ['Đông màng và tắc lỗ màng', 'Nguy cơ có thể thấp hơn, bằng chứng còn hạn chế.', 'Nguy cơ cao hơn, nhất là khi phân suất lọc gần giới hạn.'],
  ['Yếu tố giới hạn', 'Pha loãng làm giảm hiệu quả lọc. Cần lưu lượng máu cao.', 'Phân suất lọc và lưu lượng máu đạt được qua catheter.'],
  ['Hệ số pha loãng', 'Nhân thanh thải đối lưu với Qp / (Qp + bù trước màng).', 'Hệ số bằng 1 khi chỉ bù sau màng.']
];

export const flowLimits=[
  ['Hiệu quả khi bù trước màng', 'Với Qb ≤150 mL/phút và liều đích ≥25 mL/kg/giờ, hiệu quả lọc thường giảm 15–20% ở CVVHDF và ≥30% ở CVVH.'],
  ['Phân suất lọc (FF)', 'FF là tỷ lệ nước huyết tương bị rút khi máu qua quả lọc, phản ánh mức cô đặc máu. FF = Quf / (Qp + bù trước màng). Khi chỉ bù sau màng, mẫu số còn Qp nên FF cao hơn với cùng Quf.'],
  ['Lưu lượng huyết tương (Qp)', 'Với Qb tính bằng mL/phút và hematocrit (Hct) nhập theo %, Qp (mL/giờ) = Qb × 60 × (1 − Hct/100).'],
  ['Tổng siêu lọc (Quf)', 'Quf = bù trước màng + bù sau màng + Qnet. Không cộng dịch thẩm tách vào Quf.'],
  ['Các mốc FF theo nguồn', 'CVVH chỉ bù sau màng có mốc FF ≤25% (Claure-Del Granado và Clark 2021). Các nguồn khác nêu FF <30% (Neri 2016, Neyra và Tolwani 2021) hoặc FF <20% (Mann 2022).'],
  ['Tỷ số cô đặc', 'Neri 2016 nêu Quf / (Qb + bù trước màng) dưới 20–25%. Tỷ số này dùng lưu lượng máu toàn phần. Đổi Qb sang mL/giờ trước khi tính.'],
  ['Tỷ số lưu lượng', 'Quy về cùng đơn vị. Với bù trước màng, Qb / lưu lượng bù trước ≥6. Với CVVHD, Qb / Qd ≥2,5 (Neyra và Tolwani 2021).'],
  ['Hct sau màng', 'FF 25–30% tương ứng Hct sau màng khoảng 40%. Hct sau màng trên 40–50% đi kèm nguy cơ đông màng cao hơn. Rút dịch kéo dài có thể làm Hct và FF tăng dù cài đặt giữ nguyên (Murugan 2021, Claure-Del Granado và Clark 2021).'],
  ['Các cách hạ FF', 'Tài liệu nêu tăng Qb, giảm dịch bù, chuyển một phần dịch bù ra trước màng hoặc chuyển một phần liều lọc sang thẩm tách trong CVVHDF.'],
  ['Đông màng còn là vấn đề tranh luận', 'Bù trước có thể không làm thay đổi Hct ở cuối quả lọc. Chưa đủ dữ liệu lâm sàng để khẳng định cách này giúp giảm đông màng (Mann 2022).'],
  ['Tuổi thọ quả lọc', 'So sánh bù trước với bù sau, Uchino ghi nhận 18 so với 13 giờ (p = 0,021). Nurmohamed ghi nhận 29 so với 24 giờ, khác biệt không có ý nghĩa thống kê (Meersch-Dini 2026).'],
  ['Tổng quan Cochrane 2021', 'Tuổi thọ vòng tuần hoàn khi bù trước dài hơn trung bình 9,34 giờ so với bù sau. Khoảng tin cậy 95% từ −2,60 đến 21,29 giờ. Độ chắc chắn thấp, chỉ có 2 nghiên cứu với 47 vòng tuần hoàn (Tsujimoto).'],
  ['CVVHDF không chống đông', 'Wang 2022 ghi nhận khoảng 46 giờ khi bù kết hợp, 32 giờ khi chỉ bù trước và 35 giờ khi chỉ bù sau. Chưa có bằng chứng xác định khi nào nên chọn từng cách. Thực hành còn tùy kinh nghiệm tại cơ sở (Ronco 2015).']
];

export const doseLimits=[
  ['Hệ số và liều ước tính', 'Hệ số là giá trị điển hình từ y văn. Cần đối chiếu liều khởi đầu với nồng độ thuốc đo được. Theo tài liệu, các liều CRRT nêu ở đây đều ngoài nhãn, trừ cefiderocol.'],
  ['Cường độ kê đơn', 'Trong RENAL, kê 40 so với 25 mL/kg/giờ không làm thay đổi rõ thanh thải meropenem qua quả lọc, lần lượt 23 và 21 mL/phút (Roberts DM 2015, Veiga và Paiva 2018).'],
  ['β-lactam trong 24–48 giờ đầu', 'Tài liệu lưu ý chưa giảm liều sớm khi nhiễm khuẩn nặng. Trong nghiên cứu của Seyler, 100% người bệnh dùng cefepim 2 g mỗi 12 giờ không đạt đích trong 48 giờ đầu (Seyler 2011, Hoff 2020).'],
  ['Vancomycin', 'Trong SMARRT, 72% người bệnh có nồng độ đáy vancomycin thấp hơn mức đích cao của nghiên cứu (Roberts JA 2021).'],
  ['Colistin', 'Mức 440 mg CBA/ngày từng cho nồng độ ổn định trung bình 8,07 mg/L, vượt ngưỡng độc (De Pascale 2024).'],
  ['Thanh thải thực tế', 'Màng xuống cấp, đông màng, thời gian máy ngừng và bù trước màng có thể khiến thanh thải thực tế thấp hơn ước tính (Claure-Del Granado và Clark 2021).'],
  ['Khi cần tính lại', 'Hệ số pha loãng phụ thuộc lưu lượng huyết tương. Hct có thể thay đổi trong ngày. Tính lại khi Hct hoặc cài đặt máy thay đổi.']
];

export const crrtSources=[
  "Claure-Del Granado R, Clark WR. \"Continuous Renal Replacement Therapy Principles.\" Seminars in Dialysis, 2021.",
  "Neri M, và cộng sự. \"Nomenclature for Renal Replacement Therapy in Acute Kidney Injury: Basic Principles.\" Critical Care, 2016.",
  "Neyra JA, Tolwani A. \"CRRT Prescription and Delivery of Dose.\" Seminars in Dialysis, 2021.",
  "Ronco C, và cộng sự. \"Renal Replacement Therapy in Acute Kidney Injury: Controversy and Consensus.\" Critical Care, 2015.",
  "Murugan R, và cộng sự. \"Ultrafiltration in Critically Ill Patients Treated with Kidney Replacement Therapy.\" Nature Reviews Nephrology, 2021.",
  "Meersch-Dini M, và cộng sự. \"Multidisciplinary Guidelines on Renal Replacement Therapy in Intensive Care Medicine.\" Critical Care, 2026.",
  "Tsujimoto Y, và cộng sự. \"Non-pharmacological Interventions for Preventing Clotting of Extracorporeal Circuits During Continuous Renal Replacement Therapy.\" Cochrane Database of Systematic Reviews, 2021.",
  "Wang F, và cộng sự. \"An Evaluation of Different Dilution Modes on Circuit Lifespan During Continuous Veno-venous Hemodiafiltration Without Anticoagulation.\" Seminars in Dialysis, 2022.",
  "Mann L, và cộng sự. \"CVVHD Results in Longer Filter Life than Pre-filter CVVH.\" PLoS One, 2022.",
  "Palevsky PM, và cộng sự. \"KDOQI US Commentary on the 2012 KDIGO Clinical Practice Guideline for Acute Kidney Injury.\" 2013.",
  "Choi G, và cộng sự. \"Principles of Antibacterial Dosing in Continuous Renal Replacement Therapy.\" Critical Care Medicine, 2009.",
  "Jang SM, Awdishu L. \"Drug Dosing Considerations in Continuous Renal Replacement Therapy.\" Seminars in Dialysis, 2021.",
  "Hoff BM, và cộng sự. \"Antibiotic Dosing for Critically Ill Adult Patients Receiving Intermittent Hemodialysis, Prolonged Intermittent Renal Replacement Therapy, and Continuous Renal Replacement Therapy: An Update.\" Annals of Pharmacotherapy, 2020.",
  "Abdul-Aziz MH, và cộng sự. \"Antimicrobial Therapeutic Drug Monitoring in Critically Ill Adult Patients: A Position Paper.\" Intensive Care Medicine, 2020.",
  "Rybak MJ, và cộng sự. \"Therapeutic Monitoring of Vancomycin for Serious Methicillin-Resistant Staphylococcus aureus Infections: A Revised Consensus Guideline.\" American Journal of Health-System Pharmacy, 2020.",
  "Tsuji BT, và cộng sự. \"International Consensus Guidelines for the Optimal Use of the Polymyxins.\" Pharmacotherapy, 2019.",
  "Farrar JE, và cộng sự. \"Correlation of Antimicrobial Fraction Unbound and Sieving Coefficient in Critically Ill Patients on Continuous Renal Replacement Therapy.\" Journal of Antimicrobial Chemotherapy, 2022.",
  "Roberts JA, và cộng sự. \"The Effect of Renal Replacement Therapy and Antibiotic Dose on Antibiotic Concentrations in Critically Ill Patients\" (SMARRT). Clinical Infectious Diseases, 2021.",
  "Food and Drug Administration. Nhãn thuốc Fetroja (cefiderocol)."
];
