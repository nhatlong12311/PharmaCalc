import {academyPage} from './icu/academy/routes.js';
import {catalogById} from './tool-pins.js';
import ibccTopics from './icu/ibcc/topics.json' with {type:'json'};
import {dosePrinciples} from './icu/dose-principles.js';
import {tdmPrinciples} from './icu/tdm-principles.js';

const mainPages=['home','crcl','tdm','colistin','drugs','history','quick','icu'];
const sections=['scores','electro','insulin','icu-tdm','cardio'];

export function toolPath(id){
  if(mainPages.includes(id))return id;
  return sections.includes(id)||catalogById.has(id)?'icu/'+id:'home';
}

// Only public identifiers are routable. Activation fragments, search text and
// clinical values must never be copied into the navigation state.
export function routeFor(hash){
  const path=hash.slice(1);
  if(path.startsWith('drugs/'))return {page:'drugs'};
  // Accept the original GitHub reader's bookmarks as well as guide links.
  const ibcc=/^(?:icu\/)?ibcc(?:\/([1-9]\d{0,2}))?$/.exec(path);
  if(ibcc){
    if(!ibcc[1])return {page:'icu',ibcc:{}};
    const id=Number(ibcc[1]);
    return ibccTopics.some(t=>t.id===id)?{page:'icu',ibcc:{id}}:{page:'icu'};
  }
  if(path==='icu/so-tay/tdm')return {page:'icu',guide:{tdm:true}};
  if(path==='icu/so-tay/crrt')return {page:'icu',guide:{open:'crrt'}};
  if(path==='icu/so-tay/suy-gan')return {page:'icu',guide:{open:'hepatic',doseGroup:'Suy gan'}};
  if(path.startsWith('icu/so-tay/')){
    const key=path.slice('icu/so-tay/'.length);
    const isDrug=key.startsWith('tdm/');
    const id=isDrug?'tdm-'+key.slice(4):key;
    if((isDrug?tdmPrinciples:dosePrinciples).some(item=>item.id===id))
      return {page:'icu',guide:{open:id,tdm:isDrug}};
  }
  if(path.startsWith('icu/hoc-icu')){
    const academy=academyPage(path);
    if(academy)return {page:'icu',academy};
  }
  if(path.startsWith('icu/')){
    const id=path.slice(4);
    if(sections.includes(id))return {page:'icu',category:id};
    if(catalogById.has(id))return {page:'icu',tool:catalogById.get(id)};
    return {page:'icu'};
  }
  return {page:mainPages.includes(path)?path:'home'};
}

// Keep list filters and scroll positions in this tab only. History holds
// opaque entry numbers so browser Back and the Android back key work alike.
export function pageVisits(first,history){
  const visits=new Map();
  let current=first,serial=Date.now();
  function remember(view){
    visits.set(++serial,view);
    history.replaceState({...history.state,pharmaVisit:serial},'');
    if(visits.size>60)visits.delete(visits.keys().next().value);
    return view;
  }
  remember(first);
  return (hash,scrollY)=>{
    const {page,tool,category}=current;
    const list=(page==='icu'&&(!tool||tool.id==='special'))||['quick','home','history'].includes(page);
    if(list)current.scroll=scrollY;
    const previous=visits.get(history.state?.pharmaVisit);
    if(previous){current=previous;return current}
    const next=routeFor(hash);
    // Keep the selected heading, match and filter local to this tab.
    if(next.ibcc&&current.ibccTarget?.id===next.ibcc.id){
      Object.assign(next.ibcc,current.ibccTarget);
    }
    delete current.ibccTarget;
    if(next.academy){
      if(current.academy)next.studyParent=true;
      else if(!next.academy.kind)next.studyQuery=current.guide?.query||current.query||'';
    }
    // Keep source-search terms in this tab, never in a URL or pin record.
    if(current.specialTarget&&next.tool?.id===current.specialTarget.id){
      next.specialOpen=current.specialTarget;
      delete current.specialTarget;
    }
    if(list||page==='colistin'||next.page==='icu'&&!next.category&&!next.tool){
      next.from=category||tool?.id||page;
      if(next.tool&&page==='icu')next.filter=current.browse?.query;
      if(next.tool&&page==='quick')next.filter=current.query;
    }
    current=remember(next);
    return current;
  };
}
