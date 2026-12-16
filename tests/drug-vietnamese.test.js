import assert from 'node:assert/strict';
import test from 'node:test';
import {heading, headingIndex, sourceLabel} from '../src/drugs/titles.js';
import {indexBook,search,readBook,exportBook,indexPassage,matchPassage,contentSize} from '../src/drugs/catalog.js';
import {importBook} from '../src/drugs/import.js';

function fixture(){
  return {schema:'pharmadesk.drugs.v1',sourceLanguage:'en-US',label:'Ví dụ',warnings:[],
    records:[{name:'Example (Otic)',nameVi:'Example (dùng cho tai)',group:'Example class',groupVi:'Nhóm thuốc mẫu',
      aliases:['OtherName'],source:'Tr. 8',range:[1,1],sections:[{title:'Dosing',text:'Example 1.25 mg\t≥ 2',at:1}]}],
    pages:[{number:1,printed:8,title:'Table of Contents',titleVi:'Mục lục',kind:'Giới thiệu',text:'Example 1.25 mg\t≥ 2'}]};
}

test('Hiển thị tiêu đề tiếng Việt một lần, giữ cả hai ngôn ngữ để tìm kiếm',()=>{
  for(const [title,label] of [['Use','Chỉ định và công dụng'],['Dosing','Liều dùng'],
    ['Dosing: Renal Impairment: Adult','Liều ở người lớn suy thận'],
    ['Dosing: Older adult: Kidney impairment','Liều ở người cao tuổi suy thận'],
    ['Administration: Neonatal','Cách dùng cho trẻ sơ sinh'],['Pharmacologic Category','Nhóm dược lý'],
    ['Brand Names (U.S.)','Biệt dược tại Mỹ'],['Warnings/Precautions','Cảnh báo và thận trọng']]){
    assert.equal(heading(title),label);
    assert.equal(headingIndex(title),label+'\n'+title);
  }
  for(const title of ['Liều dùng','Tương tác thuốc','Nội dung · Bảng 2','Tên riêng chưa biết']){
    assert.equal(heading(title),title);
    assert.equal(headingIndex(title),title);
  }
});
test('Tra cứu tên, đường dùng, nhóm và đề mục bằng tiếng Việt không dấu hoặc từ gốc',()=>{
  const index=indexBook(fixture().records);
  for(const text of ['dung cho tai','DÙNG CHO TAI','Example (Otic)','nhom thuoc mau','example class','othername']){
    assert.equal(search(index,text)[0].id,0);
  }
  for(const text of ['lieu dung','dosing','1.25 mg'])assert.equal(search(index,text,true)[0].section,0);
});
test('Đọc và xuất lại cả nhãn tiếng Việt lẫn dữ liệu nguồn, không đổi bảng, dấu và đơn vị',async()=>{
  const doc=fixture();
  const imported=await importBook(new File([JSON.stringify(doc)],'book.json'),()=>{},new AbortController().signal);
  assert.deepEqual(JSON.parse(exportBook(imported)),doc);
  assert.equal(sourceLabel(imported.sourceLanguage),'Nguồn tiếng Anh');
  assert.equal(sourceLabel('vi-VN'),'Nguồn tiếng Việt');
  assert.equal(sourceLabel('fr'),'');
  assert.equal(sourceLabel(undefined),'');
  delete doc.sourceLanguage;
  assert.equal(readBook(JSON.stringify(doc)).sourceLanguage,undefined);
});
test('Từ chối trường dịch và mã ngôn ngữ không hợp lệ, báo lỗi JSON bằng tiếng Việt',()=>{
  for(const mutate of [d=>d.sourceLanguage='bad!!',d=>d.sourceLanguage=null,
    d=>d.records[0].nameVi=42,d=>d.records[0].groupVi='x'.repeat(2049),d=>d.pages[0].titleVi=[]]){
    const doc=fixture();
    mutate(doc);
    assert.throws(()=>readBook(JSON.stringify(doc)));
  }
  assert.throws(()=>readBook('{'),/Không đọc được JSON/);
});

test('Giữ riêng bản dịch do thư viện cung cấp và từng ký tự OCR khi xuất, nhập lại',async()=>{
  const doc=fixture(),section=doc.records[0].sections[0],page=doc.pages[0];
  section.titleVi='Liều tham khảo';
  section.textVi='Ví dụ 1.25 mg\t≥ 2\nDòng\tCột';
  page.textVi='Nội dung trang mẫu\n'+section.textVi;
  const book=await importBook(new File([JSON.stringify(doc)],'song-ngu.json'),()=>{},new AbortController().signal);
  assert.deepEqual(JSON.parse(exportBook(book)),doc);
  assert.equal(contentSize(section),section.title.length+section.text.length+section.titleVi.length+section.textVi.length);
  const index=indexBook(book.records);
  assert.equal(search(index,'lieu tham khao').length,0);
  for(const [query,original,at] of [['lieu tham khao',false,undefined],['Dosing',true,undefined],
    ['vi du 1.25 mg',false,0],['DONG COT',false,section.textVi.indexOf('Dòng')],['Example 1.25 mg',true,0]]){
    const hit=search(index,query,true)[0];
    assert.equal(hit.section,0);
    assert.equal(hit.original,original);
    assert.equal(hit.at,at);
  }
  assert.equal(search(index,'≥ 2 vi du',true).length,0);
  const pageIndex=indexPassage(page);
  assert.deepEqual(matchPassage(pageIndex,'noi dung trang'),{original:false,at:0});
  assert.deepEqual(matchPassage(pageIndex,'example 1.25'),{original:true,at:0});
  assert.deepEqual(matchPassage(pageIndex,'table of contents'),{original:true});
  assert.deepEqual(matchPassage(pageIndex,'muc luc'),{original:false});
});

test('Chấp nhận bản dịch từng phần và tìm bản gốc khi chưa có bản dịch',()=>{
  const doc=fixture();
  doc.records[0].sections[0].titleVi='Liều tham khảo';
  doc.records[0].sections.push({title:'Drug Interactions',text:'Original',textVi:'Đối chiếu'});
  const copy=readBook(JSON.stringify(doc));
  const index=indexBook(copy.records);
  assert.equal(search(index,'example 1.25',true)[0].original,true);
  assert.equal(search(index,'doi chieu',true)[0].section,1);
  assert.equal(search(index,'tuong tac thuoc',true)[0].section,1);
  assert.equal(copy.records[0].sections[0].textVi,undefined);
  assert.equal(copy.pages[0].textVi,undefined);
  assert.deepEqual(JSON.parse(exportBook(copy)),doc);
});

test('Từ chối bản dịch trống, sai kiểu và vượt giới hạn, vẫn yêu cầu trường gốc',()=>{
  for(const [field,value] of [['titleVi',' '],['titleVi','x'.repeat(513)],['textVi',[]],
    ['textVi',''],['textVi',null],['textVi',42],['text',undefined],['title',undefined]]){
    const doc=fixture();
    Object.assign(doc.records[0].sections[0],{textVi:'Bản dịch',[field]:value});
    assert.throws(()=>readBook(JSON.stringify(doc)));
  }
  for(const value of [false,null,{},'  ','x'.repeat(2000001)]){
    const doc=fixture();
    doc.pages[0].textVi=value;
    assert.throws(()=>readBook(JSON.stringify(doc)));
  }
});
