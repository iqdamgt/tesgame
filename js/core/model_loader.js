(function(){
'use strict';
if(typeof THREE==='undefined'||!THREE.OBJLoader||!THREE.MTLLoader){
 console.error('[MIDNIGHT LAB][models] THREE/OBJLoader/MTLLoader belum dimuat; MLModels tidak aktif. Periksa urutan <script> di index.html.');
 window.MLModels=null;return;
}
const TAG='[MIDNIGHT LAB][models]';
const MANIFEST=window.MLAB_MODEL_MANIFEST||{basePath:'assets/models/',models:{}};
class ModelLoadError extends Error{
 constructor(model,phase,message,extra){
  super(message);this.name='ModelLoadError';this.model=model;this.phase=phase;
  this.url=(extra&&extra.url)||'';this.status=(extra&&extra.status)||0;
  this.hint=(extra&&extra.hint)||'';this.cause=(extra&&extra.cause)||null;
 }
 toString(){return `ModelLoadError[${this.model}/${this.phase}] ${this.message}`+(this.url?` (url: ${this.url})`:'')+(this.hint?` -> ${this.hint}`:'')}
}
const cfg={
 basePath:MANIFEST.basePath||'assets/models/',
 preferEmbedded:!/[?&]noembed(&|$)/.test(location.search),
 timeoutMs:60000,
 retries:1,
 verbose:false,
 nearestCategories:['character']
};
const cache=new Map();
const texCache=new Map();
const listeners=[];
const tracked=new Map();
let seq=0;
function log(){if(cfg.verbose)console.log.apply(console,[TAG].concat([].slice.call(arguments)))}
function entryOf(name){return MANIFEST.models[name]||null}
function isFileProtocol(){return location.protocol==='file:'}
function emit(ev){
 ev.overall=overall();
 for(const f of listeners){try{f(ev)}catch(e){console.error(TAG,'listener error',e)}}
}
function overall(){
 let n=0,sum=0,done=0,failed=0,lb=0,tb=0;
 tracked.forEach(t=>{n++;if(t.failed)failed++;if(t.done){done++;sum+=1}else if(t.total>0)sum+=Math.min(1,t.loaded/t.total);lb+=t.loaded;tb+=t.total});
 return{items:n,done:done,failed:failed,loadedBytes:lb,totalBytes:tb,fraction:n?sum/n:1};
}
function track(key,patch){const t=tracked.get(key)||{loaded:0,total:0,done:false,failed:false};Object.assign(t,patch);tracked.set(key,t);return t}
function readText(model,phase,relPath,onProgress){
 const url=relPath;
 const emb=window.MLAB_MODEL_EMBED;
 if(cfg.preferEmbedded&&emb&&typeof emb[relPath]==='string'){
  const s=emb[relPath];onProgress(s.length,s.length);return Promise.resolve({text:s,via:'embedded'});
 }
 if(isFileProtocol()){
  const fsText=tryNodeFs(relPath);
  if(fsText)return fsText.then(s=>{onProgress(s.length,s.length);return{text:s,via:'fs'}});
  return Promise.reject(new ModelLoadError(model,phase,'Tidak bisa membaca file lewat file:// (XHR diblokir browser) dan tidak ada salinan tertanam.',{url:url,
   hint:'Jalankan game lewat server (mis. "python -m http.server" lalu buka http://localhost:8000/) atau tanamkan model ini lewat tools/embed_models.js.'}));
 }
 return xhrText(model,phase,url,onProgress,0);
}
function xhrText(model,phase,url,onProgress,attempt){
 return new Promise((resolve,reject)=>{
  const x=new XMLHttpRequest();
  x.open('GET',url,true);x.timeout=cfg.timeoutMs;x.responseType='text';
  x.onprogress=e=>onProgress(e.loaded,e.lengthComputable?e.total:0);
  x.onload=()=>{
   if(x.status>=200&&x.status<300||x.status===0&&x.responseText){onProgress(x.responseText.length,x.responseText.length);resolve({text:x.responseText,via:'xhr'});return}
   reject(new ModelLoadError(model,phase,`Server membalas HTTP ${x.status}.`,{url:url,status:x.status,
    hint:x.status===404?'File tidak ada di path itu. Periksa js/data/models_manifest.js dan isi assets/models/.':'Periksa konfigurasi server/hosting.'}));
  };
  const netFail=(why)=>{
   if(attempt<cfg.retries){log('ulang',url,why);xhrText(model,phase,url,onProgress,attempt+1).then(resolve,reject);return}
   reject(new ModelLoadError(model,phase,`Permintaan gagal (${why}).`,{url:url,hint:'Periksa koneksi/CORS/server. Dari file:// permintaan ini selalu diblokir.'}));
  };
  x.onerror=()=>netFail('galat jaringan');
  x.ontimeout=()=>netFail('timeout '+cfg.timeoutMs+' ms');
  x.onabort=()=>reject(new ModelLoadError(model,phase,'Permintaan dibatalkan.',{url:url}));
  x.send();
 });
}
function tryNodeFs(relPath){
 try{
  if(typeof require!=='function'||typeof process==='undefined'||!process.versions||!(process.versions.nw||process.versions.electron))return null;
  const fs=require('fs'),path=require('path');
  const dir=path.dirname(decodeURIComponent(location.pathname).replace(/^\/([A-Za-z]:)/,'$1'));
  const full=path.join(dir,relPath);
  return new Promise((res,rej)=>fs.readFile(full,'utf8',(e,d)=>e?rej(new ModelLoadError('?','fs','Gagal membaca '+full+': '+e.message,{url:relPath})):res(d)));
 }catch(_){return null}
}
function loadTexture(url,nearest){
  const key=url+(nearest?'#n':'');
  const hit=texCache.get(key);if(hit)return hit.promise;
  const rec={tex:null,promise:null};
  rec.promise=new Promise(resolve=>{
   const t=new THREE.TextureLoader().load(url,()=>resolve({tex:t,ok:true}),undefined,()=>{
    console.warn(TAG,'Tekstur gagal dimuat (model tetap dipakai dengan warna Kd):',url);resolve({tex:null,ok:false,url:url});
   });
   t.wrapS=t.wrapT=THREE.RepeatWrapping;
   if(nearest){t.magFilter=THREE.NearestFilter}
   rec.tex=t;
  });
  texCache.set(key,rec);return rec.promise;
}
const OVERRIDES={flashlight:{mat_4:{unlit:true,fog:false}}};
function convertMaterial(info,ctx){
 const kd=info.kd||[0.8,0.8,0.8],ke=info.ke||[0,0,0];
 const ov=(ctx.overrides&&ctx.overrides[info.name])||{};
 const selfLit=Math.max(ke[0],ke[1],ke[2])>0&&ke[0]>=kd[0]-1e-4&&ke[1]>=kd[1]-1e-4&&ke[2]>=kd[2]-1e-4;
 const unlit=ov.unlit!==undefined?ov.unlit:selfLit;
 const m=unlit?new THREE.MeshBasicMaterial({name:info.name,color:new THREE.Color().fromArray(kd)})
  :new THREE.MeshLambertMaterial({name:info.name,color:new THREE.Color().fromArray(kd),emissive:new THREE.Color().fromArray(ke)});
 if(ov.fog===false)m.fog=false;
 m.userData.unlit=unlit;
 let d=info.d!==undefined?parseFloat(info.d):1;
 if(info.tr!==undefined&&info.d===undefined)d=1-parseFloat(info.tr);
 if(isFinite(d)&&d<1){m.transparent=true;m.opacity=d}
 if(info.map_d){m.transparent=true;m.depthWrite=false;m.userData.mapAlpha=true}
 if(ctx.side!==undefined)m.side=ctx.side;
 m.userData.mtlName=info.name;m.userData.mtlIndex=ctx.index;
 if(info.map_kd){
  const file=String(info.map_kd).trim().split(/\s+/).pop();
  const url=ctx.dir+file;
  m.userData.mapUrl=url;
  ctx.pending.push(loadTexture(url,ctx.nearest).then(r=>{
   if(r.ok){m.map=r.tex;m.needsUpdate=true}else{m.userData.textureFailed=true;ctx.warnings.push('tekstur gagal: '+url)}
  }));
 }
 return m;
}
function doLoad(name,opts){
 const e=entryOf(name);
 if(!e)return Promise.reject(new ModelLoadError(name,'manifest',`Model "${name}" tidak ada di manifest.`,{hint:'Nama yang tersedia: '+Object.keys(MANIFEST.models).slice(0,8).join(', ')+' ... (lihat MLModels.list()).'}));
 if(e.available===false)return Promise.reject(new ModelLoadError(name,'manifest',`Model "${name}" ditandai tidak tersedia di manifest.`,{url:e.obj}));
 const kMtl=name+':mtl',kObj=name+':obj';
 track(kMtl,{loaded:0,total:0,done:false,failed:false});track(kObj,{loaded:0,total:0,done:false,failed:false});
 emit({type:'start',name:name});
 const t0=performance.now(),warnings=[];
 const fail=(err)=>{
  const k=err.phase==='mtl'?kMtl:kObj;track(k,{failed:true,done:true});
  throw err;
 };
 const dir=e.mtl.replace(/[^\/]*$/,'');
 return readText(name,'mtl',e.mtl,(l,t)=>{track(kMtl,{loaded:l,total:t});emit({type:'progress',name:name,phase:'mtl',loaded:l,total:t})})
 .then(r=>{
  track(kMtl,{done:true});
  let mc;
  try{mc=new THREE.MTLLoader().parse(r.text,cfg.basePath)}catch(ex){fail(new ModelLoadError(name,'mtl','MTL tidak bisa di-parse: '+ex.message,{url:e.mtl,cause:ex}))}
  const infos=mc.materialsInfo,names=Object.keys(infos);
  if(!names.length)fail(new ModelLoadError(name,'mtl','MTL tidak berisi satu pun material.',{url:e.mtl}));
  const pending=[],conv={},nearest=cfg.nearestCategories.indexOf(e.category)>=0||e.nearest===true;
  names.forEach((n,i)=>{conv[n]=convertMaterial(infos[n],{dir:dir,nearest:nearest,pending:pending,warnings:warnings,index:i,side:e.side?THREE[e.side]:undefined,overrides:OVERRIDES[name]})});
  if(OVERRIDES[name])Object.keys(OVERRIDES[name]).forEach(k=>{if(!conv[k])warnings.push('override untuk material "'+k+'" tidak terpakai (nama tidak ada di MTL)')});
  return Promise.all(pending).then(()=>({conv:conv,names:names,via:r.via}));
 },fail)
 .then(m=>readText(name,'obj',e.obj,(l,t)=>{track(kObj,{loaded:l,total:t});emit({type:'progress',name:name,phase:'obj',loaded:l,total:t})}).then(r=>({m:m,r:r}),fail))
 .then(({m,r})=>{
  track(kObj,{done:true});
  let root;
  const lookup={create:function(n){
   if(m.conv[n])return m.conv[n];
   warnings.push('usemtl "'+n+'" tidak ada di MTL; dipakai material magenta penanda');
   const x=new THREE.MeshLambertMaterial({name:n,color:0xff00ff});x.userData.missing=true;m.conv[n]=x;return x}};
  try{root=new THREE.OBJLoader().setMaterials(lookup).parse(r.text)}
  catch(ex){throw new ModelLoadError(name,'parse','OBJ tidak bisa di-parse: '+ex.message,{url:e.obj,cause:ex})}
  if(!root.children.length)throw new ModelLoadError(name,'parse','OBJ tidak berisi mesh.',{url:e.obj});
  root.name=name;root.userData.mlabTemplate=true;
  const info=describe(root,m.names);info.via=r.via;info.ms=Math.round(performance.now()-t0);info.warnings=warnings;
  return{template:root,info:info};
 });
}
function describe(root,mtlNames){
 let meshes=0,verts=0,tris=0;const mats=new Set();
 root.traverse(o=>{if(o.isMesh){meshes++;const p=o.geometry.attributes.position.count;verts+=p;tris+=p/3;(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>mats.add(x))}});
 const box=new THREE.Box3().setFromObject(root),size=new THREE.Vector3();box.getSize(size);
 return{meshes:meshes,vertices:verts,triangles:tris,materials:mats.size,mtlMaterials:mtlNames.slice(),bbox:{min:box.min.toArray(),max:box.max.toArray(),size:size.toArray()}};
}
function load(name,opts){
 opts=opts||{};
 let c=cache.get(name);
 if(c&&c.state==='failed'&&opts.force){cache.delete(name);c=null}
 if(c){log('cache hit',name,c.state);return c.promise}
 c={state:'loading',promise:null,template:null,info:null,error:null,hits:0};
 cache.set(name,c);
 c.promise=doLoad(name,opts).then(r=>{
  c.state='ready';c.template=r.template;c.info=r.info;
  emit({type:'ready',name:name,info:r.info});
  r.info.warnings.forEach(w=>console.warn(TAG,name+': '+w));
  return r.info;
 },err=>{
  if(!(err instanceof ModelLoadError))err=new ModelLoadError(name,'unknown',String(err&&err.message||err),{cause:err});
  c.state='failed';c.error=err;
  console.error(TAG+' GAGAL memuat model "'+name+'" ['+err.phase+']: '+err.message+(err.url?'\n  url: '+err.url:'')+(err.status?'\n  status: '+err.status:'')+(err.hint?'\n  petunjuk: '+err.hint:''));
  emit({type:'error',name:name,error:err});
  throw err;
 });
 return c.promise;
}
function applyPlacement(obj,o){
 if(!o)return obj;
 if(o.name)obj.name=o.name;
 if(o.position)obj.position.fromArray(o.position);
 if(o.rotation)obj.rotation.set(o.rotation[0],o.rotation[1],o.rotation[2]);
 if(o.scale!==undefined){if(typeof o.scale==='number')obj.scale.setScalar(o.scale);else obj.scale.fromArray(o.scale)}
 if(o.parent)o.parent.add(obj);
 return obj;
}
function instantiate(name,o){
 o=o||{};
 const c=cache.get(name);
 if(!c||c.state!=='ready')throw new ModelLoadError(name,'instantiate','Model belum siap (state: '+(c?c.state:'belum dimuat')+'). Panggil MLModels.load()/spawn() dulu.',{});
 const root=c.template.clone(true);
 root.userData.mlabModel=name;root.userData.mlabTemplate=false;
 if(!o.shareMaterials){
  const map=new Map(),cl=m=>{let n=map.get(m);if(!n){n=m.clone();map.set(m,n)}return n};
  root.traverse(ob=>{if(ob.isMesh){ob.material=Array.isArray(ob.material)?ob.material.map(cl):cl(ob.material)}});
 }
 if(o.fadeable)root.traverse(ob=>{if(ob.isMesh)(Array.isArray(ob.material)?ob.material:[ob.material]).forEach(x=>{x.transparent=true})});
 c.hits++;
 return applyPlacement(root,o);
}
function spawn(name,o){return load(name,o).then(()=>instantiate(name,o))}
function preload(names,onProgress){
 names.forEach(n=>{if(!cache.has(n)&&entryOf(n)&&entryOf(n).available!==false){track(n+':mtl',{loaded:0,total:0,done:false,failed:false});track(n+':obj',{loaded:0,total:0,done:false,failed:false})}});
 const f=onProgress?(ev=>onProgress(ev.overall)):null;if(f)listeners.push(f);
 return Promise.allSettled(names.map(n=>load(n))).then(rs=>{
  if(f)listeners.splice(listeners.indexOf(f),1);
  return rs.map((r,i)=>({name:names[i],ok:r.status==='fulfilled',error:r.status==='rejected'?r.reason:null}));
 });
}
function materialsOf(obj){
 const out=[],seen=new Set();
 obj.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!seen.has(m)){seen.add(m);out.push(m)}})});
 return out;
}
function setOpacity(obj,v,keepTransparent){
 materialsOf(obj).forEach(m=>{m.opacity=v;m.transparent=keepTransparent?true:(v<1||m.userData.mapAlpha===true)});
}
function disposeInstance(obj){
 materialsOf(obj).forEach(m=>m.dispose());
 if(obj.parent)obj.parent.remove(obj);
}
function status(name){const c=cache.get(name);return c?c.state:(entryOf(name)?'idle':'unknown')}
function info(name){const c=cache.get(name);return c&&c.info?c.info:null}
function list(category){return Object.keys(MANIFEST.models).filter(n=>!category||MANIFEST.models[n].category===category)}
function report(){return list().filter(n=>cache.has(n)).map(n=>{const c=cache.get(n);return{name:n,state:c.state,clones:c.hits,via:c.info&&c.info.via,ms:c.info&&c.info.ms,error:c.error?String(c.error):null}})}
function clearCache(name){
 const names=name?[name]:Array.from(cache.keys());
 names.forEach(n=>{const c=cache.get(n);if(c&&c.template)c.template.traverse(o=>{if(o.isMesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});cache.delete(n)});
 if(!name)texCache.clear();
}
function onProgress(fn){listeners.push(fn);return()=>{const i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1)}}
function matchSel(sel,s){
 if(sel==null)return true;
 if(typeof sel==='function')return !!sel(s);
 if(sel instanceof RegExp)return sel.test(s);
 if(Array.isArray(sel))return sel.some(x=>matchSel(x,s));
 return s===sel;
}
function subGeometry(geo,start,count){
 if(geo.index)geo=geo.toNonIndexed();
 const g=new THREE.BufferGeometry();
 ['position','normal','uv'].forEach(k=>{
  const a=geo.attributes[k];if(!a)return;
  const sz=a.itemSize,arr=new Float32Array(count*sz);
  for(let i=0;i<count*sz;i++)arr[i]=a.array[start*sz+i];
  g.setAttribute(k,new THREE.BufferAttribute(arr,sz));
 });
 return g;
}
function parts(name,o){
 o=o||{};
 const c=cache.get(name);
 if(!c||c.state!=='ready')throw new ModelLoadError(name,'parts','Model belum siap (state: '+(c?c.state:'belum dimuat')+'). Panggil MLModels.load() dulu.',{});
 c.template.updateMatrixWorld(true);
 const out=[];
 c.template.traverse(ob=>{
  if(!ob.isMesh||!matchSel(o.objects,ob.name))return;
  const geo=ob.geometry,multi=Array.isArray(ob.material),mats=multi?ob.material:[ob.material];
  const cnt=geo.attributes.position.count;
  const groups=multi&&geo.groups.length?geo.groups:[{start:0,count:cnt,materialIndex:0}];
  groups.forEach(g=>{
   const m=mats[g.materialIndex],mn=(m.userData&&m.userData.mtlName)||m.name;
   if(!matchSel(o.materials,mn))return;
   const sub=subGeometry(geo,g.start,g.count);
   if(!ob.matrix.equals(new THREE.Matrix4()))sub.applyMatrix4(ob.matrix);
   const part={model:name,object:ob.name,materialName:mn,geometry:sub,material:m.clone(),tris:g.count/3};
   if(typeof o.setup==='function')o.setup(part);
   out.push(part);
  });
 });
 return out;
}
function mergeGeometries(list){
 let n=0;list.forEach(g=>n+=g.attributes.position.count);
 const out=new THREE.BufferGeometry();
 ['position','normal','uv'].forEach(k=>{
  const sz=list[0].attributes[k].itemSize,arr=new Float32Array(n*sz);let off=0;
  list.forEach(g=>{arr.set(g.attributes[k].array,off);off+=g.attributes[k].array.length});
  out.setAttribute(k,new THREE.BufferAttribute(arr,sz));
 });
 return out;
}
function mergeParts(list,o){
 o=o||{};const by=new Map();
 list.forEach(p=>{const k=p.model+'|'+p.materialName;let b=by.get(k);if(!b){b={parts:[]};by.set(k,b)}b.parts.push(p)});
 const out=[];
 by.forEach(b=>{
  const geo=b.parts.length===1?b.parts[0].geometry:mergeGeometries(b.parts.map(p=>p.geometry));
  const mesh=new THREE.Mesh(geo,b.parts[0].material);
  mesh.name=b.parts[0].model+':'+b.parts[0].materialName;
  mesh.userData.mlabParts=b.parts.map(p=>p.object);mesh.userData.mlabModel=b.parts[0].model;
  out.push(mesh);
 });
 return out;
}
function hashGeometry(geo){
 const a=geo.attributes.position.array;let h=2166136261>>>0;
 for(let i=0;i<a.length;i++){h^=Math.round(a[i]*10000)|0;h=Math.imul(h,16777619)>>>0}
 return h.toString(16)+':'+a.length;
}
function matSignature(m){
 return [m.type,m.color&&m.color.getHex(),m.emissive?m.emissive.getHex():'',m.opacity,m.transparent,m.side,m.map?m.map.uuid:'',m.userData&&m.userData.mtlName].join('|');
}
function createInstancer(){
 const buckets=new Map();
 return{
  buckets:buckets,
  add(partsArr,matrices){
   partsArr.forEach(p=>{
    const key=matSignature(p.material)+'#'+hashGeometry(p.geometry);
    let b=buckets.get(key);
    if(!b){b={geometry:p.geometry,material:p.material,mats:[],sources:new Set(),materialName:p.materialName};buckets.set(key,b)}
    else{p.geometry.dispose();p.material.dispose()}
    matrices.forEach(m=>b.mats.push(m));b.sources.add(p.model+'/'+p.object);
   });
   return this;
  },
  build(parent){
   const meshes=[];
   buckets.forEach(b=>{
    const im=new THREE.InstancedMesh(b.geometry,b.material,b.mats.length);
    b.mats.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;
    im.frustumCulled=false;im.name='inst:'+b.materialName;
    im.userData.mlabInstanced=Array.from(b.sources);im.userData.mlabCount=b.mats.length;
    if(parent)parent.add(im);meshes.push(im);
   });
   return meshes;
  }
 };
}
function disposeObject(root){
 root.traverse(o=>{if(o.isMesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});
 if(root.parent)root.parent.remove(root);
}
function fingerprint(name){
 const c=cache.get(name);if(!c||!c.template)return null;let h='';
 c.template.traverse(o=>{if(o.isMesh){h+=o.name+hashGeometry(o.geometry)+';';(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>h+=matSignature(m)+';')}});
 return h;
}
window.MLModels={
 version:'3.0.0',ModelLoadError:ModelLoadError,config:cfg,manifest:MANIFEST,
 parts:parts,mergeParts:mergeParts,createInstancer:createInstancer,disposeObject:disposeObject,fingerprint:fingerprint,
 load:load,instantiate:instantiate,spawn:spawn,preload:preload,
 materialsOf:materialsOf,setOpacity:setOpacity,disposeInstance:disposeInstance,convertMaterial:convertMaterial,
 status:status,info:info,list:list,report:report,clearCache:clearCache,onProgress:onProgress,progress:overall,
 isFileProtocol:isFileProtocol
};
})();
