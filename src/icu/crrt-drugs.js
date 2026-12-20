import book from '../special/book.json' with {type:'json'};

// Tính liều thuốc trong CRRT, §4–5 và §8. Các chuỗi dành cho tra cứu.
// CL tính bằng mL/phút trừ khi ghi rõ đơn vị khác. Vd có cả L và L/kg.
// ‡ = CL toàn phần trừ CL quả lọc, có thể gồm một phần CL thận tồn dư.
// inferredDose đánh dấu thuốc có hệ số ở mục 4 nhưng không được mục 5
// xếp vào nhóm tính liều theo công thức và đích.
// Explicit point values from the CRRT book and the merged guide §4.4.
// Keep qualifications on the displayed value. Never parse intervals or case data.
const pointSc=(scValue,detail='')=>({scValue,sc:scValue+detail});
// All initial regimens are read from the same tables as the searchable
// guide. Never infer clearance or a numeric dose from a text cell.
function regimen(table,row,extra=''){
  const [drug,dose,warning]=book.tables[table][row];
  const name=drug.replace(/ \((?:Sc |nhãn|0,)[^)]*\)$/,'');
  const target=[warning,extra].filter(Boolean).join('. ')||'Đối chiếu chỉ định, tình trạng lọc và nồng độ thuốc nếu có.';
  return {name,dose,target,source:'Sổ tay tình huống đặc biệt · Mục 4.4',table,row};
}
function fromTable(table,row,aliases='',kind='lookup'){
  const r=regimen(table,row);
  return {name:r.name,kind,aliases,regimen:r};
}
const scOnly=value=>({...pointSc(value),sa:'—',outside:'—',normal:'—',vd:'—',source:'Sổ tay tình huống đặc biệt · Mục 4.4'});
export const crrtDrugs={
  meropenem:{
    regimen:regimen(4,1,'Mục 4.5 · Beta-lactam tự do 4–8 lần MIC'),
    name:'Meropenem',kind:'model',
    pk:{
      ...pointSc('0,9',' (0,80–0,93)'),sa:'Bằng SC',outside:'50 (40–60)',vd:'0,35–0,45 L/kg',
      normal:'Khoảng 200, trong đó phần thận 130–140',
      source:'Jang và Awdishu 2021, Giles 2000, Veiga và Paiva 2018'
    },
    note:'Trong nghiên cứu RENAL, tăng cường độ lọc kê đơn từ 25 lên 40 mL/kg/giờ không làm tăng rõ thanh thải meropenem qua quả lọc (Roberts DM 2015).'
  },
  imipenem:{
    regimen:regimen(4,2),
    name:'Imipenem',kind:'model',
    pk:{
      sc:'Chưa có số cụ thể, không ghi nhận khác biệt giữa các phương thức',sa:'—',outside:'90–95 (tổn thương thận cấp, mục 4.1). Bảng CRRT trước ghi 91–95.',
      vd:'Khoảng 35 L',normal:'Khoảng 230',source:'Mueller 1993, Fish 2005, Tegeder 1997, Boucher 2016'
    }
  },
  piperacillin:{
    regimen:{...regimen(4,4),name:'Piperacillin/tazobactam'},
    name:'Piperacillin',kind:'model',aliases:'piperacilin piperacilin-tazobactam piperacillin-tazobactam pip/tazo',
    pk:{
      ...pointSc('0,8',' (0,23–0,94)'),sa:'—',outside:'Khoảng 45‡',vd:'0,31–0,44 L/kg',
      normal:'207–257, trong đó phần thận 140',source:'Veiga và Paiva 2018, Awissi 2015, nhãn FDA'
    },
    note:'Chỉ dùng lượng piperacillin để tính. Liều công bố tính theo tổng lượng piperacillin và tazobactam.'
  },
  cefepime:{
    regimen:regimen(4,5,'Mục 21 · Ngưỡng đáy thường dùng 20–35 mg/L, có khác biệt giữa các nghiên cứu'),
    name:'Cefepim',kind:'model',aliases:'cefepime',
    pk:{
      ...pointSc('0,86',' (bảng CRRT, mục 4.4 bản gộp ghi 0,78–0,86)'),sa:'0,78 (CVVHDF) hoặc 0,69 (CVVHD)',outside:'Khoảng 20‡',vd:'0,48–0,55 L/kg',
      normal:'—',source:'Jang và Awdishu 2021, Malone 2001, Philpott 2019'
    },
  },
  ceftazidime:{
    regimen:regimen(4,6,'Theo dõi thời gian trên MIC (Sember 2022)'),
    name:'Ceftazidim',kind:'model',aliases:'ceftazidime',
    pk:{
      sc:'0,81–0,86',sa:'Theo thanh thải urê',outside:'Khoảng 28‡',vd:'0,34–0,37 L/kg',normal:'Khoảng 168',
      source:'Traunmüller 2002, Mariat 2006, Matzke 2000, Davies 1991'
    },
  },
  cazavi:{
    regimen:regimen(4,10,'Theo dõi độc thần kinh, đặc biệt với liều 2,5 g mỗi 8 giờ (Li C 2026)'),
    name:'Ceftazidim / avibactam',kind:'lookup',aliases:'ceftazidime-avibactam CAZ-AVI',
    pk:{
      sc:'0,96 / 0,93 (một ca)',sa:'—',outside:'Khoảng 21 / 23‡',vd:'27 / 31 L',normal:'168 / 223',
      source:'Tian 2026, Wenzler 2017'
    },
    note:'Các số liệu lần lượt thuộc về ceftazidim và avibactam. Mỗi thành phần có độ thanh thải riêng.'
  },
  ceftolozane:{
    regimen:regimen(4,11),
    name:'Ceftolozan',kind:'model',aliases:'ceftolozane ceftolozan-tazobactam',
    pk:{
      ...pointSc('0,94'),sa:'0,88–0,99',outside:'Khoảng 10',vd:'73 L',normal:'68–112',
      source:'Sime 2019, Gatti và Pea 2021, Scott 2016'
    },
    note:'Hệ số chỉ áp dụng cho thành phần ceftolozan. Liều công bố tính theo tổng lượng ceftolozan và tazobactam.'
  },
  cefiderocol:{
    regimen:regimen(4,14,'Truyền trong 3 giờ'),
    name:'Cefiderocol',kind:'cefiderocol',aliases:'Fetroja',
    pk:{
      sc:'0,86–0,98 (in vitro)',sa:'0,78–0,94 (in vitro). Khi tăng lưu lượng, SA giảm từ 0,90 xuống 0,67 ở 4 L/giờ (Wenzler 2022).',
      outside:'Chưa có số riêng. Mô hình theo nhãn dùng phần tự do 0,42 × lưu lượng dịch thải.',
      vd:'—',normal:'—',source:'Wei 2022, Wenzler 2022'
    },
    note:'Nhãn dùng lưu lượng siêu lọc cho CVVH, lưu lượng thẩm tách cho CVVHD và tổng hai lưu lượng cho CVVHDF.'
  },
  vancomycin:{
    regimen:regimen(5,1,'SMARRT và hướng dẫn theo cân nặng là các cách đối chiếu riêng. Không cộng liều hoặc nội suy khoảng trống. Đối chiếu khi nằm ở bậc chồng lấp'),
    name:'Vancomycin',kind:'model',
    pk:{
      ...pointSc('0,7',' (mục 4.4 bản gộp ghi 0,7–0,89)'),sa:'0,66',
      outside:'3,66 + 0,689 × CrCl niệu. Khoảng 14–17‡ là ước tính từ dữ liệu nhóm, không thay thế hoặc cộng vào kết quả hồi quy.',
      vd:'0,4–1,4 L/kg',normal:'Khoảng 68',
      source:'Matzke 1984, Assadoon 2026, Li 2020, Chaijamorn 2011, Joy 1998, Rodvold 1988'
    },
    note:'Công thức theo CrCl niệu đã tính đến chức năng thận tồn dư. Không cộng thêm thanh thải thận khi dùng công thức này.'
  },
  teicoplanin:{
    regimen:regimen(5,2),
    name:'Teicoplanin',kind:'tdm',
    pk:{
      sc:'0,15 (phụ thuộc màng)',sa:'—',outside:'—',vd:'0,5–0,9 L/kg',normal:'—',
      source:'Dubinsky 2022, Mouton 2025, Bellmann 2010, Shi 2022'
    },
    note:'Chỉnh liều theo nồng độ đo được. Mục 4.1 ghi PMMA và polysulfon có thể hấp phụ teicoplanin.'
  },
  linezolid:{
    regimen:regimen(5,3),
    name:'Linezolid',kind:'filter',
    pk:{
      ...pointSc('0,8',' (0,69–0,92)'),sa:'0,77–0,81',outside:'—',vd:'0,5–0,6 L/kg',normal:'—',
      source:'Jang và Awdishu 2021, Pea 2004, Bandín-Vilar 2022, Villa 2016'
    },
  },
  daptomycin:{
    regimen:regimen(5,4,'Đáy từ 24,3 mg/L liên quan nguy cơ tăng CPK (Hoff 2020, Jones 2021)'),
    name:'Daptomycin',kind:'model',inferredDose:true,
    pk:{
      ...pointSc('0,13',' (mục 4.4 bản gộp, khoảng 0,10–0,16)'),sa:'0,05–0,15 (in vitro)',outside:'Khoảng 5–6',vd:'0,23 L/kg',normal:'9–12',
      source:'Vilay 2011, Wenisch 2012, Gregoire 2021'
    },
  },
  amikacin:{
    regimen:regimen(5,5,'Loại cân tùy bối cảnh, đo đỉnh sau liều đầu (mục 21)'),
    name:'Amikacin',kind:'tdm',
    pk:{
      sc:'0,93 (một ca)',sa:'—',outside:'5–9',vd:'0,47 L/kg',normal:'—',
      source:'Roger 2016, Kinowski 1993, Armendariz 1990'
    },
    note:'Không tự động lặp liều theo thời gian. Màng AN69/PAN có thể hấp phụ aminoglycosid.'
  },
  colistin:{
    regimen:regimen(5,7,'Các phác đồ này không dùng đồng thời. Số liệu liều còn trái chiều (mục 24)'),
    name:'Colistin (CMS)',kind:'colistin',aliases:'colistimethat colistimethate CBA',
    pk:{
      sc:'0,40–0,59, còn 0,22–0,32 sau 48 giờ',sa:'—',outside:'—',vd:'—',normal:'163–207',
      source:'Mariano 2015, Leporati 2014, Karaiskos 2016'
    },
    note:'1 MIU ≈ 33 mg CBA ≈ 80 mg CMS. Không kê theo mg CMS. Màng AN69/PAN có thể hấp phụ colistin.'
  },
  levofloxacin:{
    regimen:regimen(5,11,'Liều trên theo mục 4.4, khác báo cáo CVVH 1,3 L/giờ của Hansen 2001'),
    name:'Levofloxacin',kind:'model',inferredDose:true,
    pk:{
      sc:'0,77–0,96',sa:'0,76',outside:'Khoảng 26‡',vd:'0,9–1,5 L/kg',
      normal:'144–226, trong đó phần thận 96–142',source:'Hansen 2001, Guenter 2002, nhãn FDA'
    },
    note:'Màng AN69/PAN có thể hấp phụ levofloxacin.'
  },
  ciprofloxacin:{
    regimen:regimen(5,10),
    name:'Ciprofloxacin',kind:'model',inferredDose:true,
    pk:{
      ...pointSc('0,76'),sa:'—',outside:'Chưa có số riêng. Quả lọc chiếm 21–32% của CL toàn phần 10,7–12,2 L/giờ.',
      vd:'1,25 L/kg',normal:'—',source:'Roberts DM 2015, Wallis 2001, Roger 2016'
    }
  },
  fluconazole:{
    regimen:regimen(6,1,'AUC tự do/MIC ≥100 (Muilwijk 2020)'),
    name:'Fluconazol',kind:'model',aliases:'fluconazole',
    pk:{
      sc:'Trên 0,7',sa:'—',outside:'Khoảng 17‡',vd:'0,55–0,71 L/kg',normal:'—',
      source:'Patel 2011, Bouman 2006, Yagasaki 2003'
    },
  },
  acyclovir:{
    regimen:regimen(6,4),
    name:'Acyclovir',kind:'model',inferredDose:true,aliases:'aciclovir',
    pk:{
      sc:'0,92–0,98',sa:'—',outside:'29 (trên 1,73 m²)',vd:'—',normal:'327 (trên 1,73 m²)',
      source:'Boulieu 1997, nhãn FDA'
    },
    note:'Các giá trị CL đã chuẩn hóa theo diện tích da 1,73 m². Cần quy về mL/phút của bệnh nhân trước khi tính.'
  },
  ganciclovir:{
    regimen:regimen(6,5,'Đối chiếu CVVHDF và vô niệu (Horvatits 2013)'),
    name:'Ganciclovir',kind:'model',inferredDose:true,
    pk:{
      sc:'0,76–0,95',sa:'—',outside:'Khoảng 20‡',vd:'0,64 L/kg',normal:'Khoảng 246',
      source:'Horvatits 2013, Bastien 1994, nhãn FDA'
    },
  },
  levetiracetam:{
    regimen:regimen(7,1),
    name:'Levetiracetam',kind:'model',
    pk:{...pointSc('0,89',' (mục 4.4 bản gộp, bảng CRRT trước ghi 0,90)'),sa:'0,90',outside:'24,6',vd:'0,56 L/kg',normal:'—',source:'Chaijamorn 2021'}
  },
  polymyxin:{
    regimen:regimen(5,8),
    name:'Polymyxin B',kind:'polymyxin',
    note:'Ba ca ghi nhận tỷ lệ thanh thải qua quả lọc 5,6–12,2%. Có báo cáo AUC thấp hơn khi CVVH (Wang P 2022).'
  },
  voriconazole:{
    regimen:{...regimen(6,2),name:'Voriconazol'},
    name:'Voriconazol',kind:'lookup',aliases:'voriconazole',
    note:'Quả lọc đóng góp khoảng 15% thanh thải trong báo cáo được trích dẫn (Coste 2025). Cần đối chiếu dạng bào chế và theo dõi nồng độ.'
  },
  ceftriaxone:{
    regimen:regimen(4,7,'Mục 21 · Đối chiếu MIC và mức độ nặng'),
    name:'Ceftriaxon',kind:'filter',aliases:'ceftriaxone',pk:scOnly('0,69'),
    note:'Tài liệu nêu SC 0,69 và thanh thải ngoài thận được bảo tồn, không cần giảm liều chỉ vì CRRT (Kroh 1996). Không suy ra mức giảm liều từ SC đơn độc. Đối chiếu chỉ định và chức năng gan, thận.'
  },
  echinocandin:{
    regimen:{...regimen(6,2),name:'Echinocandin'},
    name:'Echinocandin',kind:'lookup',aliases:'anidulafungin caspofungin micafungin',
    note:'Echinocandin ít qua quả lọc (SC dưới 0,01 theo González de Molina 2014). Tra phác đồ theo từng hoạt chất và chỉ định.'
  },
  ertapenem:fromTable(4,3),
  cefazolin:fromTable(4,8),
  ampicillinSulbactam:fromTable(4,9,'ampicillin-sulbactam'),
  meropenemVaborbactam:fromTable(4,12),
  imipenemRelebactam:fromTable(4,13),
  sulbactamDurlobactam:fromTable(4,15),
  gentamicin:fromTable(5,6,'tobramycin','tdm'),
  fosfomycin:fromTable(5,9),
  cotrimoxazole:fromTable(5,12,'cotrimoxazole TMP-SMX'),
  tigecycline:fromTable(5,13,'tigecycline'),
  lipidAntifungals:{...fromTable(6,2,'posaconazole isavuconazole amphotericin B'),name:'Posaconazol, isavuconazol, amphotericin B lipid',
    regimen:{...regimen(6,2),name:'Posaconazol, isavuconazol, amphotericin B lipid'}},
  flucytosine:fromTable(6,3,'flucytosine','tdm'),
  oseltamivir:fromTable(6,6),
  remdesivir:fromTable(6,7),
  ethambutol:fromTable(6,8,'','tdm'),
  lacosamide:{...fromTable(7,2,'lacosamide','filter'),pk:scOnly('0,80')},
  anticonvulsants:fromTable(7,3,'phenytoin valproate phenobarbital','tdm'),
  gabapentin:fromTable(7,4),
  enoxaparinPrevention:fromTable(7,5),
  enoxaparinTreatment:fromTable(7,6),
  digoxin:fromTable(7,7,'','tdm'),
  midazolam:fromTable(7,8),
  morphine:fromTable(7,9,'morphine'),
  milrinone:fromTable(7,10,'milrinone'),
  dabigatran:fromTable(7,11),
  poisoning:fromTable(7,12)
};
