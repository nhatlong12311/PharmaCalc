# Đóng gói PharmaCalc cho Android

Chạy lệnh từ thư mục gốc của kho mã. APK dùng để cài trực tiếp. Google Play nhận Android App Bundle (AAB) ký bằng khóa tải lên của nhà phát hành.

## Chuẩn bị

- Cài Node.js 22 trở lên, JDK 21, `zip`, `unzip`, Android SDK Platform 36 và Build Tools 36.0.0. Đặt `ANDROID_HOME` trỏ tới thư mục SDK.
- Đặt `BUNDLETOOL_JAR` trỏ tới tệp `bundletool-all-*.jar` từ [bản phát hành của Google](https://github.com/google/bundletool/releases). Chỉ cần công cụ này khi tạo AAB.
- Giữ mã gói `io.github.nhatlong12311.pharmacalc` nếu cập nhật ứng dụng hiện có. Kiểm tra `versionCode` trong `android/AndroidManifest.xml` lớn hơn mọi mã đã tải lên Play Console. Tên phiên bản lấy từ `package.json`.

```sh
npm ci
npm run build
node --test --test-isolation=none tests/*.test.js
```

Mặc định ứng dụng nhúng `dist/PharmaDesk.html` với các chương IBCC để đọc ngoại tuyến. Nếu dùng thư viện thuốc của bản thử nghiệm, kiểm tra quyền phân phối thư viện rồi tạo tệp độc lập từ dữ liệu đã công bố theo hướng dẫn ở [README](../README.md). Tệp gọn `build/trial/PharmaDesk.html` thiếu nội dung các chương IBCC. Dùng tùy chọn dưới đây để nhúng cả thư viện và các chương vào Android.

```sh
python3 scripts/build-trial.py /duong/dan/thu-vien --ibcc-standalone
export PHARMA_STANDALONE=build/PharmaDesk-ibcc.html
```

## Cài thử

Trong môi trường không có biến khóa phát hành, chạy một trong hai lệnh dưới đây.

```sh
node android/build.mjs
PHARMA_TEST_BUNDLE=1 node android/build.mjs --bundle
```

Cả hai lệnh tạo `build/PharmaDesk.apk`. Lệnh thứ hai tạo thêm `build/PharmaDesk-test.aab`. Hai tệp dùng chứng chỉ thử ở `android/.signing/`. Không phát hành tệp ký thử lên Play và không chia sẻ thư mục khóa.

Chạy `adb install -r build/PharmaDesk.apk` trên máy thử. Android chỉ cho cập nhật đè nếu chữ ký tương thích. Khi dùng máy đang có bản cài từ Play, nên dùng thiết bị hoặc hồ sơ thử nghiệm riêng để tránh mất dữ liệu.

## Tạo AAB để tải lên Google Play

Kiểm tra chứng chỉ tải lên đã đăng ký trong Play Console. Nếu dùng Play App Signing, Google quản lý khóa ký ứng dụng. Nhóm phát hành giữ khóa tải lên và bản sao lưu riêng. Với ứng dụng mới, làm theo [hướng dẫn tạo và quản lý khóa](https://developer.android.com/studio/publish/app-signing).

Đặt các biến sau qua kho bí mật của môi trường build. Giữ tệp khóa ngoài kho mã, tránh đưa mật khẩu vào câu lệnh, nhật ký, tệp ZIP hoặc lịch sử Git.

| Biến | Giá trị |
| --- | --- |
| `PHARMA_KEYSTORE` | Đường dẫn kho khóa tải lên |
| `PHARMA_KEY_ALIAS` | Bí danh khóa |
| `PHARMA_STORE_PASSWORD` | Mật khẩu kho khóa |
| `PHARMA_KEY_PASSWORD` | Mật khẩu riêng của khóa nếu khác mật khẩu kho |

```sh
unset PHARMA_TEST_BUNDLE PHARMA_PRIVATE_HTML
node android/build.mjs --bundle
```

Chỉ dùng `build/PharmaDesk.aab` sau khi lệnh kết thúc thành công. Script xác minh chữ ký APK, căn chỉnh ZIP, kiểm tra chữ ký AAB bằng JDK, chạy `bundletool validate` và đối chiếu từng byte HTML trong cả hai gói. Lưu dấu vân tay chứng chỉ và mã SHA-256 của gói cùng hồ sơ phát hành.

## Kiểm tra trước khi xét duyệt

1. Cài từ kênh thử nghiệm nội bộ trên Play. Kiểm tra mở lạnh, xoay màn hình, nút Quay lại, thao tác ghim, kéo thả, tra cứu thuốc và đọc IBCC khi mất mạng. Khi có mạng, chạm Sổ tay ICU để mở ứng dụng học và mô phỏng riêng trong trình duyệt. Thử chuyển tiến độ khi người dùng chủ động chọn và quay lại PharmaCalc. Thử bằng hai tài khoản riêng nếu bật đồng bộ. Xác minh phần nào lưu trên thiết bị và phần nào được gửi đến máy chủ.
2. Kiểm tra báo cáo trước khi ra mắt, yêu cầu API mục tiêu hiện hành và quyền ứng dụng. Chuẩn bị ảnh chụp, biểu tượng, mô tả, email hỗ trợ, phân loại nội dung và hướng dẫn truy cập cho nhóm xét duyệt.
3. Hoàn thành khai báo ứng dụng sức khỏe và mục An toàn dữ liệu theo hành vi thực tế của bản phát hành. Công bố chính sách quyền riêng tư trên URL công khai và trong ứng dụng. Nêu rõ dữ liệu được xử lý, lưu, đồng bộ, cách xóa và cách liên hệ. Kiểm tra quy trình xóa tài khoản nếu ứng dụng cho phép tạo tài khoản.
4. Xác nhận quyền phân phối chuyên luận và nguồn công thức. Nhờ người có chuyên môn kiểm tra công thức, đơn vị, đối tượng sử dụng và giới hạn lâm sàng. Xác định tình trạng pháp lý của phần mềm y tế tại thị trường dự kiến. Nếu chưa được thẩm định, giữ cảnh báo rõ ràng về phạm vi mô phỏng và yêu cầu tham khảo chuyên gia y tế trước khi quyết định điều trị. Không dùng hồ sơ bệnh nhân thật làm dữ liệu thử hoặc ảnh minh họa.
