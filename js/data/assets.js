const SND={
 menu:'assets/audio/Ghost Story - Kevin MacLeod Horror Music.mp3',
 malam:'assets/audio/326966__wingsofirony__ambience-night-crickets.wav',
 kertas:'assets/audio/63514__florian_reinke__paper5.wav',
 kunci:'assets/audio/73093__lg__keys-06.wav',
 senter:'assets/audio/869751__reolbox__classic-arcade-button-with-cherry-game-switch-multiple-presses.wav',
 langkah:'assets/audio/516692_amekiano_pasos-steps.wav',
 gagal:'assets/audio/331912__kevinvg207__wrong-buzzer.wav',
 berhasil:'assets/audio/607926__robinhood76__10661-bonus-correct-answer.wav',
 hantu:'assets/audio/413670__cydon__alien_data_transmission.mp3',
 hantu2:'assets/audio/413670__cydon__alien_data_transmission.mp3',
 jumpscare:'assets/audio/873425__enclosurex_studios__earrapescream.mp3',
 glitch:'assets/audio/738562__vladislavzh__digital-glitching-05.wav',
 detak:'assets/audio/564013__rlkhafi__heart_beat.wav',
 lemariBuka:'assets/audio/400329__n-razm__door_open.wav',
 lemariTutup:'assets/audio/652346__weak_hero__door-closed_1.wav',
 pintuBuka:'assets/audio/400329__n-razm__door_open.wav',
 selesai:'assets/audio/131662__bertrof__game-sound-correct_v2.wav',
 ending:'assets/audio/617627__klangkobold__the-last-victory.mp3'
};
(function(){
 if(typeof THREE==='undefined'||!THREE.TextureLoader||typeof TEX_EMBED==='undefined')return;
 const orig=THREE.TextureLoader.prototype.load;
 THREE.TextureLoader.prototype.load=function(url,onLoad,onProgress,onError){
  const src=(typeof url==='string'&&TEX_EMBED[url])||url;
  return orig.call(this,src,onLoad,onProgress,function(e){
   try{console.warn('[MIDNIGHT LAB] Texture failed to load:',url)}catch(_){}
   if(onError)onError(e)})}
})();
