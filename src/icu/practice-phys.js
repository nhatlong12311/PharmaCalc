// Each alternate is a separate worked example. Do not combine the two regimens.
export default {
  ecmo: {
    title: 'Vancomycin ở người 70 kg bắt đầu ECMO',
    rows: [
      ['Dịch mồi', 'Phần nồng độ còn lại do pha loãng = Vd ÷ (Vd + thể tích mồi). Dùng cùng đơn vị L.'],
      ['Liều đầu', 'Mục 8.3 nêu từ 25 mg/kg, tối đa 3.000 mg. Kiểm tra liều đã dùng trước khi nối ECMO.'],
      ['Duy trì', 'Ví dụ thận ổn định, không lọc máu. Khoảng tham khảo 12,5–20 mg/kg mỗi 12 giờ, cần kiểm tra AUC.'],
      ['Mục tiêu của ca', 'Nhiễm MRSA nặng, MIC 1 mg/L bằng vi pha loãng. Đích AUC₂₄ là 400–600 mg·giờ/L.']
    ],
    steps: [
      ['Xác nhận bối cảnh', 'Người lớn 70 kg bắt đầu điều trị MRSA nặng, chưa dùng vancomycin. Chức năng thận ổn định, không suy thận hay tăng thanh thải thận, không CRRT.'],
      ['Tách tác động của dịch mồi', 'Giả sử Vd 49 L và dịch mồi 0,5 L. Nếu thuốc đã có trong máu, riêng pha loãng sẽ để lại 49 ÷ (49 + 0,5) × 100 ≈ 99,0% nồng độ trước đó. Tỷ lệ này không đo lượng bám vào vòng.'],
      ['Tính liều nạp', 'Chọn mức 25 mg/kg trong bảng. Tính 25 × 70 = 1.750 mg, dưới giới hạn 3.000 mg. Không cộng thêm liều bù dịch mồi.'],
      ['Thử một lịch duy trì', 'Khoảng tính theo cân là 12,5 × 70 đến 20 × 70 = 875–1.400 mg mỗi 12 giờ. Chọn thử 1.000 mg mỗi 12 giờ, tức 2.000 mg/ngày.'],
      ['Kiểm tra phơi nhiễm', 'Giả sử mô hình Bayes từ mẫu đúng giờ ước tính AUC₂₄ là 500 mg·giờ/L với lịch này. Giá trị nằm trong đích. Riêng cân nặng và thể tích mồi không cho biết AUC.']
    ],
    result: 'Trong ca mô phỏng, truyền tĩnh mạch 1.750 mg để nạp một lần trong ít nhất 175 phút, sau đó 1.000 mg trong 2 giờ mỗi 12 giờ khi AUC xác nhận phù hợp. Tuân thủ tốc độ truyền tại đơn vị.',
    monitor: 'Kiểm tra AUC trong 24–48 giờ đầu. Khi đã ổn định, nếu truyền duy trì từ 08:00 đến 10:00, có thể lấy mẫu lúc 11:00 và ngay trước liều 20:00. Ghi giờ thực tế và theo dõi diễn biến thận.',
    ref: 'ICU 5.2, 8.1–8.3, 22 và 24 · TDM vancomycin. Số đo AUC giả định. Dữ liệu liều khi ECMO còn hạn chế.',
    alt: {
      title: 'Thay màng và bắt đầu CRRT',
      steps: [
        ['Ghi hai mốc riêng', 'Đang truyền duy trì 1.000 mg mỗi 12 giờ, thay bộ trao đổi oxy lúc 12:00 rồi khởi CRRT lúc 14:00. Mẫu 11:00 phản ánh giai đoạn trước cả hai thay đổi.'],
        ['Tách các đường thải', 'Nếu chuyển sang vô niệu, phần CL thận tồn dư bằng 0. CL toàn phần lúc máy chạy gồm CL ngoài thận và CL qua CRRT. Cần biết dịch thải thực nhận, bù trước màng và thời gian máy ngừng.'],
        ['Kiểm tra mẫu', 'Hai mẫu 11:00 và 20:00 cách nhau 9 giờ nhưng không còn cùng điều kiện thanh thải. Không ghép chúng theo mô hình hai mẫu ổn định.']
      ],
      result: 'Không tự nạp lại 1.750 mg khi thay màng. Cần đánh giá ngay lịch duy trì bằng mô hình phù hợp với CRRT và nồng độ mới. Chưa đủ dữ kiện để giữ hoặc đổi liều theo tỷ lệ.',
      monitor: 'Trao đổi với nhóm TDM trước liều dự kiến lúc 20:00, lấy mẫu mới trước liều nếu phù hợp. Ghi giờ chạy máy và lấy lại mẫu sau thay đổi theo kế hoạch Bayes.'
    }
  },
  arc: {
    title: 'Cefiderocol khi thu đủ nước tiểu trong 8 giờ',
    rows: [
      ['CrCl đo được', 'Creatinin niệu × thể tích nước tiểu (mL) ÷ (creatinin máu × số phút). Hai nồng độ creatinin cùng đơn vị.'],
      ['Nhận diện ARC', 'CrCl đo × 1,73 ÷ diện tích da (BSA). Mốc từ 130 mL/phút/1,73 m².'],
      ['Cefiderocol, CrCl từ 60 đến dưới 120 mL/phút', '2 g tĩnh mạch mỗi 8 giờ, truyền trong 3 giờ. Dùng CrCl tuyệt đối theo Cockcroft–Gault.'],
      ['Cefiderocol, CrCl từ 120 mL/phút', '2 g tĩnh mạch mỗi 6 giờ, truyền trong 3 giờ. Hai hàng này không áp dụng khi đang lọc máu.']
    ],
    steps: [
      ['Kiểm tra mẫu', 'Nam 35 tuổi, chấn thương, 70 kg, 170 cm. Creatinin máu ổn định 0,6 mg/dL. Thu đủ 1.400 mL nước tiểu trong 8 × 60 = 480 phút, creatinin niệu 45 mg/dL.'],
      ['Tính CrCl tuyệt đối từ nước tiểu', 'mCrCl = 45 × 1.400 ÷ (0,6 × 480) = 218,75 mL/phút.'],
      ['Chuẩn hóa để nhận diện ARC', 'BSA theo Du Bois = 0,007184 × 170^0,725 × 70^0,425 ≈ 1,810 m². Dùng số chưa làm tròn, 218,75 × 1,73 ÷ BSA ≈ 209,1 mL/phút/1,73 m², vượt ngưỡng 130.'],
      ['Tra đúng đơn vị trên nhãn', 'Giả sử đã có chỉ định dùng cefiderocol và vi khuẩn nhạy thuốc. Với nam giới này, CrCl Cockcroft–Gault = (140 − 35) × 70 ÷ (72 × 0,6) ≈ 170,1 mL/phút. Dùng giá trị này để tra thuốc.'],
      ['Đếm số lần truyền', 'CrCl từ 120 mL/phút thuộc bậc mỗi 6 giờ. Trong 24 giờ có 24 ÷ 6 = 4 liều, tương ứng 4 × 2 = 8 g.']
    ],
    result: 'Cefiderocol 2 g truyền tĩnh mạch trong 3 giờ mỗi 6 giờ. Ví dụ bắt đầu truyền lúc 00:00, 06:00, 12:00 và 18:00.',
    monitor: 'Theo dõi nước tiểu, creatinin và đáp ứng. Tính lại khi chức năng thận thay đổi. Nếu creatinin đang tăng nhanh, cần đánh giá ngay vì Cockcroft–Gault giả định trạng thái ổn định.',
    ref: 'ICU 9.1–9.3 · Bậc liều cefiderocol cho người lớn theo nhãn nêu ở mục 9.3. Ca không lọc máu, chỉ minh họa hai bậc CrCl từ 60 mL/phút.',
    alt: {
      title: 'Khi ARC đã hết',
      steps: [
        ['Đo lại sau khi ổn định', 'Cùng người bệnh, sau vài ngày creatinin máu đã ổn định ở 1,0 mg/dL. Trong 480 phút thu 1.000 mL, creatinin niệu 45 mg/dL. mCrCl = 45 × 1.000 ÷ (1 × 480) = 93,75 mL/phút.'],
        ['Phân loại rồi tra nhãn', 'mCrCl chuẩn hóa ≈ 89,6 mL/phút/1,73 m², dưới ngưỡng ARC. Cockcroft–Gault = 105 × 70 ÷ (72 × 1) ≈ 102,1 mL/phút, thuộc bậc từ 60 đến dưới 120 mL/phút.'],
        ['So sánh lịch mới', '24 ÷ 8 = 3 liều mỗi ngày. Tổng lượng = 2 × 3 = 6 g/ngày, so với 8 g/ngày trước đây.']
      ],
      result: 'Nếu chỉ định vẫn còn, trong giai đoạn ổn định mới, cefiderocol 2 g truyền tĩnh mạch trong 3 giờ mỗi 8 giờ.',
      monitor: 'Xác nhận giờ liều cuối để chuyển lịch. Tiếp tục theo dõi chức năng thận, đặc biệt khi xuất hiện thiểu niệu hoặc bắt đầu lọc máu.'
    }
  },
  weight: {
    title: 'Người nặng 120 kg cần nạp vancomycin',
    rows: [
      ['Cân thực (TBW)', 'Dùng để tính BMI và liều nạp vancomycin 20–25 mg/kg trong béo phì, tối đa 3.000 mg.'],
      ['Cân lý tưởng (IBW)', 'Devine cho nam dùng 50 kg, nữ dùng 45,5 kg, cộng 0,91 × (chiều cao tính bằng cm − 152,4).'],
      ['Cân hiệu chỉnh (AdjBW)', 'IBW + 0,4 × (TBW − IBW). Là một lựa chọn cho liều đầu gentamicin ở người béo phì.'],
      ['Chức năng thận', 'Ghi rõ loại cân dùng trong Cockcroft–Gault. Tra riêng loại cân của từng thuốc trước khi tính liều.']
    ],
    steps: [
      ['Xác định thể trạng', 'Nam 50 tuổi, cao 165 cm, nặng 120 kg, creatinin ổn định 1 mg/dL, không lọc máu. BMI = 120 ÷ 1,65² ≈ 44,1 kg/m².'],
      ['Tính cân lý tưởng', 'IBW = 50 + 0,91 × (165 − 152,4) = 61,466 kg.'],
      ['Tính cân hiệu chỉnh', 'AdjBW = 61,466 + 0,4 × (120 − 61,466) ≈ 84,88 kg.'],
      ['So sánh CrCl', 'Cockcroft–Gault ở nam = (140 − 50) × cân ÷ (72 × 1). Với cân thực được 150 mL/phút, với cân hiệu chỉnh được khoảng 106 mL/phút. Hai ước tính có thể dẫn đến hai bậc liều khác nhau.'],
      ['Áp trần của thuốc', 'Giả sử cần nạp vancomycin vì nhiễm MRSA nặng. Mức 25 mg/kg dùng cân thực, nên liều = 25 × 120 = 3.000 mg, vừa bằng mức tối đa.']
    ],
    result: 'Liều nạp minh họa là vancomycin 3.000 mg truyền tĩnh mạch một lần. Với giới hạn 10 mg/phút, cần ít nhất 3.000 ÷ 10 = 300 phút. Không lặp liều nạp để duy trì.',
    monitor: 'Đánh giá thận và AUC trong 24–48 giờ đầu để chọn liều duy trì. Với MRSA nặng và MIC 1 mg/L bằng vi pha loãng, đích AUC₂₄ là 400–600 mg·giờ/L.',
    ref: 'ICU 10.1–10.3, 21 và 24 · TDM vancomycin và gentamicin. Hai ví dụ độc lập, mỗi ví dụ chỉ xét một thuốc.',
    alt: {
      title: 'Nếu thuốc là gentamicin',
      steps: [
        ['Chọn cân theo phác đồ', 'Cùng thể trạng, giả sử có chỉ định gentamicin và đơn vị dùng phác đồ liều đầu 5 mg/kg theo AdjBW trong béo phì. Không áp dụng cho phác đồ hiệp đồng.'],
        ['Tính liều đầu', '5 × 84,88 = 424,4 mg. Nếu nhầm dùng TBW sẽ tính ra 5 × 120 = 600 mg, cao hơn khoảng 176 mg.'],
        ['Kiểm tra cách lấy mẫu', 'Nếu truyền từ 08:00 đến 09:00, lấy mẫu sau phân bố lúc 11:00 và 19:00. Tính từ lúc bắt đầu truyền là giờ 3 và 11, cách nhau 8 giờ.']
      ],
      result: 'Liều đầu lý thuyết khoảng 424 mg gentamicin truyền tĩnh mạch. Làm tròn theo quy trình của đơn vị và xác định khoảng liều sau khi có nồng độ.',
      monitor: 'Ghi liều thực dùng, theo dõi thận, độc tính tai và nồng độ trước khi dùng lại. Không dùng hai mẫu này như một điểm trên toán đồ Hartford.'
    }
  },
  albumin: {
    title: 'Phenytoin toàn phần 8 mg/L khi albumin 20 g/L',
    rows: [
      ['Đơn vị albumin', 'Chia g/L cho 10 để đổi sang g/dL trước khi đưa vào công thức.'],
      ['Toàn phần hiệu chỉnh', 'Nồng độ đo ÷ (X × albumin g/dL + 0,1). X thường dùng 0,2 hoặc 0,29 theo Kane.'],
      ['Suy thận nặng', 'Một số tài liệu dùng X = 0,1 ở bệnh thận giai đoạn cuối. Ngưỡng chưa thống nhất, sai số lớn khi lọc máu.'],
      ['Phenytoin tự do', 'Đích tham khảo 1–2 mg/L cho mẫu tự do đo trực tiếp. Đối chiếu với kiểm soát cơn và độc tính.']
    ],
    steps: [
      ['Lấy mẫu đáy', 'Người lớn đang duy trì phenytoin natri tĩnh mạch 100 mg mỗi 8 giờ, kiểm soát cơn tốt, chưa có độc tính. Liều trước lúc 00:00, lấy mẫu lúc 07:50 trước liều 08:00 để đo đồng thời albumin, phenytoin toàn phần và tự do.'],
      ['Đổi đơn vị', 'Albumin 20 g/L = 20 ÷ 10 = 2,0 g/dL. Phenytoin toàn phần đo được 8 mg/L.'],
      ['Thế số', 'Với X = 0,2, nồng độ hiệu chỉnh = 8 ÷ (0,2 × 2 + 0,1) = 16 mg/L. Với X = 0,29, kết quả = 8 ÷ 0,68 ≈ 11,8 mg/L. Cả hai đều là ước tính toàn phần.'],
      ['Ưu tiên số đo trực tiếp', 'Nồng độ tự do đo được 1,6 mg/L, nằm trong khoảng 1–2 mg/L. Phần tự do chiếm 1,6 ÷ 8 × 100 = 20% nồng độ toàn phần.']
    ],
    result: 'Với diễn biến ổn định của ca này, giữ phenytoin natri 100 mg tĩnh mạch mỗi 8 giờ, tức 300 mg/ngày. Không nạp thêm chỉ vì toàn phần là 8 mg/L.',
    monitor: 'Đánh giá lại cơn và độc tính, đo lại phần tự do khi albumin, thận hoặc thuốc phối hợp thay đổi. Với chỉnh liều thường quy ở người ổn định, mục A4 lưu ý chờ 7–10 ngày trước lần chỉnh tiếp.',
    ref: 'ICU 11.1–11.3 và 21 · TDM A4 và ca phenytoin. Công thức hiệu chỉnh kém tin cậy ở ICU, đặc biệt sau truyền albumin.',
    alt: {
      title: 'Nếu mẫu tự do là 2,6 mg/L',
      steps: [
        ['Đọc lại cùng mẫu toàn phần', 'Albumin vẫn 2,0 g/dL, toàn phần vẫn 8 mg/L. Phép hiệu chỉnh với X = 0,2 vẫn cho 16 mg/L nhưng nồng độ tự do thực đo 2,6 mg/L vượt mốc 2 mg/L.'],
        ['Kiểm tra dấu hiệu độc tính', 'Phần tự do = 2,6 ÷ 8 × 100 = 32,5%. Nếu xuất hiện rung giật nhãn cầu hoặc thất điều, báo ngay đội điều trị để đánh giá trước liều kế.']
      ],
      result: 'Không tự tăng liều, cũng không nhân 300 mg/ngày với tỷ lệ đích trên nồng độ đo được. Động học phi tuyến khiến cách tính này không đáng tin cậy.',
      monitor: 'Xác minh thời điểm lấy mẫu, triệu chứng, thận và tương tác thuốc. Đánh giá khẩn nhu cầu tạm hoãn hoặc điều chỉnh liều và đo lại phần tự do theo diễn biến, không chờ 7–10 ngày khi nghi độc tính.'
    }
  },
  burns: {
    title: 'Vancomycin ngày thứ 10 sau bỏng 40% diện tích cơ thể',
    rows: [
      ['Giai đoạn bỏng', 'Trong sốc bỏng, CL có thể giảm. Ca này thuộc pha tăng chuyển hóa, không lọc máu, CrCl đo từ nước tiểu đã ổn định.'],
      ['CL theo Shi', '6,73 × (CrCl ÷ 111,67)^0,708 L/giờ. Dùng CrCl tuyệt đối tính bằng mL/phút.'],
      ['Mục tiêu phơi nhiễm', 'MRSA nặng, MIC 1 mg/L bằng vi pha loãng. Đích AUC₂₄ = 400–600 mg·giờ/L, chọn 500 để mô phỏng.'],
      ['Duy trì tĩnh mạch', 'Lượng trong 24 giờ = CL × AUC₂₄ đích. Kiểm tra ngược AUC₂₄ dự kiến = tổng liều ngày ÷ CL khi đã ổn định.']
    ],
    steps: [
      ['Xác định giai đoạn', 'Nam 70 kg, bỏng 40% diện tích cơ thể, ngày 10 đã qua sốc, mCrCl 160 mL/phút. Đã dùng liều nạp. Cần ước tính duy trì cho nhiễm MRSA nặng.'],
      ['Tính thanh thải', 'CL = 6,73 × (160 ÷ 111,67)^0,708 ≈ 8,68146 L/giờ. Tỷ lệ bỏng giúp nhận diện bối cảnh, không thay cho CrCl trong công thức.'],
      ['Tính lượng thuốc trong ngày', '8,68146 × 500 ≈ 4.341 mg/24 giờ. Chia cho 70 kg được khoảng 62 mg/kg/ngày. Đây là lượng lý thuyết để đạt điểm giữa của đích.'],
      ['Thử lịch chia liều', 'Vì lượng tính được cao, thử lịch thấp hơn là 1.000 mg mỗi 6 giờ. Tổng ngày = 1.000 × (24 ÷ 6) = 4.000 mg.'],
      ['Tính ngược AUC', '4.000 ÷ 8,68146 ≈ 461 mg·giờ/L. Mức này vẫn trong khoảng 400–600 nếu mô hình phản ánh đúng CL của người bệnh.']
    ],
    result: 'Lịch duy trì mô phỏng ngoài nhãn là vancomycin 1.000 mg truyền tĩnh mạch trong 2 giờ mỗi 6 giờ. Đây là lịch thử theo mô hình Shi, cần kiểm chứng sớm bằng TDM.',
    monitor: 'Theo dõi nước tiểu, creatinin và độc tính thận. Ưu tiên Bayes trong 24–48 giờ đầu, kiểm tra lại AUC sau đổi liều hoặc khi hồi sức lại. Không cộng thêm liều theo thuật toán Hill.',
    ref: 'ICU 12.1–12.3 và 24 · Mô hình Shi và mục TDM vancomycin. Lịch chia liều là ví dụ kiểm tra AUC dự đoán, chưa phải kết quả đo.',
    alt: {
      title: 'Khi mCrCl ổn định lại ở 100 mL/phút',
      steps: [
        ['Tính lại CL', 'Cùng người bệnh vẫn ở pha tăng chuyển hóa, không sốc, không lọc máu. CL mới = 6,73 × (100 ÷ 111,67)^0,708 ≈ 6,22409 L/giờ.'],
        ['Kiểm tra lịch cũ', 'Giữ 4.000 mg/ngày sẽ cho AUC₂₄ dự đoán 4.000 ÷ 6,22409 ≈ 643 mg·giờ/L, cao hơn đích. Với AUC₂₄ đích 500, lượng lý thuyết là 6,22409 × 500 ≈ 3.112 mg/ngày.'],
        ['Thử khoảng cách khác', '1.000 mg mỗi 8 giờ cho 3.000 mg/ngày. AUC₂₄ dự đoán = 3.000 ÷ 6,22409 ≈ 482 mg·giờ/L.']
      ],
      result: 'Lịch mới để đối chiếu với TDM là vancomycin 1.000 mg truyền tĩnh mạch trong 2 giờ mỗi 8 giờ. Kiểm tra nồng độ tồn dư và giờ liều cuối trước khi chuyển lịch.',
      monitor: 'Đánh giá lại AUC và chức năng thận sau thay đổi. Nếu CrCl đang giảm nhanh, nghi tổn thương thận cấp hoặc sốc tái diễn, đánh giá ngay bằng dữ liệu thực đo thay vì chờ ổn định.'
    }
  },
  shock: {
    title: 'Đổi liều noradrenalin sang tốc độ bơm tiêm điện',
    rows: [
      ['Lượng hoạt chất', 'Tính theo noradrenalin base. Nếu nhãn ghi muối tartrat, dùng lượng tương đương base ghi trên đúng chế phẩm.'],
      ['Nồng độ sau pha', 'Số mg base × 1.000 ÷ thể tích cuối (mL) = mcg/mL. Một mg bằng 1.000 mcg.'],
      ['Tốc độ truyền', 'Liều (mcg/kg/phút) × cân (kg) × 60 ÷ nồng độ (mcg/mL) = mL/giờ.'],
      ['Đáp ứng', 'Mục 13.3 nêu huyết áp động mạch trung bình (MAP) 65 mmHg làm mốc ban đầu. Dùng mục tiêu riêng do nhóm điều trị xác định.']
    ],
    steps: [
      ['Đọc y lệnh', 'Người lớn 70 kg đang điều trị sốc nhiễm khuẩn. Liều đã được chọn là 0,25 mcg/kg/phút tính theo base. Đây là bài đổi đơn vị, không phải liều khởi đầu chung.'],
      ['Kiểm tra bơm', 'Tổng lượng 4 mg base, thể tích sau pha 50 mL. Nồng độ = 4 × 1.000 ÷ 50 = 80 mcg/mL.'],
      ['Đổi sang lượng mỗi giờ', '0,25 × 70 = 17,5 mcg/phút. Nhân 60 được 1.050 mcg/giờ.'],
      ['Chia cho nồng độ', '1.050 ÷ 80 = 13,125 mL/giờ. Nếu bơm cho phép đặt đến 0,1 mL/giờ, giá trị làm tròn là 13,1 mL/giờ.'],
      ['Kiểm tra ngược', '13,1 × 80 ÷ 60 ÷ 70 ≈ 0,2495 mcg/kg/phút, gần với y lệnh 0,25.']
    ],
    result: 'Với bơm 4 mg base trong 50 mL, tốc độ truyền tĩnh mạch minh họa là 13,1 mL/giờ. Chỉ dùng mức làm tròn được cơ sở cho phép.',
    monitor: 'Kiểm tra chéo nhãn bơm, nồng độ, đường truyền và cài đặt. Theo dõi MAP liên tục, nhịp tim và tưới máu ngoại vi, đánh giá lại ngay sau mỗi lần đổi bơm hoặc chỉnh tốc độ.',
    ref: 'ICU 13.1–13.3 và 24 · Cả hai nồng độ đều tính theo base và thể tích cuối. Cần xác nhận nồng độ chuẩn của đơn vị.',
    alt: {
      title: 'Bơm mới có 8 mg base trong 50 mL',
      steps: [
        ['Đọc lại nhãn', 'Giả sử đơn vị đổi sang bơm chứa đúng 8 mg base trong tổng thể tích 50 mL. Nồng độ mới = 8 × 1.000 ÷ 50 = 160 mcg/mL, gấp đôi bơm cũ.'],
        ['Giữ nguyên liều đã chọn', 'Nhu cầu theo y lệnh vẫn là 1.050 mcg/giờ. Tốc độ mới = 1.050 ÷ 160 = 6,5625 mL/giờ, xấp xỉ 6,6 mL/giờ nếu làm tròn đến một chữ số thập phân.'],
        ['Nhận ra sai sót', 'Nếu giữ 13,1 mL/giờ, liều thực = 13,1 × 160 ÷ 60 ÷ 70 ≈ 0,499 mcg/kg/phút, gần gấp đôi dự kiến.']
      ],
      result: 'Với nồng độ mới, tốc độ tính được là 6,5625 mL/giờ. Phải xác nhận mức làm tròn và cách đổi bơm theo quy trình vận mạch của cơ sở.',
      monitor: 'Tính đến lượng thuốc còn trong dây khi đổi nồng độ để tránh gián đoạn hoặc đưa nhanh lượng thuốc còn lại. Kiểm tra chéo tại giường và theo dõi MAP liên tục.'
    }
  },
  temperature: {
    title: 'Fentanyl khi hạ thân nhiệt từ 37°C xuống 33°C',
    rows: [
      ['Dữ liệu tham khảo', 'CL trung bình ở 33–34°C là 726 mL/phút so với 1.331 mL/phút ở nhóm đối chiếu. Đây là số liệu nhóm.'],
      ['Tỷ số CL', 'CL khi lạnh ÷ CL đối chiếu. Dùng tỷ số riêng của fentanyl, không nhân thêm hệ số giảm theo từng độ.'],
      ['Tốc độ mô phỏng', 'Tốc độ trước làm lạnh × tỷ số CL. Giả định cùng mục tiêu nồng độ khi đạt trạng thái ổn định.'],
      ['Điểm cần đánh giá', 'Mức đau, độ an thần, run, huyết động và thông khí. Giãn cơ có thể che dấu hiệu cử động.']
    ],
    steps: [
      ['Ghi mốc ban đầu', 'Người lớn 70 kg thở máy, không dùng giãn cơ, trước làm lạnh đang truyền tĩnh mạch fentanyl 105 mcg/giờ. Tính theo cân là 105 ÷ 70 = 1,5 mcg/kg/giờ.'],
      ['So sánh thanh thải', 'Ở 33°C, dùng tỷ số tham khảo 726 ÷ 1.331 ≈ 0,5455. CL còn khoảng 54,5% mức đối chiếu, tức giảm khoảng 45,5%.'],
      ['Ước tính tốc độ', '105 × (726 ÷ 1.331) ≈ 57,27 mcg/giờ. Quy theo cân được 57,27 ÷ 70 ≈ 0,82 mcg/kg/giờ.'],
      ['Đối chiếu tại giường', 'Nếu người bệnh an thần sâu hơn mục tiêu, không run, giảm đáp ứng và giảm thông khí tự nhiên, đánh giá tích lũy opioid, thuốc phối hợp và nguyên nhân thần kinh.']
    ],
    result: 'Khoảng 57 mcg/giờ là tốc độ truyền tĩnh mạch mô phỏng ở 33°C. Không cài bơm tự động theo tỷ số trung bình. Nhóm điều trị chỉnh từng bước theo mục tiêu giảm đau và an thần.',
    monitor: 'Ghi thang đau và an thần phù hợp, mức run, huyết áp và thông khí trước và sau mỗi lần chỉnh. Nếu có giãn cơ, theo dõi điện não theo quy trình và bảo đảm giảm đau, an thần đầy đủ.',
    ref: 'ICU 14.1–14.3 và 24 · Tỷ số CL trung bình chỉ dùng minh họa, chưa được thẩm định để xác định liều cho từng người.',
    alt: {
      title: 'Khi làm ấm trở lại 37°C',
      steps: [
        ['Xác định khoảng chuyển tiếp', 'Từ 33°C lên 37°C chênh 4°C. Nếu kế hoạch của đơn vị là 0,25°C/giờ, khoảng thời gian dự kiến là 4 ÷ 0,25 = 16 giờ.'],
        ['Đánh giá lại trước khi tăng', 'Giả sử đang truyền 57 mcg/giờ, khi đạt 37°C người bệnh vẫn an thần sâu hơn đích, không run và chưa tự thở tốt. Tốc độ ban đầu 105 mcg/giờ cao hơn hiện tại 48 mcg/giờ.'],
        ['Kiểm tra giả định', 'Nhiệt độ đã tăng không chứng minh CL đã phục hồi. Tác dụng của thuốc tích lũy có thể còn kéo dài, nhất là khi phối hợp nhiều thuốc an thần.']
      ],
      result: 'Không tự tăng từ 57 lên 105 mcg/giờ chỉ vì đã đạt 37°C. Cần đánh giá ngay mức an thần và thông khí để quyết định giảm, tạm ngừng hoặc chỉnh lại theo đáp ứng.',
      monitor: 'Tiếp tục đánh giá đau, run, thông khí và khả năng thức tỉnh trong và sau làm ấm. Khi chậm tỉnh, xem lại toàn bộ thuốc an thần và nguyên nhân thần kinh.'
    }
  }
};
