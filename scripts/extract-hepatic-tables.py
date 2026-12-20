"""Extract clinical text from the two supplied ICU liver documents. Never run embedded code.
Usage: python3 scripts/extract-hepatic-tables.py MAIN.docx SUPPLEMENT.docx
Requires python-docx. Source files are not published with the app.
"""
import ast
import json
import sys
from pathlib import Path
from docx import Document


def read(path):
    document = Document(path)
    return [p.text for p in document.paragraphs], [
        [[cell.text for cell in row.cells] for row in table.rows]
        for table in document.tables
    ]


p, t = read(sys.argv[1])
s, u = read(sys.argv[2])
assert len(t) == 21 and len(u) == 11
assert 'Child-Pugh' in p[18] and 'G7.' in s[74] and 'Bivalirudin' == u[1][1][0] == t[13][5][0]
ids = next([k.value for k in n.value.keys] for n in ast.parse(p[79]).body
           if isinstance(n, ast.Assign) and n.targets[0].id == 'THUOC')
assert len(set(ids)) == len(ids) == 102


def slug(label):
    name = label.lower().strip()
    matches = [k for k in ids if name == k or name.startswith(k + ' ')]
    assert len(matches) == 1, label
    return matches[0]


def keys(label):
    name = label.split(' (')[0].split(', Child-Pugh')[0].split(', điểm')[0]
    if name == 'Aminoglycosid':
        return ['gentamicin', 'amikacin']
    return [slug(part) for part in name.split(', ') if not part.startswith(
        ('aminophylin', 'Aminophylin', 'dạng ', 'fosphenytoin'))]


entries = {}
for i, table in enumerate(t[4:10], 1):
    for row in table[1:]:
        for key in keys(row[0]):
            assert key not in entries
            entries[key] = dict(category=i, params=row, guidance=[])
assert set(entries) == set(ids)

guidance = []
for i, table in enumerate(t[10:15] + [u[2]], 1):
    for row in table[1:] + (u[0][1:] if i == 3 else []):
        if row[0] == 'Bivalirudin':
            row = u[1][1]
        ref = f'D{i}' + (' · Bổ sung bản 4' if row in u[0]+u[1]+u[2] else '')
        for key in keys(row[0]):
            entries[key]['guidance'].append(len(guidance))
        guidance.append([ref, *row])
assert len(guidance) == 86 and sum(not e['guidance'] for e in entries.values()) == 11

monitoring = []
for i in [4, 5, 6]:
    for row in u[i][1:]:
        field = 'timing' if i == 6 else 'monitor'
        for key in keys(row[0]):
            assert field not in entries[key]
            entries[key][field] = len(monitoring)
        monitoring.append([f'G{i-2}', row[0], list(zip(u[i][0][1:], row[1:]))])

data = dict(
    entries=entries, guidance=guidance, monitoring=monitoring, child=t[0], quick=t[15],
    categories=[p[i].split('. ',1)[1].replace(' (bản 4)','') for i in range(63,74,2)],
    sources=[Path(path).name for path in sys.argv[1:3]], scope=p[1],
    rules=p[24:30], physiology=t[2], physiologyNotes=p[32], method=p[34:44],
    renal=t[3], practice=p[48:55], legend=p[58:62], sedation=p[91], anticoag=p[96],
    limits=[s[23],*s[24:28],p[122],*p[124:127],*p[128:137]],
    caseText=p[104], caseSteps=t[16], caseExamples=t[18],
    principles=[s[30],*s[32:36]], timingNote=s[45], citations=[s[38],s[39],s[42]],
    steps={'voriconazol':u[7], 'beta':u[8]}, offLabel={'voriconazol':u[9], 'linezolid':u[10]},
    voriNote=s[71], monitoringLimits=s[75:83],
)
target = Path('src/hepatic/reference.js')
with target.open('w', encoding='utf-8') as out:
    out.write('// Generated from the supplied DOCX tables by scripts/extract-hepatic-tables.py.\n')
    for name, value in data.items():
        out.write('export const ' + name + '=' + json.dumps(value,ensure_ascii=False,indent=2) + ';\n')
print('Drugs',len(entries),'D rows',len(guidance),'G rows',len(monitoring))
