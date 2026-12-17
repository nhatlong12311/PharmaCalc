// Localize only the plain UI text rendered by React. Props passed to
// components, input values, option values, calculation keys and event
// callbacks stay untouched. Clinical book passages use their own EN/VI pairs.
import {Fragment,jsx as single,jsxs as multiple} from 'react/jsx-runtime';
import {language} from './locale.js';
import {english} from './translate.js';
export {Fragment};
const labels=['aria-label','aria-description','aria-valuetext','title','placeholder','alt','label'];
function localize(value){
  return Array.isArray(value)?value.map(localize):english(value);
}
function wrap(render){
  return (type,props,key)=>{
    if(language==='en'&&(typeof type==='string'||type===Fragment)&&props.translate!=='no'){
      const next={...props};
      if(props.children!=null)next.children=localize(props.children);
      for(const attr of labels)if(typeof props[attr]==='string')next[attr]=english(props[attr]);
      return render(type,next,key);
    }
    return render(type,props,key);
  };
}
export const jsx=wrap(single);
export const jsxs=wrap(multiple);
