import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../src/icu/core.js';
import {hasConcentration,concentrationTools,steadyState} from '../src/hepatic/concentration.js';

function calc(drug,tool,values,group=''){
  const descriptor=concentrationTools(drug,group).find(t=>t.id===tool);
  assert.ok(descriptor,drug+' '+tool);
  return evaluate(descriptor,values).rows.map(row=>row[1]);
}

test('G1 · phần ổn định và thời gian 5 bán thải, đối chiếu E2 bổ sung',()=>{
  for(const [halfLife,expected] of [[60.7,0.746],[29.1,0.943]]){
    const {rows}=evaluate(steadyState,{hours:120,halfLife});
    assert.equal((rows[0][1]/100).toFixed(3),String(expected));
    if(halfLife===60.7)assert.equal(rows[1][1].toFixed(3),'12.646');
  }
  assert.equal(evaluate(steadyState,{hours:0,halfLife:1}).rows[0][1],0);
  assert.throws(()=>evaluate(steadyState,{hours:1,halfLife:0}));
});

test('G5 · voriconazol phân bậc, độc tính được xét trước nồng độ',()=>{
  const run=(measured,toxicity='no')=>calc('voriconazol','voriconazol',{measured,toxicity,usual:'yes',steady:'yes'})[0];
  for(const [value,expected] of [['0,99',1.5],[1,1],[5.5,1],['6,2',0.5],[10,0.5],[11,0.5]])
    assert.equal(run(value),expected);
  assert.equal(run(0.8,'yes'),0.5);
  const [tool]=concentrationTools('voriconazol');
  for(const [measured,toxicity,omit] of [[10,'no',false],[10.01,'no',true],[1.2,'yes',true]]){
    const result=evaluate(tool,{measured,toxicity,usual:'yes'});
    assert.equal(result.warnings.some(s=>s.includes('Bỏ một liều')),omit);
  }
  assert.throws(()=>evaluate(tool,{measured:0.9,toxicity:'no',usual:'yes'}));
  assert.throws(()=>evaluate(tool,{measured:6,toxicity:'no'}));
  assert.throws(()=>evaluate(tool,{measured:6}));
});

test('G5 · các mốc C tự do/MIC chỉ cho beta-lactam truyền liên tục đã ổn định',()=>{
  for(const drug of ['meropenem','piperacilin-tazobactam','cefepim']){
    const run=(measured,mic=1)=>calc(drug,'beta-lactam',{measured,mic,steady:'yes'});
    assert.deepEqual(run(90,8),[11.25,0.5]);
    for(const [ratio,factor] of [[1.99,1.5],[2,1.25],[3.99,1.25],[4,1],[8,1],[8.01,0.75],[10,0.75],[10.01,0.5]])
      assert.deepEqual(run(ratio),[ratio,factor]);
    assert.throws(()=>run(2,0));
    assert.throws(()=>calc(drug,'beta-lactam',{measured:90,mic:8}));
  }
});

test('G5 · phenytoin hiệu chỉnh albumin và Michaelis–Menten là hai thao tác riêng',()=>{
  const [a,b]=calc('phenytoin','phenytoin-albumin',{total:8,albumin:'2,0'});
  assert.equal(a,16);
  assert.equal(b.toFixed(3),'11.765');
  const p={dose:300,measured:8,target:15,steady:'yes',binding:'yes'};
  const [vmax,dose]=calc('phenytoin','phenytoin-mm',p);
  assert.equal(vmax,513.75);
  assert.equal(dose.toFixed(3),'372.283');
  assert.throws(()=>calc('phenytoin','phenytoin-mm',{...p,binding:''}));
  assert.throws(()=>calc('phenytoin','phenytoin-mm',{...p,steady:''}));
  assert.throws(()=>calc('phenytoin','phenytoin-mm',{...p,target:1.5}));
});

test('G5 · linezolid, phenobarbital và digoxin chỉ ở trạng thái ổn định',()=>{
  const base={dose:200,measured:8,target:4,steady:'yes'};
  assert.equal(calc('linezolid','linezolid-auc',{measured:7,steady:'yes'})[0],261.8);
  assert.equal(calc('linezolid','linear',base)[0],100);
  for(const measured of [null,'',0,'0,0',Infinity,-1,'1e2','0,1.2','bad'])
    assert.throws(()=>calc('linezolid','linear',{...base,measured}));
  assert.throws(()=>calc('linezolid','linear',{...base,steady:''}));
  const phen={...base,target:15,measured:12};
  assert.throws(()=>calc('phenobarbital','linear',phen));
  assert.equal(calc('phenobarbital','linear',{...phen,noHE:'yes'})[0],250);
  const dig={...base,dose:125,measured:1.4,target:0.7};
  assert.throws(()=>calc('digoxin','linear',dig));
  assert.throws(()=>calc('digoxin','linear',{...dig,series:'yes',measured:2.1}));
  assert.equal(calc('digoxin','linear',{...dig,series:'yes'})[0].toFixed(1),'62.5');
});

test('G5 · theophylin, nhóm Child-Pugh, phân biệt toàn phần và tự do, ngưỡng 20',()=>{
  for(const [group,value] of [['A',0.33],['B',0.28],['C',0.209]]){
    const [theo,amino]=calc('theophylin','theophylin-rate',{target:10},group);
    assert.equal(theo,value);
    assert.equal(amino,theo/0.8);
  }
  assert.throws(()=>calc('theophylin','theophylin-rate',{target:10}));
  const total={basis:'total',dose:200,measured:16,target:12,steady:'yes',below:'yes'};
  assert.equal(calc('theophylin','linear',total)[0],150);
  assert.throws(()=>calc('theophylin','linear',{...total,basis:'free'}));
  assert.throws(()=>calc('theophylin','linear',{...total,measured:20}));
  assert.throws(()=>calc('theophylin','linear',{...total,below:''}));
  assert.equal(calc('theophylin','linear',{...total,basis:'free',measured:8,targetFree:6})[0],150);
});

test('G5 · không áp công thức tuyến tính cho thuốc ngoài danh sách',()=>{
  for(const drug of ['phenytoin','voriconazol','meropenem','cefepim'])
    assert.equal(concentrationTools(drug).some(tool=>tool.id==='linear'),false);
  for(const id of ['vancomycin','tacrolimus','valproat','toString','__proto__']){
    assert.equal(hasConcentration(id),false);
    assert.deepEqual(concentrationTools(id),[]);
  }
});

test('G5 · ví dụ C về liều ngày linezolid cần xác nhận mẫu trước khi tính',()=>{
  const sample={dose:'600',measured:'12',target:'6'};
  assert.throws(()=>calc('linezolid','linear',sample));
  assert.deepEqual(calc('linezolid','linear',{...sample,steady:'yes'}),[300]);
  assert.throws(()=>calc('linezolid','linear',{...sample,steady:'yes',target:12}));
});
