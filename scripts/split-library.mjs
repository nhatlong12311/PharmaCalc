// Split only a validated, text-only book. The public build never runs this step.
import {createHash} from 'node:crypto';
import {translationCoverage} from '../src/drugs/ocr-translation.js';

export async function splitLibrary(book,put){
  async function writeJson(value){
    const data=Buffer.from(JSON.stringify(value));
    if(data.length>24*1024**2)throw Error('Một phần thư viện vượt 24 MiB.');
    const sha256=createHash('sha256').update(data).digest('hex');
    await put(sha256+'.json',data);
    return {sha256,size:data.length};
  }
  async function split(items,step,body){
    const files=[];
    for(let i=0;i<items.length;i+=step)
      files.push(await writeJson(items.slice(i,i+step).map(body)));
    return {step,files};
  }
  const {label,sourceLanguage,warnings,records,pages}=book;
  return writeJson({
    label,sourceLanguage,warnings,coverage:translationCoverage(book),
    records:records.map(({sections,...entry})=>entry),
    pages:pages.map(({text,textVi,...entry})=>entry),
    chunks:{
      records:await split(records,16,({sections})=>sections),
      pages:await split(pages,32,({text,textVi})=>({text,textVi}))
    }
  });
}
