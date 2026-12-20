/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {Activity,BookOpen,Calculator,ChevronDown,FlaskConical,Info,RotateCcw,Search,X} from 'lucide-react';
import {ClassPicker} from './ClassPicker.jsx';
import {DryWeight} from './DryWeight.jsx';
import {dryClearance,dryExample} from './dry-weight.js';
import {entries} from './reference.js';
import {hasConcentration} from './concentration.js';
import {Guidance,Parameters,Result} from './DrugDetail.jsx';
import {NumberField} from './Shared.jsx';
import {displayName,example,restriction,routes,scoreCase,searchDrugs,simulate,unitsFor} from './lookup.js';
import './dose.css';

function DrugPicker({id,change}){
  const [text,type]=useState('');
  const [open,expand]=useState(false);
  const [index,highlight]=useState(0);
  const input=useRef(null);
  const results=searchDrugs(text);
  function choose(next){
    change(next);type('');expand(false);highlight(0);
    input.current?.blur();
  }
  function show(){
    expand(true);highlight(0);
    input.current?.focus();input.current?.select();
  }
  function navigate(e){
    if(e.key==='Escape'){expand(false);input.current.blur();return}
    if(e.key==='Enter'){
      e.preventDefault();
      if(open&&results[index])choose(results[index]);
      return;
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const next=Math.max(0,Math.min(results.length-1,index+(e.key==='ArrowUp'?-1:1)));
    expand(true);highlight(next);
    requestAnimationFrame(()=>document.getElementById('dose-option-'+next)?.scrollIntoView({block:'nearest'}));
  }
  return <div className="hd-drug" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))expand(false)}}>
    <label htmlFor="hepatic-drug">Thuốc</label>
    <div className="hp-find"><Search size={18}/>
      <input id="hepatic-drug" ref={input} type="search" role="combobox" autoComplete="off"
        aria-controls={open?'dose-candidates':undefined} aria-expanded={open}
        aria-activedescendant={open&&results[index]?'dose-option-'+index:undefined}
        aria-autocomplete="list" value={id&&!open?displayName(id):text}
        placeholder="Tìm theo tên thuốc" onFocus={()=>expand(true)} onKeyDown={navigate}
        onChange={e=>{if(id)change('');type(e.target.value);expand(true);highlight(0)}}/>
      {(id||text)?<button type="button" aria-label="Xóa thuốc" onClick={()=>{type('');change('');show()}}><X size={17}/></button>:
        <button type="button" aria-label="Danh sách thuốc" onClick={show}><ChevronDown size={18}/></button>}
    </div>
    {open&&<div className="hd-options" role="listbox" id="dose-candidates" aria-label="Chọn thuốc">
      {results.map((key,i)=><button type="button" tabIndex={-1} role="option" key={key} id={'dose-option-'+i}
        aria-selected={index===i} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(key)}>
        {displayName(key)}{key==='theophylin'?' / Aminophylin':''}
        {entries[key].monitor!=null&&<span className="hp-tdm">TDM</span>}
      </button>)}
      {!results.length&&<p>Không có trong danh mục 102 thuốc.</p>}
    </div>}
  </div>;
}

function drugFields(id){
  const options=routes(id);
  const route=options.length===1?options[0]:'';
  const units=unitsFor(id,route);
  return {id,route,unit:units.length===1?units[0]:'',dose:'',confirmed:false,spo2:'',noEncephalopathy:false};
}

function chooseExample(key){
  if(key==='e1')return {
    ...drugFields('dexmedetomidin'),selection:scoreCase(example),
    dry:dryExample,derive:true,example:'e1'
  };
  return {
    ...drugFields('theophylin'),selection:{group:'B'},crcl:'70',dose:'0,4',
    unit:'mg/kg/giờ',route:'iv',example:'c'
  };
}

function run(p){
  const {id,selection}=p;
  if(!id)throw Error('Chọn thuốc cần tính.');
  if(!selection.group)throw Error('Chọn nhóm Child-Pugh hoặc tính điểm từ xét nghiệm.');
  const stop=restriction(id,selection.group,selection.score);
  if(stop)throw Error(stop);
  if(!p.route)throw Error('Chọn đường dùng.');
  if(id==='phenobarbital'&&Number(selection.labs?.encephalopathy)>1)
    throw Error('Ca này có bệnh não gan. Phần C lưu ý tránh phenobarbital.');
  const kidney=p.derive?dryClearance(p.dry||{}):null;
  const input={...p,crcl:kidney?.crcl??p.crcl,albumin:selection.albumin??p.albumin,score:selection.score};
  const trace=[];
  const result=simulate(id,selection.group,input,trace);
  return {result,input,trace};
}

export function DosePage({initial={},previous,query,go}){
  const found=query?searchDrugs(query):[];
  const [p,set]=useState(()=>({...drugFields(initial.id||(found.length===1?found[0]:'')),selection:initial.selection||{}}));
  const [output,report]=useState(null);
  const [revision,bump]=useState(0);
  const resultRef=useRef(null);
  const {id,selection,route}=p;
  const {group,albumin,score}=selection;
  const units=unitsFor(id,route);
  const stop=id&&group?restriction(id,group,score):'';
  const options=routes(id);
  function update(delta){
    set({...p,...(p.example&&!p.changed?{confirmed:false,changed:true}:{}),...delta});report(null);
  }
  function change(name,value){
    update({[name]:value});
  }
  function showOutput(response){
    report(response);
    requestAnimationFrame(()=>{
      const el=resultRef.current;
      el?.focus({preventScroll:true});
      if(el&&(el.getBoundingClientRect().top<0||window.innerWidth<=820))el.scrollIntoView({block:'start'});
    });
  }
  function calculate(e){
    e.preventDefault();
    try{showOutput(run(p))}catch(err){showOutput({error:err.message})}
  }
  function reset(){
    set({...drugFields(''),selection:{}});report(null);bump(n=>n+1);
  }
  function load(key){
    const data={...chooseExample(key),confirmed:true};
    set(data);bump(n=>n+1);showOutput(run(data));
  }
  return <div className="hd-layout">
    <section className="hd-inputs hp-stack" key={revision}>
      <div className="hp-between">
        <h2>Thông số</h2>
        <button className="example" onClick={()=>load('c')}><FlaskConical size={16}/>Dùng ví dụ</button>
        <button type="button" className="hp-action" onClick={reset}><RotateCcw size={16}/>Đặt lại</button>
      </div>
      <DrugPicker id={id} change={next=>update(drugFields(next))}/>
      <ClassPicker calculator selection={selection} previous={previous}
        choose={next=>update({selection:next,albumin:'',noEncephalopathy:false})}/>
      {stop?<p className="hp-warn" role="status">{stop}</p>:
        <form className="hp-stack hd-form" onSubmit={calculate} autoComplete="off">
          <div className="hd-routes">
            <span>Đường dùng</span>
            <div role="group" aria-label="Đường dùng">
              {options.map(key=><button key={key} type="button" aria-pressed={key===route}
                onClick={()=>{
                  if(key===route)return;
                  const available=unitsFor(id,key);
                  update({route:key,unit:available.length===1?available[0]:'',dose:''});
                }}>{key==='iv'?'Tĩnh mạch':'Uống'}</button>)}
            </div>
          </div>
          <div className="hp-between hd-renal">
            <b>Chức năng thận</b>
            <button type="button" className="hp-action" onClick={()=>update({derive:!p.derive,crcl:'',dry:{}})}>
              {p.derive?'Nhập CrCl trực tiếp':'Tính CrCl từ cân khô'}
            </button>
          </div>
          {p.derive&&<DryWeight values={p.dry} onChange={dry=>update({dry})}/>}
          <div className="hd-fields">
            {!p.derive&&<NumberField name="crcl" label="CrCl (mL/phút)" value={p.crcl} change={change}/>}
            {albumin?<div className="hp-num">Albumin (g/dL)<span className="hd-fixed">{albumin} · Child-Pugh</span></div>:
              <NumberField name="albumin" label="Albumin (g/dL)" value={p.albumin} change={change} placeholder="Tùy chọn"/>}
          </div>
          {!p.derive&&<p className="hd-hint">Dùng CrCl tuyệt đối theo cân khô. Không nhập eGFR tính theo 1,73 m².</p>}
          <div className="hd-fields">
            <NumberField name="dose" label={id==='eravacyclin'?'Tổng liều thường dùng/ngày':id==='argatroban'?'Tốc độ thường dùng':'Liều thường dùng'}
              value={p.dose} change={change} placeholder="Tùy chọn"/>
            <label className="hp-num">Đơn vị
              <span className="hd-select">
                <select name="doseUnit" value={p.unit} onChange={e=>update({unit:e.target.value,dose:p.unit?'':p.dose})}>
                  {units.length>1&&<option value="">Chọn đơn vị</option>}
                  {units.map(u=><option key={u}>{u}</option>)}
                </select><ChevronDown size={16}/>
              </span>
            </label>
          </div>
          <p className="hd-hint">{id==='theophylin'?'Nhập theo theophylin, không nhập theo aminophylin. ':''}Bỏ trống liều để chỉ tính tỷ lệ. Không dùng cho liều nạp.</p>
          {id==='terlipressin'&&<NumberField name="spo2" label="SpO₂ (%)" value={p.spo2} change={change}/>}
          {id==='phenobarbital'&&<label className="hp-agree"><input type="checkbox" checked={!!p.noEncephalopathy} onChange={e=>change('noEncephalopathy',e.target.checked)}/>Không có bệnh não gan.</label>}
          <label className="hp-agree">
            <input type="checkbox" name="inScope" checked={!!p.confirmed} onChange={e=>change('confirmed',e.target.checked)}/>
            <span>Ca mô phỏng xơ gan ổn định, không suy gan cấp hoặc cấp trên nền mạn, sốc, dùng vận mạch, TIPS, tổn thương thận cấp hay lọc máu.</span>
          </label>
          <button type="submit" className="primary"><Calculator size={18}/>Tính liều</button>
        </form>}
      {p.example&&<p className="hp-sample">Đang dùng ví dụ. Đặt lại trước khi nhập ca khác.</p>}
    </section>
    <div className="hd-output hp-stack" tabIndex={-1} ref={resultRef}>
      <div className="hp-between"><h2>Kết quả</h2>
        {output&&<button className="hp-action" onClick={()=>{document.querySelector('.hd-inputs')?.scrollIntoView({block:'start'})}}>Sửa thông số</button>}
      </div>
      {output?.error?<p className="hp-danger" role="alert">{output.error}</p>:output?.result?
        <>{p.example&&<p className="hp-sample">Ví dụ {p.example==='c'?'phần C':'E1'} · Dữ liệu mô phỏng</p>}
          <Result {...output} {...{id,route,group}}/></>:
        !stop&&<div className="hd-placeholder"><Info size={19}/><p>Chọn thuốc và nhóm Child-Pugh, rồi nhập CrCl. Thêm liều thường dùng để tính ra liều cùng đơn vị.</p></div>}
      {id&&group&&<Guidance {...{id,group}}/>}
      {id&&hasConcentration(id)&&<button className="hp-action hd-secondary" onClick={()=>go('measured',id)}><Activity size={18}/>Tính từ nồng độ đã đo</button>}
      {id&&<button className="hp-action hd-secondary" onClick={()=>go('lookup',id,p.example?{}:selection)}><BookOpen size={18}/>Tra cứu {displayName(id)}</button>}
      {id&&<Parameters id={id}/>}
      <div className="hd-examples">
        <h3><FlaskConical size={17}/>Tính thử theo tài liệu</h3>
        <button onClick={()=>load('c')}><b>Theophylin · Phần C</b><span>Nhóm B · CrCl 70 mL/phút · 0,4 mg/kg/giờ</span></button>
        <button onClick={()=>load('e1')}><b>Dexmedetomidin · Ca E1</b><span>Tính Child-Pugh, cân khô và CrCl từ ca mẫu</span></button>
      </div>
      <p className="hp-caption">Ước tính phơi nhiễm theo phần C. Luôn đối chiếu nhãn lưu hành tại Việt Nam và phác đồ cơ sở. Khi đã có nồng độ, dùng phần G.</p>
    </div>
  </div>;
}
