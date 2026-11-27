(()=>{
const $=id=>document.getElementById(id);
try{if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister())).catch(()=>{});
 if(window.caches)caches.keys().then(k=>k.filter(n=>n.indexOf('mlab-')===0).forEach(n=>caches.delete(n))).catch(()=>{})}catch(_){}
try{['mlab_stats','mlab_player','mlab_pending'].forEach(k=>localStorage.removeItem(k));
 Object.keys(localStorage).filter(k=>k.indexOf('mlab_lb_')===0).forEach(k=>localStorage.removeItem(k))}catch(_){}
try{localStorage.removeItem('mlab_mn')}catch(_){}
function windowsDesktop(){try{
 const u=navigator.userAgentData,ua=navigator.userAgent||'';
 if(u&&u.mobile===true)return false;
 if(/Android|iPhone|iPad|iPod|Mobile|Windows Phone|Silk|Opera Mini|CrOS/i.test(ua))return false;
 const plat=(u&&u.platform)||'';
 if(!(plat?/^Windows$/i.test(plat):/Windows NT/i.test(ua)))return false;
 if(!matchMedia('(any-pointer:fine)').matches)return false;
 return true;
}catch(_){return true}}
window.MLAB_BLOCKED=!windowsDesktop();
const mob=$('mob');
if(window.MLAB_BLOCKED&&mob){mob.style.display='flex';const ov0=$('ov');if(ov0)ov0.style.display='none'}
function autoPause(){try{
 if(started&&!over&&!ended&&!MP&&!fl2){started=false;stopMalam();ghStop();
  for(const c in k)k[c]=0;$('ps').style.display='flex'}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
addEventListener('pagehide',autoPause);
})();
