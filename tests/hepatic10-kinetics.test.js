import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../src/hepatic/v9/book.json' with {type:'json'};
import {kinetics} from '../src/hepatic/v9/kinetics.js';

const ids=new Set();
const idOf=name=>name.toLowerCase().replaceAll(' ','-');
const fact=(id,label)=>kinetics(id).facts.find(f=>f.label===label);
const value=(id,label)=>fact(id,label)?.value;
for(const table of book.tables.slice(11,19))
  for(const [names] of table.slice(1))for(const name of names.split(', '))ids.add(idOf(name));

test('Suy gan · mỗi thông số của 103 mục đều truy được đến văn bản nguồn',()=>{
  assert.equal(ids.size,103);
  for(let table=11;table<=18;table++){
    book.tables[table].forEach(([names],row)=>{
      if(row===0)return;
      for(const name of names.split(', ')){
        const {refs}=kinetics(idOf(name));
        assert.ok(refs.some(r=>r.table===table&&r.row===row),name);
      }
    });
  }
  for(const id of ids){
    const {facts,refs}=kinetics(id);
    assert.ok(facts.length>0,id);
    assert.equal(facts.length,new Set(facts.map(f=>f.label)).size,id);
    for(const {value,source} of facts){
      const section=book.sections.find(s=>s.key===source);
      assert.ok(refs.some(({table,row})=>section.blocks.some(b=>b.table===table)&&
        book.tables[table][row].some(cell=>cell.includes(value))),id+' '+value);
    }
  }
  assert.deepEqual(kinetics('khong-xac-dinh'),{refs:[],fe:null,f0:null,extraction:null,facts:[]});
});

test('Suy gan · ưu tiên E theo máu ở bảng A và phân biệt trần giả định ở bảng B',()=>{
  for(const [name,bp,cl,plasma,blood,group] of book.tables[17].slice(1)){
    const id=idOf(name);
    for(const [label,text] of [['Nhóm E',group],['E máu',blood],['E huyết tương',plasma],['B:P',bp],['Thanh thải',cl]]){
      assert.deepEqual(fact(id,label),{label,value:text,source:'12.8'});
    }
    assert.equal(fact(id,'E'),undefined);
  }
  for(const [name,plasma,ceiling] of book.tables[18].slice(1)){
    const id=idOf(name);
    assert.equal(value(id,'E huyết tương'),plasma);
    assert.equal(value(id,'Trần E giả định'),ceiling);
    assert.equal(fact(id,'E máu'),undefined);
    assert.equal(fact(id,'B:P'),undefined);
  }
  assert.equal(kinetics('amiodaron').extraction,'low');
  assert.equal(kinetics('haloperidol').extraction,'mid');
  assert.equal(kinetics('ketamin').extraction,'high');
  assert.equal(kinetics('clindamycin').extraction,'low');
  assert.equal(kinetics('promethazin').extraction,'high');
  for(const id of ['sufentanil','carvedilol','lidocain','diphenhydramin','spironolacton',
    'digoxin','ciprofloxacin','rifampicin','isoniazid','hydroxyzin'])
    assert.equal(kinetics(id).extraction,null,id);
});

test('Suy gan · fe đúng thuốc mẹ, không dùng phần chuyển hóa hay số trong cột thanh thải',()=>{
  const exact={sufentanil:0.02,tramadol:0.30,tigecyclin:0.22,ciclosporin:0.001,sirolimus:0.022,
    pantoprazol:0,torsemid:0.21,spironolacton:0,glimepirid:0};
  for(const id of ids)assert.equal(kinetics(id).fe,exact[id]??null,id);
  assert.match(value('lorazepam','fe'),/glucuronid/);
  assert.match(value('clindamycin','fe'),/4,5% thuốc mẹ/);
  assert.match(value('theophylin','fe'),/Khoảng 10%/);
  assert.equal(value('warfarin','fe'),'Khoảng 0');
  assert.equal(value('omeprazol','fe'),'Không đáng kể');
});

test('Suy gan · chỉ lấy F0 đường uống ban đầu có một giá trị rõ ràng',()=>{
  const exact={hydromorphon:0.24,propranolol:0.27,verapamil:0.22,sildenafil:0.41,nifedipin:0.51,
    erythromycin:0.335,moxifloxacin:0.86,lamotrigin:0.98,apixaban:0.50,pantoprazol:0.77,
    rosuvastatin:0.20,glimepirid:1,gliclazid:0.97};
  for(const id of ids)assert.equal(kinetics(id).f0,exact[id]??null,id);
  assert.equal(value('propranolol','F0'),'F 27%');
  assert.equal(value('omeprazol','F0'),'F 30–40%');
  assert.equal(value('promethazin','F0'),'F khoảng 25%');
  assert.match(value('hydralazin','F0'),/9,5%.*31%/);
  assert.match(value('tramadol','F0'),/liều đơn.*liều lặp lại/);
  assert.equal(value('labetalol','F0'),'F 25%');
  assert.equal(fact('pethidin','F0'),undefined);
});

test('Suy gan · tách các thuốc trong một hàng, không gán nhầm thông số',()=>{
  assert.equal(kinetics('hydrocortison').extraction,'low');
  assert.equal(kinetics('methylprednisolon').extraction,null);
  for(const id of ['prednisolon','methylprednisolon','hydrocortison','dexamethason']){
    assert.ok(value(id,'E').toLowerCase().startsWith(id));
    assert.ok(value(id,'Gắn protein').toLowerCase().startsWith(id));
    assert.equal(value(id,'fe'),id==='dexamethason'?'Dexamethason 8–9%':undefined);
  }
  assert.equal(value('micafungin','fe'),'Dưới 1% (micafungin)');
  for(const id of ['caspofungin','anidulafungin','simvastatin'])assert.equal(fact(id,'fe'),undefined);
  assert.equal(value('atorvastatin','fe'),'Dưới 2% (atorvastatin)');
  assert.equal(kinetics('mycophenolat').facts.length,0);
  assert.equal(value('acid-mycophenolic','Gắn protein'),'97–99%');
});
