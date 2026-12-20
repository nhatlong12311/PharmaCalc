// Run from the project root after the web build. External links are handled by the device browser.
import {execFileSync} from 'node:child_process';
import {openSync, closeSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {join, resolve} from 'node:path';
import sharp from 'sharp';
import {ibccResources} from '../scripts/ibcc.mjs';
import {sourceUrl} from '../src/icu/ibcc/library.js';
import outlines from '../src/icu/ibcc/outlines.json' with {type:'json'};

const sdk=process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if(!sdk) throw Error('Set ANDROID_HOME to the Android SDK directory.');
const tools=resolve(sdk,'build-tools/36.0.0');
const platform=resolve(sdk,'platforms/android-36/android.jar');
const {version}=JSON.parse(readFileSync('package.json','utf8'));
const bundle=process.argv.includes('--bundle');
const testBundle=process.env.PHARMA_TEST_BUNDLE==='1';
const bundletool=process.env.BUNDLETOOL_JAR;
const {PHARMA_KEYSTORE,PHARMA_KEY_ALIAS,PHARMA_STORE_PASSWORD,PHARMA_KEY_PASSWORD,...buildEnv}=process.env;
const customSigning=!!(PHARMA_KEYSTORE||PHARMA_KEY_ALIAS||PHARMA_STORE_PASSWORD||PHARMA_KEY_PASSWORD);
if(bundle){
  if(!testBundle&&!customSigning)
    throw Error('Provide your upload key for a release AAB. For local QA only, set PHARMA_TEST_BUNDLE=1.');
  if(testBundle&&customSigning)
    throw Error('Unset PHARMA_KEYSTORE and related signing variables before building a test AAB.');
  if(!bundletool||!existsSync(bundletool))throw Error('Set BUNDLETOOL_JAR to the official bundletool-all JAR.');
}
const run=(file,args,env={},cwd)=>execFileSync(file,args,{cwd,stdio:'inherit',env:{...buildEnv,...env}});
const android=(name,...args)=>run(join(tools,name),args);
const jarsigner=(args,env)=>run('java',['-m','jdk.jartool/sun.security.tools.jarsigner.Main',...args],env);
const manifest='android/AndroidManifest.xml';
const outputDir=process.env.PHARMA_PRIVATE_HTML==='1'?'private-library':'build';
const standalone=process.env.PHARMA_STANDALONE||
  (process.env.PHARMA_PRIVATE_HTML==='1'?'private-library/PharmaDesk.html':'dist/PharmaDesk.html');
const minSdk=readFileSync(manifest,'utf8').match(/android:minSdkVersion="(\d+)"/)[1];

// Include the reader's original-article links alongside its cited resources.
// Bind even the fragment to the published outline, without a host wildcard.
async function ibccAllowlist(){
  const links=new Set((await ibccResources()).trimEnd().split('\n'));
  links.add(sourceUrl('toc'));
  for(const [chapter,sections] of Object.entries(outlines)){
    if(!/^[a-zA-Z0-9-]+$/.test(chapter))throw Error('Invalid IBCC chapter');
    links.add(sourceUrl(chapter));
    for(const [,,anchor] of sections)links.add(sourceUrl(chapter,anchor));
  }
  return [...links].sort().join('\n')+'\n';
}

function signingKey(){
  if(customSigning){
    if(!PHARMA_KEYSTORE || !PHARMA_KEY_ALIAS || !PHARMA_STORE_PASSWORD)
      throw Error('Provide PHARMA_KEYSTORE, PHARMA_KEY_ALIAS and PHARMA_STORE_PASSWORD together.');
    return {path:PHARMA_KEYSTORE,alias:PHARMA_KEY_ALIAS,store:PHARMA_STORE_PASSWORD,key:PHARMA_KEY_PASSWORD||PHARMA_STORE_PASSWORD};
  }
  const dir='android/.signing',path=dir+'/test.p12',secret=dir+'/test.password',alias='pharmadesk-test';
  mkdirSync(dir,{recursive:true,mode:0o700});
  if(!existsSync(path)){
    const password=randomBytes(32).toString('hex');
    run('keytool',['-genkeypair','-storetype','PKCS12','-keystore',path,'-alias',alias,
      '-storepass:env','LOCAL_PASSWORD','-keyalg','RSA','-keysize','3072','-validity','10000',
      '-dname','CN=PharmaDesk Test, O=PharmaDesk'],{LOCAL_PASSWORD:password});
    writeFileSync(secret,password,{mode:0o600});
  }
  const password=readFileSync(secret,'utf8');
  console.log('Local testing certificate. Keep android/.signing/ private.');
  return {path,alias,store:password,key:password};
}

function verifyAsset(file,entry,html){
  // Avoid buffering a full bilingual handbook through a child process pipe.
  const extracted=file+'.html';
  const fd=openSync(extracted,'wx',0o600);
  try{execFileSync('unzip',['-p',file,entry],{env:buildEnv,stdio:['ignore',fd,'inherit']})}
  finally{closeSync(fd)}
  const embedded=readFileSync(extracted);
  if(!html.equals(embedded))throw Error(file+' does not contain the current standalone HTML.');
}

function buildBundle(temp,linkArgs,dex,html,{path,alias,store,key}){
  const proto=join(temp,'proto.apk'), moduleDir=join(temp,'module');
  const moduleZip=resolve(temp,'base.zip'), unsigned=join(temp,'unsigned.aab'), signed=join(temp,'signed.aab');
  // An app bundle uses protobuf resources and separate manifest and dex directories.
  android('aapt2','link','--proto-format','-o',proto,...linkArgs);
  run('unzip',['-q',proto,'-d',moduleDir]);
  mkdirSync(join(moduleDir,'manifest'));
  renameSync(join(moduleDir,'AndroidManifest.xml'),join(moduleDir,'manifest','AndroidManifest.xml'));
  cpSync(dex,join(moduleDir,'dex'),{recursive:true});
  run('zip',['-q','-r','-X',moduleZip,'.'],{},moduleDir);
  run('java',['-jar',bundletool,'build-bundle','--modules='+moduleZip,'--output='+unsigned]);
  const keystore=['-keystore',path,'-storepass:env','STORE_PASS'];
  jarsigner([...keystore,'-keypass:env','KEY_PASS','-signedjar',signed,unsigned,alias],
    {STORE_PASS:store,KEY_PASS:key});
  jarsigner(['-verify','-strict',...keystore,signed,alias],{STORE_PASS:store});
  run('java',['-jar',bundletool,'validate','--bundle='+signed]);
  verifyAsset(signed,'base/assets/PharmaDesk.html',html);
  const output=join(outputDir,testBundle?'PharmaDesk-test.aab':'PharmaDesk.aab');
  renameSync(signed,output);
  console.log(testBundle?'QA only. Do not upload to Google Play.':'Android App Bundle',version,'→',output);
}

mkdirSync('build',{recursive:true});
const temp=mkdtempSync('build/android-');
try {
  const resource=join(temp,'res'), assets=join(temp,'assets'), classes=join(temp,'classes'), dex=join(temp,'dex');
  const compiled=join(temp,'res.zip'), base=join(temp,'base.apk'), aligned=join(temp,'aligned.apk'), apk=join(temp,'signed.apk');
  for(const dir of [assets,classes,dex,join(resource,'drawable-xxxhdpi')])mkdirSync(dir,{recursive:true});
  cpSync('android/res',resource,{recursive:true});
  copyFileSync(standalone,join(assets,'PharmaDesk.html'));
  writeFileSync(join(assets,'ibcc-resources.txt'),await ibccAllowlist());
  await sharp('public/mark.svg',{density:1200}).resize(256,256)
    .extend({top:88,bottom:88,left:88,right:88,background:'#00000000'}).png().toFile(join(resource,'drawable-xxxhdpi/mark.png'));
  android('aapt2','compile','--dir',resource,'-o',compiled);
  const linkArgs=['-I',platform,'--manifest',manifest,'--version-name',version,'-A',assets,compiled];
  android('aapt2','link','-o',base,...linkArgs);
  run('java',['-m','jdk.compiler/com.sun.tools.javac.Main','-encoding','UTF-8','-source','8','-target','8','-Xlint:-options',
    '-bootclasspath',platform,'-classpath',join(tools,'core-lambda-stubs.jar'),'-d',classes,'android/src/MainActivity.java']);
  const bytecode=readdirSync(classes,{recursive:true}).filter(f=>f.endsWith('.class')).map(f=>join(classes,f));
  android('d8','--release','--min-api',minSdk,'--lib',platform,'--output',dex,...bytecode);
  run('zip',['-q','-j',base,join(dex,'classes.dex')]);
  android('zipalign','-f','4',base,aligned);
  const signing=signingKey();
  const {path,alias,store,key}=signing;
  run(join(tools,'apksigner'),['sign','--ks',path,'--ks-key-alias',alias,
    '--ks-pass','env:STORE_PASS','--key-pass','env:KEY_PASS','--v4-signing-enabled','false',
    '--out',apk,aligned],{STORE_PASS:store,KEY_PASS:key});
  android('apksigner','verify','--verbose','--print-certs',apk);
  android('zipalign','-c','4',apk);
  const html=readFileSync(standalone);
  verifyAsset(apk,'assets/PharmaDesk.html',html);
  const output=join(outputDir,'PharmaDesk.apk');
  renameSync(apk,output);
  console.log('Android',version,'→',output);
  if(bundle)buildBundle(temp,linkArgs,dex,html,signing);
} finally {
  rmSync(temp,{recursive:true,force:true});
}
