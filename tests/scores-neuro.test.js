import test from 'node:test';
import assert from 'node:assert/strict';
import calculators from '../src/icu/scores/neuro.js';
import {evaluate,visibleFields} from '../src/icu/core.js';

const find=id=>calculators.find(c=>c.id===id);
const run=(id,p)=>evaluate(find(id),p);
const values=(id,p)=>run(id,p).rows.map(row=>row[1]);

test('An thần · thứ tự RASS, cảnh báo khi an thần sâu và đúng phiên bản Ramsay',()=>{
  const levels=Object.keys(find('rass').fields[0].choices);
  assert.deepEqual(levels.map(level=>values('rass',{level})[0]),[4,3,2,1,0,-1,-2,-3,-4,-5]);
  assert.match(run('rass',{level:'r-4'}).warnings.join(' '),/Hoãn CAM-ICU/);
  assert.deepEqual(values('ramsay',{level:3}),[3,'An thần nhẹ']);
  assert.deepEqual(values('ramsay',{level:4}),[4,'An thần sâu']);
  assert.throws(()=>run('ramsay',{level:0}));
});

test('Glasgow · giữ từng thành phần, GCS-P tùy chọn và không tính tổng khi VT',()=>{
  for(const [eye,verbal,motor,score,level] of [[1,1,1,3,'Nặng'],[2,2,4,8,'Nặng'],[2,2,5,9,'Vừa'],[3,4,5,12,'Vừa'],[4,4,5,13,'Nhẹ'],[4,5,6,15,'Nhẹ']]){
    const p={eye,verbal,motor};
    assert.deepEqual(values('glasgow',p),[score,'E'+eye+' V'+verbal+' M'+motor,level]);
    for(const pupils of [0,1,2])assert.equal(values('glasgow',{...p,pupils})[3],score-pupils);
  }
  assert.deepEqual(values('glasgow',{eye:2,verbal:'T',motor:5,pupils:1}),['E2 VT M5']);
  assert.throws(()=>run('glasgow',{eye:4,verbal:5,motor:6,pupils:3}));
});

test('FOUR, PAINAD và ICDSC · kiểm tra tổng, ngưỡng và không tự gán 0 cho mục thiếu',()=>{
  for(const [id,max,sum] of [['four',4,16],['painad',2,10],['icdsc',1,8]]){
    const all=n=>Object.fromEntries(find(id).fields.map(f=>[f.key,n]));
    assert.equal(values(id,all(0))[0],0);
    assert.equal(values(id,all(max))[0],sum);
    assert.throws(()=>run(id,all(max+1)));
    assert.throws(()=>run(id,{...all(0),[find(id).fields[0].key]:''}));
  }
  assert.match(values('painad',find('painad').example)[1],/Có khả năng đau/);
  assert.match(values('icdsc',find('icdsc').example)[1],/Gợi ý sảng/);
  assert.match(values('icdsc',{...find('icdsc').example,sleep:0})[1],/dưới ngưỡng/);
});

test('Đau tự báo cáo · các ranh giới NRS và VAS',()=>{
  const nrs=[0,1,3,4,6,7,10].map(score=>values('nrs',{score})[1]);
  assert.deepEqual(nrs,['Không đau','Nhẹ','Nhẹ','Vừa','Vừa','Nặng','Nặng']);
  assert.throws(()=>run('nrs',{score:10.5}));
  assert.deepEqual([30,'30,1',54,54.1].map(distance=>values('vas',{distance})[1]),
    ['Chưa vượt 30 mm','Ít nhất mức vừa','Ít nhất mức vừa','Nặng']);
  assert.throws(()=>run('vas',{distance:101}));
});

test('CPOT, BPS và BPS-NI · chỉ cộng một trong hai mục theo máy và phát âm',()=>{
  const cpot={face:1,movement:1,tone:0,vent:0,voice:1};
  assert.deepEqual(values('cpot',{...cpot,airway:'tube'}),[2,'Dưới ngưỡng 3 điểm']);
  assert.deepEqual(values('cpot',{...cpot,airway:'voice'}),[3,'Có khả năng đau']);
  assert.throws(()=>run('cpot',{...cpot,airway:'voice',voice:''}));
  const bps={face:1,arms:1,vent:1,voice:4};
  assert.deepEqual(run('bps',{...bps,airway:'tube'}).rows,[['BPS',3,'điểm']]);
  assert.deepEqual(run('bps',{...bps,airway:'voice'}).rows,[['BPS-NI',6,'điểm']]);
  assert.match(run('bps',{...bps,airway:'tube'}).warnings.join(' '),/Ngưỡng/);
});

test('CAM-ICU · hoãn khi RASS ≤−4, kiểm tra đủ tổ hợp và cảnh báo dương tính ở −2',()=>{
  for(const rass of [-5,-4]){
    assert.deepEqual(visibleFields(find('cam-icu'),{rass}).map(f=>f.key),['rass']);
    assert.throws(()=>run('cam-icu',{rass}),/Hoãn/);
  }
  for(const rass of [-3,-2,-1,0,1,2,3,4]){
    for(const acute of [0,1])for(const inattention of [0,1])for(const thinking of [0,1]){
      const out=run('cam-icu',{rass,acute,inattention,thinking});
      const positive=Boolean(acute && inattention && (rass!==0 || thinking));
      assert.equal(out.rows[0][1],positive?'Dương tính':'Âm tính');
      assert.equal(out.warnings.length,positive && rass===-2?1:0);
    }
  }
  const p={acute:1,inattention:1};
  assert.throws(()=>run('cam-icu',{...p,rass:0}),/Tư duy/);
  assert.throws(()=>run('cam-icu',{...p,rass:-2.5}),/số nguyên/);
  assert.equal(values('cam-icu',{...p,rass:'0,0',thinking:1})[0],'Dương tính');
});

test('CAM-ICU · chỉ yêu cầu các câu còn ảnh hưởng đến kết quả',()=>{
  const fields=input=>visibleFields(find('cam-icu'),input).map(f=>f.key);
  for(const rass of ['',-5,-4,-2.5,5]){
    assert.deepEqual(fields({rass,acute:1,inattention:1}),['rass']);
  }
  const first={rass:0,acute:0};
  assert.deepEqual(fields(first),['rass','acute']);
  assert.equal(values('cam-icu',first)[0],'Âm tính');
  assert.throws(()=>run('cam-icu',{rass:0}),/Khởi phát/);
  const second={rass:'0,0',acute:'1',inattention:'0'};
  assert.deepEqual(fields(second),['rass','acute','inattention']);
  assert.equal(values('cam-icu',{...second,thinking:1})[0],'Âm tính');
  assert.throws(()=>run('cam-icu',{...second,inattention:''}),/Mất chú ý/);
  assert.deepEqual(fields({...second,inattention:'1'}),['rass','acute','inattention','thinking']);
  assert.equal(values('cam-icu',{rass:-3,acute:1,inattention:1})[0],'Dương tính');
});

test('TOF · đếm 0–4 đáp ứng kèm lưu ý về giãn cơ',()=>{
  for(const responses of [0,1,2,3,4]){
    const out=run('tof',{responses});
    assert.equal(out.rows[0][1],responses);
    assert.match(out.warnings[0],/Không dựa vào TOF đơn độc/);
  }
  assert.throws(()=>run('tof',{responses:5}));
});

test('VAS · không hiển thị trùng mốc khi vượt 30 mm hoặc 54 mm',()=>{
  for(const [input,display,level] of [['30,001','30,001','Ít nhất mức vừa'],['54,001','54,001','Nặng'],['54,00000000000001','54,00000000000001','Nặng']]){
    const {rows}=run('vas',{distance:input});
    const [,distance,,digits]=rows[0];
    assert.equal(distance.toLocaleString('vi-VN',{maximumFractionDigits:digits}),display);
    assert.equal(rows[1][1],level);
  }
});
