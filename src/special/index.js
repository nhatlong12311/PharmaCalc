import book from './book.json' with {type:'json'};
import extracorp from './extracorp.js';
import renal from './renal.js';
import shock from './shock.js';
import patients from './patients.js';
import dialysis from '../icu/dialysis.js';
import tdm from '../icu7/tdm2.js';
import {num,pick,n} from '../icu7/shared.js';
import {fold} from '../icu7/catalog.js';
import {scenes} from './sections.js';

const cefiderocol={
  id:'sp-cef-renal',title:'Cefiderocol · Không lọc máu',section:'9.3',functions:['cefiderocol_by_crcl'],
  fields:[pick('filter','Đang điều trị thay thế thận?',{no:'Không lọc máu',yes:'Có hoặc chưa rõ'}),
    num('crcl','CrCl tuyệt đối','mL/phút',{min:0,show:p=>p.filter==='no'})],
  sample:{filter:'no',crcl:120},sampleNote:'Mốc 120 mL/phút trong bảng 9.3.',
  formulas:['Theo mục 25, chọn bậc CrCl từ 120, 60, 30, 15 hoặc dưới 15 mL/phút. Truyền trong 3 giờ.'],
  notes:['Chỉ dùng khi không lọc máu. Khi đang CRRT, dùng bảng theo dịch thải ở mục 4.4. IHD có bảng riêng ở mục 5.4.'],
  compute({filter,crcl}){
    if(filter!=='no')throw Error('Xác định phương thức lọc trước. Dùng mục 4 cho CRRT hoặc mục 5 cho IHD và SLED.');
    const [amount,hours]=crcl>=120?[2,6]:crcl>=60?[2,8]:crcl>=30?[1.5,8]:crcl>=15?[1,8]:[0.75,12];
    return {rows:[['Liều theo mục 25',n(amount)+' g mỗi '+hours+' giờ'],['Thời gian truyền',3,'giờ']],
      steps:['CrCl '+n(crcl,6)+' mL/phút. Chọn bậc theo CrCl chưa làm tròn.'],
      warnings:['Đối chiếu nhãn theo chỉ định và đánh giá lại khi chức năng thận thay đổi.']};
  }
};
const mero=dialysis.find(c=>c.id==='crrt-meropenem');
const beta=tdm.find(c=>c.id==='beta-css-mic');
const extras=[
  {...mero,id:'sp-mero-urine',section:'4.1',sample:mero.example,sampleNote:'Ví dụ theo sổ tay ICU.',
    title:'Meropenem · Nước tiểu 24 giờ',functions:[],
    notes:[...mero.notes,'Đây là mô hình riêng. Không cộng kết quả vào CL thận tồn dư hay thanh thải qua máy.']},
  {...beta,id:'sp-beta-tdm',section:'4.5',functions:[],sample:{measured:6,mic:1},sampleNote:'Minh họa tỷ số từ hai nồng độ, đơn vị mg/L.',
    notes:[...beta.notes,'Dùng cho truyền liên tục. A8 là mục trong sổ tay TDM. Không suy thêm bậc khi bảng để trống.']}
];
export const tools=[...extras,...extracorp,...renal,cefiderocol,...shock,...patients];
export {book};
export const top=section=>Number(String(section).split('.')[0]);
export const toolsFor=chapter=>tools.filter(c=>top(c.section)===chapter);
export const sectionsFor=chapter=>book.sections.filter(s=>top(s.key)===chapter);
export const sectionName=key=>book.sections.find(s=>s.key===String(key))?.title;
export const crrtFunctions=['cl_crrt','frec','dose_for_css','cefiderocol_crrt'];
export function destination(name){
  if(crrtFunctions.includes(name))return {chapter:4};
  const tool=tools.find(t=>t.functions?.includes(name));
  return tool&&{chapter:top(tool.section),calc:tool.id};
}

const terms=value=>fold(value).split(' ').filter(Boolean);
const contains=(line,words)=>words.every(w=>line.includes(w));
export const hit=(text,q)=>contains(fold(text),terms(q));
const textOf=b=>b.text?[b.text]:book.tables[b.table].slice(1).map(row=>row.join(' '));
const searchData=scenes.map(s=>({
  ...s, label:fold([s.title,s.hint,sectionName(s.chapter)].join(' ')),
  lines:sectionsFor(s.chapter).flatMap(section=>section.blocks.flatMap(textOf).map(fold)),
  calcs:toolsFor(s.chapter).map(c=>({id:c.id,title:c.title,label:fold([c.title,c.keywords,...(c.functions||[])].join(' '))}))
}));
export function findScenes(query){
  const words=terms(query);
  if(!words.length)return [];
  return searchData.flatMap(s=>{
    const direct=contains(s.label,words);
    const left=words.filter(w=>!s.label.includes(w));
    // The same drug can have different regimens within one chapter.
    // Never drop a requested modality to force a match.
    const methods=words.filter(w=>['ihd','pirrt','sled','crrt','cvvh','cvvhd','cvvhdf'].includes(w));
    const match=!direct&&(s.calcs.find(c=>contains(c.label,words))||
      s.calcs.find(c=>contains(c.label,[...left,...methods])));
    const count=direct?0:s.lines.filter(line=>contains(line,left)).length;
    // A drug name alone should open the relevant CRRT rows, not a
    // different, standalone urinary-clearance model for the same drug.
    const calc=match&&count&&s.chapter===4&&left.length===1?null:match;
    if(!direct&&!calc&&!count)return [];
    return [{...s,calc,count,rank:direct?0:calc?1:2,filter:!calc&&count?left.join(' '):''}];
  }).sort((a,b)=>a.rank-b.rank||b.count-a.count);
}
