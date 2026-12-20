/** @jsxImportSource react */
import {useLayoutEffect,useState} from 'react';
import {ChevronRight,Search,FlaskConical,Syringe,Pill,Activity} from 'lucide-react';
import {tabs,fold,searchTools,topicOf} from './catalog.js';
import {t} from '../i18n/translate.js';
import {InfusionHub} from './InfusionPrep.jsx';
import {FeatureHeader,ToolBadge} from '../FeatureHeader.jsx';

export const families={
  electro:{icon:FlaskConical,title:'Điện giải và toan kiềm',subtitle:'Kali, natri, calci, phosphat, khí máu'},
  insulin:{icon:Syringe,title:'Insulin',subtitle:'Truyền, tiêm dưới da, DKA, HHS'},
  'icu-tdm':{icon:Pill,title:'Chỉnh liều và TDM',subtitle:'Chống đông, kháng sinh, kháng nấm'},
  nicardipine:{icon:Activity,title:'Chuyển nicardipin sang uống',subtitle:'Tĩnh mạch → viên nang'}
};

const original={
  potassium:'Kali','na-glucose':'Natri','na-change':'Natri','free-water':'Natri',adroguemadias:'Natri',
  calcium:'Calci',magnesium:'Magnesi','anion-gap':'Toan kiềm','delta-ratio':'Toan kiềm',paco2:'Toan kiềm',
  osmolality:'Thẩm thấu và thận',fena:'Thẩm thấu và thận',feurea:'Thẩm thấu và thận'
};
function topic(item){
  if(!item.lab)return original[item.id]||'Sổ tay ICU';
  const {section,id}=item.lab;
  if(section[0]==='A'||section[0]==='C')return topicOf(section).title;
  if(section==='4')return ['urine-fena','osmotic-pressure'].includes(id)?'Thẩm thấu và thận':'Toan kiềm';
  return {
    '3.1':'Magnesi','3.2':'Phosphat','3.3':'Calci',
    '5.1':'Truyền tĩnh mạch','5.2':'Toan ceton và tăng áp lực thẩm thấu',
    '5.3':'Tiêm dưới da','5.4':'Tiêm dưới da','5.5':'Hiệu chỉnh liều','5.7':'Hiệu chỉnh liều',
    '5.6':'Dinh dưỡng và corticoid'
  }[section]||({1:'Kali',2:'Natri'}[section[0]])||'Khác';
}

export function FamilyLink({id,launch}){
  const {icon:Icon,title,subtitle}=families[id];
  return <button className={'shortcut family-'+id} data-tool={id} onClick={()=>launch(id)}>
    <span className="tile"><Icon size={21}/></span><span>{t(title)}<small>{t(subtitle)}</small></span><ChevronRight size={18}/>
  </button>;
}

// The guide and the compact offline edition use the same topic order.
export function DoseDirectory({group,view,launch,compact=false}){
  const [query,type]=useState(view?.browse?.query||'');
  const [sampleOnly,filter]=useState(view?.browse?.sampleOnly||false);
  const tab=tabs.find(x=>x.key===group.key);
  const search=fold(query);
  const hits=search?new Set(searchTools(query,tab.items)):null;
  const blocks=new Map();
  for(const item of group.items){
    if(sampleOnly&&!item.lab?.sample&&!item.example)continue;
    const title=topic(item);
    const label=fold([title,item.title,t(item.title),item.keywords].join(' '));
    if(search&&!hits.has(item.lab)&&!search.split(' ').every(s=>label.includes(s)))continue;
    if(!blocks.has(title))blocks.set(title,[]);
    blocks.get(title).push(item);
  }
  useLayoutEffect(()=>{if(view)view.browse={query,sampleOnly}},[view,query,sampleOnly]);
  const classic=!compact&&group.key==='icu-tdm'&&!sampleOnly&&(!search||['vancomycin','gentamicin','amikacin','aminoglycosid'].some(d=>d.includes(search)));
  return <section className="handbook il-directory" lang="vi" translate="no">
    <FeatureHeader id={group.key} title={t(families[group.key].title)} description={t(families[group.key].subtitle)}/>
    <div className="il-tools">
      <div className="il-search"><Search size={18}/><input type="search" value={query} placeholder="Tìm thuốc, công thức…" aria-label="Tìm trong nhóm"
        onChange={e=>type(e.target.value)}/></div>
      <button className="il-link" aria-pressed={sampleOnly} onClick={()=>filter(!sampleOnly)}><FlaskConical size={16}/>Có ví dụ</button>
    </div>
    {group.key==='electro'&&<InfusionHub/>}
    {classic&&<button className="il-classic" onClick={()=>launch('tdm')} data-tool="tdm">
      <ToolBadge id="tdm"/><span>Vancomycin, gentamicin và amikacin</span><ChevronRight size={17}/></button>}
    <div className="il-directory-list">
      {[...blocks].map(([title,items])=><section className="il-topic" key={title}>
        <h2>{title}</h2>
        {items.map(item=><button type="button" data-tool={item.id} key={item.id} onClick={()=>launch(item.id)}>
          <span className="flight-title">{item.title.startsWith(title+' · ')?item.title.slice(title.length+3):item.title}</span>
          {!item.lab&&<small>Sổ tay</small>}<ChevronRight size={16}/>
        </button>)}
      </section>)}
    </div>
    {!blocks.size&&!classic&&<div className="empty-list">Không tìm thấy công cụ phù hợp.
      <button className="il-link" onClick={()=>{type('');filter(false)}}>Xóa bộ lọc</button></div>}
    <p className="clinical-note">Mô phỏng cho người lớn. Đối chiếu công thức và nguồn của từng phép tính trước khi sử dụng.</p>
  </section>
}
