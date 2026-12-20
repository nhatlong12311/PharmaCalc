// Giờ và số đo minh họa cho người lớn. Các phép tính theo nguồn của từng bài.
export const antibioticCases = {
  'vancomycin': {
    title: 'Nhiễm MRSA nặng, AUC vượt đích dù đáy 18 mg/L',
    sample: 'Ở trạng thái ổn định, truyền 1.000 mg mỗi 12 giờ. Với liều 08:00–10:00, lấy mẫu lúc 11:00 và 20:00 ngay trước liều kế, lần lượt được 35 và 18 mg/L. Trong công cụ TDM thuốc, nhập 1 và 10 giờ tính từ cuối truyền.',
    read: 'Mô hình hai mẫu cho AUC pha truyền 55,7 và pha thải trừ 266,4 mg·giờ/L mỗi khoảng liều. AUC₂₄ ≈ (55,7 + 266,4) × 2 = 644,2 mg·giờ/L, cao hơn đích 400–600 khi MIC bằng 1 mg/L.',
    adjust: 'Với thanh thải không đổi và đích giả định 500 mg·giờ/L, tổng liều ước tính là 2.000 × 500 ÷ 644,2 ≈ 1.552 mg/24 giờ. Cần đánh giá chức năng thận và chọn lịch truyền phù hợp trước khi làm tròn.',
    repeat: 'Ước tính lại AUC sau đổi liều. Nếu chức năng thận đang thay đổi, ưu tiên đánh giá sớm bằng mô hình Bayes thay vì chờ hai mẫu ổn định.',
    ref: 'Sổ tay công thức ICU 3, 4.2 · ICU 3. Phép tính hai mẫu giả định cùng một khoảng liều.'
  },
  'vancomycin-crrt': {
    title: 'Truyền liên tục, Css cao khi máy chạy đều',
    sample: 'Ca nhiễm MRSA nặng, MIC 1 mg/L. Sau liều nạp, bơm duy trì 60 mg/giờ từ 08:00. Đã kiểm tra trong 24 giờ đầu. Lúc 08:00 ngày thứ ba, lấy máu ở vị trí khác nòng truyền sau khi xác nhận tốc độ bơm, CRRT và nồng độ đã ổn định.',
    read: 'Css 30 mg/L vượt khoảng 20–25 mg/L. Khi truyền đều, AUC₂₄ = 30 × 24 = 720 mg·giờ/L, cao hơn 600 và làm tăng lo ngại độc thận.',
    adjust: 'Đánh giá ngay nguy cơ độc tính, chức năng thận và khả năng mẫu nhiễm thuốc. Nếu mẫu hợp lệ và thanh thải vẫn ổn định, tốc độ duy trì lý thuyết để đạt 22 mg/L là 60 × 22 ÷ 30 = 44 mg/giờ. Phép tính này không xác định thời điểm khởi động lại bơm nếu đã tạm ngừng.',
    repeat: 'Đo lại sau đổi tốc độ, khi máy ngừng hoặc thay màng. Theo dõi hằng ngày đến khi có hai lần liên tiếp trong đích.',
    ref: 'ICU 4.4–4.5 · Vancomycin khi lọc máu liên tục 1–6. Không áp dụng tỷ lệ cho giai đoạn lọc gián đoạn.'
  },
  'vancomycin-ihd': {
    title: 'Phiên IHD trước khoảng nghỉ 72 giờ',
    sample: 'Người bệnh 80 kg đã nhận liều sau phiên thứ Tư. Lấy mẫu thứ Sáu lúc 07:55, trước phiên IHD dùng màng thông lượng cao từ 08:00 đến 12:00. Phiên kế tiếp bắt đầu sáng thứ Hai.',
    read: 'Nồng độ trước lọc 17 mg/L nằm trong khoảng 15–20 mg/L. Mẫu ngay khi kết thúc phiên có thể thấp tạm thời do thuốc chưa phân bố trở lại từ mô.',
    adjust: 'Nếu phiên hoàn tất như dự kiến, liều duy trì tham khảo sau lọc là 10 × 80 = 800 mg. Trước khoảng nghỉ 72 giờ, phép tính trong sổ tay là 800 × 1,25 = 1.000 mg. Cần đối chiếu phác đồ tại cơ sở và lượng thuốc thực tế đã dùng.',
    repeat: 'Đo trước phiên thứ Hai. Nếu phiên thứ Sáu bị rút ngắn hoặc có thêm phiên cuối tuần, đánh giá lại trước khi dùng mức liều đã tính.',
    ref: 'ICU 5.1, 5.4, 5.6. Ví dụ sau phiên IHD thường quy, không dùng cho PIRRT hoặc SLED.'
  },
  'gentamicin': {
    title: 'Đỉnh đạt nhưng đáy dự kiến còn cao',
    sample: 'Người bệnh không lọc máu, liều đầu 350 mg truyền 08:00–09:00, dự kiến cách liều 24 giờ. Sau pha phân bố, lấy mẫu 11:00 và 19:00, được 12 và 4 mg/L. Nhập giờ 3 và 11 tính từ đầu truyền.',
    read: 'Hằng số thải trừ k = ln(12 ÷ 4) ÷ 8 ≈ 0,137 giờ⁻¹. Đỉnh ngoại suy cuối truyền là 15,8 mg/L, gấp 15,8 lần MIC 1 mg/L. Đáy dự kiến lúc 08:00 hôm sau là 0,67 mg/L, trên giới hạn 0,5 mg/L của phương pháp hai mẫu.',
    adjust: 'Nếu mẫu đúng và thận ổn định, hướng cần xem xét là kéo dài khoảng liều để thuốc có thêm thời gian thải trừ. Không tăng liều đơn khi tỷ số đỉnh/MIC đã đủ.',
    repeat: 'Đo nồng độ tồn dư trước giờ dự kiến dùng lại và rà soát chức năng thận. Nếu nồng độ vẫn cao, đánh giá lại thời điểm liều kế theo quy trình của cơ sở.',
    ref: 'Sổ tay công thức ICU 3, 5.2 · ICU 5.6, 23. Không áp dụng cho mẫu trước IHD hay toán đồ Hartford.'
  },
  'amikacin': {
    title: 'Hai mẫu sau liều đầu trong sốc nhiễm khuẩn',
    sample: 'Ca ngoài nhãn, cân nặng tính liều 70 kg, không lọc máu. Liều đầu 25 × 70 = 1.750 mg truyền 08:00–09:00. Hai mẫu sau phân bố lúc 11:00 và 19:00 lần lượt là 48 và 11 mg/L.',
    read: 'Nhập 3 và 11 giờ tính từ đầu truyền. Mô hình ước tính đỉnh cuối truyền 69,4 mg/L, trong khoảng 60–80 của ca sốc, và Cmax/MIC ≈ 17,3 khi MIC bằng 4 mg/L. Đáy dự kiến ở giờ 24 là 1,00 mg/L, dưới 2,5 mg/L.',
    adjust: 'Mẫu 11:00 thấp hơn 60 mg/L vì đã qua đỉnh. Chưa có căn cứ tăng liều đơn. Trong sốc, thay đổi thể tích phân bố hoặc thanh thải có thể làm sai dự báo cho liều tiếp theo.',
    repeat: 'Kiểm tra nồng độ trước liều kế, nước tiểu và chức năng thận. Nếu bắt đầu lọc máu hoặc bù dịch nhiều, đánh giá lại bằng mẫu mới.',
    ref: 'Sổ tay công thức ICU 5.2–5.3 · ICU 21, 23. Liều đầu và đích đỉnh này vượt hướng dẫn trên nhãn, loại cân phụ thuộc bối cảnh.'
  },
  'tobramycin': {
    title: 'Phân biệt đỉnh ước tính với mẫu lấy muộn',
    sample: 'Phác đồ một lần mỗi ngày, thận ổn định, không lọc máu. Sau liều truyền 08:00–09:00, lấy hai mẫu cùng pha thải trừ lúc 11:00 và 19:00. Kết quả là 12,5 và 2,5 mg/L.',
    read: 'Với k = ln(12,5 ÷ 2,5) ÷ 8 ≈ 0,201 giờ⁻¹, ngoại suy ngược 2 giờ cho đỉnh cuối truyền 18,7 mg/L. Ngoại suy thêm 13 giờ từ mẫu thứ hai cho đáy dự kiến 0,18 mg/L. Hai giá trị phù hợp với đỉnh 16–20 và đáy dưới 1 mg/L của phác đồ này.',
    adjust: 'Không tăng liều dựa vào kết quả 12,5 mg/L lúc 11:00. Nếu đỉnh đạt nhưng đáy đo thực tế tăng, rà soát nguy cơ tích lũy và cân nhắc giãn khoảng liều theo quy trình.',
    repeat: 'Kiểm tra đáy ngay trước liều 08:00 ngày hôm sau nếu nghi tích lũy. Khi bắt đầu lọc máu, cần đánh giá lại lịch lấy mẫu và đích.',
    ref: 'PharmaDesk · Mục tiêu TDM. Ngoại suy theo Sổ tay công thức ICU 3. ICU 4.3 và 5.3 tách riêng trường hợp lọc máu.'
  },
  'beta-lactam': {
    title: 'Meropenem truyền liên tục khi CRRT',
    sample: 'Sau nạp, truyền liên tục 2,4 g/24 giờ từ 08:00. Đến 20:00 ngày kế tiếp, sau 36 giờ, xác nhận bơm và máy lọc chạy đều, nồng độ ổn định rồi lấy mẫu ở vị trí khác đường truyền.',
    read: 'Css tự do 7 mg/L và MIC 2 mg/L cho tỷ số 7 ÷ 2 = 3,5. Dù cao hơn MIC, kết quả vẫn dưới đích tự do 4–8 lần MIC đã chọn cho ca này, tương ứng 8–16 mg/L.',
    adjust: 'Nếu không có dấu hiệu độc tính, bậc 2–4 lần MIC trong mục 4.5 gợi ý tăng 25%. Lượng mô phỏng là 2,4 × 1,25 = 3 g/24 giờ. Không cộng thêm một lần chỉnh theo tỷ lệ Css.',
    repeat: 'Đo lại Css khi ổn định sau chỉnh, đồng thời kiểm tra MIC, độ ổn định dung dịch và dịch thải thực nhận. Đánh giá sớm hơn nếu thay đổi huyết động, chức năng thận hoặc thời gian chạy máy.',
    ref: 'ICU 4.4–4.5, 23 · TDM A8. Thang chỉnh ngoài nhãn dành cho truyền liên tục, không áp vào mẫu đáy ngắt quãng.'
  },
  'cefepim': {
    title: 'Lú lẫn mới xuất hiện kèm đáy cao',
    sample: 'Sau 48 giờ truyền ngắt quãng, liều gần nhất truyền từ 00:00 đến 03:00. Lấy mẫu lúc 07:55 trước liều 08:00. Người bệnh mới lú lẫn, lượng nước tiểu giảm.',
    read: 'Đáy 28 mg/L nằm trong khoảng ngưỡng cảnh báo độc thần kinh thường được báo cáo là 20–35 mg/L. Kết quả làm tăng nghi ngờ tích lũy nhưng chưa đủ xác định nguyên nhân lú lẫn.',
    adjust: 'Cần báo ngay đội điều trị trước liều kế để đánh giá thần kinh, thận và nguyên nhân khác. Khi nghi độc tính, cân nhắc tạm ngừng hoặc đổi thuốc, bảo đảm vẫn điều trị nhiễm khuẩn. Không áp thang giảm phần trăm của truyền liên tục.',
    repeat: 'Theo dõi ý thức và diễn biến thận ngay. Nếu dùng lại, chọn liều theo chức năng thận và đo lại đáy trước liều kế theo quy trình.',
    ref: 'ICU 3, 21, 22 · TDM A8. Ngưỡng đáy thay đổi giữa nghiên cứu, cần phân biệt với Css.'
  },
  'linezolid': {
    title: 'Mẫu đáy ngày thứ ba vượt cả hai khoảng tham chiếu',
    sample: 'Dùng 600 mg mỗi 12 giờ lúc 08:00 và 20:00. Ngày thứ ba lấy máu 07:55 trước liều sáng, xác nhận liều 20:00 tối trước đã dùng đủ.',
    read: 'Đáy 14 mg/L cao hơn cả khoảng 2–7 mg/L trong mục CRRT và khoảng 2–8 mg/L ở một số cơ sở. Rà soát tiểu cầu, chức năng gan thận và thuốc phối hợp.',
    adjust: 'Ví dụ ở mục A6 chọn đáy đích 6 mg/L. Tổng liều theo tỷ lệ là 1.200 × 6 ÷ 14 ≈ 514 mg/ngày. Đây là kết quả toán học ngoài nhãn, cần đánh giá tính khả thi và nguy cơ thiếu phơi nhiễm trước khi chọn liều thực dùng.',
    repeat: 'Đo lại đáy sau điều chỉnh. Khi ổn định, theo dõi đáy và công thức máu hằng tuần, sớm hơn nếu tiểu cầu giảm.',
    ref: 'TDM A6, ca mẫu đáy cao · ICU 4.5. Công thức này chỉ dùng khi vượt giới hạn trên.'
  },
  'teicoplanin': {
    title: 'Đáy toàn phần thấp khi albumin giảm',
    sample: 'Người bệnh đang CVVHDF, đã dùng đủ bốn liều nạp và chuyển sang duy trì mỗi 24 giờ lúc 08:00. Lấy mẫu đáy lúc 07:55 trước liều hôm sau, ghi loại màng và giờ thay màng gần nhất.',
    read: 'Đáy toàn phần 10,5 mg/L thấp hơn khoảng 15–30 mg/L trong CRRT. Khi albumin giảm, phần tự do có thể vẫn đủ. Mục 11.3 ghi nhận đáy toàn phần khác nhau giữa hai nhóm trong khi đáy tự do tương tự.',
    adjust: 'Kiểm tra liều nạp, hấp phụ qua màng, đáp ứng và nồng độ tự do nếu có. Chưa đủ căn cứ để tăng liều theo tỷ lệ từ một đáy toàn phần thấp.',
    repeat: 'Đo lại trước liều duy trì tiếp theo và sau thay đổi màng hoặc chế độ lọc. Tránh lấy mẫu sát thời điểm thay màng.',
    ref: 'ICU 4.1, 4.4–4.5, 11.3. Chưa thống nhất cách chỉnh khi albumin thấp.'
  },
  'colistin': {
    title: 'Đáy đơn lẻ và nồng độ trung bình khi CRRT',
    sample: 'Đang dùng colistimethat (CMS) lúc 08:00 và 20:00. Ghi mẫu 07:55 là đáy trước liều sáng. Muốn ước tính nồng độ trung bình của colistin hoạt tính, cần đủ mẫu và giờ truyền theo mô hình của phòng xét nghiệm.',
    read: 'Đáy 2,5 mg/L chưa cho biết nồng độ trung bình. Nếu phân tích đủ mẫu khi ổn định cho trung bình 4,2 mg/L, kết quả cao hơn đích 2 mg/L và vượt mức cảnh báo độc tính 4 mg/L trong mục 4.5.',
    adjust: 'Đánh giá ngay độc tính và khả năng giảm phơi nhiễm với đội điều trị. Đối chiếu đơn vị trên lọ, lượng CMS thực dùng, mg CBA và thời gian máy ngừng. Không tự chia đôi liều theo một nồng độ.',
    repeat: 'Theo dõi thận và nước tiểu. Sau khi đổi liều hoặc thay đổi CRRT, ước tính lại phơi nhiễm theo cùng phương pháp xét nghiệm.',
    ref: 'ICU 4.4–4.5, 21, 24 · Sổ tay công thức ICU 6.1. Các nghiên cứu CRRT cho kết quả khác nhau, không có giờ lấy mẫu chung.'
  },
  'polymyxin-b': {
    title: 'Đọc AUC trong ngày khi bắt đầu CRRT',
    sample: 'Truyền polymyxin B mỗi 12 giờ lúc 08:00 và 20:00. Mẫu 07:55 trước liều sáng chỉ là một thời điểm. Ghi đủ giờ truyền và lấy các mẫu còn lại theo quy trình ước tính AUC của cơ sở.',
    read: 'Từ bộ mẫu hợp lệ, mô hình báo AUC₂₄ 75 mg·giờ/L. Kết quả nằm trong khoảng 50–100 mg·giờ/L. Không so đơn vị mg·giờ/L với đích 2 mg/L của colistin.',
    adjust: 'Nếu đáp ứng phù hợp và không có độc tính, đồng thuận được sổ tay dẫn không yêu cầu giảm liều chỉ vì CRRT. Cần đối chiếu nhãn tại cơ sở vì hướng dẫn theo thận có khác biệt.',
    repeat: 'Theo dõi độc tính và ước tính lại AUC khi đổi liều, đổi phương thức lọc hoặc đáp ứng không như dự kiến.',
    ref: 'ICU 4.4, 23 · Sổ tay công thức ICU 6.2. Lịch lấy mẫu phụ thuộc mô hình AUC.'
  },
  'daptomycin': {
    title: 'Đáy toàn phần giảm trong khi CPK tăng',
    sample: 'Đang truyền mỗi 24 giờ lúc 09:00 trong CRRT. Nếu có định lượng thuốc, lấy đáy lúc 08:55 trước liều kế. Ghi riêng kết quả CPK, triệu chứng cơ và albumin cùng ngày.',
    read: 'Đáy toàn phần giảm từ 12 xuống 6 mg/L khi albumin giảm. CPK tăng từ 90 lên 380 U/L cần đối chiếu giới hạn của phòng xét nghiệm. Khoảng đáy 3,2–24,3 mg/L ở mục 11.3 là số liệu quan sát.',
    adjust: 'Không tăng liều vì đáy toàn phần giảm một nửa. Rà soát đau hoặc yếu cơ, xu hướng CPK, thuốc dùng kèm và lượng dịch thải trước khi quyết định tiếp tục hay tạm ngừng.',
    repeat: 'Kiểm tra lại CPK theo quy trình, sớm hơn nếu đau hoặc yếu cơ. Nếu cần đánh giá lại phơi nhiễm, so sánh các mẫu cùng thời điểm trong khoảng liều và cùng loại nồng độ.',
    ref: 'ICU 4.4, 11.1, 11.3. CPK là chỉ dấu an toàn cơ, sổ tay không quy định đích đáy để chỉnh liều.'
  }
}
