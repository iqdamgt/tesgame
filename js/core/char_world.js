(function(){
'use strict';
const TAG='[MIDNIGHT LAB][chars]';
const WATCHDOG_MS=30000;
let resolveSettled;const settledP=new Promise(r=>{resolveSettled=r});
const Ch={ready:false,settled:false,groups:{},whenSettled:()=>settledP,
 report:()=>Object.keys(Ch.groups).map(k=>Object.assign({id:k},Ch.groups[k]))};
window.MLChars=Ch;
const ML=()=>window.MLModels;
const isModel=id=>!!(Ch.groups[id]&&Ch.groups[id].state==='model');
function chk(c,msg){if(!c)throw new Error(msg)}
function meshesOf(root){const a=[];root.traverse(o=>{if(o.isMesh)a.push(o)});return a}
function assertMeshes(root,n,needTex){
 const ms=meshesOf(root);
 chk(ms.length>0,'grup tidak berisi mesh');
 if(n)chk(ms.length===n,'jumlah mesh '+ms.length+' != '+n);
 ms.forEach(m=>{
  (Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{
   chk(!(x.userData&&x.userData.missing),'material tidak ada di MTL: '+x.name);
   if(needTex)chk(!(x.userData&&x.userData.mapUrl&&!x.map),'tekstur gagal dimuat: '+x.userData.mapUrl)});
  const p=m.geometry.attributes.position;chk(p&&p.count>0,'geometri kosong di '+m.name);
  for(let i=0;i<p.array.length;i++)chk(isFinite(p.array[i]),'NaN pada geometri '+m.name)});
 return ms}
function assertBox(geo,mn,mx,tol,label){
 geo.computeBoundingBox();const b=geo.boundingBox;
 for(let i=0;i<3;i++){
  const a=['x','y','z'][i];
  chk(Math.abs(b.min[a]-mn[i])<=tol&&Math.abs(b.max[a]-mx[i])<=tol,label+': bbox '+a+' ['+b.min[a].toFixed(3)+','+b.max[a].toFixed(3)+'] != ['+mn[i]+','+mx[i]+']')}}
function unionBox(ms){const b=new THREE.Box3();ms.forEach(m=>{m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)});return b}
const HROLE={torso:/^01_/,head:/^02_/,armR:/^03_/,armL:/^08_/,legL:/^09_/,legR:/^10_/};
const HPIV={torso:[0,1.05,0],head:[0,1.4,0],armR:[0.345,1.4,0],armL:[-0.345,1.4,0],legL:[-0.115,0.7,0],legR:[0.115,0.7,0]};
const HBOX={torso:[[-0.23,-0.35,-0.115],[0.23,0.35,0.115]],head:[[-0.23,0,-0.23],[0.23,0.46,0.23]],
 armR:[[-0.115,-0.7,-0.115],[0.115,0,0.115]],armL:[[-0.115,-0.7,-0.115],[0.115,0,0.115]],
 legL:[[-0.115,-0.7,-0.115],[0.115,0,0.115]],legR:[[-0.115,-0.7,-0.115],[0.115,0,0.115]]};
let HGEO=null;
function humanTemplate(){
 if(HGEO)return HGEO;
 const out={};
 Object.keys(HROLE).forEach(r=>{
  const ps=ML().parts('player',{objects:HROLE[r]});
  chk(ps.length===1,'peran "'+r+'" harus tepat 1 potongan (ada '+ps.length+')');
  const p=ps[0],pv=HPIV[r];
  p.geometry.translate(-pv[0],-pv[1],-pv[2]);
  assertBox(p.geometry,HBOX[r][0],HBOX[r][1],0.006,'player/'+r);
  out[r]={geometry:p.geometry,material:p.material}});
 HGEO=out;return out}
function dressHumanModel(rig,opts){
 const T=humanTemplate(),made=[];
 Object.keys(HROLE).forEach(r=>{
  if(r==='head'&&!(opts&&opts.head))return;
  const pv=rig[r];if(!pv)return;
  const m=new THREE.Mesh(T[r].geometry,T[r].material.clone());m.name='player:'+r;pv.add(m);made.push(m);
  if(r==='armR'&&opts&&opts.tvArm){const m2=new THREE.Mesh(T[r].geometry,m.material);m2.name='player:armR_view';opts.tvArm.add(m2);made.push(m2)}});
 return made}
let TGEO=null;
function torchTemplate(){
 if(TGEO)return TGEO;
 const ps=ML().mergeParts(ML().parts('flashlight'));
 chk(ps.length===4,'flashlight harus 4 material (ada '+ps.length+')');
 TGEO=ps.map(m=>({geometry:m.geometry,material:m.material,name:m.name}));
 return TGEO}
function dressTorchModel(g){
 const made=torchTemplate().map(t=>{const m=new THREE.Mesh(t.geometry,t.material.clone());m.name=t.name;g.add(m);return m});
 return made}
let PGEO=null,KGEO=null;
const latePapers=[];
Ch.dressHuman=function(rig,opts){
 if(isModel('avatarAssets')){
  try{dressHumanModel(rig,opts);return 'model'}catch(e){console.error(TAG,'avatar dari model gagal:',e.message)}}
 return 'none'};
Ch.torch=function(){
 const g=new THREE.Group();
 if(isModel('avatarAssets')){try{dressTorchModel(g);return g}catch(e){console.error(TAG,'senter dari model gagal:',e.message);while(g.children.length)g.remove(g.children[0])}}
 return g};
Ch.keyVisual=function(g){
 if(isModel('key')){try{const ps=ML().mergeParts(ML().parts('key'));ps.forEach(m=>g.add(m));return 'model'}catch(e){console.error(TAG,'kunci dari model gagal:',e.message)}}
 return 'none'};
Ch.paper=function(mat){
 if(isModel('paper')&&PGEO)return new THREE.Mesh(PGEO,mat);
 const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);
 if(!Ch.settled)latePapers.push(m);
 return m};
function groups(x){
 const GM=x.GM;
 return [
 {id:'ghosts',models:['ghost_trish','ghost_onni'],build(g){
   const texs=[null,null],roots=[];
   [['ghost_trish',0],['ghost_onni',1]].forEach(([name,k])=>{
    const o=GM[k],root=new THREE.Group();root.name='hantu_'+k;
    const tgt={mat_1:o.cloth,mat_2:o.skin,mat_3:o.faceMat};
    const ps=ML().parts(name,{setup:p=>{
     const t=tgt[p.materialName];chk(t,name+': material tak dikenal '+p.materialName);
     if(p.materialName==='mat_3'){chk(p.material.map,name+': tekstur wajah belum dimuat');texs[k]=p.material.map}
     else{t.color.copy(p.material.color);t.emissive.copy(p.material.emissive)}
     p.material.dispose();p.material=t}});
    const ms=ML().mergeParts(ps);ms.forEach(m=>root.add(m));
    chk(ms.length===3,name+': harus 3 mesh (ada '+ms.length+')');
    const face=ms.find(m=>m.material===o.faceMat);face.geometry.computeBoundingBox();
    chk(Math.abs(face.geometry.boundingBox.min.z-0.25)<0.006&&Math.abs(face.geometry.boundingBox.max.z-0.25)<0.006,name+': wajah tidak di sisi +z');
    const b=unionBox(ms);
    chk(Math.abs(b.min.x+0.45)<0.006&&Math.abs(b.max.x-0.45)<0.006&&Math.abs(b.min.y)<0.006&&Math.abs(b.max.y-1.95)<0.006&&Math.abs(b.max.z-0.25)<0.006&&Math.abs(b.min.z+0.25)<0.006,name+': ukuran tubuh hantu tidak sesuai');
    g.add(root);roots.push(root)});
   g.userData.texs=texs;g.userData.roots=roots;return{meshes:6}},
  commit(g){
   g.userData.roots.forEach((root,k)=>{while(root.children.length)GM[k].GH.add(root.children[0])});
   x.faceTex[0]=g.userData.texs[0];x.faceTex[1]=g.userData.texs[1];
   GM.forEach((o,k)=>x.setGhost(o.face,k))}},
 {id:'playerBody',models:['player'],build(g){
   const tmp={torso:new THREE.Group(),armL:new THREE.Group(),armR:new THREE.Group(),legL:new THREE.Group(),legR:new THREE.Group()},tv=new THREE.Group();
   Object.keys(tmp).forEach(k=>g.add(tmp[k]));g.add(tv);
   dressHumanModel(tmp,{tvArm:tv});
   assertMeshes(g,6,true);g.userData.tmp=tmp;g.userData.tv=tv;return{meshes:6}},
  commit(g){
   const mv=(from,to)=>{while(from.children.length)to.add(from.children[0])};
   ['torso','armL','armR','legL','legR'].forEach(k=>mv(g.userData.tmp[k],x.rig[k]));mv(g.userData.tv,x.tvArm)}},
 {id:'torchView',models:['flashlight'],build(g){
   const ms=dressTorchModel(g);assertMeshes(g,4,false);
   const b=unionBox(ms);chk(Math.abs(b.min.z+0.151)<0.004&&Math.abs(b.max.z-0.12)<0.004,'flashlight: panjang senter tidak sesuai');
   const lens=ms.find(m=>m.material.userData&&m.material.userData.mtlName==='mat_4');
   chk(lens&&lens.material.isMeshBasicMaterial&&lens.material.fog===false,'flashlight: lensa harus MeshBasicMaterial fog:false');
   return{meshes:4}},
  commit(g){while(g.children.length)x.TVM.add(g.children[0])}},
 {id:'avatarAssets',models:['player','flashlight'],build(g){
   const rig={torso:new THREE.Group(),head:new THREE.Group(),armL:new THREE.Group(),armR:new THREE.Group(),legL:new THREE.Group(),legR:new THREE.Group()};
   Object.keys(rig).forEach(k=>g.add(rig[k]));
   dressHumanModel(rig,{head:true});dressTorchModel(g);assertMeshes(g,6+4,true);
   return{meshes:10}}},
 {id:'key',models:['key'],build(g){
   const ps=ML().mergeParts(ML().parts('key'));ps.forEach(m=>g.add(m));
   const ms=assertMeshes(g,1,false);
   chk(ms[0].material.isMeshBasicMaterial&&ms[0].material.color.getHex()===0xffd24a,'key: material harus MeshBasicMaterial 0xffd24a');
   const b=unionBox(ms);chk(Math.abs(b.min.x+0.045)<0.004&&Math.abs(b.max.x-0.135)<0.004&&b.max.y<0.02&&b.min.y>-0.02,'key: ukuran tidak sesuai');
   return{meshes:1}}},
 {id:'paper',models:['question_sheet'],build(g){
   const ps=ML().parts('question_sheet');chk(ps.length===1,'question_sheet harus 1 potongan');
   const m=new THREE.Mesh(ps[0].geometry,ps[0].material);g.add(m);assertMeshes(g,1,false);
   assertBox(ps[0].geometry,[-0.11,-0.005,-0.08],[0.11,0.005,0.08],0.004,'question_sheet');
   g.userData.geo=ps[0].geometry;return{meshes:1}},
  commit(g){
   PGEO=g.userData.geo;
   if(x.paperMat){const src=g.children[0].material;x.paperMat.color.copy(src.color);x.paperMat.emissive.copy(src.emissive);x.paperMat.needsUpdate=true}
   latePapers.splice(0).forEach(p=>{if(p.parent||true){p.geometry.dispose();p.geometry=PGEO}})}}
 ];
}
Ch.init=function(x){
 const M=ML();
 const GR=groups(x),state=Ch.groups;
 GR.forEach(g=>{state[g.id]={state:'pending',models:g.models.slice(),ms:0,reason:''}});
 let wd=0;
 function fail(g,why){
  const st=state[g.id];if(st.state!=='pending')return;
  st.state='failed';st.reason=String(why&&why.message||why);
  console.error(TAG+' kelompok "'+g.id+'" gagal dimuat dan dilewati. Penyebab: '+st.reason);
 }
 function finish(){
  if(Ch.settled)return;
  Ch.settled=true;Ch.ready=true;clearTimeout(wd);
  const n=Object.keys(state).filter(k=>state[k].state==='model').length,f=Object.keys(state).filter(k=>state[k].state==='failed').length;
  console.log(TAG+' selesai: '+n+' kelompok dari model eksternal, '+f+' gagal.');
  resolveSettled(Ch.report());
 }
 if(!M){
  console.error(TAG+' MLModels tidak aktif; karakter, hantu, dan objek tidak dimuat.');
  GR.forEach(g=>{fail(g,'MLModels tidak aktif')});
  latePapers.length=0;
  finish();return;
 }
 wd=setTimeout(()=>{GR.forEach(g=>fail(g,'timeout '+WATCHDOG_MS+' ms'));finish()},WATCHDOG_MS);
 const nextTick=()=>new Promise(r=>setTimeout(r,0));
 let chain=Promise.resolve();
 GR.forEach(g=>{
  chain=chain.then(()=>{
   if(state[g.id].state!=='pending')return;
   const t0=performance.now();
   return Promise.all(g.models.map(n=>M.load(n))).then(()=>nextTick()).then(()=>{
    if(state[g.id].state!=='pending')return;
    const grp=new THREE.Group();grp.name='char_'+g.id;
    try{const exp=g.build(grp);if(g.commit)g.commit(grp);state[g.id].meshes=exp&&exp.meshes||0}
    catch(e){try{M.disposeObject(grp)}catch(_){}throw e}
    state[g.id].state='model';state[g.id].ms=Math.round(performance.now()-t0);
   }).catch(e=>{fail(g,e)}).then(()=>nextTick());
  });
 });
 chain.then(finish,e=>{console.error(TAG,e);finish()});
};
})();
