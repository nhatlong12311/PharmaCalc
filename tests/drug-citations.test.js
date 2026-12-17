import test from 'node:test';
import assert from 'node:assert/strict';
import {citationIndex,citationSpans,referenceRuns} from '../src/drugs/citations.js';
import {paragraphs,typography} from '../src/drugs/paragraphs.js';
import {exportBook,indexBook,search} from '../src/drugs/catalog.js';

test('Một số mở cả nhóm tác giả, giữ nguyên chính tả, dấu câu và các liều hai bên',()=>{
  const text='500 mg (Ehmann 2019; Venugopalan 2018). Theo dõi 24 giờ. 1 g (Tréger 2012).';
  const found=citationSpans(text);
  assert.deepEqual(found.map(c=>c.sources),[['Ehmann 2019','Venugopalan 2018'],['Tréger 2012']]);
  assert.equal(text.slice(found[0].start,found[0].end),found[0].raw);
  assert.equal(text.slice(found[0].end,found[1].start),'. Theo dõi 24 giờ. 1 g ');
  assert.equal(typography(text).filter(r=>r.kind==='amount').length,2);
});

test('Bao gồm tài liệu xuống dòng, ngoặc vuông, hướng dẫn, tên ghép và năm có hậu tố',()=>{
  const values=['[Rubino 2018]','(Author et al. 2019; de la Torre 2004)','(Smith, 2019a; O’Neil 2020b)',
    '(ABC/DEF [Khan 2012]; van der Meer\n2013)','(ABC [Doe 2010)','(ACOG 203 2019)',
    '(AAP ["Inactive" 1997]; CDC 1982)','(Alpha 2011; Beta 2012; Delta 2013; Smith 2014)'];
  for(const text of values)assert.deepEqual(citationSpans(text).map(c=>c.raw),[text]);
  const list="Expert opinion derived from manufacturer's labeling, Alpha 2012, and Beta 2014.";
  assert.deepEqual(citationSpans(list).map(r=>r.sources),[['Alpha 2012','Beta 2014']]);
  assert.equal(list.slice(0,citationSpans(list)[0].start),"Expert opinion derived from manufacturer's labeling, ");
});

test('Ghi chú lâm sàng, bằng chứng hạn chế và liều trông giống năm phải hiển thị',()=>{
  for(const text of [
    '(maximum dose: 2000 mg)','(1920 mL)','(2000)','[2019]','(từ 2019 đến 2020)','(Vitamin D 2000)',
    '(CRRT 2000)','(AUC 2000)','(2000 IU/day)','(cân nặng ≤50 kg; Smith 2020)','(chronic; Smith 2019)',
    '(NIOSH 2016 [group 1])','(NIOSH 2016 [nhóm 3])','(off-label use; Doe 2018)',
    '(liều tối đa 2000 mg; Doe 2018)','(Smith 2019; ý kiến chuyên gia)','(expert opinion; Yu 2019)',
    '(Smith 2019; IV 2000)','(Smith 2019; 20%)','(Doe 2018; 2019)','(Thuốc 500 mg trong 1 giờ)',
    '(Author 2020; xem bảng 2)','[?]','(https://example.org/2021)','(Smith 2019\tDoe 2018)',
    '(Smith 2019','(Smith 2019; 2 g every 12 hours)','(no data since 2000)'
  ])assert.deepEqual(citationSpans(text),[],text);
  const nested='(38% trong phiên 4 giờ [Rubino 2018])';
  assert.deepEqual(citationSpans(nested).map(c=>c.raw),['[Rubino 2018]']);
});

test('Đánh số ổn định giữa các mục, bảng, chế độ đọc, tìm kiếm và bản dịch',()=>{
  const sections=[
    {title:'Use',text:'One (Chan 2013). Two (Lee 2014).',textVi:'Một (Chan 2013).'},
    {title:'Dosing',text:'500 mg (Lee 2014).\nTest\t1 g (Cruz 2019; Yu 2021)\n',
      textVi:'500 mg (Lee 2014).\nThử\t1 g (Cruz 2019; Yu 2021)\n'},
  ];
  const original=structuredClone(sections);
  for(const en of [false,true]){
    const index=citationIndex(sections,en);
    const text=en?sections[1].text:sections[1].textVi;
    const blocks=paragraphs(text).flatMap(p=>p.table?p.text.split(/[\r\n\t]/u):p.text);
    const numbers=part=>referenceRuns(part,index.get(sections[1])).map(h=>h.entry.number);
    assert.deepEqual(blocks.flatMap(numbers),[2,3]);
    assert.deepEqual(numbers(text),[2,3]);
    assert.deepEqual(numbers('500 mg (Lee 2014).'),[2]);
  }
  assert.deepEqual(original,sections);
});

test('Tên tác giả trong bản dịch được đối chiếu theo nhóm và năm trong cùng mục',()=>{
  assert.deepEqual(citationSpans('(Smith 2019; Kinh tế 2017)','(Smith 2019; Economou 2017)')[0].sources,
    ['Smith 2019','Economou 2017']);
  assert.deepEqual(citationSpans('(Jones 2020)','(Smith 2019)')[0].sources,['Jones 2020']);
  assert.deepEqual(citationSpans('(Smith 2019; điều trị 2020)','(Smith 2019; Jones 2020)'),[]);
  const ambiguous={text:'(Jones 2017). (Black 2017).',textVi:'(Tên 2017). (Tên 2017).'};
  assert.deepEqual(referenceRuns(ambiguous.textVi,citationIndex([ambiguous],false).get(ambiguous)),[]);
});

test('Không ghi số tham khảo vào dữ liệu khi tìm toàn văn hoặc xuất sách',()=>{
  const book={records:[{name:'Sample',aliases:[],group:'',sections:[
    {title:'Dosing',text:'IV (Jones 2019).',textVi:'Truyền (Jones 2019).'}]}]};
  const before=exportBook(book);
  const refs=citationIndex(book.records[0].sections,false);
  assert.equal(refs.size,1);
  assert.equal(search(indexBook(book.records),'Jones 2019',true).length,1);
  assert.equal(exportBook(book),before);
});
