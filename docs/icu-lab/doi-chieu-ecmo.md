# Đối chiếu 17 ca ngắn và 30 ca ECMO

[Hướng dẫn Sổ tay ICU](README.md#theo-dõi-tại-giường) · [Đợt trước trên 86 ca](doi-chieu-mo-phong.md) · [Phòng mô phỏng PulmCritCare](https://pulmcritcare-simulation.vercel.app/)

**Kết quả chính** — Trong 17 ca cần kiểm tra lại, 15 ca thất bại trước hoặc tại mốc 60 giây sau chỉnh. Cả 15 dừng đúng giây hiển thị trên trang gốc. Hai ca còn lại là I10 và I14. Với 30 ca ECMO, ngay khi mở ca, cả ba số áp lực ở dòng PCC khớp trong 30/30 ca. PaO₂ khớp trong 24/30 ca, sáu ca còn lại lệch 1 mmHg.

Đây là kiểm tra phần mềm phục vụ tự học. Các số liệu, thời gian và thao tác bên dưới chỉ có nghĩa trong mô phỏng. Không dùng chúng để đánh giá người bệnh hoặc điều chỉnh thiết bị thực.

## Đọc hai dòng trên màn hình ECMO

- **Số lớn** thuộc mô hình Sổ tay. PaO₂ được ước tính từ SpO₂ tay phải. Áp lực trước màng bằng áp lực sau màng cộng ΔP. Mô hình này chi phối cảnh báo và chấm điểm.
- **Dòng PCC** ước tính cách hiển thị của bài gốc. Trong ca có mã E01–E30, xem PaO₂, Pint, Part và ΔP trên mặt máy. Mở bảng tại giường để so sánh thêm PaCO₂, pH và HCO₃⁻. Chạm vào chỉ số để xem các cặp số theo thời gian sau khi chỉnh. Có thể xuất CSV từ tổng kết.
- Hai cách tính có thể cách nhau nhiều. Khi bắt đầu E03, trang gốc cho SpO₂ 85% và PaO₂ 145 mmHg. Sổ tay cho PaO₂ 52 mmHg, dòng PCC cho 146 mmHg. Trang gốc cũng có thể hiển thị Pint thấp hơn Part dù ΔP dương. Các sai số trong bảng dưới đây dùng **dòng PCC** cho khí máu và áp lực.

## Khi ngừng dòng

**Dừng bơm** làm lưu lượng máu và ΔP của Sổ tay về 0. Màng không còn hỗ trợ trao đổi khí. Chỉnh FdO₂ hoặc khí quét lúc này không cải thiện khí máu qua màng. Dòng PCC vẫn có thể hiện Pint 2, Part 3, ΔP 1 mmHg và thay đổi khí máu theo cách hiển thị của trang gốc. **Đưa riêng khí quét về 0** vẫn để máu qua màng khi bơm còn tạo dòng.

| Tình huống mô phỏng | Quan sát trên trang gốc |
|---|---|
| E14 mất truyền động, chỉnh khí quét lên 5 L/phút ở giây 2 | Tăng RPM không khôi phục bơm. Ở giây 43, lưu lượng 0 L/phút, MAP 22 mmHg, nhịp tim 0 và PaO₂ 118 mmHg. |
| E14 làm lại, kích hoạt dự phòng ở giây 4 | Tốc độ 2.800 vòng/phút, lưu lượng 3,30 L/phút, MAP 65 mmHg. Pint, Part và ΔP lần lượt là 99, 114 và 15 mmHg. |
| E06 có khí trong dây | Lưu lượng còn 0,15 L/phút khi ca dừng. Đây là tình huống khác với E14 ngừng hẳn. |
| E19 có khí trong dây và mất máu | Xử trí khí và bù máu kéo dài diễn biến từ 38 đến 44 giây. Bơm vẫn chưa tạo dòng. |

Đã thử dừng bơm bằng nút RPM, khởi động lại và tắt riêng khí quét trên E01, E03, E05, E07, E08. Kiểm thử mô hình trên 30 ca còn so sánh hai tổ hợp khí quét và FdO₂ ở hai đầu dải cài đặt khi RPM bằng 0.

## Hai lượt cho mỗi ca trong nhóm 17 ca

Cả hai lượt đều bắt đầu lại từ đầu và chỉnh lần đầu ở giây 2. Lượt thứ hai thêm thao tác ở giây 4, thêm thao tác tiếp ở giây 6 nếu có. Bảng ghi trạng thái **của trang gốc** theo đồng hồ từ lúc mở ca. Số trong ngoặc tính từ lần chỉnh đầu. Chọn mã ca để mở bài gốc.

| Ca | Chỉnh ở giây 2 | Lượt đầu | Thao tác thêm ở lượt hai | Lượt hai |
|---|---|---|---|---|
| [E04](https://pulmcritcare-simulation.vercel.app/sim/ecmo-04) | Khí quét 5 L/phút | Thất bại ở 36 s (+34 s) | Thử bù dịch | Thất bại ở 36 s |
| [E06](https://pulmcritcare-simulation.vercel.app/sim/ecmo-06) | Khí quét 5 L/phút | Thất bại ở 44 s (+42 s) | Xử trí khí trong dây | Ổn định ở 4 s |
| [E14](https://pulmcritcare-simulation.vercel.app/sim/ecmo-14) | Khí quét 5 L/phút | Thất bại ở 43 s (+41 s) | Kích hoạt truyền động dự phòng | Ổn định ở 4 s |
| [E19](https://pulmcritcare-simulation.vercel.app/sim/ecmo-19) | Khí quét 5 L/phút | Thất bại ở 38 s (+36 s) | Xử trí khí trong dây → Bù chế phẩm máu | Thất bại ở 44 s |
| [I02](https://pulmcritcare-simulation.vercel.app/impella/imp-02) | Mức P7 | Thất bại ở 44 s (+42 s) | Thử bù dịch | Ổn định ở 6 s |
| [I05](https://pulmcritcare-simulation.vercel.app/impella/imp-05) | Mức P7 | Thất bại ở 32 s (+30 s) | Thử bù dịch | Còn chạy ở 62 s |
| [I07](https://pulmcritcare-simulation.vercel.app/impella/imp-07) | Mức P6 | Thất bại ở 57 s (+55 s) | Hỗ trợ thất phải | Còn chạy ở 62 s |
| [I10](https://pulmcritcare-simulation.vercel.app/impella/imp-10) | Mức P7 | Còn chạy ở 62 s (+60 s) | Ngừng heparin đường purge → Bù chế phẩm máu | Còn chạy ở 62 s |
| [I14](https://pulmcritcare-simulation.vercel.app/impella/imp-14) | Mức P6 | Còn chạy ở 62 s (+60 s) | Thử bù dịch | Còn chạy ở 62 s |
| [M10](https://pulmcritcare-simulation.vercel.app/vent/vent-10) | Vₜ 370 mL | Thất bại ở 15 s (+13 s) | Giải áp mô phỏng | Đồng bộ ở 4 s |
| [M19](https://pulmcritcare-simulation.vercel.app/vent/vent-19) | Vₜ 370 mL | Thất bại ở 13 s (+11 s) | Phác đồ dantrolene | Còn chạy ở 62 s |
| [M20](https://pulmcritcare-simulation.vercel.app/vent/vent-20) | Vₜ 350 mL | Thất bại ở 11 s (+9 s) | Phác đồ dantrolene | Còn chạy ở 62 s |
| [T04](https://pulmcritcare-simulation.vercel.app/rhc/rhc-04) | Tăng tiền tải một bước | Thất bại ở 21 s (+19 s) | Xử trí thuyên tắc phổi | Ổn định ở 4 s |
| [T05](https://pulmcritcare-simulation.vercel.app/rhc/rhc-05) | Tăng tiền tải một bước | Thất bại ở 28 s (+26 s) | Dẫn lưu màng tim | Ổn định ở 4 s |
| [T11](https://pulmcritcare-simulation.vercel.app/rhc/rhc-11) | Tăng tiền tải một bước | Thất bại ở 20 s (+18 s) | Hỗ trợ tuần hoàn cơ học | Ổn định ở 6 s |
| [T19](https://pulmcritcare-simulation.vercel.app/rhc/rhc-19) | Tăng tiền tải một bước | Thất bại ở 19 s (+17 s) | Chặn nguồn khí | Thất bại ở 19 s |
| [T20](https://pulmcritcare-simulation.vercel.app/rhc/rhc-20) | Tăng tiền tải một bước | Thất bại ở 16 s (+14 s) | Chặn nguồn khí | Thất bại ở 16 s |

- Lượt đầu, theo dõi thêm cho thấy I14 thất bại ở giây 64, I10 còn chạy ở giây 100. Lượt hai có bốn ca thất bại là E04, E19, T19 và T20. Sổ tay dừng đúng giây hiển thị ở cả bốn ca và không báo thất bại sớm ở 13 ca kia.
- Kết quả “Còn chạy” chỉ cho biết ca chưa kết thúc tại lần đọc cuối. Mốc “Ổn định” hoặc “Đồng bộ” của trang gốc có thể khác lúc Sổ tay ghi nhận hoàn thành do Sổ tay có điều kiện duy trì mục tiêu riêng.
- Khi thất bại, đồng hồ và dữ liệu dừng cùng ca. Chọn **Xem lại màn hình** để kiểm tra số cuối hoặc **Thử lại từ đầu** để bắt đầu lượt mới. Không điền thêm mẫu cho các mốc chưa tới.
- Trong bộ 86 ca sau cập nhật có 78 ca đủ mẫu ở +30 giây và 70 ca ở +60 giây. Ngoài nhóm 17 ca, lượt chỉnh mức P của I06 trên trang gốc ghi nhận lỗi động cơ ở giây 50 nên không dùng lại mẫu +60 giây của đợt trước.

## Sai số trên 30 ca ECMO

Đợt ngắn có 1.260 lần đọc từ 120 lượt gồm theo dõi tự nhiên, chỉnh RPM, chỉnh khí quét và chỉnh FdO₂ riêng rẽ. Đợt kéo dài có 1.457 lần đọc từ 30 lượt chỉnh khí quét. Mỗi lần đọc có trọng số như nhau. Bảng ghi sai số tuyệt đối trung bình và sai số tuyệt đối lớn nhất, đơn vị mmHg. “Trước” dùng số so sánh đã có cho PaO₂ và số chính cho các áp lực và PaCO₂ ở bản trước. “Sau” và “Lớn nhất” dùng dòng PCC mới.

| Chỉ số | Ngắn trước | Ngắn sau | Lớn nhất | Kéo dài trước | Kéo dài sau | Lớn nhất |
|---|---:|---:|---:|---:|---:|---:|
| PaO₂ | 15,503 | 0,886 | 20 | 14,219 | 0,765 | 20 |
| Pint | 36,061 | 0,699 | 16 | 37,965 | 0,598 | 16 |
| Part | 2,266 | 0,714 | 17 | 1,802 | 0,614 | 17 |
| ΔP | 0,544 | 0,055 | 1 | 0,384 | 0,040 | 1 |
| PaCO₂ | 0,915 | 0,107 | 1 | 1,132 | 0,025 | 1 |

E10 còn lệch nhiều nhất khi dòng máu dao động. Tại giây 6 của lượt theo dõi tự nhiên, sai số tuyệt đối của PaO₂ là 20 mmHg, của Pint và Part lần lượt là 16 và 17 mmHg. So cùng giây không bảo đảm hai máy đang ở cùng pha dao động. Các lượt có dao động vẫn được tính vào kết quả.

### Số ban đầu và sai số lớn nhất từng ca

Hai cột đầu sau mã ca ghi giá trị lúc bắt đầu, đơn vị mmHg. Ba số áp lực ban đầu giống nhau trên trang gốc và dòng PCC. Bốn cột cuối là sai số tuyệt đối lớn nhất trong cả hai đợt, đơn vị mmHg.

| Ca | PaO₂ gốc / PCC | Pint / Part / ΔP | Lần đọc | PaO₂ | Pint | Part | ΔP |
|---|---:|---:|---:|---:|---:|---:|---:|
| [E01](https://pulmcritcare-simulation.vercel.app/sim/ecmo-01) | 99 / 99 | 91 / 105 / 14 | 93 | 1 | 0 | 0 | 0 |
| [E02](https://pulmcritcare-simulation.vercel.app/sim/ecmo-02) | 166 / 166 | 129 / 145 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E03](https://pulmcritcare-simulation.vercel.app/sim/ecmo-03) | 145 / 146 | 116 / 132 / 16 | 93 | 11 | 12 | 13 | 1 |
| [E04](https://pulmcritcare-simulation.vercel.app/sim/ecmo-04) | 119 / 119 | 76 / 89 / 13 | 71 | 10 | 9 | 10 | 1 |
| [E05](https://pulmcritcare-simulation.vercel.app/sim/ecmo-05) | 91 / 91 | 115 / 170 / 55 | 93 | 1 | 1 | 0 | 1 |
| [E06](https://pulmcritcare-simulation.vercel.app/sim/ecmo-06) | 130 / 129 | 2 / 3 / 1 | 78 | 1 | 0 | 0 | 0 |
| [E07](https://pulmcritcare-simulation.vercel.app/sim/ecmo-07) | 167 / 167 | 81 / 95 / 14 | 93 | 1 | 0 | 0 | 0 |
| [E08](https://pulmcritcare-simulation.vercel.app/sim/ecmo-08) | 187 / 187 | 119 / 135 / 16 | 93 | 0 | 0 | 0 | 0 |
| [E09](https://pulmcritcare-simulation.vercel.app/sim/ecmo-09) | 202 / 202 | 129 / 145 / 16 | 93 | 0 | 0 | 0 | 0 |
| [E10](https://pulmcritcare-simulation.vercel.app/sim/ecmo-10) | 125 / 125 | 84 / 98 / 14 | 93 | 20 | 16 | 17 | 1 |
| [E11](https://pulmcritcare-simulation.vercel.app/sim/ecmo-11) | 193 / 193 | 116 / 132 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E12](https://pulmcritcare-simulation.vercel.app/sim/ecmo-12) | 164 / 164 | 78 / 91 / 13 | 93 | 11 | 14 | 15 | 1 |
| [E13](https://pulmcritcare-simulation.vercel.app/sim/ecmo-13) | 142 / 142 | 116 / 132 / 16 | 93 | 12 | 12 | 13 | 1 |
| [E14](https://pulmcritcare-simulation.vercel.app/sim/ecmo-14) | 118 / 118 | 2 / 3 / 1 | 77 | 0 | 0 | 0 | 0 |
| [E15](https://pulmcritcare-simulation.vercel.app/sim/ecmo-15) | 193 / 193 | 116 / 132 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E16](https://pulmcritcare-simulation.vercel.app/sim/ecmo-16) | 99 / 98 | 131 / 173 / 42 | 93 | 1 | 1 | 0 | 1 |
| [E17](https://pulmcritcare-simulation.vercel.app/sim/ecmo-17) | 204 / 204 | 132 / 148 / 16 | 93 | 0 | 0 | 0 | 0 |
| [E18](https://pulmcritcare-simulation.vercel.app/sim/ecmo-18) | 170 / 170 | 119 / 135 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E19](https://pulmcritcare-simulation.vercel.app/sim/ecmo-19) | 115 / 115 | 2 / 3 / 1 | 73 | 0 | 0 | 0 | 0 |
| [E20](https://pulmcritcare-simulation.vercel.app/sim/ecmo-20) | 118 / 117 | 116 / 132 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E21](https://pulmcritcare-simulation.vercel.app/sim/ecmo-21) | 128 / 128 | 105 / 120 / 15 | 93 | 0 | 0 | 0 | 0 |
| [E22](https://pulmcritcare-simulation.vercel.app/sim/ecmo-22) | 186 / 185 | 116 / 132 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E23](https://pulmcritcare-simulation.vercel.app/sim/ecmo-23) | 162 / 162 | 121 / 137 / 16 | 93 | 9 | 9 | 10 | 1 |
| [E24](https://pulmcritcare-simulation.vercel.app/sim/ecmo-24) | 144 / 143 | 119 / 135 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E25](https://pulmcritcare-simulation.vercel.app/sim/ecmo-25) | 193 / 193 | 122 / 138 / 16 | 93 | 0 | 0 | 0 | 0 |
| [E26](https://pulmcritcare-simulation.vercel.app/sim/ecmo-26) | 197 / 197 | 119 / 135 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E27](https://pulmcritcare-simulation.vercel.app/sim/ecmo-27) | 180 / 180 | 119 / 135 / 16 | 93 | 1 | 0 | 0 | 0 |
| [E28](https://pulmcritcare-simulation.vercel.app/sim/ecmo-28) | 187 / 187 | 119 / 135 / 16 | 93 | 0 | 0 | 0 | 0 |
| [E29](https://pulmcritcare-simulation.vercel.app/sim/ecmo-29) | 156 / 156 | 105 / 120 / 15 | 93 | 17 | 16 | 17 | 1 |
| [E30](https://pulmcritcare-simulation.vercel.app/sim/ecmo-30) | 197 / 197 | 119 / 135 / 16 | 93 | 1 | 0 | 0 | 0 |

## Phương pháp và giới hạn

Đo trên giao diện công khai ở chế độ Free play bằng Chromium và đồng hồ ảo. Mỗi lượt chạy độc lập. Lấy số đã làm tròn theo đồng hồ trên máy. Đối chiếu với mô hình Sổ tay chạy 60 bước mỗi giây, dùng cùng cài đặt và mốc thời gian. Đồng hồ gốc có thể bỏ qua một giây giữa hai lần hiển thị. Không nội suy các giây thiếu và không suy ra độ trễ dưới một giây.

Đây là số đo dùng để hiệu chỉnh và kiểm tra hồi quy. Chưa kiểm tra mọi chuỗi thao tác và mọi tổ hợp cài đặt. Trang gốc có thể thay đổi. Các mẫu chọn lọc lưu trong [bộ số đo theo thời gian](../../tests/fixtures/icu-response.json) và [kết quả hai lượt của 17 ca](../../tests/fixtures/icu-endpoints.json). Xem [mã kiểm thử và giới hạn sai số](../../tests/icu-response.test.js).

Từ thư mục gốc, chạy `node --test tests/icu-response.test.js` để kiểm tra mô hình trên các mẫu đã lưu. Trong `standalone-icu`, chạy `npm test` và `python3 tests/updates.py` để kiểm tra bản đóng gói và giao diện. Các lệnh này không cần truy cập lại trang mô phỏng gốc.
