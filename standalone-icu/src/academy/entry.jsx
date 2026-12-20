import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Academy} from './Academy.jsx';
import {academyPage,studyHash} from './routes.js';
import {initialQuery,findStudy} from './model.js';
import baseCSS from './academy.css';
import readerCSS from './reader.css';

export function count(query){return findStudy(query).length}

// Only public lesson paths leave this pane. Answers, filters and scroll
// positions stay in memory and are discarded when the document is unloaded.
export function mount(node,onProgress){
  const style=document.createElement('style');
  style.textContent=baseCSS+'\n'+readerCSS;
  document.head.append(style);
  const root=createRoot(node);
  let stack=[];
  function render(){
    const view=stack.at(-1);
    const {kind,id}=view.academy;
    node.dataset.depth=String(stack.length-1);
    node.dataset.path=studyHash(kind,id);
    flushSync(()=>root.render(<Academy {...{view,navigate,onProgress}}/>));
    node.scrollTop=view.scroll||0;
    if(!node.hidden)node.querySelector('h1')?.focus({preventScroll:true});
  }
  function popTo(depth){
    if(depth<0||depth>=stack.length)return;
    stack.length=depth+1;
    render();
    node.dispatchEvent(new Event("lessonchange"));
  }
  function navigate(academy,library){
    if(!academy)return popTo(stack.length-2);
    if(academy.kind){
      stack.at(-1).scroll=node.scrollTop;
      stack.push({academy,from:true});
    }else stack=[{academy,library}];
    render();
    node.dispatchEvent(new Event("lessonchange"));
  }
  function open(hash,query){
    if(!hash&&query==null&&stack.length)return;
    const academy=academyPage((hash||'').slice(1))||{};
    const library=query==null?undefined:{tab:'lesson',query:initialQuery(query),expanded:0};
    stack=[{academy:{},library}];
    if(academy.kind)stack.push({academy,from:true});
    render();
  }
  return {open,popTo};
}
