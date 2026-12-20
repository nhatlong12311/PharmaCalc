import test from 'node:test';
import assert from 'node:assert/strict';
import aux from '../src/hepatic/v9/aux.js';
import {activeValues,evaluate,visibleFields} from '../src/icu/core.js';

const byId=new Map(aux.map(c=>[c.id,c]));
const run=(id,input)=>evaluate(byId.get(id),input);
const values=(id,input)=>run(id,input).rows.map(([,value])=>value);
const first=(id,input)=>values(id,input)[0];

test('15 independent tools expose runnable examples and Vietnamese traces',()=>{
  assert.equal(byId.size,15);
  assert.equal(aux.length,15);
  assert.ok(!byId.has('pct_dose'));
  for(const calc of aux){
    const sample=Object.fromEntries(Object.entries(calc.sample).map(([k,v])=>[k,String(v).replace('.',',')]));
    const data=activeValues(calc,sample);
    const result=evaluate(calc,data);
    assert.ok(calc.sampleNote&&calc.notes.length&&calc.formulas.length,calc.id);
    assert.ok(result.steps.length&&result.warnings.length,calc.id);
    assert.doesNotMatch(result.steps.join(' '),/NaN|Infinity|undefined/);
    assert.throws(()=>evaluate(calc,{}),Error,calc.id);
    assert.equal(new Set(calc.fields.map(f=>f.key)).size,calc.fields.length);
    for(const f of visibleFields(calc,data)){
      assert.throws(()=>evaluate(calc,{...data,[f.key]:''}),Error,calc.id+' / '+f.key);
      assert.throws(()=>evaluate(calc,{...data,[f.key]:'-1'}),Error,calc.id+' / '+f.key);
    }
  }
});

test('12.8 · six IV extraction examples and three intervals, with no double B:P correction',()=>{
  for(const [input,expected] of [
    [{cl:54.6,bp:0.74},0.82],
    [{cl:16.98,bp:0.564},0.335],
    [{cl:30.12,cl_mau:true},0.335],
    [{cl:73.8,fe:0.01,bp:1.01},0.804],
    [{cl:10,fe:0.36},0.071],
    [{cl:2.16,cl_mau:true},0.024]
  ])assert.equal(first('e_gan',input),expected);
  for(const [cl,expected] of [[30,[0.333,0.606]],[37.44,[0.416,0.756]],[39,[0.433,0.788]]])
    assert.deepEqual(values('khoang_e',{cl,hong_cau:'no'}),expected);
  const whole={cl:'30,12',bp:0,cl_mau:true};
  assert.equal(first('e_gan',whole),0.335);
  assert.ok(!('bp' in activeValues(byId.get('e_gan'),whole)));
  assert.throws(()=>run('e_gan',{cl:91}),/vượt 1/);
  assert.throws(()=>run('e_gan',{cl:20,bp:0}));
  assert.throws(()=>run('e_gan',{cl:20,fe:36}));
  assert.throws(()=>run('khoang_e',{cl:20,hong_cau:'other'}),/hồng cầu/);
  assert.throws(()=>run('khoang_e',{cl:20,hong_cau:'no',hct:1}),/Hct/);
  assert.match(run('khoang_e',{cl:51,hong_cau:'no'}).warnings.join(' '),/vượt 1/);
});

test('13.3 · shunt and unbound fraction retain the original unrounded return values',()=>{
  assert.equal(first('f_oral_xo_gan',{E:0.8,f_shunt:0.5}),0.6);
  assert.equal(first('f_oral_xo_gan',{E:1,f_shunt:0}),0);
  assert.equal(first('f_oral_xo_gan',{E:1,f_shunt:1}),1);
  assert.ok(Math.abs(first('fu_moi',{fu:0.05,alb:20})-2/21)<1e-15);
  assert.throws(()=>run('f_oral_xo_gan',{E:0.8,f_shunt:50}));
  assert.throws(()=>run('fu_moi',{fu:0,alb:20}));
  assert.throws(()=>run('fu_moi',{fu:0.05,alb_bt:0,alb:20}));
});

test('14.7–14.9 · seven plasma exchange calls use unrounded vascular fraction',()=>{
  for(const [vd,expected] of [[20,0.095],[50,0.038],[7,0.271],[14,0.135],[49,0.039],[13.9,0.136],[45.5,0.042]])
    assert.deepEqual(values('tpe_loai_bo',{v_trao_doi:3,v_huyet_tuong:3,vd}),[0.632,expected]);
  assert.throws(()=>run('tpe_loai_bo',{v_trao_doi:3,v_huyet_tuong:3,vd:1}),/Vd/);
});

test('14.7 · cefiderocol tiers round as Python, clearance does not round effluent first',()=>{
  for(const [q,rounded,dose] of [
    [2,2,'1,5 g mỗi 12 giờ'],[2.05,2,'1,5 g mỗi 12 giờ'],[2.051,2.1,'2 g mỗi 12 giờ'],
    [2.5,2.5,'2 g mỗi 12 giờ'],[3.05,3,'2 g mỗi 12 giờ'],[3.1,3.1,'1,5 g mỗi 8 giờ'],
    [4.05,4,'1,5 g mỗi 8 giờ'],[4.1,4.1,'2 g mỗi 8 giờ']
  ])assert.deepEqual(values('cefiderocol_crrt',{dich_thai:q}),[dose,rounded]);
  const warnings=run('cefiderocol_crrt',{dich_thai:'2,05'}).warnings.join(' ');
  assert.match(warnings,/giữa hai bậc/);
  assert.match(warnings,/chưa được kiểm chứng/);
  assert.deepEqual(values('cl_cefiderocol_crrt',{dich_thai:2.5}),[2.13,3.43]);
  assert.deepEqual(values('cl_cefiderocol_crrt',{dich_thai:2.05}),[1.84,3.14]);
  assert.throws(()=>run('cefiderocol_crrt',{dich_thai:0}));
});

test('14.8 · fluconazole applies Python rounding to the unrounded clearance, only for anuric post-filter cases',()=>{
  const input={dich_thai:2,dieu_kien:'yes'};
  assert.deepEqual(values('fluconazol_crrt',input),[2.11,870]);
  assert.deepEqual(values('fluconazol_crrt',{...input,dich_thai:3}),[3.07,1266]);
  assert.match(run('fluconazol_crrt',{...input,dich_thai:3}).warnings.join(' '),/1200/);
  assert.deepEqual(values('fluconazol_crrt',{...input,dich_thai:2.005}),[2.11,872]);
  for(const invalid of [{dieu_kien:'other'},{sc:96},{lieu_chuan:'1.000'},{cl_khoe:0}])
    assert.throws(()=>run('fluconazol_crrt',{...input,...invalid}));
});

test('14.9 · four hypothermia coefficients preserve input units and exclude drugs outside the Python mapping',()=>{
  for(const [thuoc,expected] of [['propofol',23.1],['fentanyl',16.5],['morphin',21.3],['midazolam',19.8]]){
    const [,rate,units]=run('toc_do_ha_than_nhiet',{thuoc,toc_do:30,don_vi:'mcg/kg/phút'}).rows[0];
    assert.equal(rate,expected);
    assert.equal(units,'mcg/kg/phút');
  }
  assert.throws(()=>run('toc_do_ha_than_nhiet',{thuoc:'phenytoin',toc_do:30,don_vi:'mg/giờ'}));
});

test('14.9 · levetiracetam follows the four exact ratio examples, including 907 mg rather than prose rounding',()=>{
  for(const [dich_thai,cl_ngoai_than,expected] of [
    [1.75,1.476,[3.03,75,752]],[2.45,1.476,[3.66,91,907]],[3.01,1.476,[4.15,103,1030]],[1.75,0.738,[2.3,57,569]]
  ])assert.deepEqual(values('levetiracetam_crrt',{dich_thai,cl_ngoai_than,bu_dich:'post'}),expected);
  const input={dich_thai:1.75,bu_dich:'post'};
  assert.match(run('levetiracetam_crrt',{...input,cl_ngoai_than:0.738}).warnings.join(' '),/giả định/);
  assert.deepEqual(values('levetiracetam_crrt',{...input,cl_than_ton_du:1}),[4.03,100,1000]);
  assert.throws(()=>run('levetiracetam_crrt',{...input,bu_dich:'other'}));
  assert.throws(()=>run('levetiracetam_crrt',{...input,can_nang:0}));
});

test('14.10 · calcium warning follows the actual ratio, including below-threshold values displayed as 2.50',()=>{
  const ratio=(ca_toan_phan,ca_ion)=>run('ty_so_calci',{ca_toan_phan,ca_ion});
  assert.equal(ratio(2.6,0.95).rows[0][1],2.74);
  assert.match(ratio(2.6,0.95).warnings[0],/Nghi tích lũy/);
  assert.match(ratio(2.5,1).warnings[0],/Nghi tích lũy/);
  assert.equal(ratio(2.4999,1).rows[0][1],2.5);
  assert.match(ratio(2.4999,1).warnings[0],/dưới 2,5/);
  assert.throws(()=>ratio(2.6,0));
  assert.throws(()=>ratio(0.95,2.6));
});

test('14.10 · citrate load, pump, post-filter amount and argatroban conversion examples',()=>{
  for(const [lieu,load] of [[4,24],[3,18],[2.5,15]])
    assert.equal(first('tai_citrat',{lieu,luu_luong_mau:100}),load);
  assert.equal(first('toc_do_bom_citrat',{lieu:4,luu_luong_mau:100,nong_do_dung_dich:136}),176.5);
  for(const [phan_bi_loai,left] of [[0.5,12],[0.75,6],[1,0],[0,24]])
    assert.equal(first('citrat_den_benh_nhan',{tai:24,phan_bi_loai}),left);
  for(const [lieu,rate] of [[0.5,2.1],[0.2,0.84],[0.1,0.42]])
    assert.equal(first('argatroban_ml_gio',{lieu,can_nang:70}),rate);
  assert.equal(first('argatroban_ml_gio',{lieu:'0,2',can_nang:70,nong_do:2}),0.42);
  assert.throws(()=>run('citrat_den_benh_nhan',{tai:24,phan_bi_loai:50}));
  assert.throws(()=>run('toc_do_bom_citrat',{lieu:4,luu_luong_mau:100,nong_do_dung_dich:0}));
  assert.throws(()=>run('argatroban_ml_gio',{lieu:0.2,can_nang:70,nong_do:0}));
  assert.throws(()=>run('argatroban_ml_gio',{lieu:0.0001,can_nang:70}),/quá nhỏ/);
});
