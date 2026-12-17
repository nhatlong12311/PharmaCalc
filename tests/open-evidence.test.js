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

test('OpenEvidence · chỉ APK dùng liên kết trực tiếp, HTML và web dùng khung nhúng',()=>{
  assert.equal(isAndroidAsset(new URL('file:///android_asset/PharmaDesk.html#tdm')),true);
  for(const url of ['https://example.org/android_asset/PharmaDesk.html','https://example.org/#drugs',
      'file://example.org/android_asset/PharmaDesk.html','file:///Downloads/PharmaDesk.html',
      'file:///android_asset/PharmaDesk.html.other']){
    assert.equal(isAndroidAsset(new URL(url)),false,url);
  }
  assert.match(ui,/isAndroidAsset\(location\)\?\s*<a className="oe-ask" href=\{evidenceUrl\} referrerPolicy="no-referrer">/);
  assert.match(wrapper,/APP = "file:\/\/\/android_asset\/PharmaDesk.html"/);
});

test('OpenEvidence · chỉ tải khi chọn, không gắn dữ liệu hay đọc nội dung khung',()=>{
  assert.equal(evidenceUrl,'https://www.openevidence.com/');
  const frame=ui.match(/<iframe\b[^>]+/)[0];
  assert.match(frame,/src=\{evidenceUrl\}/);
  assert.match(frame,/referrerPolicy="no-referrer"/);
  assert.match(frame,/sandbox="[^"]*allow-forms/);
  assert.doesNotMatch(frame,/allow-top-navigation|srcDoc/);
  assert.match(frame,/clipboard-read 'none'/);
  assert.match(ui,/panel==='ask'&&createPortal\(<EvidenceWindow/);
  assert.match(ui,/href=\{evidenceUrl\} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"/);
  assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|window\.open|contentWindow|contentDocument|postMessage)\b/);
  assert.match(ui,/navigator\.onLine===false/);
});

test('OpenEvidence · Android giữ màn hình cục bộ ngoại tuyến, dùng WebView thứ hai sau thao tác',()=>{
  const manifest=source('android/AndroidManifest.xml');
  assert.match(manifest,/android.permission.INTERNET/);
  assert.match(manifest,/android:usesCleartextTraffic="false"/);
  assert.ok(wrapper.includes('OPEN_EVIDENCE = "'+evidenceUrl+'"'));
  assert.match(wrapper,/request\.isForMainFrame\(\) && request\.hasGesture\(\)\) \{\s*if \(OPEN_EVIDENCE\.equals\(uri\.toString\(\)\)\) openEvidence\(\)/);
  assert.match(wrapper,/PAPER\.equals\(uri\.toString\(\)\)\) openBrowser\(PAPER\)/);
  const [local,remote]=wrapper.split('private void openEvidence()');
  assert.match(local,/setBlockNetworkLoads\(true\)/);
  assert.match(remote,/WebView site = new WebView\(this\)/);
  assert.match(remote,/setMixedContentMode\(WebSettings.MIXED_CONTENT_NEVER_ALLOW\)/);
  assert.match(remote,/setAcceptThirdPartyCookies\(site, false\)/);
  assert.match(remote,/openBrowser\(OPEN_EVIDENCE\)/);
  assert.match(remote,/site\.destroy\(\)/);
  assert.doesNotMatch(wrapper,/addJavascriptInterface|\.proceed\(|setAllow(?:File|Content)Access\(true\)|setBlockNetworkLoads\(false\)|site\.evaluateJavascript/);
});

test('OpenEvidence · kiểm tra tên miền HTTPS toàn phần cho điều hướng Android',()=>{
  const literal=wrapper.match(/EVIDENCE_HOST = Pattern\.compile\(\s*(".*?"), Pattern\.CASE_INSENSITIVE/)[1];
  const host=new RegExp('^(?:'+JSON.parse(literal)+')$','i');
  for(const valid of ['openevidence.com','www.openevidence.com','AUTH.openevidence.com:443'])
    assert.ok(host.test(valid),valid);
  for(const invalid of ['evilopenevidence.com','openevidence.com.example.org','openevidence.com@evil.org',
    'user@www.openevidence.com','evil.org%2f.openevidence.com','openevidence.com:8080','evil.org','openevidence.com.'])
    assert.equal(host.test(invalid),false,invalid);
  assert.match(wrapper,/"https".equalsIgnoreCase\(uri.getScheme\(\)\)/);
  assert.match(wrapper,/EVIDENCE_HOST.matcher\(authority\).matches\(\)/);
  assert.match(wrapper,/shouldInterceptRequest[\s\S]*?trustedSite\(request.getUrl\(\)\)/);
});
