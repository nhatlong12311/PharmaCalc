/** @jsxImportSource react */
import {useRef} from 'react';
import {useReadingState,useTableFilter,PagedRows,TableSearch,measured,goTo} from './GuideControls.jsx';
import {BookOpen,ChevronDown} from 'lucide-react';
import {sourcesFor,lookupEntries,filterRecords} from './guide-sources.js';

const cautions={
  'ICU19.2':'Thời gian truyền fosphenytoin trong ví dụ gốc đã làm tròn xuống. Với 1.400 mg PE và giới hạn 150 mg PE/phút, tối thiểu là 9 phút 20 giây. Ví dụ thực hành chọn 10 phút.',
  'TDMA2':'Mốc 0,1 IU/mL xuất hiện ở hai bậc. Hãy kiểm tra quy trình của đơn vị khi gặp giá trị biên hoặc kết quả giữa hai bậc.',
  'TDMA1':'Một số giá trị nằm giữa các khoảng của bảng. Không tự nội suy bậc chỉnh liều. Đối chiếu đúng chỉ định và quy trình của đơn vị.',
  'Gan12.3':'Tại E = 0,3 và 0,7, đối chiếu cách phân nhóm ở mục 12 và 13.1 trước khi áp dụng.',
  'ICU17.3':'Với milrinon, kiểm tra đơn vị CrCl của bảng và sự ổn định của chức năng thận trước khi đối chiếu.'
};

export function QuickReference({item,practice,target}){
  const entries=lookupEntries(item);
  return <div className="quick-reference" ref={entries.length?null:target} tabIndex={-1}>
    <table>
      <caption>Tra nhanh · {item.title}</caption>
      <tbody>{practice.rows.map(([key,value],i)=><tr key={i}>
        <th scope="row">{key}</th><td>{measured(value)}</td>
      </tr>)}</tbody>
    </table>
    {entries.length>0&&<div ref={target} tabIndex={-1} className="guide-tables">
      {entries.map(entry=><Excerpt key={entry.name+entry.key} entry={entry} lookup/>)}
    </div>}
  </div>;
}


// Each table row is a separate record. Repeat the column labels so that even
// wide drug tables can be read without panning or losing the units.
function Records({rows,paging}){
  const [header,...data]=rows;
  const numbered=header[0]==='#';
  const first=numbered?1:0;
  return <PagedRows rows={data} {...paging}>{page=><div className="guide-records" tabIndex={-1}>{page.map((row,i)=>
    <div key={i} className="guide-record">
      <small>{header[first]}</small>
      <strong>{numbered&&row[0]+'. '}{row[first]}</strong>
      <dl>{row.slice(first+1).map((cell,j)=>cell&&
        <div key={j}><dt>{header[first+1+j]}</dt><dd>{measured(cell)}</dd></div>)}</dl>
    </div>
  )}</div>}</PagedRows>;
}
function Excerpt({entry,lookup=false}){
  const {name,key,title,context,bookTitle,scope,correction,blocks}=entry;
  const id=(lookup?'lookup:':'source:')+name+key;
  const [shown,setShown]=useReadingState(id,false);
  const {term,search,at}=useTableFilter(id+':search');
  const excerpt=useRef(null);
  function close(){
    setShown(false);
    goTo(excerpt.current.querySelector('summary'));
  }
  function firstMatch(){
    const rows=excerpt.current.querySelector('.guide-records');
    if(!rows)return;
    // Include the table's heading or lead-in when jumping down a long excerpt.
    const prior=(rows.closest('.guide-page')||rows).previousElementSibling;
    const label=prior?.matches('h5,p')?prior:null;
    rows.focus({preventScroll:true});
    (label||rows).scrollIntoView({block:'start'});
  }
  const count=blocks.reduce((n,b)=>n+(b.rows?b.rows.length-1:0),0);
  const visible=shown?filterRecords(blocks,term):blocks;
  const hits=visible.reduce((n,b)=>n+(b.rows?b.rows.length-1:0),0);
  const warning=cautions[name+key];
  return <details ref={excerpt} className="guide-excerpt" open={shown} onToggle={e=>setShown(e.currentTarget.open)}>
    <summary><span><small>{lookup&&'Bảng tra · '}{name}{!['intro','flow'].includes(key)&&' · '+key}{count>0&&' · '+count+' dòng'}</small>{name==='TDM'&&key==='A3'?'Digoxin · Thời điểm lấy mẫu':title}</span><ChevronDown size={17}/></summary>
    {shown&&<div className="guide-passage">
      <p className="guide-attribution">{bookTitle}{context&&' · '+context}</p>
      {scope&&<p className="guide-scope">{scope}</p>}
      {warning&&<p className="case-warning">{warning}</p>}
      {correction&&<div className="guide-scope">
        <b>Đối chiếu mục 21 · {correction.issue}</b>
        <p>{correction.conclusion}</p>
      </div>}
      {count>=4&&<div className="case-filter">
        <b>Lọc các dòng trong bảng</b>
        <TableSearch label="Lọc các dòng trong bảng" placeholder="Tên thuốc hoặc từ khóa" value={term} onChange={search}/>
        {term.trim()&&<span role="status">{hits?'Tìm thấy '+hits+' / '+count+' dòng':'Không có dòng phù hợp. Thử từ khác hoặc xóa bộ lọc.'}</span>}
        {term.trim()&&hits>0&&visible.length>1&&<button className="guide-match" type="button"
          onClick={firstMatch}>Tới dòng phù hợp đầu tiên <ChevronDown size={16}/></button>}
      </div>}
      {visible.map((b,i)=>{
        if(b.rows)return b.rows.length>1?<Records key={i} paging={at(i)} rows={b.rows}/>:null;
        // Only the timing note is relevant here. The old HF target in A3
        // conflicts with the reconciled target shown immediately above.
        if(name==='TDM'&&key==='A3'&&!b.text?.startsWith('Lấy mẫu trước liều'))return null;
        if(b.label||b.kind==='heading')return <h5 key={i}>{b.label||b.text}</h5>;
        if(b.kind==='flow')return <p key={i}>{b.text.replace(/─{2,}►/g,'→')}</p>;
        return <p key={i}>{b.kind==='step'&&<b>{i+1}. </b>}{b.kind==='bullet'&&'• '}{b.text||b.source||b.case}</p>;
      })}
      <button className="guide-close" type="button" onClick={close}>{lookup?'Đóng bảng':'Đóng trích đoạn'} <ChevronDown size={17}/></button>
    </div>}
  </details>;
}
export function GuideSources({item}){
  const sources=sourcesFor(item);
  return <div className="guide-references" tabIndex={-1}>
    <h4><BookOpen size={18}/>Đọc thêm từ tài liệu gốc</h4>
    <p className="guide-attribution">Các trích đoạn có thể gồm ví dụ mô phỏng và liều ngoài nhãn. Đối chiếu đúng bệnh cảnh, nhãn thuốc và quy trình tại cơ sở.</p>
    {sources.map(entry=><Excerpt key={entry.name+entry.key} entry={entry}/>)}
    <div className="guide-source"><span><b>Nguồn</b> · {item.source}</span></div>
  </div>;
}
