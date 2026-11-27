

(function(){
'use strict';
if(typeof THREE==='undefined')throw new Error('[MIDNIGHT LAB] OBJLoader dimuat sebelum three.min.js');

class OBJLoader extends THREE.Loader{
 constructor(manager){super(manager);this.materials=null}
 load(url,onLoad,onProgress,onError){
  const scope=this,loader=new THREE.FileLoader(this.manager);
  loader.setPath(this.path);loader.setRequestHeader(this.requestHeader);loader.setWithCredentials(this.withCredentials);
  loader.load(url,function(text){
   try{onLoad(scope.parse(text))}catch(e){if(onError)onError(e);else console.error(e);scope.manager.itemError(url)}
  },onProgress,onError)
 }
 setMaterials(m){this.materials=m;return this}
 parse(text){
  const V=[],VT=[],VN=[],objects=[];
  let obj=null,curMat='',mtllibs=[];
  function newObject(name){
   obj={name:name||'',pos:[],uv:[],nor:[],hasNor:false,mats:[],groups:[]};
   objects.push(obj);
  }
  function matIndex(name){
   let i=obj.mats.indexOf(name);if(i<0){i=obj.mats.length;obj.mats.push(name)}return i;
  }
  function pushGroup(mi,count){
   const g=obj.groups,last=g[g.length-1];
   if(last&&last.mi===mi)last.count+=count;else g.push({mi:mi,start:obj.pos.length/3-count,count:count});
  }
  function idx(s,len){const n=parseInt(s,10);return n>=0?n-1:len+n}
  function vert(tok){
   const p=tok.split('/'),vi=idx(p[0],V.length/3);
   obj.pos.push(V[vi*3],V[vi*3+1],V[vi*3+2]);
   if(p.length>1&&p[1]!==''){const ti=idx(p[1],VT.length/2);obj.uv.push(VT[ti*2],VT[ti*2+1])}else obj.uv.push(0,0);
   if(p.length>2&&p[2]!==''){const ni=idx(p[2],VN.length/3);obj.nor.push(VN[ni*3],VN[ni*3+1],VN[ni*3+2]);obj.hasNor=true}else obj.nor.push(0,0,0);
  }
  const lines=String(text).split('\n');
  for(let li=0;li<lines.length;li++){
   const line=lines[li].trim();
   if(line===''||line.charCodeAt(0)===35)continue;
   const sp=line.indexOf(' ');
   const k=sp<0?line:line.substring(0,sp),rest=sp<0?'':line.substring(sp+1).trim();
   switch(k){
    case 'v':{const a=rest.split(/\s+/);V.push(+a[0],+a[1],+a[2]);break}
    case 'vn':{const a=rest.split(/\s+/);VN.push(+a[0],+a[1],+a[2]);break}
    case 'vt':{const a=rest.split(/\s+/);VT.push(+a[0],+a[1]);break}
    case 'o':case 'g':
     if(obj&&obj.pos.length===0)obj.name=rest;else newObject(rest);
     break;
    case 'mtllib':mtllibs.push(rest);break;
    case 'usemtl':curMat=rest;break;
    case 'f':{
     if(!obj)newObject('');
     const t=rest.split(/\s+/);if(t.length<3)break;
     const before=obj.pos.length/3;
     for(let i=1;i<t.length-1;i++){vert(t[0]);vert(t[i]);vert(t[i+1])}
     pushGroup(matIndex(curMat),obj.pos.length/3-before);
     break}
    default:break;
   }
  }
  const group=new THREE.Group();
  group.userData.mtllibs=mtllibs;
  for(const o of objects){
   if(o.pos.length===0)continue;
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(o.pos,3));
   if(o.hasNor)geo.setAttribute('normal',new THREE.Float32BufferAttribute(o.nor,3));else geo.computeVertexNormals();
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));
   const mats=o.mats.length?o.mats:[''];

   const mlist=mats.map(n=>{
    if(n==='')return new THREE.MeshLambertMaterial({color:0xcccccc,name:'__default__'});
    const m=(this.materials&&typeof this.materials.create==='function')?this.materials.create(n):null;
    return m||new THREE.MeshLambertMaterial({color:0xff00ff,name:'__missing__'});
   });
   let mesh;
   if(mlist.length>1){
    for(const g of o.groups)geo.addGroup(g.start,g.count,g.mi);
    mesh=new THREE.Mesh(geo,mlist);
   }else mesh=new THREE.Mesh(geo,mlist[0]);
   mesh.name=o.name;
   mesh.userData.mtlNames=o.mats.slice();
   group.add(mesh);
  }
  return group;
 }
}
THREE.OBJLoader=OBJLoader;
})();
