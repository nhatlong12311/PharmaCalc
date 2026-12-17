import {language} from './locale.js';
import main from './main.json' with {type:'json'};
import drugs from './drugs.json' with {type:'json'};
import icu from './icu.json' with {type:'json'};
import crrt from './crrt.json' with {type:'json'};
import scores from './scores.json' with {type:'json'};
import refs from './refs.json' with {type:'json'};
import evidence from './evidence.json' with {type:'json'};
import extra from './extra.json' with {type:'json'};

const dictionary=new Map(Object.entries({...main,...drugs,...icu,...crrt,...scores,...refs,...evidence,...extra}));
const vietnamese=/[À-ÖØ-öø-ÿĐđƠơƯưĂăĨĩŨũẠ-ỹ]/u;
const word=/[\p{L}\p{M}\d]/u;
let phrases;
function byInitial(){
  const map=new Map();
  for(const key of [...dictionary.keys()].sort((a,b)=>b.length-a.length)){
    const ch=key[0];
    if(!map.has(ch))map.set(ch,[]);
    map.get(ch).push(key);
  }
  return map;
}

// Labels which include measured values or inserted names are built from
// known fragments. Match the longest complete phrases, preserving variables.
export function english(text){
  if(typeof text!=='string'||!text)return text;
  const clean=text.trim();
  if(!clean)return text;
  if(dictionary.has(clean))return text.replace(clean,()=>dictionary.get(clean));
  if(!vietnamese.test(clean)||clean.length>4096)return text;
  phrases??=byInitial();
  let result='';
  for(let i=0;i<text.length;){
    const find=phrases.get(text[i]);
    if(find&&!(i&&word.test(text[i-1])&&word.test(text[i]))){
      const match=find.find(key=>text.startsWith(key,i)&&
        !(word.test(key[key.length-1])&&word.test(text[i+key.length]||'')));
      if(match){
        result+=dictionary.get(match);
        i+=match.length;
        continue;
      }
    }
    result+=text[i++];
  }
  return result;
}
export const t=text=>language==='en'?english(text):text;
