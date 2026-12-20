import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateFlow} from '../src/icu/crrt-flow.js';

const sample = Object.freeze({modality:'cvvhdf', blood:180, hct:30, hours:24, weight:80,
  preFlow:1000, postFlow:0, dialysate:1000, net:100, sc:0.9, sa:0.9});
const run = p => calculateFlow({...sample,...p});
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-9, a+' ≠ '+b);

test('CRRT §7 · chỉ hiệu chỉnh pha loãng cho đối lưu, không tính dịch rút hai lần', () => {
  const r = calculateFlow(sample);
  close(r.qp,7560);
  close(r.quf,1100);
  close(r.ff,1100/8560);
  close(r.factor,7560/8560);
  close(r.flow,2100);
  close(r.meanFlow,2100);
  close(r.intensity,26.25);
  close(r.convective,14.572429906542055);
  close(r.diffusive,15);
  close(r.onFilter,29.572429906542055);
  close(r.membrane,r.onFilter);
  assert.deepEqual(r.warnings,[]);
});

test('CRRT §2.5 · CVVH trước, sau và kết hợp, bỏ qua Qd và SA', () => {
  const cvvh = {modality:'cvvh',dialysate:Infinity,sa:-1,weight:undefined};
  const pre = run(cvvh);
  close(pre.flow,1100);
  close(pre.membrane,14.572429906542055);
  assert.equal(pre.diffusive,0);
  assert.equal(pre.intensity,null);
  const post = run({...cvvh,preFlow:0,postFlow:1000});
  close(post.ff,1100/7560);
  close(post.factor,1);
  close(post.membrane,16.5);
  const both = run({...cvvh,preFlow:300,postFlow:700});
  close(both.ff,1100/7860);
  close(both.membrane,16.5*7560/7860);
  assert.match(both.warnings.join(' '),/mục 25 bản gộp/);
});

test('CRRT · CVVHD dùng SA cho cả Qd và dịch rút, bỏ qua dịch bù và SC', () => {
  const r = run({modality:'cvvhd',preFlow:-1,postFlow:NaN,sc:2,sa:0.6,hours:18});
  close(r.quf,100);
  close(r.ff,100/7560);
  close(r.factor,1);
  close(r.flow,1100);
  close(r.meanFlow,825);
  close(r.intensity,825/80);
  close(r.convective,0);
  close(r.diffusive,11);
  close(r.onFilter,11);
  close(r.membrane,8.25);
  assert.equal(r.downtime,6);
  assert.equal(run({modality:'cvvhd',net:0}).ff,0);
});

test('CRRT · tách SC và SA khi bù hỗn hợp, chỉ giảm thanh thải trung bình theo giờ chạy', () => {
  const r = run({preFlow:600,postFlow:400,sc:0.8,sa:0.5,hours:12});
  close(r.convective,0.8*1100/60*7560/8160);
  close(r.diffusive,0.5*1000/60);
  close(r.onFilter,r.convective+r.diffusive);
  close(r.membrane,r.onFilter/2);
  close(run({sc:0,sa:1}).membrane,1000/60);
  close(run({sc:1,sa:0}).membrane,1100/60*7560/8560);
});

test('CRRT · kiểm tra FF, tỷ số lưu lượng cùng đơn vị và thời gian chạy', () => {
  const notes = p => run(p).warnings.join(' ');
  const post = {modality:'cvvh',preFlow:0,net:0};
  assert.equal(notes({...post,postFlow:1890}),'');
  assert.match(notes({...post,postFlow:1891}),/25%/);
  assert.match(notes({preFlow:0,postFlow:2168}),/30%/);
  assert.equal(notes({preFlow:1800}),'');
  assert.match(notes({preFlow:1801}),/dưới 6/);
  assert.equal(notes({modality:'cvvhd',dialysate:4320}),'');
  assert.match(notes({modality:'cvvhd',dialysate:4321}),/2,5/);
  assert.doesNotMatch(notes({...post,postFlow:2699}),/Tỷ số cô đặc/);
  assert.match(notes({...post,postFlow:2700}),/Tỷ số cô đặc/);
  assert.equal(notes({hours:21.601}),'');
  assert.match(notes({hours:21.6}),/10%/);
  assert.match(notes({hours:20}),/10%/);
  assert.doesNotMatch(notes({hours:20}),/4 giờ/);
  assert.match(notes({hours:19.5}),/4 giờ/);
  assert.doesNotMatch(notes({hours:19.5}),/80%/);
  assert.match(notes({hours:19.2}),/80%/);
});

test('CRRT · từ chối dữ liệu thiếu, sai đơn vị, không hữu hạn và FF bất khả thi', () => {
  for (const key of Object.keys(sample).filter(k=>k!=='weight')) {
    assert.throws(()=>run({[key]:undefined}),Error,key);
    assert.throws(()=>run({[key]:NaN}),Error,key);
  }
  for (const p of [
    {modality:'cvv'}, {preFlow:0}, {preFlow:-1}, {postFlow:-1}, {dialysate:0}, {net:-1},
    {blood:0}, {hct:0.3}, {hct:1}, {hct:100}, {sc:-1}, {sa:1.1}, {sc:90}, {sa:-0.1},
    {hours:0}, {hours:24.1}, {weight:0}, {weight:Infinity}, {blood:Number.MAX_VALUE},
    {modality:'cvvh',preFlow:0}, {modality:'cvvhd',dialysate:0}
  ]) assert.throws(()=>run(p),Error,JSON.stringify(p));
  assert.throws(()=>run({postFlow:7460}),/FF/);
  assert.throws(()=>run({modality:'cvvhd',net:7561}),/FF/);
});
