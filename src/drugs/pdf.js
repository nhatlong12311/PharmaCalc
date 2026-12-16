import {getDocument, GlobalWorkerOptions, PDFDataRangeTransport} from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerCode from 'pdfjs-dist/legacy/build/pdf.worker.mjs?raw';

const cancelled = () => new DOMException('Đã hủy đọc PDF.', 'AbortError');
function check(signal) {
  if (signal?.aborted) throw cancelled();
}

// Request only the bytes PDF.js needs. A page view can use a Blob directly
// without cloning a large book or transferring the caller's ArrayBuffer.
async function withPdf(input, signal, read) {
  check(signal);
  const length = input instanceof Blob ? input.size : input.byteLength;
  if (!length) throw new Error('Tệp PDF rỗng.');
  if (!GlobalWorkerOptions.workerSrc) {
    GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([workerCode], {type:'text/javascript'}));
  }
  let closed = false, interrupt;
  const interrupted = new Promise((_, reject) => { interrupt = reject; });
  const range = new PDFDataRangeTransport(length, null);
  range.requestDataRange = (start, end) => {
    // PDF.js registers the range reader after requestDataRange returns.
    Promise.resolve().then(async () => {
      if (closed) return;
      const data = input instanceof Blob
        ? new Uint8Array(await input.slice(start, end).arrayBuffer())
        : input.slice(start, end);
      if (!closed) range.onDataRange(start, data);
    }).catch(interrupt);
  };
  const task = getDocument({
    range, disableStream:true, disableAutoFetch:true, rangeChunkSize:256 * 1024,
    isEvalSupported:false, enableXfa:false, useWorkerFetch:false,
    maxImageSize:32_000_000, canvasMaxAreaInBytes:24_000_000, stopAtErrors:true
  });
  try {
    // Cancel at page boundaries. Destroying an active text stream can block
    // teardown in PDF.js on browsers using the main-thread worker fallback.
    const result = await Promise.race([task.promise.then(read), interrupted]);
    check(signal);
    return result;
  } catch (error) {
    check(signal);
    if (error.name === 'PasswordException') throw new Error('Không thể nhập PDF yêu cầu mật khẩu.');
    if (error.name === 'InvalidPDFException') throw new Error('Tệp PDF không hợp lệ hoặc bị hỏng.');
    throw error;
  } finally {
    // PDF.js may wait for an in-flight range before its worker can shut down.
    try { await task.destroy(); } finally { closed = true; }
  }
}

// A bookmark is an index term for its exact target page. It does not label
// following pages, which may contain entirely different monographs.
async function indexBookmarks(doc, records) {
  const pending = [...(await doc.getOutline() || [])].reverse();
  let destinations;
  while (pending.length) {
    const {title, dest, items} = pending.pop();
    for (let i = items.length - 1; i >= 0; i--) pending.push(items[i]);
    if (!dest || !title?.trim()) continue;
    if (typeof dest === 'string') destinations ??= await doc.getDestinations();
    const target = (typeof dest === 'string' ? destinations[dest] : dest)?.[0];
    const page = Number.isInteger(target) ? target + 1 : doc.cachedPageNumber(target);
    const record = records[page - 1];
    const label = title.trim().slice(0, 160);
    if (record && !record.aliases.includes(label)) record.aliases.push(label);
  }
}

export async function parsePdf(bytes, source, progress, signal) {
  return withPdf(bytes, signal, async doc => {
    if (doc.numPages > 12000) throw new Error('Hãy chia PDF thành các phần tối đa 12.000 trang.');
    const records = [], warnings = [];
    let empty = 0, failed = 0, size = 0;
    for (let page = 1; page <= doc.numPages; page++) {
      check(signal);
      if (page === 1 || page % 10 === 0 || page === doc.numPages) {
        progress?.('Đang đọc PDF · Trang ' + page + '/' + doc.numPages);
        check(signal);
      }
      let pdfPage, text = '';
      try {
        pdfPage = await doc.getPage(page);
        const {items} = await pdfPage.getTextContent({disableNormalization:true});
        // Preserve the content stream's order, spacing and explicit line ends.
        text = items.map(item => item.str + (item.hasEOL ? '\n' : '')).join('').trim();
        if (!text) empty++;
      } catch {
        check(signal);
        failed++;
      } finally {
        pdfPage?.cleanup();
      }
      size += text.length;
      if (size > 80_000_000) throw new Error('Văn bản PDF quá dài. Hãy chia sách thành các tệp nhỏ hơn.');
      records.push({name:'Trang ' + page, aliases:[], group:'', source, page,
        sections:[{title:'Văn bản trích xuất', text}]});
    }
    check(signal);
    try {
      await indexBookmarks(doc, records);
    } catch {
      check(signal);
      warnings.push('Không đọc được đầy đủ mục lục PDF của ' + source + '.');
    }
    for (const record of records) {
      const label = record.aliases[0] || record.sections[0].text.split('\n', 1)[0];
      if (label) record.name += ' · ' + (label.length > 85 ? label.slice(0, 84) + '…' : label);
    }
    if (empty) warnings.push(source + ' có ' + empty + ' trang không có văn bản để tìm kiếm. Cần OCR nếu là bản quét.');
    if (failed) warnings.push(source + ' có ' + failed + ' trang lỗi trích xuất. Hãy kiểm tra tệp gốc.');
    return {records, warnings};
  });
}

export async function renderPdfPage(bytes, page, canvas, signal) {
  check(signal);
  canvas.width = canvas.height = 0; // Do not leave a previous page visible during a switch.
  return withPdf(bytes, signal, async doc => {
    check(signal);
    if (!Number.isInteger(page) || page < 1 || page > doc.numPages) throw new Error('Số trang PDF không hợp lệ.');
    const pdfPage = await doc.getPage(page);
    check(signal);
    const {width, height} = pdfPage.getViewport({scale:1});
    const viewport = pdfPage.getViewport({scale:Math.min(1600 / width, 2600 / height)});
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const render = pdfPage.render({canvasContext:canvas.getContext('2d'), viewport});
    const cancel = () => render.cancel();
    signal?.addEventListener('abort', cancel, {once:true});
    try {
      await render.promise;
    } finally {
      signal?.removeEventListener('abort', cancel);
      pdfPage.cleanup();
    }
  });
}
