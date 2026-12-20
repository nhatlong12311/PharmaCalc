// Adult teaching cases. All parameter changes below are hypothetical.
export default {
  common: {
    title: 'Vancomycin ở người 70 kg · Từ liều nạp đến tốc độ truyền',
    rows: [
      ['Liều nạp', 'Dựa vào thể tích phân bố (Vd). Trong sốc nhiễm khuẩn, mục 13.3 nêu 20–35 mg/kg. Chọn mức theo cách truyền và quy trình của đơn vị.'],
      ['Duy trì liên tục', 'Tốc độ (mg/giờ) = nồng độ ổn định đích (Css, mg/L) × CL toàn phần (L/giờ). Nhân 24 để tính mg/ngày.'],
      ['Đích của ca', 'Nhiễm MRSA nặng, MIC 1 mg/L. Css 20–25 mg/L khi truyền liên tục tương ứng AUC trong 24 giờ là 480–600 mg·giờ/L.'],
      ['Lấy mẫu', 'Lấy máu ở vị trí khác nòng truyền. Chỉ đọc như Css khi bơm chạy đều, nồng độ và thanh thải đã ổn định.']
    ],
    steps: [
      ['Chọn số liệu', 'Người lớn sốc nhiễm khuẩn, cân thực 70 kg, chưa nhận vancomycin, không lọc máu. Giả sử mô hình dược động học của đơn vị ước tính CL vancomycin 5 L/giờ.'],
      ['Tách liều nạp', 'Chọn mức 20 mg/kg cho ca truyền liên tục. Lượng nạp = 20 × 70 = 1.400 mg. Nếu Vd là 0,7 L/kg thì Vd toàn cơ thể = 0,7 × 70 = 49 L. Khi Vd tăng, cùng liều có thể cho nồng độ ban đầu thấp hơn.'],
      ['Kiểm tra thời gian nạp', 'Với giới hạn 10 mg/phút và tối thiểu 60 phút, cần ít nhất 1.400 ÷ 10 = 140 phút. Đây là truyền tĩnh mạch, tránh tiêm nhanh.'],
      ['Tính duy trì sau nạp', 'Chọn Css đích 20 mg/L. Tốc độ = 20 × 5 = 100 mg/giờ. Tổng duy trì = 100 × 24 = 2.400 mg/24 giờ, tương đương 34,3 mg/kg/ngày.'],
      ['Kiểm tra ngược', 'Khi đã ổn định, AUC₂₄ dự báo = 2.400 ÷ 5 = 480 mg·giờ/L. Phép tính cho một ngày duy trì ổn định, không dự báo AUC ngày đầu có cả liều nạp.']
    ],
    result: 'Trong ca này, nạp 1.400 mg tĩnh mạch trong ít nhất 140 phút, rồi truyền liên tục 100 mg/giờ. Liều duy trì 2.400 mg/24 giờ không bao gồm liều nạp.',
    monitor: 'Lập kế hoạch đánh giá phơi nhiễm trong 24–48 giờ đầu và sớm hơn nếu thận thay đổi. Kiểm tra nước tiểu, creatinin, phản ứng khi truyền và các thuốc độc thận.',
    ref: 'ICU 1, 3, 4.2, 5.2, 13.2–13.3 và 23 · Công cụ vancomycin về tốc độ truyền. Phác đồ truyền liên tục ngoài nhãn. Vd và CL là giả định của ca.',
    alt: {
      title: 'Css đo được là 30 mg/L',
      steps: [
        ['Kiểm tra kết quả cao', 'Ở tốc độ 100 mg/giờ, mẫu hợp lệ khi đã ổn định cho Css 30 mg/L. AUC₂₄ = 30 × 24 = 720 mg·giờ/L, vượt đích. Đánh giá ngay nguy cơ độc thận và khả năng mẫu nhiễm thuốc.'],
        ['Ước tính lại CL', 'CL thực ước tính = 100 ÷ 30 ≈ 3,33 L/giờ. Khi đã có CL từ nồng độ, không cộng thêm CL thận.'],
        ['Tính theo tỷ lệ', 'Nếu CL mới vẫn ổn định, để đạt 20 mg/L thì tốc độ lý thuyết = 100 × 20 ÷ 30 ≈ 66,7 mg/giờ. Tổng duy trì = 2.400 × 20 ÷ 30 = 1.600 mg/24 giờ.']
      ],
      result: 'Mức duy trì lý thuyết sau khi xử trí phơi nhiễm cao là 1.600 mg/24 giờ truyền liên tục. Phép tính không xác định khi nào tạm ngừng hoặc chạy lại bơm.',
      monitor: 'Báo ê-kíp điều trị ngay. Đo lại sau khi thay đổi tốc độ, đánh giá hằng ngày khi chưa ổn định. Nếu chức năng thận đang biến đổi, cần ước tính lại bằng dữ liệu mới.'
    }
  },
  renal: {
    title: 'Levetiracetam · Vì sao CrCl 52 mL/phút vẫn có thể thuộc bậc dưới 50?',
    rows: [
      ['Đơn vị trên nhãn', 'Levetiracetam giải phóng ngay ở người lớn chưa lọc máu. Các bậc dưới dùng CrCl theo mL/phút/1,73 m², liều mỗi 12 giờ.'],
      ['Trên 80', '500–1.500 mg/lần.'],
      ['Từ 50 đến 80', '500–1.000 mg/lần.'],
      ['Từ 30 đến dưới 50', '250–750 mg/lần.'],
      ['Dưới 30', '250–500 mg/lần. Khi lọc máu phải tra lịch riêng.']
    ],
    steps: [
      ['Xác nhận loại thuốc', 'Nam 75 tuổi, 180 cm, 75 kg, dùng levetiracetam giải phóng ngay đường uống 1.000 mg mỗi 12 giờ để duy trì kiểm soát cơn. Creatinin ổn định 1,3 mg/dL. Không lọc máu.'],
      ['Chọn cân', 'BMI = 75 ÷ 1,8² ≈ 23,1 kg/m². Theo quy ước mục 15.2, chọn cân lý tưởng (IBW). IBW nam = 50 + 0,91 × (180 − 152,4) ≈ 75,12 kg.'],
      ['Tính CrCl tuyệt đối', 'Cockcroft–Gault = (140 − tuổi) × cân ÷ (72 × creatinin tính bằng mg/dL), nhân thêm 0,85 nếu là nữ. Trong ca này, (140 − 75) × 75,116 ÷ (72 × 1,3) ≈ 52,16 mL/phút.'],
      ['Chuẩn hóa theo diện tích da', 'Diện tích da theo DuBois dùng cân thực. BSA = 0,007184 × 180^0,725 × 75^0,425 ≈ 1,9424 m². CrCl chuẩn hóa = 52,16 × 1,73 ÷ 1,9424 ≈ 46,5 mL/phút/1,73 m².'],
      ['Chọn bậc trên nhãn', '46,5 thuộc bậc 30 đến dưới 50. Liều cũ 1.000 mg/lần vượt mức trên 750 mg/lần. Ví dụ chọn đầu cao của bậc mới để đối chiếu với liều cũ.']
    ],
    result: 'Phương án duy trì để đội điều trị xem xét là 750 mg uống mỗi 12 giờ, tổng 1.500 mg/ngày. Không áp dụng bảng này cho liều nạp cấp cứu.',
    monitor: 'Xem lại cơn, buồn ngủ, thay đổi hành vi và chức năng thận mỗi ngày tại ICU. Tránh ngừng thuốc đột ngột. Nếu ít khối cơ, đối chiếu CrCl đo từ nước tiểu thu đủ giờ.',
    ref: 'ICU 10.2 và 15.2–15.3 · Công cụ Người cao tuổi suy yếu. Các bậc áp dụng cho thuốc và dạng bào chế trong ca. Kiểm tra nhãn đang dùng tại cơ sở.',
    alt: {
      title: 'Creatinin vừa tăng nhanh',
      steps: [
        ['So hai thời điểm', 'Vẫn là 1,3 mg/dL lúc 08:00 hôm nay, nhưng 08:00 hôm qua là 0,8 mg/dL. Chênh lệch = 1,3 − 0,8 = 0,5 mg/dL trong 24 giờ.'],
        ['Đánh giá độ tin cậy', 'Phép tính tĩnh vẫn trả 46,5 mL/phút/1,73 m². Khi creatinin đang tăng, con số này có thể đánh giá quá cao mức lọc hiện tại.'],
        ['Thu thêm dữ kiện', 'Ghi lượng nước tiểu theo giờ, kiểm tra lại creatinin và tình trạng huyết động. Nếu đo CrCl niệu, dùng creatinin niệu × thể tích nước tiểu ÷ (creatinin máu đại diện × số phút thu). Hai nồng độ phải cùng đơn vị.']
      ],
      result: 'Chưa thể chốt 750 mg mỗi 12 giờ từ phép tính cũ. Đội điều trị cần xem xét liều kế trước giờ dùng, cân đối nguy cơ tích lũy và tái phát cơn.',
      monitor: 'Theo dõi sát diễn biến thận, ý thức và cơn. Đánh giá lại ngay khi bắt đầu lọc máu, không đợi thu xong nước tiểu mới xử trí.'
    }
  },
  combined: {
    title: 'Meropenem khi có cả ECMO và CRRT · Tách phần thanh thải qua máy',
    rows: [
      ['Từ mẫu toàn phần', 'Khi truyền liên tục ổn định, CL toàn phần (L/giờ) = tốc độ truyền (mg/giờ) ÷ Css toàn phần (mg/L).'],
      ['CVVH bù sau màng', 'Khi máy chạy liên tục, CL qua màng = hệ số sàng (Sc) × lưu lượng dịch thải thực tế. Meropenem có Sc tham khảo 0,9.'],
      ['ECMO', 'Kiểm tra giờ thay vòng và dịch mồi. Không có hệ số tăng liều chung để nhân thêm vào CL đã đo.'],
      ['Đối chiếu hiệu quả', 'Trong ca này, dùng Css tự do ÷ MIC để so với đích 4–8 lần của mục 4.5. Không thay số đo toàn phần vào tỷ số này.']
    ],
    steps: [
      ['Ghi mốc trước thay đổi', 'Người lớn dùng ECMO và CVVH bù sau màng, dịch thải 3 L/giờ, máy chạy liên tục. Sau nạp, truyền tĩnh mạch liên tục meropenem 3 g/24 giờ. Không thay vòng hoặc màng trong thời gian đo.'],
      ['Đọc hai kết quả cùng mẫu', 'Lúc 08:00 khi đã ổn định, mẫu ngoài đường truyền cho Css toàn phần 12 mg/L và tự do 11,8 mg/L. MIC 2 mg/L. Tỷ số tự do = 11,8 ÷ 2 = 5,9, trong đích đã chọn.'],
      ['Tìm CL đã bao gồm máy', 'Tốc độ truyền = 3.000 ÷ 24 = 125 mg/giờ. CL toàn phần = 125 ÷ 12 ≈ 10,417 L/giờ. Giá trị này đã phản ánh các đường thải trong lúc lấy mẫu.'],
      ['Tách phần qua màng', 'CL qua CVVH = 0,9 × 3 = 2,7 L/giờ. Phần còn lại = 125 ÷ 12 − 2,7 ≈ 7,717 L/giờ. Không cộng lại CL thận, CL ngoài thận hoặc một hệ số ECMO.'],
      ['Tính lại khi giảm dịch thải', 'Lúc 10:00 dịch thải giảm còn 2 L/giờ. Giả sử mọi yếu tố khác không đổi. CL mới ≈ 7,717 + 0,9 × 2 = 9,517 L/giờ. Để duy trì Css toàn phần 12 mg/L như cũ, tốc độ lý thuyết = (125 ÷ 12 − 2,7 + 1,8) × 12 = 114,2 mg/giờ.']
    ],
    result: 'Sau thay đổi, mức duy trì lý thuyết = 114,2 × 24 = 2.740,8 mg/24 giờ truyền liên tục. Đây là ước tính để đối chiếu với phác đồ 2–4 g/24 giờ khi CRRT, chưa phải lý do tự đổi bơm khi tỷ số tự do vẫn đạt.',
    monitor: 'Kiểm tra lượng dịch thải thực nhận, nước tiểu, độ ổn định dung dịch và triệu chứng thần kinh. Đo lại khi đạt trạng thái ổn định mới, đánh giá sớm nếu thay vòng, thay màng hoặc đổi huyết động.',
    ref: 'ICU 4.2, 4.4–4.5, 8.3, 22–24 · Truyền liên tục ngoài nhãn. Phép tách CL là mô phỏng dược động học tuyến tính, không phải phác đồ đã thẩm định riêng cho ECMO.',
    alt: {
      title: 'Ngừng hẳn CVVH lúc 10:00',
      steps: [
        ['Xác nhận tình huống', 'Thay vì giảm dịch thải, máy ngừng hẳn, chưa chuyển sang IHD. Vòng ECMO không thay đổi. Dùng lại TDM trước ngừng chỉ để phân tích giả định.'],
        ['Trừ đúng một lần', 'Nếu phần thải ngoài máy giữ nguyên, CL sau ngừng = 125 ÷ 12 − 2,7 ≈ 7,717 L/giờ. Không lấy CL qua máy trung bình cả ngày để trừ cho chính thời điểm này.'],
        ['Ước tính mức mới', 'Để giữ Css toàn phần 12 mg/L, tốc độ lý thuyết = (125 ÷ 12 − 2,7) × 12 = 92,6 mg/giờ. Nhân 24 được 2.222,4 mg/24 giờ.']
      ],
      result: 'Khoảng 2,22 g/24 giờ là dự báo nếu các đường thải khác bất biến. Khi thận đang hồi phục, nhu cầu thực có thể cao hơn. Bảng liều CRRT không còn áp dụng sau ngừng hẳn.',
      monitor: 'Đánh giá lại ngay khi máy ngừng. Đối chiếu nước tiểu, creatinin theo giờ, MIC và nồng độ mới. Nếu chỉ tạm dừng hoặc sắp lọc theo phiên, phải lập lại lịch theo kỹ thuật thực tế.'
    }
  },
  ihd: {
    title: 'Vancomycin sau IHD · Phân biệt duy trì thường kỳ và bù theo nồng độ',
    rows: [
      ['Vancomycin sau IHD', 'Nạp 25 mg/kg nếu cần nạp. Duy trì sau phiên theo màng thông lượng thấp 7,5 mg/kg, cao 10 mg/kg.'],
      ['Trước khoảng nghỉ dài', 'Với lịch IHD ba lần mỗi tuần trong ví dụ, nhân 1,25 vào liều duy trì trước khoảng nghỉ 72 giờ. Không nhân vào liều nạp.'],
      ['Mẫu vancomycin', 'Mục tiêu trước IHD 15–20 mg/L trong ca nhiễm MRSA nặng. Tránh lấy trong phiên và 2 giờ đầu sau phiên. Có thể dội nồng độ trong 3–6 giờ.'],
      ['Vancomycin khi PIRRT/SLED', 'Tra riêng mục 5.5. Một phác đồ ngoài nhãn dùng nồng độ trước phiên dưới 20, từ 20 đến 30 hoặc trên 30 mg/L để xét lần lượt 1.000 mg, 500 mg hoặc hoãn liều. Không dùng các bậc này cho IHD.']
    ],
    steps: [
      ['Xếp giờ dùng thuốc', 'Người lớn 70 kg, nhiễm MRSA nặng, đã được nạp và dùng vancomycin sau mỗi phiên. IHD màng thông lượng cao thứ Hai, Tư, Sáu từ 08:00 đến 12:00. Không dùng vancomycin trong phiên.'],
      ['Đọc mẫu trước phiên', 'Thứ Sáu lúc 07:55 đo 17 mg/L, trong khoảng 15–20 mg/L. Kiểm tra liệu phiên có chạy đủ 4 giờ và có lịch lọc phát sinh hay không.'],
      ['Tính liều thường kỳ', 'Màng thông lượng cao, dùng sau lọc. Nếu nghỉ thông thường, liều duy trì tham khảo = 10 mg/kg × 70 kg = 700 mg. Liều nạp 25 × 70 = 1.750 mg chỉ để đối chiếu, không lặp lại ở ca này.'],
      ['Xét lịch cuối tuần', 'Từ lúc bắt đầu phiên thứ Sáu đến lúc bắt đầu phiên thứ Hai là 72 giờ. Theo lịch của mục 5.2, mức duy trì sau phiên thứ Sáu = 700 × 1,25 = 875 mg.']
    ],
    result: 'Nếu phiên hoàn tất đúng lịch, mức tham khảo là 875 mg vancomycin truyền tĩnh mạch sau IHD thứ Sáu. Không cộng thêm liều bù tính theo Vd.',
    monitor: 'Đo lại ngay trước IHD thứ Hai. Nếu phiên bị rút ngắn, có thêm phiên hoặc chức năng thận thay đổi, đánh giá lại trước khi áp dụng mức đã tính.',
    ref: 'ICU 5.1–5.2 và 5.4–5.6 · Vancomycin theo lịch lọc là ví dụ ngoài nhãn. Chọn lịch thực tế theo TDM và quy trình của đơn vị.',
    alt: {
      title: 'Chưa dùng liều sau phiên',
      steps: [
        ['Kiểm tra tái phân bố', 'Giả sử chưa nhận liều sau IHD. Nếu mẫu 12:05 là 6,5 mg/L thì còn quá sớm để tính bù. Mẫu lúc 18:00 sau 6 giờ là 8 mg/L. Đây là tình huống minh họa, không chủ động trì hoãn thuốc để chờ mẫu.'],
        ['Tính phần thiếu theo mô hình', 'Vd = 0,7 L/kg × 70 kg = 49 L. Mục 5.2 giả định đích tức thời 17,5 mg/L sau phân bố. Chênh lệch = 17,5 − 8 = 9,5 mg/L.'],
        ['So với mẫu quá sớm', 'Lượng bù lý thuyết = 49 × 9,5 = 465,5 mg. Dùng nhầm mẫu ngay sau lọc sẽ cho 49 × (17,5 − 6,5) = 539 mg, cao hơn 73,5 mg.']
      ],
      result: 'Khoảng 466 mg chỉ phản ánh phần thiếu tức thời trong ví dụ. Con số này không dự báo mức trước phiên thứ Hai và không được cộng vào 875 mg của lịch thường kỳ.',
      monitor: 'Xác minh tất cả liều đã dùng, trao đổi với nhóm điều trị ngay nếu bỏ lỡ liều. Chọn lịch theo thời gian tới phiên sau và kiểm tra nồng độ trước phiên đó.'
    }
  },
  tpe: {
    title: 'Thay 1,5 thể tích huyết tương · Ước tính lượng mất và tra liều ravulizumab',
    rows: [
      ['PV theo Kaplan', 'Thể tích huyết tương (L) = 0,065 × cân nặng (kg) × (1 − Hct dạng thập phân).'],
      ['Phần trong lòng mạch', 'Trao đổi 1 PV, 1,5 PV và 2 PV loại lần lượt khoảng 63%, 78% và 86% lượng chất trong huyết tương theo mô hình.'],
      ['Ravulizumab, 60 đến dưới 100 kg', 'Sau mỗi phiên TPE, liều gần nhất 2.700 mg tương ứng bổ sung 1.500 mg, liều 3.300 mg tương ứng bổ sung 1.800 mg. Trong 4 giờ sau phiên.'],
      ['Eculizumab', 'Sau mỗi phiên TPE, liều gần nhất 300 mg tương ứng bổ sung 300 mg, từ 600 mg tương ứng bổ sung 600 mg. Trong 60 phút sau phiên.'],
      ['Thuốc cần đo sau TPE', 'Nếu cần đánh giá sau tái phân bố, mục 6.3 gợi ý lấy từ 2 giờ sau phiên. Thuốc có lịch bổ sung riêng phải tuân theo thời hạn của thuốc đó.']
    ],
    steps: [
      ['Ước tính thể tích huyết tương', 'Người lớn 70 kg, Hct 35% = 0,35. PV = 0,065 × 70 × (1 − 0,35) = 2,9575 L. Thay 1,5 PV tương ứng khoảng 4,44 L.'],
      ['Tính phần trong huyết tương', 'Tỷ lệ loại theo mô hình = 1 − exp(−1,5) ≈ 0,7769, tức 77,7% lượng ban đầu trong huyết tương.'],
      ['So với toàn cơ thể', 'Xét riêng một thuốc giả định có Vd 0,15 L/kg, tức 10,5 L. Tỷ lệ mất toàn cơ thể ước tính tối đa = min(1, 2,9575 ÷ 10,5) × 0,7769 ≈ 21,9%. Vd này chỉ để minh họa, không gán cho ravulizumab.'],
      ['Tra theo tên thuốc', 'Người bệnh thực tế trong ca đã nhận ravulizumab tĩnh mạch 2.700 mg gần nhất. Tra nhóm 60 đến dưới 100 kg, chọn đúng hàng 2.700 mg ở mục 6.4. Lượng bổ sung là 1.500 mg.'],
      ['Gắn với giờ kết thúc', 'Nếu phiên kết thúc lúc 12:00, cửa sổ 4 giờ sau phiên kết thúc lúc 16:00. Không nhân liều đã dùng với 77,7% hay 21,9%.']
    ],
    result: 'Ví dụ theo nhãn được trích dẫn, bổ sung ravulizumab 1.500 mg truyền tĩnh mạch trong vòng 4 giờ sau phiên TPE. Khoảng 4 giờ là cửa sổ sau phiên, không phải thời lượng truyền.',
    monitor: 'Xác minh cân nặng, liều gần nhất và giờ kết thúc từng phiên. Phối hợp nhóm chuyên khoa khi có thêm phiên, chuyển sang IVIG hoặc thay đổi lịch duy trì.',
    ref: 'ICU 6.1–6.4 · Ước tính mất toàn cơ thể chưa được thẩm định. Lịch bổ sung theo nhãn Hoa Kỳ trong tài liệu, cần đối chiếu chế phẩm và nhãn tại cơ sở.',
    alt: {
      title: 'Liều gần nhất là 3.300 mg',
      steps: [
        ['Giữ nguyên thông số phiên', 'Vẫn 70 kg, thay 1,5 PV và kết thúc lúc 12:00. Số PV không đổi nên phần loại khỏi huyết tương theo mô hình vẫn là 77,7%.'],
        ['Tra lại bậc liều', 'Cùng nhóm 60 đến dưới 100 kg nhưng liều ravulizumab gần nhất là 3.300 mg. Mục 6.4 cho 1.800 mg, cao hơn ca ban đầu 1.800 − 1.500 = 300 mg.']
      ],
      result: 'Trong biến thể này, mức bổ sung là 1.800 mg ravulizumab truyền tĩnh mạch trong vòng 4 giờ sau TPE. Không cộng hai mức bổ sung.',
      monitor: 'Đối chiếu hồ sơ truyền và kế hoạch phiên tiếp theo. Nếu cặp cân nặng và liều gần nhất không có trong bảng, liên hệ nhóm chuyên khoa, tránh nội suy.'
    }
  },
  adsorption: {
    title: 'Vancomycin qua cột hấp phụ · Từ hai mẫu đồng thời đến lượng mất trong 4 giờ',
    rows: [
      ['Lưu lượng huyết tương', 'Qp (mL/phút) = lưu lượng máu Qb × (1 − Hct dạng thập phân). Nhân 0,06 để đổi mL/phút sang L/giờ.'],
      ['Tỷ lệ chiết xuất', 'ER = (nồng độ vào − nồng độ ra) ÷ nồng độ vào. Lấy cặp mẫu cùng thời điểm ngay hai đầu cột, cùng đơn vị và loại bệnh phẩm.'],
      ['Thanh thải tức thời', 'CL cột = Qp × ER. Nếu nồng độ ra cao hơn nồng độ vào, kiểm tra mẫu và khả năng cột nhả thuốc, không áp dụng phép tính bù.'],
      ['Lượng hấp phụ', 'Từng khoảng, tính Qp (L/giờ) × chênh lệch nồng độ trung bình (mg/L) × thời gian (giờ). Cộng các khoảng để ra mg.'],
      ['Giới hạn theo thiết bị', 'Dữ liệu HA380 trong mục 7.2 chủ yếu từ động vật và ống nghiệm. Dữ liệu vancomycin trên CytoSorb kèm CRRT đến từ nhóm rất nhỏ.']
    ],
    steps: [
      ['Tính lưu lượng', 'Mô phỏng 4 giờ theo mục 7.1, Qb 120 mL/phút, Hct 30%. Qp = 120 × (1 − 0,30) = 84 mL/phút, tức 84 × 0,06 = 5,04 L/giờ.'],
      ['Đọc cặp mẫu ban đầu', 'Cặp mẫu giả định lúc 08:30 có nồng độ vào 20 mg/L và ra 12 mg/L. ER = (20 − 12) ÷ 20 = 0,40. CL cột tức thời = 84 × 0,40 = 33,6 mL/phút.'],
      ['Đọc lại khi cột đã chạy lâu hơn', 'Lúc 10:30, nồng độ vào 15 mg/L và ra 12 mg/L. ER = (15 − 12) ÷ 15 = 0,20. CL cột = 84 × 0,20 = 16,8 mL/phút.'],
      ['Tính lượng hấp phụ', 'Giả định nhiều cặp mẫu cho chênh lệch trung bình 8 mg/L từ 08:00 đến 09:00 và 3 mg/L từ 09:00 đến 12:00. Hai mẫu đơn lẻ ở trên không đủ xác nhận hai mức trung bình.'],
      ['Cộng từng khoảng', 'Giờ đầu mất 5,04 × 8 × 1 = 40,32 mg. Ba giờ sau mất 5,04 × 3 × 3 = 45,36 mg. Tổng = 85,68 mg.']
    ],
    result: 'Mô hình cho khoảng 86 mg bị hấp phụ. ER 40% ở cặp mẫu đầu không đồng nghĩa mất 40% liều. Chưa có căn cứ để tự bù 86 mg hoặc tăng liều theo ER.',
    monitor: 'Ghi thời gian lắp và thay cột. Theo dõi nồng độ toàn thân ở vị trí phù hợp, tránh lấy mẫu TDM thường quy sát lúc thay cột. Đánh giá lại AUC, chức năng thận và các đường thải khác.',
    ref: 'ICU 3, 7.1–7.2, 22 và 24 · Cặp nồng độ minh họa cách tính. Các số liệu theo thiết bị không thể hoán đổi.',
    alt: {
      title: 'Thay CytoSorb khi đang CRRT',
      steps: [
        ['Đổi bối cảnh', 'Xét riêng người lớn dùng vancomycin, đang CRRT và vừa lắp cột CytoSorb mới. Không mang con số 86 mg của ví dụ trước sang cột mới.'],
        ['Đọc dữ liệu theo thiết bị', 'Mục 7.2 và 22 nêu phương án bổ sung 500 mg vancomycin khi lắp cột mới, dựa trên nghiên cứu 7 người. Chỉ minh họa phép tính khi nhóm điều trị đã chọn phương án này sau khi xét TDM.'],
        ['Quy đổi tốc độ', '500 mg truyền trong 2 giờ tương ứng 500 ÷ 2 = 250 mg/giờ, tức khoảng 4,17 mg/phút. Đây là phần bổ sung được nghiên cứu, tách khỏi liều nền.']
      ],
      result: 'Phương án được mô tả là bổ sung 500 mg tĩnh mạch trong 2 giờ với cột CytoSorb mới. Dữ liệu còn hạn chế, không tự áp dụng mỗi lần thay cột hoặc dùng cho HA380.',
      monitor: 'Kiểm tra nồng độ trước thay cột nếu có, lượng thuốc thực dùng và giờ CRRT ngừng. Nếu phơi nhiễm đã cao hoặc có độc tính, đánh giá ngay trước khi xét bổ sung. Đo lại theo kế hoạch TDM.'
    }
  }
};
