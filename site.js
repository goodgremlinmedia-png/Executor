'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const gallery = [
 ['front-right','Front three-quarter','exterior','Overall vessel'],['long-lens','Long lens','exterior','Dorsal silhouette'],['rear-right','Rear three-quarter','exterior','Aft superstructure'],['bow','Bow','detail','Forward armor'],['conning-tower','Conning tower','detail','Command superstructure'],['city','City structures','detail','Mechanical recesses'],['main-engines','Main engines','detail','Propulsion systems'],['stern','Stern','exterior','Rear elevation'],['rear-overhang','Rear overhang','detail','Ventral structure'],['trench','Side trench','detail','Terraced walls'],['atat-hangers','AT-AT hangars','hangar','Transport bays'],['main-hanger','Main hangar','hangar','Ventral bay']
];
const grid=$('#galleryGrid');
if(grid){
 let selected='all', current=0, lastFocus=null, galleryRequest=0;
 $$('.gallery-item',grid).forEach((btn,i)=>{
  btn.addEventListener('click',e=>{if(typeof dialog.showModal!=='function')return;e.preventDefault();lastFocus=btn;current=i;show();if(!dialog.open){try{dialog.showModal()}catch{location.href=btn.href;return}document.body.style.overflow='hidden';$('#lightboxClose').focus({preventScroll:true})}});
 });
 const dialog=$('#lightbox');const indices=()=>gallery.map((g,i)=>i).filter(i=>selected==='all'||gallery[i][2]===selected);
 function show(){const [slug,title]=gallery[current];const list=indices();$('#lightboxTitle').textContent=title;$('#lightboxCount').textContent=`RENDER ${String(list.indexOf(current)+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}`;const im=$('#lightboxImg'),full=`assets/gallery/${slug}.webp`,token=++galleryRequest;im.src=$$('.gallery-item',grid)[current].querySelector('img').src;im.alt=`${title} — Executor project render`;$('#lightboxFull').href=full;const large=new Image();large.decoding='async';large.onload=()=>{if(token===galleryRequest)im.src=full};large.src=full;}
 function step(n){const list=indices();current=list[(list.indexOf(current)+n+list.length)%list.length];show()}
 $('#lightboxClose').onclick=()=>dialog.close();$('.lightbox-arrow.prev').onclick=()=>step(-1);$('.lightbox-arrow.next').onclick=()=>step(1);
 dialog.addEventListener('close',()=>{galleryRequest++;document.body.style.overflow='';lastFocus?.focus({preventScroll:true})});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
 let touchStart=null;$('.lightbox-image').addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});$('.lightbox-image').addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;touchStart=null;if(Math.abs(dx)>65)step(dx<0?1:-1)},{passive:true});
 $$('.filter').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$$('.gallery-item').forEach(x=>x.hidden=selected!=='all'&&x.dataset.category!==selected)}));
}
// Desktop orbit: bounded decoding, on-demand loading and one scroll measurement per frame.
(()=>{
 const section=$('#orbit'),canvas=$('#shipCanvas'),viewport=$('#shipViewport'),poster=$('#shipPoster');
 if(!section||!canvas||!viewport||!poster)return;
 const mode=matchMedia('(max-width:760px), (pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let ctx;try{ctx=canvas.getContext('2d',{alpha:true})}catch{}if(!ctx)return;
 const count=240,limit=14,concurrency=3,cache=new Map(),pending=new Map(),failures=new Map();
 const frame=$('#frameNumber'),angle=$('#angle'),meter=$('#orbitProgress'),stars=$$('.stars i'),stage=$('.orbit-stage'),header=$('.header');
 let enabled=false,visible=false,wanted=0,displayed=-1,current=0,target=0,raf=0,measureNeeded=true,lastStamp=0,epoch=0,retryTimer=0;
 const url=i=>`assets/frames/${String(i+1).padStart(4,'0')}.webp`;
 const valid=i=>i>=0&&i<count;
 function prune(){const keys=[...cache.keys()].filter(i=>i!==displayed&&i!==wanted).sort((a,b)=>Math.abs(b-wanted)-Math.abs(a-wanted));while(cache.size>limit&&keys.length)cache.delete(keys.shift())}
 function kick(){if(enabled&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw)}
 function request(i){
  if(!enabled||!visible||document.hidden||!valid(i)||cache.has(i)||pending.has(i)||pending.size>=concurrency)return;
  const fail=failures.get(i);if(fail&&(fail.tries>=2||Date.now()<fail.until))return;
  const generation=epoch,img=new Image();let done=false;img.decoding='async';
  const timer=setTimeout(()=>finish(false),6000);
  function finish(ok){if(done)return;done=true;clearTimeout(timer);img.onload=null;img.onerror=null;if(generation!==epoch)return;pending.delete(i);
   if(ok){failures.delete(i);cache.set(i,img);prune()}else{const tries=(fail?.tries||0)+1;failures.set(i,{tries,until:Date.now()+800});if(tries<2&&!retryTimer)retryTimer=setTimeout(()=>{retryTimer=0;kick()},850)}
   kick();
  }
  pending.set(i,()=>{done=true;clearTimeout(timer);img.onload=null;img.onerror=null;img.removeAttribute('src')});img.onload=()=>finish(img.naturalWidth>0);img.onerror=()=>finish(false);img.src=url(i);
 }
 function fill(){const dir=target>=current?1:-1;const candidates=[wanted,Math.round(target),wanted+dir,wanted-dir,wanted+2*dir,wanted-2*dir];for(const i of candidates)request(i)}
 function nearest(i){let best=-1,d=Infinity;for(const k of cache.keys()){const delta=Math.abs(k-i);if(delta<d){best=k;d=delta}}return best}
 function measure(){const r=section.getBoundingClientRect();visible=r.bottom>header.offsetHeight&&r.top<innerHeight;const travel=Math.max(1,section.offsetHeight-stage.offsetHeight);target=Math.max(0,Math.min(count-1,(header.offsetHeight-r.top)/travel*(count-1)));measureNeeded=false;}
 function draw(ts){raf=0;if(!enabled||document.hidden)return;if(measureNeeded)measure();if(!visible){lastStamp=0;return}const dt=lastStamp?Math.min(50,ts-lastStamp):16;lastStamp=ts;current+=(target-current)*(1-Math.exp(-dt/68));if(Math.abs(target-current)<.08)current=target;wanted=Math.round(current);
  const n=nearest(wanted);if(n>=0&&n!==displayed&&(displayed<0||Math.abs(n-wanted)<=Math.abs(displayed-wanted))){try{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(cache.get(n),0,0,canvas.width,canvas.height);viewport.classList.add('ready');displayed=n;frame.textContent=String(n+1).padStart(3,'0');angle.textContent=(n/count*360).toFixed(1).padStart(5,'0')+'°';meter.style.width=n/(count-1)*100+'%'}catch{viewport.classList.remove('ready');cache.delete(n);failures.set(n,{tries:2,until:Infinity});displayed=-1}}
  stars.forEach((el,i)=>el.style.transform=`translate3d(${current*(i+1)*.16}px,${current*(i+1)*-.12}px,0)`);fill();if(Math.abs(target-current)>.08)kick();else lastStamp=0;
 }
 function queue(){if(!enabled)return;measureNeeded=true;if(!document.hidden&&!raf)raf=requestAnimationFrame(draw)}
 function change(){const next=!mode.matches&&!reduced.matches;if(next===enabled)return;enabled=next;section.classList.toggle('is-desktop-orbit',enabled);epoch++;if(raf)cancelAnimationFrame(raf);raf=0;clearTimeout(retryTimer);retryTimer=0;for(const abort of pending.values())abort();pending.clear();cache.clear();failures.clear();viewport.classList.remove('ready');displayed=-1;current=target=wanted=0;lastStamp=0;if(!enabled){ctx.clearRect(0,0,canvas.width,canvas.height);return}frame.textContent='001';angle.textContent='000.0°';meter.style.width='0%';if(poster.complete&&poster.naturalWidth)cache.set(0,poster);measureNeeded=true;queue()}
 poster.addEventListener('load',()=>{if(enabled){cache.set(0,poster);queue()}});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);document.addEventListener('visibilitychange',queue);
 for(const m of [mode,reduced]){if(m.addEventListener)m.addEventListener('change',change);else m.addListener(change)}change();
})();
