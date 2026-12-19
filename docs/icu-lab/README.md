# Bộ công cụ học ICU

Trong PharmaCalc, mở **Sổ tay ICU → Bộ công cụ học ICU**. Trên giao diện tiếng Anh, chọn **ICU guide → ICU learning toolkit**. Bài học, ca bệnh và màn hình mô phỏng dùng tiếng Việt.

Muốn dùng riêng, tải [ICU-Lab-Viet.html](ICU-Lab-Viet.html) rồi mở trong trình duyệt có JavaScript. Tệp đã chứa các bài học, câu hỏi, phông chữ và mô hình. Hai bản in đi kèm là [Giáo trình ICU](ICU-tieng-Viet.pdf) và [86 ca mô phỏng](86-ca-mo-phong-ICU.pdf). Các liên kết tới tài liệu gốc cần mạng.

## Tự học

| Phòng | Mã ca | Nội dung thực hành |
| --- | --- | --- |
| Máy thở | M01–M20 | Thể tích, áp lực, PEEP, nhịp tự thở, dạng sóng và vòng lặp |
| Thông tim phải | T01–T20 | Đọc sóng nhĩ phải, thất phải, động mạch phổi và áp lực bít |
| ECMO | E01–E30 | VV, VA, cấu hình lai, khí quét, tốc độ bơm và phân bố dòng |
| Impella | I01–I16 | CP, 5.5, RP, ECMELLA, mức hỗ trợ và báo hút |

1. Chọn **Thư viện ca**, tìm E03 rồi chọn **Có hướng dẫn** để trả lời ba câu hỏi hoặc **Tự thực hành** để mở bảng điều chỉnh ngay.
2. Thay đổi lưu lượng khí quét trong mô hình. Quan sát PaCO₂, pH và SpO₂ trong phần **Đáp ứng mô phỏng**. Chọn **Xem đồ thị** để xem xu hướng.
3. Dùng **Bàn giao**, **Can thiệp**, **Nhật ký** và **Tổng kết** để đối chiếu mục tiêu với diễn biến. Trình duyệt hỗ trợ tải tệp có thể xuất CSV.
4. Đọc thêm trong **Sổ tay ICU** của phòng mô phỏng. Sổ tay có 369 mục thuộc 30 chương. Ở chương 26–29, chọn **Thực hành tiếng Việt** để chuyển tới ca tương ứng.

## Dữ liệu và giới hạn

- Khi ra khỏi bộ công cụ, phiên đang chạy và nhật ký sẽ kết thúc. Chỉ mã bài đã học và mã ca đã xem tổng kết được lưu trên thiết bị nếu trình duyệt cho phép. Tiến độ này độc lập với đồng bộ ghim và lịch sử tính của PharmaCalc.
- Bản web và bản HTML nhúng toàn bộ bộ công cụ. Các PDF dùng để đọc riêng. Android lấy nội dung từ bản HTML trong quy trình đóng gói hiện có. Việc mở liên kết ngoài và tải CSV phụ thuộc trình duyệt hoặc WebView.
- Bản biên soạn độc lập theo tài liệu học tập và [các phòng mô phỏng của PulmCritCare](https://www.pulmcritcare.com/topics/simulators). Phần tiếng Việt tóm lược bài học. Các mô hình, dạng sóng và thời gian đáp ứng là minh họa và có thể khác trang gốc.
- Công cụ chưa được thẩm định lâm sàng. Chỉ dùng tình huống giả lập. Không dựa vào kết quả để cài thiết bị, kê đơn hoặc điều trị người bệnh thật.

## Kiểm tra khi cập nhật

Từ thư mục gốc của PharmaCalc, dùng Node.js 24 và chạy các lệnh sau.

```sh
npm ci
npm run build:web
npm run build:sync
npm test
```

`src/icu/LearningLab.jsx` nạp trực tiếp tệp HTML ở đây vào khung cách ly khi mở bộ công cụ. Tệp HTML là nguồn dùng chung cho các bản đóng gói. Kiểm tra lại cả `dist/index.html` và `dist/PharmaDesk.html`, gồm việc tìm ca E03, mở M01 từ sổ tay, lưu dấu đã học rồi quay lại công cụ tính. Bài kiểm thử `tests/icu-learning.test.js` kiểm tra liên kết giữa ca và bài đọc, các câu hỏi, dữ liệu của bốn mô hình và đáp ứng sau chỉnh khí quét.
