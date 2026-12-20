import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const js=readFileSync(new URL('../dist/transfer.js',import.meta.url),'utf8');
function load(hash,accept){
 const store=new Map([['icu-lab-vi.2','{"T02":true}'],['icu-viet-pulmcritcare-1','["M01"]']]);
 let prompt=false,clean=false;
 runInNewContext(js,{
   location:{hash,pathname:'/',search:''},
   history:{replaceState(a,b,c){assert.equal(c,'/');clean=true}},
   confirm(){assert.equal(clean,true);prompt=true;return accept},
   localStorage:{getItem:key=>store.get(key),setItem:(key,val)=>store.set(key,val)}
 });
 return {clean,prompt,cases:JSON.parse(store.get('icu-lab-vi.2')),lessons:JSON.parse(store.get('icu-viet-pulmcritcare-1'))};
}
test('Chỉ nhập mã hợp lệ khi đồng ý, gộp với tiến độ trên máy',()=>{
 const hash='#tien-do=E03,M01~M01,01.01,%C4%9001';
 assert.deepEqual(load(hash,true),{clean:true,prompt:true,cases:{T02:true,E03:true,M01:true},lessons:['M01','01.01','Đ01']});
 assert.deepEqual(load(hash,false),{clean:true,prompt:true,cases:{T02:true},lessons:['M01']});
 for(const invalid of ['bad','bad~','I30~','~01.99','~%'])
   assert.deepEqual(load('#tien-do='+invalid,true),{clean:true,prompt:false,cases:{T02:true},lessons:['M01']});
 assert.equal(load('#E03',true).clean,false);
});

const courseKey='pharmacalc.icu.course.completed.v1';
function loadCourse(hash,accept,initial){
 const store=new Map([['icu-lab-vi.2','{"T02":true}'],['icu-viet-pulmcritcare-1','["M01"]']]);
 if(initial!==undefined)store.set(courseKey,initial);
 const events=[];
 runInNewContext(js,{
   location:{hash,pathname:'/doc/',search:'?vi=1'},
   history:{replaceState(a,b,url){assert.equal(url,'/doc/?vi=1');events.push('clean')}},
   confirm(message){events.push('confirm');assert.match(message,/PharmaCalc/);return accept},
   alert(){events.push('alert')},
   localStorage:{
    getItem(key){assert.equal(key,courseKey);return store.get(key)??null},
    setItem(key,value){assert.equal(key,courseKey);events.push('save');store.set(key,value)}
   }
 });
 assert.equal(store.get('icu-lab-vi.2'),'{"T02":true}');
 assert.equal(store.get('icu-viet-pulmcritcare-1'),'["M01"]');
 return {events,raw:store.get(courseKey)};
}
test('Nhập bài dược ICU chỉ sau khi xóa mã khỏi địa chỉ và được xác nhận',()=>{
 const hash='#nhap-duoc=1,2,84,1';
 assert.deepEqual(loadCourse(hash,true),{events:['clean','confirm','save'],raw:'[1,2,84]'});
 assert.deepEqual(loadCourse(hash,true,'[2,3,3]'),{events:['clean','confirm','save'],raw:'[2,3,1,84]'});
 for(const answer of [false,undefined,'yes']){
  assert.deepEqual(loadCourse(hash,answer,'[7]'),{events:['clean','confirm'],raw:'[7]'});
 }
 const all=Array.from({length:84},(_,i)=>i+1);
 assert.deepEqual(JSON.parse(loadCourse('#nhap-duoc='+all.join(','),true).raw),all);
});
test('Từ chối cả danh sách nếu có mã bài dược sai và giữ nguyên liên kết khác',()=>{
 for(const bad of ['','0','01','1,084','1,85','1,-2','1,2.0','1e1','+3','5%20','1, 2','1,,3','2,',',1','1,4~2','1,#','%','1,'.repeat(1600)+'2']){
  assert.deepEqual(loadCourse('#nhap-duoc='+bad,true,'[5]'),{events:['clean'],raw:'[5]'},bad);
 }
 for(const hash of ['#E03','#nhap-duoc','#nhap-duoc-khac=1','']){
  assert.deepEqual(loadCourse(hash,true,'[5]'),{events:[],raw:'[5]'});
 }
});
test('Không ghi đè tiến độ dược đã lưu khi định dạng hay mã bài không hợp lệ',()=>{
 for(const raw of ['','not-json','null','true','1','"x"','{}','[1,0]','[85]','[1.5]','[1,"2"]','[null]','[true]']){
  assert.deepEqual(loadCourse('#nhap-duoc=1,84',true,raw),{events:['clean','confirm','alert'],raw});
 }
});
