(function(){
 'use strict';
 const DEFAULT='en',STORE='mlab_lang';
 const LANGS={en:{label:'ENG',name:'English'},id:{label:'IDN',name:'Bahasa Indonesia'}};
 const dict={},listeners=[];
 let cur=DEFAULT;
 const valid=c=>typeof c==='string'&&Object.prototype.hasOwnProperty.call(LANGS,c);
 function load(){
  try{const v=localStorage.getItem(STORE);if(valid(v))return v}catch(_){}
  return DEFAULT}
 function save(c){try{localStorage.setItem(STORE,c)}catch(_){}}
 function lookup(code,key){
  let o=dict[code];
  if(!o)return undefined;
  const p=String(key).split('.');
  for(let i=0;i<p.length;i++){
   if(o===null||typeof o!=='object'||!Object.prototype.hasOwnProperty.call(o,p[i]))return undefined;
   o=o[p[i]]}
  return typeof o==='string'?o:undefined}
 function t(key,params){
  let s=lookup(cur,key);
  if(s===undefined)s=lookup(DEFAULT,key);
  if(s===undefined)return String(key);
  if(params)s=s.replace(/\{(\w+)\}/g,(m,n)=>Object.prototype.hasOwnProperty.call(params,n)?String(params[n]):m);
  return s}
 function has(key){return lookup(cur,key)!==undefined||lookup(DEFAULT,key)!==undefined}
 const ATTRS=[['data-i18n-title','title'],['data-i18n-placeholder','placeholder'],['data-i18n-aria-label','aria-label']];
 function apply(root){
  root=root||document;
  if(!root||!root.querySelectorAll)return;
  const q=sel=>{const a=Array.from(root.querySelectorAll(sel));if(root.matches&&root.matches(sel))a.unshift(root);return a};
  q('[data-i18n]').forEach(e=>{const k=e.getAttribute('data-i18n');if(has(k))e.textContent=t(k)});
  q('[data-i18n-html]').forEach(e=>{const k=e.getAttribute('data-i18n-html');if(has(k))e.innerHTML=t(k)});
  ATTRS.forEach(([a,at])=>q('['+a+']').forEach(e=>{const k=e.getAttribute(a);if(has(k))e.setAttribute(at,t(k))}));
  q('[data-lang]').forEach(e=>{
   const on=e.getAttribute('data-lang')===cur;
   e.classList.toggle('on',on);e.setAttribute('aria-pressed',on?'true':'false')});
  if(root===document&&document.documentElement)document.documentElement.lang=cur}
 function setLang(code){
  if(!valid(code))return false;
  const changed=code!==cur;
  cur=code;save(code);apply(document);
  if(changed)listeners.slice().forEach(fn=>{try{fn(cur)}catch(e){try{console.error('[i18n] listener error',e)}catch(_){}}});
  return true}
 function register(code,data){
  if(!valid(code)||!data||typeof data!=='object')return;
  dict[code]=data;
  if(code===cur&&document.body)apply(document)}
 function onChange(fn){
  if(typeof fn!=='function')return()=>{};
  listeners.push(fn);
  return()=>{const i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1)}}
 cur=load();
 document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-lang]'):null;
  if(b)setLang(b.getAttribute('data-lang'))});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>apply(document));
 else apply(document);
 window.I18N={t,has,apply,register,setLang,onChange,LANGS,DEFAULT,
  getLang:()=>cur};
})();
