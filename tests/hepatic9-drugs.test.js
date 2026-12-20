import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../src/hepatic/v9/book.json' with {type:'json'};
import {drugs,searchDrugs,resolveDrug} from '../src/hepatic/v9/drugs.js';

const ids=query=>searchDrugs(query).map(d=>d.id);
function blocked(id,cp='B',route='po'){
  const value=resolveDrug(id,cp,route);
  assert.equal(value.blocked,true,[id,cp,route].join('/'));
  assert.equal(value.percent,null);
  return [value.text,...value.warnings].join(' ');
}

test('Suy gan · tra được từng hàng thuốc ở mục 4–8 và đủ 15 quy tắc mục 13.4',()=>{
  assert.equal(new Set(drugs.map(d=>d.id)).size,drugs.length);
  for(const t of [2,3,4,5,6,7,8,9,10,20]){
    book.tables[t].forEach(([name],n)=>{
      if(!n)return;
      const matches=drugs.filter(d=>d.refs.some(r=>r.table===t&&r.row===n));
      assert.ok(matches.length,name);
      if(t===20)return;
      for(const item of name.split(/, | và /)){
        assert.ok(searchDrugs(item).some(d=>matches.includes(d)),item);
      }
    });
  }
  assert.deepEqual(ids('rosuvastatin'),['rosuvastatin']);
  assert.deepEqual(ids('Cefoperazon–sulbactam'),['cefoperazon-sulbactam']);
  assert.deepEqual(ids('Không có thuốc này'),[]);
  assert.ok(ids('THEOPHYLLINE').includes('theophylin'));
  assert.ok(ids('chẹn alpha 1').includes('chen-alpha-1'));
  assert.ok(ids('omeprazole').includes('omeprazol'));
  assert.ok(ids('heparin').includes('heparin'));
  assert.ok(ids('vancomycin').includes('vancomycin'));
});

test('Suy gan · không tái tính tỷ lệ của bảng bằng AUC hay bằng mô hình ca mẫu',()=>{
  for(const [id,route,pcts] of [
    ['omeprazol','po',[21,15,10]],['theophylin','po',[70,59,44]],['sirolimus','po',[67,67,50]],
    ['propranolol','po',[null,17,null]],['propranolol','iv',[null,55,null]],
    ['voriconazol','iv',[50,50,null]],['micafungin','iv',[100,100,100]],
    ['dexmedetomidin','iv',[60,50,30]],['tigecyclin','iv',[100,100,50]]
  ])assert.deepEqual(Array.from('ABC',cp=>resolveDrug(id,cp,route).percent),pcts,id);
  assert.match(resolveDrug('sirolimus','B','po').warnings.join(' '),/giữ liều nạp/);
  assert.match(resolveDrug('omeprazol','B','po').warnings.join(' '),/10 mg/);
  assert.match(blocked('verapamil','B','po'),/20–30%.*30%/);
  assert.match(blocked('verapamil','B','iv'),/50% cho liều lặp lại.*đường uống/);
  assert.equal(resolveDrug('verapamil','B','iv').activeRef.table,7);
});

test('Suy gan · đường uống, tĩnh mạch, ngậm dưới lưỡi và xịt mũi không thay thế nhau',()=>{
  for(const cp of 'ABC'){
    for(const [id,pct] of [['diltiazem',60],['nifedipin',50],['cetirizin',60]]){
      const r=resolveDrug(id,cp,'po');
      assert.equal(r.percent,pct,id);
      assert.equal(r.pooled,true);
      assert.match(r.warnings.join(' '),/không tách theo Child-Pugh/);
      blocked(id,cp,'iv');
    }
    assert.match(blocked('nicardipin',cp,'iv'),/tốc độ thấp/);
    if(cp==='C')assert.equal(resolveDrug('nicardipin',cp,'po').percent,25);
    else assert.match(blocked('nicardipin',cp,'po'),/bệnh gan nặng/i);
    assert.doesNotMatch(blocked('domperidon',cp,'iv'),/F0/);
    assert.doesNotMatch(blocked('loratadin',cp,'iv'),/bậc 2/);
    assert.match(blocked('labetalol',cp,'iv'),/chỉnh theo huyết áp/);
    blocked('esmolol',cp,'po');
    blocked('metoprolol',cp,'iv');
    blocked('tigecyclin',cp,'po');
    blocked('sirolimus',cp,'iv');
    blocked('midazolam',cp,'po');
    blocked('buprenorphin-ngam-duoi-luoi',cp,'po');
    blocked('esketamin-xit-mui',cp,'iv');
  }
});

test('Suy gan · không lấy số đầu từ khoảng, liều theo giai đoạn, trần hay phương án ngoài nhãn',()=>{
  assert.equal(resolveDrug('lacosamid','B','po').text,'75% liều tối đa');
  assert.equal(resolveDrug('lansoprazol','C','po').text,'15 mg ngày 1 lần');
  for(const [id,cp,route] of [
    ['lamotrigin','C','po'],['tacrolimus','C','po'],['lacosamid','B','po'],['ondansetron','C','iv'],
    ['eravacyclin','C','iv'],['linezolid','C','iv'],['isavuconazol','C','po'],
    ['caspofungin','B','iv'],['caspofungin','C','iv'],['argatroban','C','iv'],
    ['fentanyl','B','iv'],['flumazenil','C','iv'],['oxycodon','B','po'],
    ['ceftriaxon','C','iv'],['levetiracetam','C','po'],['voriconazol','C','po']
  ])blocked(id,cp,route);
});

test('Suy gan · ưu tiên tránh dùng và điều kiện chưa xác định trước số trong bảng',()=>{
  for(const cp of 'ABC'){
    for(const id of ['valproat','morphin','pethidin','tramadol','codein','phenytoin',
      'metformin','atorvastatin','rosuvastatin','simvastatin','phenobarbital','diazepam',
      'midazolam','lorazepam','valsartan','losartan','aminoglycosid','carbamazepin']){
      for(const route of ['po','iv'])blocked(id,cp,route);
    }
  }
  for(const id of ['rivaroxaban','edoxaban','bosentan']){
    assert.equal(resolveDrug(id,'A','po').percent,100);
    for(const cp of ['B','C'])assert.match(blocked(id,cp),/Tránh/);
  }
  for(const id of ['apixaban','dabigatran'])assert.match(blocked(id,'C'),/không dùng/);
  for(const cp of ['B','C']){
    const r=resolveDrug('domperidon',cp,'po');
    assert.equal(r.activeRef.table,9);
    assert.match(r.text,/chống chỉ định/);
    assert.doesNotMatch(blocked('domperidon',cp),/bậc 2|CYP3A4/);
  }
  for(const id of ['phenytoin','carbamazepin','heparin','enoxaparin'])
    assert.doesNotMatch(blocked(id,'C','iv'),/bậc 2/);
  assert.match(blocked('paracetamol','C','iv'),/chống chỉ định/);
  assert.match(blocked('heparin','B','iv'),/không tăng liều/);
  assert.match(blocked('enoxaparin','C','iv'),/không tăng liều/);
  assert.match(blocked('dabigatran','C'),/heparin/);
  assert.match(blocked('vancomycin','C','iv'),/theo thận/);
  assert.match(blocked('loratadin','C'),/CYP3A4/);
});

test('Suy gan · mọi kết quả tự động đều truy nguyên được tới đúng ô % của tài liệu',()=>{
  for(const {id} of drugs)for(const cp of 'ABC')for(const route of ['iv','po']){
    const r=resolveDrug(id,cp,route);
    assert.ok(r.text&&r.source&&r.warnings.every(Boolean),id);
    assert.equal(r.blocked,r.percent===null);
    if(r.blocked)continue;
    const {table,row}=r.activeRef;
    assert.ok(table>=2&&table<=7,id);
    assert.ok(r.percent>0&&r.percent<=100,id);
    const cell=book.tables[table][row][table<=5?'ABC'.indexOf(cp)+2:2];
    assert.ok(cell.match(/\d+/g).includes(String(r.percent)),id+' '+cell);
  }
  blocked('none');
  blocked('omeprazol','D','po');
  blocked('propranolol','B','');
  blocked('propranolol','B','xx');
});
