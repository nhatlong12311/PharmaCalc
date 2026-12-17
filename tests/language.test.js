import test from 'node:test';
import assert from 'node:assert/strict';
import {language,locale,selectLanguage,presetValues} from '../src/i18n/locale.js';
import {jsx,jsxs} from '../src/i18n/jsx-runtime.js';
import {t,english} from '../src/i18n/translate.js';
import {demo} from '../src/drugs/demo.js';
import {exportBook,indexBook,readBook,search} from '../src/drugs/catalog.js';
import {translateOcr,translationCoverage} from '../src/drugs/ocr-translation.js';
import {importBook} from '../src/drugs/import.js';
import {searchGroups} from '../src/icu/catalog.js';
import {calculate,example} from '../src/calculations.js';

test('VI / EN changes UI text and accessible labels without rewriting inputs, keys or raw text',context=>{
  const previous=language;
  context.after(()=>selectLanguage(previous));
  selectLanguage('vi');
  assert.equal(t('Tìm thuốc'),'Tìm thuốc');
  const exampleVi=example('crcl');
  const result=calculate('crcl',exampleVi);
  selectLanguage('en');
  assert.equal(locale(),'en-US');
  const onChange=()=>{};
  const input=jsx('input',{placeholder:'Tìm thuốc','aria-label':'Tìm thuốc',onChange,value:'Nam'});
  assert.equal(input.props['aria-label'],'Search drugs');
  assert.equal(input.props.placeholder,'Search drugs');
  assert.equal(input.props.value,'Nam');
  assert.equal(input.props.onChange,onChange);
  assert.equal(jsx('option',{value:'Nam',children:'Nam'}).props.value,'Nam');
  assert.equal(jsx('span',{translate:'no',children:'Nam'}).props.children,'Nam');
  const children=jsxs('div',{children:['Tra nhanh',input,37.5]}).props.children;
  assert.deepEqual(children,['Quick view',input,37.5]);
  assert.equal(jsx(()=>null,{children:'Nam'}).props.children,'Nam');
  assert.equal(presetValues(exampleVi).scr,'1.4');
  assert.equal(exampleVi.scr,'1,4');
  assert.deepEqual(calculate('crcl',presetValues(exampleVi)),result);
  selectLanguage('fr');
  assert.equal(locale(),'vi-VN');
  assert.equal(jsx('span',{children:'Nam'}).props.children,'Nam');
});

test('Every public drug summary has bilingual titles, groups and text',()=>{
  assert.equal(demo.length,8);
  for(const r of demo){
    for(const text of [r.group,...r.sections.flatMap(s=>[s.title,s.text])]){
      assert.notEqual(english(text),text);
      assert.doesNotMatch(english(text),/[ĐđƠơƯưĂăĨĩŨũẠ-ỹ]/u);
    }
  }
});

test('ICU tool search supports English and Vietnamese within the same session',()=>{
  for(const query of ['syringe pump','bom tiem dien']){
    assert.ok(searchGroups(query,undefined,english).some(g=>g.items.some(i=>i.id==='syringe-rate')));
  }
});

test('Drug search prefers the selected language for a shared term while allowing either language',()=>{
  const index=indexBook([{name:'Demo',group:'',aliases:[],sections:[
    {title:'Use',titleVi:'Chỉ định',text:'For MRSA',textVi:'Dùng cho MRSA'}]}]);
  assert.equal(search(index,'MRSA',true,null,true)[0].original,true);
  assert.equal(search(index,'MRSA',true)[0].original,false);
  assert.equal(search(index,'dung cho',true,null,true)[0].original,false);
  assert.equal(search(index,'use',true)[0].original,true);
});

test('A drug-only file can be imported, translated, and exported without adding page fields',async()=>{
  const doc={schema:'pharmadesk.drugs.v1',label:'Example',edition:'monographs',sourceLanguage:'en',
    records:[{name:'Sample',group:'',aliases:[],source:'Test',sections:[{title:'Use',text:'Example sentence.'}]}]};
  const file=new File([JSON.stringify(doc)],'book.json',{type:'application/json'});
  const original=await importBook(file,()=>{},new AbortController().signal);
  const {book}=await translateOcr(original,{translateBatch:async batch=>batch.map(()=> 'Câu ví dụ.')});
  assert.equal(book.edition,'monographs');
  assert.equal(book.records[0].sections[0].text,'Example sentence.');
  assert.equal(translationCoverage(book).sections.done,1);
  const data=exportBook(book);
  assert.equal('pages' in JSON.parse(data),false);
  assert.deepEqual(readBook(data).records,book.records);
  assert.throws(()=>readBook(JSON.stringify({...doc,pages:[]})),/chuyên luận/);
});
