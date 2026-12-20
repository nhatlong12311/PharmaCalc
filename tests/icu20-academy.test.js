import test from 'node:test';
import assert from 'node:assert/strict';
import {routeFor,pageVisits} from '../src/navigation.js';
import {academyPath,studyHash,handbooks} from '../src/icu/academy/routes.js';
import {lessons,topics,rounds,chapters,digest,sources,initialQuery,findStudy} from '../src/icu/academy/model.js';

test('Sổ tay ICU · mỗi bài, chuyên đề, ca, chương, bản tin và bảng kiểm có đường dẫn riêng',()=>{
  const seen=new Set();
  for(const [kind,items] of Object.entries({lesson:lessons,topic:topics,round:rounds,chapter:chapters,study:digest,check:[{id:1}]})){
    for(const {id} of items){
      const hash=studyHash(kind,id);
      assert.deepEqual(routeFor(hash),{page:'icu',academy:{kind,id}});
      assert(!seen.has(hash));seen.add(hash);
    }
  }
  assert.equal(seen.size,164);
  assert.deepEqual(routeFor('#'+academyPath),{page:'icu',academy:{}});
  for(const key of ['bai-85','bai-00','bai-12/case','ho-so-k-22','accp-21','chuyen-de-34','y-van-06','cuoi-ngay-02','__proto__-01'])
    assert.deepEqual(routeFor('#'+academyPath+'/'+key),{page:'icu'});
});

test('Sổ tay ICU · tìm bài trong thẻ đang mở, quay lại đúng vị trí, không ghi câu tìm vào lịch sử',()=>{
  const history={state:null,replaceState(x){this.state=x}};
  const main={page:'icu',guide:{query:'bai 34'}};
  const visit=pageVisits(main,history);
  history.state=null;
  const library=visit(studyHash(),121);
  const state=history.state;
  assert.deepEqual(Object.keys(state),['pharmaVisit']);
  assert.equal(findStudy(initialQuery(library.studyQuery))[0].id,34);
  library.library={query:library.studyQuery,expanded:4,tab:'lesson'};
  history.state=null;
  const lesson=visit(studyHash('lesson',34),432);
  assert(lesson.studyParent);
  assert.equal(lesson.studyQuery,undefined);
  history.state=state;
  assert.equal(visit(studyHash(),211),library);
  assert.equal(library.scroll,432);
  assert.equal(library.library.query,'bai 34');
  for(const term of ['','Sổ tay ICU','Học ICU','Dashboard ICU',undefined])assert.equal(initialQuery(term),'');
});

test('Học ICU · liên kết đến đúng công cụ tra cứu, giữ 213 nguồn HTTPS',()=>{
  assert.equal(Object.keys(sources).length,213);
  for(const {url} of Object.values(sources))assert.equal(new URL(url).protocol,'https:');
  assert.equal(routeFor(handbooks[9][1]).guide.tdm,true);
  assert.equal(routeFor(handbooks[10][1]).guide.open,'crrt');
  assert.equal(routeFor(handbooks[23][1]).guide.open,'hepatic');
});
