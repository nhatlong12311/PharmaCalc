import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evidenceOptions,evidenceUrl,isAndroidAsset} from '../src/open-evidence.js';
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

const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const ui=source('src/OpenEvidence.jsx');
const wrapper=source('android/src/MainActivity.java');

test('OpenEvidence · chỉ tài nguyên APK dùng điều hướng để Android nhận thao tác bấm',()=>{
  assert.equal(isAndroidAsset(new URL('file:///android_asset/PharmaDesk.html#tdm')),true);
  for(const url of ['https://example.org/android_asset/PharmaDesk.html','https://example.org/#drugs',
      'file://example.org/android_asset/PharmaDesk.html','file:///Downloads/PharmaDesk.html',
      'file:///android_asset/PharmaDesk.html.other']){
    assert.equal(isAndroidAsset(new URL(url)),false,url);
  }
  assert.match(ui,/target=\{isAndroidAsset\(location\)\?'_self':'_blank'\}/);
  assert.match(wrapper,/APP = "file:\/\/\/android_asset\/PharmaDesk.html"/);
});

test('OpenEvidence · liên kết ngoài cố định, không nhúng trang hoặc chuyển dữ liệu và bản nháp',()=>{
  assert.equal(evidenceUrl,'https://www.openevidence.com/');
  const link=ui.match(/<a className="oe-ask"[^>]+>/)[0];
  assert.match(link,/href=\{evidenceUrl\}/);
  assert.match(link,/referrerPolicy="no-referrer"/);
  assert.match(link,/rel="noopener noreferrer"/);
  assert.doesNotMatch(link,/onClick|drug=|question=|ping=/);
  assert.match(ui,/<AskAction compact\/>/);
  assert.match(ui,/<AskAction\/>/);
  assert.doesNotMatch(ui,/<(?:iframe|object|embed)\b|EvidenceWindow|\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|window\.open|contentWindow|contentDocument|postMessage)\b/);
  assert.equal(ui.match(/href=/g).length,1);
});

test('OpenEvidence · chỉ mở trình duyệt Android với liên kết đã duyệt khi người dùng bấm',()=>{
  assert.ok(wrapper.includes('OPEN_EVIDENCE = "'+evidenceUrl+'"'));
  assert.match(wrapper,/request\.isForMainFrame\(\) && request\.hasGesture\(\)\) \{\s*if \(OPEN_EVIDENCE\.equals\(uri\.toString\(\)\)\) openBrowser\(OPEN_EVIDENCE\)/);
  assert.match(wrapper,/PAPER\.equals\(uri\.toString\(\)\)\) openBrowser\(PAPER\)/);
  assert.match(wrapper,/Intent\.ACTION_VIEW, Uri\.parse\(destination\).*Intent\.CATEGORY_BROWSABLE/);
  assert.match(wrapper,/ActivityNotFoundException/);
  assert.doesNotMatch(wrapper,/openBrowser\(uri|putExtra\(|EXTRA_(?:REFERRER|TEXT)/);
});

test('OpenEvidence · APK chỉ giữ một WebView ngoại tuyến và không cần quyền Internet',()=>{
  const manifest=source('android/AndroidManifest.xml');
  assert.doesNotMatch(manifest,/android\.permission\.INTERNET/);
  assert.match(manifest,/android:usesCleartextTraffic="false"/);
  assert.equal(wrapper.match(/new WebView\(/g).length,1);
  assert.match(wrapper,/setBlockNetworkLoads\(true\)/);
  assert.deepEqual(wrapper.match(/\.loadUrl\([^;]+/g),['.loadUrl(APP)']);
  assert.doesNotMatch(wrapper,/addJavascriptInterface|\.proceed\(|setAllow(?:File|Content)Access\(true\)|setBlockNetworkLoads\(false\)|CookieManager/);
});
