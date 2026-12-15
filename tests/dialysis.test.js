import test from 'node:test';
import assert from 'node:assert/strict';
import calculators from '../src/icu/dialysis.js';
import {evaluate} from '../src/icu/core.js';

const byId = Object.fromEntries(calculators.map(c=>[c.id,c]));
const run = (id,inputs)=>evaluate(byId[id],inputs);
const example = (id,overrides)=>run(id,{...byId[id].example,...overrides});
const close = (actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected);

test('CRRT · liều lọc thực nhận ước tính, kể cả khi ngừng máy',()=>{
  const id='crrt-dose';
  const full=example(id);
  assert.equal(full.rows[0][1],26.25);
  assert.equal(full.rows[2][1],2100);
  const part=example(id,{hours:18});
  assert.equal(part.rows[0][1],19.6875);
  assert.equal(part.rows[3][1],1575);
  assert.equal(part.rows[4][1],75);
  assert.equal(part.rows[5][1],6);
  assert.equal(part.rows[6][1],25);
  assert.ok(part.warnings.length);
  assert.equal(example(id,{hours:0}).rows[0][1],0);
  assert.throws(()=>example(id,{weight:0}));
  assert.throws(()=>example(id,{hours:25}));
  assert.throws(()=>example(id,{dialysate:0,replacement:0,net:0}));
});

test('CRRT · hiệu chỉnh tiền pha loãng bằng Qp và quy đổi phút sang giờ',()=>{
  const id='crrt-filter', rows=example(id).rows;
  close(rows[0][1],25.02127659574468);
  assert.equal(rows[1][1],140);
  close(rows[2][1],8400/9400);
  assert.equal(rows[3][1],28);
  const post=example(id,{dilution:'post',hct:100});
  assert.equal(post.rows[0][1],28);
  assert.throws(()=>example(id,{hct:100}));
  assert.throws(()=>example(id,{sc:1.5}));
  assert.throws(()=>example(id,{preFlow:3000}));
});

test('CRRT · hệ số sàng từ hai mẫu hoặc gắn protein',()=>{
  const id='crrt-filter';
  const pair={source:'measured',effluent:2100,uf:8,plasma:10};
  assert.equal(run(id,pair).rows[0][1],28);
  assert.equal(run(id,{...pair,uf:0}).rows[0][1],0);
  assert.throws(()=>run(id,{...pair,plasma:0}));
  assert.throws(()=>run(id,{...pair,uf:11}));
  const protein=run(id,{source:'binding',effluent:2100,binding:20});
  assert.equal(protein.rows[0][1],28);
  assert.ok(protein.warnings.length);
  assert.throws(()=>run(id,{source:'binding',effluent:2100,binding:101}));
});

test('CRRT · CL tồn dư, CL toàn phần và tỷ lệ liều chưa làm tròn',()=>{
  const id='crrt-total', baseline=example(id);
  assert.equal(baseline.rows.length,6);
  close(baseline.rows[0][1],99.72916666666667);
  close(baseline.rows[1][1],18.229166666666668);
  assert.equal(baseline.rows[2][1],31.5);
  close(baseline.rows[4][1],0.49864583333333335);
  close(baseline.rows[5][1],0.4075);
  const adjusted=example(id,{crcl:0,dose:1000});
  close(adjusted.rows[6][1],407.5);
  assert.throws(()=>example(id,{normalCrcl:0}));
  assert.throws(()=>example(id,{fe:70}));
  assert.throws(()=>example(id,{crcl:0,outside:0,sc:0}));
  assert.equal(example('crrt-quick').rows[0][1],50.625);
  close(example('crrt-meropenem').rows[0][1],5.66);
  close(run('crrt-meropenem',{urine:0}).rows[0][1],3.68);
});

test('CRRT gián đoạn · chỉ giảm phần CL qua lọc theo thời gian',()=>{
  const id='crrt-interrupted';
  assert.equal(example(id).rows[0][1],91.625);
  assert.equal(example(id,{hours:0}).rows[0][1],68);
  assert.equal(example(id,{hours:24}).rows[0][1],99.5);
  assert.throws(()=>example(id,{hours:-1}));
});

test('IHD và SLED · tách tỷ lệ chiết xuất theo lượt khỏi lượng thải cả buổi',()=>{
  const id='ihd-sled-filter';
  assert.equal(example(id).rows[0][1],60);
  assert.equal(example(id).rows[1][1],30);
  assert.equal(example(id,{outlet:10}).rows[0][1],0);
  assert.throws(()=>example(id,{outlet:11}));
  assert.throws(()=>example(id,{inlet:0}));
  const supplement='ihd-sled-supplement';
  assert.equal(example(supplement).rows[0][1],200);
  assert.equal(example(supplement,{removed:0}).rows[0][1],0);
  assert.throws(()=>example(supplement,{removed:101}));
});

test('ECMO · áp dụng đồng thời cả hai ngưỡng nghiêm ngặt và không cộng thêm CL',()=>{
  const first = inputs=>run('ecmo',inputs).rows[0][1];
  assert.equal(first({binding:75,logP:3}),'Cao');
  assert.equal(first({binding:10,logP:'-1,2'}),'Thấp');
  for(const [binding,logP] of [[70,3],[80,2],[30,0],[10,1],[90,-2]]){
    assert.equal(first({binding,logP}),'Chưa phân loại');
  }
  assert.equal(first({mode:'clearance',outside:50,residual:18,filter:'31,5'}),99.5);
  assert.equal(first({mode:'clearance',outside:50,residual:18,filter:0}),68);
  assert.equal(first({mode:'loading',vd:40,target:20}),800);
  assert.throws(()=>first({binding:101,logP:3}));
});
