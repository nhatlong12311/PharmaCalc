import {documents} from './archive.js';
import {parseText} from './text.js';
import {readBook,contentBudget,checkBookSize} from './catalog.js';

// Decode strictly: replacement characters can silently change a dose or a unit.
async function decode(blob) {
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const prefix=new TextDecoder().decode(bytes.subarray(0,1024));
  const encoding=bytes[0]===255&&bytes[1]===254?'utf-16le':
    bytes[0]===254&&bytes[1]===255?'utf-16be':
    prefix.match(/(?:<\?xml[^>]*encoding|<meta[^>]*charset)\s*=\s*["']?([\w.-]+)/i)?.[1] || 'utf-8';
  try{return new TextDecoder(encoding,{fatal:true}).decode(bytes)}
  catch{throw Error('Không giải mã được văn bản. Hãy chuyển tệp sang UTF-8.')}
}
export async function importBook(file,progress,signal){
  const records=[],warnings=[],assets=new Map();
  const count=contentBudget();
  let scans,pages,edition,sourceLanguage,label=file.name,files=0,ignored=0,images=0;
  function warn(w){
    if(warnings.length<25)warnings.push(w.slice(0,600));
    else ignored++;
  }
  const check=()=>{if(signal.aborted)throw new DOMException('Đã hủy','AbortError')};
  for await(const {source,kind,blob,warning} of documents(file,progress,signal)){
    check();
    if(warning){warn(warning);continue}
    if(++files%10===0)await new Promise(done=>setTimeout(done,0));
    let items,addedPages;
    try{
      if(kind==='pdf'){
        const {parsePdf}=await import('./pdf.js');
        const result=await parsePdf(blob,source,progress,signal);
        result.warnings.forEach(warn);
        items=result.records;
        assets.set(source,blob);
      }else if(kind==='image'){
        images++;
        assets.set(source,blob);
        items=[{name:source.split('/').pop().slice(0,256),group:'',aliases:[],source,image:true,
          sections:[{title:'Ảnh gốc',text:''}]}];
      }else if(kind==='json'){
        const result=readBook(await decode(blob));
        checkBookSize(blob.size,result);
        if(files===1){sourceLanguage=result.sourceLanguage;edition=result.edition}
        if(result.pages){
          if(pages||scans)throw Error('Hãy nhập riêng mỗi bộ trang văn bản.');
          addedPages=result.pages;
        }
        if(result.scans){
          if(pages)throw Error('Hãy nhập riêng từng phiên bản sách.');
          if(scans&&JSON.stringify(scans)!==JSON.stringify(result.scans))throw Error('Hãy nhập riêng từng bộ PDF.');
          scans=result.scans;
        }
        if(file.name===source||result.scans||result.pages||result.edition)label=result.label;
        result.warnings.forEach(warn);
        if(result.records.some(r=>r.page||r.image))warn('JSON chỉ có chỉ mục và văn bản. Nhập lại sách để xem trang gốc.');
        items=result.records.map(item=>item.page||item.image?{...item,indexOnly:true}:item);
      }else{
        items=parseText(await decode(blob),source);
        if(!items.length)warn(source+' không có nội dung văn bản đọc được.');
      }
    }catch(e){
      check();
      warn(source+' · '+e.message);
      continue;
    }
    if(addedPages){
      count(addedPages,true);
      pages=addedPages;
    }
    for(const item of items){
      count(item.sections,!!pages);
      if(records.length>=30000)throw Error('Sách quá lớn. Hãy chia thành phần không quá 30.000 mục.');
      records.push(item);
    }
  }
  check();
  if(!records.length)throw Error(warnings[0]||'Không tìm thấy nội dung được hỗ trợ trong tệp.');
  if(images)warn('Ảnh chưa qua OCR. Chỉ tìm được theo tên tệp.');
  if(ignored)warnings.push('Còn '+ignored+' cảnh báo khác. Kiểm tra lại tệp gốc.');
  return {label,records,warnings,assets,...(files===1&&edition?{edition}:{}),...(files===1&&sourceLanguage?{sourceLanguage}:{}),...(pages?{pages}:{}),...(scans?{scans}:{})};
}
