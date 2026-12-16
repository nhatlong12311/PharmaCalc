import test from 'node:test';
import assert from 'node:assert/strict';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate,initialValues,visibleFields} from '../src/icu/core.js';
import {searchGroups} from '../src/icu/catalog.js';

const sample=(vMode,vStage,other={})=>({...crrtExample('vanco',{vMode,vStage}),...other});
const run=(...args)=>evaluate(crrt,sample(...args));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const read=(rows,key)=>rows.find(([label])=>label===key)?.[1];
const details=(r,key)=>read(r.details,key);
const number=(r,key)=>read(r.rows,key);

test('Vancomycin CRRT · một mục duy nhất, tám ví dụ và lịch sử tái lập được',()=>{
  for(const q of ['vancomycin','vanco crrt','truyen lien tuc','Matzke','Css']){
    const entries=searchGroups(q).flatMap(g=>g.items);
    assert.equal(entries.filter(c=>c.id==='crrt').length,1,q);
  }
  const init=initialValues(crrt);
  for(const vMode of ['ci','ii'])for(const vStage of ['initial','tdm','start','stop']){
    const p=sample(vMode,vStage);
    const r=evaluate(crrt,p);
    assert.deepEqual(evaluate(crrt,JSON.parse(JSON.stringify(p))),r);
    assert.equal(Boolean(r.chart),vStage==='tdm');
    assert.ok(r.details.length);
    const keys=visibleFields(crrt,{...init,...p}).map(f=>f.key);
    assert.equal(keys.includes('sc'),['initial','start'].includes(vStage));
    assert.equal(keys.includes('crcl'),['initial','stop'].includes(vStage));
    assert.equal(keys.includes('vWeight'),vStage==='initial');
    assert.equal(keys.includes('vd'),vMode==='ci'&&vStage==='tdm');
    assert.equal(keys.includes('normal'),false);
    assert.throws(()=>evaluate(crrt,{drug:'vanco',vMode,vStage}));
  }
});

test('Vancomycin CRRT §2, §6 · đơn vị CL, liều nạp, Sc và khoảng dịch thải',()=>{
  const r=run('ci','initial');
  near(details(r,'CL ngoài quả lọc (Matzke)'),0.864504);
  near(details(r,'CL quả lọc trung bình'),1.47);
  near(details(r,'CL sau tính toán'),2.334504);
  near(number(r,'Tốc độ lý thuyết'),51.359088);
  near(r.rows[0][1],1232.618112);
  assert.equal(number(r,'Liều nạp tham khảo'),'1600–2000');
  const measured=run('ci','initial',{scMode:'sample',ufLevel:14,serumLevel:20,sc:9});
  assert.deepEqual(measured,r);
  assert.throws(()=>run('ci','initial',{scMode:'sample',ufLevel:22,serumLevel:20}),/Sc/);
  near(run('ii','initial').rows[0][1],1167.252);
  assert.equal(number(run('ci','initial',{vWeight:170}),'Liều nạp tham khảo'),'3000');
  for(const flow of [1600,2000,2100]){
    const r=run('ii','initial',{effluent:flow});
    assert.equal(r.details.some(([s])=>s.includes('20–25 mL/kg')),flow<=2000);
  }
});

test('Vancomycin CRRT §3.1 · thời gian truyền tối thiểu cho từng đầu khoảng liều nạp',()=>{
  for(const mode of ['ci','ii']){
    const standard=run(mode,'initial');
    assert.equal(details(standard,'Truyền nạp 1600 mg tối thiểu'),160);
    assert.equal(details(standard,'Truyền nạp 2000 mg tối thiểu'),200);
    const light=run(mode,'initial',{vWeight:30});
    assert.equal(details(light,'Truyền nạp 600 mg tối thiểu'),60);
    assert.equal(details(light,'Truyền nạp 750 mg tối thiểu'),120);
    assert.equal(details(run(mode,'initial',{vWeight:71}),'Truyền nạp 1775 mg tối thiểu'),178);
    assert.equal(details(run(mode,'initial',{vWeight:'80,4'}),'Truyền nạp 2010 mg tối thiểu'),201);
    const capped=run(mode,'initial',{vWeight:160});
    assert.equal(details(capped,'Truyền nạp 3000 mg tối thiểu'),300);
    assert.equal(capped.details.filter(([name])=>name.startsWith('Truyền nạp')).length,1);
  }
});

test('Vancomycin CRRT · hiệu chỉnh pha loãng và thời gian đúng một lần, dùng CrCl niệu',()=>{
  const r=run('ci','initial',{flowMode:'parts',dialysate:1000,replacement:1000,net:100,hours:20,
    dilution:'pre',blood:200,hct:30,preFlow:1000,renal:'collection',creatinineUnit:'si',
    ucrSI:'3,536',scrSI:'141,44',volume:900,duration:24});
  near(details(r,'CrCl niệu'),15.625);
  near(details(r,'CL quả lọc trung bình'),1.47*8400/9400*20/24);
  near(details(r,'CL ngoài quả lọc (Matzke)'),(3.66+.689*15.625)*.06);
  assert.ok(r.warnings.some(s=>s.includes('ngừng')));
  assert.match(r.warnings.join(' '),/SC.*pha loãng.*thẩm tách/);
  assert.throws(()=>run('ci','initial',{dilution:'pre',blood:200,hct:'0,3',preFlow:1000}),/Hct/);
  near(details(run('ci','initial',{renal:'anuria',crcl:200}),'CL ngoài quả lọc (Matzke)'),.2196);
});

test('Vancomycin CRRT · không đọc dấu phân cách hàng nghìn thành dấu thập phân',()=>{
  for(const [mode,stage,keys] of [
    ['ci','start',['priorDose','priorAuc']],
    ['ci','initial',['bagDose','bagVolume','planDaily']],
    ['ii','tdm',['dose','planDose']]
  ]){
    for(const key of keys)for(const input of ['1.000','1,000','1.250'])
      assert.throws(()=>run(mode,stage,{[key]:input}),/Nhập 1000/,key+' '+input);
  }
  const r=run('ci','initial',{bagDose:'1000',bagVolume:'250,0',sc:'0,700'});
  near(number(r,'Tốc độ bơm tương ứng'),12.839772);
});

test('Vancomycin CRRT §5 · đổi trạng thái lọc không cộng hoặc trừ CL hai lần',()=>{
  const start=run('ci','start');
  near(details(start,'CL thực trước thay đổi'),.9);
  near(details(start,'CL sau tính toán'),2.37);
  near(number(start,'Tốc độ lý thuyết'),52.14);
  assert.equal(number(start,'Liều nạp tham khảo'),undefined);
  const stop=run('ci','stop',{sc:1,effluent:9000});
  near(details(stop,'CL sau tính toán'),.864504);
  near(number(stop,'Tốc độ lý thuyết'),19.019088);
  const prior=crrtExample('vanco',{vMode:'ii',vStage:'stop',stopSource:'measured'});
  near(evaluate(crrt,prior).rows[0][1],205);
  near(evaluate(crrt,{...prior,clSource:'auc',priorDose:1200,priorAuc:500}).rows[0][1],465);
  for(const priorCl of [1,1.47])assert.throws(()=>evaluate(crrt,{...prior,priorCl}),/CL thực phải lớn hơn/);
});

test('Vancomycin CRRT §5 · thu CrCl niệu trong 2–6 giờ khi ngừng lọc',()=>{
  const collection=duration=>({renal:'collection',volume:25*duration,duration,ucr:37.44,scr:1});
  for(const duration of [2,4,6]){
    const r=run('ii','stop',collection(duration));
    near(details(r,'CrCl niệu'),15.6);
    assert.ok(!r.warnings.some(w=>w.includes('nước tiểu')));
  }
  assert.throws(()=>run('ii','stop',collection(1.9)),/2 giờ/);
  assert.ok(run('ci','stop',collection(8)).warnings.some(w=>w.includes('2–6 giờ')));
  assert.ok(run('ci','initial',collection(4)).warnings.some(w=>w.includes('dưới 8 giờ')));
});

test('Vancomycin CRRT §6.2 · AUC và tốc độ đo, bơm ở liều lý thuyết và phương án riêng',()=>{
  const r=run('ci','tdm',{effluent:9000,sc:7,crcl:100,css:'26,6'});
  near(r.rows[0][1],638.4);
  near(number(r,'Tốc độ lý thuyết'),41.35338345864661);
  near(number(r,'Tốc độ bơm tương ứng'),10.338345864661653);
  near(read(r.comparison,'Bơm theo liều đối chiếu'),10.416666666666666);
  near(read(r.comparison,'AUC₂₄ dự kiến'),532);
  assert.equal(r.chart.kind,'continuous');
  assert.equal(r.aucStatus.tone,'review');
  assert.equal(run('ci','tdm',{planDaily:undefined}).comparison.length,0);
  assert.equal(number(run('ci','tdm',{bagDose:undefined,bagVolume:undefined}),'Tốc độ bơm tương ứng'),undefined);
  for(const css of [20,23,25]){
    const within=run('ci','tdm',{css});
    assert.equal(within.aucStatus.tone,'ok');
    near(number(within,'Tốc độ hiện tại'),50);
    assert.equal(number(within,'Tốc độ lý thuyết'),undefined);
  }
});

test('Vancomycin CRRT §6.1 · ngắt quãng, cả hai mẫu tính từ đầu truyền',()=>{
  const r=run('ii','tdm');
  near(r.rows[0][1],638.6516610375952);
  near(r.rows[1][1],939.479275799895);
  near(read(r.comparison,'AUC₂₄ dự kiến'),532.2097175313293);
  assert.equal(r.chart.kind,'intermittent');
  assert.equal(r.chart.t1,3);
  assert.equal(r.chart.t2,11.5);
  assert.equal(r.aucStatus.tone,'review');
});

test('Vancomycin CRRT · chặn dữ liệu thiếu, sai điều kiện hoặc chưa xác nhận',()=>{
  for(const vMode of ['ci','ii']){
    for(const stable of ['no',''])assert.throws(()=>run(vMode,'tdm',{stable}),/ổn định/);
  }
  for(const p of [{css:40.1},{line:'same'},{line:''},{bagDose:undefined},{bagVolume:undefined},
    {bagVolume:90},{rate:0},{cssTarget:19}])assert.throws(()=>run('ci','tdm',p));
  assert.ok(run('ci','tdm',{bagVolume:100}).warnings.some(s=>s.includes('hạn chế dịch')));
  assert.ok(run('ci','tdm',{css:31}).warnings.some(s=>s.includes('650')));
  for(const p of [{t1:1.99},{t2:12.1},{c2:31},{planInterval:undefined},{planDose:undefined},
    {planDose:1500,planInterval:2},{aucTarget:610}])assert.throws(()=>run('ii','tdm',p));
});
