#!/usr/bin/env python3
"""Export a bilingual PharmaDesk OCR JSON to local, unencrypted standard formats."""
import argparse
import csv
import hashlib
import itertools
import json
import os
from pathlib import Path
import shutil
import sqlite3
import tempfile


def check(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def pages(book):
    for p in book['pages']:
        yield (p['number'], p.get('printed'), p['kind'], p['title'], p.get('titleVi'),
               p['text'], p.get('textVi'), int(p.get('table', False)),
               p.get('warning'), p.get('duplicateOf'))


def records(book):
    for rid, r in enumerate(book['records'], 1):
        yield (rid, r['name'], r.get('nameVi'), encode(r['aliases']), r['group'],
               r.get('groupVi'), r['source'], *r['range'], r.get('warning'))


def sections(book):
    sid = 0
    for rid, r in enumerate(book['records'], 1):
        for pos, s in enumerate(r['sections'], 1):
            sid += 1
            yield (sid, rid, pos, s['at'], s['title'], s.get('titleVi'), s['text'], s.get('textVi'))


TABLES = {
    'pages': (pages, 'page_no printed kind title_en title_vi text_en text_vi has_table warning duplicate_of',
              'title_en title_vi text_en text_vi'),
    'records': (records, 'record_id name_en name_vi aliases_json group_en group_vi source first_page last_page warning',
                'name_en name_vi aliases_json group_en group_vi'),
    'sections': (sections, 'section_id record_id position page_no title_en title_vi text_en text_vi',
                 'title_en title_vi text_en text_vi')
}
INTS = set('page_no printed has_table duplicate_of record_id first_page last_page section_id position'.split())
REFS = {'first_page': 'pages(page_no)', 'last_page': 'pages(page_no)',
        'page_no': 'pages(page_no)', 'record_id': 'records(record_id)'}


def make_db(book, file):
    db = sqlite3.connect(file)
    db.execute('PRAGMA foreign_keys=ON')
    try:
        with db:
            meta = [(k, encode(v)) for k, v in book.items() if k not in ('pages', 'records')]
            db.execute('CREATE TABLE metadata(key TEXT PRIMARY KEY, value_json TEXT NOT NULL)')
            db.executemany('INSERT INTO metadata VALUES(?,?)', meta)
            check(dict(db.execute('SELECT * FROM metadata')) == dict(meta), 'metadata')
            fts = bool(db.execute("SELECT sqlite_compileoption_used('ENABLE_FTS5')").fetchone()[0])
            for table, (get_rows, fields, search) in TABLES.items():
                cols = fields.split()
                pk = cols[0]
                definitions = [pk + ' INTEGER PRIMARY KEY']
                for col in cols[1:]:
                    spec = col + (' INTEGER' if col in INTS else ' TEXT')
                    if col in REFS:
                        spec += ' REFERENCES ' + REFS[col]
                    definitions.append(spec)
                db.execute(f"CREATE TABLE {table} ({','.join(definitions)})")
                marks = ','.join('?' for col in cols)
                db.executemany(f'INSERT INTO {table} VALUES ({marks})', get_rows(book))
                if fts:
                    db.execute(f"""CREATE VIRTUAL TABLE {table}_fts USING fts5(
                        {','.join(search.split())}, content='{table}', content_rowid='{pk}',
                        tokenize='unicode61 remove_diacritics 2')""")
                    db.execute(f"INSERT INTO {table}_fts({table}_fts) VALUES ('rebuild')")
                    db.execute(f"INSERT INTO {table}_fts({table}_fts,rank) VALUES ('integrity-check',1)")
            db.execute('CREATE UNIQUE INDEX record_order ON sections(record_id,position)')
            db.execute('CREATE INDEX section_page ON sections(page_no)')
            db.execute('CREATE INDEX drug_name ON records(name_en COLLATE NOCASE)')
    finally:
        db.close()
    db = sqlite3.connect(file.as_uri()+'?mode=ro', uri=True)
    try:
        check(db.execute('PRAGMA quick_check').fetchall()==[('ok',)], 'SQLite quick_check')
        check(not list(db.execute('PRAGMA foreign_key_check')), 'SQLite foreign_key_check')
        for table, (get_rows, fields, _) in TABLES.items():
            stored = db.execute(f'SELECT * FROM {table} ORDER BY {fields.split()[0]}')
            for n, pair in enumerate(itertools.zip_longest(get_rows(book), stored), 1):
                check(pair[0] == pair[1], f'SQLite {table} row {n}')
    finally:
        db.close()
    return fts


def parts(s):
    # Leave room for the formula guard and stay below Excel's 253 line feeds.
    if not s:
        return ['']
    if len(s)<16000 and s.count('\n')<=250:
        return [s]
    result = []
    start = width = lines = 0
    for i, ch in enumerate(s):
        cost = 1 + (ord(ch)>65535)
        if width+cost>32000 or (ch=='\n' and lines==250):
            result.append(s[start:i])
            start, width, lines = i, 0, 0
        width += cost
        lines += (ch=='\n')
    result.append(s[start:])
    return result


def guarded(cell):
    return cell.startswith(('\t','\r','\n')) or cell.lstrip().startswith(
        ('=','+','-','@','＝','＋','－','＠','\ufeff'))


def make_csv(path, columns, get_rows, book):
    cols = columns.split()
    extra = ['part', 'parts', 'escaped_fields']
    text = {'text_en','text_vi'}
    raw_rows = output_rows = 0
    with path.open('w', encoding='utf-8-sig', newline='') as fp:
        writer = csv.writer(fp, quoting=csv.QUOTE_ALL)
        writer.writerow(cols+extra)
        for row in get_rows(book):
            raw_rows += 1
            data = dict(zip(cols, row))
            pieces = {k:parts(data[k]) for k in cols if k in text}
            total = max((len(v) for v in pieces.values()), default=1)
            for i in range(total):
                values, guards = [], []
                for col, cell in data.items():
                    if col in pieces:
                        cell = pieces[col][i] if i<len(pieces[col]) else ''
                    if isinstance(cell, str) and guarded(cell):
                        guards.append(col)
                        cell = "'" + cell
                    if isinstance(cell, str) and len(cell)>=16000:
                        check(len(cell.encode('utf-16-le'))<=65534, 'Cell too large')
                    values.append(cell)
                writer.writerow(values+[i+1,total,' '.join(guards)])
                output_rows += 1
    with path.open(encoding='utf-8-sig', newline='') as fp:
        reader = csv.DictReader(fp)
        check(reader.fieldnames == cols+extra, str(path))
        for n, row in enumerate(get_rows(book), 1):
            merged = {k:'' for k in cols}
            index = total = 1
            while index <= total:
                values = next(reader)
                total = int(values['parts'])
                check(int(values['part']) == index and total>=index, f'{path} row {n}')
                for k in values['escaped_fields'].split():
                    check(values[k].startswith("'"), k)
                    values[k] = values[k][1:]
                for k in cols:
                    if k in text or index==1:
                        merged[k] += values[k]
                    else:
                        check(merged[k]==values[k], k)
                index += 1
            expected = ['' if x is None else str(x) for x in row]
            check(list(merged.values())==expected, f'{path} row {n}')
        check(next(reader, None) is None, str(path))
    print(path.name, raw_rows, output_rows, flush=True)


def write_text(book, lang, path):
    with path.open('w',encoding='utf-8',newline='\n') as fp:
        fp.write(book['label']+'\n'+'\n'.join(book['warnings'])+'\n')
        for p in book['pages']:
            title, body = p['title'], p['text']
            if lang=='vi':
                title = p.get('titleVi') or title
                body = p.get('textVi') or ('[Gốc] '+body if body else '')
            page = f"Trang OCR {p['number']}"
            if p.get('printed') is not None:
                page += f" · Trang in {p['printed']}"
            fp.write('\n\n==== '+page+' ====\n'+title+'\n')
            if p.get('warning'):
                fp.write(p['warning']+'\n')
            fp.write(body or '[Không có văn bản OCR]')


def make_exports(source, directory):
    with source.open(encoding='utf-8-sig') as fp:
        book = json.load(fp)
    check(book['schema']=='pharmadesk.drugs.v1' and book['records'] and book['pages'], 'Invalid source')
    shutil.copyfile(source, directory/'book.json')
    def digest(file):
        with file.open('rb') as fp:
            h=hashlib.sha256()
            for block in iter(lambda: fp.read(1<<20), b''):
                h.update(block)
            return h.hexdigest()
    check(digest(source)==digest(directory/'book.json'), 'JSON copy')
    for name,(rows,fields,_) in TABLES.items():
        make_csv(directory/(name+'.csv'), fields, rows, book)
    for lang in ('vi','en'):
        write_text(book, lang, directory/('pages-'+lang+'.txt'))
    fts=make_db(book, directory/'PharmaDesk.sqlite')
    print('SQLite FTS5',fts,flush=True)
    search = ("Các bảng records_fts, sections_fts và pages_fts hỗ trợ tìm toàn văn FTS5. "
              "rowid là khóa chính của bảng tương ứng. Đây là bản tra cứu tĩnh. "
              "Nếu sửa dữ liệu, hãy tạo lại chỉ mục.\n"
              "SELECT rowid, name_en FROM records_fts WHERE records_fts MATCH 'vancomycin'") if fts else ''
    counts = {name:sum(1 for _ in fetch(book)) for name,(fetch,_,_) in TABLES.items()}
    readme = f"""THƯ VIỆN THUỐC ANH – VIỆT | DỮ LIỆU KHÔNG MÃ HÓA

{book['label']}
{counts['records']} chuyên luận, {counts['sections']} mục và {counts['pages']} trang OCR.
Không cần mật khẩu. Bất kỳ ai có tệp đều có thể đọc nội dung. Hãy giữ riêng tư và tuân thủ quyền sử dụng sách.
Không dùng bản OCR hoặc bản dịch máy để kê đơn, tính liều hoặc điều chỉnh điều trị dựa trên theo dõi nồng độ thuốc (TDM).
{chr(10).join(book['warnings'])}

CÁCH MỞ
• book.json giữ nguyên mọi trường của tệp song ngữ. Trong PharmaDesk, mở Tra thuốc → Thư viện → Chọn tệp sách rồi chọn book.json. Ứng dụng khác có thể đọc bằng trình phân tích JSON UTF-8.
• pages-vi.txt và pages-en.txt chứa nội dung theo thứ tự trang. Mở bằng trình đọc văn bản UTF-8. Tiêu đề và cảnh báo có thể dùng tiếng Việt ở cả hai tệp. Các cột bảng được ngăn bằng dấu tab.
• PharmaDesk.sqlite dùng với DB Browser for SQLite hoặc công cụ hỗ trợ SQLite. Mở ở chế độ chỉ đọc. Bảng metadata lưu từng thuộc tính chung dưới dạng JSON trong cột value_json.
• Ba tệp CSV dùng UTF-8 có BOM. Nhập qua chức năng nhập dữ liệu từ văn bản của Excel hoặc LibreOffice, chọn dấu phẩy, dấu nháy kép bao trường và định dạng cột văn bản để tránh tự đổi số, ngày tháng và công thức.

CẤU TRÚC
records lưu tên, nhóm, danh sách tên khác ở dạng JSON và phạm vi trang OCR (first_page, last_page). sections nối với records qua record_id và sắp theo position. pages lưu trang OCR, số trang in printed, cờ bảng has_table và cảnh báo. page_no là số thứ tự trang OCR tính từ 1, liên kết sections với pages. Hậu tố _en chỉ bản tiếng Anh, _vi chỉ bản tiếng Việt. Khi tên riêng tiếng Việt để trống, dùng tên gốc.
Trong CSV, một mục dài có thể chiếm nhiều dòng dữ liệu. Nhóm theo section_id hoặc page_no, sắp theo part từ 1 đến parts, nối riêng text_en và text_vi không thêm ký tự. Các cột khác lặp lại. escaped_fields liệt kê các cột có thêm dấu nháy đơn đầu ô để hạn chế thực thi công thức. Khi đọc CSV bằng mã, bỏ một dấu nháy đơn ở đầu những ô đó trước khi nối. Dùng JSON hoặc SQLite để giữ nguyên kiểu dữ liệu.

VÍ DỤ TÌM KIẾM TRONG SQLITE
SELECT r.name_en, s.title_vi, s.text_vi, s.text_en
FROM records r JOIN sections s ON s.record_id = r.record_id
WHERE r.name_en LIKE '%vancomycin%' ORDER BY r.record_id, s.position

{search}
"""
    (directory/'README.txt').write_text(readme, encoding='utf-8')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('directory',type=Path)
    args=parser.parse_args()
    os.umask(0o077)
    target=args.directory.resolve()
    check(not target.exists() or (target.is_dir() and not any(target.iterdir())), 'Output directory is not empty')
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        dest=Path(temp)
        make_exports(args.source,dest)
        target.mkdir(exist_ok=True)
        for file in dest.iterdir():
            file.rename(target/file.name)
    print('Verified all JSON, SQLite and CSV rows.')


if __name__=='__main__':
    main()
