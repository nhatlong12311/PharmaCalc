import {useState} from 'react';
import {BookOpen, CircleAlert, KeyRound, LoaderCircle, LockKeyhole} from 'lucide-react';

export function Loading({progress}){
  return <div className="panel rx-access" role="status">
    <div className="rx-busy"><LoaderCircle size={22}/>{progress}</div>
  </div>;
}

export function Unlock({error,onCode,retry,onSample}){
  const [value,setValue]=useState('');
  return <section className="panel rx-access">
    <div className="rx-access-title"><LockKeyhole size={22}/><h1>Tra cứu thuốc</h1></div>
    <div className="rx-summary">
      <strong>Sổ tay thông tin thuốc cho người lớn</strong>
      <span>Ấn bản 30 · 2021 · Nguồn tiếng Anh</span>
    </div>
    <p>Mở liên kết kích hoạt riêng trên thiết bị này để đọc toàn văn. Trình duyệt sẽ ghi nhớ quyền truy cập.</p>
    {error&&<div role="alert" className="note error"><CircleAlert size={18}/>{error}</div>}
    <form onSubmit={e=>{e.preventDefault();if(value.trim())onCode(value.trim())}}>
      <label htmlFor="unlock">Hoặc dùng mã kích hoạt</label>
      <div className="entry"><input id="unlock" type="password" autoComplete="off" maxLength={64} spellCheck={false}
        placeholder="Dán mã cá nhân" value={value} onChange={e=>setValue(e.target.value)}/></div>
      <button className="primary" disabled={!value.trim()} type="submit"><KeyRound size={18}/>Mở thư viện</button>
    </form>
    {error&&<button className="example" onClick={retry}>Thử lại trên thiết bị này</button>}
    <button className="quiet" onClick={onSample}><BookOpen size={17}/>Xem dữ liệu mẫu hoặc chọn sách khác</button>
    <small>Chỉ kích hoạt trên thiết bị riêng. Bạn có thể xóa quyền truy cập trong Thư viện.</small>
  </section>;
}
