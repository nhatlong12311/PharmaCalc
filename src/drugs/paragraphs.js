import {clinicalRuns} from './clinical-text.js';

// Presentation only. A break is a hint for the reader, never an indication,
// a dose boundary, or a link to a passage in the other language.
const heading=/^ *[\p{Lu}][\p{L}\p{M}\d ,’'()/-]{2,70}:(?=\s|$)/u;
const abbreviation=/(?:^|[^\p{L}])(?:\p{L}|(?:\p{L}\.)+\p{L}|dr|mr|mrs|ms|prof|vs|etc|approx|eg|ie|vd|st|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec|inc|ltd|co|no|vol|ref|fig|pp|al|spp|ssp|subsp|var|hr|hrs|min|sec|wk|mo|yr|mg|mcg|kg|ml|iv|im|po|sc|sq|prn|bid|tid|qid|max|avg|tp)\.$/iu;
const unit=/^(?:mg|mL|mEq|mcg|kg|µg|μg|mmol|IU|U|G|L|mg\/kg|hours?|minutes?|days?|giờ|phút|ngày|đơn vị)(?!\p{L})/iu;

function headingOf(text){
  const label=heading.exec(text)?.[0];
  if(!label||!/[\p{Ll}]/u.test(label)||label.includes('(')!==label.includes(')'))return;
  return label;
}

// OCR often wraps a dose between the number and the unit. Require a full
// stop and a new sentence, even across line breaks. A colon stays attached
// to its body. Keep material in parentheses and references together.
function prose(text,out){
  let start=0;
  const stack=[];
  const closing={'(':')','[':']','{':'}'};
  function emit(end){
    const value=text.slice(start,end);
    const label=headingOf(value);
    out.push(label?{text:value,table:false,label}:{text:value,table:false});
    start=end;
  }
  for(const match of text.matchAll(/[([{\])}]|[.!?][”"’']?\s+|[\r\n]+/gu)){
    const token=match[0];
    if('([{'.includes(token)){stack.push({close:closing[token],at:match.index});continue}
    if(')]}'.includes(token)){
      // Some scanned citations end in a parenthesis after a missing bracket.
      // A broken reference should not swallow the next several pages.
      for(let i=stack.length-1;i>=0;i--)if(stack[i].close===token){stack.length=i;break}
      continue;
    }
    if(stack.length){
      if(match.index-stack[0].at<550||!/[.!?]/.test(token))continue;
      stack.length=0;
    }
    const end=match.index+token.length;
    if(end===text.length)continue;
    const lineBreak=/[\r\n]/.test(token);
    if(!lineBreak&&(end-start<160||text.length-end<45))continue;
    const after=text.slice(end,end+76);
    if(!/^ *(?:[•▪●] +)?\p{Lu}/u.test(after)||unit.test(after.trimStart()))continue;
    if(/^[\r\n]/.test(token)){
      // An unpunctuated line may just be a wrapped sentence. Only start
      // another block for an explicit heading after a complete-looking line.
      const before=text.slice(Math.max(start,match.index-64),match.index).trimEnd();
      if(!headingOf(after)||!/[\p{Ll})\]]$/u.test(before)||unit.test(before.split(/\s+/).at(-1)))continue;
    }else if(token[0]==='.'){
      const before=text.slice(Math.max(start,match.index-40),match.index+1);
      if(abbreviation.test(before)||/\d\.$/.test(before))continue;
    }
    emit(end);
  }
  if(start<text.length)emit(text.length);
}

export function paragraphs(text){
  const out=[];
  let start=0,table=false;
  function flush(end){
    if(start===end)return;
    const value=text.slice(start,end);
    if(table)out.push({text:value,table:true});
    else prose(value,out);
    start=end;
  }
  // Preserve consecutive TSV rows even when a row has merged or empty cells.
  for(const line of text.matchAll(/[^\r\n]*(?:\r\n|[\r\n]|$)/g)){
    if(!line[0])break;
    const isTable=line[0].includes('\t');
    if(isTable!==table){flush(line.index);table=isTable}
  }
  flush(text.length);
  return out;
}

// Preserve complete dose expressions. Citations stay legible and in place.
const keyPhrase=/(?:^|[\s(.;])((?:lưu ý|chú ý|khuyến cáo|thận trọng|chống chỉ định|liều (?:nạp|tấn công|khởi đầu|duy trì|tối đa|ban đầu|thường dùng)|khoảng liều thường dùng|điều chỉnh liều|không khuyến cáo|theo dõi(?=:)|ngừng thuốc|đường uống|truyền tĩnh mạch|tiêm tĩnh mạch|tiêm dưới da|thẩm tách máu|lọc máu liên tục|suy thận|suy gan|loading dose|initial dose|maintenance dose|maximum dose|usual dosage range|note|monitoring|caution|contraindications|hemodialysis|IV|IM|SC|PO|CRRT|CVVHDF|CVVH|AUC|CrCl|eGFR)(?![\p{L}\d])[:]?)/giu;
const citation=/[([][\p{L}][\p{L}\s.,&/;’'–-]{1,52}(?:19|20)\d\d[a-z]?[)\]]/gu;
const population=/^(?:Người lớn và người cao tuổi|Người lớn|Người cao tuổi|Trẻ em|Adult & Geriatric|Adults?|Geriatric|Pediatric)(?=\s*\n)/iu;
export function typography(text,label,clinical=true){
  const runs=clinicalRuns(text,clinical);
  const intro=label||population.exec(text)?.[0];
  if(intro)runs.push({start:0,end:intro.length,tag:label?'strong':'b'});
  for(const [re,tag] of [[citation,'cite'],[keyPhrase,'strong']]){
    for(const m of text.matchAll(re)){
      const end=m.index+m[0].length;
      runs.push({start:end-(m[1]||m[0]).length,end,tag});
    }
  }
  let end=0;
  return runs.sort((a,b)=>a.start-b.start||b.end-a.end).filter(r=>{
    if(r.start<end)return false;
    end=r.end;return true;
  });
}
