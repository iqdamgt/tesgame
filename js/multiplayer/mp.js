const MDF={mudah:{n:'EASY',total:10,delay:55,act:20,fp:0.6,lv:1,col:'#4caf50'},sedang:{n:'MEDIUM',total:15,delay:40,act:25,fp:0.5,lv:2,col:'#e0a030'},sulit:{n:'HARD',total:20,delay:25,act:30,fp:0.4,lv:3,col:'#e53935'}};
const mpTotal=(d,n)=>MDF[d].total+3*(Math.max(1,n|0)-1);
let gT2=null;
const SPX=[-1.5,-0.9,-0.3,0.3,0.9,1.5],CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let hist=[],gtm={},score={},spec=null,QI=0;
let peer=null,conns={},isHost=false,myId='',code='',roster=[],mmode='sedang',msub='indonesia',conn=null,go2=false,nid=1,st={},rem={},E={},gone={},keySpot=null,keyTaken=null,doorOp=false,myCaught=false,myEsc=false,endMsg=null,endSent=false,occ={},wave=0,allP=[],failSent=false,failMode=false,gT=null,sendT=0,scPos=null,scRy=0,mpObj='',chatOn=false;
const eid=i=>E[i]||(E[i]={}),nameOf=i=>(roster.find(r=>r.id===i)||{n:'?'}).n,clean=n=>String(n||'').replace(/[<>]/g,'').trim().slice(0,12)||T('mp.defaultName');
let dlgRe=null,rzRe=null,rzEnd=false,myTok='',toks={};
function dlg(t,m,b,cb,re){dlgRe=re||null;$('dt').textContent=t;$('dm').textContent=m;$('db').textContent=b||T('common.ok');$('dlg').style.display='flex';$('db').onclick=()=>{$('dlg').style.display='none';cb&&cb()}}
function dlgK(tk,mk,bk,cb,p){const re=()=>[T(tk),T(mk,p),T(bk||'common.ok')],r=re();dlg(r[0],r[1],r[2],cb,re)}
const mjStay=()=>{try{if(peer)peer.destroy()}catch(e){}peer=null;conn=null;isHost=false};
const backMenu=()=>{try{sessionStorage.removeItem('mlab_sess');sessionStorage.removeItem('mlab_rm')}catch(e){}location.hash='menu';location.reload()};
const HK={G:1,SV:1,KY:1,KT:1,KD:1,DO:1,CT:1,EX:1,LV:1,F:1},sco=i=>score[i]||(score[i]={b:0,s:0});
function bc(m){for(const i in conns)if(conns[i].open)conns[i].send(m)}
function all(m){if(isHost&&HK[m.t])hist.push(m);bc(m);apply(m)}
function mpSend(m){if(isHost)hostMsg('p0',m);else if(conn&&conn.open)conn.send(m)}
$('sm2').onclick=()=>{$('sm').style.display='none';$('mm').style.display='flex'};
$('mm0').onclick=()=>{$('mm').style.display='none';$('sm').style.display='flex'};
$('mjb').onclick=()=>{$('mjr').style.display='flex'};
$('mjg').onclick=()=>{const c=$('mjc').value.trim().toUpperCase();if(c.length<4)return dlgK('mp.err.roomCodeTitle','mp.err.roomCodeInvalid');joinRoom(c)};
$('mcr').onclick=()=>{isHost=true;myId='p0';roster=[{id:'p0',n:T('mp.defaultNameN',{n:1})}];openRoom(0)};
function openRoom(n,cd){code=cd||'';if(!cd)for(let i=0;i<5;i++)code+=CH[Math.random()*CH.length|0];if(peer)try{peer.destroy()}catch(e){}peer=new Peer('mlab-'+code);roster[0].pid='mlab-'+code;
 peer.on('open',showLobby);peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 peer.on('error',e=>{if(e.type==='unavailable-id'&&n<(cd?12:5))setTimeout(()=>openRoom(n+1,cd),cd?1500:0);else if(!go2)dlgK('mp.err.createFailTitle','mp.err.createFailMsg','common.back',backMenu)});
 peer.on('connection',c=>{c.on('data',m=>onHost(c,m));c.on('close',()=>onLeave(c))})}
function joinRoom(cd,o){o=o||{};code=cd;let ok=0,done=0,to=0;
 const fail=m=>{if(done)return;done=1;clearTimeout(to);if(o.rj){try{sessionStorage.removeItem('mlab_sess')}catch(e){}m='mp.err.reconnectFail';dlgK('mp.err.joinFailTitle',m,'common.back',backMenu);return}dlgK('mp.err.joinFailTitle',m,'common.ok',mjStay)},
 retry=()=>{if(done||!(o.tries>0))return false;done=1;clearTimeout(to);try{peer.destroy()}catch(e){}setTimeout(()=>joinRoom(cd,Object.assign({},o,{tries:o.tries-1})),2000);return true};
 peer=new Peer();
 to=setTimeout(()=>{if(!ok&&!retry())fail('mp.err.notFoundSlow')},12000);
 let cn=0;peer.on('open',()=>{if(cn)return;cn=1;conn=peer.connect('mlab-'+code,{reliable:true,serialization:'json'});conn.on('open',()=>conn.send(o.rj?{t:'rj',id:o.rj,k:o.k}:{t:'j',n:o.name}));conn.on('data',m=>{ok=1;clearTimeout(to);apply(m)});
  conn.on('close',onHostGone)});
 peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 peer.on('error',e=>{if(done)return;if(e.type==='peer-unavailable'){if(!retry())fail('mp.err.notFound')}else if(!ok&&!retry())fail('mp.err.noServer')})}
function onHostGone(){if(endSent)return;
 if(go2&&!myEsc&&!myCaught){let sv=null;try{sv=JSON.parse(sessionStorage.getItem('mlab_sess')||'null')}catch(e){}
  if(sv){dlgK('mp.err.connLostTitle','mp.err.connLostMsg','mp.err.cancel',backMenu);setTimeout(()=>{try{sv.n=(sv.n||0)+1;sv.t=Date.now();sessionStorage.setItem('mlab_sess',JSON.stringify(sv))}catch(e){}location.hash='menu';location.reload()},1200);return}}
 if(!myEsc||spec)dlgK('mp.err.roomClosedTitle','mp.err.roomClosedMsg','common.back',backMenu)}
function onHost(c,m){
 if(m.t==='rj'){const r=roster.find(x=>x.id===m.id),e=r&&E[r.id];
  if(!go2||!r||!toks[r.id]||m.k!==toks[r.id]||(e&&(e.c||e.x))){c.send({t:'no',r:'Unable to reconnect: your game session has already ended.'});setTimeout(()=>c.close(),400);return}
  const old=conns[r.id];if(old&&old!==c){old._id=null;try{old.close()}catch(x){}}
  clearTimeout(gtm[r.id]);delete gtm[r.id];c._id=r.id;conns[r.id]=c;r.pid=c.peer;eid(r.id).l=0;E[r.id].r=0;delete st[r.id];
  hist=hist.filter(h=>!(h.t==='LV'&&h.id===r.id));c.send({t:'RJ',id:r.id,h:hist,o:occ,w:sco(r.id).s});all({t:'RJN',id:r.id,n:r.n,pid:c.peer});return}
 if(m.t==='j'){if(go2||roster.length>=6){c.send({t:'no',r:go2?'The game has already started.':'Room is full (maximum 6 players).'});setTimeout(()=>c.close(),400);return}
 for(const k in conns){if(conns[k]!==c&&conns[k].peer===c.peer){const o=conns[k];o._id=null;delete conns[k];roster=roster.filter(x=>x.id!==k);try{o.close()}catch(x){}}}const id='p'+nid++;c._id=id;conns[id]=c;roster.push({id,n:m.n?clean(m.n):T('mp.defaultNameN',{n:roster.length+1}),pid:c.peer});const tk=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);toks[id]=tk;c.send({t:'W',id,k:tk});lob();return}
 if(c._id)hostMsg(c._id,m)}
function onLeave(c){const id=c._id;if(!id||conns[id]!==c)return;delete conns[id];if(!go2){roster=roster.filter(r=>r.id!==id);lob();return}
 const e=E[id];if(e&&(e.c||e.x))return markLeft(id);
 all({t:'DC',id,n:nameOf(id)});gtm[id]=setTimeout(()=>markLeft(id),15000)}
function markLeft(id){delete gtm[id];if(conns[id])return;eid(id).l=1;all({t:'LV',id,n:nameOf(id)});keyDrop(id,1);chkEnd()}
function keyDrop(id,w){if(keyTaken!==id||doorOp)return;const s=id==='p0'?{x:C.position.x,z:C.position.z,h:hid}:st[id];let x=s?s.x:-0.62,z=s?s.z:-13.3;
 if(s&&s.h){let b=null,bd=1e9;for(const c of cabs){const d=Math.hypot(c.pos.x-x,c.pos.z-z);if(d<bd){bd=d;b=c}}if(b){x=b.pos.x;z=b.pos.z+b.f*1.1}}
 all({t:'KD',id,n:nameOf(id),w,x:+x.toFixed(2),y:0.06,z:+z.toFixed(2)})}
const lob=()=>all({t:'L',r:roster,m:mmode,s:msub});
function showLobby(){$('dlg').style.display='none';$('mm').style.display='none';$('lby').style.display='flex';renderLobby()}
function renderLobby(){$('m_code').textContent=code;$('m_list').innerHTML='';roster.forEach(r=>{const d=document.createElement('div');d.textContent=r.n+(r.id===myId?' '+T('chat.you'):'')+(r.id==='p0'?' '+T('mp.host'):'');$('m_list').appendChild(d)});
 const c=MDF[mmode];$('m_stat').textContent=T('mp.stat',{players:roster.length,mode:diffName(mmode).toUpperCase(),subject:mapelName(msub),questions:Math.min(mpTotal(mmode,roster.length),BANK[msub].length),delay:c.delay});
 [...$('m_modes').children].forEach(b=>{b.textContent=diffName(b.dataset.m).toUpperCase()});
 [...$('m_modes').children].forEach(b=>{b.classList.toggle('on',b.dataset.m===mmode);b.disabled=!isHost});
 [...$('m_subs').children].forEach(b=>{b.classList.toggle('on',b.dataset.s===msub);b.disabled=!isHost});
 $('m_start').style.display=isHost?'inline-block':'none';$('m_start').disabled=roster.length<2;$('m_wait').textContent=isHost?(roster.length<2?T('mp.waitFriend'):''):T('mp.waitHost')}
for(const d in MDF){const b=document.createElement('button');b.dataset.m=d;b.textContent=diffName(d).toUpperCase();b.style.setProperty('--c',MDF[d].col);b.onclick=()=>{if(isHost){mmode=d;lob()}};$('m_modes').appendChild(b)}
for(const k in MAPEL){const b=document.createElement('button');b.dataset.s=k;b.setAttribute('data-i18n','subject.'+k);b.textContent=mapelName(k);b.onclick=()=>{if(isHost){msub=k;lob()}};$('m_subs').appendChild(b)}
$('m_ok').onclick=()=>{const n=clean($('m_name').value);mpSend({t:'nm',n})};
$('m_cp').onclick=()=>{try{navigator.clipboard.writeText(code)}catch(e){}$('m_cp').setAttribute('data-i18n','chat.copied');$('m_cp').textContent=T('chat.copied')};
$('m_out').onclick=backMenu;window.mpBackMenu=()=>{try{if(peer)peer.destroy()}catch(e){}backMenu()};$('m_start').onclick=()=>{if(roster.length>=2)hostGo()};
for(const i of['m_name','mjc','m_in','mpci'])$(i).addEventListener('keydown',e=>e.stopPropagation()),$(i).addEventListener('keyup',e=>e.stopPropagation());
function addChat(n,m,sys){for(const id of['m_log','mpcl']){const l=$(id),d=document.createElement('div');if(sys)d.className='sys';else{const b=document.createElement('b');b.textContent=n+': ';d.appendChild(b)}d.appendChild(document.createTextNode(m));l.appendChild(d);while(l.children.length>40)l.removeChild(l.firstChild);l.scrollTop=1e5;if(id==='mpcl')setTimeout(()=>d.classList.add('old'),12000)}}
const sendChat=i=>{const v=$(i).value.trim();$(i).value='';if(v)mpSend({t:'c',m:v})};
$('m_in').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')sendChat('m_in')};
function chatOpen(o){chatOn=o;$('mpc').classList.toggle('open',o);$('mpci').style.display=o?'block':'none';if(o){if(document.pointerLockElement)document.exitPointerLock();$('mpci').focus()}else{$('mpci').blur();if(started)R.domElement.requestPointerLock()}}
$('mpci').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){sendChat('mpci');chatOpen(false)}if(e.key==='Escape')chatOpen(false)};
addEventListener('keydown',e=>{if(MP&&e.code==='Enter'&&!chatOn){e.preventDefault();chatOpen(true)}});
function hostMsg(id,m){switch(m.t){
 case'nm':{const r=roster.find(x=>x.id===id);if(r){r.n=clean(m.n);lob()}break}
 case'c':all({t:'C',n:nameOf(id),m:String(m.m).slice(0,120)});break;
 case's':{const n=v=>Number.isFinite(v)?v:0,cl=v=>Math.max(-40,Math.min(40,n(v))),o={x:cl(m.x),z:cl(m.z),y:n(m.y),p:n(m.p),w:m.w?1:0,h:m.h?1:0,r:m.r?1:0,f:m.f?1:0};if(Number.isInteger(m.q)&&Array.isArray(m.o)&&m.o.length<=8&&m.o.every(Number.isInteger)){o.q=m.q;o.o=m.o;o.k=Number.isInteger(m.k)?m.k:-1}st[id]=o;break}
 case'rd':eid(id).r=1;break;
 case'wa':{const e=eid(id);if(e.c||e.x||e.l)break;sco(id).s++;break}
 case'pg':{const e=eid(id),now=Date.now(),k=m.k|0;if(k<0||k>2||e.c||e.x||e.l||now-(e.pg||0)<1000)break;e.pg=now;const cl=(v,a)=>Math.max(-a,Math.min(a,+v||0));all({t:'PG',id,n:nameOf(id),k,x:cl(m.x,6),z:cl(m.z,16)});break}
 case'sv':{const e=eid(id),pp=papers.find(p=>p.userData.id===m.id);if(!pp||e.c||e.x||e.l)break;
 const sl=pp.userData.soal,n=sl&&sl.o?sl.o.length:0,o=m.o,k=m.k;
 if(!n||!Array.isArray(o)||o.length!==n||!Number.isInteger(k)||k<0||k>=n)break;
 const seen={};let pm=true;for(const v of o){if(!Number.isInteger(v)||v<0||v>=n||seen[v]){pm=false;break}seen[v]=1}
 if(!pm||o[k]!==sl.b)break;
 const sx=id==='p0'?{x:C.position.x,z:C.position.z}:st[id];if(sx&&Math.hypot(sx.x-pp.position.x,sx.z-pp.position.z)>4.5)break;
 sco(id).b++;all({t:'SV',id:m.id,by:nameOf(id),f:found+1});if(found>=TOTAL)all({t:'KY',s:keySpot});break}
 case'kt':{const e=eid(id);if(keyTaken||!keySpot||found<TOTAL||e.c||e.x||e.l)break;const sx=id==='p0'?{x:C.position.x,z:C.position.z}:st[id];if(!sx||Math.hypot(sx.x-keySpot.x,sx.z-keySpot.z)>4.5)break;all({t:'KT',by:id,n:nameOf(id)});break}
 case'do':if(keyTaken===id&&!doorOp)all({t:'DO',by:id});break;
 case'cb':{if(!Number.isInteger(m.i)||m.i<0||m.i>=cabs.length)break;if(Object.keys(occ).some(i=>occ[i]===id&&i!=m.i))break;all({t:'CB',id,i:m.i,ok:(!occ[m.i]||occ[m.i]===id)&&!eid(id).c?1:0});break}
 case'cu':if(occ[m.i]===id)all({t:'CU',i:m.i});break;
 case'fail':{const e=eid(id);if(e.c||e.x||e.l)break;if(GS.st==='rush'||GS2.st==='rush'||sco(id).s<FAIL_AT){failDeny(id);break}
 const sx=id==='p0'?{x:C.position.x,z:C.position.z,y:yaw}:st[id],k=(sx&&sx.z<=1.4)?1:0,g=k?GS2:GS,D=FAIL_GH_SPD*2.4;
 if(GS.rs==='idle')gPick();
 all({t:'F',id,n:nameOf(id),g:g.gid,k});
 g.x=sx?sx.x+Math.sin(sx.y)*D:0;g.z=sx?sx.z+Math.cos(sx.y)*D:0;g.st='rush';g.rid=id;g.t=0;g.todo=[];g.path=[];GS.rs='on';amb=true;ghOp(1,k);GM[k].GH.position.set(g.x,0,g.z);break}
 case'ex':{const e=eid(id);if(!doorOp||e.c||e.x||e.l)break;e.x=1;all({t:'EX',id,n:nameOf(id)});chkEnd();break}}}
function genKey(){const r=Math.random(),sg=()=>Math.random()<.5?-1:1,s=slots[Math.random()*slots.length|0];
 if(r<1/3)return{x:s[0]+s[1]*1.25,y:0.52,z:s[2]};
 if(r<2/3)return Math.random()<.25?{x:sg()*0.55,y:0.83,z:sg()*13.3}:{x:s[0]+s[1]*0.4,y:0.81,z:s[2]+0.3};
 return{x:sg()*(2.2+Math.random()*1.2),y:0.06,z:-10+Math.random()*20}}
function hostGo(){
  const bk=BANK[msub]||BANK.indonesia,tot=Math.min(mpTotal(mmode,roster.length),bk.length),q=[...bk.keys()].sort(()=>Math.random()-.5),a=[],b=[];
 slots.forEach((s,i)=>(s[2]>1.4?a:b).push(i));a.sort(()=>Math.random()-.5);b.sort(()=>Math.random()-.5);
 const P=[];for(let i=0;i<tot;i++)P.push({i,s:i%2?b.pop():a.pop(),q:q[i]});go2=true;hist=[];all({t:'G',m:mmode,s:msub,P,K:genKey(),R:roster.map((r,i)=>({id:r.id,n:r.n,i,pid:r.pid}))})}
function chkEnd(){if(endSent)return;const al=roster.filter(r=>!(E[r.id]&&(E[r.id].c||E[r.id].x||E[r.id].l)));if(al.length)return;
 all({t:'EN',w:roster.filter(r=>E[r.id]&&E[r.id].x).map(r=>r.n),c:roster.filter(r=>E[r.id]&&E[r.id].c).map(r=>r.n),s:roster.map(r=>({n:r.n,b:sco(r.id).b,s:sco(r.id).s,x:E[r.id]&&E[r.id].x?1:E[r.id]&&E[r.id].c?2:3}))})}
function apply(m){if(m.q&&!QI){QI=1;const b=banner,p=play,a=addChat;banner=play=addChat=()=>{};try{apply(m)}finally{banner=b;play=p;addChat=a;QI=0}return}
switch(m.t){
 case'no':try{sessionStorage.removeItem('mlab_sess')}catch(e){}{const NOK={'Unable to reconnect: your game session has already ended.':'mp.err.sessionEnded','The game has already started.':'mp.err.started','Room is full (maximum 6 players).':'mp.err.full'};const rec=typeof m.r==='string'&&m.r.indexOf('Unable to reconnect')===0;if(NOK[m.r])dlgK('mp.err.cannotJoinTitle',NOK[m.r],rec?'common.back':'common.ok',rec?backMenu:mjStay);else dlg(T('mp.err.cannotJoinTitle'),m.r,T(rec?'common.back':'common.ok'),rec?backMenu:mjStay)};break;
 case'W':myId=m.id;myTok=m.k||'';showLobby();break;
 case'RJ':$('dlg').style.display='none';myId=m.id;go2=true;for(const h of m.h)apply(Object.assign({q:1},h));if(m.o)for(const i in m.o)if(m.o[i]!==myId)occ[i]=m.o[i];wrong=m.w|0;failSent=false;upd();break;
 case'RJN':delete gone[m.id];{const r=roster.find(x=>x.id===m.id);if(r&&m.pid)r.pid=m.pid}if(m.id!==myId)addChat('',T('chat.reconnected',{name:m.n}),1);upd();break;
 case'DC':if(m.id!==myId)addChat('',T('chat.disconnected',{name:m.n}),1);break;
 case'PG':if(window.addPing)addPing(m);break;
 case'RM':if(window.rematchGo)rematchGo(false,m.m);break;
 case'L':roster=m.r;mmode=m.m;if(m.s&&BANK[m.s])msub=m.s;renderLobby();break;
 case'C':addChat(m.n,m.m);break;
 case'G':if(!isHost)try{sessionStorage.setItem('mlab_sess',JSON.stringify({code,id:myId,k:myTok,t:Date.now(),n:0}))}catch(e){}mpStart(m);break;
 case'S':for(const i in m.p)if(i!==myId&&!isHost)st[i]=m.p[i];if(!isHost){gT=m.g;gT2=m.h}break;
 case'GA':if(reading&&!reading.userData.lock)closePaper();ghBanner(m.g|0);addChat('',T('chat.ghostsAppear',{a:GHN[m.g|0],b:GHN[(m.g|0)^1]}),1);break;
 case'CB':if(m.ok){occ[m.i]=m.id;if(m.id===myId)hide(cabs[m.i]);else cabAnim(m.i,470)}else if(m.id===myId)bannerT('notif.cabinetOccupied',null,2500);break;
 case'CU':if(occ[m.i]&&occ[m.i]!==myId)cabAnim(m.i,650);delete occ[m.i];break;
 case'F':if(m.id!==myId&&!myCaught&&!myEsc&&!gone[myId])bannerT('notif.mpWrongLimit',{name:m.n,ghost:GHN[m.g|0]},6000);addChat('',T('chat.wrongLimit',{name:m.n,ghost:GHN[m.g|0]}),1);break;
 case'SV':{const p=papers.find(x=>x.userData.id===m.id);found=m.f;if(p){if(reading===p){const w=p.userData.lock&&p.userData.pick>=0&&!p.userData.done;reading=null;pn.style.display='none';if(w&&wrong>=FAIL_AT&&!myCaught&&!myEsc)mpFail()}S.remove(p);papers=papers.filter(x=>x!==p)}bannerT('notif.mpSolved',{name:m.by,found,total:TOTAL},2500);
  if(!papers.length&&found<TOTAL){wave++;mkWave();bannerT('notif.waveMp',{wave:wave+1,waves:Math.ceil(TOTAL/PER),count:papers.length},4500)}upd();break}
 case'KY':keySpot=m.s;if(keySpot.cab===undefined)spawnKey(keySpot.x,keySpot.y,keySpot.z);play('selesai');mpObj='obj.mpFindKey';upd();
  bannerT('notif.mpAllAnswered',null,8000);break;
 case'KT':keyTaken=m.by;if(keyObj){S.remove(keyObj);keyObj=null}nearKey=false;if(m.by===myId){hasKey=true;play('kunci')}mpObj='obj.mpOpenDoor';upd();bannerT('notif.mpKeyTaken',{name:m.n},6000);break;
 case'KD':keyTaken=null;if(m.id===myId)hasKey=false;if(keyObj){S.remove(keyObj);keyObj=null}keySpot={x:m.x,y:m.y,z:m.z};spawnKey(m.x,m.y,m.z);mpObj='obj.mpFindKey';upd();
  {const kk=m.w?'notif.mpKeyDroppedLeft':'notif.mpKeyDroppedCaught',nn=m.n,sh=()=>bannerT(kk,{name:nn},7000);if(m.q||m.w)sh();else setTimeout(sh,6300)}
  addChat('',T(m.w?'chat.keyDroppedLeft':'chat.keyDroppedCaught',{name:m.n}),1);if(!m.q)play('selesai');break;
 case'DO':doorOp=true;animDoor();mpObj='obj.mpEscape';upd();bannerT('notif.mpDoorOpen',null,5000);if(m.by===myId&&!m.q)setTimeout(exitSeq,1600);break;
 case'CT':gone[m.id]=1;{const a=rem[m.id];if(a){a.dead=1;a.fT=0;a.g.traverse(o=>{if(o.material&&o.material.emissive)o.material.emissive.setHex(0xaa0000)})}}
  if(m.id===myId){fl2=null;myCaught=true;caught(m.k|0);scPos=GM[JK].GH.position.clone();scRy=GM[JK].GH.rotation.y}else if(!myEsc)bannerT('notif.mpAbducted',{name:nameOf(m.id),ghost:GHN[m.g|0]},6000);for(const i in occ)if(occ[i]===m.id)delete occ[i];addChat('',T('chat.abducted',{name:nameOf(m.id),ghost:GHN[m.g|0]}),1);upd();break;
 case'EX':gone[m.id]=1;for(const i in occ)if(occ[i]===m.id)delete occ[i];if(m.id!==myId)bannerT('notif.mpEscaped',{name:m.n},3500);addChat('',T('chat.escaped',{name:m.n}),1);upd();break;
 case'LV':gone[m.id]=1;for(const i in occ)if(occ[i]===m.id)delete occ[i];addChat('',T('chat.left',{name:m.n}),1);upd();break;
 case'FN':failUndo();break;
 case'EN':endSent=true;endMsg=m;try{sessionStorage.removeItem('mlab_sess')}catch(e){}if(!(scT>=0&&scT<95))showEnd();break}}
function mkWave(){allP.filter(p=>Math.floor(p.i/PER)===wave).forEach(p=>{const[x0,dr,z]=slots[p.s],m=MLChars.paper(paperMat);m.position.set(x0+dr*0.45,0.78,z-0.32);m.rotation.y=(p.s%7-3)*0.17;m.userData.soal=SOAL[p.q];m.userData.id=p.i;S.add(m);papers.push(m)})}
const mpFail=()=>{if(!failSent){failSent=true;mpSend({t:'fail'});mpFailSeq()}};
function failUndo(){failSent=false;if(fl2&&fl2.mp&&!myCaught&&!myEsc){fl2=null;unlock()}}
function failDeny(id){if(id==='p0')failUndo();else{const c=conns[id];if(c&&c.open)c.send({t:'FN'})}}
window.mpOcc=c=>{const o=occ[cabs.indexOf(c)];return !!o&&o!==myId};
window.mpCab=c=>{if(mpOcc(c)){bannerT('notif.cabinetOccupied',null,2500);return}const n=performance.now();if(hid||hiding||n-(mpCab.t||0)<700)return;mpCab.t=n;mpSend({t:'cb',i:cabs.indexOf(c)})};window.mpOnUnhide=c=>mpSend({t:'cu',i:cabs.indexOf(c)});
function mpStart(g){MP=true;spec=null;document.body.classList.add('mp');go2=true;mmode=g.m;if(g.s&&BANK[g.s])msub=g.s;setMapel(msub);roster=g.R;const c=MDF[g.m];TOTAL=g.P.length;FAIL_AT=Math.ceil(c.total*c.fp);papers.forEach(p=>S.remove(p));papers=[];found=0;wrong=0;
 allP=g.P;wave=0;mkWave();
 keySpot=g.K;AMB_ACT=c.act;gCfg(c.delay,c.act,c.lv);const me=g.R.find(r=>r.id===myId);C.position.set(SPX[me?me.i:0],1.6,11.3);yaw=0;pitch=0;
 g.R.forEach(r=>{if(r.id!==myId)mkRem(r)});document.body.classList.add('pl');$('lby').style.display='none';stopBGM();$('mpc').style.display='flex';
 const bl=$('bl');bl.style.display='flex';runBar(7000,p=>{$('lf2').style.width=p*100+'%';$('lp2').textContent=loadTxt(p)},()=>{bl.style.display='none';
  guideSt={m:'mp',d:g.m,s:msub,n:g.R.length,total:TOTAL,delay:c.delay,act:c.act,fail:FAIL_AT};guideRender();
  $('gs').onclick=()=>{$('gd').style.display='none';startGame();mpSend({t:'rd'});upd()};$('gd').style.display='flex'})}
const mpHud=()=>{hudMode='p';hudEl.textContent=(mpObj?T('hud.objective',{text:T(mpObj)}):T('hud.mpProgress',{found,total:TOTAL,wave:wave+1,waves:Math.ceil(TOTAL/PER),wrong,limit:FAIL_AT}))+'   '+T('hud.alive',{alive:roster.filter(r=>!gone[r.id]).length,total:roster.length})};
window.mpHud=mpHud;window.mpDoorOpen=()=>doorOp;
const mpSolve=id=>{const p=papers.find(x=>x.userData.id===id),u=p&&p.userData;mpSend({t:'sv',id,o:u&&u.ord,k:u&&u.pick})};
window.mpOnHide=c=>{if(MP&&keySpot&&keySpot.cab===cabs.indexOf(c)&&!keyTaken&&found>=TOTAL)mpSend({t:'kt'})};
function mpDoor(){if(doorOp)exitSeq();else if(hasKey)mpSend({t:'do'});else bannerT(found>=TOTAL?(keyTaken?'notif.mpDoorLockedTeam':'notif.mpDoorLockedFind'):'notif.mpDoorLockedAnswer',{found,total:TOTAL},2500)}
function exitSeq(){if(ended||myCaught)return;ended=true;locked=true;const fo=$('fo');fo.style.display='block';requestAnimationFrame(()=>requestAnimationFrame(()=>fo.style.opacity=1));
 setTimeout(()=>{if(myCaught||over){fo.style.display='none';fo.style.opacity=0;ended=false;return}stopPlay(isHost);myEsc=true;mpSend({t:'ex'});fo.style.display='none';fo.style.opacity=0;if(endMsg)showEnd();else if(!(window.startSpec&&startSpec()))panelK('mp.youEscapedTitle','mp.youEscapedMsg',0)},1800)}
function panelK(hk,mk,btn,p){const re=()=>[T(hk),T(mk,p)],r=re();panel(r[0],r[1],btn,re)}
function panel(h,t,btn,re){rzRe=re||null;rzEnd=false;stopMalam();ghStop();[pr,pn,bn,hudEl,$('hd'),$('ex')].forEach(e=>e.style.display='none');$('rzh').textContent=h;$('rzt').innerHTML=t;$('rzb').style.display=btn?'inline-block':'none';$('rzr').style.display=(btn&&isHost)?'inline-block':'none';$('rz').style.display='flex'}
function mpAfterScare(){if(endMsg)showEnd();else if(!(window.startSpec&&startSpec()))panelK('mp.abductedTitle','mp.abductedMsg',1,{ghost:GHN[cgid]})}
function scoreHtml(m){if(!m.s||!m.s.length)return'';const e=x=>String(x).replace(/[<>&]/g,''),top=Math.max(...m.s.map(r=>r.b)),ST=['',T('mp.stEscaped'),T('mp.stAbducted'),T('mp.stDisconnected')];
 return '<table><tr><th>'+T('mp.thPlayer')+'</th><th>'+T('mp.thCorrect')+'</th><th>'+T('mp.thWrong')+'</th><th>'+T('mp.thStatus')+'</th></tr>'+[...m.s].sort((a,b)=>b.b-a.b||a.s-b.s).map(r=>'<tr><td>'+e(r.n)+'</td><td>'+r.b+'</td><td>'+r.s+'</td><td>'+ST[r.x]+'</td></tr>').join('')+'</table>'}
function showEnd(re){if(!re&&window.stopSpec)stopSpec();const m=endMsg,e=n=>n.replace(/[<>&]/g,'');
 const rf=()=>m.w.length?[T('mp.escapedTitle'),T('mp.escapedList')+'<b>'+m.w.map(n=>e(n)).join('<br>')+'</b>'+(m.c.length?'<br><br>'+T('mp.abductedList')+m.c.map(e).join(', '):'')]:[T('mp.gameOver'),T('mp.gameOverMsg')];
 const r=rf();panel(r[0],r[1],1,rf);rzEnd=true;
 if(m.w.length&&!re&&SND.ending){const a=new Audio(SND.ending);a.play().catch(()=>{})}
 $('rzs').innerHTML='<b>'+T('mp.scoreboard')+'</b>'+scoreHtml(m)+(isHost?'':'<div style="margin-top:10px;opacity:.8;font-size:14px">'+T('mp.hostRematch')+'</div>')}
$('rzb').onclick=backMenu;
{const ex=$('ex');let lt=0;const go=e=>{if(e.cancelable)e.preventDefault();const n=performance.now();if(n-lt<300)return;lt=n;interact()};ex.addEventListener('pointerdown',go);ex.addEventListener('click',go)}
document.addEventListener('pointerlockchange',()=>{$('mpl').style.display='none';if(MP&&started){const ps=$('ps');if(document.pointerLockElement)ps.style.display='none';else if(!chatOn&&$('cfg').style.display!=='flex')ps.style.display='flex'}});$('mpl').onclick=()=>R.domElement.requestPointerLock();
function mkAv(){const g=new THREE.Group();g.rotation.order='YXZ';
 const pv=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);return p};
 const rig={torso:pv(0,1.05),head:pv(0,1.4),armL:pv(-0.345,1.4),armR:pv(0.345,1.4),legL:pv(-0.115,0.7),legR:pv(0.115,0.7)};
 MLChars.dressHuman(rig,{head:true});
 const hp=rig.head,aR=rig.armR,tr=mkTorch();tr.rotation.x=-Math.PI/2;tr.position.set(0,-0.62,0);tr.visible=false;aR.add(tr);
 return{g,hp,aL:rig.armL,aR,tr,lL:rig.legL,lR:rig.legR,amp:0,ph:0,sT:0.3,cur:null,dead:0,fT:0,...mkFl()}}
let GLT=null;
function mkFl(){if(!GLT){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,245,210,1)');gr.addColorStop(0.25,'rgba(255,235,170,.55)');gr.addColorStop(1,'rgba(255,230,150,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);GLT=new THREE.CanvasTexture(c)}
 const sp=new THREE.SpotLight(0xfff2cc,0,24,Math.PI/7,0.4,1.5),spt=new THREE.Object3D();S.add(sp);S.add(spt);sp.target=spt;
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:GLT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0}));gl.scale.set(0.8,0.8,1);gl.visible=false;S.add(gl);
 return{sp,spt,gl,fi:0}}
function remLight(a,s,id,dt,hd){const c=a.cur,on=!!s.f&&!hd&&!gone[id]&&!a.dead;a.fi+=((on?1:0)-a.fi)*Math.min(1,dt*12);
 const cp=Math.cos(s.p),dx=-Math.sin(c.y)*cp,dy=Math.sin(s.p),dz=-Math.cos(c.y)*cp;
 const show=a.fi>0.02&&id!==spec;a.gl.visible=show;a.tr.visible=show;
 a.g.updateMatrixWorld(true);LP.set(0,0,-0.16);a.tr.localToWorld(LP);
 a.sp.position.copy(LP);a.spt.position.set(LP.x+dx,LP.y+dy,LP.z+dz);a.sp.intensity=3*a.fi;
 if(show){a.gl.position.set(LP.x+dx*0.04,LP.y+dy*0.04,LP.z+dz*0.04);a.gl.material.opacity=0.9*a.fi}}
const LP=new THREE.Vector3();
function tagSpr(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 32px sans-serif';x.textAlign='center';x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,8,256,48);x.fillStyle='#fff';x.fillText(n,128,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,fog:false}));s.scale.set(1.1,0.275,1);s.position.y=2.1;return s}
function mkRem(r){const a=mkAv();a.g.visible=false;a.tag=tagSpr(r.n);a.tag.visible=false;S.add(a.tag);S.add(a.g);rem[r.id]=a}
function cabAnim(i,ms){const c=cabs[i];if(!c)return;c.tgt=1;const v=Math.max(0,1-Math.hypot(c.pos.x-C.position.x,c.pos.z-C.position.z)/14);if(v>0.03){play('lemariBuka',v);setTimeout(()=>play('lemariTutup',v),700)}clearTimeout(c.ct);c.ct=setTimeout(()=>{c.tgt=0},ms)}
function mpTick(dt,t){
 if(window.specTick)specTick(dt);if(window.pgTick)pgTick(dt);
 if(isHost&&GS.st==='rush0'){GS.rt+=dt;if(GS.rt>=2.4){const sx=GS.rid==='p0'?{x:C.position.x,z:C.position.z,y:yaw}:st[GS.rid];GS.x=sx?sx.x-Math.sin(sx.y)*16:0;GS.z=sx?sx.z-Math.cos(sx.y)*16:0;GS.st='rush';GS.t=0;GS.todo=[];GS.path=[];amb=true;ghOp(1);GH.position.set(GS.x,0,GS.z)}}
 if(isHost&&Object.values(E).some(e=>e.r)&&!endSent){GS.onApp=()=>all({t:'GA',g:GS.gid});
  const tg=roster.filter(r=>{const e=eid(r.id);return e.r&&!e.c&&!e.x&&!e.l}).map(r=>r.id==='p0'?{id:'p0',x:C.position.x,z:C.position.z,h:hid}:st[r.id]?{id:r.id,x:st[r.id].x,z:st[r.id].z,h:st[r.id].h}:null).filter(Boolean);
  const hs=gTick(dt,tg);hs.forEach((id,i)=>{if(!eid(id).c){E[id].c=1;const kk=hs.ks[i]|0;all({t:'CT',id,g:(kk?GS2:GS).gid,k:kk});keyDrop(id,0);chkEnd()}})}
 sendT+=dt;if(sendT>=0.083){sendT=0;if(!myCaught&&!myEsc&&started){const m={t:'s',x:C.position.x,z:C.position.z,y:yaw,p:pitch,w:walkN?1:0,h:hid?1:0,r:isRun()?1:0,f:spot.visible?1:0};if(reading){m.q=reading.userData.id;m.o=reading.userData.ord;m.k=reading.userData.pick}if(isHost)st.p0=m;else if(conn&&conn.open)conn.send(m)}
  if(isHost)bc({t:'S',p:st,g:[GS.x,GS.z,GS.ry,GS.op,GS.gid],h:[GS2.x,GS2.z,GS2.ry,GS2.op,GS2.gid]})}
 if(!isHost&&gT){const f=Math.min(1,dt*10);[[GS,gT,0],[GS2,gT2,1]].forEach(a=>{const g=a[0],q=a[1],k=a[2];if(!q)return;g.x+=(q[0]-g.x)*f;g.z+=(q[1]-g.z)*f;g.ry=q[2];GM[k].GH.position.set(g.x,0,g.z);GM[k].GH.rotation.y=g.ry;if(q[4]!==undefined&&q[4]!==g.gid){g.gid=q[4];setGhost(g.gid,k)}ghOp(q[3],k)})}
 if(fl2&&fl2.mp){const fy=fl2.y0+Math.PI,P=C.position,fk=fl2.k|0,FH=GM[fk].GH;FH.position.set(P.x-Math.sin(fy)*1.9,0,P.z-Math.cos(fy)*1.9);FH.rotation.y=Math.atan2(P.x-FH.position.x,P.z-FH.position.z);ghVis(1,fk)}
 if(isHost&&!(scPos&&scT>=0&&scT<95)&&!(fl2&&fl2.mp)){ghOp(GS.op,0);ghOp(GS2.op,1)}
 if(scPos&&scT>=0&&scT<95){const SJ=GM[JK].GH;SJ.position.copy(scPos);SJ.rotation.y=scRy;ghVis(1,JK)}
 else for(let k=0;k<2;k++){const gg=GRM[k];if(gg.op>0.01&&((!myCaught&&!myEsc)||spec))ghUpd(1-Math.hypot(gg.x-C.position.x,gg.z-C.position.z)/14,k);else if(!(scT>=0&&scT<95))ghStopK(k)}
 for(const id in rem){const a=rem[id],s=st[id];if(!s)continue;if(!a.cur)a.cur={x:s.x,z:s.z,y:s.y};const f=Math.min(1,dt*12),c=a.cur;
  const oc=Object.keys(occ).find(i=>occ[i]===id);let ci=oc!==undefined?+oc:-1;if(ci<0){let bd=1e9,bi=-1;cabs.forEach((q,i)=>{const d=Math.hypot(q.pos.x-s.x,q.pos.z-s.z);if(d<bd){bd=d;bi=i}});if(s.h||bd<0.28)ci=bi}
  const hd=ci>=0||!!s.h;
  if(hd){a.wasHid=1;if(ci>=0){c.x=cabs[ci].pos.x;c.z=cabs[ci].pos.z}}
  else if(a.wasHid){a.wasHid=0;c.x=s.x;c.z=s.z}
  else{c.x+=(s.x-c.x)*f;c.z+=(s.z-c.z)*f}
  c.y+=Math.atan2(Math.sin(s.y-c.y),Math.cos(s.y-c.y))*f;a.g.position.set(c.x,0,c.z);a.g.rotation.y=c.y;a.hp.rotation.x=s.p*0.8;
  const mv=s.w&&!a.dead;a.amp+=((mv?1:0)-a.amp)*Math.min(1,dt*6);if(mv)a.ph+=dt*(s.r?8:5);const w=Math.sin(a.ph)*a.amp;a.lR.rotation.x=w*0.55;a.lL.rotation.x=-w*0.55;a.aL.rotation.x=w*0.45;a.aR.rotation.x=-w*0.45*(1-a.fi)+(Math.PI/2+s.p)*a.fi;
  let vis=(!hd&&!gone[id]||a.dead&&a.fT<2.2)&&id!==spec;if(a.dead){a.fT+=dt;a.g.rotation.x=-Math.min(1,a.fT/0.9)*1.5}a.g.visible=vis;if(vis&&!a.g.parent)S.add(a.g);else if(!vis&&a.g.parent)S.remove(a.g);if(ci>=0)a.tag.position.set(cabs[ci].pos.x,2.35,cabs[ci].pos.z);else a.tag.position.set(c.x,hd?2.35:2.1,c.z);a.tag.visible=(!gone[id]||(a.dead&&a.fT<2.2))&&id!==spec;remLight(a,s,id,dt,hd);
  if(mv&&vis){a.sT+=dt;if(a.sT>(s.r?0.32:0.5)){a.sT=0;if(SND.langkah){a.au=a.au||new Audio(SND.langkah);a.au.volume=Math.max(0,1-Math.hypot(c.x-C.position.x,c.z-C.position.z)/14)*0.8;a.au.currentTime=0;a.au.play().catch(()=>{})}}}else a.sT=0.3}}
window.mpTick=mpTick;window.mpWrong=()=>mpSend({t:'wa'});
I18N.onChange(()=>{
 if(dlgRe&&$('dlg').style.display==='flex'){const r=dlgRe();$('dt').textContent=r[0];$('dm').textContent=r[1];$('db').textContent=r[2]}
 if($('lby').style.display==='flex'&&roster.length)renderLobby();
 if($('rz').style.display==='flex'){if(rzEnd&&endMsg)showEnd(true);else if(rzRe){const r=rzRe();$('rzh').textContent=r[0];$('rzt').innerHTML=r[1]}}
 if(MP&&started)upd()});
