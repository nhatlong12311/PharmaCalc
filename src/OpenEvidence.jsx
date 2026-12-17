import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BookOpenCheck,Check,Copy,ExternalLink,ShieldCheck} from 'lucide-react';
import {Dialog} from './parts.jsx';
import {evidenceOptions,evidenceUrl} from './open-evidence.js';
import './open-evidence.css';

function Composer({drug,section,onClose}){
  const [{choices,topic}]=useState(()=>evidenceOptions(drug,section));
  const [current,setCurrent]=useState(topic);
  const [language,setLanguage]=useState('vi');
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
  return <Dialog title="OpenEvidence" icon={BookOpenCheck} onClose={onClose}>
    <div className="oe-composer">
      <p>Soạn câu hỏi tại đây, sao chép rồi dán vào OpenEvidence để xem câu trả lời.</p>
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
        <a href={evidenceUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
          Mở OpenEvidence <ExternalLink size={16}/>
        </a>
      </div>
      {status==='manual'&&<small role="status">Đã chọn văn bản. Hãy dùng lệnh Sao chép trên thiết bị.</small>}
      <small>Mở trang ngoài cần Internet và có thể cần đăng nhập. Kiểm tra nguồn trích dẫn trước khi áp dụng.</small>
    </div>
  </Dialog>;
}

export function OpenEvidence({drug,section}){
  const [open,setOpen]=useState(false);
  return <>
    <button type="button" className="oe-trigger quiet" aria-haspopup="dialog" onClick={()=>setOpen(true)}>
      <BookOpenCheck size={16}/>OpenEvidence
    </button>
    {open&&createPortal(<Composer key={JSON.stringify([drug,section])} drug={drug} section={section}
      onClose={()=>setOpen(false)}/>,document.body)}
  </>;
}
