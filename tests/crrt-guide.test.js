import test from 'node:test';
import assert from 'node:assert/strict';
import {flowTerms,dilutionRows,flowLimits,doseLimits,crrtSources} from '../src/icu/crrt-guide.js';

test('Tra cứu CRRT · mỗi hàng có nhãn riêng và đủ nội dung để hiển thị ngoại tuyến',()=>{
  for(const rows of [flowTerms,dilutionRows,flowLimits,doseLimits]){
    assert.equal(new Set(rows.map(([label])=>label)).size,rows.length);
    for(const row of rows){
      assert.equal(row.length,rows===dilutionRows?3:2);
      assert.ok(row.every(cell=>typeof cell==='string' && cell.trim().length>0));
    }
  }
  assert.equal(crrtSources.length,19);
  assert.equal(new Set(crrtSources).size,19);
  assert.ok(crrtSources.every(source=>typeof source==='string' && source.trim().length>0));
  assert.ok(crrtSources.some(source=>source.includes('Fetroja (cefiderocol)')));
});

test('CRRT · phân biệt liều thực nhận, liều kê và chiều so sánh bù trước với bù sau',()=>{
  const labels=flowTerms.map(([label])=>label.split(' ')[0]);
  for(const name of ['Qb','Qr','Qd','Qnet','Qeff','CVVH','CVVHD','CVVHDF'])assert.ok(labels.includes(name),name);
  assert.ok(flowTerms.some(([,text])=>/thực nhận 20–25 mL\/kg\/giờ.*kê.*25–30 mL\/kg\/giờ/i.test(text)));
  const [,pre,post]=dilutionRows.find(([label])=>label.includes('Hệ số'));
  assert.ok(pre.includes('Qp / (Qp + bù trước màng)'));
  assert.match(post,/bằng 1/);
});

test('CRRT · tách mẫu số và từng mốc FF, giữ bối cảnh của bằng chứng',()=>{
  const text=flowLimits.flat().join(' ');
  assert.ok(text.includes('Quf / (Qp + bù trước màng)'));
  assert.ok(text.includes('Quf / (Qb + bù trước màng)'));
  assert.match(text,/CVVH chỉ bù sau màng.*FF ≤25%/);
  assert.match(text,/FF <30%.*Neri 2016.*FF <20%.*Mann 2022/);
  assert.match(text,/Qb \/ lưu lượng bù trước ≥6.*CVVHD.*Qb \/ Qd ≥2,5/);
  assert.match(text,/9,34 giờ.*−2,60.*21,29 giờ.*chắc chắn thấp/);
});

test('CRRT · giữ đơn vị và số liệu đối chiếu các nghiên cứu về giới hạn ước tính',()=>{
  const text=doseLimits.flat().join(' ');
  assert.match(text,/RENAL.*40 so với 25 mL\/kg\/giờ.*23 và 21 mL\/phút/);
  assert.match(text,/SMARRT.*72%.*đích cao/);
  assert.match(text,/440 mg CBA\/ngày.*8,07 mg\/L.*ngưỡng độc/);
});
