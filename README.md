# PharmaCalc · PharmaDesk cho điện thoại

Bản thử nghiệm tiếng Việt và tiếng Anh cho nhân viên y tế, dùng dữ liệu mô phỏng của người lớn. Chưa được thẩm định lâm sàng. Không dùng kết quả làm căn cứ duy nhất để kê đơn, chỉnh liều hay đánh giá chức năng thận.

[Đọc 84 bài Sổ tay ICU ngay trên GitHub](docs/icu-academy/README.md) · [33 chuyên đề](docs/icu-academy/chuyen-de.md) · [Bản tin y văn](docs/icu-academy/y-van.md)

## Cập nhật bản trên portfolio

[Mở bản đầy đủ](https://long-pharmadesk.vercel.app/pharmacalc/day-du.html) · [Xem trạng thái phát hành](https://github.com/nhatlong12311/PharmaCalc/actions/workflows/portfolio.yml)

Mỗi lần merge hoặc đẩy lên `main`, GitHub Actions tự build lại từ mã nguồn, chạy bộ kiểm thử và mở thử cả hai bản bằng Chrome. Bản đầy đủ phải có 1.825 chuyên luận và tra được Vancomycin khi chặn tải dữ liệu bổ sung. Bạn không cần sửa portfolio hoặc tự tạo lại `dist` cho quy trình này.

Chỉ khi các bước đều đạt, quy trình mới cập nhật nhánh `portfolio-release`. Nhánh này chỉ chứa phần ứng dụng đã kiểm thử, mã nguồn phiên bản và mã kiểm tra tệp. Thư viện thuốc công khai được ghép riêng trên Vercel. Sau vài phút, mở lại ứng dụng để nhận bản mới. Tệp HTML đã tải về cần được tải lại. Nếu xảy ra lỗi, xem bước thất bại trong Actions và chạy lại sau khi khắc phục. Có thể dùng **Run workflow** trên `main` để phát hành lại.

## Sổ tay chỉnh liều

[Sổ tay chỉnh liều](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu) trong PharmaCalc gồm nguyên tắc chỉnh liều, theo dõi nồng độ thuốc (TDM) và ví dụ theo từng tình huống. Mở [Sổ tay ICU](https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/) để đọc [84 bài dược lâm sàng](https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/#icu/hoc-icu) và thực hành mô phỏng trong ứng dụng riêng. Nếu đã đánh dấu bài học trong PharmaCalc, chọn **Hướng dẫn → Chuyển tiến độ học dược lâm sàng** rồi xác nhận trong Sổ tay ICU.

### IBCC tiếng Việt

[Đọc 427 mục IBCC trên GitHub](docs/icu-lab/ibcc-doc/README.md) · [Nhiễm toan ceton](docs/icu-lab/ibcc-doc/dka.md) · [Sốc và thuốc vận mạch](docs/icu-lab/ibcc-doc/shock.md) · [Đánh giá nhịp tim chậm](docs/icu-lab/ibcc-doc/bradycardia.md)

Bản web tải dữ liệu chương từ `dist/ibcc.bin` khi cần. [PharmaDesk.html](dist/PharmaDesk.html) và hai bản trên portfolio nhúng sẵn dữ liệu này. Xem [phạm vi bản dịch và hướng dẫn cập nhật](docs/icu-lab/ibcc-kiem-tra.md).

Mở [Sổ tay chỉnh liều → IBCC](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/ibcc) để tra 427 mục từ 280 trang.

- Chọn một từ khóa tra nhanh, nhập tên bệnh, thuốc, chữ viết tắt hoặc lọc theo chuyên khoa và nhóm chủ đề. Ví dụ, **Hô hấp → Bệnh đường thở** thu hẹp danh sách từ 113 xuống 10 mục.
- Tìm được cả tiếng Anh và tiếng Việt không dấu. **Tìm toàn văn** mở rộng tìm kiếm sang nội dung trong các chương thuộc nhóm đang chọn. Khi quay lại từ bài đọc, ứng dụng giữ bộ lọc và từ khóa trong thẻ trình duyệt.
- Trong mỗi chương, mở **Mục lục** để lọc tiêu đề và chuyển đến từng phần. Dùng **Tìm trong chương** để tìm và tô sáng từ khóa trong bài. Chọn **Bản gốc** để xem nguồn của phần đang đọc.
- Các mã PMID được ẩn trong bài và kết quả tìm kiếm. Mở **Mục lục → Tài liệu tham khảo** khi cần tra danh sách nguồn của chương.
- Trong kết quả chỉnh liều, nút **Tra trong IBCC** giữ từ khóa trên thiết bị.

Nguồn là [Internet Book of Critical Care](https://emcrit.org/ibcc/toc/) của Josh Farkas trên EMCrit, © Farkas Medical LLC. Bản dịch máy tiếng Việt chưa được thẩm định lâm sàng, chỉ dùng để học. Đối chiếu với nguồn gốc, nhất là liều, đơn vị và chống chỉ định. Mục IBCC không tự điền thông số hoặc thay đổi công thức trong công cụ tính.

### Chỉnh liều và TDM

Trong 25 bài ngoài CRRT và 39 bài TDM, đọc **Tra nhanh** rồi chọn **Xem ca mô phỏng**. Chuyển giữa ca ban đầu và tình huống thứ hai để so sánh các bước tính, kết luận và mốc kiểm tra lại. Hai phương án độc lập. Khi thiếu căn cứ quy đổi thành liều, bài nêu dấu hiệu cần xử trí và dữ kiện còn thiếu.

- [Suy thận](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/renal) minh họa cách đổi CrCl theo diện tích da để tra liều levetiracetam. [Lọc máu theo phiên](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/ihd) có bảng IHD và PIRRT/SLED riêng. Mở bảng để lọc dòng theo tên thuốc.
- [Ví dụ vancomycin](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/tdm/vancomycin) tính từng phần AUC từ hai nồng độ. Để kiểm tra lại trên công cụ TDM thuốc, chọn **Hai nồng độ**, mở **Nâng cao** và chọn **Sổ tay ICU**.

- [TDM theo thuốc](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/tdm) có 39 bài. Chọn thuốc rồi chọn **Xem ca mô phỏng**. Mỗi ca có thời điểm lấy mẫu, cách diễn giải, hướng xử trí, mốc kiểm tra lại và mục nguồn. Các con số giả định dùng để học. Một số thuốc chỉ cần theo dõi tác dụng hoặc độc tính.
- [Lọc máu liên tục](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/crrt) có bảng tra CL theo tên thuốc, điều kiện áp dụng và nguồn. Dòng ‡ là CL ngoài quả lọc có thể gồm cả thận. Không coi dữ liệu thiếu là 0.
- Ca meropenem 70 kg minh họa cách thu nước tiểu, tính CrCl, ước tính phần thận của thuốc rồi tính CL toàn phần và liều duy trì theo Css. Chọn vô niệu và máy chạy 24 giờ để trở về ví dụ ICU §4.2. Đây là bài tập riêng, khác ca CVVHDF 80 kg trong công cụ tính.
- Trong kết quả **Liều thuốc khi CRRT**, mở **Cách tính CL toàn phần** để xem từng số hạng và phép tính duy trì nếu có. Giờ ngừng máy chỉ thay đổi phần qua lọc trong mô hình. Công thức Matzke đã bao gồm phần thận còn lại.
- [Suy gan](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#icu/so-tay/suy-gan) có sáu bài với ví dụ chấm Child-Pugh, cách chọn dữ liệu của thuốc và giới hạn của mô hình ở suy gan cấp.

## PharmaCalc 0.4.0 · Đồng bộ công cụ nhanh

Trang chủ có ô tra thuốc, hai thẻ CrCl và TDM, cùng danh sách công cụ nhanh. Nút **+** mở **Bộ công cụ** để tra theo nhóm, tên công thức, thuốc hoặc thang điểm. Có thể tìm bằng tiếng Việt không dấu. Chọn **Sổ tay** trên thanh dưới để đọc nguyên tắc chỉnh liều và TDM.

Trong **Công cụ nhanh**, chọn **Ghim & sắp xếp** rồi **Ghim thêm** để tìm và chọn nhiều công cụ. Có thể ghim ngay khi đang tra trong Bộ công cụ. Kéo nút sáu chấm, chạm để chọn vị trí hoặc dùng phím ↑, ↓, Home, End. Để bỏ ghim, chọn dấu trừ trong chế độ sắp xếp. **Khôi phục mặc định** đưa danh sách về 11 mục ban đầu. Khi dùng ẩn danh, danh sách ghim lưu trên thiết bị.

Trên [bản web hỗ trợ đồng bộ](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/), chọn **Đăng nhập ChatGPT để đồng bộ** trên thiết bị có ghim cũ trước. Sau khi hiện **Đã đồng bộ**, đăng nhập cùng tài khoản trên máy khác. Nếu có thay đổi đồng thời, chọn giữ bản trên máy hoặc bản trên tài khoản. Hệ thống chỉ đồng bộ thứ tự mã công cụ, không đồng bộ biểu mẫu, ca bệnh hay kết quả. [Chính sách quyền riêng tư](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/privacy).

APK chạy ngoại tuyến. Chọn **Đồng bộ qua trình duyệt** rồi chọn lưu ghim của điện thoại vào tài khoản hoặc lấy ghim từ tài khoản. Mỗi lần chuyển cần xác nhận trong trình duyệt. Liên kết quay lại ứng dụng chỉ có hiệu lực một lần, trong 15 phút. Bản HTML độc lập lưu ghim cục bộ.

[Hướng dẫn tạo APK và AAB cho Google Play](android/README-release.md). Phiên bản này giữ nguyên mã gói và tăng versionCode từ 8 lên 9.

[Xem báo cáo đối chiếu công thức với 5 sổ tay](KIEM-TRA-CONG-THUC.md) để kiểm tra từng ví dụ, các điểm chưa rõ và danh sách biểu mẫu đã thử.

## Sổ tay ICU · Học và mô phỏng

[Mở Sổ tay ICU](https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/) · [Mã nguồn và hướng dẫn](standalone-icu/README.md) · [Theo dõi tại giường](docs/icu-lab/README.md#theo-dõi-tại-giường)

PharmaCalc v33 mở Sổ tay ICU bằng liên kết. Ứng dụng riêng trong `standalone-icu/` dùng giao diện v6 và đã cập nhật [17 ca ngắn cùng 30 ca ECMO](docs/icu-lab/doi-chieu-ecmo.md). Hai ứng dụng có bản dựng và bộ nhớ đệm riêng. Đẩy lên GitHub cập nhật quy trình portfolio của PharmaCalc. Hai trang trên ChatGPT Sites được phát hành riêng.

Mở **Bài đọc ICU** để chọn **Hồi sức** hoặc **Dược lâm sàng**. Hồi sức gồm 369 mục, 541 câu hỏi, 21 tình huống khí máu và 48 bài POCUS. **Thư viện ca** có 86 tình huống ở bốn phòng mô phỏng. Xem [đối chiếu số đo và thời gian đáp ứng](docs/icu-lab/doi-chieu-mo-phong.md). Các ca được giản lược để tự học. Không dùng giá trị mô phỏng để cài thiết bị, kê đơn hoặc điều trị.

- **12 tuần** gồm 84 bài, 121 chặng ca mô phỏng, 84 câu phản biện và 252 câu tự kiểm tra có lời giải. Mỗi bài có kế hoạch dành 45 phút cho đọc, tính toán, giải ca, ôn cách quãng và tự chấm. Nền bài từ ICU Workspace v2.2. Bài 01–08 có thêm phần luyện chuyên sâu đã biên tập.
- **Đọc kèm ACCP 2023** tích hợp câu vận dụng trong từng bài. Có 33 chuyên đề và chỉ mục 20 chương liên kết hai chiều. Các tình huống được biên soạn để tự học. Tách riêng các hướng dẫn, nhãn thuốc và nghiên cứu cập nhật. Không kèm sách gốc.
- **Hồ sơ K** nối 21 quyết định của một ca giả định trong ba tuần đầu. Điểm tính theo lần trả lời đầu tiên trong lần mở mục học.
- **Y văn** lưu bản tin 01 ngày 14/12/2026 gồm năm nghiên cứu, liên kết với bài và chuyên đề tương ứng. **Rà soát cuối ngày** cung cấp bảng kiểm trống, không lưu ca bệnh.
- Chỉ các mã bài tự đánh dấu được lưu cục bộ khi trình duyệt cho phép. Tiến độ tách khỏi lịch gửi, Workspace và đồng bộ ghim. Sổ tay ICU tải phần dược khi cần và có bản HTML ngoại tuyến riêng. Liên kết tài liệu bên ngoài cần mạng.

- [ICU Lab tiếng Việt](docs/icu-lab/ICU-Lab-Viet.html) · [Giáo trình ICU](docs/icu-lab/ICU-tieng-Viet.pdf) · [86 ca và phân tích](docs/icu-lab/86-ca-mo-phong-ICU.pdf)

Dựng Sổ tay ICU từ thư mục gốc bằng Node.js 24. Lệnh cuối tạo `standalone-icu/build/So-tay-ICU.html` có cả bài đọc, hình và phim.

```sh
npm --prefix standalone-icu ci
npm --prefix standalone-icu run build
npm --prefix standalone-icu test
node standalone-icu/build-offline.mjs
```

Khi sửa [học liệu dược](src/icu/academy/), đồng bộ các tệp JSON tương ứng trong `standalone-icu/src/academy/` rồi chạy `node scripts/export-icu-notes.mjs` để cập nhật bản đọc trên GitHub. Có thể tạo bản chỉ gồm khóa học dược bằng `node scripts/build-icu-course.mjs`.

## Mở ứng dụng

[Mở PharmaCalc trên web](https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/) để tra thuốc Anh – Việt và dùng các công cụ. Đăng nhập khi cần đồng bộ danh sách ghim qua tài khoản.

Nếu chỉ thấy 8 thuốc DailyMed hoặc thông báo chưa mở được thư viện, hãy mở [PharmaCalc trên portfolio](https://long-pharmadesk.vercel.app/pharmacalc/) hoặc [bản đầy đủ kèm các chuyên luận](https://long-pharmadesk.vercel.app/pharmacalc/day-du.html). Tệp HTML đầy đủ có dung lượng khoảng 32 MB. Không cần xóa dữ liệu trình duyệt.

- **Android** · Tải `PharmaDesk.apk` từ nguồn tin cậy, kiểm tra chữ ký rồi mở tệp trên máy Android 8.0 trở lên có Android System WebView đã cập nhật. Tra thuốc cục bộ và các công cụ tính vẫn dùng được ngoại tuyến từ lần mở đầu. APK không yêu cầu quyền Internet. OpenEvidence và PubMed mở bằng trình duyệt ngoài.
- **Web** · Giải nén `PharmaDesk-web.zip` và đặt các tệp cùng thư mục trên máy chủ HTTPS. `index.html` nằm ngay ở thư mục gốc của gói.
- Có thể mở `dist/PharmaDesk.html` trong trình duyệt cho phép chạy JavaScript từ tệp cục bộ. Tất cả mã, phông chữ, hình minh họa đều được nhúng sẵn.
- Trong Safari trên iPhone, chọn Chia sẻ → Thêm vào Màn hình chính. Trong Chrome trên Android, chọn ⋮ → Thêm vào màn hình chính.
- Sau khi trình duyệt lưu xong tài nguyên của bản web, có thể mở lại ứng dụng khi mất mạng nếu trình duyệt hỗ trợ service worker và bộ nhớ đệm chưa bị xóa. Khi ngoại tuyến, ứng dụng dùng phiên bản được lưu gần nhất. Kết nối mạng và tải lại để nhận bản mới.
- Chọn **Dùng ví dụ** rồi nhấn nút tính để kiểm tra. Chọn **Đặt lại** trước khi nhập một ca khác. Khi thay đổi phương thức lọc hoặc cách tính, hãy kiểm tra lại các trường đang hiển thị. Nút Đặt lại chỉ xóa biểu mẫu hiện hành.
- Ứng dụng không yêu cầu thông tin định danh. Các giá trị nhập và lịch sử tối đa 15 phép tính được giữ trong bộ nhớ của trang. Tải lại trang sẽ xóa chúng. Nếu dùng Sao chép, nội dung đã sao chép thuộc bộ nhớ tạm của thiết bị, không bị xóa khi tải lại. Bản web có đồng bộ sử dụng đăng nhập của Sites và D1 cho danh sách ghim.

## Tra thuốc

Bản thử mở **Trang chủ** khi vào ứng dụng. Các đường dẫn trực tiếp `#crcl`, `#tdm`, `#colistin` và `#drugs` vẫn hoạt động.

- **Dùng tệp trên thiết bị** · Vào **Tra thuốc → Thư viện → Chọn tệp sách**, chọn ZIP chứa `book.json` hoặc tệp JSON đã giải nén, kiểm tra số mục và chọn **Dùng thư viện này**. Không cần khóa hoặc mã kích hoạt. Nếu muốn, tích chọn lưu sách trong trình duyệt. Chỉ lưu trên thiết bị riêng. Việc nhập diễn ra cục bộ.
- **Thư viện có sẵn** · Ở **Tra thuốc → Thư viện**, chọn **Tải thư viện Anh – Việt · ZIP**, **Xuất JSON**, **Tải CSV, SQLite và TXT · ZIP** hoặc **Tải ứng dụng ngoại tuyến**. Tệp dữ liệu không có mật khẩu. Bản HTML ngoại tuyến kèm đủ chuyên luận và các công cụ, chỉ giải nén nhóm thuốc đang đọc. Việc truy cập công khai không thay đổi bản quyền tài liệu.
- **Tra nhanh** · Cuộn từ chỉ định, liều dùng, suy gan, suy thận đến các mục an toàn và cách dùng có trong nguồn. Chạm thanh Tra nhanh để chuyển đến một mục. Nhãn **Trích đoạn** cho biết nội dung chưa đầy đủ. Chạm tiêu đề để đọc nguyên mục trước khi sử dụng, nhất là với liều theo bệnh, chỉnh liều, tương tác và cảnh báo. Thiếu mục tương kỵ không có nghĩa là có thể pha chung.
- **Chuyên sâu** · Chọn nhóm nội dung hoặc tìm từ khóa không dấu trong chuyên luận. Trong mục dài, chạm từ khóa có sẵn hoặc dùng các mũi tên để đi qua từng kết quả. Các mục trùng tên có số thứ tự riêng.
- **Cách đọc** · Tên bệnh được nhận diện trong chỉ định và liều dùng sẽ in đậm. Hàm lượng, khoảng liều và đơn vị dùng chữ đậm màu xanh. Trong mục dài, **Tìm theo tên bệnh** đưa bạn đến những lần tên bệnh xuất hiện trong văn bản, kể cả khi chỉ được nhắc tới trong lưu ý hay trường hợp loại trừ.
- **Tài liệu tham khảo** · Ở cả **Tra nhanh** và **Chuyên sâu**, chạm số trong ngoặc vuông để xem từng trích dẫn tác giả và năm trong cụm nguồn. Các số được dùng lại cho cùng một cụm trong một thuốc. Chạm bên ngoài, nhấn **Đóng** hoặc phím Esc để quay lại đúng vị trí. Tìm theo tác giả trong mục sẽ hiện đoạn trích dẫn khớp ngay trong câu. Ghi chú lâm sàng và các đoạn chưa nhận diện chắc chắn vẫn hiển thị. Nội dung lưu và xuất tệp giữ nguyên.
- **Ngôn ngữ** · Chọn **VI** hoặc **EN** trên thanh trên cùng để đổi ngôn ngữ giao diện, công cụ tính và chuyên luận. Trình duyệt ghi nhớ lựa chọn nếu cho phép lưu dữ liệu. Các tệp đơn ngữ giữ nguyên nội dung nguồn. Tài liệu và bản dịch máy chưa được thẩm định lâm sàng. Dấu [?] thể hiện chỗ chưa rõ. Không dùng làm căn cứ kê đơn hay chỉnh liều.
- **Bản cũ** · Bộ đọc vẫn hỗ trợ PDK1 trong các gói cũ. Bản web chung mở thẳng thư viện song ngữ. Khi nâng cấp, ứng dụng thay bộ nhớ đệm của phiên bản cũ và giữ nguyên tệp do người dùng nhập trên thiết bị.

### Tra cứu OpenEvidence bằng trình duyệt

1. Trong chuyên luận thuốc, **Tính CrCl**, **TDM thuốc** hoặc **Liều Colistin**, chọn **OpenEvidence**. Web và HTML độc lập mở một thẻ mới. Trên Android, APK chuyển liên kết cho trình duyệt của thiết bị.
2. Nếu muốn dùng mẫu, bấm biểu tượng hình sổ cạnh **OpenEvidence**. Chọn ngôn ngữ và chủ đề, sửa nội dung, chọn **Sao chép câu hỏi** rồi **Mở OpenEvidence**. Dán câu hỏi vào trang và tự gửi. Không nhập thông tin định danh người bệnh.
3. Kiểm tra tài liệu trích dẫn trên OpenEvidence. Quay lại thẻ hoặc ứng dụng PharmaDesk để tiếp tục. Bản nháp nằm trong bộ nhớ khi hộp mẫu còn mở. Trên thiết bị dùng chung, đăng xuất khỏi OpenEvidence sau khi dùng.

PharmaDesk chỉ mở [trang chủ OpenEvidence](https://www.openevidence.com/) khi bạn bấm liên kết. Đường dẫn không kèm thông tin thuốc, dữ liệu người bệnh, nội dung biểu mẫu hay câu hỏi. Nội dung nhập trên OpenEvidence chịu sự điều chỉnh của chính sách dịch vụ đó.

Nếu OpenEvidence báo lỗi kiểm tra bảo mật, hãy thử mở trang chủ trực tiếp bằng Chrome hoặc Safari đã cập nhật. Kiểm tra cài đặt chặn nội dung dành riêng cho tên miền này. Nếu lỗi vẫn xảy ra, chọn **Report issue** trên trang OpenEvidence hoặc liên hệ help@openevidence.com.

### Đóng gói bản thử từ dữ liệu công khai phiên bản 0.3.5

Chạy `npm ci`, `npm run build`, rồi `python3 scripts/build-trial.py <thư-mục-nguồn>`. Dùng `pharmapub.html` và `pharmalib.html` tương ứng trang portfolio và tệp `day-du.html` của phiên bản này. Thư mục con `pharmadl/` chứa tệp `<sha256>.<i>.bin` của hai bản xuất có trong trường archive và extra của chỉ mục công khai. Tập lệnh chỉ đọc dữ liệu, kiểm tra SHA-256 của danh mục, các nhóm và tệp xuất, rồi ghi vào `build/trial/`. Dùng nội dung thư mục này làm `dist/` trong gói triển khai. Giữ dữ liệu thô ngoài Git. Khi thay phiên bản thư viện, dùng quy trình tạo bản web bên dưới rồi đối chiếu lại bản ghi trước khi đổi mã băm.

### Tạo bản web đọc ZIP không mã hóa

Đặt dữ liệu ở ngoài kho mã hoặc trong `private-library/` đã được Git bỏ qua. Dùng Python 3.10 trở lên với thư mục đích trống để tạo hai gói ZIP từ tệp bạn có quyền sử dụng. Tùy chọn `--citation` cho phép ghi tên tài liệu và năm xuất bản nếu cần thay thế dẫn chiếu chỉ có số trang.

```sh
npm run build:web
python3 scripts/export-open.py /duong/dan/book.json private-library/thuoc --monographs
node scripts/build-open.mjs --public private-library/thuoc/Thu-vien-thuoc-Anh-Viet.zip private-library/thuoc/PharmaCalc-CSV-SQLite-TXT.zip
```

Tùy chọn `--public` tạo thư mục `build/unified-…/` mới gồm ứng dụng, danh mục, các nhóm thuốc, các gói tải, tệp HTML độc lập và service worker. Chỉ triển khai nội dung của thư mục này trên HTTPS khi có quyền phân phối tài liệu. Mọi người đều có thể đọc và tải toàn văn. Không đưa tệp cá nhân, khóa hay dữ liệu người bệnh vào gói phát hành. Có thể tạo APK từ cùng thư mục bằng `PHARMA_STANDALONE=/duong/dan/PharmaDesk.html node android/build.mjs`.

Bỏ `--public` để tạo bản dùng sau lớp kiểm soát truy cập trong `private-library/web-…/`. Bản này không đăng ký service worker. Các lệnh đóng gói mặc định của kho mã dùng `dist/` và gói PDK1 cũ. Tệp toàn văn song ngữ của trang chung được phát hành qua web, tách khỏi lịch sử GitHub.

- **Tải nhanh** · Khi dựng bản web với `--public`, danh mục nằm ngay trong trang. Trình duyệt kiểm tra SHA-256, đọc từng nhóm thuốc khi cần và lưu vào IndexedDB nếu thiết bị cho phép. Nếu bộ nhớ đệm không phản hồi, ứng dụng bỏ qua bộ nhớ đệm trong phiên đó. Khi cập nhật, ứng dụng loại bỏ các phần cũ khỏi bộ nhớ đệm riêng của danh mục. Có thể xóa bằng **Thư viện → Xóa bộ nhớ đệm**. Tìm cả nội dung và xuất JSON cần tải đủ các nhóm thuốc. ZIP chỉ tải khi được yêu cầu.
- **Dữ liệu theo thuốc** · Thư viện `pharmadesk.drugs.v1` với `edition: "monographs"` lưu `records` và các mục `sections`. Giữ nguyên tên, tiêu đề và văn bản nguồn. Các trường `nameVi`, `groupVi`, `titleVi`, `textVi` chứa bản tiếng Việt nếu có. Gói này không chứa `pages`, ảnh quét, phạm vi trang hoặc vị trí trên trang. Trình nhập vẫn tương thích với sách cũ do người dùng tự mở.
- **Xuất dữ liệu** · ZIP chính chứa `book.json` để nhập lại vào PharmaDesk. ZIP bổ sung có SQLite, CSV UTF-8 BOM, TXT tiếng Việt và tiếng Anh. Xem `README.txt` trong gói để ghép các dòng CSV dài và kiểm tra nội dung.

### Tra cứu song ngữ

- Trang chung mở sẵn danh mục song ngữ. Chọn **Thư viện → Tra nhanh · DailyMed** để xem 8 bản tóm tắt nhãn. Chọn **Quay lại thư viện** để trở về. Các bản tóm tắt này cũng dùng được khi chưa tải được danh mục.
- Tìm theo tên thuốc, biệt dược hoặc nhóm thuốc. Thử gõ `Vancocin` để mở vancomycin. Bật **Tìm cả nội dung** để tìm trong chuyên luận. Gõ `suy than` hoặc `renal` trong **Chuyên sâu**. Có thể tìm bằng cả hai ngôn ngữ. Nút **Mở TDM** chỉ chọn công cụ và thuốc.
- Bản web chung có 1.825 chuyên luận và 30.326 mục song ngữ từ tài liệu năm 2021. Nguồn thiếu chuyên luận Tesamorelin và một phần Teriparatide, Testosterone. Kiểm tra năm xuất bản và lưu ý trong **Thư viện**. Ký tự, dấu thập phân, liều, đơn vị và bảng có thể sai hoặc thiếu. Hãy đối chiếu tài liệu chính thức hiện hành trước khi sử dụng thông tin lâm sàng.

### Dịch OCR từ tiếng Anh sang tiếng Việt

Trong **Tra thuốc → Thư viện**, mở thư viện chuyên luận tiếng Anh. Nếu trình duyệt hỗ trợ dịch Anh – Việt trên thiết bị, chọn **Dịch toàn bộ OCR** hoặc **Dịch tiếp OCR** rồi **Bắt đầu dịch**. Lần đầu trình duyệt có thể cần tải gói ngôn ngữ. Nội dung sách được xử lý trên máy. Sách lớn có thể mất nhiều giờ.

Giữ trang mở trong khi dịch. Chọn **Tạm dừng** rồi **Tiếp tục dịch** hoặc **Đọc phần đã dịch**. Bản dịch chỉ nằm trong phiên hiện tại. Để giữ kết quả trước khi đóng trang, mở bản dịch rồi chọn **Thư viện → Xuất JSON**. Nhập lại JSON này để dịch tiếp. Giữ riêng tệp vì có toàn văn cả hai ngôn ngữ.

Bộ dịch giữ các trường tiếng Việt đã có và giữ nguyên phần tên biệt dược, phiên âm, từ khóa trong chuyên luận. Thống kê tính các mục có trường `textVi`, kể cả khi chỉ dịch được một phần. Đoạn có nhãn `[Gốc]` hoặc chưa dịch cần kiểm tra. Bộ lọc phát hiện một số thay đổi về số, đơn vị và phủ định. Bản dịch máy có thể sai nghĩa hoặc giữ nguyên lỗi OCR. Luôn kiểm tra liều, dấu so sánh và cột bảng với nguồn chính thức hiện hành.

#### Dịch trên máy riêng của chủ thư viện

Sau khi cài các gói Node.js của dự án, dùng Python 3.11 trở lên. Có thể đặt biến `PYTHON` trỏ tới trình thông dịch trong môi trường ảo. Ví dụ trên Linux hoặc macOS

```sh
python3 -m venv private-library/.venv
source private-library/.venv/bin/activate
python3 -m pip install -r scripts/ocr-requirements.txt
python3 scripts/ocr-worker.py --setup
npm run translate:ocr -- /duong-dan-rieng/Thu-vien.zip
```

Lệnh `--setup` tải khoảng 384 MB và kiểm tra SHA-256. Có thể truyền đường dẫn tệp `.tar.gz` của cùng phiên bản sau `--setup` để cài từ máy. Công cụ dùng [VinAI Translate của Nguyễn và cộng sự (2022)](https://github.com/VinAIResearch/VinAI_Translate) (AGPL-3.0) qua [bản chuyển đổi CTranslate2 int8](https://huggingface.co/handez911/vinai-translate-en2vi-ct2-int8). Mô hình chỉ dùng cho công cụ dòng lệnh và được lưu riêng ngoài Git.

Có thể thay đường dẫn ZIP bằng `book.json` hoặc `PharmaDesk.html` cá nhân. Để đọc trực tiếp `public/handbook.pack`, chạy `npm run translate:ocr -- --key-file /duong-dan-rieng/handbook.key`. Khóa vẫn nằm trên máy của chủ thư viện. Việc dịch chạy ngoại tuyến và độc lập với lệnh build.

Kết quả nằm trong `private-library/ocr-<mã băm>/`. Mở `Thu-vien.vi.zip` trong ứng dụng và xem các vị trí cần rà soát trong `kiem-tra.json`. Chạy lại lệnh với cùng nguồn để dùng lại các đoạn đã dịch trong `cache.sqlite`. Toàn bộ thư mục này chứa dữ liệu riêng chưa mã hóa. Giữ ngoài Git và máy chủ web. Sau khi hiệu đính, chủ thư viện có thể đóng gói lại bằng khóa cũ theo hướng dẫn bên dưới.

### Nhập dữ liệu và sử dụng ngoại tuyến

| Dạng tệp | Cách xử lý |
| --- | --- |
| ZIP, EPUB | Đọc trong trình duyệt, tối đa 512 MiB mỗi gói và hai cấp nén lồng bên trong. Giới hạn 20.000 tệp, tổng giải nén 1 GiB. Không hỗ trợ DRM hoặc tệp cần mật khẩu. |
| HTML, XHTML, TXT, Markdown | Tách theo tiêu đề và nhãn nhận diện. Khi thiếu cấu trúc, dùng đề mục hoặc tên tệp. Mỗi tệp tối đa 64 MiB. Hình trong XHTML có thể chỉ có tên hoặc văn bản thay thế. |
| PDF | Tối đa 512 MiB và 12.000 trang mỗi PDF. Lập chỉ mục theo trang và dấu trang PDF. Một trang có thể chứa nhiều thuốc. |
| JPEG, PNG, WebP | Xem ảnh riêng theo tên tệp, tối đa 32 MiB mỗi ảnh. Cần OCR riêng để có thể tìm nội dung trang quét. |
| JSON | Đọc định dạng `pharmadesk.drugs.v1`, tối đa 128 MiB hoặc 256 MiB với sách OCR có trang và bản dịch nội dung. Tệp xuất gồm tên sách, chỉ mục, cảnh báo, đường dẫn nguồn và văn bản. Bản xuất không chứa ảnh hoặc PDF gốc. |

Thư viện giới hạn 30.000 mục và 80 triệu ký tự nội dung. Với sách có trang OCR, bản gốc và bản dịch được phép chứa tối đa 80 triệu ký tự mỗi bên, tính cả tiêu đề, chuyên luận và trang. Đây là giới hạn của bộ đọc. Bộ nhớ thiết bị hoặc dung lượng lưu của trình duyệt có thể thấp hơn. Nên thử sách lớn trên máy tính, kiểm tra một số thuốc ở đầu, giữa và cuối trước khi sử dụng trên điện thoại.

Trên web chung, tệp nhập thủ công chỉ dùng trong phiên đang mở. Trong bản không kèm thư viện, bạn có thể lưu tệp nhập thủ công. Tích **Lưu sách trên trình duyệt này** để lưu bằng IndexedDB trên thiết bị riêng. Dữ liệu lưu gắn với địa chỉ và hồ sơ trình duyệt, không được mã hóa riêng. Khi tắt lưu, tải lại trang sẽ xóa sách trong phiên. **Thư viện → Xóa sách** xóa bản lưu của app, không xóa tệp đã tải về. Trình duyệt có thể tự thu hồi bộ nhớ. Giữ lại tài liệu gốc.

Chỉ nhập tài liệu bạn có quyền sử dụng. Tệp được xử lý tại máy. Không đưa sách riêng, dữ liệu người bệnh hay tệp không có quyền phân phối vào Git, thư mục `dist` hoặc máy chủ công khai. Các liên kết DailyMed cần kết nối mạng khi mở. Việc kiểm thử bộ đọc tệp chưa bao gồm thẩm định nội dung lâm sàng.

### Tương thích với bản riêng và liên kết kích hoạt cũ

Chỉ chủ thư viện cần làm bước này. Gói `public/handbook.pack` chứa bản ZIP được mã hóa bằng AES-256-GCM với nonce ngẫu nhiên 12 byte. `npm run build` sao chép bản mã vào `dist/`, nhúng vào HTML độc lập và ghi SHA-256 vào bản web và service worker. Khóa là 32 byte ngẫu nhiên ở dạng base64url, lưu bên ngoài Git. Không thể phục hồi khóa từ mã nguồn.

Sau khi chạy `npm run build`, dùng `node scripts/build-private.mjs --key-file /duong-dan-rieng/handbook.key` để tạo hai tệp trong `private-library/` đã được Git bỏ qua.

1. `PharmaDesk.html` chứa thư viện mở sẵn. Chỉ dùng trên thiết bị cá nhân. Để tạo APK cá nhân sau khi cài Android SDK, chạy `PHARMA_PRIVATE_HTML=1 node android/build.mjs`. APK này cũng nằm trong `private-library/`.
2. Mở `Kich-hoat.html` ngoại tuyến, nhập đúng địa chỉ cuối cùng của bản web, kiểm tra tên miền và đường dẫn rồi tạo liên kết. Liên kết chứa khóa trong phần sau dấu `#`. Ứng dụng xóa phần chứa khóa khỏi thanh địa chỉ và chỉ lưu khóa giải mã ở dạng CryptoKey không cho phép xuất. Trang đích có thể đọc khóa nên chỉ dùng với máy chủ và mã nguồn tin cậy.

**Giữ kín liên kết, tệp kích hoạt, khóa dự phòng và bản cá nhân.** Liên kết có thể dùng lại. Bất kỳ ai giữ liên kết đều có thể mở nội dung, kể cả sau khi bạn quên kích hoạt trên một thiết bị. Không chia sẻ qua dịch vụ rút gọn liên kết. Chỉ triển khai bản web trong `dist/`. Không thêm mã phân tích hoặc tập lệnh của bên thứ ba vào trang.

Để đóng gói lại khi cập nhật dữ liệu, chạy `node scripts/pack-library.mjs /duong-dan-rieng/Thu-vien.zip /duong-dan-rieng/handbook.key`, sau đó `npm run build:web` và `npm test`. Gói ZIP nguồn chứa `book.json` có chỉ mục trang OCR. Dùng lại khóa để giữ kích hoạt trên các thiết bị hiện có. Lệnh `node scripts/build-private.mjs /duong-dan-rieng/book.json` vẫn tạo được HTML riêng trực tiếp từ JSON.

### Cấu trúc cho tích hợp

- `src/drugs/archive.js` đọc gói và thứ tự chương EPUB. `import.js` điều phối đọc tệp. `text.js` tách chuyên luận, `pdf.js` lập chỉ mục và hiển thị trang gốc bằng PDF.js đóng gói sẵn.
- `src/drugs/catalog.js` lập chỉ mục tìm kiếm, xếp hạng kết quả và kiểm tra JSON. `titles.js` ánh xạ chính xác một số tiêu đề. `storage.js` quản lý bản lưu cục bộ.
- `src/drugs/DrugLookup.jsx`, `Library.jsx`, `Reader.jsx` là phần giao diện. `src/main.jsx` đăng ký tab, giữ trạng thái khi chuyển sang công cụ khác và mở TDM. Trình đọc không sửa các phép tính.
- Các kiểm thử trong `tests/drug-*.test.js` dùng dữ liệu tổng hợp và đối chiếu bản mã trong các tệp phát hành. Tạo bản dựng bằng Node.js 24 với `npm ci`, `npm test` rồi `npm run build`. Dùng trình duyệt hiện đại để hỗ trợ ZIP, PDF và lưu cục bộ.

## Tính CrCl

Dùng Cockcroft–Gault ở người lớn có creatinin ổn định. Cả tab chính và mục 2.2 trong Sổ tay ICU dùng chung phép tính trong `src/icu/renal.js`. Kết quả là mL/phút, chưa chuẩn hóa theo diện tích da.

- Khi nhập SCr theo mg/dL, CrCl = (140 − tuổi) × cân nặng / (72 × SCr), nhân thêm 0,85 ở nữ.
- Khi nhập µmol/L, CrCl = (140 − tuổi) × cân nặng × F / SCr. Sổ tay dùng F bằng 1,23 ở nam và 1,04 ở nữ. Do hệ số đã làm tròn, kết quả có thể hơi khác khi đổi đơn vị bằng tỷ lệ 88,4.
- Mặc định, BMI dưới 18,5 dùng cân nặng thực (TBW), từ 18,5 đến dưới 25 dùng cân nặng lý tưởng (IBW), từ 25 dùng cân nặng hiệu chỉnh (AdjBW). IBW theo Devine bằng 50 kg ở nam hoặc 45,5 kg ở nữ cộng 0,91 × (chiều cao cm − 152,4). AdjBW = IBW + 0,4 × (TBW − IBW).

Có thể tự chọn cân nặng theo hướng dẫn của từng thuốc. Khi chọn riêng TBW, ứng dụng ẩn chiều cao. Khi chọn riêng IBW, ứng dụng ẩn cân nặng thực. Cần đánh giá riêng khi creatinin biến động, suy thận cấp, lọc máu, thai kỳ hoặc khối cơ bất thường.

Tham khảo Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976, 16(1), 31–41. [PMID 1244564](https://pubmed.ncbi.nlm.nih.gov/1244564/).

## TDM

### Sổ tay ICU

Mở **Nâng cao → Sổ tay ICU** để dùng các mục 3–5 trong sổ tay. Hai chế độ cho từng thuốc là khởi đầu và hai mẫu. Sau khi sửa dữ liệu, cần xác nhận lại điều kiện áp dụng ở các biểu mẫu có ô xác nhận. Kết quả được lưu kèm tên thuốc và mô hình trong lịch sử của phiên làm việc.

- **Vancomycin** dùng CrCl tuyệt đối và cân nặng thực khi khởi đầu. Với hai mẫu ổn định, tính thời điểm từ **cuối truyền**. AUC trong khi truyền dùng diện tích hình thang. AUC sau truyền dùng đường thải trừ bậc nhất. Biểu đồ đổi cả hai thời điểm sang giờ kể từ **đầu truyền**.
- **Gentamicin** khởi đầu theo Hartford ngoài nhãn, cần kiểm tra tiêu chuẩn loại trừ. **Amikacin** tách phác đồ theo nhãn với liều đầu trong sốc nhiễm khuẩn. Sổ tay không ấn định cách chọn cân nặng cho mục amikacin nên biểu mẫu yêu cầu cân nặng tính liều đã xác nhận.
- **Hai mẫu aminoglycosid** tính thời gian từ **đầu truyền** liều đầu. Chỉ nhập MIC khi đã có kết quả. Các phép tính hai mẫu không tự chọn lịch dùng thuốc.

### Mô hình PharmaDesk gốc

PharmaDesk gốc là mô hình mặc định khi mở TDM hoặc đổi thuốc. Chọn **Liều khởi đầu** hoặc **Hai nồng độ**. Với gentamicin và amikacin ở chế độ hai nồng độ, chọn thêm **Một lần/ngày** hoặc **Truyền thống**. Chúng có thể cho kết quả khác sổ tay do giả định dược động học khác nhau.

Khi nhấn **Tính TDM**, ứng dụng hiển thị AUC₂₄ ở trạng thái ổn định và biểu đồ nồng độ theo thời gian. Với vancomycin, ứng dụng hiển thị thêm AUC 0–24 giờ và 24–48 giờ khi mô hình có đủ dữ liệu. Khoảng thời gian này tính từ đầu từng phác đồ. Khi dùng cùng liều duy trì, AUC₂₄ ổn định có thể giống nhau dù AUC ngày đầu khác nhau do liều nạp.

Các đường nồng độ được vẽ trên cùng một trục thời gian. Chạm vào biểu đồ để đọc giá trị theo giờ. Mỗi đường kết thúc ở thời điểm mô hình ngừng mô phỏng. Với liều khởi đầu gentamicin hoặc amikacin, AUC chỉ có cho phác đồ mô hình, còn đường của phác đồ hiện tại dùng để đối chiếu nồng độ.

Nhấn **Thông số chi tiết** để mở hoặc thu gọn các thông số dược động học, bảng liều, nồng độ đỉnh và đáy, mục tiêu và lưu ý về mô hình. Cảnh báo của phép tính vẫn hiện ngay cả khi mục này đóng.

Các mô hình TDM được chuyển từ `tdm.py` của PharmaDesk gốc, phiên bản `810388a9ae9c94b461c07373627328ccde6c708e`. Ngưỡng đối chiếu và mốc lấy mẫu dựa trên `ui/index.html` của cùng phiên bản.

| Chế độ | Hàm chuyển sang JavaScript | Mốc thời gian và đơn vị |
| --- | --- | --- |
| Vancomycin khởi đầu | vanco_empiric | SCr nội bộ tính bằng mg/dL |
| Vancomycin hai nồng độ | vanco_two | Số giờ từ khi kết thúc truyền liều gần nhất |
| Gentamicin hoặc amikacin khởi đầu | amg_start | SCr nội bộ tính bằng µmol/L |
| Aminoglycosid hai nồng độ | amg_two | Số giờ từ lúc bắt đầu truyền, liều đầu hoặc trạng thái ổn định tùy chế độ |

Các mô hình khởi đầu tự chọn cân nặng để tính CrCl theo quy tắc riêng trong phần mềm gốc. Giá trị có thể khác mục CrCl độc lập. Hai mẫu cần cùng pha thải trừ, mẫu 2 lấy sau và có nồng độ thấp hơn mẫu 1. Không dùng mẫu có liều xen giữa. Ở vancomycin, nếu mẫu 2 ở hoặc sau giờ dự kiến dùng liều tiếp theo, cần xác nhận chưa dùng thêm liều. Ở aminoglycosid, chỉ cho tính nếu mẫu 2 nằm trong cùng khoảng liều.

Tùy chọn mô phỏng liều mới không làm thay đổi các thông số đầu vào của liều đang dùng. Khi không nhập thời gian truyền hoặc khoảng cách liều mới, mô hình hai nồng độ giữ giá trị của phác đồ cũ. Ngưỡng vẽ biểu đồ vancomycin độc lập với phân loại trong bảng. Giả định thuốc đi vào tuần hoàn tức thời chỉ dùng trong mô hình tính toán. Không suy diễn thành hướng dẫn tiêm nhanh.

## Liều Colistin

Dựa trên mục 6.1 của *Sổ tay công thức dược lâm sàng ICU người lớn*. Chọn phương thức lọc máu trước. Đối chiếu đơn vị hoạt tính colistin dạng bazơ (mg CBA), triệu đơn vị quốc tế (MIU) và khối lượng colistimethat natri (mg CMS) trên nhãn chế phẩm.

- **Đồng thuận 2019** dùng bảng CrCl theo Cockcroft–Gault với AdjBW, giữ riêng các số MIU mà sổ tay đã làm tròn. Có thể tự nhập CrCl hoặc dùng công cụ tính trong biểu mẫu. Bảng có dòng cho CrCl bằng 0 và các khoảng từ 5 mL/phút trở lên. Ứng dụng dừng tra liều khi 0 < CrCl < 5 mL/phút. Không dùng CrCl đã làm tròn để chọn khoảng liều. Khi ước tính CrCl từ creatinin, ứng dụng giữ hệ số của sổ tay theo đơn vị đã chọn và cảnh báo nếu hệ số SI làm tròn làm thay đổi bậc liều. Kiểm tra lại đơn vị và quy trình của cơ sở khi có cảnh báo.
- **Garonzik 2011** có công thức riêng cho liều nạp và duy trì, cần nhập nồng độ đích. **Nhãn FDA** dùng nhóm chức năng thận và loại cân nặng do người dùng chọn. Không phối hợp các phương pháp. Phần nhãn FDA mô phỏng bảng trong sổ tay, chưa đối chiếu trực tiếp với nhãn hiện hành.
- **IHD, SLED và CRRT** áp dụng các quy tắc riêng của đồng thuận 2019 trong sổ tay. Với SLED cần nhập liều nền đã xác nhận và thời gian lọc thực tế. Đánh giá lại khi chuyển phương thức lọc.

## Bộ công cụ ICU

Mở **Bộ công cụ** bằng nút **+** trên thanh dưới. **Liều thuốc khi CRRT** và **Thang điểm lâm sàng** nằm đầu danh sách, tiếp đến là sáu nhóm thực hành và bảng kiểm đi buồng. Ngoài phần thang điểm, có 22 công cụ tính trong danh sách thường dùng. Chọn **Xem thêm** trong từng nhóm hoặc tìm kiếm để truy cập 16 công cụ còn lại. Những phép tính dược động học cơ bản như hằng số thải trừ, liều nạp theo thể tích phân bố và ngoại suy nồng độ đã được ẩn khỏi giao diện. Liều nạp theo phác đồ cụ thể và các cảnh báo an toàn vẫn hiển thị.

Sau khi tính, các biểu mẫu trong sổ tay có ít nhất năm trường sẽ thu gọn. Nhấn **Xem và sửa thông số** hoặc **Xem và sửa tiêu chí** để kiểm tra lại. Thay đổi đầu vào sẽ xóa kết quả cũ. Cảnh báo nằm ngoài phần thông số chi tiết.

### Bơm tiêm và chống đông

Chọn chiều quy đổi, đơn vị liều và cách nhập nồng độ. Có thể nhập tổng lượng, số ống và hàm lượng hoặc nồng độ đã biết. Ví dụ điền theo lựa chọn hiện tại. Nhập 25000 cho hai mươi lăm nghìn đơn vị, không tách hàng nghìn.

Chọn riêng **NEE Goradia**, **NEE Kotani** hoặc **VIS**. Vasopressin nhập theo đơn vị/phút. Khi tính VIS, ứng dụng chia cho cân nặng trước khi nhân hệ số. Không quy đổi lại dạng muối nếu nhãn đã ghi lượng tương đương bazơ. Hai mục **Tra cứu** trong **Xem thêm** tóm tắt các lưu ý về pha, tương kỵ và chống đông. Chúng không đánh giá tương hợp hay tự chỉnh liều theo xét nghiệm.

### Thang điểm lâm sàng

Mở **Bộ công cụ → Thang điểm lâm sàng** hoặc gõ trực tiếp tên thang trong ô tìm công cụ. Có 40 biểu mẫu và 17 mục tra cứu, dựa trên *Sổ tay thang điểm lâm sàng cho dược sĩ hồi sức (ICU)*.

- **Chấm gì, khi nào?** gợi ý các đánh giá hằng ngày và theo tình huống. Các nhóm bên dưới gồm an thần, ý thức, đau và sảng, suy tạng, tim mạch, dự phòng và đánh giá theo tình huống.
- Trả lời đủ các mục bắt buộc. Ô chưa chọn không được tính là 0. Ví dụ, khi đặt ống và không đánh giá được lời nói, chọn **VT** để ghi các thành phần Glasgow. Khi đó biểu mẫu không tính tổng GCS hoặc GCS-P.
- Một số biểu mẫu như FOUR, Child-Pugh, 4T và Braden cộng điểm từng thành phần đã chấm theo phiếu gốc. **SOFA gốc** và **SOFA-2** yêu cầu đối chiếu riêng từng phiên bản. Với SOFA-2, tiểu cầu >50 đến ≤80 ×10³/µL được 3 điểm, ≤50 được 4 điểm. Chọn mức cao nhất cho từng cơ quan trong cùng 24 giờ. Xem [đối chiếu các bảng gốc](KIEM-TRA-CONG-THUC.md).
- Các mục **Tra cứu** có thể lọc theo tên thang hoặc bệnh cảnh. Khi tài liệu chỉ nêu ngưỡng hoặc thiếu quy tắc tính, hãy tra phiếu gốc. Xem **Điểm dễ sai và nguồn tham khảo** để kiểm tra giới hạn áp dụng. Các nội dung này chưa được thẩm định lâm sàng.

### Liều thuốc khi CRRT

Trong **Bộ công cụ → Liều thuốc khi CRRT**, tìm tên hoạt chất hoặc mở danh mục 24 thuốc và nhóm thuốc. Dữ liệu lấy từ *Tính liều thuốc trong CRRT – công thức, bảng hệ số và mẫu nhập thông số* (mục 1–9) và *Sổ tay công thức và cách tính cho dược sĩ lâm sàng ICU (người lớn)*. Chọn **Hệ số** để tra 20 mục thông số dược động học hoặc **Liều công bố** để đối chiếu 16 phác đồ. Có thể tìm theo tên thuốc trong từng mục. Các giá trị điển hình và phác đồ trích dẫn chưa được thẩm định độc lập với từng nghiên cứu gốc. Chỉ dùng dữ liệu mô phỏng.

| Lựa chọn | Cách dùng |
| --- | --- |
| Thuốc có mô hình hoặc **Thuốc khác** | Tách đối lưu và khuếch tán theo phương thức. Có thể chỉ tính CL quả lọc, CL toàn phần, hoặc ước tính liều duy trì theo đích hay tỷ lệ CL. |
| Vancomycin | Chọn **Vancomycin** để mở mô hình theo phương thức lọc. Nhấn **Liều và TDM vancomycin** để tính theo cách truyền, nồng độ đo được hoặc tình huống bắt đầu và ngừng CRRT. |
| Cefiderocol | Tra liều ban đầu theo [nhãn Fetroja Hoa Kỳ, mục 2.2, bảng 2](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=75c0c785-38e0-4049-a6fb-b77581f5b35c#T2). Dùng Quf cho CVVH, chỉ Qd cho CVVHD và Quf + Qd cho CVVHDF. Không làm tròn để lấp khoảng trống của nhãn. |
| Colistin (CMS) | Xác nhận máy đang chạy liên tục để xem liều duy trì mỗi 12 giờ, tổng liều ngày và thông tin liều nạp theo đồng thuận 2019 ở mục 6.1. |
| Polymyxin B | Nhập cân nặng thực tế để xem khoảng liều duy trì, liều nạp và thời gian truyền theo đồng thuận 2019 ở mục 6.2. |
| Linezolid, echinocandin, ceftazidim/avibactam, voriconazol, ceftriaxon | Tra dữ liệu đã công bố. Không cộng hệ số của các hoạt chất trong chế phẩm phối hợp. |
| Amikacin, teicoplanin | Tra liều và mục tiêu theo dõi. Cần kết quả đo nồng độ để quyết định liều tiếp theo. |
| Mô hình giản lược | Giữ mô hình cũ của sổ tay mục 8 với một hệ số SC chung. Ưu tiên mô hình theo phương thức khi có đủ thông tin. |

Khi tính liều daptomycin, levofloxacin, ciprofloxacin, acyclovir hoặc ganciclovir, ứng dụng gắn cảnh báo ngoại suy. Mục 4 của tài liệu CRRT có hệ số nhưng mục 5 chưa xếp các thuốc này vào nhóm tính liều trực tiếp theo đích.

#### Thông số máy và FF

Trong **Chọn thuốc**, mở **Thông số máy và FF** để tính phân suất lọc mà không cần chọn hoạt chất. Nhập Qb (mL/phút), Hct (%), các dòng dịch (mL/giờ) và số giờ máy chạy thực tế trong 24 giờ. FF dùng lưu lượng huyết tương, còn tỷ số cô đặc dùng lưu lượng máu toàn phần. Nhập thêm cân nặng để xem liều lọc theo kg. Với CVVH và CVVHDF, chỉ khi nhập hệ số sàng SC mới có kết quả thanh thải đối lưu.

**Dùng ví dụ** tại đây minh họa mục 2.5 với SC meropenem 0,9, giả định CVVH chạy đủ 24 giờ. Khi giữ nguyên tổng dịch bù và dịch rút ròng, bù hoàn toàn trước và sau màng lần lượt cho FF khoảng 12,9% và 14,6%, thanh thải đối lưu 14,6 và 16,5 mL/phút. Bảng chỉ mô phỏng ảnh hưởng của vị trí bù dịch. Nếu phương án chỉ bù sau màng cho FF ≥100%, bảng bỏ kết quả thanh thải của phương án đó. CVVHD không dùng dịch bù nên không có bảng so sánh.

#### Tính theo phương thức lọc

1. Chọn mục tiêu phù hợp. Css dành cho truyền liên tục. AUC là AUC toàn phần trong 24 giờ (mg·giờ/L), khác với AUC/MIC. Khi tính theo tỷ lệ CL, nhập tổng liều duy trì lúc chức năng thận bình thường theo đúng chỉ định.
2. Chọn CVVH, CVVHD hoặc CVVHDF. Nhập Qb theo mL/phút, Hct theo phần trăm, các dòng dịch theo mL/giờ khi máy chạy. Cần Qb và Hct khi bù trước màng hoặc để tính FF. Nhập 1000 cho 1 L/giờ và 0 cho dòng dịch không sử dụng. Hệ số pha loãng chỉ tác động lên phần đối lưu. Thời gian chạy chỉ điều chỉnh CL qua quả lọc. Nếu có cân nặng, kết quả chi tiết có thêm liều lọc trung bình.
3. Dùng CrCl niệu đo được hoặc tính từ mẫu nước tiểu có thời gian thu xác định. Chỉ chọn vô niệu khi đã xác nhận. CL thận tồn dư được ước tính theo CrCl tham chiếu 120 mL/phút. Nếu dùng phương trình Matzke cho vancomycin, không cộng thêm phần thận lần nữa.
4. Xem **Bảng hệ số của thuốc**. Bản thử tự điền SC khi mô hình theo phương thức cần SC và bảng mục 4 cho giá trị điểm. Số tự điền có nhãn nguồn, cho phép sửa hoặc xóa. Không dùng mặc định này ở mô hình vancomycin riêng. Nút điền hệ số chỉ điền ô trống có giá trị cụ thể trong tài liệu hoặc ví dụ mục 7. Không tự chọn trung điểm của khoảng, CL chuẩn hóa theo diện tích da hay CL suy ra bằng phép trừ (‡). Khi thiếu SA, chỉ có thể chọn giả định SA = SC ở Qd ≤ 2000 mL/giờ. Khi thiếu SC, có thể ước tính từ tỷ lệ gắn protein. Các giả định này xuất hiện cùng kết quả.
5. Liều nạp ước tính riêng bằng nồng độ đích nhân Vd (L). Nếu nhập Vd theo L/kg cần thêm cân nặng. Không nhân liều nạp hoặc phác đồ tra cứu với tỷ lệ CL. Ghi chú về chỉ định, MIC, phác đồ đang dùng, màng lọc và mẫu TDM chỉ để đối chiếu trong phiên làm việc.
6. Mở **Thông số chi tiết** để xem Qp, Quf, FF, hệ số pha loãng, các thành phần thanh thải và đích đã dùng. Đối chiếu lại nồng độ thuốc, thời điểm lấy mẫu và quy trình tại cơ sở. Không suy ra liều mỗi lần, khoảng cách liều hay thời gian truyền từ tổng liều ngày. Bảng khi máy ngừng đúng 6 giờ là mức tối đa có thể giữ nguyên trong mô phỏng, không dùng để lập phác đồ.

**Kiểm tra ví dụ mục 7** bằng nút **Dùng ví dụ** trước khi chọn thuốc. Với meropenem CVVHDF, CL toàn phần xấp xỉ 97,77 mL/phút. Đích Css 8 và 16 mg/L lần lượt cho khoảng 1,13 và 2,25 g/24 giờ. Đây là ví dụ tính toán, chưa phải phác đồ điều trị.

#### Vancomycin khi CRRT

Mở **Bộ công cụ → Liều thuốc khi CRRT → Vancomycin** để ước tính thanh thải theo CVVH, CVVHD hoặc CVVHDF và mô phỏng liều duy trì theo AUC₂₄ hoặc tỷ lệ CL. Ô ghi chú mẫu TDM trong mô hình này chỉ lưu thông tin để đối chiếu.

Nhấn **Liều và TDM vancomycin** để mở biểu mẫu riêng cho vancomycin tĩnh mạch. Chọn **Truyền liên tục** hoặc **Truyền ngắt quãng**, sau đó chọn tình huống. Nút **Dùng ví dụ** điền dữ liệu mô phỏng cho lựa chọn hiện tại. Khi đổi cách truyền hoặc tình huống, ứng dụng xóa dữ liệu của biểu mẫu này để tránh dùng lại thông số cũ.

Khi cần ước tính CL qua màng, biểu mẫu riêng dùng một hệ số Sc cho tổng dịch thải. Kết quả có thể khác mô hình tách đối lưu và khuếch tán ở trên. Không cộng liều hoặc áp dụng thêm tỷ lệ CL giữa hai cách tính.

- **Khởi đầu khi đang CRRT** tính liều nạp tham khảo theo cân nặng thực, giới hạn 3000 mg. Thông số chi tiết hiển thị thời gian truyền tối thiểu cho từng đầu khoảng liều nạp, có xét giới hạn 10 mg/phút. CL ngoài quả lọc theo Matzke đã bao gồm phần thận tồn dư. Chỉ CL qua màng được hiệu chỉnh theo tiền pha loãng và thời gian máy chạy. Nhập dịch thải bằng mL/giờ, CrCl niệu bằng mL/phút và hematocrit bằng phần trăm.
- **Chỉnh liều theo nồng độ đo** yêu cầu ổn định và thanh thải không đổi. Khi truyền liên tục, dùng một mẫu Css từ vị trí khác nòng truyền. AUC₂₄ bằng Css nhân 24. Biểu đồ so sánh Css với đích 20–25 mg/L, tương ứng AUC₂₄ 480–600 mg·giờ/L. Trong khoảng này, ứng dụng hiển thị tốc độ hiện tại theo mục 4.3 của tài liệu. Nếu Css vượt 40 mg/L, ứng dụng yêu cầu kiểm tra lại mẫu. Khi truyền ngắt quãng, dùng hai mẫu trong cùng khoảng liều và đích AUC₂₄ 400–600 mg·giờ/L với giả định MIC 1 mg/L. Khi lấy mẫu thứ hai sớm, ứng dụng cho biết khoảng thời gian ngoại suy đến liều kế.
- **Bắt đầu CRRT khi đang dùng thuốc** cộng CL qua màng vào CL từ TDM trước khi lọc.
- **Ngừng hẳn CRRT** chỉ áp dụng khi không chuyển sang phương thức thay thế thận khác. Dùng CrCl niệu có định giờ (sổ tay ưu tiên mẫu 2–6 giờ trước khi ngừng) hoặc trừ CL qua máy khỏi CL từ TDM cùng giai đoạn ổn định khi máy chạy liên tục. Không dùng D3C, Cockcroft–Gault hoặc eGFR để thay CrCl niệu. Nếu vô niệu hoặc CrCl bằng 0, nhánh CrCl niệu yêu cầu TDM. Không dùng biểu mẫu này cho máy tạm dừng vài giờ. Mọi kết quả sau ngừng đều là ngoại suy, cần đánh giá lại bằng TDM và không quy đổi sang tốc độ bơm.
- **Phương án đối chiếu** chỉ xuất hiện khi tự nhập liều dự kiến. Ứng dụng dự báo phơi nhiễm ở cùng CL, tách biệt với kết quả tính theo đích. Khi truyền liên tục và chưa ngừng hẳn CRRT, để tính tốc độ bơm, nhập lượng thuốc và thể tích cuối cùng sau pha. Thông số thanh thải và các bước trung gian nằm trong **Thông số chi tiết**.

**Mốc giờ lấy mẫu khi truyền ngắt quãng** phụ thuộc vào biểu mẫu. Trong **Liều và TDM vancomycin** khi CRRT, nhập giờ kể từ **bắt đầu truyền**. Trong **TDM thuốc** trên thanh chính, hai mẫu vancomycin vẫn tính từ **kết thúc truyền** ở cả chế độ sổ tay và mô hình gốc.

Nguồn là *Vancomycin khi lọc máu liên tục (CRRT) – công thức tính, truyền ngắt quãng và truyền liên tục*, mục 1–6 do người dùng cung cấp. Ví dụ ngắt quãng mục 6.1 dùng thời gian truyền 1 giờ, suy ra từ AUC pha truyền trong bảng. Giữ chính xác các bước cho AUC₂₄ khoảng 638,65 mg·giờ/L, so với 638,5 trong bảng minh họa. Ví dụ liên tục mục 6.2 cho AUC₂₄ 638,4 mg·giờ/L. Mức 1000 mg/24 giờ trong ví dụ là phương án đối chiếu do người dùng chọn, tách khỏi kết quả 992,48 mg/24 giờ theo tỷ lệ.

Chưa kiểm chứng độc lập các nguồn lâm sàng trong tài liệu. Ứng dụng không tự chọn phác đồ nghiên cứu, tự làm tròn liều, chỉ định dùng nhanh một liều hay lập lịch ngừng và khởi động lại bơm. Cần kiểm tra lại nồng độ sau thay đổi liều, trạng thái lọc hoặc chức năng thận.

#### Mô hình giản lược theo SC

Chọn **Chỉ biết tổng dịch thải · Mô hình giản lược** ở cuối danh mục. Tổng liều ước tính bằng tổng liều duy trì khi thận bình thường nhân với tỷ lệ giữa thanh thải toàn phần trong CRRT và thanh thải thuốc khi thận bình thường.

1. Nhập tổng lưu lượng dịch thải khi máy chạy hoặc nhập ba dòng dịch. Chỉ thành phần thanh thải qua màng lọc được hiệu chỉnh theo tiền pha loãng và thời gian chạy trong 24 giờ. Nếu nhập thêm cân nặng, kết quả chi tiết có liều lọc trung bình.
2. Nhập CrCl niệu đo được hoặc tính từ thể tích, thời gian thu và cặp creatinin máu, niệu. Chọn đúng hệ đơn vị. Chỉ chọn vô niệu khi đã xác nhận. Không lấy CrCl hoặc eGFR từ thanh chính thay cho CrCl niệu.
3. Nhập tổng liều chuẩn trong 24 giờ theo đúng chỉ định, thanh thải thuốc bình thường, thanh thải ngoài thận và hệ số sàng Sc. Khi còn chức năng thận, nhập thêm tỷ phần thải nguyên dạng qua thận fe và CrCl tham chiếu. Không có giá trị mặc định cho liều hoặc thông số thuốc.
4. Mở **Thông số chi tiết** để xem CrCl niệu, dịch thải trung bình, các thành phần thanh thải và tỷ lệ liều. Ví dụ của biểu mẫu là dữ liệu mô phỏng, không đại diện cho thuốc cụ thể.

Không áp dụng tỷ lệ trên cho liều nạp hoặc các chế độ riêng của vancomycin, Colistin và polymyxin B. Tổng liều ước tính chưa xác định liều mỗi lần, khoảng cách liều, thời gian truyền hoặc giới hạn an toàn. Bảng meropenem và piperacillin khi máy ngừng đúng 6 giờ được giữ trong mục tra cứu riêng ở cuối biểu mẫu. Đây là mức tối đa có thể giữ nguyên trong mô phỏng, không dùng để lập phác đồ.

Để bổ sung phác đồ tự động cho từng thuốc, cần tài liệu ghi rõ chỉ định, phương thức lọc, khoảng dịch thải, chức năng thận tồn dư, liều nạp, liều duy trì, khoảng cách liều, thời gian truyền và các giới hạn áp dụng. Khi có quy định riêng về ngừng lọc, MIC hoặc TDM, cần đối chiếu cả các quy định đó.

### Lưu ý khi sử dụng các công cụ khác

- Mục **Cockcroft–Gault theo BMI** và **Tính CrCl** trên thanh chính cùng chọn cân nặng theo sổ tay ở chế độ mặc định. Riêng bảng đồng thuận colistin dùng AdjBW theo mục 6.1.
- **D3Ccreat sau ngừng CRRT** dùng một cân nặng cho Pcr và Vd, lấy trung bình nhân hai SCr. Mẫu nghiên cứu được lấy ngay khi ngừng và sau 4 giờ. Ví dụ minh họa cho 28,8 mL/phút. Chỉ 24% ước tính trong nghiên cứu lệch không quá 30% so với CrCl niệu. Không dùng riêng kết quả để chỉnh liều. Xem [phương trình, nguồn và giới hạn](KIEM-TRA-CONG-THUC.md).
- Công thức và các bảng tra là phần triển khai từ sổ tay. Cần rà soát với tài liệu gốc và quy trình tại cơ sở, đặc biệt với các ước tính suy diễn, sử dụng ngoài nhãn, diễn biến creatinin nhanh hoặc liệu pháp thay thế thận.

## Phát triển và kiểm thử

Dùng Node.js 24 và npm. Trong thư mục có package.json, chạy các lệnh sau.

```sh
npm ci
npm test
npm start
```

`npm start` tạo lại dist và chạy máy chủ tĩnh cổng 3000. Biến môi trường PORT cho phép đổi cổng. Chỉ cần `npm run build` để tạo tệp web tĩnh. Ứng dụng không cần cơ sở dữ liệu hoặc máy chủ tính liều.

### Bản có đồng bộ trên Sites

Dùng Node.js 24 để chạy kiểm thử SQLite. Chạy `npm run build`, `npm run build:sync` và `python3 scripts/build-trial.py /duong/dan/du-lieu` với hai bản xuất công khai đã kiểm tra và thư mục `pharmadl`. Khi xuất bản, đưa nội dung `build/trial` vào `dist/client`, giữ `dist/server/index.js`, `drizzle` và cấu hình Sites có D1 với tên DB. Đăng nhập qua Sites là tùy chọn. Máy chủ chỉ dùng mã người dùng do nền tảng xác thực. Các bản tĩnh không kích hoạt API này.

### Đóng gói web và Android

Các lệnh đóng gói chạy từ thư mục gốc sau `npm ci`. Cần `zip` và `unzip` trên Linux hoặc macOS.

| Lệnh | Tệp tạo ra |
| --- | --- |
| `npm run build:web` | `dist/` và `build/PharmaDesk-web.zip` |
| `npm run build:apk` | `dist/` và `build/PharmaDesk.apk` |
| `npm run build:all` | Cả hai gói từ cùng bản web |

Để tạo APK, cài JDK 21 (có `java`, `keytool` và trình biên dịch), Android SDK Platform 36 và Build Tools 36.0.0. Đặt `ANDROID_HOME` trỏ tới thư mục SDK. Có thể cài các gói từ SDK Manager của Android Studio hoặc chạy khi đã có Android Command-line Tools.

```sh
sdkmanager "platforms;android-36" "build-tools;36.0.0"
npm test
npm run build:all
```

APK dùng WebView để mở tệp HTML đã nhúng, mặc định là `dist/PharmaDesk.html`. Quá trình build kiểm tra chữ ký, căn chỉnh và so sánh từng byte HTML bên trong APK với bản độc lập. Có thể cài trên máy thử nghiệm kết nối qua Android Platform Tools bằng `adb install -r build/PharmaDesk.apk`. Kiểm tra cả bốn mục chính, biểu đồ TDM, Sổ tay chỉnh liều, phím Quay lại và thao tác xoay màn hình khi ngắt mạng.

**Khóa ký** · Mặc định lần build đầu tạo chứng chỉ thử nghiệm và mật khẩu riêng trong `android/.signing/`. Thư mục này được Git bỏ qua. Không chia sẻ hoặc đưa vào tệp ZIP. Sao lưu ở nơi riêng tư nếu cần cập nhật đè lên bản đã cài. Hai APK ký bằng khóa khác nhau không cập nhật đè lên nhau. Có thể cung cấp khóa riêng bằng biến môi trường `PHARMA_KEYSTORE`, `PHARMA_KEY_ALIAS`, `PHARMA_STORE_PASSWORD` và `PHARMA_KEY_PASSWORD` nếu mật khẩu khóa khác mật khẩu kho. Tăng `android:versionCode` trong `android/AndroidManifest.xml` khi phát hành bản mới. Tên phiên bản lấy từ `package.json`.

### Đối chiếu TDM

Chạy đối chiếu với tệp Python lấy từ đúng phiên bản gốc khi có quyền truy cập kho. Dùng Python 3 và thay đường dẫn cho phù hợp.

```sh
node tests/tdm-parity.mjs /duong-dan/PharmaDesk/tdm.py
```

Bộ kiểm thử đối chiếu 54 trường hợp, gồm 27 trường hợp lỗi và 33.213 điểm nồng độ. Độ khớp với mã gốc chỉ xác nhận quá trình chuyển đổi. Cần kiểm tra độc lập công thức, giới hạn, đơn vị, ngưỡng đích và cách làm tròn trước khi cân nhắc dùng trong chăm sóc người bệnh.

Thông báo bản quyền các thư viện giao diện nằm trong `dist/NOTICE.txt`.
