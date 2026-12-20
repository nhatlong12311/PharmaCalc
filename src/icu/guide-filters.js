// Adult ICU guide, part A. Section keys refer to src/special/book.json.
const book = 'Sổ tay chỉnh liều thuốc ở ICU theo tình huống đặc biệt (bản gộp)';

export const filterGuide = [
  {
    id: 'crrt',
    title: 'Lọc máu liên tục (CRRT)',
    subtitle: 'Tra CL ngoài thận · Đo CrCl niệu · Tính liều duy trì từng bước',
    keywords: 'ví dụ 1750 1.750 76,25 878,4 880 89,25 1028,16 1.028,16 CVVH CVVHD CVVHDF Sc SA Qeff Qnet Qd Qpre Qpost Quf Hct dịch thải đối lưu khuếch tán bù trước màng tồn dư FrEC meropenem vancomycin digoxin linezolid',
    sections: [
      ['Tách ba đường thải thuốc', 'CL toàn phần = CL ngoài thận + CL thận tồn dư + CL qua lọc trung bình.\nĐộ thanh thải (CL) cho biết mỗi phút cơ thể làm sạch thuốc khỏi bao nhiêu mL huyết tương tương đương. Cộng các thành phần của cùng thuốc, cùng khoảng thời gian và cùng đơn vị.\nTrước khi tính, ghi tên thuốc, chỉ định, liều và giờ truyền. Lấy số liệu nước tiểu, creatinin máu, phương thức lọc, các dòng dịch thực nhận và thời gian máy chạy.'],
      ['Tra CL ngoài thận ở đâu?', 'Tra chuyên luận dược động học hoặc nghiên cứu ở người bệnh tương tự. Tìm CL ngoài thận (nonrenal clearance), gồm chuyển hóa và bài tiết qua các đường như mật. Xem rõ tổn thương thận cấp hay suy thận mạn.\nBảng dưới đối chiếu sổ tay ICU §4.1, bảng hệ số trong Tính liều thuốc trong CRRT §4 và các mô hình riêng trong tài liệu Gan §14.7–14.9. Mỗi dòng ghi điều kiện áp dụng và nguồn tra cứu.',{lookup:true,
        detail:'Khi nguồn chỉ cho CL toàn phần',
        extra:'Nếu nghiên cứu không có lọc máu, có thể lấy CL toàn phần trừ CL thận của chính thuốc khi cả hai cùng cách đo, cùng thời điểm và cùng đối tượng. Khi đang CRRT còn phải trừ phần qua máy. Thiếu dữ liệu tách riêng thì chỉ báo cáo phần đã biết.\nCL ngoài quả lọc = CL ngoài thận + CL thận tồn dư. Chỉ cộng thêm CL qua lọc. Với vancomycin, mô hình Matzke ước tính tổng ngoài quả lọc bằng 3,66 + 0,689 × CrCl niệu (mL/phút). Không cộng thêm 16 hoặc phần thận lần nữa.\nNếu TDM đã cho CL toàn phần khi đang lọc, không cộng lại CL qua máy. Phương trình meropenem theo lượng nước tiểu ở ICU §4.1 cũng không cho riêng CL thận tồn dư.'}],
      ['Đo CrCl khi còn nước tiểu', 'CrCl niệu (mL/phút) = (UCr × V) / (SCr × t).\nUCr là creatinin niệu, SCr là creatinin máu đại diện cho cùng khoảng thu. Quy về cùng đơn vị. V là toàn bộ nước tiểu thu được (mL), t là thời gian thu thực (phút). Nếu UCr theo mmol/L và SCr theo µmol/L, nhân UCr với 1.000 trước khi chia.\nNếu bỏ sót mẫu, SCr thay đổi nhanh hoặc máy vừa đổi chế độ, cần xem lại độ tin cậy và đo lại khi phù hợp. Lượng nước tiểu đơn độc không cho biết CrCl.'],
      ['Đổi CrCl thành CL thận của thuốc', 'CL thận tồn dư ≈ CL thận bình thường của thuốc × CrCl niệu / 120.\nƯu tiên CL thận đo được của chính thuốc. Nếu thiếu, công cụ CRRT dùng mô hình tỷ lệ với CrCl tham chiếu 120 mL/phút. Đây là giả định của mô hình, có thể sai khi thận biến động nhanh hoặc thuốc có bài tiết ống thận đáng kể. Có thể ước tính CL thận bình thường bằng CL toàn phần bình thường × tỷ phần thải nguyên dạng qua thận (fe).\nChỉ đặt phần thận bằng 0 khi xác nhận vô niệu. Không cộng trực tiếp CrCl, eGFR hoặc số mL nước tiểu vào CL thuốc.'],
      ['Tính phần do máy lọc', 'Dùng mL/giờ cho các dòng dịch. Quf = bù trước màng + bù sau màng + rút ròng (Qnet). Qd là dịch thẩm tách. SC là hệ số sàng, SA là hệ số bão hòa của thuốc.\nCVVH · CL = SC × Quf × F / 60\nCVVHD · CL = SA × (Qd + Qnet) / 60\nCVVHDF · CL = (SC × Quf × F + SA × Qd) / 60\nKết quả là mL/phút khi máy chạy. F = 1 nếu chỉ bù sau màng. Khi bù trước màng, F = Qp / (Qp + Qpre), với Qp là lưu lượng huyết tương và Qpre là dịch bù trước màng.\nVí dụ CVVH với máu 200 mL/phút, Hct 30%, SC 0,9, bù 2.000 mL/giờ và rút 100 mL/giờ. Qp = 8.400. Bù sau màng cho 31,5 mL/phút. Bù trước màng làm loãng máu, F = 8.400 / 10.400 ≈ 0,808 nên CL chỉ còn 25,4 mL/phút.',{
        detail:'Bù trước màng, hệ số thuốc và cách đọc máy',
        extra:'Qp (mL/giờ) = lưu lượng máu (mL/phút) × 60 × (1 − Hct/100) khi nhập Hct theo %.\nTrong bảng ICU §4.2, Quf chỉ lượng rút ròng. Công cụ ký hiệu phần đó là Qnet. Chỉ tính một lần.\nCVVH dùng đối lưu, CVVHD chủ yếu khuếch tán, CVVHDF kết hợp cả hai. Ưu tiên SC và SA đo được. Ở CVVHDF, §4.2 cho phép ước tính SA bằng SC khi thiếu SA và Qd ≤ 2 L/giờ.\nThuốc thân nước, gắn protein ít và có thể tích phân bố (Vd) nhỏ thường dễ lọc. Vd dưới 0,3 L/kg gợi ý dễ lọc. Gắn protein trên 80–90% hoặc Vd trên 1 L/kg thường làm giảm lượng thuốc có thể lọc.'}],
      ['Hiệu chỉnh theo giờ chạy thực', 'CL lọc trung bình = CL lọc khi chạy × giờ chạy / 24.\nKhi máy dừng, CL qua máy bằng 0. Nếu có nhiều mức lọc, cộng từng tích CL × số giờ rồi chia 24. Không nhân lại nếu đã dùng dịch thải trung bình ngày. Giữ riêng phần thận và ngoài thận.\nFrEC = CL lọc trung bình / CL toàn phần. Trên 25–30% gợi ý máy có ảnh hưởng đáng kể. Không dùng tỷ lệ này làm phần trăm chỉnh liều.'],
      ['Từ CL toàn phần đến liều duy trì', 'CL (L/giờ) = CL (mL/phút) × 0,06.\nTruyền tĩnh mạch liên tục ổn định · Tốc độ (mg/giờ) = Css đích (mg/L) × CL (L/giờ). Nhân 24 để ra mg/24 giờ.\nTheo AUC₂₄ · Liều tĩnh mạch (mg/24 giờ) = AUC₂₄ đích (mg·giờ/L) × CL (L/giờ). AUC₂₄ đã bao gồm thời gian.\nChọn một phương pháp phù hợp với thuốc. Ghép nồng độ toàn phần hoặc tự do với CL tương ứng. Hai cách trên giả định dược động học tuyến tính và CL ổn định.',{
        detail:'Hai cách ước tính khác ở mục 4.2',
        extra:'Theo tỷ lệ CL · Liều ngày ≈ liều ngày thông thường × CL toàn phần / CL bình thường. Dùng cùng đường dùng, cùng đích và đơn vị CL.\nTheo FrEC · Liều ngày ≈ liều ngày khi vô niệu không lọc / (1 − FrEC). Chỉ dùng khi phù hợp với nền vô niệu và FrEC nhỏ hơn 1, ở dạng phân số. Không dùng cách này cho ví dụ còn nước tiểu.'}],
      ['Ví dụ tính CL toàn phần và liều duy trì','Đổi tình trạng bài niệu hoặc số giờ chạy máy để xem thành phần nào thay đổi.',{practice:true}],
      ['Kiểm tra trước khi chọn phác đồ', 'Liều nạp phụ thuộc chủ yếu vào Vd. Tránh giảm chỉ vì đang lọc và lưu ý ngoại lệ như digoxin. Xem bảng liều của thuốc ở ICU §4.4 và nguy cơ thiếu beta-lactam trong 24–48 giờ đầu. Trừ cefiderocol, các liều CRRT trong bảng này đều ngoài nhãn.\nNếu có thể, theo dõi nồng độ thuốc (TDM) sau 24–48 giờ, riêng vancomycin trong 24 giờ đầu. Ghi giờ lấy mẫu và giờ thay màng. Đánh giá lại khi thận hồi phục, máy dừng trên 4–6 giờ/ngày, chạy lại hoặc đổi cài đặt.']
    ],
    source: book + ' · Mục 4.1–4.5, 9.2, 21 và 25. Tính liều thuốc trong CRRT · Mục 3–4. Chỉnh liều thuốc ở suy gan · Mục 14.7–14.9.',
    refs: ['4.1', '4.2', '4.3', '4.4', '4.5']
  },
  {
    id: 'ihd',
    title: 'Lọc máu theo phiên',
    subtitle: 'Phân biệt IHD và PIRRT/SLED, thời điểm lấy mẫu và hiện tượng dội sau lọc',
    keywords: 'ngắt quãng chạy thận nhân tạo kéo dài màng thông lượng cao liều bổ sung dội sau lọc vancomycin gentamicin meropenem',
    sections: [
      ['Đặt giờ thuốc cạnh giờ lọc', 'Ghi giờ dùng liều gần nhất, giờ bắt đầu và kết thúc thực tế, loại màng, lưu lượng máu, dịch thẩm tách và thời gian đến phiên sau. Với lọc ngắt quãng kéo dài (PIRRT/SLED), tài liệu mô tả phiên 6–12 giờ. Thời gian tiếp xúc dài có thể khiến lượng thuốc mất đi khác nhiều so với một phiên IHD thông thường.'],
      ['Phân biệt trong phiên và giữa hai phiên', 'Thuốc dễ bị lọc có thể thải nhanh trong phiên rồi thải rất chậm khi máy ngừng. Trong ví dụ vancomycin ở người 70 kg, thời gian bán thải là 4,4 giờ trong phiên và 77 giờ giữa các phiên. Hai giai đoạn này cần được xem xét riêng khi lên lịch thuốc.'],
      ['Ước lượng thuốc dễ mất', 'Thuốc gắn nhiều protein hoặc phân bố sâu vào mô thường ít bị loại hơn. Tuy nhiên, màng thông lượng cao có thể loại thuốc nhiều hơn các số liệu cũ. Cần kiểm tra bảng của đúng thuốc, loại màng và chức năng thận còn lại, nhất là với tổn thương thận cấp vì nhiều dữ liệu IHD đến từ người suy thận mạn ổn định.'],
      ['Phân biệt liều đầu, liều thường kỳ và liều bù', 'Không tự trì hoãn liều nạp cần thiết chỉ vì sắp lọc. Với nhiều thuốc dễ lọc, liều thường kỳ được xếp sau phiên. Chỉ một số thuốc có hướng dẫn bổ sung riêng sau lọc, như piperacilin–tazobactam hay levetiracetam. Vancomycin và aminoglycosid cần xem cả cân nặng và nồng độ.'],
      ['Vì sao nồng độ có thể tăng lại?', 'Sau khi ngừng lọc, thuốc từ mô phân bố trở lại máu, tạo hiện tượng dội sau lọc. Nồng độ vancomycin có thể tăng trở lại 16–36% trong 3–6 giờ. Trong ví dụ gentamicin, mô hình một ngăn dự đoán loại 69% sau 4 giờ nhưng sau khi tính đến dội, mức đo được chỉ 50–54%.'],
      ['Chọn thời điểm lấy mẫu', 'Để theo dõi nồng độ trước lọc, ưu tiên lấy mẫu ngay trước phiên. Mục 5.6 lưu ý tránh lấy trong phiên hoặc trong 2 giờ đầu sau lọc. Nếu cần đánh giá sau lọc, xác nhận thời gian phân bố lại của từng thuốc trước khi ước tính lượng cần bổ sung.'],
      ['Khi lịch phiên thay đổi', 'Nếu có phiên phát sinh, kiểm tra lại lượng thuốc có thể mất và kế hoạch đo trước phiên kế tiếp. Nếu phiên bị cắt ngắn, xem lại nhu cầu liều bù. Khoảng nghỉ tới 72 giờ cần chú ý riêng vì một số beta-lactam chỉ dùng sau mỗi phiên có thể thiếu phơi nhiễm vào ngày thứ ba.'],
      ['Khi chuyển từ CRRT sang IHD hoặc SLED', 'Lập lại lịch theo thời điểm ngừng CRRT, chức năng thận và phiên mới. Số liệu meropenem bị loại trong một phiên SLED dao động lớn giữa các nguồn, khoảng 20% so với 78%. Các liều PIRRT trong tài liệu đều ngoài nhãn, cần đối chiếu nồng độ thực đo nếu có.']
    ],
    source: book + ' · Mục 1, 3, 5.1–5.6 và 24.',
    refs: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6']
  },
  {
    id: 'tpe',
    title: 'Thay huyết tương (TPE)',
    subtitle: 'Lượng thuốc trong lòng mạch, giờ dùng thuốc và xét nghiệm sau phiên',
    keywords: 'trao đổi huyết tương PV Vd albumin phân bố ceftriaxon rituximab IVIG phenytoin INR đông máu dội sau phiên',
    sections: [
      ['Thuốc nằm ở đâu khi bắt đầu phiên?', 'TPE loại huyết tương cùng phần thuốc gắn với protein trong đó. Thuốc còn tập trung trong lòng mạch, nhất là khi thể tích phân bố (Vd) dưới 0,2 L/kg và gắn protein trên 80%, dễ bị loại. Thuốc đã phân bố rộng vào mô như digoxin thường mất ít hơn.'],
      ['Đọc số thể tích huyết tương trao đổi', 'Một thể tích huyết tương của người bệnh được ký hiệu là 1 PV. Trao đổi 1 PV loại khoảng 63% chất trong lòng mạch, 1,5 PV khoảng 78% và 2 PV khoảng 86%. Để suy ra lượng mất trên toàn cơ thể còn phải biết phần thuốc ngoài lòng mạch. Sổ tay coi ước tính này là giới hạn trên, chưa được thẩm định.'],
      ['So giờ truyền với giờ thay', 'Nếu thuốc vừa được truyền, phần còn trong lòng mạch có thể cao hơn sau khi đã phân bố. Ví dụ ceftriaxon dùng ngay trước TPE mất 23–25%, trong khi dùng trước 6 giờ mất 11,5–16,6%. Với thuốc phụ thuộc thời điểm, rà soát khả năng xếp sau phiên và đối chiếu thời gian phân bố nếu phải dùng trước.'],
      ['Kháng thể và globulin miễn dịch', 'Rituximab, basiliximab và globulin miễn dịch tĩnh mạch (IVIG) có thể mất nhiều. Trong số liệu được dẫn, phiên TPE đầu loại 47–54% rituximab. Cần phối hợp lịch truyền với từng phiên hoặc cả đợt thay huyết tương. Khoảng chờ tối ưu sau rituximab chưa được xác nhận.'],
      ['Tránh kết luận từ mẫu cuối phiên', 'Nồng độ có thể tăng lại khi thuốc từ mô trở về máu. Ví dụ phenytoin giảm 48% ngay cuối phiên nhưng sau 1 giờ chỉ còn thấp hơn ban đầu 15%. Với thuốc cần định lượng sau TPE, mục 6.3 hướng dẫn lấy mẫu từ 2 giờ sau phiên, ưu tiên phần tự do đối với phenytoin.'],
      ['Đọc xét nghiệm đông máu cùng loại dịch thay', 'Khi thay bằng albumin, fibrinogen và antithrombin có thể giảm. Trong tài liệu, aPTT hồi phục sau khoảng 4 giờ nhưng fibrinogen có thể cần 48–72 giờ. Ở người dùng warfarin, tránh dựa vào INR ngay sau phiên để kết luận tác dụng của thuốc.'],
      ['Kiểm tra ngoại lệ trên nhãn', 'Mục 6.4 nêu lịch riêng cho các thuốc ức chế bổ thể và caplacizumab. Với thuốc khác, phần lớn số liệu đến từ báo cáo ca hoặc nghiên cứu nhỏ. Cần kiểm tra hướng dẫn của đúng thuốc trước khi quyết định bổ sung, tránh quy đổi mức giảm nồng độ cuối phiên thành tỷ lệ liều bù.']
    ],
    source: book + ' · Mục 3, 6.1–6.4 và 24.',
    refs: ['6.1', '6.2', '6.3', '6.4']
  },
  {
    id: 'adsorption',
    title: 'Lọc hấp phụ',
    subtitle: 'Vì sao thuốc mất nhiều lúc mới lắp cột và cần đánh giá lại khi thay cột?',
    keywords: 'CytoSorb HA330 HA380 Toraymyxin Seraph 100 MARS AN69 tỷ lệ chiết xuất ER bão hòa vancomycin linezolid fluconazol piperacilin',
    sections: [
      ['Ghi tên thiết bị và tuổi cột', 'Thuốc có thể bám vào vật liệu hấp phụ. Cột mới thường giữ thuốc mạnh nhất trong những phút hoặc giờ đầu, sau đó giảm dần khi các vị trí gắn bị lấp đầy. Ghi thời điểm lắp, thay, tháo cột và giờ dùng thuốc để diễn giải nồng độ.'],
      ['Đọc đúng tỷ lệ chiết xuất', 'Tỷ lệ chiết xuất (ER) mô tả mức giảm nồng độ trong một lần máu đi qua cột. Để đánh giá tác động lên toàn cơ thể, cần xem lưu lượng huyết tương, mức chênh nồng độ trước và sau cột theo thời gian, cùng các đường thải khác. Mốc cột chiếm trên 30% thanh thải toàn phần là quy ước tham khảo.'],
      ['Ví dụ HA380 và vancomycin', 'Trong nghiên cứu trên cừu, tỷ lệ loại vancomycin qua cột trên 90% ở phút thứ 10 và còn 28% ở giờ thứ tư. Không thể dùng tỷ lệ của vài phút đầu để ước tính lượng mất trong cả phiên. Tài liệu chưa có dữ liệu HA330 hoặc HA380 ở người.'],
      ['Cùng một thuốc, khác cột', 'Ở nhóm nhỏ 7 người đang CRRT, thanh thải vancomycin tăng ngay sau khi lắp CytoSorb. Với Seraph 100, nghiên cứu 17 người chưa ghi nhận thanh thải kháng sinh qua thiết bị khác biệt có ý nghĩa so với 0. Cần tra đúng cặp thuốc và thiết bị trước khi suy luận.'],
      ['Khi hấp phụ đi cùng CRRT', 'Xem riêng ảnh hưởng của cột, màng lọc, thận còn hoạt động và các đường thải ngoài thận. Màng AN69 tích điện âm có thể giữ thuốc mang điện dương như gentamicin. Mỗi lần thay cột đều có thể bắt đầu lại giai đoạn hấp phụ mạnh, dù cài đặt CRRT vẫn giữ nguyên.'],
      ['Lên kế hoạch theo dõi', 'Với vancomycin, kiểm tra lịch thay cột trước khi đọc kết quả và đánh giá lại bằng nồng độ thuốc. Tránh lấy mẫu thường quy sát lúc thay cột. Với hệ thống MARS và piperacilin, mục 7.2 nêu cách đánh giá theo cặp mẫu trước và sau phiên.'],
      ['Giới hạn khi áp dụng', 'Biến đổi thanh thải linezolid và fluconazol qua CytoSorb trong mục 7.2 dựa trên nghiên cứu ở lợn. Mức giảm nồng độ trong thí nghiệm không cho biết trực tiếp người bệnh cần bù bao nhiêu thuốc. Kiểm tra đáp ứng, nồng độ đo được và các thay đổi khác cùng thời điểm.']
    ],
    source: book + ' · Mục 1, 3, 4.1, 7.1–7.2, 22 và 24.',
    refs: ['7.1', '7.2']
  },
  {
    id: 'ecmo',
    title: 'Hỗ trợ tuần hoàn và hô hấp (ECMO)',
    subtitle: 'Thuốc bị giữ trong vòng ECMO, vai trò của thận và lọc máu đi kèm',
    keywords: 'tim phổi ngoài cơ thể thân dầu vòng mới dịch mồi thay màng CRRT amikacin voriconazol posaconazol fentanyl an thần chống đông bivalirudin',
    sections: [
      ['Nhận diện thuốc dễ bị giữ trong vòng', 'Thuốc tan nhiều trong lipid và gắn protein cao có thể bị giữ trong hệ thống ECMO. Lượng thuốc bị giữ thường lớn hơn ở vòng mới và giảm dần khi các vị trí gắn bão hòa. Ghi thời điểm khởi động, thay vòng hoặc màng và lúc rút ECMO.'],
      ['Phân biệt pha loãng với giữ thuốc', 'Dịch mồi làm tăng thể tích phân bố ban đầu. Trong ví dụ của sổ tay với 0,5 L dịch mồi, nồng độ amikacin còn 97,2% và vancomycin còn 99,0% mức trước pha loãng. Ví dụ này chỉ mô tả tác động của dịch mồi, chưa tính lượng thuốc bám vào vòng hoặc thải qua thận.'],
      ['Với kháng sinh tan trong nước', 'Trước khi quy nồng độ thấp cho ECMO, kiểm tra chức năng thận, tình trạng tăng thanh thải thận, cân nặng, albumin và lọc máu đi kèm. Với beta-lactam, xem thêm thời gian truyền và kết quả đo nồng độ nếu có. Một số thuốc như cefepim vẫn có nguy cơ tích lũy và độc thần kinh.'],
      ['Khi ECMO đi cùng CRRT', 'Đánh giá liều nạp theo thể tích phân bố và bối cảnh ECMO. Khi xem liều duy trì của kháng sinh tan trong nước, chú ý dịch thải thực nhận và thời gian CRRT hoạt động. Nếu thay vòng đúng lúc CRRT ngừng, ghi riêng cả hai sự kiện trước khi giải thích thay đổi nồng độ.'],
      ['Kiểm tra thuốc kháng nấm khi thay hoặc rút vòng', 'Với voriconazol, xem lại nhu cầu liều nạp và đo lại nồng độ đáy sau thay vòng hoặc màng. Khi rút ECMO, nồng độ posaconazol có thể tăng trở lại. Số liệu voriconazol trong các nghiên cứu còn khác nhau, nên đối chiếu kết quả thực đo với thời điểm can thiệp.'],
      ['Đọc nhu cầu an thần theo mục tiêu', 'Nhu cầu thuốc khi an thần sâu có thể khác rõ so với an thần nhẹ. Với fentanyl, vòng mới có thể giữ thuốc sớm, nhưng thí nghiệm ngoài cơ thể thường ước tính cao mức mất thực tế. Cần xem lại mức an thần và nhu cầu thuốc khi rút ECMO.'],
      ['Theo dõi chống đông riêng', 'Với heparin không phân đoạn, theo dõi tác dụng qua anti-Xa hoặc aPTT theo quy trình ECMO của cơ sở. Khi dùng bivalirudin, việc thêm lọc máu có thể thay đổi nhu cầu thuốc. Tránh áp liều dành cho can thiệp mạch vành vào chống đông ECMO.'],
      ['Giới hạn của dữ liệu', 'Trong nghiên cứu ASAP ECMO được trích dẫn, chỉ 56,5% trong 85 người đạt đích kháng sinh. Tài liệu lưu ý chưa có hướng dẫn liều kháng sinh chính thức cho ECMO. Không suy ra một tỷ lệ tăng liều chung từ mức mất thuốc trong vòng thử nghiệm.']
    ],
    source: book + ' · Mục 1, 3, 8.1–8.4 và 21–24.',
    refs: ['8.1', '8.2', '8.3', '8.4', '5.2', '22']
  }
];
