/** @jsxImportSource react */
import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, Calculator, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import book from './book.json' with { type: 'json' };
import './reference.css';

const shortcuts = [['flow', 'Lưu đồ'], ['3', 'Hệ số H'], ['12.8', 'E theo máu'], ['14', 'Nhánh B']];
const codeNotes = {
  '11': 'Hàm pct_dose tính tỷ lệ liều duy trì theo ba bậc. Xem thuật toán ở mục 2, hệ số gan ở mục 3 và ca mẫu ở mục 10.',
  '12.8': 'Hai hàm e_gan và khoang_e lần lượt tính E theo máu và khoảng E theo các điều kiện ở mục này.',
  '13.3': 'Hai hàm f_oral_xo_gan và fu_moi áp dụng hai công thức trên để ước tính sinh khả dụng đường uống và phần thuốc tự do.',
  '14.8': 'Mã Python ước tính liều fluconazol khi lọc máu liên tục.',
  '14.9': 'Mã Python tính tốc độ truyền khi hạ thân nhiệt và liều levetiracetam khi lọc máu liên tục.',
  '14.10': 'Mã Python tính tỷ số calci, tải lượng và tốc độ bơm citrat, lượng citrat đến bệnh nhân và tốc độ truyền argatroban.',
};
function codeNote(key, marker) {
  if (key === '14.7') return marker.includes('tpe_loai_bo')
    ? 'Mã Python ước tính phần thuốc bị loại khi thay huyết tương.'
    : 'Mã Python tính liều và thanh thải cefiderocol khi lọc máu liên tục.';
  return codeNotes[key];
}
const priority = 'Khi mục 12.8 có giá trị cho một thuốc thì dùng giá trị đó thay cho giá trị CL ở các bảng 12.1–12.6.';
const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
  .replace(/\bb\s*:\s*p\b/g, 'bp').replace(/(\d),(\d)/g, '$1.$2').replace(/\.(?!\d)/g, ' ')
  .replace(/[^\p{L}\p{N}.%]+/gu, ' ').trim();
const label = section => /^\d/.test(section.key) ? section.key + ' · ' + section.title : section.title;
const sections = new Map(book.sections.map(section => [section.key, section]));
const meta = [];
const rows = book.tables.map(table => table.map(row => fold(row.join(' '))));
for (const section of book.sections) {
  let heading = '';
  for (const block of section.blocks) {
    if (block.kind === 'heading') heading = block.text;
    if (block.table != null) {
      meta[block.table] = { section, heading: block.table === 10 ? 'Chưa có nghiên cứu dược động học ở xơ gan' : heading };
    }
  }
}

function findMatches(words) {
  // Match short parameters (H, E, fe) as complete words.
  const terms = words.map(word => /^[a-z0-9]{1,2}$/.test(word) ? ' ' + word + ' ' : word);
  const matches = text => terms.every(word => (' ' + text + ' ').includes(word));
  const found = [];
  for (const section of book.sections) {
    const title = fold(label(section));
    const blocks = [];
    let rank = 3;
    for (const block of section.blocks) {
      if (block.table == null) {
        const text = block.kind === 'code' ? block.text + ' ' + codeNote(section.key, block.text) : block.text;
        if (matches(title + ' ' + fold(text))) blocks.push(block);
        continue;
      }
      const table = block.table;
      const context = [title, fold(meta[table].heading), rows[table][0]].join(' ') + ' ';
      const indices = [];
      for (let row = 1; row < rows[table].length; row++) {
        if (!matches(context + rows[table][row])) continue;
        indices.push(row);
        if (matches(fold(book.tables[table][row][0]))) rank = Math.min(rank, 1);
        else rank = Math.min(rank, 2);
      }
      if (indices.length) blocks.push({ table, indices });
    }
    if (blocks.length || matches(title)) {
      // Whole-blood E takes precedence over the older CL values in sections 12.1–6.
      found.push({ section, blocks, rank: matches(title) ? 0 : rank, older: /^12\.[1-6]$/.test(section.key) });
    }
  }
  return found.sort((a, b) => a.rank - b.rank || Number(a.older) - Number(b.older));
}

function Fold({ title, children }) {
  const [open, setOpen] = useState(false);
  return <details className="lr-fold" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary><span>{title}</span><ChevronDown size={18} aria-hidden="true" /></summary>
    {open && children}
  </details>;
}

function HitTitle({ section, blocks }) {
  const tables = blocks.filter(block => block.indices);
  const count = tables.reduce((sum, block) => sum + block.indices.length, 0);
  const first = tables[0];
  return <>
    {label(section)}
    {first && <small className="lr-preview">{count} dòng trong bảng · {book.tables[first.table][first.indices[0]][0]}</small>}
  </>;
}

function SourceRow({ table, row, cite = false }) {
  const [headers] = book.tables[table];
  const data = book.tables[table][row];
  const { heading, section } = meta[table];
  const context = table === 19 || table === 22 ? ' · ' + data[1] : '';
  const corrected = table >= 11 && table <= 16 && book.tables[17].find(r => r[0] === data[0]);
  return <Fold title={<>
    {cite && <small>Mục {section.key} · {heading || section.title}</small>}
    {data[0]}{context}
  </>}>
    {corrected && <p className="lr-note">Mục 12.8, bảng A · E theo máu (ưu tiên khi so với giá trị CL)
      <strong> · {corrected[4]} · {corrected[5]}</strong><br />{corrected[6]}
    </p>}
    <dl className="lr-fields">
      {headers.map((name, col) => col > 0 && <div key={col} className={name === 'E theo máu' ? 'lr-blood' : ''}>
        <dt>{table === 1 ? 'Child-Pugh ' + name : name}</dt>
        <dd>{data[col]}</dd>
      </div>)}
    </dl>
  </Fold>;
}

export function DrugRows({ refs = [] }) {
  const valid = refs.filter(({ table, row }) => row > 0 && book.tables[table]?.[row]);
  if (!valid.length) return null;
  const hasOld = valid.some(({ table }) => table >= 11 && table <= 16);
  const sorted = hasOld ? valid.sort((a, b) => Number(b.table === 17) - Number(a.table === 17)) : valid;
  return <div className="lr-rows" translate="no">
    {hasOld && <p className="lr-note">{priority}</p>}
    {sorted.map(({ table, row }) => <SourceRow key={table + ':' + row} table={table} row={row} cite />)}
  </div>;
}

function TableRows({ table, indices }) {
  const list = indices || book.tables[table].slice(1).map((_, i) => i + 1);
  return <div className="lr-rows">
    {list.map(row => <SourceRow key={row} table={table} row={row} />)}
  </div>;
}

function Flow({ text }) {
  // Keep each branch and its nested conditions together when the diagram reflows.
  const lines = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim()) continue;
    const depth = /[├└]/.test(raw) ? (raw.includes('│') ? 2 : 1) : 0;
    const line = raw.replace(/^[ │├└─]*/, '').replace(/─+►/g, '→').replace(/─+/g, '—').replace(/ +/g, ' ');
    if (!depth && /^\s/.test(raw) && lines.length) lines[lines.length - 1].text += ' ' + line;
    else lines.push({ depth, text: line });
  }
  return <div className="lr-flow">{lines.map((line, i) =>
    <p key={i} className={'lr-depth-' + line.depth}>{line.text}</p>)}</div>;
}

function Article({ section, blocks, jump, filtered = false }) {
  const key = section.key;
  const subs = book.sections.filter(s => s.key.startsWith(key + '.'));
  return <div className="lr-content">
    {/^12\.[1-6]$/.test(key) && <div className="lr-note">
      {priority}
      <button type="button" onClick={() => jump('12.8')}>Tra mục 12.8 <ArrowRight size={16} /></button>
    </div>}
    {key.startsWith('4.') && <p className="lr-note">{sections.get('4').blocks[0].text}</p>}
    {key === '5' && filtered && !blocks.includes(section.blocks[0]) && <p className="lr-note">{section.blocks[0].text}</p>}
    {subs.length > 0 && <div className="lr-toc">
      {subs.map(s => <button key={s.key} type="button" onClick={() => jump(s.key)}>
        <b>{s.key}</b><span>{s.title}</span><ChevronRight size={17} aria-hidden="true" />
      </button>)}
    </div>}
    {blocks.map(({ kind, text, table, indices }, i) => {
      if (table != null) return <div className="lr-table" key={i}>
        {filtered && meta[table].heading && blocks[i-1]?.text !== meta[table].heading && <h4>{meta[table].heading}</h4>}
        <TableRows table={table} indices={indices} />
      </div>;
      if (kind === 'code') return <p key={i} className="lr-note">{codeNote(key, text)}</p>;
      if (kind === 'heading') return <h4 key={i}>{text}</h4>;
      if (kind === 'flow') return <Flow key={i} text={text} />;
      return <p key={i} className={kind === 'bullet' ? 'lr-bullet' : ''}>{text}</p>;
    })}
    {filtered && <button type="button" className="lr-action" onClick={() => jump(key)}>
      Đọc trọn mục {key === 'intro' || key === 'flow' ? '' : key}<ArrowRight size={16} />
    </button>}
  </div>;
}

function Reader({ initial, query, onCalculate }) {
  const [current, setCurrent] = useState(String(initial));
  const [search, setSearch] = useState(query);
  const top = useRef(null);
  const input = useRef(null);
  const section = sections.get(current) || sections.get('intro');
  const term = fold(search);
  const hits = term ? findMatches(term.split(' ')) : null;
  function jump(key) {
    setCurrent(key);
    setSearch('');
    top.current?.scrollIntoView({ block: 'start' });
  }
  return <section ref={top} className="lr-reader" aria-label="Tra cứu chỉnh liều ở suy gan" translate="no">
    <div className="lr-bar">
      <div className="lr-search">
        <Search size={19} aria-hidden="true" />
        <input ref={input} type="search" placeholder="Tìm thuốc, công thức, chỉ dấu…" aria-label="Tìm trong tài liệu suy gan"
          value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button type="button" aria-label="Xóa từ khóa" onClick={() => { setSearch(''); input.current?.focus(); }}>
          <X size={18} />
        </button>}
      </div>
      <label className="lr-select">
        <BookOpen size={19} aria-hidden="true" />
        <span>{hits ? 'Chọn mục trong tài liệu' : label(section)}</span>
        <ChevronDown size={18} aria-hidden="true" />
        <select value={hits ? '' : section.key} aria-label="Chọn mục trong tài liệu" onChange={e => jump(e.target.value)}>
          <option value="" disabled>Chọn mục</option>
          {book.sections.map(s => <option key={s.key} value={s.key}>{label(s)}</option>)}
        </select>
      </label>
      <div className="lr-jumps">
        {shortcuts.map(([key, title]) => <button key={key} type="button" aria-pressed={!hits && key === section.key}
          onClick={() => jump(key)}>{title}</button>)}
      </div>
    </div>
    {hits ? <div className="lr-results" key={term}>
      <p role="status">{hits.length ? hits.length + ' mục có kết quả' : 'Không tìm thấy. Thử tên hoạt chất ngắn hơn hoặc chọn mục trong tài liệu.'}</p>
      {hits.map(({ section: s, blocks }) => <Fold key={s.key} title={<HitTitle section={s} blocks={blocks} />}>
        <Article section={s} blocks={blocks} jump={jump} filtered />
      </Fold>)}
    </div> : <Article key={section.key} section={section} blocks={section.blocks} jump={jump} />}
    <footer className="lr-end">
      <div><strong>{book.title}</strong><br />{book.file}</div>
      {onCalculate && <button type="button" className="lr-action" onClick={() => onCalculate()}>
        <Calculator size={17} />Tính liều
      </button>}
    </footer>
  </section>;
}

export function Reference({ initial = 'intro', query = '', onCalculate }) {
  return <Reader key={initial + ':' + query} initial={initial} query={query} onCalculate={onCalculate} />;
}
