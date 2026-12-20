// Adult ICU teaching notes. The source keys below open the original hepatic
// handbook excerpts. The five Child-Pugh criteria use the app's separate A1 table.
const book = 'Chỉnh liều thuốc ở suy gan · Bảng hệ số và quy tắc';

export const hepaticGuide = [
  {
    id: 'hepatic',
    title: 'Suy gan',
    subtitle: 'Nhận diện tổn thương do thuốc, chọn nhánh xử trí và tính điểm Child-Pugh',
    keywords: 'xơ gan mạn ổn định tổn thương gan do thuốc DILI ALT AST bilirubin INR albumin định luật Hy chống chỉ định thuốc tránh dùng báng bụng cổ trướng bệnh não gan rivaroxaban',
    sections: [
      ['Bắt đầu từ danh sách thuốc', 'Ghi từng thuốc, lý do dùng, đường dùng, ngày bắt đầu và lần đổi liều gần nhất. So sánh thời điểm vàng da hoặc tăng men gan với các mốc này. Nếu nghi thuốc gây tổn thương gan, ưu tiên đánh giá ngay có cần ngừng hoặc thay thuốc.'],
      ['Men gan cho biết điều gì?', 'ALT và AST tăng gợi ý tế bào bị tổn thương. Để đánh giá chức năng gan, xem thêm bilirubin, INR, albumin và diễn biến lâm sàng. Mức tăng ALT không cho biết phải giảm bao nhiêu phần trăm liều.'],
      ['Ví dụ · Tính mức tăng so với giới hạn trên', 'Giả sử xét nghiệm nền bình thường. ALT là 160 U/L, giới hạn trên 40 U/L, nên ALT tăng 160 ÷ 40 = 4 lần. Bilirubin toàn phần 3 mg/dL với giới hạn trên 1,2 mg/dL cho 3 ÷ 1,2 = 2,5 lần.'],
      ['Diễn giải tín hiệu cảnh báo', 'ALT trên 3 lần và bilirubin trên 2 lần giới hạn trên đáp ứng phần tiêu chí số của định luật Hy. Cần đánh giá khẩn, kiểm tra ứ mật và loại trừ nguyên nhân khác trước khi quy cho thuốc. Nếu men gan vốn đã bất thường, xem thêm mức tăng so với nền. Mục 14.5 nêu riêng các ngưỡng dùng trong thử nghiệm.'],
      ['Nhánh A · Xơ gan mạn ổn định', 'Nếu đã xác nhận xơ gan ổn định, dùng Child-Pugh để chọn nhóm tra cứu. Điểm gồm bilirubin toàn phần, albumin, INR, cổ trướng và bệnh não gan. Mỗi mục từ 1 đến 3 điểm. Tổng 5–6 là A, 7–9 là B và 10–15 là C.',{childPugh:true}],
      ['Ví dụ · Cộng đủ năm mục', 'Trong một ca ổn định khác, bilirubin 2,4 mg/dL được 2 điểm, albumin 32 g/L = 3,2 g/dL được 2 điểm và INR 1,5 được 1 điểm. Không cổ trướng và không bệnh não gan, mỗi mục 1 điểm. Tổng 2 + 2 + 1 + 1 + 1 = 7 điểm, thuộc nhóm B.'],
      ['Với 7 điểm, tra gì trước?', 'Đầu tiên tra mục 8 và nhãn thuốc. Ví dụ, tài liệu xếp rivaroxaban vào nhóm tránh dùng ở Child-Pugh B hoặc C. Cần xem phương án chống đông khác phù hợp với chỉ định. Không thể dùng điểm 7 để tính một liều rivaroxaban thấp hơn.'],
      ['Nhánh B · Chức năng gan đang thay đổi', 'Ở suy gan cấp, sốc gan, suy gan cấp trên nền mạn, ứ mật hoặc chỉ tăng men gan, đánh giá theo cơ chế ở mục 14. Không dùng công thức phần trăm theo Child-Pugh. Lọc máu liên tục (CRRT) hoặc hỗ trợ tuần hoàn, hô hấp bằng ECMO cũng nằm ngoài phạm vi công thức.'],
      ['Khi nào mới tra tỷ lệ liều?', 'Chỉ dùng bảng hệ số để định hướng liều duy trì ở người lớn xơ gan ổn định khi không đo được nồng độ thuốc. Khi có thể theo dõi nồng độ (TDM), ưu tiên kết quả lấy đúng lúc cùng đáp ứng và độc tính. Sai số mô hình lớn nhất ở nhóm C.']
    ],
    source: book + ' · Phạm vi, lưu đồ, mục 8, 13.4, 14.1, 14.5 và 15. Chấm điểm theo bảng A1 của tài liệu Chỉnh liều suy gan ICU, bản tổng hợp và thang Child-Pugh ICU mục 6.3. Các ca xét nghiệm là mô phỏng.',
    refs: ['intro','flow','4.4','10','8','13.4','14.1','14.5','15']
  },
  {
    id: 'hepatic-tiers',
    title: 'Ba bậc tra liều trong xơ gan',
    subtitle: 'Từ dữ liệu riêng của thuốc đến ví dụ tính phần liều còn lại',
    keywords: 'Child Pugh A B C bảng liều nhãn CYP fe KF H CrCl AUC thanh thải liều nạp sirolimus isavuconazol theophylin thuốc khoảng điều trị hẹp',
    sections: [
      ['Chọn một bậc cho mỗi thuốc', 'Xác nhận xơ gan mạn ổn định, nhóm Child-Pugh, chỉ định, đường dùng và liều duy trì tham chiếu. Sau khi loại trừ chống chỉ định, bắt đầu ở bậc 1. Chỉ chuyển sang bậc sau khi thiếu dữ liệu ở bậc trước. Không nhân liên tiếp các tỷ lệ.'],
      ['Bậc 1 · Ưu tiên nhãn và số đo riêng', 'Tra hướng dẫn của chính thuốc ở đúng đường dùng. Mục 4 có số liệu theo nhóm Child-Pugh, mục 5 là số liệu gộp và mục 6 dành cho thuốc tim mạch, vận mạch tĩnh mạch. Nếu nhãn có liều cụ thể, ưu tiên nhãn.'],
      ['Cách đọc AUC và thanh thải', 'Diện tích dưới đường cong nồng độ theo thời gian (AUC) phản ánh phơi nhiễm. Với dược động học tuyến tính, so cùng liều và đường dùng ở người khỏe. Nếu AUC tăng R lần thì phần liều duy trì ước tính là 100 ÷ R (%). Nếu độ thanh thải (CL) còn r lần thì phần còn lại là 100 × r (%). Chọn một cách tính.'],
      ['Giới hạn của phép tính', 'Mục 2 dùng AUC tăng từ 2 lần làm mốc cân nhắc giảm liều. Thuốc có khoảng điều trị hẹp cần xem xét cả mức tăng nhỏ hơn. Không suy ra tăng liều khi AUC toàn phần giảm, đặc biệt nếu phần thuốc tự do chưa được đo. Không chỉnh theo tỷ lệ đơn giản với phenytoin hoặc voriconazol.'],
      ['Ví dụ · Còn 44% nghĩa là gì?', 'Ca theophylin ở nhóm C có CL còn 0,44 lần so với người khỏe. Tính 100 × 0,44 = 44% liều duy trì thường dùng. Mức giảm tương ứng là 100 − 44 = 56%. Nếu có TDM, đối chiếu nồng độ trước khi chỉnh. Không áp tỷ lệ này cho liều nạp.'],
      ['Ví dụ · Khi nhãn khác mô hình', 'Với sirolimus ở nhóm B, AUC tăng 1,94 lần nên phép tính cho 100 ÷ 1,94 ≈ 51,5%. Nhãn trích ở mục 10 giảm một phần ba liều duy trì, tức còn khoảng 67%, và giữ liều nạp. Ưu tiên nhãn và theo dõi nồng độ.'],
      ['Bậc 2 · Tách phần thận và gan', 'Khi chưa có số đo riêng và thuốc có chiết xuất ở gan thấp, gọi fe là tỷ phần thuốc thải nguyên dạng qua thận, từ 0 đến 1. Tính hệ số thận KF = CrCl (mL/phút) ÷ 100, tối đa 1. CrCl là thanh thải creatinin, có thể bị ước tính quá cao ở xơ gan.'],
      ['Tìm hệ số gan H', 'H biểu thị phần thanh thải gan còn lại. Tra đúng cột Child-Pugh và hàng enzym chuyển hóa ở mục 3. Nếu thuốc qua nhiều enzym, nhân tỷ trọng mỗi đường trong phần qua gan với H tương ứng rồi cộng lại. Không tự gán hệ số cho thuốc thải qua mật.'],
      ['Công thức bậc 2', 'Phần liều duy trì còn lại (%) = [fe × KF + (1 − fe) × H] × 100.\nHạng đầu là đóng góp của thận, hạng sau là đóng góp của gan. Liều mô phỏng = liều duy trì tham chiếu × phần trăm còn lại ÷ 100.'],
      ['Ví dụ · Thuốc qua CYP3A4', 'Ca 4 ở mục 10 có fe = 0,30 và CrCl 50 mL/phút. Tính KF = 50 ÷ 100 = 0,50. Tra CYP3A4 ở nhóm B được H = 0,25. Phần thận còn 0,30 × 0,50 = 0,15. Phần gan còn 0,70 × 0,25 = 0,175.'],
      ['Đọc kết quả của ca 4', 'Cộng hai phần rồi đổi ra phần trăm được (0,15 + 0,175) × 100 = 32,5%. Mục 10 làm tròn thành khoảng một phần ba liều duy trì. Ví dụ nếu liều tham chiếu giả định là 200 mg/ngày, phép tính cho 200 × 0,325 = 65 mg/ngày. Các bậc làm tròn chưa được thẩm định. Cần rà soát dạng bào chế, tương tác và khả năng theo dõi.'],
      ['Bậc 3 · Khi vẫn thiếu dữ liệu', 'Bậc dự phòng chỉ dành cho thuốc có khoảng điều trị hẹp khi hai bậc trước đều thiếu dữ liệu. Mục 2 nêu mức còn 50% ở nhóm A và khoảng 30% ở nhóm B. Nhóm C chưa có quy tắc chung. Mức giảm nêu ở mục 13.1 chỉ dựa trên kinh nghiệm.']
    ],
    source: book + ' · Mục 1–6, 10, 13.1 và 15. Ví dụ theo các ca 2–4 ở mục 10. Liều tham chiếu 200 mg/ngày cho thuốc giả định qua CYP3A4 được thêm để tập tính.',
    refs: ['1','2','3','4.1','4.2','4.3','4.4','5','6','7','10','13.1','15']
  },
  {
    id: 'hepatic-extraction',
    title: 'Chiết xuất ở gan và đường dùng',
    subtitle: 'Tính phần thuốc qua gan và phân biệt liều uống với liều tĩnh mạch',
    keywords: 'hệ số E H sinh khả dụng F0 shunt cửa chủ chuyển hóa lần đầu chiết xuất thấp trung gian cao protein tự do B P CYP verapamil tacrolimus propranolol',
    sections: [
      ['Một lần máu qua gan', 'Hệ số chiết xuất E là phần thuốc gan loại bỏ trong một lần máu đi qua. CL gan = lưu lượng máu gan (Q) × E. Ví dụ Q = 90 L/giờ và E = 0,8 thì CL gan = 90 × 0,8 = 72 L/giờ. Đây mới là phần thanh thải ở gan.'],
      ['Dùng E để phân nhóm', 'Mục 12 xếp E dưới 0,3 là thấp, từ 0,3 đến 0,7 là trung gian và trên 0,7 là cao. E cao thường có nghĩa thanh thải nhạy với thay đổi lưu lượng máu gan. Phần lớn E được suy ra gián tiếp. Khi sát ranh giới, ưu tiên dữ liệu riêng của thuốc.'],
      ['Đường uống và chuyển hóa lần đầu', 'Thuốc uống đi từ ruột về gan trước khi vào tuần hoàn chung. Nếu gan loại phần lớn thuốc và một phần máu cửa đi tắt qua gan, tỷ lệ thuốc vào tuần hoàn (sinh khả dụng F) có thể tăng đáng kể ngay từ liều đầu.'],
      ['Ví dụ · Một nửa dòng máu đi tắt', 'Giả sử hấp thu hoàn toàn, không mất thuốc ở ruột và E = 0,8. Nếu toàn bộ máu đi qua gan, F = 1 − 0,8 = 0,2. Khi 50% máu đi tắt, phần đi tắt đóng góp 0,5 và phần qua gan đóng góp 0,5 × 0,2 = 0,1.'],
      ['Diễn giải thay đổi sinh khả dụng', 'Cộng hai phần được F ≈ 0,5 + 0,1 = 0,6, gấp 0,6 ÷ 0,2 = 3 lần. Mô hình đơn giản này giải thích vì sao cần xem cả liều đầu và duy trì đường uống ở thuốc E cao. Không dùng phép tính này để tự chia ba liều.'],
      ['Nếu truyền tĩnh mạch', 'Thuốc vào thẳng tuần hoàn nên tránh chuyển hóa lần đầu. Khi xơ gan ổn định và không có hướng dẫn riêng, tài liệu thường giữ liều đầu tĩnh mạch của thuốc E cao rồi xem xét giảm liều lặp lại theo thanh thải. Cần kiểm tra thêm độ nhạy với tác dụng thuốc.'],
      ['Nếu E thấp hoặc trung gian', 'Với E thấp, thường giữ liều đầu và tính phần duy trì theo đường chuyển hóa. Với E trung gian, mục 13.1 chọn liều đầu ở đầu thấp của khoảng thông thường rồi đánh giá liều duy trì như nhóm E cao.'],
      ['Ví dụ · Hai đường dùng verapamil', 'Theo ca 5 ở mục 10, CL tĩnh mạch còn 0,49 lần, cho 100 × 0,49 = 49% liều lặp lại. CL biểu kiến đường uống còn 0,20 lần, cho 100 × 0,20 = 20%. Đây là số liệu gộp ở xơ gan. Nhãn đường uống trích dẫn cho suy gan nặng nêu khoảng 30%. Ưu tiên nhãn và theo dõi khoảng PR trên điện tim.'],
      ['Tránh tính sinh khả dụng hai lần', 'Trong ca propranolol, F₀ ở người khỏe là 0,27. Từ AUC tĩnh mạch tăng 1,8 lần, mô hình ước tính phần liều uống là 0,27 × 100 ÷ 1,8 = 15%. Nếu đã có AUC uống tăng 6 lần, dùng trực tiếp 100 ÷ 6 ≈ 16,7%, không nhân F₀ nữa.'],
      ['Khi số đo dễ gây nhầm', 'F thấp có thể do mất thuốc ở ruột. Ví dụ, tacrolimus có F thấp dù E thấp. Ưu tiên E đã hiệu chỉnh theo máu toàn phần ở mục 12.8 khi có. Với thuốc E thấp và gắn protein trên 90% như phenytoin, cần xem nồng độ tự do nếu albumin giảm.']
    ],
    source: book + ' · Lưu đồ, mục 4.3, 5–6, 10, 12, 12.7–12.8, 13.1 và 13.3. Ví dụ dòng máu đi tắt là mô hình chưa thẩm định ở mục 13.3.',
    refs: ['12','4.3','12.3','13.4','12.7','12.8','13.1','13.3','10']
  },
  {
    id: 'hepatic-acute',
    title: 'Suy gan cấp, sốc gan và ứ mật',
    subtitle: 'Đọc xu hướng xét nghiệm và chọn thông số theo dõi khi chức năng gan biến động',
    keywords: 'nhánh B suy gan cấp trên nền mạn ACLF ALF tắc mật viêm gan thiếu máu gan CYP3A4 bilirubin INR albumin CRP midazolam hạ thân nhiệt MARS CRRT caspofungin',
    sections: [
      ['Xem lại hai thời điểm', 'Đặt kết quả trước biến cố cạnh kết quả hiện tại. Ghi thời điểm tụt huyết áp, thay thuốc hoặc bắt đầu lọc. Xem ALT, AST, bilirubin, INR và albumin cùng diễn biến tưới máu và ý thức. Không có một xét nghiệm nào quy đổi trực tiếp thành phần trăm liều trong suy gan cấp.'],
      ['Ví dụ · ALT tăng đơn độc', 'Giả sử giới hạn trên ALT là 40 U/L. Hôm qua ALT 80 U/L tương đương 80 ÷ 40 = 2 lần. Hôm nay ALT 160 U/L tương đương 160 ÷ 40 = 4 lần. So với hôm qua, ALT tăng 160 ÷ 80 = 2 lần.'],
      ['Quyết định sau khi so sánh', 'Nếu bilirubin, INR và albumin vẫn bình thường, không giảm một nửa liều chỉ vì ALT tăng gấp đôi. Cần tìm nguyên nhân, rà soát thuốc nghi gây tổn thương gan và các ngưỡng ngừng thuốc riêng, rồi đánh giá lại theo diễn biến.'],
      ['Suy gan cấp', 'Khi mất tế bào gan chức năng, thuốc chuyển hóa ở gan có nguy cơ tích lũy. Nếu có lựa chọn phù hợp với chỉ định, ưu tiên thuốc ít phụ thuộc gan. Đo nồng độ khi có thể và theo dõi đáp ứng, độc tính ngay cả khi chưa có kết quả.'],
      ['Sốc gan do thiếu máu', 'Khi tưới máu gan giảm, thuốc phụ thuộc lưu lượng máu như lidocain hoặc verapamil có thể thải chậm. Cần xem lại liều duy trì cùng huyết động. Bilirubin và INR có thể tăng sau đỉnh men gan, nên không kết luận gan đã hồi phục chỉ vì AST bắt đầu giảm.'],
      ['Suy gan cấp trên nền mạn', 'Số liệu xơ gan chỉ cung cấp điểm tham khảo ban đầu. Viêm hệ thống có thể làm giảm thêm hoạt tính enzym CYP3A4, khiến midazolam thải chậm. Không dùng mức tăng CRP như một hệ số giảm tốc độ truyền.'],
      ['Ứ mật hoặc tắc mật', 'Tìm thuốc thải nguyên dạng qua mật như rocuronium, vecuronium và tigecyclin. Tác dụng có thể kéo dài. Bilirubin tăng còn có thể đẩy thuốc khỏi albumin nên cần đối chiếu nồng độ với tác dụng và độc tính.'],
      ['Khi có kỹ thuật ngoài cơ thể', 'Lọc máu liên tục có thể loại thêm thuốc. Thay huyết tương ảnh hưởng rõ hơn đến thuốc gắn protein nhiều và có thể tích phân bố nhỏ. Ghi giờ bắt đầu, dừng và thay màng cạnh giờ truyền thuốc và lấy máu.'],
      ['Ví dụ · Đọc đúng kết quả mô phỏng caspofungin', 'Ở MIC 0,125 mg/L, mục 14.3 nêu tỷ lệ đạt đích 14% với 35 mg/ngày và 47% với 50 mg/ngày. Chênh lệch là 47 − 14 = 33 điểm phần trăm. Đây là xác suất đạt đích của mô hình, không cho biết một người cụ thể cần tăng liều bao nhiêu.'],
      ['Khi nhãn và dữ liệu ICU khác nhau', 'Ở người bệnh nặng, Child-Pugh không dự báo tốt thanh thải caspofungin. Tự động giảm liều có thể gây thiếu phơi nhiễm. Cách giữ đủ liều ở ICU trong mục 14.3 là ngoài nhãn với nhóm B. Đối chiếu bệnh cảnh, chỉ định và phác đồ của cơ sở.']
    ],
    source: book + ' · Mục 14.1–14.5, 14.8 và 15. Ca ALT là ví dụ mô phỏng. Số liệu caspofungin theo bảng ở mục 14.3.',
    refs: ['14.1','14.2','14.3','14.4','14.5','14.8']
  },
  {
    id: 'hepatic-infection',
    title: 'Kháng sinh và kháng nấm khi suy gan',
    subtitle: 'Tách liều nạp và duy trì, tính thử với vancomycin và voriconazol',
    keywords: 'nhiễm khuẩn meropenem piperacilin tazobactam beta lactam vancomycin colistin linezolid tigecyclin daptomycin voriconazol azol fluconazol caspofungin CRRT TDM',
    sections: [
      ['Xác định đường thải chính', 'Với meropenem, piperacilin–tazobactam, vancomycin và colistin, mục 14.7 không áp hệ số Child-Pugh. Hãy xem chức năng thận thực, tình trạng phù hoặc cổ trướng và kỹ thuật ngoài cơ thể. Dữ liệu riêng ở suy gan cấp còn rất ít.'],
      ['Kiểm tra độ tin cậy của creatinin', 'Ở xơ gan, khối cơ thấp có thể khiến mức lọc suy ra từ creatinin cao hơn thực. Nếu liều phụ thuộc thận, cân nhắc đo thanh thải creatinin niệu hoặc dùng công thức có cystatin C. Chưa có phương trình ước tính được thẩm định riêng cho suy gan cấp hoặc cấp trên nền mạn.'],
      ['Tách liều nạp và duy trì', 'Liều nạp giúp đạt nồng độ ban đầu và phụ thuộc thể tích phân bố. Phù và cổ trướng có thể làm thể tích này tăng ở thuốc thân nước. Liều duy trì bù lượng thuốc bị thải, vì vậy cần xem lại khi chức năng thận thay đổi hoặc máy lọc bắt đầu hay ngừng chạy.'],
      ['Ví dụ · Liều nạp vancomycin', 'Ca mô phỏng nhiễm MRSA nặng, cân nặng thực 70 kg, không có cổ trướng đáng kể. Mục 14.7 nêu 20–25 mg/kg. Tính hai đầu khoảng được 20 × 70 = 1.400 mg và 25 × 70 = 1.750 mg. Cả hai dưới trần 3.000 mg. Đây là khoảng cho một liều nạp, không cộng hai đầu khoảng.'],
      ['Đánh giá liều tiếp theo', 'Với MIC 1 mg/L, giả sử mô hình Bayes từ nồng độ sau liều đầu cho AUC₂₄ dự kiến 660 mg·giờ/L. Kết quả vượt giới hạn trên 600 của khoảng 400–600. Kiểm tra giờ truyền, mẫu và chức năng thận, xem lại liều duy trì hoặc khoảng liều. Không dùng mức nạp làm liều lặp lại.'],
      ['Khi phải đo lại vancomycin', 'Sau chọc tháo nhiều dịch cổ trướng, truyền albumin, đổi thông số CRRT hoặc thay huyết tương, cần đánh giá lại nồng độ. Tính liều nạp theo cân nặng gồm cả dịch cổ trướng là ngoại suy chưa có nghiên cứu so sánh.'],
      ['Beta-lactam và thay đổi ý thức', 'Theo dõi creatinin, nước tiểu và tri giác hằng ngày. Nếu xuất hiện co giật hoặc giảm tri giác, nhất là kèm suy thận, cần đánh giá ngay khả năng tích lũy thuốc cùng các nguyên nhân khác như bệnh não gan. Ưu tiên đo nồng độ khi có thể.'],
      ['Khi đổi kháng sinh', 'Linezolid và tigecyclin có thể tích lũy ở suy gan nặng. Daptomycin, ceftazidim–avibactam và cefiderocol phụ thuộc nhiều vào thận và CRRT. Vị trí nhiễm khuẩn vẫn giới hạn lựa chọn, chẳng hạn daptomycin không dùng điều trị viêm phổi.'],
      ['Ví dụ · Voriconazol ở xơ gan ổn định', 'Trong một ca riêng, người lớn Child-Pugh B có liều duy trì đường uống tham chiếu 200 mg mỗi 12 giờ. Theo nhãn trích ở mục 14.8, giữ liều nạp và dùng một nửa liều duy trì. Tính 200 × 0,5 = 100 mg mỗi 12 giờ. Không áp cách này cho Child-Pugh C hoặc suy gan cấp.'],
      ['Đọc đáy sau chỉnh liều', 'Nếu giờ uống là 08:00, ví dụ lấy mẫu lúc 07:45 ngày thứ 5 trước liều sáng. Mục 14.8 nêu khoảng đáy thông thường 1–5,5 mg/L. Đích phụ thuộc chỉ định và quần thể. Đo lại 4 ngày sau đổi liều. Không nhân theo tỷ lệ đích trên nồng độ đo vì động học phi tuyến.'],
      ['Cảnh báo khi dùng thuốc kháng nấm', 'Nếu xuất hiện ảo giác, rối loạn thị giác hoặc giảm ý thức trong 2–4 ngày đầu dùng voriconazol, đánh giá ngay độc tính. Với fluconazol, xem lại thận và CRRT. Với micafungin hoặc anidulafungin, không tăng liều chỉ vì AUC toàn phần thấp.']
    ],
    source: book + ' · Mục 2, 9, 13.1, 14.7–14.8 và 15. Liều uống tham chiếu và thời điểm lấy đáy voriconazol theo Chỉnh liều và TDM tại ICU, mục C2. Hai ca tính liều là mô phỏng.',
    refs: ['9','13.1','14.7','14.8','15']
  },
  {
    id: 'hepatic-monitoring',
    title: 'An thần, chống co giật và chống đông ở bệnh gan',
    subtitle: 'Theo dõi đáp ứng, tính CL levetiracetam và phát hiện nguy cơ tích lũy citrat',
    keywords: 'suy gan xơ gan an thần giảm đau RASS propofol dexmedetomidin fentanyl midazolam benzodiazepin levetiracetam hạ thân nhiệt INR aPTT anti Xa heparin enoxaparin argatroban citrat calci CRRT',
    sections: [
      ['Đặt mục tiêu an thần trước', 'Xơ gan có thể làm tăng nhạy cảm với thuốc an thần và opioid. Ghi mục tiêu theo thang đánh giá kích động và an thần Richmond (RASS), đo lại sau chỉnh tốc độ và đánh giá đau riêng. Benzodiazepin truyền kéo dài có thể làm nặng bệnh não gan và gây khó khăn khi khám thần kinh.'],
      ['Một liều đơn khác với truyền kéo dài', 'Xem lại tốc độ dexmedetomidin hoặc fentanyl khi thanh thải qua gan giảm. Với propofol, tài liệu không đưa ra hệ số theo gan. Theo dõi đáp ứng, huyết áp và độc tính, đặc biệt khi truyền kéo dài trong sốc.'],
      ['Khi làm lạnh hoặc làm ấm', 'Ở nhiệt độ thấp, một số thuốc an thần và giảm đau thải chậm hơn. Khi làm ấm, nồng độ propofol có thể giảm sớm trong khi thanh thải fentanyl chưa phục hồi ngay. Các hệ số hạ thân nhiệt chưa được thẩm định riêng ở suy gan.'],
      ['Chống co giật khi đang lọc máu', 'Levetiracetam ít phụ thuộc gan nhưng bị CRRT loại nhiều. Phân biệt liều nạp điều trị trạng thái động kinh và liều duy trì theo thận và máy lọc. Chọn thuốc điều trị cơn không đồng nghĩa với chỉ định dự phòng thường quy ở suy gan cấp.'],
      ['Ví dụ · Tính phần qua máy', 'Ca mục 14.9 có người lớn 70 kg, vô niệu, máy chạy đủ ngày, không bù trước màng. Dịch thải 25 mL/kg/giờ tương ứng 25 × 70 = 1.750 mL/giờ = 1,75 L/giờ. Với hệ số sàng 0,89, CL qua lọc ≈ 0,89 × 1,75 = 1,5575 L/giờ.'],
      ['Cộng các đường thải levetiracetam', 'Mô hình giả định CL ngoài thận 1,476 L/giờ. Phần thận bằng 0 do vô niệu. CL toàn phần ≈ 1,476 + 0 + 1,5575 = 3,0335 L/giờ. So với mốc 4,03 L/giờ ở người khỏe 70 kg, tỷ lệ còn lại là 3,0335 ÷ 4,03 × 100 ≈ 75%.'],
      ['Đọc kết quả trước khi dùng', 'Với liều duy trì tham chiếu 1.000 mg mỗi 12 giờ, ca mẫu cho khoảng 1.000 × 0,75 = 750 mg mỗi 12 giờ. Đây là mô phỏng ngoài nhãn. Nếu CL ngoài thận giảm, bù trước màng hoặc máy ngừng, kết quả sẽ khác. Đánh giá lại cơn, chức năng thận và nồng độ nếu có.'],
      ['INR cao vẫn có thể đi kèm huyết khối', 'Gan giảm tổng hợp cả yếu tố đông máu lẫn protein chống đông tự nhiên. Không dùng riêng INR để dự báo chảy máu hoặc quyết định dự phòng huyết khối. Bằng chứng dự phòng ở suy gan cấp còn hạn chế hơn ở xơ gan nằm viện.'],
      ['Heparin và enoxaparin', 'Chưa có thuật toán liều theo Child-Pugh được thẩm định cho hai thuốc này. Khi truyền heparin, aPTT nền có thể đã kéo dài còn anti-Xa có thể thấp giả do thiếu antithrombin. Không tăng liều chỉ để đưa anti-Xa vào đích. Đối chiếu xét nghiệm và diễn biến chảy máu, huyết khối.'],
      ['Ví dụ · Kiểm tra citrat trong CRRT', 'Dùng calci toàn phần chưa hiệu chỉnh albumin và calci ion hệ thống lấy từ máu người bệnh, tránh mẫu sau màng. Nếu calci toàn phần là 10,4 mg/dL, đổi sang mmol/L bằng 10,4 × 0,25 = 2,60. Với calci ion 0,95 mmol/L, tỷ số là 2,60 ÷ 0,95 ≈ 2,74.'],
      ['Khi tỷ số calci từ 2,5 trở lên', 'Kết quả 2,74 vượt mốc cảnh báo. Kiểm tra ngay nhu cầu bù calci, lactat và tình trạng toan kiềm. Nếu calci ion giảm dù tăng bù và kèm toan chuyển hóa, cần đánh giá tích lũy citrat và xem lại đơn lọc. Một tỷ số đơn độc chưa xác nhận chẩn đoán.'],
      ['Mốc theo dõi ở người nguy cơ cao', 'Mục 14.10 gợi ý theo dõi calci ion hệ thống và khí máu mỗi 2 giờ trong 12–24 giờ đầu, sau đó mỗi 4 giờ nếu ổn định. Đối chiếu quy trình tại cơ sở và theo dõi cả calci toàn phần để tính lại tỷ số.']
    ],
    source: book + ' · Mục 2, 13.4, 14.4, 14.9–14.10 và 15. Ca levetiracetam dựa trên giả định ở mục 14.9. Phép đổi calci minh họa cách dùng cùng đơn vị theo mục 14.10.',
    refs: ['13.4','14.4','14.9','14.10','15']
  }
];
