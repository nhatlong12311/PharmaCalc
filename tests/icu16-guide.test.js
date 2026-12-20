import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dosePrinciples} from '../src/icu/dose-principles.js';
import {tdmPrinciples} from '../src/icu/tdm-principles.js';
import {progressLink,studyURL} from '../src/icu/guide-links.js';
import {matchesText} from '../src/icu/catalog.js';
import {routeFor} from '../src/navigation.js';

test('Sổ tay · giữ nguyên đường dẫn máy tính, thêm các nguyên tắc có nguồn',()=>{
  assert.deepEqual(routeFor('#icu'),{page:'icu'});
  assert.equal(routeFor('#icu/crrt').tool.id,'crrt');
  assert.equal(routeFor('#icu/icu-tdm').category,'icu-tdm');
  assert.deepEqual(dosePrinciples.slice(0,4).map(x=>x.id),['common','crrt','hepatic','renal']);
  const all=[...dosePrinciples,...tdmPrinciples];
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  for(const {id,title,subtitle,keywords,sections,source} of all){
    assert.match(id,/^[a-z0-9-]+$/);
    assert.ok([title,subtitle,keywords,source].every(x=>typeof x==='string'&&x.trim()),id);
    assert.ok(sections.length>=3&&sections.every(([label,text])=>label&&text.length>20),id);
    assert.equal(new Set(sections.map(x=>x[0])).size,sections.length);
  }
  assert.ok(matchesText(dosePrinciples[2].title,'suy gan'));
  assert.ok(matchesText(dosePrinciples[3].title,'suy than'));
});
test('TDM · mỗi thuốc có cách lấy mẫu, diễn giải, lưu ý và tham chiếu',()=>{
  const groups=new Set(tdmPrinciples.map(x=>x.group));
  assert.equal(groups.size,5);
  assert.equal(tdmPrinciples.length,39);
  for(const {sections,group} of tdmPrinciples){
    assert.ok(group);
    assert.deepEqual(sections.map(x=>x[0]),['Khi cần theo dõi','Lấy mẫu','Đọc kết quả','Kiểm tra lại']);
  }
  const body=id=>tdmPrinciples.find(x=>x.id==='tdm-'+id).sections.flat().join(' ');
  assert.match(body('vancomycin'),/cuối truyền/);
  assert.match(body('gentamicin'),/bắt đầu truyền/);
  for(const id of ['gentamicin','amikacin']){
    assert.ok(body(id).includes('6–8 giờ'));
    assert.ok(body(id).includes('Cmax/MIC ≥8–10'));
  }
  assert.match(body('vancomycin-crrt'),/không có liều xen giữa/);
  assert.match(body('digoxin'),/dưới 0,9/);
  assert.match(body('warfarin'),/INR/);
  for(const letter of ['A','C'])for(let n=1;n<=8;n++)
    assert.ok(tdmPrinciples.some(x=>x.source.includes(letter+n)),letter+n);
});
test('Sổ tay ICU · chỉ tạo liên kết chuyển mã bài và mã ca hợp lệ, không gửi dữ liệu khác',()=>{
  const link=progressLink(JSON.stringify({cases:['M01','E03'],lessons:['01.01','Đ01'],name:'demo'}));
  assert.equal(link,studyURL+'#tien-do=M01,E03~01.01,%C4%9001');
  assert.equal(new URL(link).search,'');
  for(const raw of [null,'', '{}','{"cases":[],"lessons":[]}','{"cases":["E03&name=abc"],"lessons":[]}', '{"cases":[],"lessons":["note"]}'])
    assert.equal(progressLink(raw),'');
  const wrapper=readFileSync('android/src/MainActivity.java','utf8');
  assert.ok(wrapper.includes(studyURL));
  for(const path of ['dist/index.html','dist/PharmaDesk.html','dist/sw.js']){
    const content=readFileSync(path,'utf8');
    assert.doesNotMatch(content,/icu-learning-frame|const HANDBOOK=|icu-lab\.(zip|js)|icu-resource|data-study-back/);
    if(path.endsWith('.html'))assert.ok(content.includes(studyURL));
  }
});
