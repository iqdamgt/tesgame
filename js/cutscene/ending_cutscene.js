(function(){
'use strict';
if(typeof THREE==='undefined'||!window.CUT3D||!CUT3D.api)return;
const A=CUT3D.api,PI=Math.PI,V3=THREE.Vector3,Q=THREE.Quaternion;
const MOTOR=(typeof CUT_SND!=='undefined'&&CUT_SND.motor)||'assets/audio/730718__paaxom__bike-1d_stop_loop.wav';
const rng=seed=>{let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>{s=s*16807%2147483647;return(s-1)/2147483646}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,sstep=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const X=new V3(1,0,0),DOWN=new V3(0,-1,0);
const EMD=id=>window.MLCut&&MLCut.endModel?MLCut.endModel(id):null;
const REQ=id=>{const m=EMD(id);if(!m)throw new Error('[ending] model "'+id+'" belum siap (tidak ada cadangan JS)');return m};
A.ANIM.jok=t=>({by:-.02+Math.sin(t*1.6)*.015,llx:1.25,lrx:1.25,alx:1.3,arx:1.3,alz:-.14,arz:.14,hy:Math.sin(t*.7)*.1,hx:-.08});
function mkJ(){
 const ph=()=>new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)),new THREE.MeshBasicMaterial());
 const root=new THREE.Group(),P=new THREE.Group(),H=new THREE.Group();root.add(P);
 const tm=ph();tm.position.y=.35;P.add(tm);
 H.position.y=.7;P.add(H);const hm=ph();hm.position.y=.23;H.add(hm);
 const limb=()=>{const g=new THREE.Group(),mu=ph();mu.position.y=-.175;g.add(mu);
  const k=new THREE.Group();k.position.y=-.35;g.add(k);const ml=ph();ml.position.y=-.175;k.add(ml);root.add(g);return{g:g,k:k,mu:mu,ml:ml}};
 return{root:root,P:P,H:H,torso:tm,head:hm,arms:[limb(),limb()],legs:[limb(),limb()]}}
function setLimb(l,s,t,pole){
 const u=t.clone().sub(s);let d=Math.min(u.length(),.699);if(d<.06)d=.06;u.normalize();
 const a=d/2,h=Math.sqrt(Math.max(0,.1225-a*a)),pp=pole.clone();pp.addScaledVector(u,-pp.dot(u));if(pp.lengthSq()<1e-6)pp.set(0,0,1);pp.normalize();
 const e=s.clone().addScaledVector(u,a).addScaledVector(pp,h),w=s.clone().addScaledVector(u,d);
 const q1=new Q().setFromUnitVectors(DOWN,e.clone().sub(s).normalize()),q2=new Q().setFromUnitVectors(DOWN,w.clone().sub(e).normalize());
 l.g.position.copy(s);l.g.quaternion.copy(q1);l.k.quaternion.copy(q1.clone().invert().multiply(q2))}
function limbSet(l,s,c){
 if(c.t)setLimb(l,s,c.t,c.p);
 else{l.g.position.copy(s);l.g.quaternion.copy(c.q).multiply(new Q().setFromAxisAngle(X,c.a));l.k.quaternion.setFromAxisAngle(X,c.b)}}
function pose(W,o){
 const P=W.P;P.position.copy(o.pel);P.quaternion.copy(o.q);P.updateMatrix();const m=P.matrix;
 W.H.position.set(0,.7,o.hz||0);W.H.rotation.set(o.hx||0,o.hy||0,0);
 for(let i=0;i<2;i++){const sh=new V3(i?.345:-.345,.7,0).applyMatrix4(m),hp=new V3(i?.115:-.115,0,0).applyMatrix4(m);
  limbSet(W.arms[i],sh,o.arm[i](sh));limbSet(W.legs[i],hp,o.leg[i](hp));bendLimb(W.arms[i]);bendLimb(W.legs[i])}}
const BEND_ZONE=.2,BEND_STEP=.025;let BEND_OFF=false;
function bendSliceTris(tris,sf,c){
 const out=[],E=1e-7,mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
 for(const t of tris){
  const d=[sf(t[0])-c,sf(t[1])-c,sf(t[2])-c];
  if(!(d.some(x=>x<-E)&&d.some(x=>x>E))){out.push(t);continue}
  const A=[],B=[];
  for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],da=d[i],db=d[(i+1)%3];
   if(da<=E)A.push(a);if(da>=-E)B.push(a);
   if((da<-E&&db>E)||(da>E&&db<-E)){const v=mix(a,b,da/(da-db));A.push(v);B.push(v)}}
  for(const P of [A,B])for(let i=1;i<P.length-1;i++)out.push([P[0],P[i],P[i+1]])}
 return out}
function bendBuild(m,up){
 let g=m.geometry;if(!g||!g.attributes||!g.attributes.position)return null;
 if(g.index)g=g.toNonIndexed();
 const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,n=pa.count;
 let y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const y=pa.getY(i);if(y<y0)y0=y;if(y>y1)y1=y}
 if(!(y1-y0>.05))return null;
 const jy=up?y0:y1,sf=v=>up?v[1]-y0:y1-v[1];
 let tris=[];
 for(let i=0;i<n;i+=3){const t=[];for(let k=0;k<3;k++){const j=i+k;
  t.push([pa.getX(j),pa.getY(j),pa.getZ(j),na?na.getX(j):0,na?na.getY(j):0,na?na.getZ(j):0,ua?ua.getX(j):0,ua?ua.getY(j):0])}tris.push(t)}
 for(let k=1;k<=Math.round(BEND_ZONE/BEND_STEP);k++)tris=bendSliceTris(tris,sf,k*BEND_STEP);
 const cnt=tris.length*3,bp=new Float32Array(cnt*3),bn=new Float32Array(cnt*3),bu=new Float32Array(cnt*2),w=new Float32Array(cnt);
 let o=0;for(const t of tris)for(const v of t){bp[o*3]=v[0];bp[o*3+1]=v[1];bp[o*3+2]=v[2];bn[o*3]=v[3];bn[o*3+1]=v[4];bn[o*3+2]=v[5];bu[o*2]=v[6];bu[o*2+1]=v[7];
  {const u=Math.max(0,1-sf(v)/BEND_ZONE);w[o]=.5*u*u*(3-2*u)}o++}
 const ng=new THREE.BufferGeometry();
 ng.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bp),3));
 if(na)ng.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(bn),3));
 if(ua)ng.setAttribute('uv',new THREE.BufferAttribute(bu,2));
 ng.computeBoundingSphere();
 m.geometry=ng;m.userData.bendGeo=ng;m.userData.bend={bp:bp,bn:bn,w:w,jy:jy,up:up,rest:true,hasN:!!na};
 return m.userData.bend}
function bendMesh(m,up,ax,ay,az,ang){
 let e=m.userData.bend;if(!e||m.userData.bendGeo!==m.geometry){e=bendBuild(m,up);if(!e)return}
 const g=m.geometry,P=g.attributes.position.array,N=e.hasN?g.attributes.normal.array:null,bp=e.bp,bn=e.bn,w=e.w,n=w.length;
 if(ang===0){if(e.rest)return;P.set(bp);if(N)N.set(bn);g.attributes.position.needsUpdate=true;if(N)g.attributes.normal.needsUpdate=true;e.rest=true;return}
 e.rest=false;const th=up?ang:-ang,c=Math.cos(th),s=Math.sin(th),k1=1-c,jy=e.jy;
 for(let i=0;i<n;i++){
  const wi=w[i],i3=i*3;
  if(wi===0){P[i3]=bp[i3];P[i3+1]=bp[i3+1];P[i3+2]=bp[i3+2];if(N){N[i3]=bn[i3];N[i3+1]=bn[i3+1];N[i3+2]=bn[i3+2]}continue}
  let x=bp[i3],y=bp[i3+1]-jy,z=bp[i3+2],d=ax*x+ay*y+az*z;
  const rx=x*c+(ay*z-az*y)*s+ax*d*k1,ry=y*c+(az*x-ax*z)*s+ay*d*k1,rz=z*c+(ax*y-ay*x)*s+az*d*k1,v=1-wi;
  P[i3]=v*x+wi*rx;P[i3+1]=jy+v*y+wi*ry;P[i3+2]=v*z+wi*rz;
  if(N){x=bn[i3];y=bn[i3+1];z=bn[i3+2];d=ax*x+ay*y+az*z;
   const qx=v*x+wi*(x*c+(ay*z-az*y)*s+ax*d*k1),qy=v*y+wi*(y*c+(az*x-ax*z)*s+ay*d*k1),qz=v*z+wi*(z*c+(ax*y-ay*x)*s+az*d*k1),ql=Math.sqrt(qx*qx+qy*qy+qz*qz)||1;
   N[i3]=qx/ql;N[i3+1]=qy/ql;N[i3+2]=qz/ql}}
 g.attributes.position.needsUpdate=true;if(N)g.attributes.normal.needsUpdate=true}
function bendLimb(l){
 if(BEND_OFF||!l||!l.g||!l.mu||!l.ml)return;
 try{
  let ang=0,ax=1,ay=0,az=0;
  if(l.g.visible&&l.mu.visible&&l.ml.visible){
   const q=l.k.quaternion;let w=q.w,x=q.x,y=q.y,z=q.z;if(w<0){w=-w;x=-x;y=-y;z=-z}
   const sn=Math.sqrt(x*x+y*y+z*z);
   if(sn>1e-5){ang=2*Math.atan2(sn,w);ax=x/sn;ay=y/sn;az=z/sn}
   if(ang<.02)ang=0}
  bendMesh(l.mu,true,ax,ay,az,ang);bendMesh(l.ml,false,ax,ay,az,ang)
 }catch(err){BEND_OFF=true;console.warn('[ending] lengkungan sendi dimatikan:',err&&err.message)}}
const qYaw=a=>new Q().setFromAxisAngle(new V3(0,1,0),a),qX=a=>new Q().setFromAxisAngle(X,a);
function mkVespa(){
 const EMV=REQ('vespa');
 const g=new THREE.Group();g.rotation.order='YXZ';const steer=new THREE.Group();steer.position.set(0,0,-.45);g.add(steer);
 const mkW=z=>{const w=new THREE.Group();w.position.set(0,.19,z);return w};const fw=mkW(-.15);steer.add(fw);const rw=mkW(.58);g.add(rw);
 const R={g:g,steer:steer,fw:fw,rw:rw};EMV.mount(R);return{g:g,steer:steer,fw:fw,rw:rw,rider:R.rider||null,source:'model'}}
const wpt=(V,x,y,z)=>V.g.localToWorld(new V3(x,y,z));
const RIDE_LEAN=.12;
function useRider(on){const r=VESPA.rider;if(r){r.root.visible=on;LUKY.root.visible=!on}else LUKY.root.visible=true}
function rideSeated(po){if(!VESPA.rider){pose(LUKY,po);return}useRider(true);VESPA.rider.head.rotation.set(po.hx-RIDE_LEAN,po.hy,0)}
function walkPose(o){useRider(false);pose(LUKY,o)}
function seatedOpts(V,t,vib){
 V.g.updateMatrixWorld(true);const sq=new Q().setFromRotationMatrix(V.g.matrixWorld),lean=.12;
 const hip=wpt(V,0,.775+(vib?Math.sin(t*47)*.002:0),.15),gr=[V.steer.localToWorld(new V3(-.31,1.02,.05)),V.steer.localToWorld(new V3(.31,1.02,.05))],
  fo=[wpt(V,-.17,.215,-.06),wpt(V,.17,.215,-.06)],dr=(x,y,z)=>new V3(x,y,z).applyQuaternion(sq);
 return{pel:hip,q:sq.clone().multiply(qX(-lean)),hx:lean+Math.sin(t*.8)*.02,hy:Math.sin(t*.5)*.08,
  arm:[0,1].map(i=>sh=>({t:gr[i],p:dr(i?.7:-.7,-.9,.1)})),leg:[0,1].map(i=>hp=>({t:fo[i],p:dr(i?.25:-.25,.35,-1)})),sq:sq,gr:gr,fo:fo,dr:dr,hip:hip}}
const PER=80,SPD=9;let RD=null,LUKY=null,VESPA=null;
let ESES=-1;
function syncEndSession(){
 if(!window.MLCut||!MLCut.endingSession)return;
 if(!MLCut.endingMode())MLCut.beginEnding();
 const s=MLCut.endingSession();if(s!==ESES){ESES=s;RD=null;HM=null;BD=null;VESPA=null}}
function sharedActors(){syncEndSession();if(!LUKY){LUKY=mkJ();if(window.MLCut&&MLCut.dressLukyEnd)MLCut.dressLukyEnd(LUKY);}if(!VESPA)VESPA=mkVespa();LUKY.arms.concat(LUKY.legs).forEach(l=>{l.g.visible=true;l.mu.visible=true;l.ml.visible=true})}
const TMAT={};
function treeMat(f){const k=(f||1).toFixed(2);return TMAT[k]||(TMAT[k]=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:new THREE.Color(f||1,f||1,f||1),emissive:0x050c06}))}
const hsh=(x,z)=>{const q=Math.sin(x*12.9898+z*78.233)*43758.5453;return q-Math.floor(q)};
function envRoad(){
 if(RD)return RD;
 const sc=new THREE.Scene(),fogC=0x06090f;sc.background=new THREE.Color(fogC);sc.fog=new THREE.Fog(fogC,7,62);
 sc.add(new THREE.AmbientLight(0x35466e,.8));const mo=new THREE.DirectionalLight(0x8aa4e0,.55);mo.position.set(-12,22,10);sc.add(mo);
 const MJ=REQ('jalan'),cl1=t=>new THREE.Mesh(t.geometry,t.material.clone());
 {const gg=new THREE.Group();MJ.ground.forEach(t=>gg.add(cl1(t)));gg.scale.z=500/PER;gg.position.z=250;gg.name='jalan:alas';sc.add(gg)}
 {const ESK=EMD('langit');if(ESK)ESK.mount(sc)}
 const moon=cl1(MJ.moon);moon.position.set(-70,60,-150);sc.add(moon);
 const poleZ=[];for(let i=0;i<8;i++)poleZ.push(-5-10*i);
 const chunks=[];
 for(let k=0;k<3;k++){
  const ch=new THREE.Group(),r=rng(11),d=new THREE.Object3D(),NT=50,NB=90;
  const mk=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;ch.add(m);return m};
  const mkM=(parts,n)=>parts.map(t=>mk(t.geometry,t.material.clone(),n));
  const pa=mkM(MJ.palm,NT),bu=mkM(MJ.bush,NB);
  for(let i=0;i<NT;i++){const sd=i%2?1:-1,x=sd*(6+Math.pow(r(),1.4)*24),z=-r()*PER,s=.95+r()*.75;d.position.set(x,0,z);d.rotation.set(0,r()*6.28,0);d.scale.set(s,s*(.92+r()*.2),s);d.updateMatrix();pa.forEach(m=>m.setMatrixAt(i,d.matrix))}
  for(let i=0;i<NB;i++){const sd=i%2?1:-1,x=sd*(3.4+r()*10),z=-r()*PER,s=.55+r()*.65;d.position.set(x,0,z);d.rotation.set(0,r()*6.28,0);d.scale.set(s*(1+r()*.4),s*.85,s);d.updateMatrix();bu.forEach(m=>m.setMatrixAt(i,d.matrix))}
  const np=poleZ.length,LP=mkM(MJ.pole.concat([MJ.pool,MJ.beam]),np);
  for(let i=0;i<np;i++){d.position.set(3.3,0,poleZ[i]);d.rotation.set(0,0,0);d.scale.set(1,1,1);d.updateMatrix();LP.forEach(m=>m.setMatrixAt(i,d.matrix))}
  ch.add(cl1(MJ.dash));ch.add(cl1(MJ.edge));
  sc.add(ch);chunks.push(ch)}
 const lights=[];for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffc070,1.25,15);sc.add(l);lights.push(l)}
 const sh0={p:[2.4,1.25,-.2],l:[0,.95,.1],f:44},sh1={p:[.9,1.75,3.3],l:[0,1.15,-2],f:48},sh2={p:[-1.5,.95,-3.4],l:[0,1.1,0],f:46},sh3={p:[2.9,2.7,2.3],l:[0,.8,-.6],f:46},sh4={p:[1.1,1.5,2.7],l:[0,1.0,-10],f:50};
 RD={scene:sc,chunks:chunks,lights:lights,poleZ:poleZ,shots:{kiri:sh0,belakang:sh1,depan:sh2,atas:sh3,sorot:sh4},d:0};
 return RD}
function stJalan(){
 sharedActors();const E=envRoad(),sc=E.scene;A.setScene(sc);
 sc.add(LUKY.root);sc.add(VESPA.g);VESPA.g.position.set(0,0,0);VESPA.g.rotation.set(0,0,0);VESPA.steer.rotation.set(0,0,0);E.d=0;
 const GK={K:A.RIG.K,O:A.RIG.O},GA={K:A.addActor('TRISH',A.RIG.K,0,-90,[0,0]),O:A.addActor('ONNI',A.RIG.O,0,-90,[0,0])};
 sc.add(A.RIG.K.root);sc.add(A.RIG.O.root);
 for(const k in GA){GA[k].vis=false;GA[k].anim='melayang';A.ghostOp(GK[k],0)}
 let want=null,ev=null,turn=0,jk=null,jo=0;
 return{shots:E.shots,
  leave:function(){for(const k in GK){A.ghostOp(GK[k],0);S.add(GK[k].root)}},
  tick:function(t,dt){
   E.d+=SPD*dt;const m=E.d%PER;E.chunks.forEach((c,k)=>{c.position.z=m+PER-k*PER});
   VESPA.fw.rotation.x-=dt*26;VESPA.rw.rotation.x-=dt*26;
   VESPA.g.rotation.z=Math.sin(t*.6)*.012;VESPA.g.position.y=Math.abs(Math.sin(t*23))*.004;VESPA.steer.rotation.y=Math.sin(t*.45)*.05;
   if(want&&!ev){ev={w:want.who,side:want.side,u:-want.delay};want=null}
   let go=0,tt=0;
   if(ev){ev.u+=dt;const u=ev.u,g=GA[ev.w];
    if(u>0&&u<1.25)go=.55*sstep(u/.45);
    if(u>.5&&u<2.2)tt=-ev.side*.85;
    g.x=ev.side*4.2;g.z=-17+SPD*Math.max(0,u);
    if(u>2.6)ev=null}
   jo+=((jk?1:0)-jo)*Math.min(1,dt*(jk?1.4:6));
   for(const k in GA){const on=!!(ev&&ev.w===k&&go>0),pj=(jk===k&&jo>.02);
    if(pj){GA[k].anim='jok';GA[k].x=0;GA[k].z=.5;A.ghostOp(GK[k],.6*jo);GA[k].vis=true}
    else{if(GA[k].anim==='jok')GA[k].anim='melayang';A.ghostOp(GK[k],on?go:0);GA[k].vis=on}}
   turn+=(tt-turn)*Math.min(1,dt*7);
   const po=seatedOpts(VESPA,t,true);po.hy+=turn;rideSeated(po);
   const L=[];E.chunks.forEach(c=>E.poleZ.forEach(z=>L.push(c.position.z+z)));L.sort((a,b)=>Math.abs(a)-Math.abs(b));
   E.lights.forEach((l,i)=>l.position.set(2.15,5,L[i]));
   const s=E.shots;s.kiri.p[1]=1.25+Math.sin(t*.5)*.05;s.belakang.p[0]=.9+Math.sin(t*.4)*.35;s.depan.p[0]=-1.5+Math.sin(t*.35)*.3;s.atas.p[2]=2.3+Math.sin(t*.3)*.5;s.sorot.p[0]=1.1+Math.sin(t*.4)*.2},
  onScene:function(s){want=s.hantu?{who:s.hantu,side:s.hantu==='K'?-1:1,delay:s.hdelay||.7}:null;ev=null;jk=s.jok||null}}}
let HM=null;
function treeGeo(){const EN=REQ('lingk');if(!EN.tree)throw new Error('[ending] model pohon (journey_tree_wide) tidak ada');return EN.tree.geometry}
function mkTree(par,x,z,s,leaf){const f=leaf===0x16341e?.74:leaf===0x1e4228?.86:1,m=new THREE.Mesh(treeGeo(),treeMat(f)),k=s*.75;
 m.position.set(x,0,z);m.scale.set(k,k*(.92+hsh(x,z)*.16),k);m.rotation.y=hsh(z,x)*6.28;par.add(m)}
const X1=-4,ZM=-12.4,GX=-8.7,ZP=-10.3,OW=1.1,DH=2.15,DW=OW+.02;
function mkPine(par,x,z,s){mkTree(par,x,z,s*1.5)}
function houseLuky(sc){
 const H=new THREE.Group();H.position.set(X1,0,ZM);sc.add(H);
 const EL=REQ('luky');
 const DOOR=new THREE.Group();DOOR.position.set(-OW/2-.01,0,-.055);H.add(DOOR);EL.mount(sc,DOOR);
 const INL=new THREE.PointLight(0xffc880,0,5);INL.position.set(0,1.7,-1.0);H.add(INL);
 return{door:DOOR,inL:INL}}
function houseLeft(sc,X0,ZL){
 REQ('kiri').mount(sc)}
function houseRight(sc,X2,ZR){
 REQ('kanan').mount(sc);mkPine(sc,X2+3.2,-17,1.1);mkPine(sc,X2+5.4,-15.5,1.0);mkPine(sc,X2-2.2,-19,1.2)}
function envHome(){
 if(HM)return HM;
 const sc=new THREE.Scene(),fogC=0x070b16;sc.background=new THREE.Color(fogC);sc.fog=new THREE.Fog(fogC,18,95);
 sc.add(new THREE.AmbientLight(0x3a4a78,.85));const mo=new THREE.DirectionalLight(0x93aee8,.7);mo.position.set(-8,20,22);sc.add(mo);
 const EN=REQ('lingk');
 EN.mount(sc);
 {const ESK=EMD('langit');if(ESK){const sky=ESK.mount(sc);sky.position.set(0,0,-60);sky.scale.setScalar(.95)}}
 const D1=houseLuky(sc);houseLeft(sc,-17.1,-12.0);houseRight(sc,7.8,-11.6);
 mkTree(sc,-11.7,-8.6,1.5,0x24562f);
 for(let i=0;i<26;i++){const r=rng(40+i),x=-34+i*2.8+r()*2,z=-24-r()*14;mkTree(sc,x,z,1.5+r()*1.5,i%3?0x16341e:0x1e4228)}
 const L1=new THREE.PointLight(0xffc070,1.15,17);L1.position.set(-15,4.9,-2.9);sc.add(L1);
 const L2=new THREE.PointLight(0xffc070,1.15,17);L2.position.set(-1,4.9,-2.9);sc.add(L2);
 const L3=new THREE.PointLight(0xffd8a0,.9,9);L3.position.set(X1,2.4,ZM+1.2);sc.add(L3);
 const L4=new THREE.PointLight(0xffd8a0,.6,10);L4.position.set(7.8,3.0,-9.6);sc.add(L4);
 HM={scene:sc,shots:{jalan:{p:[-17,1.6,4.6],l:[-12,.9,-1.3],f:46},lebar:{p:[X1+.5,4.0,10.5],l:[X1+.2,2.1,ZM],f:62},luky:{p:[-6.4,1.7,-4.3],l:[GX-.5,1.1,ZP-.4],f:44},pintu:{p:[X1+2.0,1.7,ZM+2.1],l:[X1,1.1,ZM-.4],f:46}},door:D1.door,inL:D1.inL};
 return HM}
function buildPath(){
 const pts=[],add=(x,z)=>pts.push([x,z]);
 for(let x=-26;x<GX-3-.01;x+=.5)add(x,-1.3);
 for(let a=0;a<=90;a+=5){const r=a*PI/180;add(GX-3+3*Math.sin(r),-4.3+3*Math.cos(r))}
 for(let z=-4.7;z>ZP+.01;z-=.4)add(GX,z);add(GX,ZP);
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return{pts:pts,cum:cum,L:cum[cum.length-1],at:function(s){s=clamp(s,0,this.L);let i=1;while(i<cum.length-1&&cum[i]<s)i++;const k=(s-cum[i-1])/Math.max(1e-6,cum[i]-cum[i-1]),a=pts[i-1],b=pts[i],j=Math.min(pts.length-1,i+1),c=pts[Math.max(0,i-2)];
  const fx=pts[j][0]-c[0],fz=pts[j][1]-c[1];return{x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k),yaw:Math.atan2(-fx,-fz)}}}}
function stRumah(){
 sharedActors();const E=envHome();A.setScene(E.scene);E.scene.add(LUKY.root);E.scene.add(VESPA.g);
 const PA=buildPath(),V=5.5,D=3.5,s1=PA.L-D,t1=s1/V,Tb=2*D/V,tEnd=t1+Tb,tDis=tEnd+.6,DIS=1.5,tWalk=tDis+DIS+.9;
 let off=false,yawPrev=null,roll=0,wheel=0,stSm=0,td=null,hS=null,pbx=null,pbz=0,ph=0,wa=0;const DIN=ZM-1.5,WS=1.3,GP=5/2.2;
 const park=PA.at(PA.L);
 const stand=[[park.x-.6,park.z+.12],[park.x-.7,park.z-1.75],[X1-1.2,ZM+2.2],[X1,ZM+.43]],segL=[];let WL=0;
 for(let i=1;i<stand.length;i++){const l=Math.hypot(stand[i][0]-stand[i-1][0],stand[i][1]-stand[i-1][1]);segL.push(l);WL+=l}
 const SE=stand[stand.length-1],tArrive=()=>tWalk+WL/WS;
 const shJ=E.shots.jalan,shL=E.shots.lebar,shW=E.shots.luky;
 return{shots:E.shots,
  tick:function(t,dt){
   let s,v;if(t<t1){s=V*t;v=V}else if(t<tEnd){const k=t-t1;s=s1+V*k-V*k*k/(2*Tb);v=V*(1-k/Tb)}else{s=PA.L;v=0}
   const p=PA.at(s);VESPA.g.position.set(p.x,0,p.z);
   let dy=0;if(yawPrev!==null){dy=Math.atan2(Math.sin(p.yaw-yawPrev),Math.cos(p.yaw-yawPrev))/Math.max(dt,.001)}yawPrev=p.yaw;
   roll+=(clamp(dy*.1,-.2,.2)-roll)*Math.min(1,dt*6);stSm+=(clamp(dy*.16,-.4,.4)-stSm)*Math.min(1,dt*8);
   VESPA.g.rotation.set(0,p.yaw,roll);VESPA.steer.rotation.y=stSm;wheel+=v/.19*dt*.5;VESPA.fw.rotation.x=-wheel;VESPA.rw.rotation.x=-wheel;
   if(!off&&t>=tEnd){off=true;A.ambStop(MOTOR)}
   let ang=0,rel=-1;if(td!==null&&t>=td){rel=t-td;ang=rel<3.1?1.66*sstep((rel-.7)/1):1.66*(1-sstep((rel-3.1)/1))}
   E.door.rotation.y=ang;E.door.updateMatrixWorld(true);E.inL.intensity=1.3*clamp(ang/1.2,0,1);
   const so=seatedOpts(VESPA,t,v>.1);
   if(t<tDis){rideSeated(so)}
   else{
    const u=sstep((t-tDis)/DIS),yaw=p.yaw,sq=so.sq;
    const gpos=[wpt(VESPA,-.715,0,.12),wpt(VESPA,-.485,0,.12)],spos=wpt(VESPA,-.6,.7,.12);
    if(t<tDis+DIS){
     const pel=so.hip.clone().lerp(spos,u);pel.y+=.1*Math.sin(PI*u);
     walkPose({pel:pel,q:sq.clone().multiply(qX(-.12*(1-u))),hx:.12*(1-u),hy:0,
      arm:[0,1].map(i=>sh=>({t:so.gr[i].clone().lerp(sh.clone().add(new V3(0,-.69,0)),u),p:so.dr(i?.7:-.7,-.9,.1)})),
      leg:[0,1].map(i=>hp=>({t:so.fo[i].clone().lerp(gpos[i],u).add(new V3(0,i?.28*Math.sin(PI*u):0,0)),p:so.dr(i?.25:-.25,.35,-1)}))})}
    else{
     const wt=Math.max(0,t-tWalk);let d=Math.min(wt*WS,WL),px,pz,hd;
     let acc=0,si=0;while(si<segL.length-1&&d>acc+segL[si])acc+=segL[si++];
     const kk=segL[si]>0?clamp((d-acc)/segL[si],0,1):1,sa=stand[si],sb=stand[si+1];
     px=lerp(sa[0],sb[0],kk);pz=lerp(sa[1],sb[1],kk);hd=Math.atan2(-(sb[0]-sa[0]),-(sb[1]-sa[1]));
     let mv=wt>0&&d<WL-.01,sw=0;
     const sx0=wpt(VESPA,-.6,0,.12);let bx0=wt>0?px:sx0.x,bz0=wt>0?pz:sx0.z;
     const hT=rel>=0?0:(wt>0?hd:yaw);if(hS===null)hS=hT;else hS+=Math.atan2(Math.sin(hT-hS),Math.cos(hT-hS))*Math.min(1,(dt||.016)*7);
     const yq2=qYaw(hS);
     let armF=i=>()=>({q:yq2,a:(i?-1:1)*sw*.45,b:0});
     if(rel>=0){
      const wk=clamp((rel-1.5)/1.1,0,1);bx0=SE[0];bz0=lerp(SE[1],DIN,sstep(wk));mv=wk>0&&wk<1;
      const reach=sstep(rel/.6)*(1-sstep((rel-1.1)/.4)),knob=E.door.localToWorld(new V3(DW-.12,1.05,.14));
      armF=i=>sh=>{const idle=sh.clone().addScaledVector(new V3(0,-1,0).applyQuaternion(qX((i?-1:1)*sw*.45)).applyQuaternion(yq2),.699);return{t:i?idle.lerp(knob,reach):idle,p:new V3(i?.7:-.7,-.9,.1).applyQuaternion(yq2)}}}
     {const dd=dt||.016;if(pbx!==null&&mv)ph+=Math.hypot(bx0-pbx,bz0-pbz)*GP;pbx=bx0;pbz=bz0;wa+=((mv?1:0)-wa)*Math.min(1,dd*6);sw=Math.sin(ph)*wa}
 const yq3=yq2;
     walkPose({pel:new V3(bx0,.7,bz0),q:yq3,hx:0,hy:0,
      arm:[0,1].map(armF),
      leg:[0,1].map(i=>()=>({q:yq3,a:(i?1:-1)*sw*.55,b:0}))})}}
   const sx=VESPA.g.position.x,sz=VESPA.g.position.z;
   shJ.p[0]=sx-6.5;shJ.p[2]=4.6;shJ.l[0]=sx+.8;shJ.l[2]=sz;
   shW.l[0]=GX-.5+(t>tWalk?Math.min(3,(t-tWalk)*.7):0);shW.l[2]=ZP-.4;
   shL.p[0]=X1+.5+Math.sin(t*.15)*.8},
  onScene:function(sc){if(sc&&sc.door&&td===null)td=Math.max(A.T(),tArrive())}}}
let BD=null;const BT=.44;
const ZFLIP=new Q().setFromAxisAngle(new V3(0,1,0),PI);
function envBed(){
 if(BD)return BD;
 const sc=new THREE.Scene(),bgc=0x080b16;sc.background=new THREE.Color(bgc);
 sc.add(new THREE.AmbientLight(0x2c3a62,.8));
 const mo=new THREE.DirectionalLight(0x7f9be0,.6);mo.position.set(-10,6,0);sc.add(mo);
 const lamp=new THREE.PointLight(0xffb870,.9,6);lamp.position.set(.95,1.0,.8);sc.add(lamp);
 const fill=new THREE.PointLight(0x6a80c0,.55,8);fill.position.set(.3,2.3,-.2);sc.add(fill);
 const EB=REQ('kamar');
 const wn=EB.mount(sc);
 const lk=new THREE.PointLight(0xff3020,0,5);lk.position.set(-3.1,1.9,-.65);sc.add(lk);const lo=new THREE.PointLight(0x7aa0ff,0,5);lo.position.set(-3.1,1.9,.05);sc.add(lo);
 if(!EB.makeBlanket)throw new Error('[ending] model selimut (bedroom_blanket) tidak ada');
 const blanket=EB.makeBlanket();sc.add(blanket);
 const zs=[];
 for(let i=0;i<3;i++){const sp=MLCut.zEffect();sp.visible=false;sc.add(sp);zs.push(sp)}
 BD={scene:sc,blanket:blanket,zs:zs,wn:wn,lk:lk,lo:lo,shots:{jendela:{p:[-.2,1.55,-.3],l:[-2.7,1.6,-.3],f:44},samping:{p:[1.95,1.55,-.55],l:[0,.7,.2],f:46},kaki:{p:[-.7,1.35,-2.15],l:[0,.6,.35],f:46},atas:{p:[.55,2.5,-.3],l:[0,.5,.15],f:46}}};
 return BD}
function stTidur(){
 sharedActors();const E=envBed();A.setScene(E.scene);E.scene.add(LUKY.root);
 const GKs=[A.addActor('TRISH',A.RIG.K,-3.5,-.65,[5,-.65]),A.addActor('ONNI',A.RIG.O,-3.5,.05,[5,.05])];
 E.scene.add(A.RIG.K.root);E.scene.add(A.RIG.O.root);GKs.forEach(g=>{g.anim='melayang';g.vis=false});A.ghostOp(A.RIG.K,0);A.ghostOp(A.RIG.O,0);
 let gshow=false,go=0;
 const qLie=qX(PI/2),pel=new V3(0,BT+.115,-.25);
 const ARM_S=.5;const tidurLimbs=()=>{LUKY.legs.forEach(l=>{l.g.visible=false});LUKY.arms.forEach(l=>{l.g.visible=true;l.mu.visible=true;l.ml.visible=false;l.mu.scale.y=ARM_S;l.mu.position.y=-.175*ARM_S})};tidurLimbs();
 return{shots:E.shots,
  tick:function(t,dt){
   const br=Math.sin(t*1.3),d=Math.sin(t*.9);tidurLimbs();
   walkPose({pel:pel,q:qLie,hz:-.075,hx:0,hy:.12+Math.sin(t*.4)*.02,
    arm:[0,1].map(i=>()=>({t:new V3(i?.07:-.07,.70+.006*br,.25),p:new V3(i?.8:-.8,-.3,-.45)})),
    leg:[0,1].map(i=>()=>({q:qLie.clone().multiply(new Q().setFromAxisAngle(new V3(0,0,1),i?-.07:.07)),a:0,b:0}))});
   E.zs.forEach((z,i)=>{const life=3.6,k=((t+i*life/3)%life)/life,a=Math.sin(PI*k);z.visible=true;z.material.opacity=a*.9;
    z.position.set(.05+k*.55,1.25+k*.75,.7+k*.35);const s=.14+k*.3,zk=z.userData.zScale?s/z.userData.zScale:s;z.scale.set(zk,zk,1);if(z.userData.billboard)z.quaternion.copy(A.CC.quaternion).multiply(ZFLIP)});
   const sh=E.shots;sh.samping.p[2]=-.55+Math.sin(t*.25)*.25;sh.kaki.p[0]=-.7+Math.sin(t*.2)*.2;sh.atas.p[0]=.55+Math.sin(t*.22)*.25;
   go+=((gshow?1:0)-go)*Math.min(1,dt*3);const op=go*Math.min(1,.8+.2*Math.sin(t*3.1)*Math.sin(t*1.7));
   A.ghostOp(A.RIG.K,op);A.ghostOp(A.RIG.O,op);GKs.forEach(g=>{g.vis=op>.02});E.lk.intensity=2.2*go;E.lo.intensity=2.2*go},
  leave:function(){gshow=false;LUKY.arms.concat(LUKY.legs).forEach(l=>{l.g.visible=true;l.mu.visible=true;l.ml.visible=true});LUKY.arms.forEach(l=>{l.mu.scale.y=1;l.mu.position.y=-.175});A.ghostOp(A.RIG.K,0);A.ghostOp(A.RIG.O,0);E.lk.intensity=0;E.lo.intensity=0;E.wn.material.transparent=false;E.wn.material.opacity=1;E.wn.material.needsUpdate=true;S.add(A.RIG.K.root);S.add(A.RIG.O.root)},
  onScene:function(s){gshow=!!s.mata;E.wn.material.transparent=gshow;E.wn.material.opacity=gshow?.14:1;E.wn.material.needsUpdate=true}}}
function stTangkap(){
 A.worldEnter();const XF=window.CAUGHT_XF||null;let dO=null,dL=0;
 const W=A.addActor('LUKY',A.RIG.W,-2.75,10.2,[-2.75,0]);
 const K=A.addActor('TRISH',A.RIG.K,-2.75,5,[-2.75,12]),O=A.addActor('ONNI',A.RIG.O,-2.75,5,[-2.75,12]);
 [K,O].forEach(g=>{g.anim='melayang';g.vis=false});A.ghostOp(A.RIG.K,0);A.ghostOp(A.RIG.O,0);
 let lamp='normal',gt={K:0,O:0},go={K:0,O:0},dTgt=0,dr=0,drag=-1,pd=-1,dl=false;
 const P=[[-2.75,10.2],[-2.75,12.3],[-4.5,13]],L1=P[1][1]-P[0][1],L2=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),LT=L1+L2;
 const at=d=>{d=Math.min(d,LT);if(d<L1)return[P[0][0],P[0][1]+d,0,1];const k=(d-L1)/L2;return[P[1][0]+(P[2][0]-P[1][0])*k,P[1][1]+(P[2][1]-P[1][1])*k,(P[2][0]-P[1][0])/L2,(P[2][1]-P[1][1])/L2]};
 return{
  shots:XF?(function(){const AU={lorong:{p:[-2.35,1.95,12.75],l:[-2.75,1.3,4],f:54},depan:{p:[-2.75,1.55,6.8],l:[-2.75,1.5,10.4],f:46},tinggi:{p:[-2.75,2.7,12.7],l:[-2.75,.9,8.6],f:56},dekat:{p:[-2.75,1.55,8.2],l:[-2.75,1.55,10.3],f:34},pintu:{p:[-1.35,1.8,11.9],l:[-2.75,1.2,10.4],f:46}};
   const mk=n=>()=>{const a=AU[n],cs=[],L=XF.L0;
    for(const mx of[1,-1])for(const k of[1,.75,.5,.35]){const q=XF.pt(L[0]+(a.p[0]-L[0])*mx,L[1]+(a.p[2]-L[1]),k);cs.push([q[0],a.p[1],q[1]])}
    const r=A.pickCam(XF.x,1.5,XF.z,cs,a.f),l=XF.pt(a.l[0],a.l[2]);r.l=[l[0],a.l[1],l[1]];return r};
   const o={};for(const n in AU)o[n]=mk(n);o.pintu=()=>({p:[-2.75,1.6,10.2],l:[-5.46,1.2,13],f:46});return o})():{
   lorong:{p:[-2.35,1.95,12.75],l:[-2.75,1.3,4],f:54,d:[0,0,-.15]},
   depan:{p:[-2.75,1.55,6.8],l:[-2.75,1.5,10.4],f:46,d:[0,0,.12]},
   tinggi:{p:[-2.75,2.7,12.7],l:[-2.75,.9,8.6],f:56,d:[0,0,-.2]},
   dekat:{p:[-2.75,1.55,8.2],l:[-2.75,1.55,10.3],f:34,d:[0,0,.1]},
   pintu:{p:[-2.75,1.6,10.2],l:[-5.46,1.2,13],f:46,d:[-.25,0,.12]}},
  leave:function(){A.ghostOp(A.RIG.K,0);A.ghostOp(A.RIG.O,0);window.CAUGHT_XF=null},
  tick:function(t,dt){
   const p=t%3.2,off=(p>1&&p<1.25)||(p>1.45&&p<1.9)||(p>2.1&&p<2.2);
   let li=.4,am=.5,c1=0,c2=0,col=0x6a8cff;
   if(lamp==='kedip'){li=off?.01:.4;am=off?.12:.5}
   else if(lamp==='mati'){li=.01;am=.08}
   else if(lamp==='redup'){li=.06;am=.16;c1=.25}
   else if(lamp==='merah'){li=off?.01:.08;am=.14;col=0xff2020;c2=.9+Math.sin(t*9)*.3}
   else if(lamp==='biru'){li=.01;am=.1;col=0x6a8cff;c2=1.05+Math.sin(t*23)*.25+Math.sin(t*7)*.15}
   if(typeof ls!=='undefined')ls.forEach(l=>{l.intensity=li});
   if(A.AMB){A.AMB.color.setHex(0x1a2a3a);A.AMB.intensity=am}
   A.CL1.color.setHex(0xbcd0ff);A.CL1.distance=6;A.CL1.intensity=c1;if(XF)A.CL1.position.set(XF.x,2.7,XF.z);else A.CL1.position.set(-2.75,2.7,10);
   if(dl){A.CL1.position.set(-4.3,2.3,12.2);A.CL1.distance=7;A.CL1.intensity=Math.max(c1,.6)}
   let gl=0;[[K,'K',A.RIG.K,0xff2020],[O,'O',A.RIG.O,0x6a8cff]].forEach(([g,k,rig,cc])=>{
    go[k]+=(gt[k]-go[k])*Math.min(1,dt*2.4);const on=go[k]>.01&&!g.hidden;
    g.vis=on;A.ghostOp(rig,on?go[k]:0);if(on&&go[k]>gl){gl=go[k];col=lamp==='normal'||lamp==='kedip'||lamp==='mati'||lamp==='redup'?cc:col;A.CL2.position.set(g.x,1.5,g.z+.8)}});
   if(lamp==='merah'||lamp==='biru'){if(XF){const q=XF.pt(-2.75,9);A.CL2.position.set(q[0],1.7,q[1])}else A.CL2.position.set(-2.75,1.7,9)}
   A.CL2.color.setHex(col);A.CL2.distance=lamp==='biru'||lamp==='merah'?10:6;A.CL2.intensity=Math.max(c2,.6*gl);
   dr+=(dTgt-dr)*Math.min(1,dt*(dTgt<dr?9:3));A.setDoor(dr);A.BLACK.visible=dr>.05;
   if(drag>=0){drag+=dt;let q;if(XF&&dO){const d=Math.min(dL,drag*1.35);q=[dO[0]+XF.ux*d,dO[1]+XF.uz*d,XF.ux,XF.uz]}else{q=at(Math.min(LT,drag*1.35))}W.x=q[0];W.z=q[1];
    const gh=(go.K>=go.O?K:O);gh.x=q[0]+q[2]*.8;gh.z=q[1]+q[3]*.8}
   if(pd>=0){pd+=dt;if(pd>1.5)W.vis=false;else if(pd>1)W.vis=Math.sin(t*70)>0}
  },
  onScene:function(s){
   lamp=s.lamp||'normal';dl=(s.cam==='pintu');gt={K:(s.gop&&s.gop.K)||0,O:(s.gop&&s.gop.O)||0};
   if(s.pintu==='buka')dTgt=1.4;else if(s.pintu==='tutup')dTgt=0;
   drag=s.seret?0:-1;pd=s.padam?0:-1;
   [W,K,O].forEach(a=>{a.hidden=false;if(a===W)a.vis=true});
   if(s.hide)s.hide.forEach(n=>{const a={LUKY:W,TRISH:K,ONNI:O}[n];if(a){a.vis=false;a.hidden=true}});
   if(s.seret){if(XF){dO=[W.x,W.z];dL=Math.max(0,Math.min(2.5,A.freeDist(W.x,W.z,XF.ux,XF.uz,4,.9)-1.2))}else{W.x=P[0][0];W.z=P[0][1]}}}}}
CUT3D.add('tangkap',stTangkap);CUT3D.add('jalan',stJalan);CUT3D.add('rumah',stRumah);CUT3D.add('tidur',stTidur);
})();
