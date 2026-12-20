// Only the explicit migration link carries progress. Clear the fragment before
// navigation and merge known IDs locally, keeping any work done in this app.
(()=>{
 const coursePrefix='#nhap-duoc=';
 const prefix=location.hash.startsWith(coursePrefix)?coursePrefix:'#tien-do=';
 if(!location.hash.startsWith(prefix))return;
 const fragment=location.hash.slice(prefix.length);
 history.replaceState(null,'',location.pathname+location.search);
 if(prefix===coursePrefix){
  if(!fragment||fragment.length>3000)return;
  const valid=id=>Number.isInteger(id)&&id>=1&&id<=84;
  const ids=fragment.split(',').map(Number);
  if(!ids.every(valid)||ids.join(',')!==fragment)return;
  const incoming=new Set(ids);
  if(confirm('Nhập tiến độ '+incoming.size+' bài dược ICU từ PharmaCalc? Các bài đã hoàn thành ở đây vẫn được giữ.')!==true)return;
  try{
   const key='pharmacalc.icu.course.completed.v1';
   const saved=JSON.parse(localStorage.getItem(key)??'[]');
   if(!Array.isArray(saved)||!saved.every(valid))throw new Error();
   const merged=new Set([...saved,...incoming]);
   localStorage.setItem(key,JSON.stringify([...merged]));
   if(typeof document!=='undefined')document.documentElement.dataset.importedCourse='true';
  }catch{alert('Không thể gộp tiến độ học dược ICU. Kiểm tra dữ liệu đã lưu và quyền lưu của trình duyệt rồi mở lại liên kết từ PharmaCalc.')}
  return;
 }
 let data;
 try{data=decodeURIComponent(fragment)}catch{return}
 if(data.length>3000||data.split('~').length!==2)return;
 const validCases=new Set('M01 M02 M03 M04 M05 M06 M07 M08 M09 M10 M11 M12 M13 M14 M15 M16 M17 M18 M19 M20 T01 T02 T03 T04 T05 T06 T07 T08 T09 T10 T11 T12 T13 T14 T15 T16 T17 T18 T19 T20 E01 E02 E03 E04 E05 E06 E07 E08 E09 E10 E11 E12 E13 E14 E15 E16 E17 E18 E19 E20 E21 E22 E23 E24 E25 E26 E27 E28 E29 E30 I01 I02 I03 I04 I05 I06 I07 I08 I09 I10 I11 I12 I13 I14 I15 I16'.split(' '));
 const validLessons=new Set('01.00 01.01 01.02 01.03 01.04 01.05 01.06 01.07 01.08 02.00 02.01 02.02 02.03 02.04 02.05 02.06 02.07 02.08 02.09 02.10 02.11 02.12 02.13 02.14 03.00 03.01 03.02 03.03 03.04 03.05 03.06 03.07 03.08 03.09 03.10 03.11 03.12 03.13 03.14 03.15 03.16 03.17 03.18 03.19 03.20 03.21 04.00 04.01 04.02 04.03 04.04 04.05 04.06 04.07 04.08 04.09 04.10 05.00 05.01 05.02 05.03 05.04 05.05 05.06 05.07 05.08 05.09 06.00 06.01 06.02 06.03 06.04 07.00 07.01 07.02 07.03 07.04 07.05 07.06 07.07 07.08 08.00 08.01 08.02 08.03 08.04 08.05 08.06 09.00 09.01 09.02 09.03 09.04 09.05 09.06 09.07 09.08 10.00 10.01 10.02 10.03 10.04 10.05 10.06 10.07 10.08 10.09 11.00 11.01 11.02 11.03 11.04 11.05 11.06 12.00 12.01 12.02 12.03 12.04 12.05 12.06 12.07 13.00 13.01 13.02 13.03 13.04 14.00 14.01 14.02 14.03 14.04 14.05 14.06 14.07 14.08 14.09 14.10 14.11 14.12 14.13 14.14 14.15 15.00 15.01 15.02 15.03 15.04 16.00 16.01 16.02 16.03 17.00 17.01 17.02 17.03 18.00 18.01 18.02 18.03 19.00 19.01 19.02 20.00 20.01 20.02 20.03 21.00 21.01 21.02 21.03 21.04 21.05 21.06 21.07 21.08 21.09 21.10 21.11 21.12 21.13 21.14 21.15 21.16 21.17 21.18 21.19 21.20 21.21 21.22 21.23 21.24 21.25 21.26 21.27 21.28 21.29 21.30 21.31 21.32 21.33 21.34 21.35 21.36 21.37 21.38 21.39 21.40 21.41 21.42 21.43 21.44 21.45 21.46 21.47 22.00 22.01 22.02 22.03 22.04 22.05 22.06 22.07 22.08 22.09 22.10 22.11 22.12 23.00 23.01 23.02 23.03 23.04 23.05 K01 K02 K03 K04 K05 K06 K07 K08 K09 K10 K11 K12 K13 K14 K15 K16 K17 K18 K19 K20 K21 Đ01 Đ02 Đ03 Đ04 Đ05 Đ06 Đ07 Đ08 Đ09 Đ10 Đ11 Đ12 Đ13 Đ14 Đ15 Đ16 Đ17 Đ18 Đ19 Đ20 M01 M02 M03 M04 M05 M06 M07 M08 M09 M10 M11 M12 M13 M14 M15 M16 M17 M18 M19 M20 T01 T02 T03 T04 T05 T06 T07 T08 T09 T10 T11 T12 T13 T14 T15 T16 T17 T18 T19 T20 E01 E02 E03 E04 E05 E06 E07 E08 E09 E10 E11 E12 E13 E14 E15 E16 E17 E18 E19 E20 E21 E22 E23 E24 E25 E26 E27 E28 E29 E30 I01 I02 I03 I04 I05 I06 I07 I08 I09 I10 I11 I12 I13 I14 I15 I16 P01 P02 P03 P04 P05 P06 P07 P08'.split(' '));
 const [cases,lessons]=data.split('~').map(s=>[...new Set(s.split(',').filter(Boolean))]);
 if(!cases.every(id=>validCases.has(id))||!lessons.every(id=>validLessons.has(id))||!cases.length&&!lessons.length)return;
 if(!confirm('Nhập tiến độ từ PharmaCalc gồm '+lessons.length+' bài và '+cases.length+' ca? Các bài và ca đã hoàn thành ở đây vẫn được giữ.'))return;
 try{
  const caseKey='icu-lab-vi.2', lessonKey='icu-viet-pulmcritcare-1';
  const done=JSON.parse(localStorage.getItem(caseKey)||'{}');
  const read=new Set(JSON.parse(localStorage.getItem(lessonKey)||'[]'));
  for(const id of cases)done[id]=true;
  for(const id of lessons)read.add(id);
  localStorage.setItem(caseKey,JSON.stringify(done));
  localStorage.setItem(lessonKey,JSON.stringify([...read]));
 }catch{alert('Không thể lưu hết tiến độ. Kiểm tra quyền lưu dữ liệu của trình duyệt rồi mở lại liên kết từ PharmaCalc.')}
})();
