import {presetValues} from '../i18n/locale.js';
import {useLayoutEffect, useRef} from 'react';
import { Activity, Pencil, ArrowLeftRight, BookOpen, Calculator, ChevronDown, CircleAlert, FlaskConical, Pill, Table2 } from 'lucide-react';
import {OpenEvidence} from '../OpenEvidence.jsx';
import {FeatureHeader} from '../FeatureHeader.jsx';
import { Form, Field, FormHeader, Select, Submit, Heading, useForm } from '../parts.jsx';
import { initialValues, activeValues, visibleFields, evaluate } from './core.js';
import { sources } from './references.js';
import { CrrtFields, CrrtNotes } from './Crrt.jsx';
import { crrtExample, detailed, referenceOnly, updateCrrtInputs } from './crrt-form.js';
import { machineSnapshot } from './crrt-session.js';
import { VancoChart } from './VancoChart.jsx';
import { cmsTable } from './colistin.js';
import {nvi,reading} from './reading.js';

export function Source({section,score,source}){
  if(source)return <p className="source-line">{source}</p>;
  if(score)return <p className="source-line">Sổ tay thang điểm lâm sàng cho dược sĩ hồi sức · Mục {section}
    <span>Tài liệu học tập. Đối chiếu phiếu gốc và quy trình tại cơ sở. Chưa thẩm định lâm sàng.</span>
  </p>;
  const citation=sources[section.split('.')[0]];
  return <p className="source-line">Sổ tay dược lâm sàng ICU người lớn · Mục {section}{citation&&<span>{citation}</span>}</p>
}

function ColistinTable(){
  return <details className="icu-info">
    <summary><Table2 size={18}/>Bảng liều theo CrCl<ChevronDown size={17}/></summary>
    <div className="explainer">
      <p>Đồng thuận 2019, ngoài nhãn. Người lớn không lọc máu, đích trung bình 2 mg/L.</p>
      <table className="cms-table"><thead><tr><th>CrCl<br/>mL/phút</th><th>mg CBA<br/>mỗi ngày</th><th>MIU<br/>mỗi ngày</th></tr></thead>
        <tbody>{cmsTable.map(([lower,dose,miu],i)=><tr key={lower}><th scope="row">{i===0?'≥90':lower===0?'0':lower+' đến <'+cmsTable[i-1][0]}</th><td>{dose}</td><td>{nvi(miu,2)}</td></tr>)}</tbody>
      </table><p>Không có dòng cho CrCl lớn hơn 0 và dưới 5 mL/phút trong sổ tay. Không làm tròn CrCl để chọn hàng.</p>
    </div>
  </details>
}
function MethodInfo({p}){
  const notes={
    consensus:'Ngoài nhãn. Tra bảng theo CrCl với cân nặng hiệu chỉnh (AdjBW), đích trung bình 2 mg/L. Chỉ áp dụng khi creatinin ổn định.',
    garonzik:'Tính liều nạp theo cân nặng và liều duy trì theo CrCl. Tách riêng phương trình 2011 với bảng đồng thuận.',
    fda:'Chọn đúng phân nhóm chức năng thận ghi trên nhãn. Khi béo phì, nhập cân nặng lý tưởng. Không có liều nạp theo nhãn.',
    ihd:'Liều nền 130 mg CBA/ngày. Cộng 40 mg CBA cho buổi lọc 3 giờ hoặc 50 mg CBA cho buổi lọc 4 giờ.',
    sled:'Liều bổ sung bằng 10% liều nền mỗi giờ SLED. Chỉ nhập liều nền đã được xác nhận.',
    crrt:'Đồng thuận 2019, ngoài nhãn. Xác nhận người bệnh đang lọc liên tục. Đánh giá lại khi ngừng hoặc chuyển phương thức.'
  };
  return <p className="method-note">{notes[p.rrt==='none'?p.method:p.rrt]}</p>
}
function Explanations({calc,main,p}){
  const regular=main&&p.rrt==='none';
  const byCrcl=regular&&p.method!=='fda';
  const selected=regular?{consensus:0,garonzik:1,fda:2}[p.method]:null;
  const lines=main?(regular?[calc.formulas[selected]]:[]):calc.formulas;
  return <div className="icu-notes">
    {regular&&p.method==='consensus'&&<ColistinTable/>}
    <details className="icu-info" open={!main&&matchMedia("(min-width:821px)").matches}><summary><BookOpen size={18}/>Công thức và lưu ý<ChevronDown size={17}/></summary>
      <div className="explainer">{main&&!regular&&<MethodInfo p={p}/>}{lines.map((line,i)=><p key={i}>{line}</p>)}
        {byCrcl&&(p.input==='calc'||p.method==='garonzik')&&<><p>IBW = 50 (nam) hoặc 45,5 (nữ) + 0,91 × (chiều cao cm − 152,4). AdjBW = IBW + 0,4 × (cân nặng thực − IBW).</p>
        {p.input==='calc'&&<p>CG dùng AdjBW. Với SCr theo mg/dL, CrCl = (140 − tuổi) × AdjBW / (72 × SCr), nhân 0,85 ở nữ. Với µmol/L, CrCl = (140 − tuổi) × AdjBW × F / SCr. F là 1,23 ở nam và 1,04 ở nữ. Hai cách có thể hơi chênh nhau do làm tròn hệ số.</p>}</>}
        <hr/>{calc.notes.map((line,i)=><p key={i}>{line}</p>)}<Source section={calc.section} score={calc.score} source={calc.source}/>
      </div>
    </details>
  </div>
}
function ClearanceSteps({steps}){
  const number=n=>reading(['',n,'',4]);
  return <details className="icu-info result-details clearance-steps">
    <summary><Calculator size={17}/>Cách tính CL toàn phần<ChevronDown size={17}/></summary>
    <ol>{steps.map(([label,terms,value,unit='mL/phút'])=><li key={label}>
      <b>{label}</b>
      <div>{terms.length>0&&<>{terms.map(x=>typeof x==='number'?number(x):x).join(' ')} ≈ </>}
        <strong>{number(value)} {unit}</strong></div>
    </li>)}</ol>
    <p className="clinical-note">Chỉ làm tròn khi hiển thị. Giờ máy chạy chỉ ảnh hưởng đến phần qua lọc. CL ngoài quả lọc đã bao gồm phần thận tồn dư.</p>
  </details>;
}
function Readings({rows}){
  return <dl>{rows.map((row,i)=><div key={i}><dt>{row[0]}</dt><dd>{reading(row)} {row[2]&&<span>{row[2]}</span>}</dd></div>)}</dl>;
}
// Keep patient-facing results and safety warnings visible. Only fold the
// intermediate terms explicitly selected for each calculation.
const summarySize={'d3c':1,'kegfr':1,'arctic':2,'phenytoin':1,'free-water':1,
  'adroguemadias':1,'nitrogen-balance':1,'cg-bmi':2,'ckd-epi-2021':2};
export function Outcomes({calc,r,p,hasExample,main}){
  const limit=summarySize[calc.id]??r.rows.length;
  const [first,...rest]=r.rows.slice(0,limit);
  const details=[...r.rows.slice(limit),...(r.details??[])];
  const caption=main?(p.rrt==='none'?calc.fields[1].choices[p.method]:calc.fields[0].choices[p.rrt]):r.caption||calc.title;
  return <section className="icu-result panel" aria-live="polite">
      <div className="icu-output">
        <div className="outcome-title"><Activity size={18}/><span>{caption}</span>
          {hasExample&&<small>Ví dụ</small>}</div>
        <p>{first[0]}</p>
        <div className={'icu-number'+(String(reading(first)).length>13?' long':'')}>{reading(first)} {first[2]&&<span>{first[2]}</span>}</div>
        {r.aucStatus&&<div className={'auc-band-label '+r.aucStatus.tone}>{r.aucStatus.label}</div>}
      </div>
      {r.chart&&<div data-vanco-chart={r.chart.kind}><VancoChart chart={r.chart}/></div>}
      {calc.id==='crrt'&&p.exampleSa&&<p className="clinical-note">Ví dụ meropenem mục 7 giả định SA = SC khi Qd ≤ 2000 mL/giờ. Đối chiếu với màng lọc thực tế.</p>}
      {!!rest.length&&<Readings rows={rest}/>}
      {r.warnings.map((w,i)=><div className="note" key={i}><CircleAlert size={17}/><span>{w}</span></div>)}
      {r.caveat&&<p className="clinical-note">{r.caveat}</p>}
      {r.clearance?.length>0&&<ClearanceSteps steps={r.clearance}/>}
      {!!r.comparison?.length&&<details className="icu-info result-details vanco-comparison">
        <summary><FlaskConical size={17}/>Phương án đối chiếu<ChevronDown size={17}/></summary>
        <Readings rows={r.comparison}/>
      </details>}
      {!!details.length&&<details className={'icu-info result-details'+(calc.id==='crrt'?' crrt-details':'')}><summary><Activity size={17}/>Thông số chi tiết<ChevronDown size={17}/></summary>
        <Readings rows={details}/>
      </details>}
      {main&&<p className="clinical-note">Chỉ dùng để kiểm tra phép tính. Đối chiếu đơn vị, nhãn chế phẩm, tình trạng thận và quy trình tại cơ sở trước khi cân nhắc liều.</p>}
    </section>
}
function colistinDemo(calc,p) {
  if(p.rrt==='ihd') return {rrt:p.rrt,hours:'h4'};
  if(p.rrt==='sled') return {rrt:p.rrt,base:130,duration:8};
  if(p.rrt==='crrt') return {rrt:p.rrt};
  if(p.method==='fda') return {method:'fda',category:'upper',basis:'actual',kg:70};
  if(p.method==='garonzik') return {...calc.example,method:'garonzik',target:2};
  return calc.example;
}
function ScoreField({field:f}){
  const {p,update}=useForm();
  if(!f.choices)return renderField(f);
  const entries=Object.entries(f.choices);
  const label=f.label+(f.optional?' (tùy chọn)':'');
  // Keep short answers visible. Longer clinical descriptions wrap in the selector.
  if(f.optional||entries.length>5||entries.some(([,text])=>text.length>(entries.length>3?3:14)))
    return <Select name={f.key} label={label} options={f.choices} wide placeholder="Chọn đáp án" optional={f.optional}/>;
  return <fieldset className="score-choice wide">
    <legend className="label">{label}</legend>
    <div>{entries.map(([value,text])=>{
      const selected=String(p[f.key]??'')===value;
      return <label key={value} className={selected?'selected':''}>
        <input type="radio" name={f.key} value={value} checked={selected} required onChange={()=>update({[f.key]:value})}/>
        {text}
      </label>;
    })}</div>
  </fieldset>;
}
function renderField(f){
  const wide=f.wide||f.unit?.length>=10||!!(f.choices&&Object.values(f.choices).some(s=>s.length>18));
  const label=f.optional&&!/tùy chọn|tuỳ chọn/i.test(f.label)?f.label+' (tùy chọn)':f.label;
  return f.choices?<Select key={f.key} name={f.key} label={label} options={f.choices} wide={wide}
    optional={f.optional} placeholder={f.initial==null&&!Object.prototype.hasOwnProperty.call(f.choices,'')?'Chọn mục':undefined}/>:
    <Field key={f.key} name={f.key} label={label} unit={f.unit} wide={wide} placeholder={f.placeholder||(f.optional?'Nếu có':'Nhập số')} integer={f.integer} optional={f.optional} signed={f.min<0}/>;
}
export function IcuCalculator({calc,forms,setForms,onRecord,openTool}){
  const id=calc.id,main=id==='colistin',crrt=id==='crrt', report=useRef(null),form=useRef(null);
  const {p=presetValues(initialValues(calc)),r,hasExample=false,error=''}=forms[id]||{};
  const save=data=>setForms(all=>({...all,[id]:crrt&&data.hasExample?
    {beforeExample:all[id]?.beforeExample,...data}:data}));
  const clear=()=>save({p:presetValues(initialValues(calc))});
  const update=diff=>{
    if(crrt&&'drug' in diff){
      const real=hasExample?{machine:forms[id]?.beforeExample}:p;
      save({p:updateCrrtInputs(real,diff)});
      window.scrollTo(0,0);
      return;
    }
    const next=crrt?updateCrrtInputs(p,diff):{...p,...diff};
    if((id==='sofa'||id==='sofa-2')&&!('sheet' in diff))delete next.sheet;
    if(crrt&&p.drug==='vanco'&&p.vStage==='tdm'&&
      Object.keys(diff).some(k=>['c1','c2','t1','t2','interval','infusion','dose','css','rate'].includes(k))){
      next.stable='';
      next.line='';
    }
    if(crrt&&p.drug==='vanco'&&p.vStage==='stop'&&p.stopSource==='measured'&&
      Object.keys(diff).some(k=>['priorDose','priorAuc','priorCl','clSource','flowMode','effluent','dilution','blood','hct',
        'replacement','preFlow','dialysate','net','scMode','sc','ufLevel','serumLevel'].includes(k)))next.priorMatched='';
    save({p:crrt?next:activeValues(calc,next),hasExample});
  };
  function sample(){
    const values=presetValues({...initialValues(calc),...(main?colistinDemo(calc,p):crrt?crrtExample(p.drug,p):calc.exampleFor?.(p)??calc.example)});
    if(id==='sofa'||id==='sofa-2')delete values.sheet;
    const snapshot=crrt&&!hasExample?{beforeExample:machineSnapshot(activeValues(calc,p))}:{};
    save({p:values,hasExample:true,...snapshot});
  }
  function submit(e){
    e.preventDefault();
    if(document.activeElement?.tagName==='INPUT')document.activeElement.blur();
    try{
      const output=evaluate(calc,p);
      save({p,r:output,hasExample});
      const result=output.rows[0];
      const recordValues={...p};
      if(crrt)delete recordValues.machine;
      onRecord({at:Date.now(),page:main?'colistin':'icu',id,key:id,p:recordValues,hasExample,title:crrt?'CRRT · '+output.caption:calc.title,
        subtitle:result[0]+' · '+reading(result)+' '+(result[2]||'')});

    }catch(err){
      const more=form.current?.querySelector('.vanco-options');
      if(more && [...more.querySelectorAll('input')].some(input=>input.value.trim()))more.open=true;
      save({p,hasExample,error:err.message||'Không thể tính. Kiểm tra lại các giá trị.'});
      requestAnimationFrame(()=>form.current?.querySelector('[role="alert"]')?.scrollIntoView({block:'nearest'}));
    }
  }
  useLayoutEffect(()=>{
    if(!r)return;
    const token=requestAnimationFrame(()=>{
      const top=report.current?.getBoundingClientRect().top;
      if(matchMedia('(max-width:820px)').matches||top<0){
        report.current?.scrollIntoView({block:'start'});
      }
    });
    return ()=>cancelAnimationFrame(token);
  },[r]);
  const context={p,r,hasExample,error,submit,update,clear,prefix:main?'cms-':'icu-'};
  const fields=visibleFields(calc,p);
  function edit(){
    form.current?.focus({preventScroll:true});
    form.current?.scrollIntoView({block:'start'});
  }
  const description=main?'Colistimethat natri (CMS) ở người lớn. Kiểm tra kỹ đơn vị MIU và mg CBA.':crrt?'Lọc máu liên tục · Người lớn':calc.group==='infusion'?'Bơm tiêm và vận mạch · Người lớn':(calc.score?'Thang điểm · ':'')+'Mục '+calc.section+' · Người lớn';
  const circuit=crrt&&p.drug==='circuit';
  const submitLabel=main?'Tính liều Colistin':!crrt?'Tính kết quả':
    circuit?'Tính thông số máy':p.drug==='vanco'?(p.vStage==='tdm'?'Tính AUC và liều':'Tính liều vancomycin'):
    ['filter','clearance'].includes(p.goal)?'Tính thanh thải':
    detailed(p)||p.drug==='model'?'Ước tính liều':'Xem liều tham khảo';
  return <Form.Provider value={context}>
    <FeatureHeader className={main?'intro':'tool-intro'} id={id} group={calc.group}
      title={calc.title} caption={main?null:description} description={main?description:null}>
      {main&&<OpenEvidence drug="colistimethate sodium (CMS)" section="dose"/>}
      {(!crrt||crrtExample(p.drug))&&
        <button type="button" className="example" onClick={sample}><FlaskConical size={17}/>Dùng ví dụ</button>}
    </FeatureHeader>
    <div className={main?'workspace cms-workspace':'tool-stack'}>
      <form ref={form} id={main?'cms-inputs':'icu-inputs'} tabIndex={-1} className="icu-form panel" noValidate onSubmit={submit} autoComplete="off">
        {crrt&&!p.drug&&!p.machine?<div className="form-heading"><Heading icon={Pill}>Thuốc và máy lọc</Heading></div>:
          <FormHeader title={main||(crrt&&p.drug==='vanco')?'Thông tin tính liều':circuit?'Thông số lọc':crrt?p.drug?'Thuốc đã chọn':'Thuốc và máy lọc':calc.score?'Đánh giá':'Thông số đầu vào'} icon={circuit?Activity:main||crrt?Pill:Calculator}/>}
        {calc.score&&calc.lead&&<p className="method-note score-lead">{calc.lead}</p>}
        {crrt?<CrrtFields fields={fields} renderField={renderField}/>:<div className="grid-fields">
          {calc.score?fields.map(f=><ScoreField key={f.key} field={f}/>):fields.map(renderField)}
        </div>}
        {main&&<MethodInfo p={p}/>}
        {id==='potassium'&&<button type="button" className="crrt-choose" onClick={()=>openTool('salt-kcl')}>
          <ArrowLeftRight size={17}/>Quy đổi kali nhanh · mg, mEq, chế phẩm
        </button>}
        {(!crrt||(p.drug&&!referenceOnly(p)))&&<Submit text={submitLabel}/>}
        {circuit&&<button type="button" className="crrt-choose" onClick={()=>update({drug:''})}><Pill size={17}/>{hasExample?'Chọn thuốc · Thoát ví dụ':'Chọn thuốc với máy này'}</button>}
      </form>
      <div className="result-stack clinical-result">
        {r?<div className="report" ref={report}>
          <Outcomes {...{calc,r,p,main,hasExample}}/>
          {id==='child-pugh'&&<button type="button" className="primary" onClick={()=>openTool('hepatic')}>
            <Pill size={18}/>Chỉnh liều khi suy gan
          </button>}
          {!main&&<button className="quiet icu-edit" type="button" onClick={edit} aria-controls="icu-inputs">
            <Pencil size={16}/>Xem và sửa {calc.score?'tiêu chí':'thông số'}
          </button>}
        </div>:main&&
          <article className="panel cms-intro">
            <Heading icon={ArrowLeftRight}>Đơn vị Colistin</Heading>
            <div className="cms-eq">1 MIU ≈ 33 mg CBA ≈ 80 mg CMS</div>
            <p>CBA là hoạt tính colistin dạng bazơ. CMS là khối lượng colistimethat natri. Kiểm tra thông tin trên lọ vì một số tài liệu dùng 30 mg CBA cho 1 MIU.</p>
            <button className="link" onClick={()=>openTool('cms-units')}>Quy đổi đơn vị <ArrowLeftRight size={16}/></button>
          </article>}
        {crrt?<CrrtNotes calc={calc} p={p} Source={Source}/>:<Explanations calc={calc} main={main} p={p}/>}
      </div>
    </div>
  </Form.Provider>
}
