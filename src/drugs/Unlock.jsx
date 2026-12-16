import {useState} from 'react';
import {BookOpen, CircleAlert, KeyRound, LoaderCircle, LockKeyhole, Search} from 'lucide-react';

export function Loading({progress}){
  return <div className="panel rx-access" role="status">
    <div className="rx-busy"><LoaderCircle size={22}/>{progress}</div>
  </div>;
}

export function Unlock({error,onCode,retry,onSample}){
  const [value,setValue]=useState('');
  return <section className="panel rx-access rx-welcome">
    <div className="rx-access-title"><span className="tile"><BookOpen size={21}/></span><h1>Tra cứu thuốc</h1></div>
    <p>8 bản tóm tắt nhãn thuốc DailyMed bằng tiếng Việt, không cần mã kích hoạt.</p>
    <button className="primary" onClick={onSample}><Search size={19}/>Tra nhanh tiếng Việt</button>
    <div className="rx-fulltext">
      <h2><LockKeyhole size={17}/>Toàn văn tiếng Anh</h2>
      <p>Sổ tay thông tin thuốc cho người lớn<br/>Ấn bản 30 · 2021</p>
      {error&&<div role="alert" className="note error"><CircleAlert size={18}/>{error}</div>}
      <form onSubmit={e=>{e.preventDefault();if(value.trim())onCode(value.trim())}}>
        <label htmlFor="unlock">Mở liên kết riêng hoặc nhập mã kích hoạt</label>
        <div className="entry"><input id="unlock" type="password" autoComplete="off" maxLength={64} spellCheck={false}
          placeholder="Dán mã cá nhân" value={value} onChange={e=>setValue(e.target.value)}/></div>
        <button className="example" disabled={!value.trim()} type="submit"><KeyRound size={17}/>Mở thư viện</button>
      </form>
      {error&&<button className="quiet" onClick={retry}>Thử lại trên thiết bị này</button>}
      <small>Chỉ kích hoạt trên thiết bị riêng. Bạn có thể xóa quyền truy cập đã lưu trong Thư viện.</small>
    </div>
  </section>;
}
