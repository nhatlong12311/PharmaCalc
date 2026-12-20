import test from 'node:test';
import assert from 'node:assert/strict';
import {activeValues,evaluate,visibleFields} from '../src/icu/core.js';
import tools from '../src/special/patients.js';

const tool=id=>tools.find(t=>t.id==='sp-'+id);
const run=(id,changes={})=>evaluate(tool(id),{...tool(id).sample,...changes});
const values=(...args)=>run(...args).rows.map(r=>r[1]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);

test('Tình huống ICU C · các ví dụ §§16–20 đều chạy qua biểu mẫu, đủ bước và đơn vị',()=>{
  assert.equal(new Set(tools.map(c=>c.id)).size,tools.length);
  for(const c of tools){
    const sample=activeValues(c,Object.fromEntries(Object.entries(c.sample).map(([k,v])=>[k,String(v)])));
    const r=evaluate(c,sample);
    assert.ok(c.id.startsWith('sp-')&&c.formulas.length&&c.notes.length&&r.steps.length,c.id);
    assert.ok(r.rows.every(([label,v])=>label&&(Number.isFinite(v)||typeof v==='string')),c.id);
    assert.doesNotMatch(JSON.stringify(r),/undefined|NaN|Infinity/);
    for(const {key,optional} of visibleFields(c,sample))if(!optional){
      assert.throws(()=>evaluate(c,{...sample,[key]:''}),undefined,c.id+' missing '+key);
      assert.throws(()=>evaluate(c,{...sample,[key]:'123xyz'}),undefined,c.id+' invalid '+key);
    }
  }
});

test('16 · CG không làm tròn creatinin, tách loại cân và điều kiện dùng thuốc',()=>{
  assert.deepEqual(values('pregnancy-cg').map(v=>+v.toFixed(1)),[150.6,181.8]);
  assert.equal(values('pregnancy-cg',{scr:'0,8',current:''})[0].toFixed(1),'94.1');
  assert.throws(()=>run('pregnancy-cg',{scr:88.4}));
  assert.throws(()=>run('pregnancy-cg',{age:17}));
  assert.deepEqual(values('pregnancy-drug'),[1400]);
  assert.deepEqual(values('pregnancy-drug',{kg:150}),[2000]);
  assert.deepEqual(values('pregnancy-drug',{drug:'ufh'}),[5600,1260]);
  assert.deepEqual(values('pregnancy-drug',{drug:'gent',kg:58}),[290]);
  assert.deepEqual(values('pregnancy-drug',{drug:'enox'}),[70]);
});

test('16 · tổng MgSO4 24 giờ, các trần trên nhãn và RID theo đơn vị lít',()=>{
  assert.deepEqual(values('ob-mgso4'),[28]);
  const high=run('ob-mgso4',{load:6,rate:2});
  assert.equal(high.rows[0][1],54);
  assert.match(high.warnings[0],/Vượt trần/);
  assert.match(run('ob-mgso4',{renal:'yes'}).warnings[0],/vượt trần 20 g\/48/);
  near(values('rid')[0],2.1);
  near(values('rid',{volume:'0,1'})[0],1.4);
  assert.throws(()=>run('rid',{daily:0}));
});

test('17 · CPO thường và hiệu chỉnh, PAPi, VIS không dùng nhầm đơn vị',()=>{
  const [power,corrected,index,papi]=values('cardiac-power',{rap:10,pas:35,pad:15});
  near(power,180/451);
  near(corrected,150/451);
  near(index,3/1.81);
  near(papi,2);
  assert.throws(()=>run('cardiac-power',{pas:35}));
  assert.throws(()=>run('cardiac-power',{rap:0,pas:35,pad:15}));
  assert.deepEqual(values('vis'),[15]);
  assert.equal(values('vis',{dopamine:1,milrinone:0.2,epinephrine:0.03,vasopressin:'0,0004'})[0],25);
  assert.throws(()=>evaluate(tool('vis'),{}));
  assert.throws(()=>run('vis',{milrinone:-1}));
  assert.deepEqual(values('furosemide-dose'),[200]);
});

test('17 · milrinon khớp các mốc trong bảng và giữ giá trị hai đầu',()=>{
  const expected=[[0,.20],[5,.20],[10,.23],[20,.28],[30,.33],[35,.355],[40,.38],[50,.43],[60,.43]];
  for(const [indexed,rate] of expected)near(values('milrinone-label',{indexed})[0],rate);
  const [rate,pump,low,high]=values('milrinone-label');
  near(rate,.355);near(pump,7.455);near(low,1.3125);near(high,2.625);
  assert.equal(values('milrinone-label',{indexed:9.9}).length,1);
  assert.equal(values('milrinone-label',{indexed:51}).length,1);
  assert.throws(()=>run('milrinone-label',{concentration:0}));
  assert.throws(()=>run('milrinone-label',{kg:''}));
});

test('18 · tương tác riêng từng azol, không gán mức mặc định khi thiếu dữ liệu',()=>{
  for(const azole of ['vori','posa']){
    near(values('cni-azole',{azole})[0],10/3);
    assert.equal(values('cni-azole',{drug:'csa',csa:400,azole})[0],azole==='vori'?200:300);
  }
  for(const azole of ['isa','flu'])assert.throws(()=>run('cni-azole',{azole}));
  const c=tool('cni-azole');
  const p=activeValues(c,{...c.sample,drug:'csa'});
  assert.equal(p.tac,undefined);
  assert.throws(()=>evaluate(c,p));
  near(values('transplant-conversion')[0],2.5);
  near(values('transplant-conversion',{mode:'xr'})[0],8);
  near(values('transplant-conversion',{mode:'ec',mmf:1000})[0],720);
  assert.throws(()=>run('transplant-conversion',{mode:'ec',mmf:'1.000'}));
});

test('18 · ganciclovir theo CrCl tuyệt đối, lịch dưới 10 chỉ sau lọc, cotrim theo TMP',()=>{
  for(const [crcl,mg,interval] of [[70,350,12],[69.9,175,12],[50,175,12],[49.9,175,24],[25,175,24],[24.9,87.5,24],[10,87.5,24]]){
    assert.deepEqual(values('ganciclovir',{crcl}),[mg,'Mỗi '+interval+' giờ']);
  }
  assert.throws(()=>run('ganciclovir',{crcl:9}));
  assert.throws(()=>run('ganciclovir',{crcl:0,after:'no'}));
  assert.deepEqual(values('ganciclovir',{crcl:'9,9',after:'yes'}),[87.5,'Ba lần mỗi tuần sau lọc máu']);
  assert.deepEqual(values('cotrim-pcp'),['1050–1400']);
  for(const crcl of [15,30])assert.deepEqual(values('cotrim-pcp',{crcl}),['525–700']);
  assert.throws(()=>run('cotrim-pcp',{crcl:14.9}));
});

test('19 · ESETT và lorazepam theo cân, giữ trần và đơn vị PE',()=>{
  for(const [drug,amount,limit] of [['lorazepam',4,4],['levetiracetam',4200,4500],['fosphenytoin',1400,1500],['valproat',2800,3000]]){
    assert.equal(values('esett',{drug})[0],amount);
    assert.equal(values('esett',{drug,kg:120})[0],limit);
  }
  assert.equal(values('esett',{drug:'lorazepam',kg:35})[0],3.5);
  const fos=run('esett',{drug:'fosphenytoin'}).rows;
  assert.equal(fos[0][2],'mg PE');
  assert.ok(fos[0][1]/fos[1][1]<=150);
  assert.match(run('esett',{drug:'valproat'}).warnings[0],/carbapenem/);
});

test('19 · thẩm thấu, khoảng trống và tải theo lượng mannitol chưa làm tròn',()=>{
  assert.deepEqual(values('neuro-osm'),[296,24]);
  assert.deepEqual(values('neuro-osm',{measured:''}),[296]);
  const [load,mannitol,three,concentrated]=values('osm-load');
  near(load,192.5);near(mannitol,35);near(three,192.5/1.026);near(concentrated,192.5/8);
  assert.throws(()=>run('osm-load',{dose:2}));
});

test('19 · đảo ngược warfarin, enoxaparin ở hai phía của từng ngưỡng',()=>{
  for(const [inr,expected] of [[1.99,0],[2,1750],[3.99,1750],[4,2450],[6,2450],[6.01,3500]]){
    assert.equal(values('pcc-warfarin',{inr})[0],expected);
    near(values('pcc-warfarin',{inr,kg:150})[0],expected*100/70);
  }
  for(const [hours,expected] of [[0,50],[8,50],[8.01,40],[12,40],[12.01,0]]){
    assert.equal(values('protamine',{hours})[0],expected);
  }
  assert.throws(()=>run('protamine',{hours:-1}));
});

test('20 · MASCC, Lee, tocilizumab và glucarpidase theo các ví dụ trong sổ tay',()=>{
  assert.deepEqual(values('mascc'),[16,'Nguy cơ cao']);
  assert.deepEqual(values('mascc',{hypotension:'no'}),[21,'Từ 21 điểm']);
  assert.equal(values('mascc',{hypotension:'no',burden:'mild',outpatient:'yes'})[0],26);
  assert.equal(values('mascc',{age:60})[0],14);
  const [cl,vd,css]=values('meropenem-lee');
  near(cl,12.125);near(vd,14.6*70/61);near(css,6000/24/cl);
  assert.throws(()=>run('meropenem-lee',{crcl:0}));
  assert.equal(values('meropenem-lee',{daily:''}).length,2);
  assert.deepEqual(values('tocilizumab-crs',{kg:29}),[348,232]);
  assert.deepEqual(values('tocilizumab-crs',{kg:30}),[240]);
  assert.deepEqual(values('tocilizumab-crs'),[560]);
  assert.deepEqual(values('tocilizumab-crs',{kg:110}),[800]);
  assert.deepEqual(values('glucarpidase'),[3500]);
});
