import test from 'node:test';
import assert from 'node:assert/strict';
import {dosePrinciples} from '../src/icu/dose-principles.js';
import {tdmPrinciples} from '../src/icu/tdm-principles.js';
import {practiceFor,practiceText,relatedCases,lessonTools} from '../src/icu/guide-practice.js';
import {lookupEntries,lookupText,sourcesFor,filterRecords} from '../src/icu/guide-sources.js';
import {routeFor,toolPath} from '../src/navigation.js';
import {intermittentTdm} from '../src/icu/vanco-tdm.js';
import special from '../src/special/book.json' with {type:'json'};

const lessons=[...dosePrinciples,...tdmPrinciples];
const cases=lessons.filter(item=>item.id!=='crrt');
const slug=id=>'#icu/so-tay/'+id.replace(/^tdm-/,'tdm/');
const get=id=>lessons.find(d=>d.id===id);
test('64 bài ngoài CRRT có bảng riêng, ca gốc, biến thể, theo dõi và nguồn',()=>{
  assert.equal(cases.length,64);
  assert.equal(new Set(cases.map(item=>item.example?.title||practiceFor(item.id).title)).size,64);
  for(const item of cases){
    const {id,example}=item;
    const p=practiceFor(id);
    assert.ok(p.ref&&p.alt.title&&p.rows.length>=3,id);
    assert.ok(p.steps.length>=3&&p.alt.steps.length>=2,id);
    for(const row of [...p.rows,...p.steps,...p.alt.steps]){
      assert.equal(row.length,2,id);
      assert.ok(row.every(v=>typeof v==='string'&&v.trim()),id);
    }
    for(const branch of [p,p.alt]){
      assert.match(branch.steps.flat().join(' '),/\d/,id);
      assert.ok(branch.result&&practiceText(id).includes(branch.result),id);
    }
    assert.ok(p.alt.monitor&&(p.monitor||example?.repeat),id);
    assert.doesNotMatch(practiceText(id),/NaN|Infinity|undefined|\[object Object\]/);
    if(!example)assert.ok(lookupEntries(item).some(s=>s.blocks.some(b=>b.rows)),id);
  }
});
test('Mỗi tình huống ICU 4–20 mở đủ tiểu mục và đủ 127 dòng bảng từng thiếu',()=>{
  const ids=['crrt','ihd','tpe','adsorption','ecmo','arc','weight','albumin','burns','shock','temperature','frailty','pregnancy','cardiac','transplant','neuro','hematology'];
  for(const [i,id] of ids.entries()){
    const sources=sourcesFor(get(id));
    for(const s of special.sections.filter(s=>s.key.startsWith((i+4)+'.')))
      assert.ok(sources.some(x=>x.name==='ICU'&&x.key===s.key),s.key);
  }
  const missingBefore=['5.4','5.5','6.4','8.3','13.3','16.3','17.3','19.3','20.3'];
  const counts=missingBefore.map(key=>lookupEntries(get(ids[parseInt(key)-4]))
    .find(x=>x.name==='ICU'&&x.key===key).blocks.find(b=>b.rows).rows.length-1);
  assert.deepEqual(counts,[34,14,4,18,17,11,13,7,9]);
});
test('Bảng tra giữ tiêu đề, đơn vị và ghi chú sau khi lọc, không sửa sách',()=>{
  const ihd=get('ihd');
  const {blocks}=lookupEntries(ihd).find(s=>s.key==='5.4');
  const all=blocks.find(b=>b.rows).rows;
  const filtered=filterRecords(blocks,'VANCOMYCIN').find(b=>b.rows).rows;
  assert.equal(filtered[0],all[0]);
  assert.ok(filtered.length>1&&filtered.length<all.length);
  assert.equal(all.length,35);
  assert.match(lookupText(ihd),/vancomycin/i);
  assert.equal(filterRecords(blocks,'xyz12345').find(b=>b.rows).rows.length,1);
  assert.equal(filterRecords(blocks,''),blocks);
  const note={text:'Lưu ý về đơn vị'};
  assert.equal(filterRecords([note,...blocks],'thuốc')[0],note);
});
test('Liên kết nội bộ chỉ nhận đúng bài công khai, không nhận dữ liệu người bệnh',()=>{
  for(const {id} of lessons){
    assert.equal(routeFor(slug(id)).guide.open,id);
    assert.equal(routeFor(slug(id)+'?dose=55').guide,undefined);
    if(relatedCases[id])assert.equal(routeFor(slug(relatedCases[id])).guide.open,relatedCases[id]);
    const tool=lessonTools[id];
    if(tool){
      const dest=routeFor('#'+toolPath(tool));
      assert.equal(dest.tool?.id||dest.page,tool);
    }
  }
  assert.equal(lessonTools['tdm-tobramycin'],undefined);
});
test('Đối chiếu hai AUC vancomycin, liều theo nồng độ, giờ lấy và đổi đơn vị',()=>{
  const v=practiceFor('tdm-vancomycin');
  for(const [c1,c2,branch] of [[35,18,v],[28,14,v.alt]]){
    const r=intermittentTdm({dose:1000,interval:12,infusion:2,t1:3,t2:12,c1,c2,aucTarget:500});
    assert.ok(branch.steps.flat().join(' ').includes(r.auc.toLocaleString('vi-VN',{maximumFractionDigits:1})));
  }
  assert.ok(practiceText('arc').includes((45*1400/(0.6*480)).toFixed(2).replace('.',',')));
  assert.ok(practiceText('tdm-heparin').includes(((18-2)*70/(25000/250)).toString().replace('.',',')+' mL/giờ'));
  assert.match(practiceText('tdm-argatroban'),/100 giây/);
  assert.ok(practiceText('tdm-enoxaparin').includes((40+10)+' mg'));
  assert.match(practiceText('tdm-fluconazol'),/400 mg mỗi 12 giờ/);
  assert.match(practiceText('hepatic-monitoring'),/0,738/);
  assert.match(practiceText('neuro'),/10 phút/);
  assert.match(practiceText('tdm-mtor'),/everolimus/i);
  assert.match(practiceText('tdm-echinocandin'),/caspofungin/i);
  assert.match(practiceText('tdm-beta-lactam'),/piperacilin/i);
});
