// Keep the preference separate from local medical records and patient inputs.
const storageKey='pharmadesk-ui-language';
export let language='vi';
try{if(globalThis.localStorage?.getItem(storageKey)==='en')language='en'}catch{}
export const locale=()=>language==='en'?'en-US':'vi-VN';
export function selectLanguage(next){
  language=next==='en'?'en':'vi';
  try{globalThis.localStorage?.setItem(storageKey,language)}catch{/* Session only. */}
}

// Only for generated clinical summaries, which never use digit grouping.
// Format at display time so a previously saved result follows VI/EN changes.
export function clinicalDecimals(text){
  return text.replace(/(\d)[.,](?=\d)/g,language==='en'?'$1.':'$1,');
}

// Preserve validated input precision, including trailing zeros, without
// changing form values or converting the number through floating point.
export function clinicalInputText(raw){
  const text=String(raw).trim().replace(/^[.,]/,'0$&').replace(/[.,]$/,'');
  return clinicalDecimals(text);
}

// Generated presets only. Never rewrite entered values or choice identifiers.
export function presetValues(values){
  if(language!=='en')return values;
  return Object.fromEntries(Object.entries(values).map(([key,value])=>[key,
    typeof value==='string'&&/^-?\d+,\d+$/.test(value)?value.replace(',','.'):value]));
}
