# PharmaCalc · Đối chiếu IBCC tiếng Việt

Đối chiếu ngày 19/12/2026 (UTC) với [mục lục của Josh Farkas trên EMCrit](https://emcrit.org/ibcc/toc/) và 280 trang nguồn. © Farkas Medical LLC.

[Đọc theo chuyên khoa](ibcc-doc/README.md) · [Đọc chương ECMO](ibcc-doc/ecmo.md) · [Tải gói cập nhật web](https://github.com/nhatlong12311/PharmaCalc/raw/refs/heads/main/docs/icu-lab/PharmaCalc-IBCC-update.zip)

## Đã kiểm tra những gì?

- 427 mục tra cứu dẫn tới 280 trang khác nhau, gồm giới thiệu và 13 chuyên khoa. Nhiều mục cùng trỏ vào một bài. Không tính một liên kết ẩn trùng lặp và một liên kết chuyển nhóm.
- 3.374 phần gồm 122.215 đoạn, tiêu đề phụ và mục trong danh sách. Đã đối chiếu thứ tự của 121.171 khối thân bài và 3.359 tiêu đề chính với bản nguồn. Bản đọc cũng chứa phần bổ sung từ các bảng viết tắt, danh sách kiểm tra, đoạn khôi phục và phần chuyển từ hình sang chữ. Cách đếm của trang web khác cách đếm khối HTML gốc.
- Trong các khối đã trích xuất, không còn đoạn thân bài bị thiếu theo kiểm tra cấu trúc. Loại khỏi phép đối chiếu 160 mã định vị, 11 tiêu đề trống, ba chữ cái không có thuốc và năm dòng tiểu sử. Các mục điều hướng đã được tích hợp vào trình đọc. Bình luận, lời cảm ơn, hướng dẫn biểu tượng và các thành phần giao diện của EMCrit nằm ngoài phạm vi bản dịch.
- Lần so sánh mới nhất phát hiện thay đổi ở [ECMO](ibcc-doc/ecmo.md), [giảm đau và an thần](ibcc-doc/pain.md) và [trạng thái động kinh](ibcc-doc/sz.md). Cả ba chương đã được cập nhật. Mục theo dõi hemoglobin trong ECMO chuyển thành một tiểu mục. Ngày ở đầu mỗi chương là ngày ghi trên trang nguồn.
- Mở **Đọc thêm từ mục lục gốc** trong 66 chương có liên kết bổ sung để tra 211 đích đọc liên quan. Thư viện giữ 9.029 mục tài liệu tham khảo theo từng chương. Một bài báo có thể được dẫn ở nhiều chương.
- 1.680 vị trí hình, 24 âm thanh, 23 video và ba bảng tính giữ liên kết trực tuyến. Tám phần vốn chỉ có hình đã được chuyển thành chữ tiếng Việt. Hình có thể còn chữ tiếng Anh. Tệp đa phương tiện, bài báo bên ngoài và bản chép lời podcast không được đóng gói. Liên kết có thể thay đổi hoặc ngừng hoạt động ở máy chủ nguồn.

**Chỉ dùng để học.** Bản dịch máy có biên tập, chưa qua thẩm định lâm sàng toàn bộ. Kiểm tra cấu trúc và số lượng không xác nhận độ chính xác y khoa. Đặc biệt cần đối chiếu nguồn khi gặp liều, đơn vị, dấu so sánh hoặc chỉ định ngừng thuốc. Chọn **Bản gốc** ở đầu từng phần hoặc **Đối chiếu câu gốc** ở những đoạn có hỗ trợ. Không dùng bản dịch để quyết định điều trị.

## Gói cập nhật web

Gói ZIP thay hai tệp trên trang `pharmacalc.bountifulhornbill2.chatgpt.site` đang dùng danh mục công khai 1.825 chuyên luận. Gói được chuẩn bị riêng cho phiên bản trang này. GitHub và trang web được phát hành riêng.

1. Trước khi xuất bản, kiểm tra phiên bản đang chạy và sao lưu bản hiện tại. Nếu đã có thay đổi khác trên trang, tích hợp lại thay đổi đó trước khi dùng gói.
2. Trong mã nguồn của đúng trang, thay `index.html` và `sw.js` cùng lúc. Giữ toàn bộ tệp khác, bao gồm danh mục và 115 nhóm dữ liệu thuốc, tệp xuất, bản HTML tải xuống, biểu tượng và manifest. Không lấy hai tệp này làm toàn bộ thư mục trang.
3. Kiểm tra bản xem trước bằng cách tra một chuyên luận thuốc, mở **Sổ tay ICU → Tra cứu IBCC**, tìm `DKA`, mở `#ibcc/17` để kiểm tra bảng CardioHelp và thử tải lại khi ngoại tuyến. Đối chiếu lại sau khi xuất bản.

SHA-256 của gói ZIP

```text
821f512cd46876d510373cf00b80e7d79cfa72d3c65d5892758e88a2cd0dbec0
```

Để tạo lại từ thư mục gốc của kho với Node.js 24, dùng đường dẫn tới bản HTML đã lưu của trang công khai làm đối số cuối. Tập lệnh kiểm tra cấu hình danh mục được ghim, đối chiếu các chương đã đóng gói với JSON và dừng nếu dữ liệu không khớp. Tập lệnh chỉ tạo ZIP trong thư mục tài liệu, không xuất bản.

```sh
npm ci
node scripts/ibcc-reading.mjs
npm run build:web
npm test
node scripts/ibcc-update.mjs /path/to/public-index.html
```

## Bảng kiểm theo từng trang

Chọn tên bài để đọc trong GitHub. Cột **Nguồn** mở trang gốc. **Đoạn** tính cả tiêu đề phụ, mục trong danh sách và dòng dịch từ hình. **Tư liệu** đếm các vị trí đa phương tiện. **Trích dẫn** đếm các mục trong danh mục tài liệu tham khảo của chương.

| Bài đọc | Nguồn | Phần | Đoạn | Tư liệu | Trích dẫn |
| --- | --- | ---: | ---: | ---: | ---: |
| [Chăm sóc hỗ trợ người bệnh hồi sức](ibcc-doc/g.md) | [g](https://emcrit.org/ibcc/g/) | 18 | 479 | 13 | 107 |
| [Đối chiếu thuốc khi vào và ra ICU](ibcc-doc/medrec.md) | [medrec](https://emcrit.org/ibcc/medrec/) | 9 | 166 | 0 | 1 |
| [Giới thiệu sách hồi sức trực tuyến IBCC](ibcc-doc/about-guide.md) | [about-guide](https://emcrit.org/ibcc/about-guide/) | 1 | 41 | 6 | 1 |
| [Tạo lối tắt IBCC trên điện thoại](ibcc-doc/app.md) | [app](https://emcrit.org/pulmcrit/app/) | 1 | 28 | 5 | 0 |
| [Chăm sóc sau ngừng tuần hoàn](ibcc-doc/post-arrest.md) | [post-arrest](https://emcrit.org/ibcc/post-arrest/) | 18 | 651 | 10 | 74 |
| [Bệnh tim mạch khi mang thai và sau sinh](ibcc-doc/preg.md) | [preg](https://emcrit.org/ibcc/preg/) | 21 | 961 | 2 | 33 |
| [Tiếp cận đau ngực cấp](ibcc-doc/chest-pain.md) | [chest-pain](https://emcrit.org/ibcc/chest-pain/) | 7 | 195 | 1 | 5 |
| [Đọc điện tâm đồ 12 chuyển đạo](ibcc-doc/ecg.md) | [ecg](https://emcrit.org/ibcc/ecg/) | 104 | 4368 | 8 | 96 |
| [Tăng huyết áp cấp cứu](ibcc-doc/htn.md) | [htn](https://emcrit.org/ibcc/htn/) | 24 | 1501 | 8 | 48 |
| [Phân tầng nguy cơ trước phẫu thuật](ibcc-doc/preoperative.md) | [preoperative](https://emcrit.org/ibcc/preoperative/) | 6 | 315 | 6 | 7 |
| [Theo dõi sau phẫu thuật tim](ibcc-doc/cts.md) | [cts](https://emcrit.org/ibcc/cts/) | 53 | 1920 | 5 | 78 |
| [Đánh giá ngất và nguy cơ tim mạch](ibcc-doc/syncope.md) | [syncope](https://emcrit.org/ibcc/syncope/) | 7 | 316 | 0 | 6 |
| [Cơ chế và tác dụng của thuốc chống loạn nhịp](ibcc-doc/antiarrhythmic.md) | [antiarrhythmic](https://emcrit.org/ibcc/antiarrhythmic/) | 10 | 1048 | 10 | 49 |
| [Thuốc lợi tiểu và theo dõi đáp ứng](ibcc-doc/diurese.md) | [diurese](https://emcrit.org/ibcc/diurese/) | 10 | 811 | 3 | 65 |
| [Nhận diện và phân loại sốc](ibcc-doc/shock.md) | [shock](https://emcrit.org/ibcc/shock/) | 26 | 1264 | 8 | 71 |
| [Trao đổi oxy qua màng ngoài cơ thể (ECMO)](ibcc-doc/ecmo.md) | [ecmo](https://emcrit.org/ibcc/ecmo/) | 42 | 1799 | 0 | 112 |
| [Bóng đối xung động mạch chủ (IABP)](ibcc-doc/iabp.md) | [iabp](https://emcrit.org/ibcc/iabp/) | 9 | 175 | 9 | 14 |
| [Bơm hỗ trợ thất trái Impella](ibcc-doc/impella.md) | [impella](https://emcrit.org/ibcc/impella/) | 15 | 492 | 7 | 20 |
| [Thông tim phải và diễn giải huyết động](ibcc-doc/rhc.md) | [rhc](https://emcrit.org/ibcc/rhc/) | 14 | 484 | 16 | 32 |
| [Đánh giá nhịp tim chậm](ibcc-doc/bradycardia.md) | [bradycardia](https://emcrit.org/ibcc/bradycardia/) | 24 | 755 | 10 | 20 |
| [Hội chứng BRASH](ibcc-doc/brash.md) | [brash](https://emcrit.org/ibcc/brash/) | 7 | 219 | 3 | 21 |
| [Rung nhĩ và cuồng nhĩ ở người bệnh nặng](ibcc-doc/af.md) | [af](https://emcrit.org/ibcc/af/) | 16 | 321 | 10 | 54 |
| [Phân biệt các nhịp nhanh trên thất](ibcc-doc/svt.md) | [svt](https://emcrit.org/ibcc/svt/) | 16 | 757 | 13 | 21 |
| [Nhận diện loạn nhịp thất](ibcc-doc/storm.md) | [storm](https://emcrit.org/ibcc/storm/) | 22 | 709 | 18 | 48 |
| [Nhồi máu cơ tim týp 1](ibcc-doc/mi.md) | [mi](https://emcrit.org/ibcc/mi/) | 32 | 940 | 6 | 85 |
| [Phân biệt tổn thương và thiếu máu cơ tim](ibcc-doc/troponin.md) | [troponin](https://emcrit.org/ibcc/troponin/) | 8 | 318 | 6 | 18 |
| [Viêm cơ tim](ibcc-doc/myocarditis.md) | [myocarditis](https://emcrit.org/ibcc/myocarditis/) | 8 | 386 | 1 | 11 |
| [Chèn ép tim do dịch màng ngoài tim](ibcc-doc/tamponade.md) | [tamponade](https://emcrit.org/ibcc/tamponade/) | 18 | 299 | 11 | 14 |
| [Viêm màng ngoài tim](ibcc-doc/pericarditis.md) | [pericarditis](https://emcrit.org/ibcc/pericarditis/) | 14 | 308 | 1 | 13 |
| [Sốc nhiễm khuẩn](ibcc-doc/sepsis.md) | [sepsis](https://emcrit.org/ibcc/sepsis/) | 8 | 656 | 6 | 117 |
| [Hội chứng Takotsubo](ibcc-doc/takotsubo.md) | [takotsubo](https://emcrit.org/ibcc/takotsubo/) | 11 | 240 | 10 | 17 |
| [Suy thất trái mất bù cấp](ibcc-doc/chf.md) | [chf](https://emcrit.org/ibcc/chf/) | 14 | 654 | 8 | 67 |
| [Suy thất phải cấp](ibcc-doc/rv.md) | [rv](https://emcrit.org/ibcc/rv/) | 21 | 740 | 9 | 79 |
| [Phù phổi cấp do cường giao cảm (SCAPE)](ibcc-doc/scape.md) | [scape](https://emcrit.org/ibcc/scape/) | 11 | 162 | 6 | 30 |
| [Cấp cứu bệnh van tim](ibcc-doc/valves.md) | [valves](https://emcrit.org/ibcc/valves/) | 7 | 713 | 6 | 21 |
| [Bóc tách động mạch chủ](ibcc-doc/aortic-dissection.md) | [aortic-dissection](https://emcrit.org/ibcc/aortic-dissection/) | 17 | 394 | 3 | 11 |
| [Viêm nội tâm mạc nhiễm khuẩn](ibcc-doc/endo.md) | [endo](https://emcrit.org/ibcc/endo/) | 13 | 463 | 6 | 30 |
| [Tắc nghẽn đường ra thất trái kiểu động (LVOTO)](ibcc-doc/lvoto.md) | [lvoto](https://emcrit.org/ibcc/lvoto/) | 7 | 79 | 8 | 8 |
| [Cơn suy thượng thận cấp](ibcc-doc/adrenal-crisis.md) | [adrenal-crisis](https://emcrit.org/ibcc/adrenal-crisis/) | 10 | 483 | 10 | 22 |
| [Nhiễm toan ceton do đái tháo đường (DKA)](ibcc-doc/dka.md) | [dka](https://emcrit.org/ibcc/dka/) | 15 | 435 | 1 | 35 |
| [Tình trạng tăng đường huyết tăng áp lực thẩm thấu (HHS)](ibcc-doc/hhs.md) | [hhs](https://emcrit.org/ibcc/hhs/) | 9 | 173 | 6 | 10 |
| [Kiểm soát đường huyết tại ICU](ibcc-doc/glucose.md) | [glucose](https://emcrit.org/ibcc/glucose/) | 12 | 303 | 15 | 39 |
| [Hạ đường huyết](ibcc-doc/hypoglycemia.md) | [hypoglycemia](https://emcrit.org/ibcc/hypoglycemia/) | 11 | 283 | 4 | 11 |
| [Cơn bão giáp](ibcc-doc/tstorm.md) | [tstorm](https://emcrit.org/ibcc/tstorm/) | 7 | 313 | 4 | 23 |
| [Suy giáp mất bù nặng và hôn mê phù niêm](ibcc-doc/myxedema.md) | [myxedema](https://emcrit.org/ibcc/myxedema/) | 9 | 343 | 2 | 13 |
| [Hội chứng chèn ép khoang bụng](ibcc-doc/abdominal-compartment-syndrome.md) | [abdominal-compartment-syndrome](https://emcrit.org/ibcc/abdominal-compartment-syndrome/) | 6 | 174 | 3 | 18 |
| [Nhiễm khuẩn đường mật và viêm túi mật](ibcc-doc/biliary.md) | [biliary](https://emcrit.org/ibcc/biliary/) | 13 | 405 | 3 | 29 |
| [Xuất huyết tiêu hóa cấp](ibcc-doc/gib.md) | [gib](https://emcrit.org/ibcc/gib/) | 12 | 464 | 4 | 33 |
| [Buồn nôn và thuốc chống nôn](ibcc-doc/antiemetic.md) | [antiemetic](https://emcrit.org/ibcc/antiemetic/) | 15 | 873 | 10 | 46 |
| [Nhiễm Clostridioides difficile](ibcc-doc/cdiff.md) | [cdiff](https://emcrit.org/ibcc/cdiff/) | 10 | 230 | 2 | 26 |
| [Táo bón trong hồi sức](ibcc-doc/constipation.md) | [constipation](https://emcrit.org/ibcc/constipation/) | 10 | 225 | 1 | 17 |
| [Liệt dạ dày và chậm làm rỗng dạ dày](ibcc-doc/gastroparesis.md) | [gastroparesis](https://emcrit.org/ibcc/gastroparesis/) | 8 | 118 | 0 | 12 |
| [Liệt ruột cơ năng](ibcc-doc/ileus.md) | [ileus](https://emcrit.org/ibcc/ileus/) | 9 | 80 | 4 | 14 |
| [Giả tắc đại tràng cấp (hội chứng Ogilvie)](ibcc-doc/oglivie.md) | [oglivie](https://emcrit.org/ibcc/oglivie/) | 7 | 231 | 3 | 23 |
| [Suy gan cấp (ALF)](ibcc-doc/alf.md) | [alf](https://emcrit.org/ibcc/alf/) | 14 | 468 | 0 | 27 |
| [Suy gan cấp trên nền bệnh gan mạn (ACLF)](ibcc-doc/aclf.md) | [aclf](https://emcrit.org/ibcc/aclf/) | 5 | 307 | 0 | 39 |
| [Rối loạn đông máu trong xơ gan và suy gan](ibcc-doc/cirrhosis.md) | [cirrhosis](https://emcrit.org/ibcc/cirrhosis/) | 8 | 316 | 5 | 42 |
| [Bệnh não gan trong xơ gan và suy gan mạn](ibcc-doc/HE.md) | [HE](https://emcrit.org/ibcc/HE/) | 9 | 230 | 3 | 30 |
| [Tổn thương thận cấp (AKI) và thiểu niệu](ibcc-doc/aki.md) | [aki](https://emcrit.org/ibcc/aki/) | 14 | 629 | 8 | 60 |
| [Tiếp cận các vấn đề tiêu hóa thường gặp](ibcc-doc/gi.md) | [gi](https://emcrit.org/ibcc/gi/) | 3 | 247 | 0 | 4 |
| [Viêm phúc mạc nhiễm khuẩn tự phát (SBP)](ibcc-doc/sbp.md) | [sbp](https://emcrit.org/ibcc/sbp/) | 6 | 152 | 1 | 12 |
| [Dinh dưỡng cho người bệnh hồi sức](ibcc-doc/food.md) | [food](https://emcrit.org/ibcc/food/) | 12 | 284 | 7 | 30 |
| [Hội chứng nuôi ăn lại](ibcc-doc/refeeding.md) | [refeeding](https://emcrit.org/ibcc/refeeding/) | 8 | 108 | 4 | 13 |
| [Viêm tụy cấp](ibcc-doc/pancreatitis.md) | [pancreatitis](https://emcrit.org/ibcc/pancreatitis/) | 16 | 512 | 8 | 64 |
| [Đọc công thức máu (CBC)](ibcc-doc/cbc.md) | [cbc](https://emcrit.org/ibcc/cbc/) | 25 | 1676 | 12 | 62 |
| [Thiếu máu và mục tiêu hemoglobin khi truyền hồng cầu](ibcc-doc/transfusion.md) | [transfusion](https://emcrit.org/ibcc/transfusion/) | 14 | 890 | 9 | 31 |
| [Quy trình truyền máu khối lượng lớn (MTP)](ibcc-doc/mtp.md) | [mtp](https://emcrit.org/ibcc/mtp/) | 4 | 203 | 2 | 19 |
| [Hội chứng ngực cấp trong bệnh hồng cầu hình liềm](ibcc-doc/sickle-chest.md) | [sickle-chest](https://emcrit.org/ibcc/sickle-chest/) | 10 | 239 | 2 | 31 |
| [Đảo ngược tác dụng thuốc chống đông](ibcc-doc/reverse.md) | [reverse](https://emcrit.org/ibcc/reverse/) | 20 | 643 | 3 | 68 |
| [Thuốc chống đông đường tiêm](ibcc-doc/heparin.md) | [heparin](https://emcrit.org/ibcc/heparin/) | 18 | 1269 | 6 | 105 |
| [Xét nghiệm đông máu thường quy và đàn hồi đồ cục máu (TEG)](ibcc-doc/coag.md) | [coag](https://emcrit.org/ibcc/coag/) | 12 | 302 | 12 | 27 |
| [Đông máu nội mạch lan tỏa (DIC)](ibcc-doc/dic.md) | [dic](https://emcrit.org/ibcc/dic/) | 14 | 463 | 14 | 50 |
| [Bạch cầu cấp tiền tủy bào (APL)](ibcc-doc/apl.md) | [apl](https://emcrit.org/ibcc/apl/) | 12 | 258 | 3 | 19 |
| [Biến chứng sau liệu pháp tế bào CAR-T (CRS và ICANS)](ibcc-doc/cart.md) | [cart](https://emcrit.org/ibcc/cart/) | 6 | 427 | 7 | 59 |
| [Độc tính miễn dịch của thuốc ức chế điểm kiểm soát miễn dịch](ibcc-doc/checkpoint.md) | [checkpoint](https://emcrit.org/ibcc/checkpoint/) | 8 | 604 | 6 | 43 |
| [Cấp cứu thần kinh ở người bệnh ung thư](ibcc-doc/onc.md) | [onc](https://emcrit.org/ibcc/onc/) | 16 | 642 | 2 | 45 |
| [Hội chứng ly giải khối u (TLS)](ibcc-doc/tls.md) | [tls](https://emcrit.org/ibcc/tls/) | 7 | 243 | 4 | 13 |
| [Tiếp cận giảm tiểu cầu](ibcc-doc/thrombocytopenia.md) | [thrombocytopenia](https://emcrit.org/ibcc/thrombocytopenia/) | 8 | 615 | 4 | 40 |
| [Hội chứng kháng phospholipid thể thảm khốc (CAPS)](ibcc-doc/caps.md) | [caps](https://emcrit.org/ibcc/caps/) | 10 | 205 | 4 | 14 |
| [Hội chứng thực bào máu (HLH)](ibcc-doc/hlh.md) | [hlh](https://emcrit.org/ibcc/hlh/) | 13 | 330 | 7 | 47 |
| [Bệnh vi mạch huyết khối (TMA), gồm TTP và HUS](ibcc-doc/tma.md) | [tma](https://emcrit.org/ibcc/tma/) | 4 | 585 | 3 | 41 |
| [Kháng sinh trong hồi sức](ibcc-doc/antibiotics.md) | [antibiotics](https://emcrit.org/ibcc/antibiotics/) | 37 | 2623 | 0 | 193 |
| [Thuốc kháng nấm và kháng virus](ibcc-doc/antifungal.md) | [antifungal](https://emcrit.org/ibcc/antifungal/) | 12 | 723 | 4 | 54 |
| [Vi khuẩn gây bệnh và đặc điểm đề kháng](ibcc-doc/other-bacteria.md) | [other-bacteria](https://emcrit.org/ibcc/other-bacteria/) | 25 | 1052 | 1 | 70 |
| [Quản lý sử dụng kháng sinh](ibcc-doc/ams.md) | [ams](https://emcrit.org/ibcc/ams/) | 11 | 569 | 3 | 175 |
| [Dị ứng kháng sinh beta-lactam](ibcc-doc/penicillin.md) | [penicillin](https://emcrit.org/ibcc/penicillin/) | 9 | 358 | 10 | 39 |
| [Tiếp cận sốt trong ICU](ibcc-doc/fever.md) | [fever](https://emcrit.org/ibcc/fever/) | 4 | 308 | 1 | 22 |
| [Ghi ảnh nhiệt hồng ngoại tại giường (POCIT)](ibcc-doc/pocit.md) | [pocit](https://emcrit.org/ibcc/pocit/) | 14 | 119 | 6 | 28 |
| [Nhiễm nấm Candida](ibcc-doc/candida.md) | [candida](https://emcrit.org/ibcc/candida/) | 8 | 281 | 8 | 26 |
| [Viêm nắp thanh quản](ibcc-doc/epiglottitis.md) | [epiglottitis](https://emcrit.org/ibcc/epiglottitis/) | 9 | 117 | 7 | 12 |
| [Cúm nặng trong hồi sức](ibcc-doc/influenza.md) | [influenza](https://emcrit.org/ibcc/influenza/) | 11 | 356 | 6 | 74 |
| [Nhiễm khuẩn liên quan catheter nội mạch](ibcc-doc/line.md) | [line](https://emcrit.org/ibcc/line/) | 14 | 252 | 7 | 18 |
| [Bệnh sởi](ibcc-doc/measles.md) | [measles](https://emcrit.org/ibcc/measles/) | 7 | 327 | 4 | 44 |
| [Tiếp cận nhiễm trùng hệ thần kinh trung ương](ibcc-doc/id.md) | [id](https://emcrit.org/ibcc/id/) | 25 | 882 | 13 | 91 |
| [Viêm cân mạc hoại tử](ibcc-doc/necfas.md) | [necfas](https://emcrit.org/ibcc/necfas/) | 5 | 463 | 2 | 27 |
| [Nhiễm Aspergillus phổi xâm lấn](ibcc-doc/aspergillosis.md) | [aspergillosis](https://emcrit.org/ibcc/aspergillosis/) | 16 | 539 | 6 | 62 |
| [Viêm phổi mắc phải tại cộng đồng (CAP)](ibcc-doc/cap.md) | [cap](https://emcrit.org/ibcc/cap/) | 14 | 631 | 5 | 49 |
| [Viêm phổi do Pneumocystis jirovecii (PJP)](ibcc-doc/pjp.md) | [pjp](https://emcrit.org/ibcc/pjp/) | 13 | 149 | 8 | 26 |
| [Viêm phổi liên quan thở máy (VAP)](ibcc-doc/vap.md) | [vap](https://emcrit.org/ibcc/vap/) | 12 | 204 | 9 | 18 |
| [Bệnh lây truyền qua ve](ibcc-doc/tick.md) | [tick](https://emcrit.org/ibcc/tick/) | 10 | 289 | 7 | 18 |
| [Hội chứng sốc nhiễm độc (TSS)](ibcc-doc/tss.md) | [tss](https://emcrit.org/ibcc/tss/) | 13 | 219 | 10 | 27 |
| [Nhiễm khuẩn huyết từ đường tiết niệu mắc tại cộng đồng](ibcc-doc/urosepsis.md) | [urosepsis](https://emcrit.org/ibcc/urosepsis/) | 17 | 251 | 5 | 30 |
| [Nhiễm trùng tiết niệu liên quan ống thông (CAUTI)](ibcc-doc/cauti.md) | [cauti](https://emcrit.org/ibcc/cauti/) | 5 | 84 | 9 | 16 |
| [Chẩn đoán rối loạn toan kiềm chuyển hóa và toan chuyển hóa tăng khoảng trống anion](ibcc-doc/agma.md) | [agma](https://emcrit.org/ibcc/agma/) | 7 | 385 | 4 | 25 |
| [Toan chuyển hóa khoảng trống anion bình thường (NAGMA)](ibcc-doc/nagma.md) | [nagma](https://emcrit.org/ibcc/nagma/) | 7 | 179 | 9 | 20 |
| [Kiềm chuyển hóa](ibcc-doc/metabolic-alkalosis.md) | [metabolic-alkalosis](https://emcrit.org/ibcc/metabolic-alkalosis/) | 7 | 187 | 3 | 7 |
| [Toan hô hấp do tăng CO₂ máu](ibcc-doc/hypercapnia.md) | [hypercapnia](https://emcrit.org/ibcc/hypercapnia/) | 11 | 229 | 6 | 3 |
| [Ước tính mức lọc cầu thận (GFR)](ibcc-doc/gfr.md) | [gfr](https://emcrit.org/ibcc/gfr/) | 8 | 149 | 1 | 21 |
| [Tiêu cơ vân](ibcc-doc/rhabdo.md) | [rhabdo](https://emcrit.org/ibcc/rhabdo/) | 11 | 273 | 12 | 16 |
| [Đánh giá nguy cơ tổn thương thận sau dùng thuốc cản quang](ibcc-doc/contrast.md) | [contrast](https://emcrit.org/ibcc/contrast/) | 7 | 60 | 16 | 25 |
| [Tăng natri máu](ibcc-doc/hypernatremia.md) | [hypernatremia](https://emcrit.org/ibcc/hypernatremia/) | 12 | 251 | 5 | 14 |
| [Hạ natri máu](ibcc-doc/hyponatremia.md) | [hyponatremia](https://emcrit.org/ibcc/hyponatremia/) | 16 | 541 | 6 | 25 |
| [Hạ kali máu](ibcc-doc/hypokalemia.md) | [hypokalemia](https://emcrit.org/ibcc/hypokalemia/) | 13 | 318 | 3 | 23 |
| [Tăng kali máu](ibcc-doc/hyperkalemia.md) | [hyperkalemia](https://emcrit.org/ibcc/hyperkalemia/) | 14 | 300 | 4 | 27 |
| [Hạ canxi máu](ibcc-doc/hypocalcemia.md) | [hypocalcemia](https://emcrit.org/ibcc/hypocalcemia/) | 10 | 294 | 5 | 13 |
| [Tăng canxi máu](ibcc-doc/hypercalcemia.md) | [hypercalcemia](https://emcrit.org/ibcc/hypercalcemia/) | 7 | 260 | 4 | 11 |
| [Hạ magnesi máu](ibcc-doc/hypomagnesemia.md) | [hypomagnesemia](https://emcrit.org/ibcc/hypomagnesemia/) | 9 | 276 | 7 | 16 |
| [Tăng magnesi máu](ibcc-doc/hypermagnesemia.md) | [hypermagnesemia](https://emcrit.org/ibcc/hypermagnesemia/) | 5 | 55 | 4 | 3 |
| [Hạ phosphat máu](ibcc-doc/hypophos.md) | [hypophos](https://emcrit.org/ibcc/hypophos/) | 5 | 139 | 4 | 9 |
| [Tăng phosphat máu](ibcc-doc/hyperphos.md) | [hyperphos](https://emcrit.org/ibcc/hyperphos/) | 4 | 64 | 2 | 2 |
| [Sinh lý thận và các đoạn của nephron](ibcc-doc/nephron.md) | [nephron](https://emcrit.org/ibcc/nephron/) | 7 | 229 | 17 | 6 |
| [Lựa chọn dịch truyền và hồi sức theo pH](ibcc-doc/fluid.md) | [fluid](https://emcrit.org/ibcc/fluid/) | 16 | 460 | 12 | 46 |
| [Rối loạn ý thức, từ sảng đến hôn mê](ibcc-doc/coma.md) | [coma](https://emcrit.org/ibcc/coma/) | 13 | 504 | 7 | 42 |
| [Đánh giá chết não](ibcc-doc/brain-death.md) | [brain-death](https://emcrit.org/ibcc/brain-death/) | 11 | 254 | 4 | 13 |
| [Thiếu sót thần kinh khu trú](ibcc-doc/focal-deficit.md) | [focal-deficit](https://emcrit.org/ibcc/focal-deficit/) | 6 | 162 | 0 | 8 |
| [Đau đầu cấp và dấu hiệu cảnh báo](ibcc-doc/headache.md) | [headache](https://emcrit.org/ibcc/headache/) | 3 | 655 | 1 | 25 |
| [Tăng áp lực nội sọ (ICP)](ibcc-doc/icp.md) | [icp](https://emcrit.org/ibcc/icp/) | 24 | 581 | 10 | 50 |
| [Cấp cứu thần kinh trong thai kỳ và hậu sản](ibcc-doc/ob.md) | [ob](https://emcrit.org/ibcc/ob/) | 8 | 163 | 3 | 18 |
| [Tiếp cận người bệnh yếu cơ](ibcc-doc/nm.md) | [nm](https://emcrit.org/ibcc/nm/) | 16 | 935 | 5 | 48 |
| [Đọc điện não đồ (EEG) trong hồi sức](ibcc-doc/eeg.md) | [eeg](https://emcrit.org/ibcc/eeg/) | 20 | 610 | 36 | 49 |
| [Khám thần kinh tại giường](ibcc-doc/exam.md) | [exam](https://emcrit.org/ibcc/exam/) | 39 | 877 | 25 | 41 |
| [Chẩn đoán hình ảnh thần kinh](ibcc-doc/rads.md) | [rads](https://emcrit.org/ibcc/rads/) | 15 | 429 | 23 | 28 |
| [Siêu âm thần kinh và Doppler xuyên sọ](ibcc-doc/sono.md) | [sono](https://emcrit.org/ibcc/sono/) | 10 | 257 | 14 | 36 |
| [Đo phản xạ đồng tử định lượng](ibcc-doc/pupil.md) | [pupil](https://emcrit.org/ibcc/pupil/) | 16 | 570 | 15 | 32 |
| [Giảm đau và an thần tại ICU](ibcc-doc/pain.md) | [pain](https://emcrit.org/ibcc/pain/) | 16 | 1691 | 2 | 142 |
| [Áp xe não](ibcc-doc/ba.md) | [ba](https://emcrit.org/ibcc/ba/) | 7 | 320 | 7 | 20 |
| [Áp xe ngoài màng cứng cột sống (SEA)](ibcc-doc/sea.md) | [sea](https://emcrit.org/ibcc/sea/) | 6 | 158 | 5 | 14 |
| [Biểu hiện thần kinh của nhiễm Legionella và Mycoplasma](ibcc-doc/bacterial-pneumonia.md) | [bacterial-pneumonia](https://emcrit.org/ibcc/bacterial-pneumonia/) | 7 | 470 | 12 | 48 |
| [Nhiễm Listeria, bệnh Lyme và giang mai thần kinh](ibcc-doc/bacteria.md) | [bacteria](https://emcrit.org/ibcc/bacteria/) | 3 | 219 | 5 | 35 |
| [Nhiễm Nocardia ở phổi](ibcc-doc/nocardia.md) | [nocardia](https://emcrit.org/ibcc/nocardia/) | 6 | 168 | 6 | 19 |
| [Lao phổi](ibcc-doc/tuberculosis.md) | [tuberculosis](https://emcrit.org/ibcc/tuberculosis/) | 17 | 554 | 9 | 49 |
| [Nhiễm Cryptococcus ở phổi](ibcc-doc/cryptococcus.md) | [cryptococcus](https://emcrit.org/ibcc/cryptococcus/) | 7 | 166 | 7 | 33 |
| [Nhiễm Histoplasma ở phổi](ibcc-doc/histoplasmosis.md) | [histoplasmosis](https://emcrit.org/ibcc/histoplasmosis/) | 15 | 485 | 5 | 34 |
| [Nhiễm Blastomyces ở phổi](ibcc-doc/blastomycosis.md) | [blastomycosis](https://emcrit.org/ibcc/blastomycosis/) | 8 | 183 | 11 | 27 |
| [Nhiễm Coccidioides ở phổi](ibcc-doc/cocci.md) | [cocci](https://emcrit.org/ibcc/cocci/) | 11 | 329 | 7 | 27 |
| [Ký sinh trùng thần kinh và bệnh Creutzfeldt–Jakob](ibcc-doc/parasite.md) | [parasite](https://emcrit.org/ibcc/parasite/) | 3 | 192 | 7 | 21 |
| [Nhiễm virus hệ thần kinh trung ương](ibcc-doc/virus.md) | [virus](https://emcrit.org/ibcc/virus/) | 11 | 452 | 12 | 44 |
| [Viêm não tự miễn](ibcc-doc/ae.md) | [ae](https://emcrit.org/ibcc/ae/) | 14 | 857 | 14 | 40 |
| [Các bệnh mất myelin cấp tính](ibcc-doc/myelin.md) | [myelin](https://emcrit.org/ibcc/myelin/) | 15 | 612 | 19 | 42 |
| [Rối loạn vận động trong ICU](ibcc-doc/move.md) | [move](https://emcrit.org/ibcc/move/) | 13 | 533 | 6 | 24 |
| [Ngộ độc và hội chứng cai baclofen](ibcc-doc/baclofen.md) | [baclofen](https://emcrit.org/ibcc/baclofen/) | 3 | 239 | 0 | 16 |
| [Hội chứng căng trương lực và sảng chồng lấp (DCOS)](ibcc-doc/catatonia.md) | [catatonia](https://emcrit.org/ibcc/catatonia/) | 12 | 466 | 4 | 43 |
| [Hội chứng serotonin](ibcc-doc/serotonin.md) | [serotonin](https://emcrit.org/ibcc/serotonin/) | 11 | 246 | 7 | 24 |
| [Tăng thân nhiệt ác tính liên quan gây mê](ibcc-doc/mh.md) | [mh](https://emcrit.org/ibcc/mh/) | 3 | 117 | 0 | 6 |
| [Hội chứng an thần kinh ác tính (NMS)](ibcc-doc/nms.md) | [nms](https://emcrit.org/ibcc/nms/) | 11 | 413 | 0 | 34 |
| [Hội chứng Guillain–Barré (GBS)](ibcc-doc/gbs.md) | [gbs](https://emcrit.org/ibcc/gbs/) | 14 | 424 | 4 | 35 |
| [Cơn nhược cơ](ibcc-doc/myasthenia.md) | [myasthenia](https://emcrit.org/ibcc/myasthenia/) | 9 | 292 | 2 | 45 |
| [Dẫn lưu não thất ra ngoài (EVD)](ibcc-doc/evd.md) | [evd](https://emcrit.org/ibcc/evd/) | 9 | 243 | 3 | 31 |
| [Hồi sức sau phẫu thuật thần kinh hoặc can thiệp nội mạch](ibcc-doc/crani.md) | [crani](https://emcrit.org/ibcc/crani/) | 20 | 619 | 5 | 22 |
| [Trạng thái động kinh co giật](ibcc-doc/sz.md) | [sz](https://emcrit.org/ibcc/sz/) | 23 | 1598 | 7 | 119 |
| [Trạng thái động kinh không co giật (NCSE)](ibcc-doc/ncse.md) | [ncse](https://emcrit.org/ibcc/ncse/) | 9 | 310 | 3 | 24 |
| [Tiếp cận bệnh lý tủy sống](ibcc-doc/cord.md) | [cord](https://emcrit.org/ibcc/cord/) | 13 | 567 | 17 | 35 |
| [Chấn thương tủy sống và các dạng sốc](ibcc-doc/sci.md) | [sci](https://emcrit.org/ibcc/sci/) | 14 | 249 | 7 | 24 |
| [Hội chứng cai rượu](ibcc-doc/etoh.md) | [etoh](https://emcrit.org/ibcc/etoh/) | 21 | 618 | 15 | 33 |
| [Tăng amoniac máu](ibcc-doc/nh3.md) | [nh3](https://emcrit.org/ibcc/nh3/) | 6 | 289 | 5 | 13 |
| [Bệnh não Wernicke do thiếu vitamin B1](ibcc-doc/wernicke.md) | [wernicke](https://emcrit.org/ibcc/wernicke/) | 12 | 331 | 9 | 44 |
| [Chấn thương sọ não (TBI)](ibcc-doc/tbi.md) | [tbi](https://emcrit.org/ibcc/tbi/) | 12 | 516 | 5 | 42 |
| [Tăng hoạt giao cảm kịch phát (PSH)](ibcc-doc/psh.md) | [psh](https://emcrit.org/ibcc/psh/) | 9 | 153 | 3 | 14 |
| [Phù phổi do nguyên nhân thần kinh](ibcc-doc/npe.md) | [npe](https://emcrit.org/ibcc/npe/) | 7 | 150 | 3 | 14 |
| [Đột quỵ thiếu máu não cấp (AIS)](ibcc-doc/ais.md) | [ais](https://emcrit.org/ibcc/ais/) | 24 | 723 | 16 | 54 |
| [Huyết khối tĩnh mạch não (CVT)](ibcc-doc/cvt.md) | [cvt](https://emcrit.org/ibcc/cvt/) | 8 | 245 | 8 | 24 |
| [Bóc tách động mạch cảnh và động mạch đốt sống](ibcc-doc/dissection.md) | [dissection](https://emcrit.org/ibcc/dissection/) | 5 | 171 | 6 | 12 |
| [Xuất huyết trong nhu mô não (ICH)](ibcc-doc/ICH.md) | [ICH](https://emcrit.org/ibcc/ICH/) | 10 | 411 | 6 | 47 |
| [Xuất huyết dưới nhện (SAH)](ibcc-doc/sah.md) | [sah](https://emcrit.org/ibcc/sah/) | 12 | 587 | 6 | 57 |
| [Hội chứng bệnh não sau có hồi phục (PRES)](ibcc-doc/pres.md) | [pres](https://emcrit.org/ibcc/pres/) | 9 | 241 | 4 | 19 |
| [Hội chứng co mạch não có hồi phục (RCVS)](ibcc-doc/rcvs.md) | [rcvs](https://emcrit.org/ibcc/rcvs/) | 9 | 311 | 5 | 16 |
| [Tiền sản giật và hội chứng HELLP](ibcc-doc/preeclampsia.md) | [preeclampsia](https://emcrit.org/ibcc/preeclampsia/) | 5 | 243 | 3 | 32 |
| [Sổ tay thuốc hồi sức theo tên hoạt chất](ibcc-doc/drugs.md) | [drugs](https://emcrit.org/ibcc/drugs/) | 23 | 397 | 1 | 4 |
| [Dược động học và tương tác thuốc trong ICU](ibcc-doc/pharmacokinetics.md) | [pharmacokinetics](https://emcrit.org/ibcc/pharmacokinetics/) | 16 | 933 | 12 | 37 |
| [Digoxin và theo dõi độc tính](ibcc-doc/dig.md) | [dig](https://emcrit.org/ibcc/dig/) | 10 | 323 | 2 | 18 |
| [Thuốc chống loạn thần trong chăm sóc cấp tính](ibcc-doc/delirium.md) | [delirium](https://emcrit.org/ibcc/delirium/) | 6 | 646 | 12 | 48 |
| [Rối loạn sử dụng opioid và hội chứng cai](ibcc-doc/buprenorphine.md) | [buprenorphine](https://emcrit.org/ibcc/buprenorphine/) | 10 | 451 | 3 | 33 |
| [Thuốc phong bế thần kinh cơ và theo dõi giãn cơ](ibcc-doc/paralysis.md) | [paralysis](https://emcrit.org/ibcc/paralysis/) | 9 | 392 | 0 | 22 |
| [Thuốc ức chế miễn dịch ở người ghép tạng](ibcc-doc/immunosuppression.md) | [immunosuppression](https://emcrit.org/ibcc/immunosuppression/) | 6 | 486 | 3 | 40 |
| [Thuốc hỗ trợ cai thuốc lá và hội chứng cai nicotin](ibcc-doc/smoking-cessation.md) | [smoking-cessation](https://emcrit.org/ibcc/smoking-cessation/) | 5 | 196 | 0 | 16 |
| [Tiếp cận nhiễm trùng phổi](ibcc-doc/pulm-id.md) | [pulm-id](https://emcrit.org/ibcc/pulm-id/) | 21 | 1370 | 18 | 96 |
| [Hội chứng suy hô hấp cấp tiến triển (ARDS)](ibcc-doc/ards.md) | [ards](https://emcrit.org/ibcc/ards/) | 19 | 329 | 6 | 71 |
| [Bệnh phổi tăng bạch cầu ái toan](ibcc-doc/eosinophil.md) | [eosinophil](https://emcrit.org/ibcc/eosinophil/) | 14 | 1388 | 14 | 92 |
| [Ho ra máu và nguy cơ tắc đường thở](ibcc-doc/hemoptysis.md) | [hemoptysis](https://emcrit.org/ibcc/hemoptysis/) | 11 | 250 | 3 | 20 |
| [Xuất huyết phế nang lan tỏa (DAH)](ibcc-doc/dah.md) | [dah](https://emcrit.org/ibcc/dah/) | 15 | 457 | 8 | 34 |
| [Khí máu động mạch, tĩnh mạch và đo SpO₂](ibcc-doc/vbg.md) | [vbg](https://emcrit.org/ibcc/vbg/) | 10 | 155 | 12 | 36 |
| [Theo dõi sóng thán đồ và CO₂ cuối thì thở ra](ibcc-doc/co2.md) | [co2](https://emcrit.org/ibcc/co2/) | 3 | 215 | 12 | 21 |
| [Đọc kết quả thăm dò chức năng hô hấp](ibcc-doc/pfts.md) | [pfts](https://emcrit.org/ibcc/pfts/) | 13 | 359 | 7 | 15 |
| [Dấu hiệu khám hô hấp tại giường](ibcc-doc/bedside.md) | [bedside](https://emcrit.org/ibcc/bedside/) | 6 | 328 | 3 | 26 |
| [Đọc X-quang và CT lồng ngực có hệ thống](ibcc-doc/cxr.md) | [cxr](https://emcrit.org/ibcc/cxr/) | 27 | 417 | 36 | 52 |
| [Xẹp phổi và dấu hiệu mất thể tích](ibcc-doc/atelectasis.md) | [atelectasis](https://emcrit.org/ibcc/atelectasis/) | 11 | 243 | 10 | 16 |
| [Tổn thương tạo hang ở phổi](ibcc-doc/cavitation.md) | [cavitation](https://emcrit.org/ibcc/cavitation/) | 3 | 155 | 6 | 17 |
| [Đông đặc nhu mô phổi](ibcc-doc/consolidation.md) | [consolidation](https://emcrit.org/ibcc/consolidation/) | 10 | 189 | 6 | 24 |
| [Bệnh phổi dạng nang](ibcc-doc/cystic.md) | [cystic](https://emcrit.org/ibcc/cystic/) | 10 | 675 | 10 | 36 |
| [Phân bố tổn thương phổi trên hình ảnh](ibcc-doc/distribution.md) | [distribution](https://emcrit.org/ibcc/distribution/) | 6 | 153 | 5 | 23 |
| [Hình kính mờ trên CT phổi (GGO)](ibcc-doc/ggo.md) | [ggo](https://emcrit.org/ibcc/ggo/) | 6 | 189 | 7 | 16 |
| [Hạch rốn phổi và trung thất to](ibcc-doc/lymphadenopathy.md) | [lymphadenopathy](https://emcrit.org/ibcc/lymphadenopathy/) | 5 | 267 | 3 | 22 |
| [Các kiểu phân bố nốt phổi](ibcc-doc/nodule.md) | [nodule](https://emcrit.org/ibcc/nodule/) | 10 | 324 | 7 | 33 |
| [Tổn thương dạng lưới trên CT phổi](ibcc-doc/reticular.md) | [reticular](https://emcrit.org/ibcc/reticular/) | 3 | 252 | 3 | 20 |
| [Kỹ thuật làm sạch đường thở và hỗ trợ ho](ibcc-doc/airway-clearance.md) | [airway-clearance](https://emcrit.org/ibcc/airway-clearance/) | 4 | 184 | 4 | 26 |
| [Thông khí giải phóng áp lực đường thở (APRV)](ibcc-doc/aprv.md) | [aprv](https://emcrit.org/ibcc/aprv/) | 5 | 286 | 2 | 16 |
| [Đánh giá trước khi rút ống nội khí quản](ibcc-doc/extubation.md) | [extubation](https://emcrit.org/ibcc/extubation/) | 12 | 270 | 2 | 21 |
| [Đặt nội khí quản ở người bệnh nặng](ibcc-doc/tube.md) | [tube](https://emcrit.org/ibcc/tube/) | 15 | 668 | 12 | 48 |
| [Hỗ trợ hô hấp không xâm lấn (HFNC, CPAP, BiPAP)](ibcc-doc/support.md) | [support](https://emcrit.org/ibcc/support/) | 13 | 458 | 3 | 39 |
| [Thuốc giãn mạch phổi đường hít](ibcc-doc/pulmvaso.md) | [pulmvaso](https://emcrit.org/ibcc/pulmvaso/) | 12 | 300 | 5 | 42 |
| [Ghép phổi và biến chứng sau ghép](ibcc-doc/lt.md) | [lt](https://emcrit.org/ibcc/lt/) | 10 | 455 | 1 | 16 |
| [Hen phế quản tại phòng khám và khoa nội trú](ibcc-doc/asthma-2.md) | [asthma-2](https://emcrit.org/ibcc/asthma-2/) | 26 | 707 | 11 | 27 |
| [Cơn hen nặng cần hồi sức tích cực](ibcc-doc/asthma.md) | [asthma](https://emcrit.org/ibcc/asthma/) | 10 | 375 | 3 | 44 |
| [Giãn phế quản và nhận diện đợt cấp](ibcc-doc/bronchiectasis.md) | [bronchiectasis](https://emcrit.org/ibcc/bronchiectasis/) | 13 | 325 | 2 | 27 |
| [Viêm tiểu phế quản ở người lớn](ibcc-doc/bronchiolitis.md) | [bronchiolitis](https://emcrit.org/ibcc/bronchiolitis/) | 5 | 307 | 2 | 26 |
| [Bệnh phổi tắc nghẽn mạn tính (COPD) tại phòng khám và khoa nội trú](ibcc-doc/copd.md) | [copd](https://emcrit.org/ibcc/copd/) | 23 | 722 | 11 | 51 |
| [Đợt cấp COPD trong hồi sức tích cực](ibcc-doc/AECOPD.md) | [AECOPD](https://emcrit.org/ibcc/AECOPD/) | 3 | 169 | 2 | 15 |
| [Đợt cấp hô hấp ở người bệnh xơ nang](ibcc-doc/cystic-fibrosis.md) | [cystic-fibrosis](https://emcrit.org/ibcc/cystic-fibrosis/) | 6 | 219 | 2 | 32 |
| [Bệnh lý đường thở trên và hẹp khí quản](ibcc-doc/airway.md) | [airway](https://emcrit.org/ibcc/airway/) | 15 | 559 | 14 | 26 |
| [Rối loạn vận động dây thanh (VCD)](ibcc-doc/vcd.md) | [vcd](https://emcrit.org/ibcc/vcd/) | 7 | 136 | 4 | 9 |
| [Các hội chứng hít sặc](ibcc-doc/aspiration.md) | [aspiration](https://emcrit.org/ibcc/aspiration/) | 8 | 252 | 4 | 23 |
| [Tổn thương phổi do thuốc](ibcc-doc/drug-induced-lung-disease.md) | [drug-induced-lung-disease](https://emcrit.org/ibcc/drug-induced-lung-disease/) | 10 | 225 | 1 | 16 |
| [Tổn thương phổi liên quan thuốc lá điện tử (EVALI)](ibcc-doc/evali.md) | [evali](https://emcrit.org/ibcc/evali/) | 9 | 110 | 7 | 22 |
| [Bệnh bụi phổi nghề nghiệp](ibcc-doc/pneumoconiosis.md) | [pneumoconiosis](https://emcrit.org/ibcc/pneumoconiosis/) | 10 | 367 | 4 | 22 |
| [Viêm phổi mắc phải tại bệnh viện (HAP)](ibcc-doc/hap.md) | [hap](https://emcrit.org/ibcc/hap/) | 8 | 168 | 5 | 19 |
| [Áp xe phổi](ibcc-doc/lung-abscess.md) | [lung-abscess](https://emcrit.org/ibcc/lung-abscess/) | 7 | 203 | 0 | 14 |
| [Nhiễm Actinomyces ở ngực](ibcc-doc/actinomycosis.md) | [actinomycosis](https://emcrit.org/ibcc/actinomycosis/) | 9 | 220 | 2 | 17 |
| [Bệnh phổi do mycobacteria ngoài lao (NTM)](ibcc-doc/ntm.md) | [ntm](https://emcrit.org/ibcc/ntm/) | 17 | 354 | 5 | 23 |
| [Viêm phổi do các virus khác](ibcc-doc/viral-pneumonia.md) | [viral-pneumonia](https://emcrit.org/ibcc/viral-pneumonia/) | 10 | 546 | 22 | 34 |
| [Đợt cấp bệnh phổi kẽ (AE-ILD)](ibcc-doc/aeild.md) | [aeild](https://emcrit.org/ibcc/aeild/) | 5 | 200 | 0 | 26 |
| [Bệnh lắng đọng amyloid ở phổi](ibcc-doc/amyloid.md) | [amyloid](https://emcrit.org/ibcc/amyloid/) | 5 | 106 | 2 | 18 |
| [Bệnh phổi kẽ liên quan bệnh mô liên kết (CTD-ILD)](ibcc-doc/ctd-ild.md) | [ctd-ild](https://emcrit.org/ibcc/ctd-ild/) | 20 | 862 | 15 | 54 |
| [Tổn thương phế nang lan tỏa (DAD)](ibcc-doc/dad.md) | [dad](https://emcrit.org/ibcc/dad/) | 8 | 160 | 5 | 14 |
| [Các bệnh phổi kẽ liên quan đến hút thuốc](ibcc-doc/dip.md) | [dip](https://emcrit.org/ibcc/dip/) | 3 | 179 | 10 | 21 |
| [Viêm phổi quá mẫn (HP)](ibcc-doc/hp.md) | [hp](https://emcrit.org/ibcc/hp/) | 10 | 288 | 6 | 18 |
| [Bệnh tăng sinh lympho ở phổi](ibcc-doc/lymphoproliferative.md) | [lymphoproliferative](https://emcrit.org/ibcc/lymphoproliferative/) | 7 | 318 | 6 | 30 |
| [Xơ phổi vô căn (IPF)](ibcc-doc/ipf.md) | [ipf](https://emcrit.org/ibcc/ipf/) | 16 | 496 | 6 | 32 |
| [Viêm phổi kẽ lympho bào (LIP)](ibcc-doc/fb-lip.md) | [fb-lip](https://emcrit.org/ibcc/fb-lip/) | 9 | 172 | 6 | 20 |
| [Viêm phổi kẽ không đặc hiệu (NSIP)](ibcc-doc/nsip.md) | [nsip](https://emcrit.org/ibcc/nsip/) | 12 | 226 | 3 | 24 |
| [Viêm phổi tổ chức hóa (OP)](ibcc-doc/cop.md) | [cop](https://emcrit.org/ibcc/cop/) | 9 | 255 | 11 | 23 |
| [Bệnh tích protein phế nang (PAP)](ibcc-doc/pap.md) | [pap](https://emcrit.org/ibcc/pap/) | 9 | 170 | 0 | 13 |
| [Vôi hóa và tạo xương lạc chỗ ở phổi](ibcc-doc/calcium.md) | [calcium](https://emcrit.org/ibcc/calcium/) | 4 | 191 | 6 | 14 |
| [Xơ chun màng phổi và nhu mô phổi (PPFE)](ibcc-doc/ppfe.md) | [ppfe](https://emcrit.org/ibcc/ppfe/) | 8 | 111 | 3 | 19 |
| [Bệnh sarcoidosis ở phổi](ibcc-doc/sarcoidosis.md) | [sarcoidosis](https://emcrit.org/ibcc/sarcoidosis/) | 25 | 911 | 8 | 50 |
| [Ung thư phổi](ibcc-doc/lung-cancer.md) | [lung-cancer](https://emcrit.org/ibcc/lung-cancer/) | 18 | 611 | 4 | 36 |
| [Biến chứng phổi do bệnh ác tính](ibcc-doc/pulm-cancer.md) | [pulm-cancer](https://emcrit.org/ibcc/pulm-cancer/) | 12 | 505 | 5 | 38 |
| [Đánh giá tràn dịch màng phổi](ibcc-doc/pleural.md) | [pleural](https://emcrit.org/ibcc/pleural/) | 43 | 2320 | 2 | 97 |
| [Tràn khí màng phổi và rò phế quản màng phổi](ibcc-doc/pneumothorax.md) | [pneumothorax](https://emcrit.org/ibcc/pneumothorax/) | 17 | 498 | 8 | 32 |
| [Tràn khí trung thất](ibcc-doc/pneumomediastinum.md) | [pneumomediastinum](https://emcrit.org/ibcc/pneumomediastinum/) | 6 | 175 | 2 | 16 |
| [Chẩn đoán thuyên tắc phổi và xử trí nhóm nguy cơ thấp](ibcc-doc/pulmonary-embolism.md) | [pulmonary-embolism](https://emcrit.org/ibcc/pulmonary-embolism/) | 19 | 520 | 6 | 39 |
| [Thuyên tắc phổi nguy cơ trung bình và cao](ibcc-doc/pe.md) | [pe](https://emcrit.org/ibcc/pe/) | 15 | 658 | 8 | 99 |
| [Tăng áp phổi (PH)](ibcc-doc/pah.md) | [pah](https://emcrit.org/ibcc/pah/) | 23 | 853 | 12 | 57 |
| [Dị dạng động tĩnh mạch phổi và bất thường mạch máu khác](ibcc-doc/pavm.md) | [pavm](https://emcrit.org/ibcc/pavm/) | 10 | 314 | 4 | 23 |
| [Hội chứng tĩnh mạch chủ trên (SVCS)](ibcc-doc/svcs.md) | [svcs](https://emcrit.org/ibcc/svcs/) | 8 | 223 | 3 | 14 |
| [Biểu hiện tại phổi của bệnh toàn thân](ibcc-doc/systemic.md) | [systemic](https://emcrit.org/ibcc/systemic/) | 4 | 260 | 2 | 25 |
| [Rối loạn hô hấp khi ngủ](ibcc-doc/sleep.md) | [sleep](https://emcrit.org/ibcc/sleep/) | 8 | 606 | 7 | 28 |
| [Phản ứng quá mẫn với thuốc cản quang](ibcc-doc/contrast-allergy.md) | [contrast-allergy](https://emcrit.org/ibcc/contrast-allergy/) | 2 | 72 | 2 | 7 |
| [Phản vệ](ibcc-doc/anaphylaxis.md) | [anaphylaxis](https://emcrit.org/ibcc/anaphylaxis/) | 19 | 303 | 7 | 19 |
| [Phù mạch](ibcc-doc/angioedema.md) | [angioedema](https://emcrit.org/ibcc/angioedema/) | 8 | 262 | 3 | 33 |
| [Tiếp cận người bệnh nghi ngộ độc](ibcc-doc/tox.md) | [tox](https://emcrit.org/ibcc/tox/) | 18 | 389 | 1 | 10 |
| [Tăng thân nhiệt và sốc nhiệt](ibcc-doc/hyperthermia.md) | [hyperthermia](https://emcrit.org/ibcc/hyperthermia/) | 11 | 219 | 4 | 21 |
| [Hạ thân nhiệt](ibcc-doc/hypothermia.md) | [hypothermia](https://emcrit.org/ibcc/hypothermia/) | 7 | 162 | 2 | 6 |
| [Ngộ độc paracetamol](ibcc-doc/acetaminophen.md) | [acetaminophen](https://emcrit.org/ibcc/acetaminophen/) | 11 | 342 | 10 | 26 |
| [Ngộ độc methanol và ethylene glycol](ibcc-doc/alcohols.md) | [alcohols](https://emcrit.org/ibcc/alcohols/) | 16 | 285 | 10 | 10 |
| [Ngộ độc và cai chất chủ vận alpha-2](ibcc-doc/oa2a.md) | [oa2a](https://emcrit.org/ibcc/oa2a/) | 6 | 200 | 1 | 21 |
| [Hội chứng ngộ độc kháng cholinergic](ibcc-doc/anticholinergic.md) | [anticholinergic](https://emcrit.org/ibcc/anticholinergic/) | 11 | 398 | 1 | 24 |
| [Ngộ độc thuốc chẹn beta và thuốc chẹn kênh calci](ibcc-doc/ccb-2.md) | [ccb-2](https://emcrit.org/ibcc/ccb-2/) | 12 | 204 | 0 | 9 |
| [Ngộ độc bupropion](ibcc-doc/bupropion.md) | [bupropion](https://emcrit.org/ibcc/bupropion/) | 8 | 210 | 3 | 23 |
| [Methylxanthine (caffeine và theophylline)](ibcc-doc/caffeine.md) | [caffeine](https://emcrit.org/ibcc/caffeine/) | 5 | 439 | 2 | 25 |
| [Ngộ độc cần sa và hội chứng cai](ibcc-doc/cannabis.md) | [cannabis](https://emcrit.org/ibcc/cannabis/) | 11 | 453 | 0 | 20 |
| [Ngộ độc khí carbon monoxide](ibcc-doc/co.md) | [co](https://emcrit.org/ibcc/co/) | 11 | 192 | 7 | 18 |
| [Ngộ độc lithium](ibcc-doc/lithium.md) | [lithium](https://emcrit.org/ibcc/lithium/) | 10 | 231 | 5 | 13 |
| [Ngộ độc toàn thân do thuốc tê](ibcc-doc/last.md) | [last](https://emcrit.org/ibcc/last/) | 5 | 175 | 0 | 10 |
| [Toan lactic liên quan metformin](ibcc-doc/metformin.md) | [metformin](https://emcrit.org/ibcc/metformin/) | 10 | 138 | 4 | 11 |
| [Tăng methemoglobin máu](ibcc-doc/methemoglobinemia.md) | [methemoglobinemia](https://emcrit.org/ibcc/methemoglobinemia/) | 7 | 159 | 6 | 12 |
| [Ngộ độc opioid](ibcc-doc/opioid.md) | [opioid](https://emcrit.org/ibcc/opioid/) | 12 | 430 | 8 | 7 |
| [Ngộ độc salicylat](ibcc-doc/salicylates.md) | [salicylates](https://emcrit.org/ibcc/salicylates/) | 12 | 148 | 5 | 5 |
| [Ngộ độc thuốc chẹn kênh natri ở tim và thuốc chống trầm cảm ba vòng](ibcc-doc/nacb.md) | [nacb](https://emcrit.org/ibcc/nacb/) | 11 | 165 | 4 | 17 |
| [Ngộ độc chất cường giao cảm](ibcc-doc/symp.md) | [symp](https://emcrit.org/ibcc/symp/) | 16 | 402 | 2 | 16 |
| [Ngộ độc acid valproic](ibcc-doc/vpa.md) | [vpa](https://emcrit.org/ibcc/vpa/) | 12 | 215 | 3 | 14 |
| **Tổng** | **280** | **3.374** | **122.215** | **1.730** | **9.029** |
