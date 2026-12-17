import {useEffect,useState} from 'react';
import {LoaderCircle} from 'lucide-react';

export function useMobile(query){
  const [mobile,setMobile]=useState(()=>matchMedia(query).matches);
  useEffect(()=>{
    const mq=matchMedia(query);
    const resize=()=>setMobile(mq.matches);
    mq.addEventListener('change',resize);
    return ()=>mq.removeEventListener('change',resize);
  },[query]);
  return mobile;
}

// Read readiness for the current selection on every render. A request for a
// previous selection can finish after the reader has moved to another chunk.
export function useChunk({lazy},group,target,delay=0){
  const [failure,setFailure]=useState(null);
  const [,refresh]=useState(0);
  const ready=!lazy||target==null||lazy.has(group,target);
  const failed=!ready&&failure?.lazy===lazy&&failure.group===group&&failure.target===target;
  useEffect(()=>{
    if(ready||failed)return;
    const controller=new AbortController();
    const {signal}=controller;
    async function load(){
      try{
        await lazy.ensure(group,target,signal);
        if(!signal.aborted)refresh(n=>n+1);
      }catch{
        if(!signal.aborted)setFailure({lazy,group,target});
      }
    }
    const timer=setTimeout(load,delay);
    return ()=>{clearTimeout(timer);controller.abort()};
  },[lazy,group,target,ready,failed,delay]);
  return {ready,failed,retry:()=>setFailure(null)};
}

export function ChunkStatus({load,children}){
  return load.failed?<div role="alert">Không tải được nội dung. <button className="quiet" onClick={load.retry}>Thử lại</button></div>:
    <div className="rx-busy" role="status"><LoaderCircle size={17}/>{children}</div>;
}
