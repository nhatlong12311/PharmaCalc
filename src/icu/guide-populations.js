// Part C of the combined ICU handbook. Section keys refer to special/book.json.
const source='Sổ tay ICU tình huống đặc biệt · ';

export const populationGuide=[
  {
    id:'frailty',
    title:'Người cao tuổi suy yếu',
    subtitle:'Khi creatinin thấp và tác dụng an thần kéo dài',
    keywords:'lão khoa CFS ít cơ Cockcroft Gault cystatin C CrCl cefepim propofol midazolam dexmedetomidin morphin digoxin haloperidol',
    sections:[
      ['Đánh giá tình trạng trước khi mắc bệnh', 'Khi dùng thang suy yếu lâm sàng (CFS), căn cứ vào khả năng hoạt động hai tuần trước khi nhập viện. Tài liệu ghi nhận nguy cơ tăng rõ từ CFS 6. Điểm này giúp nhận diện người dễ gặp tác dụng bất lợi, không dùng để quy ra phần trăm giảm liều.'],
      ['Vì sao creatinin thấp có thể gây nhầm?', 'Người ít cơ có thể có creatinin thấp dù khả năng thải thuốc qua thận đã giảm. Đối chiếu các cách ước tính và cân nhắc đo độ thanh thải creatinin (CrCl) qua nước tiểu. Nếu dùng thêm cystatin C, lưu ý viêm và corticoid có thể làm chỉ số này tăng.'],
      ['Ví dụ về làm tròn creatinin', 'Trong ví dụ ở mục 15.2, người nữ 80 tuổi, 45 kg, creatinin 0,6 mg/dL có CrCl ước tính theo Cockcroft–Gault với cân thực là 53,1 mL/phút. Làm tròn creatinin lên 1 mg/dL khiến kết quả còn 31,9 mL/phút. Giữ nguyên số đo và kiểm tra nhãn thuốc yêu cầu CrCl tuyệt đối hay đã chuẩn hóa theo diện tích da.'],
      ['Tách độ nhạy với thuốc khỏi tốc độ thải thuốc', 'Não có thể nhạy hơn với thuốc an thần, đồng thời lưu lượng máu qua gan và thanh thải cũng giảm. Với propofol, chú ý đáp ứng ngay khi bắt đầu. Với midazolam, bán thải có thể tăng gấp đôi nên cần nghĩ đến tích lũy khi an thần kéo dài.'],
      ['Chọn dấu hiệu cần theo dõi theo từng thuốc', 'Với dexmedetomidin, lưu ý nhịp tim chậm. Khi dùng morphin ở người có CrCl thấp, cần tính đến tích lũy chất chuyển hóa. Nếu người bệnh còn sốc tim, xem lại riêng liều đầu của lidocain, propofol và opioid.'],
      ['Xem lại kháng sinh từng ngày', 'Căn cứ vào chức năng thận và nồng độ đo được khi có, tránh giảm đồng loạt kháng sinh chỉ vì tuổi cao. Ở người suy thận đang dùng cefepim, bệnh não hoặc giật cơ mới xuất hiện là lý do để kiểm tra ngay khả năng tích lũy thuốc.'],
      ['Khi bàn giao ra khỏi ICU', 'Với thuốc chống loạn thần dùng vì kích động nguy hiểm, ghi rõ lý do, thời hạn và thời điểm đánh giá ngừng khi hết triệu chứng. Kiểm tra lại các thuốc mới khởi đầu trong đợt hồi sức để tránh tiếp tục kéo dài ngoài dự kiến.']
    ],
    source:source+'Mục 1–2, 15.1–15.3, 22 và 24.',
    refs:['15.1','15.2','15.3']
  },
  {
    id:'pregnancy',
    title:'Thai kỳ và sau sinh',
    subtitle:'Chọn mốc cân nặng, đọc chức năng thận và đánh giá lại sau sinh',
    keywords:'mang thai sản phụ tiền sản giật hậu sản cho con bú CrCl creatinin gentamicin magnesi sulfat magie MgSO4 LMWH anti-Xa lamotrigin levetiracetam',
    sections:[
      ['Xác định tuổi thai và mốc cân nặng', 'Ghi cả cân trước mang thai, cân hiện tại và tuần thai. Thể tích huyết tương và mức lọc cầu thận có thể tăng khoảng 40–50%. Một thuốc thải chủ yếu qua thận có thể đạt nồng độ thấp hơn dù liều không đổi.'],
      ['Đọc creatinin theo thai kỳ', 'Creatinin thường thấp hơn ngoài thai kỳ. Mục 16.1 lưu ý tránh dùng eGFR theo MDRD hoặc CKD-EPI để chỉnh liều trong thai kỳ. Nếu buộc phải ước tính bằng Cockcroft–Gault, tài liệu dùng cân trước mang thai.'],
      ['Ví dụ về hai giá trị CrCl', 'Ở thai phụ 30 tuổi, thai 32 tuần, creatinin 0,5 mg/dL, ví dụ dùng cân trước mang thai 58 kg cho CrCl 150,6 mL/phút. Dùng cân hiện tại 70 kg cho 181,8 mL/phút. Cả hai là ước tính và cách chọn cân cho gentamicin hay heparin trọng lượng phân tử thấp vẫn chưa thống nhất.'],
      ['Nếu cần đo CrCl qua nước tiểu', 'Các hướng dẫn được trích trong mục 21 có ý kiến khác nhau. Đồng thuận ADQI 2025 cho phép dùng kết quả này để chỉnh liều, còn hướng dẫn thận học Anh 2019 lưu ý độ tin cậy và khó khăn khi thu mẫu. Ghi rõ cách đo và giới hạn khi diễn giải.'],
      ['Tiền sản giật kèm tổn thương thận', 'Khi truyền magnesi sulfat, kiểm tra lượng nước tiểu, creatinin và tổng lượng đã dùng theo thời gian. Nhãn được trích dẫn có giới hạn riêng cả khi nước tiểu dưới 0,5 mL/kg/giờ. Rà soát nồng độ magnesi, phản xạ và hô hấp vì các nguồn chưa thống nhất về ngưỡng độc.'],
      ['Chống đông quanh thời điểm sinh', 'Với heparin trọng lượng phân tử thấp, tài liệu không đề nghị đo anti-Xa thường quy. Suy thận, béo phì và van tim cơ học là các tình huống cần xem xét riêng. Trước gây tê trục thần kinh, đối chiếu loại thuốc, mức liều, giờ dùng cuối và kế hoạch rút ống thông.'],
      ['Đánh giá lại ngay sau sinh', 'Hoạt tính enzym có thể trở lại gần mức trước thai kỳ sau khoảng hai tuần, trong khi albumin và thể tích huyết tương có thể cần khoảng năm tuần. Xem lại sớm lamotrigin, levetiracetam và thuốc thải qua thận từ những ngày đầu sau sinh. Nếu cho con bú, cần kiểm tra riêng từng thuốc vì bản gộp đã lược bảng tra đầy đủ.']
    ],
    source:source+'Mục 16.1–16.3, 21–24.',
    refs:['16.1','16.2','16.3','21','24']
  },
  {
    id:'cardiac',
    title:'Sốc tim và suy tim cung lượng thấp',
    subtitle:'Tưới máu gan, thận và ruột ảnh hưởng liều theo những cách khác nhau',
    keywords:'huyết động cung lượng tim thấp tưới máu digoxin lidocain milrinon dobutamin amiodaron propofol midazolam furosemid ticagrelor morphin vancomycin',
    sections:[
      ['Tách hai quyết định về liều', 'Sốc tim có thể làm giảm cả thể tích phân bố lẫn khả năng thải thuốc. Với digoxin hoặc lidocain, cần xem xét lại cả lượng thuốc ban đầu và liều duy trì. Đây là ngoại lệ quan trọng khi áp dụng nguyên tắc chung về liều nạp.'],
      ['Xem lại đường dùng khi tưới máu kém', 'Tưới máu ruột giảm có thể khiến hấp thu đường uống khó dự đoán. Ví dụ, sinh khả dụng của furosemid uống trong tài liệu dao động từ 10 đến 90%. Khi dùng vận mạch, hấp thu dưới da cũng có thể thiếu ổn định, dù số liệu về mức độ ảnh hưởng còn khác nhau.'],
      ['Gan ứ huyết hoặc thiếu oxy', 'Lưu lượng máu qua gan giảm có thể làm giảm thanh thải của thuốc phụ thuộc nhiều vào tưới máu gan. Với lidocain, xem lại tốc độ truyền và thời gian đã truyền. Với amiodaron tĩnh mạch, theo dõi huyết áp theo tốc độ truyền và kiểm tra men gan.'],
      ['Khi chức năng thận thay đổi', 'CrCl ước tính lúc sốc có thể cao hơn khả năng thanh thải thực tế. Sau hồi sức, mối tương quan này có thể đổi chiều. Đánh giá lại chức năng thận khi huyết động thay đổi, đặc biệt với vancomycin và milrinon.'],
      ['Ví dụ về cách đọc bảng milrinon', 'Ở ca mục 17.2, khi đối chiếu bảng với CrCl đã chuẩn hóa 35 mL/phút/1,73 m², tốc độ nội suy từ bảng trên nhãn cao hơn khoảng được các chuyên gia dùng trong sốc tim. Mục 24 xếp phép nội suy này vào nhóm ước tính. Khi kèm tổn thương thận cấp, bảng phối hợp ở mục 22 ưu tiên xem xét dobutamin.'],
      ['Phân biệt thuốc chậm tác dụng với thuốc tồn lưu', 'Morphin có thể làm giảm phơi nhiễm ticagrelor đường uống. Trong khi đó, thanh thải propofol giảm và bán thải midazolam kéo dài có thể khiến an thần lâu hơn. Xem lại đường dùng, tương tác và thời điểm dùng trước khi quy thay đổi đáp ứng cho liều.'],
      ['Khi tưới máu và ứ dịch thay đổi', 'Sau dùng lợi tiểu, mục 17.3 đánh giá đáp ứng qua natri niệu giờ thứ hai hoặc lượng nước tiểu theo giờ. Khi huyết động cải thiện hoặc chuyển sang rút dịch, rà soát lại cân nặng, chức năng thận, đường dùng và các thuốc điều trị mạn đã tạm ngừng.']
    ],
    source:source+'Mục 1–3, 17.1–17.3, 22–24.',
    refs:['17.1','17.2','17.3','23','24']
  },
  {
    id:'transplant',
    title:'Ghép tạng và suy giảm miễn dịch',
    subtitle:'Đọc nồng độ đáy và lập kế hoạch khi thêm hoặc ngừng thuốc tương tác',
    keywords:'CNI mTOR tacrolimus ciclosporin sirolimus everolimus mycophenolat voriconazol posaconazol azol letermovir rifampicin ganciclovir foscarnet CYP3A ghép thận gan tim',
    sections:[
      ['Xác định tạng ghép và thời gian sau ghép', 'Với thuốc ức chế calcineurin như tacrolimus, ciclosporin và nhóm ức chế mTOR, cần dựa vào nồng độ đo được để chỉnh liều. Đích tacrolimus khác nhau theo tạng ghép, giai đoạn sau ghép và phác đồ phối hợp. Mức lọc cầu thận đơn độc chưa đủ để chọn liều.'],
      ['Kiểm tra dạng thuốc trước khi so sánh', 'Hỏi rõ tên chế phẩm, đường dùng và thời điểm đổi dạng thuốc. Tacrolimus uống, dạng phóng thích kéo dài và dạng truyền liên tục có cách quy đổi riêng. Hai dạng mycophenolat mofetil và mycophenolat natri bao tan ở ruột cũng không thể thay thế trực tiếp theo số mg.'],
      ['Khi thêm thuốc kháng nấm', 'Voriconazol và posaconazol có thể làm tăng mạnh nồng độ tacrolimus. Cần rà soát tương tác ngay khi bắt đầu và kiểm tra nồng độ đáy trong 1–3 ngày theo tài liệu. Mục 23 đặc biệt lưu ý nhãn chống chỉ định phối hợp sirolimus với posaconazol.'],
      ['Tương tác có thể tăng dần', 'Với letermovir, ví dụ trong mục 18.1 cho thấy tỷ số nồng độ trên liều tacrolimus tăng 22% ở ngày 2–4 và 81% ở ngày 12–14. Một kết quả sớm chưa phản ánh toàn bộ diễn biến. Số liệu còn khác nhau giữa các nghiên cứu nên cần theo dõi nối tiếp.'],
      ['Tiêu chảy hoặc thiếu máu', 'Viêm ruột có thể làm tăng nồng độ đáy tacrolimus. Khi hematocrit giảm, phần thuốc tự do có thể tăng dù nồng độ đo trong máu toàn phần thấp. Kiểm tra cả hai yếu tố trước khi diễn giải một kết quả bất thường.'],
      ['Khi ngừng hoặc đổi thuốc tương tác', 'Lúc ngừng thuốc ức chế chuyển hóa, nồng độ thuốc chống thải ghép có thể giảm nếu vẫn giữ mức liều đã điều chỉnh trước đó. Rifampicin, phenytoin và carbamazepin cũng có thể làm tăng nhu cầu tacrolimus do cảm ứng enzym. Ghi kế hoạch đo lại nồng độ ngay từ lúc thay đổi phối hợp.'],
      ['Tách riêng thuốc kháng vi sinh vật', 'Ganciclovir và valganciclovir có bảng chỉnh theo CrCl. Riêng foscarnet dùng CrCl theo mL/phút/kg, cần kiểm tra đơn vị trước khi tra bảng. Khi có nhiễm khuẩn huyết, mục 24 nêu chưa có hướng dẫn thống nhất về điều chỉnh thuốc ức chế miễn dịch.']
    ],
    source:source+'Mục 1, 18.1–18.2 và 22–24.',
    refs:['18.1','18.2','23','24']
  },
  {
    id:'neuro',
    title:'Hồi sức thần kinh',
    subtitle:'Phân biệt liều cấp cứu với duy trì, nhận diện thải thuốc nhanh và tương tác',
    keywords:'chấn thương sọ não xuất huyết dưới nhện ARC mCrCl trạng thái động kinh co giật ESETT fosphenytoin phenytoin levetiracetam valproat carbapenem nimodipin mannitol propofol',
    sections:[
      ['Tìm tăng thanh thải thận', 'Tăng thanh thải thận (ARC) thường gặp sau chấn thương sọ não và xuất huyết dưới nhện. Mục 19.1 nêu số đo CrCl qua nước tiểu 147,9 mL/phút trong khi Cockcroft–Gault ước tính 109,1 mL/phút. Nếu chỉ dựa vào ước tính, có thể bỏ sót nguy cơ thải thuốc quá nhanh.'],
      ['Tách điều trị cơn khỏi dự phòng', 'Trong trạng thái động kinh, phân biệt thuốc cắt cơn ban đầu với thuốc ở bậc tiếp theo và liều duy trì. Nghiên cứu ESETT được trích trong sổ tay ghi nhận hiệu quả tương đương giữa levetiracetam, fosphenytoin và valproat ở bậc hai. Lựa chọn còn phụ thuộc chức năng thận và các thuốc đang dùng.'],
      ['Đọc đúng đơn vị của fosphenytoin', 'Fosphenytoin được ghi theo mg PE, tức lượng tương đương phenytoin. Phenytoin và fosphenytoin có giới hạn tốc độ truyền khác nhau. Kiểm tra lại tên thuốc, đơn vị và thời gian truyền trước khi đối chiếu với bảng.'],
      ['Khi levetiracetam có thể bị thải nhanh', 'ARC làm tăng nguy cơ nồng độ đáy levetiracetam thấp. Các chế độ liều cao được nêu trong y văn có thể vượt mức trên nhãn và bằng chứng về kết cục còn trái chiều. Xem lại CrCl đo được và nồng độ thuốc nếu có, nhất là khi ARC hết hoặc xuất hiện tổn thương thận cấp.'],
      ['Ví dụ về tương tác gây mất kiểm soát cơn', 'Mục 19.1 ghi nhận nồng độ valproat giảm 67% khi phối hợp meropenem và 72% với ertapenem. Tăng liều valproat thường không khắc phục được tương tác này. Mục 22 đề nghị đánh giá lại lựa chọn kháng sinh hoặc thuốc chống co giật.'],
      ['Khi nồng độ toàn phần gây hiểu nhầm', 'Với phenytoin, ưu tiên nồng độ tự do, đặc biệt nếu albumin thấp hoặc người bệnh đang lọc máu. Mục 21 ghi nhận các nguồn dùng ngưỡng CrCl khác nhau cho hệ số hiệu chỉnh. Không dùng kết quả hiệu chỉnh như một phép đo trực tiếp.'],
      ['Rà soát thời gian điều trị', 'Phân biệt dự phòng sớm sau chấn thương sọ não với điều trị người đã có cơn. Sổ tay nêu mốc bảy ngày cho dự phòng sau chấn thương sọ não. Khi truyền propofol kéo dài, rà soát đồng thời tốc độ và thời gian truyền vì mốc cảnh báo trong tài liệu và trên nhãn có khác biệt.']
    ],
    source:source+'Mục 1, 3, 9.1, 19.1–19.3 và 21–24.',
    refs:['19.1','19.2','19.3','9.1','21','22']
  },
  {
    id:'hematology',
    title:'Sốt giảm bạch cầu hạt và hồi sức huyết học',
    subtitle:'Theo dõi phơi nhiễm kháng sinh, tương tác với azol và độc tính',
    keywords:'ung thư ANC MASCC giảm bạch cầu trung tính cefepim CAR-T piperacilin meropenem vancomycin amikacin posaconazol venetoclax methotrexat leucovorin ly giải u G6PD',
    sections:[
      ['Nhận diện nguy cơ sớm', 'Mục 20.1 dùng mốc sốt từ 38,3 °C một lần hoặc từ 38,0 °C kéo dài một giờ, cùng số lượng bạch cầu trung tính tuyệt đối (ANC) từ 500/µL trở xuống. Điểm MASCC dưới 21 gợi ý nguy cơ cao. Tài liệu nhấn mạnh khởi trị kháng sinh trong giờ đầu.'],
      ['Vì sao cùng một liều có thể cho nồng độ thấp?', 'Thể tích phân bố và thanh thải có thể cùng tăng. Với cefepim, tài liệu nêu thể tích phân bố 26,4 so với 18,4 L và thanh thải 12,9 so với 8,6 L/giờ. Cần xem riêng khả năng đạt nồng độ ban đầu và khả năng duy trì nồng độ giữa các lần dùng.'],
      ['Đánh giá cách truyền beta-lactam', 'Khi CrCl cao hoặc nồng độ ức chế tối thiểu (MIC) của vi khuẩn cao, thời gian duy trì nồng độ thuốc trên MIC có thể ngắn. Các thử nghiệm về truyền kéo dài riêng ở người sốt giảm bạch cầu hạt cho kết quả khác nhau. Đối chiếu MIC, chức năng thận và nồng độ thuốc nếu đo được trước khi suy rộng từ mô hình.'],
      ['Khi bạch cầu hồi phục', 'Vancomycin chỉ được bổ sung khi có chỉ định. Thanh thải có thể tăng trong giai đoạn giảm bạch cầu, nên cần đánh giá phơi nhiễm theo AUC. Khi ANC hồi phục, xem lại liều duy trì và chức năng thận thay vì tiếp tục mặc định lịch cũ.'],
      ['Nếu xuất hiện lú lẫn mới', 'Ở người dùng cefepim, chú ý nguy cơ độc thần kinh, đặc biệt sau liệu pháp tế bào CAR-T. Mục 22 nêu cần kiểm tra CrCl, đo nồng độ đáy và đánh giá lại lựa chọn kháng sinh. Các ngưỡng đáy cảnh báo khác nhau giữa nghiên cứu và không đủ để chẩn đoán riêng lẻ.'],
      ['Kháng nấm và thuốc điều trị ung thư', 'Khi sốt kéo dài, mục 20.1 nêu mốc 4–7 ngày để xem xét kháng nấm kinh nghiệm. Nếu bắt đầu posaconazol ở người dùng venetoclax, cần rà soát tương tác ngay và lập kế hoạch khi ngừng azol. Ghi rõ thời điểm đổi thuốc để tránh giữ mức liều đã chỉnh sau khi tương tác giảm.'],
      ['Phân biệt hai mục tiêu xử trí nước tiểu', 'Trong hội chứng ly giải u, tài liệu lưu ý không kiềm hóa nước tiểu và cần kiểm tra thiếu G6PD trước khi cân nhắc rasburicase. Với methotrexat liều cao, mục tiêu lại gồm pH nước tiểu từ 7 trở lên. Theo dõi nồng độ methotrexat theo giờ và diễn biến creatinin để nhận biết thải chậm, từ đó đối chiếu phác đồ leucovorin.']
    ],
    source:source+'Mục 20.1–20.3 và 21–24.',
    refs:['20.1','20.2','20.3','21','24']
  }
];
