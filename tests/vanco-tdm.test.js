import test from 'node:test';
import assert from 'node:assert/strict';
import { intermittentTdm, continuousTdm } from '../src/icu/vanco-tdm.js';

const iv = Object.freeze({dose:600, interval:12, infusion:1, c1:30, c2:22, t1:3, t2:11.5, aucTarget:500});
const ci = Object.freeze({rate:50, css:26.6, cssTarget:22, vd:51.5});
const intermittent = changes => intermittentTdm({...iv, ...changes});
const continuous = changes => continuousTdm({...ci, ...changes});
const close = (n, expected) => assert.ok(Number.isFinite(n) && Math.abs(n - expected) < 1e-9, n+' ≠ '+expected);

test('Vancomycin CRRT §6.1 · hai mẫu, 600 mg mỗi lần, một giờ truyền, không làm tròn các bước', () => {
  const result = intermittentTdm(iv);
  // Các số minh họa trong tài liệu làm tròn từng bước. Dùng công thức §3.2.
  const expected = {
    ke:0.036488815094569346, peak:32.27119419885616, trough:21.602262310676796,
    aucInfusion:26.93672825476648, aucElimination:292.3891022640312, auc:638.6516610375953,
    cl:1.8789585515997898, vd:51.494096114933484, halfLife:18.992121235066897,
    daily:1200, nextDaily:939.4792757998949
  };
  for (const [key, value] of Object.entries(expected)) close(result[key], value);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /trước liều kế 0,5 giờ.*ngoại suy/);
});

test('Vancomycin CRRT §3.2 · đổi khoảng liều, lấy mẫu từ đầu truyền, quy đổi 24 giờ một lần', () => {
  // Mẫu 2 ở cuối khoảng liều và trước khi bắt đầu liều kế tiếp.
  const r = intermittent({dose:900, interval:8, infusion:2, c1:24, c2:12, t1:3, t2:8});
  close(r.ke, Math.LN2 / 5);
  close(r.peak, 24 * 2**(1/5));
  close(r.trough, 12);
  close(r.aucInfusion, r.peak + r.trough);
  close(r.aucElimination, (r.peak - r.trough) / r.ke);
  close(r.auc, 3 * (r.aucInfusion + r.aucElimination));
  close(r.daily, 2700);
  close(r.nextDaily, r.cl * 500);
  assert.deepEqual(r.warnings, []);
});

test('Vancomycin CRRT §3 · cảnh báo mẫu lấy muộn, tốc độ hoặc thời gian truyền đã ghi nhận', () => {
  assert.ok(intermittent({t1:3.01}).warnings.some(w=>w.includes('2 giờ')));
  assert.ok(intermittent({dose:601}).warnings.some(w=>w.includes('10 mg/phút')));
  assert.ok(intermittent({dose:100, infusion:0.5, t1:2}).warnings.some(w=>w.includes('60 phút')));
  assert.ok(intermittent({dose:1200, infusion:2, t1:4}).warnings.every(w=>!w.includes('10 mg/phút')));
});

test('Vancomycin CRRT §3.2 · cảnh báo ghi đúng thời gian ngoại suy từ mẫu 2 đến liều kế', () => {
  const r = intermittent({t2:3.1, c2:29.9});
  assert.ok(r.warnings.some(w=>w.includes('trước liều kế 8,9 giờ')));
  close(r.trough, 29.9 * Math.exp(-r.ke * 8.9));
  assert.deepEqual(intermittent({t2:12}).warnings, []);
});

test('Vancomycin CRRT §3 · từ chối mẫu còn pha phân bố, đảo thời gian, qua liều hoặc nồng độ tăng', () => {
  for (const bad of [
    {infusion:12}, {infusion:13}, {t1:1.999}, {infusion:2,t1:2.5},
    {t1:3,t2:3}, {t2:2.9}, {t2:12.001}, {c1:22}, {c2:31}
  ]) assert.throws(()=>intermittent(bad), Error, JSON.stringify(bad));
});

test('Vancomycin CRRT §6.2 · một mẫu khi truyền liên tục và thời gian suy giảm lý thuyết', () => {
  const result = continuousTdm(ci);
  const expected = {
    auc:638.4, cl:1.8796992481203008, daily:1200, nextRate:41.35338345864661,
    nextDaily:992.4812030075187, ke:0.03649901452660778, halfLife:18.986814,
    holdHours:5.2020243530389925
  };
  for (const [key, value] of Object.entries(expected)) close(result[key],value);
  close(ci.css*Math.exp(-result.ke*result.holdHours),ci.cssTarget);
  assert.ok(result.warnings.some(w=>w.includes('25 mg/L')));
});

test('Vancomycin CRRT §4 · thiếu Vd, trong đích hoặc dưới đích không tính thời gian suy giảm', () => {
  const r=continuous({vd:undefined});
  for (const key of ['ke','halfLife','holdHours']) assert.equal(r[key], null);
  close(r.nextRate, 41.35338345864661);
  for (const css of [11,19.9,20,22,24,25]) {
    const c=continuous({css,cssTarget:20});
    assert.equal(c.holdHours,null);
    close(c.ke,c.cl/ci.vd);
  }
  assert.ok(continuous({css:25.01,cssTarget:25}).holdHours>0);
  assert.equal(continuous({css:22}).nextRate,50);
});

test('Vancomycin CRRT §1, §4.3 · giới hạn đích, cảnh báo độc thận và kiểm tra mẫu trên 40 mg/L', () => {
  for (const aucTarget of [400,600]) close(intermittent({aucTarget}).nextDaily,intermittent().cl*aucTarget);
  for (const aucTarget of [399.9,600.01]) assert.throws(()=>intermittent({aucTarget}),/400–600/);
  for (const cssTarget of [20,25]) close(continuous({cssTarget}).nextRate,continuous().cl*cssTarget);
  for (const cssTarget of [19.99,25.1]) assert.throws(()=>continuous({cssTarget}),/20–25/);
  assert.ok(continuous({css:40}).warnings.some(w=>w.includes('650')));
  assert.ok(!continuous({css:650/24}).warnings.some(w=>w.includes('650')));
  assert.ok(intermittent({c1:45,c2:30}).warnings.some(w=>w.includes('650')));
  assert.throws(()=>continuous({css:40.01}),/kiểm tra lại mẫu/);
});

test('Vancomycin CRRT · chặn số không dương, thiếu, không hữu hạn và tràn hoặc hụt số khi tính', () => {
  for (const [sample, fn] of [[iv,intermittent],[ci,continuous]]) {
    for (const key of Object.keys(sample)) {
      for (const value of [0,-1,Infinity,-Infinity,NaN,null,'2',undefined]) {
        if (key==='vd' && value===undefined) continue;
        assert.throws(()=>fn({[key]:value}), Error, key+' = '+String(value));
      }
    }
  }
  for (const bad of [
    {dose:Number.MAX_VALUE}, {c1:Number.MAX_VALUE}, {c2:Number.MIN_VALUE},
    {interval:1e300}, {t2:3.000000000000001}, {dose:Number.MIN_VALUE}
  ]) assert.throws(()=>intermittent(bad), Error, JSON.stringify(bad));
  for (const bad of [
    {rate:Number.MAX_VALUE}, {rate:Number.MIN_VALUE}, {vd:Number.MIN_VALUE},
    {vd:Number.MAX_VALUE,rate:1}, {css:Number.MIN_VALUE}
  ]) assert.throws(()=>continuous(bad), Error, JSON.stringify(bad));
});
