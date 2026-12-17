import {useEffect, useMemo, useRef, useState} from 'react';
import {BookOpen, CircleAlert, Download, FolderOpen, HardDrive, LoaderCircle, Search, Trash2} from 'lucide-react';
import {BookLabel} from './Reading.jsx';
import {locale,language} from '../i18n/locale.js';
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
    <strong><BookLabel text={book.label}/></strong>
    <span>{describe(book.records,locale())}{book.pages&&' · '+book.pages.length.toLocaleString(locale())+' trang'}{book.sessionTranslation?' · Bản dịch trong phiên này':book.persisted?' · Đã lưu trên thiết bị':book.sample?' · DailyMed':''}</span>
    {sourceLabel(book.sourceLanguage)&&<span>{sourceLabel(book.sourceLanguage)}</span>}
    {coverage&&<Coverage counts={coverage}/>}
    {(coverage?.sections.done>0||coverage?.pages.done>0)&&<small>Bản dịch máy chưa được thẩm định. Hãy đối chiếu với bản gốc.</small>}
    {!!notes.length&&<details><summary>Thông tin nguồn và lưu ý ({notes.length})</summary>
      <ul>{notes.map((text,i)=><li key={i}><BookLabel text={text}/></li>)}</ul></details>}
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
  const [cleared,setCleared]=useState(false);
  const shown=pending||book;
  const coverage=useMemo(()=>(shown.pages||shown.edition==='monographs')&&!/^vi(-|$)/i.test(shown.sourceLanguage)&&
    (shown.sessionTranslation?translationCoverage(shown):shown.coverage||translationCoverage(shown)),[shown]);
  useEffect(()=>()=>job.current?.abort(),[]);
  async function run(label,action){
    if(job.current)return;
    const controller=new AbortController();
    job.current=controller;
    setError('');setBusy(label);
    try{
      await action(controller.signal);
    }catch(e){
      if(!controller.signal.aborted)setError(e.message||'Không thể xử lý dữ liệu. Vui lòng thử lại.');
    }finally{job.current=null;setBusy('')}
  }
  function load(file){
    if(!file)return;
    setPending(null);
    return run('Đang mở tệp…',async signal=>{
      const result=await importBook(file,setBusy,signal);
      if(!signal.aborted)setPending(result);
    });
  }
  function downloadZip(archive,name){
    return run('Đang tải tệp ZIP…',async signal=>{
      const {readArchive}=await import('./open-library.js');
      const zip=await readArchive(archive,setBusy,signal);
      if(!signal.aborted)saveFile(zip,name);
    });
  }
  function withFullBook(action){
    return run('Đang chuẩn bị toàn bộ thư viện…',async signal=>{
      if(book.lazy)await book.lazy.ensure('records','all',signal);
      if(!signal.aborted)action();
    });
  }
  async function clearCache(){
    setSaving(true);setError('');
    try{
      await book.lazy.clearCache();
      setCleared(true);
    }catch{
      setError('Không thể xóa bộ nhớ đệm. Hãy kiểm tra quyền lưu trữ của trình duyệt.');
    }finally{setSaving(false)}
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
        <ol>{pending.records.slice(0,3).map((r,i)=><li key={i} translate="no">{language==='en'?r.name:r.nameVi||r.name}</li>)}</ol>
        <p>Kiểm tra tên thư viện và số mục trước khi nhập.</p></div>
        {!book.sample&&!bundled&&<div className="note"><CircleAlert size={18}/>Thư viện mới sẽ thay thế sách hiện tại và xóa bản đã lưu của sách cũ.</div>}
        {!bundled&&<label><input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/>Lưu sách trên trình duyệt này để dùng lần sau</label>}
        <button className="primary" onClick={()=>accept(pending)}><BookOpen size={18}/>Dùng thư viện này</button>
        <button className="quiet" onClick={()=>{setPending(null);setError('')}}>Bỏ qua</button></>:
      <>
        {!book.sample&&<button className="example rx-quick" onClick={onQuick}><Search size={17}/>Tra nhanh · DailyMed</button>}
        {coverage&&<TranslationButton {...{book,coverage}} onStart={()=>withFullBook(()=>setTranslating(true))}/>}
        {(book.sourceZip||book.archive)&&!book.sessionTranslation&&<button className="example" onClick={()=>book.sourceZip?
          saveFile(book.sourceZip,'Thu-vien-hop-nhat-Anh-Viet.zip'):downloadZip(book.archive,'Thu-vien-thuoc-Anh-Viet.zip')}>
          <Download size={17}/>Tải thư viện Anh – Việt · ZIP</button>}
        {book.extra&&!book.sessionTranslation&&<button className="example" onClick={()=>downloadZip(book.extra,'PharmaCalc-CSV-SQLite-TXT.zip')}>
          <Download size={17}/>Tải CSV, SQLite và TXT · ZIP</button>}
        {book.standalone&&<div className="rx-downloads">
          <a href="./PharmaDesk.html" download><Download size={17}/>Tải ứng dụng ngoại tuyến</a>
        </div>}
        {window.PHARMA_PRIVATE&&<div className="rx-downloads">
          <a href="./PharmaDesk.html" download><Download size={17}/>Tải ứng dụng ngoại tuyến</a>
          <a href="./PharmaCalc-ca-nhan.zip" download><Download size={17}/>Bản cá nhân và công cụ kích hoạt</a>
          <a href="./PharmaDesk-web.zip" download><Download size={17}/>Bản web đã mã hóa</a>
          {book.pages&&<><a href="./Thu-vien.zip" download><Download size={17}/>Sao lưu thư viện OCR · ZIP</a>
          <a href="./Toan-van.txt" download><Download size={17}/>Toàn văn · TXT</a></>}
          <a href="./Data.zip" download><Download size={17}/>Dữ liệu JSON, SQLite, TXT và báo cáo</a>
          <a href="./PharmaDesk.zip" download><Download size={17}/>Mã nguồn PharmaCalc</a>
        </div>}
        {book.remembered&&<button className="quiet clear-log" onClick={()=>setRemove('key')}><Trash2 size={16}/>Quên kích hoạt trên thiết bị này</button>}
        {book.temporary&&<button className="example" onClick={()=>onChange(null)}>Mở lại thư viện có sẵn</button>}
        <p>{book.sessionTranslation?'Bản dịch vừa tạo chỉ có trong phiên này. Chọn Xuất JSON trước khi tải lại để giữ bản dịch và tiếp tục vào lần sau.':book.temporaryKey?'Quyền đọc chỉ có hiệu lực trong phiên này.':bundled?'Bạn có thể mở tệp khác trong phiên này. Tải lại trang để trở về thư viện có sẵn.':book.sample?'Các bản tóm tắt chỉ trình bày một phần nhãn thuốc Hoa Kỳ trên DailyMed.':
          book.persisted?'Sách được lưu cục bộ trong trình duyệt này.':'Sách chỉ dùng trong phiên này. Khi tải lại trang, bạn cần nhập lại tệp.'}</p>
        {book.scans&&<small>Bản ngoại tuyến có sẵn văn bản. Để xem ảnh trang sách, chọn PDF gốc khi được nhắc.</small>}
        <input type="file" ref={input} hidden aria-label="Tệp sách" accept=".zip,.epub,.pdf,.htm,.html,.xhtml,.xht,.txt,.md,.markdown,.json,.jpg,.jpeg,.png,.webp"
          onChange={e=>{load(e.target.files[0]);e.target.value=''}}/>
        <button className="primary" onClick={()=>input.current.click()}><FolderOpen size={19}/>Chọn tệp sách</button>
        <small>{book.pages?'Chọn thư viện ZIP hoặc JSON của PharmaDesk. Để giữ các mục và bảng, nhập cả gói ZIP thay vì tệp TXT.':'ZIP, EPUB, PDF, HTML, TXT, Markdown, ảnh hoặc JSON của PharmaDesk. Với ZIP và PDF, giới hạn mỗi tệp là 512 MiB. Bản quét cần OCR để tìm trong nội dung.'}</small>
        {!book.sample&&<>
          <div className="flex-between"><button className="quiet" onClick={()=>withFullBook(()=>download(book))}><Download size={16}/>Xuất JSON</button>
          {!bundled&&<button className="quiet clear-log" onClick={()=>setRemove(true)}><Trash2 size={16}/>Xóa sách</button>}</div>
          <small>{book.edition==='monographs'?'Bản xuất giữ toàn bộ chuyên luận theo thuốc.':book.pages?'Bản xuất giữ toàn bộ văn bản và số trang.':'JSON chứa văn bản và chỉ mục, không kèm ảnh hay PDF gốc.'}</small>
        </>}
        {book.lazy&&!book.inline&&<>
          <small>Trình duyệt lưu danh mục và các phần đã tải trên thiết bị này để mở nhanh hơn lần sau.</small>
          {cleared?<small role="status">Đã xóa bộ nhớ đệm trên thiết bị này.</small>:
            <button className="quiet clear-log" onClick={clearCache}><Trash2 size={16}/>Xóa bộ nhớ đệm</button>}
        </>}
        <div className="rx-privacy"><HardDrive size={18}/><span>Tệp bạn nhập được xử lý trên thiết bị. Chỉ nhập và chia sẻ tài liệu trong phạm vi bản quyền cho phép.</span></div>
      </>}
    </div>
  </Dialog>
}
