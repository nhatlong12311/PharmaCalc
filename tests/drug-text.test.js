import test from 'node:test';
import assert from 'node:assert/strict';
import {parseText} from '../src/drugs/text.js';

// Synthetic strings exercise import and section boundaries, not treatment guidance.
test('Đọc các chuyên luận XHTML, nhãn in đậm, neo và tên biệt dược theo nước',()=>{
  const source='OEBPS/Text/chapter-01.xhtml';
  const records=parseText(`<?xml version="1.0"?>
    <html xmlns="http://www.w3.org/1999/xhtml">
    <head><title>Example chapter</title></head>
    <body><h1>Example A</h1>
    <p>(eg ZAM pul)</p>
    <p><strong>Brand Names: US</strong> Alias A; Alias B</p>
    <p><strong>Brand Names: Canada:</strong> Alias B; Alias C</p>
    <p><strong>Pharmacologic Category</strong> Class A &amp; B</p>
    <p><b>Dosing: Adult:</b> Text only. <b>Contraindications</b> Never omit this text.</p>
    <a name="ex-b"/><p>Example B</p><p>Pronunciation</p><p>(Bee)</p>
    <h2>Brand Names: US</h2><p>Alias D</p>
    <h2>Use: Labeled Indications</h2><p>Final entry.</p></body></html>`,source);
  assert.deepEqual(records.map(d=>d.name),['Example A','Example B']);
  assert.equal(records[0].source,source);
  assert.equal(records[0].group,'Class A & B');
  assert.deepEqual(records.map(d=>d.aliases),[['Alias A','Alias B','Alias C'],['Alias D']]);
  assert.deepEqual(records[0].sections.slice(-2),[
    {title:'Dosing: Adult',text:'Text only.'},
    {title:'Contraindications',text:'Never omit this text.'}
  ]);
  assert.equal(records[1].sections.at(-1).text,'Final entry.');
});

test('Tách nhãn TXT tiếng Anh, giữ cả dấu so sánh, không tách dòng biệt dược thành thuốc',()=>{
  const records=parseText(`Example A
(ay)
U.S. BRAND NAMES
Sample brand
Sample brand B
CANADIAN BRAND NAMES
Sample brand C
THERAPEUTIC CATEGORY
Group A
DOSING: KIDNEY IMPAIRMENT: ADULT
< A or > B.
Example B
Brand Names: US Sample B
Drug interactions: A < B & C > D.`,'ch1.txt');
  assert.deepEqual(records.map(d=>d.name),['Example A','Example B']);
  assert.deepEqual(records[0].aliases,['Sample brand','Sample brand B','Sample brand C']);
  assert.deepEqual(records[0].sections.at(-1),{title:'DOSING: KIDNEY IMPAIRMENT: ADULT',text:'< A or > B.'});
  assert.equal(records[1].sections.at(-1).text,'A < B & C > D.');
});

test('Đọc tiêu đề Markdown và trường tên thuốc riêng, không bỏ tiêu đề con',()=>{
  const records=parseText(`# Thuốc mẫu
**Biệt dược:** Tên A; Tên B
**Nhóm thuốc** Nhóm mẫu
## Liều dùng
### Nội dung con
Dòng A.
### Nội dung tiếp
Dòng B.
# Tên thuốc: Mẫu 2
## Chỉ định
Văn bản thử.`,'sample.md');
  assert.deepEqual(records.map(d=>d.name),['Thuốc mẫu','Mẫu 2']);
  assert.deepEqual(records[0].aliases,['Tên A','Tên B']);
  assert.equal(records[0].group,'Nhóm mẫu');
  assert.deepEqual(records[0].sections.at(-1),{title:'Liều dùng',text:'Nội dung con\nDòng A.\nNội dung tiếp\nDòng B.'});
  assert.equal(records[1].sections[0].text,'Văn bản thử.');
});

test('Bỏ mã và điều hướng HTML, giữ ô trống, chỉ số và ký tự Unicode',()=>{
  const [r]=parseText(`<script src="https://example.invalid">Bad</script>
  <style>Bad</style><template><b>Bad</b></template><nav>Bad</nav>
  <h1>Example</h1><p hidden>Bad</p><p>α &gt; β. m<sup>2</sup>, H<sub>2</sub>O.</p>
  <table><tr><th>A</th><th>B</th><th>C</th></tr><tr>
  <td>Left</td><td></td><td><p>Right</p><p>Second</p></td></tr></table>
  <p><img src="https://example.invalid/" alt="Table image" onerror="Bad"/></p>`,'chapter.HTML');
  assert.equal(r.name,'Example');
  assert.equal(r.sections[0].text,'α > β. m^(2), H_(2)O.\nA\tB\tC\nLeft\t\tRight Second\n[Table image]');
  assert.deepEqual(parseText('<head><title>Contents</title></head><nav>Only navigation</nav>','nav.xhtml'),[]);
});

test('Dùng tên tệp hoặc tiêu đề tài liệu nếu chưa xác định tên thuốc',()=>{
  assert.deepEqual(parseText('A short document.\r\nAnother line.','Part/appendix.txt'),[
    {name:'appendix',source:'Part/appendix.txt',aliases:[],group:'',sections:[{title:'Nội dung',text:'A short document.\nAnother line.'}]}
  ]);
  const [r]=parseText('<title>Example D</title><p><b>Drug class:</b> Example class</p>','OEBPS/ch01.htm');
  assert.equal(r.name,'Example D');
  assert.equal(r.group,'Example class');
  assert.deepEqual(parseText('   \n   ','blank.txt'),[]);
});

test('Tách đúng trường tên hoạt chất nằm trên dòng riêng',()=>{
  const records=parseText('Generic Name\nExample A\nBrand Names: US: Brand X\nUse: Example.\nGeneric Name\nExample B\nUse: Example.','two.txt');
  assert.deepEqual(records.map(d=>d.name),['Example A','Example B']);
  assert.deepEqual(records[0].aliases,['Brand X']);
});

test('Không tách tiêu đề con, tên biệt dược in đậm hoặc dòng cuối đoạn thành thuốc',()=>{
  const rows=parseText(`<h1>Example</h1><h2>Pharmacology</h2>
    <h3>Brand Names: US</h3><p><b>Alias</b></p>
    <h3>Pharmacologic Category</h3><p>Class A</p>
    <h2>Adverse Reactions</h2><p>Body 1</p><p>Body 2</p>
    <h2>Brand Names: Canada</h2><p>Alias B</p>`,'test.xht');
  assert.deepEqual(rows.map(r=>r.name),['Example']);
  assert.deepEqual(rows[0].aliases,['Alias','Alias B']);
  assert.equal(rows[0].group,'Class A');
  assert.equal(rows[0].sections.find(s=>s.title==='Adverse Reactions').text,'Body 1\nBody 2');
});

test('Giữ vị trí ô khi có rowspan hoặc colspan và không nhân đôi giá trị',()=>{
  const doc=parseText(`<h1>Sample</h1><h2>Administration</h2><table>
    <tr><th rowspan="2">A</th><th colspan="2">B</th></tr>
    <tr><th>Left</th><th>Right</th></tr>
    <tr><td>C</td><td>D</td><td>E</td></tr>
  </table>`,'table.xhtml');
  assert.equal(doc[0].sections[0].text,'A\tB\t\n\tLeft\tRight\nC\tD\tE');
});

test('Không ghép liều của hai chuyên luận cùng cấp khi có đoạn mở đầu',()=>{
  const doc=parseText('<h1>Alpha</h1><h2>Dosing</h2><p>aaa</p><h1>Beta</h1><p>important warning</p><h2>Dosing</h2><p>bbb</p>','a.html');
  assert.deepEqual(doc.map(r=>r.name),['Alpha','Beta']);
  assert.deepEqual(doc[0].sections,[{title:'Dosing',text:'aaa'}]);
  assert.deepEqual(doc[1].sections.map(s=>s.text),['important warning','bbb']);
});
