/** @jsxImportSource react */
import {useRef,useState} from 'react';
import {Calculator,ChevronDown,FlaskConical,RotateCcw} from 'lucide-react';
import {visibleFields} from '../icu/core.js';
import {displayName} from './lookup.js';
import {entries,monitoring} from './reference.js';
import {concentrationTools,steadyState} from './concentration.js';
import {ConcentrationField,calculateConcentration,format,updateConcentration} from './Concentration.jsx';
import './measured.css';

// Part C, “Cách dùng”, and the supplement's E2 checks. Confirmations are
// intentionally omitted, even for sample cases.
const samples={
  'linezolid/linear':{dose:'600',measured:'12',target:'6'},
  'linezolid-auc':{measured:'7'},
  voriconazol:{measured:'6,2',toxicity:'no'},
  'beta-lactam':{measured:'90',mic:'8'},
  'phenytoin-albumin':{total:'8',albumin:'2,0'},
  'phenytoin-mm':{dose:'300',measured:'8',target:'15'},
  'theophylin-rate':{group:'C',target:'10'},
  'steady-state':{hours:'120',halfLife:'60,7'}
};
const methods=[
  ['linezolid','linear','Chỉnh liều ngày'],
  ['linezolid','linezolid-auc','AUC 24 giờ'],
  ['voriconazol','voriconazol','Nồng độ đáy'],
  ['meropenem','beta-lactam','Nồng độ tự do / MIC'],
  ['piperacilin-tazobactam','beta-lactam','Nồng độ tự do / MIC'],
  ['cefepim','beta-lactam','Nồng độ tự do / MIC'],
  ['phenytoin','phenytoin-albumin','Hiệu chỉnh theo albumin'],
  ['phenytoin','phenytoin-mm','Liều theo Michaelis–Menten'],
  ['theophylin','theophylin-rate','Tốc độ truyền và quy đổi aminophylin'],
  ['theophylin','linear','Chỉnh liều theo nồng độ'],
  ['phenobarbital','linear','Chỉnh liều theo nồng độ'],
  ['digoxin','linear','Chỉnh liều trong suy tim'],
  ['','steady-state','Thời gian đạt trạng thái ổn định']
].map(([id,tool,title])=>({id,tool,title,key:id+'/'+tool,drug:id?displayName(id):'Động học'}));

const childPugh={key:'group',label:'Nhóm Child-Pugh',choices:{A:'A',B:'B',C:'C'}};
function methodFor({id,tool,key},group){
  if(tool===steadyState.id)return steadyState;
  const calc=concentrationTools(id,group).find(c=>c.id===tool);
  if(tool==='theophylin-rate')return {...calc,fields:[childPugh,...calc.fields],
    formula:group?calc.formula:'Chọn nhóm Child-Pugh để dùng hệ số thanh thải tương ứng.'};
  // The worked linezolid example is explicitly per day. Do not silently
  // convert the answer to a per-administration dose.
  if(key==='linezolid/linear')return {...calc,
    fields:calc.fields.map(f=>f.key==='dose'?{...f,label:'Tổng liều hiện tại',unit:'mg/ngày'}:f),
    compute:p=>{
      const result=calc.compute(p);
      return {...result,rows:[['Tổng liều ước tính',result.rows[0][1],'mg/ngày']]};
    }
  };
  return calc;
}

function Worked({calc,p,rows}){
  const {dose,measured,albumin,target,targetFree,total,hours,halfLife,mic}=p;
  const [a,b]=rows.map(([,n,unit])=>format(n)+' '+unit);
  switch(calc.id){
    case 'linear':return <p>{dose} × {targetFree||target} / {measured} ≈ {a}</p>;
    case 'linezolid-auc':return <p>18,2 × {measured} + 134,4 ≈ {a}</p>;
    case 'beta-lactam':return <p>{measured} mg/L / {mic} mg/L ≈ {format(rows[0][1])}</p>;
    case 'voriconazol':return <p>Đáy {measured} mg/L · {p.toxicity==='yes'?'Có':'Không có'} biến cố độc tính · Hệ số {a}</p>;
    case 'phenytoin-albumin':return <><p>{total} / (0,2 × {albumin} + 0,1) ≈ {a}</p>
      <p>{total} / (0,29 × {albumin} + 0,1) ≈ {b}</p></>;
    case 'phenytoin-mm':return <><p>Vmax = {dose} × (5,7 + {measured}) / {measured} ≈ {a}</p>
      <p>Vmax × {target} / (5,7 + {target}) ≈ {b}</p></>;
    case 'steady-state':return <><p>1 − 0,5^({hours} / {halfLife}) ≈ {a}</p>
      <p>5 × {halfLife} / 24 ≈ {b}</p></>;
    case 'theophylin-rate':return <p>{a} / 0,8 ≈ {b}</p>;
    default:return null;
  }
}

function MeasuredForm({method}){
  const {id,tool,key}=method;
  const [p,set]=useState({}),[example,mark]=useState(false),[result,show]=useState(null);
  const output=useRef(null);
  const calc=methodFor(method,p.group);
  const fields=visibleFields(calc,p);
  const sample=samples[key]||samples[tool];
  const monitor=id&&monitoring[entries[id].monitor];
  const toxicity=monitor&&monitor[2].find(([label])=>label==='Ngưỡng độc tính')?.[1];
  function load(values){
    set(values||{});mark(!!values);show(null);
  }
  function change(k,v){
    show(null);
    set(previous=>updateConcentration(calc,previous,k,v));
  }
  function submit(e){
    e.preventDefault();
    show(calculateConcentration(calc,p));
    requestAnimationFrame(()=>output.current?.scrollIntoView({block:'nearest'}));
  }
  return <form className="hm-form" data-concentration={tool} autoComplete="off" onSubmit={submit}>
    <div className="hm-head">
      <h3>{calc.title}</h3>
      {sample&&<button type="button" className="example" onClick={()=>load(sample)}><FlaskConical size={17}/>Dùng ví dụ</button>}
    </div>
    {example&&<p className="hp-sample" role="status">Đang dùng số liệu ví dụ. Đặt lại trước khi nhập ca khác.</p>}
    <div className="htdm-grid">
      {fields.map(f=><ConcentrationField key={f.key} field={f} value={p[f.key]||''} change={change}/>)}
    </div>
    <p className="hp-warn">{calc.note}</p>
    <div className="hm-actions">
      <button type="submit" className="primary"><Calculator size={18}/>Tính kết quả</button>
      <button type="button" className="hp-action" onClick={()=>load()}><RotateCcw size={16}/>Đặt lại</button>
    </div>
    <div className="hm-output" ref={output}>
      {result?.error&&<p className="hp-danger" role="alert">{result.error}</p>}
      {result?.rows&&<section className="hp-stack" role="status">
        <div className="hp-sim-result">
          <b>{method.drug} · {example?'Ví dụ':'Mô phỏng'}</b>
          {result.rows.map(([label,n,unit])=><div key={label}>
            <span>{label}</span><strong>{format(n)} <small>{unit}</small></strong>
          </div>)}
        </div>
        {result.warnings.map(w=><p key={w} className="hp-warn">{w}</p>)}
        {toxicity&&<p className="hp-warn"><b>Ngưỡng độc tính · G2</b><br/>{toxicity}</p>}
      </section>}
      <div className="hm-formula">
        <b>{id?'Cách tính · G5':'Cách tính · G1'}</b>
        <p>{calc.formula}</p>
        {result?.rows&&<Worked calc={calc} p={p} rows={result.rows}/>}
      </div>
    </div>
  </form>;
}

function Picker({initialId}){
  const [key,select]=useState(()=>methods.find(m=>m.id===(initialId||'linezolid'))?.key||'');
  const method=methods.find(m=>m.key===key);
  return <section className="hm-panel hp-stack" lang="vi" translate="no">
    <label className="hm-picker">Thuốc và phép tính
      <span className="wrapping-select select">
        <span aria-hidden="true">{method?method.drug+' · '+method.title:'Chọn phép tính'}</span>
        <select aria-label="Thuốc và phép tính" value={key} onChange={e=>select(e.target.value)}>
          <option value="">Chọn phép tính</option>
          {[...new Set(methods.map(m=>m.drug))].map(drug=><optgroup key={drug} label={drug}>
            {methods.filter(m=>m.drug===drug).map(m=><option key={m.key} value={m.key}>{m.drug} · {m.title}</option>)}
          </optgroup>)}
        </select>
        <ChevronDown size={18}/>
      </span>
    </label>
    {method?<MeasuredForm key={key} method={method}/>:<p className="hp-caption">
      Chọn thuốc có công thức theo nồng độ trong phần G hoặc tính thời gian đạt trạng thái ổn định.
    </p>}
  </section>;
}

export function Measured({initialId}){
  return <Picker key={initialId||''} initialId={initialId}/>;
}
