// node tests/tdm-parity.mjs [path/to/PharmaDesk/tdm.py]
// Reference: PharmaDesk @ 810388a9ae9c94b461c07373627328ccde6c708e.
// Synthetic inputs only. This checks the port against the source, not clinical validity.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cases = [];
function group(fn, base) {
  const add = (label, overrides = {}, fails = false) =>
    cases.push({ fn, label, input: { ...base, ...overrides }, fails });
  add.error = (label, overrides) => add(label, overrides, true);
  return add;
}

const ve = group('vanco_empiric', { age: 58, sex: 'M', weight: 65, height: 168, scr: 1.1 });
ve('normal weight and default thresholds');
ve('weight below 75% of IBW', { weight: 40, hours: 12 });
ve('low weight and interval 24 h', { weight: 57, scr: 1.7 });
ve('adjusted weight and interval 48 h', { sex: 'F', weight: 95, height: 160, scr: 2.1, hours: 96 });
ve('interval 6 h and decimal comma', { scr: '0,45', target_auc: '525', vd_kg: '0,7' });
ve('multiple infusion-rate warnings and loading limit', {
  weight: 160, height: 183, scr: 0.55, age: 31, target_auc: 850, hours: 72,
});
ve('custom thresholds and regimen', {
  thr_peak: 45, thr_trough: 10, man_ld: 1750, man_md: 1250, man_tau: 12.25,
});
ve('incomplete second AUC window', { man_md: 1000, man_tau: 8, hours: 25 });
ve.error('missing creatinine', { scr: '' });
ve.error('nonfinite input', { thr_peak: 'NaN' });
ve.error('malformed weight', { weight: '50kg' });
ve.error('zero rounded maintenance dose', { age: 106, scr: 15, target_auc: 100, vd_kg: 0.3 });
ve.error('infusion too long for interval', { man_md: 2000, man_tau: 1 });

const vt = group('vanco_two', {
  dose1: 1000, tinf1: 2, tau: 12, weight: 70, t1: 2, c1: 30, t2: 9.9, c2: 15,
});
vt('steady state, just before next dose');
vt('steady state with manual gap', {
  tinf1: 1, c2: 19, man_dose: 750, man_tinf: 1.5, man_tau: 12, man_gap: 27.5,
});
vt('first dose and default revised times', { steady: 'N', man_dose: 1250 });
vt('two initial doses, mixed bolus and infusion', {
  steady: 'N', ndose: 2, dose2: 750, tinf2: 1, man_dose: 500, man_tau: 8, man_gap: 12.5,
});
vt('rate warnings for both regimens', { dose1: 1500, tinf1: 1, man_dose: 2000, man_tinf: 1 });
vt('several missed doses', {
  steady: 'N', t2: 27, c2: 4, intervening_dose: 'held', man_dose: 800, man_tau: 16,
});
for (const steady of ['Y', 'N']) {
  for (const t2 of [10, 11]) {
    const id = `steady=${steady}, second sample at +${t2} h`;
    vt.error(id + ', missing history', { steady, t2 });
    vt.error(id + ', intervening dose', { steady, t2, intervening_dose: 'given' });
    vt(id + ', dose held', { steady, t2, intervening_dose: 'held' });
  }
}
vt.error('identical times', { t2: 2 });
vt.error('rising concentration', { c2: 31 });
vt.error('missing second dose', { steady: 'N', ndose: 2 });
vt.error('new dose before second sample', { man_dose: 750, man_gap: 8 });

const start = group('amg_start', {
  age: 52, weight: 63, height: 168, scr: 88, dose: 240, tau: 24,
});
start('both drugs and default targets');
start('low clearance, adjusted weight', { sex: 'F', weight: 96, age: 80, scr: 380, tau: 48 });
start('low weight, off-grid infusion time', { weight: 54, tinf: '0,75', tau: 12 });
start('very low weight, high MIC', { weight: 38, gentamicin_mic: 64, amikacin_mic: 64 });
start('custom targets and MIC', {
  sex: 'Nữ', dose: 750, gentamicin_cmax: 17, gentamicin_cmin: 1.5, gentamicin_mic: 2,
  amikacin_cmax: 48, amikacin_cmin: 3, amikacin_mic: 8, hours: 96,
});
start.error('wrong creatinine scale', { scr: 1.1 });
start.error('gentamicin range', { gentamicin_cmax: 1 });
start.error('amikacin range', { amikacin_cmin: 61 });
start.error('actual infusion longer than interval', { tau: 1, tinf: 2 });

const two = group('amg_two', { dose: 240, tau: 24, t1: 1, c1: 15, t2: 8, c2: 2 });
two('single dose with unchanged regimen');
two('distribution warning and revised regimen', {
  t1: 0.75, new_dose: 320, new_tau: 36, new_tinf: 0.75, mic_gentamicin: 2, mic_amikacin: 4,
});
two('traditional regimen', { mode: 'trad', tau: 12, dose: 80, c1: 5, c2: 1.4 });
two('traditional regimen with custom target and revised dose', {
  mode: 'trad', cmax_t: 20, cmin_t: 0.5, new_dose: 120, new_tinf: 1, new_tau: 12,
});
two.error('sample during infusion', { t1: 0.25 });
two.error('second sample out of order', { t2: 0.5 });
two.error('flat concentrations', { c2: 15 });
two.error('invalid target', { mode: 'trad', cmax_t: 2, cmin_t: 3 });
two.error('MIC exceeds limit', { mic_amikacin: 65 });
two.error('invalid revised infusion', { new_tau: 1, new_tinf: 1.5 });

// Load the original Python module without Flask and evaluate all fixtures in one process.
const path = process.argv[2] || fileURLToPath(new URL('../../goc/tdm.py', import.meta.url));
const reference = spawnSync(process.env.PYTHON || 'python3', ['-B', '-c', `
import json, runpy, sys
tdm = runpy.run_path(sys.argv[1])
results = []
for case in json.load(sys.stdin):
    try:
        results.append({"data": tdm[case["fn"]](case["input"])})
    except ValueError as e:
        results.append({"error": str(e)})
json.dump(results, sys.stdout, allow_nan=False)
`, path], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
if (reference.error) throw reference.error;
assert.equal(reference.status, 0, reference.stderr);
const expected = JSON.parse(reference.stdout);
assert.equal(expected.length, cases.length);
for (const [i, { fn, label, fails }] of cases.entries()) {
  assert.equal('error' in expected[i], fails,
    `${fn} (${label}) unexpected reference outcome: ${expected[i].error ?? 'success'}`);
}

// Compare all keys, warnings, samples, windows, and every time/concentration pair.
let points = 0;
function compare(actual, ref, key) {
  if (typeof ref === 'number') {
    assert.ok(Number.isFinite(actual) && Math.abs(actual - ref) <= 1e-9 * Math.max(1, Math.abs(ref)),
      `${key}: JavaScript ${actual}, Python ${ref}`);
  } else if (Array.isArray(ref)) {
    assert.ok(Array.isArray(actual), key);
    assert.equal(actual.length, ref.length, key);
    if (key.endsWith('.curve')) points += ref.length;
    ref.forEach((value, i) => compare(actual[i], value, `${key}[${i}]`));
  } else if (ref && typeof ref === 'object') {
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(ref).sort(), key);
    for (const name of Object.keys(ref)) compare(actual[name], ref[name], `${key}.${name}`);
  } else {
    assert.equal(actual, ref, key);
  }
}

const engine = await import('../src/tdm-engine.js');
for (const [i, { fn, label, input, fails }] of cases.entries()) {
  const key = `${fn} (${label})`;
  if (fails) {
    assert.throws(() => engine[fn](input), { message: expected[i].error }, key);
  } else {
    compare(engine[fn](input), expected[i].data, key);
  }
}
console.log(`TDM parity OK: ${cases.length} cases including ${cases.filter(c => c.fails).length} errors, ${points} curve points.`);
