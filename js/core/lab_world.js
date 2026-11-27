(function(){
'use strict';
const TAG='[MIDNIGHT LAB][lab]';
const WATCHDOG_MS=30000;
let resolveSettled;const settledP=new Promise(r=>{resolveSettled=r});
const Lab={ready:false,settled:false,groups:{},board:null,whenSettled:()=>settledP,
 setBoard:function(){},report:function(){return Object.keys(Lab.groups).map(k=>Object.assign({id:k},Lab.groups[k]))}};
window.MLLab=Lab;
const ENV=new THREE.Box3(new THREE.Vector3(-5.7,-0.25,-15.25),new THREE.Vector3(5.7,3.95,15.25));
function matsOf(m){return Array.isArray(m.material)?m.material:[m.material]}
function assertGroup(grp,exp){
 if(exp.world)grp.updateMatrixWorld(true);
 const meshes=[];grp.traverse(o=>{if(o.isMesh)meshes.push(o)});
 if(!meshes.length)throw new Error('grup tidak berisi mesh');
 if(exp.meshes&&meshes.length!==exp.meshes)throw new Error('jumlah mesh '+meshes.length+' != '+exp.meshes);
 meshes.forEach(m=>{
  matsOf(m).forEach(x=>{if(x.userData&&x.userData.missing)throw new Error('material tidak ada di MTL: '+x.name);
   if(exp.needTexture&&x.map===null&&x.userData&&x.userData.mapUrl)throw new Error('tekstur gagal dimuat: '+x.userData.mapUrl)});
  const p=m.geometry.attributes.position;if(!p||!p.count)throw new Error('geometri kosong di '+m.name);
  if(!m.isInstancedMesh){m.geometry.computeBoundingBox();const b=exp.world?new THREE.Box3().setFromObject(m):m.geometry.boundingBox;
   if(!(ENV.containsPoint(b.min)&&ENV.containsPoint(b.max)))throw new Error('di luar ruangan lab: '+m.name+' '+b.min.toArray().map(v=>+v.toFixed(2))+' '+b.max.toArray().map(v=>+v.toFixed(2)))}
 });
 if(exp.instances){const n=meshes.reduce((a,m)=>a+(m.isInstancedMesh?m.count:0),0);if(n<exp.instances)throw new Error('instance terlalu sedikit: '+n)}
}
Lab.init=function(x){
 const S=x.S,ML=window.MLModels;
 function drawBoard(cv){const g=cv.getContext('2d'),W=cv.width,H=cv.height;
  g.clearRect(0,0,W,H);
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  return cv}
 const root=new THREE.Group();root.name='LabModels';
 const boards={};
 Lab.setBoard=function(sz,t1,t2){const b=boards[sz>0?1:-1];if(!b)return;drawBoard(b.cv);b.tex.needsUpdate=true};
 const GROUPS=[
  {id:'floorCeiling',models:['floor_ceiling'],
   build(g){
    const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#d9d9d2';c.fillRect(0,0,128,128);
    c.fillStyle='#e4e4de';c.fillRect(6,6,116,116);c.strokeStyle='#7b7b74';c.lineWidth=6;c.strokeRect(0,0,128,128);
    const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(20,54.5);tx.anisotropy=4;
    const ps=ML.parts('floor_ceiling',{setup:p=>{if(p.materialName==='plafon'){p.material.map=tx;p.material.color.set(0xffffff);p.material.emissive.set(0x15151a);p.material.needsUpdate=true}}});
    ML.mergeParts(ps).forEach(m=>g.add(m));return{meshes:2}}},
  {id:'walls',models:['wall'],
   build(g){ML.mergeParts(ML.parts('wall',{objects:/^Dinding_/})).forEach(m=>g.add(m));return{meshes:2}}},
  {id:'partition',models:['partition'],
   build(g){ML.mergeParts(ML.parts('partition')).forEach(m=>g.add(m));return{meshes:3}}},
  {id:'ac',models:['ac'],
   build(g){ML.mergeParts(ML.parts('ac')).forEach(m=>g.add(m));return{meshes:2}}},
  {id:'ceilingLamps',models:['ceiling_lamp'],
   build(g){ML.mergeParts(ML.parts('ceiling_lamp')).forEach(m=>g.add(m));return{meshes:1}}},
  {id:'blackboards',models:['blackboard'],build(g){
    ML.mergeParts(ML.parts('blackboard',{materials:'papan_bingkai'})).forEach(m=>g.add(m));
    ML.mergeParts(ML.parts('blackboard',{materials:'papan_spidol'})).forEach(m=>g.add(m));
    [['Papan_Tulis_Biru',-1],['Papan_Tulis_Kuning',1]].forEach(([obj,sz])=>{
     const cv=document.createElement('canvas');cv.width=1024;cv.height=683;drawBoard(cv);
     const tex=new THREE.CanvasTexture(cv);boards[sz]={cv:cv,tex:tex};
     const ps=ML.parts('blackboard',{objects:obj,materials:'papan_tulis',setup:p=>{p.material.map=tex;p.material.color.set(0xffffff);p.material.needsUpdate=true}});
     ML.mergeParts(ps).forEach(m=>{m.name='papan_tulis_'+(sz<0?'biru':'kuning');g.add(m)})});
    return{meshes:4}}},
  {id:'gates',models:['folding_gate'],
   build(g){
    const ps=ML.parts('folding_gate',{setup:p=>{if(p.materialName==='gerbang'){p.material.side=THREE.DoubleSide;p.material.needsUpdate=true}}});
    ML.mergeParts(ps).forEach(m=>g.add(m));return{meshes:2,needTexture:true}}},
  {id:'cabinets',models:['cabinet_body'],
   build(g){ML.mergeParts(ML.parts('cabinet_body')).forEach(m=>g.add(m));return{meshes:2}}},
  {id:'exitFrames',models:['exit_door'],
   build(g){
    const ps=ML.parts('exit_door',{objects:/^Pintu_Keluar/,materials:'pintu_bingkai'}).concat(ML.parts('exit_door',{objects:/^Jendela_Atas/}));
    ML.mergeParts(ps).forEach(m=>g.add(m));return{meshes:3}}},
  {id:'exitLeaves',models:['exit_door_leaf'],
   build(g){
    pairs=[];
    x.exitDoors.forEach(pr=>pr.forEach(pv=>{
     const w=new THREE.Group();w.position.copy(pv.position);
     ML.mergeParts(ML.parts('exit_door_leaf',{objects:pv.userData.leafSide<0?'Daun_Pintu_A':'Daun_Pintu_B'})).forEach(m=>{m.name='daun:'+m.name;w.add(m)});
     g.add(w);pairs.push([w,pv])}));
    return{meshes:16,world:true}},
   commit(){const done=[];try{pairs.forEach(([w,pv])=>{while(w.children.length){const m=w.children[0];pv.add(m);done.push([m,pv])}})}catch(e){done.forEach(([m,pv])=>pv.remove(m));throw e}}},
  {id:'cabinetDoors',models:['cabinet_door'],
   build(g){
    pairs=[];
    x.cabs.forEach(c=>{
     let shared=null;
     c.hs.forEach(h=>{
      const w=new THREE.Group();w.position.copy(h.g.position);
      ML.mergeParts(ML.parts('cabinet_door',{objects:h.side<0?'Pintu_Lemari_Kiri':'Pintu_Lemari_Kanan'})).forEach(m=>{
       const leaf=/:lemari_pintu$/.test(m.name);
       if(leaf){if(shared){m.material.dispose();m.material=shared}else shared=m.material}
       m.name='pintu_lemari:'+m.name;m.userData.role=leaf?'leaf':'handle';
       if(c.f>0)m.scale.z=-1;w.add(m)});
      g.add(w);pairs.push([w,h.g,c,shared])})});
    return{meshes:24,world:true}},
   commit(){const done=[],oldMat=new Map();
    try{pairs.forEach(([w,pv,c,shared])=>{
      while(w.children.length){const m=w.children[0];pv.add(m);done.push([m,pv]);if(m.userData.role==='handle'){(oldMat.get(c)||oldMat.set(c,{mat:c.mat,hnd:c.hnd,newHnd:[]}).get(c)).newHnd.push(m)}}
      if(!oldMat.has(c))oldMat.set(c,{mat:c.mat,hnd:c.hnd,newHnd:[]});});
     pairs.forEach(([w,pv,c,shared])=>{c.mat=shared;c.hnd=oldMat.get(c).newHnd})}
    catch(e){done.forEach(([m,pv])=>pv.remove(m));oldMat.forEach((o,c)=>{c.mat=o.mat;c.hnd=o.hnd});throw e}}},
  {id:'cabinetInterior',models:['cabinet_interior'],
   build(g){
    const mk=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,fog:false});
    ML.mergeParts(ML.parts('cabinet_interior',{setup:p=>{p.material=mk(p.materialName==='lemari_dalam_hitam'?0x000000:0x24180e)}})).forEach(m=>g.add(m));
    return{meshes:2}},
   commit(grp){const ms=[];grp.traverse(o=>{if(o.isMesh)ms.push(o)});ms.forEach(m=>x.HS.add(m))}},
  {id:'teacherDesks',models:['teacher_desk_chair'],
   build(g){ML.mergeParts(ML.parts('teacher_desk_chair')).forEach(m=>g.add(m));return{meshes:8}}},
  {id:'windows',models:['window'],
   build(g){ML.mergeParts(ML.parts('window')).forEach(m=>g.add(m));return{meshes:4}}},
  {id:'desks',models:['prototype_desk_chair_wall','prototype_desk_chair_center','prototype_desk_chair_orange'],
   build(g){
    const mk=L=>L.map(([x0,dr,z])=>new THREE.Matrix4().makeRotationY(dr<0?Math.PI:0).setPosition(x0,0,z));
    const inst=ML.createInstancer();
    inst.add(ML.parts('prototype_desk_chair_wall'),mk(x.SLw));
    inst.add(ML.parts('prototype_desk_chair_center'),mk(x.SLc));
    inst.add(ML.parts('prototype_desk_chair_orange'),mk(x.SLk));
    inst.build(g);
    return{instances:96}}}
 ];
 const state=Lab.groups;
 GROUPS.forEach(g=>{state[g.id]={state:'pending',models:g.models.slice(),ms:0,reason:''}});
 function fail(g,why){
  const st=state[g.id];if(st.state!=='pending')return;
  st.state='failed';st.reason=String(why&&why.message||why);
  console.error(TAG+' kelompok "'+g.id+'" gagal dimuat dan dilewati. Penyebab: '+st.reason);
 }
 function finish(){
  if(Lab.settled)return;
  Lab.settled=true;Lab.ready=true;clearTimeout(wd);
  const n=Object.keys(state).filter(k=>state[k].state==='model').length,f=Object.keys(state).filter(k=>state[k].state==='failed').length;
  console.log(TAG+' selesai: '+n+' kelompok dari model eksternal, '+f+' gagal.');
  resolveSettled(Lab.report());
 }
 let wd=0,pairs=[];
 if(!ML){
  console.error(TAG+' MLModels tidak aktif; ruang lab tidak dimuat.');
  S.add(root);
  GROUPS.forEach(g=>{fail(g,'MLModels tidak aktif')});
  finish();return;
 }
 S.add(root);
 wd=setTimeout(()=>{GROUPS.forEach(g=>fail(g,'timeout '+WATCHDOG_MS+' ms'));finish()},WATCHDOG_MS);
 const nextTick=()=>new Promise(r=>setTimeout(r,0));
 let chain=Promise.resolve();
 GROUPS.forEach(g=>{
  chain=chain.then(()=>{
   if(state[g.id].state!=='pending')return;
   const t0=performance.now();
   return Promise.all(g.models.map(n=>ML.load(n))).then(()=>nextTick()).then(()=>{
    if(state[g.id].state!=='pending')return;
    const grp=new THREE.Group();grp.name='lab_'+g.id;
    let exp;
    try{exp=g.build(grp);assertGroup(grp,exp);if(g.commit)g.commit(grp)}
    catch(e){ML.disposeObject(grp);throw e}
    root.add(grp);state[g.id].state='model';state[g.id].ms=Math.round(performance.now()-t0);
    state[g.id].meshes=0;if(g.commit)state[g.id].meshes=exp.meshes;else grp.traverse(o=>{if(o.isMesh)state[g.id].meshes++});
   }).catch(e=>{fail(g,e)}).then(()=>nextTick());
  });
 });
 chain.then(finish,e=>{console.error(TAG,e);finish()});
};
})();
