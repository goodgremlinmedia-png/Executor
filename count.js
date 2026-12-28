/* Public GitHub release asset count; never estimates or counts local clicks. */
(()=>{
 const nodes=[...document.querySelectorAll('[data-download-count]')];
 if(!nodes.length)return;
 const cfg=window.EXECUTOR_CONFIG||{};
 const endpoint=cfg.releaseApi||'https://api.github.com/repos/goodgremlinmedia-png/Executor/releases/tags/Download';
 const filename=cfg.downloadFilename||'SSD_Release.zip';
 const update=t=>nodes.forEach(n=>n.textContent=t);
 let last=0, inFlight=false, previous=null;
 const key='executor:release-count:'+endpoint+':'+filename;
 const format=n=>n.toLocaleString('en-US')+' '+(n===1?'download':'downloads');
 try{const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved&&Number.isInteger(saved.count)&&saved.count>=0&&Number.isFinite(saved.at)&&saved.at<=Date.now()){previous=format(saved.count);last=saved.at;update(previous+(Date.now()-last>60000?' (last checked)':''));}}catch{}
 async function load(){
  if(inFlight)return;inFlight=true;last=Date.now();
  const controller=typeof AbortController==='function'?new AbortController():null;
  let timer;
  try{
   const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(new Error('Timeout'));if(controller)controller.abort()},8000)});
   const request=fetch(endpoint,{headers:{Accept:'application/vnd.github+json'},cache:'no-cache',...(controller?{signal:controller.signal}:{})}).then(r=>{if(!r.ok)throw Error('Release API '+r.status);return r.json()});
   const r=await Promise.race([request,deadline]);
   const a=(r.assets||[]).find(a=>a.name===filename);
   if(!a||!Number.isInteger(a.download_count)||a.download_count<0)throw Error('Asset missing');
   previous=format(a.download_count);update(previous);try{sessionStorage.setItem(key,JSON.stringify({count:a.download_count,at:Date.now()}))}catch{}
  }catch{update(previous?previous+' (last checked)':'Download count temporarily unavailable');}
  finally{clearTimeout(timer);inFlight=false;}
 }
 if(!previous||Date.now()-last>60000)load();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000)load()});
})();
