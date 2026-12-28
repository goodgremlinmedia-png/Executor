/* Independent, non-sticky mobile orbit. Two fixed image elements only. */
(()=>{
 'use strict';
 const mobile=matchMedia('(max-width:760px), (pointer:coarse)');
 const $=id=>document.getElementById(id);
 const orbit=$('orbit'), controls=$('mobileOrbitControls'), slider=$('mobileOrbitRange');
 const first=$('mobileShip'), second=$('mobileShipNext');
 if(!orbit||!controls||!slider||!first||!second)return;
 let current=first, buffer=second, displayed=0, wanted=0, failed=-1, busy=false, manual=false, raf=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const visible=()=>{const r=orbit.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
 const path=n=>`assets/mobile-frames/${String(n+1).padStart(4,'0')}.webp`;
 function text(id,value){const e=$(id);if(e)e.textContent=value}
 function labels(n){text('frameNumber',String(n+1).padStart(3,'0'));text('angle',(n/240*360).toFixed(1)+'°');const meter=$('orbitProgress');if(meter)meter.style.width=(n/239*100)+'%';}
 function pump(){
  if(!mobile.matches||busy||wanted===displayed||wanted===failed||document.hidden||!visible())return;
  const n=wanted, img=buffer;busy=true;
  let done=false;
  const timer=setTimeout(()=>finish(false),4500);
  function finish(ok){
   if(done)return;done=true;clearTimeout(timer);img.onload=null;img.onerror=null;busy=false;
   if(ok){
    // Never replace DOM nodes or show an image before it has loaded.
    if(img===second){second.classList.add('is-current');first.classList.add('is-buffer');}
    else{first.classList.remove('is-buffer');second.classList.remove('is-current');}
    const old=current;current=img;buffer=old;displayed=n;labels(n);
    // Release the unused decoded frame; the browser may still cache compressed bytes.
    buffer.removeAttribute('src');
   }else{failed=n;img.removeAttribute('src');}
   if(wanted!==displayed&&wanted!==failed)pump();
  }
  img.onload=()=>finish(img.naturalWidth>0);img.onerror=()=>finish(false);img.src=path(n);
 }
 function seek(n){n=Math.max(0,Math.min(239,Math.round(n)));if(n!==wanted)failed=-1;wanted=n;slider.value=String(n);slider.setAttribute('aria-valuetext',(n/240*360).toFixed(1)+' degrees');pump()}
 function measure(){raf=0;if(!mobile.matches||document.hidden)return;if(manual||reduced){pump();return;}const r=orbit.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;const absoluteTop=r.top+window.scrollY;const travel=Math.max(140,Math.min(300,innerHeight*.35));seek((window.scrollY-Math.max(0,absoluteTop-64))/travel*239);}
 function queue(){if(!raf)raf=requestAnimationFrame(measure)}
 slider.addEventListener('input',()=>{manual=true;seek(Number(slider.value));});
 $('mobileOrbitReset').addEventListener('click',()=>{manual=false;failed=-1;if(reduced)seek(0);else queue();});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);document.addEventListener('visibilitychange',()=>{if(!document.hidden){failed=-1;queue();pump();}});
 function mode(){controls.hidden=!mobile.matches;if(mobile.matches){labels(displayed);queue();}}
 if(mobile.addEventListener)mobile.addEventListener('change',mode);else if(mobile.addListener)mobile.addListener(mode);mode();
})();
