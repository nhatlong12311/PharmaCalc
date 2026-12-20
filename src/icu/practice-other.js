// Each branch describes a teaching case. Concentration and effect measurements
// are kept separate, particularly for anticoagulants and extracorporeal therapy.
export default {
  digoxin:{
    rows:[
      ['Thời điểm','Đáy trước liều, hoặc ít nhất 6 giờ sau dùng. Ghi đường dùng và giờ lấy.'],
      ['Suy tim','Từ 0,5 đến dưới 0,9 ng/mL theo kết luận ICU 21. Kiểm tra nhịp, kali, magnesi và thận.'],
      ['Rung nhĩ','Đánh giá kiểm soát tần số và độc tính. Không lấy đích suy tim làm đích hiệu quả trong rung nhĩ.']
    ],
    steps:[
      ['Kiểm tra giờ','Từ 08:00 hôm trước đến 07:50 hôm sau là 23 giờ 50 phút. Đây là mẫu sát liều kế.'],
      ['Đối chiếu đúng chỉ định','1,0 ng/mL cao hơn mốc 0,9 ng/mL là 0,1 ng/mL. Mức chênh này không cho biết trực tiếp cần giảm bao nhiêu mg.'],
      ['So hai lịch','0,125 mg = 125 microgam. Uống mỗi 24 giờ cho 250 microgam trong 48 giờ. Nếu giãn thành mỗi 48 giờ, tổng còn 125 microgam trong cùng thời gian.']
    ],
    result:'Nếu người cao tuổi suy thận còn chỉ định, đã loại trừ độc tính và đội điều trị chọn giãn liều theo ICU 15.3, lịch minh họa là uống 0,125 mg lúc 08:00 ngày 1, 3, 5…',
    ref:'ICU 15.3, 17.3, 21 và TDM A3 về thời điểm lấy mẫu.',
    alt:{title:'Mẫu sau uống 2 giờ',steps:[
      ['Kiểm tra khoảng cách','Uống 08:00, lấy lúc 10:00. Mới 2 giờ, chưa qua mốc 6 giờ.'],
      ['Chọn lại mốc','08:00 cộng 6 giờ là 14:00. Để so sánh hai đáy, hẹn sát trước lần dùng kế tiếp.']
    ],result:'Không dùng mẫu lúc 10:00 để quyết định giãn liều. Nếu nghi độc tính, cần đánh giá ngay cả khi mẫu còn sớm.',monitor:'Ghi ECG, điện giải và chức năng thận cùng kết quả đo lại.'}
  },
  enoxaparin:{
    rows:[
      ['Dự phòng ở ca bỏng','Theo quy trình ngoài nhãn ở ca bỏng 18–65 tuổi, trên 50 kg, CrCl trên 60 mL/phút, tiêm mỗi 12 giờ, đích đỉnh anti-Xa 0,2–0,4 IU/mL.'],
      ['Giờ lấy','4 giờ sau liều thứ ba ở mức liều đang đánh giá. Không so đáy với đích đỉnh.'],
      ['Giới hạn','Kiểm tra chảy máu, tiểu cầu, thủ thuật và CrCl. Không áp bậc của ca cho điều trị huyết khối.']
    ],
    steps:[
      ['Đếm liều','Ngày 1 tiêm 08:00 và 20:00. Liều 3 là 08:00 ngày 2. Mẫu lúc 12:00 cách liều 4 giờ.'],
      ['So với cận dưới','0,2 − 0,15 = 0,05 IU/mL. Khoảng thiếu này chỉ giúp xác định bậc thấp.'],
      ['Tính theo bước của quy trình bỏng','40 + 10 = 50 mg mỗi lần. Hai lần trong 24 giờ cho 50 × 2 = 100 mg/ngày.']
    ],
    result:'Trong ca đã kiểm tra an toàn, phương án mô phỏng là 50 mg tiêm dưới da mỗi 12 giờ. Bước 10 mg phụ thuộc quy trình bỏng.',
    ref:'ICU 12.3 và 23. Đối chiếu TDM A1 theo chỉ định, tránh nội suy giữa các bậc.',
    alt:{title:'Đỉnh 0,30 IU/mL',steps:[
      ['Kiểm tra mẫu','Cùng ca và lịch lấy đúng, trước khi thay đổi liều, giả sử đỉnh là 0,30 IU/mL.'],
      ['Chọn nhánh','0,2 ≤ 0,30 ≤ 0,4. Lịch cũ cung cấp 40 × 2 = 80 mg/ngày.']
    ],result:'Nếu vẫn đủ điều kiện dự phòng và không có dấu hiệu chảy máu, trong ca này giữ 40 mg dưới da mỗi 12 giờ.',monitor:'Xem xét đo lại theo quy trình khi thay đổi chức năng thận, tình trạng dịch hoặc liều.'}
  },
  heparin:{
    rows:[
      ['Điều trị huyết khối tĩnh mạch','Đích anti-Xa 0,3–0,7 IU/mL trong quy trình A2. Dùng đúng cột xét nghiệm.'],
      ['Pha truyền trong ca','25.000 đơn vị trong thể tích cuối 250 mL, tức 100 đơn vị/mL. Xác minh lại túi trước khi đổi tốc độ.'],
      ['Giá trị biên','Hai hàng A2 cùng chứa 0,1 IU/mL. Nếu gặp đúng mốc này, xác minh với đơn vị thay vì tự chọn bậc.']
    ],
    steps:[
      ['Tốc độ cũ','18 đơn vị/kg/giờ × 70 kg = 1.260 đơn vị/giờ. Chia 100 đơn vị/mL được 12,6 mL/giờ.'],
      ['Chọn bậc bằng anti-Xa','0,85 thuộc bậc 0,71–1,0. Sau khi loại trừ chảy máu và sai mẫu, quy trình A2 tạm ngừng 1 giờ. Giả sử đã có kết quả và ngừng truyền lúc 14:00, mốc xét truyền lại là 15:00. Tính từ giờ ngừng thực tế.'],
      ['Đổi tốc độ','Giảm 2 × 70 = 140 đơn vị/giờ. Còn 1.260 − 140 = 1.120 đơn vị/giờ. Đổi sang bơm bằng cách chia cho 100.']
    ],
    result:'Nếu đủ điều kiện truyền lại theo A2, lúc 15:00 đặt tốc độ tĩnh mạch 11,2 mL/giờ với chính nồng độ trên.',
    ref:'TDM A2, cột anti-Xa. Không ghép hai cách chỉnh theo aPTT và anti-Xa.',
    alt:{title:'Anti-Xa 0,50 IU/mL',steps:[
      ['Xếp bậc','Ở mẫu 14:00, 0,50 nằm trong khoảng 0,3–0,7 IU/mL.'],
      ['Kiểm tra bơm','18 × 70 ÷ 100 = 12,6 mL/giờ nếu túi vẫn chứa 100 đơn vị/mL.']
    ],result:'Nếu không có chảy máu hay chỉ định ngừng khác, giữ 1.260 đơn vị/giờ trong ca này.',monitor:'Nếu đây là lần đầu đạt đích, kiểm tra sau 6 giờ lúc 20:00. Nếu hai lần liên tiếp đạt đích và ổn định, theo dõi hằng ngày theo A2.'}
  },
  warfarin:{
    rows:[
      ['INR','Chỉ số tác dụng chống đông. Xác minh chỉ định và đích riêng của người bệnh.'],
      ['Trước TPE','Ghi liều gần nhất, thời điểm lấy mẫu, INR nền và loại dịch sẽ thay.'],
      ['Sau TPE','Huyết tương bổ sung yếu tố đông máu. Albumin không bổ sung các yếu tố đó. Biến đổi INR có thể do thủ thuật.']
    ],
    steps:[
      ['Đặt mốc','Mẫu 07:30 trước phiên 30 phút. Mẫu 10:05 chỉ sau kết thúc 5 phút.'],
      ['Tính mức thay đổi','INR giảm 2,5 − 1,7 = 0,8. Tỷ lệ giảm 0,8 ÷ 2,5 × 100 = 32%.'],
      ['Xem lại dịch thay','Huyết tương đưa thêm yếu tố đông máu. INR giảm 32% không có nghĩa là mất 32% liều warfarin.']
    ],
    result:'Chưa có căn cứ cho liều bù sau phiên. Cần đánh giá lại trước liều uống lúc 18:00 theo chỉ định, INR và nguy cơ huyết khối, chảy máu.',
    ref:'ICU 6.3 và 17.3, Gan 14.10. Không có công thức quy đổi mức giảm INR sau thay huyết tương thành mg warfarin.',
    alt:{title:'Dịch thay là albumin',steps:[
      ['Đổi bối cảnh','Ví dụ giả định INR 2,5 trước phiên và 3,1 sau phiên. Chênh lệch 3,1 − 2,5 = 0,6.'],
      ['Đọc theo thủ thuật','Mất yếu tố đông máu khi thay bằng albumin có thể làm tăng INR. So với triệu chứng, xét nghiệm và lịch thay tiếp theo.']
    ],result:'Không thể quy đổi chênh lệch 0,6 thành một mức giảm liều uống. Đánh giá chảy máu ngay và báo nhóm chống đông.',monitor:'Lấy lại INR theo quy trình sau phiên trước khi chốt kế hoạch, khẩn trương hơn khi có chảy máu.'}
  },
  argatroban:{
    rows:[
      ['HIT kèm suy gan','aPTT đích 1,5–3 lần nền và không quá 100 giây.'],
      ['Khởi đầu theo nhãn','Child-Pugh B/C, 0,5 microgam/kg/phút. Theo Gan 14.10, ASH khuyên tránh hoặc giảm liều ở nhóm B/C. Nhu cầu trong suy đa tạng có thể thấp hơn nhiều.'],
      ['Đo lại','Sau 2 giờ khi bắt đầu hay chỉnh tốc độ. Thận trọng vì tích lũy có thể xuất hiện muộn.']
    ],
    steps:[
      ['Xác định khoảng','36 × 1,5 = 54 giây. 36 × 3 = 108 giây. Chọn cận trên thấp hơn giữa 108 và 100.'],
      ['So theo hai tiêu chí','104 ÷ 36 ≈ 2,89 lần nền, nhưng 104 − 100 = 4 giây vượt giới hạn tuyệt đối.'],
      ['Loại trừ sai mẫu','Kiểm tra vị trí lấy máu, tốc độ thực truyền và dấu hiệu xuất huyết. Không dựa vào INR để tính tốc độ mới.']
    ],
    result:'aPTT vượt đích 54–100 giây. Cần đánh giá ngay việc ngừng tạm thời hoặc giảm truyền theo quy trình, không suy liều mới từ tỷ lệ 100/104.',
    ref:'Gan 4.3 và 14.10, bảng M. Hai ca minh họa hai thời điểm quyết định khác nhau.',
    alt:{title:'Tính lúc bắt đầu',steps:[
      ['Đặt giả định','Ca khác, HIT, 60 kg, Child-Pugh B ổn định. Giả sử nhóm điều trị chọn mức khởi đầu theo nhãn, không tiêm nhanh.'],
      ['Đổi đơn vị','0,5 microgam/kg/phút × 60 kg = 30 microgam/phút. Nhân 60 được 1.800 microgam/giờ = 1,8 mg/giờ.']
    ],result:'Trong ví dụ khởi đầu, truyền tĩnh mạch 1,8 mg/giờ. Không dùng tốc độ này cho mẫu aPTT 104 giây hay mặc định cho suy đa tạng.',monitor:'Nếu bắt đầu 08:00, kiểm tra lúc 10:00. Theo dõi chảy máu và đánh giá tích lũy trước lần tăng tiếp theo.'}
  },
  bivalirudin:{
    rows:[
      ['Điều trị HIT ngoài nhãn','Theo bảng M, aPTT 1,5–2,5 lần nền. Không dùng phác đồ can thiệp mạch vành.'],
      ['Khi CRRT','Mức khởi đầu tham khảo 0,03–0,07 mg/kg/giờ trong bảng M. Đánh giá gan thận và chế độ lọc thực nhận.'],
      ['Máy ngừng','Ghi giờ ngừng, tốc độ thuốc đang chạy, thận tồn dư và tình trạng chảy máu.']
    ],
    steps:[
      ['Tính đích','32 × 1,5 = 48 giây và 32 × 2,5 = 80 giây.'],
      ['So trước và sau ngừng máy','07:00 được 64 ÷ 32 = 2 lần nền. Lúc 10:00, sau 2 giờ ngừng lọc, 88 ÷ 32 = 2,75 lần.'],
      ['Đánh giá','88 − 80 = 8 giây trên cận cao. Không có phép đổi trực tiếp từ 8 giây sang mg/kg/giờ.']
    ],
    result:'Báo nhóm điều trị đánh giá chảy máu và xem lại truyền ngay theo quy trình HIT. Không dùng lại mức khởi đầu khi máy đang ngừng.',
    ref:'Gan 14.10, bảng M và ICU 22. Dữ liệu trong CRRT còn hạn chế.',
    alt:{title:'Khởi đầu khi máy chạy',steps:[
      ['Chọn bối cảnh','Ca mới 70 kg, HIT, đang CRRT ổn định. Đội điều trị chọn minh họa 0,05 mg/kg/giờ trong khoảng của bảng M.'],
      ['Tính tốc độ','0,05 × 70 = 3,5 mg/giờ. Đây là lượng mỗi giờ, cần biết nồng độ pha trước khi đổi sang mL/giờ.']
    ],result:'Mô phỏng khởi đầu truyền tĩnh mạch 3,5 mg/giờ, không bolus. Không áp dụng cho tình huống vượt đích ở ca gốc.',monitor:'Đo lại aPTT theo quy trình HIT của cơ sở sau bắt đầu hoặc chỉnh liều, đánh giá lại khi máy dừng hoặc chạy lại.'}
  },
  tacrolimus:{
    rows:[
      ['Mẫu C₀','Máu toàn phần sát trước liều. Ghi loại phóng thích, giờ dùng và số liều đã ổn định.'],
      ['Ghép thận trong ca','Năm đầu, kèm MMF, đích tham khảo 4–11 ng/mL. Đích 8 ng/mL do nhóm ghép giả định chọn cho ca.'],
      ['Tổng liều ngày','Chỉ ước tính theo tỷ lệ khi tình trạng ổn định. Khi mới thêm azol, đánh giá tương tác riêng.']
    ],
    steps:[
      ['Tính tổng liều uống','Dạng phóng thích tức thì 3 mg × 2 = 6 mg mỗi ngày. Mẫu 07:55 cách liều tối 11 giờ 55 phút.'],
      ['Tính theo đáy','Tỷ số đích trên số đo = 8 ÷ 12 ≈ 0,667. Tổng liều mới ước tính = 6 × 8 ÷ 12 = 4 mg/ngày.'],
      ['Chia lần','Nếu tiếp tục dùng hai liều bằng nhau, 4 ÷ 2 = 2 mg mỗi lần. Kiểm tra dạng bào chế và loại trừ thay đổi tương tác.']
    ],
    result:'Lịch uống minh họa sau khi nhóm ghép xác nhận là 2 mg lúc 08:00 và 2 mg lúc 20:00, tổng 4 mg trong 24 giờ.',
    ref:'TDM A7 và ICU 18.1–18.2. Đích và cách chia liều tùy phác đồ ghép.',
    alt:{title:'Mới thêm voriconazol',steps:[
      ['Đổi giả định','Ở ca độc lập, đáy đang phù hợp với liều 3 mg hai lần/ngày trước khi phối hợp. Tổng liều ban đầu vẫn là 6 mg/ngày.'],
      ['Chọn phép tính','Hệ số khi bắt đầu voriconazol là ⅓ theo ICU 18.1. Tính 6 × ⅓ = 2 mg/ngày. Nếu chia đều hai lần thì 2 ÷ 2 = 1 mg/lần.']
    ],result:'Ca tương tác cho mức mô phỏng 1 mg uống mỗi 12 giờ, sau khi nhóm ghép xác nhận. Không nhân thêm tỷ lệ 8/12.',monitor:'Đo đáy trong 1–3 ngày, tiếp tục theo dõi khi ngừng azol. Kiểm tra thận và dấu hiệu độc tính.'}
  },
  ciclosporin:{
    rows:[
      ['Đáy C₀','Lấy máu toàn phần ngay trước liều. Ghi rõ liều thực tế đã dùng trước lần lấy mẫu.'],
      ['Thêm voriconazol','Theo ICU 18.1, còn ½ tổng liều ban đầu.'],
      ['Thêm posaconazol','Còn ¾ tổng liều ban đầu. Không cộng dồn hai hệ số.'],
      ['Đo lại','Trong 1–3 ngày đầu. Đối chiếu đích của nhóm ghép và chức năng thận.']
    ],
    steps:[
      ['Trước phối hợp','200 mg × 2 = 400 mg/ngày. Đáy trước đổi là 120 ng/mL.'],
      ['Lúc thêm voriconazol','400 × ½ = 200 mg/ngày. Trong ca này người bệnh đã chuyển sang 100 mg mỗi 12 giờ trước lần đo ngày 2.'],
      ['Đọc mẫu sau đổi','(180 − 120) ÷ 120 × 100 = 50%. Dù liều đã giảm, đáy vẫn tăng 50%.']
    ],
    result:'Lịch uống 100 mg lúc 08:00 và 20:00 là lịch đã áp dụng. Với đáy mới 180 ng/mL, cần đích của nhóm ghép để quyết định tiếp, không giảm nửa lần nữa.',
    ref:'ICU 18.1–18.2 về thời điểm áp dụng từng hệ số.',
    alt:{title:'Thêm posaconazol',steps:[
      ['Chọn hệ số khác','Nếu từ đầu thêm posaconazol thay cho voriconazol, tính trên 400 mg/ngày trước phối hợp.'],
      ['Chia liều','400 × ¾ = 300 mg/ngày. Chia đều 2 lần cho 150 mg/lần.']
    ],result:'Mô phỏng uống 150 mg mỗi 12 giờ lúc bắt đầu tương tác, sau khi nhóm ghép duyệt.',monitor:'Đo đáy trong 1–3 ngày. Cần kết quả mới trên lịch này, không dùng lại giá trị 180 ng/mL của ca voriconazol.'}
  },
  mtor:{
    rows:[
      ['Sirolimus','Kiểm tra thuốc phối hợp trước khi nhìn vào nồng độ. Posaconazol và voriconazol chống chỉ định cùng sirolimus theo nguồn trích.'],
      ['Everolimus','Xác minh dạng thuốc, chỉ định, thuốc đi kèm và khoảng đích của nhóm ghép. Không dùng hệ số tacrolimus.'],
      ['Đọc hai mẫu','Ghi dạng mẫu, khoảng từ liều đến lấy máu, ngày bắt đầu hoặc ngừng thuốc tương tác.']
    ],
    steps:[
      ['Đặt mốc','Uống 08:00 hôm trước, lấy 07:55 hôm sau. Khoảng cách là 23 giờ 55 phút, trước khi dùng azol.'],
      ['So hai đáy','(6 − 6) ÷ 6 × 100 = 0% thay đổi trước phối hợp. Chưa có mẫu nào phản ánh tác động của azol.'],
      ['Kiểm tra chống chỉ định','Đáy ổn định không giải quyết được chống chỉ định giữa sirolimus và posaconazol.']
    ],
    result:'Không tính liều giảm để cố phối hợp. Cần nhóm ghép và chuyên gia nhiễm chọn phương án khác trước khi dùng chung.',
    ref:'ICU 18.1, 18.2 và 23. Các giá trị ng/mL ở hai ví dụ chỉ là số đo giả định.',
    alt:{title:'Everolimus sau ghép',steps:[
      ['Xác minh lấy mẫu','Ca khác uống everolimus lúc 08:00 và 20:00. Theo lịch nhóm ghép giả định, đo máu toàn phần trước liều lúc 07:55 ở hai lần thăm khám, cách liều tối 11 giờ 55 phút.'],
      ['So hai đáy','Cùng liều, đáy từ 4 lên 6 ng/mL. Tỷ lệ tăng = (6 − 4) ÷ 4 × 100 = 50%. Tìm thay đổi thuốc phối hợp và giờ dùng.']
    ],result:'Chưa xác định được cần đổi bao nhiêu mg từ mức tăng 50%. Đối chiếu đích riêng của phác đồ everolimus và nhãn đúng chế phẩm.',monitor:'Đánh giá độc tính và tương tác ngay. Đo lại cùng mốc theo lịch nhóm ghép sau thay đổi thuốc.'}
  },
  mycophenolat:{
    rows:[
      ['Chỉ số','AUC₀–₁₂ của acid mycophenolic toàn phần, khoảng tham khảo trong ca 30–60 mg·giờ/L.'],
      ['Cách lấy','Dùng lịch đã thẩm định theo chế phẩm và mô hình ở trung tâm ghép. Không suy AUC từ đáy đơn lẻ.'],
      ['Dạng dùng','MMF là mycophenolat mofetil. EC-MPS là mycophenolat natri bao tan ở ruột.']
    ],
    steps:[
      ['Xác định đầu vào','AUC của hai lần đánh giá do mô hình của trung tâm cung cấp từ bộ mẫu hợp lệ. Mẫu 07:55 chỉ là một phần của bộ mẫu.'],
      ['Tính chênh lệch','30,1 − 17,7 = 12,4 mg·giờ/L. Mức giảm tương đối là 12,4 ÷ 30,1 × 100 ≈ 41,2%.'],
      ['Đối chiếu albumin','Khi albumin giảm, AUC toàn phần thấp có thể đi kèm phơi nhiễm tự do vẫn đủ. Cần thêm dữ liệu trước khi tăng liều.']
    ],
    result:'Không nhân liều với 30,1/17,7. Đánh giá nguy cơ thải ghép và độc tính huyết học cùng nhóm ghép.',
    ref:'ICU 11.1, 11.3, 18.1 và 18.2. Không có lịch lấy mẫu rút gọn chung cho mọi chế phẩm.',
    alt:{title:'Đổi MMF sang EC-MPS',steps:[
      ['Đặt giả định','Một người bệnh khác uống MMF 1.000 mg mỗi 12 giờ. Nhóm ghép đã quyết định chuyển chế phẩm, giữ số lần dùng.'],
      ['Đổi từng lần','Theo ICU 18.1, 1.000 mg MMF tương ứng 720 mg EC-MPS. Hai lần là 720 × 2 = 1.440 mg EC-MPS/ngày.']
    ],result:'Ví dụ chuyển sang EC-MPS uống 720 mg mỗi 12 giờ dưới giám sát của nhóm ghép. Không dùng đồng thời hai dạng.',monitor:'Theo dõi dung nạp, công thức máu và mảnh ghép. Nếu đo lại AUC, dùng lịch đã xác nhận cho EC-MPS.'}
  },
  theophylin:{
    rows:[
      ['Lấy mẫu','Cùng dạng thuốc và cùng thời điểm so với liều. Kiểm tra quy trình theo dạng giải phóng.'],
      ['Xơ gan ổn định','Hệ số 0,44 trong ví dụ Child-Pugh C là tỷ phần thanh thải còn lại.'],
      ['Đã có nồng độ','Ưu tiên diễn biến nồng độ, triệu chứng và tương tác. Không áp tiếp hệ số vào liều đã điều chỉnh.']
    ],
    steps:[
      ['Đối chiếu thời điểm','Nếu uống 20:00 và lấy lúc 07:55 hôm sau, khoảng từ liều đến lấy mẫu là 11 giờ 55 phút. Xác minh cả hai mẫu lấy cùng mốc.'],
      ['So nồng độ','13 − 8 = 5 mg/L. Mức tăng so với trước là 5 ÷ 8 × 100 = 62,5%.'],
      ['Kiểm tra bối cảnh','Đối chiếu khoảng của phòng xét nghiệm. Rà soát thay đổi hút thuốc, nhiễm trùng, chức năng gan và thuốc tương tác.']
    ],
    result:'Chưa thể suy ra mức giảm liều từ 62,5%. Đánh giá buồn nôn, run, nhịp nhanh và dấu hiệu độc tính trước khi quyết định.',
    ref:'Gan 4.2 và 10. Hệ số minh họa dành cho xơ gan ổn định khi thiếu số đo.',
    alt:{title:'Chưa có nồng độ',steps:[
      ['Chọn tham chiếu','Ca giả định xơ gan Child-Pugh C ổn định, chưa có kết quả đo. Giả sử liều uống duy trì tham chiếu trước chỉnh là 400 mg/ngày.'],
      ['Quy đổi hệ số','Phần còn lại = 0,44 × 100 = 44%. Tính 400 × 0,44 = 176 mg/ngày, tương ứng giảm 224 mg/ngày.']
    ],result:'176 mg/ngày là giá trị lý thuyết. Cần xét dạng giải phóng, hàm lượng và nhãn trước khi chọn lịch uống. Không tự chia viên phóng thích kéo dài.',monitor:'Ưu tiên định lượng khi có thể, kiểm tra triệu chứng và gan. Không áp cho suy gan cấp hay đang CRRT.'}
  },
  lithium:{
    rows:[
      ['Mục tiêu','Phát hiện tăng trở lại sau lọc cấp cứu trong ngộ độc lithium.'],
      ['Mốc sau IHD','Tính từ giờ kết thúc thật. Mục 5.6 nêu các mốc sau 2, 6 và 12 giờ.'],
      ['Cấp cứu','Rối loạn ý thức, co giật hoặc loạn nhịp cần xử trí ngay, không đợi kết quả tiếp theo.']
    ],
    steps:[
      ['Dựng lịch','08:00 + 2 giờ = 10:00. Sau 6 giờ là 14:00 và sau 12 giờ là 20:00.'],
      ['Tìm dội sau lọc','Từ 10:00 đến 14:00, nồng độ tăng 1,3 − 0,8 = 0,5 mEq/L. Liên hệ ê-kíp ngay ở mốc này.'],
      ['So lần cuối','Lúc 20:00, 1,1 thấp hơn đỉnh sau lọc 0,2 mEq/L nhưng vẫn cao hơn mẫu đầu 0,3 mEq/L.']
    ],
    result:'Cần đánh giá khả năng lọc tiếp cùng chuyên gia chống độc và thận. Các số đo này không xác định được liều uống duy trì.',
    ref:'ICU 4.4 và 5.6, tóm tắt EXTRIP. Chỉ dùng trong bối cảnh ngộ độc.',
    alt:{title:'Kết thúc lọc muộn',steps:[
      ['Đặt lại giờ 0','Phiên dự kiến kết thúc lúc 08:00 nhưng thực tế đến 11:30. Bỏ lịch tính từ 08:00.'],
      ['Lập lại lịch','11:30 + 2 giờ = 13:30. Hai mốc tiếp theo là 17:30 và 23:30.']
    ],result:'Mẫu 10:00 thuộc thời gian đang lọc. Không dùng làm mẫu sau lọc 2 giờ hay căn cứ cho dùng lại lithium.',monitor:'Bàn giao đủ giờ kết thúc phiên, giờ lấy mẫu, ý thức, điện tim và chức năng thận. Báo ngay khi nồng độ tăng lại.'}
  }
};
