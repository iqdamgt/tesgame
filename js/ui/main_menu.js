(function(){
const $=id=>document.getElementById(id);
$('abb').onclick=()=>{$('ov').style.display='none';$('ab').style.display='flex'};
$('abx').onclick=()=>{$('ab').style.display='none';$('ov').style.display='flex'};
$('stb').onclick=()=>{if(window.openSettings)openSettings()};
function tryQuit(){
 try{if(window.nw&&nw.App&&nw.App.quit){nw.App.quit();return true}}catch(_){}
 try{if(window.electronAPI&&window.electronAPI.quit){window.electronAPI.quit();return true}}catch(_){}
 try{if(window.__TAURI__&&window.__TAURI__.process&&window.__TAURI__.process.exit){window.__TAURI__.process.exit(0);return true}}catch(_){}
 return false}
$('xgb').onclick=()=>{
 if(tryQuit())return;
 try{window.close()}catch(_){}
 setTimeout(()=>{if(!window.closed)dlg(I18N.t('menu.exitGame'),I18N.t('dialog.exitBlocked'),I18N.t('common.ok'))},350)};
(function(){
 const ids=['ov','pd','ab','sm','md','mm','lby','mpk','gd','cfg','dlg'];
 const tf=document.createElement('div');tf.id='tf';document.body.appendChild(tf);
 const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
 tf.addEventListener('animationend',()=>tf.classList.remove('on','top','slow'));
 function flash(top,slow){if(reduce&&reduce.matches)return;tf.classList.remove('on');tf.classList.toggle('top',!!top);tf.classList.toggle('slow',!!slow);void tf.offsetWidth;tf.classList.add('on')}
 const vis=v=>!!v&&v!=='none';
 const mo=new MutationObserver(ms=>{for(const m of ms){
  const was=/display:\s*([a-z-]+)/.exec(m.oldValue||''),prev=was?was[1]:'',now=m.target.style.display;
  if(m.target.id==='cfg'||m.target.id==='dlg'){if(vis(now)!==vis(prev)){flash(true);return}continue}
  if(vis(now)&&!vis(prev)){flash();return}}});
 ids.forEach(id=>{const el=document.getElementById(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['style'],attributeOldValue:true})});
 const sg0=window.startGame;
 if(typeof sg0==='function')window.startGame=function(){flash(false,true);return sg0.apply(this,arguments)};
})();
})();
