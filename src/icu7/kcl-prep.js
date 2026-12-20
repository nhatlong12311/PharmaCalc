// Bù điện giải và insulin ICU §§1.0, 1.1, 6–7. Bài đọc ICU 34, tuần 5.
// This independent one-bag calculation never receives a whole-body deficit.
import {lines} from './iv-products.js';
import {evaluate} from '../icu/core.js';
import {atCutoff,digitsNear} from '../icu/precision.js';
import {convertPotassium,products} from './potassium.js';
import {n,num,pick} from './shared.js';

export const ampoules=Object.fromEntries(Object.entries(products).filter(([,p])=>
  p.iv&&p.salt==='kcl'&&p.count==='ống'&&!p.custom).map(([id,p])=>[id,p.label]));
export const initialBag={product:'k10-10',unit:'meq',method:'final',by:'rate'};
export const teachingBag={...initialBag,line:'peripheral',dose:'20',volume:'500',rate:'5',other:'no'};
const amount=(key,label,unit,extras={})=>num(key,label,unit,{noGrouping:true,...extras});
const withOther=p=>p.other==='yes';

export const kclBag={
  fields:[
    pick('product','Chế phẩm trên nhãn',ampoules),
    amount('size','Thể tích mỗi ống','mL',{show:p=>Object.hasOwn(ampoules,p.product)&&!products[p.product].size}),
    pick('unit','Lượng KCl cho một túi',{meq:'Theo mEq K⁺',count:'Theo số ống nguyên'}),
    amount('dose','Liều đã chỉ định cho một túi','mEq',{show:p=>p.unit==='meq'}),
    amount('count','Số ống nguyên','ống',{integer:true,show:p=>p.unit==='count'}),
    pick('line','Đường truyền',lines),
    pick('method','Cách pha với NaCl 0,9%',{final:'Pha vừa đủ thể tích cuối',add:'Thêm vào lượng dịch có sẵn'}),
    amount('volume','Tổng thể tích sau pha','mL',{show:p=>p.method==='final'}),
    amount('saline','NaCl 0,9% trước khi thêm KCl','mL',{show:p=>p.method==='add'}),
    pick('by','Thông số truyền đã chỉ định',{rate:'Tốc độ kali',hours:'Thời gian truyền'}),
    amount('rate','Tốc độ kali của túi','mEq/giờ',{show:p=>p.by==='rate'}),
    amount('hours','Thời gian truyền hết túi','giờ',{show:p=>p.by==='hours'}),
    pick('other','Kali từ nguồn khác trong 24 giờ',{no:'Đã rà soát, không có',yes:'Có nguồn kali khác'}),
    amount('otherK','Tổng từ nguồn khác trong 24 giờ','mEq',{show:withOther}),
    amount('overlap','Tốc độ kali truyền đồng thời cao nhất','mEq/giờ',{show:withOther,min:0})
  ],
  compute(p){
    const stock=products[p.product];
    const size=stock.size??p.size;
    const {ml,mg,meq,count}=convertPotassium({mode:'product',product:p.product,size,unit:p.unit,
      amount:p.unit==='meq'?p.dose:p.count});
    const daily=atCutoff(meq+(p.otherK||0),200);
    if(daily>200)throw Error('Tổng kali từ mọi nguồn vượt 200 mEq trong 24 giờ. Kiểm tra lại liều từng túi và tổng ngày.');
    const saline=p.method==='add'?p.saline:p.volume-ml;
    const total=p.method==='add'?p.saline+ml:p.volume;
    const concentration=atCutoff(meq*1000/total,40);
    if(saline<=0||concentration>40)throw Error('Nồng độ sau pha vượt 40 mEq/L. Kiểm tra liều và thể tích cuối với bác sĩ trước khi pha.');
    const hours=atCutoff(p.by==='rate'?meq/p.rate:p.hours,24);
    const rate=p.by==='rate'?p.rate:meq/hours;
    const combined=atCutoff(rate+(p.overlap||0),10);
    if(combined>10)throw Error('Tổng tốc độ kali vượt 10 mEq/giờ. Rà lại tốc độ và các nguồn truyền đồng thời.');
    if(hours>24)throw Error('Thời gian vượt 24 giờ. Cần kiểm tra lại thời gian truyền, độ ổn định và tổng kali theo từng ngày.');
    const exact=atCutoff(count,Math.round(count));
    const whole=Math.floor(exact);
    const open=Math.ceil(exact);
    const partial=(exact-whole)*size;
    const flow=total/hours;
    // Scope of the single-bag simulator, not patient-specific fluid limits.
    if(saline>1000||flow>1000)throw Error('Vượt phạm vi mô phỏng một túi (tối đa 1000 mL NaCl hoặc 1000 mL/giờ). Kiểm tra đơn vị, thể tích và khả năng dung nạp dịch.');
    if(!Number.isSafeInteger(open)||open<1||![meq,ml,mg,total,saline,hours,rate,flow,concentration].every(x=>x>0&&Number.isFinite(x)))
      throw Error('Kiểm tra lại thể tích, liều và đơn vị trên nhãn.');
    return {rows:[['Thể tích KCl',ml,'mL']],stock,size,ml,line:p.line,grams:mg/1000,meq,whole,open,partial,
      saline,total,rate,hours,flow,daily,combined,concentration,method:p.method,by:p.by};
  }
};

export function simulateBag(raw){
  // Only accept the injectable presentations listed in the source. The salt,
  // product units and volume basis are checked before computing the pump rate.
  return evaluate(kclBag,raw);
}

export function timeLabel(hours){
  const seconds=atCutoff(hours*3600,Math.round(hours*3600));
  const h=Math.floor(seconds/3600);
  const m=Math.floor(seconds%3600/60);
  const s=seconds%60;
  return [h&&h+' giờ',m&&m+' phút',s&&n(s,digitsNear(s,2,60))+' giây'].filter(Boolean).join(' ');
}
