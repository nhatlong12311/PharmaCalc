"""Compare the reviewed Python examples and the v9 JS pctDose implementation.

    python3 scripts/check-hepatic9-parity.py SOURCE.docx

Offline developer check with python-docx, Python 3.12+ (compensated sum) and
Node. This checks numerical equivalence only, not clinical applicability.
"""
import ast
from hashlib import sha256
from io import BytesIO
from itertools import product
import json
import math
from pathlib import Path
from random import Random
import subprocess
import sys

from docx import Document

ROOT = Path(__file__).resolve().parents[1]
DOCX = 'bffde5c5d7d62a2a1dfbb7166f77a56edca3b485b74c136a5b9c0547ad26a97b'
PYTHON = '04d5d0c193a2b22ead1b39a6c404becc99c2c723d475fd32a126f951928942c2'
PARAGRAPHS = (89, 145, 158, 210, 235, 263, 306, 351)
FUNCTIONS = {
    'pct_dose', 'e_gan', 'khoang_e', 'f_oral_xo_gan', 'fu_moi', 'tpe_loai_bo',
    'cefiderocol_crrt', 'cl_cefiderocol_crrt', 'fluconazol_crrt',
    'toc_do_ha_than_nhiet', 'levetiracetam_crrt', 'ty_so_calci', 'tai_citrat',
    'toc_do_bom_citrat', 'citrat_den_benh_nhan', 'argatroban_ml_gio',
}
# Results as printed in each block's comments. For TPE the separate observed
# percentages in those comments are not the predictions of the model.
EXAMPLES = [
    [15.5, 32.5, 49.0],
    [0.82, 0.335, 0.335, (0.333, 0.606), (0.416, 0.756), 0.804, (0.433, 0.788), 0.071, 0.024],
    [0.6, 0.095],
    [(0.632, 0.095), (0.632, 0.038)],
    ['2 g moi 12 gio', (2.13, 3.43), (0.632, 0.271), (0.632, 0.135)],
    [(2.11, 870), (3.07, 1266), (0.632, 0.039), (0.632, 0.136)],
    [(3.03, 75, 752), (3.66, 91, 907), (4.15, 103, 1030), (2.30, 57, 569), 23.1, (0.632, 0.042)],
    [2.74, 24.0, 18.0, 176.5, 12.0, 6.0, 2.1, 0.84, 0.42],
]


def reference(path):
    # Both fixed digests are required. Never execute a replacement document.
    data = path.read_bytes()
    if sha256(data).hexdigest() != DOCX:
        raise ValueError('Not the reviewed v9 DOCX.')
    doc = Document(BytesIO(data))
    paragraphs = doc.paragraphs
    blocks = [paragraphs[i].text for i in PARAGRAPHS]
    if sha256('\n'.join(blocks).encode()).hexdigest() != PYTHON:
        raise ValueError('Unexpected Python source.')

    safe = dict(min=min, sum=sum, round=round, ValueError=ValueError)
    env = {'math': math, '__builtins__': safe}
    for block, expected in zip(blocks, EXAMPLES, strict=True):
        actual = []
        for node in ast.parse(block).body:
            if isinstance(node, ast.Import) and ast.unparse(node) == 'import math':
                continue  # Supplied above. Never run imports from the file.
            if isinstance(node, ast.Assign) and node.targets[0].id in ('H', 'HA_THAN_NHIET'):
                env[node.targets[0].id] = ast.literal_eval(node.value)
            elif isinstance(node, ast.FunctionDef) and node.name in FUNCTIONS:
                for child in ast.walk(node):
                    if isinstance(child, (ast.Import, ast.ImportFrom)) or (
                        isinstance(child, ast.Attribute) and child.attr not in {'exp', 'get', 'items', 'index'}
                    ) or (isinstance(child, ast.Name) and child.id.startswith('__')):
                        raise ValueError('Unexpected syntax in arithmetic function.')
                # Compile only the identified and hash-pinned definitions.
                exec(compile(ast.Module([node], []), '<reviewed v9>', 'exec'), env)
            elif isinstance(node, ast.Expr) and isinstance(node.value, ast.Call) and node.value.func.id in FUNCTIONS:
                call = node.value
                args = [ast.literal_eval(arg) for arg in call.args]
                kwargs = {arg.arg: ast.literal_eval(arg.value) for arg in call.keywords}
                value = env[call.func.id](*args, **kwargs)
                actual.append(round(value, 3) if call.func.id == 'fu_moi' else value)
            else:
                raise ValueError('Unexpected statement in reference.')
        if actual != expected:
            raise AssertionError((actual, expected))

    coefficients = [tuple(float(cell.text.replace(',', '.')) for cell in row.cells[1:])
                    for row in doc.tables[1].rows[1:9]]
    if coefficients != list(env['H'].values()):
        raise AssertionError('Section 3 table differs from section 11 H.')
    print(f'{sum(map(len, EXAMPLES))} source examples match their comments across {len(blocks)} blocks.')
    return env


def cases(keys):
    yield dict(cp='B', auc_ratio=6.47)
    yield dict(cp='B', fe=0.3, crcl=50, pathways={'CYP3A4': 1})
    yield dict(cp='B', cl_ratio=0.49)
    for cp, key, fe, crcl in product('ABC', keys, (0, 0.1, 0.3, 0.75, 1), (0, 5, 33.3, 50, 99.9, 100, 145)):
        yield dict(cp=cp, fe=fe, crcl=crcl, pathways={key: 1})
    rng = Random(90407)
    metabolic = [key for key in keys if key != 'flow_iv']
    for cp in 'ABC':
        yield dict(cp=cp)  # A, B fallback and missing-data error for C.
        for ratio in (0.0625, 0.1875, 0.3125, 0.4375):
            yield dict(cp=cp, cl_ratio=ratio)  # Binary-exact halfway cases.
        for _ in range(500):
            f0 = rng.choice([None, 1, rng.uniform(0.01, 1)])
            yield dict(cp=cp, auc_ratio=rng.uniform(0.35, 10), f0=f0)
            yield dict(cp=cp, cl_ratio=rng.uniform(0.02, 1.25), f0=f0)
            paths = rng.sample(metabolic, rng.randint(2, len(metabolic)))
            cuts = [0, *sorted(rng.sample(range(1, 100), len(paths) - 1)), 100]
            weights = {key: (cuts[i+1] - cuts[i]) / 100 for i, key in enumerate(paths)}
            yield dict(cp=cp, fe=rng.random(), crcl=rng.uniform(0, 160), pathways=weights, f0=f0)


def check(env):
    inputs, expected = [], []
    rename = {'auc_ratio': 'aucRatio', 'cl_ratio': 'clRatio'}
    for args in cases(env['H']):
        inputs.append({rename.get(k, k): v for k, v in args.items()})
        try:
            expected.append(env['pct_dose'](**args))
        except ValueError:
            if args != {'cp': 'C'}:
                raise
            expected.append('missing-C')
    js = """
        import {readFileSync} from 'node:fs';
        import {pctDose} from './src/hepatic/v9/math.js';
        const results = JSON.parse(readFileSync(0, 'utf8')).map(input => {
          try { return pctDose(input); }
          catch (e) {
            if (e instanceof RangeError && e.message.includes('Child-Pugh C')) return 'missing-C';
            throw e;
          }
        });
        process.stdout.write(JSON.stringify(results));
    """
    output = subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=ROOT,
                                     input=json.dumps(inputs), text=True)
    for args, py, app in zip(inputs, expected, json.loads(output), strict=True):
        if py != app:
            raise AssertionError((args, py, app))
    print(f'{len(inputs)-1} numeric pctDose results match Python exactly. Both reject missing data for C.')


if __name__ == '__main__':
    check(reference(Path(sys.argv[1])))
