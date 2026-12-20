import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../src/hepatic/v9/examples.js';

test('Mục 10 · sáu ca có dữ liệu mẫu, các bước tính, kết quả và lưu ý', () => {
  assert.deepEqual(cases.map(c => c.name), [
    'Omeprazol','Theophylin','Sirolimus','Thuốc qua CYP3A4','Verapamil','Propranolol',
  ]);
  for (const {inputs, result} of cases) {
    const {headline,detail,steps,warnings} = result();
    assert.ok(steps.length >= 2 && warnings.length);
    for (const text of [inputs,headline,detail,...steps,...warnings]) {
      assert.ok(typeof text === 'string' && text.trim().length);
      assert.doesNotMatch(text, /undefined|null|NaN|Infinity/);
    }
  }
});

test('Ca 1 và 2 · giữ đơn vị, phân biệt tỷ lệ còn lại với mức giảm', () => {
  assert.match(cases[0].inputs, /Child-Pugh B.*6,47.*40 mg\/ngày/);
  const omeprazol = cases[0].result();
  assert.match(omeprazol.headline, /15,5%.*6,2 mg\/ngày/);
  assert.match(omeprazol.detail, /15%.*6 mg\/ngày/);
  assert.match(omeprazol.warnings[0], /viêm thực quản trợt.*10 mg/);
  assert.match(cases[1].inputs, /Child-Pugh C.*0,44/);
  const theophylin = cases[1].result();
  assert.match(theophylin.headline, /44%/);
  assert.match(theophylin.detail, /Giảm 56%/);
});

test('Ca 3 và 4 · ưu tiên nhãn sirolimus và đối chiếu hệ số gan thận', () => {
  const sirolimus = cases[2].result();
  assert.match(sirolimus.headline, /nhãn.*67%/);
  assert.match(sirolimus.detail, /Giữ nguyên liều nạp/);
  assert.match(sirolimus.steps.join(' '), /1,94.*51,5%.*52%/);
  assert.match(cases[3].inputs, /Child-Pugh B.*CYP3A4.*fe 0,30.*CrCl 50 mL\/phút/);
  const model = cases[3].result();
  assert.match(model.headline, /32,5%/);
  assert.match(model.steps.join(' '), /KF.*0,5.*H = .*0,25/);
  assert.match(model.detail, /33%/);
});

test('Ca 5 và 6 · phân biệt đường dùng, số liệu gộp và chuyển từ AUC tĩnh mạch', () => {
  const verapamil = cases[4].result();
  assert.doesNotMatch(JSON.stringify([cases[4].inputs,verapamil]), /Child-Pugh [ABC]\b/);
  assert.match(verapamil.headline, /suy gan nặng.*30%.*nhãn/);
  assert.match(verapamil.detail, /50%.*liều lặp lại/);
  assert.match(verapamil.steps[0], /0,49 = 49%/);
  assert.match(verapamil.steps[1], /0,20 = 20%/);
  assert.match(verapamil.warnings[0], /khoảng PR/);
  const propranolol = cases[5].result();
  assert.match(propranolol.headline, /15% liều uống/);
  assert.match(propranolol.steps[0], /0,27.*1,8.*15%/);
  assert.match(propranolol.steps[1], /100 \/ 6.*16,7%.*17%/);
  assert.match(propranolol.warnings[0], /Không nhân thêm F0/);
});
