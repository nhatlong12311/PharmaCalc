import {needle,textOf,titleOf} from './monograph.js';
import {paragraphs} from './paragraphs.js';
import {mentionedConditions} from './clinical-text.js';

// Keep the source row as the link target, including repeated titles. A missing
// section means there is no separate entry in this edition, not a negative finding.
const headings={
  use:'Chỉ định',dose:'Liều dùng',liver:'Chỉnh liều suy gan',renal:'Chỉnh liều suy thận',
  contra:'Chống chỉ định',interaction:'Tương tác thuốc',food:'Tương tác với thức ăn',
  compat:'Tương kỵ và tương hợp',storage:'Bảo quản',prepare:'Chuẩn bị và pha thuốc',
  mix:'Pha chế',admin:'Cách dùng',diet:'Lưu ý về ăn uống',note:'Lưu ý',
  monitor:'Lưu ý và theo dõi',hazard:'An toàn khi xử lý',effects:'ADR · Phản ứng có hại',warning:'Cảnh báo và thận trọng'
};
const order=Object.keys(headings);
const mixing=/\b(?:incompatib\w*|(?:do not|should not(?: be)?|must not(?: be)?|avoid|never) (?:physically )?mix\w*|co-?infus\w+|same (?:iv |intravenous )?(?:line|catheter|syringe|bag)|y[- ]site|tuong ky|khong tuong (?:hop|thich)|(?:khong (?:duoc |nen )?|tranh )(?:pha tron|tron|pha chung)|cung (?:duong truyen|ong tiem|bom tiem|day truyen))\b/;
const injectable=/\b(?:iv|infus\w*|intraven\w*|syringe|catheter|inject\w*|y[- ]site|truyen|tiem|tinh mach)\b/;
function mixingNote(row){
  if(!['admin','prepare','storage','mix'].includes(row.id))return false;
  return [row.section.text,row.section.textVi].some(t=>t&&paragraphs(t).some(({text:line})=>{
    const normalized=needle(line);
    return mixing.test(normalized)&&injectable.test(normalized);
  }));
}

// Only separate explicit clinical subtopics. Do not infer a regimen from
// numbers, split tables or trim a dose to a fixed number of characters.
const transitions={
  dose:/\n(?:chỉ định liều dùng cụ thể|liều (?:dùng )?(?:cụ thể theo chỉ định|theo (?:từng )?chỉ định)|indication[- ]specific dosing|dosage specific to indication|điều chỉnh liều khi phối hợp thuốc|dosage adjustment for concomitant therapy)\s*[:.]/iu,
  renal:/\n(?:truyền liên tục:\s*\nliều nạp|chạy thận nhân tạo|lọc máu, gián đoạn|thẩm tách máu|lọc máu liên tục|thẩm phân phúc mạc|hemodialysis|peritoneal dialysis|CRRT|PIRRT|độc tính trên thận trong quá trình điều trị|độ thanh thải thận tăng cường|augmented renal clearance)(?=[ ,:(])/iu,
  liver:/\n(?:điều chỉnh liều khi có độc tính|độc tính trên gan trong quá trình điều trị|dosage adjustment for toxicity|hepatotoxicity during treatment)\s*[:.]/iu
};
// A new disease heading can also start a separate regimen. Keep qualifiers
// (age, dose changes, monitoring, duration and maximum dose) with the first.
function nextIndication(text){
  for(const m of text.matchAll(/\n(\p{Lu}[^:\n\t]{3,96}):(?=\s)/gu)){
    if(m.index<450||!/[.!?]$/.test(text.slice(0,m.index).trimEnd()))continue;
    const heading=m[1];
    if(/^(?:nếu|sau|trước|khi|đối với|lưu ý|chú ý|thận trọng|liều|điều chỉnh|truyền|tiêm|thời gian|đường|đợt|giai đoạn|người|bệnh nhân|trẻ|không|theo dõi) /iu.test(heading))continue;
    if(/^(?:Nhiễm (?:trùng|khuẩn)|Bloodstream infection|Viêm |Bệnh |Đau |Kiểm soát cơn đau|Thuốc an thần thủ tục|Xơ nang|Áp xe)/iu.test(heading)||
       mentionedConditions(heading).some(d=>heading.startsWith(d)))return m.index;
  }
  return -1;
}
function primaryRegimen(text,id){
  if(text.length<850)return text;
  let cut=text.search(transitions[id]);
  if(id==='dose'&&(cut<0||cut>3200)&&text.length>3000){
    const next=nextIndication(text);
    if(next!==-1)cut=next;
  }
  if(cut<0||cut>text.length-180)return text;
  const first=text.slice(0,cut).trimEnd();
  if(first.length<80||!/[.!?]$/u.test(first))return text;
  if(id==='dose'&&!/\d\s*(?:mg|mcg|µg|g|ml|viên|đơn vị|units?|tablets?)\b/iu.test(first))return text;
  // Keep a table, its introduction, and all footnotes in the same block.
  if(first.includes('\t')&&(!/\n[^\t\n]{15,}/.test(first.slice(first.lastIndexOf('\t')))||text.slice(cut).split('\n')[1].includes('\t')))return text;
  return first;
}

// Preserve complete avoidance lists and never turn a metabolism statement
// into a summary of all interactions.
function interaction(text){
  if(text.length<1000)return text;
  const start=text.search(/(?:^|\s)(?:Tránh dùng đồng thời|Tránh sử dụng đồng thời|Avoid Concomitant Use)\s/iu);
  if(start<0)return text;
  const avoid=text.slice(start).trimStart();
  const end=avoid.search(/\s(?:Tăng (?:tác dụng|hiệu (?:ứng|quả))(?:\s*\/\s*| hoặc )(?:độc tính|độ oxy hóa)|Increased Effect\/Toxicity|Giảm (?:tác dụng|hiệu quả)|Decreased Effect)(?=\s|:)/iu);
  if(end>30&&end<avoid.length-100)return avoid.slice(0,end);
  return text;
}

function excerpt(text,id){
  if(transitions[id])return primaryRegimen(text,id);
  if(text.includes('\t'))return text;
  if(id==='interaction')return interaction(text);
  // Keep contraindications, compounding and individual routes intact.
  if(id==='admin'&&text.length>1300){
    const next=text.search(/\n(?:Xử trí thoát mạch|Kỹ thuật khóa kháng sinh|Intravitreal|Intraventricular|Intrathecal|Miếng dán xuyên da|Viên nén dưới lưỡi|Transdermal|Extravasation management)[: (]/iu);
    if(next>350&&/[.!?]$/.test(text.slice(0,next).trimEnd()))return text.slice(0,next).trimEnd();
  }
  const limit={use:540,monitor:380,warning:430,effects:420}[id];
  if(!limit||text.length<=limit+120)return text;
  if(id==='use'&&/(?:chống chỉ định|ngoại trừ|không dùng|hạn chế sử dụng|limitations of use|except|contraindicated|do not use|\d\s*(?:mg|mcg|mL)\b)/iu.test(text))return text;
  if(id==='warning'&&/boxed warning|cảnh báo đóng (?:hộp|khung)/i.test(text)&&text.length<950)return text;
  const clean=id==='effects'?text.replace(/^Các phản ứng có hại của thuốc và tần suất dưới đây được trích từ thông tin sản phẩm trừ khi có ghi chú khác\.\s*/u,''):text;
  let prefix='';
  for(const block of paragraphs(clean)){
    prefix+=block.text;
    if(prefix.length<limit/2)continue;
    if(/[.!?]$/.test(prefix.trimEnd())&&prefix.length>=limit-160)break;
    if(id==='effects'&&prefix.length>280&&/\n$/.test(prefix)&&!/[,:;(-]$/.test(prefix.trimEnd()))break;
  }
  return prefix.length+100<clean.length?prefix.trimEnd():text;
}

export function quickReference(rows,original){
  const clinical=order.flatMap(id=>rows.filter(row=>row.id===id&&textOf(row,original).trim()&&
    (id!=='mix'||!rows.some(r=>r.id==='prepare')||mixingNote(row))));
  // Preserve reading order when a repeated section title interrupts a
  // cross-reference below a renal table. Both original rows remain addressable.
  for(const row of rows){
    const previous=rows[row.index-1];
    if(row.id!=='dose'||previous?.id!=='renal'||!row.suffix||
       !/\((?:xem|see)\s*$/iu.test(textOf(previous,original)))continue;
    const index=clinical.indexOf(row);
    if(index<0||!clinical.includes(previous))continue;
    clinical.splice(index,1);
    clinical.splice(clinical.indexOf(previous)+1,0,row);
  }
  const chosen=clinical.length?clinical:rows.filter(row=>textOf(row,original).trim()).slice(0,1);
  const items=chosen.map(row=>{
    const {id}=row;
    const full=textOf(row,original);
    const mixing=mixingNote(row);
    const text=mixing?full:excerpt(full,id);
    const boxed=id==='warning'&&/boxed warning|cảnh báo đóng (?:hộp|khung)/i.test(full)&&full!==text;
    let title=original||!headings[id]?titleOf(row,original):headings[id]+row.suffix;
    if(!original&&['liver','renal','admin'].includes(id)&&/(?:\badult\b|người lớn)/iu.test(row.title))
      title+=' (người lớn)';
    if(!original&&id==='compat')title=titleOf(row,false);
    if(!original&&id==='prepare'&&injectable.test(needle(row.section.text+' '+full)))title='Hướng dẫn pha tiêm'+row.suffix;
    if(mixing)title+=original?' · Mixing precautions':' · Lưu ý về tương kỵ';
    return {row,title,text,excerpt:text!==full,mixing,boxed};
  });
  // Many editions put mixing instructions inside a route-specific paragraph.
  // Keep that paragraph with the route. A missing heading is not proof that
  // products can be mixed.
  if(!items.some(item=>item.row.id==='compat')){
    const at=items.findIndex(({row})=>order.indexOf(row.id)>order.indexOf('compat'));
    const sources=items.filter(item=>item.mixing);
    if(at>=0&&(sources.length||items.some(({row})=>['admin','prepare'].includes(row.id)&&
       injectable.test(needle(row.section.text))))){
      const title=original?'IV compatibility':'Tương kỵ';
      const text=sources.length?(original?'See mixing instructions below.':'Lưu ý khi pha chung nằm ở phần '+
        sources.map(s=>s.title.split(' · ')[0]).join(', ')+' bên dưới.'):
        (original?'No separate compatibility section in this source.':'Nguồn không có mục tương kỵ riêng.');
      items.splice(at,0,{row:{id:'compat',index:'mix-note'},title,text,notice:true});
    }
  }
  return items;
}
