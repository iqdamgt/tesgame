

(function(){
'use strict';
if(typeof THREE==='undefined')throw new Error('[MIDNIGHT LAB] MTLLoader dimuat sebelum three.min.js');

class MTLLoader extends THREE.Loader{
 constructor(manager){super(manager)}
 load(url,onLoad,onProgress,onError){
  const scope=this,path=(this.path==='')?THREE.LoaderUtils.extractUrlBase(url):this.path;
  const loader=new THREE.FileLoader(this.manager);
  loader.setPath(this.path);loader.setRequestHeader(this.requestHeader);loader.setWithCredentials(this.withCredentials);
  loader.load(url,function(text){
   try{onLoad(scope.parse(text,path))}catch(e){if(onError)onError(e);else console.error(e);scope.manager.itemError(url)}
  },onProgress,onError)
 }
 setMaterialOptions(o){this.materialOptions=o;return this}

 parse(text,path){
  const lines=String(text).split(/\r?\n/),info={};
  let cur=null;
  for(let i=0;i<lines.length;i++){
   let line=lines[i].trim();
   if(line.length===0||line.charAt(0)==='#')continue;
   const p=line.indexOf(' ');
   let key=(p>=0)?line.substring(0,p):line;key=key.toLowerCase();
   let value=(p>=0)?line.substring(p+1).trim():'';
   if(key==='newmtl'){cur={name:value};info[value]=cur;continue}
   if(!cur)continue;
   if(key==='ka'||key==='kd'||key==='ks'||key==='ke'){
    const s=value.split(/\s+/,3).map(parseFloat);cur[key]=s;
   }else cur[key]=value;
  }
  const mc=new MaterialCreator(this.resourcePath||path,this.materialOptions);
  mc.setCrossOrigin(this.crossOrigin);mc.setManager(this.manager);mc.setMaterials(info);
  return mc;
 }
}

function MaterialCreator(baseUrl,options){
 this.baseUrl=baseUrl||'';this.options=options||{};this.materialsInfo={};this.materials={};
 this.materialsArray=[];this.nameLookup={};this.crossOrigin='anonymous';
 this.side=(this.options.side!==undefined)?this.options.side:THREE.FrontSide;
 this.wrap=(this.options.wrap!==undefined)?this.options.wrap:THREE.RepeatWrapping;
}
MaterialCreator.prototype={
 constructor:MaterialCreator,
 crossOrigin:'anonymous',
 setCrossOrigin:function(v){this.crossOrigin=v;return this},
 setManager:function(m){this.manager=m},
 setMaterials:function(info){this.materialsInfo=info;this.materials={};this.materialsArray=[];this.nameLookup={}},
 preload:function(){for(const n in this.materialsInfo)this.create(n)},
 getIndex:function(n){return this.nameLookup[n]},
 getAsArray:function(){let i=0;for(const n in this.materialsInfo){this.materialsArray[i]=this.create(n);this.nameLookup[n]=i;i++}return this.materialsArray},
 create:function(name){if(this.materials[name]===undefined)this.materials[name]=this.createMaterial_(name);return this.materials[name]},
 createMaterial_:function(name){
  const info=this.materialsInfo[name],params={name:name,side:this.side};
  const scope=this;
  function setMap(key,val){
   if(params[key])return;
   const url=scope.baseUrl+val.split(/\s+/).pop();
   const t=new THREE.TextureLoader(scope.manager).setCrossOrigin(scope.crossOrigin).load(url);
   t.wrapS=t.wrapT=scope.wrap;params[key]=t;
  }
  for(const prop in info){
   const v=info[prop];if(v===''||v===undefined)continue;
   switch(prop.toLowerCase()){
    case 'kd':params.color=new THREE.Color().fromArray(v);break;
    case 'ks':params.specular=new THREE.Color().fromArray(v);break;
    case 'ke':params.emissive=new THREE.Color().fromArray(v);break;
    case 'map_kd':setMap('map',v);break;
    case 'd':{const d=parseFloat(v);if(d<1){params.opacity=d;params.transparent=true}break}
   }
  }
  return new THREE.MeshPhongMaterial(params);
 }
};
MTLLoader.MaterialCreator=MaterialCreator;
THREE.MTLLoader=MTLLoader;
})();
