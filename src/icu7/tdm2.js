// Adult ICU handout. Keep differently defined targets, denominators and units
// separate from the hepatic model, especially A8, C1 and C2.
import {n,num,pick} from './shared.js';
import {atCutoff,digitsNear} from '../icu/precision.js';

const weight=num('weight','Cân nặng','kg',{min:10,max:300});
const crcl=num('crcl','CrCl','mL/phút',{min:0,max:400});
const trough=num('measured','Đáy đo được','mg/L');
const yesNo={yes:'Có',no:'Không'};
const dayDose=num('dose','Liều hiện tại','mg/ngày',{noGrouping:true});
const modelNotice='Phép tính mô phỏng, chưa xét dạng thuốc thực tế. Không tự làm tròn thành y lệnh.';
const tdmLinezolid='Đo đáy từ ngày 3, sau đó hằng tuần. Theo dõi công thức máu hằng tuần. Rifampicin có thể làm giảm AUC.';
const lineTarget=num('target','Đáy đích','mg/L',{min:2,max:8});
const linPK={
  id:'linezolid-matsumoto',title:'Linezolid · CL và AUC₂₄',section:'A6',
  fields:[crcl,lineTarget],
  sample:{crcl:30,target:5},
  formulas:['CL = 0,0258 × CrCl + 2,03','AUC₂₄ = 18,2 × đáy đích + 134,4','Liều ngày = CL × AUC₂₄'],
  notes:['Matsumoto áp dụng trên người Nhật trưởng thành. Đích trong A0 là 2–7 hoặc 2–8 mg/L. Nhãn ghi 600 mg mỗi 12 giờ, không chỉnh theo thận.',tdmLinezolid],
  compute({crcl,target}){
    const cl=0.0258*crcl+2.03,auc=18.2*target+134.4;
    return {
      rows:[['Liều theo mô hình',cl*auc,'mg/ngày',2],['CL',cl,'L/giờ'],['AUC₂₄ đích',auc,'mg·giờ/L']],
      steps:['0,0258 × '+n(crcl)+' + 2,03 = '+n(cl,6)+' L/giờ','18,2 × '+n(target)+' + 134,4 = '+n(auc)+' mg·giờ/L',n(cl,6)+' × '+n(auc)+' ≈ '+n(cl*auc,2)+' mg/ngày'],
      warnings:['Mô hình Matsumoto có thể khác liều nhãn. Cần kiểm tra lại bằng định lượng.',modelNotice]
    };
  }
};
const linTrough={
  id:'linezolid-trough',title:'Linezolid · Đáy cao',section:'A6',
  fields:[dayDose,trough,lineTarget,pick('range','Đích của cơ sở',{seven:'2–7 mg/L',eight:'2–8 mg/L'}),
    pick('timed','Mẫu đáy từ ngày 3',yesNo)],
  sample:{dose:1200,measured:14,target:6,range:'seven',timed:'yes'},
  sampleNote:'Giả định mẫu đúng thời điểm và cơ sở dùng đích 2–7 mg/L. Ví dụ này cũng vượt ngưỡng 8 mg/L.',
  formulas:['Liều theo tỷ lệ = liều hiện tại × đáy đích / đáy đo. A6 chỉ nêu giảm theo tỷ lệ khi đáy vượt ngưỡng trên.'],
  notes:[tdmLinezolid,'Nếu đáy dưới 2 mg/L, A6 không dùng phép tỷ lệ để tăng liều.'],
  compute({dose,measured,target,range,timed}){
    if(timed!=='yes')throw Error('A6 sử dụng mẫu đáy từ ngày 3.');
    const limit=range==='seven'?7:8;
    if(target>limit)throw Error('Đáy đích vượt khoảng đã chọn.');
    if(measured<=limit)throw Error('Đáy chưa vượt '+limit+' mg/L. Không áp dụng công thức giảm liều A6.');
    const result=dose*target/measured;
    return {rows:[['Liều theo tỷ lệ',result,'mg/ngày',2]],
      steps:[n(dose)+' × '+n(target)+' / '+n(measured)+' ≈ '+n(result,2)+' mg/ngày'],
      warnings:['Cần đo lại đáy sau khi điều chỉnh.',modelNotice]};
  }
};

const tacTrough={
  id:'tacrolimus-trough',title:'Tacrolimus · Đáy máu toàn phần',section:'A7',
  fields:[dayDose,num('measured','Đáy đo được','ng/mL'),num('target','Đáy đích','ng/mL'),
    pick('stable','Đáy 12 giờ sau 5 liều không đổi',yesNo),
    pick('interaction','Đang thay đổi thuốc tương tác',yesNo)],
  sample:{dose:6,measured:12,target:8,stable:'yes',interaction:'no'},
  sampleNote:'Giả định mẫu đúng thời điểm và chưa thêm thuốc tương tác. Tình huống thêm voriconazol có phép tính riêng.',
  formulas:['Liều theo tỷ lệ = liều hiện tại × đáy đích / đáy đo. Chỉ áp dụng sau 5 liều không đổi.'],
  notes:['Thận phối hợp MMF trong 12 tháng đầu 4–11 ng/mL. Gan 5–20 ng/mL. Tim 10–20 ng/mL trong 3 tháng đầu, sau đó 5–15 ng/mL.',
    'Chọn đích theo tạng ghép và thời điểm. Hematocrit thấp, tiêu chảy, suy gan và thuốc tương tác có thể làm sai lệch diễn giải đáy.'],
  compute({dose,measured,target,stable,interaction}){
    if(interaction==='yes')throw Error('Không ghép công thức chỉnh đáy với phép đổi liều do tương tác. Xem riêng mục A7.');
    if(stable!=='yes')throw Error('Cần mẫu đáy máu toàn phần 12 giờ sau 5 liều không đổi.');
    if(target<4||target>20)throw Error('Đích nằm ngoài các khoảng theo tạng ghép được ghi trong A7.');
    return {rows:[['Liều theo đáy',dose*target/measured,'mg/ngày']],
      steps:[n(dose)+' × '+n(target)+' / '+n(measured)+' ≈ '+n(dose*target/measured)+' mg/ngày'],
      warnings:['Đối chiếu đích theo tạng ghép và thời gian sau ghép. Không cộng dồn với phép giảm liều khi thêm azol.']};
  }
};
const tacChange={
  id:'tacrolimus-change',keywords:'Envarsus azol rifampicin ngậm dưới lưỡi',title:'Tacrolimus · Tương tác và chuyển dạng',section:'A7',
  fields:[pick('mode','Tình huống',{
    azole:'Thêm voriconazol hoặc posaconazol',rif:'Thêm rifampicin',envarsus:'Phóng thích tức thì sang Envarsus',
    sl:'Uống sang ngậm dưới lưỡi',iv:'Truyền liên tục theo cân nặng',oral:'Truyền sang uống'
  }),
  num('dose','Tổng liều ngày ban đầu','mg/ngày',{show:p=>p.mode!=='iv'}),
  {...weight,show:p=>p.mode==='iv'}],
  sample:{dose:6,mode:'azole'},
  sampleNote:'Ví dụ thêm voriconazol dùng liều ban đầu 6 mg/ngày, độc lập với phép chỉnh theo đáy.',
  formulas:['Khi thêm voriconazol hoặc posaconazol, lấy 1/3 liều ban đầu. Khi thêm rifampicin, hệ số ban đầu là 2.',
    'Envarsus bằng 80% liều phóng thích tức thì. Ngậm dưới lưỡi khoảng 50% liều uống.',
    'Truyền liên tục 0,03–0,05 mg/kg/ngày. Tỷ lệ uống so với tĩnh mạch khoảng 4–5 lần.'],
  notes:['Nicardipin có thể làm tăng nồng độ tacrolimus. Nirmatrelvir/ritonavir có hướng dẫn riêng ở A7.'],
  compute({mode,dose,weight}){
    const warnings=['Mỗi tình huống tính riêng từ liều ban đầu. Không nhân nối tiếp các hệ số. Cần theo dõi đáy.'];
    if(mode==='azole')warnings.unshift('A7 ghi đo đáy trong 1–3 ngày khi thêm voriconazol hoặc posaconazol.');
    if(mode==='iv'||mode==='oral'){
      const [base,lo,hi]=mode==='iv'?[weight,0.03,0.05]:[dose,4,5];
      return {rows:[['Đầu thấp',lo*base,'mg/ngày'],['Đầu cao',hi*base,'mg/ngày']],
        steps:[n(base)+' × ('+n(lo)+' đến '+n(hi)+') ≈ '+n(lo*base)+'–'+n(hi*base)+' mg/ngày'],warnings};
    }
    const [label,op,value]={
      azole:['Khi thêm azol',' / 3',dose/3],rif:['Ước tính ban đầu',' × 2',dose*2],
      envarsus:['Envarsus',' × 0,8',dose*0.8],sl:['Ngậm dưới lưỡi',' × 0,5',dose*0.5]
    }[mode];
    return {rows:[[label,value,'mg/ngày']],steps:[n(dose)+op+' ≈ '+n(value)+' mg/ngày'],warnings};
  }
};

const betaNotes='Lấy mẫu sau 24–48 giờ. Đo lại sau điều chỉnh, thay đổi huyết động, chức năng thận hoặc lọc máu.';
const betaContinuous={
  id:'beta-continuous',keywords:'meropenem piperacilin cefepim Css CL',title:'Beta-lactam · Truyền liên tục',section:'A8',
  fields:[pick('method','Dữ liệu hiện có',{ratio:'Css đo và tốc độ truyền',cl:'Thanh thải thuốc'}),
    num('dose','Lượng thuốc truyền trong 24 giờ','g/ngày',{show:p=>p.method==='ratio'}),
    num('measured','Css đo','mg/L',{show:p=>p.method==='ratio'}),
    num('cl','CL của thuốc','L/giờ',{show:p=>p.method==='cl'}),
    num('target','Css đích','mg/L'),
    pick('valid','Truyền liên tục, Css cùng loại, không có dấu hiệu độc tính',yesNo)],
  sample:{method:'ratio',dose:3,measured:4,target:8,valid:'yes'},
  sampleNote:'Meropenem. Giả định Css đo và Css đích cùng loại, không có dấu hiệu độc tính.',
  formulas:['Lượng thuốc truyền mỗi ngày = lượng cũ × Css đích / Css đo.',
    'Liều ngày (mg) = 24 × CL thuốc (L/giờ) × Css đích (mg/L). Chia 1000 để đổi sang g.'],
  notes:[betaNotes,'Đối chiếu ngưỡng độc tính theo thuốc. Piperacilin truyền liên tục có ngưỡng Css trên 157 mg/L. A8 dùng đáy để nêu ngưỡng của cefepim và meropenem.'],
  compute({method,dose,measured,cl,target,valid}){
    if(valid!=='yes')throw Error('Cần xác nhận điều kiện truyền liên tục và loại nồng độ. Khi có độc tính, không suy liều từ tỷ lệ.');
    const ratio=method==='ratio';
    const value=ratio?dose*target/measured:24*cl*target/1000;
    const eq=ratio?n(dose)+' × '+n(target)+' / '+n(measured):'24 × '+n(cl)+' × '+n(target)+' / 1000';
    return {rows:[['Theo Css đích',value,'g/ngày']],steps:[eq+' ≈ '+n(value)+' g/ngày'],
      warnings:['Kiểm tra giới hạn theo thuốc, thận và nguy cơ độc tính. Liều mô hình có thể ngoài nhãn. '+betaNotes]};
  }
};
const piperacilin={
  id:'piperacilin-el-haffaf',title:'Piperacilin · Đích 16 mg/L',section:'A8',
  fields:[crcl],
  sample:{crcl:100},
  formulas:['Piperacilin (g/ngày) = 0,1418 × CrCl + 4,0912. Toán đồ El-Haffaf trong ca mẫu A8.'],
  notes:['Chỉ mô phỏng piperacilin truyền liên tục ở đích 16 mg/L. Không áp dụng cho CRRT, tổng lượng phối hợp với tazobactam hoặc đích khác.',betaNotes],
  compute({crcl}){
    const value=0.1418*crcl+4.0912;
    return {rows:[['Riêng piperacilin',value,'g/ngày',2]],
      steps:['0,1418 × '+n(crcl)+' + 4,0912 ≈ '+n(value,2)+' g/ngày'],
      warnings:['Toán đồ trong ca mẫu không nêu miền CrCl đã được thẩm định. Kết quả có thể ngoài nhãn. Cần kiểm tra Css.']};
  }
};
const fractions={mero:1,pip:0.8,cefep:0.8,imi:0.8,cefta:0.9,ceftri:0.1,ceftriIcu:0.33};
const betaFree={
  id:'beta-free',keywords:'meropenem piperacilin cefepim imipenem ceftazidim ceftriaxon phần tự do',title:'Beta-lactam · Đích toàn phần',section:'A8',
  fields:[pick('drug','Thuốc và phần tự do',{
    mero:'Meropenem ≈ 1',pip:'Piperacilin 0,8',cefep:'Cefepim 0,8',imi:'Imipenem 0,8',cefta:'Ceftazidim 0,9',
    ceftri:'Ceftriaxon ≈ 0,1',ceftriIcu:'Ceftriaxon 0,33 (trung vị ICU)'
  }),num('target','Đích tự do','mg/L')],
  formulas:['Đích toàn phần = đích tự do / phần tự do.'],
  notes:['A8 nêu nhiều đích tùy vị trí nhiễm trùng và hướng dẫn. Không tự chọn bội số MIC.'],
  compute({drug,target}){
    const fraction=fractions[drug],value=target/fraction;
    return {rows:[['Đích toàn phần',value,'mg/L']],steps:[n(target)+' / '+n(fraction)+' ≈ '+n(value)+' mg/L'],
      warnings:['Phần tự do chỉ là ước tính. Ceftriaxon có hai giá trị khác nhau trong A8.']};
  }
};
const betaRatio={
  id:'beta-css-mic',keywords:'Gatti SFPT SFAR',title:'Beta-lactam · Tỷ số Css/MIC',section:'A8',
  fields:[num('measured','Css tự do','mg/L'),num('mic','MIC','mg/L')],
  formulas:['Tỷ số = Css tự do / MIC. Đối chiếu thang Gatti tại A8.'],
  notes:['SFPT/SFAR nêu đích 4–8 lần MIC. Đây là phương pháp khác với công thức tỷ lệ theo Css đích.',betaNotes],
  compute({measured,mic}){
    const r=atCutoff(measured/mic,10);
    const digits=digitsNear(r,3,2,4,8,10);
    const band=r<2?'Tăng 50%':r<=4?'Tăng 25%':r<8?'Không nêu bậc':r<=10?'Giảm 25%':'Giảm 50%';
    const warnings=['Không cộng dồn với cách chỉnh theo Css đích. Nếu rất cao hoặc có độc tính, xem riêng lưu ý A8.'];
    if(r===4||r===8)warnings.unshift('Tại mốc này, bậc Gatti chạm biên đích của SFPT/SFAR. Không tự suy liều từ một ngưỡng.');
    return {rows:[['Css / MIC',r,'lần',digits],['Thang Gatti trong A8',band,'']],steps:[n(measured)+' / '+n(mic)+' ≈ '+n(r,digits)],warnings};
  }
};

const levTrough={
  id:'levetiracetam-trough',title:'Levetiracetam · Đáy ổn định',section:'C1',
  fields:[num('dose','Liều mỗi lần','mg',{noGrouping:true}),pick('hours','Khoảng liều không đổi',{12:'12 giờ',8:'8 giờ'}),
    trough,num('target','Đáy đích','mg/L'),pick('steady','Mẫu đáy ngay trước liều khi đã ổn định',yesNo)],
  sample:{dose:1000,hours:'12',measured:6,target:12,steady:'yes'},
  sampleNote:'Giả định đáy ổn định và giữ khoảng liều 12 giờ. Ca mẫu vượt liều nhãn.',
  formulas:['Liều mới mỗi lần = liều hiện tại mỗi lần × đáy đích / đáy đo. Giữ nguyên khoảng liều.'],
  notes:['Chưa có đích riêng cho ICU. Khoảng 12–46 mg/L mô tả quần thể ngoại trú. Hồi sức thần kinh có dùng 6–20 mg/L.',
    'Bảng thận C1 dùng CrCl chuẩn hóa theo 1,73 m². Mốc 50 nằm ở hai hàng, không tự chọn bậc.'],
  compute({dose,hours,measured,target,steady}){
    if(steady!=='yes')throw Error('Cần mẫu ngay trước liều khi đã ổn định, khoảng 2 ngày theo C1.');
    const perDoseLimit=6000*Number(hours)/24;
    const value=atCutoff(atCutoff(dose*target/measured,1500),perDoseLimit);
    const digits=digitsNear(value,3,1500,perDoseLimit);
    if(value>perDoseLimit)throw Error('Kết quả vượt 6 g/ngày. Phần D chưa có dữ liệu lâm sàng cho mức này.');
    const warnings=['Đích ICU chưa được thẩm định. Kiểm tra bảng thận C1 và đo lại sau 2 ngày. Không dùng tỷ lệ để thay đổi khoảng liều.'];
    if(hours==='8'||value>1500)warnings.unshift('Ngoài nhãn. Mức cao nhất trong bảng thận C1 là 1500 mg mỗi 12 giờ.');
    return {rows:[['Theo tỷ lệ',value,'mg mỗi '+hours+' giờ',digits]],
      steps:[n(dose)+' × '+n(target)+' / '+n(measured)+' ≈ '+n(value,digits)+' mg mỗi lần'],warnings};
  }
};
const levLoad={
  id:'levetiracetam-load',title:'Levetiracetam · Nạp ESETT',section:'C1',
  fields:[weight],formulas:['Liều nạp ESETT = 60 mg/kg, tối đa 4500 mg.'],
  notes:['Chỉ mô phỏng liều nạp trong trạng thái động kinh, thời gian 10 phút theo C1.'],
  compute({weight}){
    return {rows:[['Nạp ESETT',Math.min(weight*60,4500),'mg']],steps:['60 × '+n(weight)+' = '+n(weight*60)+' mg trước khi giới hạn ở 4500 mg.'],
      warnings:['Ngoài nhãn theo C1. Không dùng làm liều duy trì.']};
  }
};
const voriTime='C2 dùng mẫu đáy trong 30 phút trước liều, ngày 3–5. Đo lại 4 ngày sau khi đổi liều hoặc khi đổi đường dùng, thuốc tương tác hay CRP thay đổi nhiều.';
const voriTrough={
  id:'voriconazol-trough',title:'Voriconazol · Bậc chỉnh theo đáy',section:'C2',
  fields:[trough,pick('tox','Độc tính',yesNo),pick('rif','Phối hợp rifampicin',yesNo),
    pick('asian','Ngưỡng cho người châu Á',yesNo),pick('severe','Nhiễm nặng hoặc hệ thần kinh trung ương',yesNo)],
  formulas:['Bảng C2 dùng bậc phần trăm trên liều ngày. Không chỉnh theo tỷ lệ đáy vì động học phi tuyến.'],
  notes:[voriTime,'Phần D ghi chưa đọc được bản gốc một số bảng chỉnh liều. Chưa có toán đồ được thẩm định chung.'],
  compute({measured,asian,severe,tox,rif}){
    if(rif==='yes')throw Error('C2 ghi chống chỉ định phối hợp rifampicin.');
    const lo=severe==='yes'?2:1,hi=asian==='yes'?4:5.5;
    let band;
    if(tox==='yes'||measured>10)band='Bỏ 1 liều, rồi giảm 50%';
    else if(measured<1)band='Tăng 25–50%';
    else if(measured<lo)band='Dưới đích, chưa có bậc cụ thể';
    else if(measured>hi)band='Giảm 25–50%';
    else if(measured===hi)band='Sát biên, cần đối chiếu';
    else band='Giữ nguyên';
    const warnings=['Bậc mô phỏng theo C2, chưa có toán đồ thẩm định chung. '+voriTime];
    if(measured===hi)warnings.unshift('C0 ghi dưới '+n(hi)+' mg/L. C2 chỉ ghi giảm khi trên ngưỡng hoặc có độc tính.');
    return {rows:[['Bậc trong C2',band,''],['Đích dưới',lo,'mg/L'],['Ngưỡng trên C0','< '+n(hi),'mg/L']],
      steps:['Đáy '+n(measured)+' mg/L. '+(tox==='yes'?'Độc tính ưu tiên hơn ngưỡng đáy.':'Đối chiếu trực tiếp các bậc C2, không suy liều theo tỷ lệ.')],warnings};
  }
};
const voriIV={
  id:'voriconazol-iv',title:'Voriconazol · Tĩnh mạch theo nhãn',section:'C2',
  fields:[{...weight,label:'Cân tính liều, hiệu chỉnh nếu BMI ≥35'},crcl,
    pick('liver','Tình trạng gan',{none:'Không xơ gan',ab:'Child-Pugh A hoặc B',c:'Child-Pugh C'}),
    pick('rif','Phối hợp rifampicin',yesNo)],
  formulas:['Nạp 6 mg/kg mỗi 12 giờ trong 24 giờ đầu. Duy trì 4 mg/kg mỗi 12 giờ. Child-Pugh A/B giảm một nửa liều duy trì.'],
  notes:['Tính theo nhãn trong C2. Hướng dẫn Nhật Bản nêu riêng mức duy trì 3 mg/kg mỗi 12 giờ ở người châu Á. Không phối hợp hai quy tắc.',voriTime],
  compute({weight,liver,rif,crcl}){
    if(rif==='yes')throw Error('C2 ghi chống chỉ định phối hợp rifampicin.');
    if(liver==='c')throw Error('C2 không nêu hệ số cho Child-Pugh C.');
    if(crcl<50)throw Error('CrCl dưới 50 mL/phút. C2 ưu tiên đường uống vì tá dược SBECD của dạng truyền có thể tích lũy.');
    const factor=liver==='ab'?2:4;
    return {rows:[['Nạp trong 24 giờ đầu',6*weight,'mg mỗi 12 giờ'],['Duy trì theo nhãn',factor*weight,'mg mỗi 12 giờ']],
      steps:['6 × '+n(weight)+' = '+n(6*weight)+' mg','4 × '+n(weight)+(liver==='ab'?' / 2':'')+' = '+n(factor*weight)+' mg'],
      warnings:['Không áp dụng đồng thời với phác đồ riêng cho người châu Á hoặc thuốc tương tác. Đối chiếu C2.']};
  }
};
const fluconazol={
  id:'fluconazol-kg',title:'Fluconazol · Liều theo cân thực',section:'C3',
  fields:[{...weight,label:'Cân nặng thực'},pick('renal','Chức năng thận',{
    none:'Không lọc máu',ihd:'Lọc máu chu kỳ',crrt:'CRRT'
  }),{...crcl,show:p=>p.renal==='none'}],
  formulas:['Nạp 12 mg/kg, duy trì 6 mg/kg/ngày. CrCl ≤50 mL/phút giảm còn 50% sau liều nạp. Lọc chu kỳ dùng 100% sau mỗi buổi lọc.'],
  notes:['C3 cũng nêu liều cố định 800 mg rồi 400 mg/ngày. Đây là phép tính theo cân nặng, không cộng với liều cố định.'],
  compute({weight,crcl,renal}){
    if(renal==='crrt')throw Error('C3 nêu chế độ ngoài nhãn riêng cho CRRT. Không áp dụng công thức theo CrCl.');
    const reduction=renal==='none'&&crcl<=50;
    const dose=(reduction?3:6)*weight;
    return {rows:[['Nạp',12*weight,'mg'],[renal==='ihd'?'Sau mỗi buổi lọc':'Duy trì',dose,renal==='ihd'?'mg':'mg/ngày']],
      steps:['12 × '+n(weight)+' = '+n(12*weight)+' mg','6 × '+n(weight)+(reduction?' × 50%':'')+' = '+n(dose)+' mg'],
      warnings:['Phép tính theo cân thực có thể khác liều cố định 800 mg rồi 400 mg/ngày trong C3. Đối chiếu phác đồ tại cơ sở.']};
  }
};
const fluMIC={
  id:'fluconazol-mic',title:'Fluconazol · fAUC₂₄/MIC',section:'C3',
  fields:[num('auc','AUC₂₄ tự do','mg·giờ/L'),num('mic','MIC','mg/L')],
  formulas:['Chỉ số phơi nhiễm = fAUC₂₄ / MIC. C3 nêu đích ≥100.'],
  notes:['Liều/MIC là một quy tắc khác. Nguồn ghi >100 nhưng các ví dụ chấp nhận cả mốc 100. Không tự suy liều từ MIC.'],
  compute({auc,mic}){
    const ratio=atCutoff(auc/mic,100);
    const digits=digitsNear(ratio,3,100);
    return {rows:[['fAUC₂₄ / MIC',ratio,'giờ',digits],['So với mốc 100',ratio>=100?'Từ 100 trở lên':'Dưới 100','']],
      steps:[n(auc)+' / '+n(mic)+' ≈ '+n(ratio,digits)],warnings:['Chỉ dùng AUC tự do, không thay bằng AUC toàn phần hay liều ngày.']};
  }
};
const posaTrough={
  id:'posaconazol-trough',title:'Posaconazol · So sánh đáy',section:'C4',
  fields:[trough,pick('form','Dạng dùng',{tablet:'Viên phóng thích chậm',liquid:'Hỗn dịch'}),
    pick('goal','Đích',{prevent:'Dự phòng ≥0,7',treat:'Điều trị ≥1,0',alt:'Điều trị ≥1,25'})],
  formulas:['So sánh đáy ngày 5–7 với đích đã chọn. Mốc 2,5 mg/L trong C4 chỉ áp dụng cho viên.'],
  notes:['Viên phóng thích chậm và hỗn dịch không thay thế theo mg. C0 nêu chưa rõ ngưỡng độc tính.'],
  compute({measured,form,goal}){
    const limit={prevent:0.7,treat:1,alt:1.25}[goal];
    const low=measured<limit;
    const warnings=[form==='liquid'?'Hỗn dịch có quy tắc riêng. C4 nêu tối đa 800 mg/ngày.':'Viên có động học tuyến tính đến 300 mg. Không tự ngoại suy theo tỷ lệ đáy.'];
    if(form==='tablet'&&measured>=2.5)warnings.unshift('Đáy từ 2,5 mg/L trở lên chạm ngưỡng xem xét giảm liều viên ở C4.');
    if(measured>=3.75)warnings.unshift('Đáy đã chạm hoặc vượt 3,75 mg/L. C0 ghi đây là mốc thường dùng, ngưỡng độc tính chưa rõ.');
    return {rows:[['So với đích dưới',low?'Dưới đích':'Từ đích dưới trở lên','']],
      steps:[n(measured)+(low?' < ':' ≥ ')+n(limit)+' mg/L'],warnings};
  }
};
const itraTrough={
  id:'itraconazol-trough',title:'Itraconazol · Tổng nồng độ đáy',section:'C5',
  fields:[pick('method','Phương pháp',{hplc:'HPLC',mass:'Khối phổ',bio:'Thử nghiệm sinh học'}),
    num('parent','Itraconazol','mg/L'),num('metabolite','Hydroxy-itraconazol','mg/L',{min:0})],
  formulas:['Tổng đáy = itraconazol + hydroxy-itraconazol. Dùng kết quả HPLC hoặc khối phổ.'],
  notes:['Lấy mẫu ngày 5–7, có thể mất khoảng 2 tuần để ổn định. C5 nêu mức độc tính trên 3–5 mg/L.'],
  compute({method,parent,metabolite}){
    if(method==='bio')throw Error('Kết quả thử nghiệm sinh học cao gấp 3–7 lần HPLC. Không có hệ số quy đổi duy nhất.');
    const warnings=['Không dùng đích của thuốc mẹ để đánh giá tổng nồng độ.'];
    if(parent+metabolite>=3)warnings.unshift('C5 nêu độc tính trên 3–5 mg/L nhưng chưa nêu rõ áp dụng cho thuốc mẹ hay tổng. Cần đối chiếu phương pháp định lượng.');
    return {rows:[['Tổng đáy',parent+metabolite,'mg/L'],['Đích thuốc mẹ','0,5–1','mg/L'],['Đích tổng trong C5','> 1–1,5','mg/L']],
      steps:[n(parent)+' + '+n(metabolite)+' = '+n(parent+metabolite)+' mg/L'],
      warnings};
  }
};
const isavuTrough={
  id:'isavuconazol-trough',title:'Isavuconazol · Đối chiếu đáy',section:'C6',
  fields:[trough],
  formulas:['So sánh đáy với ngưỡng >1 mg/L và ngưỡng >2 mg/L của một số chuyên gia.'],
  notes:['C0 nêu lấy đáy sau ngày 5–7. C6 không khuyến cáo TDM thường quy.'],
  compute({measured}){
    return {rows:[['Mốc >1 mg/L',measured>1?'Vượt':'Chưa vượt',''],['Mốc >2 mg/L',measured>2?'Vượt':'Chưa vượt','']],
      steps:['Đáy '+n(measured)+' mg/L. Hai ngưỡng được đối chiếu riêng.'],
      warnings:[measured>=4.6?'Đáy đã chạm hoặc vượt khoảng ngưỡng độc tính đề xuất 4,6–5,9 mg/L.':'C6 nêu ngưỡng độc tính đề xuất 4,6–5,9 mg/L. Không có phép chỉnh liều theo tỷ lệ.']};
  }
};
const flucytosin={
  id:'flucytosin-renal',title:'Flucytosin · Liều đơn và khoảng liều',section:'C7',
  fields:[weight,pick('mode','Phép tính',{single:'Chỉ tính liều đơn 25 mg/kg',renal:'Tra thêm khoảng liều theo CrCl, không lọc máu',ihd:'Lọc máu chu kỳ'}),
    {...crcl,show:p=>p.mode==='renal'}],
  sample:{weight:60,mode:'single'},
  formulas:['Liều đơn = 25 mg/kg. Lọc máu chu kỳ có hàng riêng 25–50 mg/kg mỗi 48–72 giờ sau lọc.'],
  notes:['Đỉnh sau 2 giờ, sau 3–5 liều trong 72 giờ đầu. Đích đỉnh 25–100 mg/L, đáy 20–40 mg/L.'],
  compute({weight,mode,crcl}){
    const rows=[['Liều đơn',25*weight,'mg']];
    const steps=['25 × '+n(weight)+' = '+n(25*weight)+' mg'];
    const warnings=['C7 ghi độc tủy và gan khi đỉnh ≥100 mg/L, kể cả đúng 100 mg/L.'];
    if(mode==='renal'){
      if(crcl>20&&crcl<21)throw Error('C7 không có hàng cho CrCl trên 20 và dưới 21 mL/phút. Không làm tròn để chọn hàng.');
      rows.push(['Khoảng liều',crcl>40?6:crcl>=21?12:crcl>=10?24:48,'giờ']);
      steps.push('Tra bảng C7 với CrCl '+n(crcl)+' mL/phút.');
    }else if(mode==='ihd'){
      rows[0][0]='Đầu thấp sau lọc';
      rows.push(['Đầu cao sau lọc',50*weight,'mg'],['Khoảng liều','48–72','giờ']);
      steps.push('50 × '+n(weight)+' = '+n(50*weight)+' mg');
    }else warnings.unshift('Ca mẫu không nêu CrCl. Phép tính liều đơn không xác định khoảng liều.');
    return {rows,steps,warnings};
  }
};
const caspo={
  id:'caspofungin-model',title:'Caspofungin · Mô hình theo cân nặng',section:'C8',
  fields:[weight],
  formulas:['Đề xuất từ mô hình C8 tính nạp 2 mg/kg, sau đó 1,25 mg/kg.'],
  notes:['Echinocandin không TDM thường quy. C8 chưa nêu đích được thẩm định lâm sàng.'],
  compute({weight}){
    return {rows:[['Nạp theo mô hình',2*weight,'mg'],['Sau đó theo mô hình',1.25*weight,'mg']],
      steps:['2 × '+n(weight)+' = '+n(2*weight)+' mg','1,25 × '+n(weight)+' = '+n(1.25*weight)+' mg'],
      warnings:['Đây chỉ là đề xuất mô hình, có thể ngoài nhãn. Chưa có đích được thẩm định lâm sàng.']};
  }
};

export default [
  linPK,linTrough,tacTrough,tacChange,betaContinuous,piperacilin,betaFree,betaRatio,
  levTrough,levLoad,voriTrough,voriIV,fluconazol,fluMIC,posaTrough,itraTrough,isavuTrough,flucytosin,caspo
];
