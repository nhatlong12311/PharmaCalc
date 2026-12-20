import {catalogById,directTools,migrateDosePins} from './tool-pins.js';

export const phoneSite='https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/';
const prefix='#android-pins=',key='pharmacalc.android.transfer.v1';
const maxAge=15*60*1000;
// Mirrors MainActivity.validPayload for both the browser fragment and return Intent.
export const maxTransferLength=3500;
export function isAndroidApp(){
  return location.href.split('#')[0]==='file:///android_asset/PharmaDesk.html';
}
export function parseTransfer(value){
  if(typeof value!=='string'||value.length>maxTransferLength||!/^[a-f0-9]{32}\.[a-z0-9,-]*$/.test(value))return null;
  const [nonce,list]=value.split('.');
  const ids=list?list.split(','):[];
  // Validate before migration. An old APK may send the former ICU shortcut,
  // but invalid or repeated IDs must not be silently removed during expansion.
  if(new Set(ids).size!==ids.length||
    ids.some(id=>id!=='icu-dose'&&!directTools.includes(id)&&!catalogById.has(id)))return null;
  return {nonce,ids:migrateDosePins(ids)};
}
export function fromPhone(nonce,ids){return phoneSite+prefix+nonce+'.'+ids.join(',')}
export function toPhone(nonce,ids){
  return 'intent://transfer/'+nonce+'.'+ids.join(',')+'#Intent;scheme=pharmacalcpins;package=io.github.nhatlong12311.pharmacalc;end';
}
export function newNonce(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
}
export function rememberRequest(nonce,ids){
  localStorage.setItem(key,JSON.stringify({nonce,ids,at:Date.now()}));
}
// The APK can receive a named Intent on cold start or resume. Consume it
// only once and only if the local order has not changed in the meantime.
export function acceptReply(value,ids){
  const reply=parseTransfer(value);
  if(!reply)return null;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.nonce!==reply.nonce||!(Date.now()-saved.at>=0&&Date.now()-saved.at<=maxAge))return null;
    localStorage.removeItem(key);
    if(JSON.stringify(saved.ids)!==JSON.stringify(ids))return null;
    return reply.ids;
  }catch{return null}
}
export function browserTransfer(){
  if(!document.querySelector('meta[name="pharmacalc-sync"]'))return null;
  try{
    if(location.hash.startsWith(prefix)){
      const value=location.hash.slice(prefix.length);
      history.replaceState(history.state,'',location.pathname+'?android=pins');
      sessionStorage.removeItem(key);
      if(parseTransfer(value))sessionStorage.setItem(key,JSON.stringify({at:Date.now(),value}));
    }
    if(location.search!=='?android=pins')return null;
    const data=JSON.parse(sessionStorage.getItem(key));
    return data&&Date.now()-data.at<maxAge?parseTransfer(data.value):null;
  }catch{return null}
}
export function endTransfer(){
  try{sessionStorage.removeItem(key)}catch{}
  history.replaceState(history.state,'',location.pathname);
}
