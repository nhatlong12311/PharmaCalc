import test from 'node:test';
import assert from 'node:assert/strict';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate} from '../src/icu/core.js';

const circuit=p=>evaluate(crrt,{...crrtExample('circuit'),...p});
const dose=p=>evaluate(crrt,{...crrtExample('meropenem'),...p});
const value=(r,key,unit)=>[...r.rows,...r.details].find(([k,,u])=>key===k&&(!unit||u===unit))?.[1];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);

test('Máy CRRT §2.3 · FF dùng Qp, tỷ số cô đặc và tỷ số lưu lượng dùng Qb cùng đơn vị',()=>{
  const r=circuit();
  assert.match(r.caption,/CVVH$/);
  close(value(r,'Lưu lượng máu Qb','mL/giờ'),10800);
  close(value(r,'Lưu lượng huyết tương Qp','mL/giờ'),7560);
  close(value(r,'Tổng siêu lọc Quf','mL/giờ'),1100);
  close(value(r,'Phân suất lọc FF','%'),100*1100/8560);
  close(value(r,'Tỷ số cô đặc','%'),100*1100/11800);
  close(value(r,'Qb / bù trước màng','lần'),10.8);
  close(value(r,'Hệ số pha loãng'),7560/8560);
  close(value(r,'Mức pha loãng (1 − F)','%'),100*1000/8560);
  assert.equal(value(r,'Liều lọc trung bình'),undefined);
  assert.equal(value(r,'Qb / Qd'),undefined);
  assert.doesNotMatch(circuit({preFlow:1800}).warnings.join(' '),/dưới 6/);
  assert.match(circuit({preFlow:1801}).warnings.join(' '),/dưới 6/);
});

test('Máy CRRT §2.5 · chuyển toàn bộ dịch bù trước hoặc sau màng, giữ Qnet và tổng dịch bù',()=>{
  const before=circuit(),after=circuit({preFlow:0,postFlow:1000});
  const {replacement,pre,post}=before.dilution;
  assert.equal(replacement,1000);
  close(pre.ff,1100/8560);
  close(pre.factor,7560/8560);
  close(pre.convective,14.572429906542055);
  close(post.ff,1100/7560);
  close(post.factor,1);
  close(post.convective,16.5);
  assert.deepEqual(before.dilution,after.dilution);
  close(value(before,'CL đối lưu khi chạy','mL/phút'),pre.convective);
  close(value(after,'CL đối lưu khi chạy','mL/phút'),post.convective);
  close(value(after,'Phân suất lọc FF'),100*post.ff);
  assert.equal(value(after,'Qb / bù trước màng'),undefined);
  assert.equal(value(after,'Mức pha loãng (1 − F)'),undefined);
});

test('Máy CRRT §3, §7 · bù hỗn hợp CVVHDF chỉ pha loãng phần đối lưu, không cộng Qd vào Quf',()=>{
  const split={preFlow:400,postFlow:600};
  const r=circuit({...split,modality:'cvvhdf',dialysate:1000,circuitSc:'0,9'});
  const m=dose(split);
  for(const actual of [r,m]){
    close(value(actual,'Dịch thải khi chạy'),2100);
    close(value(actual,'Phân suất lọc FF'),100*1100/7960);
    close(value(actual,'Tỷ số cô đặc'),100*1100/11200);
    close(value(actual,'Qb / bù trước màng'),27);
    close(value(actual,'CL đối lưu khi chạy'),16.5*7560/7960);
    assert.equal(value(actual,'Qb / Qd'),undefined);
    assert.deepEqual(actual.dilution,circuit().dilution);
    assert.match(actual.warnings.join(' '),/mục 25 bản gộp/);
  }
  close(value(m,'CL quả lọc khi chạy'),16.5*7560/7960+15);
  assert.equal(value(r,'CL quả lọc khi chạy'),undefined);
  assert.ok(!r.rows.some(row=>row[2]==='mg/24 giờ'));
});

test('Máy CRRT · chưa nhập SC vẫn cho FF, chỉ SC bằng 0 mới cho CL đối lưu bằng 0',()=>{
  const missing=circuit({circuitSc:'',sc:0.9});
  close(value(missing,'Phân suất lọc FF'),100*1100/8560);
  assert.equal(value(missing,'Hệ số sàng SC'),undefined);
  assert.equal(value(missing,'CL đối lưu khi chạy'),undefined);
  assert.equal(missing.dilution.pre.convective,null);
  assert.equal(missing.dilution.post.convective,null);
  const zero=circuit({circuitSc:'0'});
  assert.equal(value(zero,'Hệ số sàng SC'),0);
  assert.equal(value(zero,'CL đối lưu khi chạy'),0);
  assert.equal(zero.dilution.pre.convective,0);
  assert.equal(zero.dilution.post.convective,0);
  close(zero.dilution.post.ff,missing.dilution.post.ff);
});

test('Máy CRRT · CVVHD bỏ qua dữ liệu bù và SC đã ẩn, không so sánh vị trí bù',()=>{
  const p={modality:'cvvhd',dialysate:4320};
  const r=circuit(p);
  assert.deepEqual(circuit({...p,preFlow:-1,postFlow:'1.000',circuitSc:90,sc:-1,sa:-1,goal:'css',css:-1}),r);
  assert.equal(r.dilution,null);
  assert.equal(dose(p).dilution,null);
  close(value(r,'Qb / Qd','lần'),2.5);
  close(value(r,'Phân suất lọc FF'),100*100/7560);
  close(value(r,'Tỷ số cô đặc'),100*100/10800);
  close(value(r,'Dịch thải khi chạy'),4420);
  for(const key of ['Hệ số pha loãng','Qb / bù trước màng','CL đối lưu khi chạy','Hệ số sàng SC'])
    assert.equal(value(r,key),undefined,key);
  assert.doesNotMatch(r.warnings.join(' '),/2,5/);
  assert.match(circuit({...p,dialysate:4321}).warnings.join(' '),/2,5/);
  assert.equal(value(circuit({...p,net:0}),'Phân suất lọc FF'),0);
});

test('Máy CRRT · chỉ loại phương án giả định bù sau khi FF của phương án này ≥100%',()=>{
  // Qp = 3600 mL/giờ, Quf = 3600 hoặc 3601. Bù trước 3000 nên FF thực <100%.
  for(const net of [100,101]){
    const p={blood:100,hct:40,preFlow:3000,postFlow:500,net};
    for(const r of [circuit(p),dose(p)]){
      close(value(r,'Phân suất lọc FF'),100*(3500+net)/6600);
      close(r.dilution.pre.ff,(3500+net)/7100);
      assert.equal(r.dilution.post,null);
      assert.match(r.warnings.join(' '),/30%/);
    }
    assert.throws(()=>circuit({...p,preFlow:0,postFlow:3500}),/FF/);
  }
});

test('Mô hình thuốc · thiếu Hct vẫn tính được tỷ số theo máu toàn phần khi không bù trước',()=>{
  const p={hct:'',preFlow:0,postFlow:1000,goal:'filter'};
  const r=dose(p);
  close(value(r,'Tỷ số cô đặc'),100*1100/10800);
  close(value(r,'CL quả lọc trung bình'),31.5);
  assert.equal(value(r,'Phân suất lọc FF'),undefined);
  assert.equal(value(r,'Lưu lượng huyết tương Qp'),undefined);
  assert.equal(r.dilution,null);
  assert.match(r.warnings.join(' '),/Qp và FF/);
  const hd=dose({...p,modality:'cvvhd'});
  close(value(hd,'Qb / Qd'),10.8);
  close(value(hd,'Tỷ số cô đặc'),100*100/10800);
  assert.equal(value(dose({...p,blood:''}),'Tỷ số cô đặc'),undefined);
  for(const net of [10800,10801]){
    assert.throws(()=>dose({...p,postFlow:net-100}),/siêu lọc/);
    assert.throws(()=>dose({...p,modality:'cvvhd',net}),/siêu lọc/);
  }
});

test('Máy CRRT · thời gian chạy chỉ giảm dịch thải và liều lọc trung bình',()=>{
  const r=circuit({hours:18,weight:80,modality:'cvvhdf',dialysate:1000});
  close(value(r,'Thời gian ngừng máy','giờ'),6);
  close(value(r,'Tỷ lệ thời gian chạy','%'),75);
  close(value(r,'Dịch thải khi chạy'),2100);
  close(value(r,'Dịch thải trung bình'),1575);
  close(value(r,'Liều lọc khi chạy','mL/kg/giờ'),26.25);
  close(value(r,'Liều lọc trung bình','mL/kg/giờ'),19.6875);
  close(value(r,'CL đối lưu khi chạy'),14.572429906542055);
  assert.deepEqual(r.dilution,circuit().dilution);
  assert.match(circuit({hours:'19,2'}).warnings.join(' '),/80%/);
  assert.doesNotMatch(circuit({hours:19.3}).warnings.join(' '),/80%/);
});

test('Máy CRRT · cần đủ dữ liệu để tính FF và đúng đơn vị, không thế bằng số mẫu',()=>{
  for(const key of ['modality','blood','hct','preFlow','postFlow','net','hours'])
    assert.throws(()=>circuit({[key]:''}),Error,key);
  for(const p of [
    {modality:'cvvhd',dialysate:1000,blood:''},{modality:'cvvhdf',dialysate:0},
    {preFlow:0,postFlow:1000,hct:''},{preFlow:0},{preFlow:'1.000'},{postFlow:-1},
    {net:-1},{blood:0},{hct:'0,3'},{hct:100},{weight:0},{hours:0},{hours:24.1},
    {circuitSc:-0.01},{circuitSc:1.01}
  ])assert.throws(()=>circuit(p),Error,JSON.stringify(p));
});
