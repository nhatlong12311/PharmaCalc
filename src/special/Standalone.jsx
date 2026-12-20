/** @jsxImportSource react */
import {useState} from 'react';
import {Special} from './Special.jsx';
import {directory,scenes} from './sections.js';
import {IcuCalculator} from '../icu/Calculator.jsx';
import crrt from '../icu/crrt-form.js';

export function Standalone(){
  const [forms,setForms]=useState({});
  const [view,setView]=useState({tool:directory});
  function launch(id){
    const tool=scenes.find(s=>s.id===id)||directory;
    setView({tool,specialOpen:view.specialTarget});
    window.scrollTo(0,0);
  }
  return <Special key={view.tool.id} {...{view,launch}}>
    {view.tool.id==='crrt'&&<IcuCalculator calc={crrt} {...{forms,setForms}} onRecord={()=>{}}/>}
  </Special>;
}
