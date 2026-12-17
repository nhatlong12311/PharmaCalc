import {Parser} from 'htmlparser2';

// Label matching is for navigation only. Keep the original label and all content.
const key=s=>s.toLowerCase().replace(/[.:/–—-]/g,' ').replace(/\s+/g,' ').trim();
const labels=new Map();
function register(kind,list){
  for(const title of list.split('|'))labels.set(key(title),kind);
}
register('name','Generic name|Generic drug name|Drug name|Tên thuốc|Tên hoạt chất|Hoạt chất');
register('brand','Brand name|Brand names|Trade names|Synonyms|Tên biệt dược|Biệt dược|Tên thương mại|Tên khác');
for(const country of ['US','U.S.','Canada','Canadian']){
  for(const brand of ['Brand name','Brand names']){
    register('brand',country+' '+brand+'|'+brand+' '+country+'|'+brand+' ('+country+')');
  }
}
register('group','Pharmacologic category|Pharmacological category|Therapeutic category|Drug class|Nhóm thuốc|Nhóm dược lý');
register('pronunciation','Pronunciation|Cách phát âm');
register('section',[
  'Boxed warning','US boxed warning','U.S. boxed warning','Black box warning','Alert','Medication safety issues',
  'Use','Use: labeled indications','Use: off-label','Use: off-label: adult','Off-label uses','Indications',
  'Dosing','Dose','Dosage','Dosing: adjusted for toxicity','Dosing: obesity','Dosage and administration',
  'Contraindications','Warnings','Warnings/Precautions','Warnings and precautions','Precautions','Adverse reactions',
  'Drug interactions','Metabolism/Transport effects','Food interactions','Dietary considerations','Monitoring parameters',
  'Test interactions','Pregnancy considerations','Breastfeeding considerations','Lactation considerations','Reproductive considerations',
  'Mechanism of action','Pharmacodynamics','Pharmacokinetics','Pharmacokinetics: additional considerations',
  'Administration','Reconstitution','Dosage forms','Dosage forms: US','Dosage forms: Canada','Storage','Storage/stability',
  'Patient education','Patient counseling information','References','Pricing: US','Compatibility','IV compatibility',
  'Chỉ định','Chống chỉ định','Liều dùng','Cách dùng','Liều dùng và cách dùng','Thận trọng','Cảnh báo','Tương tác',
  'Tương tác thuốc','Tác dụng không mong muốn','Tác dụng phụ','Theo dõi','Suy thận','Suy gan','Bảo quản','Dược động học'
].join('|'));
for(const population of ['Adult','Older adult','Geriatric','Pediatric','Neonatal']){
  register('section','Administration '+population);
  for(const adjustment of ['','Renal impairment','Kidney impairment','Hepatic impairment']){
    register('section','Dosing '+adjustment+' '+population+'|Dosing '+population+' '+adjustment);
  }
}
register('section','Dosing: renal impairment|Dosing: kidney impairment|Dosing: hepatic impairment');

// Prefer the longest label. In particular the first colon in "Dosing: Adult: ..."
// and "Brand Names: US: ..." belongs to the heading.
function classify(text,emphasis=0){
  const prefix=text.slice(0,130);
  if(!/^\p{L}/u.test(prefix))return {};
  const inline=prefix.match(/^(?:brand names?\s*:\s*(?:U\.?S\.?|Canada)|(?:US|U\.S\.|Canadian) brand names?|(?:pharmacologic(?:al)?|therapeutic) category|dosing\s*:\s*(?:adult|older adult|pediatric))(?=\s|:|$)/i);
  const cuts=[emphasis,inline?.[0].length,text.length,...Array.from(prefix.matchAll(/[:：]/g),m=>m.index)];
  for(const cut of cuts.sort((a,b)=>b-a)){
    if(!cut||cut>125)continue;
    const title=text.slice(0,cut).replace(/[:：]\s*$/,'').trim();
    const kind=labels.get(key(title));
    if(kind)return {kind,title,value:text.slice(cut).replace(/^\s*[:：]?\s*/,'')};
  }
  return {};
}

function htmlBlocks(input,emit){
  // No DOM, URLs, styles or scripts from an imported book enter the application.
  const skip=/^(script|style|template|iframe|object|svg|nav|noscript)$/;
  const block=/^(article|section|aside|div|p|h[1-6]|li|ol|ul|br|hr|blockquote|dt|dd|pre|table|tr|caption|figure|figcaption)$/;
  let ignored=0,inTitle=false,title='',line='',level=0,anchor=false,lead=0,bold=-1,cells=null;
  let spans=[],columns=1,rows=1;
  function dimension(value){
    const size=Number(value)||1;
    if(!Number.isInteger(size)||size<1||size>1000)throw Error('Kích thước ô bảng không được hỗ trợ.');
    return size;
  }
  // Reserve blank cells for merged columns and rows. Never copy a value into
  // an adjacent cell, where it could be read as a different dose.
  function skipOccupied(){
    while(spans[cells.length]>0){
      spans[cells.length]--;
      cells.push('');
    }
  }
  const clean=s=>s.replace(/\s+/g,' ').trim();
  function flush(){
    if(cells){line+=' ';return}
    const text=clean(line);
    if(text){
      emit(text,level,anchor,lead);
      anchor=false;
    }
    line='';level=0;lead=0;bold=-1;
  }
  new Parser({
    onopentag(tag,attrs){
      if(ignored||skip.test(tag)||attrs.hidden!=null||attrs['epub:type']==='toc'){
        ignored++;return;
      }
      if(tag==='title'){inTitle=true;return}
      if(block.test(tag))flush();
      if(tag==='table')spans=[];
      if(tag==='tr')cells=[];
      if(tag==='th'||tag==='td'){
        line='';
        columns=dimension(attrs.colspan);rows=dimension(attrs.rowspan);
      }
      if(/^h[1-6]$/.test(tag))level=Number(tag[1]);
      if(tag==='a'&&(attrs.name||attrs.id)&&line.length<=125&&!clean(line))anchor=true;
      if(tag==='strong'||tag==='b')bold=line.length;
      if(tag==='img')line+=' ['+(attrs.alt||'Hình trong bản gốc')+'] ';
      if(tag==='sup'||tag==='sub')line+=tag==='sup'?'^(':'_(';
    },
    ontext(data){
      if(ignored)return;
      if(inTitle)title+=data;
      else line+=data;
    },
    onclosetag(tag){
      if(ignored){ignored--;return}
      if(tag==='title'){inTitle=false;return}
      if(tag==='sup'||tag==='sub')line+=')';
      if((tag==='strong'||tag==='b')&&bold>=0&&!cells){
        const phrase=clean(line.slice(bold));
        if(bold<=125&&!clean(line.slice(0,bold)))lead=phrase.length;
        else if(phrase.length<=125&&labels.has(key(phrase))){
          line=line.slice(0,bold);flush();line=phrase;lead=phrase.length;
        }
        bold=-1;
      }
      if(cells&&(tag==='th'||tag==='td')){
        skipOccupied();
        for(let i=0;i<columns;i++){
          spans[cells.length]=rows-1;
          cells.push(i?'':clean(line));
        }
        line='';
      }
      if(tag==='tr'&&cells){
        skipOccupied();
        if(cells.some(Boolean))emit(cells.join('\t'),0,false,0,true);
        cells=null;line='';
      }
      if(block.test(tag))flush();
    }
  },{recognizeSelfClosing:true}).end(input);
  flush();
  return clean(title);
}

function plainBlocks(input,emit){
  for(const [raw] of input.matchAll(/[^\n\r\f]+/g)){
    let text=raw.trim();
    if(!text)continue;
    if(text.includes('\t')){
      emit(raw,0,false,0,true);
      continue;
    }
    const level=text.match(/^#{1,6}(?=\s)/)?.[0].length||0;
    if(level)text=text.slice(level).trim();
    const bold=text.match(/^(\*\*|__)(.{1,125}?)\1/);
    if(bold)text=bold[2]+text.slice(bold[0].length);
    emit(text,level,false,bold?.[2].length||0);
  }
}

const isName=s=>s&&s.length<=160&&/\p{L}/u.test(s)&&!/[.:!?;]$/.test(s)&&!s.includes('\t');
const phonetic=/^\([^()]{1,110}\)$/;
function nameAt(rows,i,previous,kind){
  const row=rows[i];
  if(row.kind==='name'&&isName(row.value))return row.value;
  if(row.kind||!isName(row.text)||phonetic.test(row.text))return;
  const heading=row.level||row.anchor||row.bold;
  const next=rows[i+1];
  // Accept a short pronunciation line between the drug and the first label.
  const label=phonetic.test(next?.text)?rows[i+2]:next;
  const firstLabel=['pronunciation','brand','group'].includes(label?.kind);
  if(i===0&&(heading||label?.kind&&label.kind!=='name'))return row.text;
  // An introductory paragraph in the next monograph may precede its first label.
  // Never allow a sibling drug heading to append another dose to the last record.
  if(previous?.level&&row.level&&row.level<=previous.level)return row.text;
  if(!label?.kind||label.kind==='name')return;
  // Respect the document's heading hierarchy. Alphabetical chapter headings
  // can contain individual monographs on the next level.
  if(previous?.level){
    if(row.anchor&&kind==='section'&&firstLabel)return row.text;
    if(!/^(?:[a-z]|chapter\s+\S+|drug monographs)$/i.test(previous.text))return;
  }
  if(row.level&&row.level<=2&&firstLabel)return row.text;
  // A second line of brand names before the next metadata field is not a drug.
  if(!firstLabel||kind&&kind!=='section')return;
  if(heading||kind==='section'&&!label.level&&(!rows[i-1]?.kind||rows[i-1].value))return row.text;
}

function record(name,source,rows){
  const aliases=new Set(),sections=[];
  let group='',current=null,lines=[];
  function finish(){
    if(!lines.length){
      if(current)sections.push({title:'Nội dung',text:current.title});
      return;
    }
    const text=lines.join('\n');
    const title=current?.title||'Nội dung';
    sections.push({title,text});
    if(current?.kind==='brand'){
      for(const part of text.split(/[;•\n]/)){
        const alias=part.trim();
        if(isName(alias)&&alias!==name&&aliases.size<5000)aliases.add(alias);
      }
    }
    if(current?.kind==='group'&&!group&&lines[0].length<=250)group=lines[0];
    lines=[];
  }
  for(const row of rows){
    // Keep subheading context (e.g. indication-specific paragraphs under Dosing).
    const nested=current?.level&&row.level>current.level&&(!row.kind||current.kind==='section');
    if(!nested&&(row.kind||row.level&&row.text.length<=125)){
      finish();
      current=row.kind?row:{title:row.text,level:row.level};
      if(row.value)lines.push(row.value);
    }else lines.push(row.text);
  }
  finish();
  if(sections.length)return {name,aliases:[...aliases],group,source,sections};
}

export function parseText(text,source){
  const rows=[],records=[];
  function emit(text,level,anchor,lead,table=false){
    const label=table?{}:classify(text,lead);
    const previous=rows[rows.length-1];
    if(previous?.kind==='name'&&!previous.value&&!label.kind&&isName(text)){
      previous.value=text;
      return;
    }
    rows.push({text,level,anchor,bold:!!lead&&lead===text.length,...label});
  }
  let title='';
  if(/\.(?:x?html?|xht|xml)(?:$|[?#])/i.test(source))title=htmlBlocks(text,emit);
  else plainBlocks(text,emit);
  if(!rows.length)return [];
  const filename=source.split(/[\\/]/).pop().replace(/\.[^.]+$/,'');
  const fallback=(title&&title.length<=160?title:filename.slice(0,160))||'Tài liệu';
  let start=0,heading,kind,name=fallback;
  function append(end){
    const entry=record(name,source,rows.slice(start,end));
    if(entry)records.push(entry);
  }
  for(let i=0;i<rows.length;i++){
    const candidate=nameAt(rows,i,heading,kind);
    if(!candidate){
      if(rows[i].kind)kind=rows[i].kind;
      continue;
    }
    append(i);
    name=candidate;heading=rows[i];start=i+1;kind=null;
  }
  append(rows.length);
  if(!records.length)records.push(record(fallback,source,rows));
  return records;
}
