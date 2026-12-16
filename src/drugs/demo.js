// Short illustrative summaries of individual US labels, independent of any imported book.
// Keep route-specific cautions with the corresponding product, not all formulations.
export const demo = [
  {
    name: 'Vancomycin',
    aliases: ['Tyzavan', 'Vancomycin IV'],
    group: 'Kháng sinh glycopeptid',
    source: 'DailyMed · Tyzavan (Hikma)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=72e9c5e2-07cc-4a8b-ba64-b2e7619ea560',
    sections: [
      {title: 'Chỉ định', text: 'Dạng truyền tĩnh mạch dùng trong một số nhiễm khuẩn nặng, ví dụ nhiễm khuẩn huyết do tụ cầu vàng kháng methicillin (MRSA) còn nhạy với vancomycin.'},
      {title: 'Cảnh báo', text: 'Truyền quá nhanh có thể gây ngứa, đỏ da vùng mặt, cổ và thân trên, khó thở hoặc tụt huyết áp.'},
      {title: 'Tương tác', text: 'Tổn thương thận cấp được ghi nhận thường xuyên hơn khi phối hợp với piperacillin/tazobactam so với khi dùng vancomycin đơn độc.'},
      {title: 'Theo dõi', text: 'Theo dõi chức năng thận và nồng độ vancomycin trong máu, đặc biệt khi chức năng thận thay đổi. Lưu ý ù tai hoặc giảm thính lực.'}
    ]
  },
  {
    name: 'Gentamicin',
    aliases: ['Gentamicin sulfate'],
    group: 'Kháng sinh aminoglycosid',
    source: 'DailyMed · Gentamicin sulfate (Hospira)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=977180b3-a222-4282-d485-4a3217674305',
    sections: [
      {title: 'Chỉ định', text: 'Dạng tiêm bắp hoặc truyền tĩnh mạch dùng cho nhiễm khuẩn nặng do vi khuẩn nhạy cảm, ví dụ Escherichia coli hoặc Pseudomonas aeruginosa.'},
      {title: 'Cảnh báo', text: 'Gentamicin có thể gây tổn thương thận, rối loạn tiền đình và mất thính lực. Độc tính trên tai thường không hồi phục.'},
      {title: 'Tương tác', text: 'Nhãn thuốc khuyến cáo tránh phối hợp với thuốc lợi tiểu mạnh như furosemid vì nguy cơ độc tính trên tai.'},
      {title: 'Theo dõi', text: 'Theo dõi chức năng thận, thính lực và khả năng giữ thăng bằng. Định lượng gentamicin trong máu khi có điều kiện.'}
    ]
  },
  {
    name: 'Amikacin',
    aliases: ['Amikacin sulfate'],
    group: 'Kháng sinh aminoglycosid',
    source: 'DailyMed · Amikacin sulfate (Sagent)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f260ff2a-76a0-4672-9516-91c344b67890',
    sections: [
      {title: 'Chỉ định', text: 'Dạng tiêm bắp hoặc truyền tĩnh mạch dùng để điều trị ngắn hạn nhiễm khuẩn nặng do vi khuẩn Gram âm nhạy cảm, ví dụ các loài Acinetobacter.'},
      {title: 'Cảnh báo', text: 'Amikacin có thể gây độc thận và mất thính lực vĩnh viễn. Khả năng nghe âm tần số cao thường giảm trước.'},
      {title: 'Tương tác', text: 'Nhãn thuốc khuyến cáo tránh dùng đồng thời hoặc nối tiếp với các thuốc khác có độc tính trên thận hoặc thần kinh như cisplatin.'},
      {title: 'Theo dõi', text: 'Theo dõi chức năng thận và các dấu hiệu như ù tai, chóng mặt. Đo thính lực và định lượng amikacin trong máu khi có điều kiện.'}
    ]
  },
  {
    name: 'Colistimethate sodium',
    aliases: ['Coly-Mycin M', 'CMS', 'Natri colistimethat'],
    group: 'Kháng sinh polymyxin · Tiền thuốc của colistin',
    source: 'DailyMed · Coly-Mycin M (Par Health USA)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6d6e13e2-dc33-4b7b-84d0-66146a57c552',
    sections: [
      {title: 'Chỉ định', text: 'Dạng tiêm bắp hoặc tĩnh mạch dùng cho một số nhiễm khuẩn do trực khuẩn Gram âm nhạy cảm, đặc biệt là Pseudomonas aeruginosa.'},
      {title: 'Cảnh báo', text: 'Suy thận làm tăng nguy cơ phong bế thần kinh cơ và ngừng thở. Nhãn Coly-Mycin M biểu thị hàm lượng theo hoạt tính colistin dạng bazơ (CBA), khác với khối lượng colistimethat natri.'},
      {title: 'Tương tác', text: 'Succinylcholin và một số thuốc giãn cơ khác có thể làm tăng tác dụng phong bế thần kinh cơ.'},
      {title: 'Theo dõi', text: 'Theo dõi chức năng thận. Cân nhắc kiểm tra điện giải khi dùng đường tĩnh mạch vì đã có báo cáo hạ kali máu do tổn thương ống thận.'}
    ]
  },
  {
    name: 'Meropenem',
    aliases: ['Meropenem IV'],
    group: 'Kháng sinh carbapenem',
    source: 'DailyMed · Meropenem (Fresenius Kabi)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=12714f80-d6e5-4453-b66c-62f57c16ddfc',
    sections: [
      {title: 'Chỉ định', text: 'Dạng dùng đường tĩnh mạch được chỉ định cho nhiễm khuẩn ổ bụng phức tạp do vi khuẩn nhạy cảm, ví dụ viêm phúc mạc.'},
      {title: 'Cảnh báo', text: 'Co giật có thể xảy ra, đặc biệt ở người có bệnh thần kinh trung ương hoặc suy giảm chức năng thận.'},
      {title: 'Tương tác', text: 'Meropenem có thể làm giảm nồng độ valproat trong máu và gây tái phát cơn co giật. Nhãn thuốc khuyến cáo tránh phối hợp nếu có thể.'},
      {title: 'Theo dõi', text: 'Đánh giá chức năng thận khi xem xét liều dùng. Run khu trú, giật cơ hoặc co giật là những dấu hiệu cần đánh giá thần kinh.'}
    ]
  },
  {
    name: 'Ceftriaxone',
    aliases: ['Ceftriaxon', 'Ceftriaxone sodium'],
    group: 'Kháng sinh cephalosporin',
    source: 'DailyMed · Ceftriaxone sodium (Hospira)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=36c07ebf-b091-483e-b2c4-f0fc0c2b4186',
    sections: [
      {title: 'Chỉ định', text: 'Chế phẩm truyền tĩnh mạch này dùng trong một số nhiễm khuẩn đường hô hấp dưới, ví dụ do Streptococcus pneumoniae nhạy cảm.'},
      {title: 'Cảnh báo', text: 'Ceftriaxone có thể kết tủa với calci. Không pha thuốc bằng dung dịch chứa calci hoặc truyền đồng thời với dung dịch chứa calci.'},
      {title: 'Tương tác', text: 'Phối hợp với thuốc kháng vitamin K có thể làm tăng nguy cơ chảy máu.'},
      {title: 'Theo dõi', text: 'Khi phối hợp với thuốc kháng vitamin K, cần kiểm tra thường xuyên các chỉ số đông máu trong và sau đợt điều trị bằng ceftriaxone.'}
    ]
  },
  {
    name: 'Paracetamol',
    aliases: ['Acetaminophen', 'Tylenol Regular Strength'],
    group: 'Giảm đau, hạ sốt',
    source: 'DailyMed · Tylenol Regular Strength (Kenvue)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1622f694-4d63-4c56-8737-fae31f0ecfb7',
    sections: [
      {title: 'Chỉ định', text: 'Viên uống giúp hạ sốt và giảm tạm thời các cơn đau nhẹ như đau đầu, đau cơ hoặc đau răng.'},
      {title: 'Cảnh báo', text: 'Quá liều có thể gây tổn thương gan nặng và cần cấp cứu ngay cả khi chưa có triệu chứng. Không dùng đồng thời nhiều thuốc chứa paracetamol.'},
      {title: 'Tương tác', text: 'Nhãn thuốc khuyến cáo người đang dùng warfarin hỏi bác sĩ hoặc dược sĩ trước khi dùng paracetamol.'},
      {title: 'Theo dõi', text: 'Đỏ da, nổi bóng nước hoặc phát ban có thể báo hiệu phản ứng da nghiêm trọng. Nếu xuất hiện, cần ngừng thuốc và đi khám ngay.'}
    ]
  },
  {
    name: 'Metformin',
    aliases: ['Metformin hydrochloride'],
    group: 'Thuốc điều trị đái tháo đường · Biguanid',
    source: 'DailyMed · Metformin hydrochloride (ScieGen)',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4e4c4ba9-65c6-4273-8f6b-2423ab521dad',
    sections: [
      {title: 'Chỉ định', text: 'Viên uống dùng cùng chế độ ăn và luyện tập để cải thiện kiểm soát đường huyết ở người mắc đái tháo đường típ 2.'},
      {title: 'Cảnh báo', text: 'Nhiễm toan lactic liên quan đến metformin có thể gây tử vong. Suy thận làm tăng nguy cơ này. Chống chỉ định khi suy thận nặng.'},
      {title: 'Tương tác', text: 'Các thuốc ức chế carbonic anhydrase như topiramat có thể làm tăng nguy cơ nhiễm toan lactic khi dùng cùng metformin.'},
      {title: 'Theo dõi', text: 'Đánh giá mức lọc cầu thận ước tính (eGFR) trước khi bắt đầu và định kỳ trong quá trình điều trị. Metformin có thể làm giảm nồng độ vitamin B12.'}
    ]
  }
];
