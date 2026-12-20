import test from 'node:test';
import assert from 'node:assert/strict';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {evaluate,initialValues,visibleFields} from '../src/icu/core.js';
import {searchGroups} from '../src/icu/catalog.js';
import {reading} from '../src/icu/reading.js';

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
  near(details(r,'CL quả lọc trung bình'),0.7*(1.1*8400/9400+1)*20/24);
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

test('Vancomycin CRRT §2, §3.1, §4.1 · Vd tùy chọn không thay liều nạp theo cân nặng',()=>{
  const r=run('ci','initial',{initialVd:'51,5'});
  near(details(r,'Bán thải dự đoán'),15.28782987735296);
  near(details(r,'Vd theo cân nặng'),51.5/80);
  near(details(r,'Css đích × Vd (chỉ đối chiếu)'),1133);
  assert.equal(number(r,'Liều nạp tham khảo'),'1600–2000');
  assert.deepEqual(run('ci','initial',{initialVd:undefined}).rows,r.rows);
  const ii=run('ii','initial',{initialVd:51.5});
  near(details(ii,'Bán thải dự đoán'),15.28782987735296);
  assert.equal(details(ii,'Css đích × Vd (chỉ đối chiếu)'),undefined);
  for(const stage of ['tdm','start','stop'])
    assert.deepEqual(run('ci',stage,{initialVd:0}),run('ci',stage));
  for(const initialVd of [32,112])
    assert.doesNotMatch(run('ci','initial',{initialVd}).warnings.join(' '),/Vd nằm ngoài/);
  assert.match(run('ci','initial',{initialVd:140}).warnings.join(' '),/Vd nằm ngoài.*3000 mg/);
  assert.throws(()=>run('ci','initial',{initialVd:0}),/Vd/);
});

test('Vancomycin CRRT §3.1–3.2 · liều sau TDM phải truyền đủ lâu và ngắn hơn khoảng liều',()=>{
  const label='Truyền tối thiểu nếu giữ khoảng liều';
  assert.equal(details(run('ii','tdm'),label),60);
  const short=run('ii','tdm',{infusion:.5,t1:2,dose:300});
  assert.equal(details(short,label),60);
  assert.match(short.warnings.join(' '),/ít nhất 60 phút/);
  const adjusted=run('ii','tdm',{c1:15,c2:11});
  assert.equal(details(adjusted,label),94);
  assert.match(adjusted.warnings.join(' '),/ít nhất 94 phút/);
  const impossible=run('ii','tdm',{c1:1.5,c2:1.1});
  assert.equal(number(impossible,'Nếu giữ khoảng 12 giờ'),undefined);
  assert.match(impossible.warnings.join(' '),/Không thể giữ khoảng liều cũ/);
  assert.throws(()=>run('ii','tdm',{planDose:1200,planInterval:2}),/ngắn hơn/);
});

test('Vancomycin CRRT §3.1, §4 · không quy ra mL/giờ khi vượt 10 mg/phút',()=>{
  const high=run('ci','tdm',{rate:601,css:22,planDaily:14401});
  assert.equal(number(high,'Tốc độ bơm tương ứng'),undefined);
  assert.equal(read(high.comparison,'Bơm theo liều đối chiếu'),undefined);
  assert.doesNotMatch(high.caveat,/giữ nguyên tốc độ/);
  assert.match(high.warnings.join(' '),/vượt 10 mg\/phút/);
  const highByRatio=run('ci','tdm',{rate:500,css:15});
  assert.equal(number(highByRatio,'Tốc độ bơm tương ứng'),undefined);
  const edge=run('ci','tdm',{rate:600,css:22,planDaily:14400});
  near(number(edge,'Tốc độ bơm tương ứng'),150);
  near(read(edge.comparison,'Bơm theo liều đối chiếu'),150);
  assert.throws(()=>run('ci','tdm',{rate:'1.000'}),/Nhập 1000/);
});

test('Vancomycin CRRT §6.3 · thay đổi chức năng thận sau ngừng, giữ đủ chữ số',()=>{
  for(const [crcl,cl,rate,daily] of [[15.6,.864504,19.019088,432.252],[25,1.2531,27.5682,626.55],[40,1.8732,41.2104,936.6]]){
    const ci=run('ci','stop',{crcl});
    near(details(ci,'CL sau tính toán'),cl);
    near(number(ci,'Tốc độ lý thuyết'),rate);
    near(run('ii','stop',{crcl}).rows[0][1],daily);
  }
  const anuria=run('ci','stop',{renal:'anuria'});
  near(details(anuria,'CL sau tính toán'),.2196);
  assert.match(anuria.warnings.join(' '),/3,66.*14–17/);
});

test('Vancomycin CRRT §6.3 · ngừng 4 giờ mỗi ngày với CL đo và CL dự đoán',()=>{
  // 41,7 mg/giờ × 24. Tách CL ngoài quả lọc từ TDM 1,88 − 1,47
  // trước khi áp dụng 20/24 cho phần lọc, không nhân hệ số vào CL toàn phần.
  const planDaily=41.7*24;
  const off=run('ci','stop',{stopSource:'measured',priorCl:1.88,clSource:'cl',
    dilution:'post',priorMatched:'yes',effluent:2100,sc:.7});
  const measured=run('ci','start',{hours:20,clSource:'cl',priorCl:details(off,'CL sau tính toán'),planDaily});
  near(details(measured,'CL sau tính toán'),1.635);
  near(read(measured.comparison,'Css dự kiến'),25.504587155963307);
  const predicted=run('ci','initial',{hours:20,planDaily});
  near(details(predicted,'CL sau tính toán'),2.089504);
  near(read(predicted.comparison,'Css dự kiến'),19.956889290472766);
});

test('Vancomycin CRRT · hiển thị đúng phía của ngưỡng dù chỉ lệch dưới độ chính xác hiển thị',()=>{
  for(const [css,expected] of [[19.9999,'<480'],[20,'480'],[25,'600'],[25.0001,'>600'],[27.084,'>650']]){
    const r=run('ci','tdm',{css});
    assert.equal(reading(r.rows[0]),expected);
  }
  const r=run('ci','tdm',{css:22,rate:600.0001,bagDose:1250.02});
  assert.equal(reading(r.rows.find(row=>row[0]==='Tốc độ hiện tại')),'>600');
  assert.equal(reading(r.details.find(row=>row[0]==='Nồng độ sau pha')),'>5');
});

test('Ngừng hẳn CRRT · TDM phải cùng giai đoạn với CL máy, không dùng giờ chạy của ngày khác',()=>{
  for(const vMode of ['ci','ii']){
    const prior=crrtExample('vanco',{vMode,vStage:'stop',stopSource:'measured'});
    assert.ok(!visibleFields(crrt,prior).some(f=>f.key==='hours'));
    const stopped=evaluate(crrt,{...prior,hours:12,renal:'known',crcl:100});
    near(details(stopped,'CL quả lọc khi chạy'),1.47);
    near(details(stopped,'CL quả lọc sau ngừng'),0);
    near(details(stopped,'CL sau tính toán'),.41);
    near(stopped.rows[0][1],.41*(vMode==='ci'?22*24:500));
    assert.match(stopped.warnings.join(' '),/Ngoại suy.*đo lại nồng độ/);
    assert.throws(()=>evaluate(crrt,{...prior,priorMatched:''}),/TDM trước ngừng/);
    assert.throws(()=>evaluate(crrt,{...prior,priorMatched:'no'}),/gián đoạn/);
    const urine=run(vMode,'stop',{priorCl:1.88,hours:12,effluent:2100,sc:.7});
    near(details(urine,'CL sau tính toán'),.864504);
    assert.equal(details(urine,'CL quả lọc khi chạy'),undefined);
  }
});

test('Ngừng hẳn CRRT · hệ số chặn Matzke ở CrCl 0 không tạo liều, bơm hoặc lịch dùng',()=>{
  for(const mode of ['ci','ii'])for(const renal of ['anuria','known']){
    const result=run(mode,'stop',{renal,crcl:0,planDaily:1000,planDose:500,planInterval:12});
    assert.deepEqual(result.rows,[['Liều sau ngừng CRRT','Cần TDM']]);
    assert.equal(result.comparison,undefined);
    near(details(result,'CL sau tính toán'),.2196);
    assert.match(result.caveat,/hệ số chặn/);
  }
});

test('Ngừng hẳn CRRT · không quy đổi sang tốc độ bơm kể cả khi còn thông số túi từ bước trước',()=>{
  for(const stopSource of ['urine','measured']){
    const prior=crrtExample('vanco',{vMode:'ci',vStage:'stop',stopSource});
    assert.ok(!visibleFields(crrt,prior).some(f=>['bagDose','bagVolume'].includes(f.key)));
    assert.equal(prior.bagDose,undefined);
    const result=evaluate(crrt,{...prior,priorCl:1.471,bagDose:1000,bagVolume:250,planDaily:500});
    assert.equal(details(result,'Nồng độ sau pha'),undefined);
    assert.ok(![...result.rows,...(result.comparison||[])].some(row=>row[2]==='mL/giờ'));
    if(stopSource==='measured'){
      near(details(result,'CL sau tính toán'),.001);
      assert.match(result.warnings.join(' '),/sai số nhỏ/);
    }
  }
});
