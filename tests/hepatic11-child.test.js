import test from 'node:test';
import assert from 'node:assert/strict';
import {assessChild,criteria,previousChild} from '../src/hepatic/childPugh.js';
import {childPugh,childPughGroup} from '../src/icu/scores/child-pugh.js';
import {evaluate} from '../src/icu/core.js';

const keys=['bilirubin','albumin','inr','ascites','encephalopathy'];
const labs={bilirubin:'3,2',albumin:'2,6',inr:'1,9',ascites:'3',encephalopathy:'2'};
const points={bilirubin:'3',albumin:'3',inr:'2',ascites:'3',encephalopathy:'2'};

test('Child-Pugh tại chỗ · 243 tổ hợp ở cả hai cách nhập khớp thang ICU',()=>{
  assert.deepEqual(criteria.map(c=>c.key),keys);
  assert.ok(criteria.every(c=>c.levels.length===3));
  const levels=[1,2,3];
  for(const b of levels)for(const a of levels)for(const i of levels)
    for(const ascites of levels)for(const encephalopathy of levels){
      const values={bilirubin:b,albumin:a,inr:i,ascites,encephalopathy};
      const measurements={...values,bilirubin:[null,'1,9','2','3.1'][b],
        albumin:[null,'3.6','2,8','2.7'][a],inr:[null,'1,6','2.3','2,4'][i]};
      const score=b+a+i+ascites+encephalopathy;
      const group=score<=6?'A':score<=9?'B':'C';
      const expected=[b,a,i,ascites,encephalopathy];
      for(const sheet of [{method:'points',values},{method:'labs',values:measurements}]){
        const result=assessChild(sheet);
        assert.deepEqual([result.score,result.group,result.points],[score,group,expected]);
      }
      assert.deepEqual(evaluate(childPugh,values).rows.map(r=>r[1]),[score,'Child-Pugh '+group]);
    }
});

test('Child-Pugh tại chỗ · các mốc bằng ngưỡng đều được 2 điểm theo bảng A1',()=>{
  for(const [bilirubin,albumin,inr] of [['2','2,8','1.7'],['3.0','3.5','2,3']]){
    const values={...labs,bilirubin,albumin,inr};
    assert.deepEqual(assessChild({method:'labs',values}).points.slice(0,3),[2,2,2]);
  }
  for(const [score,group] of [[5,'A'],[6,'A'],[7,'B'],[9,'B'],[10,'C'],[15,'C']])
    assert.equal(childPughGroup(score),group);
  for(const invalid of [4,16,6.1,'7',null,undefined,Infinity,NaN])
    assert.throws(()=>childPughGroup(invalid));
});

test('Child-Pugh tại chỗ · xóa một trong năm tiêu chí phải bỏ nhóm và tổng cũ',()=>{
  assert.equal(assessChild(null),null);
  for(const [method,values] of Object.entries({labs,points})){
    const complete=assessChild({method,values});
    assert.equal(complete.score,13);
    assert.equal(complete.group,'C');
    for(const key of keys)for(const empty of [undefined,'','   ',null]){
      const edited=assessChild({method,values:{...values,[key]:empty}});
      assert.equal(edited.count,4);
      assert.equal(edited.group,undefined);
      assert.equal(edited.score,undefined);
    }
  }
});

test('Child-Pugh tại chỗ · sai đơn vị, nhập dở hoặc điểm không hợp lệ đều không gán nhóm',()=>{
  const invalid=(method,values)=>{
    const result=assessChild({method,values});
    assert.ok(result.error);
    assert.equal(result.group,undefined);
    assert.equal(result.score,undefined);
    return result.error;
  };
  for(const key of keys)for(const bad of [0,'1.5',4,'constructor'])invalid('points',{...points,[key]:bad});
  for(const key of keys.slice(0,3))for(const bad of ['0','-1','3,','2.2.1','NaN','2e2','2 mg/dL'])
    invalid('labs',{...labs,[key]:bad});
  assert.match(invalid('labs',{...labs,albumin:'26'}),/g\/dL/);
  for(const key of keys.slice(3))invalid('labs',{...labs,[key]:4});
  invalid('unknown',points);
});

test('Child-Pugh tại chỗ · chỉ nhận kết quả ICU hoàn chỉnh, không dùng ca mẫu hay kết quả cũ',()=>{
  const previous={p:{...points,irrelevant:99},r:evaluate(childPugh,points),hasExample:false};
  const imported=previousChild(previous);
  assert.deepEqual(imported,{fromICU:true,method:'points',values:points});
  assert.equal(assessChild(imported).group,'C');
  const stale={...previous,p:{...points,inr:'1'}};
  const wrongGroup={...previous,r:{rows:[['Tổng điểm',13],['Phân loại','Child-Pugh B']]}};
  for(const bad of [undefined,null,{},stale,wrongGroup,{...previous,hasExample:true},
    {...previous,p:{...points,albumin:4}},{...previous,p:{...points,ascites:''}},
    {...previous,p:null},{...previous,r:{}},{...previous,r:{rows:[[],[]]}}])
    assert.equal(previousChild(bad),null);
  previous.p.inr='1';
  assert.equal(imported.values.inr,'2');
});
