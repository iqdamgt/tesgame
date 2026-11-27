(function(){
'use strict';
const TAG='[MIDNIGHT LAB][cut]';
const WATCHDOG_MS=30000;
let resolveSettled;const settledP=new Promise(r=>{resolveSettled=r});
let resolveEnding;const endingP=new Promise(r=>{resolveEnding=r});
const PREFETCH_DELAY_MS=1000;
const Cw={ready:false,settled:false,endingSettled:false,groups:{},whenSettled:()=>settledP,whenEndingSettled:()=>endingP,prefetchEnding:()=>endingP,
 report:()=>Object.keys(Cw.groups).map(k=>Object.assign({id:k},Cw.groups[k]))};
window.MLCut=Cw;
const ML=()=>window.MLModels;
const state=k=>Cw.groups[k]&&Cw.groups[k].state;
const isModel=k=>state(k)==='model';
function chk(c,msg){if(!c)throw new Error(msg)}
function meshesOf(root){const a=[];root.traverse(o=>{if(o.isMesh)a.push(o)});return a}
function assertGeo(geo,label){
 const p=geo.attributes.position;chk(p&&p.count>0,'geometri kosong: '+label);
 for(let i=0;i<p.array.length;i++)chk(isFinite(p.array[i]),'NaN pada geometri '+label)}
function assertMat(m,label,needTex){
 chk(!(m.userData&&m.userData.missing),'material tidak ada di MTL: '+label+'/'+m.name);
 if(needTex)chk(!(m.userData&&m.userData.mapUrl&&!m.map),'tekstur gagal dimuat: '+m.userData.mapUrl)}
function assertBox(geo,mn,mx,tol,label){
 geo.computeBoundingBox();const b=geo.boundingBox;
 for(let i=0;i<3;i++){const a=['x','y','z'][i];
  chk(Math.abs(b.min[a]-mn[i])<=tol&&Math.abs(b.max[a]-mx[i])<=tol,label+': bbox '+a+' ['+b.min[a].toFixed(3)+','+b.max[a].toFixed(3)+'] != ['+mn[i]+','+mx[i]+']')}}
const PIV={torso:[0,1.05,0],head:[0,1.4,0],armR:[.345,1.4,0],armL:[-.345,1.4,0],legL:[-.115,.7,0],legR:[.115,.7,0]};
const BOX={torso:[[-.23,-.35,-.115],[.23,.35,.115]],head:[[-.23,0,-.23],[.23,.46,.23]],
 armR:[[-.115,-.7,-.115],[.115,0,.115]],armL:[[-.115,-.7,-.115],[.115,0,.115]],legL:[[-.115,-.7,-.115],[.115,0,.115]],legR:[[-.115,-.7,-.115],[.115,0,.115]]};
const ROLES_PLAYER={torso:/^01_/,head:/^02_/,armR:/^03_/,armL:/^08_/,legL:/^09_/,legR:/^10_/};
const ROLES_STD={torso:/^01_/,armL:/^02_/,armR:/^03_/,legL:/^04_/,legR:/^05_/,head:/^06_/};
const HUMANS={luky:{model:'player',roles:ROLES_PLAYER},guru:{model:'teacher',roles:ROLES_STD},
 teman1:{model:'friend1',roles:ROLES_STD},teman2:{model:'friend2',roles:ROLES_STD},teman3:{model:'friend3',roles:ROLES_STD}};
function buildHuman(id){
 const H=HUMANS[id],tpl={},all=[];
 Object.keys(H.roles).forEach(r=>{
  const ps=ML().parts(H.model,{objects:H.roles[r]});
  chk(ps.length===1,H.model+': peran "'+r+'" harus tepat 1 potongan (ada '+ps.length+')');
  const p=ps[0],pv=PIV[r];
  p.geometry.translate(-pv[0],-pv[1],-pv[2]);
  assertBox(p.geometry,BOX[r][0],BOX[r][1],.006,H.model+'/'+r);assertGeo(p.geometry,H.model+'/'+r);assertMat(p.material,H.model+'/'+r,true);
  chk(p.material.map,H.model+'/'+r+': tekstur belum dimuat');
  tpl[r]={geometry:p.geometry,material:p.material};all.push(p)});
 return tpl}
function dressHuman(rig,tpl){
 const P=rig.parts;
 Object.keys(tpl).forEach(r=>{
  const m=P[r];m.geometry=tpl[r].geometry;m.material=tpl[r].material.clone();m.visible=true;
  m.position.set(0,r==='torso'?1.05:0,0);m.name='cut:'+r});
 rig.setExpr=function(){};rig.source='model'}
const GH_SCALE=2.0832/1.9;
const GJ={'01':['legR',[.13,.7,0]],'02':['legL',[-.13,.7,0]],'03':['torso',[0,1.075,0]],'04':['armR',[.35,1.45,0]],'05':['armL',[-.35,1.45,0]],'06':['head',[0,1.45,0]]};
const GBOX={legL:[[-.11,-.7,-.11],[.11,0,.11]],legR:[[-.11,-.7,-.11],[.11,0,.11]],torso:[[-.25,-.375,-.125],[.25,.375,.125]],
 armL:[[-.1,-.7,-.1],[.1,0,.1]],armR:[[-.1,-.7,-.1],[.1,0,.1]],head:[[-.25,0,-.25],[.25,.5,.25]]};
const GHOSTS={trish:'ghost_trish',onni:'ghost_onni'};
function buildGhost(id){
 const name=GHOSTS[id],all=ML().parts(name),tpl={};
 const hd=ML().mergeParts(all.filter(p=>/^06_/.test(p.object))),
  ps=all.filter(p=>!/^06_/.test(p.object)).concat(hd.map(m=>({object:'06_kepala',materialName:m.name.split(':')[1],geometry:m.geometry,material:m.material})));
 chk(hd.length===2,name+': kepala harus 2 material (ada '+hd.length+')');
 chk(ps.length===7,name+': harus 7 potongan (5 objek + kepala 2 material), ada '+ps.length);
 ps.forEach(p=>{
  const key=/^(\d\d)_/.exec(p.object);chk(key&&GJ[key[1]],name+': objek tak dikenal '+p.object);
  const role=GJ[key[1]][0],j=GJ[key[1]][1];
  p.geometry.rotateY(Math.PI);p.geometry.translate(-j[0],-j[1],-j[2]);
  assertGeo(p.geometry,name+'/'+p.object);assertMat(p.material,name+'/'+p.object,p.materialName==='mat_3');
  const k=role+(role==='head'?':'+p.materialName:'');chk(!tpl[k],name+': peran ganda '+k);
  tpl[k]={geometry:p.geometry,material:p.material,role:role}});
 Object.keys(GBOX).forEach(r=>{chk(tpl[r]||tpl[r+':mat_2'],name+': peran '+r+' hilang')});
 ['legL','legR','armL','armR'].forEach(r=>assertBox(tpl[r].geometry,GBOX[r][0],GBOX[r][1],.006,name+'/'+r));
 assertBox(tpl.torso.geometry,GBOX.torso[0],GBOX.torso[1],.006,name+'/torso');
 assertBox(tpl['head:mat_2'].geometry,[-.25,0,-.25],[.25,.5,.25],.006,name+'/head skin');
 const f=tpl['head:mat_3'];chk(f,name+': wajah (mat_3) hilang');f.geometry.computeBoundingBox();
 chk(Math.abs(f.geometry.boundingBox.min.z+.25)<.006&&Math.abs(f.geometry.boundingBox.max.z+.25)<.006,name+': wajah harus di sisi -z rig cutscene');
 chk(f.material.map,name+': tekstur wajah belum dimuat');
 return tpl}
function dressGhost(rig,tpl){
 const P=rig.parts,k=new THREE.MeshLambertMaterial({color:tpl.torso.material.color.clone(),emissive:tpl.torso.material.emissive.clone()}),
  b=new THREE.MeshLambertMaterial({color:tpl['head:mat_2'].material.color.clone(),emissive:tpl['head:mat_2'].material.emissive.clone()}),
  fm=new THREE.MeshBasicMaterial({map:tpl['head:mat_3'].material.map,color:0xffffff});
 const mats=[k,b,fm];mats.forEach(m=>{m.transparent=true;m.opacity=0});
 ['torso','armL','armR','legL','legR'].forEach(r=>{const m=P[r];m.geometry=tpl[r].geometry;m.material=k;m.visible=true;m.position.set(0,r==='torso'?1.05:0,0);m.name='cut:'+r});
 const h=P.head;h.geometry=tpl['head:mat_2'].geometry;h.material=b;h.visible=true;h.position.set(0,0,0);h.name='cut:head';
 const face=new THREE.Mesh(tpl['head:mat_3'].geometry,fm);face.name='cut:head_wajah';rig.head.add(face);rig.parts.headFace=face;
 rig.mats=mats;rig.root.scale.setScalar(GH_SCALE);rig.setExpr=function(){};rig.source='model'}
const CLASS_OBJECTS=52;
let CLS=null;
function buildClassroom(){
 const ps=ML().parts('classroom_complete');
 const names=new Set(ps.map(p=>p.object));
 chk(names.size===CLASS_OBJECTS,'classroom_complete: '+names.size+' objek != '+CLASS_OBJECTS);
 ['Lantai','Plafon','Pintu_Daun','Lubang_Pintu_Gelap','Papan_Tulis_Permukaan','Papan_Tulis_Bingkai','Kursi_Guru','Meja_Guru','Pensil','Kertas_Di_Meja_Luky','Lampu_Plafon_03','Jendela_03','Meja_Siswa_16','Kursi_Siswa_16']
  .forEach(n=>chk(names.has(n),'classroom_complete: objek "'+n+'" hilang'));
 ps.forEach(p=>{assertGeo(p.geometry,'classroom/'+p.object);assertMat(p.material,'classroom/'+p.object,true)});
 const board=ps.filter(p=>p.object==='Papan_Tulis_Permukaan');chk(board.length===1,'papan tulis harus 1 potongan');
 assertBox(board[0].geometry,[-1.35,1.0,-4.58],[1.35,2.793,-4.58],.01,'papan');
 const doorP=ps.filter(p=>p.object==='Pintu_Daun');chk(doorP.length===2,'Pintu_Daun harus 2 material (daun + kuningan)');
 doorP.forEach(p=>p.geometry.translate(-4.22,0,-2.7));
 const darkP=ps.filter(p=>p.object==='Lubang_Pintu_Gelap');chk(darkP.length===1,'Lubang_Pintu_Gelap harus 1 potongan');
 const rest=ps.filter(p=>p.object!=='Pintu_Daun'&&p.object!=='Lubang_Pintu_Gelap'&&p.object!=='Papan_Tulis_Permukaan');
 const statics=ML().mergeParts(rest);
 const tris=ps.reduce((n,p)=>n+p.tris,0);
 return{doorParts:doorP,dark:darkP[0],board:board[0],statics:statics,count:names.size,tris:tris}}
function dressClassroom(sc,E){
 CLS.statics.forEach(m=>{const c=new THREE.Mesh(m.geometry,m.material);c.name=m.name;c.userData.mlabParts=m.userData.mlabParts;sc.add(c)});
 CLS.doorParts.forEach(p=>{const c=new THREE.Mesh(p.geometry,p.material);c.name='kelas:pintu:'+p.materialName;E.door.add(c)});
 const d=new THREE.Mesh(CLS.dark.geometry,CLS.dark.material);d.name='kelas:lubang_pintu';E.dark.add(d);
 const b=new THREE.Mesh(CLS.board.geometry,CLS.board.material);b.name='kelas:papan';E.board.add(b);E.source='model'}
let PR=null;
function buildProps(){
 const rp=ML().parts('remedial_paper'),rc=ML().parts('report_card'),sc=ML().parts('friend_lab_screen'),zz=ML().parts('z_effect');
 chk(rp.length===1&&rc.length===1,'kertas/rapor harus 1 potongan');
 assertBox(rp[0].geometry,[-.11,-.01,-.15],[.11,.01,.15],.004,'remedial_paper');assertBox(rc[0].geometry,[-.11,-.01,-.15],[.11,.01,.15],.004,'report_card');
 chk(sc.length===3,'friend_lab_screen harus 3 layar (ada '+sc.length+')');
 const scr=sc.slice().sort((a,b)=>a.object<b.object?-1:1);
 [4.92,5.77,6.62].forEach((z,i)=>assertBox(scr[i].geometry,[.33,.86,z],[.33,1.14,z+.46],.01,'layar teman '+(i+1)));
 chk(zz.length===1&&zz[0].material.map,'z_effect harus 1 potongan bertekstur');
 zz[0].geometry.translate(-2.62,-1.7,-3.5);assertBox(zz[0].geometry,[-.15,-.15,0],[.15,.15,0],.006,'z_effect');
 [rp[0],rc[0]].forEach(p=>{assertGeo(p.geometry,p.object);assertMat(p.material,p.object,false)});
 return{remedial:rp[0],rapor:rc[0],screens:scr,z:zz[0]}}
const OFFICE_OBJECTS=18;
let OFF=null;
function buildOffice(){
 const ps=ML().parts('office_complete'),names=new Set(ps.map(p=>p.object));
 chk(names.size===OFFICE_OBJECTS,'office_complete: '+names.size+' objek != '+OFFICE_OBJECTS);
 ['Lantai','Plafon','Dinding_Belakang','Jendela_Langit_Malam','Bulan','Rak_Buku','Buku_36_Buah','Meja_Guru','Kursi_Guru','Laptop','Tumpukan_Kertas','Lampu_Meja']
  .forEach(n=>chk(names.has(n),'office_complete: objek "'+n+'" hilang'));
 ps.forEach(p=>{assertGeo(p.geometry,'office/'+p.object);assertMat(p.material,'office/'+p.object,false)});
 const by=n=>{const u=new THREE.Box3();ps.filter(p=>p.object===n).forEach(p=>{p.geometry.computeBoundingBox();u.union(p.geometry.boundingBox)});return{computeBoundingBox(){},boundingBox:u}};
 assertBox(by('Lantai'),[-3.5,-.1,-3.5],[3.5,0,3.5],.01,'kantor lantai');
 assertBox(by('Meja_Guru'),[-.95,0,-1.12],[.95,.78,-.28],.01,'kantor meja');
 assertBox(by('Lampu_Meja'),[.41,.78,-1.04],[.79,1.24,-.66],.02,'kantor lampu');
 return{statics:ML().mergeParts(ps),count:names.size,tris:ps.reduce((n,p)=>n+p.tris,0)}}
function dressOffice(sc){OFF.statics.forEach(m=>{const c=new THREE.Mesh(m.geometry,m.material);c.name=m.name;sc.add(c)})}
Cw.office=function(sc){
 const apply=()=>{
  if(isModel('kantor')){dressOffice(sc);return}
  throw new Error('model kantor tidak tersedia (tanpa cadangan JS)')};
 if(Cw.groups.kantor&&Cw.groups.kantor.state!=='pending')now('kantor',apply);else pend.push({id:'kantor',apply:apply})};
let BLK=null;
function buildBlackPanel(){
 const ps=ML().parts('lab_black_panel');
 chk(ps.length===1,'lab_black_panel: harus 1 potongan (ada '+ps.length+')');
 const p=ps[0];assertGeo(p.geometry,'lab_black_panel');assertMat(p.material,'lab_black_panel',false);
 chk(p.object==='Panel_Gelap_Pintu_Lab','lab_black_panel: nama objek '+p.object);
 assertBox(p.geometry,[-5.495,0,12.395],[-5.475,2.405,13.605],.002,'panel gelap');
 chk(p.material.color.getHex()===0,'panel gelap harus hitam');
 return{part:p,tris:p.tris}}
Cw.blackPanel=function(g){
 const apply=()=>{
  if(isModel('panel')){const m=new THREE.Mesh(BLK.part.geometry,new THREE.MeshBasicMaterial({color:0x000000}));m.name='panel_gelap_pintu_lab';g.add(m);return}
  throw new Error('model lab_black_panel tidak tersedia (tanpa cadangan JS)')};
 if(Cw.groups.panel&&Cw.groups.panel.state!=='pending')now('panel',apply);else pend.push({id:'panel',apply:apply})};
const PHONE_OBJECTS=18;
let PHN=null;
function buildPhone(){
 const ps=ML().parts('phone'),names=new Set(ps.map(p=>p.object));
 chk(names.size===PHONE_OBJECTS,'phone: '+names.size+' objek != '+PHONE_OBJECTS);
 ['Rangka','Layar','Kaca_Belakang','Plato_Kamera','Lensa_Cincin_1','Lensa_Kaca_3','Lampu_Kilat','Sensor_Lidar','Tombol_Daya','Tombol_Aksi'].forEach(n=>chk(names.has(n),'phone: objek "'+n+'" hilang'));
 ps.forEach(p=>{assertGeo(p.geometry,'phone/'+p.object);assertMat(p.material,'phone/'+p.object,false)});
 const fr=ps.filter(p=>p.object==='Rangka');chk(fr.length===1,'phone: Rangka harus 1 potongan');
 assertBox(fr[0].geometry,[-.015,-.075,-.0359],[-.001,.075,.0359],.0008,'phone rangka');
 const pl=ps.filter(p=>p.object==='Plato_Kamera')[0];pl.geometry.computeBoundingBox();chk(pl.geometry.boundingBox.max.x>.003&&pl.geometry.boundingBox.max.x<.0045,'phone: plato kamera harus menonjol ke +x (punggung)');
 const sc=ps.filter(p=>p.object==='Layar')[0];sc.geometry.computeBoundingBox();chk(sc.geometry.boundingBox.max.x<-.0139,'phone: layar harus di sisi -x (menghadap kepala)');
 return{statics:ML().mergeParts(ps),count:names.size,tris:ps.reduce((n,p)=>n+p.tris,0)}}
Cw.phone=function(ph){
 const apply=()=>{
  if(isModel('phone')){PHN.statics.forEach(m=>{const c=new THREE.Mesh(m.geometry,m.material);c.name='ponsel:'+m.name;ph.add(c)});return}
  throw new Error('model ponsel tidak tersedia (tanpa cadangan JS)')};
 if(Cw.groups.phone&&Cw.groups.phone.state!=='pending')now('phone',apply);else pend.push({id:'phone',apply:apply})};
const LE_PARTS={
 '01':[[0,1.05,0],[.23,.35,.115],'torso'],'02':[[0,1.63,0],[.23,.23,.23],'head'],
 '03':[[.345,1.225,0],[.115,.175,.115],'armR_u'],'04':[[.345,.875,0],[.115,.175,.115],'armR_l'],
 '05':[[-.345,1.225,0],[.115,.175,.115],'armL_u'],'06':[[-.345,.875,0],[.115,.175,.115],'armL_l'],
 '07':[[-.115,.525,0],[.115,.175,.115],'legL_u'],'08':[[-.115,.175,0],[.115,.175,.115],'legL_l'],
 '09':[[.115,.525,0],[.115,.175,.115],'legR_u'],'10':[[.115,.175,0],[.115,.175,.115],'legR_l']};
let LE=null;
function buildLukyEnd(){
 const ps=ML().parts('player_ending'),tpl={};
 chk(ps.length===10,'player_ending: harus 10 potongan (ada '+ps.length+')');
 ps.forEach(p=>{
  const k=/^(\d\d)_/.exec(p.object),d=k&&LE_PARTS[k[1]];chk(d,'player_ending: objek tak dikenal '+p.object);
  chk(!tpl[d[2]],'player_ending: peran ganda '+d[2]);
  p.geometry.translate(-d[0][0],-d[0][1],-d[0][2]);
  assertGeo(p.geometry,'player_ending/'+p.object);assertMat(p.material,'player_ending/'+p.object,true);chk(p.material.map,'player_ending/'+p.object+': tekstur belum dimuat');
  assertBox(p.geometry,[-d[1][0],-d[1][1],-d[1][2]],d[1],.006,'player_ending/'+d[2]);
  tpl[d[2]]={geometry:p.geometry,material:p.material,mat:p.materialName}});
 Object.keys(LE_PARTS).forEach(k=>chk(tpl[LE_PARTS[k][2]],'player_ending: peran '+LE_PARTS[k][2]+' hilang'));
 return tpl}
Cw.dressLukyEnd=function(J){
 J.source='pending';
 const apply=()=>{
  if(isModel('lukyEnd')){
   try{
    const mats={},mm=t=>mats[t.mat]||(mats[t.mat]=t.material.clone()),T=LE,
     slots=[[J.torso,'torso'],[J.head,'head'],[J.arms[0].mu,'armL_u'],[J.arms[0].ml,'armL_l'],[J.arms[1].mu,'armR_u'],[J.arms[1].ml,'armR_l'],
      [J.legs[0].mu,'legL_u'],[J.legs[0].ml,'legL_l'],[J.legs[1].mu,'legR_u'],[J.legs[1].ml,'legR_l']];
    slots.forEach(s=>chk(s[0]&&s[0].isMesh,'mesh rig ending "'+s[1]+'" tidak ada'));
    slots.forEach(s=>{const m=s[0],t=T[s[1]];if(m.geometry)m.geometry.dispose();m.geometry=t.geometry;m.material=mm(t);m.name='lukyEnd:'+s[1]});
    J.source='model';return}
   catch(e){console.error(TAG,'Luky ending dari model gagal:',e.message)}}
  J.source='failed'};
 if(Cw.groups.lukyEnd&&Cw.groups.lukyEnd.state!=='pending')apply();else pend.push({id:'lukyEnd',apply:apply});
 return J};
const LP_ROLES={torso:['Torso',/Luky_Torso$/],head:['Kepala',/Luky_Kepala$/],armR:['Lengan_Kanan',/Luky_Lengan_Kanan$/],armL:['Lengan_Kiri',/Luky_Lengan_Kiri$/],
 legL:['Kaki_Kiri',/Luky_Kaki_Kiri$/],legR:['Kaki_Kanan',/Luky_Kaki_Kanan$/]};
function buildLukyPose(model){
 const pv=window.LUKY_RIGS&&LUKY_RIGS[model]&&LUKY_RIGS[model].pivots;chk(pv,model+': pivot tidak ada di luky_rigs.js');
 const ps=ML().parts(model,{objects:/Luky_/}),tpl={};
 chk(ps.length===6,model+': bagian Luky harus 6 (ada '+ps.length+')');
 ps.forEach(p=>{
  const r=Object.keys(LP_ROLES).find(k=>LP_ROLES[k][1].test(p.object));chk(r,model+': objek tak dikenal '+p.object);chk(!tpl[r],model+': peran ganda '+r);
  const v=pv[LP_ROLES[r][0]];chk(v,model+': pivot '+r+' hilang');
  p.geometry.translate(-v[0],-v[1],-v[2]);assertGeo(p.geometry,model+'/'+r);assertMat(p.material,model+'/'+r,true);chk(p.material.map,model+'/'+r+': tekstur belum dimuat');
  tpl[r]={geometry:p.geometry,material:p.material,pivot:v}});
 Object.keys(LP_ROLES).forEach(r=>chk(tpl[r],model+': peran '+r+' hilang'));
 return tpl}
function mountLukyPose(tpl,root){
 const o={root:root,parts:{}};
 Object.keys(tpl).forEach(r=>{
  const g=new THREE.Group(),t=tpl[r];g.position.set(t.pivot[0],t.pivot[1],t.pivot[2]);g.name='luky:'+r;
  const m=new THREE.Mesh(t.geometry,t.material.clone());m.name='luky:'+r+':mesh';g.add(m);root.add(g);o[r]=g;o.parts[r]=m});
 return o}
const POSE_TPL={};
Cw.poseRig=function(model,gid){
 const root=new THREE.Group();root.rotation.order='YXZ';
 const rig={root:root,parts:{},kind:model,source:'pending',phone:new THREE.Object3D(),setExpr:function(){}};rig.phone.visible=false;
 const apply=()=>{
  if(!isModel(gid)||!POSE_TPL[model]){rig.source='failed';return}
  try{const o=mountLukyPose(POSE_TPL[model],root);['head','armL','armR','legL','legR','parts'].forEach(k=>{rig[k]=o[k]});rig.torso=o.parts.torso;rig.source='model'}
  catch(e){rig.source='failed';console.error(TAG,'rig '+model+' gagal dipasang:',e.message)}};
 if(Cw.groups[gid]&&Cw.groups[gid].state!=='pending')apply();else pend.push({id:gid,apply:apply});
 return rig};
const END={};
const END_GID={vespa:'endMotor',jalan:'endJalan',luky:'endRumahLuky',kiri:'endRumahKiri',kanan:'endRumahKanan',lingk:'endLingkungan',kamar:'endKamar',langit:'endLangit'};
const DBL=()=>THREE.DoubleSide;
const SIDE2=/^(siding_|polos_|papan_|semak_|warna_6b3a18)/;
const fixSides=p=>{if(SIDE2.test(p.materialName))p.material.side=DBL()};
function unionBox(ps){const u=new THREE.Box3();ps.forEach(p=>{p.geometry.computeBoundingBox();u.union(p.geometry.boundingBox)});return{computeBoundingBox(){},boundingBox:u}}
function checkAll(ps,label,needTex){ps.forEach(p=>{assertGeo(p.geometry,label+'/'+p.object);assertMat(p.material,label+'/'+p.object,needTex!==false)})}
function objSet(ps){return new Set(ps.map(p=>p.object))}
function meshOf(m,parent,name){const c=new THREE.Mesh(m.geometry,m.material.clone());c.name=name||('end:'+(m.name||''));if(parent)parent.add(c);return c}
function mountAll(list,parent,pre){return list.map(m=>meshOf(m,parent,pre+m.name))}
const VESPA_O={g:[0,0,0],steer:[0,0,-.45],fw:[0,.19,-.6],rw:[0,.19,.58]};
function buildVespaEnd(){
 const ps=ML().parts('luky_motor',{objects:/^[0-3]\d_/,setup:p=>{if(p.materialName==='mat_6')p.material=new THREE.MeshBasicMaterial({name:p.materialName,color:p.material.color.clone()})}});chk(ps.length===39,'motorbike: harus 39 potongan (ada '+ps.length+')');
 const by={g:[],steer:[],fw:[],rw:[]};
 ps.forEach(p=>{const m=/^(\d\d)_/.exec(p.object);chk(m,'motorbike: nama objek '+p.object);const n=+m[1],r=n<=13?'g':n<=29?'steer':n<=34?'fw':'rw',o=VESPA_O[r];
  p.geometry.translate(-o[0],-o[1],-o[2]);by[r].push(p)});
 chk(by.g.length===13&&by.steer.length===16&&by.fw.length===5&&by.rw.length===5,'motorbike: pembagian peran '+['g','steer','fw','rw'].map(r=>by[r].length));
 checkAll(ps,'motorbike',false);
 ['fw','rw'].forEach(r=>{const t=by[r].filter(p=>/^(30|35)_/.test(p.object));chk(t.length===1,'motorbike: ban '+r);assertBox(t[0].geometry,[-.045,-.19,-.19],[.045,.19,.19],.006,'motorbike/ban '+r)});
 assertBox(unionBox(by.steer.filter(p=>/^14_/.test(p.object))),[-.32,1.002,.033],[.32,1.038,.067],.006,'motorbike/setang');
 const T={};Object.keys(by).forEach(r=>{T[r]=ML().mergeParts(by[r])});
 const rider=buildLukyPose('luky_motor');
 T.mount=function(R){['g','steer','fw','rw'].forEach(r=>mountAll(T[r],R[r],'vespa:'));
  const rr=new THREE.Group();rr.name='vespa:luky';R.g.add(rr);R.rider=mountLukyPose(rider,rr);return R};
 return T}
function buildJalanEnd(){
 const M=ML(),dbl=p=>{p.material.side=DBL()},
  palm=M.parts('journey_tree_palm',{setup:dbl}),bush=M.parts('journey_bush',{setup:dbl}),post=M.parts('journey_lamp_post'),light=M.parts('journey_lamp_light'),
  moon=M.parts('journey_moon',{setup:p=>{p.material.fog=false}}),road=M.parts('journey_road');
 checkAll(palm,'palem');checkAll(bush,'semak');checkAll(post,'tiang');checkAll(light,'cahaya',false);checkAll(moon,'bulan',false);checkAll(road,'jalan',false);
 chk(objSet(palm).size===1&&objSet(bush).size===1&&objSet(post).size===4&&objSet(light).size===2&&objSet(moon).size===1&&objSet(road).size===21,'journey: jumlah objek tak cocok');
 assertBox(unionBox(palm),[-2.502,0,-2.704],[2.038,4.564,1.993],.01,'palem');assertBox(unionBox(bush),[-.91,-.017,-.946],[.876,.965,.908],.01,'semak');
 assertBox(unionBox(post.filter(p=>p.object==='Tiang')),[-.095,0,-.11],[.095,5.4,.11],.006,'tiang');assertBox(unionBox(post.filter(p=>p.object==='Bohlam')),[-1.28,5.09,-.13],[-1.02,5.35,.13],.006,'bohlam');
 assertBox(unionBox(moon),[-5.996,-6,-.05],[5.126,5.983,.05],.006,'bulan sabit');
 const dash=road.filter(p=>/^Marka_Tengah_/.test(p.object)),edge=road.filter(p=>/^Garis_Tepi_/.test(p.object));
 chk(dash.length===16&&edge.length===2,'jalan: marka '+dash.length+' tepi '+edge.length);
 assertBox(unionBox(dash),[-.06,.006,-78.5],[.06,.018,-1.5],.006,'marka tengah');assertBox(unionBox(edge),[-2.49,.006,-80],[2.49,.018,0],.006,'garis tepi');
 const lf=light.filter(p=>p.object==='Cahaya_Lantai'),lk=light.filter(p=>p.object==='Cahaya_Kerucut');chk(lf.length===1&&lk.length===1,'cahaya lampu: potongan');
 [lf[0],lk[0]].forEach(p=>{const m=p.material;m.blending=THREE.AdditiveBlending;m.depthWrite=false;m.transparent=true});lk[0].material.side=DBL();
 chk(Math.abs(lf[0].material.opacity-.24)<1e-6&&Math.abs(lk[0].material.opacity-.07)<1e-6,'cahaya lampu: opasitas dari MTL');
 const gnd=road.filter(p=>/^(Tanah_Rumput|Bahu_Jalan|Aspal)$/.test(p.object));chk(gnd.length===3,'jalan: tanah/bahu/aspal harus 3 (ada '+gnd.length+')');
 assertBox(unionBox(gnd),[-200,-.01,-80],[200,.01,0],.006,'tanah jalan');
 const T={ground:M.mergeParts(gnd),palm:M.mergeParts(palm),bush:M.mergeParts(bush),pole:M.mergeParts(post),pool:M.mergeParts(lf)[0],beam:M.mergeParts(lk)[0],moon:M.mergeParts(moon)[0],dash:M.mergeParts(dash)[0],edge:M.mergeParts(edge)[0]};
 chk(T.ground.length===3,'journey: tanah harus 3 mesh gabungan');
 chk(T.palm.length===6&&T.bush.length===4&&T.pole.length===2,'journey: jumlah mesh gabungan palem/semak/tiang '+[T.palm.length,T.bush.length,T.pole.length]);
 return T}
function buildLangitEnd(){
 const M=ML(),st=M.parts('journey_stars',{setup:p=>{p.material.fog=false}});
 checkAll(st,'langit',false);
 chk(objSet(st).size===5,'langit: harus 5 objek bintang (ada '+objSet(st).size+')');
 assertBox(unionBox(st),[-187.363,30.427,-186.473],[187.628,178.759,188.255],.01,'kubah bintang');
 const T={stars:M.mergeParts(st)};
 chk(T.stars.length===5,'langit: harus 5 mesh gabungan (ada '+T.stars.length+')');
 T.mount=function(parent){const g=new THREE.Group();g.name='langit:bintang';
  mountAll(T.stars,g,'langit:').forEach(m=>{m.frustumCulled=false;m.renderOrder=-1});parent.add(g);return g};
 return T}
function buildRumahLuky(){
 const ps=ML().parts('arrival_house_luky',{setup:fixSides});chk(objSet(ps).size===7,'arrival_house_luky: '+objSet(ps).size+' objek != 7');checkAll(ps,'rumah_luky');
 ['Rumah_Luky_Dinding','Rumah_Luky_Atap','Rumah_Luky_Jendela','Rumah_Luky_Cerobong','Rumah_Luky_Detail','Rumah_Luky_Kisi_Ventilasi','Rumah_Luky_Pintu_Rumah'].forEach(n=>chk(objSet(ps).has(n),'arrival_house_luky: "'+n+'" hilang'));
 const door=ps.filter(p=>p.object==='Rumah_Luky_Pintu_Rumah'),rest=ps.filter(p=>p.object!=='Rumah_Luky_Pintu_Rumah'&&p.object!=='Rumah_Luky_Kisi_Ventilasi'&&!(p.object==='Rumah_Luky_Jendela'&&p.materialName==='warna_c9a21e_e1c1604'));
 chk(door.length===3,'pintu rumah Luky harus 3 material (ada '+door.length+')');
 door.forEach(p=>p.geometry.translate(4.56,0,12.455));
 assertBox(unionBox(door),[0,0,-.06],[1.12,2.15,.17],.006,'daun pintu rumah Luky');
 assertBox(unionBox(rest.filter(p=>p.object==='Rumah_Luky_Dinding')),[-10.4,0,-18.6],[1.8,4.85,-12.4],.01,'dinding rumah Luky');
 const T={door:door.map(p=>({geometry:p.geometry,material:p.material,name:p.materialName})),statics:ML().mergeParts(rest)};
 T.mount=function(sc,doorGroup){mountAll(T.statics,sc,'rumahLuky:');T.door.forEach(m=>meshOf(m,doorGroup,'rumahLuky:pintu:'+m.name))};
 return T}
function buildRumahKiri(){
 const ps=ML().parts('arrival_house_left',{setup:fixSides});chk(objSet(ps).size===6,'arrival_house_left: '+objSet(ps).size+' objek != 6');checkAll(ps,'rumah_kiri');
 assertBox(unionBox(ps.filter(p=>p.object==='Rumah_Kiri_Dinding')),[-21.5,0,-17.8],[-12.7,2.5,-12],.01,'dinding rumah kiri');
 const T={statics:ML().mergeParts(ps)};T.mount=sc=>mountAll(T.statics,sc,'rumahKiri:');return T}
function buildRumahKanan(){
 const ps=ML().parts('arrival_house_right_notree',{setup:fixSides});chk(objSet(ps).size===6,'arrival_house_right_notree: '+objSet(ps).size+' objek != 6');checkAll(ps,'rumah_kanan');
 chk(!objSet(ps).has('Rumah_Kanan_Pohon'),'arrival_house_right_notree tidak boleh berisi pohon');
 assertBox(unionBox(ps.filter(p=>p.object==='Rumah_Kanan_Dinding')),[4.6,.8,-17.6],[11,3.6,-13.6],.01,'dinding rumah kanan');
 const T={statics:ML().mergeParts(ps)};T.mount=sc=>mountAll(T.statics,sc,'rumahKanan:');return T}
function buildLingkungan(){
 const ps=ML().parts('arrival_neighborhood_notree',{setup:fixSides});chk(objSet(ps).size===14,'arrival_neighborhood_notree: '+objSet(ps).size+' objek != 14');checkAll(ps,'lingkungan');
 chk(!objSet(ps).has('Lingkungan_Pohon'),'arrival_neighborhood_notree tidak boleh berisi pohon');
 assertBox(unionBox(ps.filter(p=>p.object==='Lingkungan_Tanah_Rumput')),[-130,0,-100],[130,0,100],.01,'tanah');
 assertBox(unionBox(ps.filter(p=>p.object==='Lingkungan_Aspal_Jalan')),[-100,0,-2.6],[100,.04,2.6],.01,'aspal');
 chk(new Set(ps.filter(p=>p.object==='Lingkungan_Semak').map(p=>p.materialName)).size===4,'lingkungan: semak harus 4 material');
 const T={statics:ML().mergeParts(ps)};T.mount=sc=>mountAll(T.statics,sc,'lingkungan:');return T}
function buildPohon(){
 const ps=ML().parts('journey_tree_wide');chk(ps.length>0&&objSet(ps).size===1&&objSet(ps).has('Pohon_Lebar'),'journey_tree_wide: objek Pohon_Lebar harus tunggal');checkAll(ps,'pohon',false);
 assertBox(unionBox(ps),[-2.74,0,-2.96],[2.78,5.39,2.66],.02,'pohon');
 const P=[],C=[];
 ps.forEach(p=>{const g=p.geometry.index?p.geometry.toNonIndexed():p.geometry,a=g.attributes.position,c=p.material.color;
  for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));C.push(c.r,c.g,c.b)}});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();
 assertGeo(geo,'pohon/gabungan');
 return{geometry:geo}}
function buildLingkunganPohon(){const T=buildLingkungan();T.tree=buildPohon();return T}
function buildKamar(){
 const ns=ML().parts('bedroom_nightstand_lamp'),bl=ML().parts('bedroom_blanket',{setup:p=>{p.material.side=DBL();p.material.needsUpdate=true}});
 chk(objSet(ns).size===2&&objSet(ns).has('Kamar_Nakas')&&objSet(ns).has('Kamar_Lampu_Meja'),'nakas+lampu: objek Kamar_Nakas & Kamar_Lampu_Meja');checkAll(ns,'nakas',false);
 assertBox(unionBox(ns),[.76,0,.65],[1.21,.85,1.05],.01,'nakas+lampu');
 chk(bl.length===1&&bl[0].object==='Kamar_Selimut','selimut: harus 1 potongan Kamar_Selimut');checkAll(bl,'selimut');
 assertBox(bl[0].geometry,[-.615,-.12,-.965],[.615,.89,.4],.01,'selimut');
 const ps=ML().parts('bedroom_room'),bd=ML().parts('bedroom_bed');chk(objSet(ps).size===11&&objSet(bd).size===4,'bedroom: objek kamar '+objSet(ps).size+' ranjang '+objSet(bd).size);checkAll(ps,'kamar',false);checkAll(bd,'ranjang',false);
 const gl=ps.filter(p=>p.object==='Kamar_Kaca_Jendela');chk(gl.length===1,'kaca jendela harus 1 potongan');
 assertBox(gl[0].geometry,[-2.74,1.05,-.95],[-2.74,2.15,.35],.006,'kaca jendela');
 assertBox(unionBox(bd.filter(p=>p.object==='Kamar_Kasur')),[-.6,.28,-1.1],[.6,.44,1.1],.006,'kasur');
 const rest=ps.filter(p=>p.object!=='Kamar_Kaca_Jendela').concat(bd);
 const GC=[-2.74,1.6,-.3];gl[0].geometry.translate(-GC[0],-GC[1],-GC[2]);
 const T={glass:{geometry:gl[0].geometry,material:gl[0].material,name:'kaca'},statics:ML().mergeParts(rest)};
 T.nakas=ML().mergeParts(ns);T.blanket={geometry:bl[0].geometry,material:bl[0].material,name:'selimut'};
 T.makeBlanket=function(){return meshOf(T.blanket,null,'kamar:selimut')};
 T.mount=function(sc){mountAll(T.statics,sc,'kamar:');mountAll(T.nakas,sc,'kamar:nakas:');const m=meshOf(T.glass,sc,'kamar:kaca');m.position.set(GC[0],GC[1],GC[2]);return m};
 return T}
let EMODE=null,ESESS=0;
Cw.endingReady=function(){return Object.keys(END_GID).every(id=>isModel(END_GID[id])&&!!END[id])};
Cw.beginEnding=function(){
 EMODE=Cw.endingReady()?'MODEL':'GAGAL';ESESS++;
 console.log(TAG+' sesi ending #'+ESESS+': mode '+EMODE+' (dikunci sampai sesi ending berikutnya)'+(EMODE==='GAGAL'?' ['+Object.keys(END_GID).map(id=>END_GID[id]+'='+(state(END_GID[id])||'?')).join(' ')+']':''));
 return EMODE};
Cw.endingMode=function(){return EMODE};
Cw.endingSession=function(){return ESESS};
Cw.endModel=function(id){
 if(!EMODE)Cw.beginEnding();
 if(EMODE!=='MODEL')return null;
 const g=END_GID[id];return g&&isModel(g)?(END[id]||null):null};
const pend=[];
const HU_TPL={},GH_TPL={};
Cw.dress=function(rig,id,spec){
 rig.source='pending';
 const apply=()=>{
  if(isModel(id)){
   try{if(HUMANS[id])dressHuman(rig,HU_TPL[id]);else dressGhost(rig,GH_TPL[id]);return}
   catch(e){console.error(TAG,'pasang '+id+' dari model gagal:',e.message)}}
  Object.keys(rig.parts).forEach(k=>{rig.parts[k].visible=false});rig.source='failed'};
 if(Cw.groups[id]&&Cw.groups[id].state!=='pending')apply();else pend.push({id:id,apply:apply});
 return rig};
const emptyMesh=()=>new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial());
function now(id,apply){try{apply()}catch(e){console.error(TAG,'pasang "'+id+'" gagal ('+e.message+'); bagian ini dilewati.')}}
Cw.classroom=function(sc,E){
 const apply=()=>{
  if(isModel('kelas')){dressClassroom(sc,E);return}
  throw new Error('model kelas tidak tersedia (tanpa cadangan JS)')};
 if(Cw.groups.kelas&&Cw.groups.kelas.state!=='pending')apply();else pend.push({id:'kelas',apply:apply})};
Cw.heldPaper=function(kind){
 const mk=()=>{
  if(isModel('props')){const p=kind==='rapor'?PR.rapor:PR.remedial;return new THREE.Mesh(p.geometry,p.material.clone())}
  return emptyMesh()};
 const m=mk();
 if(!Cw.settled)pend.push({id:'props',apply:()=>{const n=mk();m.geometry=n.geometry;m.material=n.material}});
 return m};
Cw.screens=function(Z){
 return Z.map((z,i)=>{
  if(isModel('props')){const s=PR.screens[i];return new THREE.Mesh(s.geometry,new THREE.MeshBasicMaterial({color:s.material.color.clone()}))}
  return emptyMesh()})};
Cw.zEffect=function(){
 if(isModel('props')){
  const p=PR.z,mat=new THREE.MeshBasicMaterial({map:p.material.map,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(p.geometry,mat);m.userData.billboard=true;m.userData.zScale=.3;return m}
 throw new Error('model z_effect tidak tersedia (tanpa cadangan JS)')};
function groups(){
 const G=[];
 Object.keys(HUMANS).forEach(id=>G.push({id:id,models:[HUMANS[id].model],build:()=>{HU_TPL[id]=buildHuman(id);return{meshes:6}}}));
 Object.keys(GHOSTS).forEach(id=>G.push({id:id,models:[GHOSTS[id]],build:()=>{GH_TPL[id]=buildGhost(id);return{meshes:7}}}));
 G.push({id:'kelas',models:['classroom_complete'],build:()=>{CLS=buildClassroom();return{meshes:CLS.statics.length+4,objects:CLS.count,tris:CLS.tris}}});
 G.push({id:'kantor',models:['office_complete'],build:()=>{OFF=buildOffice();return{meshes:OFF.statics.length,objects:OFF.count,tris:OFF.tris}}});
 G.push({id:'phone',models:['phone'],build:()=>{PHN=buildPhone();return{meshes:PHN.statics.length,objects:PHN.count,tris:PHN.tris}}});
 G.push({id:'panel',models:['lab_black_panel'],build:()=>{BLK=buildBlackPanel();return{meshes:1,objects:1,tris:BLK.tris}}});
 G.push({id:'lukyEnd',models:['player_ending'],build:()=>{LE=buildLukyEnd();return{meshes:10,objects:10,tris:120}}});
 G.push({id:'lukyKursi',models:['luky_chair'],build:()=>{POSE_TPL.luky_chair=buildLukyPose('luky_chair');return{meshes:6,objects:6}}});
 G.push({id:'props',models:['remedial_paper','report_card','friend_lab_screen','z_effect'],build:()=>{PR=buildProps();return{meshes:6}}});
 const E=(id,key,models,fn)=>G.push({id:id,lazy:true,models:models,build:()=>{const T=fn();END[key]=T;return{meshes:Object.keys(T).reduce((n,k)=>n+(Array.isArray(T[k])?T[k].length:(T[k]&&T[k].geometry?1:0)),0)}}});
 E('endMotor','vespa',['luky_motor'],buildVespaEnd);
 E('endJalan','jalan',['journey_tree_palm','journey_bush','journey_lamp_post','journey_lamp_light','journey_road','journey_moon'],buildJalanEnd);
 E('endRumahLuky','luky',['arrival_house_luky'],buildRumahLuky);
 E('endRumahKiri','kiri',['arrival_house_left'],buildRumahKiri);
 E('endRumahKanan','kanan',['arrival_house_right_notree'],buildRumahKanan);
 E('endLingkungan','lingk',['arrival_neighborhood_notree','journey_tree_wide'],buildLingkunganPohon);
 E('endKamar','kamar',['bedroom_room','bedroom_bed','bedroom_nightstand_lamp','bedroom_blanket'],buildKamar);
 E('endLangit','langit',['journey_stars'],buildLangitEnd);
 return G}
function flush(id){
 for(let i=0;i<pend.length;){if(pend[i].id===id){const p=pend.splice(i,1)[0];try{p.apply()}catch(e){console.error(TAG,'gagal memasang '+id+':',e)}}else i++}}
Cw.init=function(){
 const M=ML(),GR=groups(),st=Cw.groups,START=GR.filter(g=>!g.lazy),LAZY=GR.filter(g=>g.lazy);
 GR.forEach(g=>{st[g.id]={state:'pending',models:g.models.slice(),ms:0,reason:''}});
 if(LAZY.length)LAZY.forEach(g=>{st[g.id].lazy=true});
 let wd=0,wdE=0;
 const fail=(g,why)=>{
  if(st[g.id].state!=='pending')return;
  st[g.id].state='failed';st[g.id].reason=String(why&&why.message||why);
  console.error(TAG+' kelompok "'+g.id+'" gagal dimuat dan dilewati. Penyebab: '+st[g.id].reason);
  flush(g.id)};
 const finish=()=>{
  if(Cw.settled)return;Cw.settled=true;Cw.ready=true;clearTimeout(wd);
  const n=START.filter(g=>st[g.id].state==='model').length,f=START.filter(g=>st[g.id].state==='failed').length;
  console.log(TAG+' selesai: '+n+' kelompok dari model eksternal, '+f+' gagal.');
  resolveSettled(Cw.report());
  if(M&&LAZY.length)setTimeout(Cw.prefetchEnding,PREFETCH_DELAY_MS)};
 const finishEnd=()=>{
  if(Cw.endingSettled)return;Cw.endingSettled=true;clearTimeout(wdE);
  const n=LAZY.filter(g=>st[g.id].state==='model').length,f=LAZY.filter(g=>st[g.id].state==='failed').length;
  console.log(TAG+' kelompok ending: '+n+' dari model eksternal, '+f+' gagal.');
  resolveEnding(Cw.report())};
 const nextTick=()=>new Promise(r=>setTimeout(r,0));
 const runGroup=g=>{
  if(st[g.id].state!=='pending')return;
  const t0=performance.now();
  return Promise.all(g.models.map(n=>M.load(n))).then(()=>nextTick()).then(()=>{
   if(st[g.id].state!=='pending')return;
   const exp=g.build();
   st[g.id].state='model';st[g.id].meshes=exp&&exp.meshes||0;st[g.id].ms=Math.round(performance.now()-t0);
   if(exp&&exp.objects)st[g.id].objects=exp.objects;if(exp&&exp.tris)st[g.id].tris=exp.tris;
   flush(g.id)
  }).catch(e=>{fail(g,e)}).then(()=>nextTick())};
 let started=false;
 Cw.prefetchEnding=function(){
  if(started)return endingP;started=true;
  if(!M){LAZY.forEach(g=>{st[g.id].state='failed';st[g.id].reason='MLModels tidak aktif'});finishEnd();return endingP}
  wdE=setTimeout(()=>{LAZY.forEach(g=>fail(g,'timeout '+WATCHDOG_MS+' ms'));finishEnd()},WATCHDOG_MS);
  let ch=Promise.resolve();LAZY.forEach(g=>{ch=ch.then(()=>runGroup(g))});
  ch.then(finishEnd,e=>{console.error(TAG,e);finishEnd()});return endingP};
 if(!M){
  console.error(TAG+' MLModels tidak aktif; model cutscene tidak dimuat.');
  START.concat(LAZY).forEach(g=>{st[g.id].state='failed';st[g.id].reason='MLModels tidak aktif'});
  setTimeout(()=>{START.forEach(g=>flush(g.id));finish();Cw.endingSettled=true;resolveEnding(Cw.report())},0);return}
 wd=setTimeout(()=>{START.forEach(g=>fail(g,'timeout '+WATCHDOG_MS+' ms'));finish()},WATCHDOG_MS);
 let chain=Promise.resolve();
 START.forEach(g=>{chain=chain.then(()=>runGroup(g))});
 chain.then(finish,e=>{console.error(TAG,e);finish()})};
})();
