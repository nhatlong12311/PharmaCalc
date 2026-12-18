# PharmaCalc 0.3.5 · Đối chiếu các công cụ của bản thử

Bản thử dựa trên mã `fb687b5`. Dữ liệu dưới đây là ca mô phỏng. Kết quả kiểm thử kỹ thuật chưa xác nhận tính phù hợp lâm sàng.

## Nguồn và phạm vi

Bản ghi [đối chiếu công thức](https://github.com/nhatlong12311/PharmaCalc/blob/fb687b5/KIEM-TRA-CONG-THUC.md) liệt kê 5 tệp Word và 64 bảng. Kho mã không chứa 5 tệp gốc. Đợt này so kết quả với bản ghi, README, kiểm thử trong kho và mã Python gốc của PharmaDesk. Chưa thể đối chiếu độc lập từng trang sổ tay hay từng khuyến cáo với nhãn hiện hành.

## Kiểm tra theo nhóm

| Nhóm | Kết quả đối chiếu |
|---|---|
| Thận và cân nặng | 7/7 ví dụ khớp. 5.000 ca mô phỏng dùng số thập phân khớp lựa chọn cân nặng, Cockcroft–Gault và bậc colistin. 5.000 ca D3Ccreat khớp, gồm 1.075 kết quả âm được chặn. |
| TDM PharmaDesk | Bốn hàm trên JavaScript khớp `tdm.py` tại phiên bản `810388a` của PharmaDesk gốc trong 54 ca, gồm 27 ca báo lỗi và 33.213 điểm đường cong. Đây là kiểm tra mô hình tính. Bảng so sánh của bản gốc để trống AUC₂₄ và các tỷ số với MIC ở cột liều đầu của aminoglycosid dùng một lần/ngày. |
| TDM theo sổ tay ICU | Kiểm tra riêng mô hình vancomycin, gentamicin và amikacin. Ví dụ hai mẫu vancomycin cho AUC₂₄ bằng 691,12 mg·giờ/L theo sổ tay. Mô hình PharmaDesk cho 715,25. Không gộp hai kết quả. Mốc giờ lấy mẫu vancomycin ở tab chính tính từ cuối truyền. |
| Colistin và kháng sinh | Kiểm tra 11 bậc liều colistin. Không chọn bậc khi CrCl lớn hơn 0 và dưới 5 mL/phút. 3/3 ví dụ kháng sinh và lọc máu trong danh mục khớp. |
| Điện giải và toan kiềm | 13/13 ví dụ khớp. Đã bỏ hai hàng tự ngoại suy theo mức tăng trung vị. Giữ số liệu quan sát với 10 mEq KCl và 1 g MgSO₄ trong ghi chú song ngữ. |
| Bơm tiêm, tim mạch và hô hấp | 2/2 ví dụ bơm tiêm và 5/5 ví dụ tim mạch, hô hấp khớp. Kiểm thử riêng hệ số NEE Goradia, NEE Kotani và cách quy đổi vasopressin trong VIS. |
| Quy đổi thuốc và dinh dưỡng | 7/7 ví dụ khớp. Phân biệt mg CBA, MIU và mg CMS. |
| Thang điểm | 40/40 ví dụ khớp. Kiểm tra cấu trúc 17 mục tra cứu. SOFA và SOFA-2 dùng phiếu riêng. Cần đối chiếu phiếu gốc khi RASS đúng 10 giây, SOFA gốc có bilirubin đúng 12 mg/dL hoặc creatinin đúng 5 mg/dL. |

Tổng cộng, 77/77 biểu mẫu trong danh mục ICU ngoài CRRT khớp **tên chỉ số, giá trị và đơn vị của dòng kết quả đầu tiên** với bảng ví dụ. Số này không bao phủ mọi nhánh của từng công thức. 170/170 kiểm thử trong 16 tệp về công cụ tính, danh mục và thang điểm đã đạt. Mô-đun CRRT có đợt kiểm riêng.

## CRRT và cách điền Sc

Phần CRRT có 85 kiểm thử bao gồm vancomycin. Ca meropenem trong tệp 2, mục 7 cho CL 97,77 mL/phút, 1.126,34 mg/ngày tại Css 8 và 2.252,68 mg/ngày tại Css 16. Các số liệu chỉ để kiểm tra phép tính.

| Thuốc theo bảng CRRT mục 4 | Sc tự điền trong mô hình theo phương thức lọc |
|---|---|
| Meropenem | 0,9 |
| Piperacillin | 0,8 |
| Cefepim | 0,86 |
| Ceftolozan | 0,94 |
| Vancomycin | 0,7 |
| Ciprofloxacin | 0,76 |
| Levetiracetam | 0,90 |

Chỉ điền khi biểu mẫu cần Sc trực tiếp. Không lấy trung điểm một khoảng, không sao chép hệ số từ hoạt chất khác. Ứng dụng giữ giá trị người dùng đã sửa hoặc chủ động xóa khi nhập các ô khác. Đổi thuốc sẽ bỏ thông số cũ. Mô hình vancomycin riêng của tệp 5 dùng khoảng Sc nên vẫn cần nhập. SA của ví dụ meropenem bị loại khi thay đổi Sc hoặc vượt phạm vi Qd.

## Điều chỉnh cách trình bày

- Bảng TDM aminoglycosid một lần mỗi ngày để trống ba chỉ số AUC₂₄, AUC₂₄/MIC và Cmax/MIC trong cột liều đầu theo giao diện gốc. Dấu gạch ngang biểu thị ô trống. Không đổi phép tính TDM.
- Ví dụ SOFA và SOFA-2 yêu cầu người dùng tự xác nhận phiếu gốc trước khi cộng điểm.
- Colistin chỉ hiển thị phương pháp được chọn. Bảng liều theo CrCl chỉ hiện ở chế độ đồng thuận không lọc máu.
- 362 kiểm thử tự động đạt. Kiểm tra mô phỏng thao tác web và HTML ngoại tuyến với danh mục 1.825 chuyên luận. Việc kiểm tra dữ liệu bao gồm tính toàn vẹn tệp và cấu trúc, không xác nhận bản dịch, nội dung OCR, liều hoặc chỉ định.
