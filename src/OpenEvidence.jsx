import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BookOpenCheck,Check,Copy,ExternalLink,NotebookPen,RefreshCw,ShieldCheck,WifiOff,X} from 'lucide-react';
import {Dialog,useModal} from './parts.jsx';
import {evidenceOptions,evidenceUrl,isAndroidAsset} from './open-evidence.js';
import {language as appLanguage} from './i18n/locale.js';
import './open-evidence.css';

function Composer({drug,section,onClose}){
  const [asking,setAsking]=useState(false);
  const [{choices,topic}]=useState(()=>evidenceOptions(drug,section));
  const [current,setCurrent]=useState(topic);
  const [language,setLanguage]=useState(appLanguage);
  const [drafts,setDrafts]=useState({});
  const [status,setStatus]=useState('');
  const editor=useRef(null);
  const slot=current==='custom'?current:current+language;
  const question=drafts[slot]??choices.find(item=>item.id===current)[language];
  const template=current!=='custom';

  async function copy(){
    const field=editor.current;
    const text=field.value.trim();
    if(!text)return;
    setStatus('busy');
    try{
      await navigator.clipboard.writeText(text);
      if(field===editor.current&&field.value.trim()===text)setStatus('copied');
    }catch{
      // An older WebView or file:// document may not expose the Clipboard API.
      // Select the visible field inside the modal so manual copy still works.
      if(field!==editor.current||field.value.trim()!==text)return;
      field.focus();
      field.select();
      let ok=false;
      try{ok=document.execCommand('copy')}catch{}
      setStatus(ok?'copied':'manual');
    }
  }
  // Return to the same draft after the remote window closes.
  if(asking)return <EvidenceWindow onClose={()=>setAsking(false)}/>;
  return <Dialog title="Mẫu câu hỏi" icon={NotebookPen} onClose={onClose}>
    <div className="oe-composer">
      <p>Chọn một mẫu để tham khảo. Bạn có thể sửa và sao chép nếu cần. PharmaDesk không tự gửi bản nháp này.</p>
      {choices.length>1&&<div className="oe-controls">
        <label>Chủ đề
          <select value={current} onChange={e=>{setCurrent(e.target.value);setStatus('')}}>
            {choices.map(({id,label})=><option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {template&&<label>Ngôn ngữ mẫu
          <select value={language} onChange={e=>{setLanguage(e.target.value);setStatus('')}}>
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </label>}
      </div>}
      <label>Câu hỏi
        <textarea key={slot} ref={editor} lang={template?language:undefined} value={question}
          autoComplete="off" spellCheck={false} placeholder="Nhập câu hỏi chuyên môn…"
          onChange={e=>{setDrafts({...drafts,[slot]:e.target.value});setStatus('')}}/>
      </label>
      <div className="oe-privacy"><ShieldCheck size={17}/>
        <span>Không nhập thông tin định danh người bệnh. PharmaDesk không tự gửi câu hỏi. Nội dung đã sao chép có thể còn trong bộ nhớ tạm.</span>
      </div>
      <div className="oe-actions">
        <button type="button" disabled={!question.trim()||status==='busy'} onClick={copy}>
          {status==='copied'?<Check size={17}/>:<Copy size={17}/>}
          <span aria-live="polite">{status==='copied'?'Đã sao chép':'Sao chép câu hỏi'}</span>
        </button>
        <AskAction onAsk={()=>{setStatus('');setAsking(true)}}/>
      </div>
      {status==='manual'&&<small role="status">Đã chọn văn bản. Hãy dùng lệnh Sao chép trên thiết bị.</small>}
      <small>OpenEvidence cần Internet và có thể yêu cầu đăng nhập. Kiểm tra nguồn trích dẫn trước khi áp dụng.</small>
    </div>
  </Dialog>;
}

// A real same-window link preserves the gesture for Android's navigation gate.
// The native shell opens a separate network-enabled view over the offline app.
function AskAction({onAsk,compact=false}){
  const label=<><BookOpenCheck size={16}/>{compact?'OpenEvidence':'Mở OpenEvidence'}</>;
  return isAndroidAsset(location)?
    <a className="oe-ask" href={evidenceUrl} referrerPolicy="no-referrer">{label}</a>:
    <button className="oe-ask" type="button" aria-haspopup="dialog" onClick={onAsk}>{label}</button>;
}

function EvidenceWindow({onClose}){
  const entry=useRef(null);
  useModal(entry);
  const [attempt,setAttempt]=useState(0);
  const [offline,setOffline]=useState(()=>navigator.onLine===false);
  const [waiting,setWaiting]=useState(true);
  function reload(){
    setOffline(navigator.onLine===false);
    setWaiting(true);
    setAttempt(n=>n+1);
  }
  // A cross-origin frame can fire load even when its server refuses embedding.
  // Keep a usable fallback visible without reading or scripting its document.
  return <dialog ref={entry} className="oe-window" aria-labelledby="oe-title" onCancel={onClose}>
    <div className="oe-shell">
      <div className="oe-bar">
        <h2 id="oe-title"><BookOpenCheck size={20}/>OpenEvidence</h2>
        <button type="button" title="Tải lại" aria-label="Tải lại OpenEvidence" onClick={reload}><RefreshCw size={17}/></button>
        <a href={evidenceUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
          Mở riêng <ExternalLink size={15}/>
        </a>
        <button type="button" title="Đóng" aria-label="Đóng" onClick={onClose}><X size={21}/></button>
      </div>
      <div className="oe-info">
        <span>Hỏi và xem câu trả lời tại <b>www.openevidence.com</b>. Không nhập thông tin định danh người bệnh.</span>
        <span>Nếu không mở được trang hoặc không đăng nhập được, chọn <b>Mở riêng</b>.</span>
      </div>
      {offline?<div className="oe-offline" role="status"><WifiOff size={32}/>
        <b>Chưa có kết nối Internet</b>
        <span>Kết nối mạng rồi chọn Tải lại. Bạn vẫn có thể dùng các công cụ tính ngoại tuyến.</span>
      </div>:<div className="oe-view">
        {waiting&&<span role="status" className="oe-wait">Đang mở OpenEvidence…</span>}
        <iframe key={attempt} title="Hỏi đáp trực tiếp trên OpenEvidence" src={evidenceUrl}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation"
          allow="camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; payment 'none'"
          onLoad={()=>setWaiting(false)}/>
      </div>}
    </div>
  </dialog>;
}

export function OpenEvidence({drug,section}){
  const [panel,setPanel]=useState('');
  const close=()=>setPanel('');
  const ask=()=>setPanel('ask');
  return <div className="oe-trigger" role="group" aria-label="Tra cứu OpenEvidence">
    <AskAction onAsk={ask} compact/>
    <button type="button" aria-label="Mẫu câu hỏi OpenEvidence" title="Mẫu câu hỏi" aria-haspopup="dialog"
      onClick={()=>setPanel('templates')}><NotebookPen size={16}/></button>
    {panel==='ask'&&createPortal(<EvidenceWindow onClose={close}/>,document.body)}
    {panel==='templates'&&createPortal(<Composer key={JSON.stringify([drug,section])} drug={drug} section={section}
      onClose={close}/>,document.body)}
  </div>;
}
