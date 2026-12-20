import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../src/hepatic/v9/book.json' with {type:'json'};
import {drugs,resolveDrug} from '../src/hepatic/v9/drugs.js';
import {measurement} from '../src/hepatic/v9/measurements.js';

// Chỉ đối chiếu cột số đo. Các tỷ lệ liều trong bảng có thể khác phép tính.
const measured = [
  // Thuốc, đường dùng, mục, đại lượng, nhóm A / B / C, gộp.
  ['voriconazol','iv po','4.1','cl',[0.25,0.25,null],true],
  ['caspofungin','iv','4.1','auc',[1.55,null,null]],
  ['anidulafungin','iv','4.1','auc',[0.72,0.98,0.67]],
  ['posaconazol','iv po','4.1','auc',[1.43,1.27,1.21]],
  ['moxifloxacin','iv po','4.1','auc',[0.78,1.02,null]],
  ['remdesivir','iv','4.1','auc',[null,1.15,2.44]],
  ['rifaximin','po','4.1','auc',[10,14,21]],
  ['dexmedetomidin','iv','4.2','cl',[0.59,0.51,0.32]],
  ['lidocain','iv','4.2','cl',[0.81,null,0.35]],
  ['lamotrigin','po','4.2','auc',[1.1,1.5,null]],
  ['theophylin','iv po','4.2','cl',[0.70,0.59,0.44]],
  ['metoprolol','po','4.3','auc',[2.1,2.8,4.5]],
  ['propranolol','po','4.3','auc',[null,6,null]],
  ['propranolol','iv','4.3','auc',[null,1.8,null]],
  ['apixaban','po','4.3','auc',[1.03,1.09,null]],
  ['ticagrelor','po','4.3','auc',[1.23,null,null]],
  ['argatroban','iv','4.3','cl',[null,0.37,null],true],
  ['omeprazol','po','4.4','auc',[4.78,6.47,10.5]],
  ['empagliflozin','po','4.4','auc',[1.23,1.47,1.75]],
  ['dapagliflozin','po','4.4','auc',[null,null,1.67]],
  ['linagliptin','po','4.4','auc',[0.76,0.86,1]],
  ['sitagliptin','po','4.4','auc',[null,1.21,null]],
  ['sirolimus','po','4.4','auc',[1.43,1.94,2.89]],
  ['nicardipin','po','5','auc',[null,null,4],true],
  ['verapamil','po','5','cl',[0.20,0.20,0.20],true],
  ['bisoprolol','po','5','cl',[0.76,0.76,0.76],true],
  ['furosemid','iv po','5','cl',[0.85,0.85,0.85],true],
  ['fluconazol','iv po','5','auc',[1.16,1.16,null],true],
  ['sildenafil','po','5','auc',[1.85,1.85,null],true],
  ['cetirizin','po','5','cl',[0.6,0.6,0.6],true],
  ['verapamil','iv','6','cl',[0.49,0.49,0.49],true],
];

test('Suy gan · tỷ số đúng theo thuốc, nhóm Child-Pugh, đường dùng và mục nguồn', () => {
  for (const [id,routes,source,kind,values,pooled=false] of measured) {
    for (const route of routes.split(' ')) for (const [i,cp] of [...'ABC'].entries()) {
      const key = [id,cp,route].join('/');
      const value = measurement(id,cp,route);
      if (values[i]===null) {
        assert.equal(value,null,key);
        continue;
      }
      assert.deepEqual(value,{source,kind,ratio:values[i],pooled,label:value?.label},key);
      assert.match(value.label,kind==='auc'?/^AUC/:/^Thanh thải/,key);
    }
  }
});

test('Suy gan · mọi tỷ số có trong cột số đo và không bỏ qua điều kiện tránh dùng', () => {
  for (const {id} of drugs) for (const cp of 'ABC') for (const route of ['po','iv']) {
    const value = measurement(id,cp,route);
    const key = [id,cp,route].join('/');
    const row = measured.find(([name,routes])=>name===id && routes.split(' ').includes(route));
    assert.equal(value?.ratio??null,row?.[4]['ABC'.indexOf(cp)]??null,key);
    if (!value) continue;
    const {activeRef,blocked} = resolveDrug(id,cp,route);
    assert.ok(!blocked || id==='verapamil',key);
    const evidence = book.tables[activeRef.table][activeRef.row][1];
    if (id==='dexmedetomidin') {
      assert.match(value.label,/tự do/);
      assert.ok(evidence.split('thanh thải tự do ')[1].split(';')[0].includes(value.ratio*100+'%'),key);
    } else {
      const values = [...evidence.matchAll(/(?:×| \/ )(\d+(?:,\d+)?)/g)].map(m=>Number(m[1].replace(',','.')));
      assert.ok(values.includes(value.ratio),key);
    }
  }
});

test('Suy gan · giữ nguyên liều nhãn khi số đo khác và tách hai đường dùng của verapamil', () => {
  assert.equal(measurement('sirolimus','B','po').ratio,1.94);
  assert.equal(resolveDrug('sirolimus','B','po').percent,67);
  assert.equal(measurement('dexmedetomidin','B','iv').ratio,0.51);
  assert.equal(resolveDrug('dexmedetomidin','B','iv').percent,50);
  assert.match(measurement('verapamil','B','iv').label,/tĩnh mạch.*lặp lại/);
  assert.match(measurement('verapamil','C','po').label,/biểu kiến.*uống/);
  assert.match(measurement('remdesivir','C','iv').label,/tự do/);
});

test('Suy gan · bỏ trống khi chỉ có khoảng, mô hình, điều kiện riêng hoặc dữ liệu không khớp', () => {
  for (const args of [
    ['omeprazol','B','iv'],['sirolimus','D','po'],['verapamil','C','im'],['verapamil',null,'po'],
    ['nicardipin','C','iv'],['diltiazem','B','iv'],['ceftriaxon','B','iv'],['argatroban','A','iv'],
    ['carvedilol','B','po'],['rivaroxaban','B','po'],['bosentan','B','po'],['valsartan','A','po'],
    ['pantoprazol','A','po'],['linezolid','C','iv'],['micafungin','C','iv'],['tigecyclin','C','iv'],
    ['metronidazol','C','iv'],['diltiazem','B','po'],['fluconazol','C','iv'],['tacrolimus','C','po'],
    ['no-such-drug','B','po'],['constructor','B','po'],
  ]) assert.equal(measurement(...args),null,args.join('/'));
});
