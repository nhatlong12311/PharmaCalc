import test from 'node:test';
import assert from 'node:assert/strict';
import {H, pctDose, computeEstimate} from '../src/hepatic/v9/math.js';

const tier2 = {cp:'B', tier:2, extraction:'low', fe:0.30, crcl:50, pathways:{CYP3A4:1}};
const highOral = {extraction:'high', route:'po', f0:0.27};
const oralFromIV = {cp:'B', tier:1, aucRatio:1.8, ...highOral, ivReference:true};

function blocked(input, pattern) {
  const {percent, reduction, amount, warnings} = computeEstimate({...input, dose:40});
  assert.deepEqual([percent,reduction,amount], [null,null,null]);
  assert.match(warnings.join(' '), pattern);
}

test('Hệ số gan · mục 10, sáu ca tính trước khi áp dụng liều nhãn', () => {
  const omeprazol = computeEstimate({tier:1, cp:'B', aucRatio:6.47, dose:40});
  assert.equal(omeprazol.percent, 15.5);
  assert.equal(omeprazol.reduction, 84.5);
  assert.equal(omeprazol.amount, 6.2);
  assert.match(omeprazol.steps.join(' '), /6,47/);
  assert.equal(computeEstimate({tier:1, cp:'C', clRatio:0.44}).percent, 44);
  assert.equal(pctDose({cp:'B', aucRatio:1.94}), 51.5);
  const estimate = computeEstimate(tier2);
  assert.equal(estimate.percent, 32.5);
  assert.equal(estimate.reduction, 67.5);
  assert.equal(estimate.amount, null);
  assert.match(estimate.steps.join(' '), /0,25 \(CYP3A4\)/);
  assert.equal(computeEstimate({tier:1, cp:'B', route:'iv', clRatio:0.49}).percent, 49);
  assert.equal(computeEstimate({tier:1, cp:'B', route:'po', extraction:'high', clRatio:0.2}).percent, 20);
  const propranolol = computeEstimate(oralFromIV);
  assert.equal(propranolol.percent, 15);
  assert.match(propranolol.steps.join(' '), /F0 \(0,27\)/);
  assert.doesNotMatch(propranolol.warnings.join(' '), /giữ liều/);
});

test('Hệ số gan · mục 3, đối chiếu đủ 24 hệ số H và các đường chuyển hóa phối hợp', () => {
  const table = {
    CYP3A4:[48,25,13], CYP2C19:[26,17,6], CYP2C9:[56,34,17],
    CYP1A2:[51,17,6], CYP2D6:[62,21,5], nonCYP:[81,65,53],
    UGT2B7:[65,49,36], flow_iv:[103,87,88],
  };
  assert.deepEqual(Object.keys(H), Object.keys(table));
  for (const [key,expected] of Object.entries(table)) {
    assert.deepEqual([...'ABC'].map(cp => pctDose({cp,pathways:{[key]:1}})), expected);
  }
  const pathways = {CYP3A4:0.7, nonCYP:0.3};
  assert.deepEqual([...'ABC'].map(cp => pctDose({cp,fe:0.2,crcl:55,pathways})), [57.3,40.6,31]);
  assert.match(computeEstimate({...tier2,pathways:{UGT2B7:1}}).warnings.join(' '), /độ tin cậy thấp/);
});

test('Hệ số gan · mục 11, thứ tự bậc, F0 trước khi làm tròn và round(pct, 1) của Python', () => {
  assert.equal(pctDose({...tier2,aucRatio:4,clRatio:0.49}), 25);
  assert.equal(pctDose({...tier2,clRatio:0.49}), 49);
  assert.equal(pctDose({cp:'A',aucRatio:3,f0:0.5}), 16.7);
  for (const [clRatio, pct] of [[0.0025,0.2],[0.0075,0.8],[0.3115,31.1],[0.9155,91.5],[0.4425,44.2]]) {
    assert.equal(pctDose({cp:'A',clRatio}), pct);
  }
});

test('Hệ số gan · mục 2, AUC giảm và kết quả trên 100% không được suy ra tăng liều', () => {
  assert.equal(pctDose({cp:'B', aucRatio:0.8}), 125);
  blocked({tier:1, cp:'B', aucRatio:0.8}, /AUC giảm/);
  blocked({tier:1, cp:'B', clRatio:1.03}, /100%/);
  assert.match(computeEstimate({tier:1,cp:'B',aucRatio:1.8}).warnings.join(' '), /dưới 2/);
  assert.doesNotMatch(computeEstimate({tier:1,cp:'B',aucRatio:2}).warnings.join(' '), /dưới 2/);
  blocked({...tier2,cp:'A',extraction:'high',route:'iv',fe:0}, /100%/);
  blocked({...tier2,fe:1,crcl:0}, /quá nhỏ/);
});

test('Hệ số gan · mục 1, 2, 13.1, KF ≤ 1 và tách đường uống khỏi tĩnh mạch', () => {
  assert.equal(computeEstimate({...tier2,crcl:150}).percent, 47.5);
  assert.equal(computeEstimate({...tier2,crcl:0}).percent, 17.5);
  assert.equal(computeEstimate({...tier2,extraction:'high',route:'iv',fe:0}).percent, 87);
  assert.equal(computeEstimate({...tier2,extraction:'mid',route:'iv',fe:0}).percent, 87);
  assert.equal(computeEstimate({...tier2,...highOral,fe:0,pathways:{flow_iv:1}}).percent, 23.5);
  assert.equal(computeEstimate({...tier2,...highOral,fe:0}).percent, 6.8);
  blocked({...tier2,extraction:'mid',route:'po'}, /trung gian/);
  for (const input of [
    {...oralFromIV,ivReference:false}, {...oralFromIV,route:'iv'}, {...oralFromIV,f0:null},
    {...tier2,f0:0.5}, {...tier2,...highOral,f0:1.1}, {...tier2,...highOral,f0:0},
    {...tier2,...highOral,f0:undefined}, {...tier2,...highOral,route:'iv'},
  ]) assert.throws(() => computeEstimate(input), /F0/);
});

test('Hệ số gan · bậc 3 chỉ dùng khi khoảng điều trị hẹp và Child-Pugh A hoặc B', () => {
  for (const [cp,pct] of [['A',50],['B',30]]) {
    assert.equal(pctDose({cp}),pct);
    assert.equal(computeEstimate({tier:3,cp,narrow:true}).percent,pct);
    blocked({tier:3,cp,narrow:false}, /khoảng điều trị hẹp/);
    blocked({tier:3,cp}, /khoảng điều trị hẹp/);
  }
  assert.throws(() => pctDose({cp:'C'}), /Child-Pugh C/);
  blocked({tier:3,cp:'C',narrow:true}, /Child-Pugh C/);
});

test('Hệ số gan · không tự thay hệ số thiếu hoặc suy diễn bậc thấp hơn khi nhập sai', () => {
  for (const fields of [
    {cp:'AB'}, {tier:4}, {dose:-10}, {tier:1}, {tier:1,aucRatio:0},
    {tier:1,clRatio:Infinity}, {tier:1,clRatio:0.4,aucRatio:2},
    {fe:NaN}, {fe:-0.1}, {fe:1.1}, {fe:null}, {crcl:-1}, {crcl:undefined},
    {extraction:'high'}, {pathways:null}, {pathways:{}}, {pathways:{flow_iv:1}},
    {pathways:{OATP1B:1}}, {pathways:{toString:1}}, {pathways:{CYP3A4:0.9}},
    {pathways:{CYP3A4:1.1,nonCYP:-0.1}}, {pathways:{CYP3A4:1,nonCYP:0.1}},
    {...highOral,pathways:null},
  ]) assert.throws(() => computeEstimate({...tier2,...fields}), RangeError);
});
