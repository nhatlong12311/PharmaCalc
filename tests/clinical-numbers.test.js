import test from 'node:test';
import assert from 'node:assert/strict';
import {clinicalDecimals,clinicalInputText,language,selectLanguage} from '../src/i18n/locale.js';
import {t} from '../src/i18n/translate.js';
import {calculate} from '../src/calculations.js';

test('Copying a validated SCr preserves all digits and uses the active decimal mark',context=>{
  const previous=language;
  context.after(()=>selectLanguage(previous));
  const p=Object.freeze({age:'70',weight:'70',weightType:'real',sex:'M',unit:'mg/dL',scr:'1,063'});
  selectLanguage('vi');
  const result=calculate('crcl',p);
  assert.equal(clinicalInputText('1.0630'),'1,0630');
  selectLanguage('en');
  assert.equal(clinicalInputText(p.scr),'1.063');
  assert.equal(clinicalInputText(' ,70 '),'0.70');
  assert.equal(clinicalInputText('70.'),'70');
  assert.equal(clinicalInputText('1,0000000000000001'),'1.0000000000000001');
  assert.deepEqual(calculate('crcl',p),result);
  assert.equal(p.scr,'1,063');
});

test('Stored clinical summaries follow language changes without rounding or changing bounds',context=>{
  const previous=language;
  context.after(()=>selectLanguage(previous));
  const display=s=>clinicalDecimals(t(s));
  const reading='CrCl · <49,99 mL/phút';
  const samples='C₁ 12.50 · C₂ 0.053 mg/L';
  selectLanguage('en');
  assert.equal(display(reading),'CrCl · <49.99 mL/min');
  assert.equal(display('Na⁺ hiệu chỉnh (hệ số 2,4) · 140 mmol/L'),'Corrected Na⁺ (factor 2.4) · 140 mmol/L');
  selectLanguage('vi');
  assert.equal(display(reading),reading);
  assert.equal(display(samples),'C₁ 12,50 · C₂ 0,053 mg/L');
  assert.equal(display('155.2–310.4 mg CBA/ngày'),'155,2–310,4 mg CBA/ngày');
  selectLanguage('en');
  assert.equal(display(samples),samples);
});
