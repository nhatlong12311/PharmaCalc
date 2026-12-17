import test from 'node:test';
import assert from 'node:assert/strict';
import {translateOcr,translationCoverage} from '../src/drugs/ocr-translation.js';
import {readBook,exportBook,indexBook,search} from '../src/drugs/catalog.js';

function fixture(text){
  return {label:'Ví dụ',sourceLanguage:'en-US',warnings:[],
    records:[{name:'Example (Systemic)',aliases:['Samplex'],group:'',range:[1,1],source:'Test',
      sections:[{at:1,title:'Dosing',text}]}],
    pages:[{number:1,printed:4,kind:'Bảng',table:true,title:'Table of Contents',text}]};
}
const run=(book,fn,extra)=>translateOcr(book,{translateBatch:async batch=>batch.map(fn),...extra});

test('OCR · dịch nội dung từng ô, giữ nguyên trang, tên, dấu so sánh, liều và dòng trống',async()=>{
  const text='Dose\tGive Example ≥2.5 mg/kg every 12 hours.\r\n\t\tOral\n\nAvoid alcohol.';
  const source=fixture(text),before=structuredClone(source);
  const calls=[];
  const {book,reviewCount}=await run(source,line=>{
    calls.push(line);
    if(line==='Avoid alcohol.')return 'Tránh uống rượu.';
    return line.replace('Give','Dùng').replace('every','mỗi');
  });
  assert.deepEqual(source,before);
  assert.equal(reviewCount,0);
  assert.equal(calls.length,2); // The same passage occurs twice.
  assert.equal(book.pages[0].textVi,'Liều dùng\tDùng Example ≥2.5 mg/kg mỗi 12 giờ.\r\n\t\tĐường uống\n\nTránh uống rượu.');
  assert.equal(book.pages[0].textVi,book.records[0].sections[0].textVi);
  assert.equal(book.pages[0].titleVi,'Mục lục');
  assert.deepEqual(readBook(exportBook(book)),book);
  assert.equal(search(indexBook(book.records),'tranh uong ruou',true)[0].original,false);
  assert.equal(search(indexBook(book.records),'avoid alcohol',true)[0].original,true);
});

test('OCR · không nhận bản dịch mất liều, đổi ký hiệu, thêm số, đảo thứ tự, sai phủ định hoặc đổi ô',async()=>{
  for(const bad of ['Không dùng Q601 mỗi Q602.','Dùng Q601.','Dùng Q602 mỗi Q601.',
      'Dùng Q601/Q602.','Dùng Q601 – Q602.','Dùng Q601Q602.',
      'Dùng Q601, Q601 mỗi Q602.','Dùng Q601 mỗi Q602, 10 mg.','Dùng Q601\tQ602.',
      'Dùng Q601\nQ602.','Dùng Q601 mỗi ≤Q602.','Dùng Q601 mg mỗi Q602.','Dùng −Q601 mỗi Q602.','']){
    const text='Give 5 mg every 8 hours.';
    const {book,reviewCount}=await run(fixture(text),()=>bad);
    assert.equal(reviewCount,2,bad);
    assert.equal(book.pages[0].textVi,undefined,bad);
    assert.equal(book.records[0].sections[0].text,text);
  }
  const double=await run(fixture('Do not use if not indicated.'),()=> 'Không dùng nếu có chỉ định.');
  assert.equal(double.book.pages[0].textVi,undefined);
  const {book}=await run(fixture('Do not give Samplex.'),()=> 'Dùng Q601.');
  assert.equal(book.pages[0].textVi,undefined);
});

test('OCR · cảnh báo cho phần giữ nguyên, không đè bản dịch đã có hay coi chữ số là bản dịch',async()=>{
  const source=fixture('Renal impairment\tGive 5 mL.');
  source.records[0].sections[0].textVi='Bản đã hiệu đính.';
  source.records[0].sections[0].titleVi='Liều riêng';
  source.records[0].sections.push({title:'Dosing',text:'5 mg\t≥10 mL/min'},{title:'Use',text:' '});
  const log=[];
  const {book,reviewCount}=await run(source,()=> 'Dùng 50 mL.',{onReview:x=>log.push(x)});
  assert.equal(reviewCount,1);
  assert.equal(log[0].path,'pages.0.text');
  assert.match(book.warnings[0],/chưa được thẩm định/);
  assert.equal(book.pages[0].textVi,'Suy thận\t[Gốc] Give 5 mL.');
  assert.equal(book.records[0].sections[0].titleVi,'Liều riêng');
  assert.equal(book.records[0].sections[0].textVi,'Bản đã hiệu đính.');
  assert.deepEqual(translationCoverage(book),{sections:{done:1,total:2},pages:{done:1,total:1}});
});

test('OCR · tạm dừng ở khối hoàn tất, tiếp tục khi mở lại và không nhân đôi cảnh báo',async()=>{
  const source=fixture('Take with food.');
  source.records[0].sections=Array.from({length:180},()=>({title:'Use',text:'Take with food.'}));
  const controller=new AbortController();
  const partial=await run(source,()=>assert.fail(),{signal:controller.signal,onProgress:({done})=>{
    if(done)controller.abort();
  }});
  assert.equal(partial.stopped,true);
  assert.equal(translationCoverage(partial.book).sections.done,64);
  assert.equal(source.records[0].sections[0].textVi,undefined);
  const {book,stopped}=await run(readBook(exportBook(partial.book)),()=>assert.fail());
  assert.equal(stopped,false);
  assert.equal(book.warnings.length,1);
  assert.deepEqual(translationCoverage(book),{sections:{done:180,total:180},pages:{done:1,total:1}});
});

test('OCR · từ chối nguồn sai ngôn ngữ, thiếu trang hoặc sai số phản hồi',async()=>{
  const source=fixture('Some medical sentence.');
  await assert.rejects(run({...source,sourceLanguage:'fr'},s=>s),/tiếng Anh/);
  await assert.rejects(run({...source,pages:undefined},s=>s),/trang/);
  await assert.rejects(translateOcr(source,{translateBatch:async()=>[]}),/Số đoạn/);
  assert.equal(source.pages[0].textVi,undefined);
});

test('OCR · giữ nguyên biệt dược, phiên âm và câu quá dài, kiểm tra cả phủ định viết hoa',async()=>{
  const text='DO NOT use this medicine.';
  const source=fixture(text);
  source.records[0].sections.push(
    {title:'Brand Names: US',text:'An Example Brand'},
    {title:'Name and pronunciation',text:'Sample (sam pull)'},
    {title:'Use',text:'Avoid use with '+'other substances '.repeat(50)+'during pregnancy.'});
  const {book,reviewCount}=await run(source,line=>{
    assert.match(line,/NOT use this medicine/);
    return line.replace('NOT use this medicine','dùng thuốc này');
  });
  assert.equal(reviewCount,3);
  assert.ok(book.records[0].sections.every(s=>s.textVi===undefined));
  assert.equal(book.records[0].sections[2].titleVi,'Tên và cách phát âm');
  assert.equal(book.pages[0].textVi,undefined);
});

test('OCR · khóa dấu thập phân trước chữ số đầu và từ chối dấu thập phân do bộ dịch tự thêm',async()=>{
  for(const quantity of ['.5 mg',',5 mg','≤.5 mg','−.5 mg','0.05 mg']){
    const {book}=await run(fixture('Give '+quantity+' daily.'),line=>{
      assert.equal(line,'Give Q601 daily.');
      return 'Dùng Q601 mỗi ngày.';
    });
    assert.equal(book.pages[0].textVi,'Dùng '+quantity+' mỗi ngày.');
  }
  for(const sign of ['.',',']){
    const wrong=await run(fixture('Give 5 mg daily.'),()=> 'Dùng '+sign+'Q601 mỗi ngày.');
    assert.equal(wrong.book.pages[0].textVi,undefined);
  }
});
