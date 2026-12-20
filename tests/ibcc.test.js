import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import topics from '../src/icu/ibcc/topics.json' with {type:'json'};
import outlines from '../src/icu/ibcc/outlines.json' with {type:'json'};
import {chapterCount,findInChapter,groups,subgroups,locateSection,readChapter,relatedTopic,scanChapters,searchIBCC,sourceUrl,topicCount} from '../src/icu/ibcc/library.js';
import {Uint8ArrayReader,Uint8ArrayWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {readingText,readingResources} from '../src/icu/ibcc/citations.js';

const chapters=new Map(Object.keys(outlines).map(key=>[
  key,JSON.parse(readFileSync(new URL('../docs/icu-lab/ibcc/'+key+'.json',import.meta.url),'utf8'))
]));

test('IBCC · đủ các chuyên khoa, mỗi chủ đề trỏ tới một phần có thật',()=>{
  assert.equal(topicCount,427);
  assert.equal(chapterCount,280);
  assert.equal(groups.length,14);
  assert.equal(new Set(topics.map(t=>t.id)).size,topicCount);
  assert.equal(new Set(topics.map(t=>t.chapter)).size,chapterCount);
  for(const t of topics){
    assert.ok(t.title.trim()&&t.en.trim()&&t.points.length===2&&t.points.every(s=>s.trim()));
    assert.ok(locateSection(chapters.get(t.chapter).sections,t.anchor)>=0,t.title);
    const url=new URL(sourceUrl(t.chapter,t.anchor));
    assert.equal(url.origin,'https://emcrit.org');
    assert.match(url.pathname,/^\/(ibcc\/[A-Za-z0-9-]+|pulmcrit\/app)\/$/);
    assert.equal(url.search,'');
    assert.equal(decodeURIComponent(url.hash.slice(1)),t.anchor);
  }
});

test('IBCC · chỉ mục khớp nội dung, gồm liên kết giữa các chương',()=>{
  let count=0,links=0;
  for(const [key,{date,sections}] of chapters){
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(sections.map(s=>[s.title,s.en,s.anchor]),outlines[key]);
    for(const section of sections){
      count++;
      assert.ok(section.title.trim()&&section.en.trim(),key);
      assert.ok(section.rows.length,key+' '+section.title);
      for(const row of section.rows){
        assert.ok(['s','p','li'].includes(row.kind));
        assert.ok(row.text.trim()&&!row.text.includes('\uFFFD'),key);
        for(const [target,anchor] of row.links??[]){
          links++;
          assert.equal(relatedTopic(target,anchor).chapter,target);
          assert.ok(locateSection(chapters.get(target).sections,anchor)>=0,target+' #'+anchor);
        }
      }
    }
  }
  assert.equal(count,3374);
  assert.ok(links>5000);
  assert.ok(locateSection(chapters.get('ecg').sections,'rhythm')>=0);
  assert.ok(locateSection(chapters.get('mi').sections,'pitfalls')>=0);
});

test('IBCC · đọc thêm từ mục lục gốc đi đúng chương, đúng tiểu mục',()=>{
  let total=0;
  for(const [chapter,{related=[]}] of chapters){
    const targets=new Set();
    for(const [key,anchor,title] of related){
      assert.notEqual(key,chapter);
      assert.ok(title.trim());
      assert.equal(relatedTopic(key,anchor).chapter,key);
      assert.ok(locateSection(chapters.get(key).sections,anchor)>=0,key+'#'+anchor);
      targets.add(key+'#'+anchor);
    }
    assert.equal(targets.size,related.length);
    total+=targets.size;
  }
  assert.equal(total,211);
  for(const [key,url] of [['food','clincalc.com'],['pe','PERT-CHEAT-SHEET.pdf'],['antibiotics','antibiograms/#references']])
    assert.ok(chapters.get(key).sections[0].resources.some(([,href])=>href.includes(url)));
});

test('IBCC · tìm theo tên Anh – Việt, chữ viết tắt, đề mục và chuyên khoa',()=>{
  const first=q=>searchIBCC(q)[0]?.topic.id;
  for(const query of ['DKA','nhiễm toan ceton','nhiem TOAN ceton','Diabetic ketoacidosis'])assert.equal(first(query),47);
  assert.equal(first('soc nhiem khuan'),101);
  assert.equal(first('tang kali'),140);
  assert.equal(first('an than'),165);
  assert.equal(first('PE'),355);
  assert.equal(first('lọc máu liên tục'),130);
  assert.equal(searchIBCC('IBCC').length,427);
  assert.equal(searchIBCC('xyzndhs').length,0);
  assert.ok(searchIBCC('vancomycin').some(x=>x.anchor.includes('vancomycin')));
  assert.ok(searchIBCC('insulin','Dược lý').some(x=>x.topic.id===233));
  assert.ok(searchIBCC('insulin','Dược lý').every(x=>x.topic.group==='Dược lý'));
  const sections=chapters.get('dka').sections;
  assert.ok(findInChapter(sections,'insulin').length>10);
  assert.ok(findInChapter(sections,'khoang trong anion').length>0);
  assert.deepEqual(findInChapter(sections,'  '),[]);
  assert.equal(locateSection(sections,'missing'),-1);
});

test('IBCC · thu hẹp từng chuyên khoa theo nhóm chủ đề có trong tài liệu',()=>{
  assert.equal(groups.flatMap(subgroups).length,59);
  for(const group of groups){
    const entries=topics.filter(t=>t.group===group);
    assert.deepEqual(subgroups(group),[...new Set(entries.map(t=>t.sub).filter(Boolean))]);
    for(const sub of subgroups(group)){
      assert.deepEqual(searchIBCC('',group,sub).map(r=>r.topic),entries.filter(t=>t.sub===sub));
    }
  }
  assert.equal(searchIBCC('','Hô hấp').length,113);
  assert.equal(searchIBCC('','Hô hấp','Bệnh đường thở').length,10);
  assert.deepEqual(searchIBCC('','Nội tiết','Bệnh đường thở'),[]);
});

test('IBCC · tìm tên, đề mục và toàn văn chỉ trong nhóm đang chọn',async()=>{
  const group='Hô hấp',sub='Bệnh đường thở';
  const scope=new Set(topics.filter(t=>t.group===group&&t.sub===sub).map(t=>t.chapter));
  const opened=[];
  let last;
  await scanChapters('hen',group,key=>{
    opened.push(key);
    return chapters.get(key);
  },new AbortController().signal,value=>{last=value},sub);
  assert.deepEqual(opened,[...scope]);
  assert.equal(last.total,scope.size);
  assert.equal(last.done,last.total);
  assert.equal(last.failed,0);
  for(const matches of [searchIBCC('hen',group,sub),last.results]){
    assert.ok(matches.some(r=>r.topic.chapter==='asthma'));
    assert.ok(matches.every(({topic})=>topic.group===group&&topic.sub===sub));
  }
});

test('IBCC · ưu tiên đúng chủ đề khi nhiều mục trỏ cùng chương hoặc cùng phần',async()=>{
  for(const id of [128,129,257,258,400,412,421]){
    const topic=topics.find(t=>t.id===id);
    const matches=searchIBCC(topic.title);
    assert.equal(matches[0].topic.id,id,topic.title);
    assert.equal(matches.filter(m=>m.topic.chapter===topic.chapter&&m.anchor===topic.anchor).length,1);
  }
  assert.equal(searchIBCC('đánh giá tình trạng giảm CO2 máu')[0].topic.id,129);
  let last;
  await scanChapters('hypocapnia','Hô hấp',key=>chapters.get(key),new AbortController().signal,value=>{last=value});
  const hit=last.results.find(r=>r.topic.chapter==='hypercapnia');
  assert.equal(hit.topic.id,258);
  assert.match(hit.title,/giảm CO₂ máu/);
});

test('IBCC · câu cần kiểm tra có nguyên văn và trích đoạn tìm kiếm có cảnh báo',()=>{
  let warnings=0,comparisons=0;
  for(const [key,{sections}] of chapters){
    for(const {rows} of sections)for(const row of rows){
      assert.ok(!row.original,key);
      assert.doesNotMatch(row.text,/en_XX|vi_VN|\bxx[a-z_]|____/);
      if(row.compare)comparisons++;
      if(!row.caution)continue;
      warnings++;
      assert.ok(row.compare?.trim()&&row.caution.trim(),key);
    }
  }
  assert.ok(comparisons>7000&&warnings>=20);
  const {sections}=chapters.get('aki');
  const hit=findInChapter(sections,'HRS-AKI giai đoạn IB').find(h=>sections[h.section].rows[h.row]?.caution);
  assert.match(hit.text,/Không áp dụng ngưỡng/);
  assert.doesNotMatch(hit.text,/1[.,]5/);
});

test('IBCC · bỏ trích dẫn trong bài và kết quả tìm, giữ nguyên dữ liệu nguồn',async()=>{
  const {sections}=chapters.get('adrenal-crisis');
  const source=sections[0].rows[5];
  assert.match(source.text,/\(39227085\)$/);
  assert.equal(readingText(source),source.text.replace(' (39227085)',''));
  assert.deepEqual(findInChapter(sections,'39227085'),[]);
  const hit=findInChapter(sections,'hoi chung da tuyen tu mien').find(h=>h.section===0&&h.row===5);
  assert.equal(hit.text,readingText(source));
  assert.match(source.text,/\(39227085\)$/);
  let last;
  await scanChapters('39227085','Nội tiết',k=>chapters.get(k),new AbortController().signal,v=>{last=v});
  assert.deepEqual(last.results,[]);
  assert.equal(last.failed,0);
});

test('IBCC · giữ nguyên số lâm sàng khi bỏ mã trong chú thích hỗn hợp',()=>{
  const examples=[
    ['Khả năng (98%; 33630183).','Khả năng (98%).'],
    ['Cân nặng 50 kg. (71399) Liều 1,5 mg/kg. (3 7055089)','Cân nặng 50 kg. Liều 1,5 mg/kg.'],
    ['Năm 2021 (39227085, Opie 2021).','Năm 2021 (Opie 2021).'],
    ['A (PMID 33273175; 30969503), B (PMC7122238).','A, B.'],
    ['( 33778499',''],
    ['( 21482725)',''],
    ['Xét nghiệm (MAYO 80066). (S-18982) 1000000 IU (1000000 IU) NCT05307003.']
  ];
  for(const [text,expected=text] of examples)
    assert.equal(readingText({text,pmids:['71399','37055089','33778499']}),expected);
  const tool=['MDCalc','https://www.mdcalc.com/'];
  assert.deepEqual(readingResources([['PMID 34724392','https://pubmed.ncbi.nlm.nih.gov/34724392/'],
    ['30996631','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6422218/'],tool]),[tool]);
});

test('IBCC · toàn bộ bài đọc giữ số liệu và không hiện mã PubMed',()=>{
  let empty=0;
  for(const {sections} of chapters.values())for(const {rows} of sections)for(const row of rows){
    const text=readingText(row);
    if(text!==row.text){
      const source=row.text.replace(/\b(\d{1,7}) (\d{1,7})\b/g,(value,a,b)=>row.pmids?.includes(a+b)?a+b:value);
      const numbers=s=>s.match(/\b\d{1,4}\b/g);
      assert.deepEqual(numbers(text),numbers(source),source);
      assert.doesNotMatch(text,/\(\s*\)|\0/);
    }
    if(!text){
      empty++;
      assert.match(row.text,/^\(\s*\d+\)?$/);
      assert.ok(!row.media&&!row.caution&&!row.links&&!row.anchor);
    }
    assert.doesNotMatch(text,/\b(?:PMID\s*\d+|PMC\d+)\b/i);
    for(const id of row.pmids??[])assert.ok(!text.includes(id),text);
  }
  assert.equal(empty,12);
});

test('IBCC · giải nén ngoại tuyến, từ chối gói hỏng hoặc nhầm chương',async()=>{
  const zip=new ZipWriter(new Uint8ArrayWriter(),{useWebWorkers:false});
  const data=chapters.get('dka');
  await zip.add('dka.json',new Uint8ArrayReader(Buffer.from(JSON.stringify(data))));
  const encoded=Buffer.from(await zip.close()).toString('base64');
  assert.deepEqual(await readChapter('dka',encoded),data);
  await assert.rejects(readChapter('ecg',encoded));
  await assert.rejects(readChapter('dka',encoded.slice(0,50)));
  await assert.rejects(readChapter('constructor',encoded));
});

test('IBCC · tìm toàn văn theo chuyên khoa, báo tệp lỗi và hủy tìm kiếm cũ',async()=>{
  const controller=new AbortController();
  const visited=new Set();
  let state;
  await scanChapters('insulin','Nội tiết',key=>{
    assert.ok(!visited.has(key));
    visited.add(key);
    if(key==='hhs')throw Error('unavailable');
    return chapters.get(key);
  },controller.signal,scan=>{state=scan});
  assert.equal(state.failed,1);
  assert.equal(state.done,state.total);
  assert.ok(state.results.some(r=>r.topic.chapter==='dka'&&r.matches>1));
  for(const {topic,resume,excerpt} of state.results){
    assert.equal(topic.group,'Nội tiết');
    const section=chapters.get(topic.chapter).sections[resume.section];
    assert.equal(excerpt,resume.row===-1?section.title:readingText(section.rows[resume.row]));
  }
  let called=false;
  await scanChapters('insulin','',key=>{
    controller.abort();
    return chapters.get(key);
  },controller.signal,()=>{called=true});
  assert.equal(called,false);
});

test('IBCC · giữ nguyên các phần văn bản, sơ đồ và tài liệu tham khảo',()=>{
  const totals={rows:0,image:0,sheet:0,audio:0,video:0,references:0};
  const https=href=>{
    const url=new URL(href);
    assert.equal(url.protocol,'https:');
    assert.ok(!url.username&&!url.password);
  };
  for(const [key,{sections,references=[]}] of chapters){
    totals.references+=references.length;
    if(key!=='app')assert.ok(references.length,key);
    for(const ref of references){
      assert.ok(ref.text.trim());
      for(const [,href] of ref.links)https(href);
    }
    for(const section of sections){
      totals.rows+=section.rows.length;
      for(const item of [section,...section.rows]){
        for(const media of item.media??[]){
          assert.ok(['image','audio','video','sheet'].includes(media.kind));
          totals[media.kind]++;
          https(media.url);
          if(media.kind==='image'){
            const {hostname,pathname}=new URL(media.url);
            if(hostname==='emcrit.org')assert.ok(pathname.startsWith('/wp-content/uploads/'));
            else{
              assert.match(hostname,/^i[012]\.wp\.com$/);
              assert.ok(pathname.startsWith('/emcrit.org/wp-content/uploads/')||
                (pathname.startsWith('/1.bp.blogspot.com/')&&pathname.endsWith('/flowmeter.gif')));
            }
          }
        }
        for(const [,href] of item.resources??[])https(href);
        for(const [target,anchor] of item.links??[])
          assert.ok(locateSection(chapters.get(target).sections,anchor)>=0,key+' → '+target);
      }
    }
  }
  assert.deepEqual(totals,{rows:122215,image:1680,sheet:3,audio:24,video:23,references:9029});
  for(const [key,anchor] of [
    ['bradycardia','rapid_reference'],['pulmonary-embolism','rapid_reference'],['line','rapid_reference'],
    ['shock','rapid_reference'],['opioid','treatment_overview'],['contrast','algorithm'],
    ['rads','CT_anatomy_overview'],['rads','vascular_distributions']
  ]){
    const section=chapters.get(key).sections.find(s=>s.anchor===anchor);
    assert.ok(section.rows.some(r=>r.fromFigure&&r.media?.length),key+' '+anchor);
  }
  const steps=chapters.get('tube').sections[0].rows.filter(r=>/^\[#\d\/8\]/.test(r.text));
  assert.equal(steps.length,8);
  assert.equal(new Set(steps.map(r=>r.anchor)).size,8);
  const dex=chapters.get('pain').sections.flatMap(s=>s.rows).filter(r=>r.caution?.includes('dexmedetomidine'));
  assert.equal(dex.length,2);
});

test('IBCC · theo dõi ECMO hằng ngày, thay đổi về thuốc và câu cần đối chiếu',()=>{
  const rows=key=>chapters.get(key).sections.flatMap(s=>s.rows);
  const first=chapters.get('ecmo').sections[0];
  assert.equal(first.anchor,'CardioHelp_cheat_sheet_&_daily_monitoring');
  assert.ok(first.rows.some(r=>r.kind==='s'&&r.text.includes('hằng ngày')));
  assert.ok(first.rows.some(r=>r.text.includes('48 giờ')&&r.text.includes('propofol')));
  assert.ok(rows('ecmo').some(r=>r.anchor==='optimal_hemoglobin'));
  assert.ok(rows('ecmo').some(r=>r.text.includes('D-dimer')&&r.pmids?.includes('24508200')));
  assert.ok(rows('ecmo').some(r=>r.caution?.includes('midazolam')&&r.compare.includes('85%')));
  assert.ok(rows('pain').some(r=>r.caution?.includes('lorazepam')&&r.compare.includes('0.04 mg/hour')));
  assert.ok(rows('sz').some(r=>r.compare?.includes('~0.5-5 mg/kg/hour')&&r.text.includes('0,5–5 mg/kg/giờ')));
  const heparin=rows('valves').find(r=>r.compare?.includes('Heparin infusion should be held'));
  assert.match(heparin.text,/tạm ngừng truyền heparin trong khi truyền alteplase/i);
  assert.ok(rows('antibiotics').some(r=>r.caution?.includes('gentamicin')&&r.compare.includes('ng/L')));
  assert.ok(rows('antifungal').some(r=>r.caution?.includes('voriconazole')&&r.compare.includes('mg/dL')));
});

test('IBCC · tiêu đề dùng chung không gắn nhầm bệnh hoặc cách dùng thuốc',()=>{
  for(const [key,{sections}] of chapters)for(const section of sections){
    if(key!=='shock'&&section.en.toLowerCase()==='diagnosis')assert.doesNotMatch(section.title,/sốc/i);
    if(key!=='gastroparesis'&&section.en.toLowerCase()==='basics')assert.doesNotMatch(section.title,/dạ dày/i);
  }
  const delivery=chapters.get('pulmvaso').sections.flatMap(s=>s.rows).filter(r=>r.compare==='Delivery');
  assert.equal(delivery.length,4);
  for(const r of delivery)assert.match(r.text,/đưa thuốc/);
});

test('IBCC · mỗi chương có bản đọc GitHub, kiểm tra liên kết và vị trí trong bài',()=>{
  const root=new URL('../docs/icu-lab/ibcc-doc/',import.meta.url);
  const pages=new Map();
  for(const key of ['README',...chapters.keys()]){
    const body=readFileSync(new URL(key+'.md',root),'utf8');
    const anchors=new Set([...body.matchAll(/<a name="([^"]+)"><\/a>/g)].map(m=>m[1]));
    pages.set(key,{body,anchors});
    if(key!=='README'){
      const book=chapters.get(key);
      for(let i=0;i<book.sections.length;i++)assert.ok(anchors.has('phan-'+(i+1)),key);
      assert.equal(anchors.has('tai-lieu'),!!book.references?.length,key);
    }
  }
  for(const [key,{body}] of pages){
    for(const [,file,anchor] of body.matchAll(/\]\((?:([\w-]+)\.md)?(?:#([\w-]+))?\)/g)){
      const page=pages.get(file||key);
      assert.ok(page&&(!anchor||page.anchors.has(anchor)),key+' → '+file+'#'+anchor);
    }
  }
});

test('IBCC · danh sách ngoài ứng dụng Android chỉ chứa địa chỉ nguồn cố định',async()=>{
  const {ibccResources}=await import('../scripts/ibcc.mjs');
  const links=(await ibccResources()).trim().split('\n');
  const allowed=new Set(links);
  assert.equal(allowed.size,links.length);
  assert.ok(allowed.has('https://pubmed.ncbi.nlm.nih.gov/23833313/'));
  assert.ok(!allowed.has('https://pubmed.ncbi.nlm.nih.gov/23833313/?query=private'));
  for(const link of links)assert.equal(new URL(link).protocol,'https:');
  for(const {sections} of chapters.values())for(const section of sections)
    for(const row of [section,...section.rows])for(const media of row.media??[])
      assert.ok(allowed.has(new URL(media.url).href));
});
