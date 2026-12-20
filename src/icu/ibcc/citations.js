// Keep source records intact. The reader and both search modes use the same
// text, so a reference cannot generate a hit that is missing from the page.
export function readingText({text,pmids=[],resources=[]}){
  if(!/\d{5}|\d{4} \d{4}/.test(text))return text;
  // Some imported IDs contain a space. Join only an exact metadata match.
  const joined=text.replace(/\b(\d{1,7}) (\d{1,7})\b/g,(value,a,b)=>pmids.includes(a+b)?a+b:value);
  const marked=joined.replace(/\b(?:(?:PMID|PMC)\s*:?\s*)?(\d{5,8}|97[89]\d{10})\b/gi,(value,id,i)=>{
    if(value!==id||pmids.includes(id)||resources.some(([name])=>name===id))return '\0';
    // Some citations have no link metadata. Only accept a standalone
    // citation-list entry, never part of a dose, range, DOI or product code.
    if(id.length>=7&&id.length<=8&&/[(,;]\s*$/.test(joined.slice(0,i))&&
       /^\s*(?:[,;][^()]*)?\)/.test(joined.slice(i+id.length)))return '\0';
    return value;
  });
  if(marked===text)return text;
  // Remove separators attached to identifiers, keeping mixed notes such
  // as "(98%; PMID …)" readable and leaving the clinical value intact.
  return marked.replace(/(?:\0\s*[,;]\s*)+\0/g,'\0')
    .replace(/: \(\) (?=\(\0\)$)/g,') ')
    .replace(/([.:,;]?)\s*\(\s*(?:ví dụ:\s*)?\0\s*[,;*]?\s*(?:\)|$)(\.?)/gi,
      (match,before,after,i)=>before===','&&i+match.length===marked.length?after:before||after)
    .replace(/[,;:]\s*\0(?=\s*[,;).]|$)/g,'')
    .replace(/\0\s*[,;]\s*/g,'')
    .replace(/\(\s*\0\s*/g,'(')
    .replace(/\s*\0/g,'').trim();
}

export function readingResources(resources){
  return resources?.filter(([name,url])=>!/^(?:PMC|PMID\s*)?\d{5,8}$|^97[89]\d{10}$/i.test(name.trim())&&
    !/^https:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/|www\.ncbi\.nlm\.nih\.gov\/(?:m\/)?pubmed\/)/i.test(url));
}
