import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,defaults,example,isInitial,isVanco} from '../src/calculations.js';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate} from '../src/icu/core.js';

const near=(value,expected)=>assert.ok(Math.abs(value-expected)<1e-7,value+' ≠ '+expected);
const run=(key,drug,patch={})=>calculate(key,{...example(key,drug),...patch});
const values=r=>r.rows.map(([,value])=>value);
const details=r=>r.details.map(([,value])=>value);

test('Sổ tay TDM · sáu tổ hợp thuốc và chế độ dùng biểu mẫu riêng',()=>{
  for(const drug of ['vanco','gentamicin','amikacin'])for(const stage of ['start','two']){
    const key=(drug==='vanco'?'v':'a')+'-book-'+stage;
    assert.equal(isVanco(key),drug==='vanco');
    assert.equal(isInitial(key),stage==='start');
    assert.throws(()=>calculate(key,defaults(key,drug)));
    const p=Object.freeze(example(key,drug));
    const r=calculate(key,p);
    assert.equal(r.handbook,true);
    assert.ok(r.summary&&!r.summary.includes('undefined'));
    assert.ok([...r.rows,...r.details].every(([,v])=>typeof v==='string'||Number.isFinite(v)));
    assert.deepEqual(calculate(key,{...p,manual:true,man_dose:'x',thr_peak:'x'}),r);
    if(stage==='two'||drug==='gentamicin')for(const confirmed of [false,'yes',undefined])
      assert.throws(()=>calculate(key,{...p,confirmed}),/xác nhận/);
    assert.throws(()=>calculate(key,{...p,tdrug:drug==='vanco'?'gentamicin':'vanco'}),/Thuốc/);
  }
});

test('Vancomycin §4.1 · 80 kg, CrCl 55, không làm tròn CL trước khi nhân AUC',()=>{
  const get=p=>run('v-book-start','vanco',p);
  const r=get();
  assert.deepEqual(values(r),[2000,1401.4]);
  near(details(r)[1],56);
  near(details(r)[2],0.05005);
  near(details(r)[3],2.8028);
  near(values(get({target_auc:400,load:20}))[1],1121.12);
  const max=get({weight:120,load:35,target_auc:600});
  assert.equal(values(max)[0],3000);
  assert.match(max.warnings.join(' '),/3000/);
  for(const p of [{weight:0},{crcl:0},{load:19.99},{load:35.01},{target_auc:''},{target_auc:399},{target_auc:601}])
    assert.throws(()=>get(p));
});

test('Vancomycin §4.2 · AUC hình thang và hai mốc sau cuối truyền của ví dụ',()=>{
  const r=run('v-book-two','vanco');
  const [auc,current,next]=values(r),[gap,k,peak,trough,infusion,elimination]=details(r);
  assert.equal(gap,9.5);
  near(k,0.06756356696551523);
  near(peak,40.6561341697);
  near(trough,19.3356489904);
  near(infusion,(peak+trough)/2);
  near(elimination,(peak-trough)/k);
  near(auc,691.1155126145);
  near(current,2000);
  near(next,1446.936122468);
  assert.deepEqual([r.chart.t1,r.chart.t2],[2,11.5]);
  assert.match(r.aucStatus.label,/Trên/);
  assert.ok(r.warnings.some(w=>w.includes('10 mg/phút')));
  const other=run('v-book-two','vanco',{tinf:2,t2:10});
  near(details(other)[3],20);
  assert.deepEqual([other.chart.t1,other.chart.t2],[3,12]);
  for(const patch of [{tinf:12},{t1:0.9},{t2:1},{t2:11.1},{c2:38},{target_auc:620}])
    assert.throws(()=>run('v-book-two','vanco',patch));
});

test('Gentamicin §5.1 · ngưỡng CrCl và >120% IBW dùng số chưa làm tròn',()=>{
  const get=p=>run('a-book-start','gentamicin',p);
  const [dose,interval,w]=values(get());
  near(w,68.8796);
  near(dose,482.1572);
  assert.equal(interval,36);
  for(const [crcl,expected] of [[20,48],[39.9999,48],[40,36],[59.9999,36],[60,24]])
    assert.equal(values(get({crcl}))[1],expected);
  assert.throws(()=>get({crcl:19.99}),/Hartford/);
  near(values(get({weight:'73,7592'}))[2],73.7592);
  near(values(get({weight:'73,7593'}))[2],66.38332);
});

test('Amikacin §5.3 · giới hạn theo tổng ngày và tách liều đầu ngoài nhãn',()=>{
  const get=p=>run('a-book-start','amikacin',p);
  assert.deepEqual(values(get()),[1200,600]);
  assert.deepEqual(values(get({regimen:'q8'})),[1200,400]);
  assert.deepEqual(values(get({weight:110,regimen:'q8'})),[1500,500]);
  assert.deepEqual(values(get({weight:110,regimen:'q12'})),[1500,750]);
  assert.deepEqual(values(get({regimen:'shock'})),[2000,2400]);
  assert.throws(()=>get({regimen:'other'}));
});

test('Aminoglycosid §5.2 · cùng pha thải trừ sau liều đầu, đích đáy theo thuốc',()=>{
  const pair={dose:600,tinf:1,t1:2,c1:12,t2:8,c2:6,tau:20,mic:2};
  const get=(p,drug='gentamicin')=>run('a-book-two',drug,{...pair,...p});
  const r=get();
  const [peak,trough,ratio]=values(r);
  near(peak,12*2**(1/6));
  near(trough,1.5);
  near(ratio,peak/2);
  assert.match(r.warnings.join(' '),/Đáy/);
  assert.ok(!get({},'amikacin').warnings.some(s=>s.includes('Đáy')));
  assert.equal(values(get({mic:''})).length,2);
  const [ke,half,vd,cl]=details(r);
  near(ke,Math.LN2/6);
  near(half,0.693/ke);
  near(cl,ke*vd);
  near(peak*cl/(1-Math.exp(-ke)),600);
  for(const p of [{mic:0},{t1:1},{t2:7.99},{t2:21},{c2:12},{tau:4}])
    assert.throws(()=>get(p));
});

test('TDM · chặn liều dùng dấu phân cách hàng nghìn cả ở mô hình gốc',()=>{
  for(const [key,drug,field] of [
    ['v-book-two','vanco','dose'],['a-book-two','amikacin','dose'],
    ['v-2','vanco','dose1'],['v-2','vanco','man_dose'],['a-once','amikacin','new_dose']
  ])for(const pattern of ['1.000','1,000',' 2.500 '])
    assert.throws(()=>run(key,drug,{[field]:pattern}),/nhầm đơn vị|phân cách/);
});

test('Số hiển thị trong lịch sử giữ đúng phía của ngưỡng AUC kể cả khi làm tròn',()=>{
  const get=patch=>run('v-book-two','vanco',patch);
  const [base]=values(get());
  for(const [auc,expected] of [[399.99,'<400'],[600.01,'>600'],[650.01,'>650']]){
    const result=get({c1:38*auc/base,c2:20*auc/base});
    near(values(result)[0],auc);
    assert.ok(result.summary.includes(expected),result.summary);
  }
});

test('Đối chiếu hai biểu mẫu vancomycin khi cùng cặp mẫu được ghi theo hai mốc giờ khác nhau',()=>{
  const p=crrtExample('vanco',{vMode:'ii',vStage:'tdm'});
  const viaCrrt=evaluate(crrt,p);
  const viaTdm=run('v-book-two','vanco',{dose:600,tau:12,tinf:1,c1:30,c2:22,t1:2,t2:10.5});
  near(values(viaTdm)[0],638.6516610375952);
  near(values(viaTdm)[0],values(viaCrrt)[0]);
  near(values(viaTdm)[2],values(viaCrrt)[1]);
  assert.deepEqual([viaTdm.chart.t1,viaTdm.chart.t2],[3,11.5]);
  assert.throws(()=>run('v-book-two','vanco',{t1:3,t2:11.5}),/cùng khoảng liều/);
});

test('Mô hình cũ vẫn cho kết quả riêng và không thay thế AUC của sổ tay',()=>{
  const legacy=run('v-2','vanco',{weight:80,t1:1,t2:10.5,c1:38,c2:20,manual:false});
  near(legacy.current.auc24,715.245793292384);
  near(run('v-book-two','vanco').rows[0][1],691.1155126145);
});
