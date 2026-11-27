const CAUGHT_TRISH=[
{snd:'assets/audio/413670__cydon__alien_data_transmission.mp3',stage:'tangkap',cam:'depan',lamp:'kedip',gop:{K:.55},at:{LUKY:[-2.75,10.4],TRISH:[-2.75,11.2]},look:{LUKY:[-2.75,0],TRISH:[-2.75,0]},anim:{LUKY:'takut'},fx:'shake',sv:'hukuman',bg:['#4a0d0d','#0a0202'],x:'The footsteps stopped right behind Luky. The lights in the room flickered.'},
{stage:'tangkap',cam:'dekat',lamp:'mati',gop:{K:.85},at:{LUKY:[-2.75,10.4],TRISH:[-2.75,10.95]},look:{LUKY:[-2.75,0],TRISH:[-2.75,0]},anim:{LUKY:'kaget',TRISH:'tunjuk'},fx:'shake',sv:'hukuman',bg:['#4a0d0d','#0a0202'],x:'Luky froze. Behind him, Trish reached out a cold hand without saying a word.'},
{stage:'tangkap',cam:'tinggi',pan:true,lamp:'redup',gop:{K:.85},pintu:'buka',seret:true,anim:{LUKY:'kaget',TRISH:'melayang'},look:{LUKY:[-2.75,0],TRISH:[-2.75,0]},sv:'lab',bg:['#3a0a0a','#080101'],x:'That hand dragged Luky away without a sound, into a darkness that seemed to have no end.'},
{snd:'assets/audio/73093__lg__keys-06.wav',stage:'tangkap',cam:'pintu',pan:true,lamp:'mati',pintu:'tutup',hide:['LUKY','TRISH'],fx:'flash',sv:'hukuman',bg:['#4a0d0d','#0a0202'],x:'The lab door closed softly, then a key was slowly turned, exactly like the teacher’s key that afternoon.'},
{stage:'tangkap',cam:'lorong',pan:true,lamp:'redup',hide:['LUKY','TRISH','ONNI'],sv:'hukuman',bg:['#2a0606','#050000'],x:'Luky vanished into the dark. On the lab desks, a few question sheets that had not yet been found were still waiting.',ok:true}];
const CAUGHT_ONNI=[
{snd:'assets/audio/413670__cydon__alien_data_transmission.mp3',stage:'tangkap',cam:'lorong',lamp:'biru',gop:{O:.5},at:{LUKY:[-2.75,10.5],ONNI:[-2.75,6]},look:{LUKY:[-2.75,0],ONNI:[-2.75,12]},anim:{LUKY:'takut'},fx:'flash',sv:'teman',bg:['#10204a','#02040d'],x:'The lights went out. Onni stood motionless, staring at Luky.'},
{stage:'tangkap',cam:'depan',pan:true,lamp:'biru',gop:{O:.7},at:{LUKY:[-2.75,10.5],ONNI:[-2.75,8.8]},look:{LUKY:[-2.75,8.8],ONNI:[-2.75,12]},anim:{LUKY:'takut'},sv:'teman',bg:['#10204a','#02040d'],x:'Onni did not touch Luky. Onni only drew closer, whispering.'},
{stage:'tangkap',cam:'tinggi',pan:true,lamp:'biru',gop:{O:.7},at:{LUKY:[-2.75,10.5],ONNI:[-2.75,8.8]},look:{LUKY:[-2.75,8.8],ONNI:[-2.75,12]},anim:{LUKY:'tunduk',ONNI:'bicara'},who:'ONNI',sv:'lab',bg:['#0c1838','#01030a'],x:'The whisper listed the question sheets Luky had found and the ones he had not, one by one, without missing a single one.'},
{stage:'tangkap',cam:'depan',pan:true,lamp:'mati',gop:{O:.25},padam:true,at:{LUKY:[-2.75,10.5],ONNI:[-2.75,8.8]},look:{LUKY:[-2.75,8.8],ONNI:[-2.75,12]},anim:{LUKY:'tunduk',ONNI:'melayang'},fx:'shake',sv:'teman',bg:['#10204a','#02040d'],x:'The darkness deepened. Luky’s body flickered, then vanished without a trace.'},
{stage:'tangkap',cam:'lorong',pan:true,lamp:'redup',hide:['LUKY','TRISH','ONNI'],sv:'lab',bg:['#081028','#010206'],x:'Nothing remained except the unfinished question sheets.',ok:true}];
const CAUGHT_SALAH=[
{snd:'assets/audio/413670__cydon__alien_data_transmission.mp3',stage:'tangkap',cam:'lorong',lamp:'merah',gop:{K:.35,O:.35},at:{LUKY:[-2.75,10.8],TRISH:[-3.05,5.5],ONNI:[-2.45,5.5]},look:{LUKY:[-2.75,0],TRISH:[-2.75,12],ONNI:[-2.75,12]},anim:{LUKY:'takut'},fx:'flash',sv:'lab',bg:['#3a0a0a','#080101'],x:'Too many wrong answers. The question sheets seemed to call out to the figure in front of him.'},
{stage:'tangkap',cam:'lorong',pan:true,lamp:'merah',gop:{K:.6,O:.6},spd:.7,go:{TRISH:[[-3.05,8.4]],ONNI:[[-2.45,8.4]]},anim:{LUKY:'takut'},sv:'lab',bg:['#3a0a0a','#080101'],x:'The two figures advanced side by side, without a sound, counting each of Luky’s mistakes one by one.'},
{stage:'tangkap',cam:'depan',pan:true,lamp:'merah',gop:{K:.8,O:.8},at:{TRISH:[-3.2,9.9],ONNI:[-2.3,9.9]},look:{LUKY:[-2.75,6.8],TRISH:'LUKY',ONNI:'LUKY'},anim:{LUKY:'takut'},fx:'shake',sv:'hukuman',bg:['#4a0d0d','#0a0202'],x:'They did not drag Luky away. They only counted: wrong, wrong, wrong, until the number passed the limit.'},
{stage:'tangkap',cam:'tinggi',pan:true,lamp:'mati',gop:{K:.3,O:.3},padam:true,anim:{LUKY:'kaget'},fx:'flash',sv:'lab',bg:['#050510','#000000'],x:'The lights went out all at once. Luky’s body flickered in the dark, then vanished without a trace.'},
{stage:'tangkap',cam:'lorong',pan:true,lamp:'redup',hide:['LUKY','TRISH','ONNI'],sv:'lab',bg:['#081028','#010206'],x:'The lab fell silent and empty again. The question sheets still waited to be answered.',ok:true}];
function caughtPlace(list){
 const C0=window.CAUGHT_AT;window.CAUGHT_XF=null;window.CAUGHT_AT=null;
 if(!C0)return list;
 const s0=list.find(s=>s.at&&s.at.LUKY&&(s.at.TRISH||s.at.ONNI));if(!s0)return list;
 const L0=[-2.75,10.5],gs=['TRISH','ONNI'].filter(n=>s0.at[n]).map(n=>s0.at[n]);
 const gx=gs.reduce((a,q)=>a+q[0],0)/gs.length-s0.at.LUKY[0],gz=gs.reduce((a,q)=>a+q[1],0)/gs.length-s0.at.LUKY[1];
 const th=Math.atan2(C0.uz,C0.ux)-Math.atan2(gz,gx),c=Math.cos(th),sn=Math.sin(th);
 let sc=1;try{const a=window.CUT3D&&CUT3D.api;if(a&&a.freeDist)sc=Math.max(.35,Math.min(1,a.freeDist(C0.x,C0.z,C0.ux,C0.uz,6,.9)/5.6))}catch(e){}
 const pt=(x,z,k)=>{const lx=(x-L0[0])*sc*(k||1),lz=(z-L0[1])*sc*(k||1);return[C0.x+lx*c-lz*sn,C0.z+lx*sn+lz*c]};
 window.CAUGHT_XF={pt:pt,x:C0.x,z:C0.z,ux:C0.ux,uz:C0.uz,L0:L0,sc:sc};
 const m1=o=>{if(!o)return o;const r={};for(const n in o)r[n]=pt(o[n][0],o[n][1]);return r};
 return list.map(s=>{
  if(s.at)s.at=m1(s.at);
  if(s.go){const r={};for(const n in s.go){const g=s.go[n];r[n]=typeof g[0]==='number'?pt(g[0],g[1]):g.map(q=>pt(q[0],q[1]))}s.go=r}
  if(s.look){const r={};for(const n in s.look){const q=s.look[n];r[n]=Array.isArray(q)?pt(q[0],q[1]):q}s.look=r}
  delete s.pintu;return s})}
function caughtScript(g,wrongFail){
 const src=wrongFail?CAUGHT_SALAH:(g?CAUGHT_ONNI:CAUGHT_TRISH);
 return caughtPlace(src.map(s=>Object.assign({},s)))}
const END_JELEK=[
{stage:'jalan',cam:'belakang',amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav',CUT_SND.motor],sv:'pintu',bg:['#0a0a14','#000000'],x:'Luky rode alone down the quiet forest road. There was no one around, only streetlights and thick darkness. He let out a sigh of relief.'},
{stage:'jalan',cam:'sorot',pan:true,hantu:'O',hdelay:.6,amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav',CUT_SND.motor],sv:'pintu',bg:['#1a0505','#000000'],x:'Then, at the edge of the road, a faint shadow appeared for an instant, then vanished.'},
{snd:'assets/audio/413670__cydon__alien_data_transmission.mp3',stage:'jalan',cam:'depan',pan:true,jok:'K',fx:'shake',amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav',CUT_SND.motor],sv:'pintu',bg:['#3a0a0a','#080101'],x:'Luky kept staring straight ahead. Suddenly a shadowy figure was already sitting on the back seat, right behind his shoulder.'},
{stage:'rumah',cam:'lebar',amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav'],sv:'rumah',bg:['#1f2a4a','#05070f'],x:'Luky finally made it home. He parked his motorbike and went in through the front door without once looking behind him.'},
{stage:'tidur',cam:'samping',amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav'],sv:'rumah',bg:['#1f2a4a','#05070f'],x:'That night Luky fell asleep under his blanket, sure that it was all over.'},
{snd:'assets/audio/413670__cydon__alien_data_transmission.mp3',stage:'tidur',cam:'jendela',pan:true,mata:true,fx:'flash',amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav'],sv:'rumah',bg:['#050510','#000000'],x:'At his bedroom window, Trish and Onni stood outside, staring in without blinking. They did not need a door. They were only waiting for Luky to let his guard down.'},
{stage:'tidur',cam:'jendela',mata:true,amb:['assets/audio/326966__wingsofirony__ambience-night-crickets.wav'],sv:'rumah',bg:['#2f2f1a','#0a0a05'],x:'BAD ENDING: FOLLOWED HOME. The questions you answered wrong followed you home. Study the material again, then try again with fewer mistakes.',ok:true}];
tagScenes({caughtTrish:CAUGHT_TRISH,caughtOnni:CAUGHT_ONNI,caughtSalah:CAUGHT_SALAH,endJelek:END_JELEK});
