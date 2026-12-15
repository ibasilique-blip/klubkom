/* One clock for picture, sound cues and captions. No timers run offscreen. */
const Cinema=(()=>{
'use strict';
const names=['Ветер на подоконнике','Вторая луна','Чей это нос?','Огонёк в море','Четвёртая капля','Песня на ветру','Тёплая посылка','Листочек','Без пяти пять','Выходной кукушки','Лишний лоскут','Сигнал с берега','Сотая звезда','А кому этот край?'];
const levels=[0,...Loom.houseEnds.map(row=>row[row.length-1]),1000];
const lengths=[24.5,9,9,14,8,9.5,13.5,8,9,16,9,10,6.5,21];
const words=[
 [[0,'На Ночь открытых окон позвали сто котят.'],[3.15,'Ветер, стой! Ты же унёс все приглашения!'],[6.5,'Одно из них нашло Плюшу.'],[9.56,'Ап… апчхи!'],[13.17,'На обороте была вышита подушка.'],[15.36,'А если связать каждому по пледу?'],[17.63,'Эй, клубок, постой!'],[20.86,'Держи за ниточку. Пойдём знакомиться!']],
 [[0,'Лунный кот вытянул из-за крыш ещё одну луну.'],[3,'Только эта почему-то шевелилась…'],[5.8,'И у неё были ушки!']],
 [[0,'Пять котят и один носок.'],[3.67,'Ну вот, теперь это шапка!'],[5.72,'А чей это нос с той стороны?']],
 [[0,'Искорка, посвети вон туда, на лодку.'],[2.75,'Из корзинки показались мятные ушки.'],[5.36,'Искорка, ответь ему огоньком!'],[9.25,'А на холмах кто-то оставил воду для звёзд.']],
 [[0,'Раз, два, три…'],[2.44,'А четвёртая?'],[5.38,'Сыграла на этаж ниже!']],
 [[0,'Ветер отнёс наши ноты на мельницу.'],[3.36,'С каждым оборотом песенка всё длиннее!'],[6.96,'А теперь она поплывёт дальше.']],
 [[0,'Корзина с булочками покатилась по склону.'],[3.7,'Пахнет корицей. Даже облака зарумянились!'],[7.35,'А куда это летит посылка?'],[10.32,'Сердечко на пакете. Это тому, кто замёрз!']],
 [[0,'За стеклом дрожал один листочек.'],[2.52,'Иней, давай укутаем его!'],[5.42,'Ой! Аж до весны согрели!']],
 [[0,'Чай остыл. Где же кукушка?'],[3.28,'Тише… В чашке что-то тикает.'],[6.23,'Уже без пяти пять! Бежим в башню!']],
 [[0,'Кукушка работала весь год без выходных.'],[3.56,'Сегодня за тебя покукуем мы!'],[7.38,'А ты лети куда захочешь.'],[11.52,'И спой нам чуть больше двух нот.']],
 [[0,'В свёртке что-то тихонько звенит…'],[3.2,'А ещё оно чихает!'],[6.03,'Пуфик, а зачем тебе столько ткани с краю?']],
 [[0,'Один… Два…'],[2.78,'Три! Маяк нас услышал!'],[5.4,'А эти мятные ушки я где-то видела…'],[7.72,'Эй, это же звезда Плюши!']],
 [[0,'Ну-ка, покажи ушки…'],[2.3,'Клубочек! Так это ты плыл к нам всё это время!']],
 [[0,'Последнее приглашение приплыло с острова.'],[3.6,'Оно тоже нашло дорогу домой.'],[7.1,'Все здесь! Подвиньтесь чуточку…'],[10.7,'Стойте! А кому этот край?'],[13.38,'Тут вышита ещё одна подушка.'],[17.25,'Тебе тут оставили место.']]
];
const sounds=[
 [[.28,'letter'],[.71,'letter',1.11],[1.12,'letter',1.28],[2.15,'flutter'],[2.82,'starlight'],[3.8,'flutter'],[5.98,'sheet'],[7.74,'wool'],[9.11,'button',.92],[10.16,'button',1.13],[10.63,'flutter',1.29],[10.85,'jump'],[12.83,'chime'],[13.85,'letter'],[15.12,'flutter'],[16.46,'wool'],[17.67,'paw'],[18.36,'paw'],[18.99,'paw'],[19.35,'jump'],[20.18,'wool'],[21.01,'bloom'],[21.87,'thread'],[22.61,'starlight'],[23.22,'purr',0]],
 [[.6,'thread'],[1.9,'starlight'],[3.36,'paw'],[4.56,'flutter'],[5.84,'paw'],[7.5,'splash'],[8.02,'purr',0]],
 [[.6,'flutter'],[1.32,'wool'],[2.47,'paw'],[3.76,'wool'],[4.8,'paw'],[6.16,'button'],[7.65,'flutter'],[8.26,'lantern']],
 [[1.46,'lantern'],[3.36,'splash'],[4.6,'wool'],[5.83,'paw'],[6.6,'paw'],[7.97,'flutter'],[10.78,'starlight'],[12.15,'splash'],[12.76,'starlight']],
 [[.94,'chime',.84],[1.56,'chime',1],[2.18,'chime',1.26],[3.83,'button'],[4.94,'flutter'],[5.88,'key',1.5],[6.79,'key',1.26],[7.09,'key',1.5]],
 [[.63,'flutter'],[1.58,'sheet'],[2.1,'key',.84],[3.9,'key',.84],[4.2,'key'],[5.7,'key',.84],[6,'key'],[6.3,'key',1.26],[7.05,'letter'],[7.59,'letter'],[8.56,'splash']],
 [[.41,'wool'],[2.2,'splash'],[3.76,'flutter'],[4.9,'wool'],[5.79,'wool'],[6.83,'flutter'],[8.76,'letter'],[10.2,'bell'],[11.85,'paw'],[12.5,'bell',1.22]],
 [[.66,'flutter'],[1.49,'bloom'],[2.82,'paw'],[3.45,'wool'],[4.28,'wool'],[5.48,'bloom'],[5.73,'starlight'],[6.76,'paw'],[7.36,'purr',54]],
 [[.36,'button'],[.85,'button',1.18],[1.45,'flutter'],[2.78,'paw'],[3.21,'splash'],[4.35,'button'],[4.97,'button',.9],[5.59,'button'],[6.19,'key'],[7.18,'paw'],[7.55,'paw'],[8.17,'flutter']],
 [[.58,'key',1.12],[1.18,'key',.84],[2.91,'sheet'],[4.17,'paw'],[4.69,'key',1.12],[5.34,'key',.84],[6.65,'flutter'],[8.99,'starlight'],[10.91,'thread'],[11.85,'chime',1.12],[12.32,'chime',.84],[13.08,'chime'],[13.4,'chime',1.12],[13.88,'chime',1.5],[14.16,'chime',1.34],[14.74,'chime',1.68]],
 [[.65,'bell',.8],[1.38,'bell'],[2.11,'bell',1.18],[2.84,'bell',1.34],[3.39,'wool'],[4.74,'flutter'],[5.25,'sheet'],[5.87,'paw'],[6.66,'thread'],[7.31,'paw'],[7.96,'paw'],[8.61,'paw']],
 [[.66,'lantern'],[1.72,'lantern'],[2.78,'lantern'],[3.21,'starlight'],[4.58,'paw'],[5.25,'wool'],[6.45,'paw'],[7.64,'letter'],[8.48,'splash'],[9.24,'starlight']],
 [[.4,'wool'],[1.36,'paw'],[2.23,'bloom'],[2.41,'starlight'],[3.76,'chime'],[4.48,'paw'],[5.11,'paw'],[5.87,'thread']],
 [[.65,'splash'],[1.56,'splash'],[2.42,'letter'],[3.4,'wool'],[4.55,'thread'],[5.84,'starlight'],[7.44,'paw'],[8.04,'paw'],[8.7,'paw'],[9.6,'wool'],[10.94,'flutter'],[12.75,'thread'],[13.79,'letter'],[14.68,'chime'],[16.1,'paw'],[16.59,'paw'],[17.62,'sheet'],[18.77,'purr',0]]
];
const representative=[[1.6,4.2,8.15,12.65,14.6,16.47,19.61,23.39],[2.36,3.72,6.23],[3.28,4.64,6.76],[1.78,4.1,6.04,11.76],[1.71,3.91,6.9],[2.22,5.88,8.97],[1.69,5.15,9.35,12.78],[1.88,4.5,6.95],[2.62,4.7,7.12],[1.68,5.42,8.8,13.86],[1.4,4.5,7.65],[1.2,3.63,6.78,9.35],[1.31,4.92],[2.13,5.13,9.76,11.99,15.77,20.71]];
const titles=['Пролог','Крыши','Прачечная','Маяк','Сад','Двор','Мельница','Почта','Теплица','Башня','Мастерская','Обсерватория','Огни','Финал'];
// The close-up has exactly the same entry/exit poses as the illustrated
// track. Decode the local copy once. Blob playback avoids range requests
// bypassing the offline cache, including when an iPhone resumes the app.
function take(c,cn){
 const start=7.81,end=12.81;
 const v=document.createElement('video'),controller=new AbortController();
 let src,closed=false,began=false,running=false;
 function dispose(){
  if(closed)return;
  closed=true;controller.abort();v.onerror=null;v.pause();
  v.removeAttribute('src');v.load();v.remove();
  if(src)URL.revokeObjectURL(src)
 }
 function pause(){
  if(!closed&&running){running=false;v.pause()}
 }
 function play(){
  running=true;
  v.play().catch(()=>{if(running&&!closed)dispose()})
 }
 v.defaultMuted=v.muted=true;v.playsInline=true;v.preload='auto';
 v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;
 v.style.cssText='position:absolute;width:1px;height:1px;left:50%;top:50%;pointer-events:none;z-index:-3';
 if(v.canPlayType('video/mp4')){
  cn.before(v);
  fetch('plyusha.mp4?v=14',{signal:controller.signal}).then(res=>{
   if(!res.ok)throw Error('film');
   return res.blob()
  }).then(blob=>{
   if(closed)return;
   v.onerror=dispose;
   v.src=src=URL.createObjectURL(blob);v.load()
  }).catch(dispose)
 }else closed=true;
 // The decoder owns the story clock for this shot only. A slow draw
 // may skip a frame, but cannot force the film onto a different take.
 let prevMedia=-1,idle=0;
 function sync(t,dt){
  if(!running||closed)return t;
  if(v.ended)return end;
  const pos=v.currentTime;
  idle=prevMedia===pos?idle+dt:0;
  prevMedia=pos;
  if(idle>.85){dispose();return t}
  return Math.max(t-dt,start+pos*(end-start)/v.duration)
 }
 function paint(t){
  if(closed||t<start)return false;
  if(t>=end||(!began&&(v.readyState<2||!(v.duration>0)||t-start>.18))){dispose();return false}
  if(!running){
   if(!began){began=true;v.playbackRate=v.duration/(end-start)}
   play()
  }
  const fade=Math.min(1,(t-start)/.115,(end-t)/.21);
  if(fade<1)frame(c,0,t);
  c.save();c.globalAlpha=fade;
  try{c.drawImage(v,0,0,360,640)}
  catch{dispose();return false}
  finally{c.restore()}
  return true
 }
 return {paint,dispose,pause,sync}
}
let current;
function frame(c,id,t){
 const u=Math.min(1,t/lengths[id]);
 c.save();c.lineCap=c.lineJoin='round';
 Dusk.paint(c,id,t,u);
 if(id===0)Bookends.prologue(c,t);
 else if(id===13)Bookends.finale(c,t);
 else if(id<7)Early.draw(c,id,t,u,Thread);
 else Late.draw(c,id,t,u,Thread);
 c.restore()
}
function clear(){
 current?.take?.dispose();current=null;Cast.clear();Dusk.clear();Bookends.clear();Early.clear?.();Late.clear?.()
}
function html(id,cover=false){
 const ctl=(k,i,txt)=>'<button type="button" data-do="'+k+'" aria-label="'+txt+'">'+Stitch(i)+'</button>';
 const title=cover?'Место с краешку':names[id];
 return '<div class="reel'+(cover?' premiere':'')+'"><canvas id="cinema" aria-hidden="true"></canvas>'+
 '<div class="fTitle">'+(cover?'':ctl('holdFilm','pause','Приостановить'))+'<h1 id="modalTitle">'+(cover?title:titles[id])+'</h1>'+
 '<button data-do="skipFilm">Пропустить</button></div>'+
 (cover?'<div class="fCopy"><span>Клубком</span><strong>Место с краешку</strong></div><div class="fIntro"><div>Одна ниточка, сто котят<br>и целый город у моря.</div><button class="action" data-do="startFilm">'+Stitch('play')+'Начать историю</button></div>':
 '<div class="fSubtitle"><div role="status" aria-live="polite" id="subtitle"></div><div class="spindle"><i></i></div><button hidden data-do="finishFilm" class="action">Дальше'+Stitch('arrow')+'</button></div>')+'</div>'
}
function mount(host,id,cover,reduced,onDone){
 const cn=host.querySelector('#cinema'),c=cn.getContext('2d',{alpha:false});
 const density=Math.min(2.15,Math.max(1.3,(cn.clientWidth||360)/360*(window.devicePixelRatio||1)));
 cn.width=Math.round(360*density);cn.height=Math.round(640*density);
 c.scale(cn.width/360,cn.height/640);
 const time=lengths[id],captions=words[id],fx=sounds[id];
 const sub=host.querySelector('#subtitle'),meter=host.querySelector('.spindle i'),hold=host.querySelector('[data-do=holdFilm]');
 const state=current={id,cover,onDone,halt:false,end:false,last:null};
 if(!id&&!cover&&!reduced)state.take=take(c,cn);
 if(!cover){
  Sound.scene(id===13?'rest':Math.min(3,Math.floor(id/3)),.68);
  Sound.prime([...new Set(fx.map(x=>x[1]).filter(k=>k!=='purr'&&k!=='paw'))]);
  for(const [,sound,id] of fx)if(sound==="purr")Sound.prepare(id)
 }
 let t=0,caption=-1,cue=0,painted=-1;
 function tick(ms){
  if(current!==state||state.halt)return;
  const dt=state.last===null?0:Math.min(.13,Math.max(0,(ms-state.last)*.001));
  t=state.take?state.take.sync(t+dt,dt):t+dt;
  state.last=ms;
  if(cover){
   if(painted>=0&&(reduced||Math.floor(t*30+.1)===Math.floor(painted*30+.1)))return;
   painted=t;c.save();c.lineCap=c.lineJoin='round';Dusk.paint(c,0,t,0);Bookends.cover(c,t);c.restore();return
  }
  if(state.end){
   if(!reduced&&t-painted>.045){painted=t;frame(c,id,t)}
   return
  }
  if(t>=time){
   state.end=true;
   if(id!==13){onDone(false);return}
   host.querySelector('[data-do=finishFilm]').hidden=false;
   host.querySelector('[data-do=skipFilm]').hidden=true;
   hold.innerHTML=Stitch('undo');hold.setAttribute('aria-label','Посмотреть ещё раз');
   meter.style.transform='scaleX(1)';Sound.sea(true);
   const wrap=host.querySelector('.reel');
   wrap.classList.add('settled');
   let stroke=-1;
   cn.onclick=e=>{
    if(t-stroke<1)return;
    stroke=t;Sound.unlock();Sound.purr(e.offsetX<cn.clientWidth/2?0:99)
   };
   return
  }
  while(cue<fx.length&&t>=fx[cue][0]){
   const [,kind,v]=fx[cue++];
   if(kind==='purr')Sound.purr(v);else Sound.effect(kind,kind==='paw'?.22:.31,v||1)
  }
  let j=0;while(j+1<captions.length&&t>=captions[j+1][0])j++;
  if(caption===j&&(reduced||Math.floor(t*60+.1)===Math.floor(painted*60+.1)))return;
  if(caption!==j){
   sub.textContent=captions[j][1];
   if(caption!==-1){
    sub.animate?.([{opacity:.2,transform:reduced?'none':'translateY(6px)'},{opacity:1,transform:'none'}],{duration:315,easing:'ease-out'});
    if(reduced)cn.animate?.([{opacity:.41},{opacity:1}],{duration:460})
   }
   caption=j
  }
  painted=t;if(!state.take?.paint(t))frame(c,id,reduced?representative[id][j]:t);
  meter.style.transform='scaleX('+(reduced?(j+1)/captions.length:t/time)+')'
 }
 state.hold=()=>{
  if(cover||state.end)return;
  state.halt=!state.halt;state.last=null;
  if(state.halt)state.take?.pause();
  hold.innerHTML=Stitch(state.halt?'play':'pause');
  hold.setAttribute('aria-label',state.halt?'Продолжить просмотр':'Приостановить');
  Sound.scene(null,state.halt?.22:.68)
 };
 tick(performance.now());return tick
}
document.addEventListener('visibilitychange',()=>{if(current){current.last=null;if(document.hidden)current.take?.pause()}});
return {frame,names,levels,lengths,html,mount,clear,get current(){return current}}
})();
