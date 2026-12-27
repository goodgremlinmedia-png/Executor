'use strict';
const cfg=window.EXECUTOR_CONFIG||{};const el=id=>document.getElementById(id);
let state=0;
if(cfg.packageSize)el('packageSize').textContent=cfg.packageSize;if(cfg.blenderVersion)el('blenderVersion').textContent=cfg.blenderVersion;if(cfg.downloadUrl)el('releaseStatus').textContent='AVAILABLE / FREE DOWNLOAD';
if(cfg.coffeeUrl){const a=el('coffeeButton');a.href=cfg.coffeeUrl;a.target='_blank';a.rel='noopener noreferrer';a.removeAttribute('aria-disabled');el('coffeeStatus').hidden=true;}
el('ackButton').addEventListener('click',()=>{el('ackButton').hidden=true;el('downloadControls').hidden=false;el('downloadButton').focus();state=1;});
const reveal=()=>{el('jokeInput').value='';el('emailJoke').remove();el('jokeReveal').hidden=false;el('noEmail').hidden=false;el('downloadButton').innerHTML='Actual download button <span>↓</span>';state=3;el('downloadButton').focus()};
el('jokeInput').addEventListener('input',e=>{if(e.target.value.length>=3)reveal()});
el('downloadButton').addEventListener('click',()=>{if(state===1){el('emailJoke').hidden=false;state=2;el('jokeInput').focus();return}if(state===2){el('jokeInput').focus();return}if(state!==3)return;if(matchMedia('(max-width: 760px), (pointer: coarse)').matches)el('mobileMessage').hidden=false;if(!cfg.downloadUrl){const m=el('downloadMessage');m.textContent='The actual Blender release file has not been connected to this website yet. The download will work once the release URL is configured.';m.hidden=false;return}const a=document.createElement('a');a.href=cfg.downloadUrl;a.download=cfg.downloadFilename||'Executor.blend';document.body.appendChild(a);a.click();a.remove()});

// Read the real GitHub release asset counter; never substitute a fabricated count.
if (cfg.releaseApi && el('downloadCount')) {
  fetch(cfg.releaseApi, {headers: {Accept: 'application/vnd.github+json'}})
    .then(r => {if (!r.ok) throw new Error('GitHub API unavailable'); return r.json();})
    .then(release => {
      const asset = release.assets.find(a => a.name === cfg.downloadFilename);
      if (!asset || !Number.isInteger(asset.download_count)) throw new Error('Asset unavailable');
      el('downloadCount').textContent = asset.download_count.toLocaleString() + ' downloads';
    })
    .catch(() => {el('downloadCount').textContent = 'Download count temporarily unavailable';});
}
