# PharmaCalc · PharmaDesk cho điện thoại

Bản thử nghiệm tiếng Việt cho nhân viên y tế, dùng dữ liệu mô phỏng của người lớn. Chưa được thẩm định lâm sàng. Không dùng kết quả làm căn cứ duy nhất để kê đơn, chỉnh liều hay đánh giá chức năng thận.

Thanh chính có ba công cụ **Tính CrCl**, **TDM thuốc** và **Liều Colistin**. Mở **☰** bên trái logo để vào **Sổ tay ICU**, tìm theo nhóm, tên công thức, thuốc hoặc thang điểm. Có thể tìm bằng tiếng Việt không dấu.

## Mở ứng dụng

- **Android** · Tải `PharmaDesk.apk` từ nguồn tin cậy, kiểm tra chữ ký rồi mở tệp trên máy Android 8.0 trở lên có Android System WebView đã cập nhật. Gói thử nghiệm chạy ngoại tuyến từ lần mở đầu. Ứng dụng không yêu cầu quyền Internet. Liên kết PubMed mở riêng trong trình duyệt nếu có.
- **Web** · Giải nén `PharmaDesk-web.zip` và đặt các tệp cùng thư mục trên máy chủ HTTPS. `index.html` nằm ngay ở thư mục gốc của gói.
- Có thể mở `dist/PharmaDesk.html` trong trình duyệt cho phép chạy JavaScript từ tệp cục bộ. Tất cả mã, phông chữ, hình minh họa đều được nhúng sẵn.
- Trong Safari trên iPhone, chọn Chia sẻ → Thêm vào Màn hình chính. Trong Chrome trên Android, chọn menu ⋮ → Thêm vào màn hình chính.
- Sau khi trình duyệt lưu xong tài nguyên của bản web, có thể mở lại ứng dụng khi mất mạng nếu trình duyệt hỗ trợ service worker và bộ nhớ đệm chưa bị xóa. Khi ngoại tuyến, ứng dụng dùng phiên bản được lưu gần nhất. Kết nối mạng và tải lại để nhận bản mới.
- Chọn **Dùng ví dụ** rồi nhấn nút tính để kiểm tra. Chọn **Đặt lại** trước khi nhập một ca khác. Khi thay đổi phương thức lọc hoặc cách tính, hãy kiểm tra lại các trường đang hiển thị. Nút Đặt lại chỉ xóa biểu mẫu hiện hành.
- Ứng dụng không yêu cầu thông tin định danh. Các giá trị nhập và lịch sử tối đa 15 phép tính được giữ trong bộ nhớ của trang. Tải lại trang sẽ xóa chúng. Nếu dùng Sao chép, nội dung đã sao chép thuộc bộ nhớ tạm của thiết bị, không bị xóa khi tải lại. Máy chủ chỉ cung cấp tệp tĩnh.

## Tính CrCl

Dùng Cockcroft–Gault cho người trưởng thành có chức năng thận ổn định. Công thức trong `src/calculations.js` là (140 − tuổi) × cân nặng × K / (72 × SCr). Tuổi tính bằng năm, cân nặng tính bằng kg. K bằng 1 ở nam và 0,85 ở nữ. SCr tính bằng mg/dL, với 1 mg/dL tương đương 88,4 µmol/L. Kết quả tính bằng mL/phút, không chuẩn hóa theo 1,73 m².

Mặc định dùng cân nặng thực. Có thể chọn IBW theo Devine hoặc cân nặng hiệu chỉnh bằng IBW + 0,4 × (cân nặng thực − IBW). Kiểm tra phương pháp theo hướng dẫn của từng thuốc. Cần đánh giá riêng khi creatinin biến động, suy thận cấp, lọc máu, thai kỳ hoặc khối cơ bất thường.

Tham khảo Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976, 16(1), 31–41. [PMID 1244564](https://pubmed.ncbi.nlm.nih.gov/1244564/).

## TDM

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

Tùy chọn mô phỏng liều mới không làm thay đổi các thông số đầu vào của liều đang dùng. Khi không nhập thời gian truyền hoặc khoảng cách liều mới, mô hình hai nồng độ giữ giá trị của phác đồ cũ. Ngưỡng vẽ biểu đồ vancomycin độc lập với phân loại trong bảng. Mô hình bolus chỉ là xấp xỉ tính toán. Không suy diễn thành hướng dẫn tiêm nhanh.

## Liều Colistin

Dựa trên mục 6.1 của *Sổ tay công thức dược lâm sàng ICU người lớn*. Chọn phương thức lọc máu trước. Đối chiếu đơn vị hoạt tính colistin base (mg CBA), triệu đơn vị quốc tế (MIU) và khối lượng colistimethat natri (mg CMS) trên nhãn chế phẩm.

- **Đồng thuận 2019** dùng bảng CrCl theo Cockcroft–Gault với AdjBW, giữ riêng các số MIU mà sổ tay đã làm tròn. Có thể tự nhập CrCl hoặc dùng công cụ tính trong biểu mẫu. Bảng có dòng cho CrCl bằng 0 và các khoảng từ 5 mL/phút trở lên. Ứng dụng dừng tra liều khi 0 < CrCl < 5 mL/phút. Không dùng CrCl đã làm tròn để chọn khoảng liều. Khi ước tính CrCl từ creatinin, ứng dụng giữ hệ số của sổ tay theo đơn vị đã chọn và cảnh báo nếu hệ số SI làm tròn làm thay đổi bậc liều. Kiểm tra lại đơn vị và quy trình của cơ sở khi có cảnh báo.
- **Garonzik 2011** có công thức riêng cho liều nạp và duy trì, cần nhập nồng độ đích. **Nhãn FDA** dùng nhóm chức năng thận và loại cân nặng do người dùng chọn. Không phối hợp các phương pháp. Phần nhãn FDA mô phỏng bảng trong sổ tay, chưa đối chiếu trực tiếp với nhãn hiện hành.
- **IHD, SLED và CRRT** áp dụng các quy tắc riêng của đồng thuận 2019 trong sổ tay. Với SLED cần nhập liều nền đã xác nhận và thời gian lọc thực tế. Đánh giá lại khi chuyển phương thức lọc.

## Sổ tay ICU

Mở **☰** để vào sổ tay. **Liều thuốc khi CRRT** và **Thang điểm lâm sàng** nằm đầu danh sách, tiếp đến là năm nhóm thực hành và bảng kiểm đi buồng. Ngoài phần thang điểm, có 22 công cụ tính trong danh sách thường dùng. Chọn **Xem thêm** trong từng nhóm hoặc tìm kiếm để truy cập 16 công cụ còn lại. Những phép tính dược động học cơ bản như hằng số thải trừ, liều nạp theo thể tích phân bố và ngoại suy nồng độ đã được ẩn khỏi giao diện. Liều nạp theo phác đồ cụ thể và các cảnh báo an toàn vẫn hiển thị.

### Thang điểm lâm sàng

Mở **☰ → Thang điểm lâm sàng** hoặc gõ trực tiếp tên thang trong ô tìm kiếm của sổ tay. Có 40 biểu mẫu và 17 mục tra cứu, dựa trên *Sổ tay thang điểm lâm sàng cho dược sĩ hồi sức (ICU)*.

- **Chấm gì, khi nào?** gợi ý các đánh giá hằng ngày và theo tình huống. Các nhóm bên dưới gồm an thần, ý thức, đau và sảng, suy tạng, tim mạch, dự phòng và đánh giá theo tình huống.
- Trả lời đủ các mục bắt buộc. Ô chưa chọn không được tính là 0. Ví dụ, khi đặt ống và không đánh giá được lời nói, chọn **VT** để ghi các thành phần Glasgow. Khi đó biểu mẫu không tính tổng GCS hoặc GCS-P.
- Một số biểu mẫu như FOUR, Child-Pugh, 4T và Braden cộng điểm từng thành phần đã chấm theo phiếu gốc. **SOFA gốc** và **SOFA-2** yêu cầu đối chiếu riêng từng phiên bản. Mốc tiểu cầu 3 điểm trong bảng SOFA-2 của sổ tay cần được xác nhận.
- Các mục **Tra cứu** có thể lọc theo tên thang hoặc bệnh cảnh. Khi tài liệu chỉ nêu ngưỡng hoặc thiếu quy tắc tính, hãy tra phiếu gốc. Xem **Điểm dễ sai và nguồn tham khảo** để kiểm tra giới hạn áp dụng. Các nội dung này chưa được thẩm định lâm sàng.

### Liều thuốc khi CRRT

Chọn thuốc trong cùng một biểu mẫu. Công thức dựa trên *Sổ tay công thức và cách tính cho dược sĩ lâm sàng ICU (người lớn)* và tài liệu vancomycin riêng bên dưới. Đây là bản thử nghiệm chưa thẩm định.

| Lựa chọn | Dữ liệu cần nhập | Kết quả |
| --- | --- | --- |
| Vancomycin IV | Cách truyền, tình huống lọc, đích nồng độ hoặc AUC và dữ liệu tương ứng | Liều duy trì hoặc AUC₂₄ từ TDM, tốc độ bơm nếu có dữ liệu pha |
| Colistin (CMS) | Xác nhận máy đang chạy liên tục | Liều duy trì mỗi 12 giờ và tổng ngày theo mục 6.1, kèm thông tin liều nạp |
| Polymyxin B | Cân nặng thực tế | Khoảng liều duy trì, liều nạp và thời gian truyền theo đồng thuận 2019 ở mục 6.2 |
| Thuốc khác | Thông số máy, chức năng thận tồn dư, liều chuẩn và thông số dược động học của thuốc | Tổng liều duy trì mô phỏng tính bằng mg/24 giờ theo mục 8 |

#### Vancomycin khi CRRT

Mở **☰ → Liều thuốc khi CRRT → Vancomycin**. Chọn **Truyền liên tục** hoặc **Truyền ngắt quãng**, sau đó chọn tình huống. Nút **Dùng ví dụ** điền dữ liệu mô phỏng cho lựa chọn hiện tại. Khi đổi cách truyền hoặc tình huống, ứng dụng xóa dữ liệu của biểu mẫu này để tránh dùng lại thông số cũ.

- **Khởi đầu khi đang CRRT** tính liều nạp tham khảo theo cân nặng thực, giới hạn 3000 mg. Thông số chi tiết hiển thị thời gian truyền tối thiểu cho từng đầu khoảng liều nạp, có xét giới hạn 10 mg/phút. CL ngoài quả lọc theo Matzke đã bao gồm phần thận tồn dư. Chỉ CL qua màng được hiệu chỉnh theo tiền pha loãng và thời gian máy chạy. Nhập dịch thải bằng mL/giờ, CrCl niệu bằng mL/phút và hematocrit bằng phần trăm.
- **Chỉnh liều theo nồng độ đo** yêu cầu ổn định và thanh thải không đổi. Khi truyền liên tục, dùng một mẫu Css từ vị trí khác nòng truyền. AUC₂₄ bằng Css nhân 24. Biểu đồ so sánh Css với đích 20–25 mg/L, tương ứng AUC₂₄ 480–600 mg·giờ/L. Trong khoảng này, ứng dụng hiển thị tốc độ hiện tại theo mục 4.3 của tài liệu. Nếu Css vượt 40 mg/L, ứng dụng yêu cầu kiểm tra lại mẫu. Khi truyền ngắt quãng, dùng hai mẫu trong cùng khoảng liều và đích AUC₂₄ 400–600 mg·giờ/L với giả định MIC 1 mg/L. Khi lấy mẫu thứ hai sớm, ứng dụng cho biết khoảng thời gian ngoại suy đến liều kế.
- **Bắt đầu CRRT khi đang dùng thuốc** cộng CL qua màng vào CL từ TDM trước khi lọc. **Ngừng CRRT** dùng CrCl niệu có định giờ (ưu tiên thu mẫu 2–6 giờ trước khi ngừng) hoặc trừ CL qua màng khỏi CL thực đo trước ngừng. Không dùng Cockcroft–Gault hoặc CKD-EPI thay cho CrCl niệu.
- **Phương án đối chiếu** chỉ xuất hiện khi tự nhập liều dự kiến. Ứng dụng dự báo phơi nhiễm ở cùng CL, tách biệt với kết quả tính theo đích. Để tính tốc độ bơm khi truyền liên tục, nhập lượng thuốc và thể tích cuối cùng sau pha. Thông số thanh thải và các bước trung gian nằm trong **Thông số chi tiết**.

**Hai mốc lấy mẫu khác nhau.** Trong mục Vancomycin khi CRRT, nhập giờ kể từ **bắt đầu truyền**. Trong mục TDM thuốc trên thanh chính, hai mẫu vancomycin vẫn tính từ **kết thúc truyền** theo mô hình PharmaDesk gốc.

Nguồn là *Vancomycin khi lọc máu liên tục (CRRT) – công thức tính, truyền ngắt quãng và truyền liên tục*, mục 1–6 do người dùng cung cấp. Ví dụ ngắt quãng mục 6.1 dùng thời gian truyền 1 giờ, suy ra từ AUC pha truyền trong bảng. Giữ chính xác các bước cho AUC₂₄ khoảng 638,65 mg·giờ/L, so với 638,5 trong bảng minh họa. Ví dụ liên tục mục 6.2 cho AUC₂₄ 638,4 mg·giờ/L. Mức 1000 mg/24 giờ trong ví dụ là phương án đối chiếu do người dùng chọn, tách khỏi kết quả 992,48 mg/24 giờ theo tỷ lệ.

Chưa kiểm chứng độc lập các nguồn lâm sàng trong tài liệu. Ứng dụng không tự chọn phác đồ nghiên cứu, tự làm tròn liều, chỉ định bolus hay lập lịch ngừng và khởi động lại bơm. Cần kiểm tra lại nồng độ sau thay đổi liều, trạng thái lọc hoặc chức năng thận.

#### Mô phỏng cho thuốc khác

**Thuốc khác** áp dụng công thức suy diễn dựa trên độ thanh thải. Tổng liều ước tính bằng tổng liều duy trì khi thận bình thường nhân với tỷ lệ giữa thanh thải toàn phần trong CRRT và thanh thải thuốc khi thận bình thường.

1. Nhập tổng lưu lượng dịch thải khi máy chạy hoặc nhập ba dòng dịch. Chỉ thành phần thanh thải qua màng lọc được hiệu chỉnh theo tiền pha loãng và thời gian chạy trong 24 giờ. Nếu nhập thêm cân nặng, kết quả chi tiết có liều lọc trung bình.
2. Nhập CrCl niệu đo được hoặc tính từ thể tích, thời gian thu và cặp creatinin máu, niệu. Chọn đúng hệ đơn vị. Chỉ chọn vô niệu khi đã xác nhận. Không lấy CrCl hoặc eGFR từ thanh chính thay cho CrCl niệu.
3. Nhập tổng liều chuẩn trong 24 giờ theo đúng chỉ định, thanh thải thuốc bình thường, thanh thải ngoài thận và hệ số sàng Sc. Khi còn chức năng thận, nhập thêm tỷ phần thải nguyên dạng qua thận fe và CrCl tham chiếu. Không có giá trị mặc định cho liều hoặc thông số thuốc.
4. Mở **Thông số chi tiết** để xem CrCl niệu, dịch thải trung bình, các thành phần thanh thải và tỷ lệ liều. Ví dụ của biểu mẫu là dữ liệu mô phỏng, không đại diện cho thuốc cụ thể.

Không áp dụng tỷ lệ trên cho liều nạp hoặc các chế độ riêng của vancomycin, Colistin và polymyxin B. Tổng liều ước tính chưa xác định liều mỗi lần, khoảng cách liều, thời gian truyền hoặc giới hạn an toàn. Bảng meropenem và piperacillin khi máy ngừng đúng 6 giờ được giữ trong mục tra cứu riêng ở cuối biểu mẫu. Đây là mức tối đa có thể giữ nguyên trong mô phỏng, không dùng để lập phác đồ.

Để bổ sung phác đồ tự động cho từng thuốc, cần tài liệu ghi rõ chỉ định, phương thức lọc, khoảng dịch thải, chức năng thận tồn dư, liều nạp, liều duy trì, khoảng cách liều, thời gian truyền và các giới hạn áp dụng. Khi có quy định riêng về ngừng lọc, MIC hoặc TDM, cần đối chiếu cả các quy định đó.

### Lưu ý khi sử dụng các công cụ khác

- Mục **Cockcroft–Gault theo BMI** chọn cân nặng theo sổ tay. Mục **Tính CrCl** trên thanh chính cho phép tự chọn cân nặng. Hệ số làm tròn khi dùng µmol/L trong sổ tay và phép đổi qua mg/dL ở thanh chính có thể cho kết quả hơi khác nhau.
- Ví dụ D3C ở mục 2.7 sử dụng hai cân nặng suy ra từ số liệu minh họa, 68,9 kg cho tốc độ sinh creatinin và 80 kg cho thể tích phân bố. Biểu mẫu tách hai trường và cảnh báo khi chúng khác nhau.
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

APK dùng WebView để mở đúng tệp `dist/PharmaDesk.html` đã nhúng. Quá trình build kiểm tra chữ ký, căn chỉnh và so sánh từng byte HTML bên trong APK với bản độc lập. Có thể cài trên máy thử nghiệm kết nối qua Android Platform Tools bằng `adb install -r build/PharmaDesk.apk`. Kiểm tra cả ba mục chính, biểu đồ TDM, Sổ tay ICU, phím Quay lại và thao tác xoay màn hình khi ngắt mạng.

**Khóa ký** · Mặc định lần build đầu tạo chứng chỉ thử nghiệm và mật khẩu riêng trong `android/.signing/`. Thư mục này được Git bỏ qua. Không chia sẻ hoặc đưa vào tệp ZIP. Sao lưu ở nơi riêng tư nếu cần cập nhật đè lên bản đã cài. Hai APK ký bằng khóa khác nhau không cập nhật đè lên nhau. Có thể cung cấp khóa riêng bằng biến môi trường `PHARMA_KEYSTORE`, `PHARMA_KEY_ALIAS`, `PHARMA_STORE_PASSWORD` và `PHARMA_KEY_PASSWORD` nếu mật khẩu khóa khác mật khẩu kho. Tăng `android:versionCode` trong `android/AndroidManifest.xml` khi phát hành bản mới. Tên phiên bản lấy từ `package.json`.

### Đối chiếu TDM

Chạy đối chiếu với tệp Python lấy từ đúng phiên bản gốc khi có quyền truy cập kho. Dùng Python 3 và thay đường dẫn cho phù hợp.

```sh
node tests/tdm-parity.mjs /duong-dan/PharmaDesk/tdm.py
```

Bộ kiểm thử đối chiếu 54 trường hợp, gồm 27 trường hợp lỗi và 33.213 điểm nồng độ. Độ khớp với mã gốc chỉ xác nhận quá trình chuyển đổi. Cần kiểm tra độc lập công thức, giới hạn, đơn vị, ngưỡng đích và cách làm tròn trước khi cân nhắc dùng trong chăm sóc người bệnh.

Thông báo bản quyền các thư viện giao diện nằm trong `dist/NOTICE.txt`.
