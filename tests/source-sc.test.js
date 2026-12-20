import test from 'node:test';
import assert from 'node:assert/strict';
import {language,selectLanguage} from '../src/i18n/locale.js';
import {crrtDrugs} from '../src/icu/crrt-drugs.js';
import crrt,{meropenemExample,suggestedValues,updateCrrtInputs as change} from '../src/icu/crrt-form.js';
import {evaluate} from '../src/icu/core.js';

function enter(drug,modality='cvvh'){
  return change(change({},{drug}),{goal:'filter',modality});
}
test('CRRT §4 · chỉ tự điền SC có giá trị điểm ở mô hình đúng thuốc',()=>{
  const table={meropenem:'0,9',piperacillin:'0,8',cefepime:'0,86',ceftolozane:'0,94',
    vancomycin:'0,7',ciprofloxacin:'0,76',levetiracetam:'0,89',linezolid:'0,8',daptomycin:'0,13',lacosamide:'0,80',ceftriaxone:'0,69'};
  const sa={cefepime:'0,78',vancomycin:'0,66',levofloxacin:'0,76',levetiracetam:'0,9'};
  assert.equal(change({},{drug:'vanco'}).sc,table.vancomycin);
  for(const drug of [...Object.keys(crrtDrugs),'model','custom','circuit']){
    for(const modality of ['cvvh','cvvhdf']){
      const p=enter(drug,modality);
      assert.equal(p.sc,table[drug],drug);
      assert.equal(!!p.tableSc,!!table[drug],drug);
      if(table[drug])assert.equal(crrtDrugs[drug].pk.sc.split(' ')[0],p.sc);
      assert.equal(p.sa,modality==='cvvhdf'?sa[drug]:undefined,drug);
      for(const k of ['daily','css','circuitSc','normal','fe','outside','renalNormal'])
        assert.equal(p[k],undefined,drug+' '+k);
    }
    assert.equal(enter(drug,'cvvhd').sc,undefined,drug);
  }
});
test('CRRT §4 · tôn trọng nhập tay, kể cả 0 và xóa, không mang hệ số sang thuốc khác',()=>{
  const p=enter('cefepime');
  for(const sc of ['0','0.8','0,790','']){
    const manual=change(p,{sc});
    assert.equal(manual.tableSc,undefined);
    assert.equal(change(manual,{hours:20}).sc,sc);
    assert.equal(change(manual,{modality:'cvvhdf'}).sc,sc);
    const other=change(manual,{drug:'meropenem'});
    assert.equal(other.sc,'0,9');
    assert.equal(change(other,{modality:'cvvh'}).sc,'0,9');
  }
  const indirect=change(p,{scSource:'binding'});
  assert.equal(indirect.sc,undefined);
  assert.equal(indirect.tableSc,undefined);
  assert.equal(change(indirect,{scSource:'input'}).sc,'0,86');
  const diffusion=change(p,{modality:'cvvhd'});
  assert.equal(diffusion.sc,undefined);
  assert.equal(change(diffusion,{saSource:'sc'}).sc,'0,86');
  assert.equal(change(change(diffusion,{saSource:'sc'}),{saSource:'input'}).sc,undefined);
});
test('CRRT §7 · hệ số ví dụ không gán ngầm lúc tính, SA ví dụ hết hiệu lực khi SC hay Qd đổi',()=>{
  const sample={...meropenemExample};
  delete sample.sc;
  assert.throws(()=>evaluate(crrt,sample),/sàng SC/);
  const p=change(sample,{});
  assert.equal(p.sc,'0,9');
  const r=evaluate(crrt,p);
  assert.equal(r.rows[0][1].toFixed(2),'1126.34');
  assert.equal(r.rows[1][1].toFixed(2),'97.77');
  assert.equal(evaluate(crrt,change(p,{css:'16'})).rows[0][1].toFixed(2),'2252.68');
  assert.equal(change(p,{dialysate:2000}).sa,'0,9');
  assert.equal(change(p,{modality:'cvvhd'}).sa,'0,9');
  for(const diff of [{dialysate:2001},{dialysate:'2.100'},{sc:'0,81'},{scSource:'binding'},{modality:'cvvh'}]){
    const next=change(p,diff);
    assert.equal(next.sa,undefined);
    assert.equal(next.exampleSa,undefined);
  }
  const high=change(p,{dialysate:2001});
  assert.equal(suggestedValues(high).sa,undefined);
  assert.throws(()=>evaluate(crrt,high),/bão hòa SA/);
  const measured=change(p,{sa:'0,85'});
  assert.equal(change(measured,{sc:'0,81'}).sa,'0,85');
  assert.equal(change(measured,{dialysate:2001}).sa,'0,85');
});
test('SC · đặt dấu thập phân cho giá trị tự điền theo ngôn ngữ, giữ nguyên số nhập',context=>{
  const original=language;
  context.after(()=>selectLanguage(original));
  selectLanguage('en');
  const p=enter('vancomycin');
  assert.equal(p.sc,'0.7');
  selectLanguage('vi');
  assert.equal(change(p,{sc:'0.750'}).sc,'0.750');
});
