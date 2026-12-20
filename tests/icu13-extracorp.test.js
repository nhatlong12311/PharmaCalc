import {test} from 'node:test';
import assert from 'node:assert/strict';
import tools, * as f from '../src/special/extracorp.js';
import {activeValues,evaluate} from '../src/icu/core.js';

const tool=id=>tools.find(c=>c.id==='sp-'+id);
const run=(id,p)=>evaluate(tool(id),p);
const first=(id,p)=>run(id,p).rows[0][1];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' / '+b);

test('§§5–8 · ví dụ hiển thị, đủ tên hàm và không bỏ qua trường bắt buộc',()=>{
  const functions=new Set();
  for(const c of tools){
    const values=activeValues(c,c.sample),result=evaluate(c,values);
    for(const key of c.functions){
      assert.equal(typeof f[key],'function',key);
      functions.add(key);
    }
    assert.ok(result.rows.length&&result.steps?.length&&c.formulas.length&&c.notes.length,c.id);
    for(const field of c.fields.filter(x=>!x.optional&&(!x.show||x.show(values)))){
      assert.throws(()=>evaluate(c,{...values,[field.key]:''}),c.id+' / '+field.key);
    }
  }
  assert.equal(functions.size,15);
});

test('§5.2 · cùng thanh thải qua ba cách nhập và phân biệt ER một lượt',()=>{
  const p={filter:6,base:0.23,vd:21,hours:4,dose:500};
  const expected=1-Math.exp(-6.23*4/21);
  near(f.removed_fraction(6,0.23,21,4),expected);
  for(const data of [p,{...p,method:'er',blood:200,inlet:10,outlet:5},{...p,method:'sa',sa:0.5,qd:200}]){
    const rows=run('ihd-removal',data).rows;
    near(rows[0][1],expected*100);
    near(rows.at(-1)[1],expected*500);
  }
  assert.throws(()=>run('ihd-removal',{...p,method:'er',blood:100,inlet:5,outlet:8}));
  assert.throws(()=>run('ihd-removal',{...p,filter:0,base:0}));
  assert.throws(()=>run('ihd-removal',{...p,method:'sa',sa:1.01,qd:50}));
  const vanco=run('ihd-removal',{filter:7.2,base:0.44,vd:49,hours:4});
  assert.equal(Math.round(vanco.rows[0][1]),46);
  assert.equal(vanco.rows[3][1].toFixed(1),'4.4');
  assert.equal(Math.round(vanco.rows[4][1]),77);
  assert.equal(first('ihd-supplement',{kg:70,vdKg:'0,7',target:'17,5',after:8}),465.5);
  assert.equal(first('tpe-supplement',{kg:70,vdKg:0.7,target:17.5,after:22}),0);
});

test('§§5.4–5.5 · thời điểm, màng, nghỉ 72 giờ và mốc nồng độ PIRRT',()=>{
  assert.deepEqual(f.vancomycin_ihd(70),[1750,[700,700]]);
  assert.deepEqual(f.vancomycin_ihd(70,'sau','cao',true),[1750,[875,875]]);
  assert.deepEqual(f.vancomycin_ihd(70,'sau','thap'),[1750,[525,525]]);
  assert.deepEqual(f.vancomycin_ihd(70,'trong','thap'),[2100,[525,700]]);
  assert.deepEqual(f.vancomycin_ihd(70,'trong','cao'),[2450,[700,1050]]);
  assert.equal(first('dapto-ihd',{kg:70,pause:'usual'}),420);
  assert.equal(first('dapto-ihd',{kg:70,pause:'long'}),630);
  for(const [pre,expected] of [[19.999,'1.000 mg'],[20,'500 mg'],[30,'500 mg'],[30.01,'hoãn liều']])
    assert.equal(first('vanco-pirrt',{stage:'tdm',pre}),expected);
  assert.deepEqual(run('vanco-pirrt',{stage:'first',kg:70}).rows.map(r=>r[1]),[1400,1750,1050]);
  assert.equal(f.colistin_cba_day(),130);
  for(const [schedule,hours,expected] of [['off',0,130],['h3',3,170],['h4',4,180],['sled',8,234]])
    assert.equal(first('colistin-intermittent',{schedule,hours}),expected);
  assert.throws(()=>first('colistin-intermittent',{schedule:'sled',hours:0}));
});

test('§6.2 · Kaplan, Nadler, PV có sẵn và trần tỷ lệ toàn cơ thể',()=>{
  const p={kg:70,hct:35,volumes:1.5};
  near(first('tpe-removal',p),2.9575);
  near(first('tpe-removal',{...p,method:'nadler',height:170,sex:'M'}),3.028986805);
  near(first('tpe-removal',{...p,method:'nadler',height:170,sex:'F'}),2.761472545);
  near(first('tpe-removal',{method:'known',pv:3,vd:0.7,volumes:1.5}),100*(1-Math.exp(-1.5)));
  for(const [vdKg,volumes,expected] of [[0.15,1.5,22],[0.07,1.5,47],[0.7,1,3.8],[7,1,0.4]]){
    const fraction=first('tpe-removal',{...p,volumes,vdKg});
    assert.equal(Number(fraction.toFixed(expected<5?1:0)),expected);
  }
  for(const hct of [0,0.35,1,100])assert.throws(()=>run('tpe-removal',{...p,hct}));
});

test('§6.4 · không suy diễn liều thiếu và không giữ liều gần nhất của thuốc khác',()=>{
  for(const [kg,last,expected] of [[40,2400,1200],[59.99,3000,1500],[60,2700,1500],[99,3300,1800],[100,3000,1500],[112,3600,1800]])
    assert.equal(first('tpe-label',{drug:'ravu',kg,lastRavu:last}),expected);
  for(const [kg,last] of [[39.99,2400],[60,2400],[100,3300],[110,'3.000']])
    assert.throws(()=>run('tpe-label',{drug:'ravu',kg,lastRavu:last}));
  for(const lastEcu of [100,299,500,599.99])assert.throws(()=>run('tpe-label',{drug:'ecu',lastEcu}));
  for(const [lastEcu,expected] of [[300,300],[600,600],[900,600]])
    assert.equal(first('tpe-label',{drug:'ecu',lastEcu}),expected);
  const values=activeValues(tool('tpe-label'),{drug:'ecu',lastRavu:2700,kg:85});
  assert.deepEqual(values,{drug:'ecu'});
  assert.throws(()=>run('tpe-label',values));
  assert.equal(run('tpe-label',{drug:'gefu',kg:79.9}).rows[1][1],'Sau mỗi hai phiên');
  assert.equal(run('tpe-label',{drug:'gefu',kg:80}).rows[1][1],'Sau mỗi phiên');
  assert.equal(run('tpe-label',{drug:'cap',stage:'first'}).rows.length,2);
  assert.equal(run('tpe-label',{drug:'cap',stage:'next'}).rows.length,1);
  assert.equal(run('tpe-label',{drug:'cap',stage:'end'}).rows[1][1],30);
});

test('§7.1 · CL cột, giải phóng trở lại và tích phân hai khoảng',()=>{
  const p={blood:120,hct:30};
  near(first('column-clearance',{...p,inlet:100,outlet:10}),75.6);
  near(first('column-clearance',{...p,method:'known',er:0.28}),23.52);
  const release=run('column-clearance',{...p,inlet:10,outlet:15});
  assert.equal(release.rows[0][1],-42);
  assert.match(release.warnings.join(' '),/giải phóng/);
  assert.throws(()=>run('column-clearance',{...p,method:'known',er:0.9,total:70}));
  assert.throws(()=>run('column-clearance',{...p,inlet:0,outlet:10}));
  near(first('column-mass',{...p,periods:'two',delta1:8,hours1:1,delta2:3,hours2:3}),85.68);
  near(first('column-mass',{...p,periods:'one',delta1:8,hours1:1,delta2:3,hours2:3}),40.32);
});

test('§§8.1–8.4 · ngưỡng giữ thuốc, BMI 22, trần TBW, SOFA sửa đổi và UFH',()=>{
  for(const [logp,binding,risk] of [[2.1,71,'cao'],[2,71,'khó đoán'],[3,70,'khó đoán'],[-1,29,'thấp'],[1,25,'khó đoán'],[0,30,'khó đoán']])
    assert.equal(first('ecmo-risk',{logp,binding}),risk);
  assert.throws(()=>run('ecmo-risk',{logp:3,binding:105}));
  near(first('ecmo-dilution',{vd:49,prime:0.5,before:15}),15*49/49.5);
  assert.equal(first('ecmo-amikacin',{kg:70,balance:'negative'}),1750);
  for(const [bmi,kg,expected] of [[22,70,2100],[21.99,70,2450],[28,135,3600]])
    assert.equal(first('ecmo-amikacin',{kg,bmi,balance:'positive'}),expected);
  assert.throws(()=>run('ecmo-amikacin',{kg:70,balance:'positive'}));
  near(first('ecmo-argatroban',{msofa:10}),0.42);
  near(first('ecmo-argatroban',{msofa:20}),0.30);
  assert.throws(()=>run('ecmo-argatroban',{msofa:0.5}));
  assert.equal(first('ecmo-ufh',{kg:70}),'3500–7000');
});
