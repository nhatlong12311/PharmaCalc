import test from 'node:test';
import assert from 'node:assert/strict';
import {organize,overview,findInDrug,quickTerms,titleOf,textOf} from '../src/drugs/monograph.js';
import {paragraphs,typography} from '../src/drugs/paragraphs.js';
import {demo} from '../src/drugs/demo.js';
const example=[
  {title:'Dosing',text:'Detailed instructions',textVi:'Phần đầu tiên',at:1},
  {title:'Renal Impairment: Adult',text:'Renal example',textVi:'Chuyên luận mẫu',at:2},
  {title:'Dosing',text:'More information',textVi:'Phần hai CRRT',at:3},
  {title:'Contraindications',text:'A short warning.',textVi:'Nội dung cần giữ đủ.'},
  {title:'Other label',text:'Custom.'}
];
test('Mỗi mục gốc xuất hiện đúng một lần, kể cả tên trùng và nhãn riêng',()=>{
  const {groups,rows}=organize(example);
  assert.deepEqual(groups.flatMap(g=>g.items.map(i=>i.index)).sort(),[0,1,2,3,4]);
  for(const row of rows)assert.equal(row.section,example[row.index]);
  assert.equal(rows[0].suffix,' · 1/2');
  assert.equal(rows[2].suffix,' · 2/2');
  assert.equal(rows[2].section.at,3);
  assert.equal(titleOf(rows[1],true),example[1].title);
  assert.equal(titleOf(rows[1],false),'Liều ở người lớn suy thận');
  assert.equal(textOf(rows[4],false),'Custom.');
  assert.deepEqual(overview(rows,false).links.map(t=>t.index),[0,2,1]);
});
test('Thẻ tra nhanh không cắt liều, bảng hoặc cảnh báo dài',()=>{
  const text='Example sentence with several words for testing.\n'.repeat(14);
  const {rows}=organize(['Dosing','Contraindications','Warnings/Precautions','Monitoring Parameters','Use'].map(title=>({title,text})));
  const result=overview(rows,true);
  assert.equal(result.cards.length,1);
  assert.equal(result.cards[0].row.id,'use');
  assert.equal(result.cards[0].excerpt,true);
  for(const unsafe of ['Title\tValue','The dose is 10 mg by mouth in this example.\n'+text,'A long paragraph with no boundary '.repeat(12)]){
    assert.equal(overview(organize([{title:'Use',text:unsafe}]).rows,true).cards.length,0);
  }
});
test('Tìm theo tiêu đề tiếng Việt không dấu và theo cả hai bản nội dung',()=>{
  const {rows}=organize(example);
  assert.equal(findInDrug(rows,'suy than',false)[0].row.index,1);
  assert.equal(findInDrug(rows,'phan hai',true)[0].original,false);
  assert.equal(findInDrug(rows,'CRRT',false)[0].row.index,2);
  assert.equal(findInDrug(rows,'more information',false)[0].original,true);
  assert.deepEqual(findInDrug(rows,' ',false),[]);
  assert.deepEqual(quickTerms('Ví dụ '.repeat(100)+'CRRT khi lọc\nmáu'),['CRRT','lọc máu']);
});
test('Tất cả bản tóm tắt DailyMed vẫn truy cập được từng mục',()=>{
  for(const item of demo){
    const {rows}=organize(item.sections);
    const {cards,links}=overview(rows,false);
    assert.deepEqual([...cards.map(c=>c.row.index),...links.map(l=>l.index)].sort(),[0,1,2,3]);
    assert.ok(cards.every(c=>c.text===c.row.section.text));
  }
});
test('Dấu ngoặc thiếu trong trích dẫn không nối các trang thành một đoạn',()=>{
  const a='A test (ref [Sample 2000).\n',b='Another section: Some text.';
  const blocks=paragraphs(a+b);
  assert.deepEqual(blocks.map(p=>p.text),[a,b]);
  const text='Người lớn\nLiều nạp: Thông tin minh họa 0.25 mg/kg (Author 2019).';
  const ranges=typography(text);
  assert.deepEqual(ranges.map(r=>text.slice(r.start,r.end)),['Người lớn','Liều nạp:','0.25 mg/kg','(Author 2019)']);
  assert.equal(ranges[3].tag,'cite');
});

test('In đậm tên bệnh trong câu và danh sách, cả khi tên bị ngắt dòng',()=>{
  const text='Chỉ định: viêm phổi, tăng huyết áp, đái đường và đái tháo đường type 2.';
  const words=typography(text).filter(r=>r.kind==='condition').map(r=>text.slice(r.start,r.end));
  assert.deepEqual(words,['viêm phổi','tăng huyết áp','đái đường','đái tháo đường type 2']);
  const example='Điều trị viêm\nphổi ở người lớn.';
  assert.equal(typography(example).filter(r=>r.kind==='condition').length,1);
  const long='Tăng huyết áp động mạch phổi';
  assert.equal(typography(long)[0].end,long.length);
});

test('Giữ nguyên khoảng liều, dấu thập phân, đơn vị và mẫu số khi in đậm',()=>{
  const data=['50mg','100mg','500mg','50 mg','0,25 mg/kg/ngày','1.5 g','250–500 mg','5 đến 10 mg',
    '100 mg đến 200 mg','10 mg/5 mL','0.5 µg/kg/phút','20 mg/m²','500\nmg','1,000 IU','≤ 3 mg/kg','2 triệu đơn vị','3%'];
  const text=data.join(' · '), spans=typography(text);
  assert.deepEqual(spans.filter(s=>s.kind==='amount').map(s=>text.slice(s.start,s.end)),data);
  assert.deepEqual(typography('Năm 2021, trang 50. Mã 500mgs hoặc B100mg.'),[]);
  const table='500mg,100mg,50mg';
  assert.equal(typography(table).length,3);
});
