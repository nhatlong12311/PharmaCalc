/** @jsxImportSource react */
// Keep original and translated passages outside the UI dictionary.
import {t} from '../i18n/translate.js';
import metadata from '../i18n/book-labels.json' with {type:'json'};
import {language as appLanguage} from '../i18n/locale.js';
import {fold} from './catalog.js';
import {referenceRuns} from './citations.js';
import {Reference} from './Reference.jsx';
import {paragraphs,typography} from './paragraphs.js';
import './language.css';

// Only known library labels and editorial notes have English equivalents.
export function BookLabel({text}){
  return appLanguage==='en'&&Object.prototype.hasOwnProperty.call(metadata,text)?metadata[text]:text;
}

export function LanguageNote({available,original,language,localized,match,query,title,text}){
  if(!available){
    if(appLanguage==='en'&&/^vi(-|$)/i.test(language))
      return <p className="rx-source-only">{t('Tài liệu này chỉ có tiếng Việt.')}</p>;
    if(!original&&(language||localized)&&!/^vi(-|$)/i.test(language))
      return <p className="rx-source-only">{t('Sách này chưa có bản dịch tiếng Việt.')}</p>;
    return null;
  }
  const key=title&&match&&match.original!==original&&fold(query.trim());
  if(!key||fold(title).includes(key)||fold(text).includes(key))return null;
  return <p role="status" className="rx-source-only">
    {t(original?'Từ khóa chỉ khớp với bản tiếng Việt.':'Từ khóa chỉ khớp với bản tiếng Anh.')}
  </p>;
}

export function Marked({text,query,label,styled=false,clinical=true,references}){
  if(!query?.trim()&&!styled)return text;
  const value=text.normalize('NFC'),key=fold((query||'').normalize('NFC').trim());
  const matches=[];
  if(key){
    const searchable=fold(value);
    if(searchable.length===value.length){
      const raw=key.split(/\s+/).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+');
      for(const m of searchable.matchAll(new RegExp(raw,'g'))){
        matches.push({start:m.index,end:m.index+m[0].length,tag:'mark'});
        if(matches.length===500)break;
      }
    }
  }
  // A search inside a reference temporarily reveals its original text, so
  // even a match crossing the edge of a parenthesis remains one search hit.
  const refs=referenceRuns(value,references).filter(r=>!matches.some(m=>r.start<m.end&&r.end>m.start));
  let runs=styled?typography(value,label,clinical):[];
  if(refs.length){
    let i=0;
    runs=runs.filter(run=>{
      while(i<refs.length&&refs[i].end<=run.start)i++;
      return !refs[i]||run.end<=refs[i].start;
    }).concat(refs).sort((a,b)=>a.start-b.start);
  }
  if(!matches.length&&!runs.length)return text;
  // A highlighted phrase crossing a type boundary remains a single search hit.
  const out=[];
  let start=0,i=0,j=0;
  while(i<runs.length||j<matches.length){
    const run=runs[i],hit=matches[j];
    if(run&&hit&&run.start<hit.end&&run.end>hit.start){i++;continue}
    const item=!hit||run&&run.start<hit.start?runs[i++]:matches[j++];
    const Tag=item.tag;
    out.push(value.slice(start,item.start),item.entry?<Reference key={item.start} entry={item.entry}/>:<Tag key={item.start} data-kind={item.kind}>{value.slice(item.start,item.end)}</Tag>);
    start=item.end;
  }
  out.push(value.slice(start));
  return out;
}

// Keep uncertainty at the point of use without repeating an editorial message.
// The stored original and all exports remain intact.
export function displayText(text){
  return text.replace(/\[(?:cần đối chiếu[^\]\n]{0,90}|OCR “Speck”, cần đối chiếu|ký hiệu CBAV cần đối chiếu OCR)\]/gi,'[?]');
}

export function Content({text,query,clinical=true,references}){
  return paragraphs(displayText(text)).map(({text:part,table,label},i)=>{
    if(table)return <div className="rx-table" key={i} tabIndex={0}><table><tbody>
      {part.replace(/(\r\n|[\n\r])$/,'').split(/\r\n|[\r\n]/).map((row,j)=>
        <tr key={j}>{row.split('\t').map((cell,k)=>
          <td key={k}><Marked text={cell} query={query} clinical={clinical} references={references} styled/></td>)}</tr>)}
    </tbody></table></div>;
    return <p key={i}><Marked text={part} query={query} label={label} clinical={clinical} references={references} styled/></p>;
  });
}
