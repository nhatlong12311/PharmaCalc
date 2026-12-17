#!/usr/bin/env python3
"""Export a bilingual PharmaDesk JSON to local, unencrypted standard formats."""
import argparse
import csv
import hashlib
import itertools
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile
import zipfile


def check(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def monographs(book, citation):
    # Preserve all clinical sections, including untranslated ones. Strip only
    # the navigation metadata from the old book and replace page-only sources.
    check(not book.get('scans'), 'Use a text-only source')
    out = {k:book[k] for k in ('schema','label','records','sourceLanguage','warnings') if k in book}
    out['edition'] = 'monographs'
    # Keep the missing-drug and incomplete-entry warnings, without references
    # to duplicated leaves or navigation in a separate page edition.
    def warning(text):
        text = re.sub(r'\s*Hai trang lặp [\d–\-]+ chỉ xuất hiện một lần trong phần chuyên luận\.', '', text)
        text = re.sub(r'Thiếu trang in [\d–\-]+\.', 'Tài liệu gốc thiếu một phần.', text)
        text = re.sub(r' (?:do mất|ở) trang in [\d–\-]+\.', '.', text)
        return re.sub(r' Chỉ còn phần tiếp theo từ trang \d+\.', '', text)
    out['warnings'] = [warning(text) for text in book.get('warnings', [])]
    for r in out['records']:
        check(r.get('sections') and not any(k in r for k in ('scan','page','image')), 'Invalid monograph')
        r.pop('range', None)
        if re.fullmatch(r'Tr\.\s*[\d–\-]+', r['source']):
            r['source'] = citation or book['label']
        if r.get('warning'):
            r['warning'] = warning(r['warning'])
        for section in r['sections']:
            section.pop('at', None)
    return out


def pages(book):
    for p in book['pages']:
        yield (p['number'], p.get('printed'), p['kind'], p['title'], p.get('titleVi'),
               p['text'], p.get('textVi'), int(p.get('table', False)),
               p.get('warning'), p.get('duplicateOf'))


def records(book):
    for rid, r in enumerate(book['records'], 1):
        yield (rid, r['name'], r.get('nameVi'), encode(r['aliases']), r['group'],
               r.get('groupVi'), r['source'], *r.get('range', ()), r.get('warning'))


def sections(book):
    sid = 0
    for rid, r in enumerate(book['records'], 1):
        for pos, s in enumerate(r['sections'], 1):
            sid += 1
            ref = (s['at'],) if 'pages' in book else ()
            yield (sid, rid, pos, *ref, s['title'], s.get('titleVi'), s['text'], s.get('textVi'))


TABLES = {
    'pages': (pages, 'page_no printed kind title_en title_vi text_en text_vi has_table warning duplicate_of',
              'title_en title_vi text_en text_vi'),
    'records': (records, 'record_id name_en name_vi aliases_json group_en group_vi source first_page last_page warning',
                'name_en name_vi aliases_json group_en group_vi'),
    'sections': (sections, 'section_id record_id position page_no title_en title_vi text_en text_vi',
                 'title_en title_vi text_en text_vi')
}
DRUG_TABLES = {
    'records': (records, 'record_id name_en name_vi aliases_json group_en group_vi source warning',
                TABLES['records'][2]),
    'sections': (sections, 'section_id record_id position title_en title_vi text_en text_vi',
                 TABLES['sections'][2])
}
INTS = set('page_no printed has_table duplicate_of record_id first_page last_page section_id position'.split())
REFS = {'first_page': 'pages(page_no)', 'last_page': 'pages(page_no)',
        'page_no': 'pages(page_no)', 'record_id': 'records(record_id)'}


def make_db(book, file, tables):
    db = sqlite3.connect(file)
    db.execute('PRAGMA foreign_keys=ON')
    try:
        with db:
            meta = [(k, encode(v)) for k, v in book.items() if k not in ('pages', 'records')]
            db.execute('CREATE TABLE metadata(key TEXT PRIMARY KEY, value_json TEXT NOT NULL)')
            db.executemany('INSERT INTO metadata VALUES(?,?)', meta)
            check(dict(db.execute('SELECT * FROM metadata')) == dict(meta), 'metadata')
            fts = bool(db.execute("SELECT sqlite_compileoption_used('ENABLE_FTS5')").fetchone()[0])
            for table, (get_rows, fields, search) in tables.items():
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
            if 'pages' in tables:
                db.execute('CREATE INDEX section_page ON sections(page_no)')
            db.execute('CREATE INDEX drug_name ON records(name_en COLLATE NOCASE)')
    finally:
        db.close()
    db = sqlite3.connect(file.as_uri()+'?mode=ro', uri=True)
    try:
        check(db.execute('PRAGMA quick_check').fetchall()==[('ok',)], 'SQLite quick_check')
        check(not list(db.execute('PRAGMA foreign_key_check')), 'SQLite foreign_key_check')
        for table, (get_rows, fields, _) in tables.items():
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
        if book.get('edition')=='monographs':
            def field(item, key):
                return (item.get(key+'Vi') if lang=='vi' else None) or item[key]
            for r in book['records']:
                fp.write('\n\n==== '+field(r,'name')+' ====\n')
                for line in (field(r,'group'), ', '.join(r['aliases']), r['source'], r.get('warning')):
                    if line:
                        fp.write(line+'\n')
                for s in r['sections']:
                    fp.write('\n'+field(s,'title')+'\n'+field(s,'text')+'\n')
            return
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


def write_zip(directory, name, files):
    path = directory/name
    with zipfile.ZipFile(path,'x',compression=zipfile.ZIP_DEFLATED) as archive:
        for filename in files:
            archive.write(directory/filename, filename)
    with zipfile.ZipFile(path) as archive:
        check(archive.testzip() is None, name)


def make_exports(source, directory, drugs_only=False, citation=None):
    with source.open(encoding='utf-8-sig') as fp:
        book = json.load(fp)
    check(book['schema']=='pharmadesk.drugs.v1' and book['records'], 'Invalid source')
    drugs_only = drugs_only or book.get('edition')=='monographs'
    tables = DRUG_TABLES if drugs_only else TABLES
    if drugs_only:
        book = monographs(book, citation)
        (directory/'book.json').write_text(encode(book), encoding='utf-8')
    else:
        check(book.get('pages'), 'Missing pages, use --monographs for drug-only data')
        shutil.copyfile(source, directory/'book.json')
    def digest(file):
        with file.open('rb') as fp:
            h=hashlib.sha256()
            for block in iter(lambda: fp.read(1<<20), b''):
                h.update(block)
            return h.hexdigest()
    if drugs_only:
        check(book==json.loads((directory/'book.json').read_text(encoding='utf-8')), 'JSON export')
    else:
        check(digest(source)==digest(directory/'book.json'), 'JSON copy')
    for name,(rows,fields,_) in tables.items():
        make_csv(directory/(name+'.csv'), fields, rows, book)
    stem = 'records' if drugs_only else 'pages'
    for lang in ('vi','en'):
        write_text(book, lang, directory/(stem+'-'+lang+'.txt'))
    fts=make_db(book, directory/'PharmaDesk.sqlite', tables)
    print('SQLite FTS5',fts,flush=True)
    search = ("Các bảng "+', '.join(name+'_fts' for name in tables)+" hỗ trợ tìm toàn văn FTS5. "
              "rowid là khóa chính của bảng tương ứng. Đây là bản tra cứu tĩnh. "
              "Nếu sửa dữ liệu, hãy tạo lại chỉ mục.\n"
              "SELECT rowid, name_en FROM records_fts WHERE records_fts MATCH 'vancomycin'") if fts else ''
    counts = {name:sum(1 for _ in fetch(book)) for name,(fetch,_,_) in tables.items()}
    units = '' if drugs_only else f" và {counts['pages']} trang OCR"
    layout = 'chuyên luận' if drugs_only else 'trang'
    refs = '' if drugs_only else ' pages lưu trang OCR, số trang in printed, cờ bảng has_table và cảnh báo. page_no là số thứ tự trang OCR tính từ 1, liên kết sections với pages.'
    group_by = 'section_id' if drugs_only else 'section_id hoặc page_no'
    readme = f"""THƯ VIỆN THUỐC ANH – VIỆT | DỮ LIỆU KHÔNG MÃ HÓA

{book['label']}
{counts['records']} chuyên luận, {counts['sections']} mục{units}.
Không cần mật khẩu. Bất kỳ ai có tệp đều có thể đọc nội dung. Hãy tuân thủ quyền sử dụng sách khi sao chép hoặc phân phối lại.
Không dùng bản OCR hoặc bản dịch máy để kê đơn, tính liều hoặc điều chỉnh điều trị dựa trên theo dõi nồng độ thuốc (TDM).
{chr(10).join(book['warnings'])}

CÁCH MỞ
• book.json chứa thư viện song ngữ. Trong PharmaDesk, mở Tra thuốc → Thư viện → Chọn tệp sách rồi chọn book.json. Ứng dụng khác có thể đọc bằng trình phân tích JSON UTF-8.
• {stem}-vi.txt và {stem}-en.txt chứa nội dung theo thứ tự {layout}. Mở bằng trình đọc văn bản UTF-8. Tiêu đề và cảnh báo có thể dùng tiếng Việt ở cả hai tệp. Các cột bảng được ngăn bằng dấu tab.
• PharmaDesk.sqlite dùng với DB Browser for SQLite hoặc công cụ hỗ trợ SQLite. Mở ở chế độ chỉ đọc. Bảng metadata lưu từng thuộc tính chung dưới dạng JSON trong cột value_json.
• Các tệp CSV dùng UTF-8 có BOM. Nhập qua chức năng nhập dữ liệu từ văn bản của Excel hoặc LibreOffice, chọn dấu phẩy, dấu nháy kép bao trường và định dạng cột văn bản để tránh tự đổi số, ngày tháng và công thức.

CẤU TRÚC
records lưu tên, nhóm, nguồn và danh sách tên khác ở dạng JSON. sections nối với records qua record_id và sắp theo position.{refs} Hậu tố _en chỉ bản tiếng Anh, _vi chỉ bản tiếng Việt. Khi tên riêng tiếng Việt để trống, dùng tên gốc.
Trong CSV, một mục dài có thể chiếm nhiều dòng dữ liệu. Nhóm theo {group_by}, sắp theo part từ 1 đến parts, nối riêng text_en và text_vi không thêm ký tự. Các cột khác lặp lại. escaped_fields liệt kê các cột có thêm dấu nháy đơn đầu ô để hạn chế thực thi công thức. Khi đọc CSV bằng mã, bỏ một dấu nháy đơn ở đầu những ô đó trước khi nối. Dùng JSON hoặc SQLite để giữ nguyên kiểu dữ liệu.

VÍ DỤ TÌM KIẾM TRONG SQLITE
SELECT r.name_en, s.title_vi, s.text_vi, s.text_en
FROM records r JOIN sections s ON s.record_id = r.record_id
WHERE r.name_en LIKE '%vancomycin%' ORDER BY r.record_id, s.position

{search}
"""
    (directory/'README.txt').write_text(readme, encoding='utf-8')
    if drugs_only:
        write_zip(directory, 'Thu-vien-thuoc-Anh-Viet.zip', ['book.json'])
        write_zip(directory, 'PharmaCalc-CSV-SQLite-TXT.zip', [
            'PharmaDesk.sqlite','records.csv','sections.csv','records-vi.txt','records-en.txt','README.txt'])


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('directory',type=Path)
    parser.add_argument('--monographs',action='store_true',help='Export drug entries only, including both download ZIPs')
    parser.add_argument('--citation',help='Bibliographic source to replace page-only references')
    args=parser.parse_args()
    os.umask(0o077)
    target=args.directory.resolve()
    check(not target.exists() or (target.is_dir() and not any(target.iterdir())), 'Output directory is not empty')
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        dest=Path(temp)
        make_exports(args.source,dest,args.monographs,args.citation)
        target.mkdir(exist_ok=True)
        for file in dest.iterdir():
            file.rename(target/file.name)
    print('Verified all JSON, SQLite and CSV rows.')


if __name__=='__main__':
    main()
