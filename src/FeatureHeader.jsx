import {Children} from 'react';
import {ToolArt} from './art/ToolArt.jsx';

// Shared by the pin, search result and the destination. Keys are public
// catalogue identifiers. No patient input or search terms determine colours.
const palettes={
  leaf:'drugs scores nutrition special rounds daily common prevention guide quick',
  sky:'crcl crrt renal organs ihd nicardipine ibcc history',
  apricot:'tdm colistin pk icu-tdm combined',
  lemon:'electro tpe',
  lilac:'infusion syringe-rate insulin neuro review weight',
  rose:'hepatic cardio vascular ecmo',
  mint:'situations arc'
};
const tones=new Map(Object.entries(palettes).flatMap(([tone,keys])=>
  keys.split(' ').map(key=>[key,tone])));
const artwork={
  'sp-general':'common','sp-ihd':'ihd','sp-tpe':'tpe','sp-ads':'crrt','sp-ecmo':'ecmo',
  'sp-arc':'arc','sp-weight':'weight','sp-albumin':'pk','sp-burn':'electro','sp-sepsis':'infusion',
  'sp-ttm':'organs','sp-older':'renal','sp-preg':'situations','sp-heart':'cardio','sp-graft':'prevention',
  'sp-neuro':'neuro','sp-heme':'vascular','child-pugh':'hepatic','cms-units':'colistin',
  'ihd-drugs':'ihd','ecmo-drugs':'ecmo','ecmo-sedation':'ecmo','body-size':'weight',
  'urine-crcl':'crcl','cg-bmi':'crcl','arctic':'arc'
};
function illustration(id,group){
  if(id.startsWith('ibcc-'))return 'ibcc';
  return artwork[id]||(tones.has(id)?id:group||id);
}

export function ToolBadge({id,group,className=''}){
  const key=illustration(id,group);
  return <span aria-hidden="true" className={'tool-chip badge-art '+className} data-tone={tones.get(key)||'leaf'}>
    <ToolArt id={key} className="badge-picture" fallback={<ToolArt id="common"/>}/>
  </span>;
}

export function FeatureHeader({id,group,title,caption,description,children,className=''}){
  const key=illustration(id,group);
  const actions=Children.toArray(children);
  return <div className={'feature-detail tool-hero '+className} data-feature={id} data-tone={tones.get(key)||'leaf'}>
    <div className="hero-copy">
      {caption&&<span className="feature-caption">{caption}</span>}
      <h1 className="card-name">{title}</h1>
      {description&&<span className="hero-description">{description}</span>}
    </div>
    <span className="card-art" aria-hidden="true">
      <ToolArt id={key} fallback={<ToolArt id="common"/>}/>
    </span>
    {actions.length>0&&<div className="hero-actions">{actions}</div>}
  </div>;
}
