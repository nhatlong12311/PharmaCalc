import {useEffect,useState} from 'react';
import {ArrowUpFromLine,Check,ChevronRight,Cloud,Smartphone} from 'lucide-react';
import {Dialog} from './parts.jsx';
import {newNonce,fromPhone,toPhone,rememberRequest,acceptReply,browserTransfer,endTransfer,isAndroidApp} from './phone-pins.js';

function DevicePins({pins,en}){
  const [nonce,setNonce]=useState(newNonce),[result,setResult]=useState('');
  useEffect(()=>{
    function receive(){
      const data=window.__pharmaPinReply;
      if(!data)return;
      delete window.__pharmaPinReply;
      const ids=acceptReply(data,pins.ids);
      if(ids)pins.replace(ids);
      setNonce(newNonce());
      setResult(ids?'ok':'expired');
    }
    window.addEventListener('pharmacalc-pins',receive);
    receive();
    return ()=>window.removeEventListener('pharmacalc-pins',receive);
  },[pins]);
  function begin(e){
    try{
      const next=newNonce();
      rememberRequest(next,pins.ids);
      e.currentTarget.href=fromPhone(next,pins.ids);
      setNonce(next);
      setResult('');
    }
    catch{e.preventDefault();setResult('failed')}
  }
  return <div className="pin-account">
    <a className="sync-login" href={fromPhone(nonce,pins.ids)} onClick={begin}>
      <Cloud size={17}/>{en?'Sync via browser':'Đồng bộ qua trình duyệt'}<ChevronRight size={15}/>
    </a>
    {result&&<p role="status">{result==='ok'?(en?'Pins updated.':'Đã cập nhật danh sách ghim.'):
      (en?'Could not apply the list. Start a new transfer.':'Chưa thể cập nhật. Hãy mở lại liên kết đồng bộ.')}</p>}
  </div>;
}
export function DeviceLink(props){return isAndroidApp()?<DevicePins {...props}/>:null}

export function PhoneTransfer({pins,en,title}){
  const [transfer,setTransfer]=useState(browserTransfer);
  const [sent,setSent]=useState(false);
  useEffect(()=>{
    function check(){if(location.hash.startsWith('#android-pins='))setTransfer(browserTransfer())}
    window.addEventListener('hashchange',check);
    return ()=>window.removeEventListener('hashchange',check);
  },[]);
  if(!transfer)return null;
  const text=(vi,english)=>en?english:vi;
  const {nonce,ids}=transfer;
  const same=JSON.stringify(ids)===JSON.stringify(pins.ids);
  function close(){setTransfer(null);setSent(false);endTransfer()}
  const list=(name,items)=><details><summary>{name} ({items.length})</summary>
    <ol>{items.map(id=><li key={id}>{title(id)}</li>)}</ol></details>;
  return <Dialog icon={Smartphone} title={text('Đồng bộ với Android','Sync with Android')} onClose={close}>
    <div className="phone-transfer">
      {pins.status==='guest'?<>
        <p>{text('Đăng nhập để chọn danh sách ghim của tài khoản hoặc trên điện thoại.','Sign in to choose between account and phone pins.')}</p>
        <a className="primary" target="_top" href="/signin-with-chatgpt?return_to=%2F%3Fandroid%3Dpins">{text('Đăng nhập ChatGPT','Sign in with ChatGPT')}</a>
      </>:pins.status==='synced'?<>
        <b translate="no">{pins.name}</b>
        {list(text('Trên điện thoại','On phone'),ids)}
        {same?<p role="status"><Check size={17}/> {text('Hai danh sách đã khớp.','The lists match.')}</p>:<>
          {list(text('Trong tài khoản','In account'),pins.ids)}
          <p>{text('Chọn danh sách muốn giữ. Danh sách còn lại sẽ được thay thế.','Choose the list to keep. It will replace the other one.')}</p>
          <button type="button" className="phone-push" onClick={()=>{pins.replace(ids);setSent(true)}}>
            <ArrowUpFromLine size={17}/>{text('Lưu ghim điện thoại vào tài khoản','Save phone pins to account')}
          </button>
        </>}
        <a className="primary" href={toPhone(nonce,pins.ids)} onClick={()=>setTimeout(close,0)}>
          <Smartphone size={18}/>{same?text('Quay lại ứng dụng','Return to app'):text('Dùng ghim tài khoản trên điện thoại','Use account pins on phone')}
        </a>
        {sent&&same&&<p>{text('Đã lưu vào tài khoản.','Saved to your account.')}</p>}
      </>:pins.status==='conflict'?<button className="primary" onClick={close}>{text('Xử lý thay đổi trên trang chủ','Resolve changes on Home')}</button>:
        pins.status==='offline'?<button className="primary" onClick={pins.sync}>{text('Kết nối lại','Reconnect')}</button>:
        <p role="status">{text('Đang đồng bộ…','Syncing…')}</p>}
    </div>
  </Dialog>;
}
