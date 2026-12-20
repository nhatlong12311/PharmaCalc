# Sổ tay ICU

Ứng dụng học hồi sức tích cực bằng tiếng Việt. Bản độc lập dùng học liệu, máy mô phỏng và tệp đa phương tiện của [PharmaCalc tại d1d293a](https://github.com/nhatlong12311/PharmaCalc/tree/d1d293a0ff9003cd63b62a78342b25f150281403/docs/icu-lab), gồm các PR #1 đến #5. Xem [đối chiếu thời gian đáp ứng của 86 ca](../docs/icu-lab/doi-chieu-mo-phong.md). Chọn Bài đọc, Thư viện ca hoặc một phòng thực hành. Mô phỏng chỉ chạy sau khi bắt đầu ca hoặc chọn phòng. Nội dung phục vụ học tập và chưa được thẩm định lâm sàng.

**Hồi sức** có lộ trình đọc 4 tuần, 541 câu ôn tập, 21 tình huống khí máu, 48 bài POCUS, sơ đồ cho 30 chương, 5 ảnh và 15 phim. Trong bốn phòng mô phỏng, chọn **Mặt máy** để điều chỉnh thiết bị, **Tại giường** để xem các chỉ số, **Phân tích sóng** để xem đồ thị. Mỗi ca có bàn giao, hướng dẫn, thực hành, phát lại và tổng kết. [Nguồn và giấy phép hình, phim](https://github.com/nhatlong12311/PharmaCalc/blob/d1d293a0ff9003cd63b62a78342b25f150281403/docs/icu-lab/media/README.md) được giữ kèm học liệu.

**Bài đọc ICU** gồm hai học phần. Hồi sức có 369 mục trong 30 chương. Dược lâm sàng có 84 bài trong 12 tuần, 33 chuyên đề, 21 mốc Hồ sơ K, 20 chương ACCP, 5 bài y văn và mục rà soát cuối ngày. Dữ liệu JSON được giữ nguyên từ khóa học [PharmaCalc](https://github.com/nhatlong12311/PharmaCalc/tree/3a55a44a1f74f6945a0388feafbb7fe684360308/docs/icu-academy).

Ô **Tìm bài học** chuyển từ khóa sang cả hai học phần. Mở trực tiếp bằng `#bai-doc`, `#icu/hoc-icu` hoặc mã bài như `#icu/hoc-icu/bai-08`. **Trắc nghiệm** mở danh sách ca để chọn bộ 3 câu hỏi. Nút **+** mở danh sách phòng, cho phép tiếp tục ca trong phiên hiện tại. **Ca ngẫu nhiên** mở phần bàn giao để người học xem trước khi bắt đầu.

Tiến độ được lưu trong trình duyệt. Người dùng PharmaCalc v15 có thể chuyển mã bài đã học và mã ca đã tổng kết bằng liên kết riêng. Trang xóa phần mã khỏi thanh địa chỉ và hỏi xác nhận trước khi gộp tiến độ.

Với các bài Dược lâm sàng đã học trên PharmaCalc, dùng liên kết chuyển tiến độ trong trợ giúp hoặc trang khóa học cũ. Chỉ mã bài từ 1 đến 84 được chuyển khi người học chủ động chọn. Trình duyệt hợp nhất mã bài sau khi xác nhận. Đáp án và bộ lọc chỉ giữ trong phiên học.

Dùng Node.js 24 và `npm ci`. Chỉnh học phần dược trong `src/academy`, giao diện chính trong `dist/index.html`. Chạy `npm run build` để tạo `dist/academy.js` và làm mới bộ nhớ đệm, sau đó chạy `npm test`. Mã học phần dược chỉ được thực thi khi người dùng tìm kiếm hoặc mở học phần. Khi thay đổi danh sách mã bài hoặc ca, kiểm tra danh sách mã hợp lệ trong `dist/transfer.js`.

Có thể kiểm tra bố cục và các thao tác trên màn hình cảm ứng bằng `python3 tests/dashboard.py` và `python3 tests/pharmacy.py` khi đã có Playwright và Chromium. Bài kiểm tra dùng bản dựng cục bộ, không gửi dữ liệu ra ngoài. Phông chữ Inter tiếng Việt và Latin được nhúng trong HTML cùng giấy phép SIL OFL.

## Cập nhật học liệu

Thư mục này được dựng và phát hành riêng. Các lệnh trong hướng dẫn chạy từ thư mục `standalone-icu/`. Khi đồng bộ, so sánh tệp `docs/icu-lab/ICU-Lab-Viet.html`, thư mục `docs/icu-lab/media` và các tệp JSON của `src/icu/academy` trên GitHub với bản ghi ở trên. Giữ các liên kết đến phòng máy, tiến độ và chức năng tìm kiếm của cả hai học phần. Kiểm tra dữ liệu gốc trước khi cập nhật mã đối chiếu trong `tests/icu-updates.test.js`.

Chạy thêm `python3 tests/quiet.py` và `python3 tests/updates.py` để kiểm tra chuyển cảnh, ngân hàng câu hỏi, ảnh, phim và điều khiển bốn mặt máy trên trình duyệt. Nội dung hiện dần tại chỗ. Hiệu ứng di chuyển chỉ dùng cho thẻ tiêu đề và minh họa, tắt khi thiết bị yêu cầu giảm chuyển động.

Sau `npm run build`, chạy `node build-offline.mjs` để tạo `build/So-tay-ICU.html` với tất cả ảnh và phim nhúng sẵn. Bản trang web để ảnh và phim trong `dist/media`, dùng bộ nhớ đệm riêng cho phép tua khi xem ngoại tuyến sau khi tải đủ tệp.
