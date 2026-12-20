// Regenerate the four Vietnamese teaching videos from the local models.
// Node 24, playwright-core, a Chromium executable and ffmpeg with libx264.
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const media=resolve('docs/icu-lab/media');
const work=await mkdtemp(join(tmpdir(),'icu-movie-'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome'});
const fps=12;
try{
 await mkdir(media,{recursive:true});
 for(const room of ['vent','rhc','ecmo','impella']){
   const p=await browser.newPage({viewport:{width:960,height:540}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve('docs/icu-lab/ICU-Lab-Viet.html')).href);
   await p.evaluate(()=>document.fonts.ready);
   const code=await p.evaluate(room=>{
     const cfg=CLIP_INFO[room];
     const sim=setup(room,cfg.n);
     sim.paused=true;
     enter(sim);
     const diagram=document.querySelector('#instrument '+({vent:'.vPhoto',rhc:'[data-heart]',ecmo:'svg[viewBox="0 0 480 312"]',impella:'.ipx-heart'}[room]));
     if(!diagram)throw Error('Missing diagram '+room);
     const film=document.createElement('div');film.id='film';
     film.innerHTML=`<style>
      #film{position:fixed;inset:0;z-index:1000;background:#081b2a;color:#eef9fc;padding:20px 26px;display:grid;grid-template-rows:72px 306px auto;gap:9px;text-align:left;font-family:Arial,sans-serif}
      #film header{display:flex;justify-content:space-between;align-items:center;background:none;position:static;padding:0;border:0}
      #film header b{display:block;font-size:27px;line-height:1.2}#film header span{color:#65e1cb;font-size:17px;letter-spacing:1px}
      #film aside{font-size:16px;color:#9abacb;text-align:right}#film .middle{display:grid;grid-template-columns:446px 1fr;gap:20px}
      #fig{display:grid;place-items:center;background:#0b2333;border-radius:12px;overflow:hidden}
      #fig .film-parent{display:block!important;width:100%!important;max-width:none!important;height:306px!important;min-height:0!important;margin:0!important;padding:0!important;border:none!important;overflow:visible!important}
      #fig svg{display:block!important;margin:0 auto!important;padding:0!important;width:100%!important;height:304px!important;max-height:none!important;max-width:none!important}
      #nums>div{height:82px;display:grid;align-items:center;grid-template-columns:1fr auto auto;gap:8px;border-bottom:1px solid #254459;font-size:18px}
      #nums b{font-size:32px;font-variant-numeric:tabular-nums;color:#77edd7}
      #nums small{font-size:16px;color:#b2cdda}
      #moviePhase{font-size:20px;font-weight:bold;color:#ffcf83;padding:9px 0}
      #film #subline{color:#f5fcff;line-height:1.33;font-size:22px;border-top:3px solid #40cfba;padding-top:13px}
      #film #progressBar{position:absolute;height:5px;bottom:0;left:0;background:#53e4cf}
     </style><header><div><span>PharmaCalc ICU  /  ${ROOMS[room]} · ${cfg.code}</span><b>${cfg.title}</b></div><aside>CA MÔ PHỎNG<br>Chỉ dùng để học</aside></header><div class="middle"><div id="fig"></div><div><div id="moviePhase"></div><div id="nums"></div></div></div><div id="subline"></div><div id="progressBar"></div>`;
     document.body.append(film);
     const parents=[];let el=diagram.parentElement;
     while(el&&el.id!=='instrument'){parents.unshift(el);el=el.parentElement}
     let target=document.getElementById('fig');
     for(const orig of parents){const node=orig.cloneNode(false);node.removeAttribute('id');node.classList.add('film-parent');target.append(node);target=node}
     const metrics=cfg.keys.map(key=>sim.model.metrics.find(m=>m.key===key));
     let phase=-1;
     window.renderTeachingFrame=(i,total)=>{
       const q=Math.floor(i*4/total);
       if(q!==phase){
         phase=q;
         if(q===1||q===2){
           const plan=sim.data.plan;
           const idx=q===1?0:1;
           for(const item of (plan.length===1?(q===1?[]:plan):q===1?[plan[0]]:plan.slice(idx))){
             if(typeof item==='string')sim.model.actions.find(a=>a.id===item).run();
             else Object.assign(sim.model.settings,item);
             sim.snap=sim.model.step(0);
           }
         }
       }
       tick(sim,(q===3?3:1)*20/total);deviceUpdate();
       target.replaceChildren(diagram.cloneNode(true));
       document.getElementById('nums').innerHTML=metrics.map(m=>`<div>${m.label}<b>${num(sim.snap.v[m.key],m.digits)}</b><small>${m.unit}</small></div>`).join('');
       document.getElementById('moviePhase').textContent=['01   Nhận diện','02   Kiểm tra','03   Can thiệp mô phỏng','04   Đánh giá lại · tua 3×'][q];
       document.getElementById('subline').textContent=cfg.captions[q];
       document.getElementById('progressBar').style.width=(i+1)*100/total+'%';
       if(i===0||i===total-1){
         const chart=target.querySelector('svg').getBoundingClientRect();
         if(chart.width<280||chart.height<180||chart.bottom>430||film.scrollHeight>543)throw Error('Frame dimensions '+JSON.stringify(chart)+' '+film.scrollHeight);
       }
     };
     return cfg.code;
   },room);
   const capture=await p.context().newCDPSession(p);
   for(let i=0;i<fps*20;i++){
     await p.evaluate(([i,n])=>window.renderTeachingFrame(i,n),[i,fps*20]);
     const {data}=await capture.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true});
     await writeFile(join(work,i+'.png'),Buffer.from(data,'base64'));
   }
   if(errors.length)throw Error(errors.join('\n'));
   await p.close();
   execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-framerate',String(fps),'-i',join(work,'%d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','fast','-movflags','+faststart','-an',join(media,code+'.mp4')]);
   console.log('Created',code,20,'seconds');
 }
}finally{
 await browser.close();
 await rm(work,{recursive:true,force:true});
}
