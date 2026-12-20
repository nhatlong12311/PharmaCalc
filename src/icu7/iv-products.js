// Adult teaching examples are independent of serum values and calculated deficits.
// Strengths and route limits apply only to the named preparations.
const label=(title,id)=>[title,'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+id];
const gluSources=[
  label('DailyMed · Calci gluconat 10 mL','13d7cfc9-ff7a-437e-8c21-d9709ac07d48'),
  label('DailyMed · Calci gluconat 50 mL','fb40eba7-04e5-40dc-8a95-5f45e7bd70bc')
];
const glu={
  unit:'g',substance:'calci gluconat',strength:0.1,sizes:[10,50],mix:true,
  stock:'10% · 100 mg muối/mL, tương đương 9,3 mg calci nguyên tố/mL.',
  routes:['Chọn đường truyền chắc chắn, theo dõi đau và thoát mạch.','Cùng giới hạn nồng độ và tốc độ theo nhãn. Xác nhận đường truyền thông tốt.'],
  caution:'Theo dõi ECG. Không pha chung với phosphat, bicarbonat hay ceftriaxon. Không truyền đồng thời với ceftriaxon qua chạc chữ Y.',
  section:'3.3',links:gluSources
};
const prep=(size,dose,volume,hours,extra={})=>({line:'peripheral',size:String(size),dose,method:'final',fluid:'ns',volume,by:'hours',hours,...extra});
const phosphateWarning='Không tiêm trực tiếp. Không truyền cùng dịch chứa calci. Theo dõi phospho, calci, kali, natri, magnesi và chức năng thận.';
const sps=['NHS SPS · Nồng độ theo đường truyền','https://www.sps.nhs.uk/articles/treating-acute-hypomagnesaemia-in-adults/'];
const magnesium={
  unit:'g',substance:'MgSO₄',section:'3.1',mix:true,
  routes:['Mô phỏng chọn giới hạn thấp 5% (50 mg/mL) trong khoảng 5–10% của SPS.','Tối đa 20% (200 mg/mL) sau pha.']
};
function magnesiumFR(percent,brand,code,sizes,mmolPerMl,grams){
  const title='MgSO₄ '+percent+'% · '+brand;
  return {...magnesium,title,mmolPerMl,sizes,strength:percent/100,
    stock:title+' · '+percent*10+' mg MgSO₄/mL, tương đương '+String(mmolPerMl).replace('.',',')+' mmol Mg²⁺/mL.',
    limits:'Mô phỏng bù điện giải thường quy tối đa 2 g/giờ. Pha loãng. Nếu cần bù kali, dùng túi riêng. Kiểm tra chỉ định và tổng liều 24 giờ.',
    caution:'Chống chỉ định khi độ thanh thải creatinin dưới 30 mL/phút/1,73 m². Suy thận cần giảm liều và theo dõi sát. Theo dõi Mg²⁺, huyết áp, hô hấp, phản xạ và nước tiểu. Không áp dụng cho sản giật hay xoắn đỉnh.',
    links:[['Nhãn Pháp · '+title,'https://base-donnees-publique.medicaments.gouv.fr/medicament/'+code+'/extrait'],sps],
    example:prep(10,grams,500,24,{renal:'normal',indication:'routine',prior:0})
  };
}
export const ivProducts={
  mg:{...magnesium,
    title:'MgSO₄ 50% · Magnesi sulfat',strength:0.5,sizes:[2,10],mmolPerMl:2.03,
    stock:'50% · 500 mg MgSO₄/mL, tương đương khoảng 4,06 mEq Mg²⁺/mL.',
    limits:'Bù magnesi thường quy, tối đa 2 g/giờ. Phải pha loãng dung dịch 50%.',
    caution:'Theo dõi Mg²⁺, huyết áp, nhịp thở, phản xạ gân và nước tiểu. Suy thận nặng cần rà tổng trong 48 giờ. Không áp dụng cho xoắn đỉnh hay sản giật.',
    links:[label('DailyMed · MgSO₄ 50%','e921a46b-9a5b-4163-9c88-224247541f14'),sps],
    example:prep(2,4,100,4,{renal:'normal'})
  },
  mg15:magnesiumFR(15,'Lavoisier','61106121',[10,20],0.608,1.5),
  mg10:magnesiumFR(10,'Renaudin','65621001',[10],0.406,2),
  glu:{...glu,title:'Calci gluconat · Liều ngắt quãng',
    limits:'Hạ calci cấp có triệu chứng ở người lớn. 1–2 g muối, pha 10–50 mg/mL, tối đa 200 mg/phút.',
    monitor:'Đo lại calci mỗi 4–6 giờ, nếu suy thận mỗi 4 giờ.',
    example:prep(10,1,100,null,{by:'minutes',minutes:20})},
  continuous:{...glu,title:'Calci gluconat · Truyền liên tục',
    limits:'Khởi đầu truyền liên tục theo nhãn. Nồng độ 5,8–10 mg/mL, tốc độ 5,4–21,5 mg muối/kg/giờ.',
    monitor:'Đo calci mỗi 1–4 giờ, chỉnh theo kết quả và đáp ứng.',
    example:prep(10,2,250,4,{weight:70,fluid:'d5'})},
  chloride:{
    title:'Calci clorid · CaCl₂',unit:'g',substance:'CaCl₂',strength:0.1,sizes:[10],
    stock:'10% · 100 mg muối/mL, tương đương khoảng 27 mg calci nguyên tố/mL. Bơm hoặc lọ 10 mL dùng một lần.',
    routes:['Không hỗ trợ đường ngoại vi do nguy cơ hoại tử khi thoát mạch.','Nhãn yêu cầu tĩnh mạch trung tâm hoặc tĩnh mạch sâu. Truyền chậm, không bolus.'],
    limits:'0,2–1 g muối, tối đa 1 mL/phút với chế phẩm 10% này.',
    caution:'Theo dõi ECG và calci ion hóa. Suy thận cần đối chiếu liều khởi đầu 0,2 g. Tránh ceftriaxon, phosphat và bicarbonat. Không đổi ngang thể tích với calci gluconat.',
    section:'3.3',links:[label('DailyMed · CaCl₂ 10%','c4c65e48-85f8-4dcf-6281-06e40959cc79')],
    example:{line:'central',size:'10',dose:0.5,by:'minutes',minutes:15}
  },
  kp:{
    title:'Kali phosphat',unit:'mmol P',substance:'phospho',strength:3,sizes:[5,15],mix:true,
    stock:'Mỗi mL có 3 mmol phospho và 4,4 mEq K⁺. Dùng đúng tỷ lệ trên lọ.',
    routes:['Tối đa 6,8 mmol P và 10 mEq K⁺ trong 100 mL. Mỗi giờ tối đa 6,8 mmol P và 10 mEq K⁺.',
      'Tối đa 18 mmol P và 26,4 mEq K⁺ trong 100 mL. Mỗi giờ tối đa 15 mmol P và 22 mEq K⁺.'],
    limits:'Một liều tối đa 45 mmol P và 66 mEq K⁺. Trên 10 mEq K⁺/giờ cần ECG liên tục. Cộng mọi nguồn kali.',
    caution:phosphateWarning+' Đã có trường hợp tử vong khi truyền nhanh trong 1–3 giờ. Nếu phospho ban đầu dưới 1,5 mg/dL, đo lại 2 giờ sau truyền.',
    section:'3.2',links:[label('DailyMed · Kali phosphat, bảng 1 và 3','41a85cca-c463-4f39-9335-177b04c290a9')],
    example:prep(5,15,250,4,{screen:'checked',overlap:0})
  },
  nap:{
    title:'Natri phosphat',unit:'mmol P',substance:'phospho',strength:3,sizes:[15],mix:true,
    stock:'Lọ 15 mL. Mỗi mL có 3 mmol phospho và 4 mEq Na⁺.',
    routes:['Đối chiếu giới hạn nồng độ và tốc độ ngoại vi của cơ sở. Theo dõi tại chỗ.','Đối chiếu quy trình đường trung tâm. Không dùng trần tốc độ của kali phosphat.'],
    limits:'Vanderbilt dùng natri phosphat khi K⁺ ≥ 4 mEq/L. Mô phỏng 20, 30 hoặc 40 mmol P trong 250 mL NaCl 0,9% hoặc glucose 5%, truyền 4–6 giờ. Nhãn không nêu trần riêng cho từng đường.',
    caution:phosphateWarning+' Kiểm tra cả tải natri từ dịch pha, nguy cơ quá tải dịch và suy thận.',
    section:'3.2',links:[label('DailyMed · Natri phosphat','6f044d16-295e-43ff-72a3-b045c387bc5c'),
      ['Vanderbilt · Bù phosphat, trang 3','https://www.vumc.org/trauma-and-scc/sites/default/files/public_files/Protocols/Electrolyte%20Repletion%20Guideline.pdf']],
    example:prep(15,30,250,6,{screen:'checked',fluid:'d5'})
  },
  bicarb:{
    title:'Natri bicarbonat · NaHCO₃',unit:'mEq',substance:'NaHCO₃',
    stock:'8,4% = 1 mEq/mL. 4,2% = 0,5 mEq/mL. 1,26% = 0,15 mEq/mL. Mỗi mEq HCO₃⁻ đi kèm 1 mEq Na⁺.',
    routes:['Chỉ mô phỏng dung dịch cuối 1,26% theo hướng dẫn Galway. Ưu tiên túi pha sẵn.','Có thể dùng dung dịch đến 8,4% theo hướng dẫn Galway.'],
    limits:'Toan chuyển hóa không cấp cứu, kiểm tra tốc độ ≤ 1,5 mEq/kg/giờ. Đối chiếu khoảng 4–8 giờ ở mục 4.',
    caution:'Không pha thêm thuốc khác, nhất là calci và magnesi. Kiểm tra khí máu, Na⁺, K⁺ và tải dịch. Đánh giá lại sau truyền, không bù hết chênh lệch theo công thức.',
    section:'4',links:[['Medinfo Galway · NaHCO₃ người lớn','https://medinfogalway.ie/ivguides/sodium-bicarbonate-intravenous-adults'],
      label('DailyMed · NaHCO₃ 8,4%','ba92f45a-0187-4709-aa70-462b8dae09e9')],
    example:{line:'peripheral',stock:'dilute',size:'50',weight:70,by:'hours',hours:6}
  },
  saline:{
    title:'NaCl 3% · Túi pha sẵn',unit:'mL',substance:'NaCl 3%',strength:1,sizes:[500],bag:true,
    stock:'Túi 500 mL, 30 mg NaCl/mL. Mỗi lít chứa 513 mEq Na⁺ và 513 mEq Cl⁻.',
    routes:['Chỉ khi quy trình cơ sở cho phép. Dùng tĩnh mạch lớn, đường truyền thông tốt, theo dõi vị trí truyền thường xuyên.','Kiểm tra vị trí đầu catheter. Không tăng tốc độ chỉ vì có đường trung tâm.'],
    limits:'Chỉ minh họa một bolus đã chỉ định cho hạ natri có triệu chứng nặng, có giám sát. Chọn một phác đồ.',
    caution:'Giới hạn thể tích bơm đúng một bolus. Đánh giá lại triệu chứng và Na⁺ sau mỗi lần, không tự lặp. Rà tổng mức tăng Na⁺ trong 24 và 48 giờ, đặc biệt khi nguy cơ hủy myelin cao. Không truyền cùng bộ dây với máu.',
    section:'2.1',links:[label('DailyMed · NaCl 3%','a8058593-48af-457a-b0f0-166935c7d10c'),
      ['So sánh phác đồ Hoa Kỳ và châu Âu · Bảng 2','https://pmc.ncbi.nlm.nih.gov/articles/PMC5407738/']],
    example:{line:'central',size:'500',protocol:'eu'}
  },
  fluid:{
    title:'Dịch pha sẵn · NaCl 0,9% hoặc glucose 5%',unit:'mL',substance:'dịch',strength:1,bag:true,sizes:[100,250,500,1000],
    stock:'Chỉ tính dịch pha sẵn không thêm thuốc. NaCl 0,9% có khoảng 154 mEq Na⁺/L. Glucose 5% không cung cấp natri.',
    routes:['Kiểm tra đường truyền thông tốt và theo dõi thoát mạch.','Rà tương hợp và tổng thể tích các dịch đang chạy.'],
    limits:'Tính theo thể tích đã chỉ định. Không suy ra loại dịch hay tốc độ từ lượng nước thiếu hụt.',
    caution:'Theo dõi natri, glucose và cân bằng dịch. Không truyền nước cất tĩnh mạch. Kiểm tra lại chỉ định nếu có hạn chế dịch.',
    section:'2.1–2.2',links:[],example:{line:'peripheral',size:'500',dose:500,by:'hours',hours:5,solution:'ns'}
  }
};
export const lines={peripheral:'Ngoại vi',central:'Trung tâm'};
export const fluids={ns:'NaCl 0,9%',d5:'Glucose 5%'};
export const bicarbStock={
  dilute:{name:'8,4% pha thành 1,26% · 75 mEq/500 mL',strength:1,sizes:[10,50,100]},
  ready:{name:'1,26% · Túi pha sẵn 500 mL',strength:0.15,sizes:[500],bag:true},
  half:{name:'4,2% · Nhập thể tích theo nhãn',strength:0.5},
  full:{name:'8,4% · Dùng theo nhãn',strength:1,sizes:[10,50,100]}
};
