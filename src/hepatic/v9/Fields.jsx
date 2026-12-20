/** @jsxImportSource react */
import {ChevronDown,Search} from 'lucide-react';
import {searchDrugs} from './drugs.js';
import {n} from '../../icu7/shared.js';
import {H} from './math.js';
import {ChildPugh} from './ChildPugh.jsx';
import {CrCl} from './CrCl.jsx';
import {Autofill} from './Autofill.jsx';
import {routes,units,modes,ratios,paths} from './simulation.js';

export function Pick({name,label,options,value='',change,placeholder='Chọn',wide=true}){
  return <label className={'il-field'+(wide?' il-wide':'')}>
    {label&&<span>{label}</span>}
    <span className="il-select">
      <span aria-hidden="true" className={!value?'il-muted':''}>{options[value]||placeholder}</span>
      <ChevronDown size={17}/>
      <select aria-label={label} name={name} value={value} onChange={e=>change(name,e.target.value)}>
        <option value="" disabled>{placeholder}</option>
        {Object.entries(options).map(([k,title])=><option key={k} value={k}>{title}</option>)}
      </select>
    </span>
  </label>
}

function Choices({label,options,name,value,change}){
  return <div className="il-field il-wide" role="group" aria-label={label}>
    <span>{label}</span>
    <div className="lv-choices">{Object.entries(options).map(([key,text])=>
      <button type="button" key={key} name={name} value={key} aria-pressed={key===value}
        onClick={()=>change(name,key)}>{text}</button>)}</div>
  </div>
}

function FindDrug({p,change,read}){
  const matches=searchDrugs(p.query);
  const options=Object.fromEntries(matches.map(d=>[d.id,d.name]));
  return <div className="lv-search il-wide">
    <label className="il-search"><Search size={17}/><input name="query" type="search" aria-label="Tìm thuốc"
      placeholder="Tìm tên thuốc…" value={p.query||''} onChange={e=>change('query',e.target.value)}/></label>
    {!matches.length?<><p>Chưa có mục tra nhanh phù hợp.</p>
      <button type="button" className="il-link" onClick={()=>read('intro',p.query)}>Tìm trong toàn bộ tài liệu</button></>:
      p.query&&matches.length<=5?<div className="lv-matches">{matches.map(d=>
        <button type="button" key={d.id} aria-pressed={p.drug===d.id} onClick={()=>change('drug',d.id)}>{d.name}</button>)}</div>:
      <Pick label="Thuốc hoặc nhóm thuốc" options={options} name="drug" value={p.drug} change={change}
        placeholder={'Chọn trong '+matches.length+' mục'}/>}
  </div>
}

export function Fields({p,previous,change,read,plan}){
  const args=(name,label)=>({name,label,value:p[name],change});
  const flag=(name,label)=><label className="il-confirm il-wide">
    <input type="checkbox" name={name} checked={!!p[name]} onChange={e=>change(name,e.target.checked)}/>{label}
  </label>;
  function number(name,label,unit,wide=false){
    return <label className={'il-field'+(wide?' il-wide':'')} key={name}>
      <span>{label}</span><span className="il-input">
        <input type="text" name={name} inputMode="decimal" aria-label={label} placeholder="Nhập số"
          value={p[name]??''} onChange={e=>change(name,e.target.value)}/>
        {unit&&<span>{unit}</span>}
      </span>
    </label>
  }
  const {cp,mode,extraction,route}=p;
  const table=mode==='table',auc=mode==='auc',coeff=mode==='coeff';
  const pathLabel=k=>({nonCYP:'Không qua CYP'}[k]||k)+(cp?' · H = '+n(H[k]['ABC'.indexOf(cp)]):'');
  const highPO=extraction==='high'&&route==='po';
  const pathOptions={...Object.fromEntries(paths.map(k=>[k,pathLabel(k)])),multi:'Nhiều đường chuyển hóa'};
  const assigned=plan?.tier2;
  const needsCrCl=coeff||!!assigned?.ready;
  const showRoute=table&&plan&&!plan.fixed&&!plan.onlyPK||auc||coeff&&['high','mid'].includes(extraction);
  const hasDose=!table||plan?.raw?.percent!=null||assigned?.ready&&!assigned.noAmount;
  const needPath=coeff&&(extraction==='low'||highPO)||assigned?.ready&&!assigned.pathways;
  const approval=auc?'Tôi đã loại trừ nhóm tránh dùng và kiểm tra nhãn. Không có liều nhãn cụ thể được ưu tiên.':
    'Tôi đã kiểm tra nhóm tránh dùng, liều nhãn và các bậc trước. Thuốc không có dữ liệu ưu tiên hơn.';
  return <div className="il-fields">
    <Pick {...args('mode','Cách tính')} options={modes}/>
    {table&&<FindDrug {...{p,change,read}}/>}
    {!plan?.onlyPK&&<ChildPugh {...{p,change,previous}}/>}
    {coeff&&<Pick {...args('extraction','Chiết xuất ở gan (E)')} options={{low:'Thấp',mid:'Trung gian',high:'Cao'}}/>}
    {showRoute&&<Choices {...args('route','Đường dùng')} options={routes}/>}
    {table&&<Autofill key={[p.drug,p.cp,p.route].join('-')} plan={plan}/>}
    {assigned?.groups&&<Pick {...args('extraction','Nhóm E cần xác nhận')} options={assigned.groups}/>}
    {assigned?.ready&&<h3 className="il-wide lv-missing">Thông số còn thiếu</h3>}
    {auc&&<>
      <Pick {...args('kind','Số liệu dược động học')} options={route==='po'?ratios:{auc:ratios.auc,cl:ratios.cl}}/>
      {p.kind&&number('ratio',p.kind==='cl'?'Tỷ số thanh thải ở xơ gan so với bình thường':
        p.kind==='convert'?'Tỷ số AUC tĩnh mạch ở xơ gan so với bình thường':'Tỷ số AUC ở xơ gan so với bình thường','lần',true)}
    </>}
    {needsCrCl&&assigned?.fe==null&&
      number('fe',assigned?.upper?'fe dưới '+n(assigned.upper):'Thải qua thận (fe)','0–1',true)}
    {(coeff||table&&!plan?.onlyPK)&&<CrCl p={p} change={change} needed={needsCrCl}/>}
    {needPath&&<>
      <Pick {...args('path','Đường thải ở gan')} options={pathOptions}/>
      {p.path==='multi'&&<>
        <p className="il-sub il-wide">Nhập tỷ lệ của từng đường, tổng bằng 1. Bỏ trống các đường không tham gia.</p>
        {paths.map(k=>number(k,pathLabel(k)))}
      </>}
    </>}
    {(auc&&p.kind==='convert'||coeff&&highPO||assigned?.extraction==='high'&&plan.route==='po'&&assigned.f0==null)&&
      number('f0','Sinh khả dụng đường uống ở người khỏe (F0)','0–1',true)}
    {mode==='fallback'&&flag('narrow','Thuốc có khoảng điều trị hẹp và thiếu thông số để tính ở bậc trước.')}
    {hasDose&&<div className="il-wide lv-dose">
      <p>Liều duy trì thường dùng <span>(tùy chọn)</span></p>
      <div className="il-fields">
        {number('dose','Giá trị')}
        <Pick {...args('unit','Đơn vị')} wide={false} options={Object.fromEntries(units.map(x=>[x,x]))}/>
      </div>
    </div>}
    {assigned?.ready&&flag('checked',assigned.approximateF?
      'Tôi đã xác minh đường thải và đồng ý dùng F0 xấp xỉ 25% của mục 7 để mô phỏng.':
      'Tôi đã xác minh thông số bổ sung và kiểm tra điều kiện áp dụng bậc 2.')}
    {!table&&<>
      <p className="il-sub il-wide">Không giảm thuốc chống nhiễm khuẩn dưới liều nhãn khi chưa có TDM. Không dùng công thức chung cho thuốc thải chủ yếu qua mật.</p>
      {flag('checked',approval)}
    </>}
  </div>;
}
