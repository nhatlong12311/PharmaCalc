import {useEffect, useRef} from 'react';
import {ArrowLeft, BookOpenText, ChevronRight, GraduationCap, X} from 'lucide-react';
import {language} from '../i18n/locale.js';
import {matchesText} from './catalog.js';
import labDocument from '../../docs/icu-lab/ICU-Lab-Viet.html';

import {lessonIndex, validateStudy} from './study.js';

const index=lessonIndex(labDocument);
const codes=new Set(index.map(l=>l.code));
const studyKey='pharmacalc.icu-study.v1';
const progressKey='pharmacalc.icu-learning.v1';
const vi='Bộ công cụ học ICU';
const en='ICU learning toolkit';
const topics='hồi sức tích cực mô phỏng bài học máy thở thông tim phải ECMO Impella RHC ventilator ICU Lab simulations PulmCritCare Pulm Crit Care POCUS khí máu arterial ABG Bedside monitor';
export const matchesLearning=query=>matchesText([vi,en,topics].join(' '),query)||index.some(l=>matchesText(l.code+' '+l.title,query));

export function LearningLink({onOpen,query}){
  const enMode=language==='en';
  const exact=index.find(l=>l.code===query.trim().toUpperCase());
  const hits=exact?[exact]:query.trim()?index.filter(l=>matchesText(l.code+' '+l.title,query)):[];
  const one=hits.length===1?hits[0]:null;
  const destination=one?.code||(hits.length?'find':'study');
  return <div className="pcc-entry">
    <button type="button" className="shortcut shortcut-pcc" onClick={()=>onOpen(destination)}>
      <span className="tile"><BookOpenText size={22}/></span>
      <span>PulmCritCare · Tiếng Việt<small>{one?one.code+' · '+one.title:hits.length?hits.length+(enMode?' lessons':' mục phù hợp'):enMode?'30 chapters · 369 entries · 541 questions':'30 chương · 369 mục · 541 câu hỏi'}</small></span>
      <ChevronRight size={19}/>
    </button>
    <button type="button" className="shortcut shortcut-learning" onClick={()=>onOpen("lab")}>
    <span className="tile"><GraduationCap size={22}/></span>
    <span>{language==='en'?en:vi}<small>{language==='en'?'4 labs · 86 simulations':'4 phòng thực hành · 86 ca mô phỏng'}</small></span>
    <ChevronRight size={19}/>
    </button>
  </div>;
}

// The sandbox has an opaque origin. Only the mounted local frame can exchange
// progress with this component. Never expose general storage access to it.
function validProgress(data){
  const valid=(list,limit,pattern)=>Array.isArray(list)&&list.length<=limit&&
    list.every(code=>typeof code==='string'&&pattern.test(code));
  return valid(data?.cases,86,/^[MTEI][0-9]{2}$/)&&
    valid(data?.lessons,369,/^(?:[0-9]{2}\.|[A-ZĐ])[0-9]{2}$/);
}
export function LearningLab({destination,query,frame,onReturn,onClose,reading,onRead}){
  const english=language==='en';
  const heading=useRef(null);
  useEffect(()=>{
    if(!reading)heading.current?.focus({preventScroll:true});
    frame.current?.contentWindow?.postMessage({type:'icu:reading',reading},'*');
  },[frame,reading]);
  useEffect(()=>{
    function receive({source,data}){
      if(!source||source!==frame.current?.contentWindow)return;
      if(data?.type==='icu:exit'){onReturn();return}
      if(data?.type==='icu:study'&&validateStudy(data.study,codes)){
        const {marks,last,completed,missed,passed}=data.study;
        try{localStorage.setItem(studyKey,JSON.stringify({marks,last,completed,missed,passed}))}catch{}
        return;
      }
      if(data?.type!=='icu:progress'||!validProgress(data))return;
      const {cases,lessons}=data;
      try{localStorage.setItem(progressKey,JSON.stringify({cases,lessons}))}catch{}
    }
    window.addEventListener('message',receive);
    return ()=>window.removeEventListener('message',receive);
  },[frame,onReturn]);
  function restore(){
    frame.current.contentWindow.postMessage({type:'icu:reading',reading},'*');
    let saved={cases:[],lessons:[]}, persistent=false;
    try{
      const stored=JSON.parse(localStorage.getItem(progressKey));
      if(validProgress(stored))saved=stored;
      persistent=true;
    }catch{}
    let study=null;
    try{
      const savedStudy=JSON.parse(localStorage.getItem(studyKey));
      if(validateStudy(savedStudy,codes))study=savedStudy;
    }catch{}
    frame.current.contentWindow.postMessage({
      destination,query,study,type:'icu:restore',cases:saved.cases,lessons:saved.lessons,persistent
    },'*');
  }
  return <div className={reading?'drawer-in lab-hidden':'drawer-in'}>
    <div className="drawer-top">
      <button type="button" className="icon-btn" aria-label={english?'Back to ICU guide':'Trở lại sổ tay'} onClick={onReturn}><ArrowLeft size={21}/></button>
      <h2 id={reading?undefined:'drawer-title'} ref={heading} tabIndex="-1">{english?en:vi}</h2>
      <button type="button" className="ib-open" onClick={onRead}><BookOpenText size={17}/>IBCC</button>
      <button type="button" className="icon-btn" aria-label={english?'Close ICU guide':'Đóng sổ tay'} onClick={onClose}><X size={22}/></button>
    </div>
    <iframe ref={frame} className="icu-learning-frame" title={english?'ICU Lab in Vietnamese':'ICU Lab tiếng Việt'}
      sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox"
      referrerPolicy="no-referrer" srcDoc={labDocument} onLoad={restore}/>
  </div>;
}
