import {fold} from './catalog.js';
import {paragraphs,typography} from './paragraphs.js';
import './language.css';

// Only a supplied textVi is a translation. A localized heading alone does not
// mean that the clinical text beneath it has been translated.
export function ReadingLanguage({available,original,language,onChange,localized,match,query,title,text}){
  if(!available){
    if((!language&&!localized)||/^vi(-|$)/i.test(language))return null;
    return <p className="rx-source-only">Nội dung gốc · Chưa có bản dịch tiếng Việt</p>;
  }
  // A hit in the other language should not change the user's reading preference.
  const needle=title&&match&&match.original!==original&&fold(query.trim());
  const hiddenHit=needle&&!fold(title).includes(needle)&&!fold(text).includes(needle);
  return <div className="rx-language">
    <div role="group" aria-label="Ngôn ngữ nội dung">
      <button type="button" aria-pressed={!original} onClick={()=>onChange(false)}>Tiếng Việt</button>
      <button type="button" aria-pressed={original} onClick={()=>onChange(true)}>Bản gốc</button>
    </div>
    {hiddenHit&&<div className="rx-language-notes">
      <p role="status">Từ khóa chỉ khớp với {original?'bản tiếng Việt':'bản gốc'} của phần này.</p>
    </div>}
  </div>;
}

export function Marked({text,query,label,styled=false,clinical=true}){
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
  const runs=styled?typography(value,label,clinical):[];
  if(!matches.length&&!runs.length)return text;
  // A highlighted phrase crossing a type boundary remains a single search hit.
  const out=[];
  let start=0,i=0,j=0;
  while(i<runs.length||j<matches.length){
    const run=runs[i],hit=matches[j];
    if(run&&hit&&run.start<hit.end&&run.end>hit.start){i++;continue}
    const item=!hit||run&&run.start<hit.start?runs[i++]:matches[j++];
    const Tag=item.tag;
    out.push(value.slice(start,item.start),<Tag key={item.start} data-kind={item.kind}>{value.slice(item.start,item.end)}</Tag>);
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

export function Content({text,query,clinical=true}){
  return paragraphs(displayText(text)).map(({text:part,table,label},i)=>{
    if(table)return <div className="rx-table" key={i} tabIndex={0}><table><tbody>
      {part.replace(/(\r\n|[\n\r])$/,'').split(/\r\n|[\r\n]/).map((row,j)=>
        <tr key={j}>{row.split('\t').map((cell,k)=>
          <td key={k}><Marked text={cell} query={query} clinical={clinical} styled/></td>)}</tr>)}
    </tbody></table></div>;
    return <p key={i}><Marked text={part} query={query} label={label} clinical={clinical} styled/></p>;
  });
}
