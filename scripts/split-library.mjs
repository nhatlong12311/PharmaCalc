// Only drug entries are published. Convert older mixed books before building,
// so the original ZIP available for download cannot bring the pages back.
import {createHash} from 'node:crypto';
import {translationCoverage} from '../src/drugs/ocr-translation.js';

export function checkEdition(book){
  if(book?.edition!=='monographs'||'pages' in book||'scans' in book||!Array.isArray(book.records)||
    !book.records.length||book.records.some(r=>!r||'range' in r||'page' in r||'scan' in r||'image' in r||
      !Array.isArray(r.sections)||!r.sections.length||r.sections.some(s=>!s||'at' in s)))
    throw Error('Cần thư viện chỉ có chuyên luận. Hãy chạy scripts/export-open.py với --monographs.');
}

export async function splitLibrary(book,put){
  checkEdition(book);
  async function writeJson(value){
    const data=Buffer.from(JSON.stringify(value));
    if(data.length>24*1024**2)throw Error('Một phần thư viện vượt 24 MiB.');
    const sha256=createHash('sha256').update(data).digest('hex');
    await put(sha256+'.json',data);
    return {sha256,size:data.length};
  }
  const {label,sourceLanguage,warnings,records,edition}=book;
  const files=[],step=16;
  for(let i=0;i<records.length;i+=step)
    files.push(await writeJson(records.slice(i,i+step).map(r=>r.sections)));
  return writeJson({
    edition,label,sourceLanguage,warnings,coverage:{sections:translationCoverage(book).sections},
    records:records.map(({sections,...entry})=>entry),
    chunks:{records:{step,files}}
  });
}
