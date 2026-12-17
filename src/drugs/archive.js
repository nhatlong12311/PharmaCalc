import {BlobReader, BlobWriter, configure, ZipReader} from '@zip.js/zip.js/lib/zip-core.js';
import {Parser} from 'htmlparser2';
import {maxJsonMiB} from './catalog.js';

// zip-core bundles its WASM fallback. No worker URL or remote resource is needed.
configure({useWebWorkers:false});
const MiB = 1024 ** 2;
const limits = {archive:512, pdf:512, text:64, json:maxJsonMiB, image:32, metadata:4};
const formats = new Map([
  ['zip','archive'], ['epub','archive'], ['pdf','pdf'], ['json','json'],
  ...['html','htm','xhtml','xht','txt','md','markdown'].map(ext=>[ext,'text']),
  ...['jpg','jpeg','png','webp'].map(ext=>[ext,'image'])
]);
const extension = path=>path.match(/\.([a-z]+)$/i)?.[1].toLowerCase();
const kindOf = path=>formats.get(extension(path));
const imageType = path=>'image/'+extension(path).replace(/^jpg$/,'jpeg');
const isSupportFile = path=>/(?:^|\/)(?:read[ _-]?me|licen[cs]e|copyright)\.(?:txt|md|html?)$/i.test(path);
const safeName = path=>path.length<=1024 && !/[:\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(path)
  && path.split('/').every(part=>part && !part.startsWith('.') && part!=='__MACOSX');

function checkSize(size,kind) {
  if(!Number.isSafeInteger(size) || size<0 || size>limits[kind]*MiB)
    throw new Error('Kích thước không hợp lệ hoặc vượt '+limits[kind]+' MiB.');
}
function checkAbort(signal) {
  if(signal?.aborted) throw signal.reason || new DOMException('Đã hủy nhập tệp.', 'AbortError');
}

// Only metadata is read into a byte array. A PDF flows from a Blob to a Blob in chunks.
class ArchiveReader extends BlobReader {
  readUint8Array(offset,length) {
    if(length>16*MiB) throw new Error('Danh mục ZIP quá lớn.');
    return super.readUint8Array(offset,length);
  }
}
async function unpack(entry,kind,state) {
  const {signal,progress}=state;
  checkAbort(signal);
  if(entry.encrypted) throw new Error('Tệp được mã hóa hoặc yêu cầu mật khẩu.');
  checkSize(entry.uncompressedSize,kind);
  if(entry.uncompressedSize>state.left) throw new Error('Tổng dung lượng giải nén vượt 1 GiB.');
  state.left-=entry.uncompressedSize;
  let last=-1;
  try {
    return await entry.getData(new BlobWriter(kind==='image'?imageType(entry.filename):''), {
      signal, checkCrc32:true, checkOverlappingEntry:true,
      onprogress:(read,total)=>{
        if(total<MiB) return;
        const pct=Math.floor(read*100/total);
        if(pct!==last) progress('Đang giải nén '+entry.filename+' · '+pct+'%');
        last=pct;
      }
    });
  } catch {
    checkAbort(signal);
    throw new Error('Không giải nén được tệp hoặc kiểm tra toàn vẹn thất bại.');
  }
}

// Read only local XML attributes. Never open URLs or resolve external entities.
async function metadata(entry,state,visit) {
  const blob=await unpack(entry,'metadata',state);
  new Parser({onopentag:(tag,attrs)=>visit(tag.split(':').at(-1),attrs)},
    {xmlMode:true}).end(await blob.text());
}
function resolveChapter(opf,href) {
  const path=opf.split('/').slice(0,-1);
  try {
    const target=decodeURIComponent(href.split(/[?#]/)[0]);
    if(target.startsWith('/') || target.includes(':')) return;
    for(const part of target.split('/')) {
      if(part==='..') { if(!path.pop()) return; }
      else if(part && part!=='.') path.push(part);
    }
    return path.join('/');
  } catch { return; }
}
async function spine(files,state) {
  let opf;
  const container=files.get('META-INF/container.xml');
  if(container) await metadata(container,state,(tag,a)=>{
    if(!opf && tag==='rootfile') opf=a['full-path'];
  });
  if(!files.has(opf)) opf=[...files.keys()].find(path=>/\.opf$/i.test(path));
  const manifest=new Map(), order=[], nav=new Set();
  if(opf) await metadata(files.get(opf),state,(tag,a)=>{
    if(tag==='item' && a.id && a.href) {
      const path=resolveChapter(opf,a.href);
      if(!files.has(path)) return;
      if(a.properties?.split(/\s+/).includes('nav')) nav.add(path);
      manifest.set(a.id,path);
    } else if(tag==='itemref' && a.idref) order.push(a.idref);
  });
  const paths=order.map(id=>manifest.get(id)).filter(Boolean);
  return [...new Set([...paths,...files.keys()])].filter(path=>!nav.has(path));
}

async function* archive(blob,source,state,depth) {
  const {signal,progress}=state;
  progress('Đang đọc danh mục '+source);
  const reader=new ZipReader(new ArchiveReader(blob),{
    signal,
    // Invalid paths are skipped individually below, not extracted or used on disk.
    filenameValidation:'tolerant'
  });
  const files=new Map();
  let skipped=0,sqlite=false;
  try {
    try {
      for await(const entry of reader.getEntriesGenerator()) {
        if(++state.count>20000) throw new Error();
        if(entry.directory) continue;
        const path=entry.filename.replaceAll('\\','/').replace(/^(?:\.\/)+/,'');
        if(!safeName(path) || entry.symlink || files.has(path)) { skipped++; continue; }
        if(path==='PharmaDesk.sqlite')sqlite=true;
        if(!kindOf(path) && !/\.opf$/i.test(path) && path!=='META-INF/container.xml') continue;
        files.set(path,entry);
      }
    } catch {
      checkAbort(signal);
      if(state.count>20000) throw new Error('Vượt giới hạn 20.000 mục trong ZIP.');
      throw new Error('Không đọc được ZIP/EPUB. Hãy kiểm tra tệp có đầy đủ và không bị mã hóa.');
    }
    if(skipped) yield {warning:'Bỏ qua '+skipped+' tệp ẩn, trùng hoặc có đường dẫn không an toàn.'};
    let paths=[...files.keys()];
    // The data bundle also includes an audit report and SQL examples.
    if(sqlite&&files.has('book.json'))paths=['book.json'];
    const epub=extension(source)==='epub' || files.has('META-INF/container.xml');
    if(epub) {
      try { paths=await spine(files,state); }
      catch {
        checkAbort(signal);
        yield {warning:'Không đọc được thứ tự chương EPUB. Dùng thứ tự tệp trong gói.'};
      }
    }
    paths=paths.filter(path=>kindOf(path) && !path.startsWith('META-INF/'));
    if(paths.some(path=>!isSupportFile(path))) paths=paths.filter(path=>!isSupportFile(path));
    const images=paths.filter(path=>kindOf(path)==='image').sort(new Intl.Collator('en',{numeric:true}).compare);
    paths=paths.filter(path=>kindOf(path)!=='image');
    if(epub && images.length && paths.length){
      yield {warning:'EPUB có '+images.length+' ảnh riêng. Chỉ trích văn bản của các chương. Hãy xem hình và bảng trong bản gốc.'};
    }else{
      // A text index accompanying scanned pages must not suppress the scans.
      paths=paths.concat(images);
    }
    if(!paths.length) throw new Error('Không có tệp tài liệu được hỗ trợ trong '+source+'.');
    for(const [index,path] of paths.entries()) {
      checkAbort(signal);
      const name=source+'/'+path, kind=kindOf(path);
      progress('Đang đọc '+(index+1)+'/'+paths.length+' · '+path);
      try {
        if(kind==='archive' && depth>=2) throw new Error('Gói nén lồng quá hai cấp.');
        if(name.length>4096 || state.sources.has(name)) throw new Error('Đường dẫn quá dài hoặc trùng.');
        state.sources.add(name);
        const content=await unpack(files.get(path),kind,state);
        if(kind==='archive') yield* archive(content,name,state,depth+1);
        else yield {source:name,blob:content,kind};
      } catch (error) {
        checkAbort(signal);
        if(state.count>20000) throw error;
        yield {warning:name+' · '+error.message};
      }
    }
  } finally {
    await reader.close();
  }
}

export async function* documents(file,progress=()=>{},signal) {
  checkAbort(signal);
  const source=file.name, kind=kindOf(source);
  if(!safeName(source) || !kind) throw new Error('Tên hoặc định dạng tệp không được hỗ trợ.');
  checkSize(file.size,kind);
  if(kind==='archive') {
    yield* archive(file,source,{progress,signal,left:1024*MiB,count:0,sources:new Set()},0);
  } else {
    const blob=kind==='image'?file.slice(0,file.size,imageType(source)):file;
    yield {source,kind,blob};
  }
}
