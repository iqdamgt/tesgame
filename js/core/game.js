const $=id=>document.getElementById(id);
let yaw=0,pitch=0,started=false,over=false,au=0,stT=0,gsT=0;
const R=new THREE.WebGLRenderer({antialias:false});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);document.body.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x020205);S.fog=new THREE.FogExp2(0x020205,0.05);
const C=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.05,60);C.position.set(0,1.6,11.3);C.rotation.order='YXZ';S.add(C);
const spot=new THREE.SpotLight(0xfff2cc,3.5,24,Math.PI/7,0.4,1.5);spot.position.set(0.24,-0.2,-0.45);spot.visible=false;C.add(spot);
let flOn=false;
function mkTorch(){return MLChars.torch()}
const TVM=new THREE.Group();TVM.position.set(0.25,-0.23,-0.5);TVM.rotation.y=0.05;TVM.visible=false;C.add(TVM);
const tg=new THREE.Object3D();tg.position.set(0,0,-1);C.add(tg);spot.target=tg;
S.add(new THREE.AmbientLight(0x334466,0.8));
const M=c=>new THREE.MeshLambertMaterial({color:c});
const H=3.7,HALL=2.6;
const slots=[];
for(const s of[-1,1]){for(let i=0;i<15;i++){slots.push([s*5.5,-s,-11.5+i*0.85,0,s<0?1:0]);if(i<12)slots.push([s*5.5,-s,2.5+i*0.85,0,0])}
 for(let i=0;i<12;i++){slots.push([0,s,-10.5+i*0.85,1,0]);if(i<9)slots.push([0,s,2.6+i*0.85,1,0])}}
const SLn=slots.filter(q=>!q[4]),SLk=slots.filter(q=>q[4]),SLw=SLn.filter(q=>!q[3]),SLc=SLn.filter(q=>q[3]);
function board(sz,t1,t2){if(window.MLLab)MLLab.setBoard(sz,t1,t2)}
const exitM=new THREE.MeshBasicMaterial({color:0x0a5a2a});
const EZ=13.0,exitDoors=[];
function mkLeaf(z,side){const pv=new THREE.Group();pv.position.set(-5.46,0,z+side*0.6);pv.userData.leafSide=side;S.add(pv);return pv}
for(const z of[-EZ,EZ])exitDoors.push([mkLeaf(z,-1),mkLeaf(z,1)]);
const cabs=[],CABINETS=[];
for(const[sz,cx]of[[-1,-5.05],[-1,5.05],[1,-5.05],[1,5.05],[1,-4.05],[-1,-4.05]]){const cz=sz*14.7,f=-sz;CABINETS.push({cx,cz});
 const dmat=new THREE.MeshLambertMaterial({color:0x4a3624}),hs=[],hnd=[];
 for(const side of[-1,1]){const g2=new THREE.Group();g2.position.set(cx+side*0.43,1.05,cz+f*0.31);S.add(g2);hs.push({g:g2,side})}
 cabs.push({pos:new THREE.Vector3(cx,1.0,cz+f*0.3),f,hs,hnd,mat:dmat,a:0,tgt:0})}
const HS=new THREE.Group();HS.visible=false;S.add(HS);let hLeave=false;
const ls=[];for(const z of[-10,-3,6,12]){
 const l=new THREE.PointLight(0x99aaff,0.4,13);l.position.set(0,H-0.3,z);S.add(l);ls.push(l)}
MLLab.init({S,H,HALL,EZ,slots,SLn,SLk,SLc,SLw,cabinets:CABINETS,cabs,exitDoors,HS});
const AU={};
function play(n,v=1){const s=SND[n]||(n==='kunci'?SND.kertas:'');if(!s)return;try{let a=AU[n];if(!a)a=AU[n]=new Audio(s);a.volume=Math.max(0,Math.min(1,v));a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
const GHN=['Trish','Onni'];
const T=(k,p)=>I18N.t(k,p);
const escP=p=>{if(!p)return p;const o={};for(const q in p)o[q]=typeof p[q]==='string'?p[q].replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'):p[q];return o};
const DKEY={mudah:'easy',sedang:'medium',sulit:'hard'};
const diffName=d=>T('diff.'+(DKEY[d]||'medium'));
const mapelName=k=>I18N.has('subject.'+k)?T('subject.'+k):((typeof MAPEL!=='undefined'&&MAPEL[k])||k);
const ghMsg=a=>T('notif.ghostsAppear',{a:GHN[a].toUpperCase(),b:GHN[a^1].toUpperCase()});
const ghBanner=a=>bannerT('notif.ghostsAppear',{a:GHN[a].toUpperCase(),b:GHN[a^1].toUpperCase()},5000);
function mkGh(){const o={GH:new THREE.Group(),faceMat:new THREE.MeshLambertMaterial({color:0x9a9a9a}),skin:M(0x000000),cloth:M(0x0c0c10),face:0};
 o.gl=new THREE.PointLight(0xff2020,1,8);o.gl.position.y=1.5;o.GH.add(o.gl);o.GH.visible=false;S.add(o.GH);
 [o.skin,o.cloth,o.faceMat].forEach(m=>m.transparent=true);return o}
const GM=[mkGh(),mkGh()];
const GH=GM[0].GH,faceMat=GM[0].faceMat,skin=GM[0].skin,cloth=GM[0].cloth,gl=GM[0].gl,GH2=GM[1].GH,faceMat2=GM[1].faceMat;
const faceTex=[null,null];
function setGhost(i,k){k=k|0;i=i?1:0;const o=GM[k];o.face=i;const t=faceTex[i];o.faceMat.map=t;o.faceMat.color.set(t?0xffffff:(i?0xaa3030:0x9a9a9a));o.faceMat.needsUpdate=true}
const DIFF={mudah:{n:'EASY',total:10,delay:55,act:20,fp:0.6,lv:1,col:'#4caf50'},sedang:{n:'MEDIUM',total:15,delay:40,act:25,fp:0.5,lv:2,col:'#e0a030'},sulit:{n:'HARD',total:20,delay:30,act:30,fp:0.4,lv:3,col:'#e53935'}};
let AMB_ACT=25,AMB_DELAY=40,curD='sedang',MP=false;let amb=false,tm=0,bt;
const hudEl=$('hud'),pr=$('pr'),pn=$('pn'),bn=$('bn'),ov=$('ov');
let bnRef=null;
function banner(t,ms,ref){bnRef=ref||null;bn.innerHTML=t;bn.style.display='block';clearTimeout(bt);bt=setTimeout(()=>bn.style.display='none',ms)}
function bannerT(k,p,ms){banner(T(k,escP(p)),ms,{k,p})}
[skin,cloth,faceMat].forEach(m=>m.transparent=true);
function ghVis(v,k){const o=GM[k|0];o.GH.visible=v>0.01;[o.skin,o.cloth,o.faceMat].forEach(m=>m.opacity=v);o.gl.intensity=v}
function ghOp(v,k){k=k|0;(k?GS2:GS).op=v;ghVis(v,k)}
const GN={H:[0,1.4]};for(const x of[-1,1]){GN['B'+x]=[x*2.7,1.4];GN['A'+x]=[x*2.7,11.5];GN['C'+x]=[x*2.7,-11.5];for(const z of[-1,1]){GN['Q'+x+z]=[x*2.7,z*13.4];GN['K'+x+z]=[x*5.05,z*13.4]}}
const GE={};const ge=(a,b)=>{(GE[a]=GE[a]||[]).push(b);(GE[b]=GE[b]||[]).push(a)};
for(const x of[-1,1]){ge('H','B'+x);ge('B'+x,'A'+x);ge('B'+x,'C'+x);for(const z of[-1,1]){ge(z>0?'A'+x:'C'+x,'Q'+x+z);ge('Q'+x+z,'K'+x+z)}}ge('A-1','A1');ge('C-1','C1');
function gpath(a,b){const q=[[a]],seen={[a]:1};while(q.length){const p=q.shift(),n=p[p.length-1];if(n===b)return p;for(const m of GE[n]||[])if(!seen[m]){seen[m]=1;q.push([...p,m])}}return[b]}
function gnear(x,z){let b='H',bd=1e9;for(const n in GN){const d=Math.hypot(GN[n][0]-x,GN[n][1]-z);if(d<bd){bd=d;b=n}}return b}
const GS={st:'off',rs:'idle',cd:55,t:0,x:0,z:0,ry:0,op:0,path:[],wait:0,todo:[],spd:2.09,act:20,delay:55,lv:1,cab:-1,onApp:null,gid:0,nx:0,arrive:0};
const GS2={st:'off',t:0,x:0,z:0,ry:0,op:0,path:[],wait:0,todo:[],spd:2.09,act:20,lv:1,gid:1,arrive:0};
const GRM=[GS,GS2],GRK=[['K-11','K11'],['K-1-1','K1-1']];
function gPick(){GS.gid=GS.nx;GS.nx^=1;GS2.gid=GS.gid^1;setGhost(GS.gid,0);setGhost(GS2.gid,1);return GS.gid}
function gCfg(delay,act,lv){GS.delay=delay;GS.act=act;GS.lv=lv;GS.spd=1.9*(1+0.1*lv);GS2.act=act;GS2.lv=lv;GS2.spd=GS.spd;GS.nx=0;GS.gid=0;GS2.gid=1;setGhost(0,0);setGhost(1,1);gReset()}
function gReset(){GS.rs='idle';GS.cd=GS.delay;GS.st=GS2.st='off';ghOp(0,0);ghOp(0,1);amb=false}
function gPlan(g){const k=g===GS2?1:0,cur=gnear(g.x,g.z);let n=g.todo.shift();if(!n){g.todo=[...GRK[k]].sort(()=>Math.random()-.5);n=g.todo.shift()}g.path=gpath(cur,n);g.arrive=0;g.st='go'}
function gStart(){gPick();const s=Math.random()<.5?-1:1;GS.rs='on';
 [[GS,0,s],[GS2,1,-s]].forEach(a=>{const g=a[0],k=a[1];g.st='in';g.t=0;g.x=a[2]*2.7;g.z=1.4;g.todo=[];g.path=[];g.arrive=0;ghOp(0,k);GM[k].GH.position.set(g.x,0,g.z)});
 amb=true;if(GS.onApp)GS.onApp()}
function gOne(g,k,dt,tg,hit){const MH=GM[k].GH;
 if(g.st==='off'||g.st==='rush0')return;
 if(g.st==='rush'){const p=tg.find(q=>q.id===g.rid);
  if(p){const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);g.ry=Math.atan2(dx,dz);if(d>1.0){g.x+=dx/d*FAIL_GH_SPD*dt;g.z+=dz/d*FAIL_GH_SPD*dt}else{if(!p.h){hit.push(p.id);hit.ks.push(k)}g.st='go';g.t=g.act-10;g.path=[];g.arrive=0}}
  else{g.st='go';g.t=g.act-10;g.path=[];g.arrive=0}
  MH.position.set(g.x,0,g.z);MH.rotation.y=g.ry;return}
 g.t+=dt;
 if(g.st==='in'){ghOp(Math.min(1,g.t/3),k);if(g.t>=3)gPlan(g)}
 else if(g.st==='out'){ghOp(Math.max(0,1-(g.t-g.o)/1),k);if(g.t-g.o>=1){g.st='off';ghOp(0,k)}}
 else if(g.t>=g.act-1){g.st='out';g.o=g.t}
 else{let ch=null,bd=14;for(const p of tg){if(p.h)continue;const d=Math.hypot(p.x-g.x,p.z-g.z);if(d<bd&&((p.z>1.4)===(k===0))){bd=d;ch=p}}
  const mv=(tx,tz,v)=>{const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d>0.05){g.x+=dx/d*v*dt;g.z+=dz/d*v*dt;g.ry=Math.atan2(dx,dz)}return d};
  if(ch){g.st='go';g.path=[];g.arrive=0;mv(ch.x,ch.z,g.spd*1.45)}
  else if(g.st==='chk'||g.st==='pz'){g.wait-=dt;if(g.wait<=0)gPlan(g)}
  else{const n=g.path[0];if(!n){if(g.arrive){g.arrive=0;g.st='chk';g.wait=5}else gPlan(g)}else if(mv(GN[n][0],GN[n][1],g.spd)<0.15){g.path.shift();if(!g.path.length)g.arrive=1}}
  for(const p of tg)if(!p.h&&Math.hypot(p.x-g.x,p.z-g.z)<1.0){hit.push(p.id);hit.ks.push(k);g.t=Math.min(g.t,g.act-10)}}
 MH.position.set(g.x,0,g.z);MH.rotation.y=g.ry}
function gTick(dt,tg){const hit=[];hit.ks=[];
 if(GS.rs==='idle'){ghOp(0,0);ghOp(0,1);GS.cd-=dt;if(GS.cd<=0)gStart();return hit}
 gOne(GS,0,dt,tg,hit);gOne(GS2,1,dt,tg,hit);
 if(GS.st==='off'&&GS2.st==='off'){GS.rs='idle';GS.cd=GS.delay;amb=false}
 return hit}
function spawnGhost(){}
let scT=-1,scBase=null,scG=0;function stopSnd(n){const a=AU[n];if(a){a.pause();a.currentTime=0}}const fxEl=$('fx');
let JK=0,cgid=0;
function caught(k){JK=k|0;cgid=(JK?GS2:GS).gid;over=true;started=false;stopMalam();ghStop();if(document.pointerLockElement)document.exitPointerLock();
 [pr,pn,bn,hudEl,$('hd'),$('ex')].forEach(e=>e.style.display='none');
 const P=C.position;scBase=P.clone();
 const J=GM[JK],dx=J.GH.position.x-P.x,dz=J.GH.position.z-P.z,d=Math.hypot(dx,dz)||1;
 window.CAUGHT_AT={x:P.x,z:P.z,ux:dx/d,uz:dz/d};J.GH.position.set(P.x+dx/d*0.55,P.y-1.7,P.z+dz/d*0.55);J.GH.rotation.y=Math.atan2(-dx,-dz);J.GH.scale.setScalar(1);ghVis(1,JK);if(!MP)ghVis(0,JK^1);
 yaw=Math.atan2(-dx,-dz);pitch=0;J.faceMat.emissive.setHex(0x555555);J.gl.intensity=3;spot.visible=true;
 scT=0;play('jumpscare')}
const BODY=new THREE.Group();BODY.visible=false;S.add(BODY);let walkN=0,bodyYaw=0,wph=0,wamp=0;
const torso=new THREE.Group();torso.position.set(0,1.05,0.16);BODY.add(torso);
function limb(x,y){const g=new THREE.Group();g.position.set(x,y,0.16);BODY.add(g);return g}
const armL=limb(-0.345,1.4),armR=limb(0.345,1.4),legL=limb(-0.115,0.7),legR=limb(0.115,0.7);
const tvArm=new THREE.Group();
{const L=0.7*0.45,dir=new THREE.Vector3(-0.2,0.3,-0.93).normalize(),grip=new THREE.Vector3(0,0,0.02);
 tvArm.scale.setScalar(0.45);tvArm.position.copy(grip).addScaledVector(dir,-L);tvArm.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);TVM.add(tvArm)}
function bodyUpd(dt){const on=started&&!hid&&!ended&&!fl2;BODY.visible=on;TVM.visible=on&&spot.visible;armR.visible=!TVM.visible;if(!on){bodyYaw=yaw;return}
 const d=Math.atan2(Math.sin(yaw-bodyYaw),Math.cos(yaw-bodyYaw));
 if(walkN)bodyYaw+=d*Math.min(1,dt*8);
 else{bodyYaw+=d*Math.min(1,dt*1.8);const d2=Math.atan2(Math.sin(yaw-bodyYaw),Math.cos(yaw-bodyYaw));if(Math.abs(d2)>0.8)bodyYaw+=(d2-Math.sign(d2)*0.8)*Math.min(1,dt*10)}
 BODY.position.set(C.position.x,0,C.position.z);BODY.rotation.y=bodyYaw;
 wamp+=((walkN?1:0)-wamp)*Math.min(1,dt*6);if(walkN)wph+=dt*(isRun()?8:5)*walkN;
 const s=Math.sin(wph)*wamp;legR.rotation.x=s*0.55;legL.rotation.x=-s*0.55;armL.rotation.x=s*0.45;armR.rotation.x=-s*0.45}
let TOTAL=20,FAIL_AT=10;const PER=5;let wrong=0,locked=false,fl2=null,sTim=0,failWrong=false,phase=0,hasKey=false,keyObj=null,nearKey=false;
let qq=[];const nextQ=()=>qq.pop();
const paperMat=new THREE.MeshLambertMaterial({color:0xeeeecc,emissive:0x2a2a1c});
MLChars.init({S,GM,faceTex,setGhost,paperMat,TVM,tvArm,rig:{torso,armL,armR,legL,legR}});
pr.onclick=()=>interact();
let papers=[],found=0,reading=null,near=null,hid=false,nearCab=null,saved=null,hidCab=null,nearDoor=-1,ended=false;
const dpos=[new THREE.Vector3(-5.4,1.2,-EZ),new THREE.Vector3(-5.4,1.2,EZ)];
let hudMode='p',objK='',guideSt={m:'sp'};
function upd(){if(MP&&window.mpHud)return mpHud();hudMode='p';hudEl.textContent=T('hud.sheets',{found,total:TOTAL})+'   '+T('hud.wrong',{wrong})+'/'+FAIL_AT}
function hudRefresh(){if(hudMode==='o'&&!MP&&objK)setObj(objK);else upd()}
function spawnPapers(){
 const all=slots.map((_,i)=>i).sort(()=>Math.random()-.5),np=Math.min(PER,qq.length);
 const isl=all.filter(i=>slots[i][3]).slice(0,2),rest=all.filter(i=>!isl.includes(i)).slice(0,np-2);
 [...isl,...rest].slice(0,np).forEach(si=>{const[x0,dr,z]=slots[si];
  const m=MLChars.paper(paperMat);
  m.position.set(x0+dr*0.45,0.78,z-0.32);m.rotation.y=(Math.random()-0.5)*1.2;
  m.visible=started;
  m.userData.soal=nextQ();S.add(m);papers.push(m)});upd()}
function applyDiff(d){const c=DIFF[d];if(!c)return;curD=d;TOTAL=Math.min(c.total,SOAL.length);FAIL_AT=Math.ceil(TOTAL*c.fp);AMB_ACT=c.act;gCfg(c.delay,c.act,c.lv);
 papers.forEach(p=>S.remove(p));papers=[];found=0;wrong=0;qq=[...SOAL].sort(()=>Math.random()-.5).slice(0,TOTAL);spawnPapers();
 guideSt={m:'sp'};guideRender()}
applyDiff('sedang');
function unlock(){if(!fl2&&!ended&&!over)locked=false}
let hiding=false;
function hide(c){if(hid||hiding)return;hiding=true;play('lemariBuka');setTimeout(()=>play('lemariTutup'),700);locked=true;hidCab=c;c.tgt=1;
 setTimeout(()=>{hiding=false;if(over||ended)return;saved=C.position.clone();C.position.set(c.pos.x,1.5,c.pos.z-c.f*0.15);yaw=c.f>0?Math.PI:0;pitch=0;hid=true;spot.visible=false;HS.position.set(c.pos.x,0,c.pos.z-c.f*0.3);HS.rotation.y=c.f>0?0:Math.PI;hLeave=false;$('ex').style.display='block';if(window.mpOnHide)mpOnHide(c);
  setTimeout(()=>{c.tgt=0;unlock()},120)},350)}
function unhide(){if(MP&&window.mpOnUnhide)mpOnUnhide(hidCab);play('lemariBuka');setTimeout(()=>play('lemariTutup'),700);const c=hidCab;locked=true;c.tgt=1;hLeave=true;
 setTimeout(()=>{if(over||ended)return;C.position.copy(saved);hid=false;hLeave=false;spot.visible=flOn;$('ex').style.display='none';
  setTimeout(()=>{c.tgt=0;unlock()},400)},250)}
const fw=new THREE.Vector3(),tv=new THREE.Vector3();
function checkPaper(){
 if(reading||!started||locked){pr.style.display='none';return}
 if(hid){pr.style.display='none';return}
 C.getWorldDirection(fw);near=null;nearCab=null;nearKey=false;let best=2.3;
 if(keyObj){tv.copy(keyObj.position).sub(C.position);if(tv.length()<2.6&&tv.normalize().dot(fw)>0.6)nearKey=true}
 for(const p of papers){tv.copy(p.position).sub(C.position);const d=tv.length();if(d<best&&tv.normalize().dot(fw)>0.8){best=d;near=p}}
 if(!near){let bc=2.4;for(const c of cabs){tv.copy(c.pos).sub(C.position);tv.y=0;const d=tv.length();if(d<bc&&tv.normalize().dot(fw)>0.6){bc=d;nearCab=c}}}
 nearDoor=-1;if(!near&&!nearKey&&!nearCab){dpos.forEach((d,i)=>{tv.copy(d).sub(C.position);tv.y=0;if(tv.length()<2.2&&tv.normalize().dot(fw)>0.6)nearDoor=i})}
 pr.textContent=T((MP&&window.mpDoorOpen&&mpDoorOpen()&&nearDoor===0&&!near)?'interact.exitDoor':near?'interact.readSheet':nearKey?'interact.takeKey':nearCab?(MP&&window.mpOcc&&mpOcc(nearCab)?'interact.occupied':'interact.hide'):(hasKey&&nearDoor===0?'interact.openDoor':'interact.doorLocked'));
 pr.style.display=(near||nearKey||nearCab||nearDoor>=0)?'block':'none'}
function qHtml(s,ord){const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),ql=qText(s).split('\n');
 return '<div style="font-size:17px;margin-bottom:10px;text-align:left">'+esc(ql[0])+'</div>'+(ql.length>1?'<pre style="text-align:left;background:#222;color:#eee;padding:10px;border-radius:6px;font-size:13px;overflow:auto;margin:0 0 10px;white-space:pre-wrap">'+esc(ql.slice(1).join('\n'))+'</pre>':'')+ord.map((oi,i)=>{const t=oText(s,oi);return '<button data-i="'+i+'" style="text-align:left;white-space:pre-wrap'+(/[\n;]/.test(t)?';font-family:ui-monospace,monospace;font-size:13px':'')+'">'+'<b style="opacity:.45">'+(i+1)+'</b>&nbsp; '+esc(t)+'</button>'}).join('')}
function qRefresh(){
 if(!reading||pn.style.display!=='block')return;
 const rd=reading,sl=rd.userData.soal,ord=rd.userData.ord;if(!sl||!ord)return;
 pn.innerHTML=qHtml(sl,ord);
 const bs=pn.querySelectorAll('button[data-i]');
 bs.forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 const pk=rd.userData.pick;
 if(rd.userData.lock&&pk>=0&&bs[pk]){bs[pk].style.background=ord[pk]===sl.b?'#2e9e45':'#d33';bs[pk].style.color='#fff'}}
function interact(){
 if(reading||locked)return;
 if(hid){unhide();return}
 if(!near&&nearKey){takeKey();return}
 if(!near&&nearCab){if(MP)mpCab(nearCab);else hide(nearCab);return}
 if(!near&&nearDoor>=0){doorUse(nearDoor);return}
 if(!near)return;play('kertas');reading=near;const s=near.userData.soal;
 const prev=near.userData.ord;let ord;do{ord=s.o.map((_,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ord[i],ord[j]]=[ord[j],ord[i]]}}while(prev&&ord.every((v,i)=>v===prev[i])&&ord.length>1);
 near.userData.ord=ord;near.userData.pick=-1;
 pn.innerHTML=qHtml(s,ord);
 pn.style.display='block';pr.style.display='none';
 pn.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>answer(+b.dataset.i))}
function answer(i){
 if(!reading||reading.userData.lock)return;const rd=reading,sl=rd.userData.soal;if(i>=sl.o.length)return;
 const ok=rd.userData.ord[i]===sl.b,bs=pn.querySelectorAll('button[data-i]');rd.userData.lock=true;rd.userData.pick=i;if(window.RK)RK.ans(sl,rd.userData.ord,i,ok);
 if(ok){bs[i].style.background='#2e9e45';bs[i].style.color='#fff';rd.userData.done=true}else{bs[i].style.background='#d33';bs[i].style.color='#fff';wrong++;upd();if(MP&&window.mpWrong)mpWrong()}
 play(ok?'berhasil':'gagal');setTimeout(()=>{if(reading===rd)closePaper()},1500)}
function closePaper(){
 const r=reading;reading=null;pn.style.display='none';if(r)r.userData.lock=false;
 if(MP){if(r&&r.userData.done)mpSolve(r.userData.id);else if(wrong>=FAIL_AT)mpFail();return}
 if(r&&r.userData.done){S.remove(r);papers=papers.filter(p=>p!==r);found++;upd();
  if(found>=TOTAL){play('selesai');setTimeout(callScene,800);return}
  if(!papers.length){spawnPapers();bannerT('notif.wave',{wave:found/PER+1,waves:Math.ceil(TOTAL/PER),count:Math.min(PER,TOTAL-found)},4000)}}
 else if(wrong>=FAIL_AT)failSeq()}
function blk(x,z){const az=Math.abs(z),ax=Math.abs(x);return(ax<1.75&&((z>-11.0&&z<-0.65)||(z>2.1&&z<10.1)))||(ax<1.3&&az>12.55&&az<14.1)||(ax>=2.5&&az>14.2)}
const k={};
let STAM=100,EXH=false,stamD=0;const isRun=()=>!!k.ShiftLeft&&!EXH;
function toggleFl(){if(!hid&&started&&!over&&!ended){flOn=!flOn;spot.visible=flOn;play('senter')}}
addEventListener('keydown',e=>{k[e.code]=1;if(e.code==='KeyF')toggleFl();if(e.code==='KeyE'&&started)interact();if(reading&&e.key>='1'&&e.key<='4')answer(+e.key-1)});
addEventListener('keyup',e=>k[e.code]=0);
addEventListener('blur',()=>{for(const c in k)k[c]=0});
document.addEventListener('mousedown',e=>{if(hid&&!locked&&e.button===0&&e.target===R.domElement)interact()});
function look(dx,dy){if(locked)return;yaw-=dx*0.003;pitch=Math.max(-1.35,Math.min(1.2,pitch-dy*0.003))}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)});
function audio(){try{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),f=a.createBiquadFilter(),v=a.createGain();
o.type='sawtooth';o.frequency.value=48;f.frequency.value=120;v.gain.value=0.03;o.connect(f);f.connect(v);v.connect(a.destination);o.start()}catch(e){}}
let bgm=null;
let ghA=[null,null],ghAi=[-1,-1];
function ghUpd(v,k){k=k|0;const i=(k?GS2:GS).gid?1:0,src=(i&&SND.hantu2)?SND.hantu2:SND.hantu;if(!src)return;if(ghA[k]&&ghAi[k]!==i){ghA[k].pause();ghA[k]=null}if(!ghA[k]){ghA[k]=new Audio(src);ghA[k].loop=true;ghAi[k]=i}ghA[k].volume=Math.max(0,Math.min(1,v));if(ghA[k].paused)ghA[k].play().catch(()=>{})}
function ghStopK(k){const a=ghA[k];if(a){a.pause();a.currentTime=0}}
function ghStop(){ghStopK(0);ghStopK(1)}
let nightA=null;
function playMalam(){if(!SND.malam)return;if(!nightA){nightA=new Audio(SND.malam);nightA.loop=true;nightA.volume=0.5}nightA.play().catch(()=>{})}
function stopMalam(){if(nightA)nightA.pause()}
function playBGM(){if(!SND.menu)return;if(!bgm){bgm=new Audio(SND.menu);bgm.loop=true;bgm.volume=0.6}bgm.play().catch(()=>{addEventListener('pointerdown',()=>{if(bgm&&ov.style.display!=='none')bgm.play().catch(()=>{})},{once:true})})}
function stopBGM(){if(bgm){bgm.pause();bgm.currentTime=0}}
let sA=null,kA=null;
function sMus(k){if(sA){sA.pause();sA=null}if(!k||!SND[k])return;sA=new Audio(SND[k]);sA.loop=(k!=='telepon'&&k!=='ending');sA.volume=0.6;sA.play().catch(()=>{})}
function typeOn(){if(!SND.ketik)return;if(!kA){kA=new Audio(SND.ketik);kA.loop=true;kA.volume=0.5}kA.play().catch(()=>{})}
function typeOff(){if(kA)kA.pause()}
const FAIL_GH_SPD=2.2*1.75;
let sc=[],sI=0,sT='',sP=0,sTm=null,sDn=null;
let sceneA=null;
function sceneStop(){if(sceneA){sceneA.pause();sceneA=null}}
function sceneSnd(s){sceneStop();if(!s.snd)return;try{const a=AU['s:'+s.snd]||(AU['s:'+s.snd]=new Audio(s.snd));a.currentTime=0;a.volume=1;a.play().catch(()=>{});sceneA=a}catch(e){}}
function story(a,d,mk){sc=a;sI=0;sDn=d;sMus(mk);$('st').style.display='flex';sShow()}
function sVis(s){const st=$('st'),v=$('sv');v.innerHTML='';
 if(s.sv&&SCN[s.sv]){v.innerHTML=SCN[s.sv];st.classList.add('v')}else st.classList.remove('v');
 st.dataset.who=s.who||'';st.classList.remove('fx-shake','fx-flash');if(s.fx){void st.offsetWidth;st.classList.add('fx-'+s.fx)}}
function bTxt(a,b){const n=$('sx');n.textContent='';const x=document.createElement('span'),y=document.createElement('span');x.textContent=a;y.textContent=b;y.style.visibility='hidden';n.append(x,y)}
const storyText=(s,f)=>{const k=s&&s.ik?'scene.'+s.ik+'.'+f:'';return k&&I18N.has(k)?T(k):s[f]};
window.storyText=storyText;
function bSet(s){const x=storyText(s,'x'),d=/^[\u201c"]/.test(x),who=s.who||s.t||(d?'LUKY':''),st=$('st'),wk=String(who).replace(/\s+/g,'');
 st.dataset.k=d?'d':'n';st.dataset.side=(d&&who==='GURU')?'r':'l';
 $('stt').textContent=d?(I18N.has('scene.speaker.'+wk)?T('scene.speaker.'+wk):who.charAt(0)+who.slice(1).toLowerCase()):'';$('se').textContent=d?(s.e||''):'';
 sT=d?x.replace(/^[\u201c"]|[\u201d"]$/g,''):x;
 const w=$('bw');w.classList.remove('in');void w.offsetWidth;w.classList.add('in')}
function sShow(){const s=sc[sI];sceneSnd(s);sVis(s);$('st').style.background='radial-gradient(circle at 50% 35%,'+s.bg[0]+','+s.bg[1]+' 75%)';bSet(s);sP=0;bTxt('',sT);$('sn').style.opacity=0;$('so').style.display='none';clearInterval(sTm);typeOn();sTm=setInterval(()=>{sP+=2;sFin()},28)}
function sFin(full){if(full)sP=sT.length;bTxt(sT.slice(0,sP),sT.slice(sP));if(sP>=sT.length){clearInterval(sTm);typeOff();if(sc[sI].ok)$('so').style.display='inline-block';else $('sn').style.opacity=.7}}
function storyRefresh(){if($('st').style.display!=='flex'||!sc[sI])return;const r=sT.length?sP/sT.length:1,done=sP>=sT.length;bSet(sc[sI]);sP=done?sT.length:Math.min(sT.length,Math.round(r*sT.length));bTxt(sT.slice(0,sP),sT.slice(sP));if(done){clearInterval(sTm);typeOff();if(sc[sI].ok)$('so').style.display='inline-block';else $('sn').style.opacity=.7}}
function nextS(){if(sP<sT.length){sFin(true);return}if(sc[sI].ok)return;sI++;if(sI>=sc.length)endS();else sShow()}
function endS(){clearInterval(sTm);typeOff();sMus(null);sceneStop();$('st').style.display='none';if(sDn)sDn()}
$('so').onclick=e=>{e.stopPropagation();endS()};$('st').onclick=nextS;$('sk').onclick=e=>{e.stopPropagation();endS()};
addEventListener('keydown',e=>{if($('st').style.display==='flex'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();nextS()}});
function startGame(){if(window.MLAB_BLOCKED)return;if(window.RK)RK.begin();started=true;papers.forEach(p=>{p.visible=true});hudEl.style.display='block';playMalam();
 if(!au){au=1;audio();for(const n in SND)if(SND[n]&&n!=='menu'&&n!=='malam'&&n!=='cerita'&&n!=='ketik'&&n!=='telepon'&&n!=='ending'){const a=AU[n]=new Audio(SND[n]);a.muted=true;a.play().then(()=>{a.pause();a.muted=false}).catch(()=>{a.muted=false})}}
 R.domElement.requestPointerLock()}
function failSeq(){if(fl2||over)return;locked=true;failWrong=true;gReset();ghStop();gPick();bannerT('notif.maxWrong',null,1500);fl2={t:0,y0:yaw,p0:pitch,g:0};failGhost()}
function failGhost(){const fy=fl2.y0+Math.PI,P=C.position;GH.position.set(P.x-Math.sin(fy)*1.9,0,P.z-Math.cos(fy)*1.9);GH.rotation.y=Math.atan2(P.x-GH.position.x,P.z-GH.position.z);GH.scale.setScalar(1);ghOp(1);ghUpd(1)}
function mpFailSeq(){if(fl2||over||ended)return;locked=true;bannerT('notif.maxWrong',null,1500);fl2={t:0,y0:yaw,p0:pitch,g:0,mp:true,k:C.position.z<=1.4?1:0}}
function guideRender(){const gb=$('gd').querySelector('.gb');if(!gb)return;const g=guideSt;gb.innerHTML=g.m==='mp'?T('guide.mp',{mode:diffName(g.d).toUpperCase(),subject:mapelName(g.s),players:g.n,total:g.total,delay:g.delay,act:g.act,waves:Math.ceil(g.total/PER),fail:g.fail}):T('guide.sp',{total:TOTAL,fail:FAIL_AT})}
function showGuide(){$('gd').style.display='flex'}
$('gs').onclick=()=>{$('gd').style.display='none';$('mpk').style.display='flex'};
for(const k in MAPEL){const b=document.createElement('button');b.setAttribute('data-i18n','subject.'+k);b.textContent=mapelName(k);b.onclick=()=>{setMapel(k);applyDiff(curD);$('mpk').style.display='none';startGame()};$('mpkc').appendChild(b)}
function stopPlay(keepG){started=false;stopMalam();ghStop();if(document.pointerLockElement)document.exitPointerLock();[pr,pn,bn,hudEl,$('hd'),$('ex')].forEach(e=>e.style.display='none');if(!keepG)gReset()}
function setObj(k){hudMode='o';objK=k;hudEl.textContent=T('hud.objective',{text:T(k)})}
function callScene(){if(phase||over)return;phase=1;stopPlay();story(CALL,resumeKey,'telepon')}
function resumeKey(){started=true;hudEl.style.display='block';playMalam();spawnKey();setObj('obj.takeKey');bannerT('notif.keyPhase',null,6000);R.domElement.requestPointerLock()}
function spawnKey(kx=-0.62,ky=0.83,kz=-13.3){const g=new THREE.Group();
 MLChars.keyVisual(g);
 const l=new THREE.PointLight(0xffd24a,0.8,3);l.position.y=0.15;g.add(l);
 g.position.set(kx,ky,kz);S.add(g);keyObj=g}
function takeKey(){if(MP){mpSend({t:'kt'});return}S.remove(keyObj);keyObj=null;hasKey=true;nearKey=false;play('kunci');setObj('obj.openDoor');bannerT('notif.keyObtained',null,5000)}
function doorUse(i){
 if(MP&&i===0){mpDoor();return}
 if(i===0&&hasKey){openDoor();return}
 if(i===0)bannerT(phase?'notif.doorLockedKey':'notif.doorLockedAnswer',{found,total:TOTAL},2500);
 else bannerT('notif.otherDoorLocked',null,2000)}
let doorA=null;
function animDoor(){play('pintuBuka');const[pa,pb]=exitDoors[0];
 try{if(window.MLCut&&MLCut.blackPanel&&MLCut.groups&&MLCut.groups.panel&&MLCut.groups.panel.state==='model'){
  const pg=new THREE.Group();pg.name='panel_gelap_pintu_keluar';pg.position.z=-2*EZ;MLCut.blackPanel(pg);
  if(pg.children.length)S.add(pg)}}
 catch(e){console.warn('[MIDNIGHT LAB][game] panel hitam dari model gagal:',e&&e.message)}
 doorA={pa,pb,t:0}}
function openDoor(){if(ended)return;if(window.RK)RK.stopT();ended=true;locked=true;if(window.MLCut&&MLCut.beginEnding)MLCut.beginEnding();animDoor();bannerT('notif.doorOpens',null,2500);
 setTimeout(()=>{const fo=$('fo');fo.style.display='block';requestAnimationFrame(()=>requestAnimationFrame(()=>{fo.style.opacity=1}))},1600);
 setTimeout(()=>{stopPlay();const fin=()=>{const et=window.RK?RK.endType():'normal';story(et==='jelek'?END_JELEK:END,()=>{if(window.RK)RK.winEnd(et);else{location.hash='menu';location.reload()}},et==='jelek'?null:'ending')};story(MONO,fin,null);const fo=$('fo');fo.style.display='none';fo.style.opacity=0},3300)}
const LOAD_MSG=['load.lights','load.computers','load.sheets','load.doors','load.ghosts'];
const loadTxt=p=>T(LOAD_MSG[Math.min(LOAD_MSG.length-1,p*LOAD_MSG.length|0)])+' '+(p*100|0)+'%';
function runBar(ms,onP,done){const t0=performance.now();(function tk(){const p=Math.min(1,(performance.now()-t0)/ms);onP(p);if(p<1)requestAnimationFrame(tk);else Promise.all([window.MLLab?MLLab.whenSettled():0,window.MLChars?MLChars.whenSettled():0,window.MLCut?MLCut.whenSettled():0]).then(done)})()}
$('pdb').onclick=()=>{ov.style.display='none';$('pd').style.display='flex'};$('pdx').onclick=()=>{$('pd').style.display='none';ov.style.display='flex'};
$('go').onclick=()=>{ov.style.display='none';$('sm').style.display='flex'};
$('sg').onclick=()=>{$('sm').style.display='none';$('md').style.display='flex'};$('sb').onclick=()=>{$('sm').style.display='none';ov.style.display='flex'};
$('mb').onclick=()=>{$('md').style.display='none';$('sm').style.display='flex'};
function renderDiffBtns(){const mc=$('mc');mc.textContent='';for(const d in DIFF){const c=DIFF[d],b=document.createElement('button');b.style.setProperty('--c',c.col);
 b.innerHTML='<b>'+diffName(d).toUpperCase()+'</b><span>'+T('diff.desc',{total:c.total,limit:Math.ceil(c.total*c.fp),waves:Math.ceil(c.total/PER),delay:c.delay,act:c.act,speed:c.lv*10})+'</span>';
 b.onclick=()=>pickMode(d);mc.appendChild(b)}}
renderDiffBtns();
function pickMode(d){applyDiff(d);$('md').style.display='none';stopBGM();const bl=$('bl');bl.style.display='flex';
 runBar(10000,p=>{$('lf2').style.width=p*100+'%';$('lp2').textContent=loadTxt(p)},()=>{bl.style.display='none';story(OPEN,showGuide,'cerita')})}
document.addEventListener('pointerlockchange',()=>{if(!MP&&!document.pointerLockElement&&started&&!over&&!ended){started=false;stopMalam();ghStop();$('ps').style.display='flex'}});
$('rs').onclick=()=>{$('ps').style.display='none';if(!MP){started=true;playMalam()}R.domElement.requestPointerLock()};
$('pst').onclick=()=>{if(window.openSettings)openSettings()};
$('pex').onclick=()=>{if(MP&&window.mpBackMenu){window.mpBackMenu();return}try{sessionStorage.removeItem('mlab_sess');sessionStorage.removeItem('mlab_rm')}catch(e){}location.hash='menu';location.reload()};
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()});
const clock=new THREE.Clock();
const MC=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.05,60);MC.rotation.order='YXZ';
const mLight=new THREE.PointLight(0xffe2b0,0,20);mLight.position.set(0,H-0.5,7);S.add(mLight);
const mbEls=['sm','md','pd','ab'].map($);let mBlank=0;let mbOn=false,mbSk=0;
function menuCtx(){return !started&&!over&&!MP&&!fl2&&(ov.style.display!=='none'||mbEls.some(e=>e.style.display==='flex'))}
function menuBg(){return menuCtx()&&!(typeof CFG!=='undefined'&&CFG.menu3d===false)}
function mbSize(){MC.aspect=innerWidth/innerHeight;MC.fov=MC.aspect<1?85:70;MC.updateProjectionMatrix()}mbSize();addEventListener('resize',mbSize);
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;
if(!MP&&started&&!over&&!fl2){tm+=dt;GS.onApp=()=>{if(reading&&!reading.userData.lock)closePaper();ghBanner(GS.gid)};
 const h=gTick(dt,[{id:0,x:C.position.x,z:C.position.z,h:hid}]);for(let k=0;k<2;k++){const gg=GRM[k];if(gg.op>0.01)ghUpd(1-Math.hypot(gg.x-C.position.x,gg.z-C.position.z)/14,k);else ghStopK(k)}if(h.length&&!hid&&!ended)caught(h.ks[0])}
if(fl2&&!over){fl2.t+=dt;
 if(fl2.t<1.5){}
 else if(fl2.t<2.3){const k2=(fl2.t-1.5)/0.8,e2=k2*k2*(3-2*k2);yaw=fl2.y0+Math.PI*e2;pitch=fl2.p0*(1-e2)}
 else if(fl2.mp){yaw=fl2.y0+Math.PI;pitch=0;if(fl2.t>15){fl2=null;locked=false;failSent=false}}
 else{yaw=fl2.y0+Math.PI;pitch=0;fl2=null;caught()}}
if(scT>=0){scT+=dt;
 if(scT<3){const a=0.05+scT*0.02;C.position.set(scBase.x+(Math.random()-.5)*a*2,scBase.y+(Math.random()-.5)*a,scBase.z+(Math.random()-.5)*a*2);GM[JK].GH.scale.setScalar(1+Math.random()*0.12)}
 else if(scT<8){if(!scG){scG=1;stopSnd('jumpscare');play('glitch')}GM[JK].GH.scale.setScalar(1);C.position.copy(scBase);if(Math.random()<0.6){const cs=R.domElement.style;cs.transform='translate('+((Math.random()-.5)*40)+'px,'+((Math.random()-.5)*10)+'px) scale('+(1+Math.random()*.08)+')';cs.filter='hue-rotate('+(Math.random()*360|0)+'deg) saturate('+(1+Math.random()*3)+') contrast('+(1+Math.random())+')';const a=Math.random()*90|0,b=Math.random()*90|0;fxEl.style.display='block';fxEl.style.background='linear-gradient(transparent '+a+'%,rgba(255,0,0,.4) '+a+'%,rgba(255,0,0,.4) '+(a+6)+'%,transparent '+(a+6)+'%),linear-gradient(transparent '+b+'%,rgba(0,255,255,.35) '+b+'%,rgba(0,255,255,.35) '+(b+4)+'%,transparent '+(b+4)+'%)'}}
 else if(scT<90){scT=100;if(MP){R.domElement.style.transform=R.domElement.style.filter='';fxEl.style.display='none';stopSnd('glitch');mpAfterScare();}else{stopSnd('glitch');R.domElement.style.transform=R.domElement.style.filter='';fxEl.style.display='none';C.position.copy(scBase);if(window.RK)RK.failEnd(cgid,failWrong);else{
  ov.innerHTML=(failWrong?'<h1>'+T('result.failed')+'</h1><div>'+T('result.failedMsg')+'<br>'+T('result.startOver'):'<h1>'+T('result.taken')+'</h1><div>'+T('result.tookYou',{ghost:GHN[cgid]})+'<br>'+T('result.startOver'))+'<br>'+T('result.correctAnswers',{found,total:TOTAL})+'</div><button onclick="location.hash=\'menu\';location.reload()">'+T('result.restart')+'</button>';
  ov.style.display='flex'}}}}
walkN=0;
if(started&&!reading&&!hid&&!locked){const fx=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),sx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);
 const sp=(isRun()?4:2.2)*dt,p=C.position,ox=p.x,oz=p.z;walkN=(fx||sx)?(fx<0?-1:1):0;
 p.x+=(-Math.sin(yaw)*fx+Math.cos(yaw)*sx)*sp;p.z+=(-Math.cos(yaw)*fx-Math.sin(yaw)*sx)*sp;
 const mx=Math.abs(p.z)>12.4?5.0:3.7;p.x=Math.max(-mx,Math.min(mx,p.x));p.z=Math.max(-14.7,Math.min(14.7,p.z));
 if(blk(p.x,p.z)){if(!blk(p.x,oz))p.z=oz;else if(!blk(ox,p.z))p.x=ox;else{p.x=ox;p.z=oz}}
 if(fx||sx){stT+=dt;if(stT>(isRun()?0.32:0.5)){stT=0;play('langkah',0.7)}}else stT=0.3;
 p.y=1.6+((fx||sx)?Math.sin(t*9)*0.02:0)}
if(window.RK)RK.frame(dt);
C.rotation.y=yaw;C.rotation.x=pitch;
HS.visible=hid&&!hLeave;
for(const c of cabs){if(c.a!==c.tgt){const d=c.tgt-c.a,st=dt*3;c.a=Math.abs(d)<=st?c.tgt:c.a+Math.sign(d)*st;const e=c.a*c.a*(3-2*c.a)*1.9;c.hs.forEach(h=>h.g.rotation.y=h.side*c.f*e)}
 const op=(hid&&hidCab===c&&c.a<0.05)?0.15:1;if(c.mat.opacity!==op){c.mat.opacity=op;c.mat.transparent=op<1;c.mat.needsUpdate=true;c.hnd.forEach(h=>h.visible=op===1)}}
if(doorA){doorA.t+=dt;const t=doorA.t;let a=0;if(t<0.45)a=Math.abs(Math.sin(t*45))*0.03*Math.min(1,t*6);else{const k=Math.min(1,(t-0.45)/1.3);a=k*k*(3-2*k)*1.75}
 doorA.pa.rotation.y=a;doorA.pb.rotation.y=-a}
ls.forEach(l=>{l.intensity+=((Math.random()<0.03?0.02:0.4)-l.intensity)*0.4});
if(keyObj)keyObj.rotation.y+=dt*1.5;bodyUpd(dt);checkPaper();if(MP&&window.mpTick)mpTick(dt,t);
const mb=menuBg();if(mb!==mbOn){mbOn=mb;ov.classList.toggle('mb',mb);document.body.classList.toggle('mbg',mb);mLight.intensity=mb?0.35:0}
if(mb){mbSk^=1;if(mbSk)return;
 const mt=clock.elapsedTime;MC.position.set(4.5+Math.sin(mt*.21)*.08,1.62+Math.sin(mt*.33)*.02,1.95+Math.sin(mt*.17)*.06);MC.rotation.y=2.6+Math.sin(mt*.15)*.045;MC.rotation.x=-0.03;mBlank=0;R.render(S,MC)}
else if(menuCtx()){if(!mBlank){R.clear();mBlank=1}}
else{mBlank=0;R.render(S,C)}}
I18N.onChange(()=>{storyRefresh();hudRefresh();if(bnRef&&bn.style.display==='block')bn.innerHTML=T(bnRef.k,escP(bnRef.p));guideRender();renderDiffBtns();qRefresh()});
const LOAD_AWAL_DETIK=5;
(function(){const ld=$('ld'),dc=$('dc');
 if(location.hash==='#menu'||(()=>{try{return sessionStorage.getItem('mlab_sess')||sessionStorage.getItem('mlab_rm')}catch(e){return 0}})()){history.replaceState(null,'',location.pathname+location.search);ld.style.display='none';setTimeout(playBGM,300);return}
 function disc(){
  dc.classList.remove('show','fade');dc.style.display='flex';ld.style.display='none';
  setTimeout(()=>dc.classList.add('show'),700);
  let done=0;const ok=$('dok');
  const close=()=>{if(done||!dc.classList.contains('show'))return;done=1;document.removeEventListener('keydown',onKey);
   dc.classList.remove('show');
   setTimeout(()=>{playBGM();dc.classList.add('fade');setTimeout(()=>{dc.style.display='none';dc.classList.remove('fade')},1300)},1300)};
  const onKey=e=>{if(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space'){e.preventDefault();close()}};
  ok.onclick=close;document.addEventListener('keydown',onKey)}
 runBar(LOAD_AWAL_DETIK*1000,p=>{$('lf').style.width=p*100+'%';$('lp').textContent=(p*100|0)+'%'},()=>{disc()})})();
loop();
