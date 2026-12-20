export const otherCases = {
  digoxin: {
    title: 'Suy tim ở người cao tuổi có chức năng thận giảm',
    sample: 'Người bệnh 78 tuổi uống 0,125 mg mỗi ngày lúc 08:00, liều đã ổn định. Lấy máu lúc 07:50 hôm sau, trước liều sáng. Mẫu lúc 10:00 cùng ngày uống chỉ cách liều 2 giờ nên còn quá sớm.',
    read: 'Nồng độ trước liều 1,0 ng/mL vượt đích suy tim từ 0,5 đến dưới 0,9 ng/mL. Riêng con số này chưa xác nhận ngộ độc.',
    adjust: 'Kiểm tra nhịp tim, điện giải, CrCl và thuốc tương tác, nhất là amiodaron. Ở người cao tuổi suy thận, mục 15.3 có phương án 0,125 mg cách ngày nếu còn chỉ định và đã loại trừ ngộ độc. Việc giãn khoảng liều còn phụ thuộc khối nạc và chức năng thận. Không tự giảm 50% chỉ dựa trên kết quả 1,0 ng/mL.',
    repeat: 'Lấy lại mẫu trước liều khi đạt trạng thái ổn định mới, có thể lâu hơn nếu suy thận. Nếu xuất hiện nhịp chậm, loạn nhịp hoặc nghi ngộ độc, đánh giá ngay.',
    ref: 'ICU 15.3, 17.3 và 21 · TDM A3 về thời điểm lấy mẫu. Dùng đích suy tim đã cập nhật ở mục 21.'
  },
  enoxaparin: {
    title: 'Anti-Xa thấp khi dự phòng huyết khối ở người bỏng nặng',
    sample: 'Người bệnh 40 tuổi, 70 kg, không béo phì, CrCl 95 mL/phút. Tiêm dưới da 40 mg mỗi 12 giờ lúc 08:00 và 20:00. Lấy mẫu anti-Xa lúc 12:00, đúng 4 giờ sau liều thứ ba lúc 08:00 ngày thứ hai.',
    read: 'Đỉnh 0,15 IU/mL thấp hơn khoảng 0,2–0,4 IU/mL của phác đồ dự phòng mỗi 12 giờ trong ca bỏng. Không so với đích điều trị huyết khối.',
    adjust: 'Kiểm tra giờ tiêm, nguy cơ chảy máu và lịch ghép da. Nếu đơn vị áp dụng quy trình này và đánh giá an toàn, bước tăng 10 mg đưa liều mô phỏng từ 40 lên 50 mg mỗi 12 giờ.',
    repeat: 'Đo lại đỉnh 4 giờ sau liều thứ ba ở mức mới. Đánh giá sớm hơn nếu chảy máu hoặc chức năng thận thay đổi.',
    ref: 'ICU 12.3 và 23 · TDM A1. Phác đồ ngoài nhãn trong bỏng, lợi ích theo dõi anti-Xa thường quy ở ICU chưa xác lập.'
  },
  heparin: {
    title: 'Giảm tốc độ truyền theo anti-Xa khi điều trị huyết khối tĩnh mạch',
    sample: 'Người bệnh 70 kg, không suy gan. Sau xét nghiệm nền, bắt đầu truyền lúc 08:00 với tốc độ 18 đơn vị/kg/giờ. Lúc 14:00 lấy mẫu anti-Xa từ vị trí khác đường truyền heparin.',
    read: 'Anti-Xa 0,85 IU/mL vượt khoảng 0,3–0,7 IU/mL và thuộc bậc 0,71–1,0 của bảng A2. Trong bậc này, cách xử trí theo anti-Xa khác cách xử trí theo aPTT.',
    adjust: 'Sau khi kiểm tra chảy máu và loại trừ nhiễm heparin vào mẫu, cột anti-Xa của A2 hướng dẫn tạm ngừng 1 giờ rồi giảm 2 đơn vị/kg/giờ. Tốc độ mới là (18 − 2) × 70 = 1.120 đơn vị/giờ, tức 11,2 mL/giờ nếu pha 25.000 đơn vị trong 250 mL.',
    repeat: 'Nếu truyền lại lúc 15:00, đo lúc 21:00. Theo dõi mỗi 6 giờ đến khi có hai kết quả liên tiếp trong đích, sau đó hằng ngày nếu ổn định.',
    ref: 'TDM A2, cột anti-Xa · Gan 14.10. Áp dụng theo đúng chỉ định và quy trình đã hiệu chuẩn tại cơ sở.'
  },
  warfarin: {
    title: 'INR giảm ngay sau thay huyết tương',
    sample: 'Người bệnh uống warfarin lúc 18:00 hôm trước. Đo INR lúc 07:30 trước phiên thay huyết tương từ 08:00 đến 10:00. Có thêm một kết quả lúc 10:05 ngay sau phiên. Ghi rõ dịch thay thế là huyết tương.',
    read: 'INR từ 2,5 xuống 1,7 ngay sau phiên có thể do các yếu tố đông máu được truyền vào. Mẫu lúc 10:05 chưa đủ để kết luận liều duy trì thấp.',
    adjust: 'Không tăng liều hay bù warfarin theo riêng mẫu vừa lấy sau phiên. Rà soát nguy cơ chảy máu và huyết khối, đích INR theo chỉ định, albumin, tình trạng suy tim và thuốc dùng kèm trước khi quyết định liều tối.',
    repeat: 'Hẹn đo lại INR theo quy trình sau thay huyết tương của đơn vị. Kiểm tra thường xuyên hơn khi cung lượng tim thấp. Tài liệu không ấn định một giờ đo lại chung cho warfarin.',
    ref: 'ICU 6.3, 11.3 và 17.3 · Gan 14.10. INR phản ánh tác dụng chống đông.'
  },
  argatroban: {
    title: 'aPTT chưa đến ba lần nền nhưng đã vượt giới hạn tuyệt đối',
    sample: 'Người bệnh giảm tiểu cầu do heparin (HIT) kèm suy gan có aPTT nền 36 giây. Bắt đầu truyền argatroban lúc 08:00 và lấy mẫu lúc 10:00.',
    read: 'Khoảng 1,5–3 lần nền cho 54–108 giây, nhưng giới hạn trên là 100 giây. Kết quả 104 giây tương đương 2,89 lần nền, vẫn vượt giới hạn.',
    adjust: 'Đánh giá chảy máu ngay và báo ê-kíp để xử trí quá mức chống đông, cân nhắc tạm ngừng hoặc giảm tốc độ theo quy trình HIT. Không dùng INR để chỉnh tốc độ truyền.',
    repeat: 'Đo lại aPTT sau 2 giờ mỗi khi chỉnh tốc độ, sớm hơn nếu có dấu hiệu chảy máu. Khi suy gan, tác dụng có thể còn tăng sau mẫu 2 giờ nên tránh tăng liều liên tiếp quá sớm.',
    ref: 'Gan 4.3 và 14.10, bảng M. Đích này áp dụng cho HIT, không ngoại suy sang ECMO.'
  },
  bivalirudin: {
    title: 'aPTT tăng sau khi CRRT ngừng ở người bệnh HIT',
    sample: 'aPTT trước khi dùng bivalirudin là 32 giây. Trong lúc truyền liên tục, mẫu 07:00 là 64 giây. Máy CRRT ngừng lúc 08:00 và ê-kíp lấy lại mẫu lúc 10:00 theo lịch giả định của ca.',
    read: 'Khoảng đích trong HIT là 32 × 1,5 đến 32 × 2,5, tức 48–80 giây. Kết quả mới 88 giây bằng 2,75 lần nền, đã vượt đích. Cần kiểm tra khả năng giảm thải khi ngừng lọc.',
    adjust: 'Đánh giá chảy máu, thận tồn dư và thời gian máy ngừng. Tra quy trình HIT để xem xét giảm tốc độ. Không dùng liều can thiệp mạch vành hoặc lấy phần trăm tăng liều khi lọc làm mức giảm cố định.',
    repeat: 'Đo lại aPTT sau chỉnh tốc độ và khi chạy lại CRRT theo quy trình của đơn vị. Ghi giờ lấy mẫu, tốc độ truyền và trạng thái máy ở mỗi lần đo.',
    ref: 'Gan 8 và 14.10, bảng M · ICU 8.4 và 22. Điều trị HIT bằng bivalirudin là ngoài nhãn.'
  },
  tacrolimus: {
    title: 'Hai cách tính riêng cho đáy cao và tương tác với voriconazol',
    sample: 'Người ghép thận trong năm đầu, dùng kèm MMF, uống tacrolimus phóng thích tức thì 3 mg lúc 08:00 và 20:00. Sau ít nhất 5 liều không đổi, lấy máu toàn phần lúc 07:55 trước liều sáng.',
    read: 'Đáy 12 ng/mL vượt khoảng 4–11 ng/mL của phác đồ này. Giả sử nhóm ghép chọn đích 8 ng/mL, hematocrit ổn định, không tiêu chảy và không có tương tác mới.',
    adjust: 'Ở trạng thái ổn định, tổng liều ngày ước tính là 6 × 8 / 12 = 4 mg/ngày. Trong ca khác đang ổn định với 6 mg/ngày và mới thêm voriconazol, tài liệu nêu mức còn một phần ba, tức 2 mg/ngày. Không áp nối tiếp hai phép tính.',
    repeat: 'Đo lại đáy trước liều theo lịch nhóm ghép. Khi thêm voriconazol, kiểm tra trong 1–3 ngày và dự trù chỉnh lại theo đáy khi ngừng thuốc.',
    ref: 'TDM A7 · ICU 18.1–18.2. Mọi kết quả tính ở đây là tổng liều ngày.'
  },
  ciclosporin: {
    title: 'Chọn đúng hệ số khi bắt đầu thuốc kháng nấm azol',
    sample: 'Người bệnh uống ciclosporin 200 mg lúc 08:00 và 20:00. Lấy máu toàn phần lúc 07:55 trước liều sáng và trước khi thêm voriconazol. Khi bắt đầu phối hợp, nhóm ghép đã chuyển sang 100 mg mỗi 12 giờ. Đo lại cùng giờ vào ngày thứ hai trên liều đã giảm.',
    read: 'Đáy tăng từ 120 lên 180 ng/mL, tức tăng 50%. So với đích riêng của nhóm ghép và kiểm tra chức năng thận. Mức tăng 50% chưa đủ để tự kết luận ngộ độc.',
    adjust: 'Áp dụng hệ số ở mục 18.1 ngay khi thêm voriconazol, tổng liều mô phỏng giảm từ 400 xuống 400 × ½ = 200 mg/ngày. Nếu thay vào đó là posaconazol, mức đối chiếu là 400 × ¾ = 300 mg/ngày. Sau khi có đáy mới, nhóm ghép đánh giá lại, không lặp nguyên hệ số.',
    repeat: 'Đo đáy trong 1–3 ngày đầu phối hợp. Theo dõi tiếp theo chỉ định của nhóm ghép, kể cả khi ngừng azol vì nồng độ có thể giảm.',
    ref: 'ICU 18.1–18.2. Các hệ số áp dụng lúc bắt đầu tương tác, mỗi thuốc một hệ số.'
  },
  mtor: {
    title: 'Đáy ổn định trước khi dự định thêm posaconazol',
    sample: 'Người bệnh dùng sirolimus mỗi ngày lúc 08:00. Theo lịch giả định của nhóm ghép, lấy máu toàn phần lúc 07:55 trước liều sáng và trước khi bắt đầu posaconazol.',
    read: 'Kết quả 6 ng/mL bằng lần đo trước. Giá trị này phản ánh phơi nhiễm trước phối hợp, không dự báo mức tăng do ức chế chuyển hóa.',
    adjust: 'Sirolimus phối hợp posaconazol là chống chỉ định theo nhãn được trích. Cần trao đổi với nhóm ghép và chuyên gia nhiễm để chọn phương án thay thế. Không tự giảm liều để dùng chung hoặc áp hệ số của tacrolimus cho everolimus.',
    repeat: 'Nếu đã dùng chung, báo ngay ê-kíp để đánh giá độc tính và định lượng lại. Với everolimus, xác minh nhãn, tương tác và lịch đo riêng trước khi đổi thuốc.',
    ref: 'ICU 18.1–18.2 và 23. Sổ tay không nêu một đích hoặc lịch lấy mẫu chung cho cả hai thuốc.'
  },
  mycophenolat: {
    title: 'AUC toàn phần giảm cùng albumin',
    sample: 'Người bệnh ghép tạng dùng MMF mỗi 12 giờ lúc 08:00 và 20:00. Ghi mẫu trước liều lúc 07:55 và các mẫu sau liều theo quy trình ước tính AUC₀–₁₂ của cơ sở. Một mẫu đáy đơn lẻ không cho biết AUC.',
    read: 'Khi albumin giảm, AUC toàn phần của acid mycophenolic từ 30,1 xuống 17,7 mg·giờ/L, dưới khoảng tham khảo 30–60 mg·giờ/L. Thanh thải phần tự do có thể vẫn không đổi.',
    adjust: 'Không tăng liều chỉ vì AUC toàn phần giảm. Đối chiếu albumin, công thức máu và tình trạng mảnh ghép. Nếu cần đổi dạng bào chế, 1.000 mg MMF tương ứng 720 mg EC-MPS theo mục 18.1, không đổi ngang số mg.',
    repeat: 'Đánh giá lại phơi nhiễm khi albumin thay đổi hoặc sau đổi dạng thuốc. Xác nhận mô hình lấy mẫu phù hợp với dạng đang sử dụng.',
    ref: 'ICU 11.1, 11.3 và 18.1–18.2. Lịch lấy mẫu cụ thể tùy quy trình ước tính AUC.'
  },
  theophylin: {
    title: 'Phân biệt hệ số liều với nồng độ ở người xơ gan ổn định',
    sample: 'Người bệnh xơ gan Child-Pugh C đang dùng dạng uống lúc 08:00 và 20:00. Nếu quy trình của đơn vị yêu cầu đo đáy, lấy máu lúc 07:55 trước liều sáng và ghi dạng giải phóng của chế phẩm.',
    read: 'Hai mẫu cùng thời điểm trên cùng liều tăng từ 8 lên 13 mg/L. Kiểm tra nguy cơ tích lũy và đối chiếu khoảng của xét nghiệm. Bảng 4.2 không cung cấp đích nồng độ.',
    adjust: 'Nếu đã có nồng độ, đánh giá theo kết quả, triệu chứng và tương tác. Chỉ để minh họa khi không đo được, hệ số 0,44 cho 44% liều duy trì tham chiếu, tức giảm 56%. Không lấy hệ số này nhân tiếp vào liều đã giảm.',
    repeat: 'Kiểm tra lại cùng mốc sau khi đổi liều hoặc khi chức năng gan thay đổi. Đánh giá ngay nếu có dấu hiệu độc tính. Không áp công thức này cho suy gan cấp hay CRRT.',
    ref: 'Gan Phạm vi, 4.2 và 10. Mốc lấy mẫu minh họa phụ thuộc chế phẩm và quy trình cơ sở.'
  },
  lithium: {
    title: 'Nồng độ tăng trở lại sau lọc máu cấp cứu',
    sample: 'Người bệnh ngộ độc lithium kết thúc lọc máu ngắt quãng (IHD) lúc 08:00. Định lượng lithium lúc 10:00, 14:00 và 20:00, lần lượt sau 2, 6 và 12 giờ.',
    read: 'Các mẫu lần lượt là 0,8, 1,3 và 1,1 mEq/L. Mức tăng ở giờ thứ 6 cho thấy chỉ dựa vào mẫu đầu có thể bỏ sót hiện tượng tăng trở lại sau lọc.',
    adjust: 'Không dùng chuỗi kết quả này để tính liều uống tiếp theo. Khi thấy nồng độ tăng lại, báo ngay ê-kíp chống độc và thận nhân tạo để đánh giá nhu cầu lọc tiếp dựa trên triệu chứng, chức năng thận và xu hướng nồng độ.',
    repeat: 'Theo dõi ý thức, nhịp tim và các mẫu tiếp theo. Nếu có rối loạn ý thức, co giật hoặc loạn nhịp, xử trí cấp cứu ngay, không chờ mốc đo kế tiếp.',
    ref: 'ICU 4.4 và 5.6, tóm tắt EXTRIP. Các mốc sau lọc chỉ dành cho tình huống ngộ độc.'
  }
}
