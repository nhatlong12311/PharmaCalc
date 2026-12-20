import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
function excerpt(from,to){
  const start=html.indexOf(from),end=html.indexOf(to,start);
  assert.ok(start>0&&end>start);
  return html.slice(start,end);
}

test('Sổ tay ICU stays idle by default and honors explicit standalone room or case links',()=>{
  const startup=excerpt('const initialKey=location.hash','document.fonts.ready.then(resizePlot)');
  const calls=[];
  for(const hash of ['','#icu','#unknown','#ecmo','#E03']){
    runInNewContext(startup,{
      location:{hash},ROOMS:{ecmo:'ECMO'},CASES:{ecmo:[{code:'E03',n:3}]},
      setup:(key,n)=>calls.push([key,n]),enter:()=>{}
    });
  }
  assert.deepEqual(calls,[['ecmo',0],['ecmo',3]]);
});

test('ICU Lab schedules a single frame only when the simulator is active and visible',()=>{
  const queue=new Map(),dialogs={reader:{open:false},modal:{open:false}};
  let serial=0;
  const env={
    S:null,document:{hidden:false},$:id=>dialogs[id],lastTick:0,performance:{now:()=>100},
    requestAnimationFrame:fn=>{queue.set(++serial,fn);return serial},
    cancelAnimationFrame:id=>queue.delete(id)
  };
  const sync=runInNewContext(excerpt('let pendingFrame=null','const canv=')+'\nsyncAnimation',env);
  sync();
  assert.equal(queue.size,0);
  env.S={paused:false};
  for(const [target,prop] of [[dialogs.reader,'open'],[dialogs.modal,'open'],[env.document,'hidden'],[env.S,'paused']]){
    sync();sync();
    assert.equal(queue.size,1);
    target[prop]=true;
    sync();
    assert.equal(queue.size,0);
    target[prop]=false;
  }
  sync();
  env.S=null;
  sync();
  assert.equal(queue.size,0);
});
