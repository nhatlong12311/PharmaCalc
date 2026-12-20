// Trường hợp giả định để luyện đọc bảng ở phần C của sổ tay ICU bản gộp.
export default {
  frailty: {
    title: 'Levetiracetam duy trì ở người ít cơ, 80 tuổi',
    rows: [
      ['Điều kiện tra', 'Người lớn không lọc máu, creatinin ổn định. Dùng CrCl chuẩn hóa theo 1,73 m². Các mức dưới đây là mg mỗi lần, cách 12 giờ.'],
      ['Trên 80 mL/phút/1,73 m²', '500–1.500 mg mỗi lần.'],
      ['50–80 mL/phút/1,73 m²', '500–1.000 mg mỗi lần.'],
      ['30 đến dưới 50 mL/phút/1,73 m²', '250–750 mg mỗi lần.'],
      ['Dưới 30 mL/phút/1,73 m²', '250–500 mg mỗi lần.']
    ],
    steps: [
      ['Xác định mục đích', 'Nữ 80 tuổi, 150 cm, 45 kg, creatinin ổn định 0,6 mg/dL, không lọc máu. Cần chọn liều uống duy trì để kiểm soát cơn. Đây không phải liều nạp cấp cứu.'],
      ['Ghi loại cân', 'BMI = 45 ÷ 1,5² = 20 kg/m². Ví dụ 15.2 dùng cân thực để minh họa sai số khi làm tròn creatinin. Quy tắc theo BMI lại chọn cân lý tưởng, nên tính cả hai để đối chiếu.'],
      ['Tính CrCl tuyệt đối', 'Theo Cockcroft–Gault với cân thực, (140 − 80) × 45 × 0,85 ÷ (72 × 0,6) = 53,125 mL/phút. Tự làm tròn creatinin lên 1 mg/dL sẽ làm kết quả giảm còn 31,9 mL/phút.'],
      ['Đổi sang đơn vị của bảng', 'Diện tích da theo Du Bois = 0,007184 × 150^0,725 × 45^0,425 ≈ 1,370 m². CrCl chuẩn hóa = 53,125 × 1,73 ÷ 1,370 ≈ 67,1 mL/phút/1,73 m².'],
      ['Kiểm tra với cân lý tưởng', 'Theo Devine, 45,5 + 0,91 × (150 − 152,4) ≈ 43,32 kg. Thay vào công thức được 51,14 mL/phút, chuẩn hóa thành 64,6 mL/phút/1,73 m². Cần thận trọng với Devine khi thấp hơn 152,4 cm.'],
      ['Chọn bậc', 'Cả hai cách đều ở bậc 50–80. Giả sử nhóm điều trị chọn đầu thấp của khoảng vì lo ngại buồn ngủ, tổng ngày là 500 × 2 = 1.000 mg.']
    ],
    result: 'Ca minh họa dùng levetiracetam uống 500 mg mỗi 12 giờ. Mức này nằm trong khoảng của bảng, tuổi và điểm suy yếu không tự quyết định liều.',
    monitor: 'Theo dõi cơn, mức tỉnh táo và chức năng thận hằng ngày ở ICU. Nếu khối cơ rất thấp hoặc kết quả không phù hợp lâm sàng, đối chiếu CrCl niệu hoặc cystatin C trước khi dựa vào ước tính.',
    ref: 'ICU 15.1–15.3 và 25. Phân bậc theo hàm của mục 25. BSA theo Du Bois như công cụ Người cao tuổi suy yếu.',
    alt: {
      title: 'Creatinin ổn định ở 1,5 mg/dL',
      steps: [
        ['Tính lại theo cân thực', 'Ở cùng người bệnh nhưng creatinin nền ổn định 1,5 mg/dL, CrCl = 60 × 45 × 0,85 ÷ (72 × 1,5) = 21,25 mL/phút.'],
        ['Chuẩn hóa và tra bậc', '21,25 × 1,73 ÷ 1,370 ≈ 26,8 mL/phút/1,73 m². Với cân lý tưởng được 25,8. Cả hai đều dưới 30 nên khoảng tra là 250–500 mg mỗi 12 giờ.']
      ],
      result: 'Nếu vẫn chọn đầu thấp khi bắt đầu duy trì, ví dụ là 250 mg uống mỗi 12 giờ, tổng 500 mg/ngày. Không tự giảm đột ngột một phác đồ đang kiểm soát cơn.',
      monitor: 'Nếu creatinin vừa tăng từ 0,6 lên 1,5 mg/dL, giả định ổn định không còn đúng. Đánh giá ngay tổn thương thận cấp, lượng nước tiểu và nguy cơ tái phát cơn.'
    }
  },
  pregnancy: {
    title: 'Magnesi sulfat trong tiền sản giật khi lượng nước tiểu giảm',
    rows: [
      ['Nhận diện nguy cơ', 'Nhãn trích ở mục 16.3 áp dụng giới hạn riêng khi suy thận nặng hoặc nước tiểu dưới 0,5 mL/kg/giờ.'],
      ['Nhánh nguy cơ theo nhãn', 'Nạp 4 g tĩnh mạch, duy trì 1 g/giờ. Tổng tối đa 20 g trong 48 giờ, gồm cả liều nạp.'],
      ['Theo dõi khi thiểu niệu', 'Mục 16.3 dẫn ACOG về đo magnesi máu mỗi 4 giờ. Theo dõi phản xạ gân xương, nhịp thở và nước tiểu.'],
      ['Kiểm tra đơn vị', 'Cộng số gam magnesi sulfat thực nhận từ tất cả các đường truyền và các nơi đã điều trị trong 48 giờ qua.']
    ],
    steps: [
      ['Kiểm tra chỉ định', 'Thai phụ 32 tuần, hiện 70 kg, tiền sản giật có dấu hiệu nặng. Ê-kíp sản khoa đã chỉ định dự phòng co giật bằng magnesi sulfat tĩnh mạch.'],
      ['Đo lượng nước tiểu', 'Thu được 120 mL trong 4 giờ. Lưu lượng = 120 ÷ 4 ÷ 70 ≈ 0,43 mL/kg/giờ, dưới 0,5. Báo ê-kíp đánh giá ngay tình trạng thiểu niệu.'],
      ['Cộng lượng thực nhận', 'Trong 48 giờ qua đã nạp 4 g và truyền 1 g/giờ trong 12 giờ, không có liều khác. Tổng = 4 + 1 × 12 = 16 g.'],
      ['Đối chiếu giới hạn', '20 − 16 = 4 g còn lại trước khi chạm trần, nếu chưa có liều nào ra khỏi cửa sổ 48 giờ. Ở 1 g/giờ, 4 ÷ 1 = 4 giờ là giới hạn số học, không phải chỉ định truyền tiếp.'],
      ['Kiểm tra lịch dự kiến', 'Nếu cứ truyền đủ 24 giờ duy trì, tổng sẽ là 4 + 1 × 24 = 28 g. Chỉ riêng lượng này đã vượt trần 48 giờ của nhánh nguy cơ 8 g.']
    ],
    result: 'Đã nhận 16 g trong 48 giờ. Cần duyệt lại ngay kế hoạch truyền 1 g/giờ với sản khoa. Không mặc định truyền đủ 24 giờ hoặc dùng hết 4 g còn lại.',
    monitor: 'Đo magnesi máu mỗi 4 giờ khi thiểu niệu, kiểm tra hô hấp, phản xạ và bài niệu sát hơn. Nếu mất phản xạ hoặc ức chế hô hấp, ngừng truyền và xử trí cấp cứu ngay theo quy trình. Chuẩn bị sẵn calci gluconat.',
    ref: 'ICU 16.2–16.3, 21 và 22. Giới hạn 20 g/48 giờ thuộc nhãn được trích. Đối chiếu chế phẩm, quy trình sản khoa và toàn bộ lượng thuốc trước chuyển viện.',
    alt: {
      title: 'Phát hiện thêm 4 g ở tuyến trước',
      steps: [
        ['Đối soát hồ sơ chuyển viện', 'Xác nhận 4 g bổ sung đã thực sự truyền trong cùng 48 giờ và chưa nằm trong 16 g đã cộng. Loại trừ việc ghi trùng một liều nạp.'],
        ['Cộng lại toàn bộ', '16 + 4 = 20 g trong 48 giờ. Phần dưới giới hạn còn 20 − 20 = 0 g.']
      ],
      result: 'Đã chạm trần của nhãn trong cửa sổ hiện tại. Không truyền thêm theo lịch cũ. Báo ngay ê-kíp sản khoa để đánh giá độc tính và kế hoạch phòng co giật.',
      monitor: 'Kiểm tra magnesi máu, hô hấp, phản xạ và chức năng thận ngay. Ghi rõ từng mốc giờ, tránh tự khởi động lại bơm khi sang ngày mới.'
    }
  },
  cardiac: {
    title: 'Milrinon trong sốc tim, từ bảng thận đến tốc độ bơm',
    rows: [
      ['CrCl chuẩn hóa 30', '0,33 mcg/kg/phút theo bảng thận. Đơn vị CrCl là mL/phút/1,73 m².'],
      ['CrCl chuẩn hóa 40', '0,38 mcg/kg/phút theo cùng bảng. Nội suy giữa hai hàng chỉ để đối chiếu.'],
      ['Thực hành sốc tim trong sách', 'Ở khoảng CrCl 10–50, mục 17.3 nêu 0,0625–0,125 mcg/kg/phút, bỏ liều nạp. Dưới 10, tài liệu gợi ý chọn thuốc khác.'],
      ['Đổi đơn vị', 'mL/giờ = liều (mcg/kg/phút) × cân (kg) × 60 ÷ nồng độ pha (mcg/mL).']
    ],
    steps: [
      ['Đọc đúng đầu vào', 'Người bệnh 70 kg, CrCl đã chuẩn hóa 35 mL/phút/1,73 m². Dung dịch ghi 200 mcg/mL. Nếu hồ sơ chỉ ghi mL/phút, cần kiểm tra diện tích da và đơn vị trước khi tra.'],
      ['Xác định vị trí giữa hai hàng', '35 nằm giữa 30 và 40. Tỷ phần khoảng cách = (35 − 30) ÷ (40 − 30) = 0,5.'],
      ['Nội suy để đối chiếu', '0,33 + 0,5 × (0,38 − 0,33) = 0,355 mcg/kg/phút. Tương ứng 0,355 × 70 × 60 ÷ 200 = 7,455 mL/giờ. Đây không phải tốc độ khởi đầu cho ca sốc tim.'],
      ['Đổi liều đã được chọn', 'Giả sử sau khi đánh giá huyết động, ê-kíp chọn mức thấp 0,0625 mcg/kg/phút theo mục 17.3. Lượng thuốc mỗi giờ = 0,0625 × 70 × 60 = 262,5 mcg.'],
      ['Kiểm tra bơm', '262,5 ÷ 200 = 1,3125 mL/giờ. Đối chiếu độ chia của bơm, nồng độ ghi trên nhãn pha và liều thực nhận sau làm tròn.']
    ],
    result: 'Với liều mô phỏng 0,0625 mcg/kg/phút, truyền tĩnh mạch liên tục khoảng 1,31 mL/giờ ở nồng độ 200 mcg/mL, không nạp. Tốc độ 7,455 mL/giờ chỉ là kết quả so sánh.',
    monitor: 'Theo dõi huyết áp, nhịp tim, tưới máu, nước tiểu và thận. Nếu xuất hiện tổn thương thận cấp, đánh giá lại ngay vì có thể tích lũy milrinon. Mục 22 ưu tiên xem xét dobutamin trong tình huống đó.',
    ref: 'ICU 17.1–17.3, 22, 24 và 25. CrCl theo đơn vị của bảng nhãn trong công cụ milrinon. Mức dùng trong sốc tim là thực hành chuyên gia được sách trích.',
    alt: {
      title: 'Đổi sang dung dịch 100 mcg/mL',
      steps: [
        ['Giữ liều theo cân nặng', 'Giả sử nhãn pha mới được xác nhận là 100 mcg/mL, y lệnh vẫn là 0,0625 mcg/kg/phút. Cần giữ 0,0625 × 70 × 60 = 262,5 mcg/giờ.'],
        ['Tính lại tốc độ', '262,5 ÷ 100 = 2,625 mL/giờ. Nồng độ giảm một nửa nên tốc độ thể tích tăng gấp đôi để giữ nguyên lượng thuốc.']
      ],
      result: 'Với dung dịch giả định 100 mcg/mL, tốc độ tương ứng khoảng 2,63 mL/giờ. Đây chỉ là phép đổi đơn vị khi đã có y lệnh.',
      monitor: 'Kiểm tra độc lập nồng độ mới, thư viện bơm và thuốc còn trong dây truyền trước khi chuyển bơm. Theo dõi huyết áp, nhịp tim trong lúc đổi.'
    }
  },
  transplant: {
    title: 'Tacrolimus trước và sau khi thêm voriconazol',
    rows: [
      ['Mẫu đáy', 'Máu toàn phần ngay trước liều kế. Ghi giờ dùng liều cuối, giờ lấy mẫu, dạng bào chế và thời điểm bắt đầu azol.'],
      ['Ghép thận kèm MMF', 'Mục 18.2 nêu 4–11 ng/mL trong phác đồ này. Dùng đích riêng của nhóm ghép theo giai đoạn và thuốc phối hợp.'],
      ['Thêm voriconazol hoặc posaconazol', 'Nhãn trích ở mục 18.1 dùng khoảng một phần ba tổng liều tacrolimus ban đầu. Kiểm tra đáy trong 1–3 ngày đầu.'],
      ['Đổi hoặc ngừng azol', 'Đánh giá lại từ thời điểm thay đổi. Hệ số khi bắt đầu không cho biết chính xác liều khi ngừng.']
    ],
    steps: [
      ['Xác nhận phác đồ', 'Người ghép thận trong năm đầu, dùng mycophenolat mofetil (MMF) và tacrolimus phóng thích tức thì uống 3 mg lúc 08:00 và 20:00. Tổng 3 × 2 = 6 mg/ngày.'],
      ['Đo trước phối hợp', 'Ngày 0 lúc 07:55, sau liều 20:00 tối trước, đáy là 8 ng/mL. Giả sử nhóm ghép xác nhận mức này phù hợp. Tỷ số đáy trên liều ngày = 8 ÷ 6 ≈ 1,33 ng/mL trên mỗi mg/ngày.'],
      ['Tính một lần khi thêm azol', 'Bắt đầu voriconazol theo chỉ định sáng ngày 0. Tổng liều tacrolimus mới theo hệ số khởi đầu = 6 × ⅓ = 2 mg/ngày. Chia hai lần được 2 ÷ 2 = 1 mg mỗi 12 giờ.'],
      ['Đọc đáy sau thay đổi', 'Ngày 2 lúc 07:55, sau liều 1 mg lúc 20:00, đáy giả định 9 ng/mL. Tỷ số đáy trên liều ngày = 9 ÷ 2 = 4,5. Nồng độ tăng dù tổng liều đã giảm.'],
      ['Quyết định theo tình huống', 'Nếu nhóm ghép xác nhận 9 ng/mL vẫn phù hợp và chưa có độc tính, có thể giữ lịch đã chỉnh trong khi theo dõi sát. Mẫu sớm chưa chứng minh đã đạt trạng thái ổn định.']
    ],
    result: 'Trong ca này tacrolimus uống giảm từ 3 mg còn 1 mg mỗi 12 giờ từ lúc thêm voriconazol. Không chia ba lần nữa sau khi có đáy mới.',
    monitor: 'Theo dõi đáy nối tiếp, creatinin, kali, run và triệu chứng thần kinh. Rà soát tiêu chảy, hematocrit, liều thực dùng và các thuốc khác. Lập lịch đo tiếp cùng nhóm ghép ngay khi thêm hoặc ngừng azol.',
    ref: 'ICU 18.1–18.2, 22 và TDM A7. Giờ dùng thuốc và nồng độ sau phối hợp là dữ liệu mô phỏng. Hệ số này dành riêng cho tacrolimus khi bắt đầu tương tác.',
    alt: {
      title: 'Ngừng voriconazol sau điều trị',
      steps: [
        ['So với đáy trước ngừng', 'Sau một thời gian ổn định, đáy trước ngừng là 9 ng/mL trên 2 mg/ngày. Sau ngừng, giả sử đáy cùng giờ giảm còn 3 ng/mL trên cùng liều.'],
        ['Đối chiếu mức giảm', 'Tỷ số đáy trên liều giảm từ 9 ÷ 2 = 4,5 xuống 3 ÷ 2 = 1,5. Đáy mới thấp hơn khoảng 4–11 ng/mL của phác đồ đang xét.']
      ],
      result: 'Báo ngay nhóm ghép để xem xét tăng lại tacrolimus. Tránh tự quay về 6 mg/ngày theo hệ số nghịch đảo khi tác dụng ức chế chuyển hóa còn thay đổi.',
      monitor: 'Kiểm tra giờ uống và lấy máu, dấu hiệu thải ghép, chức năng thận. Đo lại đáy trước liều theo kế hoạch của nhóm ghép sau từng lần chỉnh.'
    }
  },
  neuro: {
    title: 'Fosphenytoin bậc hai trong trạng thái động kinh',
    rows: [
      ['Bối cảnh', 'Người lớn còn co giật dù đã dùng benzodiazepin đủ liều. Chọn một thuốc bậc hai theo phác đồ cấp cứu.'],
      ['Fosphenytoin', '20 mg PE/kg, tối đa 1.500 mg PE theo ESETT. PE là lượng tương đương phenytoin.'],
      ['Giới hạn tốc độ', 'Fosphenytoin tĩnh mạch ở người lớn không quá 150 mg PE/phút. Phenytoin tĩnh mạch có giới hạn riêng 50 mg/phút.'],
      ['Hai lựa chọn khác trong ESETT', 'Levetiracetam 60 mg/kg, tối đa 4.500 mg. Valproat 40 mg/kg, tối đa 3.000 mg. Đây là các phương án thay thế.']
    ],
    steps: [
      ['Kiểm tra trước truyền', 'Người lớn 70 kg còn co giật sau benzodiazepin đủ liều. Giả sử đội cấp cứu đã loại trừ chống chỉ định và chọn fosphenytoin. Kiểm tra tên, đơn vị mg PE và khả năng theo dõi tim mạch liên tục.'],
      ['Tính liều nạp', '20 mg PE/kg × 70 kg = 1.400 mg PE. So với trần 1.500 mg PE, lấy giá trị thấp hơn là 1.400 mg PE.'],
      ['Tính thời gian tối thiểu', '1.400 ÷ 150 = 9⅓ phút = 9 phút 20 giây. Số 9,3 phút trong mục 19.2 đã làm tròn xuống. Nếu chỉ nhập được hai chữ số thập phân, cần làm tròn lên ít nhất 9,34 phút.'],
      ['Kiểm tra thời gian chọn', 'Trong ví dụ truyền trong 10 phút, tốc độ = 1.400 ÷ 10 = 140 mg PE/phút, thấp hơn giới hạn 150. Có thể cần truyền chậm hơn theo tình trạng tim mạch.']
    ],
    result: 'Ca 70 kg dùng một liều nạp fosphenytoin 1.400 mg PE tĩnh mạch trong 10 phút, tương ứng 140 mg PE/phút. Liều duy trì cần đánh giá riêng.',
    monitor: 'Theo dõi điện tâm đồ, huyết áp, hô hấp trong và sau truyền. Nếu còn cơn, xử trí tiếp ngay theo quy trình trạng thái động kinh. Khi theo dõi phenytoin ở người giảm albumin, ưu tiên nồng độ tự do.',
    ref: 'ICU 19.1–19.3 và 25. Liều bậc hai theo ESETT. Thời gian tối thiểu tính từ giới hạn tốc độ người lớn, không suy rộng cho phenytoin.',
    alt: {
      title: 'Người bệnh nặng 85 kg',
      steps: [
        ['Áp trần liều', '20 × 85 = 1.700 mg PE, cao hơn trần ESETT. Lấy 1.500 mg PE để tiếp tục tính.'],
        ['Kiểm tra tốc độ', 'Tối thiểu 1.500 ÷ 150 = 10 phút. Nếu truyền trong 10 phút thì tốc độ đúng bằng giới hạn 150 mg PE/phút.']
      ],
      result: 'Ca 85 kg có liều nạp theo ESETT là 1.500 mg PE tĩnh mạch trong ít nhất 10 phút. Không dùng toàn bộ 1.700 mg PE tính theo cân.',
      monitor: 'Theo dõi tim mạch và hô hấp liên tục. Nếu tụt huyết áp hoặc loạn nhịp, đánh giá và xử trí ngay theo quy trình cấp cứu.'
    }
  },
  hematology: {
    title: 'Meropenem truyền liên tục ở người sốt giảm bạch cầu hạt',
    rows: [
      ['Nhận diện', 'Sốt từ 38,3 °C một lần hoặc từ 38,0 °C suốt một giờ và ANC ≤500/µL. Ưu tiên kháng sinh trong giờ đầu.'],
      ['Mô hình Lee', 'CL meropenem (L/giờ) = 9,7 × CrCl ÷ 120. Dùng CrCl tuyệt đối tính bằng mL/phút.'],
      ['Truyền liên tục', 'Css dự đoán (mg/L) = tổng mg trong 24 giờ ÷ 24 ÷ CL. Liều duy trì (mg/24 giờ) = Css đích × CL × 24.'],
      ['Giới hạn của mô hình', 'Mục 20.3 nêu truyền liên tục đến 6 g/ngày khi ARC hoặc MIC cao, ngoài nhãn. Tách nồng độ dự đoán khỏi nồng độ tự do đo được.']
    ],
    steps: [
      ['Đặt bối cảnh', 'Người 45 tuổi, 70 kg, sốt 38,5 °C, ANC 300/µL, CrCl tuyệt đối 150 mL/phút ổn định, không lọc máu. Đã khởi trị khẩn và dùng liều nạp. Ca này chỉ tính duy trì khi đội điều trị chọn meropenem.'],
      ['Tính thanh thải', 'Theo Lee, CL = 9,7 × 150 ÷ 120 = 12,125 L/giờ. Giữ đủ chữ số khi tính liều.'],
      ['Tính ngược từ Css', 'Giả sử mục tiêu mô phỏng là Css toàn phần 20 mg/L để luyện phép tính. Lượng duy trì = 20 × 12,125 × 24 = 5.820 mg/24 giờ, tức 5,82 g/24 giờ. Đây không phải đích chung.'],
      ['Kiểm tra phương án trong sách', 'Với 6 g/24 giờ ở mục 20.2, tốc độ = 6.000 ÷ 24 = 250 mg/giờ. Css dự đoán = 250 ÷ 12,125 ≈ 20,6 mg/L. Cần xác minh độ ổn định dung dịch và lịch thay túi.'],
      ['Đọc mẫu tự do độc lập', 'Khi đã ổn định, lấy máu ở vị trí khác đường truyền. Giả sử xét nghiệm cho Css tự do 18 mg/L và MIC là 2 mg/L. Tỷ số = 18 ÷ 2 = 9. So với đích do đơn vị lựa chọn cho tác nhân và vị trí nhiễm.']
    ],
    result: 'Phương án trong ví dụ của sách là 6 g meropenem tĩnh mạch truyền liên tục trong 24 giờ, tương ứng 250 mg/giờ. Chưa thể dùng riêng tỷ số 9 để quyết định tăng hay giảm liều.',
    monitor: 'Theo dõi đáp ứng, tri giác, lượng nước tiểu, CrCl và ANC hằng ngày. Đo lại khi chức năng thận hoặc tốc độ truyền thay đổi. Khi ANC hồi phục, đánh giá lại chỉ định, phổ kháng sinh và thời gian điều trị.',
    ref: 'ICU 20.1–20.3. Mô hình Lee ở người sốt giảm bạch cầu hạt, truyền liên tục ngoài nhãn. Mục tiêu 20 mg/L, kết quả tự do và MIC là giả định cho bài tập.',
    alt: {
      title: 'CrCl ổn định lại ở 100 mL/phút',
      steps: [
        ['Tính lại sau khi ANC phục hồi', 'Nếu vẫn cần điều trị và CrCl đã ổn định ở 100 mL/phút, CL mới = 9,7 × 100 ÷ 120 ≈ 8,083 L/giờ. Đây là ngoại suy để so sánh vì mô hình Lee dành cho sốt giảm bạch cầu hạt. Không nhân hệ số theo ANC.'],
        ['So với lịch cũ', 'Giữ 6 g/24 giờ sẽ cho Css ước tính 250 ÷ 8,083 ≈ 30,9 mg/L. Cùng mục tiêu giả định 20 mg/L, liều tính lại = 20 × (9,7 × 100 ÷ 120) × 24 = 3.880 mg/24 giờ.'],
        ['Thử quy đổi', 'Nếu nhóm điều trị cân nhắc 4 g/24 giờ, Css dự đoán = 4.000 ÷ 24 ÷ 8,083 ≈ 20,6 mg/L.']
      ],
      result: 'Trong mô phỏng, 4 g/24 giờ truyền liên tục cho mức dự đoán gần ca đầu. Phải xem lại chỉ định truyền liên tục, MIC và TDM trước khi chọn lịch thực tế.',
      monitor: 'Khi creatinin đang thay đổi nhanh, không dùng phép tính tĩnh này. Theo dõi chức năng thận, biểu hiện thần kinh và đo lại nồng độ sau thay đổi.'
    }
  }
};
