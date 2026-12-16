import test from 'node:test';
import assert from 'node:assert/strict';
import {reading} from '../src/icu/reading.js';
import {crclRow} from '../src/icu/renal.js';

test('Hiển thị sát ngưỡng bằng dấu phẩy, giữ đúng phía phân loại sau làm tròn',()=>{
  const read=(v,d,low,high)=>reading(['',v,'',d,[low,high]]);
  assert.equal(read(999/2000,3,0.5,1),'<0,5');
  assert.equal(read(18.499,1,18.5,25),'<18,5');
  assert.equal(read(129.999,1,130,Infinity),'<130');
  assert.equal(read(600.01,1,400,600),'>600');
  assert.equal(read(600,1,400,600),'600');
  assert.equal(read(399.94,1,400,600),'399,9');
  assert.equal(read(0.00004,2,0,2),'0,0000400');
});

test('CrCl · kết quả gần bậc Hartford hoặc colistin không hiển thị sang bậc cao hơn',()=>{
  const read=x=>reading(crclRow('CrCl',x));
  for(const limit of [5,10,20,30,40,50,60,70,80,90]){
    assert.equal(read(limit),String(limit));
    assert.equal(read(limit-0.000001),'<'+limit);
    assert.equal(read(limit-0.01),String(limit-1)+',99');
  }
  assert.equal(read(54.666349),'54,7');
});
