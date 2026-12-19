// Readable GitHub edition generated only from the Vietnamese teaching dataset.
// The app and the offline reader reuse that dataset directly.
import {mkdir,writeFile} from 'node:fs/promises';
import {weeks,lessons,topics,chapters,rounds,workshops,digest,checklist,sources,
  relatedTopics,relatedStudies,num,weekOf} from '../src/icu/academy/model.js';
const folder='docs/icu-academy';
await mkdir(folder,{recursive:true});
const write=(name,body)=>writeFile(folder+'/'+name+'.md',body.trim()+'\n');
const note='> Dành cho tự học dược lâm sàng ICU người lớn. Tất cả ca và số liệu lâm sàng minh họa đều giả định. Kiểm tra nguồn, chế phẩm, đơn vị và quy trình bệnh viện với ê-kíp. Không sử dụng làm y lệnh hoặc tự chỉnh thiết bị.';
const menu='[Mục lục](README.md) · [Chuyên đề](chuyen-de.md) · [ACCP 2023](accp.md) · [Hồ sơ K](ho-so-k.md) · [Y văn](y-van.md) · [Cuối ngày](cuoi-ngay.md)';
const top=(title)=>'# '+title+'\n\n'+menu+'\n\n'+note+'\n\n';
const anchor=id=>'<a name="'+id+'"></a>\n\n';
const list=(items,f=x=>x)=>items.length?items.map((x,i)=>'- '+f(x,i)).join('\n')+'\n\n':'';
const chapterLink=n=>'[Chương '+num(n)+' · '+chapters[n-1].title+'](accp.md#chuong-'+n+')';
const topicLink=t=>'[CĐ '+num(t.id)+' · '+t.title+'](chuyen-de.md#cd-'+t.id+')';
const studyLink=s=>'['+s.title+'](y-van.md#yv-'+s.id+')';
const lessonLink=n=>'[Bài '+num(n)+' · '+lessons[n-1].title+'](tuan-'+num(weekOf(n))+'.md#bai-'+n+')';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const detail=(q,a)=>'<details>\n<summary>'+esc(q)+'</summary>\n\n'+esc(a)+'\n\n</details>\n\n';
const refs=ids=>'#### Nguồn đối chiếu\n\n'+list([...new Set(ids)],k=>'['+sources[k].label+'](<'+sources[k].url+'>)');
function table(rows){
  const row=r=>'| '+r.map(cell=>esc(cell).replaceAll('|','\\|')).join(' | ')+' |\n';
  return row(rows[0])+row(rows[0].map(()=>'---'))+rows.slice(1).map(row).join('')+'\n';
}
function blocks(items){
  return items.map(b=>{
    if(typeof b==='string')return esc(b)+'\n\n';
    if(Array.isArray(b))return (b[0]==='heading'?'### ':b[0]==='warning'?'> **Chú ý** · ':'> ')+esc(b[1])+'\n\n';
    if(b.table)return table(b.table);
    return '### Ca giả định · '+b.case+'\n\n'+blocks(b.body)+detail('Lời giải và cách trao đổi',b.answer);
  }).join('');
}
function render(l){
  const n=l.id, a=l.accp,split=l.blocks.findIndex(b=>b.case),extra=workshops[n],p=l.plot;
  let text=anchor('bai-'+n)+'## Bài '+num(n)+' · '+l.title+'\n\n'+
    '**Mục tiêu** · '+esc(l.goal)+'\n\n**Kiến thức nền** · '+esc(l.pre)+'\n\n'+blocks(l.blocks.slice(0,split));
  if(p)text+='### '+p.title+'\n\n'+table([['Mốc',...p.units],...p.rows.map(row=>row.map(x=>x.toLocaleString('vi-VN')))])+p.caption+'\n\n';
  text+='### Đọc kèm ACCP 2023\n\n'+a.chapters.map(chapterLink).join(' · ')+'\n\n**'+a.title+'**\n\n'+esc(a.stem)+'\n\n'+detail(a.question,a.answer);
  text+=blocks(l.blocks.slice(split));
  if(extra)text+='### Luyện chuyên sâu · '+extra.title+'\n\n'+blocks(extra.scenario)+
    extra.tasks.map(([q,r])=>detail(q,r)).join('')+'**Đối chiếu bằng chứng** · '+esc(extra.discussion)+'\n\n';
  if(n<=rounds.length)text+='[Luyện Hồ sơ K · Mốc '+num(n)+'](ho-so-k.md#k-'+n+')\n\n';
  text+='### Phản biện khi đi buồng\n\n'+detail(...l.challenge)+'### Tự kiểm tra\n\n'+
    l.quiz.map(pair=>detail(...pair)).join('')+'### Ba điểm cần nhớ\n\n'+list(l.points,esc);
  const more=[...relatedTopics(n).map(topicLink),...relatedStudies('lessons',n).map(studyLink)];
  if(more.length)text+='#### Đọc thêm\n\n'+list(more);
  return text+refs([...l.refs,...(extra?.refs||[])])+menu+'\n\n---\n\n';
}
let contents='# Sổ tay ICU · Dược lâm sàng\n\n'+note+'\n\n'+menu.split(' · ').slice(1).join(' · ')+'\n\n';
contents+='**84 bài trong 12 tuần** · Mỗi tuần có bảy buổi. Mở tên bài để đọc ngay trên GitHub. Bấm vào từng câu hỏi để xem lời giải.\n\n';
for(const [i,w] of weeks.entries()){
  const name='Tuần '+num(i+1)+' · '+w.title;
  const page='tuan-'+num(i+1);
  const links=list(w.lessons,l=>lessonLink(l.id));
  contents+='## ['+name+']('+page+'.md)\n\n'+links;
  await write(page,top(name)+'**Gợi ý 45 phút mỗi bài** · 10 phút học nền tảng, 7 phút vận dụng ACCP, 18 phút giải ca và giao ban, 10 phút phản biện và tự kiểm tra.\n\n'+links+
    '### Tự chấm giao ban\n\n'+list(w.skills)+w.lessons.map(render).join(''));
}
await write('README',contents+'Cơ sở biên soạn là ICU Workspace v2.2. Các câu vận dụng được viết lại theo chủ đề của ACCP Updates in Therapeutics® 2023, Critical Care Pharmacy Preparatory Review and Recertification Course. Hướng dẫn, nghiên cứu mới hơn và nhãn thuốc được dẫn riêng. Bài 01–08 có thêm bài tập chuyên sâu.\n');
await write('chuyen-de',top('33 chuyên đề dược lâm sàng ICU')+list(topics,topicLink)+topics.map(t=>
  anchor('cd-'+t.id)+'## Chuyên đề '+num(t.id)+' · '+t.title+'\n\n'+t.group+'\n\n'+esc(t.intro)+'\n\n**Ca giả định** · '+
  esc(t.question)+'\n\n'+detail('Đối chiếu lập luận',t.answer)+'**Khi đi buồng** · '+esc(t.handover)+'\n\n'+
  t.chapters.map(chapterLink).join(' · ')+'\n\n'+list(t.related,lessonLink)+list(relatedStudies('topics',t.id),studyLink)+refs(t.refs)+menu+'\n\n').join(''));
await write('accp',top('Tra chủ đề ACCP Critical Care Pharmacy 2023')+
 'Chỉ mục đối chiếu với 20 chương năm 2023. Bài tập, ca và lời giải do người soạn xây dựng. Xem nguồn cập nhật ở cuối từng bài.\n\n'+list(chapters,c=>chapterLink(c.id))+
 chapters.map(c=>anchor('chuong-'+c.id)+'## Chương '+num(c.id)+' · '+c.title+'\n\n'+c.english+'\n\n'+c.keywords.join(' · ')+'\n\n'+
   list(lessons.filter(l=>l.accp.chapters.includes(c.id)),l=>lessonLink(l.id))+list(topics.filter(t=>t.chapters.includes(c.id)),topicLink)).join(''));
await write('ho-so-k',top('Hồ sơ K · 21 quyết định khi đi buồng')+
  'Ca giả định độc lập, người 68 tuổi, 64 kg sau mổ ổ bụng. Chọn một phương án trước khi đối chiếu.\n\n'+rounds.map(r=>
    anchor('k-'+r.id)+'## Mốc '+num(r.id)+' · '+r.when+'\n\n'+esc(r.stem)+'\n\n'+list(r.choices,c=>c.key+' · '+esc(c.label))+
    detail('Đáp án và lý do',r.choices.map(c=>c.key+(c.key===r.key?' · Phù hợp. ':' · Cần xem lại. ')+c.why).join('\n\n'))+
    lessonLink(r.id)+'\n\n').join(''));
await write('y-van',top('Y văn ICU · Bản tin 01 ngày 14/12/2026')+
  'Lưu trữ năm nghiên cứu công bố từ 07 đến 13/12/2026. Những kết quả này cần đọc cùng hướng dẫn và quy trình áp dụng.\n\n'+
  list(digest,studyLink)+digest.map(s=>anchor('yv-'+s.id)+'## '+s.title+'\n\n['+s.original+'](https://doi.org/'+s.doi+')\n\n'+
  s.journal+' · '+s.date+' · DOI '+s.doi+'\n\n'+s.design+'\n\n'+s.results+'\n\n**Giới hạn** · '+s.limits+
  '\n\n**Rà soát khi đi buồng** · '+s.apply+'\n\n'+list(s.lessons,lessonLink)+list(s.topics,n=>topicLink(topics[n-1]))).join('')+
  '## Ba điểm thực hành\n\n'+list(['Xác nhận đích MAP và thời điểm đánh giá lại.','Đọc glucose và toan kiềm cùng giờ insulin, dịch và dinh dưỡng.','Khi xem AUC, kiểm tra chức năng thận và thời điểm truyền, lấy mẫu.']));
await write('cuoi-ngay',top('Rà soát cuối ngày · 5–10 phút')+
  'Mẫu trống. Chỉ ghi tại hệ thống được bệnh viện cho phép. Không đưa dữ liệu ca bệnh lên GitHub.\n\n'+
  checklist.map(([title,items])=>'## '+title+'\n\n'+list(items,x=>'[ ] '+x)).join('')+
  '## Giao ban\n\n'+list(['Dữ liệu thực và thời điểm …','Suy luận và thông tin thiếu …','Đề xuất cần thẩm định …','Đã trao đổi, đang chờ xác nhận …','Xét nghiệm, thuốc và nguy cơ …','Một câu hỏi ưu tiên …','Tối đa ba việc cho ngày làm việc tới …','Một điểm liên hệ bài đang học …']));
