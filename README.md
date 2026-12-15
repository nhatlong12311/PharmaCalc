# PharmaCalc · PharmaDesk cho điện thoại

Bản thử nghiệm tiếng Việt cho nhân viên y tế, dùng dữ liệu mô phỏng của người lớn. Chưa được thẩm định lâm sàng. Không dùng kết quả làm căn cứ duy nhất để kê đơn, chỉnh liều hay đánh giá chức năng thận.

Thanh chính có ba công cụ **Tính CrCl**, **TDM thuốc** và **Liều Colistin**. Mở **☰** bên trái logo để vào **Sổ tay ICU**, tìm theo nhóm, tên công thức, thuốc hoặc thang điểm. Có thể tìm bằng tiếng Việt không dấu.

## Mở ứng dụng

- Có thể mở `dist/PharmaDesk.html` trong trình duyệt cho phép chạy JavaScript từ tệp cục bộ. Tất cả mã, phông chữ, hình minh họa đều được nhúng sẵn.
- Để chạy bản web trên điện thoại, đưa nội dung thư mục `dist/` lên máy chủ HTTPS được phép sử dụng. Giữ nguyên các đường dẫn tương đối. Trong Safari trên iPhone, chọn Chia sẻ → Thêm vào Màn hình chính. Trong Chrome trên Android, chọn menu ⋮ → Thêm vào màn hình chính.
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

- **Đồng thuận 2019** dùng bảng CrCl theo Cockcroft–Gault với AdjBW, giữ riêng các số MIU mà sổ tay đã làm tròn. Có thể tự nhập CrCl hoặc dùng công cụ tính trong biểu mẫu. Bảng có dòng cho CrCl bằng 0 và các khoảng từ 5 mL/phút trở lên. Ứng dụng dừng tra liều khi 0 < CrCl < 5 mL/phút. Không dùng CrCl đã làm tròn để chọn khoảng liều.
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

Trong **☰ → Liều thuốc khi CRRT**, tìm tên hoạt chất hoặc mở danh mục 24 thuốc và nhóm thuốc. Dữ liệu lấy từ *Tính liều thuốc trong CRRT – công thức, bảng hệ số và mẫu nhập thông số* (mục 1–8) và *Sổ tay công thức và cách tính cho dược sĩ lâm sàng ICU (người lớn)*. Có 20 mục hệ số và 16 phác đồ để đối chiếu. Các giá trị điển hình và phác đồ trích dẫn chưa được thẩm định độc lập với từng nghiên cứu gốc. Chỉ dùng dữ liệu mô phỏng.

| Lựa chọn | Cách dùng |
| --- | --- |
| Thuốc có mô hình hoặc **Thuốc khác** | Tách đối lưu và khuếch tán theo phương thức. Có thể chỉ tính CL quả lọc, CL toàn phần, hoặc ước tính liều duy trì theo đích hay tỷ lệ CL. |
| Cefiderocol | Tra liều ban đầu theo [nhãn Fetroja Hoa Kỳ, mục 2.2, bảng 2](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=75c0c785-38e0-4049-a6fb-b77581f5b35c#T2). Dùng Quf cho CVVH, chỉ Qd cho CVVHD và Quf + Qd cho CVVHDF. Không làm tròn để lấp khoảng trống của nhãn. |
| Colistin (CMS), polymyxin B | Giữ cách tính riêng theo đồng thuận 2019. Xác nhận máy đang chạy liên tục với CMS. Nhập cân nặng thực tế với polymyxin B. |
| Linezolid, echinocandin, ceftazidim/avibactam, voriconazol, ceftriaxon | Tra dữ liệu đã công bố. Không cộng hệ số của các hoạt chất trong chế phẩm phối hợp. |
| Amikacin, teicoplanin | Tra liều và mục tiêu theo dõi. Cần kết quả đo nồng độ để quyết định liều tiếp theo. |
| Mô hình giản lược | Giữ mô hình cũ của sổ tay mục 8 với một hệ số SC chung. Ưu tiên mô hình theo phương thức khi có đủ thông tin. |

1. Chọn mục tiêu phù hợp. Css dành cho truyền liên tục. AUC là AUC toàn phần trong 24 giờ (mg·giờ/L), khác với AUC/MIC. Khi tính theo tỷ lệ CL, nhập tổng liều duy trì lúc chức năng thận bình thường theo đúng chỉ định.
2. Chọn CVVH, CVVHD hoặc CVVHDF. Nhập Qb theo mL/phút, Hct theo phần trăm, các dòng dịch theo mL/giờ khi máy chạy. Cần Qb và Hct khi bù trước màng hoặc để tính FF. Nhập 1000 cho 1 L/giờ và 0 cho dòng dịch không sử dụng. Hệ số pha loãng chỉ tác động lên phần đối lưu. Thời gian chạy chỉ điều chỉnh CL qua quả lọc. Nếu có cân nặng, kết quả chi tiết có thêm liều lọc trung bình.
3. Dùng CrCl niệu đo được hoặc tính từ mẫu nước tiểu có thời gian thu xác định. Chỉ chọn vô niệu khi đã xác nhận. CL thận tồn dư được ước tính theo CrCl tham chiếu 120 mL/phút. Nếu dùng phương trình Matzke cho vancomycin, không cộng thêm phần thận lần nữa.
4. Xem **Bảng hệ số của thuốc**. Nút điền hệ số chỉ điền ô trống có giá trị cụ thể trong tài liệu hoặc ví dụ mục 7. Không tự chọn trung điểm của khoảng, CL chuẩn hóa theo diện tích da hay CL suy ra bằng phép trừ (‡). Khi thiếu SA, chỉ có thể chọn giả định SA = SC ở Qd ≤ 2000 mL/giờ. Khi thiếu SC, có thể ước tính từ tỷ lệ gắn protein. Các giả định này xuất hiện cùng kết quả.
5. Liều nạp ước tính riêng bằng nồng độ đích nhân Vd (L). Nếu nhập Vd theo L/kg cần thêm cân nặng. Không nhân liều nạp hoặc phác đồ tra cứu với tỷ lệ CL. Ghi chú về chỉ định, MIC, phác đồ đang dùng, màng lọc và mẫu TDM chỉ để đối chiếu trong phiên làm việc.
6. Mở **Thông số chi tiết** để xem Qp, Quf, FF, hệ số pha loãng, các thành phần thanh thải và đích đã dùng. Đối chiếu lại nồng độ thuốc, thời điểm lấy mẫu và quy trình tại cơ sở. Không suy ra liều mỗi lần, khoảng cách liều hay thời gian truyền từ tổng liều ngày. Bảng khi máy ngừng đúng 6 giờ là mức tối đa có thể giữ nguyên trong mô phỏng, không dùng để lập phác đồ.

**Kiểm tra ví dụ mục 7** bằng nút **Dùng ví dụ** trước khi chọn thuốc. Với meropenem CVVHDF, CL toàn phần xấp xỉ 97,77 mL/phút. Đích Css 8 và 16 mg/L lần lượt cho khoảng 1,13 và 2,25 g/24 giờ. Đây là ví dụ tính toán, chưa phải phác đồ điều trị.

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

Chạy đối chiếu với tệp Python lấy từ đúng phiên bản gốc khi có quyền truy cập kho. Dùng Python 3 và thay đường dẫn cho phù hợp.

```sh
node tests/tdm-parity.mjs /duong-dan/PharmaDesk/tdm.py
```

Bộ kiểm thử đối chiếu 54 trường hợp, gồm 27 trường hợp lỗi và 33.213 điểm nồng độ. Độ khớp với mã gốc chỉ xác nhận quá trình chuyển đổi. Cần kiểm tra độc lập công thức, giới hạn, đơn vị, ngưỡng đích và cách làm tròn trước khi cân nhắc dùng trong chăm sóc người bệnh.

Thông báo bản quyền các thư viện giao diện nằm trong `dist/NOTICE.txt`.
