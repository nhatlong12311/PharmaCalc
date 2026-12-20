// This index comes from the same offline HTML as the lesson reader.
export function lessonIndex(html){
  const start=html.indexOf('const HANDBOOK=');
  const end=html.indexOf(';\nconst CASES=',start);
  if(start<0||end<0)return [];
  return Array.from(html.slice(start,end).matchAll(/<details id=\\"b([^"\\]+)\\" class=\\"lesson [^>]+>\s*(?:\\n)?\s*<summary><span class=\\"num\\">[^<]+<\\\/span><span class=\\"ttl\\">([^<]+)<\\\/span>/g),
    ([,code,title])=>({code,title:title.replaceAll('&amp;','&')}));
}
export function validateStudy(data,lessons){
  const list=(a,n,valid)=>Array.isArray(a)&&a.length<=n&&a.every(v=>typeof v==='string'&&valid(v));
  const caseId=k=>/^[MTEI]\d\d$/.test(k)&&lessons.has(k);
  const answer=k=>lessons.has(k)&&!caseId(k)||/:[012]$/.test(k)&&caseId(k.slice(0,-2));
  return data&&(data.last===''||lessons.has(data.last))&&list(data.marks,369,k=>lessons.has(k))&&
    list(data.completed,86,caseId)&&list(data.missed,541,answer)&&list(data.passed,541,answer);
}
