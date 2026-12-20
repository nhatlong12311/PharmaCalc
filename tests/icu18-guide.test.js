import test from 'node:test';
import assert from 'node:assert/strict';
import {routeFor} from '../src/navigation.js';
import {tdmPrinciples} from '../src/icu/tdm-principles.js';
import {sourcesFor} from '../src/icu/guide-sources.js';
import {guideMeropenem} from '../src/icu/clearance-example.js';
import {intermittentTdm} from '../src/icu/vanco-tdm.js';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate} from '../src/icu/core.js';

test('Sổ tay · hai địa chỉ chỉ mở bài, không nhận tham số lâm sàng',()=>{
  assert.deepEqual(routeFor('#icu/so-tay/tdm'),{page:'icu',guide:{tdm:true}});
  assert.deepEqual(routeFor('#icu/so-tay/crrt'),{page:'icu',guide:{open:'crrt'}});
  assert.deepEqual(routeFor('#icu/so-tay/tdm/123'),{page:'icu'});
  assert.equal(routeFor('#icu/crrt').tool.id,'crrt');
});

test('TDM · từng bài có ca riêng, giờ lấy mẫu, phân tích số, quyết định, theo dõi và nguồn',()=>{
  assert.equal(new Set(tdmPrinciples.map(t=>t.example.title)).size,39);
  for(const {id,example} of tdmPrinciples){
    assert.match(example.sample,/\b\d\d:\d\d\b/,id);
    assert.match(example.read,/\d/,id);
    for(const key of ['sample','read','adjust','repeat'])assert.ok(example[key].length>45,id+' '+key);
    assert.match(example.ref,/ICU|TDM|Gan/,id);
    assert.ok(sourcesFor({id}).length);
  }
  const one=id=>tdmPrinciples.find(t=>t.id==='tdm-'+id).example;
  const v=intermittentTdm({dose:1000,interval:12,infusion:2,t1:3,t2:12,c1:35,c2:18,aucTarget:500});
  assert.ok(one('vancomycin').read.includes(v.auc.toLocaleString('vi-VN',{maximumFractionDigits:1})));
  assert.ok(one('vancomycin').adjust.includes(Math.round(v.nextDaily).toLocaleString('vi-VN')));
  assert.match(one('beta-lactam').adjust,/2,4 × 1,25 = 3 g/);
  assert.match(one('digoxin').read,/dưới 0,9 ng/);
  assert.match(one('phenytoin').read,/tự do đo trực tiếp 1,6 mg/);
  assert.match(one('tacrolimus').adjust,/Không áp nối tiếp/);
});

test('CRRT §4.2 · giờ máy chỉ nhân phần lọc, phần thận cộng một lần',()=>{
  for(const [h,k,total] of [[24,false,76.25],[18,false,69.6875],[24,true,89.25],[18,true,82.6875]]){
    const m=guideMeropenem(h,k);
    assert.equal(m.onFilter,26.25);
    assert.equal(m.membrane,26.25*h/24);
    assert.equal(m.residual,k?13:0);
    assert.equal(m.total,total);
    assert.equal(m.share,m.membrane/total);
    assert.equal(m.litres,total*0.06);
    assert.equal(m.dose24,null);
  }
  assert.equal((guideMeropenem(24,false).litres*8*24).toFixed(1),'878.4');
});

test('CRRT · phép cộng trong kết quả khớp các đường thải, kể cả Matzke và khi ngừng',()=>{
  const run=p=>evaluate(crrt,p).clearance;
  const row=(s,label)=>s.find(r=>r[0]===label);
  for(const p of [crrt.example,crrtExample('meropenem'),{...crrtExample('meropenem'),renal:'drug',residual:9,hours:18}]){
    const s=run(p);
    const [,terms,total]=row(s,'CL toàn phần');
    assert.deepEqual(terms,[p.outside,'+',row(s,'CL thận tồn dư')[2],'+',row(s,'CL quả lọc trung bình')[2]]);
    assert.equal(terms[0]+terms[2]+terms[4],total);
  }
  assert.equal(run(crrtExample('daptomycin')),undefined);
  const v=(vStage,stopSource)=>run(crrtExample('vanco',{vMode:'ci',vStage,stopSource}));
  const startup=v('initial');
  assert.deepEqual(row(startup,'CL toàn phần')[1],[row(startup,'CL ngoài quả lọc (Matzke)')[2],'+',row(startup,'CL quả lọc trung bình')[2]]);
  assert.equal(row(v('stop','measured'),'CL toàn phần')[1][1],'−');
  assert.equal(v('tdm'),undefined);
});
