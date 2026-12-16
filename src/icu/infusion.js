// Selected safeguards from the syringe handbook. These rows are for review only.
// There is no rule to infer Y-site compatibility or prescribe from a laboratory value.
const infusionBook='Sổ tay ICU về bơm tiêm điện, tương kỵ và chống đông';
export const infusionSources={
  'syringe-rate':infusionBook+' · Mục 1 và ví dụ heparin mục 4.2. Sổ tay công thức ICU · Mục 12.',
  'norepinephrine-equivalent':infusionBook+' · Mục 1.4 và 2. Công thức Goradia theo sổ tay công thức ICU · Mục 12.'
};
export const infusionGuides=[
  {
    id:'infusion-safety',title:'Pha thuốc và tương kỵ',section:'3',source:infusionBook+' · Mục 3 và 6.',
    keywords:'đường truyền dung môi chạc ba tương hợp',
    lead:'Các điểm cần kiểm tra khi pha hoặc dùng chung đường truyền. Thiếu dữ liệu về một cặp thuốc không có nghĩa là tương hợp. Đối chiếu nhãn, nồng độ, dung môi và ít nhất hai nguồn khi chưa rõ.',
    table:[
      ['Thuốc','Điểm cần kiểm tra','Lưu ý khi truyền'],
      ['Noradrenalin','Phân biệt ống pha với glucose 5% hoặc glucose kèm NaCl và túi pha sẵn có thể chứa NaCl 0,9%. Bảo vệ khỏi ánh sáng.',
        'Tránh kiềm, muối sắt và chất oxy hóa. Truyền riêng với máu. Ví dụ bơm 200 mcg/mL chưa có dữ liệu an toàn đường ngoại vi trong bảng.'],
      ['Adrenalin','Kiểm tra glucose 5% hoặc glucose kèm NaCl trên nhãn ống. Dung môi của túi pha sẵn có thể khác.','Tránh bicarbonat.'],
      ['Vasopressin','Bảng nêu NaCl 0,9% hoặc glucose 5%, nồng độ 0,1 hoặc 1 đơn vị/mL.','Kiểm tra đơn vị/phút khi đổi tốc độ. Bảng chưa liệt kê cặp tương kỵ.'],
      ['Dobutamin','Bảng nêu ít nhất 50 mL glucose 5% hoặc NaCl 0,9%.','Tránh bicarbonat, dung dịch kiềm mạnh và pantoprazol.'],
      ['Midazolam','Phân biệt pha 0,5 mg/mL trong NaCl 0,9% hoặc glucose 5% với ví dụ bơm 1 mg/mL.','Kiểm tra pantoprazol và furosemid. Có thể mất hoạt chất dù không thấy tủa.'],
      ['Fentanyl','Bảng nêu NaCl 0,9% và tránh ánh sáng.','Độ ổn định phụ thuộc nồng độ và vật liệu bơm. Bảng chưa liệt kê cặp tương kỵ.'],
      ['Propofol','Nếu nhãn cho pha loãng, bảng chỉ nêu glucose 5% và nồng độ cuối ≥2 mg/mL.','Đường riêng. Kiểm tra thời hạn thay dây theo chế phẩm. Lưu ý vancomycin.'],
      ['Heparin','Không trộn với thuốc khác trong cùng bơm.','Lưu ý amiodaron.'],
      ['Insulin nhanh','Bảng nêu NaCl 0,9% và 0,1–1 đơn vị/mL.','Dễ hấp phụ vào dây PVC, nhất là khi chạy chậm. Kiểm tra quy trình tráng dây trước khi nối.'],
      ['Amiodaron','Nhãn nêu glucose 5%. Chưa đủ căn cứ khẳng định tương kỵ với NaCl chỉ từ thông tin này.','Kiểm tra đường trung tâm khi >2 mg/mL, bộ lọc và vật liệu. Lưu ý heparin, furosemid, magnesi sulfat, bicarbonat và piperacillin–tazobactam.'],
      ['Kali clorid','Phải pha loãng. Kiểm tra kali máu, điện tim và giới hạn tốc độ theo tình trạng.','Cần theo dõi tim liên tục khi truyền nhanh. Bảng chưa liệt kê cặp tương kỵ.'],
      ['Phenytoin','Chỉ dùng NaCl 0,9% theo bảng. Có thể tủa trong glucose.','Kiểm tra bộ lọc, tráng đường truyền và tách khỏi vancomycin.'],
      ['Vancomycin','Đối chiếu nồng độ 5 mg/mL, tốc độ tối đa 10 mg/phút và thời gian ít nhất 60 phút.','Kiểm tra beta-lactam, propofol, phenytoin và furosemid.'],
      ['Meropenem','Kiểm tra thời hạn dùng theo nhãn và nhiệt độ. Glucose 5% làm giảm độ ổn định.','Dễ phân hủy ở 30–37 °C. Không dùng số liệu ở nhiệt độ thấp hơn để kéo dài thời gian truyền.'],
      ['Piperacillin–tazobactam','Truyền riêng với aminoglycosid.','Lưu ý amiodaron, pantoprazol và vancomycin tùy nồng độ.'],
      ['Ceftriaxon','Tránh pha với dung dịch chứa calci.','Tránh truyền chung chạc ba với calci.'],
      ['Amphotericin B deoxycholat','Bảng nêu glucose 5% ở nồng độ 0,1 mg/mL. Kiểm tra đúng dạng bào chế.','Tránh NaCl và ánh sáng khi truyền.'],
      ['Pantoprazol','Đường riêng hoặc tráng dây trước và sau.','Lưu ý midazolam, dobutamin, noradrenalin và piperacillin–tazobactam.']
    ]
  },
  {
    id:'anticoagulation-review',title:'Kiểm tra thuốc chống đông',section:'4',source:infusionBook+' · Mục 4 và 6.',
    keywords:'chống đông INR anti-Xa aPTT UFH',
    lead:'Đối chiếu trước khi tính. Các mốc trong tài liệu phụ thuộc chỉ định, xét nghiệm và phác đồ tại cơ sở. Bảng này không tự chỉnh liều.',
    table:[
      ['Chủ đề','Điểm cần kiểm tra'],
      ['Warfarin · INR đích','Đối chiếu chỉ định. Tài liệu ghi 2–3 trong huyết khối tĩnh mạch hoặc rung nhĩ và 2,5–3,5 với van hai lá cơ học.'],
      ['Warfarin · duy trì','Phân biệt một lần INR lệch nhẹ với sai lệch kéo dài. Mức thay đổi 5–20% tính trên tổng liều tuần. Tài liệu chưa có bảng phần trăm được thẩm định cho từng khoảng INR. Kiểm tra chảy máu trước khi dùng bất kỳ quy tắc nào.'],
      ['Warfarin · tương tác','Amiodaron, fluconazol, metronidazol và cotrimoxazol có thể tăng INR. Rifampin có thể giảm INR. Kiểm tra cả khi thêm và ngừng thuốc.'],
      ['Heparin không phân đoạn · bơm tiêm','Phân biệt liều nạp với tốc độ duy trì và kiểm tra chỉ định. Ví dụ huyết khối tĩnh mạch trong sổ tay dùng 25 000 đơn vị/50 mL. Ở 60 kg, 18 đơn vị/kg/giờ tương ứng 2,16 mL/giờ. Bước 2 đơn vị/kg/giờ tương ứng 0,24 mL/giờ.'],
      ['Heparin · aPTT và anti-Xa','Khoảng aPTT 46–70 giây chỉ tương ứng anti-Xa 0,3–0,7 đơn vị/mL với thuốc thử của nghiên cứu. Cần hiệu chuẩn tại cơ sở. Không tự dùng bảng aPTT nếu giá trị nền bất thường.'],
      ['Heparin · theo dõi','Kiểm tra lại sau 6 giờ khi bắt đầu hoặc đổi tốc độ theo phác đồ trong tài liệu. Theo dõi tiểu cầu và đánh giá 4Ts khi nghi giảm tiểu cầu do heparin.'],
      ['Enoxaparin · chức năng thận','Tách dự phòng với điều trị. Kiểm tra mốc CrCl dưới 30 mL/phút. Ở 30–50 mL/phút, giảm liều theo đề xuất ngoài nhãn khác với khuyến cáo trên nhãn. Đánh giá riêng khi lọc máu.'],
      ['Enoxaparin · anti-Xa','Nếu có chỉ định đo đỉnh, kiểm tra mốc 4 giờ sau tiêm từ liều thứ ba. Đích phụ thuộc chỉ định và khoảng cách liều. Việc chỉnh liều thường quy theo anti-Xa còn tranh cãi.'],
      ['Protamin · đảo ngược','Heparin truyền tính theo số đơn vị dùng gần đây. Enoxaparin tính theo mg và thời gian từ mũi tiêm. Kiểm tra giới hạn liều, tốc độ và quy trình xử trí chảy máu tại cơ sở.']
    ]
  }
];
