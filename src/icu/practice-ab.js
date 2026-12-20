// Các số đo minh họa là dữ liệu của ca TDM đang mở, trừ khi nêu giả định mới.
// Khoảng tham khảo đi kèm phương pháp, thời điểm lấy mẫu và phương thức lọc.
export default {
  vancomycin: {
    rows: [
      ['Mẫu 1', 'Sau cuối truyền 1–2 giờ. Hai mẫu phải cùng khoảng liều, ở trạng thái ổn định.'],
      ['Mẫu 2', 'Ngay trước liều kế. Ghi cả giờ bắt đầu và kết thúc truyền.'],
      ['Đích AUC₂₄', '400–600 mg·giờ/L ở nhiễm MRSA nặng, giả định MIC 1 mg/L theo vi pha loãng.'],
      ['Cách nhập giờ', 'TDM thuốc tính từ cuối truyền. Công cụ CRRT tính từ đầu truyền.']
    ],
    steps: [
      ['Đặt giờ lên cùng một trục', 'Truyền từ 08:00 đến 10:00. Hai mẫu 11:00 và 20:00 cách cuối truyền 1 và 10 giờ, cách nhau 9 giờ.'],
      ['Tính hằng số thải trừ', 'Với ln là logarit tự nhiên, k = ln(C₁/C₂) ÷ Δt = ln(35/18) ÷ 9 ≈ 0,073886 giờ⁻¹. Giữ số chưa làm tròn khi tính tiếp.'],
      ['Tìm đỉnh và đáy', 'Ngoại suy ngược 1 giờ về cuối truyền. Đỉnh = 35 × exp(k × 1) ≈ 37,684 mg/L. Mẫu thứ hai lấy sát liều kế nên đáy là 18 mg/L.'],
      ['Tính từng phần diện tích', 'Pha truyền theo hình thang ≈ 2 × (37,684 + 18) ÷ 2 = 55,684 mg·giờ/L. Pha thải trừ ≈ (37,684 − 18) ÷ 0,073886 = 266,41 mg·giờ/L.'],
      ['Quy về một ngày', 'AUC₂₄ ≈ (55,684 + 266,41) × 24 ÷ 12 ≈ 644,2 mg·giờ/L. Chọn đích minh họa 500. Liều mới ≈ 2.000 × 500 ÷ 644,2 ≈ 1.552 mg/ngày, tức khoảng 776 mg mỗi 12 giờ.']
    ],
    result: 'Thử đối chiếu lịch truyền tĩnh mạch 750 mg trong 2 giờ mỗi 12 giờ. Nếu CL không đổi, AUC₂₄ dự báo ≈ 644,2 × 1.500 ÷ 2.000 = 483,2 mg·giờ/L. Cần xác nhận thận, nguy cơ độc tính và đo lại trước khi chấp nhận lịch đã làm tròn.',
    ref: 'Sổ tay công thức ICU 3 và 4.2 · Mô hình hai mẫu của công cụ TDM thuốc. Lịch làm tròn chỉ để đối chiếu.',
    alt: {
      title: 'Hai mẫu 28 và 14 mg/L',
      steps: [
        ['Giữ giờ và liều cũ', 'Cùng lịch 1.000 mg mỗi 12 giờ, k = ln(28/14) ÷ 9 ≈ 0,07702 giờ⁻¹. Đỉnh ≈ 28 × exp(k × 1) ≈ 30,24 mg/L, đáy 14 mg/L.'],
        ['Tính lại phơi nhiễm', 'Pha truyền ≈ 44,24 và pha thải trừ ≈ 210,89 mg·giờ/L. AUC₂₄ ≈ (44,24 + 210,89) × 2 ≈ 510,3 mg·giờ/L.']
      ],
      result: 'AUC₂₄ trong đích. Nếu đáp ứng và chức năng thận ổn định, ca này có thể giữ 1.000 mg truyền tĩnh mạch trong 2 giờ mỗi 12 giờ dù đáy là 14 mg/L.',
      monitor: 'Đánh giá lại AUC khi thay đổi chức năng thận hoặc liều. Ưu tiên Bayes nếu chưa ổn định.'
    }
  },
  'vancomycin-crrt': {
    rows: [
      ['Lần đo sớm', 'Trong 24 giờ đầu và sau thay đổi CRRT. Lấy ở vị trí khác nòng truyền thuốc.'],
      ['Css khi truyền liên tục', '20–25 mg/L khi tốc độ, thanh thải và nồng độ đã ổn định.'],
      ['AUC₂₄', 'Css × 24 giờ. Với Css 20–25 mg/L, AUC₂₄ là 480–600 mg·giờ/L, nằm trong đích chung 400–600 khi MIC 1 mg/L.'],
      ['Điều kiện tính CL', 'CL = tốc độ truyền ÷ Css. Không dùng tỷ lệ nếu vừa gián đoạn lọc hoặc truyền.']
    ],
    steps: [
      ['Kiểm tra lượng thuốc', 'Bơm truyền đều 60 mg/giờ trong 24 giờ, tương ứng 60 × 24 = 1.440 mg/ngày.'],
      ['Đổi nồng độ thành AUC', 'Ở trạng thái ổn định, AUC₂₄ = 30 × 24 = 720 mg·giờ/L. Cần đánh giá nguy cơ độc thận ngay.'],
      ['Suy ra CL toàn phần', 'CL = 60 mg/giờ ÷ 30 mg/L = 2 L/giờ. Giá trị này đã bao gồm phần lọc qua máy khi lấy mẫu.'],
      ['Thử đích 22 mg/L', 'Tốc độ = CL × Css đích = 2 × 22 = 44 mg/giờ. AUC₂₄ dự báo = 22 × 24 = 528 mg·giờ/L.']
    ],
    result: 'Duy trì lý thuyết bằng truyền tĩnh mạch liên tục 44 mg/giờ, tức 1.056 mg/24 giờ nếu CL giữ nguyên. Đội điều trị quyết định có cần tạm ngừng và khi nào truyền lại.',
    ref: 'ICU 4.4–4.5 · Vancomycin khi lọc máu liên tục 1–6. Công thức truyền liên tục ở trạng thái ổn định.',
    alt: {
      title: 'CRRT ngừng 6 giờ trước mẫu',
      steps: [
        ['Dựng lại 24 giờ', 'Máy chỉ chạy 24 − 6 = 18 giờ. Nếu bơm thuốc vẫn chạy, riêng lúc máy ngừng đã đưa vào 60 × 6 = 360 mg.'],
        ['Đọc lại mẫu 30 mg/L', 'Thanh thải thay đổi giữa hai giai đoạn. Mẫu 08:00 không đại diện cho toàn bộ 24 giờ, nên chưa thể quy ra AUC₂₄ bằng phép nhân 24.']
      ],
      result: 'Chưa dùng tốc độ 44 mg/giờ của ca ổn định. Báo ngay nồng độ cao cho đội điều trị và ghi rõ giờ ngừng, giờ chạy lại, lượng thuốc thực nhận và nước tiểu.',
      monitor: 'Đánh giá độc tính ngay, lấy thêm mẫu theo diễn biến và kiểm tra lại khi chế độ lọc, truyền đã ổn định.'
    }
  },
  'vancomycin-ihd': {
    rows: [
      ['Mẫu trước IHD', '15–20 mg/L ngay trước phiên. Tránh lấy trong phiên và 2 giờ đầu sau phiên.'],
      ['Duy trì sau phiên đủ giờ', 'Màng thấm cao 10 mg/kg, màng thấm thấp 7,5 mg/kg theo bảng 5.4.'],
      ['Nghỉ 72 giờ', 'Ví dụ mục 5.2 dùng hệ số 875 ÷ 700 = 1,25 sau phiên màng thấm cao. Kiểm tra phác đồ của đơn vị.'],
      ['Khi đổi lịch', 'Đánh giá lại riêng nếu truyền trong phiên, đổi màng, rút ngắn phiên hoặc chuyển sang SLED.']
    ],
    steps: [
      ['Xác nhận mốc lấy mẫu', 'Mẫu thứ Sáu 07:55 sớm hơn giờ lọc 5 phút. Nồng độ 17 mg/L nằm trong khoảng trước lọc 15–20 mg/L.'],
      ['Kiểm tra lịch', 'IHD từ 08:00 đến 12:00, đủ 4 giờ. Từ đầu phiên thứ Sáu tới đầu phiên thứ Hai là 3 × 24 = 72 giờ.'],
      ['Tính liều sau phiên', 'Đã nạp, dùng màng thấm cao. Liều duy trì cơ sở = 10 mg/kg × 80 kg = 800 mg.'],
      ['Đối chiếu khoảng nghỉ dài', 'Theo ví dụ 5.2, mức tăng là 800 × 0,25 = 200 mg. Tổng sau phiên = 800 + 200 = 1.000 mg.']
    ],
    result: 'Trong ca này, mức đối chiếu là 1.000 mg truyền tĩnh mạch sau IHD thứ Sáu. Đây là toàn bộ liều sau phiên, tránh cộng thêm một liều bù khác.',
    ref: 'ICU 5.1–5.2, 5.4 và 5.6 · Minh họa IHD thường quy, duy trì sau lọc, màng thấm cao.',
    alt: {
      title: 'Phiên dừng sau 2 giờ',
      steps: [
        ['Tính giờ chạy thật', 'Dừng lúc 10:00 thay vì 12:00. Thời gian thực nhận là 2 ÷ 4 = 50% kế hoạch.'],
        ['Xét phần thuốc bị loại', 'Mẫu 17 mg/L vẫn là trước lọc. Chạy nửa thời gian không đồng nghĩa loại đúng nửa lượng thuốc hoặc cần đúng 500 mg.']
      ],
      result: 'Xác nhận có lọc bù trong ngày hay không, đối chiếu quy trình sau phiên bị cắt ngắn với đội lọc máu trước khi quyết định liều.',
      monitor: 'Nếu cần mẫu sau lọc, tính đến tái phân bố và tránh 2 giờ đầu. Đo lại ngay trước phiên kế tiếp theo lịch thực tế.'
    }
  },
  gentamicin: {
    rows: [
      ['Hai mẫu sau liều đầu', 'Cùng pha thải trừ sau phân bố, cách nhau ít nhất 6–8 giờ. Tính từ đầu truyền.'],
      ['Ngoài lọc máu', 'Theo mục 5.2, Cmax/MIC ≥ 8–10 và đáy < 0,5 mg/L.'],
      ['CRRT', 'Mục ICU 4.4 nêu nồng độ < 2 mg/L để xem xét dùng lại gentamicin. Cần rà soát máy và chức năng thận.'],
      ['Trước IHD', 'Mục ICU 5.6 nêu 3,5–5 mg/L trước phiên. Khác thời điểm và phác đồ với mẫu đáy ngoài lọc.']
    ],
    steps: [
      ['Quy giờ lấy mẫu', 'Truyền 350 mg từ 08:00 đến 09:00. Mẫu 11:00 và 19:00 ở giờ 3 và 11 tính từ đầu truyền.'],
      ['Tính tốc độ thải trừ', 'k = ln(12/4) ÷ (11 − 3) ≈ 0,13733 giờ⁻¹. Bán thải ≈ 0,693 ÷ k ≈ 5,05 giờ.'],
      ['Tính ngược về 09:00', 'Đỉnh ≈ 12 × exp(k × 2) ≈ 15,79 mg/L. Với MIC 1 mg/L, tỷ số đỉnh/MIC ≈ 15,79.'],
      ['Dự báo tới 08:00 hôm sau', 'Còn 24 − 11 = 13 giờ từ mẫu 2. Đáy ≈ 4 × exp(−k × 13) ≈ 0,67 mg/L, cao hơn mốc 0,5 mg/L.']
    ],
    result: 'Liều đầu 350 mg tĩnh mạch đạt tỷ số đỉnh/MIC. Chưa thể lặp lại theo lịch 24 giờ chỉ dựa vào đỉnh. Kiểm tra đáy thực tế và cân nhắc giãn khoảng liều theo quy trình.',
    ref: 'Sổ tay công thức ICU 3, 5.2 · ICU 4.4, 5.6, 23. Ví dụ hai mẫu ngoài nhãn, không dùng toán đồ Hartford.',
    alt: {
      title: 'Thử mốc 36 giờ',
      steps: [
        ['Đổi thời điểm dự báo', 'Giả sử chưa dùng liều mới và CL không đổi. Từ mẫu 19:00 đến 20:00 hôm sau còn 36 − 11 = 25 giờ.'],
        ['Ước tính nồng độ còn lại', 'C₃₆ ≈ 4 × exp(−0,13733 × 25) ≈ 0,13 mg/L, thấp hơn 0,5 mg/L.']
      ],
      result: 'Khoảng 36 giờ dự kiến cho nồng độ tồn dư thấp hơn. Mức 350 mg mỗi 36 giờ chỉ là lịch để thẩm định, cần kiểm tra khả năng đạt hiệu quả trong cả khoảng liều.',
      monitor: 'Đo nồng độ trước mốc dự kiến dùng lại, đối chiếu thận, MIC, đáp ứng và quy trình tại đơn vị.'
    }
  },
  amikacin: {
    rows: [
      ['Liều đầu trong sốc', 'Phác đồ ngoài nhãn 25–30 mg/kg, đỉnh 60–80 mg/L. Xác nhận loại cân nặng.'],
      ['Hai mẫu ngoài lọc', 'Cmax/MIC ≥ 8–10 và đáy < 2,5 mg/L theo mục 5.2.'],
      ['CRRT', 'ICU 4.4 tổng hợp các mốc dùng lại khác nhau, dưới 2,5 đến dưới 5 mg/L. Phải chọn đúng quy trình, tránh biến khoảng này thành lệnh dùng thuốc.'],
      ['IHD', 'ICU 5.6 nêu mẫu trước lọc < 10 mg/L. Không thay cho đáy của ca không lọc.']
    ],
    steps: [
      ['Tính liều đầu', 'Với cân tính liều đã xác nhận là 70 kg, chọn mức 25 mg/kg trong ca sốc. Liều đầu = 25 × 70 = 1.750 mg tĩnh mạch trong 1 giờ.'],
      ['Tính k từ hai mẫu', 'Mẫu ở giờ 3 và 11 tính từ đầu truyền. k = ln(48/11) ÷ (11 − 3) ≈ 0,18416 giờ⁻¹.'],
      ['Ngoại suy đỉnh', 'Từ mẫu 11:00 lùi 2 giờ về cuối truyền. Đỉnh ≈ 48 × exp(k × 2) ≈ 69,375 mg/L. Với MIC 4 mg/L, tỷ số ≈ 69,375 ÷ 4 ≈ 17,3.'],
      ['Ngoại suy đáy', 'Từ mẫu 19:00 đến 08:00 hôm sau còn 13 giờ. Nồng độ ≈ 11 × exp(−k × 13) ≈ 1,00 mg/L.']
    ],
    result: 'Đỉnh sau 1.750 mg trong ca này đạt mục tiêu mô phỏng. Mốc 24 giờ có đáy dự báo dưới 2,5 mg/L, nhưng cần đo lại và xác nhận thận trước khi chọn liều tiếp trong sốc.',
    ref: 'Sổ tay công thức ICU 3, 5.2–5.3 · ICU 4.4, 5.6, 21, 23. Liều đầu vượt trần nhãn 1.500 mg/ngày.',
    alt: {
      title: 'Mẫu thứ hai 16 mg/L',
      steps: [
        ['Tính lại k và đỉnh', 'Cùng giờ lấy mẫu và liều đầu. k = ln(48/16) ÷ 8 ≈ 0,13733 giờ⁻¹. Đỉnh ≈ 48 × exp(k × 2) ≈ 63,17 mg/L.'],
        ['Tính lại đáy', 'C₂₄ ≈ 16 × exp(−k × 13) ≈ 2,68 mg/L, trên giới hạn 2,5 mg/L.']
      ],
      result: 'Đỉnh vẫn đạt nhưng thải trừ chậm hơn. Cần xem lại khoảng liều và nồng độ thực đo trước khi lặp lại, tránh tăng liều đơn.',
      monitor: 'Kiểm tra nước tiểu, creatinin, thời điểm bù dịch và nồng độ trước khi cân nhắc dùng tiếp.'
    }
  },
  tobramycin: {
    rows: [
      ['Một lần mỗi ngày', 'Đỉnh 16–20 mg/L và đáy < 1 mg/L theo bảng PharmaDesk, ngoài lọc máu.'],
      ['Ngoại suy', 'Chỉ dùng hai mẫu cùng pha thải trừ sau phân bố, không có liều xen giữa. Công cụ hai mẫu chưa có tobramycin, không chọn một thuốc khác để tính thay.'],
      ['Chia nhiều lần', 'Đích đỉnh phụ thuộc vị trí và mức độ nhiễm khuẩn. Chọn lại đích trước khi tính.'],
      ['Lọc máu', 'Dùng phương pháp dành cho đúng loại lọc. Mốc dùng lại gentamicin trong CRRT không tự động áp cho tobramycin.']
    ],
    steps: [
      ['Xác định hai khoảng thời gian', 'Mẫu 11:00 cách cuối truyền 2 giờ. Mẫu 19:00 cách mốc dự kiến dùng lại 08:00 hôm sau 13 giờ.'],
      ['Tính k', 'Hai mẫu cách nhau 8 giờ. k = ln(12,5/2,5) ÷ 8 ≈ 0,20118 giờ⁻¹.'],
      ['Kiểm tra đỉnh', 'Đỉnh cuối truyền ≈ 12,5 × exp(k × 2) ≈ 18,69 mg/L, trong khoảng 16–20 mg/L.'],
      ['Kiểm tra đáy', 'Đáy dự kiến ≈ 2,5 × exp(−k × 13) ≈ 0,18 mg/L, dưới 1 mg/L.']
    ],
    result: 'Hai mốc phù hợp với lịch mỗi 24 giờ nếu thận ổn định. Ví dụ, nếu liều thực nhận đã xác minh là 350 mg tĩnh mạch trong 1 giờ, ca này chưa gợi ý tăng mức 350 mg. Không suy ra số mg chỉ từ hai nồng độ.',
    ref: 'PharmaDesk · Mục tiêu TDM · Sổ tay công thức ICU 3 · ICU 4.3, 5.3. Liều 350 mg là giả định bổ sung để đọc ca.',
    alt: {
      title: 'Mẫu thứ hai 6 mg/L',
      steps: [
        ['Tính lại đỉnh', 'k = ln(12,5/6) ÷ 8 ≈ 0,09175 giờ⁻¹. Đỉnh ≈ 12,5 × exp(k × 2) ≈ 15,02 mg/L.'],
        ['Kiểm tra nguy cơ tích lũy', 'Đáy ≈ 6 × exp(−k × 13) ≈ 1,82 mg/L, cao hơn mốc 1 mg/L.']
      ],
      result: 'Đỉnh thấp và đáy cao cùng xuất hiện. Tăng liều đơn giữ nguyên khoảng cách có thể làm tăng tích lũy. Kiểm tra lại dữ liệu và đánh giá cả liều lẫn khoảng liều.',
      monitor: 'Đo đáy thực tế trước liều kế và xem lại chức năng thận, thời gian truyền, tính hợp lệ của hai mẫu.'
    }
  },
  'beta-lactam': {
    rows: [
      ['Sau 24–48 giờ', 'Truyền ngắt quãng lấy đáy ngay trước liều kế. Truyền liên tục đo Css khi đã ổn định.'],
      ['Đích theo MIC', 'Tối thiểu nồng độ tự do trên MIC suốt khoảng liều. Ca này chọn đích 4–8 lần MIC theo SFPT/SFAR.'],
      ['Css tự do/MIC thấp', 'Dưới 2 lần, cân nhắc tăng 50%. Từ 2 đến dưới 4 lần, tăng 25% theo thang ngoài nhãn của ca.'],
      ['Css tự do/MIC cao', 'Trên 8 đến 10 lần, cân nhắc giảm 25%. Trên 10 lần, giảm 50%. Đánh giá ngay nếu có độc tính.'],
      ['Tại 4 hoặc 8 lần', 'Đích và bậc điều chỉnh chạm nhau. Đối chiếu quy trình đơn vị trước khi quyết định.']
    ],
    steps: [
      ['Đổi đơn vị meropenem', 'Truyền liên tục 2,4 g/24 giờ tương đương 2.400 ÷ 24 = 100 mg/giờ sau nạp.'],
      ['Xác định đích', 'MIC 2 mg/L cho khoảng tự do từ 4 × 2 đến 8 × 2, tức 8–16 mg/L. Kết quả 7 mg/L đã là nồng độ tự do.'],
      ['Tra một bậc duy nhất', 'Css tự do/MIC = 7 ÷ 2 = 3,5. Trong ca này chọn tăng 25% theo mục 4.5, nên tốc độ = 100 × 1,25 = 125 mg/giờ.'],
      ['Kiểm tra dự báo', 'Nếu CL và phần tự do không đổi, Css tự do dự báo ≈ 7 × 1,25 = 8,75 mg/L. Tỷ số mới ≈ 8,75 ÷ 2 = 4,38.']
    ],
    result: 'Meropenem truyền tĩnh mạch liên tục 125 mg/giờ tương ứng 125 × 24 = 3.000 mg/24 giờ trong mô phỏng. Xác nhận độ bền dung dịch, lịch đổi túi và đo lại Css.',
    ref: 'TDM A8 · ICU 4.4–4.5, 23. Chiến lược ngoài nhãn. Thang Css chỉ dùng cho truyền liên tục ổn định.',
    alt: {
      title: 'Piperacilin–tazobactam truyền 4 giờ',
      steps: [
        ['Đổi sang ca truyền kéo dài', 'Giả định CVVHDF 3 L/giờ, đang dùng 4,5 g phối hợp tĩnh mạch mỗi 8 giờ, truyền trong 4 giờ theo ICU 4.4. Tổng 4,5 × 3 = 13,5 g phối hợp/ngày.'],
        ['Lấy đáy piperacilin', 'Sau 48 giờ, liều từ 00:00 đến 04:00. Mẫu 07:55 trước liều 08:00 có piperacilin tự do 20 mg/L, MIC 4 mg/L.'],
        ['So với đích của ca', 'Tỷ số đáy tự do/MIC = 20 ÷ 4 = 5, trong khoảng đã chọn. Đây là mẫu đáy của thành phần piperacilin.']
      ],
      result: 'Nếu đáp ứng phù hợp và chưa có độc tính, ca này chưa gợi ý đổi lịch 4,5 g phối hợp mỗi 8 giờ. Không dùng thang Css hoặc suy ra chắc chắn thời gian trên MIC từ một mẫu.',
      monitor: 'Đo lại đáy sau đổi liều, đổi dòng dịch thải hoặc chức năng thận. Ghi rõ số gam phối hợp và thành phần được đo.'
    }
  },
  cefepim: {
    rows: [
      ['Mẫu ngắt quãng', 'Lấy ngay trước liều kế sau 24–48 giờ. Nếu có dấu hiệu thần kinh mới, đánh giá ngay.'],
      ['Đáy cảnh báo', '20–35 mg/L là khoảng các ngưỡng thường gặp theo ICU 21. Đây không phải khoảng điều trị.'],
      ['Đánh giá đồng thời', 'Ý thức, co giật, nước tiểu, CrCl, giờ truyền, loại mẫu và nguyên nhân khác gây lú lẫn.']
    ],
    steps: [
      ['Kiểm tra loại mẫu', 'Từ cuối truyền 03:00 đến 07:55 là 4 giờ 55 phút. Còn 5 phút trước liều 08:00, phù hợp với mẫu đáy.'],
      ['So với các ngưỡng', '28 mg/L cao hơn mốc 20 mg/L là 8 mg/L. Dù còn dưới 35 mg/L, vẫn có nguy cơ độc thần kinh.'],
      ['Đặt cạnh diễn biến', 'Lú lẫn mới cùng lượng nước tiểu giảm gợi ý tích lũy. Không thể quy nồng độ này thành phần trăm cần giảm bằng thang Css/MIC.']
    ],
    result: 'Báo ngay trước liều 08:00 để đánh giá độc tính và cân nhắc tạm ngừng hoặc thay thuốc, bảo đảm điều trị nhiễm khuẩn. Chưa đủ dữ liệu để tính liều dùng lại.',
    ref: 'TDM A8 · ICU 4.4, 21 và 22. Dùng kết luận đối chiếu các ngưỡng tại ICU 21.',
    alt: {
      title: 'Ca khác đang CRRT ổn định',
      steps: [
        ['Kiểm tra lịch đang dùng', 'Giả định CRRT nhận 1 L/giờ, đã qua giai đoạn đầu, đang dùng cefepim 1 g tĩnh mạch mỗi 8 giờ theo mức tra ICU 4.4. Tổng 1 × 24 ÷ 8 = 3 g/ngày.'],
        ['Đọc đáy tự do', 'Nếu mẫu ngay trước liều có nồng độ tự do 10 mg/L và MIC 2 mg/L, đáy tự do/MIC = 5. Ca này không có triệu chứng thần kinh mới.']
      ],
      result: 'Tỷ số ở mẫu đáy nằm trong khoảng 4–8 của ca. Nếu đáp ứng tốt, chưa có lý do từ mẫu này để tăng 1 g mỗi 8 giờ. Không dùng lịch này để khởi động lại thuốc ở ca lú lẫn.',
      monitor: 'Theo dõi thần kinh, nước tiểu và dịch thải. Đo lại khi thay đổi CL. Phân biệt đáy tự do với ngưỡng độc tính của nồng độ toàn phần.'
    }
  },
  linezolid: {
    rows: [
      ['Giờ lấy đáy', 'Ngay trước liều từ ngày 3, đo lại sau chỉnh liều và hằng tuần khi ổn định.'],
      ['Khoảng tham chiếu', '2–7 mg/L trong mục CRRT hoặc 2–8 mg/L tùy cơ sở.'],
      ['Đáy vượt giới hạn trên', 'Theo A6, tổng liều mới ước tính = tổng liều cũ × đáy đích ÷ đáy đo.'],
      ['Kiểm tra an toàn', 'Theo dõi tiểu cầu, công thức máu, gan thận và thuốc tương tác.']
    ],
    steps: [
      ['Tính liều ngày', '600 mg mỗi 12 giờ tương ứng 24 ÷ 12 = 2 lần và 600 × 2 = 1.200 mg/ngày.'],
      ['Xác định hệ số', 'Đáy 14 mg/L cao hơn cả hai giới hạn. Ví dụ A6 chọn đích 6 mg/L, hệ số còn lại = 6 ÷ 14 ≈ 0,429.'],
      ['Quy lại mỗi lần', 'Liều mới ≈ 1.200 × 6 ÷ 14 ≈ 514 mg/ngày. Nếu vẫn chia 2 lần, mỗi lần lý thuyết ≈ 514 ÷ 2 = 257 mg.']
    ],
    result: '257 mg mỗi 12 giờ là phép tính ngoài nhãn. Trước khi làm tròn cần xem chỉ định, MIC, đường dùng, dạng thuốc, tiểu cầu và nguy cơ thiếu phơi nhiễm.',
    ref: 'TDM A6 · ICU 4.5. Mức 300 mg mỗi 12 giờ trong A6 thuộc đề xuất riêng cho nhóm nguy cơ, cần TDM.',
    alt: {
      title: 'Có thêm suy gan nặng',
      steps: [
        ['Đối chiếu phương án riêng', 'Giả sử vẫn có đáy 14 mg/L với 600 mg mỗi 12 giờ và xác nhận suy gan nặng. A6 nêu phương án ngoài nhãn 300 mg mỗi 12 giờ, tức 600 mg/ngày.'],
        ['Kiểm tra bằng mô hình tỷ lệ', 'Nếu quan hệ liều và đáy gần tuyến tính, đáy dự kiến ≈ 14 × 600 ÷ 1.200 = 7 mg/L. Đây là giới hạn trên của khoảng 2–7 mg/L.']
      ],
      result: 'Đội điều trị có thể thẩm định lịch 300 mg tĩnh mạch mỗi 12 giờ trong bối cảnh này. Không áp dụng đồng thời thêm hệ số 6/14.',
      monitor: 'Định lượng lại ngay trước liều theo quy trình sau điều chỉnh. Theo dõi công thức máu hằng tuần hoặc sớm hơn khi tiểu cầu giảm.'
    }
  },
  teicoplanin: {
    rows: [
      ['Nạp khi CRRT', 'ICU 4.4 nêu 4 liều 10–12 mg/kg, cách nhau 12 giờ. Xác minh từng lần đã truyền.'],
      ['Duy trì theo phương thức', 'CVVH 10 mg/kg mỗi 48 giờ, CVVHD 8 mg/kg mỗi 24 giờ, CVVHDF 6 mg/kg mỗi 24 giờ theo bảng khởi đầu.'],
      ['Mẫu đáy', '15–30 mg/L trong CRRT, lấy trước liều kế. Đối chiếu chỉ định, albumin và thời điểm thay màng.']
    ],
    steps: [
      ['Kiểm đủ nạp', 'Giả sử cân tính liều 70 kg, chọn 10 mg/kg trong bảng. Mỗi lần 10 × 70 = 700 mg, tổng 4 lần cách nhau 12 giờ là 2.800 mg.'],
      ['Tra đúng phương thức', 'Với CVVHDF, mức duy trì tham khảo = 6 × 70 = 420 mg tĩnh mạch mỗi 24 giờ. Đây là mức tra ban đầu.'],
      ['Diễn giải mẫu 07:55', 'Đáy toàn phần 10,5 mg/L thấp hơn giới hạn 15 mg/L là 4,5 mg/L. Khi albumin giảm, chưa thể suy ra phần tự do cũng thiếu tương ứng.']
    ],
    result: 'Rà soát mức tham khảo 420 mg mỗi 24 giờ với lượng thực nhận. Không tự tăng theo hệ số 15 ÷ 10,5. Kiểm tra đáp ứng, albumin, màng và nồng độ tự do nếu đo được.',
    ref: 'ICU 4.1, 4.4–4.5, 11.3. Cân nặng 70 kg là giả định minh họa. Chưa thống nhất cách chỉnh theo albumin.',
    alt: {
      title: 'Hồ sơ chỉ có 3 lần nạp',
      steps: [
        ['Kiểm tra lượng đã ghi', 'Ba lần 700 mg tương ứng 2.100 mg, thấp hơn tổng nạp dự kiến 2.800 mg là 700 mg.'],
        ['Kiểm tra giờ truyền', 'Đối chiếu phiếu lĩnh, bơm và hồ sơ điều dưỡng để xác định liều thứ tư có thực sự bị bỏ qua hay chỉ thiếu ghi chép.']
      ],
      result: 'Chưa quy đáy thấp cho liều duy trì. Chênh lệch hồ sơ 700 mg không phải chỉ định truyền bù ngay.',
      monitor: 'Đánh giá lại kế hoạch nạp với đội điều trị. Ghi giờ liều cuối và lấy lại đáy đúng trước liều đã thống nhất.'
    }
  },
  colistin: {
    rows: [
      ['Chế phẩm', 'CMS là tiền thuốc. Kiểm tra nhãn ghi mg CMS, mg hoạt tính colistin (CBA) hay triệu đơn vị (MIU).'],
      ['Quy đổi gần đúng', '1 MIU ≈ 33 mg CBA. Không coi 1 mg CMS bằng 1 mg CBA.'],
      ['Mẫu đáy', 'Lấy trước liều kế và ghi giờ truyền. Một đáy không cho biết nồng độ trung bình.'],
      ['Trung bình khi ổn định', 'Đích colistin hoạt tính 2 mg/L. Mục 4.5 cảnh báo độc tính từ 4 mg/L.']
    ],
    steps: [
      ['Kiểm tra liều ghi trên phiếu', 'Giả sử đang dùng mức CRRT của đồng thuận 2019 là 220 mg CBA mỗi 12 giờ. Tổng = 220 × 2 = 440 mg CBA/ngày, xấp xỉ 440 ÷ 33 = 13,3 MIU/ngày.'],
      ['Tách hai kết quả', 'Đáy 07:55 là 2,5 mg/L. Ghi đủ giờ truyền CMS và các mẫu colistin hoạt tính theo mô hình của cơ sở. Kết quả trung bình 4,2 mg/L do mô hình trả về.'],
      ['Đánh giá phơi nhiễm', 'Trung bình bằng 4,2 ÷ 2 = 2,1 lần đích. Nếu đại diện trọn ngày, AUC₂₄ = 4,2 × 24 = 100,8 mg·giờ/L, so với 2 × 24 = 48 mg·giờ/L ở đích.']
    ],
    result: 'Mức trung bình vượt mốc cảnh báo. Đánh giá độc tính và kế hoạch giảm phơi nhiễm ngay. 440 mg CBA/ngày là giả định về lượng đã dùng, không phải liều tiếp theo.',
    ref: 'ICU 4.4–4.5, 21, 24 · Sổ tay công thức ICU 6.1. Quy đổi theo công cụ colistin, luôn xác nhận đơn vị thực trên lọ.',
    alt: {
      title: 'Chỉ có đáy 2,5 mg/L',
      steps: [
        ['Phân loại mẫu', 'Mẫu 07:55 được lấy trước liều 08:00 là 5 phút. Kết quả chỉ phản ánh một thời điểm cuối khoảng 12 giờ.'],
        ['Xác định dữ liệu còn thiếu', 'Không thể lấy 2,5 × 24 để thay cho AUC₂₄. Cần giờ bắt đầu, kết thúc từng lần truyền, các mẫu bổ sung và thời gian chạy máy tương ứng.']
      ],
      result: 'Chưa tính được liều mới từ một mẫu đáy. Kiểm tra ngay nguy cơ tích lũy, đơn vị chế phẩm và trao đổi với nơi xét nghiệm.',
      monitor: 'Bổ sung mẫu theo mô hình được xác nhận tại cơ sở. Theo dõi chức năng thận, nước tiểu và dấu hiệu thần kinh.'
    }
  },
  'polymyxin-b': {
    rows: [
      ['Chỉ số', 'AUC₂₄ của polymyxin B, mục tiêu 50–100 mg·giờ/L theo sổ tay.'],
      ['Bộ mẫu', 'Ghi các liều thực nhận, giờ truyền và giờ lấy từng mẫu theo mô hình của cơ sở.'],
      ['CRRT', 'ICU 4.4 nêu duy trì 1,25–1,5 mg/kg mỗi 12 giờ. Đồng thuận và nhãn có thể khác về chỉnh theo thận.']
    ],
    steps: [
      ['Kiểm tra mức duy trì', 'Ví dụ bổ sung với cân tính liều 80 kg. Hai đầu khoảng theo ICU 4.4 là 1,25 × 80 = 100 và 1,5 × 80 = 120 mg mỗi 12 giờ.'],
      ['Đối chiếu lượng đã truyền', 'Giả sử dùng mức 100 mg tĩnh mạch mỗi 12 giờ. Trong 24 giờ, tổng liều = 100 × 2 = 200 mg.'],
      ['Đọc đầu ra mô hình', 'AUC₂₄ 75 mg·giờ/L do mô hình của cơ sở ước tính từ bộ mẫu hợp lệ, nằm giữa 50 và 100. Nồng độ trung bình tương ứng ≈ 75 ÷ 24 = 3,125 mg/L.']
    ],
    result: 'Nếu đáp ứng tốt và không có độc tính, mức 100 mg mỗi 12 giờ trong ví dụ chưa cần giảm chỉ vì bắt đầu CRRT theo đồng thuận. Không so 3,125 mg/L với đích của colistin.',
    ref: 'ICU 4.4, 23 · Sổ tay công thức ICU 6.2. Liều và cân nặng bổ sung để minh họa. AUC cần được cung cấp bởi mô hình phù hợp.',
    alt: {
      title: 'Mô hình báo AUC₂₄ bằng 120',
      steps: [
        ['So với giới hạn trên', 'AUC₂₄ = 120 mg·giờ/L vượt mốc trên 100 mg·giờ/L. Phần vượt = (120 − 100) ÷ 100 × 100 = 20%.'],
        ['Kiểm tra đầu vào', 'Đối chiếu đủ hai liều, giờ lấy mẫu, đơn vị báo cáo và khả năng thay đổi thanh thải trong ngày.']
      ],
      result: 'Mức vượt 20% không trực tiếp cho biết phải giảm liều bao nhiêu. Cần đánh giá độc tính ngay và dùng mô hình của cơ sở để chọn lại lịch thuốc.',
      monitor: 'Theo dõi thận, thần kinh và ước tính lại AUC sau thay đổi liều hoặc phương thức lọc.'
    }
  },
  daptomycin: {
    rows: [
      ['Duy trì trong CRRT', 'ICU 4.4 nêu 6–8 mg/kg mỗi 24 giờ, mức 8 mg/kg khi dịch thải từ 3 L/giờ. Cần đối chiếu chỉ định.'],
      ['Đáy toàn phần', 'Lấy ngay trước liều và ghi albumin. Khoảng quan sát 3,2–24,3 mg/L ở ICU 11.3 không phải đích chỉnh liều.'],
      ['CPK', 'Đơn vị U/L. So với giới hạn trên của phòng xét nghiệm, diễn biến và triệu chứng cơ.']
    ],
    steps: [
      ['Đối chiếu liều thực dùng', 'Giả sử cân tính liều 70 kg, dịch thải thực nhận 3 L/giờ. Mức minh họa từ ICU 4.4 là 8 × 70 = 560 mg tĩnh mạch mỗi 24 giờ.'],
      ['Đọc hai mẫu cùng giờ', 'Đáy toàn phần từ 12 xuống 6 mg/L, mức giảm = (12 − 6) ÷ 12 × 100 = 50%. Albumin giảm có thể làm thay đổi tỷ lệ thuốc tự do.'],
      ['Đọc CPK độc lập', 'CPK từ 90 lên 380 U/L, tăng 290 U/L, bằng khoảng 4,22 lần giá trị trước. Nếu giới hạn trên giả định là 200 U/L, kết quả hiện tại bằng 380 ÷ 200 = 1,9 lần giới hạn trên.']
    ],
    result: 'Mức 560 mg mỗi 24 giờ chỉ để kiểm tra liều đã dùng. Không tăng gấp đôi theo đáy toàn phần. Đánh giá ngay triệu chứng cơ, CPK, chức năng thận và thuốc phối hợp trước khi quyết định tiếp tục.',
    ref: 'ICU 4.4, 11.1, 11.3, 23 · Chế độ mỗi 24 giờ trong CRRT theo y văn ngoài nhãn. Cân nặng, dịch thải và giới hạn CPK là giả định.',
    alt: {
      title: 'Xuất hiện yếu cơ',
      steps: [
        ['Đọc lại cùng kết quả', 'Dù CPK 380 U/L chỉ bằng 1,9 lần giới hạn giả định 200 U/L, người bệnh nay có yếu cơ mới xuất hiện.'],
        ['Tách dấu hiệu an toàn', 'Đáy 6 mg/L không loại trừ độc tính cơ. Xem ngay xu hướng CPK, chức năng thận và thuốc đồng dùng có nguy cơ gây bệnh cơ.']
      ],
      result: 'Báo đội điều trị ngay để đánh giá bệnh cơ và cân nhắc tạm ngừng hoặc đổi thuốc theo quy trình, đồng thời duy trì điều trị nhiễm khuẩn phù hợp.',
      monitor: 'Kiểm tra lại CPK và chức năng thận sớm theo đánh giá lâm sàng. Không chờ thêm kết quả đáy để đánh giá yếu cơ.'
    }
  }
}
