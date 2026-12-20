/** @jsxImportSource react */
import {useState} from 'react';
import {ArrowLeft,BookOpen,FlaskConical,RotateCcw} from 'lucide-react';
import {tabs,bookOf,topicOf} from './catalog.js';
import {Library,Related} from './Source.jsx';
import {LabForm} from './LabForm.jsx';
import {Potassium} from './Potassium.jsx';
import {FeatureHeader} from '../FeatureHeader.jsx';

const tabOf=c=>tabs.findIndex(t=>t.items.includes(c));

function QuickPotassium({related}){
  const [view,set]=useState({key:0,demo:false});
  const load=demo=>set({key:view.key+1,demo});
  return <div data-calc="salt-kcl" className="il-entry kq-page">
    <div className="il-row">
      <button type="button" className="il-example" onClick={()=>load(true)}><FlaskConical size={17}/>Dùng ví dụ</button>
      <button type="button" className="il-link" onClick={()=>load(false)}><RotateCcw size={16}/>Đặt lại</button>
    </div>
    {view.demo&&<p className="il-case">Ví dụ ban đầu · 1 ống KCl 10% loại 10 mL.</p>}
    <Potassium key={view.key} demo={view.demo}/>
    {related}
  </div>;
}

export function DoseLab({calc,launch}){
  const [library,showLibrary]=useState(false);
  const family=tabs[tabOf(calc)];
  const related=<Related calc={calc} open={()=>{showLibrary(true);window.scrollTo(0,0)}}/>;
  function choose(c){
    showLibrary(false);
    if(c.id!==calc.id)launch(c.id);
    window.scrollTo(0,0);
  }
  return <article lang="vi" translate="no" className="icu-lab">
    <FeatureHeader id={calc.id} group={family.key} className="il-head"
        title={library?'Tài liệu ICU':calc.title} caption={'Mô phỏng trên người lớn · Mục '+calc.section}>
      <button className="il-link" onClick={()=>{showLibrary(!library);window.scrollTo(0,0)}}>
        {library?<><ArrowLeft size={16}/>Tính toán</>:<><BookOpen size={17}/>Tài liệu</>}
      </button>
      {!library&&family.items.length>1&&<button type="button" className="il-link" onClick={()=>launch(family.key)}>Đổi phép tính</button>}
    </FeatureHeader>
    {library&&<Library initial={bookOf(calc.section)} go={choose}/>}
    <div hidden={library}>
      {calc.id==='salt-kcl'?<QuickPotassium related={related}/>:<LabForm calc={calc} key={calc.id} topic={topicOf(calc.section).title}
        submitText={tabOf(calc)===3?'Đối chiếu bảng':'Tính kết quả'}
        related={related}/>}
    </div>
    <p className="il-end">Chưa thẩm định lâm sàng. Đối chiếu đơn vị, nhãn thuốc và phác đồ tại cơ sở. Không dùng kết quả mô phỏng làm y lệnh.</p>
  </article>;
}
