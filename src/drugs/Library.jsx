import {useEffect, useMemo, useRef, useState} from 'react';
import {BookOpen, CircleAlert, Download, FolderOpen, HardDrive, LoaderCircle, Search, Trash2} from 'lucide-react';
import {Dialog} from '../parts.jsx';
import {sourceLabel} from './titles.js';
import {checkBookSize,describe,exportBook} from './catalog.js';
import {translationCoverage} from './ocr-translation.js';
import {Coverage,TranslateOcr,TranslationButton} from './TranslateOcr.jsx';
import {storeLibrary,storeKey} from './storage.js';
import {importBook} from './import.js';

function Summary({book,coverage}){
  const notes=book.warnings.filter(w=>!/^Bản dịch máy|^OCR tự động|^Mô hình dịch cục bộ|^Ảnh, màu, đường nối/.test(w));
  return <div className="rx-summary">
    <strong>{book.label}</strong>
    <span>{describe(book.records)}{book.pages&&' · '+book.pages.length.toLocaleString('vi')+' trang'}{book.sessionTranslation?' · Bản dịch trong phiên này':book.persisted?' · Đã lưu trên thiết bị':book.sample?' · DailyMed':''}</span>
    {sourceLabel(book.sourceLanguage)&&<span>{sourceLabel(book.sourceLanguage)}</span>}
    {coverage&&<Coverage counts={coverage}/>}
    {!!notes.length&&<details><summary>Thông tin nguồn và lưu ý ({notes.length})</summary>
      <ul>{notes.map((text,i)=><li key={i}>{text}</li>)}</ul></details>}
  </div>
}

function download(book){
  const data=new Blob([exportBook(book)],{type:'application/json'});
  checkBookSize(data.size,book);
  saveFile(data,'PharmaDesk-thu-vien.json');
}
function saveFile(data,name){
  const url=URL.createObjectURL(data);
  const link=document.createElement('a');
  link.href=url;
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function Library({book,onClose,onChange,onQuick}){
  const input=useRef(),job=useRef();
  const [busy,setBusy]=useState(''),[error,setError]=useState(''),[pending,setPending]=useState(null);
  const [keep,setKeep]=useState(false),[remove,setRemove]=useState(false),[saving,setSaving]=useState(false);
  const [translating,setTranslating]=useState(false);
  const shown=pending||book;
  const coverage=useMemo(()=>shown.pages&&!/^vi(-|$)/i.test(shown.sourceLanguage)&&translationCoverage(shown),[shown]);
  useEffect(()=>()=>job.current?.abort(),[]);
  async function load(file){
    if(!file)return;
    setPending(null);setError('');setBusy('Đang mở tệp…');
    const controller=new AbortController();
    job.current=controller;
    try{
      const result=await importBook(file,setBusy,controller.signal);
      if(!controller.signal.aborted)setPending(result);
    }catch(e){
      if(!controller.signal.aborted)setError(e.message||'Không đọc được tệp.');
    }finally{job.current=null;setBusy('')}
  }
  async function downloadExtras(){
    const controller=new AbortController();
    job.current=controller;
    setError('');setBusy('Đang tải các định dạng khác…');
    try{
      const {readArchive}=await import('./open-library.js');
      const zip=await readArchive(book.extra,setBusy,controller.signal);
      saveFile(zip,'PharmaCalc-CSV-SQLite-TXT.zip');
    }catch(e){
      if(!controller.signal.aborted)setError(e.message||'Không tải được dữ liệu.');
    }finally{job.current=null;setBusy('')}
  }
  async function accept(next){
    setSaving(true);setError('');
    try{
      if(remove==='key')await storeKey(null);
      else if(next&&keep)await storeLibrary({...next,persisted:true});
      else if(book.persisted)await storeLibrary(null);
      onChange(next?{...next,persisted:keep,temporary:bundled}:null);
    }catch{
      setError(remove==='key'?'Không thể xóa kích hoạt trên thiết bị này.':next&&keep?'Không lưu được sách. Kiểm tra dung lượng hoặc bỏ chọn lưu để dùng trong phiên này.':
        'Không xóa được sách đã lưu. Hãy kiểm tra quyền lưu trữ của trình duyệt.');
    }finally{setSaving(false)}
  }
  const bundled=book.embedded||book.temporary;
  function close(event){
    if(saving||translating&&job.current){
      event?.preventDefault();
      if(translating)job.current.abort();
      return;
    }
    onClose();
  }
  return <Dialog icon={BookOpen} title="Thư viện thuốc" onClose={close}>
    <div className="rx-library">
      <Summary book={shown} coverage={!translating&&coverage}/>
      {error&&<div className="note error" role="alert"><CircleAlert size={17}/>{error}</div>}
      {translating?<TranslateOcr {...{book,coverage,job,onChange}} onBack={()=>setTranslating(false)}/>:
      saving?<div role="status">Đang cập nhật thư viện…</div>:
      busy?<><div className="rx-busy" role="status"><LoaderCircle size={19}/>{busy}</div>
        <button className="example" onClick={()=>job.current.abort()}>Hủy</button></>:
      remove?<><p>{remove==='key'?'Quên kích hoạt trong trình duyệt này? Bạn sẽ cần liên kết riêng để mở lại thư viện OCR.':'Xóa sách và chỉ mục khỏi PharmaDesk trên thiết bị này? Tệp gốc của bạn vẫn được giữ nguyên.'}</p>
        <div className="flex-between"><button className="quiet" onClick={()=>setRemove(false)}>Quay lại</button>
        <button className="quiet clear-log" onClick={()=>accept(null)}><Trash2 size={16}/>Xác nhận xóa</button></div></>:
      pending?<><div><b>Kiểm tra trước khi dùng</b>
        <ol>{pending.records.slice(0,3).map((r,i)=><li key={i}>{r.nameVi||r.name}</li>)}</ol>
        <p>Kiểm tra tên thư viện và số mục trước khi nhập.</p></div>
        {!book.sample&&!bundled&&<div className="note"><CircleAlert size={18}/>Thư viện mới sẽ thay thế sách hiện tại và xóa bản đã lưu của sách cũ.</div>}
        {!bundled&&<label><input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/>Lưu sách trên trình duyệt này để dùng lần sau</label>}
        <button className="primary" onClick={()=>accept(pending)}><BookOpen size={18}/>Dùng thư viện này</button>
        <button className="quiet" onClick={()=>{setPending(null);setError('')}}>Bỏ qua</button></>:
      <>
        {!book.sample&&<button className="example rx-quick" onClick={onQuick}><Search size={17}/>Tra nhanh tiếng Việt</button>}
        {coverage&&<TranslationButton {...{book,coverage}} onStart={()=>{setError('');setTranslating(true)}}/>}
        {book.sourceZip&&!book.sessionTranslation&&<button className="example" onClick={()=>
          saveFile(book.sourceZip,'Thu-vien-hop-nhat-Anh-Viet.zip')}>
          <Download size={17}/>Tải thư viện Anh – Việt · ZIP</button>}
        {book.extra&&!book.sessionTranslation&&<button className="example" onClick={downloadExtras}>
          <Download size={17}/>Tải CSV, SQLite và TXT · ZIP</button>}
        {window.PHARMA_PRIVATE&&<div className="rx-downloads">
          <a href="./PharmaDesk.html" download><Download size={17}/>Tải ứng dụng ngoại tuyến</a>
          <a href="./PharmaCalc-ca-nhan.zip" download><Download size={17}/>Bản cá nhân và công cụ kích hoạt</a>
          <a href="./PharmaDesk-web.zip" download><Download size={17}/>Bản web đã mã hóa</a>
          {book.pages&&<><a href="./Thu-vien.zip" download><Download size={17}/>Sao lưu thư viện OCR · ZIP</a>
          <a href="./Toan-van.txt" download><Download size={17}/>Toàn văn theo trang · TXT</a></>}
          <a href="./Data.zip" download><Download size={17}/>Dữ liệu JSON, SQLite, TXT và báo cáo</a>
          <a href="./PharmaDesk.zip" download><Download size={17}/>Mã nguồn PharmaCalc</a>
        </div>}
        {book.remembered&&<button className="quiet clear-log" onClick={()=>setRemove('key')}><Trash2 size={16}/>Quên kích hoạt trên thiết bị này</button>}
        {book.temporary&&<button className="example" onClick={()=>onChange(null)}>Mở lại thư viện đi kèm</button>}
        <p>{book.sessionTranslation?'Bản dịch vừa tạo chỉ có trong phiên này. Chọn Xuất JSON trước khi tải lại để giữ bản dịch và tiếp tục vào lần sau.':book.temporaryKey?'Quyền đọc chỉ có hiệu lực trong phiên này.':bundled?'Thư viện đi kèm sẽ mở lại khi tải lại trang. Bạn có thể đổi sách trong phiên này.':book.sample?'Các bản tóm tắt tiếng Việt chỉ trình bày một phần nhãn thuốc Hoa Kỳ trên DailyMed. Chọn tệp ZIP hoặc book.json để mở thư viện Anh – Việt trên thiết bị. Không cần mã.':
          book.persisted?'Sách được lưu cục bộ trong trình duyệt này.':'Sách chỉ dùng trong phiên này. Khi tải lại trang, bạn cần nhập lại tệp.'}</p>
        {book.pages&&<small>Toàn văn nằm trong thư viện. Chọn Tra theo trang để tìm trong phần giới thiệu, chuyên luận, phụ lục và chỉ mục. Hãy lưu trữ riêng tư bản tải xuống.</small>}
        {book.scans&&<small>Bản ngoại tuyến có sẵn văn bản. Để xem ảnh trang sách, chọn PDF gốc khi được nhắc. Hãy giữ riêng dữ liệu sách và bản ngoại tuyến.</small>}
        <input type="file" ref={input} hidden aria-label="Tệp sách" accept=".zip,.epub,.pdf,.htm,.html,.xhtml,.xht,.txt,.md,.markdown,.json,.jpg,.jpeg,.png,.webp"
          onChange={e=>{load(e.target.files[0]);e.target.value=''}}/>
        <button className="primary" onClick={()=>input.current.click()}><FolderOpen size={19}/>{book.sample?'Chọn tệp sách':'Chọn sách khác'}</button>
        <small>{book.pages?'Chọn thư viện ZIP hoặc JSON của PharmaDesk. Để giữ các mục và bảng, nhập cả gói ZIP thay vì tệp TXT.':'ZIP, EPUB, PDF, HTML, TXT, Markdown, ảnh hoặc JSON của PharmaDesk. Với ZIP và PDF, giới hạn mỗi tệp là 512 MiB. Bản quét cần OCR để tìm trong nội dung.'}</small>
        {!book.sample&&<>
          <div className="flex-between"><button className="quiet" onClick={()=>{try{download(book)}catch(e){setError(e.message)}}}><Download size={16}/>Xuất JSON</button>
          {!bundled&&<button className="quiet clear-log" onClick={()=>setRemove(true)}><Trash2 size={16}/>Xóa sách</button>}</div>
          <small>{book.pages?'Bản xuất giữ toàn bộ văn bản và số trang.':'JSON chứa văn bản và chỉ mục, không kèm ảnh hay PDF gốc.'}</small>
        </>}
        <div className="rx-privacy"><HardDrive size={18}/><span>Tệp được xử lý trên thiết bị. Chỉ nhập tài liệu bạn có quyền sử dụng và giữ bản xuất ở nơi riêng tư.</span></div>
      </>}
    </div>
  </Dialog>
}
