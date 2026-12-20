"""Extract clinical content without executing code from the source document."""
import sys, json, re, hashlib
from pathlib import Path
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
src=Path(sys.argv[1])
d=Document(src)
sections=[]
tables=[]
parts=[]
for b in d.element.body:
    if b.tag.endswith('}tbl'):
        tab=Table(b,d)
        sections[-1]['blocks'].append({'table':len(tables)})
        tables.append([[c.text.strip() for c in row.cells] for row in tab.rows])
    elif b.tag.endswith('}p'):
        p=Paragraph(b,d)
        text=p.text.strip()
        if not text: continue
        if p.style.name=='Title':
            title=text
        elif text.startswith('PHẦN '):
            parts.append(text)
        elif p.style.name.startswith('Heading'):
            key,label=re.fullmatch(r'(\d+(?:\.\d+)?)\.?\s+(.+)',text).groups()
            sections.append({'key':key,'title':label,'blocks':[]})
        elif text.startswith('import math'):
            funcs=re.findall(r'^def (\w+)\(',text,re.M)
            python=text
        else:
            sections[-1]['blocks'].append({'text':text,'kind':{'List Number':'step','List Bullet':'bullet'}.get(p.style.name,'text')})
assert len(tables)==51 and len(parts)==4
assert [s['key'] for s in sections if '.' not in s['key']]==list(map(str,range(26)))
assert len(set(funcs))==len(funcs)
code={match[1]:match[0].strip() for match in re.finditer(r'^def (\w+)\([^\n]+\n(?:[ \t]+[^\n]*(?:\n|$))+',python,re.M)}
assert list(code)==funcs
constants=re.findall(r'^[A-Z][A-Z_]+ = .+$',python,re.M)
assert len(constants)==3
book=dict(constants=constants,code=code,title=title,parts=parts,sections=sections,tables=tables,functions=funcs,source=src.name,sha256=hashlib.sha256(src.read_bytes()).hexdigest())
Path('src/special/book.json').write_text(json.dumps(book,ensure_ascii=False,indent=2)+'\n')
target=Path('build/icu13')
target.mkdir(exist_ok=True,parents=True)
(target/'source.py.txt').write_text(python+'\n')
print(len(sections),len(tables),sum(len(t)-1 for t in tables),len(funcs))
