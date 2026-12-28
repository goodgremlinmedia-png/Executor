'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const gallery = [
 ['front-right','Front three-quarter','exterior','Overall vessel'],['long-lens','Long lens','exterior','Dorsal silhouette'],['rear-right','Rear three-quarter','exterior','Aft superstructure'],['bow','Bow','detail','Forward armor'],['conning-tower','Conning tower','detail','Command superstructure'],['city','City structures','detail','Mechanical recesses'],['main-engines','Main engines','detail','Propulsion systems'],['stern','Stern','exterior','Rear elevation'],['rear-overhang','Rear overhang','detail','Ventral structure'],['trench','Side trench','detail','Terraced walls'],['atat-hangers','AT-AT hangars','hangar','Transport bays'],['main-hanger','Main hangar','hangar','Ventral bay']
];
const grid=$('#galleryGrid');
if(grid){
 let selected='all', current=0, lastFocus=null;
 gallery.forEach(([slug,title,category,subtitle],i)=>{
  const btn=document.createElement('button');btn.className='gallery-item';btn.dataset.category=category;btn.dataset.index=i;btn.setAttribute('aria-label','View '+title+' at full resolution');btn.innerHTML=`<figure><img src="assets/thumbs/${slug}.webp" alt="${title} render of the Executor" loading="lazy" decoding="async" width="1200" height="633"></figure><div class="gallery-meta"><div><strong>${title}</strong><small>${subtitle}</small></div><span aria-hidden="true">↗</span></div>`;btn.addEventListener('click',()=>{lastFocus=btn;current=i;show();if(!dialog.open){dialog.showModal();document.body.style.overflow='hidden';$('#lightboxClose').focus()}});grid.append(btn);
 });
 const dialog=$('#lightbox');const indices=()=>gallery.map((g,i)=>i).filter(i=>selected==='all'||gallery[i][2]===selected);
 function show(){const [slug,title]=gallery[current];const list=indices();$('#lightboxTitle').textContent=title;$('#lightboxCount').textContent=`RENDER ${String(list.indexOf(current)+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}`;const im=$('#lightboxImg');im.src=`assets/gallery/${slug}.webp`;im.alt=`${title} — Executor project render`;$('#lightboxFull').href=im.src;}
 function step(n){const list=indices();current=list[(list.indexOf(current)+n+list.length)%list.length];show()}
 $('#lightboxClose').onclick=()=>dialog.close();$('.lightbox-arrow.prev').onclick=()=>step(-1);$('.lightbox-arrow.next').onclick=()=>step(1);
 dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus()});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
 let touchStart=null;$('.lightbox-image').addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});$('.lightbox-image').addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;touchStart=null;if(Math.abs(dx)>65)step(dx<0?1:-1)},{passive:true});
 $$('.filter').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$$('.gallery-item').forEach(x=>x.hidden=selected!=='all'&&x.dataset.category!==selected)}));
}
const section=$('#orbit'), canvas=$('#shipCanvas');
const mobileOrbit=matchMedia('(max-width:760px), (pointer:coarse)').matches;
if(section&&canvas&&!mobileOrbit){
 const mobile=matchMedia('(max-width:760px)').matches; const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ctx=canvas.getContext('2d',{alpha:true});const viewport=$('#shipViewport');const count=240;const cache=new Map(), pending=new Set();let wanted=0,displayed=-1,current=0,target=0,inFlight=0,raf=0,lastStamp=0,lastTarget=0,alive=true;
 const url=i=>`assets/frames/${String(i+1).padStart(4,'0')}.webp`;
 const anchors=new Set(Array.from({length:13},(_,i)=>Math.min(count-1,i*20)));
 function prune(){if(cache.size<(mobile?9:48))return;const keys=[...cache.keys()].filter(k=>(mobile||!anchors.has(k))&&k!==displayed&&k!==wanted).sort((a,b)=>Math.abs(b-wanted)-Math.abs(a-wanted));while(cache.size>(mobile?8:40)&&keys.length)cache.delete(keys.shift())}
 function request(i){if(i<0||i>=count||cache.has(i)||pending.has(i)||inFlight>=(mobile?2:4))return;pending.add(i);inFlight++;const img=new Image();const finish=ok=>{pending.delete(i);inFlight--;if(ok){cache.set(i,img);prune();kick()} };img.onload=()=>finish(true);img.onerror=()=>finish(false);img.src=url(i)}
 function fill(){const dir=target>=current?1:-1;const priority=[wanted,Math.round(target),wanted+dir,wanted-dir,wanted+2*dir,wanted+3*dir];for(const i of priority)request(i)}
 function nearest(i){if(cache.has(i))return i;for(let d=1;d<count;d++){if(cache.has(i-d))return i-d;if(cache.has(i+d))return i+d}return -1}
 function updateTarget(){const top=section.getBoundingClientRect().top;const header=$('.header').offsetHeight;const travel=Math.max(1,section.offsetHeight-$('.orbit-stage').offsetHeight);lastTarget=target;target=Math.max(0,Math.min(count-1,(header-top)/travel*(count-1)));alive=top+section.offsetHeight>header&&top<innerHeight;if(alive)kick()}
 function draw(ts){raf=0;const dt=lastStamp?Math.min(50,ts-lastStamp):16;lastStamp=ts;current+=(target-current)*(reduced?1:1-Math.exp(-dt/68));if(Math.abs(target-current)<.08)current=target;wanted=Math.round(current);const n=nearest(wanted);if(n>=0&&n!==displayed){const img=cache.get(n);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);viewport.classList.add('ready');displayed=n;$('#frameNumber').textContent=String(n+1).padStart(3,'0');$('#angle').textContent=(n/count*360).toFixed(1).padStart(5,'0')+'°';$('#orbitProgress').style.width=(n/(count-1)*100)+'%';}$$('.stars i').forEach((el,i)=>el.style.transform=`translate3d(${current*(i+1)*.16}px,${current*(i+1)*-.12}px,0)`);fill();if(alive&&Math.abs(target-current)>.08)kick()}
 function kick(){if(!raf)raf=requestAnimationFrame(draw)}
 const poster=$('#shipPoster');if(poster.complete&&poster.naturalWidth){cache.set(0,poster);kick()}else poster.addEventListener('load',()=>{cache.set(0,poster);kick()},{once:true});addEventListener('scroll',updateTarget,{passive:true});addEventListener('resize',updateTarget);addEventListener('pageshow',updateTarget);if(window.visualViewport)window.visualViewport.addEventListener('resize',updateTarget);updateTarget();fill();
 // Low-priority compressed-frame warming; never block the first paint or retain all decoded images.
 if(!mobile&&(location.protocol==='http:'||location.protocol==='https:')){
  let warmIndex=0;const warm=async()=>{while(warmIndex<count){if(document.visibilityState==='hidden')return;const i=warmIndex++;try{await fetch(url(i),{cache:'force-cache',priority:'low'})}catch{}await new Promise(r=>setTimeout(r,30))}};setTimeout(()=>{if(!navigator.connection?.saveData)warm()},1800);
 }
}

// Mobile: no canvas, no rotating compositor layer, no full-sequence preload.
// Keep the last successfully loaded image visible while fetching the next one.
if(section&&mobileOrbit){
 const stage=$('.orbit-stage'), header=$('.header'), viewport=$('#shipViewport');
 let visible=$('#mobileShip'), displayed=0, target=0, busy=false, scheduled=false, active=true;
 const count=240, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const path=i=>`assets/mobile-frames/${String(i+1).padStart(4,'0')}.webp`;
 const labels=i=>{ $('#frameNumber').textContent=String(i+1).padStart(3,'0'); $('#angle').textContent=(i/count*360).toFixed(1).padStart(5,'0')+'°'; $('#orbitProgress').style.width=(i/(count-1)*100)+'%'; };
 let failed=-1;
 function next(){
  if(busy||!active||reduced||target===displayed||target===failed)return;
  // Skip stale intermediate frames during fast swipes. Never queue 240 images.
  const index=target; busy=true;const candidate=new Image();candidate.id='mobileShip';candidate.alt=visible.alt;candidate.width=338;candidate.height=960;candidate.decoding='async';
  candidate.onload=()=>{busy=false;if(active){visible.replaceWith(candidate);visible=candidate;displayed=index;labels(index)}next()};
  candidate.onerror=()=>{busy=false;failed=index;next()};candidate.src=path(index);
 }
 function measure(){scheduled=false;const r=section.getBoundingClientRect();const h=header.offsetHeight;const travel=Math.max(1,section.offsetHeight-stage.offsetHeight);active=r.bottom>h&&r.top<innerHeight;target=Math.max(0,Math.min(count-1,Math.round((h-r.top)/travel*(count-1))));if(target!==failed)failed=-1;next()}
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(measure)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);document.addEventListener('visibilitychange',queue);queue();
}
