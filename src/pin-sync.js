import {pinStorageKey,decodePins,defaultPins} from './tool-pins.js';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pendingKey=account=>pinStorageKey+'.pending.'+account;
const refreshKey=pinStorageKey+'.refresh';
function guest(){
  try{
    const raw=localStorage.getItem(pinStorageKey);
    return {ids:decodePins(raw),hasLocal:raw!==null,temporary:false};
  }catch{return {ids:defaultPins,hasLocal:false,temporary:true}}
}
function draft(account){
  try{
    const data=JSON.parse(localStorage.getItem(pendingKey(account)));
    if(data&&Array.isArray(data.ids)&&Number.isSafeInteger(data.version))
      return {ids:decodePins(JSON.stringify(data.ids)),version:data.version};
  }catch{}
  return null;
}
function persist(account,version,ids){
  try{localStorage.setItem(pendingKey(account),JSON.stringify({version,ids}));return true}
  catch{return false}
}
function clearDraft(account,ids){
  try{if(equal(draft(account)?.ids,ids))localStorage.removeItem(pendingKey(account))}catch{}
}

async function request(payload){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
    const r=await fetch('/api/pins',{
      credentials:'same-origin',referrerPolicy:'same-origin',cache:'no-store',redirect:'error',
      signal:controller.signal,
      ...(payload?{method:'PUT',headers:{'Content-Type':'application/json','X-PharmaCalc':'pins'},
        body:JSON.stringify(payload),keepalive:true}:{})
    });
    if(r.status===401)return null;
    if(r.status===403&&payload&&(await r.json()).error==='session_changed'){
      const current=await request();
      if(current?.account===payload.account)throw Error('Session changed');
      return current;
    }
    if(!r.ok&&r.status!==409)throw Error('Unavailable');
    const result=await r.json();
    if(!/^[a-f0-9]{64}$/.test(result.account)||typeof result.name!=='string'||
      !Number.isSafeInteger(result.version)||result.version<0||
      (result.version===0?result.ids!==null:!Array.isArray(result.ids)))throw Error('Invalid response');
    if(result.ids!==null)result.ids=decodePins(JSON.stringify(result.ids));
    return {...result,accepted:!!payload&&r.ok};
  }finally{clearTimeout(timer)}
}

// Guest IDs and authenticated drafts use separate storage. Never select a
// user's draft by a previous login or any identifier supplied by the URL.
export function createPinStore(){
  const hosted=!!document.querySelector('meta[name="pharmacalc-sync"]')&&location.protocol!=='file:';
  const listeners=new Set();
  let state={...guest(),status:hosted?'checking':'local',account:null,dirty:false};
  let busy=false,again=false;
  function update(next){
    if(next.ids&&equal(next.ids,state.ids))next.ids=state.ids;
    state={...state,...next};
    for(const fn of listeners)fn();
  }
  function asGuest(){
    const data=state.account?guest():{};
    update({...data,status:hosted?'guest':'local',account:null,name:'',dirty:false,conflict:null,version:0});
  }
  function receive(remote,sent){
    if(!remote){asGuest();return}
    const {account,name,version}=remote,ids=remote.ids??defaultPins;
    const owner={account,name,version,hasLocal:false};
    if(state.account!==account){
      const saved=draft(account);
      // Import once and only into a completely new account. An existing
      // cloud list, including an intentionally empty one, always wins.
      const local=state.account?guest():state;
      if(!saved&&version===0&&local.hasLocal){
        const persisted=persist(account,0,local.ids);
        update({...owner,ids:local.ids,dirty:true,status:'saving',conflict:null,temporary:!persisted});
        return;
      }
      if(!saved){
        update({...owner,ids,dirty:false,status:'synced',conflict:null,temporary:false});
        return;
      }
      update({...owner,...saved,dirty:true,conflict:null,temporary:false});
    }
    if(state.dirty){
      if(sent?.account===account&&remote.accepted){
        // Clean up the old device-only preference after a successful import.
        try{
          if(sent.version===0&&equal(guest().ids,sent.ids))localStorage.removeItem(pinStorageKey);
          localStorage.setItem(refreshKey,account+':'+version);
        }catch{}
        if(!equal(state.ids,ids)){
          const persisted=persist(account,version,state.ids);
          update({...owner,status:'saving',temporary:!persisted});
          return;
        }
      }
      if(!equal(state.ids,ids)){
        if(version!==state.version){
          update({status:'conflict',conflict:{version,ids}});
        }else update({status:'saving',conflict:null});
        return;
      }
      clearDraft(account,state.ids);
    }
    update({...owner,ids,dirty:false,conflict:null,temporary:false,status:'synced'});
  }
  // Serialize all writes. Edits during an in-flight save stay visible and
  // use its acknowledged revision for the next write.
  async function sync(){
    if(!hosted)return;
    if(busy){again=true;return}
    busy=true;
    try{
      do{
        again=false;
        const {account,version,ids,dirty,conflict}=state;
        const sent=account&&dirty&&!conflict?{account,version,ids}:null;
        if(!sent&&!conflict&&state.account)update({status:'checking'});
        receive(await request(sent),sent);
        if(state.dirty&&!state.conflict)again=true;
      }while(again);
    }catch{update({status:state.conflict?'conflict':'offline'})}
    finally{busy=false}
  }
  function save(ids){
    if(ids===state.ids)return;
    if(!state.account){
      let temporary=false;
      try{localStorage.setItem(pinStorageKey,JSON.stringify(ids))}catch{temporary=true}
      update({ids,hasLocal:true,temporary});
      return;
    }
    const temporary=!persist(state.account,state.version,ids);
    update({ids,dirty:true,status:state.conflict?'conflict':'saving',temporary});
    if(!state.conflict)sync();
  }
  function resolve(useLocal){
    if(!state.conflict)return;
    const {version,ids}=state.conflict;
    if(useLocal){
      const temporary=!persist(state.account,version,state.ids);
      update({conflict:null,version,status:'saving',temporary});
      sync();
    }else{
      clearDraft(state.account,state.ids);
      update({conflict:null,version,ids,dirty:false,status:'synced',temporary:false});
    }
  }
  function connect(){
    function onStorage(e){
      if(!state.account&&(e.key===pinStorageKey||e.key===null))update(guest());
      if(e.key===refreshKey||e.key===null)sync();
    }
    function visible(){if(!document.hidden)sync()}
    window.addEventListener('storage',onStorage);
    const events=['online','focus','pageshow'];
    let timer;
    if(hosted){
      for(const k of events)window.addEventListener(k,visible);
      document.addEventListener('visibilitychange',visible);
      timer=setInterval(()=>{if(state.account||state.status==='offline')visible()},60000);
      sync();
    }
    return ()=>{
      clearInterval(timer);
      for(const k of events)window.removeEventListener(k,visible);
      document.removeEventListener('visibilitychange',visible);
      window.removeEventListener('storage',onStorage);
    };
  }
  return {get:()=>state,subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)},save,sync,resolve,connect};
}
