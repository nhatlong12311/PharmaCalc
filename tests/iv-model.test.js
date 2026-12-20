import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleFields} from '../src/icu/core.js';
import {ivProducts} from '../src/icu7/iv-products.js';
import {initialIV,ivFields,lineConflict,presentation,simulateIV} from '../src/icu7/iv-model.js';

const run=(id,changes={})=>simulateIV(id,{...ivProducts[id].example,...changes});
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);
const reject=(id,changes,reason)=>assert.throws(()=>run(id,changes),reason);
const notes=r=>r.notes.join(' ');

test('Mười một ví dụ · kiểm tra lượng rút, số ống hoặc túi, thể tích cuối, giờ và mL/giờ',()=>{
  // Expected results calculated independently from the labelled strengths.
  const cases={
    mg:[8,4,100,4,25],
    mg15:[10,1,500,24,500/24],
    mg10:[20,2,500,24,500/24],
    glu:[10,1,100,1/3,300],
    continuous:[20,2,250,4,62.5],
    chloride:[5,1,5,0.25,20],
    kp:[5,1,250,4,62.5],
    nap:[10,1,250,6,250/6],
    bicarb:[75,2,500,6,500/6],
    saline:[150,1,150,1/3,450],
    fluid:[500,1,500,5,100]
  };
  for(const [id,[ml,open,total,hours,flow]] of Object.entries(cases)){
    const r=run(id);
    near(r.ml,ml);
    assert.equal(r.open,open,id);
    near(r.whole*r.size+r.partial,ml);
    near(r.base+ml,total);
    near(r.total,total);
    near(r.hours,hours);
    near(r.flow,flow);
    near(r.rate*hours,r.dose);
    assert.equal(r.rows[0][2],'mL/giờ');
    assert.equal(ivProducts[id].routes.length,2);
    assert.doesNotMatch(notes(r),/undefined|Infinity|NaN/);
    const sample=ivProducts[id].example;
    const raw=Object.fromEntries(Object.entries(sample).map(([k,v])=>[k,String(v).replace('.',',')]));
    assert.deepEqual(simulateIV(id,raw),r);
    for(const field of visibleFields({fields:ivFields(id,sample)},sample)){
      if(field.optional)continue;
      reject(id,{[field.key]:''});
      reject(id,{[field.key]:field.choices?'__proto__':'Infinity'});
    }
  }
});

test('Không gán sẵn liều, đường truyền hoặc xác nhận. Chặn số sai và chế phẩm lạ',()=>{
  for(const id of Object.keys(ivProducts)){
    const start=initialIV(id);
    for(const field of ['dose','screen','line','hours','minutes','flow','rate'])assert.equal(start[field],undefined);
    assert.throws(()=>simulateIV(id,start));
  }
  for(const key of ['__proto__','constructor','missing']){
    assert.throws(()=>simulateIV(key,{}));
    assert.equal(presentation('bicarb',key),null);
    reject('bicarb',{stock:key});
  }
  for(const v of [0,-1,'-0','1,000','1.000','1,2.3','2e0','20 mL',Infinity,NaN]){
    reject('mg',{dose:v});
    reject('mg',{by:'flow',flow:v});
  }
  reject('mg',{size:500});
  reject('mg',{line:'oral'});
  reject('mg',{fluid:'calcium'});
  reject('mg',{volume:8});
  reject('mg',{volume:7.99});
});

test('Thể tích vừa đủ và thêm vào dịch sẵn khác nhau. Chỉ đọc đầu vào đang hiện',()=>{
  const final=run('mg',{size:'10',dose:'2,5',volume:100,base:100});
  const added=run('mg',{size:'10',dose:'2,5',method:'add',base:100,volume:1,fluid:'d5'});
  assert.deepEqual([final.open,final.whole,final.partial,final.base,final.total],[1,0,5,95,100]);
  assert.deepEqual([added.ml,added.base,added.total,added.flow,added.fluid],[5,100,105,26.25,'d5']);
  const split=run('mg',{dose:'2,5'});
  assert.deepEqual([split.open,split.whole,split.partial],[3,2,1]);
  assert.equal(run('mg',{dose:'2,0001'}).open,3);
  assert.equal(run('mg',{dose:2}).open,2);
});

test('Đổi tốc độ theo lượng thuốc, tốc độ dịch, giờ và phút về cùng thời gian',()=>{
  for(const values of [{by:'flow',flow:50},{by:'rate',rate:2},{by:'minutes',minutes:120},{by:'hours',hours:2}]){
    const r=run('mg',{flow:-1,minutes:-1,hours:-1,rate:-1,...values});
    assert.deepEqual([r.hours,r.rate,r.flow],[2,2,50]);
  }
  near(run('kp',{by:'rate',rate:'3,75'}).hours,4);
  near(run('continuous',{by:'flow',flow:'62,5'}).hours,4);
  reject('fluid',{by:'rate',rate:100});
});

test('MgSO₄ · giới hạn nồng độ thay đổi theo đường truyền, kiểm tổng 48 giờ khi suy thận',()=>{
  assert.match(notes(run('mg')),/32,48 mEq/);
  for(const [line,volume] of [['peripheral',80],['central',20]]){
    near(run('mg',{line,volume,hours:2}).rate,2);
    reject('mg',{line,volume:volume-0.01},/mg\/mL/);
    reject('mg',{line,by:'rate',rate:'2,0001'},/2 g/);
  }
  reject('mg',{renal:'unknown'},/thận/);
  reject('mg',{renal:'severe'});
  near(run('mg',{renal:'severe',prior:16}).dose,4);
  reject('mg',{renal:'severe',prior:'16,0001'},/48 giờ/);
});

test('MgSO₄ 10% và 15% · nhãn Pháp có quy cách, lượng magnesi, giới hạn theo chỉ định và chống chỉ định riêng',()=>{
  assert.match(notes(run('mg15')),/6,08 mmol/);
  assert.match(notes(run('mg10')),/8,12 mmol/);
  for(const id of ['mg10','mg15']){
    reject(id,{renal:'severe'},/chống chỉ định/);
    reject(id,{renal:'unknown'},/chức năng thận/);
    reject(id,{dose:2,prior:0.1},/2 g trong 24/);
    reject(id,{dose:6,prior:2.1,indication:'lowK'},/8 g trong 24/);
    reject(id,{dose:2,volume:30},/50 mg/);
    near(run(id,{dose:6,prior:2,indication:'lowK'}).dose,6);
  }
  const split=run('mg15',{size:20,dose:2});
  near(split.partial,2/0.15);
  assert.equal(split.open,1);
  reject('mg10',{size:20});
});

test('Calci gluconat ngắt quãng · tính theo gam muối, kiểm tra hai biên nồng độ và mg/phút',()=>{
  for(const line of ['central','peripheral']){
    const r=run('glu',{line,dose:2,volume:40,minutes:10});
    near(r.flow,240);
    assert.match(notes(r),/186 mg calci nguyên tố/);
    reject('glu',{line,dose:2,volume:39.99},/10–50/);
    reject('glu',{line,dose:1,volume:100.01},/10–50/);
    reject('glu',{line,dose:1,minutes:4.99},/200 mg/);
  }
  for(const dose of [0.99,2.01])reject('glu',{dose},/1–2 g/);
});

test('Calci gluconat liên tục · giới hạn mg/kg/giờ và nồng độ riêng cho truyền liên tục',()=>{
  const params={weight:100,volume:200,by:'rate'};
  for(const rate of [0.54,2.15])near(run('continuous',{...params,rate}).rate,rate);
  for(const rate of [0.5399,2.1501])reject('continuous',{...params,rate},/mg calci gluconat\/kg/);
  near(run('continuous',{dose:2.9,volume:500}).flow,125);
  for(const volume of [289.99,500.01])reject('continuous',{dose:2.9,volume},/5,8–10/);
});

test('Calci clorid 10% · chặn ngoại vi, không cộng thể tích dịch giả và không vượt 1 mL/phút',()=>{
  const line='peripheral';
  assert.match(lineConflict('chloride',{line}),/ngoại vi/);
  reject('chloride',{line},/ngoại vi/);
  const r=run('chloride',{dose:1,minutes:10,volume:100,fluid:'ns'});
  assert.deepEqual([r.base,r.ml,r.flow],[0,10,60]);
  assert.match(notes(r),/270 mg calci nguyên tố/);
  near(run('chloride',{dose:0.2,minutes:2}).flow,60);
  reject('chloride',{dose:1,minutes:9.99},/1 mL/);
  for(const dose of [0.19,1.01])reject('chloride',{dose},/0,2–1/);
});

test('Kali phosphat · lượng K⁺ theo nhãn, kiểm tra đồng thời trần liều, đường và nguồn kali khác',()=>{
  for(const id of ['kp','nap'])reject(id,{screen:'stop'},/điều kiện/);
  assert.match(notes(run('kp')),/22 mEq/);
  reject('kp',{overlap:-1});
  reject('kp',{hours:3},/3 giờ/);
  // Exactly 3 h in decimal arithmetic. Floating point division yields 3.0000000000000004.
  reject('kp',{by:'flow',flow:'80,1',volume:'240,3'},/3 giờ/);
  assert.ok(run('kp',{by:'flow',flow:'80,1',volume:'240,31'}).hours>3);
  reject('kp',{dose:15,volume:100},/ngoại vi/);
  const central={line:'central',volume:100};
  near(run('kp',{...central,dose:18}).ml,6);
  reject('kp',{...central,dose:18.01},/trung tâm/);
  near(run('kp',{dose:17}).ml,17/3);
  reject('kp',{dose:17.01},/ngoại vi/);
  near(run('kp',{dose:27.2,volume:500,hours:4}).rate,6.8);
  reject('kp',{dose:27.21,volume:500,hours:4},/tốc độ/);
  near(run('kp',{overlap:4.5}).flow,62.5);
  reject('kp',{overlap:4.51},/đồng thời/);
  const max={line:'central',size:'15',dose:45,volume:250,hours:4,overlap:5.5};
  const r=run('kp',max);
  assert.match(notes(r),/66 mEq/);
  assert.match(notes(r),/ECG/);
  reject('kp',{...max,overlap:5.51},/tốc độ/);
  reject('kp',{...max,dose:45.01},/liều đơn/);
});

test('Natri phosphat · tính cả tải natri của NaCl và phân biệt thể tích trước, sau pha',()=>{
  assert.match(notes(run('nap')),/40 mEq từ lọ \+ 0 mEq/);
  assert.match(notes(run('nap',{fluid:'ns'})),/36,96 mEq từ dung môi = 76,96 mEq/);
  const r=run('nap',{fluid:'ns',method:'add',base:250});
  near(r.flow,260/6);
  assert.match(notes(r),/38,5 mEq từ dung môi = 78,5 mEq/);
  for(const dose of [20,30,40])near(run('nap',{dose,hours:4}).rate,dose/4);
  for(const v of [{volume:249},{dose:15},{hours:6.01},{hours:3.99}])reject('nap',v,/Vanderbilt/);
});

test('Bicarbonat · pha 1,26% từ 8,4%, túi pha sẵn và dạng đậm đặc trung tâm',()=>{
  const b=run('bicarb',{dose:999,fluid:'ns',base:800});
  assert.deepEqual([b.dose,b.whole,b.partial,b.base,b.total,b.fluid],[75,1,25,425,500,'d5']);
  const ready={stock:'ready',size:'500',dose:75};
  const r=run('bicarb',ready);
  assert.deepEqual([r.bag,r.base,r.open,r.ml],[true,0,1,500]);
  reject('bicarb',{...ready,dose:75.01},/túi/);
  for(const [stock,ml] of [['half',100],['full',50]]){
    reject('bicarb',{stock,dose:50},/ngoại vi/);
    const c=run('bicarb',{line:'central',stock,dose:50});
    near(c.ml,ml);
    assert.equal(c.base,0);
  }
  const half={line:'central',stock:'half',size:'10',dose:20};
  assert.equal(run('bicarb',half).open,4);
  reject('bicarb',{...half,size:0});
  reject('bicarb',{...half,size:''});
  for(const hours of [3.99,8.01])reject('bicarb',{hours},/4–8/);
  const high={stock:'full',line:'central',hours:4,weight:50};
  near(run('bicarb',{...high,dose:250}).rate,62.5);
  reject('bicarb',{...high,dose:250.01},/5 mEq\/kg/);
  reject('bicarb',{...high,dose:300.01},/1,5 mEq\/kg/);
});

test('NaCl 3% · chỉ tính một bolus theo phác đồ, không dùng thiếu hụt hay thay tốc độ theo đường',()=>{
  for(const line of ['peripheral','central']){
    for(const [protocol,ml,flow,na] of [['us',100,600,'51,3'],['eu',150,450,'76,95']]){
      const r=run('saline',{line,protocol,dose:999,hours:1,flow:3});
      assert.deepEqual([r.total,r.base,r.partial,r.flow],[ml,0,ml,flow]);
      assert.ok(notes(r).includes(na+' mEq Na⁺'));
    }
  }
  reject('saline',{protocol:'repeat'});
});

test('Dịch pha sẵn · phân biệt glucose 5% và NaCl 0,9%, không dùng vượt thể tích túi',()=>{
  assert.match(notes(run('fluid')),/77 mEq Na⁺/);
  const r=run('fluid',{solution:'d5',dose:250,by:'flow',flow:125});
  assert.deepEqual([r.partial,r.whole,r.hours],[250,0,2]);
  assert.match(notes(r),/12,5 g glucose/);
  reject('fluid',{dose:500.01},/túi/);
});

test('Phạm vi một túi · chặn thể tích dịch quá lớn và tốc độ trên 1000 mL/giờ cả khi suy từ thời gian',()=>{
  near(run('mg',{volume:1008}).base,1000);
  near(run('mg',{method:'add',base:1000}).total,1008);
  reject('mg',{volume:1008.01},/1000 mL/);
  reject('mg',{method:'add',base:1000.01},/1000 mL/);
  near(run('fluid',{size:1000,dose:1000,hours:1}).flow,1000);
  reject('fluid',{by:'flow',flow:1000.01},/1000 mL/);
  reject('fluid',{by:'minutes',minutes:29.99},/1000 mL/);
  reject('fluid',{hours:24.01},/24 giờ/);
});
