// Ca người lớn. Từng nhánh mô tả một phương án độc lập, không cộng liều giữa các nhánh.
export default {
  hepatic: {
    title: 'Omeprazol sau khi viêm thực quản trợt đã lành',
    rows: [
      ['Xơ gan ổn định', 'Chấm đủ 5 tiêu chí Child-Pugh. Nhóm A có 5–6 điểm, B có 7–9 điểm và C có 10–15 điểm.'],
      ['Omeprazol uống', 'Mục 4.4 ghi AUC tăng 4,78 lần ở nhóm A, 6,47 lần ở B và 10,5 lần ở C. Tra liều nhãn theo đúng chỉ định.'],
      ['Duy trì sau khi lành', 'Nhãn trích ở mục 4.4 ghi 10 mg uống một lần mỗi ngày khi suy gan. Không áp cho điều trị xuất huyết tiêu hóa.'],
      ['Nghi tổn thương do thuốc', 'So ALT, phosphatase kiềm (ALP) và bilirubin với nền và giới hạn trên của chính xét nghiệm. Xem thêm INR, triệu chứng và thời điểm dùng thuốc.'],
      ['Tín hiệu Hy', 'Nếu nền bình thường, ALT trên 3 lần và bilirubin toàn phần trên 2 lần giới hạn trên cần đánh giá khẩn. Kiểm tra ứ mật và nguyên nhân khác trước khi quy cho thuốc.']
    ],
    steps: [
      ['Xác nhận chỉ định', 'Người lớn xơ gan ổn định đã lành viêm thực quản trợt. Bác sĩ xác nhận còn cần điều trị duy trì. Không có dấu hiệu tổn thương gan mới.'],
      ['Đổi đơn vị và chấm điểm', 'Bilirubin 2,4 mg/dL được 2 điểm. Albumin 32 g/L ÷ 10 = 3,2 g/dL được 2 điểm. INR 1,5 được 1 điểm.'],
      ['Chọn cột tra', 'Không cổ trướng và không bệnh não gan, mỗi mục 1 điểm. Tổng 2 + 2 + 1 + 1 + 1 = 7 điểm, thuộc nhóm B.'],
      ['Tính để đối chiếu', 'Ca 1 ở mục 10 lấy 40 mg/ngày làm mốc so sánh. Với AUC tăng 6,47 lần, phần liều lý thuyết là 100 ÷ 6,47 ≈ 15,5%. Tính trực tiếp 40 ÷ 6,47 ≈ 6,2 mg/ngày.'],
      ['Kiểm tra chỉ định trên nhãn', 'Mục 4.4 đã có liều riêng cho giai đoạn duy trì sau lành. Dùng thông tin này thay cho kết quả mô hình. Không giảm tiếp liều nhãn theo tỷ lệ 15,5%.']
    ],
    result: 'Trong ca này, liều theo nhãn là omeprazol 10 mg uống mỗi 24 giờ. Con số 6,2 mg/ngày chỉ minh họa cách đọc AUC.',
    monitor: 'Đánh giá lại triệu chứng và nhu cầu duy trì khi tái khám hoặc chuyển khoa. Khi gan xấu đi, rà soát lại chỉ định, các thuốc mới và nguyên nhân khác.',
    ref: 'Gan, lưu đồ và mục 4.4, 10 (ca 1), 13.4, 14.5. Tính điểm theo bảng Child-Pugh A1. Các kết quả xét nghiệm là mô phỏng.',
    alt: {
      title: 'Xuất hiện vàng da sau thêm thuốc',
      steps: [
        ['Kiểm tra nền', 'Giả sử cùng chỉ định duy trì, nhưng trước khi thêm một thuốc mới, ALT, ALP và bilirubin đều bình thường. Sau đó người bệnh vàng da. Tạm dừng cách tra theo xơ gan ổn định để đánh giá biến cố.'],
        ['So với giới hạn trên', 'ALT 160 ÷ 40 = 4 lần, bilirubin toàn phần 3 ÷ 1,2 = 2,5 lần và ALP 90 ÷ 120 = 0,75 lần. ALT và ALP đo bằng U/L, bilirubin tính bằng mg/dL.'],
        ['Đọc tín hiệu', 'Hai ngưỡng ALT và bilirubin đều bị vượt. ALP chưa tăng, nhưng vẫn cần đánh giá tắc mật, viêm gan do virus, thiếu máu gan và các thuốc khác.']
      ],
      result: 'Báo ngay nhóm điều trị để đánh giá thuốc nghi ngờ và quyết định ngừng hoặc thay thuốc. Chưa thể quy nguyên nhân cho omeprazol hoặc tính liều mới từ ALT.',
      monitor: 'Đánh giá ngay INR, tri giác và diễn biến xét nghiệm gan. Nếu nền vốn bất thường, đối chiếu với chính mức nền và hội chẩn chuyên khoa.'
    }
  },
  'hepatic-tiers': {
    title: 'Sirolimus sau ghép thận · Chọn giữa tỷ số AUC và liều nhãn',
    rows: [
      ['Bậc 1 · Có số liệu riêng', 'Tra mục 4.1–4.4 theo nhóm Child-Pugh, mục 5 cho số liệu gộp và mục 6 cho tim mạch tĩnh mạch. Liều nhãn theo chỉ định được ưu tiên.'],
      ['Sirolimus uống', 'AUC tăng 1,43 / 1,94 / 2,89 lần ở nhóm A / B / C. Nhãn giảm liều duy trì một phần ba ở A, B và một nửa ở C. Giữ liều nạp nếu có chỉ định.'],
      ['Bậc 2 · Thiếu bậc 1', 'Với thuốc chiết xuất thấp và động học tuyến tính, tra phần thải nguyên dạng qua thận fe ở mục 7 và hệ số gan H ở mục 3. Kiểm tra ngoại lệ của từng thuốc.'],
      ['Công thức bậc 2', 'Tỷ phần liều còn lại ≈ fe × KF + (1 − fe) × H. KF = CrCl tính bằng mL/phút ÷ 100, tối đa 1. Ví dụ H của CYP3A4 lần lượt là 0,48 / 0,25 / 0,13 ở A / B / C.'],
      ['Bậc 3 · Thiếu cả hai bậc', 'Chỉ cân nhắc cho thuốc có khoảng điều trị hẹp. Mục 2 nêu ước tính còn 50% ở A và 30% ở B. Nhóm C chưa có một tỷ lệ chung đáng tin cậy.']
    ],
    steps: [
      ['Xác định liều mốc', 'Người lớn ghép thận, xơ gan ổn định nhóm B. Giả sử nhóm ghép đã chọn liều duy trì tham chiếu sirolimus 3 mg uống mỗi 24 giờ trước khi xét yếu tố gan. Chưa có đáy mới hoặc thay đổi thuốc tương tác.'],
      ['Chọn bậc', 'Mục 4.4 có dữ liệu riêng cho sirolimus. Dừng ở bậc 1, không nhân thêm hệ số CYP3A4.'],
      ['Đọc số đo AUC', 'AUC tăng 1,94 lần. Phép tính đối chiếu cho 100 ÷ 1,94 ≈ 51,5% và 3 ÷ 1,94 ≈ 1,55 mg/ngày.'],
      ['Áp dụng nhãn', 'Ở nhóm B, lượng giảm là 3 × ⅓ = 1 mg/ngày. Phần còn dùng là 3 − 1 = 2 mg/ngày. Phân biệt giảm một phần ba với còn một phần ba.']
    ],
    result: 'Mức khởi đầu duy trì trong ca là sirolimus 2 mg uống mỗi 24 giờ theo nhãn. Nhóm ghép xác nhận phác đồ và đích nồng độ riêng trước khi dùng.',
    monitor: 'Lấy máu toàn phần ngay trước liều kế theo lịch TDM của nhóm ghép. Ghi giờ liều cuối, thời gian từ lần chỉnh liều và thuốc phối hợp. Không chỉnh lặp nhanh theo một mẫu chưa ổn định.',
    ref: 'Gan, mục 2–7 và 10 (ca 3). Liều tham chiếu 3 mg/ngày là dữ kiện giả định để tính. Đích đáy và lịch đo phụ thuộc phác đồ ghép.',
    alt: {
      title: 'Nếu xơ gan ổn định nhóm C',
      steps: [
        ['Giữ nguyên liều mốc', 'Vẫn dùng mốc trước hiệu chỉnh là 3 mg uống mỗi 24 giờ. Nhóm ghép đã xác nhận có thể dùng sirolimus. Không lấy 2 mg của nhánh B làm mốc.'],
        ['So hai cách tính', 'Tỷ số AUC cho 3 ÷ 2,89 ≈ 1,04 mg/ngày. Nhãn nhóm C giảm một nửa nên 3 × 0,5 = 1,5 mg/ngày.']
      ],
      result: 'Mức duy trì theo nhãn trong ca là 1,5 mg uống mỗi 24 giờ nếu có dạng bào chế phù hợp và nhóm ghép chấp thuận.',
      monitor: 'Lập kế hoạch đo đáy với nhóm ghép. Nếu thêm thuốc ức chế CYP3A4 như azol, kiểm tra chống chỉ định và tương tác trước liều tiếp theo.'
    }
  },
  'hepatic-extraction': {
    title: 'Propranolol · Từ AUC đường uống đến lượng thuốc mỗi lần',
    rows: [
      ['Hệ số chiết xuất E', 'Theo mục 12, E dưới 0,3 là thấp, 0,3–0,7 là trung gian và trên 0,7 là cao. Mục 13.1 có ngưỡng chồng lấn tại 0,3 và 0,7. Ưu tiên số liệu riêng khi sát ranh giới.'],
      ['Propranolol', 'Mục 12.3 ước tính E khoảng 0,82 từ thanh thải máu. Sinh khả dụng đường uống ở người khỏe F₀ = 0,27.'],
      ['Có AUC đường uống', 'Mục 4.3 ghi AUC uống tăng 6 lần ở nhóm B. Chia liều uống tham chiếu cho tỷ số này, không nhân thêm F₀.'],
      ['Chỉ có AUC tĩnh mạch', 'AUC tĩnh mạch tăng 1,8 lần. Với thuốc uống chiết xuất cao, mục 10 dùng F₀ ÷ 1,8 để ước tính tỷ phần liều uống. Đây là phép ngoại suy.'],
      ['Khi có cổ trướng', 'Mục 13.4 nêu huyết áp tâm thu dưới 90 hoặc huyết áp trung bình dưới 65 mmHg là các mốc cần ngừng thuốc và đánh giá lại.']
    ],
    steps: [
      ['Chọn đúng bối cảnh', 'Người lớn xơ gan ổn định nhóm B, có cổ trướng nhẹ đã kiểm soát, huyết áp 118/72 mmHg, mạch 78 lần/phút. Giả sử mốc so sánh là propranolol uống giải phóng ngay 120 mg/ngày chia 2 lần. Đây là dữ kiện tính, không phải liều khởi đầu.'],
      ['Xác định đường dùng', 'E khoảng 0,82 > 0,7. Thuốc có chiết xuất cao và chuyển hóa lần đầu rõ. Dùng số đo đường uống để ước tính liều uống.'],
      ['Tính lượng trong ngày', 'Tỷ phần còn lại = 1 ÷ 6 ≈ 16,7%. Giữ số chưa làm tròn để tính 120 ÷ 6 = 20 mg/ngày.'],
      ['Tính mỗi lần', 'Nếu vẫn chia 2 lần đều nhau, 20 ÷ 2 = 10 mg/lần và 24 ÷ 2 = 12 giờ giữa các lần.'],
      ['Đối chiếu bằng đường khác', 'Nếu chỉ có số liệu tĩnh mạch, mô hình cho 0,27 ÷ 1,8 = 0,15 và 120 × 0,15 = 18 mg/ngày đường uống. Đây là phép so sánh riêng, không cộng hoặc nhân hai kết quả.']
    ],
    result: 'Mô hình từ AUC uống cho 10 mg đường uống mỗi 12 giờ. Đây là lượng ước tính theo phơi nhiễm. Việc dùng thuốc và chỉnh liều còn tùy chỉ định, mạch, huyết áp và tưới máu.',
    monitor: 'Kiểm tra mạch, huyết áp và tưới máu trước liều, sau thay đổi liều và ngay khi chóng mặt, thiểu niệu hoặc tụt huyết áp. Không chuyển kết quả này sang đường tĩnh mạch.',
    ref: 'Gan, mục 4.3, 10 (ca 6), 12, 12.3, 13.1, 13.3 và 13.4. Liều mốc, cách chia và huyết động là dữ liệu mô phỏng.',
    alt: {
      title: 'Huyết áp giảm còn 84/48 mmHg',
      steps: [
        ['Ước tính huyết áp trung bình', 'Người bệnh có cổ trướng, huyết áp đo lại 84/48 mmHg. Khi nhịp đều, ước tính (84 + 2 × 48) ÷ 3 = 60 mmHg. Ưu tiên giá trị đo trực tiếp nếu có.'],
        ['Kiểm tra hai ngưỡng', 'Huyết áp tâm thu 84 < 90 mmHg và trung bình 60 < 65 mmHg. Đánh giá huyết động được ưu tiên hơn phép quy đổi từ AUC.']
      ],
      result: 'Trong tình huống này cần tạm ngừng propranolol và báo ngay nhóm điều trị để đánh giá tụt huyết áp. Không dùng tiếp theo lịch mô phỏng.',
      monitor: 'Đánh giá ngay tưới máu, chức năng thận và nguyên nhân tụt huyết áp. Chỉ xem xét dùng lại khi đã ổn định và được nhóm điều trị xác nhận.'
    }
  },
  'hepatic-acute': {
    title: 'Nhiễm Candida máu sau sốc · Đọc hai lần xét nghiệm trước liều tiếp theo',
    rows: [
      ['Tưới máu và chức năng gan', 'Ghi giờ tụt huyết áp, nhu cầu vận mạch, tri giác, AST/ALT, bilirubin và INR. Bilirubin và INR có thể tăng sau đỉnh men gan.'],
      ['Ứ mật', 'Đối chiếu bilirubin, ALP, diễn biến lâm sàng và nguyên nhân tắc mật. Rà thuốc thải qua mật như tigecyclin và rocuronium.'],
      ['Anidulafungin', 'Ở người lớn nhiễm Candida máu, liều tĩnh mạch nạp 200 mg, tiếp theo 100 mg mỗi 24 giờ. Mục 14.8 không yêu cầu giảm theo gan.'],
      ['Caspofungin', 'Liều tĩnh mạch nạp 70 mg. Nhãn ở xơ gan B ổn định ghi duy trì 35 mg/ngày. Phương án 50 mg/ngày trong ICU ở nhóm B là ngoài nhãn, cần hội chẩn.']
    ],
    steps: [
      ['Ghi mốc ban đầu', 'Người lớn 70 kg, trước đợt cấp có xơ gan nhóm B. Sau sốc, huyết áp trung bình 58 mmHg, AST 2.400 U/L, bilirubin 2 mg/dL và INR 1,4. Nhóm điều trị chọn anidulafungin cho nhiễm Candida máu và đã nạp 200 mg tĩnh mạch lúc 08:00.'],
      ['So lại sau 24 giờ', 'Huyết áp trung bình 72 mmHg khi vẫn cần vận mạch. AST giảm còn 1.200 U/L, tức giảm (2.400 − 1.200) ÷ 2.400 × 100 = 50%.'],
      ['Kiểm tra chức năng gan', 'Bilirubin tăng từ 2 lên 4 mg/dL, tức gấp 2 lần. INR tăng từ 1,4 lên 2,0. AST giảm chưa đủ để kết luận hồi phục. Cần đánh giá ngay diễn biến suy gan và tưới máu.'],
      ['Tra liều của chính thuốc', 'Anidulafungin tự phân hủy hóa học, ít phụ thuộc chuyển hóa ở gan. Theo mục 14.8, liều duy trì là 100 mg mỗi 24 giờ. Không dùng tỷ lệ giảm AST làm hệ số liều.'],
      ['Đối chiếu lịch truyền', 'Lần nạp đã hoàn tất. Sau 24 giờ là 08:00 ngày 2. Tổng lượng của hai lần truyền đầu là 200 + 100 = 300 mg, không truyền gộp.']
    ],
    result: 'Trong ca mô phỏng, duy trì anidulafungin 100 mg truyền tĩnh mạch mỗi 24 giờ từ ngày 2 nếu chỉ định còn phù hợp. Đánh giá suy gan tiến triển song song với điều trị nhiễm nấm.',
    monitor: 'Đánh giá ngay huyết động, tri giác và nguyên nhân INR tăng. Đối chiếu lại xét nghiệm gan, cấy máu và đáp ứng trước lần truyền kế tiếp hoặc sớm hơn khi xấu đi.',
    ref: 'Gan, mục 14.1–14.3 và 14.8. Các mốc giờ, huyết động và xét nghiệm là giả định. Dữ liệu dược động học riêng trong suy gan cấp còn hạn chế.',
    alt: {
      title: 'Nếu chọn caspofungin từ đầu',
      steps: [
        ['Thay lựa chọn ban đầu', 'Cùng bệnh cảnh, giả sử nhóm điều trị chọn caspofungin thay cho anidulafungin ngay từ đầu. Liều nạp tĩnh mạch ngày 1 là 70 mg.'],
        ['Đối chiếu bối cảnh', 'Nhãn nhóm B ghi 35 mg mỗi 24 giờ sau nạp. Khi bệnh nặng sau sốc, Child-Pugh trước biến cố không dự đoán tốt thanh thải. Mục 14.8 nêu phương án 50 mg mỗi 24 giờ ngoài nhãn ở nhóm B.'],
        ['Tính hai lịch riêng', 'Tổng hai lần truyền đầu theo nhãn nhóm B là 70 + 35 = 105 mg. Theo phương án ICU là 70 + 50 = 120 mg. Chênh lệch 15 mg thuộc lần duy trì, không phải liều bù.']
      ],
      result: 'Nếu hội chẩn chọn phương án ICU ngoài nhãn, ví dụ là caspofungin 70 mg tĩnh mạch ngày 1, sau đó 50 mg tĩnh mạch mỗi 24 giờ từ ngày 2. Không dùng hai lịch đồng thời.',
      monitor: 'Kiểm tra quy trình cơ sở, thuốc tương tác, vi sinh và diễn biến men gan trước khi xác nhận liều duy trì. Đánh giá lại ngay nếu suy gan tiến triển.'
    }
  },
  'hepatic-infection': {
    title: 'Voriconazol ở Child-Pugh B · Từ liều duy trì đến mẫu đáy ngày 5',
    rows: [
      ['Xơ gan ổn định A/B', 'Giữ liều nạp theo chỉ định. Nhãn giảm một nửa liều duy trì. Không ngoại suy cho nhóm C hoặc suy gan cấp.'],
      ['Giờ lấy đáy', 'Trong 30 phút trước liều, lần đầu ngày 3–5. Nếu uống lúc 08:00, có thể lấy lúc 07:45 trước khi uống.'],
      ['Đích nồng độ', 'Thường 1–5,5 mg/L. Nhiễm Aspergillus xâm lấn cần đối chiếu mốc từ 2 mg/L. TDM C2 trích hướng dẫn Nhật Bản khuyến nghị giữ nồng độ đáy < 4 mg/L ở người châu Á.'],
      ['Đáy cao', 'Trên giới hạn đã chọn và chưa có độc tính, bảng C2 nêu mức giảm 25–50%. Có độc tính hoặc đáy trên 10 mg/L cần đánh giá khẩn trước liều kế.'],
      ['Đo lại', 'Lấy lại đáy 4 ngày sau thay đổi liều. Đánh giá sớm khi nghi độc tính, đổi đường dùng, thay đổi thuốc tương tác hoặc viêm biến động rõ.']
    ],
    steps: [
      ['Xác định tình huống', 'Người lớn châu Á 60 kg, xơ gan B ổn định, điều trị Aspergillus xâm lấn. Đã hoàn thành nạp và hấp thu đường uống tốt. Từ khi bắt đầu duy trì, uống lúc 08:00 và 20:00.'],
      ['Tính liều duy trì', 'Liều uống tham chiếu 200 mg mỗi 12 giờ. Theo nhãn A/B, 200 × 0,5 = 100 mg mỗi lần. Tổng 100 × 2 = 200 mg/ngày.'],
      ['Lấy mẫu đúng giờ', 'Ngày 4 uống liều tối lúc 20:00. Ngày 5 lấy máu lúc 07:45, tức sau liều tối 11 giờ 45 phút và trước liều sáng 15 phút. Xác nhận không bỏ liều hoặc uống trước lấy máu.'],
      ['Đọc kết quả', 'Giả sử đáy 2,8 mg/L. Với hai mốc tham khảo chọn cho ca này, 2 ≤ 2,8 < 4 mg/L. Người bệnh đáp ứng tốt, xét nghiệm gan ổn định và chưa ghi nhận độc tính.']
    ],
    result: 'Trong ca này, giữ voriconazol uống 100 mg mỗi 12 giờ. Không giảm thêm một nửa vì kết quả đã phản ánh liều hiệu chỉnh theo gan.',
    monitor: 'Theo dõi thị giác, tri giác, xét nghiệm gan và đáp ứng kháng nấm. Đo lại theo diễn biến, đặc biệt khi đổi đường dùng hoặc thêm thuốc tương tác.',
    ref: 'Gan, mục 14.3, 14.8 và TDM C2. Hai kết quả đáy là giả định. Mốc từ 2 đến dưới 4 mg/L được chọn theo bệnh cảnh và quần thể. Các bậc chỉnh của C2 chưa được thẩm định chung.',
    alt: {
      title: 'Đáy 6,4 mg/L, chưa có độc tính',
      steps: [
        ['Xác minh kết quả', 'Vẫn uống 100 mg mỗi 12 giờ và lấy đáy đúng lúc 07:45 ngày 5. Kết quả 6,4 mg/L vượt cả mốc 4 và 5,5 mg/L. Báo nhóm điều trị, kiểm tra lại độc tính, gan, thuốc tương tác và diễn biến viêm.'],
        ['Chọn bậc tham khảo', 'Nếu xác nhận chưa có độc tính và nhóm điều trị chọn giảm 25% trong khoảng 25–50% ở TDM C2, liều ngày mới là 200 × 0,75 = 150 mg. Không nhân với tỷ số đích trên nồng độ đo vì động học phi tuyến.'],
        ['Chia lại theo khoảng liều', 'Giữ khoảng 12 giờ thì 150 ÷ 2 = 75 mg/lần. Kiểm tra dạng bào chế có thể đong chính xác lượng này.']
      ],
      result: 'Ví dụ sau khi nhóm điều trị xác nhận, liều uống mới là 75 mg mỗi 12 giờ nếu dạng thuốc phù hợp. Không áp bậc này khi có triệu chứng độc tính.',
      monitor: 'Nếu bắt đầu liều mới ngày 5, lấy lại đáy lúc 07:45 ngày 9 trước liều sáng. Đánh giá ngay khi xuất hiện ảo giác, rối loạn thị giác hoặc giảm ý thức.'
    }
  },
  'hepatic-monitoring': {
    title: 'Levetiracetam khi CVVH · So sánh hai giả định thanh thải ngoài thận',
    rows: [
      ['Đường thải', 'CL toàn phần ≈ CL ngoài thận + CL thận tồn dư + CL qua máy. Đổi cả ba về L/giờ trước khi cộng.'],
      ['Ngoài thận', 'Ca cơ sở dùng 1,476 L/giờ theo Kalaria và cộng sự. Ở Child-Pugh C, giá trị 0,738 L/giờ chỉ là giả định giảm một nửa trong mục 14.9.'],
      ['Qua máy', 'CVVH bù dịch sau màng, hệ số sàng 0,89. Dùng lưu lượng dịch thải thực nhận. Ví dụ này giả định máy chạy đủ 24 giờ.'],
      ['Mốc so sánh', 'CL tham chiếu 0,96 mL/phút/kg, tương ứng khoảng 4,03 L/giờ ở người 70 kg. Liều duy trì tham chiếu của ca là 1.000 mg mỗi 12 giờ.'],
      ['Đối chiếu bảng L', 'Mô phỏng ở người vô niệu, dịch thải 20–25 mL/kg/giờ cho 750 mg mỗi 12 giờ ở ca cơ sở và 500 mg mỗi 12 giờ ở nhóm C. Đây là dữ liệu ngoài nhãn.']
    ],
    steps: [
      ['Xác định phạm vi', 'Người lớn 70 kg đang điều trị co giật, đã qua giai đoạn nạp, vô niệu, CVVH bù sau màng. Trong ca cơ sở, giả định CL ngoài thận là 1,476 L/giờ và CL thận tồn dư bằng 0.'],
      ['Tính CL qua máy', 'Dịch thải 25 × 70 = 1.750 mL/giờ = 1,75 L/giờ. Nhân hệ số sàng được 0,89 × 1,75 = 1,5575 L/giờ.'],
      ['Cộng ba đường thải', 'CL toàn phần = 1,476 + 0 + 1,5575 = 3,0335 L/giờ.'],
      ['Đổi về cùng đơn vị', 'CL tham chiếu = 0,96 × 70 × 60 ÷ 1.000 = 4,032 L/giờ. Dùng mốc 4,03 L/giờ như ví dụ mục 14.9.'],
      ['Tính lượng mỗi lần', 'Giữ khoảng 12 giờ. Tỷ phần thanh thải = 3,0335 ÷ 4,03 ≈ 0,753. Liều lý thuyết = 1.000 × 0,753 ≈ 753 mg/lần. Đối chiếu mức 750 mg ở bảng L.']
    ],
    result: 'Ca cơ sở minh họa levetiracetam 750 mg tĩnh mạch mỗi 12 giờ, tổng 1.500 mg/ngày. Đây là mô phỏng duy trì ngoài nhãn khi CVVH, không dùng để tính liều nạp.',
    monitor: 'Kiểm tra kiểm soát cơn, tri giác, điện não và nồng độ nếu có. Tính lại khi máy ngừng, thay dịch thải, chuyển bù trước màng hoặc có nước tiểu trở lại.',
    ref: 'Gan, mục 14.9, bảng L và ví dụ ước tính liều levetiracetam. Mô hình chưa thẩm định. Giảm CL ngoài thận một nửa trong nhánh C là giả định để so sánh.',
    alt: {
      title: 'Child-Pugh C, giả định CL ngoài thận giảm',
      steps: [
        ['Chỉ đổi một thành phần', 'Giữ cân nặng 70 kg, vô niệu và CVVH sau màng 25 mL/kg/giờ. Theo giả định ở mục 14.9, CL ngoài thận = 1,476 × 0,5 = 0,738 L/giờ. Đây không phải giá trị đo được ở người bệnh.'],
        ['Cộng lại CL', 'CL qua máy vẫn là 0,89 × 1,75 = 1,5575 L/giờ. CL toàn phần = 0,738 + 0 + 1,5575 = 2,2955 L/giờ.'],
        ['Tính từ liều tham chiếu', '1.000 × 2,2955 ÷ 4,03 ≈ 570 mg mỗi 12 giờ, tương ứng 57% liều tham chiếu. Không chia đôi toàn bộ liều của ca cơ sở vì máy vẫn thải thuốc.'],
        ['So với mô phỏng đã công bố', 'Phần ví dụ nêu khoảng 500–750 mg mỗi 12 giờ. Riêng bảng L tại mức 20–25 mL/kg/giờ ở nhóm C nêu 500 mg mỗi 12 giờ.']
      ],
      result: 'Phương án tham khảo theo bảng L trong nhánh này là 500 mg tĩnh mạch mỗi 12 giờ, tổng 1.000 mg/ngày. Liều ngoài nhãn cần xác nhận theo kiểm soát cơn và mức lọc thực tế.',
      monitor: 'Đánh giá ngay nếu tái phát cơn hoặc giảm tri giác. Kiểm tra mức lọc, thận tồn dư và TDM khi có thể. Không áp dụng hệ số 0,5 cố định cho mọi người bệnh nhóm C.'
    }
  }
}
