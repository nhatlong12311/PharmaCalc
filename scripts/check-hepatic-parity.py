"""Compare the app to the reviewed Python in the original ICU liver v4 DOCX.

    python3 scripts/check-hepatic-parity.py MAIN.docx SUPPLEMENT.docx

Requires python-docx and Node. Run offline on developer machines only. The
cartesian product probes numerical branches, *not* clinical appropriateness.
No uploaded source is installed or transmitted to the browser.
"""
import ast
from hashlib import sha256
from itertools import product
import json
from math import isclose
from pathlib import Path
import subprocess
import sys

from docx import Document

ROOT = Path(__file__).resolve().parents[1]
# These are the two sources manually reviewed for this version. Never use a
# digest supplied by a document. Re-review changes before updating either pin.
PART_C = '47ada3b418b02ce1aa1001ac0af36874094e680c1275596ee4a33431b6d7a7ae'
SUPPLEMENT = '9132eae1be75c9f8caf43bd3acb26fbf862e06e6db68b6a3ba5f31e9f1681f30'


def reference(path):
    source, = (p.text for p in Document(path).paragraphs if 'THUOC = {' in p.text)
    if sha256(source.encode()).hexdigest() != PART_C:
        raise ValueError('Not the reviewed part C v4. Refusing to run.')
    tree = ast.parse(source)
    attrs = {'append', 'format', 'get', 'items', 'lower', 'startswith', 'upper', 'values'}
    if any(isinstance(n, (ast.Import, ast.ImportFrom)) or
           isinstance(n, ast.Attribute) and n.attr not in attrs or
           isinstance(n, ast.Name) and n.id.startswith('__') and n.id != '__name__'
           for n in ast.walk(tree)):
        raise ValueError('Unexpected syntax in the reviewed code')
    lines = []
    # The fixed digest above is the trust boundary. Limit the namespace to
    # numerical, data and display primitives used by that exact program.
    safe = dict(abs=abs, dict=dict, isinstance=isinstance, max=max, min=min,
                round=round, sorted=sorted, str=str, sum=sum, ValueError=ValueError,
                print=lambda *args: lines.append(' '.join(map(str, args))))
    namespace = {'__builtins__': safe, '__name__': '__main__'}
    exec(compile(tree, '<reviewed part C v4>', 'exec'), namespace)
    checks = [s for s in lines if s.startswith(('ĐẠT', 'LỆCH'))]
    errors = [s for s in checks if s.startswith('LỆCH')]
    if len(checks) != 82 or errors or len(namespace['THUOC']) != 102:
        raise AssertionError((len(checks), errors))
    print(f'Python self-tests passed: {len(checks)}')
    return namespace


def concentration_examples(py):
    # Supplement E2, then G5 boundary values and toxicity override.
    checks = []

    def add(drug, tool, values, result, group='B'):
        checks.append(([drug, tool, group, values], result))

    add('linezolid', 'linear', dict(dose=200, measured=8, target=4, steady='yes'),
        [py['chinh_tuyen_tinh'](200, 8, 4)])
    add('phenytoin', 'phenytoin-albumin', dict(total=8, albumin=2),
        [py['phenytoin_hieu_chinh'](8, 2, k) for k in (0.2, 0.29)])
    mm = py['phenytoin_mm'](300, 8, 15)
    add('phenytoin', 'phenytoin-mm', dict(dose=300, measured=8, target=15, steady='yes', binding='yes'),
        [mm['vmax'], mm['lieu_moi']])
    for half in (60.7, 29.1):
        add('', 'steady-state', dict(hours=120, halfLife=half),
            [100 * py['ty_le_on_dinh'](120, half), py['ngay_dat_on_dinh'](half)])
    add('linezolid', 'linezolid-auc', dict(measured=7, steady='yes'), [py['linezolid_auc_tu_day'](7)])
    for group in 'ABC':
        rate = py['theophylin_toc_do'](group, 10)
        add('theophylin', 'theophylin-rate', dict(target=10), [rate, rate / 0.8], group)
    for name in ('meropenem', 'piperacilin-tazobactam', 'cefepim'):
        for c, mic in [(90, 8), (1.99, 1), (2, 1), (3.99, 1), (4, 1), (8, 1),
                       (8.01, 1), (10, 1), (10.01, 1)]:
            beta = py['beta_lactam_tdm'](c, mic)
            add(name, 'beta-lactam', dict(measured=c, mic=mic, steady='yes'),
                [beta['ty_so'], beta['he_so']])
    for level, toxic in product((0.99, 1, 5.5, 5.51, 6.2, 10, 10.01), (False, True)):
        add('voriconazol', 'voriconazol',
            dict(measured=level, toxicity='yes' if toxic else 'no', usual='yes', steady='yes'),
            [py['voriconazol_tdm'](level, toxic)['he_so']])
    return checks


def supplement(path, py):
    if sha256(Path(path).read_bytes()).hexdigest() != SUPPLEMENT:
        raise ValueError('Supplement does not match the reviewed v4 tables')
    doc = Document(path)
    rows = [row.cells[1].text for row in doc.tables[3].rows[1:]]
    # Compare all 16 E2 rows at the precision printed in the DOCX.
    estimate = py['uoc_luong']

    def fmt(x, places=3):
        return f'{x:.{places}f}'.replace('.', ',')

    def chosen(drug, group='C', crcl=100, route='iv'):
        return estimate(drug, group, crcl, route)['chon']

    mm = py['phenytoin_mm'](300, 8, 15)
    beta = py['beta_lactam_tdm'](90, 8)
    values = [
        [fmt(estimate('oxycodon', 'B', 100, r)['mo_hinh'][0])] for r in ('po', 'iv')
    ] + [
        [fmt(chosen('cefepim', 'B', 50))], [fmt(chosen('daptomycin', 'B', 50), 2)],
        [fmt(chosen('octreotid', 'B'), 2)], [fmt(chosen('tacrolimus'), 2)],
        [fmt(chosen('rifaximin', route='po'), 2) + ' / ' + fmt(chosen('terlipressin', crcl=30), 2)],
        [fmt(py['chinh_tuyen_tinh'](200, 8, 4), 0)],
        [fmt(py['phenytoin_hieu_chinh'](8, 2, k), 1) for k in (0.2, 0.29)],
        [fmt(mm['vmax'], 2), fmt(mm['lieu_moi'], 0)],
        [fmt(py['ty_le_on_dinh'](120, half)) for half in (60.7, 29.1)],
        [fmt(py['ngay_dat_on_dinh'](60.7), 1)], [fmt(py['linezolid_auc_tu_day'](7), 1)],
        [fmt(py['theophylin_toc_do']('C'))], [fmt(beta['ty_so'], 2), fmt(beta['he_so'], 1)],
        [fmt(py['voriconazol_tdm'](6.2)['he_so'], 1)]
    ]
    for row, expected in zip(rows, values, strict=True):
        if not all(value in row for value in expected):
            raise AssertionError((row, expected))
    print(f'Supplement E2 rows passed: {len(rows)}')


NODE = """
import {readFileSync} from 'node:fs';
import {estimate} from './src/hepatic/model.js';
import {concentrationTools,steadyState} from './src/hepatic/concentration.js';
import {evaluate} from './src/icu/core.js';
const {cases,tdm}=JSON.parse(readFileSync(0,'utf8'));
const run=([id,group,crcl,route,albumin,dose])=>estimate({id,group,crcl,route,albumin,dose});
const check=([drug,id,group,input])=>{
  const descriptor=id==='steady-state'?steadyState:concentrationTools(drug,group).find(t=>t.id===id);
  return evaluate(descriptor,input).rows.map(row=>row[1]);
};
console.log(JSON.stringify([cases.map(run),tdm.map(check)]));
"""


def compare(a, b, where):
    if isinstance(a, dict) and isinstance(b, dict) and a.keys() == b.keys():
        for key in a:
            compare(a[key], b[key], f'{where}.{key}')
    elif isinstance(a, (list, tuple)) and isinstance(b, list) and len(a) == len(b):
        for i, (x, y) in enumerate(zip(a, b)):
            compare(x, y, f'{where}[{i}]')
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if not isclose(a, b, rel_tol=1e-12, abs_tol=1e-14):
            raise AssertionError((where, a, b))
    elif a != b:
        raise AssertionError((where, a, b))


def main(primary, appendix):
    py = reference(primary)
    supplement(appendix, py)
    samples = [(100, None, None), (56.4, 2.6, 100), (70, None, 0.4), (40, 2.8, 1),
               (50, 3.5, 2.5), (135, 5, 25), (5, 1.9, 0.01)]
    cases = [(drug, group, crcl, route, albumin, dose)
             for drug, group, route in product(py['THUOC'], 'ABC', ('iv', 'po'))
             for crcl, albumin, dose in samples]
    tests = concentration_examples(py)
    raw = subprocess.check_output(
        ['node', '--input-type=module', '-e', NODE], cwd=ROOT, text=True,
        input=json.dumps(dict(cases=cases, tdm=[case for case, _ in tests])))
    results, measured = json.loads(raw)
    for args, output in zip(cases, results, strict=True):
        compare(py['uoc_luong'](*args), output, str(args))
    for (args, expected), output in zip(tests, measured, strict=True):
        compare(expected, output, str(args))
    print(f'Part C matched: {len(cases)} cases, 102 drugs × 3 groups × 2 routes × {len(samples)} profiles')
    print(f'Part G matched: {len(tests)} cases')


if __name__ == '__main__':
    main(*sys.argv[1:])
