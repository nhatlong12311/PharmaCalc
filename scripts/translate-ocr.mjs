// Translate a private OCR library offline. Never write plain text into the app,
// public/, dist/, console output, or the tracked encrypted pack.
import {readFile,writeFile,stat,mkdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {basename,extname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {BlobReader,BlobWriter,ZipWriter} from '@zip.js/zip.js/lib/zip-core.js';
import {deviceKey,decryptPack,readOcr} from '../src/drugs/bundle.js';
import {readBook,exportBook,checkBookSize,maxJsonMiB} from '../src/drugs/catalog.js';
import {translateOcr,translationCoverage} from '../src/drugs/ocr-translation.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const signal=new AbortController().signal;
const [input,keyFile]=process.argv.slice(2);

async function load(){
  if(!input||input==='--key-file'&&!keyFile)
    throw Error('Dùng npm run translate:ocr -- /path/book.json hoặc npm run translate:ocr -- --key-file /path/handbook.key');
  if(input==='--key-file'){
    const key=await deviceKey((await readFile(keyFile,'utf8')).trim());
    const source=await readFile(join(root,'public','handbook.pack'));
    return readOcr(await decryptPack(source,key),()=>{},signal);
  }
  const type=extname(input).toLowerCase();
  if(!['.zip','.html','.json'].includes(type))
    throw Error('Cần JSON, ZIP hoặc HTML cá nhân. Mở gói mã hóa bằng --key-file trên máy chủ thư viện.');
  if((await stat(input)).size>(type==='.json'?maxJsonMiB:512)*1024**2)throw Error('Tệp nguồn quá lớn.');
  const source=await readFile(input);
  if(type==='.zip')return readOcr(source,()=>{},signal);
  let json=new TextDecoder('utf-8',{fatal:true}).decode(source);
  if(type==='.html'){
    // Read only the embedded data slot. Never execute or render an uploaded app.
    const zip=/<script id="pharma-database" [^>]*data-format="zip"[^>]*>([A-Za-z0-9+/=]+)<\/script>/.exec(json);
    if(zip)return readOcr(Buffer.from(zip[1],'base64'),()=>{},signal);
    json=/<script id="private-drugs" type="application\/json">([\s\S]*?)<\/script>/.exec(json)?.[1];
    if(!json)throw Error('Cần bản HTML cá nhân có sẵn sách hoặc tệp xuất JSON.');
  }
  const book=readBook(json);
  checkBookSize(Buffer.byteLength(json),book);
  return book;
}

function engine(directory){
  // Keep unrelated credentials out of the local model process.
  const env=Object.fromEntries(['PATH','PYTHONPATH','SYSTEMROOT','LANG','VIRTUAL_ENV','TMP','TEMP','LD_LIBRARY_PATH']
    .filter(key=>process.env[key]).map(key=>[key,process.env[key]]));
  const worker=spawn(process.env.PYTHON||'python3',['-X','utf8',join(root,'scripts','ocr-worker.py'),join(directory,'cache.sqlite')],
    {env,stdio:['pipe','pipe','inherit']});
  let failure;
  worker.on('error',error=>{failure=error});
  worker.stdin.on('error',error=>{failure=error});
  const stream=createInterface({input:worker.stdout})[Symbol.asyncIterator]();
  async function translateBatch(batch){
    worker.stdin.write(JSON.stringify(batch)+'\n');
    const line=await stream.next();
    if(failure||line.done)throw Error('Bộ dịch cục bộ đã dừng. Kiểm tra Python, thư viện và mô hình rồi chạy lại.');
    try{return JSON.parse(line.value)}
    catch{throw Error('Bộ dịch trả về dữ liệu không hợp lệ.')}
  }
  return {translateBatch,close:()=>worker.stdin.end()};
}

async function run(){
  const source=await load();
  if(!source.pages||!source.records.every(item=>item.range))throw Error('Thiếu trang hoặc chỉ mục chuyên luận OCR.');
  const id=createHash('sha256').update(exportBook(source)).digest('hex').slice(0,16);
  const directory=join(root,'private-library','ocr-'+id);
  await mkdir(directory,{recursive:true,mode:0o700});
  const worker=engine(directory);
  const review=[];
  let percent=-1,result;
  try{
    result=await translateOcr(source,{
      translateBatch:worker.translateBatch,onReview:issue=>review.push(issue),
      onProgress({done,total}){
        const value=total?Math.floor(100*done/total):100;
        if(value!==percent){percent=value;console.log('Dịch OCR',value+'%')}
      }
    });
  }finally{worker.close()}
  const {book,reviewCount}=result;
  const coverage=translationCoverage(book);
  const json=exportBook(book);
  checkBookSize(Buffer.byteLength(json),book);
  const writer=new ZipWriter(new BlobWriter(),{useWebWorkers:false});
  await writer.add('book.json',new BlobReader(new Blob([json])));
  const bytes=new Uint8Array(await (await writer.close()).arrayBuffer());
  const {assets,...copy}=await readOcr(bytes,()=>{},signal);
  if(assets.size||!isDeepStrictEqual(readBook(json),copy))throw Error('Thư viện sau khi đóng gói khác bản dịch. Kiểm tra dữ liệu và cảnh báo.');
  async function save(name,data){
    const dest=join(directory,name);
    await writeFile(dest+'.tmp',data,{mode:0o600});
    await rename(dest+'.tmp',dest);
  }
  await save('kiem-tra.json',JSON.stringify({coverage,reviewCount,review},null,2));
  await save('Thu-vien.vi.zip',bytes);
  console.log('Đã lưu trong private-library/'+basename(directory)+'/ · Thu-vien.vi.zip và kiem-tra.json');
  console.log('Mục có textVi',coverage.sections.done,'/',coverage.sections.total,'· Trang có textVi',coverage.pages.done,'/',coverage.pages.total);
  console.log('Số đoạn giữ nguyên cần kiểm tra',reviewCount,'· Bản dịch máy cần thẩm định.');
}

run().catch(error=>{console.error(error.message);process.exitCode=1});
