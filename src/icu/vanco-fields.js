// Vancomycin IV during CRRT in adults. A change of stage determines which
// measurements are meaningful. Do not use predicted CL on top of measured CL.
export const isVanco=p=>p.drug==='vanco';
const stage=s=>p=>isVanco(p)&&p.vStage===s;
const initial=stage('initial'),tdm=stage('tdm'),start=stage('start'),stop=stage('stop');
export const continuous=p=>isVanco(p)&&p.vMode==='ci';
const pump=p=>continuous(p)&&!stop(p);
const ciSample=p=>continuous(p)&&tdm(p);
const iiSample=p=>isVanco(p)&&p.vMode==='ii'&&tdm(p);
const previous=p=>start(p)||(stop(p)&&p.stopSource==='measured');
export const usesFilter=p=>initial(p)||previous(p);
export const usesUrine=p=>initial(p)||(stop(p)&&p.stopSource==='urine');
export const stages={initial:'Khởi đầu khi đang CRRT',tdm:'Chỉnh liều theo nồng độ đo',start:'Bắt đầu CRRT khi đang dùng thuốc',stop:'Ngừng hẳn CRRT'};
export const modes={ci:'Truyền liên tục',ii:'Truyền ngắt quãng'};
export const vancomycinControls=[
  {key:'vMode',label:'Cách truyền',choices:modes,initial:'ci',show:isVanco},
  {key:'vStage',label:'Tình huống',choices:stages,initial:'initial',wide:true,show:isVanco},
  {key:'stopSource',label:'Dữ liệu có trước khi ngừng',initial:'urine',wide:true,show:stop,
    choices:{urine:'CrCl niệu có định giờ',measured:'Độ thanh thải từ TDM trước ngừng'}},
  {key:'cssTarget',label:'Css đích (20–25)',min:20,max:25,unit:'mg/L',wide:true,show:continuous},
  {key:'aucTarget',label:'AUC₂₄ đích (400–600)',min:400,max:600,unit:'mg·giờ/L',wide:true,show:p=>isVanco(p)&&p.vMode==='ii'},
  {key:'vWeight',label:'Cân nặng thực tế',unit:'kg',min:10,max:300,wide:true,show:initial},

  {key:'clSource',label:'Cách xác định thanh thải trước thay đổi',wide:true,initial:'auc',show:previous,heading:'Kết quả TDM trước đó',
    choices:{auc:'Từ tổng liều và AUC₂₄ đo được',cl:'Nhập CL thực đã tính từ TDM'}},
  {key:'priorDose',label:'Tổng liều cũ',unit:'mg/24 giờ',noGrouping:true,show:p=>previous(p)&&p.clSource==='auc'},
  {key:'priorAuc',label:'AUC₂₄ cũ',unit:'mg·giờ/L',noGrouping:true,show:p=>previous(p)&&p.clSource==='auc'},
  {key:'priorCl',label:'CL thực trước thay đổi',unit:'L/giờ',wide:true,show:p=>previous(p)&&p.clSource==='cl'},

  {key:'rate',label:'Tốc độ đang truyền',unit:'mg/giờ',noGrouping:true,show:ciSample,heading:'Nồng độ và tốc độ hiện tại'},
  {key:'css',label:'Css đo được',unit:'mg/L',show:ciSample},
  {key:'vd',label:'Vd đã xác định',unit:'L',optional:true,wide:true,show:ciSample},
  {key:'dose',label:'Liều mỗi lần',unit:'mg',noGrouping:true,show:iiSample,heading:'Phác đồ đang dùng'},
  {key:'interval',label:'Khoảng cách liều',unit:'giờ',show:iiSample},
  {key:'infusion',label:'Thời gian truyền mỗi liều',unit:'giờ',wide:true,show:iiSample},
  {key:'c1',label:'Nồng độ C₁',unit:'mg/L',show:iiSample,heading:'Hai mẫu trong cùng khoảng liều'},
  {key:'t1',label:'Mẫu 1 từ đầu truyền',unit:'giờ',show:iiSample},
  {key:'c2',label:'Nồng độ C₂',unit:'mg/L',show:iiSample},
  {key:'t2',label:'Mẫu 2 từ đầu truyền',unit:'giờ',show:iiSample},
  {key:'stable',label:'Trạng thái ổn định và thanh thải không đổi',initial:'',wide:true,show:tdm,
    choices:{'':'Chọn để xác nhận',yes:'Đã xác nhận đủ điều kiện',no:'Chưa ổn định hoặc vừa đổi chế độ lọc'}},
  {key:'line',label:'Vị trí lấy mẫu',initial:'',wide:true,show:ciSample,
    choices:{'':'Chọn vị trí lấy mẫu',other:'Vị trí khác nòng truyền vancomycin',same:'Cùng nòng truyền hoặc chưa rõ'}}
];

export const vancomycinFilterFields=[
  {key:'scMode',label:'Cách xác định Sc',wide:true,initial:'direct',show:usesFilter,
    choices:{direct:'Nhập Sc đã biết',sample:'Tính từ hai nồng độ đồng thời'}},
  {key:'ufLevel',label:'Dịch siêu lọc',unit:'mg/L',min:0,show:p=>usesFilter(p)&&p.scMode==='sample'},
  {key:'serumLevel',label:'Huyết thanh',unit:'mg/L',show:p=>usesFilter(p)&&p.scMode==='sample'},
  {key:'priorMatched',label:'TDM trước ngừng và thông số máy',initial:'',wide:true,show:p=>stop(p)&&previous(p),
    choices:{'':'Chọn để xác nhận',yes:'Cùng giai đoạn ổn định, máy chạy liên tục',no:'Máy gián đoạn, thay đổi hoặc chưa rõ'}}
];
export const vancomycinExtras=[
  {key:'initialVd',label:'Vd đã xác định',unit:'L',optional:true,wide:true,heading:'Ước tính theo Vd',show:initial},
  {key:'bagDose',label:'Thuốc trong túi',unit:'mg',noGrouping:true,optional:true,heading:'Quy đổi tốc độ bơm',show:pump},
  {key:'bagVolume',label:'Thể tích sau pha',unit:'mL',noGrouping:true,optional:true,show:pump},
  {key:'planDaily',label:'Tổng liều dự kiến',unit:'mg/24 giờ',noGrouping:true,optional:true,wide:true,heading:'Kiểm tra phương án khác',show:continuous},
  {key:'planDose',label:'Liều dự kiến',unit:'mg/lần',noGrouping:true,optional:true,heading:'Kiểm tra phương án khác',show:p=>isVanco(p)&&!continuous(p)},
  {key:'planInterval',label:'Khoảng liều',unit:'giờ',optional:true,show:p=>isVanco(p)&&!continuous(p)}
];

export function vancomycinExample({vMode='ci',vStage='initial',stopSource='urine'}={}){
  const ci=vMode==='ci';
  const base={drug:'vanco',vMode,vStage,...(ci?{cssTarget:22}:{aucTarget:500})};
  if(pump(base))Object.assign(base,{bagDose:1000,bagVolume:250});
  const filter={flowMode:'direct',effluent:2100,hours:24,dilution:'post',sc:0.7,scMode:'direct'};
  const renal={renal:'known',crcl:15.6};
  if(vStage==='tdm')return {...base,stable:'yes',...(ci?
    {rate:50,css:26.6,vd:51.5,line:'other',planDaily:1000}:
    {dose:600,interval:12,infusion:1,c1:30,c2:22,t1:3,t2:11.5,planDose:500,planInterval:12})};
  if(vStage==='start')return {...base,...filter,clSource:'auc',priorDose:450,priorAuc:500};
  if(vStage==='stop'){
    if(stopSource==='urine')return {...base,stopSource,...renal};
    const {hours,...atTdm}=filter;
    return {...base,stopSource,...atTdm,clSource:'cl',priorCl:1.88,priorMatched:'yes'};
  }
  return {...base,...filter,...renal,vWeight:80,...(ci?{initialVd:51.5,planDaily:1200}:{planDose:600,planInterval:12})};
}
