// Generate a static GitHub reader. Run "node scripts/ibcc-reading.mjs [output-dir]".
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import topics from '../src/icu/ibcc/topics.json' with { type: 'json' };

const lab = fileURLToPath(new URL('../docs/icu-lab/', import.meta.url));
const output = process.argv[2] ? resolve(process.argv[2]) : join(lab, 'ibcc-doc');
const credit = 'Bản gốc [Internet Book of Critical Care](https://emcrit.org/ibcc/toc/) của Josh Farkas trên EMCrit. © Farkas Medical LLC.';
const warning = '> **Chỉ dùng để học.** Bản dịch máy tiếng Việt có biên tập, chưa được thẩm định lâm sàng. Có thể có sai sót về liều, đơn vị, dấu so sánh hoặc chống chỉ định. Không dùng bản dịch này để quyết định điều trị.';
const mediaNames = { image: 'Hình', video: 'Video', audio: 'Âm thanh', sheet: 'Bảng' };

// Several topic entries lead directly to subsections. Use the whole article's
// title instead of naming it after the first of those subsections.
const articleTitles = {
  agma: 'Chẩn đoán rối loạn toan kiềm chuyển hóa và toan chuyển hóa tăng khoảng trống anion',
  aspiration: 'Các hội chứng hít sặc',
  caffeine: 'Methylxanthine (caffeine và theophylline)',
  crani: 'Hồi sức sau phẫu thuật thần kinh hoặc can thiệp nội mạch',
  dip: 'Các bệnh phổi kẽ liên quan đến hút thuốc',
  gi: 'Tiếp cận các vấn đề tiêu hóa thường gặp',
  'ccb-2': 'Ngộ độc thuốc chẹn beta và thuốc chẹn kênh calci',
  nacb: 'Ngộ độc thuốc chẹn kênh natri ở tim và thuốc chống trầm cảm ba vòng',
};

const books = new Map();
const specialties = Map.groupBy(topics, t => t.group);
const groups = new Map([...specialties.keys()].map((name, i) => [name, 'nhom-' + (i + 1)]));
const mark = name => '<a name="' + name + '"></a>';
const sectionId = i => 'phan-' + (i + 1);
const rowId = (i, j) => sectionId(i) + '-muc-' + (j + 1);

// Pre-index the actual rows, including subheadings. Keep the first occurrence
// of a repeated source fragment, matching the app's locateSection().
for (const [key, entries] of Map.groupBy(topics, t => t.chapter)) {
  if (!/^[A-Za-z0-9-]+$/.test(key)) throw Error('Invalid IBCC key ' + key);
  const book = JSON.parse(await readFile(join(lab, 'ibcc', key + '.json'), 'utf8'));
  const title = articleTitles[key] ?? (entries.find(t => !t.anchor) ?? entries[0]).title;
  const targets = new Map([['', { label: title, path: key + '.md' }]]);
  function register(anchor, id, label) {
    if (anchor && !targets.has(anchor)) targets.set(anchor, { label, path: key + '.md#' + id });
  }
  book.sections.forEach((section, i) => {
    register(section.anchor, sectionId(i), section.title);
    section.rows.forEach((row, j) => register(row.anchor, rowId(i, j),
      row.kind === 's' && row.text.length <= 120 ? row.text : section.title));
  });
  books.set(key, { ...book, titleVI: title, targets, entries });
}

// Source material may include Markdown metacharacters, clinical inequalities,
// HTML fragments and formulas. Keep these literal, including within links.
function plain(value) {
  return String(value).replace(/\s+/g, ' ').trim()
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/[\\\x60*_[\]~|$]/g, '\\$&')
    .replace(/^([#=+\-!])/, '\\$1').replace(/^(\d+)([.)]) /, '$1\\$2 ');
}

function external(label, href) {
  const url = new URL(href);
  if (url.protocol !== 'https:') throw Error('Unexpected resource protocol ' + href);
  const path = url.href.replace(/[()\\]/g, s => '%' + s.charCodeAt(0).toString(16)).replaceAll('&', '&amp;');
  return '[' + plain(label || url.hostname) + '](' + path + ')';
}

function original(key, anchor = '', label = 'Đối chiếu EMCrit') {
  const path = key === 'app' ? 'pulmcrit/app' : 'ibcc/' + key;
  return external(label, 'https://emcrit.org/' + path + '/' + (anchor ? '#' + encodeURIComponent(anchor) : ''));
}

function local(key, anchor = '', label) {
  const target = books.get(key)?.targets.get(anchor);
  if (!target) throw Error('Unknown IBCC destination ' + key + '#' + anchor);
  return '[' + plain(label ?? target.label) + '](' + target.path + ')';
}

function context(item) {
  const lines = [];
  if (item.caution) lines.push('**⚠ Cần đối chiếu nguồn. ' + plain(item.caution) + '**');
  if (item.compare) lines.push('**Đối chiếu tiếng Anh** · ' + plain(item.compare));
  const links = [];
  for (const m of item.media ?? []) {
    const name = mediaNames[m.kind] ?? 'Tư liệu';
    const label = name + (m.number != null ? ' ' + m.number : '') + (m.alt ? ' — ' + m.alt : '');
    links.push(external(label, m.url));
  }
  for (const [key, anchor] of item.links ?? []) links.push(local(key, anchor));
  for (const [label, href] of item.resources ?? []) links.push(external(label, href));
  for (const id of item.pmids ?? []) links.push(external('PMID ' + id, 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/'));
  if (links.length) lines.push(links.join(' · '));
  return lines;
}

function renderIndex() {
  const lines = [
    mark('muc-luc'), '', '# IBCC tiếng Việt', '', credit, '', warning, '',
    topics.length + ' mục tra cứu trên ' + books.size + ' trang bài đọc. Một số mục cùng dẫn tới một chương, có thể ở các tiểu mục khác nhau. Chọn tên tiếng Việt để đọc hoặc chọn tên tiếng Anh để mở bài gốc.', '',
    'Hình, video, âm thanh và bảng tính mở bằng liên kết ngoài khi bạn chọn. Các câu tiếng Anh để đối chiếu và cảnh báo biên tập nằm ngay dưới đoạn liên quan. Những đoạn khác vẫn có thể chứa lỗi.', '',
    '## Chọn chuyên khoa', '',
  ];
  for (const [group, entries] of specialties) {
    lines.push('- [' + plain(group) + '](#' + groups.get(group) + ') · ' + entries.length + ' mục');
  }
  for (const [group, entries] of specialties) {
    lines.push('', mark(groups.get(group)), '', '## ' + plain(group), '');
    for (const [sub, items] of Map.groupBy(entries, t => t.sub)) {
      if (sub) lines.push('### ' + plain(sub), '');
      for (const t of items) {
        lines.push('- ' + local(t.chapter, t.anchor, t.title) + ' · ' + original(t.chapter, t.anchor, t.en));
      }
      lines.push('');
    }
    lines.push('[↑ Chọn chuyên khoa](#muc-luc)', '');
  }
  return lines.join('\n');
}

function renderChapter(key, book) {
  const home = '[Mục lục IBCC](README.md)';
  const subjects = [...new Set(book.entries.map(t => t.group))].map(g =>
    '[' + plain(g) + '](README.md#' + groups.get(g) + ')');
  const jump = '[↑ Đầu chương](#dau-chuong)';
  const lines = [
    mark('dau-chuong'), '', [home, ...subjects].join(' · '), '',
    '# ' + plain(book.titleVI), '', original(key, '', book.title) + ' · Ngày trên bài gốc ' + plain(book.date),
    '', credit, '', warning, '', '## Trong chương này', '',
  ];
  book.sections.forEach((s, i) => lines.push('- [' + plain(s.title) + '](#' + sectionId(i) + ')'));
  if (book.references?.length) lines.push('- [Tài liệu tham khảo](#tai-lieu)');
  if (book.related?.length) {
    lines.push('', '<details>', '<summary>Đọc thêm từ mục lục gốc · ' + book.related.length + '</summary>', '');
    for (const [chapter, anchor, title] of book.related) lines.push('- ' + local(chapter, anchor, title));
    lines.push('', '</details>');
  }
  book.sections.forEach((s, i) => {
    lines.push('', mark(sectionId(i)), '', '## ' + plain(s.title), '',
      original(key, s.anchor, s.en) + ' · ' + jump, '');
    if (s.figure && !s.media?.length && !s.rows.some(r => r.media?.length)) {
      lines.push(original(key, s.anchor, 'Xem hình hoặc bảng trong bài gốc'), '');
    }
    const info = context(s);
    if (info.length) lines.push(info.join('<br>'), '');
    let prevDepth = -1;
    s.rows.forEach((row, j) => {
      const tag = row.anchor ? mark(rowId(i, j)) : '';
      const text = (row.fromFigure ? 'Bản dịch từ hình · ' : '') + plain(row.text);
      const details = context(row);
      if (row.kind === 'li') {
        // Never indent a new list into a code block after a paragraph.
        const depth = Math.min(row.depth ?? 0, prevDepth + 1);
        lines.push('  '.repeat(depth) + '- ' + [tag + text, ...details].join('<br>'));
        prevDepth = depth;
      } else {
        if (prevDepth >= 0) lines.push('');
        if (tag) lines.push(tag, '');
        lines.push((row.kind === 's' ? '### ' : '') + text, '');
        if (details.length) lines.push(details.join('<br>'), '');
        prevDepth = -1;
      }
    });
  });
  if (book.references?.length) {
    lines.push('', mark('tai-lieu'), '', '## Tài liệu tham khảo', '');
    for (const ref of book.references) {
      const sourceLinks = (ref.links ?? []).map(([label, url]) => external(label, url));
      lines.push('1. ' + [plain(ref.text), ...sourceLinks].join(' · '));
    }
  }
  lines.push('', '---', '', jump + ' · ' + home, '');
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

await mkdir(output, { recursive: true });
let largest = { name: '', size: 0 };
async function save(name, markdown) {
  const size = Buffer.byteLength(markdown);
  if (size > largest.size) largest = { name, size };
  if (size >= 1_000_000) console.warn('Large Markdown file:', name, size);
  await writeFile(join(output, name), markdown);
}
await save('README.md', renderIndex());
for (const [key, book] of books) await save(key + '.md', renderChapter(key, book));
console.log(topics.length, 'topics in', books.size, 'chapters. Largest:', largest.name, largest.size, 'bytes.');
