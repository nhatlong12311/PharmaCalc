// Adult ICU handbook, part B. The examples illustrate interpretation only.
const book = 'Sổ tay ICU tình huống đặc biệt · ';

export const physiologyGuide = [
  {
    id: 'arc',
    title: 'Tăng thanh thải thận (ARC)',
    subtitle: 'Khi nào creatinin bình thường vẫn đi kèm thải thuốc quá nhanh?',
    keywords: 'ARC ARCTIC chấn thương sọ não bỏng nhiễm khuẩn huyết mCrCl niệu eGFR thiếu liều beta-lactam cefepim',
    sections: [
      ['Nhận ra người có nguy cơ', 'Ở người trẻ bị chấn thương, bỏng, bệnh thần kinh cấp hoặc nhiễm khuẩn huyết, thận có thể thải thuốc rất nhanh dù creatinin máu bình thường hoặc thấp. Với thuốc thải nhiều qua thận, cùng một lịch dùng có thể tạo ra nồng độ thấp hơn dự kiến.'],
      ['Sàng lọc trước khi đo', 'Khi creatinin máu bình thường, điểm ARCTIC từ 6 gợi ý nguy cơ cao. Thang điểm giúp chọn người cần đo thêm. Điểm thấp vẫn có thể bỏ sót ARC, cũng như công thức ước tính có thể đánh giá thấp mức thanh thải thực.'],
      ['Đọc đúng đơn vị của CrCl', 'Sổ tay dùng độ thanh thải creatinin đo từ nước tiểu (mCrCl) trong 8–24 giờ. Kiểm tra thời gian thu, thể tích nước tiểu và đơn vị creatinin. Ngưỡng ARC từ 130 mL/phút/1,73 m² áp dụng sau chuẩn hóa theo diện tích da. Khi tra thuốc, kiểm tra riêng xem nhãn yêu cầu mL/phút hay giá trị chuẩn hóa.'],
      ['Ví dụ đo trong 8 giờ', 'Nam 35 tuổi bị chấn thương, nặng 70 kg, cao 170 cm, creatinin máu 0,6 mg/dL. Với 1.400 mL nước tiểu trong 8 giờ và creatinin niệu 45 mg/dL, mCrCl là 218,8 mL/phút, tương ứng 209 mL/phút/1,73 m². Cockcroft–Gault chỉ ước tính được 170 mL/phút.'],
      ['Xem lại từng thuốc', 'Với beta-lactam, xem thời gian truyền và khả năng duy trì nồng độ tự do trên nồng độ ức chế tối thiểu (MIC). Bảng 9.3 nêu các cách truyền khác nhau theo thuốc và MIC. Nhiều cách dùng nằm ngoài nhãn và chưa có thử nghiệm xác nhận lợi ích lâm sàng khi chỉnh theo ARC.'],
      ['Đừng bỏ qua nguy cơ tích lũy', 'Ngay cả ở người có ARC, sổ tay ghi nhận nguy cơ quá liều cefepim khi truyền liên tục liều cao. Nếu xuất hiện lú lẫn mới, cần đánh giá lâm sàng, kiểm tra lại CrCl và xem xét đo nồng độ cefepim.'],
      ['Theo dõi diễn biến', 'ARC có thể xuất hiện sớm, đạt đỉnh quanh ngày 5 và kéo dài đến vài tuần. Khi nằm ICU lâu, mất cơ cũng có thể làm mức lọc cầu thận ước tính tăng giả. Đo lại khi nghi ngờ và rà soát liều duy trì ngay khi ARC hết hoặc xuất hiện tổn thương thận cấp.']
    ],
    source: book + 'Mục 1, 3, 9.1–9.3 và 21–24.',
    refs: ['9.1', '9.2', '9.3', '24']
  },
  {
    id: 'weight',
    title: 'Béo phì và lựa chọn cân nặng',
    subtitle: 'Chọn cân cho ước tính chức năng thận, liều nạp và liều duy trì',
    keywords: 'béo phì BMI TBW IBW AdjBW LBW cân thực lý tưởng hiệu chỉnh khối nạc Cockcroft Gault eGFR aminoglycosid vancomycin propofol',
    sections: [
      ['Xác định mục đích dùng cân', 'Cân nặng dùng trong công thức ước tính chức năng thận có thể khác cân nặng dùng để tính liều thuốc. Với cùng một thuốc, cần tra riêng liều nạp theo thể tích phân bố và liều duy trì theo thanh thải.'],
      ['Phân biệt bốn loại cân', 'TBW là cân nặng thực. IBW là cân nặng lý tưởng theo chiều cao và giới. Cân hiệu chỉnh (AdjBW) trong mục 10.2 tính thêm 40% phần cân vượt IBW. Khối nạc (LBW) được ước tính riêng theo giới, cân thực và BMI.'],
      ['Tác động lên ước tính thận', 'Ở người béo phì, Cockcroft–Gault dùng TBW có thể ước tính quá cao, còn dùng IBW có thể ước tính quá thấp. Số liệu về ưu thế của AdjBW so với LBW chưa thống nhất. Nếu nhãn sử dụng mức lọc tuyệt đối, cần bỏ chuẩn hóa diện tích da của eGFR trước khi đối chiếu.'],
      ['Ví dụ một người, bốn kết quả', 'Nam 50 tuổi, cao 165 cm, nặng 120 kg, creatinin máu 1 mg/dL. Sổ tay tính CrCl lần lượt là 150 mL/phút với cân thực, 106 với cân hiệu chỉnh, 86 với khối nạc và 77 với cân lý tưởng. Khi bàn giao kết quả cần ghi cả loại cân đã chọn.'],
      ['Vancomycin và aminoglycosid', 'Bảng 10.3 dùng cân thực có giới hạn liều nạp cho vancomycin, sau đó đánh giá duy trì theo mức phơi nhiễm (AUC). Với gentamicin hoặc tobramycin, bảng nêu cân hiệu chỉnh hoặc khối nạc cho liều đầu, rồi theo dõi nồng độ.'],
      ['Khi có nhiều tình huống cùng lúc', 'Với amikacin, tài liệu béo phì và ARC dùng cân hiệu chỉnh, còn phần ECMO dùng cân thực có giới hạn. Phần sốc chưa thống nhất loại cân. Mục 21 lưu ý ghi rõ bối cảnh và đo đỉnh sau liều đầu.'],
      ['An thần và vận mạch', 'Bảng propofol phân biệt khối nạc cho liều nạp với cân lý tưởng hoặc hiệu chỉnh cho duy trì. Với noradrenalin, mục 10.1 ghi nhận tính theo cân làm tăng tổng lượng sử dụng mà không giúp đạt đích nhanh hơn. Khi xem lại liều, đối chiếu mức an thần và đáp ứng huyết động thực tế.']
    ],
    source: book + 'Mục 1, 10.1–10.3 và 21–24.',
    refs: ['10.1', '10.2', '10.3', '21']
  },
  {
    id: 'albumin',
    title: 'Giảm albumin máu',
    subtitle: 'Vì sao nồng độ toàn phần thấp vẫn có thể đi kèm độc tính?',
    keywords: 'albumin protein huyết tương fu tự do toàn phần phenytoin valproat ceftriaxon cefazolin ertapenem teicoplanin daptomycin ARC',
    sections: [
      ['Xác định phần thuốc được đo', 'Nồng độ toàn phần bao gồm cả thuốc gắn protein và thuốc tự do. Khi albumin giảm, tỷ lệ thuốc tự do có thể tăng. Nồng độ toàn phần vì thế có thể giảm dù nồng độ tự do vẫn đủ, khiến việc tăng liều chỉ dựa vào kết quả toàn phần có nguy cơ quá mức.'],
      ['Vì sao mỗi thuốc thay đổi khác nhau?', 'Giảm gắn protein có thể làm tăng cả thể tích phân bố và thanh thải tính theo nồng độ toàn phần. Với thuốc có mức chiết xuất thấp, nồng độ tự do ở trạng thái ổn định có thể thay đổi rất ít. Với thuốc gắn nhiều, thải nhanh và thể tích phân bố nhỏ, cần đặc biệt lưu ý nguy cơ thiếu phơi nhiễm.'],
      ['Đừng lấy một ngưỡng albumin làm quy tắc chung', 'Các nghiên cứu trong mục 11.1 dùng những mốc khác nhau, chẳng hạn từ 20 g/L trở xuống với ceftriaxon và dưới 30 g/L với thuốc chống co giật. Chưa có ngưỡng được thẩm định để tự động thay đổi liều cho mọi thuốc.'],
      ['Ví dụ phenytoin', 'Khi albumin là 2,0 g/dL và phenytoin toàn phần là 8 mg/L, ba hệ số trong mục 11.2 cho kết quả hiệu chỉnh lần lượt là 16, 26,7 và 11,8 mg/L. Đó là ba ước tính toàn phần đã hiệu chỉnh. Không dùng các số này để so trực tiếp với đích nồng độ tự do.'],
      ['Ưu tiên đo phần tự do', 'Với phenytoin và valproat, ưu tiên kết quả tự do đo trực tiếp, nhất là khi có suy thận hoặc lọc máu. Hệ số hiệu chỉnh phenytoin trong suy thận chưa thống nhất. Với valproat, các khoảng nồng độ tự do trong tài liệu cũng khác nhau, cần đối chiếu với phòng xét nghiệm và biểu hiện độc tính.'],
      ['Khi có thêm tăng thanh thải thận', 'Với ceftriaxon, cefazolin và ertapenem, giảm albumin đi kèm ARC có thể làm nồng độ tự do giảm nhanh giữa hai liều. Xem lại mCrCl, MIC và thời gian truyền. Mục 11.1 đề cập rút ngắn khoảng cách liều hoặc truyền liên tục đối với một số beta-lactam gắn protein cao.'],
      ['Hai điểm dễ bỏ sót', 'Với teicoplanin, bảng 11.3 ghi nhận đáy toàn phần thấp hơn trong khi đáy tự do không khác, nên cách chỉnh liều nạp còn chưa thống nhất. Sổ tay không ủng hộ truyền albumin chỉ để thay đổi dược động học và lưu ý công thức hiệu chỉnh phenytoin mất giá trị sau truyền albumin.']
    ],
    source: book + 'Mục 3, 11.1–11.3, 21, 22 và 24.',
    refs: ['11.1', '11.2', '11.3', '21']
  },
  {
    id: 'burns',
    title: 'Bỏng nặng',
    subtitle: 'Nhận diện thời điểm chuyển từ sốc bỏng sang tăng chuyển hóa',
    keywords: 'bỏng nặng TBSA hồi sức dịch tăng chuyển hóa mCrCl ARC protein AAG vancomycin succinylcholin giãn cơ rocuronium',
    sections: [
      ['Đặt thời điểm dùng thuốc lên diễn biến bỏng', 'Mục 12 đề cập bỏng từ 20% diện tích cơ thể (TBSA). Ghi cân nặng trước bỏng, thời gian từ lúc bỏng, giai đoạn hồi sức và tình trạng thận. Cùng một diện tích bỏng có thể đi kèm mức thải thuốc rất khác nhau theo từng ngày.'],
      ['Giai đoạn sốc bỏng', 'Trong khoảng 48 giờ đầu, thể tích phân bố có thể tăng trong khi thanh thải giảm. Thuốc phân bố rộng hơn dễ tạo nồng độ ban đầu thấp, nhưng thải trừ chậm có thể gây tích lũy sau nhiều lần dùng. Cần tách đánh giá liều nạp khỏi liều duy trì.'],
      ['Khi chuyển sang tăng chuyển hóa', 'Giai đoạn chuyển tiếp thường nằm trong khoảng từ 48 giờ đến ngày 5. Thanh thải có thể tăng mạnh, đặc biệt nếu xuất hiện ARC. Diện tích bỏng không dự báo được ARC, nên xem CrCl đo từ nước tiểu và nồng độ thuốc khi có.'],
      ['Ví dụ ngày thứ 10', 'Ca minh họa nặng 70 kg, bỏng 40% diện tích cơ thể, có mCrCl 160 mL/phút ở ngày 10. Mô hình trong mục 12.2 ước tính thanh thải vancomycin 8,68 L/giờ. Số đo thận và mức phơi nhiễm vancomycin trong ngày giúp xem lại liều duy trì, tránh suy liều chỉ từ con số 40%.'],
      ['Protein gắn thuốc thay đổi hai chiều', 'Albumin có thể giảm trong khi glycoprotein acid alpha-1 (AAG) tăng. Vì vậy, tỷ lệ tự do của phenytoin có thể tăng nhưng của lidocain lại giảm. Với phenytoin, ưu tiên đo nồng độ tự do.'],
      ['Thuốc giãn cơ có nguy cơ riêng', 'Tài liệu nêu chống chỉ định succinylcholin sau pha cấp do nguy cơ tăng kali. Khoảng 24–48 giờ sau bỏng còn chưa rõ. Tài liệu khuyến cáo tránh dùng sau 48 giờ, với nguy cơ tăng kali đạt đỉnh khoảng ngày 7–10. Từ khoảng một tuần có thể giảm đáp ứng với thuốc giãn cơ không khử cực, cần đánh giá bằng kích thích chuỗi bốn (TOF).'],
      ['Khi phải hồi sức lại', 'Nhiễm khuẩn huyết hoặc phẫu thuật có thể đưa người bệnh trở lại pha hồi sức. Khi đó cần đánh giá lại thể tích phân bố, mCrCl và các thuốc đang dùng theo pha tăng chuyển hóa. Nếu có thêm CRRT, xét cả thanh thải còn lại của cơ thể và phần do máy lọc.']
    ],
    source: book + 'Mục 1, 12.1–12.3 và 22–24.',
    refs: ['12.1', '12.2', '12.3', '22']
  },
  {
    id: 'shock',
    title: 'Sốc nhiễm khuẩn và hồi sức dịch',
    subtitle: 'Từ liều kháng sinh đầu tiên đến khi hết sốc và rút dịch',
    keywords: 'sốc nhiễm khuẩn nhiễm trùng hồi sức dịch Vd AKI beta-lactam vancomycin gentamicin amikacin vận mạch noradrenalin',
    sections: [
      ['Hai câu hỏi ngay lúc hồi sức', 'Kháng sinh cần đạt nồng độ sớm trong khi chức năng thận có thể thay đổi nhanh. Xem riêng thể tích phân bố để đánh giá liều đầu và khả năng thải thuốc để đánh giá những liều sau. Mục 13.1 lưu ý thể tích phân bố của thuốc tan trong nước có thể tăng tới gấp đôi.'],
      ['Ví dụ gentamicin', 'Trong ví dụ ở mục 13.2, cùng mức 7 mg/kg cho đỉnh dự đoán 24,1 mg/L khi thể tích phân bố là 0,29 L/kg, nhưng chỉ 14,6 mg/L khi tăng lên 0,48 L/kg. Ví dụ giải thích vì sao nồng độ đầu có thể thấp khi hồi sức dịch. Đây là kết quả dự đoán, cần đối chiếu với mẫu đo.'],
      ['Tổn thương thận cấp trong ngày đầu', 'Sổ tay nêu việc trì hoãn giảm liều beta-lactam theo thận 24–48 giờ đầu trong sốc nhiễm khuẩn vì tổn thương thận có thể hồi phục sớm. Mục 24 lưu ý bằng chứng chỉ từ quan sát. Mốc này cần được đối chiếu với diễn biến thận và nguy cơ tích lũy của từng thuốc.'],
      ['Phân biệt các nhóm kháng sinh', 'Với beta-lactam, tài liệu đề cập truyền kéo dài hoặc liên tục sau liều nạp. Nhiều cách truyền này nằm ngoài nhãn và một số liều nạp chỉ dựa trên mô phỏng. Với vancomycin và aminoglycosid, đánh giá liều kế tiếp theo nồng độ thay vì áp dụng mốc trì hoãn của beta-lactam.'],
      ['Kiểm tra đường dùng và cách ghi liều', 'Trong sốc, đặc biệt khi dùng vận mạch, hấp thu dưới da có thể khó dự đoán. Cần xem lại đường dùng của các thuốc thiết yếu. Với noradrenalin, kiểm tra nhãn và cách ghi nồng độ pha theo dạng base hay muối tartrat trước khi đối chiếu tốc độ bơm.'],
      ['Tìm dấu hiệu phơi nhiễm quá mức', 'Mục 13.1 ghi nhận đỉnh amikacin trên 80 mg/L đi kèm tử vong cao hơn trong số liệu được dẫn. Đây là mối liên quan quan sát được. Không suy ra rằng đỉnh càng cao càng tốt hoặc áp dụng mức đỉnh này cho mọi phác đồ.'],
      ['Sau khi hết sốc', 'Khi rút dịch, thể tích phân bố có thể thu hẹp, đồng thời thận lại có thể tăng thanh thải quanh ngày 5. Hai thay đổi này tác động khác nhau lên nồng độ ban đầu và nồng độ giữa các liều. Xem lại cân nặng, cân bằng dịch, mCrCl và nồng độ thuốc trước khi tiếp tục lịch cũ.']
    ],
    source: book + 'Mục 1, 3, 13.1–13.3 và 21–24.',
    refs: ['13.1', '13.2', '13.3', '22', '24']
  },
  {
    id: 'temperature',
    title: 'Hạ thân nhiệt và kiểm soát thân nhiệt đích',
    subtitle: 'Đánh giá tích lũy khi làm lạnh và thay đổi nhu cầu thuốc khi làm ấm',
    keywords: 'hạ thân nhiệt làm lạnh làm ấm TTM sau ngừng tim CYP an thần chống run giãn cơ kali insulin heparin UFH aPTT',
    sections: [
      ['Xác định giai đoạn kiểm soát nhiệt độ', 'Ghi nhiệt độ hiện tại, nhiệt độ đích và thời điểm bắt đầu làm ấm. Thanh thải một số thuốc chuyển hóa qua hệ enzym CYP giảm khi làm lạnh. Tác động này có thể kéo dài khi nhiệt độ đã tăng trở lại.'],
      ['Không suy ra một tỷ lệ giảm chung', 'Ở 33–34°C, số liệu trên người trong sổ tay ghi nhận thanh thải fentanyl 726 so với 1.331 mL/phút, trong khi mức thay đổi của propofol nhỏ hơn. Số liệu về midazolam còn trái chiều. Phép ước tính theo từng độ giảm nhiệt chủ yếu dựa trên dữ liệu tiền lâm sàng và chưa được thẩm định để chọn liều.'],
      ['An thần và chống run', 'Đối chiếu tốc độ truyền với thang an thần, mức độ run và thời gian đã truyền. Mục 14.3 mô tả cách chống run theo bậc, bắt đầu từ các biện pháp nền như làm ấm da bề mặt. Tác dụng an thần tích lũy có thể làm chậm đánh giá thần kinh sau khi làm ấm.'],
      ['Giãn cơ và chống co giật', 'Thuốc giãn cơ có thể tác dụng kéo dài và kích thích chuỗi bốn (TOF) kém tin cậy khi lạnh. Tài liệu nhấn mạnh theo dõi điện não khi dùng giãn cơ. Nếu đang dùng phenytoin, lưu ý nguy cơ tích lũy và theo dõi nồng độ tự do qua cả giai đoạn làm ấm.'],
      ['Chống đông khi nhiệt độ thay đổi', 'Nhu cầu heparin không phân đoạn có thể giảm trong giai đoạn lạnh. Mục 14.1 nêu theo dõi aPTT mỗi 6 giờ. Khi bắt đầu làm ấm, cần đánh giá lại tác dụng chống đông thay vì mặc định giữ tốc độ truyền trước đó.'],
      ['Kali và đường huyết lúc làm ấm', 'Kali máu có thể hạ khi lạnh rồi tăng trở lại lúc làm ấm. Mục 14.1 lưu ý ngừng bù kali trước khi làm ấm. Mục 24 ghi nhận chưa thống nhất về đích kali. Nhu cầu insulin cũng có thể giảm, nên rà soát đồng thời đường huyết, kali máu và các dịch đang truyền.'],
      ['Các thuốc còn thiếu dữ liệu', 'Với vancomycin và aminoglycosid, số liệu khi làm lạnh chưa nhất quán, cần dựa vào nồng độ đo được. Sổ tay chưa tìm thấy dữ liệu dược động học khi làm lạnh cho meropenem, piperacilin–tazobactam và enoxaparin. Tránh lấy mức giảm thanh thải của thuốc an thần để suy liều cho các thuốc này.']
    ],
    source: book + 'Mục 1, 14.1–14.3 và 22–24.',
    refs: ['14.1', '14.2', '14.3', '24']
  }
];
