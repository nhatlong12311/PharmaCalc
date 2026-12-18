import {useEffect,useRef} from 'react';
import {dropIndex} from './tool-pins.js';

// Only the grip captures a pointer. The rest of each row scrolls normally.
// Keep the DOM order stable during the gesture so touch capture survives.
export function useReorder(list,ids,onDrop,onTap){
  const active=useRef(null),ignoreClick=useRef(false);
  function finish(commit){
    const drag=active.current;
    if(!drag)return;
    active.current=null;
    cancelAnimationFrame(drag.raf);
    window.removeEventListener('keydown',drag.escape);
    window.removeEventListener('blur',drag.cancel);
    window.removeEventListener('resize',drag.cancel);
    if(drag.el.hasPointerCapture?.(drag.pointer))drag.el.releasePointerCapture(drag.pointer);
    drag.list.classList.remove('reordering');
    for(const row of drag.rows){
      row.classList.remove('dragging');
      row.style.removeProperty('transform');
    }
    if(commit&&drag.moved&&drag.from!==drag.to)onDrop(drag.id,drag.to);
  }
  useEffect(()=>()=>finish(false),[ids]);
  function paint(drag){
    const {rects,from,rows}=drag, box=rects[from];
    const dy=drag.y+window.scrollY-drag.start;
    const last=rects[rects.length-1];
    const shift=Math.max(rects[0].top-box.top,Math.min(last.top+last.height-box.top-box.height,dy));
    const to=dropIndex(rects,from,shift);
    rows[from].style.transform='translateY('+shift+'px)';
    if(drag.to===to)return;
    drag.to=to;
    rows.forEach((row,i)=>{
      if(i===from)return;
      const offset=i>=to&&i<from?box.height:i<=to&&i>from?-box.height:0;
      row.style.transform='translateY('+offset+'px)';
    });
  }
  function scroll(drag){
    if(active.current!==drag)return;
    drag.raf=0;
    const top=drag.topEdge+46, bottom=window.innerHeight-drag.bottomInset-50;
    const speed=drag.y<top?Math.max(-16,(drag.y-top)*.32):drag.y>bottom?Math.min(16,(drag.y-bottom)*.32):0;
    if(!speed)return;
    const old=window.scrollY;
    window.scrollBy(0,Math.sign(speed)*Math.ceil(Math.abs(speed)));
    if(old===window.scrollY)return;
    paint(drag);
    drag.raf=requestAnimationFrame(()=>scroll(drag));
  }
  function down(event,id){
    if(active.current||event.isPrimary===false||event.button!==0)return;
    ignoreClick.current=false;
    const el=event.currentTarget,from=ids.indexOf(id);
    const rows=Array.from(list.current.querySelectorAll('[data-pin-id]'));
    const rects=rows.map(row=>{
      const r=row.getBoundingClientRect();
      return {top:r.top+window.scrollY,height:r.height};
    });
    if(from<0||rects.length!==ids.length)return;
    el.setPointerCapture?.(event.pointerId);
    const dock=document.querySelector('.lab-dock')?.getBoundingClientRect();
    const drag={el,id,rows,rects,list:list.current,pointer:event.pointerId,from,to:from,
      topEdge:list.current.parentElement.querySelector('.pin-title')?.offsetHeight||0,
      bottomInset:dock?.height?window.innerHeight-dock.top:0,
      start:event.clientY+window.scrollY,y:event.clientY,
      escape:e=>{if(e.key==='Escape')finish(false)},cancel:()=>finish(false)};
    active.current=drag;
    window.addEventListener('keydown',drag.escape);
    window.addEventListener('blur',drag.cancel);
    window.addEventListener('resize',drag.cancel);
  }
  function move(event){
    const drag=active.current;
    if(!drag||event.pointerId!==drag.pointer)return;
    drag.y=event.clientY;
    if(!drag.moved){
      if(Math.abs(drag.y+window.scrollY-drag.start)<5)return;
      drag.moved=true;
      ignoreClick.current=true;
      drag.list.classList.add('reordering');
      drag.rows[drag.from].classList.add('dragging');
    }
    paint(drag);
    if(!drag.raf)drag.raf=requestAnimationFrame(()=>scroll(drag));
  }
  function end(e,commit){
    if(active.current?.pointer!==e.pointerId)return;
    if(commit)move(e);
    finish(commit);
  }
  return id=>({
    onPointerDown:e=>down(e,id),onPointerMove:move,onPointerUp:e=>end(e,true),
    onLostPointerCapture:e=>end(e,false),onPointerCancel:e=>end(e,false),
    onClick:e=>{
      if(!ignoreClick.current||e.detail===0)onTap(id);
      ignoreClick.current=false;
    },
    onKeyDown:e=>{
      const i=ids.indexOf(id);
      const index={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:ids.length-1}[e.key];
      if(!Number.isInteger(index)||active.current)return;
      e.preventDefault();onDrop(id,index,true);
    }
  });
}
