"""Extract the two ICU books as inert text blocks, preserving order and headings.

Usage: python3 scripts/extract-icu7.py ELECTRO.docx TDM.docx
Requires python-docx 1.2. Only the body of each reviewed file goes into the app.
"""
from hashlib import sha256
from pathlib import Path
from docx import Document
from docx.text.paragraph import Paragraph
import json
import re
import sys

sources = [
    ('7ac0ef4b99363de5da1aff1af490abdf62cbb151c7867256444d93b184ec48c9', 20, 170),
    ('1b9107fbe9b3c5384fe503dc1a8975c8a1ae5b9cebe3c0a2b59dc9e2b7dd9a3b', 12, 263),
]


def read(path, stamp, tables, paragraphs):
    if sha256(path.read_bytes()).hexdigest() != stamp:
        raise ValueError('Review the changed source before regenerating.')
    doc = Document(path)
    assert len(doc.tables) == tables and len(doc.paragraphs) == paragraphs
    book = {'file': path.name, 'title': doc.paragraphs[0].text, 'sections': []}
    sections = book['sections']

    def new_section(key, title):
        sections.append({'key': key, 'title': title, 'blocks': []})

    new_section('intro', 'Phạm vi và đơn vị')
    for item in doc.iter_inner_content():
        if not isinstance(item, Paragraph):
            rows = [[c.text for c in r.cells] for r in item.rows]
            assert all(len(r) == len(rows[0]) for r in rows)
            sections[-1]['blocks'].append({'rows': rows})
            continue
        style, text = item.style.name, item.text.strip()
        if style == 'Title' or not text:
            continue
        if style.startswith('Heading'):
            match = re.fullmatch(r'(?:PHẦN )?([A-D]?\d+(?:\.\d+)?|[A-D])\. (.+)', text)
            if match:
                new_section(*match.groups())
                continue
        heading = style.startswith('Heading') or all(r.bold for r in item.runs if r.text.strip())
        kind = 'label' if heading else 'case' if text.startswith('Ca mẫu') else 'source' if text.startswith('(Nguồn') else 'text'
        sections[-1]['blocks'].append({kind: text})
    groups = []
    for section in sections:
        if not section['blocks']:
            groups.append([section['key'], section['title']])
        else:
            section['group'] = next((t for k,t in reversed(groups) if section['key'].startswith(k)), '')
    book['sections'] = [s for s in sections if s['blocks']]
    assert sum('rows' in block for s in book['sections'] for block in s['blocks']) == tables
    assert len({s['key'] for s in sections}) == len(sections)
    print(path.name, len(book['sections']), 'sections,', tables, 'tables')
    return book


if __name__ == '__main__':
    books = [read(Path(path), *checks) for path, checks in zip(sys.argv[1:], sources, strict=True)]
    dest = Path(__file__).resolve().parents[1] / 'src/icu7/books.json'
    dest.write_text(json.dumps(books, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
