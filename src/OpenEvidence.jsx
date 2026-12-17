import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Check,Copy,ExternalLink,NotebookPen,ShieldCheck} from 'lucide-react';
import {Dialog} from './parts.jsx';
import {evidenceOptions,evidenceUrl,isAndroidAsset} from './open-evidence.js';
import {language as appLanguage} from './i18n/locale.js';
import './open-evidence.css';

function Composer({drug,section,onClose}){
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
        <AskAction/>
      </div>
      {status==='manual'&&<small role="status">Đã chọn văn bản. Hãy dùng lệnh Sao chép trên thiết bị.</small>}
      <small>OpenEvidence mở trong trình duyệt. Bạn có thể dán câu hỏi đã sao chép vào đó. Kiểm tra nguồn trích dẫn trước khi áp dụng.</small>
    </div>
  </Dialog>;
}

// Use a normal link so the browser handles authentication in its own context.
// The offline APK intercepts the same-frame tap and opens an external activity.
function AskAction({compact=false}){
  return <a className="oe-ask" href={evidenceUrl} target={isAndroidAsset(location)?'_self':'_blank'}
    rel="noopener noreferrer" referrerPolicy="no-referrer"
    aria-label="Mở OpenEvidence trong trình duyệt" title="Mở OpenEvidence trong trình duyệt">
    {compact?'OpenEvidence':'Mở OpenEvidence'}<ExternalLink size={15} aria-hidden="true"/>
  </a>;
}

export function OpenEvidence({drug,section}){
  const [templates,setTemplates]=useState(false);
  return <div className="oe-trigger" role="group" aria-label="Tra cứu OpenEvidence">
    <AskAction compact/>
    <button type="button" aria-label="Mẫu câu hỏi OpenEvidence" title="Mẫu câu hỏi" aria-haspopup="dialog"
      onClick={()=>setTemplates(true)}><NotebookPen size={16}/></button>
    {templates&&createPortal(<Composer key={JSON.stringify([drug,section])} drug={drug} section={section}
      onClose={()=>setTemplates(false)}/>,document.body)}
  </div>;
}
