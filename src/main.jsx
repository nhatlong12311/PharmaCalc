import { useEffect, useRef, useState } from 'react';
import {clinicalDecimals,clinicalInputText,presetValues,language,locale,selectLanguage} from './i18n/locale.js';
import {t} from './i18n/translate.js';
import { createRoot } from 'react-dom/client';
import { BookOpen, ChevronRight, Clock3, History, FlaskConical, ShieldCheck, Trash2, Download } from 'lucide-react';
import { calculate, defaults, example, fmt, titles, drugs, isVanco } from './calculations.js';
import { Form, Dialog } from './parts.jsx';
import { CrclForm, CrclResult, crclLabel } from './crcl.jsx';
import { TdmSettings, TdmInput } from './tdm.jsx';
import { TdmReport } from './report.jsx';
import {activation} from './drugs/startup.js';
import {OpenEvidence} from './OpenEvidence.jsx';
import {DrugLookup} from './drugs/DrugLookup.jsx';
import {Drawer} from './icu/Drawer.jsx';
import {IcuCalculator} from './icu/Calculator.jsx';
import {toolsById} from './icu/catalog.js';
import {evaluate,initialValues} from './icu/core.js';
import {version} from '../package.json';
import {privacyVi} from './privacy.js';
import {Header,Home,Dock} from './Home.jsx';
import {Launcher,useToolPins} from './Pins.jsx';
import {catalogById} from './tool-pins.js';
import {flushSync} from 'react-dom';
import './style.css';
import './tdm.css';
import './chart.css';
import './icu/styles.css';
import './drugs/style.css';

import './lab.css';
import './pins.css';

const routes = ['home','crcl','tdm','colistin','drugs'];
const ibccRoute=()=>/^#ibcc(?:\/\d{1,3})?$/.test(location.hash)?location.hash.slice(1):'';
const getRoute=()=>location.hash.startsWith('#drugs/')?'drugs':routes.find(id=>id===location.hash.slice(1)) || 'home';

function Help({book,onClose}){
  return <Dialog title="Hướng dẫn" icon={BookOpen} onClose={onClose}>
    <p>PharmaCalc {version} là bản thử nghiệm cho nhân viên y tế. Chỉ dùng dữ liệu mô phỏng trong giai đoạn kiểm tra. Các kết quả chưa được thẩm định lâm sàng.</p>
    <h3>{language==='en'?'Pin and arrange tools':'Ghim và sắp xếp công cụ'}</h3>
    <p>{language==='en'?'On Home, choose Pin & sort, then Add pins. Drag the handle on the right, tap to pick a position, or use the up and down keys. On the web, sign in with the same ChatGPT account to sync your pins and order. Patient inputs and results stay on the device.':'Ở Trang chủ, chọn Ghim & sắp xếp rồi chọn Ghim thêm. Kéo tay nắm bên phải, chạm để chọn vị trí hoặc dùng phím lên và xuống. Trên web, đăng nhập cùng tài khoản ChatGPT để đồng bộ mã công cụ và thứ tự ghim. Thông tin bệnh nhân và kết quả tính không được đồng bộ.'}</p>
    <details className="privacy-info" lang="vi" translate="no">
      <summary>{language==='en'?'Privacy policy (Vietnamese)':'Chính sách quyền riêng tư'}</summary>
      {privacyVi.map(([label,body])=><div key={label}><h3 translate="no">{label}</h3><p translate="no">{body}</p></div>)}
    </details>
    <h3>OpenEvidence</h3>
    <p>Trong chuyên luận thuốc, CrCl, TDM hoặc Colistin, chọn <b>OpenEvidence</b> để mở trang trong trình duyệt. Bấm nút hình sổ bên cạnh để sửa và sao chép mẫu câu hỏi. Khi tra cứu xong, quay lại thẻ hoặc ứng dụng PharmaDesk.</p>
    <p>OpenEvidence cần Internet và có thể yêu cầu đăng nhập. Nếu kiểm tra bảo mật thất bại, hãy thử mở trực tiếp www.openevidence.com trong trình duyệt đã cập nhật. Không nhập thông tin định danh người bệnh. Trên thiết bị dùng chung, hãy đăng xuất sau khi dùng.</p>
    <h3>Tính CrCl</h3>
    <p>Mặc định chọn cân nặng theo BMI như mục 1 của sổ tay. Dưới 18,5 dùng cân nặng thực, từ 18,5 đến dưới 25 dùng cân nặng lý tưởng, từ 25 dùng cân nặng hiệu chỉnh. Kiểm tra chiều cao, đơn vị creatinin và loại cân nặng trước khi tính. Nhập số không tách hàng nghìn.</p>
    <h3>TDM thuốc</h3>
    <p>Chọn thuốc và chế độ tính. Với hai nồng độ, nhập thời gian tính từ lúc <b>kết thúc</b> truyền vancomycin hoặc lúc <b>bắt đầu</b> truyền aminoglycosid. Hai mẫu phải thuộc cùng pha thải trừ.</p>
    <p>Mặc định dùng mô hình PharmaDesk gốc. Để đối chiếu, mở Nâng cao và chọn Sổ tay ICU. Với hai mẫu vancomycin theo sổ tay, AUC tính theo hình thang trong khi truyền và tích phân sau truyền. Mô hình PharmaDesk gốc có giả định và cách tính riêng. Kiểm tra điều kiện lấy mẫu và quy trình tại cơ sở trước khi diễn giải.</p>
    <h3>Liều Colistin</h3>
    <p>Chọn phương thức lọc máu trước khi tính. Với người không lọc máu, chọn riêng đồng thuận 2019, Garonzik hoặc nhãn FDA. Xác nhận đơn vị của lọ thuốc và liều nạp đã dùng. Kết quả chưa phải chỉ định kê đơn.</p>
    <h3>Tra thuốc</h3>
    <p>Tìm theo hoạt chất, biệt dược hoặc nhóm thuốc, có thể gõ không dấu. Mở một thuốc rồi cuộn xuống để xem <b>Tra nhanh</b>. Chạm tiêu đề để đọc nguyên mục. Chọn <b>Chuyên sâu</b> để tìm từ khóa trong thuốc hoặc xem tất cả các mục. Phần ghi <b>Trích đoạn</b> chỉ hiển thị một phần nội dung. Kiểm tra đầy đủ chỉ định, liều, đơn vị và giới hạn sử dụng trong tài liệu chuyên môn hiện hành.</p>
    <p>Chọn VI hoặc EN ở thanh trên để đổi ngôn ngữ của cả công cụ tính và thư viện thuốc Anh – Việt. Bản dịch máy chưa được thẩm định. Hãy đối chiếu với bản gốc.</p>
    <p>Chọn <b>Tìm cả nội dung</b> để tìm trong các chuyên luận.{book?.lazy&&!book.inline&&<> Lần đầu có thể cần tải thêm dữ liệu. Trình duyệt lưu danh mục và các chuyên luận đã tải để mở nhanh hơn. Để xóa dữ liệu này, chọn <b>Thư viện → Xóa bộ nhớ đệm</b>.</>}</p>
    <p>Để mở tài liệu trên thiết bị, chọn <b>Thư viện → Chọn tệp sách</b>. Để lưu bản dịch vừa tạo, chọn <b>Thư viện → Xuất JSON</b>.</p>
    <h3>Sổ tay ICU</h3>
    <p>Chọn Sổ tay ICU ở thanh dưới để tìm công cụ tính, bảng tra và bảng kiểm. Có thể tìm không dấu. Nhấn <b>Xem thêm</b> trong mỗi nhóm để mở các mục ít dùng. Các nội dung này dựa trên sổ tay do người dùng cung cấp và chưa được đối chiếu độc lập với từng tài liệu gốc.</p>
    <h3>{language==='en'?'ICU learning toolkit':'Bộ công cụ học ICU'}</h3>
    <p>{language==='en'?'Open ICU guide → ICU learning toolkit for Vietnamese lessons, simulations and the IBCC reader. These educational models are not validated for patient care.':'Vào Sổ tay ICU → Bộ công cụ học ICU. Chọn IBCC để đọc các chương hồi sức bằng tiếng Việt. Chọn phòng để thử chỉnh thông số hoặc mở Thư viện ca để thực hành có hướng dẫn. Các mô hình chỉ dùng để học, chưa được thẩm định lâm sàng.'}</p>
    <h3>Thang điểm lâm sàng</h3>
    <p>Trong Sổ tay ICU, mở <b>Thang điểm lâm sàng</b> hoặc tìm trực tiếp tên thang. Chọn đủ từng tiêu chí trước khi tính. Mục có nhãn <b>Tra cứu</b> cung cấp bảng tóm tắt. Với các thang chỉ cộng điểm thành phần, cần chấm từng mục theo phiếu gốc. SOFA gốc và SOFA-2 dùng hai phiếu riêng.</p>
    <h3>Liều thuốc khi CRRT</h3>
    <p>Mở <b>Liều thuốc khi CRRT</b> và tìm hoạt chất. Chọn <b>Hệ số</b> hoặc <b>Liều công bố</b> để tra từng bảng. Chọn <b>Thông số máy và FF</b> để tính phân suất lọc và so sánh vị trí bù dịch khi chưa chọn thuốc. Khi mô phỏng, chọn phương thức lọc, nhập dòng dịch khi máy chạy và CrCl niệu. Mở <b>Thông số chi tiết</b> để xem các thành phần thanh thải. Chọn <b>Dùng ví dụ</b> tại màn hình chọn thuốc để thử ca meropenem. Không suy ra lịch dùng từ tổng liều.</p>
    <p>Trong <b>Vancomycin → Liều và TDM vancomycin</b>, chọn truyền liên tục hoặc ngắt quãng và tình huống lọc máu. Khi chỉnh theo nồng độ, dùng Css ổn định hoặc hai mẫu trong cùng khoảng liều. Riêng biểu mẫu CRRT tính giờ lấy mẫu từ <b>lúc bắt đầu truyền</b>. Mục TDM thuốc trên thanh chính tính giờ lấy mẫu vancomycin từ lúc kết thúc truyền.</p>
    <h3>Dữ liệu và lịch sử</h3>
    <p>Ứng dụng tính ngay trên thiết bị, không gửi dữ liệu biểu mẫu tính liều lên máy chủ. Lịch sử giữ tối đa 15 phép tính trong bộ nhớ của trang. Đặt lại chỉ xóa biểu mẫu hiện tại. Tải lại trang hoặc thoát hẳn ứng dụng để xóa dữ liệu biểu mẫu và lịch sử.</p>
    {location.protocol!=='file:'&&<><h3>Trên điện thoại</h3>
    <p>Trong Safari trên iPhone, mở Chia sẻ → Thêm vào Màn hình chính. Trong Chrome trên Android, chọn ⋮ → Thêm vào màn hình chính.</p></>}
    {window.PHARMA_DOWNLOADS&&<div className="downloads">
      {window.PHARMA_DOWNLOADS.apk&&<a href="./PharmaDesk.apk" download><Download size={17}/> APK thử nghiệm</a>}
      {window.PHARMA_DOWNLOADS.web&&<a href="./PharmaDesk-web.zip" download><Download size={17}/> Bản web ZIP</a>}
      <a href="./PharmaDesk.html" download><Download size={17}/> Bản HTML độc lập</a>
      <a href="./PharmaDesk.zip" download><Download size={17}/> Mã nguồn ZIP</a>
    </div>}
  </Dialog>
}
function HistoryList({entries,onClose,clear,restore}){
  return <Dialog title="Lịch sử tính" icon={History} onClose={onClose}>
    <p>Chỉ lưu trong bộ nhớ của trang. Tải lại trang sẽ xóa lịch sử.</p>
    {!entries.length?<div className="empty-list"><Clock3/><div>Chưa có phép tính nào.</div></div>:
      <><div className="log">{entries.map((item,i)=><button key={item.at} onClick={()=>restore(item)}>
        <span><strong translate="no">{clinicalDecimals(t(item.title))}</strong>
          <small translate="no">{item.hasExample?t('Ví dụ · '):''}{clinicalDecimals(t(item.subtitle))}</small></span>
        <time>{new Date(item.at).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</time><ChevronRight size={17}/>
      </button>)}</div><button className="quiet clear-log" onClick={clear}><Trash2 size={16}/>Xóa lịch sử</button></>}
  </Dialog>
}
function scrollToReport(ref){
  if(!window.matchMedia('(max-width: 820px)').matches && ref.current?.getBoundingClientRect().top>=0)return;
  const mobile=matchMedia('(max-width:820px)').matches;
  requestAnimationFrame(()=>ref.current?.scrollIntoView({block:mobile?'center':'start',behavior:'instant'}));
}

function App(){
  const [lang,setLang]=useState(language);
  function changeLanguage(next){
    selectLanguage(next);
    setLang(next);
  }
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.title=lang==='en'?'PharmaCalc · Drug library and clinical pharmacy tools':'PharmaCalc · Tra thuốc và công cụ dược lâm sàng';
  },[lang]);
  const pins=useToolPins();
  const [page,setPage]=useState(getRoute);
  const [mode,setMode]=useState('v-emp'),[drug,setDrug]=useState('vanco');
  const [forms,setForms]=useState({}),[modal,setModal]=useState(()=>ibccRoute()?'icu':'');
  const [history,setHistory]=useState([]);
  const [tool,choose]=useState(null);
  const [library,setLibrary]=useState(activation);
  const result=useRef();
  const [category,setCategory]=useState(ibccRoute);
  function openTool(id){
    setCategory('');choose(catalogById.get(id)||toolsById.get(id)||null);setModal('icu');
  }
  function launch(key){
    if(routes.includes(key)){setModal('');location.hash=key;return}
    if(['history','help','quick','pins'].includes(key)){setModal(key);return}
    if(['scores','electro','cardio'].includes(key)){
      choose(null);setCategory(key);setModal('icu');return;
    }
    openTool(key);
  }
  function record(entry) {
    setHistory(h=>[entry,...h.filter(v=>v.id!==entry.id||JSON.stringify(v.p)!==JSON.stringify(entry.p))].slice(0,15));
  }
  const shared={forms,setForms,onRecord:record,openTool};
  const isCrcl=page==='crcl', key=isCrcl?'crcl':mode;
  const id=isCrcl?key:drug+key;
  const {p=presetValues(defaults(key,drug)),r=null,error='',hasExample=false}=forms[id]||{};
  const save=data=>setForms(all=>({...all,[id]:data}));
  useEffect(()=>{
    const jump=()=>{
      if(ibccRoute()){
        choose(null);setCategory(ibccRoute());setModal('icu');return;
      }
      const next=activation();
      const route=getRoute();
      const render=()=>{
        flushSync(()=>{if(next)setLibrary(next);setPage(route);setModal('')});
        window.scrollTo(0,0);
        document.querySelector('main')?.focus({preventScroll:true});
      };
      if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const transition=document.startViewTransition(render);
        transition.ready.catch(()=>{}); // Rapid navigation can skip an animation.
      }
      else render();
    };
    addEventListener('hashchange',jump);
    return ()=>removeEventListener('hashchange',jump);
  },[]);
  const selectDrug=d=>{
    setDrug(d);
    if(d!==drug || (d==='vanco')!==isVanco(mode))setMode(d==='vanco'?'v-emp':'a-start');
  };
  function update(values) {
    const next={...p,...values};
    if(key.includes('-book-') && !('confirmed' in values))next.confirmed='';
    if(isCrcl && values.weightType==='real')delete next.height;
    if(isCrcl && values.weightType==='ideal')delete next.weight;
    if(key==='v-2' && !('intervening_dose' in values)&&Object.keys(values).some(k=>['steady','ndose','tinf1','tinf2','tau','t1','t2','dose1','dose2'].includes(k)))
      next.intervening_dose='';
    save({p:next,hasExample});
  }
  const sample=()=>save({p:presetValues(example(key,drug)),hasExample:true});
  function submit(e){
    e.preventDefault();
    if (document.activeElement?.tagName==='INPUT') document.activeElement.blur();
    try{
      const data=calculate(key,p);
      const title=isCrcl?'CrCl · '+crclLabel(data.value)+' mL/phút':drugs[drug]+' · '+titles[key];
      const subtitle=isCrcl?clinicalInputText(p.age)+' tuổi · '+data.kind+' '+fmt(data.wt,2)+' kg · '+clinicalInputText(p.scr)+' '+p.unit:
        data.summary||
        (data.patient?'CrCl '+fmt(data.patient.crcl)+' mL/phút': 'C₁ '+clinicalInputText(p.c1)+' · C₂ '+clinicalInputText(p.c2)+' mg/L');
      save({p,r:data,hasExample});
      const entry={at:Date.now(),page,key,drug,id,p,title,subtitle,hasExample};
      record(entry);
      requestAnimationFrame(()=>{
        if(!isCrcl && result.current) result.current.scrollIntoView({block:'start'});
        else scrollToReport(result);
      });
    }catch(err){
      save({p,hasExample,error:err.message||'Không thể tính. Kiểm tra lại dữ liệu.'});
      requestAnimationFrame(()=>document.querySelector('[role="alert"]')?.scrollIntoView({block:'nearest'}));
    }
  }
  function restore(item){
    setModal('');
    const {page:next,drug:d,id:formId,key:k,p:values,hasExample:ex}=item;
    if(next==='icu'||next==='colistin'){
      const calc=toolsById.get(k), restored={...initialValues(calc),...values};
      setForms(all=>({...all,[formId]:{p:restored,r:evaluate(calc,restored),hasExample:ex}}));
      if(next==='icu')openTool(k);
      else {setPage(next);location.hash=next}
      return;
    }
    if(next==='tdm'){setMode(k);setDrug(d)}
    setForms(all=>({...all,[formId]:{p:values,r:calculate(k,values),hasExample:ex}}));
    setPage(next);location.hash=next;
    requestAnimationFrame(()=>requestAnimationFrame(()=>result.current?.scrollIntoView({block:'start'})));
  }
  const context={p,r,error,hasExample,update,clear:()=>save({p:presetValues(defaults(key,drug))}),submit,mode:key,drug};
  return <>
    <Header page={page} lang={lang} onLanguage={changeLanguage} open={launch}/>
    <main className={'shell page-'+page} key={page} tabIndex={-1}>
    {page==='home'?<Home {...{lang,library,setLibrary,launch,history,restore,pins}}/>:page==='drugs'?<DrugLookup englishUI={lang==='en'} library={library} setLibrary={setLibrary} goToTdm={d=>{selectDrug(d);location.hash='tdm'}}/>:page==='colistin'?<IcuCalculator calc={toolsById.get('colistin')} {...shared}/>: <Form.Provider value={context}>
      <div className="intro">
        <div><h1>{isCrcl?'Độ thanh thải creatinin (CrCl)':'Theo dõi nồng độ thuốc (TDM)'}</h1>
          <p>{isCrcl?'Ước tính theo công thức Cockcroft–Gault cho người trưởng thành.':'Mô phỏng liều và nồng độ thuốc ở người trưởng thành.'}</p>
        </div>
        <OpenEvidence drug={isCrcl?undefined:drugs[drug]} section={isCrcl?'crcl':'tdm'}/>
        <button className="example" onClick={sample}><FlaskConical size={17}/>{' '}<span>Dùng ví dụ</span></button>
      </div>
      {!isCrcl&&<TdmSettings selectDrug={selectDrug} selectMode={setMode}/>}
      <div className="workspace" key={id}>
        {isCrcl?<CrclForm/>:<TdmInput/>}
        <div className="report" ref={result}>{isCrcl?<CrclResult/>:<TdmReport/>}</div>
      </div>
    </Form.Provider>}
    <footer><ShieldCheck size={17}/><span>{lang==='en'?'For simulated cases only. Not clinically validated.':'Chỉ dùng cho ca mô phỏng. Chưa thẩm định lâm sàng.'}</span></footer>
    </main>
    <Dock {...{page,lang,modal}} open={launch}/>
    {(modal==='quick'||modal==='pins')&&<Launcher pins={pins} selecting={modal==='pins'} lang={lang} launch={launch} onClose={()=>setModal('')}/>}
    {modal==='icu'&&<Drawer key={category} pins={pins} category={category} {...shared} tool={tool} choose={choose} onClose={()=>{
      if(ibccRoute())window.history.replaceState(null,'','#home');
      setModal('');
    }}/>}
    {modal==='history'&&<HistoryList entries={history} clear={()=>setHistory([])} restore={restore} onClose={()=>setModal('')}/>}
    {modal==='help'&&<Help book={library?.book} onClose={()=>setModal('')}/>}
  </>;
}
createRoot(document.getElementById('app')).render(<App/>);
