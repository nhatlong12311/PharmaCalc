"""Build the searchable text and table index from the reviewed ICU handout.

Usage: python3 scripts/extract-hepatic9.py SOURCE.docx
Requires python-docx 1.2. Read only the document body, never execute or bundle
embedded Python. Keep its position and function names as plain-text markers.
"""
from hashlib import sha256
from pathlib import Path
import json
import re
import sys

from docx import Document
from docx.text.paragraph import Paragraph


SOURCE = 'bffde5c5d7d62a2a1dfbb7166f77a56edca3b485b74c136a5b9c0547ad26a97b'
FILENAME = 'chinh-lieu-suy-gan-bang-he-so (2).docx'
DEST = Path(__file__).resolve().parents[1] / 'src/hepatic/v9/book.json'
CODE_SECTIONS = ['11', '12.8', '13.3', '14.7', '14.7', '14.8', '14.9', '14.10']


def extract(path):
    if sha256(path.read_bytes()).hexdigest() != SOURCE:
        raise ValueError('Unrecognized DOCX. Review both content and mappings before regenerating.')
    doc = Document(path)
    assert len(doc.paragraphs) == 438 and len(doc.tables) == 41
    tables = []
    sections = []
    markers = []

    def section(key, title):
        sections.append(dict(key=key, title=title, blocks=[]))

    section('intro', 'Phạm vi áp dụng')
    for part in doc.iter_inner_content():
        blocks = sections[-1]['blocks']
        if not isinstance(part, Paragraph):
            table = [[cell.text for cell in row.cells] for row in part.rows]
            assert all(len(row) == len(table[0]) and all(row) for row in table)
            blocks.append(dict(table=len(tables)))
            tables.append(table)
            continue
        style, text = part.style.name, part.text
        if not text.strip() or style == 'Title':
            continue
        if style.startswith('Heading'):
            if text.startswith('Lưu đồ'):
                section('flow', text)
            else:
                key, title = text.split('. ', 1)
                assert re.fullmatch(r'\d+(?:\.\d+)?', key)
                section(key, title)
            continue
        key = sections[-1]['key']
        functions = re.findall(r'^def (\w+)\(', text, re.M)
        if functions:
            markers.append(key)
            text = 'Hàm ' + ', '.join(functions) + ', mục ' + key
            kind = 'code'
        elif text.startswith('BƯỚC 0'):
            kind = 'flow'
        elif style.startswith('List '):
            kind = 'bullet'
        elif all(run.bold for run in part.runs if run.text.strip()) or text.startswith('Bảng '):
            kind = 'heading'
        elif text.startswith(('Nguồn', '(Nguồn')):
            kind = 'source'
        else:
            kind = 'text'
        blocks.append(dict(text=text, kind=kind))

    assert markers == CODE_SECTIONS
    assert len({s['key'] for s in sections}) == len(sections) == 43
    assert len(tables) == 41 and sum(map(len, tables)) == 533
    assert sum(len(row) for table in tables for row in table) == 2842
    # Independently read all tables and verify their original indices and exact cell strings.
    assert tables == [[[cell.text for cell in r.cells] for r in t.rows] for t in doc.tables]
    assert sum(len(s['blocks']) for s in sections) == 338 + 41
    return dict(file=FILENAME, title=doc.paragraphs[0].text, sections=sections, tables=tables)


if __name__ == '__main__':
    book = extract(Path(sys.argv[1]))
    data = json.dumps(book, ensure_ascii=False, indent=2) + '\n'
    assert 'def ' not in data and json.loads(data) == book
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(data, encoding='utf-8')
    print('Verified 43 sections, 330 prose blocks, 8 code markers and 2842 cells across 41 tables.')
