import test from 'node:test';
import assert from 'node:assert/strict';
import {drugs, factors, estimate} from '../src/hepatic/model.js';

// Part C v4, kiem() and kiem2() use an absolute tolerance of 0.005.
// These test vectors check the mathematics, not suitability for a patient.
function near(actual, expected, label, tolerance=0.005) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual-expected)<tolerance,
    `${label}: ${actual} vs ${expected}`);
}

test('Suy gan C · tỷ số thanh thải toàn phần và tự do, AAG và albumin',()=>{
  // Recover the free hepatic fraction by removing the unchanged renal part.
  const ratio = (id,group)=>estimate({id,group,crcl:100,route:'iv'}).mo_hinh[0];
  const rHu = (ratio('lidocain','C')-0.05)/(1-0.05);
  near(rHu,0.278,'lidocain C, tự do');
  near(rHu/(0.30+0.70*factors.C.aag),0.398,'lidocain C, toàn phần');
  near(ratio('omeprazol','A')/(0.05+0.95*factors.A.alb),0.415,'omeprazol A, toàn phần');
});

test('Suy gan E2 · các cận mô hình, đường uống và tĩnh mạch, kể cả oxycodon bản 4',()=>{
  for (const [id,group,route,low,high,albumin] of [
    ['metoprolol','B','po',0.216],
    ['lidocain','B','iv',0.496],
    ['isavuconazol','C','iv',0.135],
    ['verapamil','B','iv',0.486],
    ['diazepam','B','iv',0.216],
    ['pantoprazol','A','iv',0.332],
    ['midazolam','B','iv',0.362,0.375,2.5],
    ['midazolam','C','iv',0.239,0.265,2.6],
    ['morphin','B','iv',0.610,0.773],
    ['propofol','C','iv',0.683,0.716],
    ['haloperidol','B','iv',0.385,0.665],
    ['ketamin','C','iv',0.573,0.832],
    ['erythromycin','C','iv',0.224,0.580],
    ['hydromorphon','B','po',0.223,0.312],
    ['carvedilol','B','po',0.178,0.206],
    ['dexmedetomidin','B','iv',0.631,0.669],
    ['theophylin','A','iv',0.673],
    ['theophylin','B','iv',0.428],
    ['theophylin','C','iv',0.327],
    ['clonazepam','B','iv',0.260],
    ['amlodipin','B','po',0.232],
    ['sildenafil','B','po',0.225],
    ['nimodipin','B','po',0.103],
    ['quetiapin','B','po',0.218],
    ['diltiazem','B','po',0.208,0.417],
    ['phenobarbital','B','iv',0.581,0.738],
    ['lacosamid','C','iv',0.580,0.720],
    ['clobazam','B','iv',0.240,0.651],
    ['carbamazepin','B','iv',0.259,0.652],
    ['oxycodon','B','po',0.377],
    ['oxycodon','B','iv',0.525]
  ]) {
    const r = estimate({id,group,crcl:100,route,albumin});
    near(r.mo_hinh[0],low,[id,group,route,'low']);
    if (high!=null) near(r.mo_hinh[1],high,[id,group,route,'high']);
  }
});

test('Suy gan E1, E2 · ưu tiên nhãn, quan sát đúng nhóm, mô hình, quan sát chung',()=>{
  for (const [id,group,crcl,route,expected,key='chon'] of [
    ['perampanel','C',100,'po',0.132],
    ['perampanel','B',100,'po',0.303],
    ['lacosamid','B',40,'iv',0.405],
    ['levetiracetam','C',56.4,'iv',0.712],
    ['meropenem','C',56.4,'iv',0.695],
    ['vancomycin','B',50,'iv',0.55],
    ['dexmedetomidin','C',100,'iv',0.32],
    ['theophylin','C',100,'iv',0.44],
    ['tigecyclin','C',100,'iv',0.45,'theo_nhom'],
    ['tigecyclin','C',100,'iv',0.50],
    ['caspofungin','B',100,'iv',0.70],
    ['clindamycin','B',100,'iv',1],
    ['nimodipin','B',100,'po',0.50],
    ['oxycodon','B',100,'po',0.513],
    ['cefepim','B',50,'iv',0.575],
    ['daptomycin','B',50,'iv',0.74],
    ['octreotid','B',100,'iv',0.71],
    ['tacrolimus','C',100,'iv',0.40],
    ['rifaximin','C',100,'po',1],
    ['terlipressin','C',30,'iv',1]
  ]) near(estimate({id,group,crcl,route})[key],expected,[id,group,route,key]);
});

test('Suy gan E1 · giữ cảnh báo theo đường và sai lệch, tính liều từ tỷ lệ chưa làm tròn',()=>{
  const sample = {id:'midazolam',group:'C',crcl:56.4,albumin:2.6,route:'iv',dose:2};
  const r = estimate(sample);
  near(r.chon,0.23885619406159456,'E1',1e-12);
  assert.equal(r.lieu_uoc_tinh,r.chon*2);
  assert.equal(r.khong_phan_nhom,0.55);
  assert.equal(r.theo_nhom,null);
  assert.match(r.canh_bao.join(' '),/lệch hơn 2 lần/);
  assert.match(r.canh_bao.join(' '),/bán định lượng/);
  const oral = estimate({...sample,route:'po'});
  assert.equal(oral.chon,1/6.3);
  assert.equal(oral.khong_phan_nhom,null);
  assert.doesNotMatch(oral.canh_bao.join(' '),/lệch hơn 2 lần/);
  const tig = estimate({...sample,id:'tigecyclin'});
  assert.match(tig.nguon,/^nhãn/);
  assert.match(tig.canh_bao.join(' '),/thiếu liều/);
});

test('Suy gan bản 4 · không chuyển tỷ số không phù hợp thành liều, không suy diễn nhãn',()=>{
  const p = {id:'atorvastatin',group:'B',route:'po',crcl:100,dose:100};
  for (const id of ['atorvastatin','phenytoin','colistin','tacrolimus']) {
    const r = estimate({...p,id});
    assert.equal(r.chon,null,id);
    assert.equal(r.lieu_uoc_tinh,null,id);
    assert.match(r.canh_bao.join(' '),/Không đủ dữ liệu/);
  }
  assert.equal(estimate({...p,id:'caspofungin',route:'iv',group:'C'}).chon,null);
  // Part C contains a pooled observation even for contraindicated valproate.
  // It must not be mistaken for a numeric label or a model.
  const val = estimate({...p,id:'valproat'});
  assert.match(val.nhan,/Chống chỉ định/);
  assert.equal(val.theo_nhan,null);
  assert.equal(val.mo_hinh,null);
  assert.equal(val.khong_phan_nhom,0.50);
  const rif = estimate({...p,id:'rifaximin',group:'C'});
  assert.equal(rif.theo_nhom,null); // 1/21 below the source cutoff 0.05
  assert.equal(rif.chon,1);
  const biv = estimate({...p,id:'bivalirudin',route:'iv',crcl:50});
  assert.equal(biv.theo_nhan,null); // see the D4 correction
  near(biv.chon,0.90,'bivalirudin, thận',1e-12);
  assert.match(biv.nguon,/chỉ chỉnh theo thận/);
});

test('Suy gan · 102 thuốc, 41 mô hình, 23 theo thận, 38 không gán mô hình',()=>{
  const ids = Object.keys(drugs);
  assert.equal(ids.length,102);
  assert.equal(ids.filter(id=>drugs[id].E0!=null).length,41);
  assert.equal(ids.filter(id=>drugs[id].chi_than).length,23);
  for (const id of ids) for (const group of 'ABC') for (const route of ['iv','po']) {
    const p = {id,group,route,crcl:100};
    const r = estimate(p);
    assert.deepEqual(estimate({...p,crcl:200,albumin:null,dose:null}),r);
    assert.equal(r.mo_hinh==null,drugs[id].E0==null && !drugs[id].chi_than);
    assert.equal(r.chon,r.theo_nhan??r.theo_nhom??r.mo_hinh?.[0]??r.khong_phan_nhom);
    if (r.mo_hinh) assert.ok(r.mo_hinh[0]<=r.mo_hinh[1]);
    for (const f of [r.chon,r.theo_nhan,r.theo_nhom,r.khong_phan_nhom,...(r.mo_hinh??[])]) {
      assert.ok(f===null || (f>0 && f<=1),id);
    }
  }
});

test('Suy gan · không chấp nhận dữ liệu thiếu, sai kiểu, không hữu hạn hay hụt số',()=>{
  const p = {id:'midazolam',group:'C',route:'iv',crcl:100,albumin:2.6};
  for (const key of ['id','group','route','crcl']) {
    assert.throws(()=>estimate({...p,[key]:undefined}),RangeError);
  }
  for (const key of ['crcl','albumin','dose']) {
    for (const x of ['2',true,0,-1,Infinity,NaN,Number.MIN_VALUE,Number.MAX_VALUE]) assert.throws(()=>estimate({...p,[key]:x}),RangeError);
  }
  for (const change of [{id:'constructor'},{id:'__proto__'},{group:'D'},{route:'im'},
    {dose:2**-1022},{crcl:2**-1022}]) assert.throws(()=>estimate({...p,...change}),RangeError);
});
