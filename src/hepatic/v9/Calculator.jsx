/** @jsxImportSource react */
import {useState,useRef} from 'react';
import {BookOpen,Calculator as Calc,ChevronRight,CircleAlert,FlaskConical,RotateCcw} from 'lucide-react';
import book from './book.json';
import {simulate,sample,paths} from './simulation.js';
import {profile,changeSelection,setChild,setRenal} from './assigned.js';
import {searchDrugs} from './drugs.js';
import {Fields,Pick} from './Fields.jsx';
import {Answer} from './Answer.jsx';

const scopes={
  suspected:'Nghi tổn thương gan do thuốc',
  stable:'Xơ gan mạn ổn định · không có TDM, CRRT hoặc ECMO',
  monitored:'Đo được nồng độ thuốc (TDM)',
  ...Object.fromEntries(book.tables[21].slice(1).map(([label],i)=>['b'+(i+1),label])),
  enzymes:'Chỉ tăng men gan, bilirubin, INR và albumin bình thường',
  circuit:'CRRT, ECMO, MARS hoặc thay huyết tương'
};
const topics={
  flow:'Lưu đồ quyết định',2:'Thuật toán ba bậc',3:'Bảng hệ số gan',8:'Nhóm tránh dùng',
  '12.8':'Chiết xuất theo máu','13.4':'Quy tắc chọn thuốc','14.3':'Liều theo chỉ dấu',
  '14.4':'Yếu tố thay đổi thanh thải','14.5':'Ngưỡng đánh giá tổn thương gan',
  '14.7':'Kháng sinh','14.8':'Kháng nấm','14.9':'An thần và chống co giật','14.10':'Chống đông',15:'Giới hạn của công thức'
};
function ScopeNote({p,read,extra,launch}){
  const {scope,mode}=p;
  const stable=scope==='stable',suspect=scope==='suspected',tdm=scope==='monitored';
  const entry=scope?.startsWith('b')&&book.tables[21][Number(scope.slice(1))];
  const links=!scope?['flow','14.5','15']:stable?['2','3','8','12.8','13.4']:suspect?['14.5']:tdm?['flow','15']:
    ['14.3','14.4','14.7','14.8','14.9','14.10'];
  return <>
    {!scope?<><h2><BookOpen size={19}/>Trước khi tính</h2>
      <p>Nếu nghi thuốc gây tổn thương gan, đánh giá khả năng ngừng thuốc theo mục 14.5 trước.</p>
      <p>Chỉ tính tỷ lệ liều duy trì ở người lớn xơ gan mạn ổn định, xếp được Child-Pugh và không đo được nồng độ thuốc.</p>
    </>:stable?<><h2><BookOpen size={19}/>Công thức và lưu ý</h2>
      {mode==='table'&&<p>Chọn thuốc để tự gán các hệ số có sẵn. Ưu tiên liều nhãn, sau đó đến tỷ lệ trong bảng. Số liệu gộp chỉ dùng để định hướng.</p>}
      {mode==='auc'&&<><p className="il-rule">% liều = 100 / tỷ số AUC hoặc 100 × tỷ số thanh thải.</p>
        <p>Ưu tiên số đo thuốc tự do. Chỉ nhân thêm F0 khi dùng AUC tĩnh mạch để ước tính cho đường uống có E cao.</p></>}
      {mode==='coeff'&&<><p className="il-rule">% liều = [fe × KF + (1 − fe) × H] × 100</p>
        <p>KF = min(CrCl / 100, 1). H là hệ số gan theo từng đường thải. Với E cao, dùng hệ số lưu lượng cho đường tĩnh mạch và nhân thêm F0 khi uống.</p>
        <p>Các mốc E bằng 0,3 và 0,7 được phân nhóm khác nhau trong tài liệu. Đối chiếu theo thuốc trước khi chọn.</p></>}
      {mode==='fallback'&&<p>Chỉ áp dụng quy tắc chung cho thuốc có khoảng điều trị hẹp khi thiếu thông số. Không tính tỷ lệ ở Child-Pugh C.</p>}
      <p>Mức giảm = 100% − tỷ lệ liều duy trì. Không dùng phép quy đổi cho liều nạp.</p></>:
      suspect?<><h2>Nghi tổn thương gan do thuốc</h2>
        {book.sections.find(s=>s.key==='14.5').blocks.map(({text},i)=><p key={i} className={!i?'il-warn':''}>{text}</p>)}</>:
      tdm?<><h2>Theo dõi nồng độ thuốc</h2><p>Ưu tiên TDM. Công thức phần trăm chỉ áp dụng khi không đo được nồng độ.</p>
        {launch&&<button type="button" className="il-link" onClick={()=>launch('icu-tdm')}>Mở công cụ chỉnh liều và TDM <ChevronRight size={16}/></button>}</>:
      <><h2>Nhánh B · Theo cơ chế</h2><p className="il-warn">Không áp dụng công thức phần trăm theo Child-Pugh.</p>
        {entry&&<><b>{entry[0]}</b><p>{entry[1]}</p><p className="il-rule">{entry[2]}</p>
          <p className="il-sub">Mục 14.2 · {entry[3]}</p></>}
        {scope==='enzymes'&&<p>Theo lưu đồ, không giảm liều chỉ vì tăng men gan khi các chỉ dấu còn lại bình thường. Cần theo dõi.</p>}
        <p>Ưu tiên TDM khi có thể. Kiểm tra các yếu tố làm thay đổi thanh thải ở mục 14.4.</p>
        <button type="button" className="il-link" onClick={()=>extra('cefiderocol_crrt')}>Phép tính CRRT và các công thức phụ <ChevronRight size={16}/></button>
      </>}
    <div className="lv-index">{links.map(k=><button type="button" key={k} onClick={()=>read(k)}>
      <span>{k==='flow'?'':k+' · '}{topics[k]}</span><ChevronRight size={16}/></button>)}</div>
  </>;
}

const focus=ref=>requestAnimationFrame(()=>{
  const el=ref.current;
  if(!el)return;
  el.focus({preventScroll:true});
  if(innerWidth<=820||el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'});
});

export function Calculator({query,previous,read,extra,launch}){
  const [p,set]=useState({}),[result,report]=useState(null),[example,mark]=useState(false);
  const form=useRef(null),output=useRef(null);
  const [search,clearSearch]=useState(()=>query&&searchDrugs(query).length?query:'');
  function change(key,value){
    if((key==='route'||key==='cp'||key==='drug')&&p[key]===value)return;
    report(null);
    if(key==='child'){set(setChild(p,value));return}
    if(key==='renal'){set(setRenal(p,value));return}
    const clean={...p,[key]:value};
    if(key==='crcl')delete clean.renal;
    if(key==='cp')delete clean.child;
    if(key==='scope'){
      set(value==='stable'?{scope:value,mode:'table',query:search}:{scope:value});
      clearSearch('');mark(false);return;
    }
    if(key==='mode'){
      const next={scope:p.scope,mode:value};
      if(!example)Object.assign(next,{cp:p.cp,child:p.child});
      set(!example&&p.renal?setRenal(next,p.renal):next);
      mark(false);return;
    }
    if(p.mode==='table'&&['drug','query','route','extraction','cp'].includes(key)){
      set(changeSelection(p,key,value));return;
    }
    if(['drug','query','route','kind','extraction','path'].includes(key)){
      for(const k of ['dose','unit','f0','ratio',...paths])delete clean[k];
      if(key!=='path')delete clean.path;
      if(key==='route')delete clean.kind;
      if(key==='extraction')delete clean.route;
    }
    if(key!=='checked')delete clean.checked;
    set(clean);
  }
  function run(data,isSample=false){
    try{
      report({...simulate(data),sample:isSample});
    }catch(error){report({error:error.message})}
    focus(output);
  }
  function load(){
    set(sample);mark(true);clearSearch('');run({...sample,checked:true},true);
  }
  const stable=p.scope==='stable';
  const plan=profile(p);
  const submit=p.mode!=='table'||plan?.tier2?.ready?'Tính kết quả':
    plan?.onlyPK||plan?.raw?.blocked?'Xem hướng dẫn':'Tra cứu và tính';
  return <div className="il-layout">
    <form className="il-card il-entry" ref={form} tabIndex={-1} autoComplete="off"
      onSubmit={e=>{e.preventDefault();if(stable)run(p)}}>
      <div className="il-row">
        <button type="button" className="il-example" onClick={load}><FlaskConical size={17}/>Dùng ví dụ</button>
        <button type="button" className="il-link" onClick={()=>{set({});report(null);mark(false);clearSearch('')}}><RotateCcw size={16}/>Đặt lại</button>
      </div>
      {example&&<p className="il-case">{p===sample?'Dữ liệu mẫu · Ca 4, mục 10.':'Đã sửa ví dụ. Kiểm tra lại các thông số còn lại.'} Đặt lại trước khi nhập ca khác.</p>}
      <Pick label="Bệnh cảnh" name="scope" options={scopes} value={p.scope} change={change} placeholder="Chọn tình trạng gan hoặc can thiệp"/>
      {stable?<><p className="il-sub">Chỉ áp dụng khi không nghi tổn thương gan do thuốc.</p>
        <Fields key={example?'sample':'input'} {...{p,previous,change,read,plan}}/>
        <button className="il-calculate" type="submit"><Calc size={18}/>{submit}</button>
      </>:!p.scope&&<>
        <p className="il-sub">Chọn bệnh cảnh để mở đúng công thức hoặc hướng dẫn.</p>
        <button type="button" className="lv-jump" onClick={()=>read('intro',search)}><BookOpen size={18}/>
          {search?'Tra “'+search+'” trong tài liệu':'Tìm thuốc trong 41 bảng'}<ChevronRight size={17}/></button></>}
    </form>
    <section ref={output} className="il-card il-output" tabIndex={-1} aria-live="polite">
      {result?.error?<><div className="il-error" role="alert"><CircleAlert size={18}/>{result.error}</div>
        <button type="button" className="il-link" onClick={()=>focus(form)}>Sửa số liệu</button></>:
        result?<Answer {...{result,read}} edit={()=>focus(form)}/>:<ScopeNote {...{p,read,extra,launch}}/>}
    </section>
  </div>
}
