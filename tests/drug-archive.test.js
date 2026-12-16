import assert from 'node:assert/strict';
import test from 'node:test';
import {BlobReader,BlobWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {documents} from '../src/drugs/archive.js';

const read=(...args)=>Array.fromAsync(documents(...args));
async function zip(entries,name='sach.zip'){
  const writer=new ZipWriter(new BlobWriter());
  for(const [path,data,options] of entries){
    const blob=data instanceof Blob?data:new Blob([data]);
    await writer.add(path,new BlobReader(blob),options);
  }
  return new File([await writer.close()],name);
}

test('Đọc từng tệp trực tiếp và giữ đường dẫn phân biệt hai PDF trùng tên',async()=>{
  for(const [name,kind] of [['book.PDF','pdf'],['t.MD','text'],['A.XHTML','text'],
    ['A.htm','text'],['list.json','json'],['page.png','image']]){
    const [doc]=await read(new File(['abc'],name));
    assert.equal(doc.kind,kind);
    assert.equal(doc.source,name);
    assert.equal(await doc.blob.text(),'abc');
  }
  const book=await zip([['1/a.pdf','one'],['2/a.pdf','two'],['cover.png','png'],['style.css','...']]);
  const [first,second,...rest]=await read(book);
  assert.equal(first.source,'sach.zip/1/a.pdf');
  assert.equal(second.source,'sach.zip/2/a.pdf');
  assert.equal(await second.blob.text(),'two');
  assert.deepEqual(rest.map(r=>r.source),['sach.zip/cover.png']);
});

test('EPUB trong ZIP tôn trọng spine, bỏ trang nav và không tải tài nguyên ngoài',async()=>{
  const epub=await zip([
    ['META-INF/container.xml','<container><rootfile full-path="OEBPS/meta/book.opf"/></container>'],
    ['OEBPS/meta/book.opf',`<package>
      <manifest>
        <item id="nav" href="../nav.xhtml" properties="nav"/>
        <item id="a" href="../chapter%20A.xhtml#intro"/>
        <item id="outside" href="https://invalid.invalid/"/>
        <item id="b" href="../chapterB.xhtml"/>
      </manifest>
      <spine><itemref idref="a"/><itemref idref="outside"/><itemref idref="b"/></spine>
    </package>`],
    ['OEBPS/chapterB.xhtml','B'],['OEBPS/chapter A.xhtml','A'],['OEBPS/nav.xhtml','nav']
  ],'example.epub');
  const book=await zip([['folder/sach.epub',epub]]);
  const entries=await read(book);
  assert.deepEqual(entries.map(d=>d.source),[
    'sach.zip/folder/sach.epub/OEBPS/chapter A.xhtml','sach.zip/folder/sach.epub/OEBPS/chapterB.xhtml'
  ]);
});

test('Sắp xếp số trang cho ZIP chỉ có hình, không dùng MIME không tin cậy',async()=>{
  const pages=await read(await zip([['README.txt','intro'],['10.jpeg','A'],['./2.JPG','B'],['8.webp','C']]));
  assert.deepEqual(pages.map(d=>d.source),['sach.zip/2.JPG','sach.zip/8.webp','sach.zip/10.jpeg']);
  assert.deepEqual(pages.map(d=>d.blob.type),['image/jpeg','image/webp','image/jpeg']);
});

test('Bỏ qua đường dẫn không an toàn, tệp phụ, symlink và mục cần mật khẩu',async()=>{
  const book=await zip([['../bad.txt',''],['/bad.txt',''],['.git/notes.txt',''],['__MACOSX/file.txt',''],
    ['link.txt','a.txt',{unixMode:0o120777}],['protected.txt','hidden',{password:'test',zipCrypto:true}],
    ['ok.txt','ok']]);
  const [skip,encrypted,doc,...rest]=await read(book);
  assert.match(skip.warning,/5 tệp/);
  assert.match(encrypted.warning,/mật khẩu/);
  assert.equal(await doc.blob.text(),'ok');
  assert.deepEqual(rest,[]);
});

test('Báo lỗi ZIP hỏng và loại tệp sai, tôn trọng yêu cầu hủy',async()=>{
  await assert.rejects(read(new File(['broken'],'broken.zip')),/Không đọc được ZIP/);
  await assert.rejects(read(new File(['book'],'not-a-book.exe')),/không được hỗ trợ/);
  await assert.rejects(read(await zip([['app.js','foo']])),/Không có tệp tài liệu/);
  const controller=new AbortController();
  const iterator=documents(await zip([['a.txt','one'],['b.txt','two']]),()=>{},controller.signal);
  assert.equal((await iterator.next()).value.kind,'text');
  controller.abort();
  await assert.rejects(iterator.next(),{name:'AbortError'});
});

test('Giới hạn độ sâu ZIP và kích thước khai báo trước khi giải nén',async()=>{
  const sub=await zip([['text.txt','text']]);
  const inner=await zip([['a.zip',sub],['other.md','ok']]);
  const outer=await zip([['b.zip',inner]]);
  const [skip,doc]=await read(await zip([['c.zip',outer]]));
  assert.match(skip.warning,/hai cấp/);
  assert.equal(doc.source,'sach.zip/c.zip/b.zip/other.md');

  // Only the size in the central directory is changed. No large allocation.
  const buffer=await sub.arrayBuffer();
  const view=new DataView(buffer);
  const offset=view.getUint32(buffer.byteLength-6,true);
  view.setUint32(offset+24,64*1024**2+1,true);
  const [limit]=await read(new File([buffer],'large.zip'));
  assert.match(limit.warning,/64 MiB/);
});

test('Một lỗi CRC không thay đổi các tệp khác trong cùng ZIP',async()=>{
  const original=await zip([['a.txt','unmodified',{level:0}],['b.txt','second']]);
  const bytes=new Uint8Array(await original.arrayBuffer());
  const start=Buffer.from(bytes).indexOf('unmodified');
  assert.ok(start>0);
  bytes[start]^=1;
  const [error,doc]=await read(new File([bytes],'broken.zip'));
  assert.match(error.warning,/toàn vẹn/);
  assert.equal(await doc.blob.text(),'second');
});

test('Gói dữ liệu riêng chỉ nhập book.json, bỏ qua kiểm toán và truy vấn',async()=>{
  const book=await zip([['audit/report.md','# Báo cáo'],['book.json','{}'],
    ['audit/report.json','{}'],['README.txt','Test'],['PharmaDesk.sqlite','sample'],['queries.sql','']],'Data.zip');
  const results=await read(book);
  assert.deepEqual(results.map(d=>d.source),['Data.zip/book.json']);
});
