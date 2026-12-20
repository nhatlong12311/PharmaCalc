import test from 'node:test';
import assert from 'node:assert/strict';
import {highlightParts,matchesHeading} from '../src/icu/ibcc/highlight.js';
import {findInChapter} from '../src/icu/ibcc/library.js';

function hits(text,query){
  const parts=highlightParts(text,query);
  assert.equal(parts.map(part=>part.text).join(''),text);
  parts.forEach(({text,hit},i)=>{
    assert.ok(text.length);
    assert.equal(typeof hit,'boolean');
    if(i)assert.notEqual(hit,parts[i-1].hit);
  });
  return parts.filter(p=>p.hit).map(p=>p.text);
}

test('IBCC · tô từ tiếng Việt mà không đổi dấu, chỉ số hoặc khoảng trắng',()=>{
  const glucose='Đường'.normalize('NFD');
  assert.deepEqual(hits('🩺 '+glucose+'  huyết,\tSpO₂\n(ČO₂) — Na⁺','duong huYet SPO2 co2 na'),
    [glucose,'huyết','SpO₂','ČO₂','Na']);
  assert.deepEqual(hits('Kiểm tra O₂, FiO₂ và PO₂','o2'),['O₂']);
  assert.deepEqual(hits('ĐÁNH GIÁ đánh giá','đánh'),['ĐÁNH','đánh']);
  assert.deepEqual(hits('oﬃce ½','offic 1 2'),['oﬃc','½']);
});

test('IBCC · từ viết tắt, số và ký hiệu gõ vào được xử lý như tìm trong chương',()=>{
  const text='PEEP — (PE) PE/AKI, K⁺ 12 mg, vancomycin.';
  assert.deepEqual(hits(text,'pe k 2 mg vanco'),['PE','PE','K','mg','vanco']);
  assert.deepEqual(hits(text,'[(PE)?]+.*|K'),['PE','PE','K']);
  assert.deepEqual(hits(text,'...'),[]);
  assert.deepEqual(hits('','x'),[]);
  assert.deepEqual(hits(text,'xyzq'),[]);
});

test('IBCC · gộp các khoảng tô trùng, chồng lấn hoặc liền nhau',()=>{
  assert.deepEqual(hits('vancomycin vancomycin','vanco vanco comycin'),['vancomycin','vancomycin']);
  assert.deepEqual(hits('aaaaaa','aaaa'),['aaaaaa']);
  assert.deepEqual(hits('ABCD1234 / 1234','abcd 1234'),['ABCD1234','1234']);
});

test('IBCC · tiêu đề khớp mọi từ theo cùng quy tắc tìm trong chương',()=>{
  const title='Đánh giá SpO₂ / ARDS (PE) và tăng kali',en='Oxygen saturation';
  const section={title,en,rows:[]};
  for(const query of ['danh gia','ĐÁNH KALI','ARDS SpO2','oxyg pe','AR','k','02','PEEP','pe danH','gia + spo2','insulin kali']){
    const matched=findInChapter([section],query).length>0;
    assert.equal(matchesHeading(title+' '+en,query),matched,query);
  }
  assert.equal(matchesHeading(title,'   '),true);
  assert.equal(matchesHeading(title,'() + *'),true);
});
