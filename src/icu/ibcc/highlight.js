// Keep the same word boundaries as library.js, including PE vs PEEP and K vs AKI.
const fold=value=>value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/đ/g,'d').replace(/[^a-z0-9]/g,' ');
const words=query=>new Set(fold(query).match(/[a-z0-9]+/g));
const term=word=>word.length<4?' '+word+' ':word;

export function matchesHeading(text,query=''){
  const heading=' '+fold(text)+' ';
  for(const word of words(query))if(!heading.includes(term(word)))return false;
  return true;
}

export function highlightParts(text,query=''){
  const terms=words(query);
  if(!text||!terms.size)return text?[{text,hit:false}]:[];

  // Map normalized positions back to whole original characters. A subscript,
  // ligature or decomposed Vietnamese vowel may span different UTF-16 lengths.
  const offsets=[];
  let normalized=' ';
  for(const {0:char,index} of text.matchAll(/.[\u0300-\u036f]*/gsu)){
    const value=fold(char);
    for(let i=0;i<value.length;i++)offsets.push([index,index+char.length]);
    normalized+=value;
  }
  normalized+=' ';
  const marked=new Uint8Array(text.length);
  for(const word of terms){
    const needle=term(word);
    for(let i=normalized.indexOf(needle);i>=0;i=normalized.indexOf(needle,i+1)){
      const first=i+(word.length<4?0:-1);
      marked.fill(1,offsets[first][0],offsets[first+word.length-1][1]);
    }
  }
  const parts=[];
  let start=0;
  for(let i=1;i<=text.length;i++){
    if(marked[i]===marked[start])continue;
    parts.push({text:text.slice(start,i),hit:!!marked[start]});
    start=i;
  }
  return parts;
}
