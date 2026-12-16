import test from 'node:test';
import assert from 'node:assert/strict';
import tools from '../src/icu/scores/situations.js';
import {evaluate,visibleFields} from '../src/icu/core.js';

const lookup=id=>tools.find(tool=>tool.id===id);
const run=(id,p)=>evaluate(lookup(id),p);
const values=output=>output.rows.map(row=>row[1]);

test('Thang theo tình huống · ví dụ hợp lệ, không tính khi chưa nhập dữ liệu',()=>{
  for(const tool of tools){
    assert.ok(Number.isFinite(evaluate(tool,tool.example).rows[0][1]),tool.id);
    assert.throws(()=>evaluate(tool,{}),Error,tool.id);
  }
});

test('CIWA-Ar · 10 triệu chứng, giới hạn định hướng và mốc ASAM 2020',()=>{
  const answer=(nausea,tremor=0,sweats=0)=>({canReport:'yes',nausea,tremor,sweats,
    anxiety:0,agitation:0,touch:0,hearing:0,vision:0,headache:0,orientation:0});
  for(const [inputs,score,level] of [
    [answer(0),0,'Nhẹ'],[answer(7,2),9,'Nhẹ'],[answer(7,3),10,'Vừa'],
    [answer(7,7,4),18,'Vừa'],[answer(7,7,5),19,'Nặng'],
    [{...answer(7,7,7),anxiety:7,agitation:7,touch:7,hearing:7,vision:7,headache:7,orientation:4},67,'Nặng']
  ]){
    const output=run('ciwa-ar',inputs);
    assert.deepEqual(values(output),[score,level]);
    assert.match(output.rows[1][0],/ASAM 2020/);
    assert.equal(output.details.length,10);
  }
  assert.throws(()=>run('ciwa-ar',{...answer(0),orientation:5}),/Định hướng/);
  assert.throws(()=>run('ciwa-ar',answer(8)),/Buồn nôn/);
  assert.throws(()=>run('ciwa-ar',answer('')),/Buồn nôn/);
});

test('CIWA-Ar · ẩn câu hỏi và từ chối chấm nếu không tự báo cáo được',()=>{
  const tool=lookup('ciwa-ar');
  const input={...tool.example,canReport:'no'};
  assert.deepEqual(visibleFields(tool,input).map(f=>f.key),['canReport']);
  assert.throws(()=>evaluate(tool,input),/không tự báo cáo/);
});

test('Naranjo · điểm hai chiều cho đủ 10 câu, không rõ được 0, để trống bị từ chối',()=>{
  const all=answer=>Object.fromEntries(lookup('naranjo').fields.map(f=>[f.key,answer]));
  for(const [answer,expected] of [
    ['yes',[1,2,1,2,-1,-1,1,1,1,1]],
    ['no',[0,-1,0,-1,2,1,0,0,0,0]],
    ['unknown',Array(10).fill(0)]
  ])assert.deepEqual(run('naranjo',all(answer)).details.map(row=>row[1]),expected);
  assert.throws(()=>run('naranjo',{...all('yes'),q6:''}),/giả dược/);
  assert.deepEqual(values(run('naranjo',all('unknown'))),[0,'Nghi ngờ',10]);
  assert.match(run('naranjo',{...all('yes'),q4:'unknown'}).warnings.join(' '),/quy ước.*0 điểm/);
  assert.deepEqual(run('naranjo',all('no')).warnings,[]);
});

test('Naranjo · ranh giới quy kết từ −4 đến 13 điểm',()=>{
  const unknown=Object.fromEntries(lookup('naranjo').fields.map(f=>[f.key,'unknown']));
  const four={q2:'yes',q4:'yes'};
  const eight={...four,q1:'yes',q3:'yes',q5:'no'};
  for(const [answers,score,level] of [
    [{q2:'no',q4:'no',q5:'yes',q6:'yes'},-4,'Nghi ngờ'],
    [{q1:'yes'},1,'Có thể'],[four,4,'Có thể'],[{...four,q3:'yes'},5,'Nhiều khả năng'],
    [eight,8,'Nhiều khả năng'],[{...eight,q6:'no'},9,'Chắc chắn'],
    [{...eight,q6:'no',q7:'yes',q8:'yes',q9:'yes',q10:'yes'},13,'Chắc chắn']
  ])assert.deepEqual(values(run('naranjo',{...unknown,...answers})).slice(0,2),[score,level]);
});

test('Maddrey sửa đổi · so với 32 trước khi làm tròn và xử lý dấu phẩy',()=>{
  const calculate=bilirubin=>run('maddrey',{pt:'17,9',control:12,bilirubin});
  const atLimit=values(calculate('4,86'));
  assert.ok(Math.abs(atLimit[0]-32)<1e-10);
  assert.equal(atLimit[1],'Nặng');
  assert.equal(values(calculate('4,859'))[1],'Dưới ngưỡng nặng');
  assert.match(run('maddrey',{pt:11,control:12,bilirubin:7}).warnings[0],/ngắn hơn/);
  assert.throws(()=>calculate(-1));
  assert.throws(()=>run('maddrey',{pt:15,control:0,bilirubin:7}));
});

test('RSBI · mL và L cho cùng kết quả, đúng 105 chưa đạt mốc <105',()=>{
  const inLitres={rr:42,volumeUnit:'l',litres:'0,4',ml:99};
  const atLimit=run('rsbi',{rr:42,ml:400});
  assert.deepEqual(values(atLimit),[105,'≥105']);
  assert.deepEqual(run('rsbi',inLitres),atLimit);
  assert.equal(values(run('rsbi',{rr:42,ml:401}))[1],'<105');
  assert.throws(()=>run('rsbi',{...inLitres,litres:400}));
  assert.throws(()=>run('rsbi',{rr:28,ml:0}));
  assert.throws(()=>run('rsbi',{rr:0,ml:300}));
});

test('RSBI · kiểm tra cùng giới hạn nhập khi đổi đơn vị mL và L',()=>{
  const millilitres=ml=>run('rsbi',{rr:20,volumeUnit:'ml',ml});
  const litres=litres=>run('rsbi',{rr:20,volumeUnit:'l',litres});
  assert.deepEqual(millilitres(1),litres('0,001'));
  assert.deepEqual(millilitres(10000),litres(10));
  assert.deepEqual(millilitres(1000),litres('1,000'));
  for(const value of ['1.000','1,000','2.100']){
    assert.throws(()=>millilitres(value),/nhầm|hàng nghìn/);
  }
  for(const ml of [0.5,10001]){
    assert.throws(()=>millilitres(ml),/Thể tích khí lưu thông/);
    assert.throws(()=>litres(ml/1000),/Thể tích khí lưu thông/);
  }
});

test('ROX · SpO₂ theo %, FiO₂ theo % hoặc phân số, mốc 4,88',()=>{
  const inputs={rr:25,spo2:'97,6',oxygenPct:80};
  const atLimit=run('rox',inputs);
  assert.ok(Math.abs(atLimit.rows[0][1]-4.88)<1e-10);
  assert.match(atLimit.rows[1][1],/^≥4,88/);
  assert.deepEqual(run('rox',{...inputs,oxygenUnit:'fraction',oxygenFraction:'0,8',oxygenPct:70}),atLimit);
  assert.equal(values(run('rox',{...inputs,spo2:'97,599'}))[1],'<4,88');
  for(const wrong of [{spo2:101},{spo2:0.9},{rr:0},{oxygenPct:0.8},{oxygenUnit:'fraction',oxygenFraction:80}])
    assert.throws(()=>run('rox',{...inputs,...wrong}));
});

test('Hiển thị thêm chữ số khi làm tròn sát ngưỡng phân loại',()=>{
  const display=(id,p)=>{
    const [,value,,digits]=run(id,p).rows[0];
    return Number(value.toLocaleString('en-US',{maximumFractionDigits:digits}));
  };
  assert.equal(display('maddrey',{pt:17.9,control:12,bilirubin:4.86}),32);
  assert.ok(display('maddrey',{pt:17.9,control:12,bilirubin:4.859})<32);
  assert.ok(display('rox',{rr:25,spo2:97.599,oxygenPct:80})<4.88);
  assert.ok(display('rsbi',{rr:41.999,ml:400})<105);
});
