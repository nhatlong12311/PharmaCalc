import test from 'node:test';
import assert from 'node:assert/strict';
import {dosePrinciples} from '../src/icu/dose-principles.js';
import {tdmPrinciples} from '../src/icu/tdm-principles.js';
import {sourcesFor} from '../src/icu/guide-sources.js';
import special from '../src/special/book.json' with {type:'json'};
import hepatic from '../src/hepatic/v9/book.json' with {type:'json'};
import library from '../src/icu7/books.json' with {type:'json'};

test('Sổ tay · đủ 17 tình huống, 6 bài về gan và 3 bài chung',()=>{
  const situations=['crrt','ihd','tpe','adsorption','ecmo','arc','weight','albumin',
    'burns','shock','temperature','frailty','pregnancy','cardiac','transplant','neuro','hematology'];
  const ids=dosePrinciples.map(x=>x.id);
  assert.equal(new Set(dosePrinciples.map(x=>x.group)).size,5);
  assert.equal(ids.length,26);
  assert.equal(ids.filter(x=>x.startsWith('hepatic')).length,6);
  for(const key of ['common','renal','combined'])assert.ok(ids.includes(key));
  for(const [i,id] of situations.entries()){
    const item=dosePrinciples.find(x=>x.id===id);
    assert.ok(item.refs.includes((i+4)+'.1'),id);
  }
  for(const article of dosePrinciples){
    assert.ok(article.sections.length>=7,article.id);
    assert.ok(article.group&&article.refs.length>=2,article.id);
  }
});

test('Sổ tay · nội dung và bảng hiển thị đúng sách, không trộn mã Python',()=>{
  const originals={ICU:special,Gan:hepatic,TDM:library[1]};
  for(const item of [...dosePrinciples,...tdmPrinciples]){
    const refs=sourcesFor(item);
    assert.ok(refs.length>0,item.id);
    assert.equal(new Set(refs.map(x=>x.name+x.key)).size,refs.length,item.id);
    for(const {name,key,title,blocks} of refs){
      const original=originals[name];
      const s=original.sections.find(x=>x.key===key);
      assert.equal(s.title,title);
      assert.ok(blocks.length,item.id);
      const text=s.blocks.filter(b=>b.kind!=='code');
      assert.equal(blocks.length,text.length);
      blocks.forEach((b,index)=>{
        const source=text[index];
        if(b.rows){
          assert.equal(b.rows,source.rows??original.tables[source.table]);
          assert.ok(b.rows.length>1&&b.rows.every(r=>r.length===b.rows[0].length));
        }else{
          assert.equal(b,source);
          assert.ok(b.text||b.case||b.label||b.source);
        }
      });
    }
  }
});

test('Sổ tay · giữ ngoại lệ lọc, giới hạn Child-Pugh và đích đã đối chiếu',()=>{
  const notes=id=>dosePrinciples.find(x=>x.id===id).sections.flat().join(' ');
  assert.match(notes('crrt'),/31,5 mL\/phút.*25,4 mL\/phút/);
  assert.match(notes('hepatic'),/Không dùng công thức phần trăm theo Child-Pugh/);
  assert.match(notes('burns'),/24–48 giờ.*sau 48 giờ/);
  const digoxin=sourcesFor(tdmPrinciples.find(x=>x.id==='tdm-digoxin'));
  assert.deepEqual(digoxin.map(x=>[x.name,x.key]),[['ICU','21'],['ICU','15.3'],['ICU','17.3'],['TDM','A3']]);
  assert.match(digoxin.at(-1).correction.conclusion,/dưới 0,9/);
  assert.ok(digoxin[0].blocks[0].rows.some(r=>r[0].includes('digoxin')&&r.at(-1).includes('dưới 0,9')));
  const crrt=sourcesFor(dosePrinciples.find(x=>x.id==='crrt'));
  assert.ok(crrt.every(x=>x.scope.includes('ngoài nhãn')));
  const cefepim=sourcesFor(tdmPrinciples.find(x=>x.id==='tdm-cefepim'));
  assert.match(cefepim.find(x=>x.key==='A8').correction.conclusion,/20–35 mg\/L/);
});
