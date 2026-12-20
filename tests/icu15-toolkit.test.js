import assert from 'node:assert/strict';
import test from 'node:test';
import {handbookGroups,groups} from '../src/icu/catalog.js';
import {generalTools,icuTools} from '../src/tool-directory.js';
import {catalogById,defaultPins,directTools,decodePins} from '../src/tool-pins.js';
import {routeFor,pageVisits,toolPath} from '../src/navigation.js';

test('Bộ công cụ · mỗi nhóm ICU có đúng một lối vào và mọi công cụ cũ vẫn mở được',()=>{
  const keys=icuTools.map(g=>g.key);
  assert.deepEqual(keys,['scores',...handbookGroups.map(g=>g.key)]);
  const entries=[...generalTools,...icuTools.flatMap(g=>g.id?[g.id]:g.items.map(t=>t.id))];
  assert.equal(entries.length,new Set(entries).size);
  assert.ok(directTools.every(id=>entries.includes(id)));
  assert.ok(!entries.includes('icu'));
  for(const key of entries)assert.notEqual(toolPath(key),'home',key);
  assert.deepEqual(routeFor('#icu'),{page:'icu'});
  assert.deepEqual(routeFor('#quick'),{page:'quick'});
  for(const item of groups.flatMap(g=>g.items)){
    assert.equal(routeFor('#icu/'+item.id).tool,catalogById.get(item.id));
  }
  assert.deepEqual(decodePins(JSON.stringify(defaultPins)),defaultPins);
});

test('Bộ công cụ · tìm rồi quay lại giữ bộ lọc, không gửi từ khóa vào lịch sử trình duyệt',()=>{
  const history={state:null,replaceState(s){this.state=s}};
  const directory={page:'quick',query:'kali',expandedGroup:'renal'};
  const visit=pageVisits(directory,history);
  const saved=history.state;
  history.state=null;
  const item=visit('#icu/salt-kcl',270);
  assert.equal(item.from,'quick');
  assert.equal(item.filter,'kali');
  assert.deepEqual(Object.keys(history.state),['pharmaVisit']);
  history.state=saved;
  assert.equal(visit('#quick',120),directory);
  assert.equal(directory.scroll,270);
  assert.equal(directory.expandedGroup,'renal');
  history.state=null;
  const learning=visit('#icu',20);
  assert.equal(learning.from,'quick');
  assert.equal(learning.filter,undefined);
});
