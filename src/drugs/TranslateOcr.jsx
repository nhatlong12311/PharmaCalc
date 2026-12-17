import {locale} from '../i18n/locale.js';
import {useEffect,useMemo,useState} from 'react';
import {BookOpen,Languages,Pause} from 'lucide-react';
import {translateOcr,translationCoverage} from './ocr-translation.js';
import './translate-ocr.css';

const pair={sourceLanguage:'en',targetLanguage:'vi'};
const format=n=>n.toLocaleString(locale());
const ratio=({done,total})=>format(done)+'/'+format(total);
const completed=({sections,pages})=>sections.done+pages.done;
const remaining=({sections,pages})=>sections.done<sections.total||pages.done<pages.total;

export function Coverage({counts}){
  const {sections,pages}=counts;
  if(!sections.total&&!pages.total)return null;
  return <span>Đã dịch một phần hoặc toàn bộ · {[
    sections.total&&ratio(sections)+' mục trong chuyên luận',
    pages.total&&ratio(pages)+' trang có văn bản'
  ].filter(Boolean).join(' · ')}</span>;
}

export function TranslationButton({book,coverage,onStart}){
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const api=globalThis.Translator;
    if(!api?.availability||!api.create||!remaining(coverage)||
        (book.sourceLanguage&&!/^en(-|$)/i.test(book.sourceLanguage)))return;
    let active=true;
    async function check(){
      try{
        const status=await api.availability(pair);
        if(active)setReady(['available','downloadable','downloading'].includes(status));
      }catch{/* This browser or site does not allow on-device translation. */}
    }
    check();
    return ()=>{active=false};
  },[book,coverage]);
  return ready?<button className="example rx-translate" onClick={onStart}>
    <Languages size={18}/>{completed(coverage)?'Dịch tiếp OCR':'Dịch toàn bộ OCR'}
  </button>:null;
}

export function TranslateOcr({book,coverage,job,onChange,onBack}){
  const [confirmed,setConfirmed]=useState(!!book.sourceLanguage);
  const [progress,setProgress]=useState(null),[error,setError]=useState('');
  const [result,setResult]=useState(null);
  const draft=result?.book;
  const counts=useMemo(()=>draft?translationCoverage(draft):coverage,[draft,coverage]);
  const changed=result?.changed;

  async function start(){
    if(!confirmed||job.current)return;
    const controller=new AbortController();
    const {signal}=controller;
    job.current=controller;
    setError('');
    setProgress({label:'Đang chuẩn bị bộ dịch Anh – Việt…'});
    let translator;
    try{
      // Creating a downloadable model needs a user gesture. No text is sent
      // to a translation service, and no result is saved to IndexedDB here.
      translator=await globalThis.Translator.create({...pair,signal,monitor(m){
        m.addEventListener('downloadprogress',event=>{
          if(!signal.aborted)setProgress({label:'Đang tải bộ dịch',done:Math.round(100*event.loaded),total:100});
        });
      }});
      if(signal.aborted)throw signal.reason ?? new DOMException('Đã hủy','AbortError');
      const next=await translateOcr(draft||{...book,sourceLanguage:book.sourceLanguage||'en'},{
        signal,
        onProgress:({done,total})=>setProgress({label:'Đang dịch OCR',done,total}),
        async translateBatch(texts){
          const translations=[];
          try{
            for(const text of texts){
              if(signal.aborted)throw signal.reason ?? new DOMException('Đã hủy','AbortError');
              translations.push(await translator.translate(text,{signal}));
            }
          }catch{
            // Return the same checkpoint as a manual pause on engine failure.
            if(!signal.aborted)setError('Bộ dịch đã dừng. Hãy kiểm tra dung lượng trống rồi thử lại.');
            controller.abort();
            throw signal.reason ?? new DOMException('Đã hủy','AbortError');
          }
          return translations;
        }
      });
      setResult({...next,changed:changed||next.changed});
    }catch{
      if(!signal.aborted)setError(translator?'Không thể hoàn tất bản dịch. Hãy kiểm tra tệp OCR rồi thử lại.':
        'Chưa mở được bộ dịch Anh – Việt. Kiểm tra kết nối nếu trình duyệt cần tải gói ngôn ngữ.');
    }finally{
      translator?.destroy?.();
      job.current=null;
      setProgress(null);
    }
  }

  if(progress)return <>
    <div className="rx-translation-progress" role="status">
      <span>{progress.label}{!!progress.total&&' · '+ratio(progress)}</span>
      <progress aria-label={progress.label} value={progress.done} max={progress.total||1}/>
    </div>
    <small>Giữ trang này mở. Khi tạm dừng, bạn có thể đọc các phần đã dịch xong và tiếp tục sau.</small>
    <button className="example" onClick={()=>job.current?.abort()}><Pause size={16}/>Tạm dừng</button>
  </>;
  return <>
    {error&&<p className="note error" role="alert">{error}</p>}
    {result?<div className="rx-translation-result" role="status">
      <b>{result.stopped?'Đã tạm dừng':'Đã xử lý xong lượt dịch'}</b>
      <Coverage counts={counts}/>
      {!changed&&!result.stopped&&<small>Không có thêm nội dung dịch. Các tên riêng, số liệu và đoạn cần kiểm tra được giữ nguyên.</small>}
      {result.reviewCount>0&&<small>Lượt này giữ nguyên {format(result.reviewCount)} đoạn cần kiểm tra. Xem các đoạn có nhãn [Gốc] và các mục chưa có bản dịch.</small>}
    </div>:<>
      <p>Trình duyệt dịch các mục và trang OCR chưa có tiếng Việt ngay trên thiết bị. Lần đầu có thể cần tải bộ dịch. Sách lớn có thể mất nhiều giờ.</p>
      {!book.sourceLanguage&&<label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Tôi xác nhận văn bản gốc là tiếng Anh.</label>}
    </>}
    {changed&&<>
      <button className="primary" onClick={()=>onChange({...book,...draft,sessionTranslation:true})}>
        <BookOpen size={18}/>{result.stopped||remaining(counts)?'Đọc phần đã dịch':'Đọc bản dịch'}
      </button>
      <small>Bản gốc và sách đã lưu vẫn được giữ nguyên. Sau khi mở bản dịch, chọn Thư viện → Xuất JSON để lưu riêng cả hai ngôn ngữ.</small>
    </>}
    {(!result||result.stopped)&&remaining(counts)&&<button className={changed?'example':'primary rx-translate'}
      disabled={!confirmed} onClick={start}><Languages size={18}/>{result?'Tiếp tục dịch':'Bắt đầu dịch'}</button>}
    <button className="quiet" onClick={onBack}>{changed?'Bỏ bản dịch vừa tạo':'Quay lại thư viện'}</button>
  </>;
}
