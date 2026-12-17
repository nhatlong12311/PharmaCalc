// Run from the project root after the web build. External links are handled by the device browser.
import {execFileSync} from 'node:child_process';
import {copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {join, resolve} from 'node:path';
import sharp from 'sharp';

const sdk=process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if(!sdk) throw Error('Set ANDROID_HOME to the Android SDK directory.');
const tools=resolve(sdk,'build-tools/36.0.0');
const platform=resolve(sdk,'platforms/android-36/android.jar');
const {version}=JSON.parse(readFileSync('package.json','utf8'));
const run=(file,args,env={})=>execFileSync(file,args,{stdio:'inherit',env:{...process.env,...env}});
const android=(name,...args)=>run(join(tools,name),args);
const manifest='android/AndroidManifest.xml';
const standalone=process.env.PHARMA_STANDALONE||
  (process.env.PHARMA_PRIVATE_HTML==='1'?'private-library/PharmaDesk.html':'dist/PharmaDesk.html');
const minSdk=readFileSync(manifest,'utf8').match(/android:minSdkVersion="(\d+)"/)[1];

function signingKey(){
  const {PHARMA_KEYSTORE,PHARMA_KEY_ALIAS,PHARMA_STORE_PASSWORD,PHARMA_KEY_PASSWORD}=process.env;
  if(PHARMA_KEYSTORE || PHARMA_KEY_ALIAS || PHARMA_STORE_PASSWORD || PHARMA_KEY_PASSWORD){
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

mkdirSync('build',{recursive:true});
const temp=mkdtempSync('build/android-');
try {
  const resource=join(temp,'res'), assets=join(temp,'assets'), classes=join(temp,'classes'), dex=join(temp,'dex');
  const compiled=join(temp,'res.zip'), base=join(temp,'base.apk'), aligned=join(temp,'aligned.apk'), apk=join(temp,'signed.apk');
  for(const dir of [assets,classes,dex,join(resource,'drawable-xxxhdpi')])mkdirSync(dir,{recursive:true});
  cpSync('android/res',resource,{recursive:true});
  copyFileSync(standalone,join(assets,'PharmaDesk.html'));
  await sharp('public/mark.svg',{density:1200}).resize(256,256)
    .extend({top:88,bottom:88,left:88,right:88,background:'#00000000'}).png().toFile(join(resource,'drawable-xxxhdpi/mark.png'));
  android('aapt2','compile','--dir',resource,'-o',compiled);
  android('aapt2','link','-I',platform,'--manifest',manifest,'--version-name',version,'-A',assets,'-o',base,compiled);
  run('java',['-m','jdk.compiler/com.sun.tools.javac.Main','-encoding','UTF-8','-source','8','-target','8','-Xlint:-options',
    '-bootclasspath',platform,'-classpath',join(tools,'core-lambda-stubs.jar'),'-d',classes,'android/src/MainActivity.java']);
  const bytecode=readdirSync(classes,{recursive:true}).filter(f=>f.endsWith('.class')).map(f=>join(classes,f));
  android('d8','--release','--min-api',minSdk,'--lib',platform,'--output',dex,...bytecode);
  run('zip',['-q','-j',base,join(dex,'classes.dex')]);
  android('zipalign','-f','4',base,aligned);
  const {path,alias,store,key}=signingKey();
  run(join(tools,'apksigner'),['sign','--ks',path,'--ks-key-alias',alias,
    '--ks-pass','env:STORE_PASS','--key-pass','env:KEY_PASS','--v4-signing-enabled','false',
    '--out',apk,aligned],{STORE_PASS:store,KEY_PASS:key});
  android('apksigner','verify','--verbose','--print-certs',apk);
  android('zipalign','-c','4',apk);
  const html=readFileSync(standalone);
  const embedded=execFileSync('unzip',['-p',apk,'assets/PharmaDesk.html'],{maxBuffer:html.length+1024});
  if(!html.equals(embedded))throw Error('APK does not contain the current standalone HTML.');
  const output=process.env.PHARMA_PRIVATE_HTML==='1'?'private-library/PharmaDesk.apk':'build/PharmaDesk.apk';
  renameSync(apk,output);
  console.log('Android',version,'→',output);
} finally {
  rmSync(temp,{recursive:true,force:true});
}
