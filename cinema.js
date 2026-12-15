/* One clock for picture, sound cues and captions. No timers run offscreen. */
const Cinema=(()=>{
'use strict';
const names=['Ветер на подоконнике','Вторая луна','Чей это нос?','Огонёк в море','Четвёртая капля','Песня на ветру','Тёплая посылка','Листочек','Без пяти пять','Выходной кукушки','Лишний лоскут','Сигнал с берега','Сотая звезда','А кому этот край?'];
const levels=[0,7,27,100,200,300,400,500,600,700,800,900,1000,1000];
const lengths=[12,6,6,10,5,6,9,5,6,11,6,7,4,16];
const words=[
 [[0,'На Ночь открытых окон позвали сто котят.'],[2.65,'А ветер унёс все сто приглашений!'],[5.5,'Плюша, а если связать каждому по пледу?'],[8.77,'Держи за ниточку. Пойдём знакомиться!']],
 [[0,'Лунный кот вытянул из-за крыш ещё одну луну.'],[3.04,'Погоди… У этой луны есть ушки!']],
 [[0,'Пять котят, один носок…'],[3.48,'А кто же тогда с той стороны?']],
 [[0,'Искорка, посвети вон туда, на лодку.'],[2.77,'Из корзинки выглянул мятный хвостик.'],[6.42,'А на холмах кто-то оставил воду для звёзд.']],
 [[0,'Раз, два, три…'],[2.67,'Четвёртая капля заиграла этажом ниже.']],
 [[0,'Ветер отнёс наши ноты на мельницу.'],[2.8,'С каждым оборотом песенка всё длиннее!']],
 [[0,'Корзина с булочками покатилась по склону.'],[3.32,'Пахнет корицей. Даже облака зарумянились.'],[6.24,'На пакете написано «Тому, кто замёрз».']],
 [[0,'Внутри дрожал один листочек.'],[2.24,'Иней, мы принесли ему наши пледы!']],
 [[0,'Чай остыл. Где же кукушка?'],[2.95,'На часах без пяти пять. Скорее в башню!']],
 [[0,'Кукушка работала весь год без выходных.'],[3.9,'Сегодня можно лететь куда захочется!'],[7.32,'И спеть чуть больше двух нот.']],
 [[0,'В свёртке что-то тихонько звенит…'],[2.62,'Пуфик! А зачем тебе столько ткани с краю?']],
 [[0,'Три огонька. Маяк нас услышал!'],[3.02,'Знакомая лапка забрала звезду Плюши.']],
 [[0,'Клубочек, так это ты плыл к нам всё это время!']],
 [[0,'Последнее приглашение приплыло с острова.'],[3.95,'Все на месте. Подвиньтесь на одну лапку…'],[8.03,'На самом краю вышита ещё одна подушка.'],[11.92,'Тебе тут оставили место.']]
];
const sounds=[
 [[.45,'letter'],[1.63,'flutter'],[2.73,'starlight'],[5.08,'wool'],[7.23,'paw'],[7.72,'paw'],[9.18,'thread'],[10.56,'purr',0]],
 [[.6,'thread'],[1.9,'starlight'],[3.14,'flutter'],[4.51,'paw']],
 [[.6,'flutter'],[1.32,'wool'],[2.47,'paw'],[3.44,'wool'],[4.21,'button'],[5.3,'lantern']],
 [[1.46,'lantern'],[3.36,'splash'],[5.1,'flutter'],[7.87,'starlight']],
 [[.94,'chime',.84],[1.56,'chime',1],[2.18,'chime',1.26],[4.1,'key',1.5]],
 [[.5,'key',.84],[2.3,'key',.84],[2.6,'key'],[4.1,'key',.84],[4.4,'key'],[4.7,'key',1.26]],
 [[.41,'wool'],[2.2,'splash'],[3.76,'flutter'],[5.76,'letter'],[7.2,'bell']],
 [[.75,'flutter'],[1.64,'bloom'],[2.93,'paw'],[3.76,'wool']],
 [[.45,'button'],[1.05,'button',1.18],[2.07,'splash'],[4.45,'key']],
 [[.42,'flutter'],[2.9,'sheet'],[4.61,'flutter'],[6.8,'chime',1.12],[7.26,'chime',.84],[8.13,'chime'],[8.45,'chime',1.12],[8.93,'chime',1.5]],
 [[.65,'bell',.8],[1.38,'bell'],[2.11,'bell',1.18],[2.84,'bell',1.34],[3.5,'wool'],[4.7,'thread']],
 [[.56,'starlight'],[1.91,'lantern'],[3.41,'paw'],[4.89,'letter'],[5.9,'starlight']],
 [[.33,'letter'],[1.52,'bloom'],[2.67,'chime']],
 [[.7,'thread'],[1.52,'starlight'],[2.69,'splash'],[4.51,'paw'],[5.1,'paw'],[5.66,'paw'],[6.69,'wool'],[8.64,'flutter'],[9.75,'thread'],[12.53,'sheet'],[13.51,'purr',0]]
];
const representative=[[1.6,3.84,6.97,10.14],[1.96,4.61],[3.15,4.96],[1.98,3.63,8.6],[1.25,4.2],[.56,4.28],[1.57,3.97,7.6],[1.85,3.87],[2.2,5.14],[1.46,5.04,9.62],[1.4,4.35],[1.92,4.5],[2.86],[2.53,6.35,10.29,15.12]];
const titles=['Пролог','Крыши','Прачечная','Маяк','Сад','Двор','Мельница','Почта','Теплица','Башня','Мастерская','Обсерватория','Огни','Финал'];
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
 current=null;Dusk.clear();Bookends.clear();Early.clear?.();Late.clear?.()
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
 if(!cover){
  Sound.scene(id===13?'rest':Math.min(3,Math.floor(id/3)),.68);
  Sound.prime([...new Set(fx.map(x=>x[1]).filter(k=>k!=='purr'&&k!=='paw'))]);
  if(id===0||id===13)Sound.prepare(0)
 }
 let t=0,caption=-1,cue=0,painted=-1;
 function tick(ms){
  if(current!==state||state.halt)return;
  if(state.last!==null)t+=Math.min(.1,Math.max(0,(ms-state.last)*.001));
  state.last=ms;
  if(cover){
   if(painted>=0&&(reduced||t-painted<.033))return;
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
  if(caption===j&&(reduced||t-painted<.015))return;
  if(caption!==j){
   sub.textContent=captions[j][1];
   if(caption!==-1){
    sub.animate?.([{opacity:.2,transform:reduced?'none':'translateY(6px)'},{opacity:1,transform:'none'}],{duration:315,easing:'ease-out'});
    if(reduced)cn.animate?.([{opacity:.41},{opacity:1}],{duration:460})
   }
   caption=j
  }
  painted=t;frame(c,id,reduced?representative[id][j]:t);
  meter.style.transform='scaleX('+(reduced?(j+1)/captions.length:t/time)+')'
 }
 state.hold=()=>{
  if(cover||state.end)return;
  state.halt=!state.halt;state.last=null;
  hold.innerHTML=Stitch(state.halt?'play':'pause');
  hold.setAttribute('aria-label',state.halt?'Продолжить просмотр':'Приостановить');
  Sound.scene(null,state.halt?.22:.68)
 };
 tick(performance.now());return tick
}
document.addEventListener('visibilitychange',()=>{if(current)current.last=null});
return {frame,names,levels,lengths,html,mount,clear,get current(){return current}}
})();
