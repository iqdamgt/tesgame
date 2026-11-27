(function(){
'use strict';
if(typeof THREE==='undefined'||!window.CUT3D||!CUT3D.api||!CUT3D.api.addActor||!window.MLCut)return;
const A=CUT3D.api,PI=Math.PI,ANIM=A.ANIM;
const ZFLIP=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),PI);
function zPick(z){
 if(!z.m){z.m=MLCut.zEffect();z.m.visible=false;z.sc.add(z.m)}
 return z.m}
function zHide(z){if(z.m)z.m.visible=false}
const seat=fn=>t=>{const o=fn(t);o.by=(o.by||0)-.12;o.llx=1.5;o.lrx=1.5;return o};
ANIM.duduk=seat(t=>({alx:.92,arx:.92,alz:-.05,arz:.05,hx:Math.sin(t*1.1)*.02}));
ANIM.ketik=seat(t=>({alx:.92+Math.sin(t*11)*.05,arx:.92+Math.sin(t*11+2)*.05,alz:-.04,arz:.04,hx:-.12+Math.sin(t*.8)*.03,hy:Math.sin(t*.5)*.05}));
ANIM.ketik2=seat(t=>({alx:.92+Math.sin(t*9+1)*.06,arx:.92+Math.sin(t*9+3)*.06,alz:-.04,arz:.04,hx:-.1,hy:Math.sin(t*.7+1)*.06}));
ANIM.ngobrol=seat(t=>({alx:.92,arx:.55+Math.sin(t*5)*.3,arz:.35,hy:-.55+Math.sin(t*2.3)*.12,hx:Math.sin(t*5)*.05,by:Math.abs(Math.sin(t*4))*.01}));
ANIM.tertawa=seat(t=>({alx:.92,arx:.92,hx:.25+Math.sin(t*14)*.12,by:Math.abs(Math.sin(t*14))*.03,lean:Math.sin(t*14)*.03}));
ANIM.dudukTakut=seat(ANIM.takut);
ANIM.dudukKaget=seat(ANIM.kaget);
ANIM.tidurDuduk=seat(t=>({alx:.6,arx:.6,alz:.2,arz:-.2,hx:-.95+Math.sin(t*1.2)*.05,lean:.03,kl:-1.1,kr:-1.1,el:.75,er:.75}));
ANIM.tidurDudukRig=t=>({hx:-.55+Math.sin(t*1.2)*.05});
ANIM.tulis=t=>({arx:2.45+Math.sin(t*5)*.12,alx:.05,alz:-.05,arz:.1,hy:-.1,hx:.1});
ANIM.tolak=t=>({alx:.95,arx:.95,alz:.75,arz:-.75,hx:-.1,lean:-.05,by:Math.sin(t*1.4)*.004});
ANIM.lari=t=>{const s=Math.sin(t*11),c=Math.abs(Math.sin(t*5.5));return{llx:s*1,lrx:-s*1,alx:-s*1.1,arx:s*1.1,alz:-.25-c*.15,arz:.25+c*.15,lean:.2,hx:.12,hy:Math.sin(t*3.3)*.45,by:Math.abs(s)*.07,sx:Math.sin(t*37)*.01}};
ANIM.rayakan=t=>({alx:2.7+Math.sin(t*6)*.15,arx:2.7+Math.sin(t*6+1)*.15,alz:-.3,arz:.3,by:Math.abs(Math.sin(t*5))*.08,hx:-.1,hy:Math.sin(t*2)*.15});
ANIM.lelah=t=>({hx:-.55+Math.sin(t*1.5)*.03,lean:.08,alz:-.05,arz:.05,by:Math.sin(t*1.8)*.006});
const sstep=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
let KL=null,paperMesh=null,raporMesh=null;
function envKelas(){
 if(KL)return KL;
 const sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2230);
 sc.add(new THREE.AmbientLight(0x9a8a7a,.9));
 const sun=new THREE.DirectionalLight(0xffb070,.85);sun.position.set(-8,5,2);sc.add(sun);
 const pl=new THREE.PointLight(0xfff0d0,.7,13);pl.position.set(0,3,0);sc.add(pl);
 const door=new THREE.Group();door.position.set(4.22,0,2.7);sc.add(door);
 const dark=new THREE.Group();dark.visible=false;sc.add(dark);
 const board=new THREE.Group();board.visible=false;sc.add(board);
 const zs=[];for(let i=0;i<3;i++){const z={sc:sc,m:null,s:null,bad:false};zPick(z);zs.push(z)}
 KL={scene:sc,bd:null,board:board,zs:zs,door:door,dark:dark,shots:{
  keluar:{p:[-1.0,1.7,-2.5],l:[3.0,1.2,2.5],f:50,d:[.3,0,.3]},
  lebar:{p:[-3.6,2.5,4.3],l:[.8,1.0,-.2],f:56,d:[.3,0,-.2]},
  luky:{p:[1.55,1.55,1.5],l:[2.4,1.05,3.65],f:40,d:[.1,0,.1]},
  papan:{p:[.2,1.6,.5],l:[.2,1.6,-4.4],f:46,d:[0,0,-.9]},
  dua:{p:[0,1.55,-.1],l:[0,1.35,-2.1],f:42,d:[0,0,-.2]},
  lulus:{p:[1.7,2.2,3.9],l:[-.1,1.35,-3.4],f:50,d:[.2,0,-.3]}}};
 try{if(window.MLCut)MLCut.classroom(sc,KL)}catch(e){KL=null;throw e}
 return KL}
function stKelas(){
 const E=envKelas(),W=A.RIG.W,G=A.RIG.G;
 A.setScene(E.scene);E.scene.add(W.root);E.scene.add(G.root);
 if(!paperMesh){paperMesh=MLCut.heldPaper('remedial')}
 G.armR.add(paperMesh);paperMesh.position.set(0,-.78,0);paperMesh.rotation.z=Math.PI/2;paperMesh.visible=false;
 if(!raporMesh){raporMesh=MLCut.heldPaper('rapor')}
 G.armR.add(raporMesh);raporMesh.position.set(0,-.78,0);raporMesh.rotation.z=Math.PI/2;raporMesh.visible=false;
 A.addActor('LUKY',W,2.4,3.7,[2.4,-9]);A.addActor('GURU',G,0,-3.7,[0,-9]);
 const fr=friends();fr.forEach((r,i)=>{if(!r.cap){const c=new THREE.Group();r.head.add(c);r.cap=c}r.cap.visible=false;E.scene.add(r.root);
  const a=A.addActor('T'+(i+1),r,-1.4+i*1.4,-3.3,[0,9]);a.vis=false});
 let dr=0;
 return{shots:E.shots,
  tick:function(t,dt){const s=A.sc()||{};
   {const ac0=A.actors();fr.forEach((r,i)=>{const a=ac0['T'+(i+1)];if(a)a.vis=!!s.lulus;r.cap.visible=!!s.lulus})}
   E.zs.forEach((zs,i)=>{if(!s.zzz){zHide(zs);return}const z=zPick(zs);z.visible=true;const life=3.4,k=((t+i*life/3)%life)/life,a=Math.sin(PI*k);
    z.material.opacity=a*.9;z.position.set(2.62+k*.45,1.7+k*.7,3.5);const sz=.14+k*.3,zk=z.userData.zScale?sz/z.userData.zScale:sz;z.scale.set(zk,zk,1);if(z.userData.billboard)z.quaternion.copy(A.CC.quaternion).multiply(ZFLIP)});
   let near=false;const ac=A.actors();for(const n in ac){const a=ac[n];if(a.x>3.3&&a.z>2.5&&a.vis)near=true;if(a.x>4.5)a.vis=false}
   const tg=near?1.4:0;dr+=Math.sign(tg-dr)*Math.min(Math.abs(tg-dr),(tg?4:2)*dt);E.door.rotation.y=dr;E.dark.visible=dr>.05;
   },
  leave:function(){S.add(W.root);if(A.RIG.WS)S.add(A.RIG.WS.root);S.add(G.root);G.armR.remove(paperMesh);G.armR.remove(raporMesh);fr.forEach(r=>{r.cap.visible=false;r.root.visible=false;S.add(r.root)});if(E.bd)for(const k in E.bd)E.bd[k].visible=false;if(E.board)E.board.visible=false;E.zs.forEach(zHide);E.door.rotation.y=0;E.dark.visible=false},
  onScene:function(s){
   if(E.bd)for(const k in E.bd)E.bd[k].visible=(k===s.board);if(E.board)E.board.visible=!!s.board;
   paperMesh.visible=!!s.paper;raporMesh.visible=!!s.rapor}}}
let FR3=null;
function friends(){
 if(FR3)return FR3;
 const mk=(o,i)=>{
  const r=A.rigModel('teman'+(i+1),o);
  r.root.visible=false;r.root.userData.cutRoot=true;S.add(r.root);return r};
 FR3=[mk({skin:'#e8c19a',hair:'#2a1a0e',shirt:0x3a6ea5,pants:0x2a2f3a,glass:true},0),
      mk({skin:'#c99a72',hair:'#16100c',shirt:0xc0507a,pants:0x30303c,long:true},1),
      mk({skin:'#f0d2b2',hair:'#7a4a22',shirt:0x4a8a5a,pants:0x3a3226},2)];
 return FR3}
function stTeman(){
 A.worldEnter();
 const {AMB,CL1,CL2,RIG}=A,fr=friends(),Z=[5.15,6.0,6.85];
 if(AMB){AMB.color.setHex(0x1a2a3a);AMB.intensity=.5}
 CL1.color.setHex(0x9ec0ff);CL1.distance=5.5;CL1.intensity=.9;CL1.position.set(.3,1.7,6.0);
 CL2.color.setHex(0xff2020);CL2.distance=6;CL2.intensity=0;CL2.position.set(2.0,1.4,6.0);
 const T=[0,1,2].map(i=>{const a=A.addActor('T'+(i+1),fr[i],1.25,Z[i],[-9,Z[i]]);a.anim='ketik';return a});
 const gh=[['TRISH',RIG.K,5.7],['ONNI',RIG.O,6.3]].map(g=>{const a=A.addActor(g[0],g[1],2.7,g[2],[-9,g[2]]);a.vis=false;a.anim='melayang';return a});
 const scr=MLCut.screens(Z);scr.forEach(m=>{m.userData.cutRoot=true;S.add(m)});
 let dr=0,gi=-1,wasOff=false;const fade=[0,0];
 let stepA=null;
 const stepSet=on=>{try{if(on){if(!stepA){stepA=new Audio((typeof SND!=='undefined'&&SND.langkah)||'516692_amekiano_pasos-steps.wav');stepA.loop=true;stepA.volume=.8;stepA.playbackRate=1.6}if(stepA.paused)stepA.play().catch(()=>{})}else if(stepA&&!stepA.paused)stepA.pause()}catch(e){}};
 return{
  shots:{
   lebar:{p:[-3.8,2.1,3.6],l:[1.2,1.15,6.0],f:56,d:[.3,0,.1]},
   dekat:{p:[-2.0,1.55,6.0],l:[1.25,1.25,6.0],f:40,d:[.2,0,0]},
   pintu:{p:[-2.75,1.7,13.9],l:[-2.75,1.25,8.5],f:52,d:[0,0,-.3]}},
  tick:function(t,dt){const s=A.sc()||{},p=t%3.2,off=!!s.flick&&((p>1&&p<1.25)||(p>1.45&&p<1.9)||(p>2.1&&p<2.2));
   ls.forEach(l=>{l.intensity=off?.01:.3});
   if(AMB)AMB.intensity=off?.12:.5;
   CL1.intensity=off?.1:.9;scr.forEach(m=>{m.visible=!off});
   if(s.ghost&&off&&!wasOff)gi++;wasOff=off;if(!s.ghost)gi=-1;
   let gl=0;
   gh.forEach((g,i)=>{const on=!!s.ghost&&gi>=0&&(gi%2)===i,o=on?(off?.55:.16):0;
    fade[i]+=((o)-fade[i])*Math.min(1,dt*14);A.ghostOp(i?RIG.O:RIG.K,fade[i]);g.vis=fade[i]>.01;
    g.x=2.7-Math.min(.5,t*.08);g.z=(i?6.3:5.7)+Math.sin(t*.9+i)*.15;gl=Math.max(gl,fade[i]);
    if(g.vis)CL2.position.set(g.x-.6,1.4,g.z)});
   CL2.intensity=gl;
   let near=false,all=true;T.forEach(a=>{if(a.x<-3.9&&a.z>11.9)near=true;if(a.x<-5.75)a.vis=false;if(a.vis)all=false});
   const tgt=s.walk&&near&&!all?1.4:0;dr+=Math.sign(tgt-dr)*Math.min(Math.abs(tgt-dr),(tgt?4:2)*dt);A.setDoor(dr);A.BLACK.visible=dr>.05;
   stepSet(!!s.walk&&T.some(a=>a.vis&&a.path&&a.path.length))},
  leave:function(){stepSet(false);stepA=null;fr.forEach(r=>{r.root.visible=false});scr.forEach(m=>S.remove(m));A.ghostOp(RIG.K,0);A.ghostOp(RIG.O,0);A.setDoor(0);A.BLACK.visible=false},
  onScene:function(){}}}
CUT3D.add('kelas',stKelas);CUT3D.add('teman',stTeman);
(window.MLCut?MLCut.whenSettled():Promise.resolve()).then(()=>setTimeout(()=>{try{R.compile(envKelas().scene,A.CC)}catch(e){}},4500));
})();
