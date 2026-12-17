import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evidenceOptions,evidenceUrl} from '../src/open-evidence.js';
import {organize} from '../src/drugs/monograph.js';

const selected=({choices,topic})=>choices.find(c=>c.id===topic);

test('OpenEvidence · mặc định theo mục chuyên luận, chỉ lấy tên thuốc và mã chủ đề',()=>{
  const titles=['Renal Impairment: Adult','Dosing','Drug Interactions','Contraindications','Adverse Reactions','Hepatic Impairment: Adult','Monitoring Parameters'];
  const {rows}=organize(titles.map(title=>({title,text:'PRIVATE_OCR'})));
  const expected=['renal','dose','interaction','safety','safety','liver','monitor'];
  for(const [i,row] of rows.entries()){
    const result=evidenceOptions('Vancomycin',row.id);
    assert.equal(result.topic,expected[i]);
    for(const item of result.choices.filter(o=>o.id!=='custom')){
      for(const lang of ['vi','en']){
        assert.match(item[lang],/Vancomycin/);
        assert.doesNotMatch(item[lang],/PRIVATE_OCR|\{drug\}/);
      }
    }
  }
  assert.equal(evidenceOptions('Amikacin','OTHER_PRIVATE_TEXT').topic,'use');
  assert.equal(evidenceOptions('Amikacin','tdm').topic,'tdm');
  assert.equal(evidenceOptions('Amikacin','crrt').topic,'crrt');
  assert.match(selected(evidenceOptions('Thuốc $&','dose')).vi,/Thuốc \$&/);
});

test('OpenEvidence · CrCl độc lập với dữ liệu ca bệnh và cho phép tự viết',()=>{
  const options=evidenceOptions(undefined,'crcl');
  assert.deepEqual(options.choices.map(c=>c.id),['crcl','custom']);
  assert.match(selected(options).vi,/Cockcroft–Gault/);
  assert.match(selected(options).en,/eGFR/);
  for(const input of [' ',undefined,{name:'PRIVATE'}]){
    const blank=selected(evidenceOptions(input,'dose'));
    assert.equal(blank.id,'custom');
    assert.equal(blank.vi,'');
    assert.equal(blank.en,'');
  }
});

test('OpenEvidence · liên kết cố định không chứa câu hỏi, Android chỉ cho phép mở ngoài sau thao tác',()=>{
  assert.equal(evidenceUrl,'https://www.openevidence.com/');
  const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const ui=source('src/OpenEvidence.jsx');
  assert.match(ui,/href=\{evidenceUrl\} target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|window\.open)\b/);
  const wrapper=source('android/src/MainActivity.java');
  assert.ok(wrapper.includes('OPEN_EVIDENCE = "'+evidenceUrl+'"'));
  assert.match(wrapper,/request\.isForMainFrame\(\) && request\.hasGesture\(\)\s*&& \(PAPER\.equals\(uri\.toString\(\)\) \|\| OPEN_EVIDENCE\.equals\(uri\.toString\(\)\)\)/);
  assert.match(wrapper,/setBlockNetworkLoads\(true\)/);
  assert.doesNotMatch(source('android/AndroidManifest.xml'),/android.permission.INTERNET/);
});
