# Đối chiếu 86 ca mô phỏng ICU

> Báo cáo này lưu số liệu của đợt trước. Xem [kết quả cập nhật cho 17 ca ngắn và 30 ca ECMO](doi-chieu-ecmo.md) về thời gian dừng ca, khí máu, áp lực và đáp ứng khi ngừng dòng.

Đợt đầu ghi 3.792 lần hiển thị từ [các phòng mô phỏng của PulmCritCare](https://pulmcritcare-simulation.vercel.app/) trong 86 lượt theo dõi tự nhiên và 278 lượt chỉnh một thông số hoặc thực hiện một can thiệp. Đợt sau theo dõi thêm một thao tác cho mỗi ca đến 60 giây hoặc đến khi website dừng cập nhật. Mã ca trong bảng thao tác liên kết tới ca gốc.

**Cách xem trong Sổ tay ICU** — Mở ca, chỉnh một thông số, chờ vài giây rồi chạm một ô ở bảng **Theo dõi tại giường**. Bảng chi tiết ghi giá trị trước và ngay sau thao tác, tiếp theo là các mốc 1, 2, 5, 9, 10, 30 và 60 giây đã trôi qua. Khi bấm nhanh nhiều lần cùng nút, giá trị trước là đầu chuỗi và thời gian tính từ lần chỉnh cuối. Đồng hồ tạm dừng khi xem bảng.

## Cách đo và giới hạn

- Dùng Chromium và đồng hồ ảo trong chế độ Free play. Mỗi lượt bắt đầu lại từ đầu. Ở giây thứ 2, bấm một lần trên giao diện gốc và ghi giá trị theo đồng hồ trên máy. Trong ứng dụng tiếng Việt, chạy mô hình 60 bước mỗi giây và áp dụng đúng cài đặt hoặc can thiệp tương ứng. So cùng thời điểm, kể cả khi không can thiệp.
- Mốc +0 là lần hiển thị đầu tiên sau thao tác. Trang gốc có thể đã tính thêm một phần giây trong khi đồng hồ vẫn chỉ cùng một giây. Vì vậy phép đo không xác định độ trễ ở mức mili giây. Ở đợt đầu, M20 dừng tại giây 11 thay vì giây 13. Sau bù dịch, I02 chỉ có dữ liệu tới +1 giây và I14 tới +2 giây. Dấu “—” biểu thị thiếu mẫu. Không nội suy thêm.
- Đợt đầu theo dõi đến giây 13 tính từ khi mở ca. Đợt kéo dài được báo cáo riêng. Chưa kiểm tra mọi tổ hợp cài đặt hay chuỗi xử trí. Bộ số đo này dùng để hiệu chỉnh và kiểm tra hồi quy, không phải bộ kiểm định độc lập.
- Các số trong phần bàn giao có thể khác lần đọc đầu tiên trong mô phỏng. Đối chiếu theo màn hình đang chạy. Tốc độ biến đổi đã rút ngắn cho mục đích giảng dạy. Không sử dụng để điều trị.

## Những khác biệt cần lưu ý

- **Máy thở** — Ở M02, Raw ban đầu là 24 cmH₂O·s/L và auto-PEEP 6 cmH₂O. Khi hút đờm, Raw giảm còn 12, auto-PEEP còn khoảng 4 và giảm dần về 0. Ở M03, PaO₂ ngay sau chỉnh PEEP có thể chênh 27 mmHg vì hai màn hình lấy mẫu ở hai pha khác nhau. Vₜ/kg trên bảng dùng thể tích thở ra mỗi nhịp. M15 phân biệt mục tiêu thể tích hít vào với thể tích thở ra khi rò khí.
- **Thông tim phải** — T06 mô phỏng bít quá mức, T16 mô phỏng sai mốc 0. Bảng cảnh báo các số đo bị ảnh hưởng. Chưa thể diễn giải PVR hoặc PAPi khi áp lực đầu vào chưa đáng tin cậy. Màn hình gốc và mô hình có quy ước khác nhau khi phép tính không hợp lệ.
- **ECMO** — So SpO₂ tay phải riêng với tay phải, đặc biệt E08, E22 và E28. Ở E03, trang gốc hiển thị SpO₂ 85% cùng PaO₂ 145 mmHg. Hai số không phù hợp nếu coi là cùng vị trí và thời điểm. Bảng chính ước tính PaO₂ vùng trên cơ thể từ SpO₂. Chạm **PaO₂ → So sánh với mô phỏng PulmCritCare** để đọc ước tính theo cách hiển thị của bài gốc. Giá trị so sánh tách khỏi cảnh báo và chấm điểm.
- **Áp lực và ngừng dòng** — Giữ Pint = Part + ΔP. Trang gốc có lúc hiển thị Pint thấp hơn Part dù ΔP dương. Khi bơm dừng ở E14 và E19, mô hình giữ ΔP bằng 0 và tăng khí quét không làm tăng thải CO₂ qua màng. Điều này có thể gây chênh lệch PaCO₂ tới 20 mmHg. Tart là nhiệt độ cảm biến trên đường trả.
- **Impella** — I15 dùng CVP trên bảng tại giường. I16 so dòng tim trái cộng bơm CP với chỉ số tương ứng ở bản gốc. Các ô hệ thống cộng thêm dòng VA-ECMO. Với bản cũ, phép so I16 trừ dòng VA trước khi tính CO và CPO. SVR mô phỏng và SVR ước tính từ huyết động có ý nghĩa khác nhau.

## Sai số so với màn hình gốc trong đợt đầu

Mỗi hàng tính trung bình trị tuyệt đối của chênh lệch, sau khi làm tròn theo độ chính xác hiển thị của bản gốc. Cột cũ dùng [bản trước khi sửa](https://github.com/nhatlong12311/PharmaCalc/commit/733014b35eb55fa9856e8967c0e7bb5efc40d74b). Hai cột cuối chỉ xét bản mới. Cột lúc mở ca là sai số tuyệt đối trung bình ở giây 0, trước mọi thao tác. Mỗi đơn vị giữ riêng. Số 0 có nghĩa là khớp ở độ chính xác hiển thị.

| Phòng | Chỉ số | Số mẫu | Cũ | Mới | Lúc mở ca | Chênh lớn nhất |
|---|---|---:|---:|---:|---:|---:|
| Máy thở | Ppeak (cmH₂O) | 1.035 | 5,27 | 0,11 | 0 | 2 |
| Máy thở | Pplat (cmH₂O) | 1.035 | 4,726 | 0,043 | 0 | 2 |
| Máy thở | Auto-PEEP (cmH₂O) | 1.035 | 0,952 | 0,007 | 0 | 1 |
| Máy thở | Raw (cmH₂O·s/L) | 1.035 | 2 | 0 | 0 | 0 |
| Máy thở | SpO₂ (điểm %) | 1.035 | 6,891 | 0,232 | 0 | 2 |
| Máy thở | Nhịp tim (lần/phút) | 1.035 | 8,241 | 0,543 | 0 | 4 |
| Máy thở | MAP (mmHg) | 1.035 | 9,181 | 0,32 | 0,35 | 4 |
| Máy thở | PaCO₂ (mmHg) | 1.035 | 11,171 | 0,083 | 0 | 3 |
| Máy thở | PaO₂ (mmHg) | 1.035 | 152,097 | 1,194 | 0,4 | 27 |
| Máy thở | pH | 1.035 | 0,098 | 0,002 | 0,002 | 0,02 |
| Máy thở | Nước tiểu (mL/h) | 1.035 | 6,099 | 0,414 | 0,1 | 3 |
| Máy thở | Lactate (mmol/L) | 1.035 | 0,438 | 0,035 | 0,02 | 0,3 |
| Thông tim phải | MAP (mmHg) | 840 | 2,861 | 0,174 | 0 | 2 |
| Thông tim phải | CO (L/phút) | 840 | 0,11 | 0,011 | 0 | 0,1 |
| Thông tim phải | Nhịp tim (lần/phút) | 840 | 1,712 | 0,168 | 0 | 4 |
| Thông tim phải | RA (mmHg) | 840 | 0,489 | 0,043 | 0 | 1 |
| Thông tim phải | PCWP (mmHg) | 840 | 1,051 | 0,054 | 0 | 1 |
| Thông tim phải | SpO₂ (điểm %) | 840 | 3,662 | 0,042 | 0 | 1 |
| Thông tim phải | Nước tiểu (mL/h) | 840 | 3,632 | 0,281 | 0,05 | 4 |
| Thông tim phải | Lactate (mmol/L) | 840 | 0,235 | 0,04 | 0 | 0,3 |
| Thông tim phải | CPO (W) | 840 | 0,039 | 0,003 | 0,001 | 0,04 |
| Thông tim phải | PVR (WU) | 840 | 0,485 | 0,166 | 0,135 | 2,5 |
| Thông tim phải | PAPi | 840 | 0,816 | 0,719 | 0,7 | 14 |
| ECMO | MAP (mmHg) | 1.260 | 6,894 | 0,113 | 0,033 | 2 |
| ECMO | Nhịp tim (lần/phút) | 1.260 | 9,594 | 0,584 | 0,2 | 6 |
| ECMO | Dòng bơm (L/phút) | 1.260 | 0,34 | < 0,001 | 0 | 0,06 |
| ECMO | Pven (mmHg) | 1.260 | 18,29 | 0,163 | 0 | 4 |
| ECMO | Pint (mmHg) | 1.260 | 29,577 | 23,082 | 22,133 | 90 |
| ECMO | SpO₂ (điểm %) | 1.260 | 7,093 | 0,202 | 0 | 2 |
| ECMO | PaCO₂ (mmHg) | 1.260 | 10,888 | 0,915 | 0,167 | 20 |
| ECMO | pH | 1.260 | 0,128 | 0,008 | 0,004 | 0,17 |
| ECMO | PaO₂ (mmHg) | 1.260 | 90,735 | 86,216 | 87 | 174 |
| ECMO | PaO₂ ở mục so sánh (mmHg) | 1.260 | — | 0,309 | 0,133 | 4 |
| ECMO | Hb tự do (mg/dL) | 1.260 | 2,634 | 0,409 | 0 | 17 |
| ECMO | Nhiệt độ (°C) | 1.260 | 0,414 | 0,01 | 0 | 0,3 |
| Impella | MAP (mmHg) | 657 | 7,466 | 0,562 | 0,375 | 4 |
| Impella | Nhịp tim (lần/phút) | 657 | 6,411 | 0,364 | 0,188 | 3 |
| Impella | Dòng bơm (L/phút) | 657 | 0,372 | 0,017 | 0,006 | 0,1 |
| Impella | CO (L/phút) | 657 | 0,622 | 0,042 | 0,013 | 0,3 |
| Impella | CVP (mmHg) | 657 | 0,279 | 0 | 0 | 0 |
| Impella | PCWP (mmHg) | 657 | 0,549 | 0,011 | 0 | 1 |
| Impella | CPO (W) | 657 | 0,126 | 0,009 | 0,005 | 0,09 |
| Impella | Nước tiểu (mL/h) | 657 | 9,352 | 0,729 | 0,125 | 8 |
| Impella | Lactate (mmol/L) | 657 | 0,4 | 0,047 | 0 | 0,2 |
| Impella | Hb tự do (mg/dL) | 657 | 4,976 | 0,463 | 0 | 3 |

## Đáp ứng sau khi trừ diễn tiến tự nhiên

Tại từng mốc, lấy giá trị sau chỉnh trừ giá trị ở lượt không can thiệp của cùng ca và cùng thời điểm tính từ khi mở ca. So kết quả này giữa hai mô hình. Bảng ghi sai số tuyệt đối trung bình của phần thay đổi do thao tác. Phép tính giúp nhận ra trường hợp hai mô hình có giá trị ban đầu khác nhau nhưng đáp ứng tương tự, hoặc ngược lại.

| Phòng | Thao tác | Chỉ số | Ngay sau | +1 s | +2 s | +5 s | +9 s |
|---|---|---|---:|---:|---:|---:|---:|
| Máy thở | Vₜ (mL) | PaCO₂ (mmHg) | 0,947 | 0,158 | 0,368 | 0,105 | 0,211 |
| Máy thở | RR (/phút) | PaCO₂ (mmHg) | 0,684 | 0,105 | 0,158 | 0,053 | 0 |
| Máy thở | PEEP (cmH₂O) | Pplat (cmH₂O) | 0,9 | 0,15 | 0,05 | 0 | 0 |
| Máy thở | FiO₂ (%) | PaO₂ (mmHg) | 8,95 | 1,6 | 1,6 | 3,65 | 1,25 |
| Máy thở | PS (cmH₂O) | PaCO₂ (mmHg) | 1 | 0 | 1 | 0 | 0 |
| Máy thở | Trigger (L/phút) | Ppeak (cmH₂O) | 0 | 0 | 0 | 0 | 0 |
| Thông tim phải | Bù dịch | CO (L/phút) | 0,015 | 0,02 | 0,02 | 0,03 | 0,025 |
| Thông tim phải | Tăng vận mạch | MAP (mmHg) | 0,05 | 0,1 | 0,05 | 0,15 | 0,1 |
| Thông tim phải | Tăng co bóp | CO (L/phút) | 0,015 | 0,01 | 0 | 0,025 | 0,025 |
| ECMO | RPM đặt | Dòng bơm (L/phút) | 0,002 | 0,001 | 0,001 | 0 | 0 |
| ECMO | Khí quét (L/phút) | PaCO₂ (mmHg) | 0,8 | 0,7 | 0,933 | 0,733 | 0,667 |
| ECMO | FdO₂ | SpO₂ (điểm %) | 0,4 | 0,4 | 0,4 | 0,367 | 0,433 |
| Impella | Mức P | Dòng bơm (L/phút) | 0,031 | 0,031 | 0,019 | 0,031 | 0,031 |
| Impella | Bù dịch | PCWP (mmHg) | 0,063 | 0,063 | 0,067 | 0,071 | 0 |
| Impella | Tăng co bóp | CO (L/phút) | 0,269 | 0,131 | 0,106 | 0,106 | 0,038 |

## Diễn biến kéo dài

Mỗi ca được chạy thêm với một thao tác. Thu được 3.001 lượt đọc bổ sung sau giây thứ 11 tính từ lần chỉnh. Khi ca còn chạy ở giây 52, thử lại cùng thao tác để lấy các mốc tiếp theo đến giây 60. Tại mốc +30 có 78 ca còn số đo và tại +60 có 69 ca. Ca dừng sớm được so đến lần cuối cùng website còn cập nhật.

| Phòng | Mốc sau thao tác | Số ca | Sai số tuyệt đối trung bình của MAP (mmHg) | Sai số tuyệt đối trung bình của nhịp tim (lần/phút) |
|---|---:|---:|---:|---:|
| Máy thở | 30 s | 17 | 0,118 | 0,294 |
| Máy thở | 60 s | 17 | 0,118 | 0 |
| Thông tim phải | 30 s | 15 | 0,2 | 0 |
| Thông tim phải | 60 s | 15 | 0,133 | 0 |
| ECMO | 30 s | 30 | 0,033 | 0,533 |
| ECMO | 60 s | 26 | 0,038 | 0,154 |
| Impella | 30 s | 16 | 0,438 | 0,375 |
| Impella | 60 s | 11 | 0,455 | 0 |

- Ở E05, E06, E14, E16, E19, E24, E25 và E26, nếu sự cố kéo dài, mô hình chuyển sang mất mạch. Cảnh báo, hiệu áp, nhịp tim, huyết áp và các thao tác hồi sức mô phỏng cùng thay đổi. Các mốc này phục vụ bài tập, không dự báo diễn biến ngừng tuần hoàn ở người thật.
- Trong I06, khi thay đổi mức P mà đường dịch bảo vệ còn tắc, cảnh báo vẫn hiện. Mô hình đã giảm tốc độ suy giảm dòng bơm để tránh đánh giá thấp lượng nước tiểu ở giây thứ 60.
- Trong nhóm ngừng dòng ECMO, chênh lệch PaCO₂ so với gốc có thể lên tới 23 mmHg trong lượt kéo dài vì mô hình không giả định thải CO₂ qua màng khi dòng máu bằng 0.

<details>
<summary>Xem mốc 30 và 60 giây của từng ca</summary>

Mỗi ô ghi **gốc / Sổ tay**. MAP tính bằng mmHg, nhịp tim tính bằng lần/phút.

| Ca | Thao tác | Mốc cuối | MAP +30 | MAP +60 | Nhịp tim +30 | Nhịp tim +60 |
|---|---|---:|---:|---:|---:|---:|
| M01 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M02 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M03 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M04 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M05 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M06 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M07 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 91 / 90 | 88 / 88 |
| M08 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M09 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M10 | Giảm Vₜ | 13 s | — | — | — | — |
| M11 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M12 | Giảm Vₜ | 60 s | 85 / 85 | 85 / 85 | 92 / 91 | 88 / 88 |
| M13 | Giảm Vₜ | 60 s | 76 / 75 | 76 / 75 | 91 / 90 | 88 / 88 |
| M14 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M15 | Giảm Vₜ | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M16 | Giảm Vₜ | 60 s | 76 / 76 | 76 / 76 | 90 / 89 | 88 / 88 |
| M17 | Giảm Vₜ | 60 s | 83 / 82 | 83 / 82 | 90 / 89 | 88 / 88 |
| M18 | Tăng PS | 60 s | 78 / 78 | 78 / 78 | 89 / 89 | 88 / 88 |
| M19 | Giảm Vₜ | 11 s | — | — | — | — |
| M20 | Giảm Vₜ | 9 s | — | — | — | — |
| T01 | Bù dịch | 60 s | 70 / 69 | 70 / 70 | 124 / 124 | 124 / 124 |
| T02 | Bù dịch | 60 s | 66 / 66 | 66 / 66 | 112 / 112 | 112 / 112 |
| T03 | Bù dịch | 60 s | 53 / 55 | 52 / 52 | 118 / 118 | 118 / 118 |
| T04 | Bù dịch | 19 s | — | — | — | — |
| T05 | Bù dịch | 26 s | — | — | — | — |
| T06 | Bù dịch | 60 s | 83 / 83 | 83 / 83 | 88 / 88 | 88 / 88 |
| T07 | Bù dịch | 60 s | 87 / 87 | 87 / 87 | 92 / 92 | 92 / 92 |
| T08 | Bù dịch | 60 s | 90 / 90 | 90 / 90 | 86 / 86 | 86 / 86 |
| T09 | Bù dịch | 60 s | 88 / 88 | 88 / 88 | 94 / 94 | 94 / 94 |
| T10 | Bù dịch | 60 s | 70 / 70 | 70 / 70 | 108 / 108 | 108 / 108 |
| T11 | Bù dịch | 18 s | — | — | — | — |
| T12 | Bù dịch | 60 s | 97 / 97 | 97 / 97 | 72 / 72 | 72 / 72 |
| T13 | Bù dịch | 60 s | 74 / 74 | 74 / 74 | 104 / 104 | 104 / 104 |
| T14 | Bù dịch | 60 s | 89 / 89 | 89 / 89 | 88 / 88 | 88 / 88 |
| T15 | Bù dịch | 60 s | 95 / 95 | 95 / 95 | 78 / 78 | 78 / 78 |
| T16 | Bù dịch | 60 s | 93 / 93 | 93 / 93 | 82 / 82 | 82 / 82 |
| T17 | Bù dịch | 60 s | 72 / 72 | 72 / 72 | 58 / 58 | 58 / 58 |
| T18 | Bù dịch | 60 s | 53 / 53 | 52 / 50 | 114 / 114 | 114 / 114 |
| T19 | Bù dịch | 17 s | — | — | — | — |
| T20 | Bù dịch | 14 s | — | — | — | — |
| E01 | Tăng khí quét | 60 s | 63 / 63 | 63 / 63 | 126 / 127 | 128 / 128 |
| E02 | Tăng khí quét | 60 s | 64 / 64 | 64 / 64 | 126 / 127 | 128 / 128 |
| E03 | Tăng khí quét | 60 s | 63 / 63 | 63 / 63 | 101 / 100 | 99 / 98 |
| E04 | Tăng khí quét | 34 s | 60 / 60 | — | 102 / 100 | — |
| E05 | Tăng khí quét | 60 s | 64 / 64 | 46 / 46 | 126 / 127 | 52 / 52 |
| E06 | Tăng khí quét | 41 s | 22 / 22 | — | 0 / 0 | — |
| E07 | Tăng khí quét | 60 s | 61 / 61 | 61 / 61 | 89 / 89 | 88 / 88 |
| E08 | Tăng khí quét | 60 s | 76 / 76 | 76 / 76 | 90 / 89 | 88 / 88 |
| E09 | Tăng khí quét | 60 s | 79 / 79 | 79 / 79 | 88 / 88 | 88 / 88 |
| E10 | Tăng khí quét | 60 s | 62 / 62 | 62 / 62 | 102 / 101 | 99 / 98 |
| E11 | Tăng khí quét | 60 s | 73 / 73 | 73 / 73 | 88 / 88 | 88 / 88 |
| E12 | Tăng khí quét | 60 s | 63 / 63 | 63 / 63 | 89 / 89 | 88 / 88 |
| E13 | Tăng khí quét | 60 s | 57 / 57 | 57 / 57 | 127 / 127 | 128 / 128 |
| E14 | Tăng khí quét | 38 s | 22 / 22 | — | 0 / 0 | — |
| E15 | Tăng khí quét | 60 s | 71 / 71 | 71 / 71 | 93 / 92 | 89 / 88 |
| E16 | Tăng khí quét | 60 s | 64 / 64 | 46 / 46 | 126 / 127 | 52 / 52 |
| E17 | Tăng khí quét | 60 s | 127 / 127 | 127 / 127 | 89 / 89 | 88 / 88 |
| E18 | Tăng khí quét | 60 s | 63 / 63 | 63 / 63 | 101 / 100 | 99 / 98 |
| E19 | Tăng khí quét | 35 s | 22 / 22 | — | 0 / 0 | — |
| E20 | Tăng khí quét | 60 s | 55 / 55 | 55 / 55 | 128 / 128 | 128 / 128 |
| E21 | Tăng khí quét | 60 s | 63 / 63 | 63 / 63 | 96 / 97 | 98 / 98 |
| E22 | Tăng khí quét | 60 s | 75 / 75 | 75 / 75 | 90 / 89 | 88 / 88 |
| E23 | Tăng khí quét | 60 s | 64 / 64 | 64 / 64 | 126 / 127 | 128 / 128 |
| E24 | Tăng khí quét | 60 s | 68 / 67 | 49 / 49 | 127 / 127 | 52 / 52 |
| E25 | Tăng khí quét | 60 s | 53 / 53 | 40 / 40 | 126 / 126 | 0 / 0 |
| E26 | Tăng khí quét | 60 s | 54 / 54 | 41 / 40 | 127 / 128 | 56 / 56 |
| E27 | Tăng khí quét | 60 s | 86 / 86 | 86 / 86 | 89 / 89 | 88 / 88 |
| E28 | Tăng khí quét | 60 s | 88 / 88 | 88 / 88 | 90 / 89 | 88 / 88 |
| E29 | Tăng khí quét | 60 s | 64 / 64 | 64 / 64 | 100 / 100 | 98 / 98 |
| E30 | Tăng khí quét | 60 s | 51 / 51 | 51 / 51 | 128 / 128 | 128 / 128 |
| I01 | Đổi mức P | 60 s | 59 / 58 | 59 / 58 | 123 / 124 | 124 / 124 |
| I02 | Đổi mức P | 42 s | 49 / 49 | — | 124 / 124 | — |
| I03 | Đổi mức P | 60 s | 57 / 55 | 57 / 55 | 123 / 123 | 124 / 124 |
| I04 | Đổi mức P | 60 s | 79 / 79 | 79 / 79 | 122 / 123 | 124 / 124 |
| I05 | Đổi mức P | 30 s | 53 / 53 | — | 123 / 123 | — |
| I06 | Đổi mức P | 60 s | 69 / 69 | 69 / 69 | 89 / 89 | 88 / 88 |
| I07 | Đổi mức P | 42 s | 57 / 58 | — | 123 / 124 | — |
| I08 | Đổi mức P | 60 s | 67 / 67 | 67 / 67 | 90 / 90 | 88 / 88 |
| I09 | Đổi mức P | 60 s | 70 / 70 | 70 / 70 | 89 / 89 | 88 / 88 |
| I10 | Đổi mức P | 34 s | 47 / 46 | — | 123 / 124 | — |
| I11 | Đổi mức P | 60 s | 72 / 71 | 72 / 71 | 87 / 87 | 88 / 88 |
| I12 | Đổi mức P | 60 s | 55 / 56 | 55 / 56 | 178 / 178 | 178 / 178 |
| I13 | Đổi mức P | 60 s | 78 / 78 | 78 / 78 | 123 / 124 | 124 / 124 |
| I14 | Đổi mức P | 48 s | 54 / 54 | — | 123 / 123 | — |
| I15 | Đổi mức P | 60 s | 63 / 63 | 63 / 63 | 123 / 123 | 124 / 124 |
| I16 | Đổi mức P | 60 s | 77 / 77 | 77 / 77 | 121 / 122 | 124 / 124 |

</details>

## Bảng từng ca và từng thao tác

Mỗi ô ghi **gốc / Sổ tay** cho một chỉ số liên quan đến thao tác. “Trước” dùng mốc giây thứ 2 của lượt không can thiệp. Cột cài đặt ghi giá trị mới hoặc mức sau khi bấm, kể cả khi thiết bị gặp sự cố và không đạt được tốc độ đặt. Với ECMO, SpO₂ là số đo ở tay phải.

### Máy thở · 20 ca · 80 lượt chỉnh

| Ca | Cài đặt hoặc thao tác | Chỉ số | Trước | Ngay sau | +1 s | +2 s | +5 s | +9 s |
|---|---|---|---:|---:|---:|---:|---:|---:|
| [M01](https://pulmcritcare-simulation.vercel.app/vent/vent-01) | Vₜ (mL) 650 | PaCO₂ (mmHg) | 21 / 21 | 22 / 21 | 22 / 22 | 22 / 22 | 23 / 23 | 23 / 23 |
| [M01](https://pulmcritcare-simulation.vercel.app/vent/vent-01) | RR (/phút) 18 | PaCO₂ (mmHg) | 21 / 21 | 21 / 21 | 20 / 21 | 20 / 20 | 20 / 20 | 19 / 19 |
| [M01](https://pulmcritcare-simulation.vercel.app/vent/vent-01) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 24 / 24 | 25 / 26 | 26 / 26 | 26 / 26 | 26 / 26 | 26 / 26 |
| [M01](https://pulmcritcare-simulation.vercel.app/vent/vent-01) | FiO₂ (%) 70 | PaO₂ (mmHg) | 266 / 266 | 275 / 266 | 282 / 283 | 288 / 289 | 295 / 299 | 303 / 304 |
| [M02](https://pulmcritcare-simulation.vercel.app/vent/vent-02) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 40 / 40 | 41 / 40 | 42 / 42 | 43 / 42 | 44 / 43 | 45 / 44 |
| [M02](https://pulmcritcare-simulation.vercel.app/vent/vent-02) | RR (/phút) 18 | PaCO₂ (mmHg) | 40 / 40 | 39 / 40 | 38 / 38 | 38 / 38 | 37 / 37 | 36 / 36 |
| [M02](https://pulmcritcare-simulation.vercel.app/vent/vent-02) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 20 / 20 | 21 / 22 | 22 / 22 | 22 / 22 | 22 / 22 | 22 / 22 |
| [M02](https://pulmcritcare-simulation.vercel.app/vent/vent-02) | FiO₂ (%) 50 | PaO₂ (mmHg) | 158 / 158 | 167 / 158 | 174 / 175 | 179 / 181 | 187 / 191 | 195 / 196 |
| [M03](https://pulmcritcare-simulation.vercel.app/vent/vent-03) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 32 / 32 | 33 / 32 | 33 / 33 | 34 / 34 | 35 / 35 | 36 / 36 |
| [M03](https://pulmcritcare-simulation.vercel.app/vent/vent-03) | RR (/phút) 20 | PaCO₂ (mmHg) | 32 / 32 | 31 / 32 | 31 / 31 | 30 / 30 | 29 / 29 | 29 / 29 |
| [M03](https://pulmcritcare-simulation.vercel.app/vent/vent-03) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 24 / 24 | 25 / 26 | 26 / 26 | 26 / 26 | 26 / 26 | 26 / 26 |
| [M03](https://pulmcritcare-simulation.vercel.app/vent/vent-03) | FiO₂ (%) 90 | PaO₂ (mmHg) | 182 / 182 | 201 / 182 | 216 / 196 | 228 / 212 | 245 / 242 | 261 / 260 |
| [M04](https://pulmcritcare-simulation.vercel.app/vent/vent-04) | Vₜ (mL) 400 | PaCO₂ (mmHg) | 51 / 51 | 53 / 51 | 54 / 54 | 55 / 54 | 56 / 56 | 57 / 57 |
| [M04](https://pulmcritcare-simulation.vercel.app/vent/vent-04) | RR (/phút) 18 | PaCO₂ (mmHg) | 51 / 51 | 50 / 51 | 49 / 49 | 48 / 49 | 47 / 47 | 46 / 46 |
| [M04](https://pulmcritcare-simulation.vercel.app/vent/vent-04) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 19 / 19 | 20 / 21 | 21 / 21 | 21 / 21 | 21 / 21 | 21 / 21 |
| [M04](https://pulmcritcare-simulation.vercel.app/vent/vent-04) | FiO₂ (%) 60 | PaO₂ (mmHg) | 211 / 211 | 220 / 211 | 227 / 228 | 232 / 233 | 240 / 244 | 248 / 249 |
| [M05](https://pulmcritcare-simulation.vercel.app/vent/vent-05) | Vₜ (mL) 350 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M05](https://pulmcritcare-simulation.vercel.app/vent/vent-05) | RR (/phút) 24 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M05](https://pulmcritcare-simulation.vercel.app/vent/vent-05) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 22 / 22 | 23 / 24 | 24 / 24 | 24 / 24 | 24 / 24 | 24 / 24 |
| [M05](https://pulmcritcare-simulation.vercel.app/vent/vent-05) | FiO₂ (%) 50 | PaO₂ (mmHg) | 154 / 154 | 164 / 154 | 171 / 171 | 176 / 176 | 184 / 187 | 191 / 192 |
| [M06](https://pulmcritcare-simulation.vercel.app/vent/vent-06) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 25 / 25 | 25 / 25 | 26 / 26 | 26 / 26 | 27 / 27 | 28 / 28 |
| [M06](https://pulmcritcare-simulation.vercel.app/vent/vent-06) | RR (/phút) 18 | PaCO₂ (mmHg) | 25 / 25 | 24 / 25 | 24 / 24 | 23 / 23 | 23 / 23 | 22 / 22 |
| [M06](https://pulmcritcare-simulation.vercel.app/vent/vent-06) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 21 / 21 | 22 / 23 | 23 / 23 | 23 / 23 | 23 / 23 | 23 / 23 |
| [M06](https://pulmcritcare-simulation.vercel.app/vent/vent-06) | FiO₂ (%) 60 | PaO₂ (mmHg) | 225 / 225 | 234 / 225 | 241 / 241 | 246 / 247 | 254 / 257 | 262 / 263 |
| [M07](https://pulmcritcare-simulation.vercel.app/vent/vent-07) | Vₜ (mL) 430 | PaCO₂ (mmHg) | 32 / 32 | 32 / 32 | 33 / 33 | 33 / 33 | 34 / 34 | 35 / 35 |
| [M07](https://pulmcritcare-simulation.vercel.app/vent/vent-07) | RR (/phút) 20 | PaCO₂ (mmHg) | 32 / 32 | 31 / 32 | 30 / 30 | 30 / 30 | 29 / 29 | 29 / 29 |
| [M07](https://pulmcritcare-simulation.vercel.app/vent/vent-07) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 20 / 20 | 21 / 22 | 21 / 22 | 22 / 22 | 22 / 22 | 22 / 22 |
| [M07](https://pulmcritcare-simulation.vercel.app/vent/vent-07) | FiO₂ (%) 60 | PaO₂ (mmHg) | 225 / 225 | 234 / 225 | 241 / 241 | 246 / 247 | 254 / 257 | 262 / 263 |
| [M08](https://pulmcritcare-simulation.vercel.app/vent/vent-08) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 22 / 22 | 23 / 22 | 23 / 23 | 24 / 23 | 24 / 24 | 25 / 25 |
| [M08](https://pulmcritcare-simulation.vercel.app/vent/vent-08) | RR (/phút) 18 | PaCO₂ (mmHg) | 22 / 22 | 22 / 22 | 21 / 21 | 21 / 21 | 21 / 21 | 21 / 21 |
| [M08](https://pulmcritcare-simulation.vercel.app/vent/vent-08) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 18 / 18 | 19 / 20 | 19 / 20 | 19 / 20 | 20 / 20 | 20 / 20 |
| [M08](https://pulmcritcare-simulation.vercel.app/vent/vent-08) | FiO₂ (%) 50 | PaO₂ (mmHg) | 183 / 183 | 192 / 183 | 199 / 200 | 205 / 206 | 213 / 216 | 220 / 221 |
| [M09](https://pulmcritcare-simulation.vercel.app/vent/vent-09) | Vₜ (mL) 350 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M09](https://pulmcritcare-simulation.vercel.app/vent/vent-09) | RR (/phút) 20 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M09](https://pulmcritcare-simulation.vercel.app/vent/vent-09) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 21 / 21 | 22 / 23 | 23 / 23 | 23 / 23 | 23 / 23 | 23 / 23 |
| [M09](https://pulmcritcare-simulation.vercel.app/vent/vent-09) | FiO₂ (%) 45 | PaO₂ (mmHg) | 137 / 137 | 146 / 137 | 153 / 154 | 159 / 160 | 166 / 170 | 174 / 176 |
| [M10](https://pulmcritcare-simulation.vercel.app/vent/vent-10) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 32 / 32 | 33 / 32 | 33 / 33 | 34 / 34 | 35 / 35 | 36 / 36 |
| [M10](https://pulmcritcare-simulation.vercel.app/vent/vent-10) | RR (/phút) 20 | PaCO₂ (mmHg) | 32 / 32 | 31 / 32 | 31 / 31 | 30 / 30 | 29 / 29 | 29 / 29 |
| [M10](https://pulmcritcare-simulation.vercel.app/vent/vent-10) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 44 / 44 | 45 / 46 | 46 / 46 | 46 / 46 | 46 / 46 | 46 / 46 |
| [M10](https://pulmcritcare-simulation.vercel.app/vent/vent-10) | FiO₂ (%) 90 | PaO₂ (mmHg) | 333 / 332 | 326 / 332 | 320 / 320 | 316 / 315 | 310 / 307 | 304 / 303 |
| [M11](https://pulmcritcare-simulation.vercel.app/vent/vent-11) | Vₜ (mL) 510 | PaCO₂ (mmHg) | 21 / 21 | 22 / 21 | 22 / 22 | 23 / 22 | 23 / 23 | 23 / 23 |
| [M11](https://pulmcritcare-simulation.vercel.app/vent/vent-11) | RR (/phút) 22 | PaCO₂ (mmHg) | 21 / 21 | 21 / 21 | 21 / 21 | 20 / 20 | 20 / 20 | 20 / 20 |
| [M11](https://pulmcritcare-simulation.vercel.app/vent/vent-11) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 33 / 33 | 35 / 35 | 35 / 35 | 35 / 35 | 35 / 35 | 35 / 35 |
| [M11](https://pulmcritcare-simulation.vercel.app/vent/vent-11) | FiO₂ (%) 90 | PaO₂ (mmHg) | 248 / 248 | 254 / 248 | 259 / 260 | 263 / 264 | 268 / 271 | 274 / 275 |
| [M12](https://pulmcritcare-simulation.vercel.app/vent/vent-12) | Vₜ (mL) 350 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M12](https://pulmcritcare-simulation.vercel.app/vent/vent-12) | RR (/phút) 22 | PaCO₂ (mmHg) | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 | 48 / 48 |
| [M12](https://pulmcritcare-simulation.vercel.app/vent/vent-12) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 23 / 23 | 24 / 25 | 25 / 25 | 25 / 25 | 25 / 25 | 25 / 25 |
| [M12](https://pulmcritcare-simulation.vercel.app/vent/vent-12) | FiO₂ (%) 60 | PaO₂ (mmHg) | 194 / 193 | 203 / 193 | 210 / 210 | 215 / 216 | 223 / 226 | 231 / 232 |
| [M13](https://pulmcritcare-simulation.vercel.app/vent/vent-13) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 32 / 32 | 33 / 32 | 34 / 33 | 35 / 34 | 35 / 35 | 36 / 35 |
| [M13](https://pulmcritcare-simulation.vercel.app/vent/vent-13) | RR (/phút) 22 | PaCO₂ (mmHg) | 32 / 32 | 32 / 32 | 31 / 31 | 31 / 31 | 30 / 30 | 30 / 30 |
| [M13](https://pulmcritcare-simulation.vercel.app/vent/vent-13) | PEEP (cmH₂O) 14 | Pplat (cmH₂O) | 35 / 35 | 36 / 37 | 37 / 37 | 37 / 37 | 37 / 37 | 37 / 37 |
| [M13](https://pulmcritcare-simulation.vercel.app/vent/vent-13) | FiO₂ (%) 80 | PaO₂ (mmHg) | 278 / 278 | 286 / 278 | 292 / 293 | 297 / 298 | 304 / 306 | 311 / 311 |
| [M14](https://pulmcritcare-simulation.vercel.app/vent/vent-14) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 32 / 32 | 33 / 32 | 33 / 33 | 34 / 34 | 35 / 35 | 36 / 36 |
| [M14](https://pulmcritcare-simulation.vercel.app/vent/vent-14) | RR (/phút) 20 | PaCO₂ (mmHg) | 32 / 32 | 31 / 32 | 31 / 31 | 30 / 30 | 29 / 29 | 29 / 29 |
| [M14](https://pulmcritcare-simulation.vercel.app/vent/vent-14) | PEEP (cmH₂O) 14 | Pplat (cmH₂O) | 31 / 31 | 32 / 33 | 33 / 33 | 33 / 33 | 33 / 33 | 33 / 33 |
| [M14](https://pulmcritcare-simulation.vercel.app/vent/vent-14) | FiO₂ (%) 80 | PaO₂ (mmHg) | 247 / 249 | 254 / 249 | 259 / 261 | 263 / 266 | 269 / 274 | 275 / 278 |
| [M15](https://pulmcritcare-simulation.vercel.app/vent/vent-15) | Vₜ (mL) 430 | PaCO₂ (mmHg) | 62 / 62 | 63 / 62 | 65 / 64 | 65 / 65 | 67 / 67 | 68 / 68 |
| [M15](https://pulmcritcare-simulation.vercel.app/vent/vent-15) | RR (/phút) 20 | PaCO₂ (mmHg) | 62 / 62 | 60 / 62 | 59 / 60 | 58 / 59 | 57 / 57 | 56 / 56 |
| [M15](https://pulmcritcare-simulation.vercel.app/vent/vent-15) | PEEP (cmH₂O) 16 | Pplat (cmH₂O) | 32 / 32 | 34 / 34 | 34 / 34 | 34 / 34 | 34 / 34 | 34 / 34 |
| [M15](https://pulmcritcare-simulation.vercel.app/vent/vent-15) | FiO₂ (%) 80 | PaO₂ (mmHg) | 299 / 299 | 308 / 299 | 315 / 316 | 320 / 321 | 328 / 332 | 336 / 337 |
| [M16](https://pulmcritcare-simulation.vercel.app/vent/vent-16) | Vₜ (mL) 350 | PaCO₂ (mmHg) | 30 / 30 | 31 / 30 | 32 / 32 | 32 / 32 | 33 / 33 | 34 / 34 |
| [M16](https://pulmcritcare-simulation.vercel.app/vent/vent-16) | RR (/phút) 22 | PaCO₂ (mmHg) | 30 / 30 | 29 / 30 | 29 / 29 | 29 / 29 | 28 / 28 | 28 / 28 |
| [M16](https://pulmcritcare-simulation.vercel.app/vent/vent-16) | PEEP (cmH₂O) 18 | Pplat (cmH₂O) | 34 / 34 | 35 / 36 | 36 / 36 | 36 / 36 | 36 / 36 | 36 / 36 |
| [M16](https://pulmcritcare-simulation.vercel.app/vent/vent-16) | FiO₂ (%) 70 | PaO₂ (mmHg) | 182 / 182 | 190 / 182 | 195 / 195 | 200 / 200 | 206 / 208 | 212 / 213 |
| [M17](https://pulmcritcare-simulation.vercel.app/vent/vent-17) | Vₜ (mL) 330 | PaCO₂ (mmHg) | 32 / 32 | 33 / 32 | 34 / 34 | 35 / 34 | 36 / 35 | 37 / 36 |
| [M17](https://pulmcritcare-simulation.vercel.app/vent/vent-17) | RR (/phút) 24 | PaCO₂ (mmHg) | 32 / 32 | 32 / 32 | 31 / 31 | 31 / 31 | 30 / 30 | 30 / 30 |
| [M17](https://pulmcritcare-simulation.vercel.app/vent/vent-17) | PEEP (cmH₂O) 16 | Pplat (cmH₂O) | 38 / 38 | 39 / 40 | 39 / 40 | 40 / 40 | 40 / 40 | 40 / 40 |
| [M17](https://pulmcritcare-simulation.vercel.app/vent/vent-17) | FiO₂ (%) 90 | PaO₂ (mmHg) | 254 / 258 | 260 / 258 | 265 / 269 | 269 / 273 | 274 / 280 | 279 / 284 |
| [M18](https://pulmcritcare-simulation.vercel.app/vent/vent-18) | PS (cmH₂O) 10 | PaCO₂ (mmHg) | 30 / 30 | 29 / 30 | 28 / 28 | 27 / 28 | 27 / 27 | 26 / 26 |
| [M18](https://pulmcritcare-simulation.vercel.app/vent/vent-18) | Trigger (L/phút) 1,8 | Ppeak (cmH₂O) | 21 / 21 | 21 / 21 | 21 / 21 | 21 / 21 | 21 / 21 | 21 / 21 |
| [M18](https://pulmcritcare-simulation.vercel.app/vent/vent-18) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 20 / 20 | 21 / 22 | 22 / 22 | 22 / 22 | 22 / 22 | 22 / 22 |
| [M18](https://pulmcritcare-simulation.vercel.app/vent/vent-18) | FiO₂ (%) 50 | PaO₂ (mmHg) | 183 / 183 | 192 / 183 | 199 / 200 | 205 / 206 | 213 / 216 | 220 / 221 |
| [M19](https://pulmcritcare-simulation.vercel.app/vent/vent-19) | Vₜ (mL) 370 | PaCO₂ (mmHg) | 71 / 71 | 73 / 71 | 75 / 74 | 76 / 76 | 78 / 78 | 80 / 79 |
| [M19](https://pulmcritcare-simulation.vercel.app/vent/vent-19) | RR (/phút) 24 | PaCO₂ (mmHg) | 71 / 71 | 70 / 71 | 69 / 69 | 68 / 68 | 67 / 67 | 66 / 66 |
| [M19](https://pulmcritcare-simulation.vercel.app/vent/vent-19) | PEEP (cmH₂O) 10 | Pplat (cmH₂O) | 27 / 27 | 28 / 29 | 29 / 29 | 29 / 29 | 29 / 29 | 29 / 29 |
| [M19](https://pulmcritcare-simulation.vercel.app/vent/vent-19) | FiO₂ (%) 70 | PaO₂ (mmHg) | 266 / 266 | 275 / 266 | 282 / 283 | 288 / 289 | 295 / 299 | 303 / 304 |
| [M20](https://pulmcritcare-simulation.vercel.app/vent/vent-20) | Vₜ (mL) 350 | PaCO₂ (mmHg) | 91 / 91 | 94 / 91 | 96 / 96 | 98 / 97 | 101 / 101 | 103 / 103 |
| [M20](https://pulmcritcare-simulation.vercel.app/vent/vent-20) | RR (/phút) 20 | PaCO₂ (mmHg) | 91 / 91 | 89 / 91 | 88 / 88 | 86 / 87 | 85 / 84 | 83 / 83 |
| [M20](https://pulmcritcare-simulation.vercel.app/vent/vent-20) | PEEP (cmH₂O) 7 | Pplat (cmH₂O) | 23 / 23 | 24 / 25 | 25 / 25 | 25 / 25 | 25 / 25 | 25 / 25 |
| [M20](https://pulmcritcare-simulation.vercel.app/vent/vent-20) | FiO₂ (%) 60 | PaO₂ (mmHg) | 218 / 218 | 227 / 218 | 234 / 235 | 240 / 241 | 247 / 251 | 255 / 257 |

### Thông tim phải · 20 ca · 60 lượt chỉnh

| Ca | Cài đặt hoặc thao tác | Chỉ số | Trước | Ngay sau | +1 s | +2 s | +5 s | +9 s |
|---|---|---|---:|---:|---:|---:|---:|---:|
| [T01](https://pulmcritcare-simulation.vercel.app/rhc/rhc-01) | Bù dịch 1 | CO (L/phút) | 3,4 / 3,4 | 4 / 4 | 4 / 4 | 4 / 4 | 4,1 / 4,1 | 4,2 / 4,2 |
| [T01](https://pulmcritcare-simulation.vercel.app/rhc/rhc-01) | Tăng vận mạch 1 | MAP (mmHg) | 58 / 58 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 |
| [T01](https://pulmcritcare-simulation.vercel.app/rhc/rhc-01) | Tăng co bóp 1 | CO (L/phút) | 3,4 / 3,4 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 |
| [T02](https://pulmcritcare-simulation.vercel.app/rhc/rhc-02) | Bù dịch 1 | CO (L/phút) | 2,6 / 2,6 | 2,5 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 |
| [T02](https://pulmcritcare-simulation.vercel.app/rhc/rhc-02) | Tăng vận mạch 1 | MAP (mmHg) | 64 / 64 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 |
| [T02](https://pulmcritcare-simulation.vercel.app/rhc/rhc-02) | Tăng co bóp 1 | CO (L/phút) | 2,6 / 2,6 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 |
| [T03](https://pulmcritcare-simulation.vercel.app/rhc/rhc-03) | Bù dịch 1 | CO (L/phút) | 8,4 / 8,4 | 8,7 / 8,7 | 8,7 / 8,7 | 8,7 / 8,7 | 8,7 / 8,7 | 8,7 / 8,7 |
| [T03](https://pulmcritcare-simulation.vercel.app/rhc/rhc-03) | Tăng vận mạch 1 | MAP (mmHg) | 54 / 54 | 63 / 64 | 63 / 64 | 63 / 63 | 63 / 63 | 62 / 62 |
| [T03](https://pulmcritcare-simulation.vercel.app/rhc/rhc-03) | Tăng co bóp 1 | CO (L/phút) | 8,4 / 8,4 | 8,9 / 8,9 | 8,9 / 8,9 | 8,9 / 8,9 | 8,9 / 8,9 | 8,9 / 8,9 |
| [T04](https://pulmcritcare-simulation.vercel.app/rhc/rhc-04) | Bù dịch 1 | CO (L/phút) | 2,2 / 2,2 | 2 / 2 | 2 / 2 | 2 / 2 | 2 / 2 | 2 / 1,9 |
| [T04](https://pulmcritcare-simulation.vercel.app/rhc/rhc-04) | Tăng vận mạch 1 | MAP (mmHg) | 56 / 56 | 64 / 64 | 63 / 63 | 62 / 62 | 60 / 59 | 57 / 56 |
| [T04](https://pulmcritcare-simulation.vercel.app/rhc/rhc-04) | Tăng co bóp 1 | CO (L/phút) | 2,2 / 2,2 | 2,7 / 2,7 | 2,7 / 2,7 | 2,6 / 2,6 | 2,6 / 2,5 | 2,4 / 2,4 |
| [T05](https://pulmcritcare-simulation.vercel.app/rhc/rhc-05) | Bù dịch 1 | CO (L/phút) | 2,4 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 | 2,5 / 2,4 | 2,4 / 2,4 | 2,4 / 2,3 |
| [T05](https://pulmcritcare-simulation.vercel.app/rhc/rhc-05) | Tăng vận mạch 1 | MAP (mmHg) | 60 / 60 | 68 / 68 | 67 / 67 | 66 / 66 | 64 / 63 | 60 / 60 |
| [T05](https://pulmcritcare-simulation.vercel.app/rhc/rhc-05) | Tăng co bóp 1 | CO (L/phút) | 2,4 / 2,5 | 2,9 / 2,9 | 2,8 / 2,9 | 2,8 / 2,8 | 2,7 / 2,7 | 2,5 / 2,6 |
| [T06](https://pulmcritcare-simulation.vercel.app/rhc/rhc-06) | Bù dịch 1 | CO (L/phút) | 4,8 / 4,8 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 |
| [T06](https://pulmcritcare-simulation.vercel.app/rhc/rhc-06) | Tăng vận mạch 1 | MAP (mmHg) | 78 / 78 | 86 / 86 | 86 / 86 | 86 / 86 | 86 / 86 | 86 / 86 |
| [T06](https://pulmcritcare-simulation.vercel.app/rhc/rhc-06) | Tăng co bóp 1 | CO (L/phút) | 4,8 / 4,8 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 |
| [T07](https://pulmcritcare-simulation.vercel.app/rhc/rhc-07) | Bù dịch 1 | CO (L/phút) | 3,8 / 3,8 | 4,1 / 4,1 | 4,1 / 4,1 | 4,1 / 4,1 | 4,1 / 4,1 | 4,1 / 4,1 |
| [T07](https://pulmcritcare-simulation.vercel.app/rhc/rhc-07) | Tăng vận mạch 1 | MAP (mmHg) | 82 / 82 | 90 / 90 | 90 / 90 | 90 / 90 | 90 / 90 | 90 / 90 |
| [T07](https://pulmcritcare-simulation.vercel.app/rhc/rhc-07) | Tăng co bóp 1 | CO (L/phút) | 3,8 / 3,8 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 |
| [T08](https://pulmcritcare-simulation.vercel.app/rhc/rhc-08) | Bù dịch 1 | CO (L/phút) | 4,4 / 4,4 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 | 4,3 / 4,3 |
| [T08](https://pulmcritcare-simulation.vercel.app/rhc/rhc-08) | Tăng vận mạch 1 | MAP (mmHg) | 88 / 88 | 96 / 96 | 96 / 96 | 96 / 96 | 96 / 96 | 96 / 96 |
| [T08](https://pulmcritcare-simulation.vercel.app/rhc/rhc-08) | Tăng co bóp 1 | CO (L/phút) | 4,4 / 4,4 | 4,9 / 4,9 | 4,9 / 4,9 | 4,9 / 4,9 | 4,9 / 4,9 | 4,9 / 4,9 |
| [T09](https://pulmcritcare-simulation.vercel.app/rhc/rhc-09) | Bù dịch 1 | CO (L/phút) | 3,4 / 3,4 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 |
| [T09](https://pulmcritcare-simulation.vercel.app/rhc/rhc-09) | Tăng vận mạch 1 | MAP (mmHg) | 86 / 86 | 94 / 94 | 94 / 94 | 94 / 94 | 94 / 94 | 94 / 94 |
| [T09](https://pulmcritcare-simulation.vercel.app/rhc/rhc-09) | Tăng co bóp 1 | CO (L/phút) | 3,4 / 3,4 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 | 3,9 / 3,9 |
| [T10](https://pulmcritcare-simulation.vercel.app/rhc/rhc-10) | Bù dịch 1 | CO (L/phút) | 3,2 / 3,2 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 | 3,1 / 3,1 |
| [T10](https://pulmcritcare-simulation.vercel.app/rhc/rhc-10) | Tăng vận mạch 1 | MAP (mmHg) | 68 / 68 | 76 / 76 | 76 / 76 | 76 / 76 | 76 / 76 | 76 / 76 |
| [T10](https://pulmcritcare-simulation.vercel.app/rhc/rhc-10) | Tăng co bóp 1 | CO (L/phút) | 3,2 / 3,2 | 3,7 / 3,7 | 3,7 / 3,7 | 3,7 / 3,7 | 3,7 / 3,7 | 3,7 / 3,7 |
| [T11](https://pulmcritcare-simulation.vercel.app/rhc/rhc-11) | Bù dịch 1 | CO (L/phút) | 2,1 / 2,1 | 1,9 / 1,9 | 1,9 / 1,9 | 1,9 / 1,9 | 1,9 / 1,8 | 1,9 / 1,8 |
| [T11](https://pulmcritcare-simulation.vercel.app/rhc/rhc-11) | Tăng vận mạch 2 | MAP (mmHg) | 54 / 54 | 62 / 62 | 61 / 61 | 59 / 60 | 57 / 57 | 53 / 54 |
| [T11](https://pulmcritcare-simulation.vercel.app/rhc/rhc-11) | Tăng co bóp 2 | CO (L/phút) | 2,1 / 2,1 | 2,6 / 2,6 | 2,6 / 2,6 | 2,5 / 2,5 | 2,5 / 2,4 | 2,3 / 2,3 |
| [T12](https://pulmcritcare-simulation.vercel.app/rhc/rhc-12) | Bù dịch 1 | CO (L/phút) | 5,2 / 5,2 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 |
| [T12](https://pulmcritcare-simulation.vercel.app/rhc/rhc-12) | Tăng vận mạch 1 | MAP (mmHg) | 92 / 92 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| [T12](https://pulmcritcare-simulation.vercel.app/rhc/rhc-12) | Tăng co bóp 1 | CO (L/phút) | 5,2 / 5,2 | 5,7 / 5,7 | 5,7 / 5,7 | 5,7 / 5,7 | 5,7 / 5,7 | 5,7 / 5,7 |
| [T13](https://pulmcritcare-simulation.vercel.app/rhc/rhc-13) | Bù dịch 1 | CO (L/phút) | 9,6 / 9,6 | 9,4 / 9,5 | 9,4 / 9,5 | 9,4 / 9,5 | 9,4 / 9,5 | 9,4 / 9,5 |
| [T13](https://pulmcritcare-simulation.vercel.app/rhc/rhc-13) | Tăng vận mạch 1 | MAP (mmHg) | 72 / 72 | 80 / 80 | 80 / 80 | 80 / 80 | 80 / 80 | 80 / 80 |
| [T13](https://pulmcritcare-simulation.vercel.app/rhc/rhc-13) | Tăng co bóp 1 | CO (L/phút) | 9,6 / 9,6 | 10,1 / 10,1 | 10,1 / 10,1 | 10,1 / 10,1 | 10,1 / 10,1 | 10,1 / 10,1 |
| [T14](https://pulmcritcare-simulation.vercel.app/rhc/rhc-14) | Bù dịch 1 | CO (L/phút) | 7,8 / 7,8 | 8,1 / 8,1 | 8,1 / 8,1 | 8,1 / 8,1 | 8,1 / 8,1 | 8,1 / 8,1 |
| [T14](https://pulmcritcare-simulation.vercel.app/rhc/rhc-14) | Tăng vận mạch 1 | MAP (mmHg) | 84 / 84 | 92 / 92 | 92 / 92 | 92 / 92 | 92 / 92 | 92 / 92 |
| [T14](https://pulmcritcare-simulation.vercel.app/rhc/rhc-14) | Tăng co bóp 1 | CO (L/phút) | 7,8 / 7,8 | 8,3 / 8,3 | 8,3 / 8,3 | 8,3 / 8,3 | 8,3 / 8,3 | 8,3 / 8,3 |
| [T15](https://pulmcritcare-simulation.vercel.app/rhc/rhc-15) | Bù dịch 1 | CO (L/phút) | 4,8 / 4,8 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 | 5,1 / 5,1 |
| [T15](https://pulmcritcare-simulation.vercel.app/rhc/rhc-15) | Tăng vận mạch 1 | MAP (mmHg) | 90 / 90 | 98 / 98 | 98 / 98 | 98 / 98 | 98 / 98 | 98 / 98 |
| [T15](https://pulmcritcare-simulation.vercel.app/rhc/rhc-15) | Tăng co bóp 1 | CO (L/phút) | 4,8 / 4,8 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 |
| [T16](https://pulmcritcare-simulation.vercel.app/rhc/rhc-16) | Bù dịch 1 | CO (L/phút) | 5 / 5 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 | 5,3 / 5,3 |
| [T16](https://pulmcritcare-simulation.vercel.app/rhc/rhc-16) | Tăng vận mạch 1 | MAP (mmHg) | 88 / 88 | 96 / 96 | 96 / 96 | 96 / 96 | 96 / 96 | 96 / 96 |
| [T16](https://pulmcritcare-simulation.vercel.app/rhc/rhc-16) | Tăng co bóp 1 | CO (L/phút) | 5 / 5 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 | 5,5 / 5,5 |
| [T17](https://pulmcritcare-simulation.vercel.app/rhc/rhc-17) | Bù dịch 1 | CO (L/phút) | 2,8 / 2,8 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 | 3,3 / 3,3 |
| [T17](https://pulmcritcare-simulation.vercel.app/rhc/rhc-17) | Tăng vận mạch 1 | MAP (mmHg) | 64 / 64 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 |
| [T17](https://pulmcritcare-simulation.vercel.app/rhc/rhc-17) | Tăng co bóp 1 | CO (L/phút) | 2,8 / 2,8 | 3,4 / 3,4 | 3,4 / 3,4 | 3,4 / 3,4 | 3,4 / 3,4 | 3,5 / 3,4 |
| [T18](https://pulmcritcare-simulation.vercel.app/rhc/rhc-18) | Bù dịch 1 | CO (L/phút) | 4,2 / 4,2 | 4 / 4,1 | 4 / 4,1 | 4 / 4,1 | 4 / 4,1 | 4 / 4,1 |
| [T18](https://pulmcritcare-simulation.vercel.app/rhc/rhc-18) | Tăng vận mạch 1 | MAP (mmHg) | 57 / 57 | 67 / 67 | 66 / 67 | 66 / 67 | 65 / 66 | 64 / 65 |
| [T18](https://pulmcritcare-simulation.vercel.app/rhc/rhc-18) | Tăng co bóp 1 | CO (L/phút) | 4,2 / 4,2 | 4,7 / 4,7 | 4,7 / 4,7 | 4,7 / 4,7 | 4,7 / 4,7 | 4,7 / 4,7 |
| [T19](https://pulmcritcare-simulation.vercel.app/rhc/rhc-19) | Bù dịch 1 | CO (L/phút) | 2 / 2 | 2,2 / 2,2 | 2,1 / 2,1 | 2,1 / 2,1 | 2,1 / 2,1 | 2 / 2,1 |
| [T19](https://pulmcritcare-simulation.vercel.app/rhc/rhc-19) | Tăng vận mạch 1 | MAP (mmHg) | 50 / 50 | 58 / 58 | 57 / 57 | 56 / 56 | 54 / 53 | 50 / 50 |
| [T19](https://pulmcritcare-simulation.vercel.app/rhc/rhc-19) | Tăng co bóp 1 | CO (L/phút) | 2 / 2 | 2,6 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 | 2,4 / 2,4 | 2,3 / 2,3 |
| [T20](https://pulmcritcare-simulation.vercel.app/rhc/rhc-20) | Bù dịch 1 | CO (L/phút) | 1,9 / 1,9 | 2,1 / 2,1 | 2,1 / 2 | 2,1 / 2 | 2 / 2 | 2 / 2 |
| [T20](https://pulmcritcare-simulation.vercel.app/rhc/rhc-20) | Tăng vận mạch 2 | MAP (mmHg) | 48 / 48 | 56 / 56 | 55 / 55 | 54 / 54 | 52 / 51 | 48 / 48 |
| [T20](https://pulmcritcare-simulation.vercel.app/rhc/rhc-20) | Tăng co bóp 1 | CO (L/phút) | 1,9 / 1,9 | 2,5 / 2,4 | 2,4 / 2,4 | 2,4 / 2,4 | 2,3 / 2,3 | 2,2 / 2,2 |

### ECMO · 30 ca · 90 lượt chỉnh

| Ca | Cài đặt hoặc thao tác | Chỉ số | Trước | Ngay sau | +1 s | +2 s | +5 s | +9 s |
|---|---|---|---:|---:|---:|---:|---:|---:|
| [E01](https://pulmcritcare-simulation.vercel.app/sim/ecmo-01) | RPM đặt 2.700 | Dòng bơm (L/phút) | 2,95 / 2,95 | 3,19 / 3,19 | 3,19 / 3,19 | 3,19 / 3,19 | 3,19 / 3,19 | 3,19 / 3,19 |
| [E01](https://pulmcritcare-simulation.vercel.app/sim/ecmo-01) | Khí quét (L/phút) 3 | PaCO₂ (mmHg) | 67 / 67 | 63 / 64 | 59 / 59 | 56 / 57 | 53 / 53 | 52 / 52 |
| [E01](https://pulmcritcare-simulation.vercel.app/sim/ecmo-01) | FdO₂ 0,7 | SpO₂ (điểm %) | 79 / 79 | 81 / 81 | 81 / 81 | 81 / 81 | 81 / 81 | 81 / 81 |
| [E02](https://pulmcritcare-simulation.vercel.app/sim/ecmo-02) | RPM đặt 4.000 | Dòng bơm (L/phút) | 4,48 / 4,48 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 |
| [E02](https://pulmcritcare-simulation.vercel.app/sim/ecmo-02) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 37 / 38 | 36 / 37 | 34 / 34 | 32 / 33 | 31 / 31 | 31 / 31 |
| [E02](https://pulmcritcare-simulation.vercel.app/sim/ecmo-02) | FdO₂ 0,9 | SpO₂ (điểm %) | 71 / 71 | 69 / 69 | 69 / 69 | 69 / 69 | 69 / 69 | 69 / 69 |
| [E03](https://pulmcritcare-simulation.vercel.app/sim/ecmo-03) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 |
| [E03](https://pulmcritcare-simulation.vercel.app/sim/ecmo-03) | Khí quét (L/phút) 2,5 | PaCO₂ (mmHg) | 78 / 78 | 73 / 73 | 67 / 68 | 64 / 64 | 60 / 60 | 59 / 59 |
| [E03](https://pulmcritcare-simulation.vercel.app/sim/ecmo-03) | FdO₂ 0,9 | SpO₂ (điểm %) | 85 / 85 | 88 / 88 | 88 / 88 | 88 / 88 | 88 / 88 | 88 / 88 |
| [E04](https://pulmcritcare-simulation.vercel.app/sim/ecmo-04) | RPM đặt 3.800 | Dòng bơm (L/phút) | 2,43 / 2,43 | 2,43 / 2,43 | 2,43 / 2,43 | 2,43 / 2,43 | 2,43 / 2,43 | 2,43 / 2,43 |
| [E04](https://pulmcritcare-simulation.vercel.app/sim/ecmo-04) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 43 / 43 | 41 / 41 | 39 / 39 | 37 / 38 | 36 / 36 | 36 / 36 |
| [E04](https://pulmcritcare-simulation.vercel.app/sim/ecmo-04) | FdO₂ 1 | SpO₂ (điểm %) | 84 / 84 | 85 / 86 | 85 / 86 | 85 / 86 | 85 / 86 | 85 / 86 |
| [E05](https://pulmcritcare-simulation.vercel.app/sim/ecmo-05) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E05](https://pulmcritcare-simulation.vercel.app/sim/ecmo-05) | Khí quét (L/phút) 7 | PaCO₂ (mmHg) | 36 / 36 | 33 / 35 | 31 / 32 | 29 / 30 | 28 / 28 | 27 / 27 |
| [E05](https://pulmcritcare-simulation.vercel.app/sim/ecmo-05) | FdO₂ 0,9 | SpO₂ (điểm %) | 63 / 63 | 62 / 60 | 62 / 60 | 62 / 60 | 61 / 60 | 61 / 59 |
| [E06](https://pulmcritcare-simulation.vercel.app/sim/ecmo-06) | RPM đặt 3.400 | Dòng bơm (L/phút) | 0,33 / 0,33 | 0,27 / 0,33 | 0,23 / 0,26 | 0,2 / 0,22 | 0,17 / 0,17 | 0,15 / 0,15 |
| [E06](https://pulmcritcare-simulation.vercel.app/sim/ecmo-06) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 41 | 38 / 42 | 37 / 42 | 36 / 44 | 36 / 45 |
| [E06](https://pulmcritcare-simulation.vercel.app/sim/ecmo-06) | FdO₂ 0,9 | SpO₂ (điểm %) | 81 / 82 | 80 / 81 | 79 / 80 | 79 / 79 | 78 / 78 | 78 / 78 |
| [E07](https://pulmcritcare-simulation.vercel.app/sim/ecmo-07) | RPM đặt 2.400 | Dòng bơm (L/phút) | 2,6 / 2,6 | 2,83 / 2,83 | 2,83 / 2,83 | 2,83 / 2,83 | 2,83 / 2,83 | 2,83 / 2,83 |
| [E07](https://pulmcritcare-simulation.vercel.app/sim/ecmo-07) | Khí quét (L/phút) 4 | PaCO₂ (mmHg) | 48 / 48 | 46 / 45 | 45 / 44 | 44 / 44 | 43 / 43 | 42 / 42 |
| [E07](https://pulmcritcare-simulation.vercel.app/sim/ecmo-07) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E08](https://pulmcritcare-simulation.vercel.app/sim/ecmo-08) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E08](https://pulmcritcare-simulation.vercel.app/sim/ecmo-08) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 40 / 40 | 39 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E08](https://pulmcritcare-simulation.vercel.app/sim/ecmo-08) | FdO₂ 0,9 | SpO₂ (điểm %) | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 |
| [E09](https://pulmcritcare-simulation.vercel.app/sim/ecmo-09) | RPM đặt 4.000 | Dòng bơm (L/phút) | 4,48 / 4,48 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 | 4,72 / 4,72 |
| [E09](https://pulmcritcare-simulation.vercel.app/sim/ecmo-09) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 40 / 40 | 39 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E09](https://pulmcritcare-simulation.vercel.app/sim/ecmo-09) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E10](https://pulmcritcare-simulation.vercel.app/sim/ecmo-10) | RPM đặt 4.100 | Dòng bơm (L/phút) | 3,21 / 3,21 | 3,21 / 3,21 | 3,21 / 3,21 | 3,21 / 3,21 | 3,21 / 3,21 | 3,21 / 3,21 |
| [E10](https://pulmcritcare-simulation.vercel.app/sim/ecmo-10) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 38 / 39 | 36 / 37 | 34 / 35 | 33 / 33 | 31 / 32 | 31 / 31 |
| [E10](https://pulmcritcare-simulation.vercel.app/sim/ecmo-10) | FdO₂ 0,9 | SpO₂ (điểm %) | 84 / 84 | 82 / 82 | 82 / 82 | 82 / 82 | 82 / 82 | 82 / 82 |
| [E11](https://pulmcritcare-simulation.vercel.app/sim/ecmo-11) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 |
| [E11](https://pulmcritcare-simulation.vercel.app/sim/ecmo-11) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E11](https://pulmcritcare-simulation.vercel.app/sim/ecmo-11) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E12](https://pulmcritcare-simulation.vercel.app/sim/ecmo-12) | RPM đặt 3.800 | Dòng bơm (L/phút) | 2,82 / 2,82 | 2,82 / 2,82 | 2,82 / 2,82 | 2,82 / 2,82 | 2,82 / 2,82 | 2,82 / 2,82 |
| [E12](https://pulmcritcare-simulation.vercel.app/sim/ecmo-12) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 42 | 40 / 40 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E12](https://pulmcritcare-simulation.vercel.app/sim/ecmo-12) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E13](https://pulmcritcare-simulation.vercel.app/sim/ecmo-13) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 | 3,41 / 3,41 |
| [E13](https://pulmcritcare-simulation.vercel.app/sim/ecmo-13) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 37 / 38 | 36 / 37 | 34 / 34 | 32 / 33 | 31 / 31 | 31 / 31 |
| [E13](https://pulmcritcare-simulation.vercel.app/sim/ecmo-13) | FdO₂ 0,9 | SpO₂ (điểm %) | 84 / 84 | 87 / 87 | 87 / 87 | 87 / 87 | 87 / 87 | 87 / 87 |
| [E14](https://pulmcritcare-simulation.vercel.app/sim/ecmo-14) | RPM đặt 200 | Dòng bơm (L/phút) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| [E14](https://pulmcritcare-simulation.vercel.app/sim/ecmo-14) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 43 / 46 | 41 / 46 | 39 / 47 | 37 / 47 | 36 / 49 | 36 / 50 |
| [E14](https://pulmcritcare-simulation.vercel.app/sim/ecmo-14) | FdO₂ 0,9 | SpO₂ (điểm %) | 76 / 76 | 76 / 76 | 76 / 76 | 76 / 76 | 76 / 76 | 76 / 76 |
| [E15](https://pulmcritcare-simulation.vercel.app/sim/ecmo-15) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 |
| [E15](https://pulmcritcare-simulation.vercel.app/sim/ecmo-15) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E15](https://pulmcritcare-simulation.vercel.app/sim/ecmo-15) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E16](https://pulmcritcare-simulation.vercel.app/sim/ecmo-16) | RPM đặt 3.800 | Dòng bơm (L/phút) | 4,25 / 4,25 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 |
| [E16](https://pulmcritcare-simulation.vercel.app/sim/ecmo-16) | Khí quét (L/phút) 9 | PaCO₂ (mmHg) | 31 / 32 | 29 / 32 | 26 / 28 | 24 / 26 | 23 / 23 | 22 / 22 |
| [E16](https://pulmcritcare-simulation.vercel.app/sim/ecmo-16) | FdO₂ 0,9 | SpO₂ (điểm %) | 64 / 64 | 63 / 62 | 63 / 62 | 63 / 61 | 62 / 61 | 61 / 60 |
| [E17](https://pulmcritcare-simulation.vercel.app/sim/ecmo-17) | RPM đặt 4.100 | Dòng bơm (L/phút) | 4,6 / 4,6 | 4,84 / 4,84 | 4,84 / 4,84 | 4,84 / 4,84 | 4,84 / 4,84 | 4,84 / 4,84 |
| [E17](https://pulmcritcare-simulation.vercel.app/sim/ecmo-17) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 42 | 40 / 40 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E17](https://pulmcritcare-simulation.vercel.app/sim/ecmo-17) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 | 93 / 93 |
| [E18](https://pulmcritcare-simulation.vercel.app/sim/ecmo-18) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E18](https://pulmcritcare-simulation.vercel.app/sim/ecmo-18) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 38 / 39 | 36 / 38 | 34 / 35 | 33 / 34 | 31 / 32 | 31 / 31 |
| [E18](https://pulmcritcare-simulation.vercel.app/sim/ecmo-18) | FdO₂ 1 | SpO₂ (điểm %) | 90 / 90 | 94 / 93 | 94 / 93 | 94 / 93 | 94 / 93 | 94 / 93 |
| [E19](https://pulmcritcare-simulation.vercel.app/sim/ecmo-19) | RPM đặt 3.200 | Dòng bơm (L/phút) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| [E19](https://pulmcritcare-simulation.vercel.app/sim/ecmo-19) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 44 / 51 | 42 / 51 | 39 / 52 | 38 / 52 | 36 / 54 | 36 / 55 |
| [E19](https://pulmcritcare-simulation.vercel.app/sim/ecmo-19) | FdO₂ 0,9 | SpO₂ (điểm %) | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 | 72 / 72 |
| [E20](https://pulmcritcare-simulation.vercel.app/sim/ecmo-20) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 |
| [E20](https://pulmcritcare-simulation.vercel.app/sim/ecmo-20) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 37 / 38 | 36 / 37 | 34 / 34 | 32 / 33 | 31 / 31 | 31 / 31 |
| [E20](https://pulmcritcare-simulation.vercel.app/sim/ecmo-20) | FdO₂ 0,8 | SpO₂ (điểm %) | 79 / 79 | 81 / 81 | 81 / 81 | 81 / 81 | 81 / 81 | 81 / 81 |
| [E21](https://pulmcritcare-simulation.vercel.app/sim/ecmo-21) | RPM đặt 3.200 | Dòng bơm (L/phút) | 3,54 / 3,54 | 3,78 / 3,78 | 3,78 / 3,78 | 3,78 / 3,78 | 3,78 / 3,78 | 3,78 / 3,78 |
| [E21](https://pulmcritcare-simulation.vercel.app/sim/ecmo-21) | Khí quét (L/phút) 2 | PaCO₂ (mmHg) | 36 / 36 | 34 / 35 | 33 / 33 | 32 / 31 | 30 / 30 | 30 / 29 |
| [E21](https://pulmcritcare-simulation.vercel.app/sim/ecmo-21) | FdO₂ 0,4 | SpO₂ (điểm %) | 92 / 92 | 92 / 92 | 92 / 92 | 92 / 92 | 92 / 92 | 92 / 92 |
| [E22](https://pulmcritcare-simulation.vercel.app/sim/ecmo-22) | RPM đặt 3.600 | Dòng bơm (L/phút) | 4,01 / 4,01 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 | 4,25 / 4,25 |
| [E22](https://pulmcritcare-simulation.vercel.app/sim/ecmo-22) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E22](https://pulmcritcare-simulation.vercel.app/sim/ecmo-22) | FdO₂ 0,9 | SpO₂ (điểm %) | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 |
| [E23](https://pulmcritcare-simulation.vercel.app/sim/ecmo-23) | RPM đặt 3.800 | Dòng bơm (L/phút) | 4,19 / 4,19 | 3,44 / 3,44 | 3,44 / 3,44 | 3,44 / 3,44 | 3,44 / 3,44 | 3,44 / 3,44 |
| [E23](https://pulmcritcare-simulation.vercel.app/sim/ecmo-23) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 37 / 38 | 36 / 37 | 34 / 34 | 32 / 33 | 31 / 31 | 31 / 31 |
| [E23](https://pulmcritcare-simulation.vercel.app/sim/ecmo-23) | FdO₂ 0,9 | SpO₂ (điểm %) | 72 / 72 | 70 / 69 | 70 / 69 | 70 / 69 | 70 / 69 | 70 / 69 |
| [E24](https://pulmcritcare-simulation.vercel.app/sim/ecmo-24) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E24](https://pulmcritcare-simulation.vercel.app/sim/ecmo-24) | Khí quét (L/phút) 5,5 | PaCO₂ (mmHg) | 40 / 40 | 38 / 39 | 36 / 37 | 35 / 35 | 34 / 34 | 33 / 33 |
| [E24](https://pulmcritcare-simulation.vercel.app/sim/ecmo-24) | FdO₂ 1 | SpO₂ (điểm %) | 67 / 67 | 68 / 69 | 68 / 69 | 68 / 69 | 68 / 69 | 68 / 69 |
| [E25](https://pulmcritcare-simulation.vercel.app/sim/ecmo-25) | RPM đặt 3.800 | Dòng bơm (L/phút) | 4,25 / 4,25 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 | 4,48 / 4,48 |
| [E25](https://pulmcritcare-simulation.vercel.app/sim/ecmo-25) | Khí quét (L/phút) 5,5 | PaCO₂ (mmHg) | 39 / 39 | 37 / 38 | 36 / 36 | 35 / 35 | 34 / 34 | 33 / 33 |
| [E25](https://pulmcritcare-simulation.vercel.app/sim/ecmo-25) | FdO₂ 0,9 | SpO₂ (điểm %) | 99 / 99 | 98 / 99 | 98 / 99 | 98 / 99 | 98 / 99 | 98 / 99 |
| [E26](https://pulmcritcare-simulation.vercel.app/sim/ecmo-26) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E26](https://pulmcritcare-simulation.vercel.app/sim/ecmo-26) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 38 / 39 | 36 / 38 | 34 / 35 | 33 / 34 | 31 / 32 | 31 / 31 |
| [E26](https://pulmcritcare-simulation.vercel.app/sim/ecmo-26) | FdO₂ 0,9 | SpO₂ (điểm %) | 99 / 99 | 98 / 98 | 98 / 98 | 98 / 98 | 98 / 98 | 98 / 98 |
| [E27](https://pulmcritcare-simulation.vercel.app/sim/ecmo-27) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E27](https://pulmcritcare-simulation.vercel.app/sim/ecmo-27) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 40 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E27](https://pulmcritcare-simulation.vercel.app/sim/ecmo-27) | FdO₂ 0,9 | SpO₂ (điểm %) | 78 / 78 | 78 / 77 | 78 / 77 | 78 / 77 | 78 / 77 | 78 / 77 |
| [E28](https://pulmcritcare-simulation.vercel.app/sim/ecmo-28) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E28](https://pulmcritcare-simulation.vercel.app/sim/ecmo-28) | Khí quét (L/phút) 5 | PaCO₂ (mmHg) | 41 / 41 | 40 / 39 | 38 / 38 | 37 / 37 | 36 / 36 | 36 / 36 |
| [E28](https://pulmcritcare-simulation.vercel.app/sim/ecmo-28) | FdO₂ 0,9 | SpO₂ (điểm %) | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 | 66 / 66 |
| [E29](https://pulmcritcare-simulation.vercel.app/sim/ecmo-29) | RPM đặt 4.100 | Dòng bơm (L/phút) | 3,8 / 3,8 | 4,64 / 4,64 | 4,64 / 4,64 | 4,64 / 4,64 | 4,64 / 4,64 | 4,64 / 4,64 |
| [E29](https://pulmcritcare-simulation.vercel.app/sim/ecmo-29) | Khí quét (L/phút) 6 | PaCO₂ (mmHg) | 38 / 38 | 36 / 37 | 34 / 35 | 33 / 33 | 31 / 31 | 31 / 31 |
| [E29](https://pulmcritcare-simulation.vercel.app/sim/ecmo-29) | FdO₂ 0,9 | SpO₂ (điểm %) | 88 / 88 | 86 / 85 | 86 / 85 | 86 / 85 | 86 / 85 | 86 / 85 |
| [E30](https://pulmcritcare-simulation.vercel.app/sim/ecmo-30) | RPM đặt 3.700 | Dòng bơm (L/phút) | 4,13 / 4,13 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 | 4,37 / 4,37 |
| [E30](https://pulmcritcare-simulation.vercel.app/sim/ecmo-30) | Khí quét (L/phút) 6,5 | PaCO₂ (mmHg) | 37 / 38 | 35 / 37 | 33 / 34 | 31 / 32 | 30 / 30 | 29 / 29 |
| [E30](https://pulmcritcare-simulation.vercel.app/sim/ecmo-30) | FdO₂ 0,9 | SpO₂ (điểm %) | 97 / 97 | 93 / 95 | 93 / 95 | 93 / 95 | 93 / 95 | 93 / 95 |

### Impella · 16 ca · 48 lượt chỉnh

| Ca | Cài đặt hoặc thao tác | Chỉ số | Trước | Ngay sau | +1 s | +2 s | +5 s | +9 s |
|---|---|---|---:|---:|---:|---:|---:|---:|
| [I01](https://pulmcritcare-simulation.vercel.app/impella/imp-01) | Mức P 3 | Dòng bơm (L/phút) | 1,7 / 1,7 | 1,8 / 1,8 | 1,9 / 1,9 | 2 / 2 | 2 / 2 | 2 / 2 |
| [I01](https://pulmcritcare-simulation.vercel.app/impella/imp-01) | Bù dịch 1 | PCWP (mmHg) | 24 / 24 | 26 / 26 | 26 / 26 | 26 / 26 | 26 / 26 | 26 / 26 |
| [I01](https://pulmcritcare-simulation.vercel.app/impella/imp-01) | Tăng co bóp 1 | CO (L/phút) | 2,8 / 2,8 | 3,5 / 3,2 | 3,8 / 3,6 | 4,1 / 3,9 | 4,6 / 4,7 | 5,7 / 5,7 |
| [I02](https://pulmcritcare-simulation.vercel.app/impella/imp-02) | Mức P 7 | Dòng bơm (L/phút) | 0,7 / 0,8 | 0,7 / 0,7 | 0,6 / 0,7 | 0,6 / 0,7 | 0,6 / 0,7 | 0,6 / 0,7 |
| [I02](https://pulmcritcare-simulation.vercel.app/impella/imp-02) | Bù dịch 1 | PCWP (mmHg) | 6 / 6 | 10 / 10 | 10 / 10 | — | — | — |
| [I02](https://pulmcritcare-simulation.vercel.app/impella/imp-02) | Tăng co bóp 1 | CO (L/phút) | 1,7 / 1,8 | 2,3 / 2,1 | 2,6 / 2,5 | 2,9 / 2,8 | 3,4 / 3,6 | 4,5 / 4,6 |
| [I03](https://pulmcritcare-simulation.vercel.app/impella/imp-03) | Mức P 6 | Dòng bơm (L/phút) | 1,6 / 1,5 | 1,5 / 1,5 | 1,5 / 1,4 | 1,4 / 1,4 | 1,4 / 1,4 | 1,4 / 1,4 |
| [I03](https://pulmcritcare-simulation.vercel.app/impella/imp-03) | Bù dịch 1 | PCWP (mmHg) | 18 / 18 | 20 / 20 | 20 / 20 | 20 / 20 | 20 / 20 | 20 / 20 |
| [I03](https://pulmcritcare-simulation.vercel.app/impella/imp-03) | Tăng co bóp 1 | CO (L/phút) | 2,8 / 2,7 | 3,4 / 3,1 | 3,7 / 3,5 | 4 / 3,8 | 4,5 / 4,6 | 5,7 / 5,6 |
| [I04](https://pulmcritcare-simulation.vercel.app/impella/imp-04) | Mức P 7 | Dòng bơm (L/phút) | 1,9 / 1,8 | 1,8 / 1,8 | 1,7 / 1,7 | 1,7 / 1,7 | 1,7 / 1,7 | 1,7 / 1,7 |
| [I04](https://pulmcritcare-simulation.vercel.app/impella/imp-04) | Bù dịch 1 | PCWP (mmHg) | 16 / 16 | 18 / 18 | 18 / 18 | 18 / 18 | 18 / 18 | 18 / 18 |
| [I04](https://pulmcritcare-simulation.vercel.app/impella/imp-04) | Tăng co bóp 1 | CO (L/phút) | 3,2 / 3,1 | 3,8 / 3,5 | 4,1 / 3,9 | 4,3 / 4,2 | 4,9 / 5 | 6 / 6 |
| [I05](https://pulmcritcare-simulation.vercel.app/impella/imp-05) | Mức P 7 | Dòng bơm (L/phút) | 1 / 1 | 1 / 1 | 0,9 / 0,9 | 0,9 / 0,9 | 0,9 / 0,9 | 0,9 / 0,9 |
| [I05](https://pulmcritcare-simulation.vercel.app/impella/imp-05) | Bù dịch 1 | PCWP (mmHg) | 8 / 8 | 10 / 10 | 10 / 10 | 10 / 10 | 10 / 10 | 10 / 10 |
| [I05](https://pulmcritcare-simulation.vercel.app/impella/imp-05) | Tăng co bóp 1 | CO (L/phút) | 2,2 / 2,2 | 2,8 / 2,5 | 3,1 / 2,9 | 3,4 / 3,3 | 3,9 / 4 | 5,1 / 5,1 |
| [I06](https://pulmcritcare-simulation.vercel.app/impella/imp-06) | Mức P 7 | Dòng bơm (L/phút) | 2,6 / 2,6 | 2,7 / 2,7 | 2,8 / 2,8 | 2,8 / 2,8 | 2,8 / 2,8 | 2,8 / 2,8 |
| [I06](https://pulmcritcare-simulation.vercel.app/impella/imp-06) | Bù dịch 1 | PCWP (mmHg) | 15 / 15 | 17 / 17 | 17 / 17 | 17 / 17 | 17 / 17 | 17 / 17 |
| [I06](https://pulmcritcare-simulation.vercel.app/impella/imp-06) | Tăng co bóp 1 | CO (L/phút) | 4,2 / 4,2 | 4,8 / 4,5 | 5,1 / 4,9 | 5,4 / 5,2 | 5,9 / 6 | 7 / 7 |
| [I07](https://pulmcritcare-simulation.vercel.app/impella/imp-07) | Mức P 6 | Dòng bơm (L/phút) | 1 / 1 | 0,9 / 0,9 | 0,9 / 0,9 | 0,9 / 0,9 | 0,8 / 0,9 | 0,8 / 0,9 |
| [I07](https://pulmcritcare-simulation.vercel.app/impella/imp-07) | Bù dịch 1 | PCWP (mmHg) | 9 / 9 | 11 / 11 | 11 / 11 | 11 / 11 | 11 / 11 | 11 / 11 |
| [I07](https://pulmcritcare-simulation.vercel.app/impella/imp-07) | Tăng co bóp 1 | CO (L/phút) | 1,9 / 1,9 | 2,5 / 2,2 | 2,7 / 2,6 | 3 / 2,9 | 3,6 / 3,7 | 4,7 / 4,7 |
| [I08](https://pulmcritcare-simulation.vercel.app/impella/imp-08) | Mức P 7 | Dòng bơm (L/phút) | 2,5 / 2,5 | 2,6 / 2,6 | 2,7 / 2,7 | 2,8 / 2,8 | 2,8 / 2,8 | 2,8 / 2,8 |
| [I08](https://pulmcritcare-simulation.vercel.app/impella/imp-08) | Bù dịch 1 | PCWP (mmHg) | 14 / 14 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 |
| [I08](https://pulmcritcare-simulation.vercel.app/impella/imp-08) | Tăng co bóp 1 | CO (L/phút) | 4,3 / 4,3 | 4,9 / 4,6 | 5,2 / 5,1 | 5,5 / 5,4 | 6,1 / 6,2 | 7,2 / 7,2 |
| [I09](https://pulmcritcare-simulation.vercel.app/impella/imp-09) | Mức P 7 | Dòng bơm (L/phút) | 2,7 / 2,7 | 2,8 / 2,8 | 2,9 / 2,9 | 2,9 / 2,9 | 3 / 3 | 3 / 3 |
| [I09](https://pulmcritcare-simulation.vercel.app/impella/imp-09) | Bù dịch 1 | PCWP (mmHg) | 14 / 14 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 |
| [I09](https://pulmcritcare-simulation.vercel.app/impella/imp-09) | Tăng co bóp 1 | CO (L/phút) | 4,4 / 4,4 | 5 / 4,7 | 5,3 / 5,1 | 5,6 / 5,4 | 6,1 / 6,2 | 7,3 / 7,2 |
| [I10](https://pulmcritcare-simulation.vercel.app/impella/imp-10) | Mức P 7 | Dòng bơm (L/phút) | 2,9 / 2,9 | 2,2 / 2,3 | 1,6 / 1,6 | 1,4 / 1,4 | 1,3 / 1,3 | 1,3 / 1,3 |
| [I10](https://pulmcritcare-simulation.vercel.app/impella/imp-10) | Bù dịch 1 | PCWP (mmHg) | 12 / 12 | 14 / 14 | 14 / 14 | 14 / 14 | 14 / 14 | 14 / 14 |
| [I10](https://pulmcritcare-simulation.vercel.app/impella/imp-10) | Tăng co bóp 1 | CO (L/phút) | 4,3 / 4,3 | 4,9 / 4,6 | 5,2 / 5,1 | 5,5 / 5,4 | 6,1 / 6,2 | 7,2 / 7,2 |
| [I11](https://pulmcritcare-simulation.vercel.app/impella/imp-11) | Mức P 7 | Dòng bơm (L/phút) | 3,5 / 3,5 | 3,4 / 3,4 | 3,3 / 3,3 | 3,2 / 3,2 | 3,2 / 3,2 | 3,2 / 3,2 |
| [I11](https://pulmcritcare-simulation.vercel.app/impella/imp-11) | Bù dịch 1 | PCWP (mmHg) | 14 / 14 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 | 16 / 16 |
| [I11](https://pulmcritcare-simulation.vercel.app/impella/imp-11) | Tăng co bóp 1 | CO (L/phút) | 7,1 / 7,1 | 7,7 / 7,4 | 8 / 7,8 | 8,3 / 8,1 | 8,9 / 8,9 | 9 / 9 |
| [I12](https://pulmcritcare-simulation.vercel.app/impella/imp-12) | Mức P 6 | Dòng bơm (L/phút) | 1 / 1 | 1 / 1 | 0,9 / 1 | 0,9 / 0,9 | 0,9 / 0,9 | 0,9 / 0,9 |
| [I12](https://pulmcritcare-simulation.vercel.app/impella/imp-12) | Bù dịch 1 | PCWP (mmHg) | 9 / 9 | 11 / 11 | 11 / 11 | 11 / 11 | 11 / 11 | 11 / 11 |
| [I12](https://pulmcritcare-simulation.vercel.app/impella/imp-12) | Tăng co bóp 1 | CO (L/phút) | 1,5 / 1,5 | 1,8 / 1,7 | 1,8 / 1,8 | 1,8 / 1,8 | 1,8 / 1,8 | 1,8 / 1,8 |
| [I13](https://pulmcritcare-simulation.vercel.app/impella/imp-13) | Mức P 8 | Dòng bơm (L/phút) | 2,8 / 2,8 | 2,7 / 2,7 | 2,6 / 2,6 | 2,5 / 2,5 | 2,5 / 2,5 | 2,5 / 2,5 |
| [I13](https://pulmcritcare-simulation.vercel.app/impella/imp-13) | Bù dịch 1 | PCWP (mmHg) | 26 / 26 | 28 / 28 | 28 / 28 | 28 / 28 | 28 / 28 | 28 / 28 |
| [I13](https://pulmcritcare-simulation.vercel.app/impella/imp-13) | Tăng co bóp 1 | CO (L/phút) | 3,5 / 3,5 | 4,1 / 3,8 | 4,3 / 4,2 | 4,6 / 4,5 | 5,2 / 5,3 | 6,3 / 6,3 |
| [I14](https://pulmcritcare-simulation.vercel.app/impella/imp-14) | Mức P 6 | Dòng bơm (L/phút) | 1,3 / 1,3 | 1,2 / 1,2 | 1,1 / 1,2 | 1,1 / 1,1 | 1,1 / 1,1 | 1,1 / 1,1 |
| [I14](https://pulmcritcare-simulation.vercel.app/impella/imp-14) | Bù dịch 1 | PCWP (mmHg) | 7 / 7 | 10 / 10 | 10 / 10 | 10 / 10 | — | — |
| [I14](https://pulmcritcare-simulation.vercel.app/impella/imp-14) | Tăng co bóp 1 | CO (L/phút) | 2,6 / 2,6 | 3,2 / 2,9 | 3,5 / 3,3 | 3,7 / 3,6 | 4,3 / 4,4 | 5,4 / 5,4 |
| [I15](https://pulmcritcare-simulation.vercel.app/impella/imp-15) | Mức P 4 | Dòng bơm (L/phút) | 0,7 / 0,7 | 0,7 / 0,7 | 0,7 / 0,7 | 0,7 / 0,7 | 0,7 / 0,7 | 0,7 / 0,7 |
| [I15](https://pulmcritcare-simulation.vercel.app/impella/imp-15) | Bù dịch 1 | PCWP (mmHg) | 10 / 10 | 12 / 11 | 12 / 11 | 12 / 11 | 12 / 11 | 11 / 11 |
| [I15](https://pulmcritcare-simulation.vercel.app/impella/imp-15) | Tăng co bóp 1 | CO (L/phút) | 2,3 / 2,3 | 2,9 / 2,6 | 3,1 / 3 | 3,4 / 3,3 | 4 / 4,1 | 5,2 / 5,1 |
| [I16](https://pulmcritcare-simulation.vercel.app/impella/imp-16) | Mức P 3 | Dòng bơm (L/phút) | 1,2 / 1,1 | 1,2 / 1,2 | 1,3 / 1,3 | 1,3 / 1,3 | 1,3 / 1,3 | 1,3 / 1,3 |
| [I16](https://pulmcritcare-simulation.vercel.app/impella/imp-16) | Bù dịch 1 | PCWP (mmHg) | 28 / 28 | 30 / 30 | 30 / 30 | 30 / 30 | 30 / 30 | 30 / 30 |
| [I16](https://pulmcritcare-simulation.vercel.app/impella/imp-16) | Tăng co bóp 1 | CO (L/phút) | 1,8 / 1,7 | 2,4 / 2,1 | 2,6 / 2,5 | 2,9 / 2,8 | 3,5 / 3,6 | 4,6 / 4,6 |

## Chạy lại kiểm tra

Từ thư mục gốc PharmaCalc, chạy `node --test tests/icu-response.test.js`. [Bộ mẫu](../../tests/fixtures/icu-response.json) lưu sáu chỉ số mỗi phòng tại các mốc chọn lọc của 364 lượt trong đợt đầu. Phần `extended` lưu các số đọc ở giây 30 và 60 của đợt kéo dài. Mỗi hàng gồm mã ca, tên thông số, giá trị mới và các nhóm số đo theo thứ tự trong `fields`. Kiểm thử dùng sai số tối đa từng mẫu và trung bình toàn phòng. Các giới hạn này dùng để phát hiện thay đổi phần mềm. Không dùng làm tiêu chuẩn lâm sàng.

Kiểm thử giao diện trong Chromium so văn bản trên máy và bảng tại giường với dữ liệu nội bộ. Đây là phép kiểm tra riêng, không đồng nghĩa với khớp toàn bộ số đo của website gốc.
