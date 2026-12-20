// Những số đo và thời điểm bổ sung là tình huống mô phỏng trên người lớn.
// Kết quả và cách dùng chỉ áp dụng trong điều kiện nêu ở chính ca đó.
export default {
  voriconazol: {
    rows: [
      ['Đáy đầu tiên', 'Ngày 3–5, trong 30 phút trước liều. Có thể chọn ngày 5 ở người châu Á nếu lâm sàng cho phép.'],
      ['Mốc hiệu quả', 'Từ 1 mg/L. Nhiễm nặng hoặc tại hệ thần kinh trung ương cần đối chiếu mốc 2 mg/L.'],
      ['Ngưỡng trên', 'Dưới 5,5 mg/L theo C0, dưới 4 mg/L theo hướng dẫn Nhật Bản cho người châu Á. Đối chiếu quy trình tại đúng giá trị biên.'],
      ['Bậc trong C2', 'Đáy dưới 1 mg/L gợi ý tăng 25–50% liều ngày. Trên ngưỡng trên mà chưa có độc tính, cân nhắc giảm 25–50%.'],
      ['Cần đánh giá ngay', 'Độc tính hoặc đáy trên 10 mg/L cần được xử trí trước liều kế. Không áp dụng bậc thông thường.']
    ],
    steps: [
      ['Xác minh mẫu', '20:00 đến 07:45 là 11 giờ 45 phút. Mẫu cách liều sáng 15 phút, đúng cửa sổ lấy đáy. Giả sử không xơ gan, không có độc tính hay tương tác mới.'],
      ['Chọn bậc', '0,8 < 1 mg/L. Khi đã xác nhận thiếu phơi nhiễm, ca này chọn mức tăng thấp nhất trong C2 là 25% vì nồng độ có thể tăng mạnh hơn liều.'],
      ['Đổi sang liều ngày', '24 ÷ 12 = 2 lần/ngày. Liều cũ 200 × 2 = 400 mg/ngày. Phần tăng 400 × 0,25 = 100 mg/ngày.'],
      ['Chia lại theo lịch cũ', '(400 + 100) ÷ 2 = 250 mg/lần. Kiểm tra hàm lượng viên và khả năng uống đủ liều.']
    ],
    result: 'Phương án mô phỏng theo C2 là uống 250 mg lúc 08:00 và 20:00. Nếu đổi vào ngày 5, hẹn lấy đáy lúc 07:45 ngày 9.',
    ref: 'TDM C0, C2 và D · Cách đổi liều theo bậc chưa được thẩm định chung. Liều khởi đầu theo gan và chỉnh theo đáy là hai quyết định riêng.',
    alt: {
      title: 'Xơ gan ổn định nhóm B',
      steps: [
        ['Khởi trị ở ca khác', 'Người lớn 60 kg, Child-Pugh B ổn định, CrCl 80 mL/phút. Giả định cân tính liều 60 kg, không tương tác. Dùng phác đồ tĩnh mạch theo nhãn trong C2.'],
        ['Tính nạp và duy trì', 'Nạp 6 × 60 = 360 mg mỗi 12 giờ trong 24 giờ đầu. Mức duy trì chuẩn 4 × 60 = 240 mg/lần. Với nhóm B, 240 ÷ 2 = 120 mg/lần.'],
        ['Kiểm tra sau khởi trị', 'Ngày 5, mẫu 07:45 trước lần truyền 08:00 đạt 2,4 mg/L, trên mốc 2 và dưới 4 mg/L. Giả sử đáp ứng tốt và dung nạp được.']
      ],
      result: 'Trong ca này giữ duy trì 120 mg tĩnh mạch mỗi 12 giờ. Không giảm một nửa lần nữa sau khi đã tính theo gan.',
      monitor: 'Đánh giá men gan, độc tính thần kinh và tương tác. Lấy lại đáy 4 ngày sau đổi liều hoặc sớm hơn khi bệnh cảnh thay đổi.'
    }
  },
  fluconazol: {
    rows: [
      ['Mẫu đáy', 'Ngay trước liều tiếp theo. Mốc 10–15 mg/L ở C3 chỉ gắn với MIC 4 mg/L.'],
      ['fAUC₂₄', 'Diện tích dưới đường cong nồng độ thuốc tự do trong 24 giờ, tính bằng mg·giờ/L.'],
      ['Chỉ số đích', 'fAUC₂₄ ÷ MIC ≥ 100 giờ. Kiểm tra MIC theo loài nấm và kết quả kháng nấm đồ.'],
      ['Đang CRRT', 'Đối chiếu mục ICU 4.4 theo lượng dịch thải thực nhận. Không áp dụng bảng giảm theo CrCl cho người đang chạy máy.']
    ],
    steps: [
      ['Tách số đo khỏi ước tính', '08:50 trước liều 09:00 cho đáy 8 mg/L. Nhập lịch truyền, giờ và kết quả các mẫu theo mô hình đã thẩm định, chức năng thận và thông số CRRT. Ca giả định mô hình báo riêng fAUC₂₄ = 320 mg·giờ/L.'],
      ['Tính phơi nhiễm cần đạt', 'MIC 4 mg/L thì fAUC₂₄ tối thiểu theo C3 là 100 × 4 = 400 mg·giờ/L.'],
      ['So với kết quả', '320 ÷ 4 = 80 giờ, thấp hơn mốc 100 giờ. Chênh lệch AUC 400 − 320 = 80 mg·giờ/L không phải số mg cần bù.'],
      ['Tra theo chế độ lọc', 'Nếu chủng còn phù hợp với fluconazol và điều kiện CRRT khớp bảng 4.4, đối chiếu mức 800 mg/ngày. Con số này lấy từ bảng, không suy ra từ đáy 8 mg/L.']
    ],
    result: 'Phương án ngoài nhãn để hội chẩn trong ca CRRT này là truyền tĩnh mạch 400 mg mỗi 12 giờ, tổng 800 mg/ngày, thay mức 400 mg mỗi 24 giờ. Kiểm tra lại chỉ định và thông số máy trước khi chọn.',
    ref: 'TDM C3 · ICU 4.1, 4.4 · Gan 14.3 và 14.8 về lịch truyền. Phân biệt fAUC₂₄ với AUC toàn phần và với liều ngày.',
    alt: {
      title: 'MIC bằng 2 mg/L',
      steps: [
        ['Đổi một dữ kiện', 'Giữ nguyên fAUC₂₄ 320 mg·giờ/L trên liều 400 mg/ngày và điều kiện lọc, nhưng MIC xác nhận là 2 mg/L.'],
        ['Tính lại chỉ số', '320 ÷ 2 = 160 giờ, vượt mốc 100 giờ. Khoảng đáy nêu cho MIC 4 mg/L không dùng để kết luận ca này thiếu thuốc.']
      ],
      result: 'Nếu đáp ứng tốt và mô hình tin cậy, chưa có căn cứ từ chỉ số này để tăng mức đang dùng 400 mg tĩnh mạch mỗi 24 giờ.',
      monitor: 'Đối chiếu kết quả vi sinh và đáp ứng. Khi thay đổi lọc hoặc chức năng thận, đánh giá lại phơi nhiễm bằng mẫu theo cùng mô hình.'
    }
  },
  posaconazol: {
    rows: [
      ['Ghi đúng dạng', 'Viên phóng thích chậm, hỗn dịch hay truyền tĩnh mạch. Không đổi viên và hỗn dịch theo cùng số mg.'],
      ['Mẫu', 'Đáy ngày 5–7, trước liều tiếp theo. Ghi liều nạp, các liều bỏ sót và tiêu chảy.'],
      ['Dự phòng', 'Đáy từ 0,7 mg/L.'],
      ['Điều trị', 'Đáy từ 1 mg/L, một số cơ sở chọn 1,25 mg/L. Chọn mục tiêu trước khi đọc kết quả.']
    ],
    steps: [
      ['Kiểm tra liều đã dùng', 'Với viên phóng thích chậm, ngày đầu 300 × 2 = 600 mg, từ ngày 2 dùng 300 mg/ngày. Mẫu 07:45 ngày 7 cách liều kế 15 phút.'],
      ['Đối chiếu đúng chỉ định', 'Khi điều trị với mốc 1 mg/L, đáy 0,8 mg/L còn thiếu 1 − 0,8 = 0,2 mg/L. Nếu tiêu chảy hoặc bỏ liều, làm rõ nguyên nhân trước khi xét tăng.'],
      ['Tra bậc dành cho viên', 'C4 nêu mức 400 mg/ngày nếu đáy vẫn thấp. Mức tăng (400 − 300) ÷ 300 × 100 ≈ 33,3%. Không dùng phần trăm này để dự báo đáy mới.']
    ],
    result: 'Nếu xác nhận hấp thu phù hợp mà phơi nhiễm vẫn thiếu, phương án ngoài nhãn trong ca là viên phóng thích chậm 400 mg uống mỗi 24 giờ. Kiểm tra tương tác trước khi thay đổi.',
    ref: 'TDM C4 · ICU 18.1–18.2. Nhánh điều trị và dự phòng chỉ khác mục tiêu khi so sánh cùng mẫu.',
    alt: {
      title: 'Dự phòng với cùng đáy',
      steps: [
        ['Xác nhận bối cảnh', 'Vẫn dùng viên phóng thích chậm 300 mg mỗi sáng, uống đủ, không nôn hoặc tiêu chảy. Chỉ định là dự phòng và chưa có dấu hiệu nhiễm nấm.'],
        ['Đổi mốc so sánh', '0,8 − 0,7 = 0,1 mg/L trên mốc dự phòng. So với mốc điều trị 1 mg/L sẽ dẫn đến nhận định khác.']
      ],
      result: 'Giữ 300 mg uống mỗi 24 giờ trong ca dự phòng nếu dung nạp tốt. Không áp bậc tăng của ca điều trị.',
      monitor: 'Đánh giá lại nếu tiêu chảy, đổi dạng thuốc, thêm thuốc tương tác hoặc nghi nhiễm nấm trong thời gian dự phòng.'
    }
  },
  itraconazol: {
    rows: [
      ['Mẫu và phương pháp', 'Lấy đáy ngày 5–7. Hỏi rõ phương pháp và phiếu báo riêng từng chất hay báo tổng.'],
      ['Thuốc mẹ', 'Đáy itraconazol 0,5–1 mg/L theo HPLC hoặc khối phổ ở C5.'],
      ['Tổng hai chất', 'Itraconazol + hydroxy-itraconazol. Các mốc tối thiểu cho tổng trong C5 là trên 1 đến trên 1,5 mg/L.'],
      ['Thử nghiệm sinh học', 'Kết quả có thể cao gấp 3–7 lần HPLC. Không dùng hệ số cố định để đổi giữa hai phương pháp.']
    ],
    steps: [
      ['Xác nhận cùng mẫu', '07:50 cách liều 08:00 là 10 phút. Hai giá trị phải thuộc cùng lần lấy, cùng đơn vị mg/L và được báo tách biệt.'],
      ['Đọc thuốc mẹ trước', '0,5 ≤ 0,7 ≤ 1 mg/L. Chỉ riêng itraconazol đã nằm trong khoảng tham chiếu C5.'],
      ['Cộng đúng hai thành phần', '0,7 + 1,0 = 1,7 mg/L. So với mốc cao hơn của tổng, 1,7 − 1,5 = 0,2 mg/L. Tổng vượt mức tối thiểu.'],
      ['Xem ngày lấy mẫu', 'Ngày 7 vẫn có thể chưa ổn định. Chưa thể kết luận tích lũy chỉ vì tổng 1,7 cao hơn mốc 1 của thuốc mẹ.']
    ],
    result: 'Nếu bệnh cải thiện và không có độc tính, giữ nguyên liều đã xác minh lúc 08:00 và 20:00. C5 không cho công thức đổi số mg từ tổng hai chất.',
    ref: 'TDM C0, C5 · Ngưỡng cảnh báo 3–5 mg/L trong C5 chưa ghi rõ áp cho thành phần nào. Xác minh với phòng xét nghiệm trước khi diễn giải.',
    alt: {
      title: 'Phiếu chỉ báo tổng',
      steps: [
        ['Kiểm tra đơn vị', 'Phiếu mới ghi tổng 1.700 ng/mL bằng 1.700 ÷ 1.000 = 1,7 mg/L. Cần biết phương pháp định lượng và tổng gồm những chất nào.'],
        ['Tránh cộng hai lần', 'Nếu phòng xét nghiệm xác nhận tổng HPLC đã bao gồm hydroxy-itraconazol thì giữ nguyên 1,7 mg/L. Chưa thể biết riêng thuốc mẹ có đạt 0,5 mg/L hay không.']
      ],
      result: 'Chưa điều chỉnh liều chỉ từ tổng này. Yêu cầu kết quả tách riêng nếu quyết định phụ thuộc nồng độ thuốc mẹ.',
      monitor: 'Nếu cần xác nhận khi ổn định, lấy lại lúc 07:50 khoảng ngày 14 với cùng phương pháp, đồng thời đánh giá đáp ứng và dung nạp.'
    }
  },
  isavuconazol: {
    rows: [
      ['Theo dõi chọn lọc', 'Có thể lấy đáy sau ngày 5–7 khi ECMO, lọc máu, béo phì hoặc điều trị kéo dài.'],
      ['Dạng ghi liều', '372 mg isavuconazonium sulfat tương đương 200 mg isavuconazol. Đây là hai cách ghi cùng một liều.'],
      ['Mốc gợi ý', 'C6 nêu trên 1 mg/L. Một số chuyên gia chọn trên 2 mg/L. Chưa có đích riêng được xác nhận cho ECMO.'],
      ['Cảnh báo', 'Các ngưỡng độc tính được đề xuất nằm trong khoảng 4,6–5,9 mg/L. Cần đánh giá triệu chứng, men gan và tương tác.']
    ],
    steps: [
      ['Đối chiếu sổ dùng thuốc', 'Giả sử ca dùng phác đồ nhãn trong C6. Sáu liều nạp cách nhau 8 giờ tương đương 6 × 200 = 1.200 mg hoạt chất cộng dồn. Sau nạp dùng 200 mg hoạt chất mỗi ngày.'],
      ['Xác nhận mẫu', 'Lấy lúc 09:45 ngày 8, trước liều 10:00 là 15 phút. Ghi ngày thay màng ECMO và lọc máu nếu có.'],
      ['Đọc từng mốc', '1,6 − 1 = 0,6 mg/L trên mốc thứ nhất. So với mốc thứ hai còn thiếu 2 − 1,6 = 0,4 mg/L. Hai mốc là ý kiến riêng, không lấy trung bình.']
    ],
    result: 'Trong ca đáp ứng tốt, duy trì mức đang dùng 372 mg isavuconazonium sulfat mỗi 24 giờ, tương đương 200 mg isavuconazol. Không tăng chỉ vì chưa vượt 2 mg/L.',
    ref: 'TDM C0, C6 · Gan 14.8 · ICU 8.3 có ví dụ nạp riêng khi ECMO. Ca này dùng lịch theo nhãn C6, không cộng hai phác đồ.',
    alt: {
      title: 'Đáy tăng lên 5,2 mg/L',
      steps: [
        ['So các lần đo', 'Giả sử đáy lần sau cùng giờ tăng từ 1,6 lên 5,2 mg/L. Chênh lệch 5,2 − 1,6 = 3,6 mg/L. Xác minh không nhầm đơn vị tiền thuốc và hoạt chất.'],
        ['Đặt trong khoảng cảnh báo', '5,2 nằm giữa 4,6 và 5,9 mg/L. Mức này đã chạm một số ngưỡng được đề xuất, chưa đủ để khẳng định ngộ độc.']
      ],
      result: 'Đánh giá ngay dấu hiệu độc tính và thuốc tương tác trước liều tiếp theo. C6 không có công thức giảm theo tỷ lệ đáy.',
      monitor: 'Kiểm tra chức năng gan, thời điểm thay màng và liều thực dùng. Lấy lại đáy theo diễn biến sau khi xử trí.'
    }
  },
  flucytosin: {
    rows: [
      ['Mẫu trong 72 giờ đầu', 'Sau 3–5 liều, lấy đỉnh 2 giờ sau uống. Lấy đáy ngay trước liều.'],
      ['Mốc cảnh báo', 'Đáy 20–40 mg/L. Đỉnh tham khảo 25–100 mg/L, nhưng từ đúng 100 mg/L đã cần đánh giá độc tủy và gan.'],
      ['CrCl trên 40 mL/phút', 'Khi chưa lọc máu và thận ổn định, C7 dùng 25 mg/kg mỗi 6 giờ.'],
      ['CrCl 21–40 mL/phút', 'C7 dùng 25 mg/kg mỗi 12 giờ nếu chưa lọc máu.'],
      ['CrCl 10–20 hoặc dưới 10', 'Đơn vị mL/phút. Khi chưa lọc máu, C7 dùng 25 mg/kg mỗi 24 giờ hoặc mỗi 48 giờ tương ứng. Không tự làm tròn giữa các bậc.'],
      ['Đang CRRT', 'Tra ICU 4.4 riêng. Dữ liệu từ báo cáo ca, cần TDM.']
    ],
    steps: [
      ['Xử lý tín hiệu tích lũy', 'Đáy cao hơn mốc trên 46 − 40 = 6 mg/L, đỉnh vượt mốc cảnh báo 108 − 100 = 8 mg/L. Báo ngay nhóm điều trị để đánh giá trước lần dùng tiếp.'],
      ['Tính lượng mỗi lần', '25 mg/kg × 60 kg = 1.500 mg. Lịch cũ mỗi 6 giờ có 24 ÷ 6 = 4 lần, tổng 6.000 mg/ngày.'],
      ['Tra khoảng liều sau khi xử trí', 'Nếu CrCl đã ổn định ở 30 mL/phút, không lọc máu, chọn hàng 21–40. Khoảng cách 12 giờ tương ứng 24 ÷ 12 = 2 lần/ngày.'],
      ['Tính tổng mới', '1.500 × 2 = 3.000 mg/ngày. Giữ lượng mỗi lần, kéo dài khoảng cách để giảm tổng lượng dùng.']
    ],
    result: 'Chỉ sau khi xử trí nồng độ cao và xác định có thể dùng lại, mức tham khảo là uống 1.500 mg mỗi 12 giờ. Không tính giờ dùng lại chỉ từ bảng CrCl.',
    ref: 'TDM C7 · ICU 4.4. Suy thận đang tiến triển hoặc bắt đầu lọc máu cần đánh giá lại ngay.',
    alt: {
      title: 'CrCl ổn định ở 15 mL/phút',
      steps: [
        ['Xác nhận điều kiện', 'Giả sử đã xử trí tích lũy, có thể dùng lại, CrCl ổn định ở 15 mL/phút và chưa lọc máu. Tra hàng 10–20, cách liều 24 giờ.'],
        ['Tính lại tổng ngày', '25 × 60 = 1.500 mg/lần. Với 24 ÷ 24 = 1 lần/ngày, tổng là 1.500 mg/ngày.']
      ],
      result: 'C7 cho mức tham khảo uống 1.500 mg mỗi 24 giờ trong điều kiện trên. Nếu creatinin còn tăng, không dựa riêng vào CrCl tĩnh.',
      monitor: 'Kiểm tra nồng độ trước khi dùng lại, công thức máu, gan và thận. Nếu tiếp tục, đo đỉnh 2 giờ sau uống và đáy trước liều theo kế hoạch mới.'
    }
  },
  echinocandin: {
    rows: [
      ['Lấy mẫu', 'Không định lượng thường quy. Chỉ lấy bộ mẫu ước tính AUC theo mô hình cụ thể của cơ sở.'],
      ['Micafungin', 'Khi nhiễm Candida máu ở người lớn, mục Gan 14.8 nêu 100 mg tĩnh mạch mỗi ngày. Albumin thấp làm khó diễn giải AUC toàn phần.'],
      ['Caspofungin', 'Phân biệt xơ gan B ổn định với người bệnh ICU có albumin thấp. Kiểm tra riêng liều nạp và duy trì.'],
      ['Anidulafungin', 'Phác đồ trong Gan 14.8 cho nhiễm Candida xâm lấn dùng nạp 200 mg tĩnh mạch, sau đó 100 mg mỗi 24 giờ. Không có hệ số chỉnh theo AUC.']
    ],
    steps: [
      ['Chọn đúng thuốc', 'Giả sử ca nhiễm Candida máu đang dùng micafungin 100 mg tĩnh mạch mỗi ngày. Truyền 08:00–09:00, mẫu 07:50 hôm sau cách cuối truyền 22 giờ 50 phút. Một mẫu này chưa xác định được AUC.'],
      ['Tính mức phơi nhiễm tương đối', 'Mô hình báo AUC toàn phần thấp hơn 30% so với tham chiếu. Phần còn lại là 100% − 30% = 70% của AUC tham chiếu.'],
      ['Kiểm tra phần tự do', 'Albumin 20 g/L ÷ 10 = 2 g/dL. Chưa biết tỷ lệ thuốc tự do của người bệnh nên không thể suy ra AUC tự do từ mức 70%.'],
      ['Đối chiếu liều', 'Từ 100 lên 150 mg/ngày là tăng (150 − 100) ÷ 100 × 100 = 50%. Đây là phương án ngoài nhãn ở ICU 11.3, không phải mức bù do AUC toàn phần thấp.']
    ],
    result: 'Nếu đáp ứng tốt và kiểm soát được ổ nhiễm, giữ micafungin 100 mg tĩnh mạch mỗi 24 giờ trong ca này. Hội chẩn nếu cấy máu còn dương tính hoặc lâm sàng xấu đi.',
    ref: 'TDM C0, C8 · ICU 11.3 · Gan 14.8 và 15. Chưa có đích TDM chung được thẩm định cho nhóm này.',
    alt: {
      title: 'Caspofungin và xơ gan',
      steps: [
        ['Phân biệt hai bệnh cảnh', 'Người lớn nhiễm Candida xâm lấn. Ở xơ gan Child-Pugh B ổn định, không bệnh nặng, nhãn trong Gan 14.8 ghi nạp 70 mg rồi 35 mg/ngày. Điểm B do albumin thấp ở ICU không đủ để áp dụng lịch này.'],
        ['Tính chênh lệch duy trì', 'Ở người bệnh ICU, Gan 14.8 bàn tới 50 mg/ngày sau nạp. Giảm từ 50 xuống 35 mg là (50 − 35) ÷ 50 × 100 = 30%, có thể gây thiếu phơi nhiễm.'],
        ['Đối chiếu đối tượng', 'Ở người bệnh ICU có xơ gan mất bù, cách giữ 50 mg/ngày khác nhãn với Child-Pugh B. Không tự chọn liều từ AUC hoặc chỉ từ điểm gan.']
      ],
      result: 'Mức cần hội chẩn cho ca ICU này là caspofungin nạp 70 mg tĩnh mạch một lần, từ ngày 2 dùng 50 mg mỗi 24 giờ theo Gan 14.8. Đây là lựa chọn ngoài nhãn nếu Child-Pugh B.',
      monitor: 'Theo dõi men gan, bilirubin, đáp ứng, cấy máu và kiểm soát ổ nhiễm. Không dùng nồng độ của micafungin để chỉnh caspofungin.'
    }
  },
  'amphotericin-b': {
    rows: [
      ['Dạng thuốc', 'Ca này dùng amphotericin B liposom. Không thay bằng dạng deoxycholat theo cùng số mg.'],
      ['Thời điểm so sánh', 'Lấy creatinin, kali và magnesi nền, ghi giờ xét nghiệm trước truyền và sau can thiệp. Theo dõi thêm lượng nước tiểu.'],
      ['Đơn vị', 'So creatinin cùng đơn vị mg/dL. Xác minh đơn vị khi so điện giải với khoảng tham chiếu của phòng xét nghiệm.'],
      ['Quyết định', 'TDM C8 chưa có đích nồng độ thuốc. Dựa vào độc tính, chỉ định và diễn biến nhiễm nấm.']
    ],
    steps: [
      ['Dựng trục thời gian', 'So xét nghiệm nền với mẫu 07:00 sau 48 giờ, trước lần truyền dự kiến 09:00. Đối chiếu cả lượng nước tiểu và thuốc độc thận mới dùng.'],
      ['Đọc creatinin', '1,5 − 0,9 = 0,6 mg/dL tăng trong 48 giờ. So với nền, 1,5 ÷ 0,9 ≈ 1,67 lần. Cần đánh giá ngay tổn thương thận cấp.'],
      ['Đọc điện giải', 'Kali giảm 4,0 − 3,1 = 0,9 mmol/L. Tìm kết quả magnesi cùng thời điểm. Nếu chưa có, cần kiểm tra thay vì giả định bình thường.'],
      ['Quyết định trước 09:00', 'Báo nhóm điều trị để đánh giá bù dịch, điện giải, thuốc độc thận và lợi ích tiếp tục điều trị trước khi truyền.']
    ],
    result: 'Không thể đổi mức tăng creatinin thành phần trăm giảm liều. Cần xử trí nguy cơ độc tính và quyết định riêng có tiếp tục lần truyền 09:00 hay thay thuốc.',
    ref: 'TDM C8 · Gan 14.8. Khoảng liều trong ví dụ chỉ dành cho dạng liposom và phải phù hợp với chỉ định.',
    alt: {
      title: 'Kiểm tra lượng thuốc ban đầu',
      steps: [
        ['Xác nhận phác đồ', 'Ca khác trước khởi trị, người lớn 60 kg, không béo phì. Giả sử đã chọn mức 3 mg/kg/ngày của dạng liposom theo phác đồ phù hợp chỉ định.'],
        ['Tính số mg', '3 mg/kg × 60 kg = 180 mg/ngày. Nếu dùng mỗi 24 giờ thì 180 ÷ 1 = 180 mg/lần. Kiểm tra dạng thuốc trước khi quy đổi ra thể tích.']
      ],
      result: 'Lượng tính được của phác đồ minh họa là amphotericin B liposom 180 mg tĩnh mạch mỗi 24 giờ. Đây không phải quyết định cho truyền tiếp khi đã xuất hiện độc tính.',
      monitor: 'Đánh giá creatinin, kali, magnesi và tình trạng dịch trước khởi trị. Kiểm tra lại theo diễn biến và sau mỗi lần xử trí bất thường.'
    }
  },
  phenytoin: {
    rows: [
      ['Lấy mẫu', 'Sau nạp tĩnh mạch 2 giờ hoặc ngay trước liều duy trì khi ổn định. Ưu tiên đo cả phần tự do nếu albumin thấp hoặc suy thận.'],
      ['Phần tự do đo được', 'So với 1–2 mg/L. Một mg/L tương đương 1 mcg/mL.'],
      ['Toàn phần', 'So với khoảng 10–20 mg/L, cần thận trọng khi gắn protein thay đổi. Giá trị hiệu chỉnh vẫn là ước tính toàn phần.'],
      ['Hệ số X', '0,2 thường dùng, 0,29 từ đoàn hệ hồi sức thần kinh, 0,1 trong bệnh thận giai đoạn cuối. Ngưỡng suy thận để chọn 0,1 chưa thống nhất. Ưu tiên đo phần tự do theo ICU 21.']
    ],
    steps: [
      ['Xác nhận liều và mẫu', 'Giả sử đã dùng đều phenytoin natri 100 mg mỗi 8 giờ, tổng 100 × 3 = 300 mg/ngày. Mẫu 07:50 trước liều 08:00 có albumin 2 g/dL.'],
      ['Hiệu chỉnh toàn phần', 'C hiệu chỉnh = C đo ÷ (X × albumin + 0,1). Với X = 0,2, mẫu số là 0,5 nên 8 ÷ 0,5 = 16 mg/L.'],
      ['Thử hệ số khác để thấy sai số', 'Với X = 0,29, mẫu số là 0,68 nên 8 ÷ 0,68 ≈ 11,8 mg/L. Không lấy trung bình các ước tính.'],
      ['Đọc kết quả trực tiếp', 'Phần tự do chiếm 1,6 ÷ 8 × 100 = 20%. Nồng độ tự do 1,6 mg/L đạt khoảng 1–2 mg/L dù toàn phần đo được dưới 10 mg/L.']
    ],
    result: 'Nếu đã kiểm soát cơn và không có độc tính, giữ phenytoin natri 100 mg mỗi 8 giờ trong ca giả định. Không nạp thêm dựa trên toàn phần 8 mg/L.',
    ref: 'TDM A4 · ICU 11.2, 11.3 và 21. Không nhập nồng độ tự do vào công thức dành cho toàn phần.',
    alt: {
      title: 'Mô hình khi gắn protein ổn định',
      steps: [
        ['Đổi bối cảnh', 'Ca riêng có albumin và chức năng thận bình thường, gắn protein ổn định. Liều phenytoin natri 300 mg/ngày cho Css toàn phần 8 mg/L. Giả sử đích toàn phần 14 mg/L và Km = 5 mg/L.'],
        ['Ước tính khả năng chuyển hóa tối đa', 'Hệ số muối natri S = 0,92. Vmax = liều ngày × S × (Km + Css) ÷ Css = 300 × 0,92 × (5 + 8) ÷ 8 = 448,5 mg/ngày.'],
        ['Tính liều theo mô hình', 'Vmax × đích ÷ (Km + đích) ÷ S = 448,5 × 14 ÷ (5 + 14) ÷ 0,92 ≈ 359,2 mg/ngày.']
      ],
      result: 'Ước tính 359,2 mg phenytoin natri mỗi ngày là đầu ra mô hình Michaelis–Menten. Cần kiểm tra dạng thuốc và chọn bước chỉnh nhỏ vì tăng từ 10% đã có thể làm nồng độ tăng mạnh.',
      monitor: 'Đánh giá cơn, thất điều và độc tính. Với người ổn định, đo lại đáy trước lần chỉnh thường quy tiếp theo sau 7–10 ngày. Đánh giá sớm nếu có bất thường.'
    }
  },
  valproat: {
    rows: [
      ['Lấy mẫu', 'Đáy ngay trước liều. Nếu đánh giá sau nạp, đợi ít nhất 2 giờ.'],
      ['Toàn phần', '50–100 mg/L theo A0. Ở ICU, albumin thấp có thể làm thay đổi tỷ lệ tự do.'],
      ['Tự do', '5–15 mg/L theo A0. Đích chưa thống nhất, cần đối chiếu xét nghiệm của cơ sở.'],
      ['Carbapenem', 'Có thể giảm nồng độ trong 24 giờ và cần 1–2 tuần để hồi phục sau khi ngừng. Tăng liều thường không bù được.']
    ],
    steps: [
      ['Đặt giờ dùng lên trục thời gian', 'Ngày 1 lấy đáy 07:50 trước liều 08:00. Giả sử bắt đầu meropenem lúc 08:00. Ngày 2 đo lại lúc 07:50, cách mẫu đầu 24 giờ.'],
      ['Tính mức giảm', 'Chênh lệch 75 − 25 = 50 mg/L. Tỷ lệ giảm 50 ÷ 75 × 100 ≈ 66,7%. Xác minh cả liều 20:00, đường dùng và albumin.'],
      ['Nhận diện tương tác', 'Mức giảm nằm trong khoảng 42–72% ở A5. Nồng độ còn 25 ÷ 75 ≈ 1/3 ban đầu. Không đảo tỷ lệ này để tính liều.'],
      ['Dự kiến khi ngừng', 'Nếu ngừng meropenem ngày 3, khoảng hồi phục 1–2 tuần có thể kéo tới ngày 10–17. Cần kế hoạch kiểm soát cơn ngay trong giai đoạn chờ.']
    ],
    result: 'Hội chẩn ngay về thay kháng sinh theo vi sinh hoặc thay thuốc chống co giật nếu phải duy trì carbapenem. Không áp dụng công thức nạp thêm để bù tương tác.',
    ref: 'TDM A0, A5 · ICU 11.3, 19.1 và 22. Kiểm tra gan và tiểu cầu trước khi xem xét bổ sung.',
    alt: {
      title: 'Ca nạp khi không có tương tác',
      steps: [
        ['Kiểm tra điều kiện', 'Ca khác 60 kg, cần nạp bổ sung, không dùng carbapenem, không có bệnh gan hay chống chỉ định khác, gắn protein ổn định. Đích giả định 80 mg/L, đo 30 mg/L.'],
        ['Tính thể tích và chênh lệch', 'Vd = 0,22 L/kg × 60 kg = 13,2 L. Mức tăng cần đạt là 80 − 30 = 50 mg/L.'],
        ['Tính lượng bổ sung', '13,2 × 50 = 660 mg. Nếu truyền trong 60 phút, tốc độ là 660 ÷ 60 = 11 mg/phút, dưới giới hạn 20 mg/phút trong A5.']
      ],
      result: 'Liều nạp bổ sung ước tính 660 mg tĩnh mạch trong 60 phút. Kiểm tra tổng mọi liều trong ngày với giới hạn theo nhãn 60 × 60 = 3.600 mg/ngày. Đây không phải phác đồ ESETT.',
      monitor: 'Đo lại sau kết thúc nạp ít nhất 2 giờ. Đánh giá kiểm soát cơn, tiểu cầu, gan và phần tự do khi gắn protein thay đổi.'
    }
  },
  levetiracetam: {
    rows: [
      ['Đáy', 'Ngay trước liều khi ổn định khoảng 2 ngày. Tách huyết thanh sớm để tránh kết quả thấp giả.'],
      ['Mục tiêu cá thể', 'Ưu tiên nồng độ từng kiểm soát tốt cơn. Khoảng 12–46 mg/L mô tả quần thể ngoại trú.'],
      ['Điều kiện tính tỷ lệ', 'Cùng khoảng cách liều, thanh thải ổn định, mẫu tin cậy và liệu trình đã ổn định.'],
      ['Kiểm tra thận', 'Bảng C1 dùng CrCl tính theo mL/phút/1,73 m². Với CrCl trên 80, mức cao nhất trong bảng là 1.500 mg mỗi 12 giờ.']
    ],
    steps: [
      ['Xác minh mẫu và đích', 'Mẫu 07:50 trước liều 08:00 có đáy 8 mg/L. Kiểm tra tách huyết thanh và xác nhận mốc cá thể 12 mg/L trên cùng lịch cách 12 giờ.'],
      ['Tính hệ số', 'Đáy đích ÷ đáy đo = 12 ÷ 8 = 1,5. Ca giả định tăng thanh thải thận còn ổn định và không lọc máu.'],
      ['Tính từng liều', 'Liều mới = liều mỗi lần × hệ số = 1.000 × 1,5 = 1.500 mg/lần.'],
      ['Đối chiếu giới hạn', '24 ÷ 12 = 2 lần/ngày. Tổng mới 1.500 × 2 = 3.000 mg/ngày, chạm mức trên của bảng C1 cho CrCl trên 80 mL/phút/1,73 m².']
    ],
    result: 'Nếu xác nhận cần chỉnh, mô phỏng giữ đường dùng hiện có, 1.500 mg lúc 08:00 và 20:00. Kiểm tra lại khi tăng thanh thải thận thoái lui.',
    ref: 'TDM C1, D · ICU 9.3, 19.1, 23 · Gan 14.9. Đổi phương thức lọc làm mất giả định thanh thải không đổi.',
    alt: {
      title: 'Chuyển sang CRRT và vô niệu',
      steps: [
        ['Tính dịch thải', 'Ca chuyển sang vô niệu, 70 kg, máy chạy đủ 24 giờ, không bù trước màng. Với 25 mL/kg/giờ, dịch thải là 25 × 70 ÷ 1.000 = 1,75 L/giờ.'],
        ['Tính phần qua máy', 'Trong ví dụ đối lưu, hệ số sàng 0,89 cho CL qua máy 1,75 × 0,89 = 1,5575 L/giờ. Đáy 8 mg/L trước lọc không còn đại diện cho tình trạng mới.'],
        ['Tra C1', 'Ở 20–25 mL/kg/giờ khi vô niệu, C1 nêu 750 mg mỗi 12 giờ, tương ứng 750 × 2 = 1.500 mg/ngày. Giả sử không suy gan nặng.']
      ],
      result: 'Mức duy trì mô phỏng khi CRRT là 750 mg mỗi 12 giờ. Không dùng mức này cho liều nạp hoặc suy gan nặng mà chưa đối chiếu riêng.',
      monitor: 'Kiểm tra cơn, thời gian máy chạy và nước tiểu. Đo lại đáy sau khoảng 2 ngày ổn định hoặc đánh giá sớm khi lọc thay đổi.'
    }
  },
  lacosamid: {
    rows: [
      ['Mẫu so sánh', 'Cùng giờ so với liều. ICU 4.5 không quy định thời điểm lấy riêng cho lacosamid.'],
      ['Khi CRRT', '5–12 mg/L là khoảng tham khảo từ dữ liệu hạn chế, chưa phải đích đáy chung.'],
      ['CVVH', 'Hệ số sàng tham khảo 0,80. Cần biết lưu lượng thực nhận, bù trước màng và thời gian ngừng máy.'],
      ['Suy gan nhẹ hoặc vừa', 'Theo Gan 14.9, liều tối đa 300 mg/ngày. Suy gan nặng hoặc cấp cần đánh giá riêng, nhãn không khuyến cáo.']
    ],
    steps: [
      ['Kiểm tra mẫu', 'Liều trước 20:00, lấy 07:50 và dự kiến dùng lúc 08:00. Đo 4 mg/L, thấp hơn mốc tham khảo dưới 5 − 4 = 1 mg/L.'],
      ['Ước tính phần qua máy', 'Giả sử CVVH không bù trước màng, dịch thải 2 L/giờ khi chạy, đủ 24 giờ. Tổng dịch thải 2 × 24 = 48 L, CL qua máy ≈ 0,80 × 2 = 1,6 L/giờ.'],
      ['Đối chiếu lịch cũ', 'Giả sử trước suy thận, người bệnh kiểm soát cơn tốt ở 100 mg mỗi 12 giờ. Khi suy thận chưa lọc, đã giảm còn 50 mg mỗi 12 giờ. Tổng ngày tương ứng 200 và 100 mg.'],
      ['Kiểm tra tính phù hợp', 'Nếu CVVH ổn định, thiếu phơi nhiễm được xác nhận, không có giới hạn mới về gan hay dung nạp, đối chiếu lại liều từng hiệu quả. CL qua máy chỉ là một phần CL toàn bộ.']
    ],
    result: 'Trong ca giả định, phương án để hội chẩn là trở lại mức từng kiểm soát cơn 100 mg mỗi 12 giờ theo đường dùng cũ. Mức này lấy từ tiền sử, không tính bằng tỷ lệ 5 ÷ 4.',
    ref: 'ICU 4.2, 4.4–4.5, 5.4 · Gan 14.9. Ví dụ lưu lượng giả định dùng hệ số sàng 0,80 và CVVH không bù trước màng.',
    alt: {
      title: 'Máy chỉ chạy 12 giờ',
      steps: [
        ['Tính dịch thực nhận', 'Vẫn 2 L/giờ khi chạy nhưng máy ngừng 12 giờ. Dịch thải trong ngày 2 × 12 = 24 L, trung bình 24 ÷ 24 = 1 L/giờ.'],
        ['Đối chiếu phần thải', 'CL qua máy trung bình ≈ 0,80 × 1 = 0,8 L/giờ, bằng một nửa so với khi máy chạy đủ ngày. CL ngoài thận và CL thận tồn dư vẫn cần đánh giá riêng.']
      ],
      result: 'Không giảm liều ngày theo tỷ lệ 50% hoặc tự bù theo IHD. Cần biết giờ ngừng máy so với giờ lấy mẫu và chức năng thận mới để chọn lại liều.',
      monitor: 'Kiểm tra cơn, dung nạp và nồng độ cùng thời điểm so với liều khi trạng thái lọc thay đổi.'
    }
  },
  phenobarbital: {
    rows: [
      ['Trước IHD', 'Ghi liều gần nhất, giờ lấy máu, mức kiểm soát cơn và độ an thần.'],
      ['Sau IHD', 'Ghi giờ kết thúc thực tế, số giờ đến khi lấy mẫu và mọi liều xen giữa.'],
      ['Đọc kết quả', 'ICU 5.4 nêu mức loại qua lọc 20–50%. Đây không phải tỷ lệ bù cố định hoặc ngưỡng nồng độ.'],
      ['Kèm thay huyết tương', 'Ghi giờ dùng so với phiên thay. Phân biệt thay huyết tương với thẩm tách ngắt quãng.']
    ],
    steps: [
      ['Dựng lịch', 'Liều gần nhất 20:00 hôm trước. Mẫu 07:50 cách liều 11 giờ 50 phút. IHD từ 08:00 đến 12:00, tổng 4 giờ.'],
      ['Kiểm tra mẫu thứ hai', 'Lúc 15:00 là 3 giờ sau phiên và 7 giờ 10 phút sau mẫu đầu. Đây là giờ minh họa của ca, không phải quy định cho mọi người bệnh.'],
      ['Tính thay đổi', 'Không có liều xen giữa. Giảm tuyệt đối 24 − 18 = 6 mg/L. Giảm tương đối 6 ÷ 24 × 100 = 25%.'],
      ['Kiểm tra ý nghĩa', 'Hai mẫu bao gồm cả thời gian ngoài phiên và giai đoạn tái phân bố. Chưa biết bao nhiêu mg đã bị máy loại hay cần bù.']
    ],
    result: 'Nếu 18 mg/L vẫn phù hợp với mức từng kiểm soát cơn và lâm sàng ổn định, không tự bổ sung sau IHD chỉ vì giảm 25%. Đánh giá ngay nếu xuất hiện cơn hoặc an thần quá mức.',
    ref: 'ICU 5.4, 5.6, 6.1 · Gan 14.9. Bảng IHD yêu cầu dựa vào nồng độ, không ấn định lượng bù.',
    alt: {
      title: 'Có liều dùng sau lọc',
      steps: [
        ['Kiểm tra hồ sơ thực dùng', 'Giả sử có thêm một liều lúc 13:00. Mẫu 15:00 nay cách liều đó 2 giờ dù vẫn cách cuối IHD 3 giờ.'],
        ['Đọc lại chênh lệch', 'Dù vẫn đo 24 và 18 mg/L, mức giảm 6 mg/L đã chịu tác động của liều vừa dùng. Không thể quy chênh lệch cho phiên IHD.']
      ],
      result: 'Xác minh số mg đã dùng lúc 13:00 và liều duy trì dự kiến trước khi bàn đến bổ sung. Tránh bù trùng sau lọc.',
      monitor: 'Theo dõi cơn, tri giác, hô hấp. Ghi giờ dùng thực tế và lấy mẫu trước phiên kế theo kế hoạch đã thống nhất.'
    }
  },
  carbamazepin: {
    rows: [
      ['So sánh hai lần đo', 'Cùng dạng bào chế, khoảng liều, thời điểm lấy và phương pháp xét nghiệm. Ghi số liều đã thực sự dùng.'],
      ['Tự cảm ứng', 'Carbamazepin cảm ứng chuyển hóa của chính mình qua CYP3A4. Cần biết ngày khởi trị và ngày đổi liều.'],
      ['Bệnh gan', 'Mục Gan 7 yêu cầu đo nồng độ. Mục 8 cảnh báo ngừng khi bệnh gan hoạt động, cần kế hoạch thay thuốc chống co giật an toàn.'],
      ['Tương tác', 'Nếu phối hợp tacrolimus, kiểm tra nồng độ tacrolimus khi bắt đầu, đổi liều hoặc ngừng carbamazepin.']
    ],
    steps: [
      ['Dựng lịch mẫu', 'Giả sử bắt đầu thuốc ngày 1, hai mẫu được lấy ngày 7 và ngày 21. Mỗi mẫu 07:50 cách liều tối 20:00 là 11 giờ 50 phút. Kiểm tra thuốc thêm vào hoặc ngừng giữa hai ngày.'],
      ['Tính mức giảm', '8 − 5 = 3 mg/L. So với mẫu đầu, 3 ÷ 8 × 100 = 37,5%. Chưa có bằng chứng 8 mg/L là đích của người bệnh này.'],
      ['Xác định nguyên nhân', 'Kiểm tra nhật ký dùng thuốc, hấp thu và chức năng gan. Tự cảm ứng là một khả năng nếu mới khởi trị, chưa thể xác nhận bằng hai kết quả.'],
      ['Kiểm tra điều kiện an toàn', 'Nếu nghi bệnh gan đang hoạt động, ưu tiên đánh giá ngay việc ngừng và thay thế có giám sát trước khi xem xét tăng liều.']
    ],
    result: 'Không suy ra mức tăng liều từ 8 ÷ 5 = 1,6. Chọn liều tiếp theo dựa trên kiểm soát cơn, diễn biến gan, tương tác và nồng độ đã xác minh.',
    ref: 'Gan 7, 8, 12.5 · ICU 18.1. Ngày lấy mẫu là ví dụ của cơ sở. Tài liệu gan không quy định đích nồng độ chung hoặc hệ số chỉnh theo Child-Pugh.',
    alt: {
      title: 'Bỏ liều tối trước lấy mẫu',
      steps: [
        ['Đổi mốc liều thực dùng', 'Nếu bỏ liều 20:00 ngày 20, liều gần nhất là 08:00 ngày 20. Mẫu 07:50 ngày 21 cách liều thực dùng 23 giờ 50 phút.'],
        ['So lại hai mẫu', 'Khoảng từ liều đến lấy mẫu dài hơn 12 giờ so với lần đầu. Không thể dùng mức giảm 37,5% để suy ra tăng thanh thải.']
      ],
      result: 'Xử lý liều bỏ sót theo quy trình của cơ sở, không tự gấp đôi hoặc tăng duy trì từ mẫu này.',
      monitor: 'Đánh giá cơn và gan ngay. Khi đã dùng lại đều và ổn định, lấy mẫu cùng giờ trước liều theo kế hoạch của nhóm điều trị.'
    }
  }
};
