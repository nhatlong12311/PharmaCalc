import {useLayoutEffect,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ChevronLeft,ChevronRight,FileText,FolderOpen,X,ZoomIn,ZoomOut} from 'lucide-react';
import './scan-viewer.css';

// Keep references to approved local files only while this book is in memory.
const copies=new WeakMap();
function localCopies(book){
  if(!copies.has(book))copies.set(book,new Map());
  return copies.get(book);
}
function locate(files,page){
  for(let i=0;i<files.length;i++){
    if(page<=files[i].pages)return {part:i+1,local:page,hash:files[i].sha256.toLowerCase()};
    page-=files[i].pages;
  }
}
function printed(offsets,page){
  let delta=0;
  for(const [from,offset] of offsets){
    if(page<from)break;
    delta=offset;
  }
  return page+delta;
}

function PdfPage({file,local,label,zoom,onFailure}){
  const canvas=useRef();
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const job=new AbortController();
    const target=canvas.current;
    import('./pdf.js').then(pdf=>pdf.renderPdfPage(file,local,target,job.signal))
      .then(()=>{if(!job.signal.aborted)setReady(true)})
      .catch(()=>{if(!job.signal.aborted)onFailure()});
    return ()=>job.abort();
  },[file,local]);
  return <>
    {!ready&&<p className="scan-wait" role="status">Đang mở trang PDF…</p>}
    <canvas hidden={!ready} aria-label={label} role="img" ref={canvas} style={{width:zoom+'%'}}/>
  </>;
}

function Page({page,label,local,part,hosted,file,zoom,pick,busy}){
  const [failed,setFailed]=useState(false),[ready,setReady]=useState(false);
  if(hosted&&!failed)return <>
    {!ready&&<p className="scan-wait" role="status">Đang mở trang sách…</p>}
    <img src={'./page/'+page+'.webp'} alt={label} hidden={!ready} style={{width:zoom+'%'}}
      onLoad={()=>setReady(true)} onError={()=>setFailed(true)}/>
  </>;
  if(file&&!failed)return <PdfPage file={file} local={local} label={label} zoom={zoom} onFailure={()=>setFailed(true)}/>;
  return <div className="scan-prompt">
    <span className="tile"><FileText size={22}/></span>
    <h3>{failed?'Không mở được trang sách':'Cần PDF phần '+part}</h3>
    <p>Chọn phần {part} hoặc chọn tất cả các tệp PDF gốc cùng lúc. Ứng dụng kiểm tra nội dung tệp ngay trên thiết bị và chỉ giữ tệp trong phiên này.</p>
    <button className="primary" disabled={busy} onClick={pick}><FolderOpen size={19}/>Chọn tệp PDF</button>
  </div>;
}

export function ScanViewer({book,record,start,onClose}){
  const {files,skip=[],offsets=[]}=book.scans;
  const [first,last]=record.scan;
  const [page,setPage]=useState(start||first);
  const [zoom,setZoom]=useState(100);
  const [progress,setProgress]=useState(''),[notice,setNotice]=useState('');
  const [version,setVersion]=useState(0);
  const dialog=useRef(),input=useRef(),panel=useRef(),active=useRef(false);
  const hosted=book.embedded&&window.PHARMA_PRIVATE===true && location.protocol!=='file:';
  const copies=localCopies(book);
  const {part,local,hash}=locate(files,page);
  const file=copies.get(hash);
  const number=printed(offsets,page);
  const label=(number>0?'Trang in '+number+' · ':'')+'Phần '+part+' · Trang PDF '+local;
  function neighbor(step){
    let n=page+step;
    while(skip.includes(n))n+=step;
    return n>=first&&n<=last?n:null;
  }
  const prev=neighbor(-1),next=neighbor(1);
  const gapStart=prev!==null&&printed(offsets,prev)<number-1?prev:
    next!==null&&printed(offsets,next)>number+1?page:null;
  const canZoom=!!(hosted||file);
  useLayoutEffect(()=>{
    const el=dialog.current;
    active.current=true;
    el.showModal();
    document.body.classList.add('no-scroll');
    return ()=>{
      active.current=false;
      el.close();
      document.body.classList.remove('no-scroll');
    };
  },[]);

  async function verify(event){
    const selected=Array.from(event.target.files);
    event.target.value='';
    if(!selected.length)return;
    setNotice('');
    if(!window.crypto?.subtle){
      setNotice('Trình duyệt chưa hỗ trợ kiểm tra tệp. Mở bản HTML trên thiết bị hoặc dùng HTTPS.');
      return;
    }
    let rejected=0,replace=false;
    for(let i=0;i<selected.length;i++){
      setProgress('Đang kiểm tra tệp '+(i+1)+'/'+selected.length+'…');
      try{
        const pdf=selected[i];
        if(pdf.size>512*1024*1024){rejected++;continue}
        const digest=await crypto.subtle.digest('SHA-256',await pdf.arrayBuffer());
        if(!active.current)return;
        const key=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
        if(files.some(f=>f.sha256.toLowerCase()===key)){
          copies.set(key,pdf);
          if(key===hash)replace=true;
        }
        else rejected++;
      }catch{rejected++}
      if(!active.current)return;
    }
    setProgress('');
    setNotice('Đã nhận '+copies.size+'/'+files.length+' phần.'+(rejected?' Bỏ qua '+rejected+' tệp không khớp hoặc không đọc được.':''));
    if(replace)setVersion(v=>v+1);
  }

  function adjust(value){
    const el=panel.current;
    const x=(el.scrollLeft+el.clientWidth/2)*value/zoom;
    const y=(el.scrollTop+el.clientHeight/2)*value/zoom;
    setZoom(value);
    requestAnimationFrame(()=>el.scrollTo(x-el.clientWidth/2,y-el.clientHeight/2));
  }
  const pick=()=>input.current.click();
  return createPortal(<dialog ref={dialog} className="scan-viewer" aria-labelledby="scan-title"
    onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===dialog.current)onClose()}}>
    <div className="scan-shell">
      <div className="scan-top">
        <div><h2 id="scan-title">{record.name}</h2>
          <p aria-live="polite" aria-atomic="true">{label}</p></div>
        <button aria-label="Đóng bản gốc" onClick={onClose}><X size={22}/></button>
      </div>
      {gapStart!==null&&<p className="scan-gap" role="alert">Bản gốc thiếu trang in {printed(offsets,gapStart)+1}–{printed(offsets,gapStart===page?next:page)-1}.</p>}
      <div className="scan-panel" key={page} ref={panel} role="region" aria-label="Trang sách" tabIndex={0}>
        <Page key={version} {...{page,label,local,part,hosted:hosted&&!file,file,zoom,pick}} busy={!!progress}/>
      </div>
      <input type="file" multiple hidden accept=".pdf,application/pdf" ref={input} aria-label="Chọn PDF gốc" onChange={verify}/>
      {(progress||notice||file)&&<div className="scan-check">
        <span role="status">{progress||notice||'Đang dùng PDF trên thiết bị'}</span>
        {file&&<button onClick={pick} disabled={!!progress}>Chọn thêm PDF</button>}
      </div>}
      <div className="scan-actions">
        <button aria-label="Trang trước" disabled={!prev} onClick={()=>setPage(prev)}>
          <ChevronLeft size={20}/><span>Trang trước</span></button>
        <div>
          <button aria-label="Thu nhỏ" disabled={!canZoom||zoom===100} onClick={()=>adjust(zoom-50)}><ZoomOut size={19}/></button>
          <button aria-label="Vừa chiều rộng" disabled={!canZoom} title="Vừa chiều rộng" onClick={()=>adjust(100)}>{zoom}%</button>
          <button aria-label="Phóng to" disabled={!canZoom||zoom===400} onClick={()=>adjust(zoom+50)}><ZoomIn size={19}/></button>
        </div>
        <button aria-label="Trang sau" disabled={!next} onClick={()=>setPage(next)}>
          <span>Trang sau</span><ChevronRight size={20}/></button>
      </div>
    </div>
  </dialog>,document.body);
}
