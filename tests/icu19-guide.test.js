import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dosePrinciples} from '../src/icu/dose-principles.js';
import {guideMeropenem,urineSample} from '../src/icu/clearance-example.js';
import {clearanceReferences,clearanceRows} from '../src/icu/guide-clearance-data.js';
import {crrtDrugs} from '../src/icu/crrt-drugs.js';
import {evaluate} from '../src/icu/core.js';
import crrt,{crrtExample} from '../src/icu/crrt-form.js';
import {scoreCase} from '../src/hepatic/childPugh.js';
import {computeEstimate} from '../src/hepatic/v9/math.js';
import {routeFor} from '../src/navigation.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const lesson=id=>dosePrinciples.find(d=>d.id===id);
const collection={...crrtExample('meropenem'),weight:70,blood:200,modality:'cvvh',goal:'css',css:8,
  preFlow:0,postFlow:1750,net:0,hours:24,sc:0.9,renal:'collection',creatinineUnit:'mg',
  ...urineSample,renalBasis:'cl',renalNormal:130,outside:50};

test('CRRT · bảng tra đủ danh mục, tách trị số ngoài thận, ngoài quả lọc, chuẩn hóa và dữ liệu thiếu',()=>{
  assert.deepEqual(new Set(clearanceReferences.map(r=>r.id)),new Set(Object.keys(crrtDrugs)));
  for(const r of clearanceReferences){
    assert(clearanceRows(r.name).includes(r));
    assert(r.reference&&r.description);
    assert.equal(r.value.includes('‡'),r.kind==='nonfilter');
    if(r.kind==='missing')assert.equal(r.value,'Chưa có số riêng');
    else assert(r.authors);
  }
  for(const [id,d] of Object.entries(crrtDrugs)){
    if(d.pk?.outside?.includes('‡'))assert(clearanceReferences.some(r=>r.id===id&&r.kind==='nonfilter'));
  }
  assert.equal(clearanceRows('meropenem')[0].value,'40–60');
  assert.equal(clearanceRows('cefepime')[0].kind,'nonfilter');
  assert.equal(clearanceRows('acyclovir')[0].kind,'normalized');
  assert.equal(clearanceRows('linezolid')[0].kind,'missing');
  assert.deepEqual(clearanceRows('fluconazol').map(r=>r.kind),['model','nonfilter']);
  assert.deepEqual(clearanceRows('vancomycin').map(r=>r.kind),['nonrenal','nonfilter']);
  assert.deepEqual(clearanceRows('không có tên thuốc này'),[]);
});

test('Meropenem · mẫu 12 giờ đến tốc độ và tổng duy trì theo Css cho bốn lựa chọn',()=>{
  for(const [hours,urine,cl,dose] of [[24,true,89.25,1028.16],[18,true,82.6875,952.56],
    [24,false,76.25,878.4],[18,false,69.6875,802.8]]){
    const m=guideMeropenem(hours,urine,'css');
    assert.equal(m.crcl,urine?12:0);
    assert.equal(m.residual,urine?13:0);
    assert.equal(m.outside,50);
    assert.equal(m.total,cl);
    near(m.dose24,dose);
    const form=evaluate(crrt,{...collection,hours,renal:urine?'collection':'anuria'});
    assert.equal(form.clearance.some(s=>s[0]==='CrCl niệu'),urine);
    near(form.clearance.at(-2)[2],dose/24);
    near(form.clearance.at(-1)[2],dose);
    near(form.rows[0][1],dose);
  }
});

test('CRRT · dùng cùng đơn vị cho creatinin và không nhân 24 hai lần với AUC',()=>{
  const p={...collection,creatinineUnit:'si',ucrSI:4.2432,scrSI:176.8};
  const s=evaluate(crrt,p).clearance;
  assert.equal(s[0][0],'CrCl niệu');
  near(s[0][2],12);
  near(s.at(-1)[2],1028.16);
  const a=evaluate(crrt,{...p,drug:'custom',goal:'auc',auc:192});
  assert.deepEqual(a.clearance.at(-1)[1].slice(0,2),[192,'×']);
  near(a.clearance.at(-1)[2],1028.16);
  near(a.rows[0][1],1028.16);
});

test('Suy gan · điểm, liều còn lại và giới hạn khi không dùng Child-Pugh',()=>{
  const cp=scoreCase({bilirubin:2.4,albumin:3.2,inr:1.5,ascites:1,encephalopathy:1});
  assert.equal(cp.score,7);
  assert.equal(cp.group,'B');
  const {percent,amount}=computeEstimate({tier:2,cp:cp.group,extraction:'low',fe:0.30,
    crcl:50,pathways:{CYP3A4:1},dose:200});
  near(percent,32.5);
  near(amount,65);
  const main=lesson('hepatic').sections.flat().join(' ');
  assert(main.includes('7 điểm, thuộc nhóm B'));
  assert(main.includes('Không dùng công thức phần trăm theo Child-Pugh'));
  const second=lesson('hepatic-tiers').sections.flat().join(' ');
  assert(second.includes('32,5%')&&second.includes('65 mg/ngày'));
  for(const item of dosePrinciples.filter(d=>d.id.startsWith('hepatic')))
    assert(item.sections.some(([name])=>name.startsWith('Ví dụ ·')),item.id);
});

test('Sổ tay · đường dẫn suy gan, công cụ và nút xem ví dụ không cần mục lục',()=>{
  assert.deepEqual(routeFor('#icu/so-tay/suy-gan'),{page:'icu',guide:{open:'hepatic',doseGroup:'Suy gan'}});
  assert.equal(routeFor('#icu/hepatic').tool.id,'hepatic');
  const ui=readFileSync('src/icu/Guide.jsx','utf8');
  assert.doesNotMatch(ui,/Mục lục|guide-jump/);
  assert.match(ui,/Xem ca mô phỏng/);
});
