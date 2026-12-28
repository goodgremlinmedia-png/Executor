/* Public release asset count, not local button clicks. */
(()=>{
 const nodes=[...document.querySelectorAll('[data-download-count]')];
 if(!nodes.length)return;
 const cfg=window.EXECUTOR_CONFIG||{};
 const endpoint=cfg.releaseApi||'https://api.github.com/repos/goodgremlinmedia-png/Executor/releases/tags/Download';
 const filename=cfg.downloadFilename||'SSD_Release.zip';
 const update=t=>nodes.forEach(n=>n.textContent=t);
 const load=()=>fetch(endpoint,{headers:{Accept:'application/vnd.github+json'},cache:'no-cache'})
  .then(r=>{if(!r.ok)throw Error('Release API '+r.status);return r.json()})
  .then(r=>{const a=(r.assets||[]).find(a=>a.name===filename);if(!a||!Number.isInteger(a.download_count))throw Error('Asset missing');update(a.download_count.toLocaleString()+' '+(a.download_count===1?'download':'downloads'));})
  .catch(()=>update('Download count temporarily unavailable'));
 load();
 let last=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000){last=Date.now();load()}});
})();
