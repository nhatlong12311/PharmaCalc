# PharmaCalc · PharmaDesk cho điện thoại

Bản thử nghiệm tiếng Việt cho nhân viên y tế, dùng dữ liệu mô phỏng của người lớn. Chưa được thẩm định lâm sàng. Không dùng kết quả làm căn cứ duy nhất để kê đơn, chỉnh liều hay đánh giá chức năng thận.

Thanh chính có bốn công cụ **Tính CrCl**, **TDM thuốc**, **Liều Colistin** và **Tra thuốc**. Mở **☰** bên trái tên ứng dụng để vào **Sổ tay ICU**, tìm theo nhóm, tên công thức, thuốc hoặc thang điểm. Có thể tìm bằng tiếng Việt không dấu.

[Xem báo cáo đối chiếu công thức với 5 sổ tay](KIEM-TRA-CONG-THUC.md) để kiểm tra từng ví dụ, các điểm chưa rõ và danh sách biểu mẫu đã thử.

## Mở ứng dụng

- **Android** · Tải `PharmaDesk.apk` từ nguồn tin cậy, kiểm tra chữ ký rồi mở tệp trên máy Android 8.0 trở lên có Android System WebView đã cập nhật. Tra thuốc cục bộ và các công cụ tính vẫn dùng được ngoại tuyến từ lần mở đầu. APK có quyền Internet để mở OpenEvidence trong cửa sổ riêng. Liên kết PubMed mở bằng trình duyệt ngoài.
- **Web** · Giải nén `PharmaDesk-web.zip` và đặt các tệp cùng thư mục trên máy chủ HTTPS. `index.html` nằm ngay ở thư mục gốc của gói.
- Có thể mở `dist/PharmaDesk.html` trong trình duyệt cho phép chạy JavaScript từ tệp cục bộ. Tất cả mã, phông chữ, hình minh họa đều được nhúng sẵn.
- Trong Safari trên iPhone, chọn Chia sẻ → Thêm vào Màn hình chính. Trong Chrome trên Android, chọn ⋮ → Thêm vào màn hình chính.
- Sau khi trình duyệt lưu xong tài nguyên của bản web, có thể mở lại ứng dụng khi mất mạng nếu trình duyệt hỗ trợ service worker và bộ nhớ đệm chưa bị xóa. Khi ngoại tuyến, ứng dụng dùng phiên bản được lưu gần nhất. Kết nối mạng và tải lại để nhận bản mới.
- Chọn **Dùng ví dụ** rồi nhấn nút tính để kiểm tra. Chọn **Đặt lại** trước khi nhập một ca khác. Khi thay đổi phương thức lọc hoặc cách tính, hãy kiểm tra lại các trường đang hiển thị. Nút Đặt lại chỉ xóa biểu mẫu hiện hành.
- Ứng dụng không yêu cầu thông tin định danh. Các giá trị nhập và lịch sử tối đa 15 phép tính được giữ trong bộ nhớ của trang. Tải lại trang sẽ xóa chúng. Nếu dùng Sao chép, nội dung đã sao chép thuộc bộ nhớ tạm của thiết bị, không bị xóa khi tải lại. Máy chủ chỉ cung cấp tệp tĩnh.

## Tra thuốc

PharmaDesk mở **Tra thuốc** khi vào ứng dụng. Các đường dẫn trực tiếp `#crcl`, `#tdm`, `#colistin` và `#drugs` vẫn hoạt động.

- **Dùng tệp trên thiết bị** · Vào **Tra thuốc → Thư viện → Chọn tệp sách**, chọn ZIP chứa `book.json` hoặc tệp JSON đã giải nén, kiểm tra số mục và chọn **Dùng thư viện này**. Không cần khóa hoặc mã kích hoạt. Nếu muốn, tích chọn lưu sách trong trình duyệt. Chỉ lưu trên thiết bị riêng. Việc nhập diễn ra cục bộ.
- **Bản web cá nhân** · Thư viện Anh – Việt có thể mở trực tiếp sau khi đăng nhập trang riêng. Trong **Thư viện**, chọn **Tải thư viện Anh – Việt · ZIP**, **Xuất JSON** hoặc tải các định dạng bổ sung nếu chủ thư viện có cung cấp. Tệp ZIP dùng nén thông thường, không có mật khẩu. Hãy giữ tệp ở nơi riêng tư.
- **Tra nhanh** · Cuộn từ chỉ định, liều dùng, suy gan, suy thận đến các mục an toàn và cách dùng có trong nguồn. Chạm thanh Tra nhanh để chuyển đến một mục. Nhãn **Trích đoạn** cho biết nội dung chưa đầy đủ. Chạm tiêu đề để đọc nguyên mục trước khi sử dụng, nhất là với liều theo bệnh, chỉnh liều, tương tác và cảnh báo. Thiếu mục tương kỵ không có nghĩa là có thể pha chung.
- **Chuyên sâu** · Chọn nhóm nội dung hoặc tìm từ khóa không dấu trong chuyên luận. Trong mục dài, chạm từ khóa có sẵn hoặc dùng các mũi tên để đi qua từng kết quả. Các mục trùng tên giữ số thứ tự và trang nguồn.
- **Cách đọc** · Tên bệnh được nhận diện trong chỉ định và liều dùng sẽ in đậm. Hàm lượng, khoảng liều và đơn vị dùng chữ đậm màu xanh. Trong mục dài, **Tìm theo tên bệnh** đưa bạn đến những lần tên bệnh xuất hiện trong văn bản, kể cả khi chỉ được nhắc tới trong lưu ý hay trường hợp loại trừ.
- **Ngôn ngữ** · Chọn tiếng Việt hoặc bản gốc. Tài liệu và bản dịch máy chưa được thẩm định lâm sàng. Dấu [?] thể hiện chỗ chưa rõ. Không dùng làm căn cứ kê đơn hay chỉnh liều.
- **Bản cũ** · Ứng dụng giữ khả năng đọc gói PDK1 cũ trên thiết bị đã kích hoạt. Thư viện song ngữ riêng không nằm trong gói cũ. Có thể dùng **Thư viện → Quên kích hoạt trên thiết bị này** nếu muốn thay đổi thư viện mặc định.

### Hỏi đáp trực tiếp trên OpenEvidence

1. Trong chuyên luận thuốc, **Tính CrCl**, **TDM thuốc** hoặc **Liều Colistin**, chọn **OpenEvidence**. Cần kết nối Internet. Đăng nhập vào OpenEvidence trong cửa sổ vừa mở nếu dịch vụ yêu cầu.
2. Nhập và gửi câu hỏi trực tiếp trong giao diện OpenEvidence. Đọc câu trả lời và kiểm tra tài liệu trích dẫn ngay tại đó. Không nhập thông tin định danh người bệnh.
3. Chọn **Đóng** để quay lại màn hình đang xem. Phiên đăng nhập của OpenEvidence có thể vẫn còn sau khi đóng. Trên thiết bị dùng chung, hãy đăng xuất trước khi đóng cửa sổ.

Nút hình sổ cạnh **OpenEvidence** mở **Mẫu câu hỏi** bằng tiếng Việt hoặc tiếng Anh. Các mẫu theo tên thuốc và chủ đề chỉ để tham khảo. PharmaDesk giữ bản nháp trong bộ nhớ đến khi đóng hộp mẫu và không tự chuyển nội dung này vào OpenEvidence.

- **Web và HTML độc lập** mở khung nhúng từ `https://www.openevidence.com/` khi bạn chọn. Trình duyệt hoặc OpenEvidence có thể hạn chế nhúng, cookie và đăng nhập trong khung. Nếu không hiển thị hoặc không đăng nhập được, chọn **Mở riêng**.
- **APK Android** mở một WebView riêng. WebView chứa PharmaDesk vẫn chặn mạng. Chỉ cho phép điều hướng trang chính trong cửa sổ hỏi đáp tới tên miền OpenEvidence qua HTTPS. Nếu đăng nhập cần chuyển sang dịch vụ khác, chọn **Trình duyệt**. Phiên đăng nhập trình duyệt và WebView có thể khác nhau.
- **Quyền riêng tư** được điều chỉnh theo chính sách của OpenEvidence khi bạn sử dụng dịch vụ này. PharmaDesk mở địa chỉ cố định, không gắn nội dung thư viện, dữ liệu phép tính hay mã kích hoạt vào liên kết. Ứng dụng không đọc mật khẩu, trích xuất câu trả lời hoặc tự điền kết quả vào công cụ tính liều.

### Tạo bản web đọc ZIP không mã hóa

Dữ liệu dùng riêng cần đặt ngoài kho mã hoặc trong `private-library/` đã được Git bỏ qua. Chạy các lệnh sau với tệp do bạn có quyền sử dụng.

```sh
npm run build:web
node scripts/build-open.mjs /duong/dan/Thu-vien.zip
```

Thư mục mới `private-library/web-…/` chứa bản web riêng và dữ liệu không mã hóa. Chỉ triển khai sau lớp kiểm soát truy cập trên HTTPS. Trang riêng không đăng ký service worker. Bản dựng công khai trong `dist/` không nhận nội dung từ thư mục riêng.

Bản dựng riêng tách danh mục và nội dung theo nhóm nhỏ. Trình duyệt kiểm tra SHA-256 và lưu các phần đã đọc bằng IndexedDB trên thiết bị, tách biệt với sách nhập thủ công. Khi có bản mới, các phần không đổi được dùng lại. Có thể xóa trong **Thư viện → Xóa bộ nhớ đệm**. Tìm toàn văn, xuất JSON và dịch cần tải đủ các phần liên quan. Các tệp ZIP chỉ tải khi được yêu cầu, theo từng phần tối đa 16 MiB.

Có thể xuất thêm SQLite, CSV và TXT với Python 3.10 trở lên. Thư mục đích phải trống. Giữ tệp JSON chuẩn để nhập lại vào PharmaDesk. CSV dùng UTF-8 BOM, cột văn bản dài có thể chia nhiều dòng để phù hợp bảng tính. Xem `README.txt` trong gói xuất để ghép các dòng và kiểm tra dữ liệu.

```sh
python3 scripts/export-open.py /duong/dan/book.json private-library/formats
(cd private-library/formats && zip -q ../formats.zip *.csv *.sqlite *.txt)
node scripts/build-open.mjs /duong/dan/Thu-vien.zip private-library/formats.zip
```

### Tra nhanh tiếng Việt

Nếu chưa có thư viện riêng, **Tra thuốc** mở thẳng 8 bản tóm tắt nhãn DailyMed bằng tiếng Việt. Ứng dụng không yêu cầu nhập mã. Khi đang đọc sách riêng, vào **Thư viện → Tra nhanh tiếng Việt** và dùng **Quay lại sách** để trở về. Các bản tóm tắt này độc lập với 1.825 chuyên luận của sổ tay tiếng Anh.

### Đọc toàn văn OCR

- Tên nhóm dược lý, đường dùng, mục lục và tiêu đề phụ lục hiển thị bằng tiếng Việt. Tìm theo cụm từ như `khang sinh`, `toan than` hoặc `chuc nang than` trong phần tương ứng. Tiêu đề và tên gốc vẫn tìm được. Chọn **Đối chiếu tên và nhóm thuốc gốc** để kiểm tra bản gốc.
- Chọn **Tiếng Việt** hoặc **Bản gốc** khi đọc chuyên luận hoặc trang đã dịch. Ứng dụng ghi nhớ lựa chọn khi chuyển trang trong phiên. Có thể tìm bằng cả hai ngôn ngữ. Nhãn **Nguồn tiếng Anh** chỉ xuất hiện với nguồn có khai báo tiếng Anh.
- JSON hỗ trợ các trường tùy chọn `sourceLanguage` (mã ngôn ngữ BCP 47), `nameVi` và `groupVi` ở từng chuyên luận, `titleVi` và `textVi` ở từng mục (`records[].sections[]`) hoặc từng trang (`pages[]`). Giữ nguyên `title` và `text` gốc. Có thể tìm tiếng Việt không dấu và chuyển về bản gốc. Mục chưa có bản dịch hiển thị văn bản nguồn.

- Thử gõ `Vancocin` để mở Vancomycin. Bật **Tìm cả nội dung** để tìm trong chuyên luận. Đánh dấu các thuốc cần đọc lại trong phiên. Nút **Mở TDM** chỉ chuyển công cụ và chọn thuốc, không lấy dữ liệu OCR để tính liều.
- Thiếu trang in 2438–2439 trong nguồn. Thiếu chuyên luận Tesamorelin và một phần Teriparatide, Testosterone. Hai trang in lặp 2452–2453 được bỏ qua khi chuyển trang. Đây là bản OCR chưa thẩm định, không phải thông tin thuốc cập nhật theo thời gian thực.
- Tìm tên thuốc hoặc tên khác. Gõ `suy than` hoặc `renal` vào ô **Tìm trong thuốc này**. Chọn một kết quả để mở mục, chọn số trang để xem văn bản theo trang.
- **Tra theo trang** hỗ trợ tìm toàn văn cả phần giới thiệu, phụ lục và chỉ mục. Có thể lọc theo phần, nhập số trang in hoặc đọc liên tiếp. Các trang lặp có nhãn và được bỏ qua khi chuyển trang. Các trang thiếu được báo riêng.
- Kiểm tra năm xuất bản và cảnh báo ở **Thư viện**. Các ký tự OCR, liều, dấu so sánh, ký hiệu, số thập phân, bảng và ranh giới chuyên luận có thể sai hoặc thiếu. Không tự động điền dữ liệu OCR vào các công cụ tính. Hãy đối chiếu với tài liệu chính thức hiện hành trước khi sử dụng thông tin lâm sàng.
- Trong JSON, `pages` lưu văn bản của từng trang theo thứ tự từ 1, kèm `printed` là số in hoặc `null` và `duplicateOf` khi có bản lặp. Mỗi chuyên luận có `range` là hai đầu khoảng trang. Trường `at` trong mỗi mục liên kết với vị trí trang văn bản. Dấu tab phân cách các ô của từng hàng trong bảng. Gói mới không chứa ảnh, tham chiếu tệp hay `scans`.
- Trình nhập cũ vẫn mở được sách khác và các chỉ mục dạng `scans`. Tính năng này hoạt động độc lập với bộ toàn văn.

### Dịch OCR từ tiếng Anh sang tiếng Việt

Trong **Tra thuốc → Thư viện**, mở sách OCR có cả chuyên luận và văn bản từng trang. Nếu trình duyệt hỗ trợ dịch Anh – Việt trên thiết bị, chọn **Dịch toàn bộ OCR** hoặc **Dịch tiếp OCR** rồi **Bắt đầu dịch**. Lần đầu trình duyệt có thể cần tải gói ngôn ngữ. Nội dung sách được xử lý trên máy. Sách lớn có thể mất nhiều giờ.

Giữ trang mở trong khi dịch. Chọn **Tạm dừng** rồi **Tiếp tục dịch** hoặc **Đọc phần đã dịch**. Bản dịch chỉ nằm trong phiên hiện tại. Để giữ kết quả trước khi đóng trang, mở bản dịch rồi chọn **Thư viện → Xuất JSON**. Nhập lại JSON này để dịch tiếp. Giữ riêng tệp vì có toàn văn cả hai ngôn ngữ.

Bộ dịch giữ các trường tiếng Việt đã có và giữ nguyên phần tên biệt dược, phiên âm, từ khóa trong chuyên luận. Thống kê tính các mục hoặc trang có trường `textVi`, kể cả khi chỉ dịch được một phần. Đoạn có nhãn `[Gốc]` hoặc chưa dịch cần kiểm tra. Bộ lọc phát hiện một số thay đổi về số, đơn vị và phủ định. Bản dịch máy có thể sai nghĩa hoặc giữ nguyên lỗi OCR. Luôn kiểm tra liều, dấu so sánh và cột bảng với nguồn chính thức hiện hành.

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

Với sách nhập thủ công, mặc định dữ liệu chỉ nằm trong phiên đang mở. Tích **Lưu sách trên trình duyệt này** để lưu bằng IndexedDB trên thiết bị riêng. Dữ liệu lưu gắn với địa chỉ và hồ sơ trình duyệt, không được mã hóa riêng. Khi tắt lưu, tải lại trang sẽ xóa sách trong phiên. **Thư viện → Xóa sách** xóa bản lưu của app, không xóa tệp đã tải về. Trình duyệt có thể tự thu hồi bộ nhớ. Giữ lại tài liệu gốc.

Chỉ nhập tài liệu bạn có quyền sử dụng. Tệp được xử lý tại máy. Không đưa sách, bản xuất JSON hay dữ liệu người bệnh vào Git, thư mục `dist` hoặc máy chủ công khai. Các liên kết DailyMed cần kết nối mạng khi mở. Việc kiểm thử bộ đọc tệp chưa bao gồm thẩm định nội dung lâm sàng.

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

## Sổ tay ICU

Mở **☰** để vào sổ tay. **Liều thuốc khi CRRT** và **Thang điểm lâm sàng** nằm đầu danh sách, tiếp đến là sáu nhóm thực hành và bảng kiểm đi buồng. Ngoài phần thang điểm, có 22 công cụ tính trong danh sách thường dùng. Chọn **Xem thêm** trong từng nhóm hoặc tìm kiếm để truy cập 16 công cụ còn lại. Những phép tính dược động học cơ bản như hằng số thải trừ, liều nạp theo thể tích phân bố và ngoại suy nồng độ đã được ẩn khỏi giao diện. Liều nạp theo phác đồ cụ thể và các cảnh báo an toàn vẫn hiển thị.

Sau khi tính, các biểu mẫu trong sổ tay có ít nhất năm trường sẽ thu gọn. Nhấn **Xem và sửa thông số** hoặc **Xem và sửa tiêu chí** để kiểm tra lại. Thay đổi đầu vào sẽ xóa kết quả cũ. Cảnh báo nằm ngoài phần thông số chi tiết.

### Bơm tiêm và chống đông

Chọn chiều quy đổi, đơn vị liều và cách nhập nồng độ. Có thể nhập tổng lượng, số ống và hàm lượng hoặc nồng độ đã biết. Ví dụ điền theo lựa chọn hiện tại. Nhập 25000 cho hai mươi lăm nghìn đơn vị, không tách hàng nghìn.

Chọn riêng **NEE Goradia**, **NEE Kotani** hoặc **VIS**. Vasopressin nhập theo đơn vị/phút. Khi tính VIS, ứng dụng chia cho cân nặng trước khi nhân hệ số. Không quy đổi lại dạng muối nếu nhãn đã ghi lượng tương đương bazơ. Hai mục **Tra cứu** trong **Xem thêm** tóm tắt các lưu ý về pha, tương kỵ và chống đông. Chúng không đánh giá tương hợp hay tự chỉnh liều theo xét nghiệm.

### Thang điểm lâm sàng

Mở **☰ → Thang điểm lâm sàng** hoặc gõ trực tiếp tên thang trong ô tìm kiếm của sổ tay. Có 40 biểu mẫu và 17 mục tra cứu, dựa trên *Sổ tay thang điểm lâm sàng cho dược sĩ hồi sức (ICU)*.

- **Chấm gì, khi nào?** gợi ý các đánh giá hằng ngày và theo tình huống. Các nhóm bên dưới gồm an thần, ý thức, đau và sảng, suy tạng, tim mạch, dự phòng và đánh giá theo tình huống.
- Trả lời đủ các mục bắt buộc. Ô chưa chọn không được tính là 0. Ví dụ, khi đặt ống và không đánh giá được lời nói, chọn **VT** để ghi các thành phần Glasgow. Khi đó biểu mẫu không tính tổng GCS hoặc GCS-P.
- Một số biểu mẫu như FOUR, Child-Pugh, 4T và Braden cộng điểm từng thành phần đã chấm theo phiếu gốc. **SOFA gốc** và **SOFA-2** yêu cầu đối chiếu riêng từng phiên bản. Với SOFA-2, tiểu cầu >50 đến ≤80 ×10³/µL được 3 điểm, ≤50 được 4 điểm. Chọn mức cao nhất cho từng cơ quan trong cùng 24 giờ. Xem [đối chiếu các bảng gốc](KIEM-TRA-CONG-THUC.md).
- Các mục **Tra cứu** có thể lọc theo tên thang hoặc bệnh cảnh. Khi tài liệu chỉ nêu ngưỡng hoặc thiếu quy tắc tính, hãy tra phiếu gốc. Xem **Điểm dễ sai và nguồn tham khảo** để kiểm tra giới hạn áp dụng. Các nội dung này chưa được thẩm định lâm sàng.

### Liều thuốc khi CRRT

Trong **☰ → Liều thuốc khi CRRT**, tìm tên hoạt chất hoặc mở danh mục 24 thuốc và nhóm thuốc. Dữ liệu lấy từ *Tính liều thuốc trong CRRT – công thức, bảng hệ số và mẫu nhập thông số* (mục 1–9) và *Sổ tay công thức và cách tính cho dược sĩ lâm sàng ICU (người lớn)*. Chọn **Hệ số** để tra 20 mục thông số dược động học hoặc **Liều công bố** để đối chiếu 16 phác đồ. Có thể tìm theo tên thuốc trong từng mục. Các giá trị điển hình và phác đồ trích dẫn chưa được thẩm định độc lập với từng nghiên cứu gốc. Chỉ dùng dữ liệu mô phỏng.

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
4. Xem **Bảng hệ số của thuốc**. Nút điền hệ số chỉ điền ô trống có giá trị cụ thể trong tài liệu hoặc ví dụ mục 7. Không tự chọn trung điểm của khoảng, CL chuẩn hóa theo diện tích da hay CL suy ra bằng phép trừ (‡). Khi thiếu SA, chỉ có thể chọn giả định SA = SC ở Qd ≤ 2000 mL/giờ. Khi thiếu SC, có thể ước tính từ tỷ lệ gắn protein. Các giả định này xuất hiện cùng kết quả.
5. Liều nạp ước tính riêng bằng nồng độ đích nhân Vd (L). Nếu nhập Vd theo L/kg cần thêm cân nặng. Không nhân liều nạp hoặc phác đồ tra cứu với tỷ lệ CL. Ghi chú về chỉ định, MIC, phác đồ đang dùng, màng lọc và mẫu TDM chỉ để đối chiếu trong phiên làm việc.
6. Mở **Thông số chi tiết** để xem Qp, Quf, FF, hệ số pha loãng, các thành phần thanh thải và đích đã dùng. Đối chiếu lại nồng độ thuốc, thời điểm lấy mẫu và quy trình tại cơ sở. Không suy ra liều mỗi lần, khoảng cách liều hay thời gian truyền từ tổng liều ngày. Bảng khi máy ngừng đúng 6 giờ là mức tối đa có thể giữ nguyên trong mô phỏng, không dùng để lập phác đồ.

**Kiểm tra ví dụ mục 7** bằng nút **Dùng ví dụ** trước khi chọn thuốc. Với meropenem CVVHDF, CL toàn phần xấp xỉ 97,77 mL/phút. Đích Css 8 và 16 mg/L lần lượt cho khoảng 1,13 và 2,25 g/24 giờ. Đây là ví dụ tính toán, chưa phải phác đồ điều trị.

#### Vancomycin khi CRRT

Mở **☰ → Liều thuốc khi CRRT → Vancomycin** để ước tính thanh thải theo CVVH, CVVHD hoặc CVVHDF và mô phỏng liều duy trì theo AUC₂₄ hoặc tỷ lệ CL. Ô ghi chú mẫu TDM trong mô hình này chỉ lưu thông tin để đối chiếu.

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

APK dùng WebView để mở đúng tệp `dist/PharmaDesk.html` đã nhúng. Quá trình build kiểm tra chữ ký, căn chỉnh và so sánh từng byte HTML bên trong APK với bản độc lập. Có thể cài trên máy thử nghiệm kết nối qua Android Platform Tools bằng `adb install -r build/PharmaDesk.apk`. Kiểm tra cả bốn mục chính, biểu đồ TDM, Sổ tay ICU, phím Quay lại và thao tác xoay màn hình khi ngắt mạng.

**Khóa ký** · Mặc định lần build đầu tạo chứng chỉ thử nghiệm và mật khẩu riêng trong `android/.signing/`. Thư mục này được Git bỏ qua. Không chia sẻ hoặc đưa vào tệp ZIP. Sao lưu ở nơi riêng tư nếu cần cập nhật đè lên bản đã cài. Hai APK ký bằng khóa khác nhau không cập nhật đè lên nhau. Có thể cung cấp khóa riêng bằng biến môi trường `PHARMA_KEYSTORE`, `PHARMA_KEY_ALIAS`, `PHARMA_STORE_PASSWORD` và `PHARMA_KEY_PASSWORD` nếu mật khẩu khóa khác mật khẩu kho. Tăng `android:versionCode` trong `android/AndroidManifest.xml` khi phát hành bản mới. Tên phiên bản lấy từ `package.json`.

### Đối chiếu TDM

Chạy đối chiếu với tệp Python lấy từ đúng phiên bản gốc khi có quyền truy cập kho. Dùng Python 3 và thay đường dẫn cho phù hợp.

```sh
node tests/tdm-parity.mjs /duong-dan/PharmaDesk/tdm.py
```

Bộ kiểm thử đối chiếu 54 trường hợp, gồm 27 trường hợp lỗi và 33.213 điểm nồng độ. Độ khớp với mã gốc chỉ xác nhận quá trình chuyển đổi. Cần kiểm tra độc lập công thức, giới hạn, đơn vị, ngưỡng đích và cách làm tròn trước khi cân nhắc dùng trong chăm sóc người bệnh.

Thông báo bản quyền các thư viện giao diện nằm trong `dist/NOTICE.txt`.
