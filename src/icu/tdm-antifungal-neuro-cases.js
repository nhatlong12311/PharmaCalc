// Các giờ, bệnh cảnh và kết quả xét nghiệm dưới đây dùng để minh họa cách đọc.
export const antifungalNeuroCases = {
  'voriconazol': {
    title: 'Đáy thấp vào ngày thứ 5',
    sample: 'Người lớn đang uống 200 mg mỗi 12 giờ, liều tối lúc 20:00. Ngày 5 lấy máu lúc 07:45, trước liều 08:00. Xác nhận người bệnh đã uống đủ và không nôn sau uống.',
    read: 'Đáy 0,8 mg/L thấp hơn mốc 1 mg/L và cả mốc 2 mg/L cho nhiễm nặng. Rà soát hấp thu, thuốc cảm ứng enzym, chức năng gan và diễn biến viêm.',
    adjust: 'Nếu xác nhận phơi nhiễm thấp, mục C2 nêu bậc tăng 25–50%. Ví dụ tăng 25% từ 200 × 1,25 = 250 mg mỗi 12 giờ. Đây là bậc tham khảo chưa được thẩm định chung. Không nhân liều theo tỷ số đích/đo vì động học phi tuyến.',
    repeat: 'Nếu đổi liều ngày 5, lấy lại đáy vào ngày 9 trước liều sáng. Đánh giá sớm hơn khi có độc tính, đổi đường dùng hoặc thay đổi tương tác.',
    ref: 'TDM C2 và D · ICU 18.2, 20.3'
  },
  'fluconazol': {
    title: 'Đáy thấp khi đang lọc máu liên tục',
    sample: 'Sau liều nạp, người bệnh dùng 400 mg mỗi ngày lúc 09:00. Khi liều và CRRT đã ổn định, lấy đáy lúc 08:50 trước lần truyền kế tiếp. Ghi lượng dịch thải thực nhận và thời gian máy ngừng.',
    read: 'Đáy 8 mg/L thấp hơn mốc gợi ý 10–15 mg/L cho MIC 4 mg/L. Nếu mô hình ước tính riêng AUC tự do 24 giờ là 320 mg·giờ/L thì 320 ÷ 4 = 80, dưới đích 100. Một mẫu đáy đơn độc chưa cho biết AUC.',
    adjust: 'Kiểm tra loài nấm, độ nhạy và chỉ định dùng fluconazol. Nếu thuốc vẫn phù hợp và CRRT đang chạy ổn định, có thể đối chiếu mức 800 mg/ngày ngoài nhãn trong mục 4.4. Không tự động gấp đôi liều từ kết quả đáy.',
    repeat: 'Lấy lại đáy trước liều tiếp theo khi chế độ mới đã ổn định. Đánh giá lại ngay nếu máy ngừng, đổi lưu lượng hoặc chức năng thận hồi phục.',
    ref: 'TDM C3 · ICU 4.1, 4.4'
  },
  'posaconazol': {
    title: 'Cùng một kết quả, hai mục đích dùng thuốc',
    sample: 'Người bệnh đang điều trị nhiễm nấm, uống viên phóng thích chậm 300 mg mỗi ngày lúc 08:00 sau liều nạp. Ngày 7 lấy đáy lúc 07:45, trước khi uống.',
    read: 'Đáy 0,8 mg/L đạt mốc dự phòng 0,7 mg/L nhưng dưới mốc điều trị 1 mg/L. Xác nhận dạng thuốc, số liều thực dùng, tiêu chảy và tương tác.',
    adjust: 'Nếu đáy vẫn thấp khi điều trị và đã loại trừ sai sót dùng thuốc, mục C4 nêu phương án ngoài nhãn tăng viên từ 300 lên 400 mg/ngày, tức tăng khoảng 33%. Không chuyển mức này sang hỗn dịch theo cùng số mg.',
    repeat: 'Lấy lại mẫu trước liều khi phác đồ mới ổn định theo quy trình cơ sở. Nếu đang dùng tacrolimus, cần theo dõi cả đáy tacrolimus khi thay đổi azol.',
    ref: 'TDM C4 · ICU 18.1–18.2'
  },
  'itraconazol': {
    title: 'Phòng xét nghiệm báo cả chất chuyển hóa',
    sample: 'Dùng thuốc lúc 08:00 và 20:00. Ngày 7 lấy mẫu lúc 07:50 trước liều sáng. Xác nhận phòng xét nghiệm dùng HPLC và báo riêng hai thành phần.',
    read: 'Itraconazol 0,7 mg/L nằm trong khoảng 0,5–1 mg/L của thuốc mẹ. Hydroxy-itraconazol 1,0 mg/L đưa tổng lên 0,7 + 1,0 = 1,7 mg/L, đạt mức tối thiểu của tổng nêu ở C5 (trên 1–1,5 mg/L). Đây là mốc hiệu quả, không phải ngưỡng độc.',
    adjust: 'Nếu đáp ứng tốt và dung nạp được, chưa có lý do giảm liều chỉ vì tổng 1,7 vượt 1 mg/L. Mốc 1 mg/L ở đây dành cho thuốc mẹ. Nếu phiếu chỉ ghi tổng, cần xác minh phương pháp trước khi chỉnh.',
    repeat: 'Nếu cần xác nhận sau khi đạt trạng thái ổn định, có thể lấy lại đáy khoảng ngày 14, cùng giờ và cùng phương pháp.',
    ref: 'TDM C0 và C5'
  },
  'isavuconazol': {
    title: 'Đáy nằm giữa hai mốc đề xuất khi ECMO',
    sample: 'Sau nạp, người bệnh chạy ECMO dùng liều duy trì mỗi ngày lúc 10:00. Ngày 8 lấy mẫu lúc 09:45 trước liều, ghi cả lần thay màng gần nhất và có lọc máu kèm theo hay không.',
    read: 'Đáy 1,6 mg/L cao hơn 1 mg/L nhưng thấp hơn mốc 2 mg/L mà một số chuyên gia đề xuất. Chưa có một đích thống nhất để kết luận thiếu liều từ kết quả này.',
    adjust: 'Nếu lâm sàng cải thiện, chưa tăng liều chỉ để vượt 2 mg/L. Nếu diễn biến xấu, kiểm tra đủ liều nạp, đường dùng, tương tác và độ nhạy của nấm trước khi hội chẩn đổi phác đồ.',
    repeat: 'Đo lại cùng thời điểm trước liều khi đáp ứng không như dự kiến, thay hệ thống ECMO hoặc đổi phương thức lọc.',
    ref: 'TDM C0 và C6 · ICU 8.3'
  },
  'flucytosin': {
    title: 'Đỉnh cao khi chức năng thận giảm',
    sample: 'Người 60 kg chưa lọc máu, ban đầu uống 25 mg/kg mỗi 6 giờ. Lấy đáy lúc 07:50 trước liều thứ 4 lúc 08:00, sau đó lấy đỉnh lúc 10:00, đúng 2 giờ sau uống.',
    read: 'Đáy 46 mg/L cao hơn khoảng 20–40 mg/L. Đỉnh 108 mg/L vượt mốc cảnh báo 100 mg/L. Cần đánh giá ngay nguy cơ tích lũy, độc tủy và độc gan trước liều tiếp theo.',
    adjust: 'Nếu CrCl đã ổn định ở 30 mL/phút, bảng C7 dùng 25 × 60 = 1.500 mg mỗi 12 giờ thay cho mỗi 6 giờ. Đây là mức tham khảo sau khi xử trí nồng độ cao. Cần quyết định riêng thời điểm dùng lại dựa trên nồng độ và chức năng thận.',
    repeat: 'Kiểm tra lại nồng độ, công thức máu, chức năng gan và thận. Nếu tiếp tục điều trị, theo dõi lại đỉnh 2 giờ sau uống và đáy trước liều theo phác đồ mới.',
    ref: 'TDM C7 · ICU 4.4 có hướng dẫn riêng khi CRRT'
  },
  'echinocandin': {
    title: 'AUC micafungin thấp ở người giảm albumin',
    sample: 'Micafungin được truyền từ 08:00 đến 09:00. Nếu cơ sở có mô hình ước tính AUC, ghi giờ từng mẫu đúng theo mô hình. Một mẫu lúc 07:50 trước liều hôm sau chỉ là mẫu gần đáy.',
    read: 'Giả sử AUC toàn phần thấp hơn 30% so với quần thể tham chiếu và albumin là 20 g/L. Chưa thể suy ra AUC tự do giảm 30% hoặc người bệnh thiếu thuốc.',
    adjust: 'Không tăng liều 30% theo chênh lệch AUC. Đối chiếu chỉ định, loài nấm, MIC, đáp ứng và kiểm soát ổ nhiễm. Mức micafungin 150 mg trong mục 11.3 là phương án ngoài nhãn, chưa có ngưỡng TDM để tự động áp dụng.',
    repeat: 'Đánh giá lại đáp ứng và kết quả vi sinh. Nếu cần ước tính lại AUC, dùng cùng mô hình và lịch lấy mẫu của cơ sở.',
    ref: 'TDM C0 và C8 · ICU 11.3 · Gan 15'
  },
  'amphotericin-b': {
    title: 'Theo dõi độc tính của dạng liposom',
    sample: 'Ví dụ truyền mỗi ngày lúc 09:00. Lúc 07:00 lấy máu kiểm tra creatinin, kali và magnesi để so với trước điều trị. Đây là xét nghiệm an toàn, không phải mẫu đáy amphotericin B.',
    read: 'Creatinin tăng từ 0,9 lên 1,5 mg/dL trong 48 giờ và kali giảm từ 4,0 xuống 3,1 mmol/L. Cần đánh giá ngay tổn thương thận và hạ kali, đồng thời tìm nguyên nhân phối hợp.',
    adjust: 'Rà soát thuốc độc thận, tình trạng dịch và nhu cầu bù điện giải trước lần truyền kế. Hội chẩn về việc tiếp tục hay đổi thuốc nếu độc tính tiến triển. Không suy ra phần trăm giảm liều từ creatinin.',
    repeat: 'Kiểm tra lại điện giải sau xử trí và theo dõi chức năng thận sát theo diễn biến. Không chờ kết quả định lượng amphotericin B để xử trí độc tính.',
    ref: 'TDM C8 · ICU 20.1 · Gan 8, 14.8'
  },
  'phenytoin': {
    title: 'Toàn phần thấp nhưng phần tự do trong đích',
    sample: 'Đang dùng liều duy trì ổn định, liều trước lúc 00:00 và liều kế lúc 08:00. Lấy mẫu lúc 07:50, đo đồng thời phenytoin toàn phần, tự do và albumin.',
    read: 'Albumin 2,0 g/dL, toàn phần 8 mg/L. Với X = 0,2, nồng độ hiệu chỉnh là 8 ÷ (0,2 × 2 + 0,1) = 16 mg/L. Với X = 0,29, kết quả là 11,8 mg/L. Nồng độ tự do đo trực tiếp 1,6 mg/L nằm trong đích 1–2 mg/L.',
    adjust: 'Nếu đã kiểm soát cơn và không có độc tính, giữ liều trong ca này. Không nạp thêm để đưa toàn phần lên 10 mg/L. Thuốc có động học phi tuyến, tăng liều nhỏ cũng có thể làm nồng độ tăng mạnh.',
    repeat: 'Đo lại phần tự do khi thay đổi albumin, chức năng thận, chế độ nuôi ăn hoặc thuốc phối hợp. Với chỉnh liều duy trì thường quy ở người ổn định, mục A4 lưu ý đợi 7–10 ngày trước lần chỉnh tiếp.',
    ref: 'ICU 11.2–11.3, 19.1 và 21 · TDM A4'
  },
  'valproat': {
    title: 'Nồng độ giảm sau khi thêm meropenem',
    sample: 'Dùng valproat lúc 08:00 và 20:00. Lấy đáy lúc 07:50 trước khi bắt đầu meropenem và lặp lại lúc 07:50 hôm sau. Xác nhận không bỏ liều. Nếu albumin thấp, ưu tiên đo cả phần tự do.',
    read: 'Đáy toàn phần giảm từ 75 xuống 25 mg/L trong 24 giờ, tức (75 − 25) ÷ 75 × 100 ≈ 67%. Mức giảm phù hợp với tương tác được mô tả ở mục 19.1.',
    adjust: 'Không nhân ba liều valproat để bù. Hội chẩn ngay để chọn kháng sinh khác nếu phù hợp với vi sinh hoặc thay thuốc chống co giật nếu phải tiếp tục carbapenem.',
    repeat: 'Theo dõi cơn và nồng độ sau khi đổi thuốc. Khi ngừng carbapenem, nồng độ có thể mất 1–2 tuần để hồi phục. Rà soát lại mọi thay đổi liều trong giai đoạn này.',
    ref: 'ICU 11.3, 19.1 và 22 · TDM A5'
  },
  'levetiracetam': {
    title: 'Ước tính liều khi khoảng cách liều giữ nguyên',
    sample: 'Người tăng thanh thải thận đang dùng 1.000 mg mỗi 12 giờ lúc 08:00 và 20:00. Sau 2 ngày dùng đều, lấy đáy lúc 07:50 trước liều sáng và tách huyết thanh sớm.',
    read: 'Đáy đo được 8 mg/L. Giả sử nhóm điều trị chọn 12 mg/L vì trước đây người bệnh kiểm soát cơn tốt ở mức này. Đây là mục tiêu cá thể, chưa có đích chung được thẩm định cho ICU.',
    adjust: 'Nếu thanh thải và khoảng liều không đổi, ước tính 1.000 × 12 ÷ 8 = 1.500 mg mỗi 12 giờ. Đây là mức tối đa theo nhãn ở người lớn có chức năng thận bình thường. Kiểm tra CrCl và tình trạng co giật trước khi áp dụng.',
    repeat: 'Đo lại đáy sau khoảng 2 ngày nếu chế độ mới ổn định. Đánh giá lại sớm khi hết tăng thanh thải, xuất hiện tổn thương thận hoặc đổi chế độ lọc.',
    ref: 'TDM C1 và D · ICU 9.3, 19.1 và 23'
  },
  'lacosamid': {
    title: 'Nồng độ thấp sau khi bắt đầu CVVH',
    sample: 'Người bệnh dùng thuốc lúc 08:00 và 20:00. Trong ca này, cơ sở chọn mẫu lúc 07:50 trước liều sáng để so sánh các lần đo. Mục 4.5 không quy định giờ lấy mẫu riêng cho lacosamid.',
    read: 'Khi CVVH chạy ổn định, nồng độ 4 mg/L thấp hơn khoảng 5–12 mg/L được nêu trong CRRT. Khoảng này dựa trên dữ liệu hạn chế và chưa phải đích đáy áp dụng cho mọi phác đồ.',
    adjust: 'Kiểm tra việc giảm liều do suy thận trước lọc, lượng dịch thải thực nhận và kiểm soát cơn. Nếu vẫn dùng liều đã giảm và thiếu phơi nhiễm được xác nhận, cân nhắc trở về gần liều thận bình thường trong giới hạn của gan và chỉ định.',
    repeat: 'Đo lại cùng thời điểm so với liều sau thay đổi. Đánh giá riêng nếu ngừng CVVH hoặc chuyển sang IHD, tránh dùng liều bổ sung sau IHD cho CVVH.',
    ref: 'ICU 4.4–4.5, 5.4 · Gan 14.9'
  },
  'phenobarbital': {
    title: 'So sánh hai mẫu quanh phiên IHD',
    sample: 'Liều gần nhất lúc 20:00 hôm trước. Phiên IHD từ 08:00 đến 12:00. Lấy mẫu trước phiên lúc 07:50. Nếu cần đánh giá lại, ví dụ lấy lúc 15:00 sau phiên 3 giờ và ghi nhận không có liều xen giữa.',
    read: 'Nồng độ toàn phần giảm từ 24 xuống 18 mg/L, tương ứng (24 − 18) ÷ 24 × 100 = 25%. Chênh lệch nồng độ còn chịu ảnh hưởng của phân bố và thải trừ ngoài máy.',
    adjust: 'Không tự bù 25% liều ngày. Đối chiếu mức từng kiểm soát được cơn, tình trạng an thần và thời lượng lọc thực tế để quyết định có cần bổ sung sau phiên. Mục 5.4 không cho một liều bù cố định.',
    repeat: 'Đo lại trước phiên kế hoặc sau khi thay đổi liều theo quy trình cơ sở. Nếu kèm thay huyết tương, ghi riêng mốc thay và giờ dùng thuốc.',
    ref: 'ICU 5.4, 5.6 và 6.1 · Gan 14.9'
  },
  'carbamazepin': {
    title: 'Đáy giảm ở người có bệnh gan',
    sample: 'Cơ sở chọn so sánh mẫu trước liều 08:00. Hai lần đều lấy lúc 07:50 sau liều 20:00 hôm trước, cùng dạng thuốc và cùng phương pháp đo. Tài liệu gan không quy định một giờ lấy mẫu chung.',
    read: 'Đáy giảm từ 8 xuống 5 mg/L dù liều ghi trên hồ sơ không đổi. Cần kiểm tra liều thực dùng, hấp thu, thời điểm bắt đầu điều trị, tự cảm ứng chuyển hóa và thuốc tương tác. Hai số đo không xác lập một đích điều trị.',
    adjust: 'Không nhân liều với 8 ÷ 5 hay dùng hệ số Child-Pugh. Nếu nghi bệnh gan đang hoạt động, cần đánh giá ngay chỉ định ngừng và phương án thay thế an toàn theo mục 8. Khi dùng kèm tacrolimus, xem lại cả đáy tacrolimus.',
    repeat: 'Đối chiếu lại chức năng gan, kiểm soát cơn và nồng độ cùng thời điểm sau thay đổi phác đồ. Theo dõi tương tác cả khi ngừng carbamazepin.',
    ref: 'Gan 7, 8 và 12.5 · ICU 18.1'
  }
}
