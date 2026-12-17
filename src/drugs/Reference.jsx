/** @jsxImportSource react */
import {useCallback,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BookOpen,X} from 'lucide-react';
import {useModal} from '../parts.jsx';
import {t} from '../i18n/translate.js';
import './reference.css';

// A small native dialog also lets the Android back button dismiss a source.
// Portal out of the paragraph, scrolling table and sticky section header.
function ReferencePopup({entry,anchor,close}){
  const ref=useRef(null);
  useModal(ref);
  useEffect(()=>{
    const dialog=ref.current;
    const trigger=anchor.current;
    const viewport=window.visualViewport;
    const fallback=dialog.classList.contains('modal-fallback');
    function position(){
      if(!trigger.isConnected)return;
      const margin=10,gap=8,rect=trigger.getBoundingClientRect();
      const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
      const w=viewport?.width||document.documentElement.clientWidth;
      const h=viewport?.height||window.innerHeight;
      dialog.style.maxWidth=Math.max(0,w-margin*2)+'px';
      dialog.style.maxHeight=Math.max(0,Math.min(h-margin*2,330))+'px';
      const {width,height}=dialog.getBoundingClientRect();
      const left=Math.min(w-width-margin,rect.left+rect.width/2-x-width/2);
      const below=rect.bottom-y+gap,above=rect.top-y-gap-height;
      const top=below>=margin&&below+height<=h-margin?below:
        above>=margin&&above+height<=h-margin?above:(h-height)/2;
      dialog.style.left=x+Math.max(margin,left)+'px';
      dialog.style.top=y+Math.max(margin,Math.min(h-height-margin,top))+'px';
    }
    const outside=event=>{if(!dialog.contains(event.target))close()};
    position();
    if(fallback)document.addEventListener('click',outside,true);
    window.addEventListener('resize',position);
    viewport?.addEventListener('resize',position);
    viewport?.addEventListener('scroll',position);
    return ()=>{
      document.removeEventListener('click',outside,true);
      window.removeEventListener('resize',position);
      viewport?.removeEventListener('resize',position);
      viewport?.removeEventListener('scroll',position);
      if(trigger.isConnected)trigger.focus({preventScroll:true});
    };
  },[anchor,close]);
  return <dialog ref={ref} role="dialog" className="rx-ref-pop" aria-labelledby="rx-ref-heading"
    onCancel={close} onClick={event=>{if(event.target===ref.current)close()}}>
    <div className="rx-ref-box">
      <div className="rx-ref-head">
        <BookOpen size={16} aria-hidden="true"/>
        <h2 id="rx-ref-heading">{t('Tài liệu tham khảo')} [{entry.number}]</h2>
        <button type="button" className="rx-ref-close" aria-label={t('Đóng')} onClick={close}><X size={18}/></button>
      </div>
      <ul>{entry.sources.map((item,i)=><li key={i}>{item}</li>)}</ul>
    </div>
  </dialog>;
}

export function Reference({entry}){
  const [open,setOpen]=useState(false);
  const anchor=useRef(null);
  const close=useCallback(()=>setOpen(false),[]);
  return <>
    <button ref={anchor} className="rx-ref" type="button" aria-haspopup="dialog" aria-expanded={open}
      aria-label={t('Tài liệu tham khảo')+' '+entry.number} onClick={()=>setOpen(true)}>[{entry.number}]</button>
    {open&&createPortal(<ReferencePopup entry={entry} anchor={anchor} close={close}/>,document.body)}
  </>;
}
