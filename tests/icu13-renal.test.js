import test from 'node:test';
import assert from 'node:assert/strict';
import tools,* as eq from '../src/special/renal.js';
import {activeValues,evaluate} from '../src/icu/core.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
const get=id=>tools.find(t=>t.id==='sp-'+id);
const run=(id,extra={})=>evaluate(get(id),{...get(id).sample,...extra});
const values=(id,extra)=>run(id,extra).rows.map(r=>r[1]);

test('Sổ tay gộp · mẫu và liên kết 23 hàm của mục 9–11 và 15',()=>{
  const names=new Set();
  for(const t of tools){
    for(const f of t.functions)names.add(f);
    const sample=Object.fromEntries(Object.entries(t.sample).map(([k,v])=>[k,String(v)]));
    assert.deepEqual(evaluate(t,activeValues(t,sample)),evaluate(t,t.sample));
    assert.throws(()=>evaluate(t,{}));
  }
  assert.equal(names.size,23);
  assert.deepEqual([...names].sort(),Object.keys(eq).filter(n=>n!=='default').sort());
});

test('Mục 9.2 · mCrCl tuyệt đối, chuẩn hóa DuBois và CG theo TBW',()=>{
  const [indexed,status,cl,area,cg]=values('arc-measured');
  near(indexed,209.1152503367501);
  assert.match(status,/Đạt/);
  near(cl,218.75);
  near(area,1.809707801753247);
  near(cg,170.13888888888889);
  near(eq.crcl_measured(45,1400,0.6,480),218.75);
  const exact={scr:1,ucr:100,urine:130*area*480/(100*1.73)};
  assert.match(values('arc-measured',exact)[1],/Đạt/);
  assert.match(values('arc-measured',{...exact,urine:exact.urine-0.01})[1],/Dưới/);
  assert.equal(values('arc-measured',{age:''}).length,4);
  assert.ok(run('arc-measured',{minutes:60}).warnings.length);
  for(const invalid of [{age:17},{age:30,sex:''},{urine:'1.400'},{scr:0},{scr:53},{minutes:0},{weight:0}])
    assert.throws(()=>run('arc-measured',invalid));
});

test('Mục 9.2 · điểm Udy và ARCTIC chỉ sàng lọc khi creatinin bình thường',()=>{
  assert.deepEqual(values('arc-score'),[10,'Nguy cơ cao',9,'Nguy cơ cao']);
  assert.throws(()=>run('arc-score',{normal:'no'}));
  assert.equal(eq.arc_score(50,false,4),7);
  assert.equal(eq.arc_score(51,true,5),3);
  assert.equal(eq.arctic_score(55,0.7,true),6);
  assert.equal(eq.arctic_score(56,0.699,false),6);
  assert.equal(eq.arctic_score(75,0.7,true),5);
  assert.equal(eq.arctic_score(76,0.7,false),0);
  assert.throws(()=>run('arc-score',{msofa:-1}));
});

test('Mục 9.2 · Pea theo đúng thuốc, không giữ Css thuốc trước',()=>{
  near(values('arc-pea')[0],3.5424);
  near(values('arc-pea',{mero:16})[0],7.0848);
  near(values('arc-pea',{drug:'vanc',vanc:20})[0],3.2352);
  near(values('arc-pea',{drug:'vanc',vanc:20,crcl:130})[0],2.2608);
  assert.throws(()=>run('arc-pea',{drug:'vanc'}));
  assert.throws(()=>run('arc-pea',{mero:0}));
  assert.throws(()=>run('arc-pea',{crcl:'1.000'}));
});

test('Mục 10.2 · cân và CG, không thay BSA DuBois bằng Mosteller',()=>{
  const vals=values('obesity-size');
  near(vals[0],44.0771349862259); near(vals[1],61.466);
  near(vals[2],84.8796); near(vals[3],68.66386434590976);
  near(vals[4],2.2268666579193845);
  assert.deepEqual(vals.slice(6).map(Math.round),[150,106,86,77,116]);
  assert.equal(eq.adjbw(50,60),50);
  assert.equal(eq.adjbw(70,60,0.5),65);
  assert.equal(eq.cg_weight(50,170,true),50);
  near(eq.cg_weight(20*1.5**2,150,true),43.316);
  near(eq.cg_weight(25*1.7**2,170,false),eq.adjbw(72.25,eq.ibw(170,false)));
  assert.equal(values('obesity-size',{scr:'',egfr:''}).length,6);
  assert.throws(()=>run('obesity-size',{age:''}));
  assert.throws(()=>run('obesity-size',{weight:301}));
});

test('Mục 10.2 · so sánh theo cân, không vượt trần nạp vancomycin và colistin',()=>{
  const dose=(drug,extra={})=>values('obesity-dose',{drug,...extra});
  for(const [drug,expected] of Object.entries({pheny:[1973,1698],gent:[424],amik:[2122],enox:[120,96],
    acy:[615,849],vori:[509,340],dap:[720,509],vanc:[2400,3000]}))
    assert.deepEqual(dose(drug).slice(0,expected.length).map(Math.round),expected);
  near(dose('colistin',{css:2})[0],245.864);
  near(dose('colistin',{css:3})[0],300);
  near(dose('vanc',{weight:180})[0],3000);
  assert.throws(()=>dose('colistin'));
  assert.throws(()=>dose('enox',{weight:105}));
  assert.throws(()=>dose('vori',{weight:85}));
  assert.throws(()=>dose('gent',{weight:60}));
});

test('Mục 11.2 · nhập fu theo %, ranh giới Musteata và hiệu chỉnh theo g/dL',()=>{
  near(eq.fu_at_albumin(0.05,20),0.09523809523809523);
  near(values('albumin-fu')[0],9.523809523809523);
  assert.equal(values('albumin-fu',{vd:42.75})[1],'Đạt ngưỡng');
  assert.equal(values('albumin-fu',{vd:42.76})[1],'Dưới ngưỡng');
  for(const invalid of [{fu:0},{fu:101},{normal:0},{alb:60}])assert.throws(()=>run('albumin-fu',invalid));
  const vals=values('albumin-correct');
  near(vals[0],16);near(vals[1],26.66666666666667);near(vals[2],11.764705882352942);
  near(vals[3],9.2);near(vals[4],15);
  assert.deepEqual(values('albumin-correct',{pheny:'',ca:'',ag:-6}),[-1]);
  assert.throws(()=>run('albumin-correct',{pheny:'',ca:'',ag:''}));
  assert.throws(()=>run('albumin-correct',{alb:20}));
});

test('Mục 15.2 · phân biệt ca TBW trong sổ tay với quy tắc chọn IBW theo BMI',()=>{
  const vals=values('elder-renal',{scr:'0,6'});
  near(vals[0],51.13694444444444);
  near(vals[1],43.316);
  near(vals[3],53.125);
  near(vals[4],67.09609444991307);
  near(vals[7],90.68227895779287);
  near(vals[9],74.35216937542421);
  near(vals[11],77.23680407055578);
  near(eq.fas(0.9,39,false),107.3);
  near(eq.fas(0.9,41,false),107.3*0.988);
  const sed=values('elder-sedation');
  near(sed[0],8.08);near(sed[1],22.03);assert.equal(sed[2],'45–67,5');
  assert.deepEqual(values('elder-sedation',{sex:'M',weight:''}),[8.08]);
});

test('Mục 15.3 · ngưỡng liều theo nhãn và đơn vị CrCl riêng cho từng thuốc',()=>{
  assert.equal(values('elder-dose')[0],2.5);
  assert.equal(eq.apixaban_af_dose_mg(80,60,0.6),2.5);
  assert.equal(eq.apixaban_af_dose_mg(79,60,1.5),2.5);
  assert.equal(eq.apixaban_af_dose_mg(80,61,1.49),5);
  for(const [v,band] of [[80.01,[500,1500]],[80,[500,1000]],[50,[500,1000]],[49.99,[250,750]],[30,[250,750]],[29.99,[250,500]]])
    assert.deepEqual(eq.levetiracetam_band(v),band);
  const lev={drug:'lev'};
  assert.equal(values('elder-dose',{...lev,indexed:67.1})[0],'500–1000');
  assert.throws(()=>run('elder-dose',{...lev,absolute:67.1}));
  const enox={drug:'enox',absolute:30};
  assert.deepEqual(values('elder-dose',enox),[33.75,33.75]);
  assert.deepEqual(values('elder-dose',{...enox,weight:120}),[75,90]);
  assert.deepEqual(values('elder-dose',{...enox,absolute:29.99}),[45]);
  assert.throws(()=>run('elder-dose',{...enox,age:74}));
});
