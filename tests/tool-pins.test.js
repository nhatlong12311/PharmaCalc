import assert from 'node:assert/strict';
import test from 'node:test';
import {groups} from '../src/icu/catalog.js';
import {decodePins,defaultPins,directTools,dropIndex,movePin,togglePin} from '../src/tool-pins.js';

test('Công cụ nhanh có bốn mục riêng rồi đến chỉnh liều suy gan',()=>{
  assert.deepEqual(defaultPins,['colistin','crrt','scores','syringe-rate','cardio','electro','insulin','icu-tdm','nicardipine','hepatic','special']);
  assert.deepEqual(decodePins(null),defaultPins);
  assert.deepEqual(decodePins(JSON.stringify(defaultPins)),defaultPins);
});

test('Khôi phục mặc định khi dữ liệu hỏng hoặc tất cả mã đã cũ, giữ danh sách rỗng có chủ đích',()=>{
  for(const value of ['[','null','{}','"tdm"','["old-id",null,42]']){
    assert.deepEqual(decodePins(value),defaultPins);
  }
  assert.deepEqual(decodePins('[]'),[]);
});

test('Đọc danh sách chỉ giữ mã hợp lệ, không trùng, theo lần xuất hiện đầu',()=>{
  const raw=['sofa-2','unknown','crcl','sofa-2',{id:'tdm',value:10},'drugs',null,'crcl'];
  assert.deepEqual(decodePins(JSON.stringify(raw)),['sofa-2','crcl','drugs']);
});

test('Ghim được từng công cụ trực tiếp và từng mục Sổ tay ICU',()=>{
  const all=[...directTools,...groups.flatMap(group=>group.items.map(item=>item.id))];
  const pins=all.reduce(togglePin,[]);
  assert.deepEqual(pins,all);
  assert.deepEqual(decodePins(JSON.stringify(pins)),all);
  assert.equal(togglePin(pins,'unknown'),pins);
  assert.deepEqual(togglePin(pins,'sofa-2'),all.filter(id=>id!=='sofa-2'));
});

test('Chuyển lên và xuống theo vị trí cuối, giữ thứ tự những mục khác và không sửa mảng gốc',()=>{
  const pins=Object.freeze(['crcl','tdm','crrt','drugs']);
  const moved=movePin(pins,'tdm',3);
  assert.deepEqual(moved,['crcl','crrt','drugs','tdm']);
  assert.deepEqual(movePin(moved,'tdm',1),pins);
  assert.deepEqual(decodePins(JSON.stringify(moved)),moved);
});

test('Giới hạn vị trí kéo thả và bỏ qua thao tác không hợp lệ',()=>{
  const pins=['crcl','tdm','crrt'];
  assert.deepEqual(movePin(pins,'tdm',-5),['tdm','crcl','crrt']);
  assert.deepEqual(movePin(pins,'tdm',10),['crcl','crrt','tdm']);
  assert.equal(movePin(pins,'drugs',0),pins);
  for(const index of [1,1.5,NaN,'2'])assert.equal(movePin(pins,'tdm',index),pins);
});

const rects=[{top:124,height:60},{top:184,height:100},{top:284,height:50},{top:334,height:80}];

test('Kéo xuống qua trung điểm hàng thấp hơn và qua nhiều hàng',()=>{
  assert.equal(dropIndex(rects,1,0),1);
  assert.equal(dropIndex(rects,1,25),1);
  assert.equal(dropIndex(rects,1,26),2);
  assert.equal(dropIndex(rects,1,90),2);
  assert.equal(dropIndex(rects,1,91),3);
  assert.equal(dropIndex(rects,0,500),3);
});

test('Kéo lên qua trung điểm các hàng có độ cao khác nhau',()=>{
  assert.equal(dropIndex(rects,3,-25),3);
  assert.equal(dropIndex(rects,3,-26),2);
  assert.equal(dropIndex(rects,3,-100),2);
  assert.equal(dropIndex(rects,3,-101),1);
  assert.equal(dropIndex(rects,3,-500),0);
});

test('Ghim ICU bản 7 tách thành các mục mới, giữ nguyên vị trí đã chọn và danh sách trống',()=>{
  const read=ids=>decodePins(JSON.stringify(ids));
  const old=['colistin','crrt','scores','syringe-rate','electro','cardio'];
  assert.deepEqual(read(old),old);
  assert.deepEqual(read(['icu-dose']),['electro','insulin','icu-tdm','nicardipine']);
  assert.deepEqual(read(['tdm','icu-dose','crcl','electro','icu-dose','hepatic']),
    ['tdm','insulin','icu-tdm','nicardipine','crcl','electro','hepatic']);
  assert.deepEqual(read(['insulin','tdm','icu-dose','electro','nicardipine']),
    ['insulin','tdm','icu-tdm','electro','nicardipine']);
  assert.deepEqual(read([]),[]);
  const custom=togglePin(movePin(defaultPins,'hepatic',0),'insulin');
  assert.deepEqual(read(custom),custom);
  assert.equal(read(custom)[0],'hepatic');
  assert.equal(read(custom).includes('insulin'),false);
});
