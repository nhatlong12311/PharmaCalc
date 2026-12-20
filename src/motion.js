// Only use the control that actually launched the tool. The same ID may
// occur on a dashboard card, a pin and several IBCC matches at once.
let active,pressed;
const entries=new WeakMap();

export function rememberOrigin(event){
  const el=event.target.closest('[data-tool],.home-cards [data-feature]');
  pressed=el&&!event.target.closest('.drug-hits,.library-search')?el:null;
}

function feature(view){
  if(view.ibcc)return view.ibcc.id?'ibcc-'+view.ibcc.id:'ibcc';
  return view.tool?.id||view.category||(view.page==='icu'?'guide':view.page);
}

function visible(el){
  if(!el)return false;
  const box=el.getBoundingClientRect();
  return box.width>0&&box.top<innerHeight-58&&box.bottom>38;
}

function findDetail(id){
  return Array.from(document.querySelectorAll('main .feature-detail[data-feature="'+id+'"]')).find(visible);
}

function routeMotion(current,next){
  const button=pressed;
  pressed=null;
  const id=feature(next);
  const previous=entries.get(current);
  const returning=previous?.parent===id;
  // Keep the guide's tab bar and the book in place across IBCC routes.
  if(button?.closest('.guide-tabs')||(!button&&returning&&previous.kind==='book')){
    const start=findDetail(feature(current));
    if(start){
      if(button)entries.set(next,{parent:feature(current),kind:'book'});
      return {start,kind:'book',back:!button,end:()=>findDetail(id)};
    }
  }
  if(returning&&!button){
    const start=findDetail(feature(current));
    if(start&&previous.selector)return {start,kind:previous.kind,back:true,end:()=>document.querySelectorAll(previous.selector)[previous.index]};
  }
  if(button?.isConnected&&(button.dataset.tool||button.dataset.feature)===id&&visible(button)){
    const card=!!button.dataset.feature;
    const selector=card?'main .home-cards [data-feature="'+id+'"]':'main [data-tool="'+id+'"]';
    const kind=card?'card':button.querySelector('.badge-art')?'badge':'row';
    entries.set(next,{parent:feature(current),kind,selector,index:Array.from(document.querySelectorAll(selector)).indexOf(button)});
    return {start:button,kind,back:false,end:()=>findDetail(id)};
  }
  return {back:returning||id==='home'};
}

function clearFlight(){
  const root=document.documentElement;
  delete root.dataset.move;
  delete root.dataset.shared;
  delete root.dataset.fixedActions;
  root.style.removeProperty('--flight-bg');
  document.querySelectorAll('.in-flight').forEach(el=>el.classList.remove('in-flight'));
}

export function changePage(current,destination,render){
  const root=document.documentElement;
  root.dataset.navigated='';
  root.toggleAttribute('data-fade-only',!document.startViewTransition);
  if(active){
    active.skipTransition();
    active=null;
    clearFlight();
  }
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden){
    pressed=null;
    render();
    return;
  }
  const {start,kind,back,end}=routeMotion(current,destination);
  root.dataset.move=back?'back':'open';
  if(window.scrollY<2&&!destination.scroll)root.dataset.fixedActions='';
  if(start){
    start.classList.add('in-flight');
    root.dataset.shared=kind;
    const tint=getComputedStyle(start.querySelector('.badge-art')||start).getPropertyValue('--paper');
    if(tint)root.style.setProperty('--flight-bg',tint);
  }
  const transition=document.startViewTransition(()=>{
    // A second tap can arrive before the first snapshot completes.
    if(active!==transition)return;
    render();
    if(!start)return;
    const target=end();
    if(visible(target)){
      target.classList.add('in-flight');
      if(!back)root.style.setProperty('--flight-bg',getComputedStyle(target).getPropertyValue('--paper'));
    }else{
      // A deep link may restore a position below the heading.
      transition.skipTransition();
    }
  });
  active=transition;
  transition.ready.catch(()=>{}); // An interrupted transition still performs navigation.
  transition.finished.finally(()=>{
    if(active!==transition)return;
    active=null;
    clearFlight();
  });
}
