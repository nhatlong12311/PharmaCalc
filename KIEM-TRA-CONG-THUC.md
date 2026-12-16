# Đối chiếu công thức PharmaCalc với 5 sổ tay ICU

Đợt kiểm tra này xuất phát từ mã trên `main` tại `0ffe947`. Phạm vi gồm ba tab tính chính, 38 biểu mẫu tính và 40 biểu mẫu thang điểm trong Sổ tay ICU, các hàm tính trung gian và các bảng liên quan. Số liệu trong báo cáo là ca mô phỏng cho người lớn.

**Giới hạn sử dụng** · Đã đối chiếu công thức, đơn vị, nhánh, ngưỡng và ví dụ với năm tệp được cung cấp. Chưa thẩm định lâm sàng, chưa kiểm chứng từng nguồn y văn, nhãn thuốc hay quy trình của cơ sở. Không lấy ví dụ trong báo cáo làm y lệnh.

## Nguồn đối chiếu

Mã nhận diện là 12 ký tự đầu của SHA-256 trên từng tệp DOCX. Tổng cộng có 64 bảng. Các tệp gốc được giữ ngoài kho mã công khai.

| Sổ tay | Mã nhận diện | Bảng | Phần được rà soát |
|---|---|---:|---|
| 1. Công thức dược lâm sàng ICU (2) | `168cb2c85a58` | 12 | Mục 1–2 về cơ thể và thận, 3–7 về dược động học và kháng sinh, 8–10 về lọc máu và ECMO, 11–13 về các phép tính khác, 14 về bảng kiểm |
| 2. Tính liều thuốc CRRT, công thức và bảng hệ số | `3c769188cb71` | 9 | Dòng dịch, pha loãng, FF, hệ số của 20 mục và 16 dòng phác đồ, cách kết hợp thanh thải và ca meropenem |
| 3. Bơm tiêm, tương kỵ và chống đông | `c91f9680f8f8` | 10 | Mục 1–2 về tốc độ, liều, NEE và VIS. Mục 3–4 và 6 làm căn cứ cho hai bảng lưu ý, gồm 18 thuốc và các điểm kiểm tra chống đông |
| 4. Thang điểm dược sĩ ICU | `1dfa2bcf3223` | 21 | 40 biểu mẫu chấm điểm, phân loại hoặc cộng thành phần và 17 mục tra cứu. SOFA và SOFA-2 đối chiếu riêng từng bảng |
| 5. Vancomycin CRRT và truyền liên tục | `2ff3da69f1a9` | 12 | Mục 1–6 về khởi đầu, TDM, truyền ngắt quãng, truyền liên tục, bắt đầu và ngừng lọc |

## Kết quả kiểm tra các ca mẫu

Tính bằng giá trị chưa làm tròn. Cột kết quả dưới đây giữ số chữ số phù hợp cho việc đối chiếu. Giao diện có thể hiển thị ít chữ số hơn.

| Nguồn | Phép thử | Kết quả và cách xử lý |
|---|---|---|
| 1, mục 1–2.2 | Nam, 60 tuổi, 165 cm, 80 kg, SCr 1,4 mg/dL | BMI 29,385. IBW 61,466 kg và AdjBW 68,8796 kg. Mặc định cũ dùng 80 kg cho 63,49 mL/phút. Chọn theo BMI cho **54,67 mL/phút**, phù hợp ví dụ khoảng 55. |
| 1, mục 2.3–2.5 | CKD-EPI 2021, CrCl niệu, KeGFR | eGFR 57,54 mL/phút/1,73 m², sau quy đổi 63,69 mL/phút. Mẫu niệu 800 mL trong 8 giờ cho 53,57 mL/phút. Ví dụ động học cho 9,41 mL/phút. |
| 1, mục 2.7 | D3C, SCr từ 1,6 lên 1,8 mg/dL trong 4 giờ | Số 21,5 mL/phút trong sổ tay khớp khi dùng khoảng 68,9 kg cho tốc độ sinh creatinin và 80 kg cho thể tích. Dùng 80 kg cho cả hai cho 28,76 mL/phút. Giữ hai ô và cảnh báo khi khác nhau. |
| 1, mục 4.1 | Vancomycin khởi đầu, 80 kg, CrCl 55 mL/phút | CL 2,8028 L/giờ. Với AUC đích 500, kết quả lý thuyết 1.401,4 mg/ngày. Không tự làm tròn thành lịch dùng. |
| 1, mục 4.2 | 1.000 mg mỗi 12 giờ, truyền 1 giờ, C₁ 38 và C₂ 20 mg/L, lấy sau cuối truyền 1 và 10,5 giờ | Đỉnh 40,66 và đáy 19,34 mg/L. AUC₂₄ **691,12 mg·giờ/L**, liều ngày theo tỷ lệ đích 500 là 1.446,94 mg. Mô hình cũ cho 715,25 mg·giờ/L và được giữ riêng. Với ví dụ này, tốc độ 1.000 mg/giờ vượt mốc 10 mg/phút của tệp 5 nên ứng dụng vẫn cảnh báo. |
| 1, mục 5 | Hartford với ca mẫu, kiểm tra 120% IBW và các mốc CrCl | 482,16 mg, khoảng 36 giờ, sổ tay làm tròn khoảng 480 mg. Kiểm tra dưới 20, tại 20, 40 và 60 mL/phút. Mục 5.3 không ấn định cách chọn cân nặng cho amikacin nên yêu cầu nhập cân nặng tính liều đã xác nhận. |
| 1, mục 6–7 | Colistin và beta-lactam | CrCl 54,67 thuộc bậc 50 đến dưới 60, tương ứng 245 mg CBA/ngày và 7,4 MIU trong bảng. Giữ 11 bậc. Dừng ở khoảng trống 0 < CrCl < 5. fT>MIC cần dữ liệu theo thời gian, không suy ra từ một nồng độ. |
| 1, mục 8.2–8.3 | Dịch thải 2.100 mL/giờ, Sc 0,8 | 28 mL/phút khi bù sau, 25,02 mL/phút khi bù trước 1.000 mL/giờ với Qb 200 mL/phút và Hct 30%. Ví dụ meropenem bù sau dùng Sc 0,9 cho CL toàn phần 99,73 mL/phút. |
| 2, mục 2–4 và 7 | Meropenem, CVVHDF, Qb 180 mL/phút, Hct 30%, bù trước, CrCl niệu 15,6 | CL toàn phần **97,77 mL/phút**. Css đích 8 và 16 mg/L cho 1.126,34 và 2.252,68 mg/24 giờ. Ví dụ này dùng thông số máy và giá trị CrCl khác ca bù sau ở tệp 1. |
| 1, mục 11–13 | Calci, khoảng trống anion, Winter, FENa và quy đổi bơm | Calci 9,2 mg/dL. AG 26, sau hiệu chỉnh 31. PaCO₂ dự kiến 24–28 mmHg. FENa 0,27%. Bơm 4 mg/50 mL, 80 kg, 0,2 mcg/kg/phút cho 12 mL/giờ. |
| 3, mục 1 và 4.2 | Bơm 200 mcg/mL và heparin 500 đơn vị/mL, 60 kg | 5 mL/giờ tương ứng 0,27778 mcg/kg/phút. Chiều ngược, 0,25 mcg/kg/phút cho 4,5 mL/giờ. Heparin 18 đơn vị/kg/giờ cho 2,16 mL/giờ. Ví dụ 70 kg dùng 7 × 200 / (70 × 60) = 0,3333 thay vì nhân hệ số đã làm tròn 0,048. |
| 1, mục 12 và 3, mục 2 | NEE và VIS | Ví dụ Goradia cho 0,275. Ví dụ Kotani cho 0,475 mcg/kg/phút. Hai ví dụ khác đầu vào. Hệ số phenylephrin lần lượt là 0,1 và 0,06. Khi tính VIS với ca thứ hai và 60 kg, vasopressin 0,03 đơn vị/phút được chia cho 60, VIS bằng 45. |
| 4, mục 2–9 | Tiêu chí và phân nhóm thang điểm | CPOT bắt buộc tiêu chí phù hợp đường thở. CAM-ICU dừng khi đã đủ kết luận. RSBI phân biệt mL và L. Kiểm tra các mốc phân loại ở VAS, Maddrey, ROX, RSBI và tỷ số P/F. |
| 5, mục 6.1 | 80 kg, CVVHDF, Sc 0,7, CrCl niệu 15,6 mL/phút | CL 2,334504 L/giờ cho 1.167,25 mg/ngày. Sổ tay làm tròn CL còn 2,33 nên cho 1.165. Hai mẫu 30 và 22 mg/L ở giờ 3 và 11,5 từ đầu truyền cho AUC₂₄ **638,65 mg·giờ/L** so với 638,5 trong bảng. Thời gian truyền 1 giờ suy ra từ AUC pha truyền. |
| 5, mục 6.2 | Truyền liên tục 50 mg/giờ, Css đo 26,6 và đích 22 mg/L | AUC₂₄ 638,4 mg·giờ/L. Tốc độ theo tỷ lệ 41,353 mg/giờ tương ứng 992,48 mg/ngày. Mức 1.000 mg/ngày là phương án làm tròn để đối chiếu. |
| 5, mục 6.3 | Ngừng lọc 4 giờ mỗi ngày | Css khoảng 25,5 mg/L khi dùng CL đo khoảng 1,88 L/giờ trừ phần lọc bị mất. Dùng Matzke cộng CL lọc bình quân cho khoảng 19,96 mg/L. Không trộn hai nguồn thanh thải. |

## Các điểm chưa thể kết luận từ tài liệu

- **Mốc giờ.** TDM vancomycin trên thanh chính nhập giờ từ cuối truyền. Vancomycin trong CRRT nhập từ đầu truyền. Ca tệp 5 nhập 2 và 10,5 giờ sau cuối truyền sẽ cho cùng AUC như 3 và 11,5 giờ từ đầu truyền. Aminoglycosid tính giờ từ đầu truyền.
- **Suy diễn khi lọc máu.** Daptomycin, levofloxacin, ciprofloxacin, acyclovir và ganciclovir có hệ số nhưng chưa được xếp vào nhóm tính liều trực tiếp theo đích trong mục 5 của tệp 2. Các phép tính liều này có nhãn ngoại suy. Ở người vô niệu, hệ số Matzke cho 3,66 mL/phút khác mức 14–17 trong bảng hệ số. Cần đối chiếu TDM.
- **Phiếu điểm.** RASS đúng 10 giây chưa phân định rõ. SOFA có mốc bilirubin 12 và creatinin 5 cần tra lại. SOFA-2 cần kiểm tra mốc tiểu cầu ở mức 3 điểm. Với P/F, quy ước ở mốc 100 là nặng, ở 200 là vừa do khoảng trong tài liệu chồng nhau. Một số biểu mẫu chỉ cộng điểm thành phần đã chấm theo phiếu gốc.
- **Phạm vi tài liệu.** Nồng độ bơm tiêm mẫu dựa trên ống giả định. Mục tương kỵ và chống đông chỉ tóm tắt thông tin tra cứu. Khoảng aPTT phụ thuộc thuốc thử tại cơ sở. Không suy ra tương hợp từ việc thiếu dữ liệu. Các đề xuất viết thêm ở mục 5 tệp 3 chưa có nguồn riêng. Mô hình PharmaDesk cũ và bảng nhãn cefiderocol là nguồn riêng ngoài năm tệp.
- **Giá trị nhập.** Hct nhập theo phần trăm. Với các trường dễ nhầm hàng nghìn, nhập `2100` thay vì `2.100`. Đổi đơn vị hoặc nhánh sẽ bỏ số đo không còn dùng. Đổi đơn vị SCr ở tab chính sẽ quy đổi số đã nhập. Các hệ số SI làm tròn của Cockcroft–Gault có thể làm thay đổi kết quả sát mốc.

## Kiểm thử lại

Từ thư mục gốc với Node.js 24 và Python 3.10 trở lên, chạy lần lượt các lệnh sau.

```sh
npm ci
npm run build:web
npm test
python3 tests/verify-renal.py
```

- **287/287 kiểm thử tự động đạt** trong toàn bộ dự án, bao gồm cả các kiểm thử thư viện thuốc và ngoại tuyến.
- **5.000/5.000 ca ngẫu nhiên có thể tái tạo** khớp phép tính độc lập dùng số thập phân `Decimal` cho cách chọn cân nặng, CrCl và bậc colistin. Sai số tuyệt đối dưới 10⁻⁸ cho cân nặng tính và CrCl. Bậc liều phải khớp chính xác.
- **Giao diện Chromium** đã chạy ví dụ của 78 biểu mẫu trong sổ tay ở chiều rộng 320 px, tám tổ hợp cách truyền và giai đoạn vancomycin CRRT, ba tab tính chính và các luồng tiêu biểu ở 390 và 1.280 px. Đã thử đổi chế độ, xóa xác nhận cũ, khôi phục lịch sử và mở lại thư viện khi ngoại tuyến. Chưa thử trên thiết bị iOS hoặc Android thật.

## Danh sách biểu mẫu trong Sổ tay ICU

Bảng dưới ghi kết quả đầu tiên hiển thị khi nhấn **Dùng ví dụ** ở chế độ mặc định rồi tính. Đây là mốc kiểm tra giao diện. Các ví dụ do ứng dụng dựng để thử không nhất thiết xuất hiện trong tệp Word. Các ca có số liệu đối chiếu trực tiếp nằm ở phần trên.

### Lọc máu liên tục

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Liều thuốc khi CRRT | Tệp 2, mục 7 | Duy trì truyền liên tục ước tính | 1126,34 mg/24 giờ |

### Thận và cân nặng

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| CrCl đo qua nước tiểu | Tệp 1, mục 2.4 | CrCl đo được | 53,6 mL/phút |
| CKD-EPI 2021 và eGFR tuyệt đối | Tệp 1, mục 2.3 | eGFR tuyệt đối | 63,7 mL/phút |
| Cân nặng, BMI và diện tích da | Tệp 1, mục 1 | BMI | 29,4 kg/m² |
| GFR động học (KeGFR) | Tệp 1, mục 2.5 | KeGFR | 9,4 mL/phút |
| CrCl sau ngừng CRRT (D3C) | Tệp 1, mục 2.7 | CrCl động học | 21,5 mL/phút |
| Cockcroft–Gault theo BMI | Tệp 1, mục 2.2 | CrCl theo sổ tay | 54,7 mL/phút |
| Điểm ARCTIC sàng lọc ARC | Tệp 1, mục 2.6 | ARCTIC | 5 điểm |

### Kháng sinh và lọc máu

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Liều polymyxin B | Tệp 1, mục 6.2 | Nạp · mức thấp | 160 mg |
| Đích PK/PD của beta-lactam | Tệp 1, mục 7 | Nồng độ tự do 4 × MIC | 8 mg/L |
| Liều bổ sung sau lọc | Tệp 1, mục 9.1 | Liều bổ sung lý thuyết | 200 mg |

### Điện giải và toan kiềm

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Natri hiệu chỉnh theo glucose | Tệp 1, mục 11 | Na⁺ hiệu chỉnh (hệ số 2,4) | 140 mmol/L |
| Thiếu nước tự do | Tệp 1, mục 11 | Thiếu nước tự do | 6,86 L |
| Biến thiên Na⁺ theo Adrogué–Madias | Tệp 1, mục 11 | ΔNa⁺ cho 1 L dịch | 8,18 mmol/L |
| Calci hiệu chỉnh theo albumin | Tệp 1, mục 11 | Calci hiệu chỉnh | 9,2 mg/dL |
| Khoảng trống anion (AG) | Tệp 1, mục 11 | AG | 26 mmol/L |
| PaCO₂ dự kiến theo HCO₃⁻ | Tệp 1, mục 11 | PaCO₂ dự kiến | 26 mmHg |
| Mức tăng Na⁺ trong 24 giờ | Tệp 1, mục 11 | Thay đổi Na⁺ trong 24 giờ | 9 mmol/L |
| Áp lực thẩm thấu và khoảng trống | Tệp 1, mục 11 | Độ thẩm thấu tính | 296 mOsm/kg |
| Tỷ số delta | Tệp 1, mục 11 | Tỷ số delta | 1,58 |
| Phân suất thải natri (FENa) | Tệp 1, mục 11 | FENa | 0,27 % |
| Phân suất thải urê (FEUrê) | Tệp 1, mục 11 | FEUrê | 35 % |
| Ước tính thay đổi kali sau KCl | Tệp 1, mục 11 | Mức tăng K⁺ ước tính | 0,1 mEq/L |
| Quy đổi magnesi sulfat | Tệp 1, mục 11 | Mg²⁺ quy đổi | 8,12 mEq |

### Bơm tiêm và chống đông

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Liều và tốc độ bơm tiêm điện | Tệp 1, mục 12 và tệp 3, mục 1 | Tốc độ bơm | 12 mL/giờ |
| Noradrenalin tương đương (NEE) và VIS | Tệp 1, mục 12 và tệp 3, mục 2 | NEE · Goradia 2021 | 0,275 mcg/kg/phút |

### Tim mạch và hô hấp

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Huyết áp trung bình (MAP) | Tệp 1, mục 12 | Huyết áp trung bình | 90 mmHg |
| QTc và hiệu chỉnh QRS rộng | Tệp 1, mục 12 | QTc Fridericia | 522 ms |
| Tỷ số PaO₂/FiO₂ (P/F) | Tệp 1, mục 12 | Tỷ số P/F | 200 mmHg |
| QTc trung bình khi rung nhĩ | Tệp 1, mục 12 | QTc trung bình | 445 ms |
| Chênh áp oxy phế nang – động mạch | Tệp 1, mục 12 | Chênh áp A–a | 14,7 mmHg |

### Quy đổi thuốc và dinh dưỡng

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Quy đổi đơn vị colistin | Tệp 1, mục 6.1 | Triệu đơn vị | 1 MIU |
| Quy đổi glucocorticoid | Tệp 1, mục 13 | Prednisolon tương đương | 5 mg |
| Quy đổi opioid tĩnh mạch | Tệp 1, mục 13 | Fentanyl IV tương đương lý thuyết | 100 mcg |
| Năng lượng từ propofol, dextrose và citrat | Tệp 1, mục 13 | Propofol 1% | 396 kcal/ngày |
| Phenytoin hiệu chỉnh | Tệp 1, mục 11 | Phenytoin hiệu chỉnh | 16 mg/L |
| Quy đổi polymyxin B | Tệp 1, mục 6.2 | Khối lượng | 50 mg |
| Cân bằng nitơ | Tệp 1, mục 13 | Cân bằng nitơ | -2 g N/ngày |

### An thần, ý thức, đau và sảng

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| RASS · Kích động và an thần | Tệp 4, mục 2.1 | RASS | -2 điểm |
| Ramsay · An thần | Tệp 4, mục 2.2 | Ramsay | 3 điểm |
| Glasgow và GCS-P | Tệp 4, mục 3 | Glasgow | 14 điểm |
| FOUR · Ý thức | Tệp 4, mục 3 | Tổng điểm | 12 điểm |
| NRS · Đau tự báo cáo | Tệp 4, mục 4.1 | NRS | 4 điểm |
| VAS · Đau tự báo cáo | Tệp 4, mục 4.1 | VAS | 45 mm |
| CPOT · Đau qua hành vi | Tệp 4, mục 4.2 | CPOT | 3 điểm |
| BPS và BPS-NI · Đau qua hành vi | Tệp 4, mục 4.3 | BPS-NI | 5 điểm |
| PAINAD · Đau ở người sa sút trí tuệ | Tệp 4, mục 4.4 | Tổng điểm | 2 điểm |
| CAM-ICU · Sàng lọc sảng | Tệp 4, mục 5 | CAM-ICU | Dương tính |
| ICDSC · Sàng lọc sảng | Tệp 4, mục 5 | Tổng điểm | 4 điểm |
| TOF · Theo dõi giãn cơ | Tệp 4, mục 5 | TOF | 2 / 4 |

### Suy tạng và độ nặng

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| SOFA gốc | Tệp 4, mục 6.1 | SOFA gốc | 8 điểm |
| SOFA-2 (2025) | Tệp 4, mục 6.2 | SOFA-2 (2025) | 9 điểm |
| qSOFA | Tệp 4, mục 6.3 | Tổng điểm | 2 điểm |
| Child-Pugh | Tệp 4, mục 6.3 | Tổng điểm | 8 điểm |
| CURB-65 | Tệp 4, mục 6.3 | Tổng điểm | 3 điểm |
| Chỉ số sốc | Tệp 4, mục 6.3 | Chỉ số sốc | 1,1 |

### Tim mạch, huyết khối và chảy máu

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| CHA₂DS₂-VASc và CHA₂DS₂-VA | Tệp 4, mục 7 | CHA₂DS₂-VASc | 3 điểm |
| HAS-BLED · Nguy cơ chảy máu | Tệp 4, mục 7 | Tổng điểm | 3 điểm |
| ORBIT · Nguy cơ chảy máu | Tệp 4, mục 7 | Tổng điểm | 3 điểm |
| Killip · Phân độ suy tim | Tệp 4, mục 7 | Độ Killip | III |
| RCRI · Nguy cơ tim mạch trước mổ | Tệp 4, mục 7 | Tổng điểm | 2 điểm |
| Wells · Thuyên tắc phổi | Tệp 4, mục 7 | Tổng điểm | 4 điểm |
| sPESI · Tiên lượng thuyên tắc phổi | Tệp 4, mục 7 | Tổng điểm | 1 điểm |
| 4T · Giảm tiểu cầu do heparin | Tệp 4, mục 7 | Tổng điểm | 5 điểm |
| Tisdale · Nguy cơ kéo dài QTc | Tệp 4, mục 7 | Tổng điểm | 10 điểm |

### Dự phòng

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| Padua · Huyết khối nội khoa | Tệp 4, mục 8.2 | Tổng điểm | 4 điểm |
| IMPROVE · Huyết khối nội khoa | Tệp 4, mục 8.3 | Tổng điểm | 4 điểm |
| ICU-VTE · Huyết khối ở hồi sức | Tệp 4, mục 8.3 | Tổng điểm | 13 điểm |
| Khorana · Huyết khối khi hóa trị | Tệp 4, mục 8.3 | Tổng điểm | 2 điểm |
| IMPROVE · Chảy máu khi dự phòng | Tệp 4, mục 8.4 | Tổng điểm | 7 điểm |
| Loét do căng thẳng sinh lý · Yếu tố nguy cơ | Tệp 4, mục 8.6 | Số yếu tố nguy cơ | 1 / 3 |
| Braden · Loét tì đè | Tệp 4, mục 8.6 | Tổng điểm | 14 điểm |
| Morse · Nguy cơ té ngã | Tệp 4, mục 8.6 | Tổng điểm | 60 điểm |

### Đánh giá theo tình huống

| Biểu mẫu | Mục | Chỉ số đầu tiên | Giá trị mẫu |
|---|---|---|---|
| CIWA-Ar · Mức độ cai rượu | Tệp 4, mục 9.1 | Tổng điểm CIWA-Ar | 13 điểm |
| Maddrey sửa đổi · Viêm gan do rượu | Tệp 4, mục 9.2 | Maddrey sửa đổi | 33,6 điểm |
| Naranjo · Phản ứng có hại của thuốc | Tệp 4, mục 9.3 | Tổng điểm Naranjo | 7 điểm |
| RSBI · Thở nhanh nông | Tệp 4, mục 9 | RSBI | 60 lần/phút/L |
| ROX · Oxy lưu lượng cao | Tệp 4, mục 9 | Chỉ số ROX | 5,222 |
