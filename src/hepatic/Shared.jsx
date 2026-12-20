/** @jsxImportSource react */
import {BookOpen,ChevronDown} from 'lucide-react';

export function Disclosure({title,icon:Icon=BookOpen,children,expanded}){
  return <details className="hp-disclosure" open={expanded}>
    <summary><Icon size={18}/>{title}<ChevronDown size={17}/></summary>
    <div className="hp-stack hp-inside">{children}</div>
  </details>
}

export function Pairs({rows}){
  return <dl className="hp-pairs">{rows.map(([label,text],i)=>text?<div key={i}><dt>{label}</dt>
    <dd>{text}</dd></div>:null)}</dl>
}

export function Rows({table}){
  return table.slice(1).map(([title,...values],i)=><section key={i} className="hp-row">
    <h4>{title}</h4>
    <Pairs rows={values.map((text,j)=>[table[0][j+1],text])}/>
  </section>);
}

export function Paragraphs({lines}){
  return lines.map((text,i)=><p key={i}>{text}</p>);
}

export function NumberField({label,name,value,change,placeholder='Nhập số'}){
  return <label className="hp-num">{label}
    <input name={name} type="text" inputMode="decimal" placeholder={placeholder} value={value??''}
      onChange={e=>change(name,e.target.value)} autoComplete="off"/>
  </label>
}
