(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const DEF={gfx:'tinggi',menu3d:true,hb:true,big:false,hc:false};
for(const q in DEF)if(CFG[q]===undefined)CFG[q]=DEF[q];
for(const q of['vib','gyro','gs','ginv','cs','bo','lefty','fixj'])delete CFG[q];
if(!['rendah','sedang','tinggi'].includes(CFG.gfx))CFG.gfx=DEF.gfx;
let G={t:0,map:{},done:false,mapel:'indonesia',diff:'sedang',mp:false,end:'normal'};
function begin(){
 STAM=100;EXH=false;stamD=0;
 G={t:0,map:{},done:false,mapel:(typeof CUR_MAPEL!=='undefined'?CUR_MAPEL:'indonesia'),diff:curD,mp:MP,end:'normal'};
 }
const QKEY=new WeakMap();let qkN=0;
function qkey(sl){let k=QKEY.get(sl);if(k===undefined){k='q'+(qkN++);QKEY.set(sl,k)}return k}
function ans(sl,ord,i,ok){
 const e=G.map[qkey(sl)]||(G.map[qkey(sl)]={s:sl,right:sl.b,picks:[],solved:false});
 if(ok)e.solved=true;else e.picks.push(ord[i])}
function endType(){
 G.done=true;
 const lim=Math.ceil(FAIL_AT*0.6);
 return G.end=wrong>=lim?'jelek':'normal'}
function calc(win){
 const mult=G.diff==='mudah'?1:G.diff==='sulit'?1.5:1.25,benar=found,salah=wrong,sec=Math.round(G.t);
 let s=benar*100-salah*30;
 if(win){s+=500+Math.min(600,Math.max(0,Math.round((TOTAL*45-sec)*1.5)))}
 return{win,benar,salah,total:TOTAL,sec,skor:Math.max(0,Math.round(s*mult)),mapel:G.mapel,diff:G.diff,end:G.end}}
function wrongList(box){
 const a=Object.values(G.map).filter(e=>e.picks.length);box.textContent='';
 if(!a.length){
  if(lastRes&&lastRes.benar===0&&lastRes.salah===0){box.appendChild(el('div','rrn rrn0',T('result.noAnswer')));return}
  box.appendChild(el('div','rrn',T('result.noWrong')));return}
 a.forEach(e=>{const d=el('div','rrw'),ql=qText(e.s).split('\n');
  d.appendChild(el('div','',ql[0]));
  if(ql.length>1){const p=el('pre','',ql.slice(1).join('\n'));d.appendChild(p)}
  const b=el('div','bad',T('result.yourAnswer',{answer:oText(e.s,e.picks[0])})+(e.picks.length>1?T('result.wrongTimes',{n:e.picks.length}):''));d.appendChild(b);
  d.appendChild(el('div','good',T('result.correctAnswer',{answer:oText(e.s,e.right)})));
  d.appendChild(el('div','',T(e.solved?'result.finallyCorrect':'result.neverCorrect'))).style.opacity='.7';
  box.appendChild(d)})}
let lastRes=null;
function showRecap(res,keep){
 lastRes=res;const $r=id=>document.getElementById(id);
 $r('rr_h').textContent=T(res.win?'result.escaped':(res.g!==undefined&&res.fw?'result.failed':'result.taken'));
 $r('rr_e').textContent=res.win?T('result.ending',{name:T('ending.'+res.end)}):(res.fw?T('result.tooManyWrong'):T('result.tookYou',{ghost:GHN[res.g]}));
 const g=$r('rr_g');g.textContent='';
 for(const[v,l]of[[res.skor,T('result.score')],[fmt(res.sec),T('result.time')],[res.benar+'/'+res.total,T('result.correct')],[res.salah,T('result.wrong')],[mapelName(res.mapel),T('result.subject')],[diffName(res.diff),T('result.level')]]){
  const d=el('div');d.appendChild(el('b','',v));d.appendChild(el('small','',l));g.appendChild(d)}
 const n=$r('rr_n');n.textContent='';
 wrongList($r('rr_w'));
 $r('rr').style.display='flex';if(!keep)$r('rr').scrollTop=0}
function failEnd(g,fw){
 const res=Object.assign(calc(false),{g,fw});
 story(caughtScript(g,fw),()=>showRecap(res),null)}
function winEnd(et){G.end=et;showRecap(calc(true))}
document.getElementById('rr_go').onclick=()=>{location.hash='menu';location.reload()};
(function(){
 const ok=document.getElementById('c_ok');
 ok.insertAdjacentHTML('beforebegin',
 '<h3 data-i18n="settings.graphicsHeading">GRAPHICS</h3>'+
 '<label><bdi data-i18n="settings.graphicsQuality">Graphics quality</bdi><select id="c_gfx"><option value="rendah" data-i18n="settings.gfxLow">Low</option><option value="sedang" data-i18n="settings.gfxMedium">Medium</option><option value="tinggi" data-i18n="settings.gfxHigh">High</option></select></label>'+
 '<label class="ck"><input type="checkbox" id="c_m3d"> <bdi data-i18n="settings.menu3d">3D menu background</bdi></label>'+
 '<h3 data-i18n="settings.ghostCuesHeading">GHOST CUES</h3>'+
 '<label class="ck"><input type="checkbox" id="c_hb"> <bdi data-i18n="settings.heartbeat">Heartbeat when a ghost is near</bdi></label>'+
 '<h3 data-i18n="settings.displayHeading">DISPLAY</h3>'+
 '<label class="ck"><input type="checkbox" id="c_big"> <bdi data-i18n="settings.largeText">Larger question text</bdi></label>'+
 '<label class="ck"><input type="checkbox" id="c_hc"> <bdi data-i18n="settings.highContrast">High contrast</bdi></label>');
 if(window.I18N)I18N.apply(document.getElementById('cfg'));
 const g=id=>document.getElementById(id);
 function sync(){g('c_gfx').value=CFG.gfx;g('c_m3d').checked=CFG.menu3d!==false;g('c_hb').checked=!!CFG.hb;
  g('c_big').checked=!!CFG.big;g('c_hc').checked=!!CFG.hc}
 const chk=(id,key)=>{g(id).onchange=e=>{CFG[key]=e.target.checked;saveCfg();applyAll()}};
 g('c_gfx').onchange=e=>{CFG.gfx=e.target.value;saveCfg();applyAll()};
 chk('c_m3d','menu3d');chk('c_hb','hb');chk('c_big','big');chk('c_hc','hc');
 window.cfgSync=sync;sync()})();
function applyAll(){
 const dpr=window.devicePixelRatio||1,rp={rendah:0.7,sedang:Math.min(dpr,1.25),tinggi:Math.min(dpr,2)}[CFG.gfx]||1;
 R.setPixelRatio(rp);R.setSize(innerWidth,innerHeight);
 const lo=CFG.gfx==='rendah';ls.forEach(l=>l.visible=!lo);GM.forEach(o=>o.gl.visible=!lo);
 const b=document.body.classList;b.toggle('no3d',CFG.menu3d===false);b.toggle('big',!!CFG.big);b.toggle('hc',!!CFG.hc)}
applyAll();
const stamEl=document.getElementById('stam'),stamI=stamEl.firstElementChild;let hbA=null;
function hbStop(){if(hbA&&!hbA.paused){hbA.pause();hbA.currentTime=0}}
function hbPlay(v){if(typeof SND==='undefined'||!SND.detak)return;
 if(!hbA){hbA=new Audio(SND.detak);hbA.loop=true;hbA.preload='auto'}
 hbA.volume=Math.max(0,Math.min(1,v));if(hbA.paused)hbA.play().catch(()=>{})}
function heart(dt,act){
 if(!act||!CFG.hb||!(CFG.sfx>0)){hbStop();return}
 let dm=99;for(let i=0;i<2;i++){const h=GM[i].GH;if(h.visible)dm=Math.min(dm,Math.hypot(h.position.x-C.position.x,h.position.z-C.position.z))}
 if(dm>=14){hbStop();return}
 const it=1-Math.max(0,dm-1.5)/12.5;hbPlay((0.3+0.6*Math.min(1,it))*CFG.sfx)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hbStop()});addEventListener('pagehide',hbStop);
function frame(dt){
 const act=started&&!over&&!fl2;
 if(act&&!MP&&!G.done)G.t+=dt;
 if(act){
  const run=isRun()&&walkN!==0;
  if(run){STAM=Math.max(0,STAM-dt*22);stamD=0.9;if(STAM<=0){EXH=true}}
  else{stamD-=dt;if(stamD<=0)STAM=Math.min(100,STAM+dt*(walkN?10:22))}
  if(EXH&&STAM>=30)EXH=false}
 const show=act&&!hid&&!ended;stamEl.style.display=show?'block':'none';
 if(show){stamI.style.width=STAM+'%';stamEl.classList.toggle('low',STAM<30);stamEl.classList.toggle('exh',EXH);stamEl.style.opacity=(STAM>=99&&!EXH)?.35:1}
 heart(dt,act)}
(function(){const _se=window.showEnd;if(typeof _se!=='function')return;
 window.showEnd=function(){_se.apply(this,arguments);
  const a=Object.values(G.map).filter(e=>e.picks.length);if(!a.length)return;
  const box=document.createElement('div');box.className='rrmp';const h=el('b','',T('result.wrongHeadingMp'));box.appendChild(h);
  const l=el('div');wrongList(l);box.appendChild(l);document.getElementById('rzs').appendChild(box)}})();
I18N.onChange(()=>{
 const rr=document.getElementById('rr');if(rr&&rr.style.display==='flex'&&lastRes)showRecap(lastRes,true)});
window.RK={begin,ans,frame,endType,failEnd,winEnd,stopT:()=>{G.done=true}};
})();
