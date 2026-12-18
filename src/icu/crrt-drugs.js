// Tính liều thuốc trong CRRT, §4–5 và §8. Các chuỗi dành cho tra cứu.
// CL tính bằng mL/phút trừ khi ghi rõ đơn vị khác. Vd có cả L và L/kg.
// ‡ = CL toàn phần trừ CL quả lọc, có thể gồm một phần CL thận tồn dư.
// inferredDose đánh dấu thuốc có hệ số ở mục 4 nhưng không được mục 5
// xếp vào nhóm tính liều theo công thức và đích.
// Only §4 point values for drugs with a modality-specific model are eligible.
// Keep qualifications on the displayed value. Never parse intervals or case data.
const pointSc=(scValue,detail='')=>({scValue,sc:scValue+detail});
export const crrtDrugs={
  meropenem:{
    name:'Meropenem',kind:'model',
    pk:{
      ...pointSc('0,9',' (0,80–0,93)'),sa:'Bằng SC',outside:'50 (40–60)',vd:'0,35–0,45 L/kg',
      normal:'Khoảng 200, trong đó phần thận 130–140',
      source:'Jang và Awdishu 2021, Giles 2000, Veiga và Paiva 2018'
    },
    regimen:{
      dose:'500 mg mỗi 8 giờ, truyền 3 giờ. Với CVVHDF có phác đồ 500 mg mỗi 6–8 giờ. Khi MIC 2–4 mg/L, tài liệu nêu 1 g mỗi 8 giờ truyền 3 giờ hoặc 2–4 g/ngày truyền liên tục.',
      target:'Nồng độ trên MIC trong 100% thời gian. Các ngưỡng đáy liên quan đến độc tính được báo cáo trong khoảng 44,5–64 mg/L.',
      source:'Peng 2022, Hoff 2020, Abdul-Aziz 2020'
    },
    note:'Trong nghiên cứu RENAL, tăng cường độ lọc kê đơn từ 25 lên 40 mL/kg/giờ không làm tăng rõ thanh thải meropenem qua quả lọc (Roberts DM 2015).'
  },
  imipenem:{
    name:'Imipenem',kind:'model',
    pk:{
      sc:'Chưa có số cụ thể, không ghi nhận khác biệt giữa các phương thức',sa:'—',outside:'91–95',
      vd:'Khoảng 35 L',normal:'Khoảng 230',source:'Mueller 1993, Fish 2005, Tegeder 1997, Boucher 2016'
    }
  },
  piperacillin:{
    name:'Piperacillin',kind:'model',aliases:'piperacillin-tazobactam pip/tazo',
    pk:{
      ...pointSc('0,8',' (0,23–0,94)'),sa:'—',outside:'Khoảng 45‡',vd:'0,31–0,44 L/kg',
      normal:'207–257, trong đó phần thận 140',source:'Veiga và Paiva 2018, Awissi 2015, nhãn FDA'
    },
    regimen:{
      name:'Piperacillin/tazobactam',
      dose:'Piperacillin/tazobactam 3,375 g mỗi 8 giờ, truyền 4 giờ. Khi CVVHDF từ 3 L/giờ, liều được báo cáo là 4,5 g mỗi 8 giờ.',
      target:'Các ngưỡng đáy piperacillin liên quan đến độc tính được báo cáo trong khoảng 157–360 mg/L.',
      source:'Hoff 2020, Abdul-Aziz 2020'
    },
    note:'Chỉ dùng lượng piperacillin để tính. Liều công bố tính theo tổng lượng piperacillin và tazobactam.'
  },
  cefepime:{
    name:'Cefepim',kind:'model',aliases:'cefepime',
    pk:{
      ...pointSc('0,86'),sa:'0,78 (CVVHDF) hoặc 0,69 (CVVHD)',outside:'Khoảng 20‡',vd:'0,48–0,55 L/kg',
      normal:'—',source:'Jang và Awdishu 2021, Malone 2001, Philpott 2019'
    },
    regimen:{
      dose:'Ở 1 L/giờ, 1 g mỗi 8 giờ. Ở 2 L/giờ, 1 g mỗi 6 giờ. Từ 3 L/giờ, tài liệu đề cập truyền kéo dài.',
      target:'Nồng độ đáy trên 20–22 mg/L liên quan đến nguy cơ độc thần kinh.',
      source:'Hoff 2020, Abdul-Aziz 2020'
    }
  },
  ceftazidime:{
    name:'Ceftazidim',kind:'model',aliases:'ceftazidime',
    pk:{
      sc:'0,81–0,86',sa:'Theo thanh thải urê',outside:'Khoảng 28‡',vd:'0,34–0,37 L/kg',normal:'Khoảng 168',
      source:'Traunmüller 2002, Mariat 2006, Matzke 2000, Davies 1991'
    },
    regimen:{
      dose:'Ở 20–30 mL/kg/giờ, nạp 2 g, sau đó 2 g mỗi 8 giờ, truyền 4 giờ.',
      target:'Nồng độ trên MIC trong 100% thời gian.',source:'Sember 2022'
    }
  },
  cazavi:{
    name:'Ceftazidim / avibactam',kind:'lookup',aliases:'ceftazidime-avibactam CAZ-AVI',
    pk:{
      sc:'0,96 / 0,93 (một ca)',sa:'—',outside:'Khoảng 21 / 23‡',vd:'27 / 31 L',normal:'168 / 223',
      source:'Tian 2026, Wenzler 2017'
    },
    regimen:{
      dose:'1,25–2,5 g mỗi 8 giờ. Chưa có đồng thuận.',
      target:'Ở mức 2,5 g mỗi 8 giờ, báo cáo được trích dẫn ghi nhận 90% vượt ngưỡng nồng độ liên quan đến độc thần kinh.',
      source:'Gatti và Pea 2021, Li C 2026'
    },
    note:'Các số liệu lần lượt thuộc về ceftazidim và avibactam. Mỗi thành phần có độ thanh thải riêng.'
  },
  ceftolozane:{
    name:'Ceftolozan',kind:'model',aliases:'ceftolozane',
    pk:{
      ...pointSc('0,94'),sa:'0,88–0,99',outside:'Khoảng 10',vd:'73 L',normal:'68–112',
      source:'Sime 2019, Gatti và Pea 2021, Scott 2016'
    },
    note:'Hệ số chỉ áp dụng cho thành phần ceftolozan.'
  },
  cefiderocol:{
    name:'Cefiderocol',kind:'cefiderocol',aliases:'Fetroja',
    pk:{
      sc:'0,86–0,98 (in vitro)',sa:'0,78–0,94 (in vitro). Khi tăng lưu lượng, SA giảm từ 0,90 xuống 0,67 ở 4 L/giờ (Wenzler 2022).',
      outside:'Chưa có số riêng. Mô hình theo nhãn dùng phần tự do 0,42 × lưu lượng dịch thải.',
      vd:'—',normal:'—',source:'Wei 2022, Wenzler 2022'
    },
    regimen:{
      dose:'Truyền mỗi liều trong 3 giờ. Với lưu lượng ≤2 L/giờ, liều là 1,5 g mỗi 12 giờ. Ở 2,1–3 L/giờ, 2 g mỗi 12 giờ. Ở 3,1–4 L/giờ, 1,5 g mỗi 8 giờ. Từ 4,1 L/giờ, 2 g mỗi 8 giờ.',
      target:'Đánh giá thêm chức năng thận tồn dư và đáp ứng lâm sàng.',source:'Nhãn FDA Fetroja'
    },
    note:'Nhãn dùng lưu lượng siêu lọc cho CVVH, lưu lượng thẩm tách cho CVVHD và tổng hai lưu lượng cho CVVHDF.'
  },
  vancomycin:{
    name:'Vancomycin',kind:'model',
    pk:{
      ...pointSc('0,7',' (khoảng được báo cáo 0,71–0,89)'),sa:'0,66',
      outside:'3,66 + 0,689 × CrCl niệu. Khoảng 14–17‡ là ước tính từ dữ liệu nhóm, không thay thế hoặc cộng vào kết quả hồi quy.',
      vd:'0,4–1,4 L/kg',normal:'Khoảng 68',
      source:'Matzke 1984, Assadoon 2026, Li 2020, Chaijamorn 2011, Joy 1998, Rodvold 1988'
    },
    regimen:{
      dose:'Nạp 20–25 mg/kg. Ở 20–25 mL/kg/giờ, duy trì 7,5–10 mg/kg mỗi 12 giờ.',
      target:'AUC₂₄ 400–600 mg·giờ/L. Đo nồng độ trong 24 giờ đầu.',source:'Rybak 2020'
    },
    note:'Công thức theo CrCl niệu đã tính đến chức năng thận tồn dư. Không cộng thêm thanh thải thận khi dùng công thức này.'
  },
  teicoplanin:{
    name:'Teicoplanin',kind:'tdm',
    pk:{
      sc:'0,15 (phụ thuộc màng)',sa:'—',outside:'—',vd:'0,5–0,9 L/kg',normal:'—',
      source:'Dubinsky 2022, Mouton 2025, Bellmann 2010, Shi 2022'
    },
    regimen:{
      dose:'Nạp 4 liều 10 mg/kg, cách nhau 12 giờ. Duy trì theo phương thức lọc. CVVH dùng 10 mg/kg mỗi 48 giờ. CVVHD dùng 8 mg/kg mỗi 24 giờ. CVVHDF dùng 6 mg/kg mỗi 24 giờ.',
      target:'Nồng độ đáy 15–30 mg/L khi nhiễm khuẩn nặng.',source:'Chen 2022, Pea 2020'
    },
    note:'Chỉnh liều theo nồng độ đo được. Màng AN69/PAN có thể hấp phụ teicoplanin.'
  },
  linezolid:{
    name:'Linezolid',kind:'lookup',
    pk:{
      sc:'0,8 (0,69–0,92)',sa:'0,77–0,81',outside:'—',vd:'0,5–0,6 L/kg',normal:'—',
      source:'Jang và Awdishu 2021, Pea 2004, Bandín-Vilar 2022, Villa 2016'
    },
    regimen:{
      dose:'600 mg mỗi 12 giờ, không chỉnh thêm theo CRRT.',target:'Nồng độ đáy 2–7 mg/L.',
      source:'Bandín-Vilar 2022, Liu Q 2023'
    }
  },
  daptomycin:{
    name:'Daptomycin',kind:'model',inferredDose:true,
    pk:{
      sc:'0,10–0,16',sa:'0,05–0,15 (in vitro)',outside:'Khoảng 5–6',vd:'0,23 L/kg',normal:'9–12',
      source:'Vilay 2011, Wenisch 2012, Gregoire 2021'
    },
    regimen:{
      dose:'Ở 1–2 L/giờ, 6–8 mg/kg mỗi 24 giờ. Từ 3 L/giờ, 8 mg/kg mỗi 24 giờ.',
      target:'Nồng độ đáy từ 24,3 mg/L liên quan đến nguy cơ tăng CPK.',source:'Hoff 2020, Jones 2021'
    }
  },
  amikacin:{
    name:'Amikacin',kind:'tdm',
    pk:{
      sc:'0,93 (một ca)',sa:'—',outside:'5–9',vd:'0,47 L/kg',normal:'—',
      source:'Roger 2016, Kinowski 1993, Armendariz 1990'
    },
    regimen:{
      dose:'25 mg/kg. Thời điểm lặp lại phụ thuộc nồng độ đo được, thường sau 36–48 giờ.',
      target:'Tỷ số đỉnh/MIC ≥8. Nồng độ đáy ≤2,5 mg/L.',source:'Roger 2016'
    },
    note:'Không tự động lặp liều theo thời gian. Màng AN69/PAN có thể hấp phụ aminoglycosid.'
  },
  colistin:{
    name:'Colistin (CMS)',kind:'colistin',aliases:'colistimethat colistimethate CBA',
    pk:{
      sc:'0,40–0,59, còn 0,22–0,32 sau 48 giờ',sa:'—',outside:'—',vd:'—',normal:'163–207',
      source:'Mariano 2015, Leporati 2014, Karaiskos 2016'
    },
    regimen:{
      dose:'Khi CRRT chạy liên tục, nạp 300 mg CBA, duy trì 220 mg CBA mỗi 12 giờ.',
      target:'Nồng độ ổn định 2 mg/L. Nguy cơ độc tính từ 4 mg/L.',source:'Tsuji 2019, Nation 2017'
    },
    note:'1 MIU ≈ 33 mg CBA ≈ 80 mg CMS. Không kê theo mg CMS. Mức 440 mg CBA/ngày từng cho nồng độ ổn định trung bình 8,07 mg/L (De Pascale 2024). Màng AN69/PAN có thể hấp phụ colistin.'
  },
  levofloxacin:{
    name:'Levofloxacin',kind:'model',inferredDose:true,
    pk:{
      sc:'0,77–0,96',sa:'0,76',outside:'Khoảng 26‡',vd:'0,9–1,5 L/kg',
      normal:'144–226, trong đó phần thận 96–142',source:'Hansen 2001, Guenter 2002, nhãn FDA'
    },
    regimen:{
      dose:'Với CVVH 1,3 L/giờ, nạp 500 mg, sau đó 250 mg mỗi 24 giờ.',
      target:'AUC/MIC.',source:'Hansen 2001'
    },
    note:'Màng AN69/PAN có thể hấp phụ levofloxacin.'
  },
  ciprofloxacin:{
    name:'Ciprofloxacin',kind:'model',inferredDose:true,
    pk:{
      ...pointSc('0,76'),sa:'—',outside:'Chưa có số riêng. Quả lọc chiếm 21–32% của CL toàn phần 10,7–12,2 L/giờ.',
      vd:'1,25 L/kg',normal:'—',source:'Roberts DM 2015, Wallis 2001, Roger 2016'
    }
  },
  fluconazole:{
    name:'Fluconazol',kind:'model',aliases:'fluconazole',
    pk:{
      sc:'Trên 0,7',sa:'—',outside:'Khoảng 17‡',vd:'0,55–0,71 L/kg',normal:'—',
      source:'Patel 2011, Bouman 2006, Yagasaki 2003'
    },
    regimen:{dose:'800 mg/ngày.',target:'AUC tự do/MIC ≥100.',source:'Muilwijk 2020'}
  },
  acyclovir:{
    name:'Acyclovir',kind:'model',inferredDose:true,aliases:'aciclovir',
    pk:{
      sc:'0,92–0,98',sa:'—',outside:'29 (trên 1,73 m²)',vd:'—',normal:'327 (trên 1,73 m²)',
      source:'Boulieu 1997, nhãn FDA'
    },
    note:'Các giá trị CL đã chuẩn hóa theo diện tích da 1,73 m². Cần quy về mL/phút của bệnh nhân trước khi tính.'
  },
  ganciclovir:{
    name:'Ganciclovir',kind:'model',inferredDose:true,
    pk:{
      sc:'0,76–0,95',sa:'—',outside:'Khoảng 20‡',vd:'0,64 L/kg',normal:'Khoảng 246',
      source:'Horvatits 2013, Bastien 1994, nhãn FDA'
    },
    regimen:{dose:'2,5 mg/kg mỗi 24 giờ khi CVVHDF và vô niệu.',target:'AUC 50.',source:'Horvatits 2013'}
  },
  levetiracetam:{
    name:'Levetiracetam',kind:'model',
    pk:{...pointSc('0,90'),sa:'0,90',outside:'24,6',vd:'0,56 L/kg',normal:'—',source:'Chaijamorn 2021'}
  },
  polymyxin:{
    name:'Polymyxin B',kind:'polymyxin',
    regimen:{
      dose:'Theo đồng thuận 2019, không chỉnh liều nạp và duy trì theo CRRT.',
      target:'AUC 50–100.',source:'Tsuji 2019, Yang 2022'
    },
    note:'Ba ca ghi nhận tỷ lệ thanh thải qua quả lọc 5,6–12,2%. Có báo cáo AUC thấp hơn khi CVVH (Wang P 2022).'
  },
  voriconazole:{
    name:'Voriconazol',kind:'lookup',aliases:'voriconazole',
    note:'Quả lọc đóng góp khoảng 15% thanh thải trong báo cáo được trích dẫn (Coste 2025). Tài liệu không đưa ra phác đồ CRRT. Cần đối chiếu dạng bào chế và theo dõi nồng độ.'
  },
  ceftriaxone:{
    name:'Ceftriaxon',kind:'lookup',aliases:'ceftriaxone',
    note:'Tài liệu nêu SC 0,69 và thanh thải ngoài thận được bảo tồn, không cần giảm liều chỉ vì CRRT (Kroh 1996). Không suy ra mức giảm liều từ SC đơn độc. Đối chiếu chỉ định và chức năng gan, thận.'
  },
  echinocandin:{
    name:'Echinocandin',kind:'lookup',aliases:'anidulafungin caspofungin micafungin',
    note:'Echinocandin ít qua quả lọc (SC dưới 0,01 theo González de Molina 2014). Tài liệu không nêu liều chung cho nhóm. Tra phác đồ theo từng hoạt chất và chỉ định.'
  }
};
