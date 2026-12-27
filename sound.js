/* Local recordings and six original sixteen-bar arrangements. One audio graph
   and one transport, shared by the town, basket, visits and breathing room. */
const Sound=(()=>{
'use strict';
const Audio=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
const bank=null; // portable build embeds the same MP3s here
const musicKeys=['harbour','hills','square','heights','basket','rest'];
const stars=['starlight','starlight1','starlight2'];
const remixed=new Set([...stars,'purr','purr1','purr2','sea']);
// v14 32 kHz loops: [PCM seconds, seconds including MP3 padding].
const loopSpans={purr:[9,9.036],purr1:[8.9,8.964],purr2:[7.33,7.38],sea:[22.5,22.536]};
const loops=48,cache=new Map(),fetching=new Map(),activeSounds=new Set(),profiles=new Map(),lastTake={};
const clamp=x=>Math.max(0,Math.min(1,x)),now=()=>ctx.currentTime;
let ctx,out,fxBus,scoreBus,enabled=false,sleeping=false,watch,reported='',bound=false,waiting=false,blocked=false,stalled=false;
let phrase=null,phraseId=0,cascade=0;
let previousType,probe,attempt=0,epoch=0,request=0,queue=[],track,petting,seaBed,reply;
let wantedSea=false,heat=0,petId=-1,sceneKey='basket',volume=.76,music=.56,effects=.75,origin=0,petPromise,seaPromise,scorePromise;
let retryAt=0,missing=false,audition=null;
const visible=()=>!sleeping&&!document.hidden,active=()=>enabled&&visible()&&ctx?.state==='running'&&!stalled;
const status=()=>!enabled?'off':!Audio?'unsupported':!visible()?'waiting':blocked?'blocked':missing?'missing':active()?'ready':'waiting';
function publish(){
 const state=status();
 if(state!==reported){reported=state;watch?.(state)}
 return state
}
function session(on){
 try{
  const s=navigator.audioSession;if(!s)return;
  if(on){if(previousType==null)previousType=s.type||'auto';if(s.type!=='playback')s.type='playback'}
  else if(previousType!=null){if(s.type==='playback')s.type=previousType;previousType=null}
 }catch{}
}
function profile(id){
 id=Number.isInteger(id)&&id>=0&&id<100?id:0;
 if(profiles.has(id))return profiles.get(id);
 const soul=Soul.get(id),n=(id*.61803398875+.19)%1,timbre=(id*.41421356+.32)%1;
 // Three separate voices, reshaped by each kitten's weight, breath and disposition.
 const take=(id*7+Math.floor(id/8))%3;
 const p=Object.freeze({id,take,key:['purr','purr1','purr2'][take],
  rate:.876+.156*n+.133*soul.energy,shade:-2.6+timbre*4+1.6*soul.energy,
  warmth:2.6*soul.gentle-1.6*n,offset:timbre*.81,attack:.11+.16*soul.gentle,
  length:2.27+.29*soul.beats+.23*n,energy:soul.energy,gentle:soul.gentle});
 profiles.set(id,p);return p
}
function voice(id){
 const p=profile(id);
 return (p.take===0?'Бархатное':p.take===1?'Мягкое':'Тихое')+(p.rate>1.045?' с быстрой трелью':p.gentle>.77?' с долгим вздохом':p.shade>0?' с лёгким шелестом':' с низким переливом')
}
async function bytes(k){
 if(bank){
  const b=atob(bank[k]),a=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  return a.buffer
 }
 const response=await fetch('audio/'+k+'.mp3?v='+(remixed.has(k)?14:9),{cache:'force-cache'});
 if(!response.ok)throw Error('Missing audio '+k);
 return response.arrayBuffer()
}
// Modern browsers also return a promise when callbacks are supplied.
// Handle it as well, so a corrupt download cannot leak a page-level rejection.
function decode(device,bytes){
 return new Promise((ok,fail)=>{
  device.decodeAudioData(bytes,ok,fail)?.catch?.(fail)
 })
}
function sample(k){
 const old=cache.get(k);
 if(old){cache.delete(k);cache.set(k,old);return Promise.resolve(old)}
 if(fetching.has(k))return fetching.get(k);
 const device=ctx;
 const p=bytes(k).then(buf=>decode(device,buf)).then(b=>{
  if(!b||!(b.duration>0))throw Error('Empty sound');
  cache.set(k,b);
  // Only keep the two most recent decoded scores. A retired track can finish its fade.
  const songs=[...cache.keys()].filter(x=>musicKeys.includes(x));
  while(songs.length>2)cache.delete(songs.shift());
  return b
 }).catch(()=>{missing=true;retryAt=Date.now()+3200;publish();return null}).finally(()=>fetching.delete(k));
 fetching.set(k,p);return p
}
function cleanup(v){
 activeSounds.delete(v);
 try{v.src.disconnect();v.g.disconnect();for(const f of v.filters)f.disconnect()}catch{}
 if(v===reply)reply=null;
 if(v===phrase)phrase=null;
}
function stop(v,fade=0){
 if(!v||!activeSounds.has(v))return;
 // A release on a future source would still let its attack through.
 if(active()&&fade>0&&(v.startAt==null||v.startAt<now())){
  glide(v.g.gain,0,fade);
  try{v.src.stop(now()+fade+.03)}catch{}
 }else{
  cleanup(v);try{v.src.stop()}catch{}
 }
}
function glide(g,target,d){
 const t=now(),x=g.value;
 if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
 else g.cancelScheduledValues(t);
 // WebKit can otherwise interpolate from a much earlier event and step at t.
 g.setValueAtTime(x,t);
 g.linearRampToValueAtTime(target,t+d)
}
function source(buffer,bus=fxBus,rate=1,loop=false,p=null){
 const src=ctx.createBufferSource(),g=ctx.createGain(),v={src,g,filters:[],target:0};
 src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate;g.gain.value=0;
 let tail=src;
 if(p){
  // Bring out the soft trill on small speakers without boosting the low rumble.
  for(const [type,hz,db] of [['lowshelf',152,p.warmth],['peaking',285,2.3],['highshelf',280,p.shade]]){
   const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.gain.value=db;
   if(type==='peaking')f.Q.value=.9;
   tail.connect(f);tail=f;v.filters.push(f)
  }
  v.id=p.id
 }
 tail.connect(g);g.connect(bus);src.onended=()=>cleanup(v);activeSounds.add(v);
 return v
}
function silence(){
 stopPreview(true);
 ++attempt;++epoch;++request;clearTimeout(probe);waiting=false;
 if(out)out.gain.value=0;
 for(const v of activeSounds)stop(v);
 ++phraseId;phrase=track=reply=petting=seaBed=null;queue=[];wantedSea=false;heat=0;petId=-1;
 scorePromise=petPromise=seaPromise=null;
 if(ctx&&ctx.state!=='closed')try{ctx.suspend().catch(()=>{})}catch{}
 session(false);publish()
}
function background(){sleeping=true;audition?.notify?.('done');silence()}
function foreground(){sleeping=false;publish()}
function init(on,callback,mix={}){
 watch=callback;reported='';enabled=!!on;
 music=clamp(mix.music??music);effects=clamp(mix.effects??effects);
 if(!bound){
  bound=true;
  const gesture=e=>{if(enabled&&!e.repeat)unlock()};
  for(const name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,gesture,{capture:true,passive:true});
  window.addEventListener('pagehide',background);window.addEventListener('pageshow',foreground);
  document.addEventListener('visibilitychange',()=>document.hidden?background():foreground())
 }
 if(!enabled)silence();
 return publish()
}
function mix(m,e){
 music=clamp(m);effects=clamp(e);
 if(!ctx)return;
 glide(fxBus.gain,effects,.046);glide(scoreBus.gain,.68*music,.1);
 score();ambience();syncPet()
}
function wake(){
 if(!active())return publish();
 blocked=waiting=false;out.gain.value=1;
 const time=Date.now(),list=queue;queue=[];
 for(const q of list)if(q.until>=time)q.run();
 score();ambience();syncPet();
 return publish()
}
function open(){
 try{ctx=new Audio({latencyHint:'interactive'})}catch{ctx=new Audio()}
 out=ctx.createGain();fxBus=ctx.createGain();scoreBus=ctx.createGain();
 fxBus.gain.value=effects;scoreBus.gain.value=.68*music;
 fxBus.connect(out);scoreBus.connect(out);out.connect(ctx.destination);
 origin=now();
 ctx.onstatechange=()=>{
  if(!enabled||!visible())return;
  if(ctx.state==='running')wake();
  else{if(ctx.state==='closed'){silence();blocked=true}publish()}
 }
}
function checkClock(){
 clearTimeout(probe);
 const c=ctx,t=c.currentTime;
 probe=setTimeout(()=>{
  if(!enabled||!visible()||ctx!==c)return;
  if(c.state!=='running'||c.currentTime<=t){
   stalled=c.state==='running';blocked=true;waiting=false;queue=[];publish()
  }else wake()
 },950)
}
function unlock(){
 if(!enabled||!visible()||!Audio)return publish();
 if(missing&&Date.now()>=retryAt){missing=false;score();ambience();syncPet()}
 if(active()&&out.gain.value>0)return publish();
 const seq=++attempt;
 function denied(){
  if(attempt!==seq||!enabled||!visible()||active())return;
  waiting=false;blocked=true;publish()
 }
 try{
  if(stalled){
   stalled=false;ctx.onstatechange=null;
   ++epoch;++request;queue=[];scorePromise=petPromise=seaPromise=null;
   for(const v of activeSounds)stop(v);
   track=petting=seaBed=reply=null;ctx.close().catch(()=>{});ctx=null
  }
  session(true);
  if(!ctx||ctx.state==='closed')open();
  blocked=false;
  if(ctx.state!=='running'){
   waiting=true;ctx.resume().then(()=>{if(seq===attempt)wake()},denied);
   const warm=ctx.createBufferSource();warm.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   warm.connect(out);warm.onended=()=>warm.disconnect();warm.start()
  }
  checkClock();
  if(active())wake()
 }catch{denied()}
 return publish()
}
function setEnabled(on){
 stopPreview(true);
 enabled=!!on;
 if(!enabled){silence();return publish()}
 return unlock()
}
function play(run,ms=790,preview=false){
 if(!enabled||!visible()||!Audio)return;
 if(active()){run();return}
 if(waiting&&queue.length<14)queue.push({run,preview,until:Date.now()+ms})
}
function scene(key,level=1){
 const dest=typeof key==='number'?musicKeys[key]:key;
 if(dest&&musicKeys.includes(dest))sceneKey=dest;
 if(sceneKey!=='basket'){++phraseId;stop(phrase,.16);phrase=null}
 volume=clamp(level);score()
}
function score(){
 if(!active())return;
 if(!music||!volume){stop(track,.45);track=scorePromise=null;return}
 const key=sceneKey;
 if(track?.key===key){
  scorePromise=null;
  if(track.target!==volume){glide(track.g.gain,volume,.72);track.target=volume}
  return
 }
 if(scorePromise?.key===key)return;
 const token=scorePromise={key};
 sample(key).then(b=>{
  if(token!==scorePromise)return;
  scorePromise=null;if(!b||key!==sceneKey||!active()||!music||!volume)return;
  const previous=track,t=now()+.012;
  const start=Math.min(1105/44100,Math.max(0,b.duration-loops)),length=Math.min(b.duration,loops);
  const next=source(b,scoreBus,length/loops,true);next.key=key;next.target=volume;
  next.src.loopStart=start;next.src.loopEnd=start+length;
  // All themes share a 48 s clock. A new instrument joins at the same beat.
  next.src.start(t,start+((t-origin)%loops)*length/loops);
  const fade=previous?2.45:1.13;
  next.g.gain.setValueAtTime(0,t);
  next.g.gain.linearRampToValueAtTime(volume*.40,t+fade*.52);
  next.g.gain.linearRampToValueAtTime(volume,t+fade);
  track=next;stop(previous,fade)
 })
}
// Alternate actual paw contacts. This shuffle does not consume game randomness.
let pad=0,starStep=0;
function variation(key){
 // Three tiny phrases share the notes and felt attack of the basket song.
 if(key==='starlight'){
  const take=[0,1,0,2,1,2,0,2,1][starStep];
  starStep=(starStep+1)%9;return stars[take]
 }
 if(key==='paw'){
  const take=[0,2,1,0,1,2,0,2,1,2,0,1][pad];
  pad=(pad+1)%12;return 'paw'+take
 }
 if(!['tap','wool','merge'].includes(key))return key;
 lastTake[key]=!lastTake[key];
 return lastTake[key]?key:key+'1'
}
function effect(name,gain=.45,rate=1,delay=0,preview=false){
 if(!preview&&!effects)return;
 const at=Date.now(),key=variation(name),stamp=epoch,round=cascade;
 const melody=name.startsWith('combo'),ticket=melody?++phraseId:0;
 const stale=()=>stamp!==epoch||(!preview&&(round!==cascade||!effects))||(melody&&ticket!==phraseId);
 play(()=>{
  if(stale())return;
  if(name==='merge'&&active()){
   // Prepare the little answers without putting them on the critical path.
   for(let n=1;n<=4;n++)if(!cache.has('combo'+n))sample('combo'+n)
  }
  sample(key).then(b=>{
   const age=(Date.now()-at)/1000;
   if(!b||!active()||stale()||age>(preview?3:.58)+delay||activeSounds.size>19)return;
   const v=source(b,preview?out:fxBus,Math.min(2.6,Math.max(.5,rate)));
   if(melody){stop(phrase,.118);phrase=v}
   v.oneShot=!preview;v.startAt=now()+.005+Math.max(0,delay-age);
   v.g.gain.value=stars.includes(key)?gain*.84:gain;
   v.src.start(v.startAt)
  })
 },preview?2450:590,preview)
}
// Decode only the short samples expected in this level. Never start a
// context here. A blocked browser must wait for a real user gesture.
function prime(keys){
 if(!enabled||!effects||!visible()||!ctx)return false;
 for(const k of keys)if(!cache.has(k)&&!fetching.has(k))sample(k);
 if(keys.includes('starlight'))for(const k of stars.slice(1))sample(k);
 return true
}
// Neither audition changes the saved mix or wakes the score when muted.
// One temporary route to the destination, released on exit or interruption.
function stopPreview(replacing=false){
 const run=audition;if(!run)return;
 audition=null;clearTimeout(run.timer);
 for(const v of run.voices)stop(v);
 if(!enabled&&!replacing){
  try{ctx?.suspend().catch(()=>{})}catch{}
  session(false)
 }
}
function preview(id,notify){
 stopPreview(true);
 if(!visible()||!Audio){notify?.('unsupported');return}
 const run=audition={voices:new Set(),notify};
 const finish=state=>{if(run===audition){stopPreview();notify?.(state)}};
 const p=Number.isInteger(id)?profile(id):null;
 const cues=p?[[p.key,.74,0]]:[['paw0',.35,0],['paw2',.23,.132],['bell',.39,.43]];
 notify?.('loading');
 run.timer=setTimeout(()=>finish('blocked'),10000);
 try{
  if(enabled){missing=false;unlock()}
  else{
   session(true);
   if(!ctx||ctx.state==='closed')open();
   out.gain.value=0
  }
  const device=ctx;
  const ready=device.state==='running'?null:device.resume();
  Promise.all([ready,...cues.map(([key])=>sample(key))]).then(([, ...buffers])=>{
   if(run!==audition)return;
   if(!visible()||device!==ctx||device.state!=='running')return finish('blocked');
   if(buffers.some(b=>!b))return finish('missing');
   const start=now()+.008;
   buffers.forEach((buffer,index)=>{
    const [,gain,delay]=cues[index],when=start+delay;
    const v=source(buffer,device.destination,p?.rate||1,false,p);
    run.voices.add(v);v.startAt=when;
    v.src.onended=()=>{
     cleanup(v);run.voices.delete(v);
     if(!run.voices.size)finish('done')
    };
    if(p)playVoice(v,p,when);
    else{v.g.gain.value=gain;v.src.start(when)}
   });
   notify?.('playing')
  }).catch(()=>finish('blocked'))
 }catch{finish('blocked')}
}
function test(notify){preview(null,notify)}
function playVoice(v,p,t){
 const a=v.g.gain,d=p.length;
 a.setValueAtTime(0,t);a.linearRampToValueAtTime(.74,t+p.attack);
 a.setValueAtTime(.74,t+d-.63);a.linearRampToValueAtTime(0,t+d);
 v.src.start(t,p.offset*Math.max(0,v.src.buffer.duration-d*p.rate-.1));v.src.stop(t+d+.03)
}
function prepare(id){
 if(!enabled||!ctx)return;
 const key=profile(id).key;
 if(!cache.has(key))sample(key)
}
function purr(id=0,preview=false,victory=false){
 const p=profile(id),ticket=++request,stamp=epoch,at=Date.now();
 if(victory){
  // Includes contacts queued in this very frame and older, fading combos.
  // 60 ms release + 30 ms stop margin fits inside the 108 ms breath.
  ++cascade;++phraseId;phrase=null;
  queue=queue.filter(q=>q.preview);
  for(const v of activeSounds)if(v.oneShot)stop(v,.060);
  if(reply?.oneShot)reply=null
 }
 if(!effects&&!preview)return;
 play(()=>sample(p.key).then(b=>{
  if(!b||!active()||stamp!==epoch||request!==ticket||(!preview&&!effects))return;
  if(victory&&Date.now()-at>1500)return;
  stop(reply,.12);reply=source(b,preview?out:fxBus,p.rate,false,p);
  reply.oneShot=!preview;reply.startAt=now()+(victory?.108:.008);
  playVoice(reply,p,reply.startAt)
 }),1500,preview)
}
function startLoop(src,key,offset=0){
 // Some decoders keep the 1105-sample lead-in. Leave gapless buffers alone.
 const [length,padded]=loopSpans[key],duration=src.buffer.duration;
 const trim=Math.abs(duration-padded)<.001;
 const start=trim?1105/32000:0,span=trim?length:duration;
 src.loopStart=start;src.loopEnd=start+span;
 src.start(now(),start+offset*span)
}
function syncPet(){
 if(petting&&(!heat||petId!==petting.id)){stop(petting,.27);petting=null}
 if(!heat||!active()||!effects||Date.now()<retryAt)return;
 const p=profile(petId);
 if(!petting){
  if(petPromise?.id===petId)return;
  const token=petPromise={id:petId};
  sample(p.key).then(b=>{
   if(petPromise!==token)return;
   petPromise=null;if(!b||!active()||!heat||p.id!==petId||!effects)return;
   petting=source(b,fxBus,p.rate,true,p);startLoop(petting.src,p.key,p.offset);syncPet()
  });return
 }
 const target=.20+.68*Math.sqrt(heat);
 if(Math.abs(target-petting.target)<.012)return;
 petting.g.gain.setTargetAtTime(target,now(),petting.target?.069:p.attack*.38);
 petting.target=target
}
function pet(id,value){
 if(!enabled||!visible())return;
 heat=clamp(value||0);petId=id;syncPet()
}
function ambience(){
 if(!wantedSea){stop(seaBed,.97);seaBed=seaPromise=null;return}
 if(!active()||seaBed||seaPromise||!effects)return;
 const token=seaPromise={};
 sample('sea').then(b=>{
  if(token!==seaPromise)return;
  seaPromise=null;if(!b||!active()||!wantedSea||!effects)return;
  seaBed=source(b,fxBus,1,true);
  // A far shoreline, behind the quietest breathing arrangement.
  startLoop(seaBed.src,'sea');glide(seaBed.g.gain,.17,2.2)
 })
}
function sea(on){wantedSea=!!on&&enabled&&visible();ambience()}
function quietStop(){
 ++request;heat=0;petId=-1;petPromise=null;wantedSea=false;
 stop(petting,.27);petting=null;ambience()
}
// Two stems follow the video clock. Keep their gains on the game's existing
// buses so the master switch and the two independent sliders always apply.
function film(){
 let buffers,voices=[],closed=false,anchor=0;
 async function load(musicBytes,effectBytes){
  if(closed||!enabled||!ctx)return;
  const device=ctx;
  const decoded=await Promise.all([decode(device,musicBytes),decode(device,effectBytes)]);
  if(!decoded.every(b=>b?.duration>0))throw Error('Empty film audio');
  if(!closed)buffers=decoded
 }
 function pause(){
  for(const voice of voices)stop(voice,.019);
  voices=[]
 }
 function sync(position){
  if(closed||!active()||!buffers)return;
  const t=now();
  // Never retrigger the music on normal decoder jitter. A longer interruption,
  // seek, or a restored AudioContext must restart BOTH stems at the same point.
  if(voices.length&&voices.every(v=>activeSounds.has(v))&&Math.abs(t-anchor-position)<.15)return;
  pause();
  if(buffers.some(b=>b.duration<=position+.025))return;
  const when=t+.009;
  anchor=when-position;
  for(let i=0;i<2;i++){
   const voice=source(buffers[i],i?fxBus:scoreBus);
   voices.push(voice);
   voice.startAt=when;
   voice.g.gain.setValueAtTime(0,when);
   voice.g.gain.linearRampToValueAtTime(1,when+.015);
   voice.src.start(when,position)
  }
 }
 function dispose(){closed=true;pause();buffers=null}
 return {load,sync,pause,dispose}
}
return {film,init,unlock,status,setEnabled,test,preview,stopPreview,profile,voice,prepare,prime,effect,purr,pet,sea,quietStop,scene,mix};
})();
