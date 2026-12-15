import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCrrt } from '../src/icu/crrt.js';

// Input values for the §8.3 example. Reference CrCl and daily amount here
// are test inputs only, not defaults in the model.
const sample = Object.freeze({
  daily:3000, normal:200, outside:50, sc:0.9, hours:24, weight:80,
  flowMode:'parts', dialysate:1000, replacement:1000, net:100, dilution:'post',
  renal:'collection', volume:900, duration:24, ucr:40, scr:1.6, fe:0.7, normalCrcl:120
});
const pre = {dilution:'pre', blood:200, hct:30, preFlow:1000};
const calculate = overrides => estimateCrrt({...sample, ...overrides});
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual+' ≠ '+expected);

test('CRRT · mẫu §8.3 tính CrCl, CL tồn dư và tổng liều không làm tròn giữa chừng', () => {
  const r = estimateCrrt(sample);
  assert.equal(r.flow,2100);
  assert.equal(r.meanFlow,2100);
  assert.equal(r.intensity,26.25);
  assert.equal(r.factor,1);
  assert.equal(r.sc,0.9);
  assert.equal(r.downtime,0);
  close(r.crcl,15.625);
  close(r.residual,18.229166666666668);
  close(r.onFilter,31.5);
  close(r.membrane,31.5);
  close(r.total,99.72916666666667);
  close(r.ratio,0.49864583333333335);
  close(r.dose24,1495.9375);
  assert.ok(r.warnings.some(s=>s.includes('suy diễn')));
  const known = calculate({renal:'known',crcl:15.625,flowMode:'direct',effluent:2100});
  assert.deepEqual(known,r);
});

test('CRRT · quy đổi lưu lượng tiền pha loãng, chỉ hiệu chỉnh thời gian trên CL quả lọc', () => {
  const r = calculate({...pre,hours:18,sc:0.8});
  close(r.factor,8400/9400);
  close(r.onFilter,25.02127659574468);
  close(r.membrane,18.76595744680851);
  close(r.residual,18.229166666666668);
  close(r.total,86.99512411347518);
  close(r.dose24,1304.9268617021277);
  assert.equal(r.meanFlow,1575);
  assert.equal(r.intensity,19.6875);
  assert.equal(r.downtime,6);
  assert.ok(r.warnings.some(s=>s.includes('4–6')));
});

test('CRRT · vô niệu không cần fe, cân nặng hoặc nồng độ creatinin', () => {
  const r = estimateCrrt({daily:2400,normal:120,outside:30,sc:1,hours:12,
    renal:'anuria',flowMode:'direct',effluent:1800,dilution:'post'});
  assert.equal(r.intensity,null);
  assert.equal(r.crcl,0);
  assert.equal(r.residual,0);
  assert.equal(r.membrane,15);
  assert.equal(r.total,45);
  assert.equal(r.dose24,900);
  assert.equal(calculate({renal:'anuria',sc:0}).dose24,750);
  assert.equal(calculate({fe:0}).residual,0);
  assert.ok(calculate({duration:4}).warnings.some(s=>s.includes('Mẫu nước tiểu')));
  const high = calculate({renal:'known',crcl:120});
  assert.ok(high.dose24>sample.daily);
  assert.ok(high.warnings.some(s=>s.includes('vượt liều')));
});

test('CRRT · chặn dữ liệu mâu thuẫn, thiếu đầu vào, số không hữu hạn và liều bằng 0', () => {
  const invalid = [
    {flowMode:'other'}, {dilution:'other'}, {renal:'other'}, {hours:0}, {hours:25},
    {daily:0}, {normal:0}, {outside:-2}, {weight:0}, {weight:NaN}, {sc:-0.1}, {sc:1.1},
    {fe:70}, {normalCrcl:undefined}, {normalCrcl:0}, {renal:'known',crcl:-1}, {renal:'known'},
    {volume:0}, {duration:1}, {ucr:0}, {scr:0}, {dialysate:-1}, {net:NaN},
    {replacement:0,dialysate:0,net:0}, {flowMode:'direct',effluent:0},
    {...pre,hct:100}, {...pre,hct:0}, {...pre,blood:0}, {...pre,preFlow:0},
    {...pre,preFlow:1001}, {...pre,flowMode:'direct',effluent:900},
    {outside:0,sc:0,renal:'anuria'}, {daily:Infinity}, {hours:NaN}, {normal:Number.MIN_VALUE},
    {outside:Number.MAX_VALUE,daily:Number.MAX_VALUE}, {daily:Number.MIN_VALUE,renal:'anuria'}
  ];
  for (const p of invalid) assert.throws(()=>calculate(p), Error, JSON.stringify(p));
});
