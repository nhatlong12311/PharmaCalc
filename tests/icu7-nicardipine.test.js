import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluate} from '../src/icu/core.js';
import calc from '../src/icu7/nicardipine.js';
const lookup=(rate,args={})=>evaluate(calc,{...calc.sample,rate,...args});
test('B2 · chỉ quy đổi ba dòng của nhãn, không làm tròn tốc độ',()=>{
  for(const [rate,oral,ratio] of [['0,5',20,20],[1.2,30,32],[2.2,40,44]]){
    const {rows}=lookup(rate);
    assert.equal(rows[0][1],oral);
    assert.ok(Math.abs(rows[3][1]-ratio)<1e-10);
  }
  for(const rate of [0.1,0.4999,1,1.201,2.1999,2.2001,5,15])assert.throws(()=>lookup(rate),/Không|không/);
});
test('B2 và B7 · phân biệt chế phẩm, gan và thận',()=>{
  for(const product of ['other','er'])assert.throws(()=>lookup(1.2,{product}));
  for(const risk of ['liver','kidney','both',''])assert.throws(()=>lookup(1.2,{risk}));
});
