(()=>{
'use strict';
const {Board,levels,W,B,LINE,STEP,clamp,R}=Kittens;
const {box,circ,cat,line,grad,bow,star,heart,glint,blanket,sticker:txt,draw,button,ink,milk,honey,coats,weave}=Art;
const el=id=>document.getElementById(id);
const field=el('field'),stage=el('stage'),veil=el('veil'),paper=el('paper'),c=field.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='klubkom.1', chapters=[0,7,13,19,28,37,46,55,64,73,82,91];
const names=['Сонные крыши','Прачечная','Маяк','Сад на крыше','Музыкальный двор','Мельница','Почта','Теплица','Часовая башня','Мастерская','Обсерватория','Праздник огней'];
const districts=['Гавань','Холмы','Центр','Высоты'];
const theme=i=>chapters.reduce((n,ch,j)=>i>=ch?j:n,0),from=i=>chapters[theme(i)],last=i=>(chapters[theme(i)+1]??levels.length)-1;
const chap=i=>names[theme(i)],area=i=>Math.floor(theme(i)/3);
const following=i=>chapters[(theme(i)+1)%chapters.length];
// Preserve all three freely selectable chapters for returning players.
const opened=i=>from(i)===0||!!data.album[from(i)-1]||(data.freeHarbour&&from(i)<19);
function nextChapter(i){
 let ch=following(i);
 for(let j=0;j<chapters.length;j++){if(opened(ch)&&!data.album[last(ch)])return ch;ch=following(ch)}
 return from(i)
}
let data={album:{},mix:{music:.56,effects:.75},freeHarbour:false,sound:true,active:null,where:0,parked:{},medals:{},stars:{},snow:{},favorite:-1,homeRun:null},persist=true;
try{
 const d=JSON.parse(localStorage.getItem(KEY));
 if(d&&d.album&&typeof d.album==='object')Object.assign(data,{freeHarbour:true},d)
}catch{persist=false}
function unlocked(ch=0){let i=from(ch);while(i<last(ch)&&data.album[i])i++;return i}
function moonRows(){return levels.slice(0,6).map((_,i)=>data.album[i]?.rows.find(r=>r.star)||data.album[i]?.rows[0]||{k:i,x:160,span:150})}
const currentRows=()=>game.level.moon?moonRows():game.rows;
const wordMoves=n=>n%10===1&&n%100!==11?'ход':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'хода':'ходов';
const badge=i=>i===6?'Лунная крыша':'Домик '+(i+1);
const record=()=>({rows:currentRows().map(r=>({...r})),turns:game.turn,chain:game.maxChain});
const collected=()=>levels.slice(0,19).every((_,i)=>!!data.album[i]);
const count=o=>Object.keys(o).length,residents=()=>Object.keys(data.album).map(Number).filter(i=>levels[i]);
const allHome=()=>residents().length===levels.length, paws=()=>count(data.medals);
const chapterPaws=i=>{let n=0;for(let j=from(i);j<=last(i);j++)if(data.medals[j])n++;return n};
const decorated=i=>chapterPaws(i)>=3;
const scarf=()=>count(data.snow)>=3, aurora=()=>count(data.stars)>=7;
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const inSnow=d=>d>='2026-12-14'&&d<='2026-12-31';
const favorite=()=>data.album[data.favorite]?data.favorite:residents().at(-1)??0;
let rewind=null,rewound=false,award='',page=0,quietOrigin='',viewOrigin='',chooseFor='';
function guest(day=dateKey()){
 if(data.guest?.day===day&&data.album[data.guest.id])return data.guest.id;
 const ids=residents();
 if(!ids.length)return -1;
 let n=Math.floor(Date.parse(day)/86400000)%ids.length;
 if(ids.length>1&&ids[n]===data.guest?.id)n=(n+1)%ids.length;
 data.guest={day,id:ids[n]};return ids[n]
}
function awardHard(i,day=dateKey()){
 const a=[],newPaw=!data.medals[i],before=paws();
 if(newPaw){
  data.medals[i]=game.turn;
  a.push('Золотая лапа · '+paws()+' из 100');
  if(before===2)a.push('Теперь можно отменить бросок!');
  if(chapterPaws(i)===3)a.push('В главе «'+chap(i)+'» зажглась гирлянда!');
  if(paws()===100)a.push('Готова золотая открытка «Сто золотых лап»!');
 }else if(game.turn<data.medals[i]){data.medals[i]=game.turn;a.push('Новый рекорд · '+game.turn+' '+wordMoves(game.turn))}
 if(guest(day)===i&&!data.stars[day]){
  data.stars[day]=i+1;
  a.push(count(data.stars)===7?'В «Тихой минутке» зажглось северное сияние!':'Звезда дня · '+count(data.stars)+(aurora()?'':' из 7'))
 }
 if(inSnow(day)&&!scarf()&&!data.snow[i]){
  data.snow[i]=true;
  if(scarf()){data.favorite=i;a.push('Голубой шарф твой! Выбери, кто его наденет, в «Тихой минутке».')}
  else a.push('До голубого шарфа ещё '+(count(data.snow)===1?'2 победы в других домиках':'1 победа в другом домике'))
 }
 if(!a.length)a.push('Лапа уже в коллекции. Лучший результат · '+data.medals[i]+' '+wordMoves(data.medals[i]));
 award=a.join('</p><p>');
}
const starKind=l=>['post','wind','rain'].includes(l.rule)?l.rule:'star';
const lightKind=l=>['tune','twins'].includes(l.rule)?l.rule:'lamp';
let game,mode='',drag=null,fx=[],pop=[],clock=0,prev=0,carry=0,lastHit=0,dirty=false,delay=0,claimed=false;
let railView=null,restScene=null;
let queueSwap=-1,strokeGift=false,knotGift=false,aimTime=0,nextBlink=2,blinkTo=0,preview=null,cacheTime=0,fastUntil=0,quality=2;
let chapter=0,hold=null,pendingSave=0,nextKey=null,moveKey=null,lastPaint=0,lastLife=0,hudKey='',tipKey='',markKey='',hot=0;
const pause=()=>!!mode;
const unlockSound=()=>{
 if(typeof Sound!=='undefined'){
  Sound.unlock();
  if(!mode&&game)primeLevel()
 }
};
const effect=(...args)=>{if(typeof Sound!=='undefined')Sound.effect(...args)};
// Rewards have their own place in a cascade. A completed jump can catch
// both a light and a star. Let the second one follow the first, then let
// the kittens answer. No scoring rule depends on this timing.
const charms={star:'starlight',wind:'starlight',rain:'bloom',post:'letter'};
const lights={lamp:'lantern',tune:'chime',twins:'twins'};
const chimePitch=[523.251,587.33,659.255,783.991,880,1046.5];
let combo=0,answerAt=0,lastPair=-5,holdNotes=-5,prizeUntil=-5,lightAt=-5;
let primeFor=null,lastSheet=-5,lastRelease=-5,lastPreview=-5;
const lastButton=new Map();
function primeLevel(){
 if(primeFor===game.level||typeof Sound==='undefined'||!Sound.prime)return;
 const l=game.level,keys=['paw0','paw1','paw2','wool','wool1','merge','merge1','thread','jump'];
 if(l.stars.length)keys.unshift(charms[starKind(l)]);
 if(l.lamps?.length)keys.unshift(lights[lightKind(l)]);
 if(l.rule==='tune')keys.push('key');
 if(l.pins?.length)keys.push('button');
 if(l.rail)keys.push('sheet');
 if(Sound.prime(keys))primeFor=l
}
function objectSound(key,gain,offset=0,rate=1){
 effect(key,gain,rate,offset);
 prizeUntil=Math.max(prizeUntil,clock+offset+.207);
 if(combo)answerAt=Math.max(answerAt,prizeUntil)
}
// Soft contact with an eligible target during a deliberate hold. A swipe,
// idle aim, invalid bell or guide replay must never sound like a collection.
function listenForAim(d,star,mask){
 if(!d||d.cancel||d.touched||d.bends||d.link!==game.link||!game.ready)return;
 const key=mask|(star?256:0);
 if(key!==d.focus){d.focus=key;d.since=clock;return}
 if(!key||clock-d.since<.13||clock-lastPreview<.28||!(key&~(d.heard||0)))return;
 d.heard=(d.heard||0)|key;lastPreview=clock;
 if(mask&&game.level.rule==='tune')effect('key',.139,chimePitch[game.lightCount%6]/587.33);
 else if(mask&&game.level.rule==='twins')effect('flutter',.134);
 else effect('thread',.121)
}
function answer(){
 if(!combo||clock<answerAt)return;
 effect('combo'+Math.min(4,combo-1),.36);
 holdNotes=clock+(combo>=4?1.08:.75);combo=0
}
const purr=(i=game.stage)=>{if(typeof Sound!=='undefined')Sound.purr(i)};
const ping=()=>effect('tap',.32);
const soundscape=(key,level)=>{if(typeof Sound!=='undefined')Sound.scene(key,level)};
let faceTime=-1,faceCanvas,cheer=-10,swapState='',savedFocus=null;
function scatter(x,y,n,k){
 if(reduced)n=2;
 n=Math.min(n,42-fx.length);
 for(let i=0;i<n;i++){
  const a=i*6.28/n,s=72+Math.random()*106;
  fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-76,life:.41+Math.random()*.28,age:0,f:[milk,'#ffe05c',coats[k][5],'#ff8dac'][i%4],i})
 }
}
function say(s,x,y,col=milk){
 if(pop.length&&pop[pop.length-1].age<.29)pop.pop();
 pop.push({s,x:clamp(x,73,271),y:Math.min(y,374),col,age:0})
}
function evt(type,a){
 cacheTime=0;
 if(type!=='hit')dirty=true;
 if(type==='drop'){
  effect('paw',.225);lastRelease=clock
 }
 if(type==='hit'){
  if(a.pinX!==undefined){
   Fabric.pin(a);
   // Filter solver chatter on the same button only.
   const key=a.pinX+','+a.pinY;
   if(clock-(lastButton.get(key)??-1)>.070){
    lastButton.set(key,clock);
    effect('button',.25+.16*clamp(((a.speed||100)-62)/305,0,1))
   }
  }else if(clock-lastHit>.165&&clock-lastPair>.14&&clock-lastRelease>.073&&clock-lastSheet>.109){
   const energy=clamp(((a.speed||160)-135)/365,0,1);
   effect('wool',.143+.148*Math.sqrt(energy));lastHit=clock
  }
 }
 if(type==='bounce'||type==='tilt')Fabric.impact(a);
 if(type==='lit'){
  Lights.touch(a.mask,clock);Harbour.pulse(10);
  const kind=lightKind(game.level);
  let n=0;
  for(let i=0;i<game.level.lamps.length;i++)if(a.mask&(1<<i)){
   const [x,y]=game.level.lamps[i];scatter(x,y,6,7);
   if(kind==='tune')objectSound('chime',.39,.012,chimePitch[i%6]/587.33);
   else if(kind==='twins'){
    if(!n)objectSound('twins',.375,.012)
   }else if(n<3)objectSound('lantern',n?.25:.36,.012+.069*n,[1,1.1892,1.4983][n]);
   n++
  }
  lightAt=clock;
  if(!reduced)el('stars').animate?.([{transform:'scale(1)'},{transform:'scale(1.19)'},{transform:'scale(1)'}],{duration:420})
 }
 if(type==='bounce'){
  if(clock-lastSheet>.098){effect('sheet',.325);lastSheet=clock}
  Life.trigger(a.id,'surprise')
 }
 // A tilt and a launch are one gesture. Only the actual cloth moves audibly.
 if(type==='tilt'&&game.sheet&&a.dir!==game.sheet.tilt)effect('flutter',.158,1,.079);
 if(type==='merge'){
  cheer=clock;
  scatter(a.x,a.y,12,a.k);Harbour.pulse(a.chain);
  // Answer the strongest match after a short gap. The next falling
  // neighbour may arrive in the same physics step as the reward row.
  effect('merge',a.prize?.175:clock-lastPair<.086?.19:.36);
  lastPair=clock;
  if(a.chain>1){combo=Math.max(combo,a.chain);answerAt=Math.max(clock+.138,prizeUntil)}
  if(a.chain>1&&a.y>100)say('×'+a.chain,a.x,a.y-46,honey);
 }
 if(type==='star'){
  const kind=a.rain?'rain':starKind(game.level);
  if(kind==='wind')effect('flutter',.17);
  const delay=clock===lightAt?.111:kind==='rain'?.046:.025;
  objectSound(charms[kind],kind==='post'?.405:.38,delay);
  scatter(a.x,a.y,9,a.rain?4:7)
 }
 if(type==='link'){effect('thread',combo||clock<holdNotes?.16:.265);hold=null;if(drag)drag.cancel=true;aimTime=clock}
 if(type==='fly')effect('jump',.31);
 if(type==='row'){
  cheer=clock;
  if(!reduced)el('portrait').animate?.([{transform:'scale(1)'},{transform:'scale(1.14) rotate(-6deg)'},{transform:'scale(1)'}],{duration:420});
  if(!a.star&&!a.lights&&!combo&&clock>holdNotes&&clock>prizeUntil)effect('thread',a.bonus?.245:.18,1,.079);
  say(a.bonus?'+1 ряд в подарок':'+1 ряд',a.x,a.bonus?202:108,a.bonus?'#ffbbb0':honey)
 }
 if(type==='end'){
  if(a==='win'){
   purr();Harbour.pulse(10);
   if(game.hard)awardHard(game.stage);
   else{
    const old=data.album[game.stage];
    if(!old){data.album[game.stage]=record();claimed=true}
    else{old.best=Math.min(old.best||old.turns,game.turn);if(game.level.moon)claimed=true}
   }
   if(clock>holdNotes&&!combo)effect('combo3',.32,1,.08);
   scatter(85,250,20,1);scatter(246,230,20,3)
  }else{effect('wool',.205)}
  hold=null;drag=null;save();delay=.31;
 }
}
// Writes are coalesced outside pointer handlers. Page transitions flush immediately.
function snapshot(){
 return {...game.save(),queueSwap,strokeGift,knotGift,order:game.queue,rewound}
}
function save(){
 if(!game)return;
 if(!game.hard){data.where=from(game.stage);data.homeRun=null}
 data.active=game.end?(game.hard?data.homeRun:null):{...snapshot(),rewind};
 try{localStorage.setItem(KEY,JSON.stringify(data))}catch{persist=false}
 dirty=false;pendingSave=0;
}
function resetScene(){
 Life.reset();Fabric.reset();Lights.reset();combo=0;lastPair=holdNotes=prizeUntil=lightAt=lastSheet=lastHit=lastRelease=lastPreview=-5;
 lastButton.clear();primeLevel();
 document.body.classList.toggle('wash',!!game.level.laundry);
 document.body.classList.toggle('beacon',theme(game.stage)===2||theme(game.stage)>=10);
 document.body.dataset.area=area(game.stage);
 document.body.classList.toggle('challenge',game.hard);
 Harbour.chapter(!!game.level.laundry,theme(game.stage)===2||theme(game.stage)>=10);chapter=from(game.stage);
 cheer=-10;swapState='';el('rewind').hidden=game.hard||paws()<3;stage.classList.toggle('hasUndo',!el('rewind').hidden);hudKey=markKey=tipKey='';moveKey=nextKey=null;cacheTime=0;preview=null;hot=0;aimTime=clock;
 drag=hold=null;fx=[];pop=[];delay=0;claimed=false;fastUntil=clock+.6;
 if(game.sheet&&game.link)game.aimAt(game.aim);
 railView=game.sheet?{...game.sheet}:null;
 mat();
}
function restore(s,i,hard=false){
 rewind=s?.rewind||null;rewound=!!s?.rewound;award='';
 queueSwap=-1;strokeGift=knotGift=false;
 try{
  game=s?Board.load(s,evt):new Board(i,evt,hard);
  if(s){
   const q=s.order;
   if(Array.isArray(q)&&q.length>=game.level.moves+2&&q.every(k=>Number.isInteger(k)&&k>=0&&k<=2))game.queue=q.slice();
   queueSwap=s.queueSwap??-1;strokeGift=!!s.strokeGift;knotGift=!!s.knotGift;
  }
 }catch{game=new Board(i,evt,hard);rewind=null;rewound=false}
}
function parkTrial(){
 if(game.hard&&!game.end&&(game.turn>0||queueSwap>=0)){
  data.trials??={};data.trials[game.stage]={...snapshot(),rewind:null}
 }
}
function hardStart(i,restart=false){
 if(!data.album[i])return;
 if(!game.hard){save();data.homeRun=data.active}
 else if(!restart&&i===game.stage&&!game.end){close();return}
 else if(!restart)parkTrial();
 const trial=data.trials?.[i];if(trial)delete data.trials[i];
 restore(restart?null:trial,i,true);resetScene();close();save()
}
function leaveHard(){
 if(!game.hard)return;
 parkTrial();
 const ch=data.album[last(data.where)]?nextChapter(data.where):data.where;
 const prior=data.homeRun||data.parked?.[ch];
 if(!data.homeRun&&prior)delete data.parked[ch];
 data.homeRun=null;
 restore(prior,unlocked(ch));resetScene();save()
}
function undo(){
 if(game.hard||rewound||!rewind)return;
 const old=rewind;restore(old,game.stage);rewound=true;resetScene();close();save();effect('jump',.28)
}
function start(i){
 if(!levels[i]||!opened(i)||i>unlocked(i))return;
 if(game.hard){
  leaveHard();
  if(i===game.stage){close();return}
 }
 let live=null;
 if(from(i)!==from(game.stage)){
  save();data.parked=data.parked||{};
  if(data.active)data.parked[from(game.stage)]=data.active;
  const other=data.parked[from(i)];
  if(other&&other.stage===i)live=other;
  delete data.parked[from(i)]
 }
 restore(live,i);resetScene();close();save();
}
// A completed chapter opens the next port. Never replace a live saved board.
const welcome=!data.active&&data.album[last(data.where)]?nextChapter(data.where):null;
const resumeSave=welcome===null?data.active:data.parked?.[welcome];
restore(resumeSave,unlocked(welcome??data.where));
if(welcome!==null&&resumeSave)delete data.parked[welcome];
function prep(canvas,w,h,scale=2){
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const a=canvas.getContext('2d');a.scale(canvas.width/w,canvas.height/h);a.lineCap='round';a.lineJoin='round';return a
}
function logo(){
 Atelier.word(prep(el('brand'),244,61,2.65));
 Atelier.control(prep(el('pause').querySelector('canvas'),54,54,2.7),false);
 Atelier.ribbon(prep(el('ribbon'),400,84,2.4));
}
function mat(){
 const a=prep(el('mat'),400,452,Math.min(2.35,Math.max(1.6,quality)));
 a.translate(28,16);
 Atelier.rim(a,theme(game.stage));Atelier.pocket(prep(el('pocket'),400,84,2.4),theme(game.stage))
}
function resize(initial=false){
 const st=getComputedStyle(document.body),ww=document.body.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight),hh=document.body.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom);
 const w=Math.min(ww,(hh-53)*400/680,562),h=Math.min(hh,765*w/400+52);
 stage.style.setProperty('--u',w/400+'px');stage.style.width=w+'px';stage.style.height=h+'px';
 quality=clamp(devicePixelRatio*w/400,1,2.1);prep(field,400,452,quality);if(!initial)mat();logo();cacheTime=0;
}
function caption(){
 const g=game,l=g.level,hit=preview?.target;
 if(g.complete)return l.moon?['Лунный кот здесь!','Теперь все дома']:['Плед готов','Можно засыпать'];
 if(g.danger>.1&&!g.link&&!g.flying)return ['Освободи место','Собери пару у верхнего края'];
 if(g.flying?.mask&&l.rule==='twins')return ['Нашли друг друга!','Мотыльки остаются вместе'];
 if(g.flying?.mask&&l.rule==='tune')return ['Слышишь звон?','Ещё одна нота в мелодии'];
 if(g.flying?.mask)return ['Огонь на нити','Вплетаем его в плед'];
 if(g.flying)return ['Котята в прыжке',l.moon?'Ход не тратится':'Нить вплетается в плед'];
 if(l.rule==='rain'&&g.star!==undefined&&!g.link){
  return g.starHit()?['Цветок под котёнком','Отпусти, чтобы полить его']:['Полей цветок','Брось котёнка прямо над ним']
 }
 if(g.link){
  const success=hit&&hit.k===g.current&&!hit.bow;
  if(l.moon)return ['Прыжок по нити','Выбери место. Ход не тратится'];
  if(l.beacon&&g.lightCount<l.lamps.length){
   if(l.rule==='tune')return litPreview?['Бубенчик № '+(g.lightCount+1),'Отпусти, чтобы он зазвенел']:['Бубенчик № '+(g.lightCount+1),'Коснись его красной нитью'];
   if(l.rule==='twins')return litPreview?['Вместе!','Отпусти, чтобы собрать пару']:['Соедини мотыльков','Задень обоих нитью за прыжок'];
   if(l.stars.length&&g.starHit())return [starKind(l)==='post'?'Письмо на нити':'Звезда на нити',litPreview?'Заодно зажжёшь и фонарь':'Фонарь можно зажечь позже'];

   let count=0;for(let mask=litPreview;mask;mask&=mask-1)count++;
   if(count===0&&l.stars.length&&g.star!==undefined&&l.rule!=='rain')return [starKind(l)==='post'?'Письмо или фонарь?':'Звезда или фонарь?','Цели можно собрать по очереди'];
   if(count===0)return ['Зажги фонарь','Коснись его красной нитью'];
   if(!drag&&g.stage===13&&g.aim===W/2)return ['Фонарь на нити','Коснись котёнка над корзиной'];
   return [count===1?'Фонарь на нити':count===2?'Сразу два фонаря!':count===3?'Сразу три фонаря!':'Все на одной нити!',success?'Отпусти. Есть шанс на два ряда':count===1?'Отпусти, чтобы зажечь его':'Отпусти, чтобы зажечь их']
  }
  const hasStar=g.star!==undefined&&l.rule!=='rain',atStar=g.starHit();
  if(hasStar&&l.rule==='post')return atStar?['Письмо на нити','Отпусти, чтобы забрать его']:['Забери письмо','Прыгни в кольцо с конвертом'];
  if(l.rule==='rain'&&g.star!==undefined&&g.rows.length>=l.rows)return ['Плед готов','После прыжка полей цветок'];
  const row=g.rows.length>=l.rows?'Осталась звезда':success?'Шанс на два ряда':'Прыжок даст ряд';
  if(hasStar&&g.rows.length>=l.rows)return atStar?['Звезда на нити','Отпусти, чтобы поймать её']:['Поймай звезду','Прыгни в золотой круг'];
  if(hasStar)return [atStar?'Звезда на нити':row,atStar?(success?'Звезда и шанс на два ряда':'Отпусти, чтобы связать ряд'):'В золотом круге поймаешь звезду'];
  if(g.sheet)return [row,g.aim===172?'Веди вбок, чтобы наклонить бельё':'Наклон простыни '+(g.aim<172?'влево':'вправо')];
  return success?['Шанс на два ряда','Приземлись на такого же котёнка']:['Прыжок по нити','Выбери место. Прыжок даст ряд'];
 }
 if(!g.turn&&l.rule==='post')return ['Собери пару','Прыжком забери письмо'];
 if(!g.turn&&l.rule==='wind')return ['Звезду сдувает ветер','Поймай её в прыжке'];
 if(!g.turn&&l.rule==='twins')return ['Два мотылька','Поймай обоих за один прыжок'];
 if(!g.turn&&l.rule==='tune')return ['Бубенчики по порядку','За один прыжок звенит один'];
 if(l.moon)return ['Собери восьмого кота','Соедини двух персиковых котят'];
 if(l.beacon&&g.lightCount<l.lamps.length){
  if(g.stage===13&&!g.turn&&g.current===0)return ['Соедини белых котят','Затем зажги фонарь нитью'];
  if(g.rows.length>=l.rows&&l.rule==='tune')return ['Осталась мелодия','Собери пару с бантиками'];
  if(g.rows.length>=l.rows&&l.rule==='twins')return ['Остались мотыльки','Собери пару с бантиками'];
  if(g.rows.length>=l.rows)return ['Плед готов. Нужен свет','Собери пару с бантиками'];
  if(g.stage===14&&!g.turn)return ['Два огонька за прыжок','Задень оба красной нитью']
 }
 if(g.turn===0&&g.stage===0&&g.current===0)return drag&&hit?.k===g.current?['Можно отпускать','Получится рыжий кот с бантиком']:['Соедини белых котят','Веди пальцем и отпусти над белым'];
 if(g.stage===7&&g.turn===0&&g.current===0)return ['Соедини белых котят','Прыжок наклонит простыню'];
 if(g.star!==undefined&&l.rule==='post'&&g.rows.length>=l.rows)return ['Осталась почта','Прыжком забери письмо'];
 if(g.star!==undefined&&g.rows.length>=l.rows)return ['Поймай звезду','Прыгни в золотой круг'];
 if(g.turn===0&&g.stage===2)return ['Вплети звезду в плед','Поймай её в прыжке'];
 if(g.turn===0&&g.stage===3)return ['Пуговицы пружинят','Пунктир ведёт до первого удара'];
 if(hit?.k===g.current){
  if(g.list.some(a=>a.bow&&a.k===g.current+1))return ['Пара даст нить','Потом выбери место для прыжка'];
  return ['Будет кот с бантиком','Собери второго для прыжка'];
 }
 if(g.sheet&&preview?.hit?.sheet)return ['Простыня ловит котят','Прыжком можно изменить наклон'];
 return ['Собери пару','Целься в такого же котёнка'];
}
let litPreview=0;
function hud(){
 const g=game,l=g.level,n=l.rows,done=l.moon?g.highest+1:Math.min(n,g.rows.length);
 const mk=g.stage*1000000+(g.stars+g.lightCount)*10000+g.rows.length*100+done;
 const changed=mk!==hudKey;
 if(changed||!reduced&&clock-faceTime>1/18){
  faceTime=clock;
  if(!faceCanvas)faceCanvas=prep(el('portrait'),92,84,2.25);
  faceCanvas.clearRect(0,0,92,84);
  const pose=Soul.blend(g.stage,'level',clock,{aim:g.aim/(W/2)-1,jump:!!(g.link||g.flying),drag:!!drag,success:clamp(1-(clock-cheer)/1.2,0,1),reduced});
  Atelier.portrait(faceCanvas,l.cat,currentRows(),l.moon?6:n,g.complete,g.stage,pose)
 }
 if(!el('rewind').hidden){
  const disabled=!rewind||rewound||!!g.end;
  if(el('rewind').disabled!==disabled)el('rewind').disabled=disabled
 }
 const swap=g.ready&&!g.link&&g.left>=2&&!g.end&&queueSwap!==g.turn&&g.queue[g.turn]!==g.queue[g.turn+1];
 const label=swap?'Сменить':g.left<=1&&!g.link&&!g.flying?'Пусто':'Следом';
 if(label!==swapState){
  swapState=label;el('next').disabled=!swap;el('swapLabel').innerHTML=(swap?Stitch('swap'):'')+label;
  el('next').setAttribute('aria-label',swap?'Поменять текущего котёнка со следующим':label)
 }
 if(changed){
  hudKey=mk;
  const title=g.hard?'Сложно · '+l.name:l.moon?'Собери Лунного кота':'Плед для '+l.for;
  el('goal').textContent=title;el('goal').classList.toggle('long',title.length>15);
  el('friend').setAttribute('aria-label','Погладить · '+l.name);
  el('amount').textContent=done+'/'+n;
  el('stars').innerHTML=(l.stars.length?'<canvas id="charm"></canvas>'+g.stars+'/'+l.stars.length:'')+(l.beacon?'<canvas id="wick"></canvas>'+g.lightCount+'/'+l.lamps.length:'');
  if(l.stars.length)Lights.stamp(prep(el('charm'),28,28,2.5),starKind(l),14,14,12);
  if(l.beacon)Lights.stamp(prep(el('wick'),28,28,2.5),lightKind(l),14,14,12);
  el('progress').classList.toggle('two',!!l.stars.length&&!!l.beacon);
  el('meter').innerHTML=Array.from({length:n},(_,i)=>i<done?'<i class="done" style="background-color:'+coats[l.moon?i:g.rows[i].k][5]+'"></i>':'<i></i>').join('');
  markKey='';tipKey=''
 }
 if(moveKey!==g.left){
  moveKey=g.left;tipKey='';
  el('remaining').textContent=g.left;
  el('turnWord').textContent=wordMoves(g.left);
  el('moves').classList.toggle('low',g.left<=3);
 }
 const jumping=g.link||g.flying,queued=g.left>(jumping?0:1)?(jumping?g.queue[g.turn]:g.coming):-1;
 if(nextKey!==queued){
  nextKey=queued;
  Atelier.next(prep(el('upcoming'),74,74,2.5),queued)
 }
 const expected=g.link&&!l.moon?Math.min(n,done+1):done;
 if(markKey!==expected){markKey=expected;const kids=el('meter').children;for(let i=0;i<n;i++)kids[i].classList.toggle('expect',i>=done&&i<expected)}
 if(!g.ready&&!g.flying&&!g.complete&&g.danger<.1){
  if(g.pending&&tipKey!=='joining'){
   tipKey='joining';el('lead').textContent='Нить готова';el('sub').textContent='Выбери место для прыжка';
  }
  return
 }
 const [title,sub]=caption(),tip=title+sub;
 if(tip!==tipKey){
  tipKey=tip;el('lead').textContent=title;el('lead').classList.toggle('good',!!g.link);el('sub').textContent=sub;
  el('spoken').textContent=l.name+'. '+done+' из '+n+(l.beacon?'. Зажжено фонарей '+g.lightCount+' из '+l.lamps.length:'')+'. Осталось ходов '+g.left+'. '+title+'. '+sub;
 }
}
// The preview and flight use the same visual spring. The real rail finishes
// its motion in the simulation. Never advance the board while aiming.
function aimRail(g,dt){
 const s=railView||{...g.sheet},tilt=g.flying?g.flying.dir:g.link?Math.sign(g.aim-W/2):g.sheet.tilt;
 s.tilt=reduced?tilt:s.tilt+(tilt-s.tilt)*(1-Math.exp(-dt*27));
 if(Math.abs(s.tilt-tilt)<.003)s.tilt=tilt;
 s.m=s.tilt*.32;s.len=Math.hypot(s.m,1);
 const half=(s.x2-s.x1)*.5*s.m;
 s.y1=g.level.rail[2]-half;s.y2=g.level.rail[2]+half;
 return s
}
function railY(g,a){
 if(!g.sheet||!railView||(!g.link&&!g.flying)||a.x<railView.x1||a.x>railView.x2)return a.y;
 const top=s=>s.y1+(a.x-s.x1)*s.m-a.r*s.len,base=top(g.sheet),y=top(railView);
 return Math.abs(a.y-base)<.7||a.y<base&&a.y>y?y:a.y
}
function thread(a,b,x,y,t){
 for(let j=0;j<2;j++){
  const p=j?a:b,dy=p.y-y,dx=p.x-x;
  c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(x+dx*.74,y+dy*.53+8,x,y);
  c.strokeStyle='#742d38';c.lineWidth=5.6;c.stroke();
  c.strokeStyle='#ff765d';c.lineWidth=4;c.stroke();
  c.save();c.setLineDash([2.4,6.5]);c.lineDashOffset=reduced?0:-t*22;c.strokeStyle='#ffc49c';c.lineWidth=1.6;c.stroke();c.restore()
 }
}
function guide(g,p,t){
 const hit=p.target,good=hit?.k===g.current;
 const color=good?'#ffe193':'#f9edd7b8';
 const {landX:x,landY:y}=p;
 c.save();
 c.beginPath();
 for(let i=0;i<p.path.length;i++){
  const a=p.path[i];if(i===0)c.moveTo(a.x,a.y);else c.lineTo(a.x,a.y)
 }
 c.strokeStyle=color;c.lineWidth=3.25;c.setLineDash([.3,11.4]);c.lineDashOffset=reduced?0:-t*20;c.stroke();
 c.setLineDash([]);
 if(good){
  c.globalAlpha=reduced?.88:.81+.14*Math.sin(t*4);
  circ(c,hit.x,railY(g,hit),hit.r+3.4,'#ffe29336',color,2.7);
  c.globalAlpha=.72;circ(c,x,y,Math.min(R[g.current],25),'#ffe79d16',color,1.4);
  c.globalAlpha=.96;
  if(g.current<7){const more=!!g.link&&hit.bow;cat(c,g.current+(more?0:1),x,y,Math.min(R[g.current]*.74,18),{bow:true,small:true,face:'smile'})}
 }else{circ(c,x,y,5,'#fff5da55',color,1.7)}
 c.restore()
}
function sign(a,p){
 if(!p.mark||p.markAlpha<=0)return;
 c.save();c.globalAlpha=p.markAlpha;
 const x=a.x+(a.x>W-45?-1:1)*a.r*.79,y=a.y-a.r*(.91+.64*p.markLift);
 if(p.mark==='heart')heart(c,x,y,7.5,'#ff746d','#ffe4c3');
 else if(p.mark==='spark')glint(c,x,y,10,'#ffe691');
 else if(p.mark==='note'){circ(c,x,y,3.8,honey,null,0,2.8);line(c,x+3,y,x+3,y-11,honey,2.3);line(c,x+3,y-11,x+7,y-9,honey,2.1)}
 else txt(c,p.mark==='question'?'?':'z',x,y,15,milk,ink,2.1);
 c.restore()
}
function render(dt=0){
 const g=game,t=clock,x=g.aim,link=g.link;
 if(!g.ready)preview=null;
 else if(!preview||preview.x!==x||preview.type!==g.current||cacheTime<t||preview.link!==link){
  litPreview=g.lampHits(x);preview=g.guide(x);preview.x=x;preview.type=g.current;preview.link=link;cacheTime=t+(link?30:clock<fastUntil?.045:.2)
 }
 Life.update(g,dt,!!drag,reduced,preview?.target||null);hud();
 c.clearRect(0,0,400,452);
 c.save();c.translate(28,16);
 if(g.danger>.05)box(c,7,LINE-2,(W-14)*clamp(g.danger/1.45,0,1),4,2,'#ff765d');
 if(g.sheet)Fabric.sheet(c,aimRail(g,dt),g,dt,clock,reduced);
 if(g.pins.length)Fabric.buttons(c,g,dt,clock,reduced);
 const caught=g.starHit();
 if(drag)listenForAim(drag,caught,litPreview);
 Lights.drawStar(c,g,t,reduced);
 const lifted=a=>g.sheet?{x:a.x,y:railY(g,a)}:a;
 if(link)thread(lifted(link[0]),lifted(link[1]),x,64,t);
 if(preview)guide(g,preview,t);
 if(g.level.beacon)Lights.drawBoard(c,g,t,reduced);
 let marked;
 for(let a of g.list){
  const p=Life.pose(a),connected=link&&(link[0]===a||link[1]===a);
  const py=railY(g,a);
  if(connected)circ(c,a.x,py,a.r+3,'#ffac7844','#ffcb88',2.5);
  cat(c,a.k,a.x,py,a.r,{angle:a.angle+Math.sin(a.id*5)*.064,bow:a.bow,pose:p,sleep:g.end==='win'});
  if(p.mark&&!link)marked=a
 }
 Life.draw(c);
 if(marked)sign(marked,Life.pose(marked));
 if(g.flying){
  let {a,b,x,y,age}=g.flying;
  const p=clamp(age/.39,0,1),q=p*p*(3-2*p),h=Math.sin(p*Math.PI);
  let loc=[a,b].map((v,j)=>({x:v.x+(x-v.x)*q+h*(j?13:-13),y:v.y+(y-v.y)*q-h*45}));
  thread(loc[0],loc[1],x,y,t);
  loc.forEach((v,j)=>cat(c,a.k,v.x,v.y,a.r,{bow:true,elated:true,angle:(j?1:-1)*.52*h,pawL:1,pawR:1}))
 }else if(g.ready){
  const r=R[g.current],s=reduced?0:Math.sin(t*3.1),f=1-(reduced?0:.18*Math.max(0,1-(t-aimTime)/.15));
  if(link){
   cat(c,g.current,x,64,r*.91*f,{face:caught?'smile':t<blinkTo?'blink':'open',bow:true,lookY:.75,pawL:.7,pawR:.7,angle:s*.035});
   if(caught)Lights.stamp(c,starKind(g.level),x+r*.57,45,13);else heart(c,x+r*.68,44+s*2,8.5,'#ff735f','#fff0d5',2)
  }else{
   cat(c,g.current,x,42+(drag?0:s*1.7),r*1.16*f,{angle:drag?0:s*.05,lookY:1,face:t<blinkTo?'blink':preview?.target?.k===g.current&&drag?'smile':'open',pawL:drag?.62:0,pawR:drag?.62:0,tail:s*.5})
  }
 }
 for(const p of fx){
  c.globalAlpha=clamp((p.life-p.age)*3.4,0,1);
  const s=5.7*(1-p.age/p.life)+1.5;
  if(p.i%3===0)star(c,p.x,p.y,s,p.f,'',p.age*5);
  else if(p.i%3===1)heart(c,p.x,p.y,s,p.f);else circ(c,p.x,p.y,s*.51,p.f)
 }
 for(let p of pop){
  c.globalAlpha=clamp((.88-p.age)*4,0,1);
  txt(c,p.s,p.x,p.y-p.age*45,20,p.col,'#173543',4,'center',.044)
 }
 c.restore()
}
function fast(){fastUntil=clock+1.35;cacheTime=0}
function frame(ms){
 const gap=prev?ms-prev:0,dt=Math.min(.092,gap/1000);prev=ms;
 if(restScene&&!document.hidden)restScene(ms);
 if(!pause()&&!document.hidden){
  clock+=dt;carry+=dt;
  const was=game.ready;
  while(carry>=STEP){game.tick();carry-=STEP}
  answer();
  if(!was&&game.ready){
   aimTime=clock;cacheTime=0;
   if(drag&&!drag.cancel)game.aimAt(drag.x);
   if(hold){
    if(hold.until>=clock&&hold.link===game.link)act(hold.x);
    hold=null
   }
  }
  if(delay>0){delay-=dt;if(delay<=0)result()}
  for(let i=fx.length-1;i>=0;i--){
   const p=fx[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;
   if(p.age>p.life)fx.splice(i,1)
  }
  for(let i=pop.length-1;i>=0;i--){if((pop[i].age+=dt)>.9)pop.splice(i,1)}
  if(drag?.kitten&&!drag.cancel&&!drag.bends&&!drag.tickled&&clock-drag.started>.69){
   drag.tickled=true;Life.trigger(drag.kitten,'tickle')
  }
  if(clock>nextBlink){blinkTo=clock+.12;nextBlink=clock+2+Math.random()*5}
  if(dirty&&!pendingSave)pendingSave=clock+.19;
  if(pendingSave&&clock>=pendingSave)save();
  const busy=!!drag||clock<fastUntil||game.flying||!game.ready||fx.length||pop.length;
  // Only sprites move on idle frames. Simulation time remains independent of refresh rate.
  if(busy||ms-lastPaint>=(reduced?120:31)){
   render(Math.min(.13,clock-lastLife));lastLife=clock;lastPaint=ms;
   if(busy&&clock>1.5&&quality>1.47){
    hot=gap>24&&gap<110?hot+1:Math.max(0,hot-.5);
    if(hot>15){quality=Math.max(1.45,quality*.84);hot=0;prep(field,400,452,quality);render(0)}
   }
  }
 }
 requestAnimationFrame(frame)
}
function pos(e){
 const r=drag?.rect||field.getBoundingClientRect();
 const x=(e.clientX-r.left)*400/r.width-28;
 return {x:game.sheet&&game.link&&Math.abs(x-W/2)<10?W/2:x,y:(e.clientY-r.top)*452/r.height-16}
}
function act(x){
 const before=!game.hard&&!rewound&&!game.link&&game.ready&&paws()>=3?JSON.parse(JSON.stringify(snapshot())):null;
 if(game.action(x)){if(before)rewind=before;fast();dirty=true;return true}return false
}
function nearKit(p){
 return game.list.find(a=>Math.abs(a.vy)<32&&Math.hypot(a.x-p.x,a.y-p.y)<a.r*.94)
}
function trace(d,p){
 const a=d.kitten;
 if(!a||game.link||d.cancel||d.touched)return;
 if(Math.abs(p.y-a.y)>a.r||Math.abs(p.x-a.x)>a.r*1.44){d.kitten=null;return}
 const dx=p.x-d.anchor;
 if(Math.abs(dx)>Math.max(9,a.r*.42)){
  if(d.dir!==Math.sign(dx)){d.dir=Math.sign(dx);d.bends++}
  d.anchor=p.x;
  if(d.bends===2)Life.trigger(a,'pet');
  if(d.bends>=3){
   d.touched=true;Life.trigger(a,'love');purr();scatter(a.x,a.y,7,a.k);game.aimAt(d.original);
   if(!strokeGift&&game.turn>0&&game.left){
    game.gift=1;
    strokeGift=true;dirty=true;say('+1 ход',a.x,a.y-a.r-12,honey);effect('bell',.42,1)
   }
  }
 }
}
field.addEventListener('pointerdown',e=>{
 if(pause()||drag||!e.isPrimary||e.button!==0||game.end||game.after)return;
 unlockSound();const p=pos(e);if(p.y< -8||p.y>B+20)return;
 const a=game.ready&&!game.link?nearKit(p):null;
 drag={rect:field.getBoundingClientRect(),id:e.pointerId,x:p.x,y:p.y,dir:0,bends:0,anchor:p.x,kitten:a,original:game.aim,link:game.link,started:clock};
 field.setPointerCapture(e.pointerId);hold=null;fast();
 if(game.ready)game.aimAt(p.x)
});
field.addEventListener('pointermove',e=>{
 if(!drag||pause()||game.end||drag.id!==e.pointerId||drag.cancel)return;
 const p=pos(e);
 drag.x=p.x;trace(drag,p);
 if(game.link&&drag.y<106&&p.y>280)drag.pulled=true;
 if(drag.pulled&&p.y<130&&!drag.loop){drag.loop=true;Life.trigger(game.link?.[0],'love')}
 if(game.ready&&!drag.touched)game.aimAt(p.x)
});
field.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,x=pos(e).x;drag=null;
 if(pause()||d.cancel||d.touched||d.link!==game.link||game.end)return;

 const loop=d.loop&&game.link&&!game.level.moon&&!knotGift&&!game.complete;
 if(!act(x)){
  if(!game.pending&&!game.after&&game.left&&game.block<=.14&&!game.flying)hold={link:game.link,x,until:clock+.15}
 }else if(loop){
  knotGift=true;game.flying.extra=true
 }
});
field.addEventListener('pointercancel',()=>{drag=hold=null});
field.addEventListener('contextmenu',e=>e.preventDefault());
el('next').onclick=()=>{
 if(!game.ready||game.link||game.left<2||drag||mode||queueSwap===game.turn)return;
 unlockSound();let q=game.queue,j=game.turn;
 if(q[j]===q[j+1]){Life.trigger(game.list[game.list.length-1],'surprise');ping();return}
 [q[j],q[j+1]]=[q[j+1],q[j]];queueSwap=j;
 game.aimAt(game.aim);aimTime=clock;fast();dirty=true;hudKey='';effect('jump',.27);
 if(!reduced)el('upcoming').animate?.([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:280})
};
el('friend').onclick=()=>{
 if(game.end||mode||drag)return;
 unlockSound();cheer=clock;purr();Harbour.pulse(10);
 if(!reduced)el('portrait').animate?.([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(5deg)'},{transform:'translateY(0)'}],{duration:420});
 for(let a of game.list){if(a.k===game.level.cat)Life.trigger(a,'love')}
};
document.addEventListener('keydown',e=>{
 if(mode&&e.key==='Tab'){
  const controls=[...paper.querySelectorAll('button:not(:disabled),input,select,a[href],[tabindex="0"]')].filter(n=>n.getClientRects().length);
  if(!controls.length)return;
  const i=controls.indexOf(document.activeElement);
  if(i<0||!e.shiftKey&&i===controls.length-1||e.shiftKey&&i===0){
   e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus()
  }
  return
 }
 if(e.key==='Escape'){if(!mode&&!game.end)menu();else if(mode)back();return}
 if(pause()||e.target.tagName==='BUTTON'||game.end)return;
 if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)){
  e.preventDefault();unlockSound();fast();
  if(e.key.startsWith('Arrow'))game.aimAt(game.aim+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?2:10));
  else if(!e.repeat)act(game.aim)
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();drag=hold=null;}
 else{prev=0;fast();render()}
});
window.addEventListener('pagehide',save);
const action=(id,label,cls='')=>'<button class="action '+cls+'" data-do="'+id+'">'+label+'</button>';
const flat=(id,label)=>'<button class="flat" data-do="'+id+'">'+label+'</button>';
const header=(small,big)=>'<div class="heading"><h1 id="modalTitle">'+big+'</h1>'+(small?'<div class="eyebrow">'+small+'</div>':'')+'</div>';
function show(m,html,nox=false){
 if(!mode)savedFocus=document.activeElement;
 if(mode==='post'||mode==='keepsake')Postcards.dispose();
 if(mode==='city'){clearTimeout(mapTimer);Town.stop()}
 if(mode==='quiet')Quiet.stop();
 if(m==='city'||m==='home'||m==='locked')soundscape(page,.83);
 else if(m==='quiet'||m==='chooser')soundscape('rest',.42);
 else if(m==='pause')soundscape('basket',.39);
 else if(m==='sound')soundscape(null,.39);
 else if(m==='result'||m==='hardWin')soundscape('basket',.49);
 else if(m==='albumItem')soundscape(area(viewed),.63);
 else if(mode==='quiet'||mode==='chooser'||mode==='sound')soundscape(page,.62);
 drag=hold=null;combo=0;mode=m;restScene=null;paper.dataset.mode=m;
 paper.classList.toggle('atlas',m==='home');paper.classList.remove('watching');veil.classList.toggle('landscape',m==='city');
 const scenic=['city','quiet','trials','rewards','chooser','locked','hardWin','home','albumItem','result','post','confirm','keepsake'].includes(m);
 document.body.classList.toggle('scenic',scenic);
 Harbour.reduce(!scenic||m==='quiet'||m==='city'||reduced);
 paper.innerHTML=(nox?'':'<button class="close" aria-label="Назад" data-do="back">'+Stitch('back')+'</button>')+html;
 stage.inert=true;veil.hidden=false;paper.classList.remove('open');void paper.offsetWidth;paper.classList.add('open');paper.scrollTop=0;
 paper.focus({preventScroll:true})
}
function close(){
 if(mode==='post'||mode==='keepsake')Postcards.dispose();
 if(mode==='city'){clearTimeout(mapTimer);Town.stop()}
 if(mode==='quiet')Quiet.stop();
 soundscape('basket',.58);restScene=null;document.body.classList.remove('scenic');mode='';veil.hidden=true;stage.inert=false;paper.innerHTML='';if(savedFocus?.isConnected)savedFocus.focus?.({preventScroll:true});savedFocus=null;prev=0;carry=0;fast();Harbour.reduce(reduced);render()
}
let viewed=0,postOrigin='',confirmOrigin='',target=0,fromMenu=false;
let previousRewards='',trialFrom='',trialChapter=0,rewardFrom='',soundFrom='',quietCat=0,visitPet=false,heldTime=0;
function back(){
 if(mode==='sound'){if(soundFrom==='pause')menu();else if(soundFrom==='city')city();else close();return}
 if(mode==='trials'){
  if(trialFrom==='rewards')rewards(previousRewards);
  else if(trialFrom==='home')home(chapter);
  else if(trialFrom==='city')city();
  else if(game.end)result();else close();return
 }
 if(mode==='rewards'&&rewardFrom==='hardWin'){result();return}
 if(mode==='rewards'&&rewardFrom==='trials'){trials(trialChapter,trialFrom);return}
 if(mode==='city'){
  if(!el('areas').hidden){chooseArea(false);return}
  if(paper.classList.contains('watching')){watchTown();return}
  if(game.end)result();else if(cityFromPause)menu();else close();
  return
 }
 if(mode==='home'||mode==='locked'||mode==='rewards'){city();return}
 if(mode==='chooser'){if(chooseFor==='scarf')rewards(rewardFrom);else quiet(quietCat,quietOrigin,visitPet,heldTime);return}
 if(mode==='quiet'){
  if(quietOrigin==='albumItem')viewCat(viewed,viewOrigin);
  else if(quietOrigin==='rewards')rewards(rewardFrom);
  else if(quietOrigin==='city'||game.end)city();
  else close();
  return
 }
 if(mode==='keepsake'){if(postOrigin==='result'||postOrigin==='hardWin')result();else if(postOrigin==='rewards')rewards(rewardFrom);else city();return}
 if(mode==='post'){if(postOrigin==='result')result();else viewCat(viewed,viewOrigin);return}
 if(mode==='albumItem'){
  if(viewOrigin==='result'){result();return}
  if(viewOrigin==='rewards')rewards(rewardFrom);
  else home(viewed);
  return
 }
 if(mode==='help'&&fromMenu){menu();return}
 if(mode==='confirm'){
  if(confirmOrigin==='albumItem')viewCat(viewed,viewOrigin);
  else if(confirmOrigin==='pause')menu();else if(confirmOrigin==='home')home(chapter);else city();
  return
 }
 if(mode!=='result'&&mode!=='hardWin')close()
}
const undoButton=()=>rewind&&!rewound&&!game.hard?action('undo','Отменить бросок · 1 раз','minor'):'';
function menu(){
 if(game.end)return;
 show('pause',header(chap(game.stage)+(game.hard?' · Сложно':''),'Пауза')+'<p>'+(game.level.moon?'Собери Лунного кота':'Плед для '+game.level.for+' · '+Math.min(game.rows.length,game.level.rows)+' / '+game.level.rows)+'</p>'+
 action('close','Продолжить')+undoButton()+'<div class="actions">'+action('sound',Stitch(data.sound?'ear':'mute')+'Звук','minor')+action('help',Stitch('help')+'Правила','minor')+'</div>'+
 (game.hard?action('leave','К обычной игре','minor'):'')+action('city','В город','minor')+flat('retry','Сыграть заново')+
 (persist?'':'<p>Браузер запретил сохранение. Прогресс останется только до закрытия страницы.</p>'))
}
function soundStatus(state){
 const msgs={missing:'Не загрузился звук. Проверь соединение и нажми «Проверить звук».',ready:'Звук включён',off:'Звук выключен',blocked:'Браузер прервал звук. Нажми «Проверить звук».',unsupported:'Этот браузер не поддерживает звук игры.',waiting:'Нажми «Проверить звук», чтобы запустить аудио.'};
 const warn=state==='missing'||state==='blocked'||state==='unsupported';
 const key=state==='off'||warn?'mute':'ear',b=el('audio');
 b.innerHTML=Stitch(key)+'<small>Звук</small>';b.classList.toggle('warn',warn||state==='off');
 b.setAttribute('aria-label','Настроить звук. '+(warn?msgs[state]:data.sound?'Сейчас включён':'Сейчас выключен'));
 if(mode==='city'&&el('citySound'))el('citySound').innerHTML=Stitch(key);
 if(mode!=='sound')return;
 el('audible').textContent=msgs[state];
 const btn=paper.querySelector('[data-do="toggleSound"]');
 if(btn)btn.innerHTML=Stitch(data.sound?'mute':'ear')+(data.sound?'Выключить звук':'Включить звук');
 for(const b of paper.querySelectorAll('[data-do="voice"],[data-do="checkSound"]'))b.disabled=state==='unsupported'
}
function enable(on){
 data.sound=on;Sound.setEnabled(on);save();soundStatus(Sound.status())
}
function soundMenu(){
 soundFrom=mode;
 const i=soundFrom==='city'?favorite():game.stage;
 const range=(key,title)=>'<label class="volume"><span>'+title+'</span><input type="range" min="0" max="100" step="1" value="'+Math.round(data.mix[key]*100)+'" id="vol-'+key+'"><output>'+Math.round(data.mix[key]*100)+'%</output></label>';
 show('sound',header('','Звук')+'<p id="audible" role="status"></p>'+
 '<div class="mix">'+range('music','Музыка')+range('effects','Эффекты')+'</div>'+
 '<div class="listen"><canvas id="sample"></canvas><div><h2>'+levels[i].name+'</h2><p class="voice">Мурчание · '+Sound.voice(i).toLowerCase()+'</p></div></div>'+
 action('voice',Stitch('play')+'Послушать мурчание')+
 action('checkSound',Stitch('ear')+'Проверить звук','minor')+
 '<p class="audioHelp">Прозвучат тихие шаги и кошачье «мрр». Если тихо, проверь громкость медиа и подключённые наушники.</p>'+
 flat('toggleSound','')+flat('back','Назад'));
 cat(prep(el('sample'),120,100,2),levels[i].cat,60,51,43,{id:i,face:'smile',tilt:-.06});
 for(const key of ['music','effects']){
  const slider=el('vol-'+key);
  slider.oninput=()=>{
   data.mix[key]=slider.valueAsNumber/100;
   slider.nextElementSibling.textContent=slider.value+'%';
   Sound.mix(data.mix.music,data.mix.effects);
   if(!data.sound&&slider.valueAsNumber>0)enable(true)
  };
  slider.onchange=()=>{save();if(key==='effects')effect('bell',.47)}
 }
 soundStatus(Sound.status())
}
function previewPurr(){enable(true);Sound.purr(soundFrom==='city'?favorite():game.stage,true)}
const lessons={
 lamp:'Задень фонарик красной нитью и отпусти. Можно зажечь несколько за прыжок.',
 tune:'Звони в бубенчики по порядку. Задень нитью нужный номер. За прыжок зазвонит один.',
 twins:'Коснись нитью двух мотыльков за один прыжок. Подсветка покажет, когда оба на нити.',
 wind:'Ветер сдвигает звезду после каждого броска. Поймай её в прыжке.',
 post:'В прыжке попади в кольцо с письмом. Следующее жди с другой стороны.',
 rain:'Чтобы полить цветок, брось котёнка прямо над ним. Прыжком полить нельзя.',
 star:'Поймай звезду в прыжке. Для этого отпусти котёнка в золотом кольце.',
 rail:'Направь прыжок влево или вправо от центра корзины. Этот край простыни опустится.'
};
function help(){
 fromMenu=mode==='pause';
 const l=game.level;
 const rules=['Веди пальцем и отпусти над таким же котёнком. Из пары получится кот побольше с бантиком.','Нить соединит двух одинаковых котят с бантиками. Выбери место для их прыжка.'];
 const kinds=[];
 if(!l.moon){
  rules.push('За прыжок получишь ряд. Приземлись на такого же котёнка без бантика, чтобы связать ещё один.');
  if(l.stars.length)kinds.push(starKind(l));
  if(l.beacon)kinds.push(lightKind(l));
  if(l.rail)kinds.push('rail');
  for(const k of kinds)rules.push(lessons[k])
 }
 rules.push('Кнопка «Сменить» меняет местами котёнка над корзиной и следующего. Один раз до броска, если они разные.');
 show('help',header(chap(game.stage),l.moon?'Лунная крыша':'Как связать плед')+'<canvas id="ladder"></canvas><div class="info">'+rules.map((r,i)=>'<div class="note"><canvas id="rule'+i+'"></canvas><span>'+r+'</span></div>').join('')+'</div><p>'+(l.moon?'На крыше собери последнего кота в цепочке. Здесь ряды уже не нужны.':'Каждый бросок стоит один ход. Прыжки бесплатны. Оставляй место в корзине.')+'</p>'+action('back','Понятно'));
 const a=prep(el('ladder'),324,43);
 for(let i=0;i<8;i++){cat(a,i,18+i*40.9,22,12+i*.64,{small:true});if(i<7)txt(a,'›',38+i*40.9,21,15,ink)}
 for(let i=0;i<rules.length;i++){
  const a=prep(el('rule'+i),65,46),k=kinds[i-3];
  if(!i){cat(a,0,11,12,10);cat(a,0,11,34,10);txt(a,'›',28,23,19,ink);cat(a,1,48,23,15,{bow:true})}
  else if(i===1){line(a,15,32,32,8,'#e85352',3);line(a,32,8,50,32,'#e85352',3);heart(a,32,8,8,'#fa695d');cat(a,1,15,32,13,{bow:true});cat(a,1,50,32,13,{bow:true})}
  else if(i===2){cat(a,2,32,15,15,{bow:true});blanket(a,5,24,55,18,[{k:1,x:80,span:90},{k:4,x:200,span:80,bonus:true}])}
  else if(i===rules.length-1){cat(a,0,18,18,13);cat(a,2,47,26,13);txt(a,'⇄',33,11,16,ink)}
  else if(k==='rail'){line(a,6,36,59,23,'#2b6b72',6);cat(a,3,33,16,13,{bow:true})}
  else if(['tune','twins','lamp'].includes(k))Lights.how(a,k);
  else Lights.stamp(a,k,32,23,19);
 }
}
function windowSeat(a,k,i){
 const laundry=theme(i)===1,beacon=theme(i)===2,across=i>=19;
 a.save();
 box(a,1,1,334,211,23,grad(a,0,215,'#092f41','#28566c','#f6a577'));a.clip();
 if(across)Town.card(a,theme(i),districtInfo(i));
 else{
 for(let i=0;i<21;i++){
  const x=13+(i*83)%318,y=10+(i*51)%116;
  glint(a,x,y,2+(i*11)%6,'#ffe9b8');
 }
 circ(a,276,43,23,'#ffe599');circ(a,284,34,21,'#204257');
 for(let i=0;i<10;i++){
  let x=i*36-7,y=118+(i*39)%27;
  box(a,x,y,37,63,3,'#173b48');draw(a,new Path2D('M'+x+' '+y+'l18 -15l19 15Z'),'#092d39');
  for(let n=0;n<3;n++)box(a,x+7+9*n,y+8,5,8,2,n===i%3?honey:'#78639e')
 }
 }
 box(a,-7,157,354,72,5,'#255765');box(a,-7,151,354,9,4,'#ffc091');
 circ(a,168,173,136,'#153742',null,0,18);
 box(a,50,113,236,63,30,'#f5c2b9','#553b38',3);
 box(a,55,116,226,54,30,'#ffe2cb');
 if(k===1&&!beacon&&!across){
  for(let d of [23,313]){box(a,d-22,84,44,106,20,'#d9704e','#653264',3);box(a,d-18,90,36,26,13,'#f5ad7f')}
 }
 if((k===4||k===0)&&!across){
  for(let x of [28,305]){
   for(let i=0;i<5;i++){
    a.save();a.translate(x,152);a.rotate((i-2)*.34);
    circ(a,0,-18-i%2*10,8,['#69cbb1','#579e9e','#96dfae'][i%3],'#395578',1.8,24);
    line(a,0,-36,0,-5,'#468785',1.4);a.restore()
   }
   box(a,x-18,146,36,28,6,'#efaa78','#773e60',2);box(a,x-21,143,42,9,4,'#ffdea4','#773e60',2)
  }
 }
 if(!across&&!beacon&&(k===5||k===7)){
  for(let j=0;j<2;j++){
   a.beginPath();a.moveTo(168,2);a.quadraticCurveTo(j?265:70,65,j?343:-9,16);a.strokeStyle=ink;a.lineWidth=2;a.stroke();
   for(let z=1;z<6;z++){let u=z/6,v=1-u;circ(a,v*v*168+2*u*v*(j?265:70)+u*u*(j?343:-9),v*v*2+2*u*v*65+u*u*16+3,4,'#ffdf84','#905777',1.1)}
  }
 }
 if(!across&&!beacon&&(k===3||k===7))for(let [x,y] of [[44,76],[82,32],[300,83]]){line(a,x,0,x,y,'#e6bdee',1.6);star(a,x,y,10,'#ffe184','#a86374')}
 if(laundry){
  for(let dir of [-1,1]){
   a.save();a.translate(dir<0?0:336,0);a.scale(-dir,1);
   line(a,-5,13,121,37,'#e1b076',2);
   for(let j=0;j<3;j++){
    a.save();a.translate(20+j*29,18+j*6);a.rotate(.19);
    box(a,-11,0,23,20+7*(j%2),2,j===0?'#ffcd79':j===1?'#e78268':'#fff3cf');
    line(a,-8,14,9,14,'#287183',1.8);box(a,-2,-4,4,8,1,'#da9f5d');a.restore()
   }
   a.restore()
  }
 }
 if(beacon){
  // The six new blankets face the lighthouse at the end of the pier.
  draw(a,'M235 151L256 55H285L306 151Z','#ffe4b2','#8c4840',2);
  draw(a,'M251 77L287 65L291 83L247 98Z M243 115L296 97L300 116L239 136Z','#dc5848');
  box(a,249,28,44,32,4,'#ffec93','#612d47',2.4);
  draw(a,'M245 28L271 8L296 28Z M246 56H296V62H246Z','#c55448','#612d47',2);
  draw(a,'M254 34L136 12L222 64L257 49Z','#ffde9244');
  for(const x of [256,286])line(a,x,31,x,55,'#8e4c34',3);
  Lights.lantern(a,271,43,1,1.05);
  for(let i=0;i<4;i++){let x=16+i*13;line(a,x,0,x,29+i%2*17,'#f3c990',1.25);Lights.lantern(a,x,32+i%2*17,1,.58)}
 }
 weave(a,0,0,336,213,.27);
 a.restore()
}
function quilt(a,k,rows,i){
 blanket(a,61,124,214,65,rows);
 for(const d of [-1,1])Art.paw(a,i,166+32*d,128,11.6,d)
}
function room(a,k,rows,w,h,i){
 const live=a.canvas===el('reward')&&!reduced;
 if(!live&&a.canvas===el('reward'))a.canvas.onclick=()=>{unlockSound();purr(i)};
 let bg,fg;
 if(live){
  bg=document.createElement('canvas');fg=document.createElement('canvas');
  windowSeat(prep(bg,336,213),k,i);quilt(prep(fg,336,213),k,rows,i)
 }
 let touch=-8,last=-1,side=1,ear=0,stir=3+Math.random()*4;
 const paint=now=>{
  if(now-last<.039)return;last=now;
  const breath=Math.sin(now*(2.08+k*.067)),wake=now-touch;
  const lean=wake<1.46?Math.sin(wake*2.15)**2:0;
  if(now>stir+.54){stir=now+3+Math.random()*6;side=Math.random()<.5?1:-1}
  ear=now>stir?.71*Math.sin((now-stir)*11.63)**2:0;
  const settle=live?Math.max(0,1-now/.86)**2:0;
  a.save();a.scale(w/336,h/213);
  if(live){a.clearRect(0,0,336,213);a.drawImage(bg,0,0,336,213)}
  else windowSeat(a,k,i);
  const x=k===1?150:162,beacon=theme(i)===2,across=i>=19;
  cat(a,k,x,100-1.6*breath-9*lean-6*settle,74,Soul.blend(i,'rest',now,{sleepy:wake>1.3&&!settle,reduced},{sleep:wake>1.3&&!settle,face:settle?'yawn':wake<.53?'wink':'purr',
   earL:side<0?ear:0,earR:side>0?ear:0,sy:1+breath*.017,angle:-.105+.14*lean+.09*settle}));
  if(live)a.drawImage(fg,0,16*settle-breath*1.12-2*lean,336,213);else quilt(a,k,rows,i);
  if(wake<1.55){
   a.globalAlpha=Math.min(1,(1.55-wake)*3.1);heart(a,x+81+6*Math.sin(wake*4),76-29*wake,12,'#ef726d',milk)
  }else{
   a.globalAlpha=1-settle;
   for(let j=0;j<3;j++)txt(a,'z',241+16*j,(beacon?96:across?95:90)-12*j+2*Math.sin(now*2+j),13+j*3,'#fffbe0','#193645',2.4)
  }
  a.restore()
 };
 paint(0);
 if(live){
  const origin=performance.now();
  a.canvas.onclick=()=>{const t=(performance.now()-origin)/1000;if(t-touch<.8)return;touch=t;unlockSound();purr(i)};
  restScene=ms=>paint((ms-origin)/1000)
 }
}
function parked(ch){
 const other=game.hard&&data.homeRun&&from(data.homeRun.stage)===from(ch)?data.homeRun:data.parked?.[from(ch)];
 return (game.hard||from(ch)!==from(game.stage))&&other&&levels[other.stage]&&from(other.stage)===from(ch)?other:null
}
function destination(){
 if(!game.end)return game.stage;
 if(game.hard&&data.homeRun)return data.homeRun.stage;
 const where=game.hard?data.where:game.stage;
 const d=data.album[last(where)]?nextChapter(where):from(where);
 return parked(d)?.stage??unlocked(d)
}
function districtInfo(dest){
 return chapters.map((first,j)=>{
  const size=last(first)-first+1;
  return {first,size,name:names[j],current:from(dest)===first,decorated:decorated(first),open:opened(first),done:levels.slice(first,first+size).filter((_,k)=>data.album[first+k]).length}
 })
}
let cityFromPause=false,observing=false,mapView,mapHeight=0,mapTimer=0;
function mapDistrict(p){
 page=p;
 const tag=el('mapPlace');
 if(tag){
  tag.textContent=districts[p];
  el('areaTag').setAttribute('aria-label',districts[p]+'. Выбрать район');
  for(const [j,b] of [...paper.querySelectorAll('#areas button')].entries())b.setAttribute('aria-pressed',j===p?'true':'false')
 }
 clearTimeout(mapTimer);
 mapTimer=setTimeout(()=>{if(mode==='city'&&page===p)soundscape(page,.83)},210)
}
function chooseArea(on){
 const tag=el('areaTag'),panel=el('areas');
 if(!panel)return;
 panel.hidden=!on;tag.setAttribute('aria-expanded',String(on));
 if(!on&&panel.contains(document.activeElement))tag.focus({preventScroll:true})
}
function watchTown(){
 chooseArea(false);
 const button=el('lookOut'),quiet=paper.classList.toggle('watching');
 observing=quiet;
 Town.labels(!quiet);
 button.setAttribute('aria-label',quiet?'Показать кнопки':'Спрятать кнопки');
 button.title=button.getAttribute('aria-label');
 button.setAttribute('aria-pressed',String(quiet));
 button.innerHTML=Stitch(quiet?'show':'look');
 el('mapDock').inert=quiet;el('mapTools').inert=quiet
}
function mountTown(places){
 const town=el('town');
 if(mode!=='city'||!town)return;
 const w=town.clientWidth,h=town.clientHeight;
 if(!w||!h)return;
 // Scale continuously on phones. On wide screens expand the landscape
 // instead of zooming into the houses or stretching a portrait canvas.
 const height=clamp(Math.round(Math.max(h*376/w,Math.min(685,h/1.47))),270,990);
 const margin=Math.max(0,Math.round((w*height/h-376)/2));
 const density=height*(376+2*margin)>1030000?1:2;
 const bar=el('skyline');
 const above=Math.ceil((bar.offsetTop+bar.offsetHeight+3)*height/h);
 const below=Math.ceil((h-el('mapDock').offsetTop+7)*height/h);
 // Keep the same point in view after a phone rotation or a toolbar resize.
 if(mapView!=null&&mapHeight&&height!==mapHeight){
  if(mapView<=0)mapView=-above;
  else if(mapView+mapHeight>=2348)mapView=2348+below-height;
  else mapView+=(mapHeight-height)/2
 }
 mapHeight=height;
 const spool=el('spool'),travel=spool.parentNode.clientHeight-28;
 Town.mount(town,{page,height,margin,density,observing,above,below,view:mapView,districts:places,levels,album:data.album,medals:data.medals,special:scarf()?favorite():-1,reduced,
  onCue:key=>effect(key,key==='splash'?.31:.226),
  onCat:i=>{effect('paw',.21);quiet(i,'city',true)},onDistrict:j=>{ping();home(chapters[j])},onView:(y,p)=>{
   mapView=y;spool.style.transform='translateY('+(travel*p).toFixed(1)+'px)'
  },onPage:mapDistrict
 })
}
function city(p=page){
 if(!mode||mode==='pause'||mode==='result'||mode==='hardWin'){cityFromPause=mode==='pause';mapView=undefined;observing=false}
 page=clamp(p,0,3);
 const dest=destination(),n=residents().length;
 const places=districtInfo(dest);
 const tabs=districts.map((title,j)=>{
  const span=places.slice(j*3,j*3+3),sum=k=>span.reduce((total,d)=>total+d[k],0);
  return '<button data-do="page'+j+'" aria-pressed="'+(page===j)+'">'+Stitch(['sea','leaf','city','star'][j])+'<span>'+title+'</span><small>'+sum('done')+' из '+sum('size')+'</small>'+Stitch('check')+'</button>'
 }).join('');
 const links=places.map((d,j)=>'<button data-do="chapter'+d.first+'">'+d.name+' '+d.done+' из '+d.size+(d.open?'':' · закрыто')+'</button>').join('');
 const cont=(!game.end&&(game.turn||game.hard))||parked(dest)?.turn;
 const final=allHome()&&(!game.turn||game.end)&&!game.hard;
 const label=final?(paws()===100?'Золотой плед':'Общий плед'):(!game.end&&game.hard?'Доиграть':cont?'Продолжить':!game.hard&&game.end&&game.end!=='win'?'Повторить':'Играть');
 const subtitle=final?(paws()===100?'100 лап':'100 котят'):(dest+1)+' · '+levels[dest].name;
 const icon=(id,mark,label,style='')=>'<button id="'+id+'" class="tack '+style+'" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+Stitch(mark)+'</button>';
 const tool=(act,ico,name,to)=>'<button class="mapMode '+act+'" data-do="'+act+'" aria-label="'+to+'"><span class="tack">'+Stitch(ico)+'</span><b>'+name+'</b></button>';
 show('city','<div class="map"><canvas id="town" aria-label="Карта города. Листай вверх и вниз, выбирай вывеску или котёнка."></canvas><div class="sr">'+links+'</div></div>'+
 '<div id="skyline"><div id="mapTools">'+icon('back','back','Назад')+
 '<button id="citySound" class="tack" data-do="sound" aria-label="Музыка и звук" title="Музыка и звук">'+Stitch(data.sound?'ear':'mute')+'</button>'+
 '<div id="modalTitle"><button id="areaTag" aria-controls="areas" aria-expanded="false" data-do="areas" aria-label="'+districts[page]+'. Выбрать район"><strong id="mapPlace">'+districts[page]+'</strong>'+Stitch('down')+
 '<span>'+Stitch('cat')+'Дома '+n+' из 100</span></button></div>'+
 icon('rewards','present','Награды','prizeTag')+'</div>'+
 '<button class="tack" id="lookOut" data-do="lookOut" title="Спрятать кнопки" aria-label="Спрятать кнопки" aria-pressed="false">'+Stitch('look')+'</button></div>'+
 '<nav id="areas" aria-label="Перейти в район" hidden>'+tabs+'</nav><div class="scrollThread" aria-hidden="true"><i id="spool"></i></div>'+
 '<div id="mapDock">'+tool('challengers','paw','Сложные','Сложные уровни')+
 '<button id="mapGo" class="'+(final?'plaid':'')+'" data-do="'+(final?'grand':'continue')+'"><canvas aria-hidden="true" id="nextHome"></canvas><span><strong>'+label+'</strong><small>'+subtitle+'</small></span></button>'+
 tool('quiet','rest','Отдых','Тихая минутка')+'</div>',true);
 const ctx=prep(el('nextHome'),62,62,2.5);
 const i=final?favorite():dest;
 cat(ctx,levels[i].cat,31,32,24.6,{id:i,face:'smile',pawL:.66,tilt:-.11,scarf:scarf()&&i===favorite()});
 const hideChoices=e=>{if(!el('areas').hidden){e.stopImmediatePropagation();chooseArea(false)}};
 el('town').addEventListener('pointerdown',hideChoices,{passive:true});
 el('town').addEventListener('wheel',()=>{if(!el('areas').hidden)chooseArea(false)},{passive:true});
 mountTown(places);
 if(observing)watchTown()
}

const placeText=[
 'Свяжи котятам пледы, чтобы они уснули на крышах.',
 'Наклоняй простыню, чтобы котята скатились друг к другу.',
 'Зажги фонарики красной нитью и выведи котят из тумана.',
 'Чтобы сад расцвёл, бросай котят прямо над цветами.',
 'Коснись нитью бубенчиков по порядку. Каждая нота звучит в своём прыжке.',
 'После броска ветер сдувает звезду. Лови её в прыжке.',
 'Собери письма в прыжке. Следи, куда наклонится простыня.',
 'Поливай цветы броском, а в прыжке управляй светом и наклоном простыни.',
 'Проведи нить по номерам и верни башне её мелодию.',
 'Соедини двух мотыльков красной нитью за один прыжок.',
 'Лови летящие звёзды и попутно зажигай огни.',
 'Собери все огни города на одном большом пледе.'
];
function home(i=chapter){
 chapter=from(i);page=area(i);
 if(!opened(i)){
  show('locked',header('Домики '+(chapter+1)+'–'+(last(i)+1),chap(i))+'<p>'+placeText[theme(i)]+'</p><p>Откроется после главы «'+chap(chapter-1)+'».</p>'+action('city','В город'));
  return
 }
 const size=last(i)-chapter+1,done=levels.slice(chapter,chapter+size).filter((_,j)=>data.album[chapter+j]).length;
 const parkedGame=parked(i),live=parkedGame?.stage??(!game.end&&!game.hard&&from(game.stage)===chapter?game.stage:null);
 const dest=live??unlocked(i),complete=done===size,limit=unlocked(i);
 const grid=levels.slice(chapter,chapter+size).map((l,j)=>{
  const n=j+chapter,won=data.album[n],lock=n>limit,here=n===live;
  const status=here?'В игре':won?data.medals[n]?'Золотая лапа':'Плед готов':lock?'Пока закрыто':'Играть';
  return '<button class="patch '+(here||!won&&!lock?'current':'')+'" data-do="room'+n+'" aria-label="'+l.name+' · '+status+'" '+(lock?'disabled':'')+'><canvas id="l'+n+'"></canvas><b>'+l.name+'</b></button>'
 }).join('');
 const hero='<div class="vista v'+chapter+'"><canvas id="scene"></canvas><div class="count">Домики '+(chapter+1)+'–'+(last(i)+1)+' · '+done+'/'+size+'</div><h1 id="modalTitle">'+chap(chapter)+'</h1></div>';
 const play=complete&&live===null?action('challengers',Stitch('paw')+'Сложные уровни'):action('resume',(live===null?'Играть':'Продолжить')+' · '+levels[dest].name);
 const text=complete?'Выбери котёнка, чтобы погладить его или сохранить открытку.':placeText[theme(i)];
 show('home',hero+'<p class="story">'+text+'</p><div class="patches '+(size===7?'seven':'')+'">'+grid+'</div>'+play+(done&&(!complete||live!==null)?flat('challengers',Stitch('paw')+'Сложные уровни'):'')+flat('city','В город')+(collected()&&chapter===13?flat('keepsake','Общая открытка'):''));
 Town.vista?.(prep(el('scene'),376,106,2),theme(i));
 for(let j=0;j<size;j++){
  const i=j+chapter,l=levels[i],a=prep(el('l'+i),104,86,2),won=data.album[i],lock=i>limit,cur=i===live||(!won&&!lock);
  const x=52,y=42,r=cur?39:35;
  circ(a,x,y+2,r,lock?'#cea77c':'#784044');
  circ(a,x,y,r,lock?'#edded0':cur?'#ffb753':'#356278',lock?'#bc9878':cur?'#bc6348':'#193647',1.6);
  a.save();a.setLineDash([2.5,3.8]);circ(a,x,y,r-3,null,lock?'#c5a487':'#fff6d2',1.5);a.restore();
  if(!lock)circ(a,x,y,r-6,grad(a,9,74,'#153952','#356579'),cur?'#bc6348':'#173a4a',2);
  if(lock)a.globalAlpha=.54;
  cat(a,l.cat,x,y+1,cur?30:26.8,{id:i,sleep:!!won||lock,elated:!won&&!lock});
  a.globalAlpha=1;
  if(lock){
   box(a,65,56,19,17,5,'#836653');box(a,69,48,11,18,6,null,'#836653',3.3);circ(a,74.5,63,2,'#ffecbd')
  }else if(won){
   blanket(a,26,52,52,19,won.rows);
   if(data.medals[i])star(a,80,54,11,honey,'#9b486c')
  }else{heart(a,81,18,9,'#ff7261','#fffadc',1.6);glint(a,20,23,6,honey)}
  circ(a,21,17,12,lock?'#947762':'#483548','#fff0cf',1.5);
  txt(a,String(i+1),21,17,i>98?11:13,milk)
 }
}
function quiet(i=favorite(),origin=mode,visit=false,resumeAt=0){
 if(data.album[i]){data.favorite=i;save()}
 quietCat=i;quietOrigin=origin;
 const total=residents().length;
 show('quiet','<div id="quietRoot"></div>',true);
 Quiet.mount(el('quietRoot'),{id:i,cat:levels[i].cat,name:levels[i].name,rows:data.album[i]?.rows||[],total,count:total,night:total>=13,sea:total>=6,
  gold:!!data.medals[i],festive:decorated(i),special:scarf()&&i===favorite(),aurora:aurora(),sound:data.sound&&data.mix.effects>0,reduced,canChange:total>1,
  onMood:(music,breath,running)=>soundscape('rest',!music?0:running?.23:breath?.34:.41),
  musicEnabled:data.sound&&data.mix.music>0,
  onMusic:()=>{if(!data.mix.music){data.mix.music=.5;Sound.mix(data.mix.music,data.mix.effects)}enable(true)},
  prefs:{...data.quietPrefs,...(visit?{breath:false}:{})},resumeAt,onChange:(breath,time)=>{visitPet=!breath;heldTime=time;chooser('pet')},onExit:back,onSound:on=>{if(on&&!data.mix.effects){data.mix.effects=.72;Sound.mix(data.mix.music,data.mix.effects)}enable(on)},onPrefs:p=>{data.quietPrefs=p;save()}})
}
function chooser(kind){
 chooseFor=kind;const ids=residents();
 if(!ids.length)ids.push(0);
 let html=header(scarf()?'Голубой шарф будет у выбранного котёнка':'Тихая минутка','Выбери котёнка');
 if(ids.length<2)html+='<p>После каждого пледа здесь появится ещё один котёнок.</p>';
 for(const ch of chapters){
  const row=ids.filter(i=>from(i)===ch);
  if(!row.length)continue;
  html+='<h2>'+chap(ch)+'</h2><div class="patches small">'+row.map(i=>'<button class="patch" aria-pressed="'+(i===favorite())+'" data-do="pick'+i+'"><canvas id="pick'+i+'"></canvas><b>'+levels[i].name+'</b></button>').join('')+'</div>';
 }
 show('chooser',html);
 for(const i of ids){
  const a=prep(el('pick'+i),92,60,1.8);
  cat(a,levels[i].cat,46,31,26,{id:i,face:i===favorite()?'smile':'open'});
  if(data.medals[i])star(a,70,43,9,honey,'#974d46')
 }
}
const wordRows=n=>n===1?'ряд':n<5?'ряда':'рядов';
function pawTrack(){
 const n=paws();
 const body=n>=3?'Нажми «Отмена» над корзинкой. Можно вернуть один бросок за обычную партию.':'Собери три лапы в разных домиках, чтобы отменять один бросок в каждой обычной партии.';
 return '<div class="pawTrack"><div class="prints" aria-hidden="true">'+[1,2,3].map(x=>Stitch('paw',n>=x?'got':'')).join('')+'</div><div><b>'+(n>=3?'Отмена броска открыта':'Отмена броска · '+n+'/3')+'</b><p>'+body+'</p></div></div>'
}
function trialInfo(i,day=dateKey()){
 const h=Kittens.levelFor(i,true),guestStar=guest(day)===i&&!data.stars[day],snow=inSnow(day)&&!scarf()&&!data.snow[i];
 const run=game.hard&&!game.end&&game.stage===i?game:data.trials?.[i];
 const resumed=!!run;
 const left=resumed?h.moves+(run.gift||0)-run.turn:h.moves;
 const rows=resumed?run.rows.length:0;
 const goal=left+' '+wordMoves(left)+' · '+(h.moon?'Собери кота':(resumed?rows+'/':'')+h.rows+' '+wordRows(h.rows));
 const bonuses=[data.medals[i]?'Лапа получена':'+1 лапа',guestStar?'Звезда дня':'',snow?(count(data.snow)===2?'Голубой шарф':'+1 к шарфу'):''].filter(Boolean).join(' · ');
 return {goal,bonuses,resumed}
}
function trials(ch,origin=mode){
 if(origin==='rewards'&&mode==='rewards')previousRewards=rewardFrom;
 trialFrom=origin;
 const ids=residents(),day=dateKey(),groups=chapters.filter(x=>ids.some(i=>from(i)===x));
 const here=from(ch??(origin==='home'?chapter:origin==='city'?ids.find(i=>area(i)===page&&!data.medals[i])??ids.find(i=>area(i)===page)??game.stage:game.stage));
 const open=ids.find(i=>!data.medals[i])??ids.at(-1)??0;
 trialChapter=groups.includes(here)?here:from(open);
 const section=groups.indexOf(trialChapter),list=ids.filter(i=>from(i)===trialChapter);
 let html=header('','Сложные уровни')+pawTrack();
 if(!ids.length){
  html+='<p>Сначала свяжи первый плед. У каждого спасённого котёнка откроется свой сложный уровень.</p>'+action('continue','К первому пледу');
 }else{
  html+='<p class="how">Первая победа в каждом домике даёт лапу. Обычная партия сохранится.</p>';
  if(inSnow(day)&&!scarf())html+='<button class="snowline" data-do="allprizes">'+Stitch('scarf')+'Шарф · ещё '+(3-count(data.snow))+(count(data.snow)===2?' победа':' победы')+' до 31 декабря'+Stitch('arrow')+'</button>';
  const switcher=(side,index)=>'<button data-do="chHard'+groups[index]+'" aria-label="'+(side==='prev'?'Предыдущая глава':'Следующая глава')+'" '+(groups[index]==null?'disabled':'')+'>'+Stitch(side)+'</button>';
  html+='<div class="selectCh">'+(groups.length>1?switcher('prev',section-1)+'<span><select id="trialChapter" aria-label="Глава">'+groups.map(x=>'<option value="'+x+'" '+(x===trialChapter?'selected':'')+'>'+chap(x)+'</option>').join('')+'</select>'+Stitch('down')+'</span>'+switcher('arrow',section+1):chap(trialChapter))+'</div>';
  for(const i of list){
   const {goal,bonuses,resumed}=trialInfo(i,day);
   html+='<button class="trialrow" data-do="hardplay'+i+'"><canvas id="challenger'+i+'"></canvas><span><b>'+levels[i].name+'</b><small>'+goal+'</small><small class="gain">'+bonuses+'</small></span><strong>'+(resumed?'Доиграть':'Играть')+Stitch('arrow')+'</strong></button>'
  }
  html+='<p class="how">'+(decorated(trialChapter)?'Гирлянда в этой главе уже горит.':'Гирлянда за три лапы в этой главе · '+chapterPaws(trialChapter)+'/3')+'</p>'
 }
 show('trials',html+flat('allprizes',Stitch('present')+'Все награды'));
 if(el('trialChapter'))el('trialChapter').onchange=e=>trials(+e.target.value,trialFrom);
 for(const i of list)cat(prep(el('challenger'+i),62,66),levels[i].cat,31,35,27,{id:i,face:data.medals[i]?'smile':'open',tilt:i%2?.06:-.06})
}
function rewards(origin=mode){
 rewardFrom=origin;
 const day=dateKey(),id=guest(day),gold=paws(),today=!!data.stars[day];save();
 const ledger=(title,progress,text,cta='')=>'<section class="prize"><h2>'+title+'<em>'+progress+'</em></h2><p>'+text+'</p>'+cta+'</section>';
 let html=header('Город у моря','Награды');
 html+=pawTrack()+ledger('Золотые лапы',gold+'/100','За первую победу на сложном уровне котёнок получает золотую лапу и звезду на плед.'+(id<0?' Сначала свяжи первый плед.':''),id>=0?action('challengers',Stitch('paw')+'Сложные уровни'):'');
 html+=ledger('Гость дня',count(data.stars)+(aurora()?' ★':'/7'),(today?'Звезда за сегодня уже твоя. ':id<0?'Здесь будет ждать первый спасённый котёнок. ':'Выиграй на сложном уровне в домике гостя. ')+(aurora()?'В «Тихой минутке» видно северное сияние.':'За семь разных дней откроется северное сияние. Можно с перерывами.'),id>=0&&!today?action('guest','<canvas id="visitor" aria-hidden="true"></canvas>В гости · '+levels[id].name,'minor'):'');
 if(inSnow(day)||scarf())html+=ledger('Первый снег',scarf()?'Шарф твой':count(data.snow)+'/3',scarf()?'Голубой шарф остаётся у тебя. В «Тихой минутке» выбери, кто его наденет.':'14–31 декабря 2026 года. Выиграй на сложном уровне в трёх разных домиках и получи голубой шарф навсегда.',scarf()?flat('scarf','Выбрать котёнка'):'');
 if(id>=0)html+=ledger('Гирлянды',chapters.filter(decorated).length+'/12','Заработай три лапы в одной главе. На здании и у котят на окнах зажгутся звёзды.');
 html+=ledger('Общий плед',residents().length+'/100','Собери всех котят на одном пледе. За 100 лап получишь золотую версию.',(allHome()?action('grand','Общий плед','minor'):'')+(collected()?flat('keepsake','Открытка · Гавань'):''));
 show('rewards',html+flat('city','В город'));
 if(el('visitor'))cat(prep(el('visitor'),48,42,2),levels[id].cat,24,21,17,{id,face:'smile',pawL:.6,tilt:-.14})
}
function viewCat(i,origin=mode){
 if(!data.album[i])return;
 viewed=i;viewOrigin=origin;
 const l=levels[i],item=data.album[i];
 const {goal,bonuses,resumed}=trialInfo(i);
 show('albumItem',header(badge(i)+' · '+l.scene,l.name)+'<canvas id="reward"></canvas><p>'+Soul.get(i).bio+'</p>'+
 '<div class="trial"><b>Сложный · '+goal+'</b><small>'+bonuses+'</small>'+
 action('hard',Stitch('paw')+(resumed?'Продолжить на сложном':'Сыграть на сложном'))+'</div>'+
 '<div class="actions">'+action('post',Stitch('album')+'Открытка','minor')+action('quiet',Stitch('paw')+'Погладить','minor')+'</div>'+flat('redo','Обычный ещё раз · рекорд '+(item.best||item.turns)+' '+wordMoves(item.best||item.turns)));
 room(prep(el('reward'),336,213),l.cat,item.rows,336,213,i)
}
function hardResult(){
 const i=game.stage,win=game.end==='win',n=paws();
 const text=win?'<canvas id="reward"></canvas><div class="earned"><p>'+award+'</p></div>'+pawTrack():'<p>'+lossHint(game)+'</p>'+action('hardRetry','Ещё попытка');
 show('hardWin',header('Сложно · '+levels[i].name,win?'Получилось!':game.end==='full'?'Корзинка полна':'Ходы закончились')+text+
 (win&&n===100?action('grand','Сто золотых лап'):win?action('challengers','Другой сложный уровень'):'')+
 action('leave',data.homeRun?'Продолжить · '+levels[data.homeRun.stage].name:'К обычной игре','minor')+
 flat('rewards','Награды')+flat('city','В город'),true);
 if(win)room(prep(el('reward'),336,213),game.level.cat,currentRows(),336,213,i)
}
function lossHint(g){
 const l=g.level;
 if(l.moon)return 'Собирай цепочки и оставляй свободным центр корзинки.';
 if(l.beacon&&g.lightCount<l.lamps.length)return lessons[lightKind(l)];
 if(g.star!==undefined)return lessons[starKind(l)];
 if(l.rail)return 'Используй наклон, чтобы скатить котёнка к паре.';
 return 'Направь прыжок на такого же котёнка без бантика. За слияние сразу после прыжка получишь ещё ряд.'
}
function result(){
 if(game.hard){hardResult();return}
 const win=game.end==='win',l=game.level,n=game.stage,final=n===last(n),firstDone=n===5,all=allHome();
 if(!win){
  show('result',header(badge(n),game.end==='full'?'Корзинка полна':'Ходы закончились')+'<p>'+lossHint(game)+'</p>'+undoButton()+action('restart','Попробовать ещё')+action('city','В город','minor'),true);
  return
 }
 const title=l.moon?'Вот кто зажигает луну!':n===18?'Маяк горит!':n===12?'Бельё высохло!':firstDone?'Сонные крыши спят':'Плед для '+l.for+' готов!';
 const next=final?(parked(nextChapter(n))?.stage??unlocked(nextChapter(n))):n+1;
 const {goal,bonuses,resumed}=trialInfo(n);
 const message=claimed?'Дома '+residents().length+' из 100':game.turn+' '+wordMoves(game.turn);
 show('result',header(l.moon?'Лунная крыша':badge(n)+' · '+l.scene,title)+'<canvas id="reward"></canvas><p>'+l.story+'</p><div class="eyebrow">'+message+(game.maxChain>1?' · Комбо ×'+game.maxChain:'')+'</div>'+(!claimed?flat('keep','Оставить этот плед в домике'):'')+
  action(all?'grand':'next',all?'Все дома · Общий плед':final?'Дальше · '+chap(next):firstDone?'Открыть Лунную крышу':'Дальше · '+levels[next].name)+
  action('trial',Stitch('paw')+'<span>'+(resumed?'Доиграть на сложном':'Сыграть на сложном')+'<small>'+goal+' · '+bonuses+'</small></span>','minor replay')+
  '<div class="actions">'+flat('post',Stitch('album')+'Открытка')+flat('city',Stitch('city')+'В город')+'</div>',true);
 room(prep(el('reward'),336,213),l.cat,currentRows(),336,213,n)
}
function offer(card,filename,title,alt,single=false){
 show(single?'post':'keepsake',title+'<img id="post" width="'+card.width+'" height="'+card.height+'" alt="'+alt+'">'+
  '<button class="action" disabled id="saveCard">Готовим открытку…</button>'+
  '<p id="postHint" role="status"></p><a id="download" class="action" hidden>Сохранить открытку</a>'+
  '<a id="openCard" class="flat" hidden target="_blank" rel="noopener">Открыть отдельно</a>'+
  (single?flat('back','Назад'):flat('city','В город')));
 Postcards.attach(card,paper,filename)
}
function grand(){
 if(!allHome())return;
 postOrigin=mode;
 const card=document.createElement('canvas');
 Grand.group(prep(card,660,850,3),levels,data.album,data.medals);
 offer(card,'klubkom-100.png',header('Город у моря · 100 из 100',paws()===100?'Сто золотых лап':'Все сто дома!'),'Сто котят на пледе из рядов твоих партий')
}
function keepsake(){
 if(!collected())return;
 postOrigin=mode;
 const card=document.createElement('canvas');
 Keepsake.group(prep(card,420,574,3),levels,data.album);
 offer(card,'klubkom-vse-doma.png',header('Три главы пройдены','Все дома!'),'Все девятнадцать котят с пледами из твоих партий')
}
function postcard(){
 postOrigin=mode;
 if(mode==='result')viewed=game.stage;
 const l=levels[viewed],rows=mode==='result'?currentRows():data.album[viewed].rows;
 const card=document.createElement('canvas'),p=prep(card,360,450,3);
 box(p,0,0,360,450,0,grad(p,0,450,'#0c2e40','#28596b','#102e40'));
 for(let i=0;i<28;i++)glint(p,(i*151+17)%360,10+(i*37)%418,3+i%5,'#ffe49599');
 p.save();p.translate(58,17);Atelier.word(p);p.restore();
 txt(p,chap(viewed)+'   ·   '+badge(viewed),180,87,16,honey);
 p.save();p.translate(14,111);room(p,l.cat,rows,332,211,viewed);p.restore();
 txt(p,l.name,180,359,32,honey,'#183443',4);
 txt(p,'Спокойной ночи',180,402,18,milk);
 offer(card,'klubkom-'+(viewed+1)+'.png',header('Плед из твоей партии','Открытка'),l.name+' под твоим пледом',true)
}
function go(i,restart=false){
 if(!restart&&!game.end&&!game.hard&&i===game.stage){close();return}
 const other=parked(i),discard=other&&other.stage!==i&&other.turn>0;
 if(discard||(!game.end&&!game.hard&&game.turn&&from(i)===from(game.stage))){
  confirmOrigin=mode;target=i;
  show('confirm',header(badge(discard?other.stage:game.stage),'Начать заново?')+'<p>Прервётся партия «'+levels[discard?other.stage:game.stage].name+'». Готовые пледы останутся в домиках.</p>'+action('start','Начать заново')+action('back','Отмена','minor'));
 }else start(i)
}
function retry(){
 if(!game.hard){go(game.stage,true);return}
 if(!game.turn&&queueSwap<0){hardStart(game.stage,true);return}
 confirmOrigin='pause';
 show('confirm',header('Сложный уровень · '+game.level.name,'Начать заново?')+
  '<p>Текущая попытка прервётся. Прогресс в обычной игре и награды сохранятся.</p>'+
  action('hardRetry','Начать заново')+action('back','Отмена','minor'))
}
function continueRun(){
 if(!game.end)close();
 else if(game.hard){leaveHard();close()}
 else start(destination())
}
paper.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 const v=btn.dataset.do;if(!v)return;
 if(mode!=='sound'){unlockSound();if(mode!=='quiet'&&v!=='sound')ping()}
 if(v.startsWith('hardplay')){hardStart(+v.slice(8));return}
 if(v.startsWith('chHard')){trials(+v.slice(6),trialFrom);return}
 if(v==='areas'){chooseArea(el('areas').hidden);return}
 if(v==='lookOut'){watchTown();return}
 if(v.startsWith('page')){chooseArea(false);Town.move(+v.slice(4));return}
 if(v.startsWith('chapter')){home(+v.slice(7));return}
 if(v.startsWith('room')){const i=+v.slice(4);if(data.album[i])viewCat(i);else go(i);return}
 if(v.startsWith('pick')){const i=+v.slice(4);quiet(i,quietOrigin,chooseFor==='scarf'||visitPet,chooseFor==='scarf'?0:heldTime);return}
 const acts={
  grand,keepsake,keep:()=>{const old=data.album[game.stage];data.album[game.stage]={...record(),best:Math.min(old.best||old.turns,game.turn)};claimed=true;save();result()},
  help,back,close,post:postcard,undo,rewards,
  quiet:()=>quiet(mode==='albumItem'?viewed:favorite(),mode,mode==='albumItem'),city:()=>city(['pause','hardWin','result'].includes(mode)?area(game.stage):page),
  continue:continueRun,leave:()=>{leaveHard();close()},
  scarf:()=>{quietOrigin='rewards';chooser('scarf')},
  challengers:()=>mode==='rewards'&&rewardFrom==='trials'?trials(trialChapter,trialFrom):trials(),
  allprizes:()=>trialFrom==='rewards'?rewards(previousRewards):rewards('trials'),
  guest:()=>viewCat(guest(),'rewards'),trial:()=>hardStart(game.stage),
  hard:()=>hardStart(viewed),hardRetry:()=>hardStart(game.stage,true),
  sound:soundMenu,toggleSound:()=>{enable(!data.sound);if(data.sound)Sound.test()},
  voice:previewPurr,checkSound:()=>{enable(true);Sound.test()},
  retry,redo:()=>go(viewed,true),restart:()=>start(game.stage),start:()=>start(target),
  resume:()=>go(parked(chapter)?.stage??(!game.end&&!game.hard&&from(game.stage)===chapter?game.stage:unlocked(chapter))),
  next:()=>{const ch=nextChapter(game.stage);go(game.stage===last(game.stage)?parked(ch)?.stage??unlocked(ch):game.stage+1)}
 };
 acts[v]?.()
});
el('pause').onclick=()=>{unlockSound();menu()};
el('home').onclick=()=>{unlockSound();if(!game.end)city(area(game.stage))};
el('soothe').onclick=()=>{if(!game.end)quiet()};
el('audio').onclick=()=>{if(!game.end)soundMenu()};
el('rewind').onclick=()=>{if(!game.end&&rewind&&!drag)undo()};
el('trials').onclick=()=>{if(!game.end)trials()};
el('help').onclick=()=>{unlockSound();if(!game.end)help()};
Harbour.init(el('sky'));
Sound.init(data.sound,soundStatus,data.mix);
soundscape('basket',.58);
for(const [id,icon] of Object.entries({home:'city',trials:'paw',soothe:'rest',help:'help'})){
 const b=el(id);b.innerHTML=Stitch(icon)+'<span>'+b.textContent+'</span>'
}
el('rewind').innerHTML=Stitch('undo')+'<small>Отмена</small>';
resize(true);resetScene();render();
let resizeJob=0;
function refresh(){cancelAnimationFrame(resizeJob);resizeJob=requestAnimationFrame(()=>{resize();render();if(mode==='city')mountTown(districtInfo(destination()))})}
window.addEventListener('resize',refresh);
document.fonts.ready.then(()=>{logo();render()});
page=area(game.stage);
if(welcome!==null&&!resumeSave||!game.hard&&!game.turn&&residents().length>0&&!game.link&&queueSwap<0)city(page);
requestAnimationFrame(frame);
})();
