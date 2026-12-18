import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {
  BookOpen,Brain,Calculator,ChartNoAxesCombined,Check,ChevronRight,ClipboardCheck,Droplets,
  FlaskConical,GripVertical,HeartPulse,MinusCircle,Pin,Pill,Plus,RotateCcw,Search,
  SquareFunction,Stethoscope,Syringe,Tablets,Weight,Cloud,CloudCheck,CloudOff,RefreshCw,LogOut
} from 'lucide-react';
import {Dialog} from './parts.jsx';
import {matchesText,searchGroups,groups} from './icu/catalog.js';
import {t} from './i18n/translate.js';
import {language} from './i18n/locale.js';
import {defaultPins,directTools,togglePin,movePin} from './tool-pins.js';
import {DeviceLink,PhoneTransfer} from './PhonePins.jsx';
import {createPinStore} from './pin-sync.js';
import {useReorder} from './useReorder.js';

const icons={
  renal:[Weight,'sky'],pk:[Pill,'apricot'],electro:[FlaskConical,'lemon'],infusion:[Syringe,'lilac'],
  cardio:[HeartPulse,'rose'],nutrition:[SquareFunction,'leaf'],neuro:[Brain,'lilac'],
  vascular:[HeartPulse,'rose'],organs:[Stethoscope,'sky']
};
const info=new Map();
for(const group of groups){
  for(const item of group.items){
    const [Icon,tint]=icons[group.key]||[item.fields?ClipboardCheck:BookOpen,'leaf'];
    info.set(item.id,[Icon,item.title,group.title,tint]);
  }
}
for(const [id,...data] of [
  ['crcl',Calculator,'Tính CrCl','Cockcroft–Gault','sky'],
  ['tdm',ChartNoAxesCombined,'TDM thuốc','Vancomycin, gentamicin, amikacin','apricot'],
  ['drugs',Tablets,'Tra thuốc','Thư viện thuốc','leaf'],
  ['colistin',Pill,'Liều Colistin','CMS, CBA, MIU','apricot'],
  ['crrt',Droplets,'Lọc máu liên tục','CRRT','sky'],
  ['scores',ClipboardCheck,'Thang điểm lâm sàng','SOFA, GCS, 4T…','leaf'],
  ['syringe-rate',Syringe,'Bơm tiêm điện','Tốc độ truyền','lilac'],
  ['electro',FlaskConical,'Điện giải và toan kiềm','Na⁺, K⁺, Ca²⁺…','lemon'],
  ['cardio',HeartPulse,'Tim mạch và hô hấp','MAP, QTc, P/F…','rose']
])info.set(id,data);

export function useToolPins(){
  const [store]=useState(createPinStore);
  const state=useSyncExternalStore(store.subscribe,store.get);
  const {ids}=state;
  const [notice,announce]=useState('');
  useEffect(store.connect,[store]);
  const en=language==='en';
  function save(next,message){
    if(next===ids)return;
    store.save(next);
    announce(message);
  }
  return {...state,notice,sync:store.sync,resolve:store.resolve,replace:store.save,
    toggle(id){
      const pinned=ids.includes(id);
      const verb=pinned?(en?'Unpinned':'Đã bỏ ghim'):(en?'Pinned':'Đã ghim');
      save(togglePin(ids,id),verb+' '+t(info.get(id)[1]));
    },
    move(id,index){
      save(movePin(ids,id,index),t(info.get(id)[1])+' · '+(en?'Position ':'Vị trí ')+(index+1)+' / '+ids.length);
    },
    reset(){save(defaultPins,en?'Defaults restored':'Đã khôi phục danh sách mặc định')}
  };
}

function PinAccount({pins,en,editing}){
  const {account,name,status,dirty,conflict}=pins;
  if(status==='local')return <DeviceLink pins={pins} en={en}/>;
  const text=(vi,english)=>en?english:vi;
  const label={
    checking:text('Đang kiểm tra…','Checking…'),
    saving:text('Đang lưu…','Saving…'),
    offline:dirty?text('Chờ kết nối để lưu','Waiting to save'):text('Chưa kết nối','Unavailable'),
    synced:text('Đã đồng bộ','Synced'),
    conflict:text('Có thay đổi trên máy khác','Changed on another device')
  }[status];
  const Icon=status==='synced'?CloudCheck:status==='offline'?CloudOff:Cloud;
  const refresh=text('Đồng bộ ngay','Sync now'),logout=text('Đăng xuất','Sign out');
  return <div className="pin-account" data-sync={status}>
    <div className="sync-line">
      {status==='guest'?<a className="sync-login" target="_top" href="/signin-with-chatgpt?return_to=/">
        <Cloud size={17}/>{text('Đăng nhập ChatGPT để đồng bộ','Sign in with ChatGPT to sync')}<ChevronRight size={15}/>
      </a>:<>
        <span className="sync-state" role="status"><Icon size={17}/>{label}</span>
        {account&&<span className="sync-user" translate="no" title={name}>{name}</span>}
        <button type="button" disabled={status==='saving'||status==='checking'} className="sync-refresh"
          onClick={pins.sync} title={refresh} aria-label={refresh}><RefreshCw size={16}/></button>
        {account&&<a className="sync-logout" target="_top" href="/signout-with-chatgpt?return_to=/"
          title={logout} aria-label={logout}><LogOut size={16}/></a>}
      </>}
    </div>
    {editing&&status==='guest'&&<p>{text('Khi chưa đăng nhập, ghim chỉ lưu trên máy này. Lần đầu đồng bộ sẽ dùng danh sách hiện tại nếu tài khoản chưa có ghim.','Guest pins stay on this device. A new account starts with this list.')}</p>}
    {conflict&&<div className="pin-conflict">
      <p>{text('Bạn muốn giữ danh sách nào?','Which list should be kept?')}</p>
      <button type="button" onClick={()=>pins.resolve(false)}>{text('Từ tài khoản','Account')} ({conflict.ids.length})</button>
      <button type="button" onClick={()=>pins.resolve(true)}>{text('Trên máy này','This device')} ({pins.ids.length})</button>
    </div>}
  </div>
}

function PinNotice({pins}){
  return <div role="status" className={pins.temporary?'pins-private':'pin-sr'}>
    {pins.temporary?(language==='en'?'Storage unavailable. Changes last until you reload.':'Trình duyệt chặn lưu. Thay đổi chỉ giữ đến khi tải lại trang.'):pins.notice}
  </div>
}
function ToolLabel({id}){
  const [Icon,name,sub,tint]=info.get(id);
  return <><span className={'tool-chip '+tint}><Icon size={23}/></span>
    <span className="quick-copy"><strong>{name}</strong><small>{sub}</small></span></>;
}

export function PinToggle({id,pins}){
  const on=pins.ids.includes(id),en=language==='en';
  const action=on?(en?'Unpin':'Bỏ ghim'):(en?'Pin to home':'Ghim lên trang chủ');
  return <button className="pin-toggle" type="button" data-pin-toggle={id} aria-pressed={on}
      title={action} aria-label={action+' · '+t(info.get(id)[1])} onClick={()=>pins.toggle(id)}>
    <Pin size={19} fill={on?'currentColor':'none'}/>
  </button>;
}

function Choice({id,pins,selecting,launch}){
  const on=pins.ids.includes(id);
  if(selecting)return <button type="button" className="picker-choice" data-pin-toggle={id}
      onClick={()=>pins.toggle(id)} aria-pressed={on}>
    <span>{info.get(id)[1]}</span>
    <span className="choice-mark">{on?<Check size={16}/>:<Plus size={16}/>}</span>
  </button>;
  return <div className="launcher-row">
    <button type="button" className="pin-link" onClick={()=>launch(id)}><ToolLabel id={id}/></button>
    <PinToggle id={id} pins={pins}/>
  </div>;
}

export function Launcher({launch,onClose,lang,pins,selecting=false}){
  const [query,setQuery]=useState('');
  const needle=query.trim(),en=lang==='en';
  const filtered=searchGroups(needle,undefined,t);
  const direct=directTools.filter(id=>{
    const [,name,desc]=info.get(id);
    return matchesText([name,desc,t(name),t(desc)].join(' '),needle);
  });
  const entry=id=><Choice key={id} {...{id,pins,selecting,launch}}/>;
  return <Dialog title={selecting?(en?'Pin tools':'Ghim công cụ'):(en?'Calculators':'Công cụ tính')} icon={selecting?Pin:Calculator} onClose={onClose}>
    <div className="pin-picker">
      <div className="launcher-search"><Search size={19}/><input type="search" value={query}
        placeholder={en?'Search tools, drugs or scores…':'Tìm công cụ, thuốc, thang điểm…'}
        aria-label={en?'Find a tool':'Tìm công cụ'} onChange={e=>{setQuery(e.target.value);e.target.closest('.pin-picker').scrollTop=0}}/></div>
      {direct.length>0&&<div className="quick-list">{direct.map(entry)}</div>}
      {filtered.map(g=><section className="launch-group" key={g.key}><h3>{g.title}</h3>
        {g.items.map(item=>entry(item.id))}
      </section>)}
      {!filtered.length&&!direct.length&&<p>Không tìm thấy mục phù hợp.</p>}
    </div>
    <PinNotice pins={pins}/>
    {selecting&&<button type="button" className="primary finish-pins" onClick={onClose}>
      <Check size={18}/>{en?'Done':'Xong'} · {pins.ids.length} {en?'pinned':'đã ghim'}
    </button>}
  </Dialog>;
}

export function QuickTools({pins,lang,launch}){
  const [editing,setEditing]=useState(false),[placing,setPlacing]=useState(null);
  const list=useRef(null),add=useRef(null);
  const {ids}=pins,en=lang==='en';
  function focusAt(index,selector){
    requestAnimationFrame(()=>{
      const row=list.current?.children[index];
      const target=row?.querySelector(selector)||add.current;
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'nearest'});
    });
  }
  function move(id,to,keyboard){
    pins.move(id,to);
    if(keyboard&&to>=0&&to<ids.length)focusAt(to,'[data-grab]');
  }
  const handle=useReorder(list,ids,move,setPlacing);
  function unpin(id,i){
    pins.toggle(id);
    focusAt(Math.min(i,ids.length-2),'[data-unpin]');
  }
  const empty=!ids.length;
  const defaults=ids.length===defaultPins.length&&ids.every((id,i)=>defaultPins[i]===id);
  return <section className={'home-shortcuts'+(editing?' editing-pins':'')} aria-labelledby="quick-title">
    <div className="pin-title">
      <div className="home-heading">
        <h2 id="quick-title">{en?'Quick tools':'Công cụ nhanh'}</h2>
        <button className="manage-pins" type="button" onClick={()=>setEditing(!editing)} aria-expanded={editing}>
          {editing?<><Check size={16}/>{en?'Done':'Xong'}</>:<><Pin size={15}/>{en?'Pin & sort':'Ghim & sắp xếp'}</>}
        </button>
      </div>
      {(editing||empty)&&<div className="pin-actions">
        <button className="add-pins" ref={add} type="button" onClick={()=>launch('pins')}><Plus size={17}/>{en?'Add pins':'Ghim thêm'}</button>
        <button type="button" data-reset-pins disabled={defaults} onClick={pins.reset}><RotateCcw size={15}/>{en?'Restore defaults':'Khôi phục mặc định'}</button>
      </div>}
    </div>
    <PinAccount pins={pins} en={en} editing={editing}/>
    <PhoneTransfer pins={pins} en={en} title={id=>info.get(id)[1]}/>
    {editing&&!empty&&<p className="pin-hint">{en?'Drag the handle or tap it to choose a position.':'Kéo tay nắm bên phải hoặc chạm để chọn vị trí.'}</p>}
    {empty&&<div className="empty-list"><Pin size={22}/>{en?'No tools pinned yet.':'Chưa có công cụ nào được ghim.'}</div>}
    <div className="quick-list pinned-list" ref={list} role="list">
      {ids.map((id,i)=>{
        const name=t(info.get(id)[1]);
        return <div key={id} data-pin-id={id} role="listitem" className="pin-row">
          {editing&&<button type="button" data-unpin className="remove-pin" aria-label={(en?'Unpin ':'Bỏ ghim ')+name} onClick={()=>unpin(id,i)}><MinusCircle size={20}/></button>}
          {editing?<div className="pin-link"><ToolLabel id={id}/></div>:
            <button type="button" className="pin-link" onClick={()=>launch(id)}><ToolLabel id={id}/></button>}
          {ids.length>1&&<button type="button" className="pin-grip" data-grab title={en?'Drag or choose position':'Kéo hoặc chọn vị trí'}
            aria-label={(en?'Move ':'Di chuyển ')+name+', '+(i+1)+' / '+ids.length}
            aria-haspopup="dialog" aria-keyshortcuts="ArrowUp ArrowDown Home End" {...handle(id)}><GripVertical size={21}/></button>}
        </div>
      })}
    </div>
    {!editing&&!empty&&<button className="all-pins" type="button" onClick={()=>launch('quick')}>{en?'See all tools':'Xem tất cả công cụ'}<ChevronRight size={16}/></button>}
    <PinNotice pins={pins}/>
    {placing&&ids.includes(placing)&&<Dialog title={en?'Choose position':'Chọn vị trí'} icon={GripVertical} onClose={()=>setPlacing(null)}>
      <p className="place-name">{info.get(placing)[1]}</p>
      <div className="place-list">{ids.map((key,i)=>
        <button key={key} type="button" aria-pressed={placing===key} onClick={()=>{setPlacing(null);move(placing,i,true)}}>
          <b>{i+1}</b><span>{info.get(key)[1]}</span>{placing===key&&<Check size={17}/>}
        </button>)}</div>
    </Dialog>}
  </section>
}
