import {readFile} from 'node:fs/promises';
import {Parser} from 'htmlparser2';

// Collect links from actual anchors, never from scripts or learner input.
// Keep the WebView offline and pass only these exact addresses to the browser.
export async function icuResources(){
  const file=new URL('../docs/icu-lab/ICU-Lab-Viet.html',import.meta.url);
  const html=await readFile(file,'utf8');
  const prefix='const HANDBOOK=';
  const start=html.indexOf(prefix), end=html.indexOf(';\nconst CASES=',start);
  if(start<0||end<=start)throw Error('Missing ICU reader');
  const reader=JSON.parse(html.slice(start+prefix.length,end));
  const urls=new Set();
  new Parser({
    onopentag(tag,attrs){
      if(tag!=='a'||!attrs.href?.startsWith('https://'))return;
      const url=new URL(attrs.href);
      if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid ICU reference');
      urls.add(url.href);
    }
  }).end(reader);
  return [...urls].sort().join('\n')+'\n';
}
