(function(){
'use strict';
if(typeof THREE==='undefined'||typeof sVis!=='function'||typeof endS!=='function'||typeof S==='undefined'||typeof R==='undefined'||typeof C==='undefined'||typeof exitDoors==='undefined'||typeof ls==='undefined')return;
const origVis=sVis,origEnd=endS,$$=id=>document.getElementById(id);
const PI=Math.PI,V3=THREE.Vector3;
const CUT={on:false,scene:null};
const CC=new THREE.PerspectiveCamera(50,16/9,.05,60);
let stage=null,stageName='',actors={},curShotName='',curSh=null,curSc=null,camRate=10,camF=50,shake=0,snapCam=true,T=0,shotT=0,last=0,worldOn=false,SAVE=null;
const camP=new V3(),camL=new V3(),tP=new V3(),tL=new V3();
const lerpAng=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function mkRig(){
 const root=new THREE.Group();root.rotation.order='YXZ';const rig={root};
 const part=(par,y)=>{const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)),new THREE.MeshBasicMaterial());m.position.y=y;m.visible=false;par.add(m);return m};
 const torso=part(root,1.05);
 const limb=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);part(p,-.35);root.add(p);return p};
 rig.armL=limb(-.345,1.4);rig.armR=limb(.345,1.4);
 rig.legL=limb(-.115,.7);rig.legR=limb(.115,.7);
 const hp=new THREE.Group();hp.position.y=1.4;root.add(hp);
 const h=part(hp,.23);
 rig.parts={torso:torso,armL:rig.armL.children[0],armR:rig.armR.children[0],legL:rig.legL.children[0],legR:rig.legR.children[0],head:h};
 rig.head=hp;rig.headMesh=h;rig.setExpr=function(){};
 const ph=new THREE.Group();ph.position.set(.26,.22,-.02);
 if(window.MLCut)MLCut.phone(ph);
 ph.visible=false;hp.add(ph);rig.phone=ph;
 return rig}
function rigModel(id,spec){const r=mkRig();r.kind=id;if(window.MLCut)MLCut.dress(r,id,spec);return r}
const rigLuky=()=>rigModel('luky'),rigGuru=()=>rigModel('guru'),rigGhost=id=>rigModel(id);
const ghostOp=(r,o)=>{if(r&&r.mats)r.mats.forEach(m=>{m.opacity=o})};
const KEYS=['hx','hy','hz','alx','alz','arx','arz','llx','lrx','lean','by','sx','ars','kl','kr','el','er'];
const ANIM={
 diam:t=>({by:Math.sin(t*1.5)*.005,hx:Math.sin(t*1.1)*.02,alz:-.05,arz:.05}),
 tunduk:t=>({hx:-.6,lean:.1,alz:-.04,arz:.04,by:Math.sin(t*1.3)*.004}),
 takut:t=>({hx:.1,lean:-.1,alx:.9,arx:.9,alz:-.25,arz:.25,sx:Math.sin(t*40)*.012,hy:Math.sin(t*3)*.15}),
 kaget:t=>({hx:.3,lean:-.2,alx:.5,arx:.5,alz:-.9,arz:.9,sx:Math.sin(t*55)*.01,by:Math.max(0,.12-t*.3)}),
 marah:t=>({hx:Math.sin(t*13)*.05,hy:Math.sin(t*8)*.14,lean:.17,arx:1.15+Math.sin(t*12)*.14,arz:.3,alx:.35,alz:-.4,by:Math.abs(Math.sin(t*6.5))*.02}),
 tunjuk:t=>({hx:.05,lean:.1,arx:1.57+Math.sin(t*3)*.04,alx:.3,alz:-.2,by:Math.sin(t*2)*.004}),
 bicara:t=>({hx:Math.sin(t*5)*.05,hy:Math.sin(t*3.1)*.12,arx:.5+Math.sin(t*5.5)*.28,arz:.18,alx:.35+Math.sin(t*4.7+1)*.2,alz:-.15}),
 jalan:t=>{const s=Math.sin(t*5);return{llx:-s*.55,lrx:s*.55,alx:s*.45,arx:-s*.45}},
 dorong:t=>{const j=Math.max(0,Math.sin(t*4.5)),jj=j*j*j;return{alx:1.45,arx:1.45,alz:-.08,arz:.08,lean:-.14*jj,sx:Math.sin(t*70)*.008*jj,hx:-.12}},
 melayang:t=>({by:.08+Math.sin(t*1.8)*.05,alx:.18+Math.sin(t*1.4)*.05,arx:.18+Math.sin(t*1.4+1)*.05,hy:Math.sin(t*.7)*.12,hx:-.1+Math.sin(t*.9)*.04}),
 telp:t=>({arx:2.85,arz:-.14,ars:-.57,alx:.04,alz:-.05,hz:-.08,hy:-.12,hx:.02+Math.sin(t*.9)*.02,by:Math.sin(t*1.4)*.004}),
 dudukTelp:t=>({by:-.25,llx:1.45,lrx:1.45,arx:2.85,arz:-.14,ars:-.57,alx:.95,alz:-.1,hz:-.08,hy:.1+Math.sin(t*.8)*.05,hx:.02+Math.sin(t*.9)*.02})
};
const EXPR={marah:'marah',tunjuk:'marah',takut:'takut',kaget:'takut'};
function addActor(name,rig,x,z,look){const a={name:name,rig:rig,x:x,z:z,yaw:0,anim:'diam',t0:T,path:[],cur:{},expr:'normal',speed:1.4,vis:true,lookAt:look||null,speaker:false,fresh:true};rig.root.visible=true;actors[name]=a;return a}
function lookVec(a){const L=a.lookAt;if(!L)return null;if(typeof L==='string'){const b=actors[L];return b?[b.x,b.z]:null}return L}
const BZ=.26,BSTEP=.026;let BEND_OFF=false;
function bSlice(tris,c){
 const out=[],E=1e-7,mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
 for(const t of tris){
  const d=[t[0][1]-c,t[1][1]-c,t[2][1]-c];
  if(!(d.some(x=>x<-E)&&d.some(x=>x>E))){out.push(t);continue}
  const P=[],Q=[];
  for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],da=d[i],db=d[(i+1)%3];
   if(da<=E)P.push(a);if(da>=-E)Q.push(a);
   if((da<-E&&db>E)||(da>E&&db<-E)){const v=mix(a,b,da/(da-db));P.push(v);Q.push(v)}}
  for(const L of [P,Q])for(let i=1;i<L.length-1;i++)out.push([L[0],L[i],L[i+1]])}
 return out}
function bBuild(m){
 let g=m.geometry;if(!g||!g.attributes||!g.attributes.position)return null;
 if(g.index)g=g.toNonIndexed();
 const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,n=pa.count;
 let y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const y=pa.getY(i);if(y<y0)y0=y;if(y>y1)y1=y}
 if(!(y1-y0>.3))return null;
 const jy=(y0+y1)/2;let tris=[];
 for(let i=0;i<n;i+=3){const t=[];for(let k=0;k<3;k++){const j=i+k;
  t.push([pa.getX(j),pa.getY(j),pa.getZ(j),na?na.getX(j):0,na?na.getY(j):0,na?na.getZ(j):0,ua?ua.getX(j):0,ua?ua.getY(j):0])}tris.push(t)}
 const N=Math.round(BZ/BSTEP);for(let k=-N;k<=N;k++)tris=bSlice(tris,jy+k*BSTEP);
 const cnt=tris.length*3,bp=new Float32Array(cnt*3),bn=new Float32Array(cnt*3),bu=new Float32Array(cnt*2),w=new Float32Array(cnt);
 let o=0;for(const t of tris)for(const v of t){bp[o*3]=v[0];bp[o*3+1]=v[1];bp[o*3+2]=v[2];bn[o*3]=v[3];bn[o*3+1]=v[4];bn[o*3+2]=v[5];bu[o*2]=v[6];bu[o*2+1]=v[7];
  {const u=Math.min(1,Math.max(0,(jy-v[1])/(2*BZ)+.5));w[o]=u*u*(3-2*u)}o++}
 const ng=new THREE.BufferGeometry();
 ng.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bp),3));
 if(na)ng.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(bn),3));
 if(ua)ng.setAttribute('uv',new THREE.BufferAttribute(bu,2));
 ng.computeBoundingSphere();
 m.geometry=ng;m.userData.bendGeo=ng;m.userData.bend={bp:bp,bn:bn,w:w,jy:jy,ang:0,hasN:!!na};
 return m.userData.bend}
function bendPart(m,ang){
 if(!m||!m.isMesh)return;
 let e=m.userData.bend;if(e&&m.userData.bendGeo!==m.geometry)e=null;
 if(Math.abs(ang)<.02)ang=0;
 if(!e){if(ang===0)return;e=bBuild(m);if(!e)return}
 if(Math.abs(e.ang-ang)<1e-4)return;
 e.ang=ang;
 const g=m.geometry,P=g.attributes.position.array,N=e.hasN?g.attributes.normal.array:null,bp=e.bp,bn=e.bn,w=e.w,n=w.length,jy=e.jy;
 if(ang===0){P.set(bp);if(N)N.set(bn)}
 else for(let i=0;i<n;i++){
  const i3=i*3,th=ang*w[i];
  if(th===0){P[i3]=bp[i3];P[i3+1]=bp[i3+1];P[i3+2]=bp[i3+2];if(N){N[i3]=bn[i3];N[i3+1]=bn[i3+1];N[i3+2]=bn[i3+2]}continue}
  const c=Math.cos(th),s=Math.sin(th),y=bp[i3+1]-jy,z=bp[i3+2];
  P[i3]=bp[i3];P[i3+1]=jy+y*c-z*s;P[i3+2]=y*s+z*c;
  if(N){const ny=bn[i3+1],nz=bn[i3+2];N[i3]=bn[i3];N[i3+1]=ny*c-nz*s;N[i3+2]=ny*s+nz*c}}
 g.attributes.position.needsUpdate=true;if(N)g.attributes.normal.needsUpdate=true;g.computeBoundingSphere()}
function bendRig(r,c){
 if(BEND_OFF||!r||!r.parts)return;
 try{const P=r.parts;bendPart(P.legL,c.kl||0);bendPart(P.legR,c.kr||0);bendPart(P.armL,c.el||0);bendPart(P.armR,c.er||0)}
 catch(err){BEND_OFF=true;console.warn('[cutscene] lengkung sendi dimatikan:',err&&err.message)}}
function snapYaw(a){const L=lookVec(a);if(L)a.yaw=Math.atan2(-(L[0]-a.x),-(L[1]-a.z))}
function updActor(a,dt,talking){
 let mv=false;
 if(a.path.length){const p=a.path[0],dx=p[0]-a.x,dz=p[1]-a.z,d=Math.hypot(dx,dz);
  if(d<.06)a.path.shift();
  else{const s=Math.min(d,a.speed*dt);a.x+=dx/d*s;a.z+=dz/d*s;a.wt=(a.wt||0)+s/2.2;mv=true;a.yaw=lerpAng(a.yaw,Math.atan2(-dx,-dz),Math.min(1,dt*9))}}
 if(!mv){const L=lookVec(a);if(L)a.yaw=lerpAng(a.yaw,Math.atan2(-(L[0]-a.x),-(L[1]-a.z)),Math.min(1,dt*4))}
 const fn=mv?((a.anim==='lari'&&ANIM.lari)||ANIM.jalan):(ANIM[a.anim]||ANIM.diam),tp=fn(mv?a.wt:T-a.t0);
 if(talking&&a.speaker){tp.hx=(tp.hx||0)+Math.sin(T*19)*.05;tp.by=(tp.by||0)+Math.abs(Math.sin(T*9))*.01}
 for(let i=0;i<KEYS.length;i++){const k=KEYS[i],c=a.cur[k]||0;a.cur[k]=c+((tp[k]||0)-c)*Math.min(1,dt*(k==='sx'?40:9))}
 const c=a.cur,r=a.rig;
 r.head.rotation.set(c.hx,c.hy,c.hz);r.armL.rotation.set(c.alx,0,c.alz);r.armR.rotation.set(c.arx,0,c.arz);r.armR.scale.y=1+c.ars;
 r.legL.rotation.x=c.llx;r.legR.rotation.x=c.lrx;bendRig(r,c);
 r.root.position.set(a.x+c.sx,c.by,a.z);r.root.rotation.set(-c.lean,a.yaw,0);r.root.visible=a.vis}
const AMB=S.children.find(o=>o.isAmbientLight)||null;
const CL1=new THREE.PointLight(0xffffff,0,10),CL2=new THREE.PointLight(0xffffff,0,8);
S.add(CL1);S.add(CL2);
if(window.MLCut)MLCut.init({});
const RIG={W:rigLuky(),G:rigGuru(),K:rigGhost('trish'),O:rigGhost('onni'),GO:rigGuru()};
RIG.WS=window.MLCut&&MLCut.poseRig?MLCut.poseRig('luky_chair','lukyKursi'):null;
[RIG.W,RIG.G,RIG.K,RIG.O,RIG.WS].filter(Boolean).forEach(r=>{r.root.visible=false;r.root.userData.cutRoot=true;S.add(r.root)});
const BLACK=(()=>{const g=new THREE.Group();g.visible=false;g.userData.cutRoot=true;S.add(g);if(window.MLCut)MLCut.blackPanel(g);return g})();
function setDoor(a){const d=exitDoors[1];if(!d)return;d[0].rotation.y=a;d[1].rotation.y=-a}
function worldEnter(){
 CUT.scene=S;worldOn=true;
 SAVE={ac:AMB?AMB.color.getHex():0,ai:AMB?AMB.intensity:0,gh:GH.visible,gh2:GH2.visible};
 GH.visible=false;GH2.visible=false}
function worldLeave(){
 if(!worldOn)return;worldOn=false;
 if(AMB&&SAVE){AMB.color.setHex(SAVE.ac);AMB.intensity=SAVE.ai}
 if(SAVE){GH.visible=SAVE.gh;GH2.visible=SAVE.gh2}
 CL1.intensity=0;CL2.intensity=0;BLACK.visible=false;setDoor(0);
 ghostOp(RIG.K,0);ghostOp(RIG.O,0);SAVE=null}
const RC=new THREE.Raycaster();
function occluders(){const L=[];S.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m||Array.isArray(m)||m.transparent)return;
 for(let p=o;p;p=p.parent){if(!p.visible||(p.userData&&p.userData.cutRoot))return}L.push(o)});return L}
function pickCam(tx,ty,tz,cands,f){
 const occ=occluders(),o=new V3(tx,ty,tz);let best=null,bestD=-1;
 for(const c of cands){const p=new V3(c[0],c[1],c[2]),d=p.clone().sub(o),len=d.length();d.normalize();RC.set(o,d);RC.far=len+.2;
  const h=RC.intersectObjects(occ,false),free=h.length?h[0].distance:len+.2;
  if(free>=len+.15)return{p:[p.x,p.y,p.z],l:[tx,ty,tz],f:f};
  if(free>bestD){bestD=free;best=d.clone().multiplyScalar(Math.max(.5,free-.2)).add(o)}}
 return{p:[best.x,best.y,best.z],l:[tx,ty,tz],f:f}}
function freeDist(x,z,dx,dz,max,skip){const occ=occluders(),d=new V3(dx,0,dz).normalize();skip=skip||0;let m=max;
 for(const y of[1.1,1.6]){RC.set(new V3(x+d.x*skip,y,z+d.z*skip),d);RC.far=max;const h=RC.intersectObjects(occ,false);if(h.length)m=Math.min(m,skip+h[0].distance-.5)}
 return Math.max(0,m)}
function relCands(a,list){const s=Math.sin(a.yaw),c=Math.cos(a.yaw);return list.map(q=>[a.x+q[0]*c-q[2]*s,1.6+q[1],a.z-q[0]*s-q[2]*c])}
function stHukuman(){
 worldEnter();
 if(AMB){AMB.color.setHex(0x5a2a2a);AMB.intensity=.9}
 CL1.color.setHex(0xff8a5c);CL1.distance=9;CL1.intensity=1.5;CL1.position.set(0,2.9,12);
 CL2.color.setHex(0x6a86ff);CL2.distance=8;CL2.intensity=.5;CL2.position.set(-3.4,2.4,11);
 addActor('LUKY',RIG.W,-1.2,12.4,'GURU');addActor('GURU',RIG.G,1.2,12.4,'LUKY');
 let dr=0,wasOpen=false,doorSnd=false,doorT0=0;
 return{
  shots:{
   tegang:{p:[.1,1.5,10.25],l:[0,1.25,12.6],f:54,d:[0,.03,.5]},
   guru:{p:[-2.2,1.6,11.7],l:[1.2,1.62,12.4],f:34,d:[.2,0,0]},
   luky:{p:[-.1,1.6,11.55],l:[-1.2,1.62,12.4],f:34,d:[-.1,0,.05]},
   pintu:{p:[1.5,1.4,10.4],l:[-4.2,1.2,12.9],f:48,d:[.2,0,0]}},
  tick:function(t,dt){
   ls.forEach(l=>{l.intensity=.25});
   const sw=Math.sin(t*1.25)*.45;CL1.position.x=sw;CL1.intensity=1.45+Math.sin(t*31)*.05;
   const g=actors.GURU;let tgt=0;
   if(!doorSnd&&g.x<-4.4&&g.x>-5.75){doorSnd=true;doorT0=t;playDoor()}
   if(doorSnd&&t-doorT0<.8)tgt=1.4;
   if(g.x<-5.75)g.vis=false;
   const sp=tgt===0?9:2;dr+=Math.sign(tgt-dr)*Math.min(Math.abs(tgt-dr),sp*dt);setDoor(dr);BLACK.visible=dr>.05;
   if(dr>.5)wasOpen=true;
   if(wasOpen&&dr<.03&&tgt===0){shake=.6;wasOpen=false}},
  onScene:function(){}}}
function stLab(){
 worldEnter();
 if(AMB){AMB.color.setHex(0x1a2a3a);AMB.intensity=.5}
 CL1.color.setHex(0xbcd0ff);CL1.distance=6;CL1.intensity=.4;CL1.position.set(-3,2.7,12);
 CL2.color.setHex(0xff2020);CL2.distance=6;CL2.intensity=0;
 addActor('LUKY',RIG.W,-4.7,13,[-9,13]);
 const gh=[addActor('TRISH',RIG.K,-2.75,8.8,[-2.75,30]),addActor('ONNI',RIG.O,-2.75,8.8,[-2.75,30])];
 gh.forEach(g=>{g.vis=false;g.anim='melayang'});
 let gi=-1,kz=8.8,wasOff=false;const fade=[0,0];
 return{
  shots:{
   belakang:{p:[-2.9,1.68,12.15],l:[-5.3,1.35,13],f:50,d:[-.3,0,.15]},
   lorong:{p:[-2.35,1.95,12.75],l:[-2.75,1.3,4],f:54,d:[0,0,-.15]}},
  tick:function(t,dt){
   const p=t%3.2,off=(p>1&&p<1.25)||(p>1.45&&p<1.9)||(p>2.1&&p<2.2),creep=!!(curSc&&curSc.trish==='creep');
   ls.forEach(l=>{l.intensity=off?.01:.45});
   if(AMB)AMB.intensity=off?.12:.5;
   CL1.intensity=off?0:.4;
   const w=actors.LUKY;
   if(w&&w.anim==='dorong'){const j=Math.max(0,Math.sin((t-w.t0)*4.5));setDoor(Math.abs(Math.sin(t*70))*.02*j*j*j)}else setDoor(0);
   if(creep&&off&&!wasOff){gi++;kz=Math.max(5.6,kz-.8)}
   wasOff=off;
   let gl=0;
   gh.forEach((g,i)=>{const on=creep&&off&&gi>=0&&(gi%2)===i;
    fade[i]+=((on?1:0)-fade[i])*Math.min(1,dt*(on?18:22));
    const o=.3*fade[i];ghostOp(RIG[i?'O':'K'],o);g.vis=o>.01;
    g.x=-2.75+(i?.3:-.3);g.z=kz+Math.sin(t*.9+i)*.15;
    if(g.vis)gl=Math.max(gl,fade[i])});
   const gg=gh[gi%2===1?1:0];
   CL2.position.set(gg.x,1.4,gg.z+.7);CL2.intensity=.5*gl},
  onScene:function(s){if(s.trish==='creep'&&!s.keep){kz=8.8;wasOff=false;gi=-1;fade[0]=fade[1]=0}}}}
function stTelepon(){
 worldEnter();
 CL1.color.setHex(0xcfdcff);CL1.distance=4.5;CL1.intensity=.7;CL2.intensity=0;
 const a=addActor('LUKY',RIG.W,C.position.x,C.position.z,null);a.yaw=yaw;
 CL1.position.set(a.x-Math.sin(a.yaw)*.9,2.4,a.z-Math.cos(a.yaw)*.9);
 return{
  shots:{
   wdepan:function(){return pickCam(a.x,1.62,a.z,relCands(a,[[.5,.05,1.2],[-.5,.05,1.2],[.9,.05,.85],[-.9,.05,.85],[1,.1,.35],[-1,.1,.35]]),36)},
   wsamping:function(){return pickCam(a.x,1.6,a.z,relCands(a,[[1.25,.1,.2],[-1.25,.1,.2],[.9,.15,-.9],[-.9,.15,-.9],[0,.2,-1.3]]),40)}},
  tick:function(){},
  onScene:function(){}}}
const OFC=new THREE.Scene();
(function buildOffice(){
 OFC.background=new THREE.Color(0x07060c);
 OFC.add(new THREE.AmbientLight(0x2a2438,.9));
 const lamp=new THREE.PointLight(0xffc27a,1.4,8);lamp.position.set(.55,1.3,-.8);OFC.add(lamp);OFC.userData.lamp=lamp;
 const win=new THREE.PointLight(0x5a7aff,.55,7);win.position.set(-1.6,1.8,-1.9);OFC.add(win);
 const lap=new THREE.PointLight(0x8ab4ff,.35,3);lap.position.set(-.4,1.1,-.95);OFC.add(lap);
 const fill=new THREE.PointLight(0x8a6a5a,.35,6);fill.position.set(0,2.6,1);OFC.add(fill);
 if(window.MLCut)MLCut.office(OFC);
 const gu=RIG.GO;gu.root.userData.cutRoot=true;OFC.add(gu.root);gu.root.visible=false})();
function stKantor(){
 CUT.scene=OFC;
 addActor('GURU',RIG.GO,0,-1.35,[0,9]);
 return{
  shots:{
   meja:{p:[.55,1.5,1.9],l:[0,1.2,-1.1],f:44,d:[-.15,0,-.3]},
   dekat:{p:[.2,1.5,.55],l:[0,1.45,-1.35],f:36,d:[0,0,-.15]}},
  tick:function(t){const l=OFC.userData.lamp;l.intensity=1.4+Math.sin(t*23)*.03},
  onScene:function(){}}}
(window.MLCut?MLCut.whenSettled():Promise.resolve()).then(()=>setTimeout(()=>{try{R.compile(OFC,CC)}catch(e){}},4000));
const STAGES={hukuman:stHukuman,lab:stLab,telepon:stTelepon,kantor:stKantor};
function leaveStage(){
 stopDoor();
 if(stage&&stage.leave)stage.leave();
 [RIG.W,RIG.G,RIG.K,RIG.O,RIG.GO,RIG.WS].filter(Boolean).forEach(r=>{r.root.visible=false;r.phone.visible=false});
 S.children.forEach(o=>{if(o.userData&&o.userData.cutRoot)o.visible=false});
 worldLeave();
 stage=null;stageName='';actors={};curShotName='';curSh=null;curSc=null;CUT.scene=null}
function halt(){CUT.on=false;leaveStage();const st=$$('st');if(st)st.classList.remove('s3')}
function enter(name){
 leaveStage();T=0;stage=STAGES[name]();stageName=name;
 for(const k in actors)snapYaw(actors[k]);
 snapCam=true;shake=0}
function useSeatRig(a){
 const ws=RIG.WS,ok=!!(ws&&ws.source==='model'),sit=a.anim==='tidurDuduk'||a.anim==='tidurDudukRig';
 if(ok&&a.anim==='tidurDuduk'){a.anim='tidurDudukRig'}
 const want=(ok&&sit)?ws:RIG.W;
 if(a.rig!==want){const old=a.rig;if(old.root.parent)old.root.parent.add(want.root);old.root.visible=false;want.root.visible=true;a.rig=want}}
function applyScene(s){
 curSc=s;
 for(const n in actors){const a=actors[n],an=s.anim&&s.anim[n];
  a.speaker=(n===s.who);
  if(an){a.anim=an;a.t0=T}
  if(n==='LUKY')useSeatRig(a);
  if(a.fresh){a.fresh=false;const f0=ANIM[a.anim];if(f0)a.cur=Object.assign({},f0(0))}
  else if(a.anim==='bicara'&&!a.speaker){a.anim='diam';a.t0=T}
  else if(a.speaker&&a.anim==='diam'){a.anim='bicara';a.t0=T}
  const ex=(s.expr&&s.expr[n])||EXPR[a.anim]||'normal';
  if(ex!==a.expr){a.expr=ex;a.rig.setExpr(ex)}
  a.rig.phone.visible=(a.anim==='telp'||a.anim==='dudukTelp');
  a.speed=s.spd||1.4;
  if(s.at&&s.at[n]){a.x=s.at[n][0];a.z=s.at[n][1];a.path=[]}
  if(s.go&&s.go[n]){const g=s.go[n];a.path=(typeof g[0]==='number'?[g]:g).map(q=>q.slice())}
  if(s.look&&s.look[n]!==undefined)a.lookAt=s.look[n]}
 if(s.at)for(const n in s.at)if(actors[n]&&s.look&&s.look[n]!==undefined)snapYaw(actors[n]);
 const nm=s.cam||curShotName;
 if(nm!==curShotName||!curSh){const raw=stage.shots[nm];
  if(raw){curSh=typeof raw==='function'?raw():raw;curShotName=nm;snapCam=!s.pan;shotT=0;camRate=s.pan?2.2:10}}
 if(s.fx==='shake')shake=.55;
 if(stage.onScene)stage.onScene(s)}
function updCam(dt){
 const sh=curSh;if(!sh)return;
 const k=Math.min(shotT,14)/14,d=sh.d||[0,0,0];
 tP.set(sh.p[0]+d[0]*k,sh.p[1]+d[1]*k,sh.p[2]+d[2]*k);tL.set(sh.l[0],sh.l[1],sh.l[2]);
 const r=1-Math.exp(-dt*camRate);
 if(snapCam){camP.copy(tP);camL.copy(tL);camF=sh.f||50;snapCam=false}
 else{camP.lerp(tP,r);camL.lerp(tL,r);camF+=((sh.f||50)-camF)*r}
 shake*=Math.exp(-dt*4);const n=.006+shake*.12;
 CC.position.set(camP.x+Math.sin(T*1.7)*n+(Math.random()-.5)*shake*.1,camP.y+Math.sin(T*2.3)*n*.8,camP.z+Math.sin(T*1.1)*n*.5);
 CC.lookAt(camL);
 const asp=innerWidth/innerHeight;let f=camF;
 if(asp>16/9)f=2*Math.atan(Math.tan(camF*PI/360)*(16/9)/asp)*180/PI;
 else if(asp<1.2)f=Math.min(100,camF*Math.pow(1.2/asp,.75));
 CC.aspect=asp;CC.fov=f;CC.updateProjectionMatrix()}
function frame(){
 const now=performance.now(),dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;
 T+=dt;shotT+=dt;
 const talking=typeof sP==='number'&&typeof sT==='string'&&sP<sT.length;
 if(stage.tick)stage.tick(T,dt);
 for(const n in actors)updActor(actors[n],dt,talking);
 updCam(dt)}
function fail(e){
 console.warn('cutscene3d:',e);halt();
 try{if(typeof sc!=='undefined'&&sc[sI])origVis(sc[sI])}catch(_){}}
const _render=R.render.bind(R);
R.render=function(scn,cam){
 if(CUT.on&&scn===S&&stage&&CUT.scene){
  try{frame();return _render(CUT.scene,CC)}catch(e){fail(e)}
 }
 return _render(scn,cam)};
function show(s){
 if(stageName!==s.stage)enter(s.stage);
 const st=$$('st');st.classList.add('v','s3');
 if(!CUT.on){CUT.on=true;last=performance.now()}
 applyScene(s)}
let doorA=null;
function sfxTry(f,fb){try{const a=new Audio(f||fb);a.onerror=()=>{if(fb&&a.src.indexOf(fb)<0){try{const b=new Audio(fb);b.play().catch(()=>{});doorA=b}catch(e){}}};a.play().catch(()=>{if(fb&&f){try{const b=new Audio(fb);b.play().catch(()=>{});doorA=b}catch(e){}}});return a}catch(e){return null}}
function playDoor(){stopDoor();doorA=sfxTry((typeof CUT_SND!=='undefined'&&CUT_SND.pintuGuru)||'','400329__n-razm__door_open.wav')}
function stopDoor(){if(doorA){try{doorA.pause()}catch(e){}doorA=null}}
const amb={};let ambT=null;
const ambVol=f=>/motor/i.test(f)?.6:.35;
function ambStop(f){const a=amb[f];if(a){try{a.pause()}catch(e){}delete amb[f]}}
function ambAll(){for(const f in amb)ambStop(f)}
function ambSet(list){clearTimeout(ambT);list=list||[];for(const f in amb)if(list.indexOf(f)<0)ambStop(f);
 list.forEach(f=>{if(!f||amb[f])return;try{const a=new Audio(f);a.loop=true;a.volume=ambVol(f);a.play().catch(()=>{});amb[f]=a}catch(e){}})}
function say(s){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();if(s&&s.say&&!s.snd){const u=new SpeechSynthesisUtterance(window.storyText?storyText(s,'say'):s.say);u.lang=(window.I18N&&I18N.getLang()==='id')?'id-ID':'en-US';u.pitch=.6;u.rate=.95;speechSynthesis.speak(u)}}catch(e){}}
window.sVis=function(s){
 ambSet(s&&s.amb);
 if(s&&s.stage&&STAGES[s.stage]){
  origVis(Object.assign({},s,{sv:''}));
  try{show(s)}catch(e){fail(e);origVis(s)}
 }else{halt();origVis(s)}};
window.endS=function(){halt();stopDoor();clearTimeout(ambT);ambT=setTimeout(ambAll,500);try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}return origEnd.apply(this,arguments)};
window.CUT3D={halt:halt,stages:Object.keys(STAGES),add:function(n,f){STAGES[n]=f},
 api:{setScene:sc=>{CUT.scene=sc;CC.far=220},T:()=>T,sc:()=>curSc,ambStop:ambStop,shake:v=>{shake=v},rigLuky:rigLuky,
  addActor:addActor,actors:()=>actors,mkRig:mkRig,rigGuru:rigGuru,rigModel:rigModel,RIG:RIG,ghostOp:ghostOp,worldEnter:worldEnter,AMB:AMB,CL1:CL1,CL2:CL2,setDoor:setDoor,BLACK:BLACK,ANIM:ANIM,CC:CC,pickCam:pickCam,freeDist:freeDist}};
})();
