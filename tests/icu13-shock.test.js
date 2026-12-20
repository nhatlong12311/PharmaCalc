import test from 'node:test';
import assert from 'node:assert/strict';
import {activeValues,evaluate,visibleFields} from '../src/icu/core.js';
import tools from '../src/special/shock.js';

const calc=id=>tools.find(c=>c.id==='sp-'+id);
const run=(id,p)=>evaluate(calc(id),p);
const values=(id,p)=>run(id,p).rows.map(r=>r[1]);
const near=(v,w)=>assert.ok(Math.abs(v-w)<1e-9,v+' vs '+w);

test('ICU gộp · Ví dụ mục 1, 12–14 đi qua biểu mẫu và không dùng trường ẩn',()=>{
  assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);
  for(const tool of tools){
    const sample=Object.fromEntries(Object.entries(tool.sample).map(([key,v])=>[key,String(v)]));
    const active=activeValues(tool,sample);
    assert.deepEqual(active,sample);
    assert.deepEqual(evaluate(tool,sample),evaluate(tool,tool.sample));
    assert.ok(evaluate(tool,sample).steps.length&&tool.notes.length&&tool.formulas.length);
    for(const f of visibleFields(tool,active)){
      if(!f.optional)assert.throws(()=>evaluate(tool,{...active,[f.key]:''}),tool.id+' / '+f.key);
      assert.throws(()=>evaluate(tool,{...active,[f.key]:'NaN'}),tool.id+' / '+f.key);
    }
  }
});

test('ICU gộp · AUC, Css, hàm truyền liên tục ở mục 25',()=>{
  const daily=values('maintenance',{mode:'infusion',cl:'19,2',css:16});
  near(daily[0],7.3728);
  near(daily[1],7372.8);
  near(values('maintenance',{mode:'css',cl:19.2,daily:daily[1]})[0],16);
  near(values('maintenance',{mode:'auc',cl:8.68,auc:500})[0],4340);
  for(const cl of ['1,000','e1',0,-1])assert.throws(()=>run('maintenance',{mode:'auc',cl,auc:500}));
  assert.throws(()=>run('maintenance',{mode:'css',cl:8,daily:'2.000'}));
});

test('ICU gộp · Bỏng 40% TBSA, 70 kg, quy tắc số mười và giới hạn',()=>{
  const fluid=p=>values('burn-fluid',{kg:70,tbsa:40,...p});
  assert.deepEqual(fluid({mode:'aba'}),[5600,350,175,35]);
  assert.deepEqual(fluid({mode:'parkland'}),[11200,700,350,35]);
  assert.deepEqual(fluid({mode:'ten',rounded:40}),[400,35]);
  assert.deepEqual(fluid({mode:'ten',rounded:40,kg:100}),[600,50]);
  for(const tbsa of [0.4,19.99,101])assert.throws(()=>fluid({mode:'aba',tbsa}));
  assert.throws(()=>fluid({mode:'ten',rounded:42}));
  assert.throws(()=>fluid({mode:'ten',rounded:40,kg:83}));
});

test('ICU gộp · Shi, Jeon giữ CL chưa làm tròn, Hill dùng đủ ba ngưỡng',()=>{
  const burn=p=>values('burn-pk',{crcl:160,...p});
  const [cl,mg,byWeight]=burn({mode:'vanc',kg:70,auc:500});
  near(cl,8.681463797109933);
  near(mg,4340.731898554966);
  near(byWeight,62.01045569364238);
  assert.deepEqual(burn({mode:'vanc'}),[cl]);
  const [pip,g]=burn({mode:'pip',days:10,css:16});
  near(pip,19.247212121212124);
  near(g,pip*16*24/1000);
  near(burn({mode:'pip',days:10,css:64})[1],4*g);
  assert.throws(()=>burn({mode:'pip',days:10,crcl:1,css:16}));
  const hill=p=>run('burn-pk',{mode:'hill',kg:70,age:40,scr:0.8,crcl:80,...p}).rows[0];
  assert.deepEqual(hill({}).slice(1),[1050,'mg mỗi 6 giờ']);
  for(const p of [{age:41},{scr:0.81}])assert.equal(hill(p)[2],'mg mỗi 8 giờ');
  for(const p of [{age:17},{crcl:79.9},{scr:88.4}])assert.throws(()=>hill(p));
});

test('ICU gộp · Vd, đỉnh, dịch và trần nạp vancomycin trong sốc',()=>{
  near(values('load-peak',{mode:'load',target:64,vd:0.41,kg:70})[0],1836.8);
  for(const vd of [0.29,0.48])near(values('load-peak',{mode:'peak',vd,dose:7})[0],7/vd);
  assert.throws(()=>run('load-peak',{mode:'peak',vd:0,dose:7}));
  const loading=(kg,dose)=>values('resuscitation',{mode:'vanc',kg,dose})[0];
  assert.deepEqual([20,25,35].map(dose=>loading(70,dose)),[1400,1750,2450]);
  assert.equal(loading(120,35),3000);
  assert.throws(()=>loading(70,40));
  assert.equal(values('resuscitation',{mode:'fluid',fluidKg:70})[0],2100);
});

test('ICU gộp · Liều theo cân, noradrenalin base và vasopressin không lẫn đơn vị',()=>{
  const nor=calc('pressor-pump').sample;
  assert.deepEqual(values('pressor-pump',nor),[13.125,17.5,80]);
  const vaso={mode:'vaso',vasoDose:'0,03',units:20,ml:50};
  near(values('pressor-pump',{...nor,...vaso})[0],4.5);
  near(values('pressor-pump',{mode:'other',kg:70,dose:0.355,conc:200})[0],7.455);
  const edited=activeValues(calc('pressor-pump'),{...nor,mode:'vaso'});
  assert.equal(edited.kg,undefined);
  assert.equal(edited.norDose,undefined);
  assert.throws(()=>run('pressor-pump',edited));
  assert.throws(()=>run('pressor-pump',{...nor,ml:0}));
  assert.throws(()=>run('pressor-pump',{mode:'other',kg:70,dose:0.25,conc:0}));
});

test('ICU gộp · Mục 14.2 và 25, tỷ lệ CL khi hạ thân nhiệt và số liệu ở người',()=>{
  const fraction=(temp,pct)=>values('cooling',{mode:'cyp',temp,pct})[1];
  near(fraction(33,7),0.74805201);
  near(fraction(33,22),0.37015056);
  assert.equal(fraction(37.5,7),1);
  assert.throws(()=>fraction(29,7));
  assert.throws(()=>fraction(33,0.07));
  near(values('cooling',{mode:'fentanyl',fentanyl:105})[0],105*726/1331);
  near(values('cooling',{mode:'propofol',propofol:210})[0],210*2046/2665);
  near(values('cooling',{mode:'morphin',morphin:3})[0],3*1201/1687);
  assert.equal(values('cooling',{mode:'ufh',ufh:1260})[0],'579,6–718,2');
  assert.throws(()=>run('cooling',{mode:'ufh',ufh:'1.260'}));
  assert.throws(()=>run('cooling',{mode:'propofol',fentanyl:105}));
});
