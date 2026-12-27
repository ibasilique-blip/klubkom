(()=>{
'use strict';
const {Board,levels,W,B,LINE,STEP,clamp,R}=Kittens;
const {box,circ,cat,line,grad,bow,star,heart,glint,blanket,sticker:txt,draw,button,ink,milk,honey,coats,weave}=Art;
const el=id=>document.getElementById(id);
const field=el('field'),stage=el('stage'),veil=el('veil'),paper=el('paper'),c=field.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='klubkom.1',chapters=Loom.houseEnds.map((_,id)=>id?Loom.guestAt(Loom.houseEnds[id-1].at(-1)+1):0);
const names=['Сонные крыши','Прачечная','Маяк','Сад на крыше','Музыкальный двор','Мельница','Почта','Теплица','Часовая башня','Мастерская','Обсерватория','Праздник огней'];
const districts=['Гавань','Холмы','Центр','Высоты'];
const theme=i=>chapters.reduce((n,ch,j)=>i>=ch?j:n,0),from=i=>chapters[theme(i)],last=i=>(chapters[theme(i)+1]??levels.length)-1;
const chap=i=>names[theme(i)],area=i=>Math.floor(theme(i)/3);
// One address per building, shared by the map, level list and residents.
// A kitten index is stable even if the player is replaying an old level.
const addresses=Streets.houses.map(h=>{
 const ends=Loom.houseEnds[h.loc],last=ends[h.k];
 const first=h.k?ends[h.k-1]+1:h.loc?Loom.houseEnds[h.loc-1].at(-1)+1:1;
 return {...h,first,last,lo:Loom.guestAt(first),hi:Loom.guestAt(last)}
});
const atLevel=n=>addresses.find(h=>n<=h.last);
const lane=loc=>addresses.filter(h=>h.loc===loc);
const neighborhood=h=>names[h.loc]===h.name?districts[h.page]:names[h.loc];
let testing=false,tester=false;
let data={album:{},mix:{music:.56,effects:.75},freeHarbour:false,sound:true,active:null,where:0,parked:{},medals:{},stars:{},snow:{},favorite:-1,homeRun:null,book:0,journeys:{}};
const priorData=Pocket.read(KEY);
if(priorData)Object.assign(data,{freeHarbour:true},priorData);
let persist=Pocket.available;
Loom.migrate(data);
if(!priorData||(!Object.keys(data.album).length&&!Loom.sum(data)))data.guided??=0;
const previousWins=priorData&&priorData.inExtra===undefined?Loom.sum(data)+Loom.extra(data):0;
const previousSide=previousWins&&Loom.extra(data);
const stageNo=g=>g.hard?Loom.meet[g.stage]:Loom.number(g.book,g.stage);
const side=g=>!g.hard&&stageNo(g)>Loom.end;
const hero=g=>g.hard?g.stage:side(g)?Adventures.hero(stageNo(g),testing?null:data):Loom.helpers[stageNo(g)];
const place=g=>g.hard||side(g)?hero(g):Loom.guestAt(stageNo(g));
const journey=b=>data.journeys[b]??={done:{},active:null};
const frontier=()=>Loom.frontier(data);
const chapterStart=i=>from(i)?Loom.meet[from(i)-1]+1:1;
const legacyGate=id=>(id===1||id===2)&&!!data.album[chapters[id]-1]&&Loom.won(data,0,id===1?6:26);
function nextMeeting(n){return Loom.guestAt(n)}
function milestone(n){
 const id=nextMeeting(n);
 return id<0?'Все котята дома':levels[id].name+' · уровень '+Loom.meet[id]
}
function moonRows(){return levels.slice(0,6).map((_,i)=>data.album[i]?.rows.find(r=>r.star)||data.album[i]?.rows[0]||{k:i,x:160,span:150})}
const currentRows=()=>game.level.moon?moonRows():game.rows;
const wordMoves=n=>n%10===1&&n%100!==11?'ход':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'хода':'ходов';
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
let fresh=false,rewind=null,rewound=false,award='',page=0,quietOrigin='',viewOrigin='',chooseFor='';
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
  if(scarf()){if(!data.album[data.favorite])data.favorite=i;a.push('Голубой шарф твой! Выбери, кто его наденет, в «Тихой минутке».')}
  else a.push('До голубого шарфа ещё '+(count(data.snow)===1?'2 разных котёнка':'1 новый котёнок'))
 }
 if(!a.length)a.push('Лапа уже в коллекции. Лучший результат · '+data.medals[i]+' '+wordMoves(data.medals[i]));
 award=a.join('</p><p>');
}
const starKind=l=>['post','wind','rain'].includes(l.rule)?l.rule:'star';
const lightKind=l=>['tune','twins'].includes(l.rule)?l.rule:'lamp';
let game,mode='',drag=null,fx=[],pop=[],clock=0,prev=0,carry=0,lastHit=0,dirty=false,delay=0,claimed=false;
let railView=null,restScene=null;
let queueSwap=-1,strokeGift=false,knotGift=false,aimTime=0,nextBlink=2,blinkTo=0,preview=null,cacheTime=0,fastUntil=0,quality=2;
let hold=null,pendingSave=0,nextKey=null,moveKey=null,lastPaint=0,lastLife=0,hudKey='',tipKey='',markKey='',hot=0;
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
 Sound.prepare(hero(game));if(Sound.prime(keys))primeFor=l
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
const purr=(i=hero(game))=>{if(typeof Sound!=='undefined')Sound.purr(i)};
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
// These reactions describe the last action only. They never enter the save and
// yield to the next touch, to a newly formed pair and to a full basket.
let response=null,trail=null,swapAt=-10,missAt=-10,roomForMoon=false;
function respond(title,sub,duration=1.05){
 response={title,sub,until:clock+duration};
}
function starReply(g){
 const left=Math.max(0,g.level.rows-g.rows.length);
 return left?(left===1?'Остался ':'Осталось ')+left+' '+wordRows(left):g.star!==undefined?'Осталось звёзд · '+(g.level.stars.length-g.stars):'Ряды пледа готовы'
}
function startTrail(x,y,color,prize=false){
 if(!reduced)trail={x,y,color,prize,at:clock}
}
function drawTrail(g){
 const cv=el('rewardTrail');
 if(!trail||clock-trail.at>.55||g.link||g.flying){
  trail=null;if(cv&&!cv.hidden)cv.hidden=true;
  return
 }
 const a=trail;
 if(!a.ctx){
  cv.hidden=false;
  const target=el(a.prize?'charm':'portrait'),r=field.getBoundingClientRect(),b=cv.getBoundingClientRect();
  if(!target||!b.width||!b.height){cv.hidden=true;trail=null;return}
  const end=target.getBoundingClientRect(),scale=400/b.width;
  a.h=b.height*scale;
  a.ctx=prep(cv,400,a.h,Math.min(quality,1.8));
  a.x0=(r.left-b.left+(28+a.x)*r.width/400)*scale;
  a.y0=(r.top-b.top+(16+a.y)*r.height/452)*scale;
  a.x1=(end.left-b.left+end.width*.5)*scale;
  a.y1=(end.top-b.top+end.height*(a.prize?.5:.72))*scale
 }
 const p=clamp((clock-a.at)/.55,0,1),ctx=a.ctx;
 const u=Math.min(1,p*1.43),head=1-(1-u)**2,tail=Math.max(0,(p-.42)/.58)**2;
 const x=k=>a.x0+(a.x1-a.x0)*k+Math.sin(k*Math.PI*2)*Math.min(14,Math.abs(a.y0-a.y1)/8);
 const y=k=>a.y0+(a.y1-a.y0)*k;
 ctx.clearRect(0,0,400,a.h);ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*5);
 if(!a.prize){
  ctx.beginPath();ctx.moveTo(x(tail),y(tail));
  for(let i=1;i<=24;i++){const k=tail+(head-tail)*i/24;ctx.lineTo(x(k),y(k))}
  ctx.strokeStyle='#6336509c';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=a.color;ctx.lineWidth=3.5;ctx.stroke()
 }
 for(let i=3;i>=0;i--){
  const k=head-(head-tail)*i*.13;
  glint(ctx,x(k),y(k),8-i*2,i?a.color:'#ffedbb')
 }
 ctx.restore()
}
function moonChain(g,done){
 const cv=el('moonPath'),shown=!!g.level.moon&&roomForMoon;
 cv.hidden=!shown;stage.classList.toggle('moonLevel',shown);
 if(!shown)return;
 const a=prep(cv,332,46,2);
 box(a,1,1,330,44,21,'#0e3043f2','#5a8089',1.3);
 for(let i=0;i<8;i++){
  const x=26+i*40;
  if(i===done)circ(a,x,23,18,'#865c32',honey,1.5);
  if(i>=done&&i<7)txt(a,'?',x,23,17,i===done?milk:'#acc6cb');
  else{a.save();if(i>=done)a.globalAlpha=.76;cat(a,i,x,23,14.3,{small:true});a.restore()}
 }
}
function evt(type,a){
 Guide.event(game,type,a);
 cacheTime=0;
 if(type!=='hit')dirty=true;
 if(type==='drop'||type==='link'||type==='fly'){response=trail=null;swapAt=missAt=-10}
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
  scatter(a.x,a.y,9,a.rain?4:7);
  if(kind==='star'||kind==='wind'){
   startTrail(a.x,a.y,honey,true);respond('Звезда твоя!',starReply(game))
  }
 }
 if(type==='link'){effect('thread',combo||clock<holdNotes?.16:.265);hold=null;if(drag)drag.cancel=true;aimTime=clock}
 if(type==='fly')effect('jump',.31);
 if(type==='row'){
  cheer=clock;
  if(!a.bonus&&game.star!==undefined&&['star','wind'].includes(starKind(game.level))&&!a.star&&!a.lights){
   missAt=clock;respond('Ряд готов','Задень звезду нитью в прыжке')
  }else if(a.bonus){
   if(game.complete&&game.rows.length===2&&game.rows[0].k!==a.k&&!game.level.stars.length&&!game.level.lamps?.length)respond('Плед готов','Второй ряд за совпадение')
  }else if(!a.star&&!a.lights){
   if(game.rows.length===1&&!game.complete)respond('Первый ряд','Нить вплетается в плед',.83);
   if(game.rows.length<=game.level.rows)startTrail(a.x,108,coats[a.k][5])
  }
  if(!reduced)el('portrait').animate?.([{transform:'scale(1)'},{transform:'scale(1.14) rotate(-6deg)'},{transform:'scale(1)'}],{duration:420});
  if(!a.star&&!a.lights&&!combo&&clock>holdNotes&&clock>prizeUntil)effect('thread',a.bonus?.245:.18,1,.079);
  say(a.bonus?'+1 ряд в подарок':'+1 ряд',a.x,a.bonus?202:108,a.bonus?'#ffbbb0':honey)
 }
 if(type==='end'){
  if(a==='win'){
   combo=0;Sound.purr(hero(game),false,true);Harbour.pulse(10);
   if(game.hard)awardHard(game.stage);
   else{
    const i=hero(game),scores=journey(game.book).done;
    fresh=!scores[game.stage];
    scores[game.stage]=Math.min(scores[game.stage]??Infinity,game.turn);
    if(fresh&&!side(game))newStitch(stageNo(game));
    const old=data.album[i];
    if(!old&&Loom.meet[i]===stageNo(game)){data.album[i]=record();claimed=true}
    else if(old&&Loom.meet[i]===stageNo(game))old.best=Math.min(old.best||old.turns,game.turn);
   }
   scatter(85,250,20,1);scatter(246,230,20,3)
  }else{effect('wool',.205)}
  hold=null;drag=null;save();delay=.31;
 }
}
// Writes are coalesced outside pointer handlers. Page transitions flush immediately.
function snapshot(){
 return {...game.save(),queueSwap,strokeGift,knotGift,order:game.queue,rewound}
}
function capture(){
 if(game.hard){
  data.active=game.end?data.homeRun:{...snapshot(),rewind:null}
 }else{
  data.book=game.book;
  const run=journey(data.book);
  data.inExtra=side(game);
  run[data.inExtra?'side':'active']=game.end?null:{...snapshot(),rewind};
  data.active=null;data.homeRun=null;
  data.where=from(place(game))
 }
}
function save(){
 if(!game)return;
 capture();
 if(!testing)persist=Pocket.write(KEY,data);
 dirty=!persist;pendingSave=0;
 saveStatus()
}
function saveStatus(){
 const bar=el('saveAlert');
 if(!bar)return;
 const changed=bar.hidden!==persist;
 bar.hidden=persist;
 if(!persist)el('saveReason').textContent=game.level.name+' · '+game.left+' '+wordMoves(game.left)+'. '+Pocket.warning;
 if(changed){
  el('saveDetails').open=!persist;
  document.body.classList.toggle('unsaved',!persist);
  if(typeof requestAnimationFrame==='function'&&typeof getComputedStyle==='function')requestAnimationFrame(()=>resize())
 }
}
function resetScene(){
 aimPick=loopFor=null;
 replacedPattern=null;
 response=trail=null;swapAt=missAt=-10;el('rewardTrail').hidden=true;
 Life.reset();Fabric.reset();Lights.reset();combo=0;lastPair=holdNotes=prizeUntil=lightAt=lastSheet=lastHit=lastRelease=lastPreview=-5;
 lastButton.clear();primeLevel();
 document.body.classList.toggle('wash',!!game.level.laundry);
 document.body.classList.toggle('beacon',theme(place(game))===2||theme(place(game))>=10);
 document.body.dataset.area=area(place(game));
 document.body.classList.toggle('challenge',game.hard);
 Harbour.chapter(!!game.level.laundry,theme(place(game))===2||theme(place(game))>=10);
 cheer=-10;swapState='';el('rewind').hidden=game.hard||paws()<3;stage.classList.toggle('hasUndo',!el('rewind').hidden);hudKey=markKey=tipKey='';moveKey=nextKey=null;cacheTime=0;preview=null;hot=0;aimTime=clock;
 drag=hold=null;fx=[];pop=[];delay=0;claimed=fresh=false;fastUntil=clock+.6;
 if(game.sheet&&game.link)game.aimAt(game.aim);
 railView=game.sheet?{...game.sheet}:null;
 mat();
 Guide.begin(game,data,reduced,()=>{dirty=true;fast()});
}
function restore(s,i,hard=false,book=0){
 rewind=s?.rewind||null;rewound=!!s?.rewound;award='';
 queueSwap=-1;strokeGift=knotGift=false;
 try{
  game=s?Board.load(s,evt):new Board(i,evt,hard,book,hard?12:17);
  if(s){
   const q=s.order;
   if(Array.isArray(q)&&q.length>=game.level.moves+2&&q.every(k=>Number.isInteger(k)&&k>=0&&k<=2))game.queue=q.slice();
   queueSwap=s.queueSwap??-1;strokeGift=!!s.strokeGift;knotGift=!!s.knotGift;
  }
 }catch{game=new Board(i,evt,hard,book,hard?12:17);rewind=null;rewound=false}
 const h=levels[hero(game)];
 game.level={...game.level,name:h.name,for:h.for,cat:h.cat,scene:h.scene,story:h.story};
}
const attemptStarted=(s,swap=s?.queueSwap)=>s?.turn>0||swap>=0;
function parkTrial(){
 if(game.hard&&!game.end&&attemptStarted(game,queueSwap)){
  data.trials??={};data.trials[game.stage]={...snapshot(),rewind:null}
 }
}
function hardStart(i,restart=false){
 if(!data.album[i])return;
 if(!game.hard){save();data.homeRun=null}
 else if(!restart&&i===game.stage&&!game.end){close();return}
 else if(!restart)parkTrial();
 const trial=data.trials?.[i];if(trial)delete data.trials[i];
 restore(restart?null:trial,i,true);resetScene();close();save()
}
function leaveHard(){
 if(!game.hard)return;
 parkTrial();
 resumeRoute();resetScene();save()
}
function undo(){
 if(game.hard||rewound||!rewind)return;
 Guide.event(game,'undo');
 const old=rewind;restore(old,game.stage,false,game.book);rewound=true;resetScene();close();save();effect('jump',.28)
}
// Inspect the same return destination for the map and for leaving a trial.
// Only a confirmed transition may consume a parked attempt.
function routeTarget(){
 const run=data.journeys[data.book];
 const paused=(data.inExtra?run?.side:null)||run?.active;
 if(paused)return {book:data.book,stage:paused.stage,saved:paused};
 const [book,stage]=Loom.pair(frontier()),pending=data.journeys[book]?.active;
 if(pending)return {book,stage:pending.stage,saved:pending};
 const key=Object.keys(data.parked).find(k=>!book&&data.parked[k]?.stage===stage);
 return {book,stage,key,saved:key!=null?data.parked[key]:null}
}
function resumeRoute(){
 const {book,stage,saved,key}=routeTarget();
 if(key!=null)delete data.parked[key];
 restore(saved,stage,false,book)
}
if(data.active?.hard)restore(data.active,data.active.stage,true);
else resumeRoute();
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
 Atelier.rim(a,theme(place(game)));Atelier.pocket(prep(el('pocket'),400,84,2.4),theme(place(game)))
}
function resize(initial=false){
 const st=getComputedStyle(document.body),ww=document.body.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight),hh=document.body.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom);
 // A turn of the device only lays out the existing board. Never re-run
 // level setup, award a move or release a pending touch on resize.
 const wide=ww>=540&&hh<=550&&ww>hh*1.32;
 const w=wide?Math.min((hh-6)*400/452,ww-316,444):Math.min(ww,(hh-53)*400/680,562);
 const h=wide?hh:Math.min(hh,765*w/400+52);
 stage.classList.toggle('widePlay',wide);
 stage.style.setProperty('--board',w+'px');
 roomForMoon=wide?hh>325:h>=52+735*w/400;hudKey='';trail=null;
 stage.style.setProperty('--u',w/400+'px');stage.style.width=(wide?Math.min(ww,w+520):w)+'px';stage.style.height=h+'px';
 quality=clamp(devicePixelRatio*w/400,1,2.1);prep(field,400,452,quality);if(!initial)mat();logo();cacheTime=0;
}
function caption(){
 const g=game,l=g.level,hit=preview?.target;
 if(g.complete)return l.moon?['Лунный кот здесь!','Теперь все дома']:['Плед готов','Можно засыпать'];
 if(g.danger>.1&&!g.link&&!g.flying)return ['Освободи место','Собери пару у верхнего края'];
 if(g.flying?.mask&&l.rule==='twins')return ['Нашли друг друга!','Мотыльки остаются вместе'];
 if(g.flying?.mask&&l.rule==='tune')return ['Слышишь звон?','Ещё одна нота в мелодии'];
 if(g.flying?.mask)return ['Огонь на нити','Вплетаем его в плед'];
 if(g.flying)return ['Котята в прыжке','Ход не тратится'];
 if(g.book){const hint=g.bookHint();if(hint)return hint}
 if(l.rule==='rain'&&g.star!==undefined&&!g.link){
  return g.starHit()?['Цветок под котёнком','Отпусти, чтобы полить его']:['Полей цветок','Брось котёнка прямо над ним']
 }
 if(g.link){
  const success=hit&&hit.k===g.current&&!hit.bow;
  if(!g.book&&!g.hard&&g.layout===0&&!g.rows.length)return ['Нить готова','Выбери место для прыжка'];
  if(l.moon)return ['Прыжок по нити','Выбери место. Ход не тратится'];
  if(l.beacon&&g.lightCount<l.lamps.length){
   if(l.rule==='tune')return litPreview?['Бубенчик № '+(g.lightCount+1),'Отпусти, чтобы он зазвенел']:['Бубенчик № '+(g.lightCount+1),'Коснись его красной нитью'];
   if(l.rule==='twins')return litPreview?['Вместе!','Отпусти, чтобы собрать пару']:['Соедини мотыльков','Задень обоих нитью за прыжок'];
   if(l.stars.length&&g.starHit())return [starKind(l)==='post'?'Письмо на нити':'Звезда на нити',litPreview?'Заодно зажжёшь и фонарь':'Фонарь можно зажечь позже'];

   let count=0;for(let mask=litPreview;mask;mask&=mask-1)count++;
   if(count===0&&l.stars.length&&g.star!==undefined&&l.rule!=='rain')return [starKind(l)==='post'?'Письмо или фонарь?':'Звезда или фонарь?','Цели можно собрать по очереди'];
   if(count===0)return ['Зажги фонарь','Коснись его красной нитью'];
   if(!drag&&!g.book&&g.layout===13&&g.aim===W/2)return ['Фонарь на нити','Коснись котёнка над корзиной'];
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
 if(l.moon)return ['Следующий вид','Соедини двух персиковых котят'];
 if(l.beacon&&g.lightCount<l.lamps.length){
  if(!g.book&&g.layout===13&&!g.turn&&g.current===0)return ['Соедини белых котят','Затем зажги фонарь нитью'];
  if(g.rows.length>=l.rows&&l.rule==='tune')return ['Осталась мелодия','Собери пару с бантиками'];
  if(g.rows.length>=l.rows&&l.rule==='twins')return ['Остались мотыльки','Собери пару с бантиками'];
  if(g.rows.length>=l.rows)return ['Плед готов. Нужен свет','Собери пару с бантиками'];
  if(!g.book&&g.layout===14&&!g.turn)return ['Два огонька за прыжок','Задень оба красной нитью']
 }
 if(g.turn===0&&!g.book&&g.stage===0&&g.current===0)return drag&&hit?.k===g.current?['Можно отпускать','Получится рыжий кот с бантиком']:['Найди пару','Опусти над белым котёнком'];
 if(!g.book&&g.layout===7&&g.turn===0&&g.current===0)return ['Соедини белых котят','Прыжок наклонит простыню'];
 if(g.star!==undefined&&l.rule==='post'&&g.rows.length>=l.rows)return ['Осталась почта','Прыжком забери письмо'];
 if(g.star!==undefined&&g.rows.length>=l.rows)return ['Поймай звезду','Прыгни в золотой круг'];
 if(g.turn===0&&!g.book&&g.stage===2)return ['Вплети звезду в плед','Поймай её в прыжке'];
 if(g.turn===0&&!g.book&&g.stage===3)return ['Пуговицы пружинят','Пунктир ведёт до первого удара'];
 if(hit?.k===g.current){
  if(g.list.some(a=>a.bow&&a.k===g.current+1))return ['Пара даст нить','Потом выбери место для прыжка'];
  return ['Будет кот с бантиком','Собери второго для прыжка'];
 }
 if(g.sheet&&preview?.hit?.sheet)return ['Простыня ловит котят','Прыжком можно изменить наклон'];
 return ['Собери пару','Целься в такого же котёнка'];
}
let litPreview=0;
function hud(){
 const g=game,l=g.level,n=l.rows,done=l.moon?Math.max(g.highest,g.flying?.a.k??0)+1:Math.min(n,g.rows.length);
 const mk=g.stage*1000000+(g.stars+g.lightCount)*10000+g.rows.length*100+done+(g.book?'|'+l.rule:'');
 const changed=mk!==hudKey;
 if(changed||!reduced&&clock-faceTime>1/18){
  faceTime=clock;
  if(!faceCanvas)faceCanvas=prep(el('portrait'),92,84,2.25);
  faceCanvas.clearRect(0,0,92,84);
  const pose=Soul.blend(hero(g),'level',clock,{aim:g.aim/(W/2)-1,jump:!!(g.link||g.flying),drag:!!drag,success:clamp(1-(clock-cheer)/1.2,0,1),reduced});
  Atelier.portrait(faceCanvas,l.cat,currentRows(),l.moon?6:n,g.complete,hero(g),pose)
 }
 if(!el('rewind').hidden){
  const disabled=!rewind||rewound||!!g.end;
  if(el('rewind').disabled!==disabled)el('rewind').disabled=disabled
 }
 const swap=g.ready&&!g.link&&g.left>=2&&!g.end&&queueSwap!==g.turn&&g.queue[g.turn]!==g.queue[g.turn+1];
 const jumpOnly=!g.left&&(g.link||g.flying||g.pending);
 const label=jumpOnly?'Прыжок без хода':swap?'Сменить':g.left<=1&&!g.link&&!g.flying?'Пусто':'Следом';
 if(label!==swapState){
  swapState=label;el('next').disabled=!swap;el('next').classList.toggle('jumpOnly',!!jumpOnly);
  el('swapLabel').innerHTML=jumpOnly?Stitch('cat'):label;
  el('next').setAttribute('aria-label',swap?'Сменить котёнка':label)
 }
 if(changed){
  hudKey=mk;
  const title=side(g)?Adventures.title(stageNo(g),testing?null:data):l.moon?'Лунный кот':l.name;
  el('roundTitle').textContent=g.hard?'Сложное испытание':side(g)?'Приключение '+(stageNo(g)-Loom.end):'Уровень '+stageNo(g);
  moonChain(g,done);
  el('goal').textContent=title;el('goal').classList.toggle('long',title.length>15);
  el('friend').setAttribute('aria-label','Погладить · '+l.name);
  el('amount').textContent=l.moon?'Вид '+done+' из '+n:'Ряды '+done+'/'+n;
  el('progress').classList.toggle('isMoon',!!l.moon);
  el('progress').classList.toggle('hasMarks',!!(l.stars.length||l.beacon));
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
 if(response&&(clock>=response.until||g.link||g.flying||g.danger>.1||g.pending))response=null;
 const assist=targetMode?aimControls(g,preview):null;
 if(preview)preview.picked=targetMode&&!!aimPick;
 const settling=!g.left&&!g.link&&!g.flying&&!g.complete&&!g.end&&!g.pending&&g.danger<.1;
 if(!response&&!settling&&!g.ready&&!g.flying&&!g.complete&&g.danger<.1){
  if(g.pending&&tipKey!=='joining'){
   tipKey='joining';el('lead').textContent='Нить готова';el('sub').textContent='Выбери место для прыжка';
  }
  return
 }
 const [title,sub,spoken]=response?[response.title,response.sub]:assist?assist:loopFor&&loopFor===g.link?['Петля готова','Прыжок даст ещё один ряд']:settling?['Последний бросок','Дадим котятам докатиться']:Guide.caption(g,preview,!!drag)||caption(),tip=title+sub+(spoken||'');
 if(tip!==tipKey){
  tipKey=tip;el('lead').textContent=title;el('lead').classList.toggle('good',!!g.link);el('sub').textContent=sub;
  el('spoken').textContent=spoken||l.name+'. '+done+' из '+n+(l.beacon?'. Зажжено фонарей '+g.lightCount+' из '+l.lamps.length:'')+'. Осталось ходов '+g.left+'. '+title+'. '+sub;
 }
}
// On lamp boards the thread must show the scored curve even on the first
// frame of a tilt. The fabric hem and the actual flight still animate.
function aimRail(g,dt){
 if(g.link&&g.level.lamps){railView=g.sheetAt();return railView}
 const s=railView||{...g.sheet},tilt=g.flying?g.flying.dir:g.link?g.sheetAt().tilt:g.sheet.tilt;
 s.tilt=reduced?tilt:s.tilt+(tilt-s.tilt)*(1-Math.exp(-dt*27));
 if(Math.abs(s.tilt-tilt)<.003)s.tilt=tilt;
 s.m=s.tilt*.32;s.len=Math.hypot(s.m,1);
 const half=(s.x2-s.x1)*.5*s.m;
 s.y1=g.level.rail[2]-half;s.y2=g.level.rail[2]+half;
 return s
}
function railY(g,a){
 return g.link||g.flying?g.projectCat(a,railView).y:a.y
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
 if(good&&Guide.firstAim(g)){
  glint(c,hit.x+hit.r*.74,hit.y-hit.r*.75,6.4,'#ffe895')
 }else if(good){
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
 if(g.star!==undefined&&!g.link&&t-missAt<.76){
  const u=(t-missAt)/.76,y=g.level.lamps?.length?90:132;
  c.save();c.globalAlpha=reduced?.88:Math.sin(u*Math.PI);
  circ(c,g.star,y,reduced?19:17+u*9,null,'#ffe5a4',2.2);
  glint(c,g.star+15,y-16,6,honey);c.restore()
 }
 if(link)thread(g.projectCat(link[0],railView),g.projectCat(link[1],railView),x,64,t);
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
   if(t-swapAt<.54){
    const u=(t-swapAt)/.54;
    c.save();c.globalAlpha=reduced?.86:Math.sin(u*Math.PI);
    circ(c,x,42,r*1.28,'#ffd7784d','#ffeaa7',2);
    glint(c,x+r,42-r*.95,7.8,honey);glint(c,x-r,42+r*.64,5,milk);c.restore()
   }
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
 c.globalAlpha=1;
 if(preview?.picked){
  const a=preview.target;
  if(Number.isInteger(a?.k))circ(c,a.x,railY(g,a),a.r+3.8,null,'#ffed99',2.8);
  else circ(c,preview.landX,preview.landY,10,null,'#ffed99',2.8)
 }else if(!response)Guide.draw(c,g,t,!!drag);
 c.restore();drawTrail(g)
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
  if(delay>0){delay-=dt;if(delay<=0)arrive()}
  for(let i=fx.length-1;i>=0;i--){
   const p=fx[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;
   if(p.age>p.life)fx.splice(i,1)
  }
  for(let i=pop.length-1;i>=0;i--){if((pop[i].age+=dt)>.9)pop.splice(i,1)}
  if(drag?.kitten&&!drag.cancel&&!drag.bends&&!drag.tickled&&clock-drag.started>.69){
   drag.tickled=true;Life.trigger(drag.kitten,'tickle')
  }
  if(clock>nextBlink){blinkTo=clock+.12;nextBlink=clock+2+Math.random()*5}
  if(dirty&&persist&&!pendingSave)pendingSave=clock+.19;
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
// Optional two-step controls. Only the existing Board.action commits a turn.
// A draft aim belongs to one board, one turn and one predicted first contact.
let targetMode=false,aimPick=null,loopFor=null;
function hitKey(g,p){
 const a=p.target;
 return [g.turn,g.current,a?.id??(a?.pin?'pin':p.hit?.sheet?'rail':'floor'),a?.k,!!a?.bow,
   g.starHit(p.x),g.lampHits(p.x),g.gateAt(p.x)].join(':')
}
function selected(g,p){
 return !!(aimPick&&p&&aimPick.board===g&&aimPick.link===g.link&&g.ready&&
  aimPick.x===g.aim&&g.aim===p.x&&aimPick.key===hitKey(g,p))
}
function chooseAim(x){
 if(!targetMode||drag||mode||!game.ready)return;
 x=game.aimAt(x);
 aimPick={board:game,x,link:game.link,key:hitKey(game,{...game.guide(x),x})};
 response=null;hold=null;tipKey='';fast()
}
// One candidate per accessible first contact and score mask. Include the
// center of each kitten, the star and open lanes around obstacles.
function aimChoices(){
 const g=game;
 const xs=[...g.list.map(a=>a.x),g.star,W/2,g.safeX,W-g.safeX].filter(Number.isFinite);
 for(let x=g.safeX+8;x<W-g.safeX;x+=12)xs.push(x);
 const choices=new Map();
 for(let x of new Set(xs)){
  x=clamp(x,g.safeX,W-g.safeX);
  const p=g.guide(x),a=p.target;
  const key=hitKey(g,{...p,x})+(a?.id?'':':'+Math.floor(x*3/W));
  const distance=Math.abs(x-(g.starHit(x)?g.star:a?.x??W/2));
  if(!choices.has(key)||choices.get(key).d>distance)choices.set(key,{x,d:distance,target:a})
 }
 return [...choices.values()]
}
function touchAim(d,end){
 const tapped=Math.hypot(end.x-d.startX,end.y-d.y)<9?nearKit(end):null;
 if(!tapped||game.link?.includes(tapped))return chooseAim(end.x);
 if(game.guide(clamp(end.x,game.safeX,W-game.safeX)).target===tapped)return chooseAim(end.x);
 const route=aimChoices().filter(o=>o.target===tapped).sort((a,b)=>a.d-b.d)[0];
 if(route)return chooseAim(route.x);
 game.aimAt(d.original);
 respond('Путь закрыт','Выбери другую цель')
}
function cycleAim(dir){
 if(!targetMode||drag||mode||!game.ready)return;
 const g=game,ordered=aimChoices().sort((a,b)=>dir*(a.x-b.x));
 const pick=aimPick?ordered.find(o=>dir*(o.x-g.aim)>.45):null;
 chooseAim((pick||ordered[0]).x)
}
function confirmAim(){
 if(!targetMode||mode||drag||!game.ready||!aimPick)return;
 const p=game.guide();p.x=game.aim;
 if(!selected(game,p)){
  aimPick=null;respond('Цель сместилась','Выбери её ещё раз');return
 }
 unlockSound();act(game.aim)
}
function setAim(on){
 if(drag||game.end)return;
 targetMode=on;aimPick=hold=response=null;
 stage.classList.toggle('targetMode',on);
 field.setAttribute('aria-label',on?'Корзинка. Коснись поля или выбери цель стрелками. Затем подтверди.':'Корзинка с котятами. Веди пальцем и отпусти. Стрелки или пробел для игры на клавиатуре.');
 tipKey='';fast();
 if(mode==='help')close()
}
function aimControls(g,p){
 const ready=g.ready,picked=selected(g,p);
 if(!drag&&!picked)aimPick=null;
 const fire=el('aimFire');
 fire.disabled=!picked||!!drag;
 el('aimLeft').disabled=el('aimRight').disabled=!ready||!!drag;
 const price=g.link?'Прыжок · 0 ходов':'Бросить · 1 ход';
 if(fire.textContent!==price)fire.textContent=price;
 if(!ready)return null;
 const current=Kittens.kind[g.current];
 const gift=loopFor&&loopFor===g.link;
 if(!picked)return ['Выбери цель',gift?'Петля даст ещё ряд':'На поле или стрелками',current+'. Выбери цель. '+price];
 const a=p.target,cat=Number.isInteger(a?.k),same=cat&&a.k===g.current;
 const subject=cat?Kittens.kind[a.k]+(a.bow?' с бантом':''):a?.pin?'Пуговица':p.hit?.sheet?'Простыня':'Свободное место';
 const aim=subject[0].toUpperCase()+subject.slice(1);
 const match=same?(g.link&&a.bow?'Одинаковые банты':'Совпадение'):cat?'Другой цвет':'';
 const mark=g.starHit()?({rain:'Цветок',post:'Письмо'}[g.level.rule]||'Звезда'):g.lampHits()?'Свет':'';
 const detail=[match,mark,gift?'Петля':''].filter(Boolean).join(' · ')||'Подтверди выбор';
 const lane=g.aim<W/3?'Слева':g.aim>2*W/3?'Справа':'В центре';
 return [aim,detail,'Сверху '+current+'. '+lane+'. '+aim+'. '+detail+'. '+price]
}
function canPetGift(){
 return !strokeGift&&!game.gift&&game.ready&&!game.link&&game.turn>0&&game.left>0
}
function canLoopGift(){
 return game.link&&game.ready&&!game.level.moon&&!knotGift&&!game.complete
}
function petGift(a){
 if(!canPetGift()||!a)return;
 game.gift=1;strokeGift=true;dirty=true;
 respond('Ещё один ход!',targetMode?'Теперь выбери цель':'Коснись снова для броска');
 say('+1 ход',a.x,a.y-a.r-12,honey);effect('bell',.42,1)
}
function bonusHelp(){
 const pet=canPetGift(),loop=canLoopGift(),armed=loop&&loopFor===game.link;
 return '<details class="moreRules bonusHelp"><summary>Приёмы · '+(game.level.moon?'ещё один ход':'два бонуса')+'</summary>'+
 '<p>После первого броска, пока есть ходы и нет нити, погладь котёнка трижды из стороны в сторону. Это вернёт один ход.</p>'+
 (pet?action('petGift',Stitch('paw')+'Погладить · +1 ход','minor'):strokeGift?'<p>Дополнительный ход уже получен.</p>':'')+
 (game.level.moon?'':'<p>Когда есть нить, проведи от верхнего котёнка вниз и вернись наверх. Петля даст ещё один ряд при прыжке.</p>'+
  (loop?action('loopGift',armed?'Убрать петлю':'Добавить петлю · +1 ряд','minor'):knotGift?'<p>Петля уже использована.</p>':''))+
 '<p>Каждый бонус доступен раз за партию. Можно выбрать кнопку вместо жеста.</p></details>'+
 '<details class="moreRules bonusHelp"><summary>Прицел · '+(targetMode?'по целям':'свободный')+'</summary>'+
 '<p>В свободном режиме отпусти палец для броска. В режиме «По целям» коснись поля или выбери цель стрелками. Затем подтверди бросок или прыжок. Выбор не тратит ход.</p>'+
 '<p>Подтверждение действует до перезагрузки игры.</p>'+
 action('targetMode',targetMode?'Вернуть свободный бросок':'Включить прицел по целям','minor')+'</details>'
}
function act(x,gestureLoop=false){
 const loop=(gestureLoop||loopFor&&loopFor===game.link)&&canLoopGift();
 const before=!game.hard&&!rewound&&!game.link&&game.ready&&paws()>=3?JSON.parse(JSON.stringify(snapshot())):null;
 if(game.action(x)){
  if(loop&&game.flying){knotGift=true;game.flying.extra=true}
  aimPick=loopFor=null;
  if(before)rewind=before;fast();dirty=true;return true
 }
 return false
}
function nearKit(p){
 return game.list.find(a=>Math.abs(a.vy)<32&&Math.hypot(a.x-p.x,a.y-p.y)<a.r*.94)
}
function trace(d,p){
 const a=d.kitten;
 if(!a||game.link||d.cancel||d.touched||!game.list.includes(a))return;
 if(Math.abs(p.y-a.y)>a.r||Math.abs(p.x-a.x)>a.r*1.44){d.kitten=null;return}
 const dx=p.x-d.anchor;
 if(Math.abs(dx)>Math.max(9,a.r*.42)){
  if(d.dir!==Math.sign(dx)){d.dir=Math.sign(dx);d.bends++}
  d.anchor=p.x;
  if(d.bends===2){
   // A visible pet reply commits this contact to stroking. A third
   // stroke can still earn a gift, but releasing can never drop a kitten.
   d.petting=true;game.aimAt(d.original);Life.trigger(a,'pet');
   respond('Мур-р-р…','Чтобы бросить, коснись снова')
  }
  if(d.bends>=3){
   d.touched=true;Life.trigger(a,'love');purr();scatter(a.x,a.y,7,a.k);game.aimAt(d.original);
   petGift(a)
  }
 }
}
field.addEventListener('pointerdown',e=>{
 if(pause()||drag||!e.isPrimary||e.button!==0||game.end||game.after||targetMode&&!game.ready)return;
 unlockSound();const p=pos(e);if(p.y< -8||p.y>B+20)return;
 const a=game.ready&&!game.link?nearKit(p):null;
 drag={rect:field.getBoundingClientRect(),id:e.pointerId,x:p.x,startX:p.x,y:p.y,dir:0,bends:0,anchor:p.x,kitten:a,original:game.aim,link:game.link,started:clock};
 field.setPointerCapture(e.pointerId);aimPick=hold=response=null;fast();
 if(game.ready)game.aimAt(p.x)
});
field.addEventListener('pointermove',e=>{
 if(!drag||pause()||game.end||drag.id!==e.pointerId||drag.cancel)return;
 const p=pos(e);
 drag.x=p.x;trace(drag,p);
 if(game.link&&drag.y<106&&p.y>280)drag.pulled=true;
 if(drag.pulled&&p.y<130&&!drag.loop){drag.loop=true;Life.trigger(game.link?.[0],'love')}
 if(game.ready&&!drag.petting)game.aimAt(p.x)
});
field.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,end=pos(e),x=end.x;drag=null;
 if(pause()||d.cancel||d.link!==game.link||game.end)return;
 if(d.petting){if(!response)respond('Мур-р-р…','Чтобы бросить, коснись снова');return}

 if(targetMode){
  if(d.loop&&canLoopGift())loopFor=game.link;
  if(game.ready)touchAim(d,end);
  return
 }
 if(!act(x,d.loop)){
  if(!game.pending&&!game.after&&game.left&&game.block<=.14&&!game.flying)hold={link:game.link,x,until:clock+.15}
 }
});
field.addEventListener('pointercancel',()=>{
 if(targetMode&&drag&&game.ready&&drag.link===game.link)game.aimAt(drag.original);
 aimPick=drag=hold=null
});
field.addEventListener('contextmenu',e=>e.preventDefault());
el('next').onclick=()=>{
 if(!game.ready||game.link||game.left<2||drag||mode||queueSwap===game.turn)return;
 unlockSound();let q=game.queue,j=game.turn;
 if(q[j]===q[j+1]){Life.trigger(game.list[game.list.length-1],'surprise');ping();return}
 [q[j],q[j+1]]=[q[j+1],q[j]];aimPick=null;queueSwap=j;Guide.event(game,'swap');
 game.aimAt(game.aim);aimTime=clock;fast();dirty=true;hudKey='';effect('jump',.27);
 swapAt=clock;respond('Теперь '+Kittens.kind[game.current],'Целься в такого же котёнка',.92)
};
el('aimExit').onclick=()=>setAim(false);
el('aimLeft').onclick=()=>cycleAim(-1);
el('aimRight').onclick=()=>cycleAim(1);
el('aimFire').onclick=confirmAim;
el('friend').onclick=()=>{
 if(game.end||mode||drag)return;
 unlockSound();cheer=clock;purr();Harbour.pulse(10);
 if(!reduced)el('portrait').animate?.([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(5deg)'},{transform:'translateY(0)'}],{duration:420});
 for(let a of game.list){if(a.k===game.level.cat)Life.trigger(a,'love')}
};
document.addEventListener('keydown',e=>{
 if(mode&&e.key==='Tab'){
  const controls=[...paper.querySelectorAll('button:not(:disabled),input,select,summary,a[href],[tabindex="0"]'),
   ...el('saveAlert').querySelectorAll('summary,button')].filter(n=>n.getClientRects().length);
  if(!controls.length)return;
  const i=controls.indexOf(document.activeElement);
  if(i<0||!e.shiftKey&&i===controls.length-1||e.shiftKey&&i===0){
   e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus()
  }
  return
 }
 if(e.target.closest?.('#saveAlert'))return;
 if(e.key==='Escape'){if(!mode&&!game.end)menu();else if(mode)back();return}
 if(pause()||e.target.tagName==='BUTTON'||game.end)return;
 if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)){
  e.preventDefault();unlockSound();fast();
  if(targetMode){
   if(e.key.startsWith('Arrow'))cycleAim(e.key==='ArrowLeft'?-1:1);
   else if(!e.repeat)confirmAim();
   return
  }
  if(e.key.startsWith('Arrow'))game.aimAt(game.aim+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?2:10));
  else if(!e.repeat)act(game.aim)
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();aimPick=drag=hold=null;}
 else{prev=0;fast();render()}
});
window.addEventListener('pagehide',save);
const action=(id,label,cls='')=>'<button class="action '+cls+'" data-do="'+id+'">'+label+'</button>';
const flat=(id,label)=>'<button class="flat" data-do="'+id+'">'+label+'</button>';
const header=(small,big)=>'<div class="heading"><h1 id="modalTitle">'+big+'</h1>'+(small?'<div class="eyebrow">'+small+'</div>':'')+'</div>';
function show(m,html,nox=false){
 stopFilm();veil.classList.toggle('projector',m==='film');
 if(!mode)savedFocus=document.activeElement;
 if(mode==='result'||mode==='hardWin')Encore.stop();
 if(mode==='post'||mode==='keepsake')Postcards.dispose();
 if(mode==='city'){clearTimeout(mapTimer);Town.stop()}
 if(mode==='quiet')Quiet.stop();
 if(mode==='sound')Sound.stopPreview();
 if(m==='story'||m==='storyText'||m==='world')soundscape('rest',.49);
 else if(m==='city'||m==='house')soundscape(page,.83);
 else if(m==='quiet'||m==='chooser')soundscape('rest',.42);
 else if(m==='pause')soundscape('basket',.39);
 else if(m==='sound')soundscape(null,.39);
 else if(m==='result'||m==='hardWin')soundscape('basket',.49);
 else if(m==='albumItem')soundscape(area(viewed),.63);
 else if(mode==='quiet'||mode==='chooser'||mode==='sound')soundscape(page,.62);
 aimPick=drag=hold=null;combo=0;mode=m;restScene=null;paper.dataset.mode=m;
 paper.classList.remove('watching');veil.classList.toggle('landscape',m==='city');
 const scenic=['film','world','story','storyText','rankGuide','adventures','volume','shelf','city','quiet','trials','rewards','chooser','hardWin','house','albumItem','result','post','confirm','keepsake'].includes(m);
 document.body.classList.toggle('scenic',scenic);
 Harbour.reduce(!scenic||m==='film'||m==='quiet'||m==='city'||reduced);
 paper.innerHTML=(nox?'':'<button class="close" aria-label="Назад" data-do="back">'+Stitch('back')+'</button>')+html;
 stage.inert=true;veil.hidden=false;paper.classList.remove('open');void paper.offsetWidth;paper.classList.add('open');paper.scrollTop=0;
 paper.focus({preventScroll:true})
}
function close(){
 if(!data.started&&!testing&&!game.hard&&stageNo(game)===1&&!game.turn){
  data.started=true;save()
 }
 stopFilm();veil.classList.remove('projector');
 if(mode==='result'||mode==='hardWin')Encore.stop();
 if(mode==='post'||mode==='keepsake')Postcards.dispose();
 if(mode==='city'){clearTimeout(mapTimer);Town.stop()}
 if(mode==='quiet')Quiet.stop();
 if(mode==='sound')Sound.stopPreview();
 soundscape('basket',.58);restScene=null;document.body.classList.remove('scenic');mode='';veil.hidden=true;stage.inert=false;paper.innerHTML='';if(savedFocus?.isConnected)savedFocus.focus?.({preventScroll:true});savedFocus=null;prev=0;carry=0;fast();Harbour.reduce(reduced);render()
}
let replacedPattern=null;
let viewed=0,postOrigin='',confirmOrigin='',target=0,fromMenu=false;
let previousRewards='',trialFrom='',trialChapter=0,rewardFrom='',soundFrom='',quietCat=0,visitPet=false,heldTime=0;
function back(){
 if(mode==='film'){finishFilm?.(true);return}
 if(mode==='studio'){menu();return}
 if(mode==='storyText'||mode==='world'){story(mode);return}
 if(mode==='story'){
  if(storyFrom==='pause')menu();
  else if(storyFrom==='shelf')shelf('shelf');
  else if(storyFrom==='house')house();
  else if(storyFrom==='result')result();
  else city();
  return
 }
 if(mode==='pocket'){menu();return}
 if(mode==='patterns'||mode==='souvenirs'){result();return}
 if((mode==='post'||mode==='keepsake')&&postOrigin==='souvenirs'){souvenirs();return}
 if(mode==='house'){city();return}
 if(mode==='adventures'){if(extraPage===-1&&seasonFrom)extra(seasonFrom);else if(extraPage)extra(0);else if(extraFrom==='city')city();else if(extraFrom==='albumItem')viewCat(viewed,viewOrigin);else if(extraFrom==='result')result();else if(extraFrom==='pause')menu();else if(extraFrom==='rewards')rewards(rewardFrom);else shelf('shelf');return}
 if(mode==='replaceRun'){if(confirmOrigin==='adventures')extra(extraPage);else if(confirmOrigin==='shelf')shelf('shelf');else if(confirmOrigin==='result')result();else if(confirmOrigin==='house')house();else if(confirmOrigin==='volume')volume(bookPage);else if(confirmOrigin==='pause')menu();else if(confirmOrigin==='albumItem')viewCat(viewed,viewOrigin);else city();return}
 if(mode==='volume'){shelf('volume');return}
 if(mode==='rankGuide'){
  if(rankOrigin==='house')house();else if(rankOrigin==='volume')volume(bookPage);
  else if(rankOrigin==='rewards')rewards(rewardFrom);else if(rankOrigin==='albumItem')viewCat(viewed,viewOrigin);else shelf('rankGuide');return
 }
 if(mode==='shelf'){
  if(shelfOrigin==='pause'&&!game.end)menu();else if(shelfOrigin==='house')house();
  else if(shelfOrigin==='rewards')rewards(rewardFrom);else if(game.end&&shelfOrigin==='result')result();else city();return
 }
 if(mode==='keepsake'&&postOrigin==='shelf'){shelf('shelf');return}
 if(mode==='sound'){if(soundFrom==='pause')menu();else if(soundFrom==='city')city();else close();return}
 if(mode==='trials'){
  if(trialFrom==='rewards')rewards(previousRewards);
  else if(trialFrom==='house')house();
  else if(trialFrom==='city')city();
  else if(trialFrom==='pause')menu();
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
 if(mode==='rewards'){city();return}
 if(mode==='chooser'){if(chooseFor==='scarf')rewards(rewardFrom);else quiet(quietCat,quietOrigin,visitPet,heldTime);return}
 if(mode==='quiet'){
  if(quietOrigin==='result'||quietOrigin==='hardWin'){result();return}
  if(quietOrigin==='albumItem')viewCat(viewed,viewOrigin);
  else if(quietOrigin==='rewards')rewards(rewardFrom);
  else if(quietOrigin==='pause')menu();
  else if(quietOrigin==='city'||game.end)city();
  else close();
  return
 }
 if(mode==='keepsake'){if(postOrigin==='house')house();else if(postOrigin==='result'||postOrigin==='hardWin')result();else if(postOrigin==='rewards')rewards(rewardFrom);else city();return}
 if(mode==='post'){if(postOrigin==='result')result();else viewCat(viewed,viewOrigin);return}
 if(mode==='albumItem'){
  if(viewOrigin==='result'){result();return}
  if(viewOrigin==='rewards')rewards(rewardFrom);
  else if(viewOrigin==='house')house();else city();
  return
 }
 if(mode==='help'&&fromMenu){menu();return}
 if(mode==='confirm'){
  if(confirmOrigin==='albumItem')viewCat(viewed,viewOrigin);
  else if(confirmOrigin==='pause')menu();else if(confirmOrigin==='house')house();else city();
  return
 }
 if(mode!=='result'&&mode!=='hardWin')close()
}
const undoButton=()=>rewind&&!rewound&&!game.hard?action('undo','Отменить бросок · 1 раз','minor'):'';
// Read the board once for pause, the rules and the loss recap.
function goalList(g){
 const l=g.level;
 if(l.moon)return [['Виды',Math.min(8,Math.max(g.highest,g.flying?.a.k??0)+1),8]];
 const goals=[['Ряды',Math.min(l.rows,g.rows.length),l.rows]];
 if(l.stars.length)goals.push([({rain:'Цветы',post:'Письма'})[l.rule]||'Звёзды',g.stars,l.stars.length]);
 if(l.beacon)goals.push([({tune:'Звонки',twins:'Мотыльки'})[l.rule]||'Фонари',g.lightCount,l.lamps.length]);
 return goals
}
function goalChips(g){
 return '<div class="goalChips">'+goalList(g).map(([label,n,max])=>
  '<span'+(n>=max?' class="done"':'')+'>'+label+' <b>'+n+'/'+max+'</b></span>').join('')+'</div>'
}
function menu(){
 if(game.end)return;
 const n=stageNo(game),l=game.level,sideRun=side(game),attempt=game.hard?'Сложный уровень':sideRun?Adventures.title(n,testing?null:data):houseName(n)+' · Уровень '+n;
 const pauseHint=l.moon?'Два одинаковых котёнка дают следующий вид. Дойди до восьмого.':
  sideRun&&l.rail&&!game.turn?'Прыжок наклонит простыню.'+(l.stars.length?' Поймай звезду в прыжке.':''):'';
 const warning=persist?'':'<p class="savePause" role="alert">Эта партия не сохранена. '+Pocket.warning+'</p>';
 show('pause','<canvas id="pauseLogo" class="pauseMark" role="img" aria-label="Клубком"></canvas>'+header(attempt,'Пауза')+
  '<div class="pauseScene"><canvas id="pauseHero" aria-hidden="true"></canvas><div><b>'+l.name+'</b> · '+game.left+' '+wordMoves(game.left)+goalChips(game)+'</div></div>'+
  (pauseHint?'<p class="pauseHint">'+pauseHint+'</p>':'')+warning+
  action('close','Продолжить')+undoButton()+
  '<div class="actions">'+action('sound',Stitch(data.sound?'ear':'mute')+'Звук','minor')+action('help',Stitch('help')+'Правила','minor')+'</div>'+
  '<div class="pauseLinks">'+flat('city',Stitch('city')+'В город')+flat('quiet',Stitch('rest')+'Отдых')+
  (game.hard?flat('leave','К обычной игре'):sideRun?flat('extra'+n,'К приключениям')+flat('advance','К сюжету'):(residents().length?flat('challengers',Stitch('paw')+'Сложные'):''))
  +(testing?flat('shelf','Все уровни'):flat('pocket',Stitch('ribbon')+'Мой прогресс'))+'</div>'+
  flat('retry','Начать уровень заново')+
  '<p id="offlineStatus" role="status"></p>'+studioControl());
 if(typeof Atelier!=='undefined'){
  Atelier.word(prep(el('pauseLogo'),243,62,2));
  Atelier.portrait(prep(el('pauseHero'),92,84),l.cat,currentRows(),l.moon?6:l.rows,game.complete,hero(game),{})
 }
 globalThis.showOfflineStatus?.();
 let taps=0,last=0;
 el('modalTitle').onclick=()=>{
  if(testing||tester)return;
  const now=performance.now();if(now-last>1200)taps=0;
  last=now;if(++taps===5)askTester()
 }
}
// Story progress is derived from the campaign. The bitmap marks first view,
// never awards a rescue and is the only film state that travels in a save.
const beatFor=n=>Cinema.levels.indexOf(n);
const unlockedFilm=id=>id===0||testing||legacyGate(id)||!!(data.cinema&(1<<id))||Loom.has(data,Cinema.levels[id]);
let storyFrom='pause',storyScroll=0,part=0,finishFilm=null,filmAfter=null;
function stopFilm(){
 if(mode!=='film')return;
 Sound.sea(false);Cinema.clear();finishFilm=null;filmAfter=null
}
function film(id,after,cover=false){
 if(!Number.isInteger(id)||id<0||id>13||!unlockedFilm(id))return;
 show('film',Cinema.html(id,cover),true);
 let completed=false;
 const done=skip=>{
  if(completed||mode!=='film'||finishFilm!==done)return;
  completed=true;data.cinema=(data.cinema||0)|(1<<id);
  if(id===12&&skip)data.cinema|=1<<13;
  save();
  if(id===12&&!skip)film(13,after);
  else after()
 };
 finishFilm=done;filmAfter=after;
 restScene=Cinema.mount(paper,id,cover,reduced,done)
}
function arrive(){
 const id=beatFor(stageNo(game));
 if(game.end==='win'&&!game.hard&&fresh&&id>0&&!(data.cinema&(1<<id)))film(id,result);
 else result()
}
function story(origin=mode){
 if(origin!=='film'&&origin!=='story'&&origin!=='storyText'&&origin!=='world'){
  storyFrom=origin;storyScroll=0
 }
 let items='';
 const count=unlockedFilm(13)?14:13;
 for(let id=0;id<count;id++){
  const available=unlockedFilm(id),pos=Cinema.levels[id],len=Math.ceil(Cinema.lengths[id]+(id===12?Cinema.lengths[13]:0));
  const label=!id?'Пролог':id===12?'Финал':id===13?'Эпилог':names[id-1];
  const tag=available?label+' · '+len+' с':'После уровня '+pos;
  const unseen=available&&!(data.cinema&(1<<id)),title=available?Cinema.names[id]:label;
  const cover=available&&typeof FilmIndex!=='undefined'&&FilmIndex[id]?
   '<img alt="" loading="lazy" decoding="async" src="films/'+String(id).padStart(2,'0')+'.webp?v='+FilmIndex[id].version+'">':'';
  const play='<button class="storyWatch'+(available&&id&&id<13?' withText':'')+'" data-do="watch'+id+'" '+(available?'aria-label="Смотреть · '+title+' · '+len+' с'+(unseen?' · Новый мультфильм':'')+'"':'disabled')+'>'+
   '<span class="storyArt"><canvas id="filmIcon'+id+'" aria-hidden="true"></canvas>'+cover+
   (available?Stitch('play'):'<i class="sewnLock" aria-hidden="true"></i>')+(unseen?Stitch('star'):'')+'</span>'+
   '<span class="storyTitle"><small>'+tag+'</small><b>'+title+'</b>'+(!id||id===13?'<span>Смотреть</span>':'')+'</span></button>';
  items+='<div class="storyRow">'+play+(available&&id&&id<13?'<button data-do="text'+id+'" class="storyRead" aria-label="Читать главу «'+label+'»">'+Stitch('book')+'Читать</button>':'')+'</div>'
 }
 show('story',header('История города','Место с краешку')+
 '<button class="nightNote" data-do="world"><span>'+Stitch('star')+' Ночь открытых окон</span>'+Stitch('arrow')+'</button>'+
 '<div class="storyList">'+items+'</div>');
 for(let id=0;id<count;id++){
  const icon=el('filmIcon'+id),a=prep(icon,92,92,2);
  const img=icon.nextElementSibling;
  if(img?.tagName==='IMG'){
   const showImage=()=>img.classList.add('loaded');
   if(img.complete&&img.naturalWidth)showImage();else img.onload=showImage
  }
  const i=id===13?99:id?last(chapters[id-1]):0,ok=unlockedFilm(id);
  box(a,0,0,92,92,13,ok?'#294b61':'#ecd7b5');
  a.setLineDash([2,3]);box(a,5,5,82,82,10,null,ok?'#f4cc89':'#b99469',1.25);a.setLineDash([]);
  if(ok)cat(a,levels[i].cat,45,48,30,{id:i,tilt:Math.sin(i)*.13,small:true,face:id%3?'open':'smile'})
 }
 paper.scrollTop=storyScroll
}
function readWorld(){
 if(mode==='story')storyScroll=paper.scrollTop;
 show('world',header('Город у моря','Ночь открытых окон')+'<div class="lorePage">'+Tales.world.map((e,i)=>'<h2>'+Stitch(['star','cat','album','ribbon'][i])+e.title+'</h2><p>'+e.text+'</p>').join('')+'</div>'+action('watch0',Stitch('play')+'Смотреть пролог')+flat('back','К главам'))
}
function readPart(id){
 if(!Number.isInteger(id)||id<1||id>12||!unlockedFilm(id))return;
 if(mode==='story')storyScroll=paper.scrollTop;
 part=id;
 const lo=chapters[id-1],hi=last(lo),e=Tales.exits[id-1];
 let html=header('Глава '+id+' · '+districts[Math.floor((id-1)/3)],names[id-1])+'<div class="lorePage">';
 for(let i=lo;i<=hi;i++)html+='<div class="loreLine"><canvas id="taleFace'+i+'" aria-hidden="true"></canvas><p><b>Уровень '+Loom.meet[i]+'</b>'+Tales.beats[i]+'</p></div>';
 show('storyText',html+'<h2>'+Cinema.names[id]+'</h2><p>'+e.exit+'</p><p>'+e.detail+'</p>'+(id===12?'<p>Клубочек пришивает сотую звезду. Плюша и Персик подвигаются, и по площади пробегает маленькая волна. С краю видна подушка с двумя узелками. «Тебе тут оставили место».</p>':'')+'</div>'+action('watch'+id,Stitch('play')+'Смотреть сцену')+flat('back','К главам'));
 for(let i=lo;i<=hi;i++)cat(prep(el('taleFace'+i),60,60,2),levels[i].cat,29,30,24,{id:i,small:true})
}
function previewFilm(id){
 const source=mode;
 if(source==='story')storyScroll=paper.scrollTop;
 film(id,()=>source==='storyText'?readPart(part):source==='world'?readWorld():story('film'))
}
function openPocket(ask=false){
 if(testing)return;
 save();show('pocket',Pocket.html());Pocket.mount(paper,KEY,data,ask)
}
// Only a verifier ships with Pages. The local test session runs on a
// throwaway copy, outside both the production key and exported backups.
const permitKey='klubkom.preview-session';
async function digest(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
const permitted=async proof=>typeof proof==='string'&&proof.length===64&&await digest(proof)==='d89c4f72282e91ade39622b79563f89c08b7659a404e69d3bd4b85836491b441';
async function rememberTester(){
 try{
  if(await permitted(sessionStorage.getItem(permitKey))){tester=true;if(mode==='pause')menu()}
 }catch{}
}
function askTester(){
 show('studio',header('Личный доступ','Тестирование')+
  '<form id="permitForm" autocomplete="off"><label for="permitInput">Код для этого сеанса</label><input id="permitInput" type="password" maxlength="48" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" required><p id="permitError" role="alert"></p><button type="submit" class="action">Подтвердить</button></form>'+flat('back','Отмена'));
 const input=el('permitInput'),form=el('permitForm'),error=el('permitError');
 form.onsubmit=async e=>{
  e.preventDefault();
  try{
   const proof=await digest(input.value.toLowerCase().replace(/[\s-]/g,''));
   if(!await permitted(proof)){error.textContent='Код не подошёл.';return}
   if(!form.isConnected)return;
   tester=true;input.value='';
   try{sessionStorage.setItem(permitKey,proof)}catch{}
   menu();paper.scrollTop=paper.scrollHeight
  }catch{error.textContent='Открой игру через защищённое соединение.'}
 };
 input.focus()
}
function studioControl(){
 if(testing)return action('endTest','Вернуть обычную игру','minor');
 if(!tester)return '';
 return '<div class="testStrip"><b>Тестирование</b><small>Доступ ко всем уровням и сценам до перезагрузки. Основное сохранение останется без изменений.</small>'+action('beginTest','Открыть все районы','minor')+flat('forgetTest','Скрыть доступ')+'</div>'
}
function beginTest(){
 if(!tester||testing||mode!=='pause')return;
 save();
 if(!persist){
  show('studio',header('Нет автосохранения','Сначала сохрани копию')+'<p>Текущая партия не записалась. При выходе из теста игра загрузится заново.</p>'+action('pocket','Мой прогресс')+flat('back','Назад'));return
 }
 data=JSON.parse(JSON.stringify(data));testing=true;
 if(game.hard)leaveHard();
 city(0)
}
function releasePermit(){
 tester=false;try{sessionStorage.removeItem(permitKey)}catch{}
 if(!testing)menu()
}


function soundStatus(state){
 const msgs={missing:'Не загрузился звук. Проверь соединение и нажми «Проверить звук».',ready:'Звук включён',off:'Звук выключен',blocked:'Браузер прервал звук. Нажми «Проверить звук».',unsupported:'Этот браузер не поддерживает звук игры.',waiting:'Нажми «Проверить звук», чтобы запустить аудио.'};
 const warn=state==='missing'||state==='blocked'||state==='unsupported';
 const key=state==='off'||warn?'mute':'ear',b=el('audio');
 b.innerHTML=Stitch(key)+'<small>Звук</small>';b.classList.toggle('warn',warn||state==='off');
 b.setAttribute('aria-label','Настроить звук. '+(warn?msgs[state]:data.sound?'Сейчас включён':'Сейчас выключен'));
 if(mode==='city'&&el('citySound'))el('citySound').innerHTML=Stitch(key);
 if(mode!=='sound')return;
 const disabled=!(window.AudioContext||window.webkitAudioContext);
 const info=disabled?msgs.unsupported:!data.sound?'После пробы звук останется выключен.':state==='ready'?'Проба воспроизводится один раз.':msgs[state];
 const note=el('audible');note.dataset.info=info;
 if(!note.dataset.preview)note.textContent=info;
 const btn=paper.querySelector('[data-do="toggleSound"]');
 if(btn){
  btn.setAttribute('aria-checked',String(data.sound));
  btn.innerHTML='Звук в игре<small>'+(data.sound?'Вкл.':'Выкл.')+'</small><i aria-hidden="true"></i>';
  btn.disabled=disabled
 }
 for(const b of paper.querySelectorAll('[data-do="voice"],[data-do="checkSound"]'))b.disabled=disabled
}
function enable(on){
 if(mode==='sound')delete el('audible').dataset.preview;
 data.sound=on;Sound.setEnabled(on);save();soundStatus(Sound.status())
}
function soundMenu(){
 soundFrom=mode;
 const i=soundFrom==='city'?favorite():hero(game);
 const range=(key,title)=>'<label class="volume"><span>'+title+'</span><input type="range" min="0" max="100" step="1" value="'+Math.round(data.mix[key]*100)+'" id="vol-'+key+'"><output>'+Math.round(data.mix[key]*100)+'%</output></label>';
 show('sound',header('','Звук')+
 '<button class="masterSound" role="switch" aria-label="Звук в игре" data-do="toggleSound"></button>'+
 '<div class="mix">'+range('music','Музыка')+range('effects','Эффекты')+'</div>'+
 '<div class="listen"><canvas id="sample"></canvas><div><h2>'+levels[i].name+'</h2><p class="voice">Мурчание · '+Sound.voice(i).toLowerCase()+'</p></div></div>'+
 action('voice',Stitch('play')+'Послушать один раз')+
 action('checkSound',Stitch('ear')+'Проверить звук','minor')+
 '<p id="audible" class="audioHelp" role="status" aria-live="polite"></p>'+flat('back','Назад'));
 cat(prep(el('sample'),120,100,2),levels[i].cat,60,51,43,{id:i,face:'smile',tilt:-.06});
 for(const key of ['music','effects']){
  const slider=el('vol-'+key);
  slider.oninput=()=>{
   data.mix[key]=slider.valueAsNumber/100;
   slider.nextElementSibling.textContent=slider.value+'%';
   Sound.mix(data.mix.music,data.mix.effects);
  };
  slider.onchange=()=>{save();if(key==='effects')effect('bell',.47)}
 }
 soundStatus(Sound.status())
}
function listenOnce(purr){
 const note=el('audible');
 const report=state=>{
  if(mode!=='sound'||el('audible')!==note)return;
  const messages={loading:'Загружаем звук…',playing:purr?'Слышишь мурчание?':'Два шага и звонок',missing:'Не удалось загрузить звук. Проверь соединение и попробуй ещё раз.',blocked:'Звук прервался. Проверь громкость и попробуй ещё раз.'};
  if(state==='done'||state==='unsupported'){delete note.dataset.preview;note.textContent=note.dataset.info}
  else{note.dataset.preview=state;note.textContent=messages[state]}
 };
 if(purr)Sound.preview(soundFrom==='city'?favorite():hero(game),report);
 else Sound.test(report)
}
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
  if(l.rail&&!l.inverse)kinds.push('rail');
  for(const k of kinds)rules.push(lessons[k])
 }
 rules.push('Кнопка «Сменить» меняет местами котёнка над корзиной и следующего. Один раз до броска, если они разные.');
 show('help',header(chap(place(game)),l.moon?'Лунная крыша':'Как связать плед')+goalChips(game)+
  (l.moon?'<p>Начинаешь с пяти видов. Собирай одинаковых в пары до восьмого — Лунного кота.</p>':l.tip?'<p>'+l.tip+'</p>':'')+
  (!l.moon&&kinds.length?'<p class="pauseHint">'+(l.beacon&&game.lightCount<l.lamps.length?lessons[lightKind(l)]:game.star!==undefined?lessons[starKind(l)]:l.rail?lessons.rail:'Нужные предметы собраны. Осталось довязать плед.')+'</p>':'')+(Guide.available(game)?action('rehearse',Stitch('play')+'Показать на поле','minor'):'')+'<canvas id="ladder"></canvas><details class="moreRules"><summary>Бросок, прыжок и обмен</summary><div class="info">'+rules.map((r,i)=>'<div class="note"><canvas id="rule'+i+'"></canvas><span>'+r+'</span></div>').join('')+'</div><p>'+(l.moon?'На крыше собери последнего кота в цепочке. Здесь ряды уже не нужны.':'Каждый бросок стоит один ход. Прыжки бесплатны. Оставляй место в корзине.')+'</p></details>'+bonusHelp()+action('back','Понятно'));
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
 if(across)Town.card(a,theme(i));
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
const mapRun=()=>game.hard&&game.end?routeTarget():game;
function destination(){
 const g=mapRun();
 return g.end==='win'?Loom.guestAt(routeNumber()):place(g)
}
function routeNumber(){return frontier()}
function routePin(){
 const g=mapRun();
 return side(g)||g.end==='win'?routeNumber():stageNo(g)
}
function houseName(n){return atLevel(n).name}
function canPlay(n){
 if(!Number.isInteger(n)||n<1||n>1000)return false;
 if(testing||Loom.has(data,n))return true;
 if(game&&!game.hard&&stageNo(game)===n)return true;
 if(n>Loom.end)return Adventures.open(data,n);
 const [b,i]=Loom.pair(n);
 return n<=frontier()||data.journeys[b]?.active?.stage===i
}
function completed(h){
 let done=0;
 for(let n=h.first;n<=h.last;n++)if(Loom.won(data,...Loom.pair(n)))done++;
 return done
}
function districtInfo(dest){
 return addresses.map(h=>{
  const size=h.hi-h.lo+1,done=completed(h),limit=h.last-h.first+1;
  // A resident inherited from a previous edition keeps its own address.
  // The numbered buttons inside are still gated by the campaign scores.
  let open=!!done||canPlay(h.first),rarity=-1;
  for(let i=h.lo;i<=h.hi;i++)if(data.album[i]){open=true;rarity=Math.max(rarity,Loom.rank(i).index)}
  return {...h,location:names[h.loc],first:h.lo,size,done,limit,unlockAfter:h.first-1,open,
   rarity,sprout:h.id===10?(Loom.has(data,53)?2:Loom.has(data,52)?1:0):0,current:dest>=h.lo&&dest<=h.hi,decorated:open&&decorated(h.lo)}
 })
}
function focusLocation(loc){
 const houses=lane(loc);
 const current=atLevel(routePin());
 const goal=current.loc===loc?current:houses.find(h=>completed(h)<h.last-h.first+1)||houses[0];
 if(goal)Town.focus(goal.id)
}
// A cue is consumed once by each view. Never encode transient animation in a save.
let townArrival=0,stitchLevel=0;
function newStitch(n){
 stitchLevel=n;
 if(n===1||n===48)townArrival=n;
 const unlocked=adventureDoors.find(s=>s.gate===Loom.sum(data));
 if(unlocked)markVisit(unlocked,false)
}
// Discovery is local to this installation. Unavailable storage never blocks a visit.
const adventureDoors=[
 {gate:48,from:661,to:780,title:'Вышивки',art:'scarf'},
 {gate:144,from:781,to:900,title:'Времена года',art:'leaf'},
 {gate:246,from:901,to:1000,title:'Тайны города',art:'look'}
];
const visitKey=KEY+'.adventure-tabs';
let visited=0;
try{visited=Number(localStorage.getItem(visitKey))&7}catch{}
function markVisit(section,seen=true){
 if(testing)return;
 const bit=1<<adventureDoors.indexOf(section);
 visited=seen?visited|bit:visited&~bit;
 try{localStorage.setItem(visitKey,String(visited))}catch{}
}
function discoveries(){
 const n=Loom.sum(data);
 return testing?[]:adventureDoors.filter((s,i)=>n>=s.gate&&!(visited&(1<<i))&&!Loom.count(data,s.from,s.to))
}
const openDoor=d=>d.from===781?'seasons':'extra'+d.from;
let cityFromPause=false,observing=false,mapView,mapHeight=0,mapTimer=0,focused;
function mapDistrict(p){
 page=p;
 clearTimeout(mapTimer);
 mapTimer=setTimeout(()=>{if(mode==='city'&&page===p)soundscape(page,.83)},210)
}
function mapFocus(id,direction){
 if(mode!=='city')return;
 focused=id;
 const {loc,page:zone}=addresses[id],tag=el('mapPlace'),button=el('returnHome');
 tag.textContent=names[loc];
 tag.dataset.long=names[loc].length>12?'yes':'no';
 el('areaTag').setAttribute('aria-label',districts[zone]+'. '+names[loc]+'. Выбрать локацию');
 for(const [j,b] of [...paper.querySelectorAll('#areas button')].entries())b.setAttribute('aria-pressed',String(j===loc));
 const note=el('welcome');
 if(note)note.hidden=!!direction;
 button.hidden=!direction;button.dataset.dir=String(direction)
}
function chooseArea(on){
 const tag=el('areaTag'),panel=el('areas');
 if(!panel)return;
 panel.hidden=!on;tag.setAttribute('aria-expanded',String(on));
 if(on){
  const where=panel.querySelector('[aria-pressed="true"]');
  if(where)panel.scrollTop=Math.max(0,where.offsetTop-(panel.clientHeight-where.offsetHeight)/2)
 }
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
 el('returnHome').inert=quiet;el('mapBooks').inert=quiet;el('mapDock').inert=quiet;el('mapTools').inert=quiet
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
 const books=el('mapBooks');
 const above=Math.ceil((Math.max(bar.offsetTop+bar.offsetHeight,h>550?books.offsetTop+books.offsetHeight:0)+3)*height/h);
 const note=el('welcome');
 const below=Math.ceil((h-el('mapDock').offsetTop+7+(note?(h>=540?70:44):0))*height/h);
 // Keep the same point in view after a phone rotation or a toolbar resize.
 if(mapView!=null&&mapHeight&&height!==mapHeight){
  if(Math.abs(mapHeight-height)>200&&focused!=null)mapView=undefined;
  else if(mapView<=0)mapView=-above;
  else if(mapView+mapHeight>=Town.height)mapView=Town.height+below-height;
  else mapView+=(mapHeight-height)/2
 }
 mapHeight=height;
 const spool=el('spool'),travel=spool.parentNode.clientHeight-28;
 const arrival=townArrival;
 townArrival=0;
 Town.mount(town,{page,focused,arrival,firstSteps:!testing&&!residents().length,onFocus:mapFocus,height,margin,density,observing,above,below,view:mapView,districts:places,levels,album:data.album,medals:data.medals,special:scarf()?favorite():-1,reduced,
  onCue:key=>effect(key,key==='splash'?.31:.226),
  onCat:i=>{effect('paw',.21);quiet(i,'city',true)},onDistrict:j=>{ping();house(j)},onView:(y,p)=>{
   mapView=y;spool.style.transform='translateY('+(travel*p).toFixed(1)+'px)'
  },onPage:mapDistrict
 })
}
function homecoming(){
 mapView=focused=undefined;observing=false;cityFromPause=false;city(0)
}
function mapAction(){
 const g=mapRun(),num=g.end==='win'?routeNumber():stageNo(g);
 const inSide=side(g)&&g.end!=='win';
 const started=g===game?attemptStarted(g,queueSwap):attemptStarted(g.saved);
 const final=!g.hard&&!inSide&&Loom.sum(data)===Loom.end&&(!started||g.end==='win');
 const label=final?'Мой плед':g.hard?'Сложный':g.end&&g.end!=='win'?'Ещё раз':started&&!g.end?'Продолжить':inSide?Adventures.verb(data,num):'Играть';
 const subtitle=final?'360 стежков':inSide?Adventures.title(num,testing?null:data):g.hard?g.level.name:num+' · '+levels[Loom.helpers[num]].name;
 const i=final?favorite():g.hard||inSide?hero(g):Loom.helpers[num];
 return {id:final?'shelf':'continue',final,label,subtitle,i}
}
function city(p=page){
 if(!mode||mode==='pause'||mode==='result'||mode==='hardWin'){cityFromPause=mode==='pause';mapView=undefined;focused=undefined;observing=false}
 page=clamp(p,0,3);
 const dest=destination(),n=residents().length;
 const places=districtInfo(dest);
 const firstSteps=!testing&&!n&&!Loom.sum(data);
 const firstVisit=firstSteps&&!game.hard&&!game.turn&&!game.end&&stageNo(game)===1;
 const news=discoveries(),door=news[0];
 const newTab=door?'<button class="newTab" data-do="'+(news.length>1?'extra0':openDoor(door))+'">'+Stitch('star')+(news.length>1?'Новое':door.title)+'</button>':'';
 const tabs=names.map((name,j)=>{
  const group=Math.floor(j/3),mark=['sea','leaf','city','star'][group];
  const head=j%3?'':'<h2>'+Stitch(mark)+districts[group]+'</h2>';
  const span=chapterStart(chapters[j])+'–'+Loom.meet[last(chapters[j])];
  const homes=places.filter(h=>h.loc===j);
  const flag=!homes.some(h=>h.open)?'<i aria-label="Закрыто" class="sewnLock"></i>':homes.some(h=>h.current)?Stitch('play'):homes.every(h=>h.done===h.limit)?Stitch('check'):'';
  return head+'<button data-do="loc'+j+'" aria-pressed="'+(j===addresses[focused]?.loc)+'"><span>'+name+'</span><small>'+span+'</small>'+flag+'</button>'
 }).join('');
 const links=places.map(d=>'<button data-do="yard'+d.id+'" '+(d.current?'aria-current="step"':'')+'>'+d.name+' · уровни '+(d.unlockAfter+1)+'–'+d.last+' · '+(d.open?d.done+' из '+d.limit:'после уровня '+d.unlockAfter)+'</button>').join('');
 const {id:go,final,label,subtitle,i}=mapAction();
 const icon=(id,mark,label,style='')=>'<button id="'+id+'" class="tack '+style+'" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+Stitch(mark)+'</button>';
 const tool=(act,ico,name,to)=>'<button class="mapMode '+act+'" data-do="'+act+'" aria-label="'+to+'"><span class="tack">'+Stitch(ico)+'</span><b>'+name+'</b></button>';
 show('city','<div class="map"><canvas id="town" aria-label="Карта города. Листай вверх и вниз. Коснись домика, чтобы выбрать уровень, или котёнка, чтобы погладить."></canvas><div class="sr">'+links+'</div></div>'+
 '<div id="skyline"><div id="mapTools">'+icon('back','back','Назад')+
 '<button id="citySound" class="tack" data-do="sound" aria-label="Музыка и звук" title="Музыка и звук">'+Stitch(data.sound?'ear':'mute')+'</button>'+
 '<div id="modalTitle"><button id="areaTag" aria-controls="areas" aria-expanded="false" data-do="areas" aria-label="'+districts[page]+'. Выбрать район"><strong id="mapPlace">'+districts[page]+'</strong>'+Stitch('down')+
 (firstSteps?'':'<span>'+Stitch('cat')+'Котята '+n+'/100</span>')+'</button></div>'+
 (firstSteps?'':icon('rewards','present','Награды','prizeTag'))+'</div>'+
 '<button class="tack" id="lookOut" data-do="lookOut" title="Спрятать кнопки" aria-label="Спрятать кнопки" aria-pressed="false">'+Stitch('look')+'</button></div>'+
 '<div id="mapBooks"><button class="shelfTab" data-do="shelf">'+Stitch('album')+(testing?'Тест · все уровни':firstSteps||door?'Уровни':'Уровни · '+Loom.sum(data)+'/360')+'</button>'+newTab+'</div>'+
 '<button id="returnHome" data-do="returnHome" hidden>'+Stitch('back')+'<span>'+(game.hard&&!game.end?'К испытанию':'К уровню '+routePin())+'</span></button>'+
 '<nav id="areas" aria-label="Перейти в локацию" hidden>'+tabs+'</nav><div class="scrollThread" aria-hidden="true"><i id="spool"></i></div>'+
 '<div id="mapDock"'+(firstSteps?' class="firstSteps"':'')+'>'+(firstVisit?'<div id="welcome" role="status"><strong>Плюша ждёт у Булочной</strong><span>Нажми «Играть», чтобы связать плед</span></div>':'')+(firstSteps?'':tool('challengers','paw','Сложные','Сложные уровни'))+
  '<button id="mapGo" class="'+(final?'plaid':'')+'" data-do="'+go+'"><canvas aria-hidden="true" id="nextHome"></canvas><span><strong>'+label+'</strong><small>'+subtitle+'</small></span></button>'+
 tool('quiet','rest','Отдых','Отдых · Тихая минутка')+'</div>',true);
 const ctx=prep(el('nextHome'),62,62,2.5);
 cat(ctx,levels[i].cat,31,32,24.6,{id:i,face:'smile',pawL:.66,tilt:-.11,scarf:scarf()&&i===favorite()});
 const hideChoices=e=>{if(!el('areas').hidden){e.stopImmediatePropagation();chooseArea(false)}};
 el('town').addEventListener('pointerdown',hideChoices,{passive:true});
 el('town').addEventListener('wheel',()=>{if(!el('areas').hidden)chooseArea(false)},{passive:true});
 mountTown(places);
 if(observing)watchTown()
}

let yardId=0;
function storyPaused(n){
 if(n===stageNo(game)&&!game.hard)return !game.end&&attemptStarted(game,queueSwap);
 const [b,i]=Loom.pair(n),s=data.journeys[b]?.active;
 return s?.stage===i&&attemptStarted(s)
}
function steps(h,dest,title=''){
 let html='<section class="stops">'+(title?'<h2>'+title+'</h2>':'')+'<div>';
 for(let num=h.first;num<=h.last;num++){
  const done=Loom.won(data,...Loom.pair(num)),meet=Loom.meet.includes(num),locked=!canPlay(num);
  html+='<button data-do="hop'+num+'" aria-label="Уровень '+num+(meet?' · '+levels[Loom.helpers[num]].name:'')+(done?' · пройден':'')+'" '+(done?'class="stitched"':'')+(dest===num?' aria-current="step"':'')+(locked?' disabled':'')+(meet&&!done&&!locked?' data-meet aria-description="Встреча с котёнком"':'')+'>'+num+(done?Stitch('check'):locked?'<i class="sewnLock" aria-hidden="true"></i>':'')+'</button>'
 }
 return html+'</div></section>'
}
function house(id=yardId){
 const h=addresses[id];
 if(!h)return;
 yardId=id;
 const title=header(neighborhood(h)+' · '+h.first+'–'+h.last,h.name);
 const size=h.hi-h.lo+1;
 const grid=levels.slice(h.lo,h.hi+1).map((l,j)=>{
  const n=j+h.lo,won=data.album[n],lock=!won&&!canPlay(Loom.meet[n]);
  const status=won?data.medals[n]?'Золотая лапа':'Дома':'Уровень '+Loom.meet[n];
  return '<button class="patch '+(!won&&!lock?'current':'')+'" data-do="room'+n+'" aria-label="'+l.name+' · '+Loom.rank(n).name+' · '+status+'" '+(lock?'disabled':'')+'><canvas id="l'+n+'"></canvas><b>'+l.name+'</b>'+(won?Loom.tag(n):'<small>Уровень '+Loom.meet[n]+'</small>')+'</button>'
 }).join('');
 const pin=routePin(),done=completed(h)===h.last-h.first+1;
 const n=pin>=h.first&&pin<=h.last?pin:clamp(frontier(),h.first,h.last);
 const ongoing=storyPaused(n);
 const label=ongoing?'Продолжить':done?'Сыграть снова':'Играть';
 const who=levels[Loom.helpers[n]].name;
 const tip=testing?'Тест · победы не сохраняются':!canPlay(h.first)?'Пройди уровень '+(h.first-1)+', чтобы открыть этот домик.':done?'Коснись котёнка, чтобы посмотреть его узор.':who+' ждёт на уровне '+n+'.';
 show('house',title+'<div class="patches tenants" style="--cats:'+size+'">'+grid+'</div>'+
  '<p class="weft">'+tip+'</p>'+steps(h,canPlay(n)?n:-1)+
  (canPlay(n)?action('hop'+n,label+' · '+who+', '+n):action('advance','К уровню '+frontier()))+
  (done?action('challengers',Stitch('paw')+'Сложные уровни','minor'):'')+
  '<div class="actions">'+flat('back','Карта')+flat('story','Мультфильмы')+flat('rarity','Редкость')+'</div>'+
  (h.last===Loom.ends[2]&&collected()?flat('keepsake','Общая открытка'):''));
 for(let i=h.lo;i<=h.hi;i++){
  const l=levels[i],a=prep(el('l'+i),104,86,2),won=data.album[i],lock=!won&&!canPlay(Loom.meet[i]),cur=!won&&!lock;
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
  txt(a,String(Loom.meet[i]),21,17,Loom.meet[i]>=100?10.5:13,milk)
 }
}
function visitOptions(i){
 const total=residents().length;
 return {id:i,cat:levels[i].cat,name:levels[i].name,rows:data.album[i]?.rows||[],total,count:total,
  night:total>=13,sea:total>=6,gold:!!data.medals[i],festive:decorated(i),special:scarf()&&i===favorite(),
  aurora:aurora(),sound:data.sound&&data.mix.effects>0,reduced,canChange:total>1}
}
function chooseFavorite(i){
 if(!data.album[i])return false;
 data.favorite=i;save();return true
}
function quiet(i=favorite(),origin=mode,visit=false,resumeAt=0){
 quietCat=i;quietOrigin=origin;
 show('quiet','<div id="quietRoot"></div>',true);
 Quiet.mount(el('quietRoot'),{...visitOptions(i),
  chosen:data.favorite===i,wearer:scarf()?levels[favorite()].name:'',
  onFavorite:data.album[i]?()=>chooseFavorite(i):null,
  onMood:(music,breath,running)=>soundscape('rest',!music?0:running?.23:breath?.34:.41),
  musicEnabled:data.sound&&data.mix.music>0,
  onMusic:()=>{if(!data.mix.music){data.mix.music=.5;Sound.mix(data.mix.music,data.mix.effects)}enable(true)},
  prefs:{...data.quietPrefs,...(visit?{breath:false}:{})},resumeAt,onChange:(breath,time)=>{visitPet=!breath;heldTime=time;chooser('pet')},onExit:back,onSound:on=>{if(on&&!data.mix.effects){data.mix.effects=.72;Sound.mix(data.mix.music,data.mix.effects)}enable(on)},onPrefs:p=>{data.quietPrefs=p;save()}})
}
const foldedName=s=>s.trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
function chooser(kind){
 chooseFor=kind;const ids=residents(),current=favorite(),forScarf=kind==='scarf';
 if(!ids.length)ids.push(0);
 const pinned=!!data.album[data.favorite]||scarf()&&!!data.album[current];
 let html=header(forScarf?'Шарф перейдёт к новому любимцу':'Тихая минутка',forScarf?'Кому отдать шарф?':'Выбери котёнка');
 if(ids.length<2)html+='<p>Новый друг появится после встречи. Следующая цель — '+milestone(frontier())+'.</p>';
 if(pinned)html+='<button data-do="pick'+current+'" class="pickPinned"><canvas id="pick'+current+'" aria-hidden="true"></canvas><span>'+levels[current].name+'<small>'+(scarf()?'Твой любимец · голубой шарф':'Твой любимец')+'</small></span>'+Stitch('check')+'</button>';
 if(ids.length>6)html+='<label class="pickSearch">'+Stitch('search')+'<input id="pickFilter" type="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Найти по имени" aria-label="Найти котёнка по имени"></label><p id="pickEmpty" role="status" hidden>Среди встреченных котят такого имени пока нет.</p>';
 for(const ch of chapters){
  const row=ids.filter(i=>from(i)===ch&&(!pinned||i!==current));
  if(!row.length)continue;
  html+='<section class="pickChapter"><h2>'+chap(ch)+'</h2><div class="patches small">'+row.map(i=>'<button class="patch" data-do="pick'+i+'"><canvas aria-hidden="true" id="pick'+i+'"></canvas><b>'+levels[i].name+'</b></button>').join('')+'</div></section>';
 }
 show('chooser',html);
 for(const i of ids){
  const big=pinned&&i===current;
  const a=prep(el('pick'+i),92,big?78:60,1.8);
  cat(a,levels[i].cat,46,big?40:31,big?32:26,{id:i,face:big?'smile':'open',scarf:big&&scarf()});
  if(data.medals[i])star(a,big?75:70,big?56:43,9,honey,'#974d46')
 }
 const search=el('pickFilter');
 if(search){
  const buttons=ids.map(i=>[el('pick'+i).parentNode,foldedName(levels[i].name)]);
  const groups=[...paper.querySelectorAll('.pickChapter')];
  search.oninput=()=>{
   const q=foldedName(search.value);let count=0;
   for(const [btn,name] of buttons){btn.hidden=!name.includes(q);if(!btn.hidden)count++}
   for(const group of groups)group.hidden=!group.querySelector('button:not([hidden])');
   el('pickEmpty').hidden=!!count
  }
 }
}
const wordRows=n=>n===1?'ряд':n<5?'ряда':'рядов';
function pawTrack(){
 const n=paws();
 const body=n>=3?'Нажми «Отмена» над корзинкой. Можно вернуть один бросок за обычную партию.':'Собери лапы у трёх разных котят, чтобы отменять один бросок в каждой обычной партии.';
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
 const near=origin==='city'?addresses[focused]:origin==='house'?addresses[yardId]:null;
 const here=from(ch??(near&&groups.includes(chapters[near.loc])?near.lo:origin==='city'?ids.find(i=>area(i)===page&&!data.medals[i])??ids.find(i=>area(i)===page)??hero(game):hero(game)));
 const open=ids.find(i=>!data.medals[i])??ids.at(-1)??0;
 trialChapter=groups.includes(here)?here:from(open);
 const section=groups.indexOf(trialChapter),list=ids.filter(i=>from(i)===trialChapter);
 let html=header('','Сложные уровни');
 if(!ids.length){
  html+='<p>Сначала свяжи первый плед. У каждого спасённого котёнка откроется свой сложный уровень.</p>'+action('continue','К первому пледу');
 }else{
  html+='<p class="how">За первую победу каждого котёнка — золотая лапа. Обычная партия сохранится.</p>';
  if(inSnow(day)&&!scarf())html+='<button class="snowline" data-do="allprizes">'+Stitch('scarf')+'Шарф · разные котята '+count(data.snow)+'/3'+Stitch('arrow')+'</button>';
  const switcher=(side,index)=>'<button data-do="chHard'+(groups[index]??trialChapter)+'" aria-label="'+(side==='prev'?'Предыдущая глава':'Следующая глава')+'" '+(groups[index]==null?'disabled':'')+'>'+Stitch(side)+'</button>';
  html+='<div class="selectCh">'+(groups.length>1?switcher('prev',section-1)+'<span><select id="trialChapter" aria-label="Глава">'+groups.map(x=>'<option value="'+x+'" '+(x===trialChapter?'selected':'')+'>'+chap(x)+'</option>').join('')+'</select>'+Stitch('down')+'</span>'+switcher('arrow',section+1):chap(trialChapter))+'</div>';
  for(const i of list){
   const {goal,bonuses,resumed}=trialInfo(i,day);
   html+='<button class="trialrow" data-do="hardplay'+i+'"><canvas id="challenger'+i+'"></canvas><span><b>'+levels[i].name+'</b><small>'+goal+'</small>'+(data.medals[i]?'<small class="gain">Лапа получена</small>':'')+'</span><strong>'+(resumed?'Доиграть':'Играть')+Stitch('arrow')+'</strong></button>'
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
 html+=ledger('Плед города',Loom.sum(data)+'/360',Loom.sum(data)===Loom.end?'Все котята дома. Твой плед готов!':'За каждый сюжетный уровень в плед ложится стежок. Следующая встреча — '+milestone(frontier())+'.',flat('shelf','Посмотреть плед')+flat('rarity','Редкость'))+
  ledger('Приключения',Loom.extra(data)+'/640','Личные истории, вышивки, времена года и тайны города. Играй в своём темпе.',flat('extra0','К приключениям'))+pawTrack()+ledger('Золотые лапы',gold+'/100','За первую победу на сложном уровне котёнок получает золотую лапу и звезду на плед.'+(id<0?' Сначала свяжи первый плед.':''),id>=0?action('challengers',Stitch('paw')+'Сложные уровни'):'');
 const todayPrize=ledger('Гость дня',count(data.stars)+(aurora()?' ★':'/7'),(today?'Звезда за сегодня уже твоя. ':id<0?'Здесь будет ждать первый спасённый котёнок. ':'Выиграй на сложном уровне в домике гостя. ')+(aurora()?'В «Тихой минутке» видно северное сияние.':'За семь разных дней откроется северное сияние. Можно с перерывами.'),id>=0&&!today?action('guest','<canvas id="visitor" aria-hidden="true"></canvas>В гости · '+levels[id].name,'minor'):'');
 if(inSnow(day)||scarf())html+=ledger('Первый снег',scarf()?'Шарф твой':count(data.snow)+'/3',scarf()?'Голубой шарф остаётся у тебя. В «Тихой минутке» выбери, кто его наденет.':'14–31 декабря 2026 года. Выиграй на сложном уровне у трёх разных котят и получи голубой шарф навсегда.',scarf()?flat('scarf','Выбрать котёнка'):'');
 if(id>=0)html+=ledger('Гирлянды',chapters.filter(decorated).length+'/12','Заработай три лапы в одной главе. На здании и у котят на окнах зажгутся звёзды.');
 html+=ledger('Общий плед',residents().length+'/100','Собери всех котят на одном пледе. За 100 лап получишь золотую версию.',(allHome()?action('grand','Общий плед','minor'):'')+(collected()?flat('keepsake','Открытка · Гавань'):''));
 const marker=html.indexOf('<section');
 html=html.slice(0,marker)+todayPrize+html.slice(marker);
 show('rewards',html+flat('city','В город'));
 if(el('visitor'))cat(prep(el('visitor'),48,42,2),levels[id].cat,24,21,17,{id,face:'smile',pawL:.6,tilt:-.14})
}
function viewCat(i,origin=mode){
 if(!data.album[i])return;
 viewed=i;viewOrigin=origin;
 const l=levels[i],s=Soul.get(i),meet=Loom.meet[i],extra=361+i*3;
 const {goal,bonuses,resumed}=trialInfo(i);
 const gesture={left:'Почесать за левым ушком',right:'Почесать за правым ушком',nose:'Коснуться носика',
  head:'Погладить по макушке',chin:'Почесать под подбородком',cheek:'Погладить по щёчке'}[s.spot];
 const row=(icon,title)=>Stitch(icon)+'<span>'+title+'</span>'+Stitch('arrow');
 const link=(id,icon,title)=>'<button data-do="'+id+'" class="catLine">'+row(icon,title)+'</button>';
 const story=i===0?'Спросонья подставляет щёчку даже уголку книжки.':s.bio;
 show('albumItem',header(houseName(meet)+' · Уровень '+meet,l.name)+
  '<button class="catPortrait" data-do="quiet" aria-label="В гости к котёнку"><canvas id="catPortrait" aria-hidden="true"></canvas></button>'+
  '<details class="catBio"><summary>'+story+Stitch('down')+'</summary><p>'+Tales.bios[i]+'</p><p><b>Как мы встретились</b><br>'+Tales.beats[i]+'</p></details>'+
  action('quiet',Stitch('paw')+gesture)+
  link('extra'+extra,'cat','Личная история · '+Loom.count(data,extra,extra+2)+'/3')+Adventures.badge(data,extra)+
  '<details class="catExtras"><summary class="catLine">'+row('album','Плед и открытка')+'</summary>'+
   '<div class="sampler">'+Loom.strip(data,i)+'</div><button data-do="rarity">'+Loom.tag(i)+'</button>'+action('post',Stitch('album')+'Открытка','minor')+'</details>'+
  (canPlay(meet)?link('redo','undo','Повторить встречу · '+meet):link('shelf','undo','Перейти к узорам'))+
  '<details class="catExtras"'+(resumed?' open':'')+'><summary class="catLine">'+row('paw',resumed?'Продолжить испытание':'Сложный уровень')+'</summary>'+
   '<div class="trial"><b>'+goal+'</b><small>'+bonuses+'</small>'+action('hard',Stitch('paw')+(resumed?'Продолжить на сложном':'Сыграть на сложном'),'minor')+'</div></details>');
 restScene=Quiet.portrait(prep(el('catPortrait'),336,264),visitOptions(i))
}
// A short observation from the kitten's own story between two arrivals.
// Open with a familiar friend, then let the stitch reveal a habit.
function interlude(i,n,made){
 const early={
  6:'У Чернички опустилось одно ушко. Второе пока считает огоньки.',
  7:'Плюша примяла новый узор и подвинулась. Персику остался самый краешек.',
  9:'В окне напротив тоже зажёгся свет. Черничка сбилась со счёта.',
  10:'Персик трижды переступил лапками. Теперь плед лежит как надо.',
  11:'На стене мелькнул зайчик. Пуговка накрыла его лапкой и тихонько подглядывает.',
  12:'Мята принюхалась. Ветер принёс запах тёплого хлеба и немножко лунной пыли.',
  14:'На чердаке скрипнула ступенька. Из-под пледа тут же высунулось ухо Снежка.',
  16:'Лунный кот умыл отражение луны. До второго края лужицы так и не дотянулся.',
  17:'Гамак Сушки давно остановился. Сушка всё ещё покачивается.',
  49:'За маяком заблестел пруд. В нём две звезды, а в небе пока одна.',
  50:'На крыше кто-то расставил в ряд пустые горшки. В одном из них что-то стукнуло.',
  52:'Горошек нашёл горшок для своей горошины. Его видно у Дома садовника.',
  53:'Проклюнулся первый листок. Кто же будет его поливать?'
 };
 if(early[n])return early[n];
 const lines=Tales.bios[i].match(/[^.!?]+[.!?]+/g)||[];
 const step=Loom.plots[i].indexOf(n);
 if(made)return levels[i].story;
 return (lines[step]||lines[1]||levels[i].story).trim()
}
function lossHint(g){
 const l=g.level;
 if(l.moon)return 'Оставь центр свободным. В прыжке ищи пару для котёнка побольше.';
 if(l.beacon&&g.lightCount<l.lamps.length&&g.star===undefined)
  return lightKind(l)==='lamp'?'Задень тёмный фонарь красной нитью и отпусти.':lessons[lightKind(l)];
 if(g.star!==undefined&&(!l.beacon||g.lightCount>=l.lamps.length))return lessons[starKind(l)];
 if(g.end==='full')return 'Попробуй сначала соединить пару у верхнего края. Остальные скатятся пониже.';
 if(l.tip&&(g.star!==undefined||l.beacon&&g.lightCount<l.lamps.length||l.gates&&g.pins.length))return l.tip.split('. ').slice(0,2).join('. ').replace(/\.?$/,'.');
 if(l.beacon&&g.lightCount<l.lamps.length)return lessons[lightKind(l)];
 if(g.star!==undefined)return lessons[starKind(l)];
 if(l.rail)return l.inverse?Kittens.books[6].hint:'Наклони простыню в прыжке. Так котёнок скатится к паре.';
 return 'В прыжке целься в такого же котёнка без бантика. За такую пару получишь ещё ряд.'
}
function result(){
 const g=game,i=hero(g),n=stageNo(g),l=g.level,win=g.end==='win',hard=g.hard;
 const rank=Loom.rank(i),total=Loom.sum(data),finish=total===Loom.end;
 const meet=!hard&&Loom.meet[i]===n;

 const pair=(a,b)=>'<div class="actions">'+a+b+'</div>';
 const town=flat('city',Stitch('city')+'В город');
 const o={i,win,hard,level:l,rows:currentRows(),turns:g.turn,chain:g.maxChain,reduced,
  onPet:()=>{unlockSound();purr(i)},rank:meet&&win&&n>1?rank.name:'',rankColor:rank.color,
  kicker:hard?'Сложный · '+l.name:side(g)?Adventures.title(n,testing?null:data):'Уровень '+n+' · '+l.name,
  stats:'',body:'',actions:''};
 if(!win){
  const full=g.end==='full',left=Math.max(0,l.rows-g.rows.length);
  o.title=['Давай ещё лапку?','Попробуем вместе?','Обнимемся?'][n%3];
  if(l.beacon&&g.star===undefined&&lightKind(l)==='lamp'&&l.lamps.length-g.lightCount===1)o.title='Ещё один фонарь';
  o.body=lossHint(g);
  o.stats=full?'Корзинка полна':!l.moon&&left===1?'Ходы закончились · Остался один ряд':'Ходы закончились';
  o.actions=goalChips(g)+action(hard?'hardRetry':'restart','Ещё попытка')+(hard?action('leave','К обычной игре','minor'):undoButton())+pair(flat('quiet','Передохнуть'),town)
 }else if(hard){
  o.title='Лапки вверх!';
  o.body=award;o.stats='Золотые лапы · '+paws()+' из 100';
  o.actions=action('leave','Вернуться к игре')+(paws()===100?action('grand','Сто золотых лап','minor'):action('challengers','Другой сложный уровень','minor'))+pair(flat('rewards','Награды'),town)
 }else if(side(g)){
  const next=Adventures.next(n,data),all=Loom.extra(data);
  const badge=Adventures.badge(data,n);
  o.title=fresh&&all===640?'Все приключения!':fresh&&badge?'Новая нашивка!':l.name+' рядом!';
  o.body=Adventures.after(n,testing?null:data);
  o.stats='Приключения · '+all+' из 640';
  o.actions=badge+(next&&canPlay(next)?action('hop'+next,'Дальше · '+Adventures.title(next,testing?null:data)):'')+
   action('extra'+(all===640?0:n),'К приключениям',next?'minor':'')+
   pair(finish?flat('shelf','Мой плед'):flat('advance','К сюжету'),town)
 }else{
  const next=frontier(),first=meet&&claimed&&fresh,visit=meet&&fresh&&!claimed;
  const homeDone=meet&&fresh&&lane(theme(i)).find(h=>h.last===n&&completed(h)===h.last-h.first+1);
  const tally=Loom.tally(data,i),size=Loom.plots[i].length,made=tally===size;
  const gap=Loom.meet[nextMeeting(next)]-next+1;
  const nextName=levels[nextMeeting(next)]?.name||'';
  const nearby=gap===1?'Дальше — '+nextName:nextName+' · ещё '+gap+' '+(gap<5?'победы':'побед');
  const moment=meet?'':interlude(i,n,made);
  o.title=finish&&fresh?'Все сто дома!':first?l.name+' дома!':visit?l.name+' в гостях!':!fresh?'Как уютно!':made?'Узор готов!':g.maxChain>=3?'Вот это цепочка!':['Мягче облачка!','Ещё один стежок!','Мур-р-р, тепло!','Лапки в тепле!'][n%4];
  o.body=finish&&fresh?'Клубочек пришил последнюю звезду. Все сто котят под одним пледом. С краешку есть место и для тебя.':first||visit?Tales.beats[i]:
   !fresh?'Рекорд на этом уровне · '+journey(g.book).done[g.stage]+' '+wordMoves(journey(g.book).done[g.stage])+'.':moment;
  o.stats=first?'Дома · '+residents().length+' из 100':(fresh?'Узор · '+tally+' из '+size:g.turn+' '+wordMoves(g.turn))+'   ·   '+(finish?'Плед готов':nearby);
  if(homeDone)o.stats='Домик готов · '+homeDone.name+(first?' · '+residents().length+'/100':'');
  if(first&&rank.index===4)o.stats=({81:'На крышах появились ленты',90:'Над городом зажглись созвездия',98:'В окнах светятся сердечки',99:'Над морем теперь падают звёзды'})[i];
  else if(first&&rank.index===3)o.stats='У дома зажглись светлячки · '+residents().length+'/100';
  else if(first&&rank.index===2)o.stats='На крыше зажглась звезда · '+residents().length+'/100';
  const going=homeDone&&!finish&&next===n+1;
  const nextCat=levels[Loom.helpers[next]],nextLevel=nextCat?.name||'В город';
  const unlock=fresh&&({48:['extra661','Открылись вышивки'],144:['seasons','Открылись времена года'],246:['extra901','Открылись тайны города']})[total];
  if(first&&n===1){
   const gifts=g.rows.filter(row=>row.bonus).length,regular=g.rows.length-gifts;
   if(regular&&gifts)o.body=regular+' '+wordRows(regular)+' за прыжок · ещё '+gifts+' за совпадение.';
   else if(regular)o.body='Плюша укуталась в плед. Каждый прыжок добавил ряд.';
  }
  if(fresh&&!meet&&!finish)o.stats='Узор · '+tally+' из '+size;
  if(!fresh)o.stats='За эту партию · '+g.turn+' '+wordMoves(g.turn);
  const nextLabel=(next===Loom.meet[Loom.helpers[next]]?'Дальше · ':'Снова · ')+nextLevel+' · '+next;
  const forward=testing?action('shelf','Тест · К уровням'):finish?action('souvenirs','Выбрать открытку'):action('advance',nextLabel);
  const more=meet&&data.album[i]&&n!==1?flat('trial',Stitch('paw')+'Сложный уровень'):'';
  const tip=!finish&&fresh&&nextName&&gap>1&&nextName!==nextLevel?'<small class="nextMeet">'+nextName+' ждёт на уровне '+(next+gap-1)+'</small>':'';
  const changePattern=!!data.album[i]&&(!claimed||replacedPattern);
  o.actions=forward+(unlock?action(unlock[0],unlock[1],'minor'):tip)+
   (finish?town:pair(flat('post',Stitch('album')+'Открытка'),town))+
   (changePattern?flat('patterns',replacedPattern?'Новый плед в домике · Вернуть прежний':'Сравнить пледы'):'')+
   (!fresh&&!finish?more:'')+
   (!testing&&made&&!meet&&!finish&&data.album[i]?flat('extra'+(361+i*3),'Личная история · '+l.name):'');
  if(finish&&!testing&&fresh){
   show('result','<section class="homeAtLast">'+header('Тебе тут оставили место.','Все сто дома!')+
    '<div>'+action('souvenirs','Выбрать открытку')+town+'</div></section>',true);
   return
  }
 }
 show(hard?'hardWin':'result',Encore.html(o),true);
 Encore.mount(el('encoreCat'),o)
}

// Only the player's explicit choice updates the pattern. Keep the old rows
// in this result session, never in a new save slot or a second profile.
function patterns(){
 const i=hero(game),item=data.album[i];
 if(game.end!=='win'||game.hard||side(game)||!item||claimed&&!replacedPattern)return;
 show('patterns',header('Какой оставить в домике?',levels[i].name+' · Пледы')+
  '<div class="patternChoice"><figure><canvas id="homePattern"></canvas><figcaption>Сейчас в домике</figcaption></figure>'+
  '<figure><canvas id="roundPattern"></canvas><figcaption>'+(replacedPattern?'Прежний плед':'Из этой партии')+'</figcaption></figure></div>'+
  action('back','Оставить как есть')+flat('keep',replacedPattern?'Вернуть прежний плед':'Заменить новым'));
 if(typeof Soul!=='undefined'){
  room(prep(el('homePattern'),336,213),levels[i].cat,item.rows,336,213,i);
  room(prep(el('roundPattern'),336,213),levels[i].cat,replacedPattern||currentRows(),336,213,i)
 }
}
function switchPattern(){
 if(mode!=='patterns'||game.end!=='win')return;
 const item=data.album[hero(game)];if(!item)return;
 if(replacedPattern){item.rows=replacedPattern;replacedPattern=null;claimed=false}
 else{replacedPattern=item.rows;item.rows=record().rows;claimed=true}
 save();result()
}
function souvenirs(){
 if(Loom.sum(data)!==Loom.end)return;
 show('souvenirs',header('Все сто дома','Выбрать открытку')+
  action('post','Плед из этой партии')+action('cloth','Плед города · 360 стежков','minor')+
  (allHome()?action('grand','Все котята вместе','minor'):'')+flat('shelf','К уровням')+flat('city','В город'))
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
 const resultCard=mode==='result'||mode==='souvenirs';
 if(resultCard)viewed=hero(game);
 const l=levels[viewed],rows=resultCard?currentRows():data.album[viewed].rows;
 const card=document.createElement('canvas'),p=prep(card,360,450,3);
 box(p,0,0,360,450,0,grad(p,0,450,'#0c2e40','#28596b','#102e40'));
 for(let i=0;i<28;i++)glint(p,(i*151+17)%360,10+(i*37)%418,3+i%5,'#ffe49599');
 p.save();p.translate(58,17);Atelier.word(p);p.restore();
 const h=atLevel(resultCard&&!side(game)?stageNo(game):Loom.meet[viewed]);
 txt(p,(resultCard?(side(game)?Adventures.title(stageNo(game),testing?null:data):h.name+'   ·   Уровень '+stageNo(game)):neighborhood(h)+'   ·   '+h.name),180,87,16,honey);
 p.save();p.translate(14,111);room(p,l.cat,rows,332,211,viewed);p.restore();
 txt(p,l.name,180,359,32,honey,'#183443',4);
 txt(p,'Спокойной ночи',180,402,18,milk);
 offer(card,'klubkom-'+(viewed+1)+'.png',header('Плед из твоей партии','Открытка'),l.name+' под твоим пледом',true)
}
let pendingBook=null,bookPage=0,shelfOrigin='',shelfY=0,extraPage=0,extraFrom='';
let extraY=0,seasonFrom=0,chaptersOpen=false;
function extra(n=0){
 if(!Number.isInteger(n)||n!==0&&n!==-1&&(n<361||n>1000))return;
 if(mode!=='adventures'&&mode!=='replaceRun'){
  extraFrom=mode;extraY=0;
  if(mode==='city'){shelfOrigin='city';shelfY=0;chaptersOpen=false}
 }
 if(mode==='shelf'){shelfY=paper.scrollTop;chaptersOpen=!!el('chapters').open}
 if(mode==='adventures'&&!extraPage)extraY=paper.scrollTop;
 const seasons=n===-1;
 seasonFrom=seasons&&mode==='adventures'&&extraPage>=781&&extraPage<=900?extraPage:0;
 extraPage=n;
 const door=adventureDoors.find(s=>seasons?s.from===781:n>=s.from&&n<=s.to);
 if(door&&Loom.sum(data)>=door.gate)markVisit(door);
 const section=seasons?Adventures.seasonsPage(data,testing):Adventures.page(data,n,testing,discoveries().map(d=>d.from));
 const paused=n===0?Object.entries(data.journeys).flatMap(([b,j])=>{
  if(!attemptStarted(j.side))return [];
  const pos=Loom.number(+b,j.side.stage);
  return [flat('hop'+pos,'Продолжить · '+Adventures.title(pos,testing?null:data))];
 }).join(''):'';
 show('adventures',header(section.sub,section.title)+paused+section.html+(n?flat('extra0','Все приключения'):flat('shelf','Уровни')));
 if(!n)paper.scrollTop=extraY;
 if(section.finished&&el('lastPatch')?.isConnected){
  const i=data.album[99]?99:favorite();
  room(prep(el('lastPatch'),336,213),levels[i].cat,data.album[i]?.rows||[],336,213,i)
 }
 if(section.portrait!=null&&el('advFace')?.isConnected){
  const i=section.portrait;
  cat(prep(el('advFace'),96,96),levels[i].cat,48,49,41,{id:i,face:'smile'})
 }
 if(el('advIndex')?.isConnected)mountStoryIndex()
}
function mountStoryIndex(){
 const panel=el('advIndex'),search=el('advSearch'),empty=el('advEmpty');
 const entries=Array.from(panel.querySelectorAll('[data-resident]'));
 const normalize=v=>v.toLowerCase().replaceAll('ё','е').trim();
 const refresh=()=>{
  if(!panel.open)return;
  const query=normalize(search?.value||'');
  let found=0;
  for(const row of entries){
   row.hidden=!!query&&!normalize(row.textContent).includes(query);
   if(row.hidden)continue;
   found++;
   const icon=row.querySelector('canvas');
   if(icon&&!icon.dataset.ready){
    const id=+row.dataset.resident;
    cat(prep(icon,46,46),levels[id].cat,23,24,19,{id,small:true});icon.dataset.ready='yes'
   }
  }
  empty.hidden=!!found
 };
 panel.ontoggle=refresh;
 if(search)search.oninput=refresh
}
function shelf(origin=mode){
 if(!['volume','rankGuide','shelf','adventures','replaceRun'].includes(origin)){shelfOrigin=origin;shelfY=0;chaptersOpen=false}
 const total=Loom.sum(data),head=Loom.focus(data),dest=frontier(),done=total===Loom.end;
 const rows=names.map((name,b)=>{
  const lo=(Loom.ends[b-1]||0)+1,hi=Loom.ends[b],size=hi-lo+1;
  const n=Loom.count(data,lo,hi),open=testing||Loom.open(data,b);
  return '<button data-do="volume'+b+'" class="volumeRow" style="--thread:'+Loom.color[b%10]+'" '+(!open?'disabled':b===head&&!done?'aria-current="step"':'')+'>'+
   '<span class="binding">'+(b+1)+'</span><span><b>'+name+'</b><small>'+districts[Math.floor(b/3)]+' · '+lo+'–'+hi+'</small></span>'+
   '<span class="pageNum">'+(open?n===size?Stitch('check'):n+' / '+size:'После '+(lo-1))+'</span>'+(open?Stitch('arrow'):'')+'</button>'
 }).join('');
 const news=discoveries(),door=news[0];
 const zone=[48,144,246].indexOf(dest-1);
 const main=storyPaused(dest)?'Продолжить':dest===1?'Начать':'Дальше';
 show('shelf',header('Плед города · '+total+' из 360','Уровни')+
  (testing?'<p class="testNotice">Тестирование · прогресс не сохраняется</p>':'')+
  (previousSide&&!testing?'<p class="weft" role="status">Все прежние победы сохранены. В сюжете — '+(previousWins-previousSide)+', в приключениях — '+previousSide+'.</p>':'')+
  '<div class="clothView"><canvas id="quilt" aria-label="Плед из пройденных сюжетных уровней"></canvas></div>'+
  (zone>=0?'<b class="zoneDone">'+['Гавань пройдена','Холмы пройдены','Центр пройден'][zone]+'</b>':'')+
  '<p class="weft">'+(done?'Все сто котят дома. Можно заглянуть к каждому в гости.':'Следующая встреча — '+milestone(dest)+'.')+'</p>'+
  (done?action('cloth','Открытка с пледом'):action('advance',main+' · '+dest+' · '+names[head]))+
  (door?action(openDoor(door),Stitch(door.art)+'Открыты '+door.title.toLowerCase(),'minor'):action('extra0','Приключения · '+Loom.extra(data)+'/640','minor'))+
  '<div class="actions">'+(door?flat('extra0','Приключения'):'')+flat('story','Мультфильмы')+'</div>'+flat('rarity','Редкость')+
  (testing?flat('endTest','Вернуть обычную игру'):'')+'<details id="chapters" class="volumes"'+(chaptersOpen||testing?' open':'')+'><summary>Главы сюжета</summary>'+rows+'</details>');
 el('chapters').ontoggle=e=>{if(e.target.isConnected)chaptersOpen=e.target.open};
 const canvas=el('quilt'),ctx=prep(canvas,320,200,2.5);
 Loom.cloth(ctx,data);
 if(stitchLevel&&Loom.has(data,stitchLevel)&&!reduced&&canvas.isConnected){
  const mask=document.createElement('canvas');
  mask.className='latestStitch';mask.setAttribute('aria-hidden','true');canvas.after(mask);
  Loom.glow(prep(mask,320,200,2.5),stitchLevel)
 }
 stitchLevel=0;paper.scrollTop=shelfY;
}
function volume(b){
 if(!Number.isInteger(b)||b<0||b>=names.length||!testing&&!Loom.open(data,b))return;
 if(mode==='shelf'){shelfY=paper.scrollTop;chaptersOpen=!!el('chapters').open}
 bookPage=b;
 const lo=(Loom.ends[b-1]||0)+1,hi=Loom.ends[b],total=Loom.count(data,lo,hi);
 const dest=total===hi-lo+1?lo:clamp(frontier(),lo,hi);
 let html=header(districts[Math.floor(b/3)]+' · '+total+' из '+(hi-lo+1),names[b]);
 html+='<div class="sampler">Встреча · '+milestone(dest)+' '+Loom.tag(nextMeeting(dest))+'</div>';
 if(canPlay(dest))html+=action('hop'+dest,(storyPaused(dest)?'Продолжить':Loom.has(data,dest)?'Сыграть снова':'Играть')+' · '+dest+' · '+levels[Loom.helpers[dest]].name);
 html+='<p class="weft">Сердечко отмечает встречу с котёнком.</p>';
 for(const h of lane(b))html+=steps(h,dest,h.name+' · '+h.first+'–'+h.last);
 if(b<11&&(testing||Loom.open(data,b+1)))html+=action('volume'+(b+1),names[b+1]+' '+Stitch('arrow'),'minor');
 show('volume',html)
}
function rankGuide(){
 rankOrigin=mode;
 const home=residents();
 const entries=Loom.tiers.map(t=>{
  const ids=levels.map((_,i)=>i).filter(i=>Loom.rank(i)===t);
  return '<div class="tierLine">'+Loom.tag(ids[0])+'<b>'+ids.filter(i=>home.includes(i)).length+' из '+ids.length+'</b><details><summary>Об этой нити</summary><p>'+t.hint+'</p></details></div>'
 }).join('');
 show('rankGuide',header('Котята · '+home.length+' из 100','Редкость')+entries+action('back','Понятно'))
}
let rankOrigin='';
function clothCard(){
 if(Loom.sum(data)!==Loom.end)return;
 const card=document.createElement('canvas'),ctx=prep(card,360,352,3);
 box(ctx,0,0,360,352,0,'#153949');ctx.save();ctx.translate(58,13);Atelier.word(ctx);ctx.restore();
 ctx.save();ctx.translate(20,84);Loom.cloth(ctx,data);ctx.restore();
 txt(ctx,'Плед города',180,316,23,milk);
 postOrigin=mode;offer(card,'klubkom-360.png',header('Все двенадцать локаций','Плед города'),'Котёнок смотрит на маяк у моря')
}
function playNumber(num,force=false){
 if(!canPlay(num))return;
 const [b,i]=Loom.pair(num);
 if(!force&&!game.hard&&!game.end&&game.book===b&&game.stage===i){close();return}
 if(!game.hard)save();
 const run=data.journeys[b],old=num>Loom.end?run?.side:run?.active;
 if(!testing&&!force&&attemptStarted(old)&&old.stage!==i){
  pendingBook=num;confirmOrigin=mode;
  show('replaceRun',header(num>Loom.end?'Приключения':'Сюжет','Сменить уровень?')+'<p>Попытка «'+(num>Loom.end?Adventures.title(Loom.number(b,old.stage),testing?null:data):'Уровень '+Loom.number(b,old.stage))+'» прервётся. Все готовые стежки останутся.</p>'+action('switchRun',num>Loom.end?'Начать приключение':'Начать уровень '+num)+action('back','Назад','minor'));return
 }
 if(game.hard)parkTrial();
 let prior=!force&&old?.stage===i?old:null;
 const key=Object.keys(data.parked).find(k=>!b&&data.parked[k]?.stage===i);
 if(key!=null&&!force&&!prior){
  prior=data.parked[key];
  delete data.parked[key]
 }
 restore(prior,i,false,b);resetScene();close();save()
}
function retry(){
 if(!attemptStarted(game,queueSwap)){if(game.hard)hardStart(game.stage,true);else playNumber(stageNo(game),true);return}
 confirmOrigin='pause';
 show('confirm',header(game.level.name,'Начать заново?')+'<p>Текущая попытка прервётся. Стежки, котята и награды сохранятся.</p>'+action(game.hard?'hardRetry':'restart','Начать заново')+action('back','Отмена','minor'))
}
function continueRun(){
 if(!game.end){close();return}
 if(game.hard){leaveHard();close();return}
 if(game.end==='win')playNumber(routeNumber());
 else playNumber(stageNo(game),true)
}

paper.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 const v=btn.dataset.do;if(!v)return;
 if(mode!=='sound'){unlockSound();if(mode!=='quiet'&&mode!=='film'&&v!=='sound')ping()}
 if(mode==='film'){
  if(v==='skipFilm'||v==='finishFilm')finishFilm?.(v==='skipFilm');
  else if(v==='startFilm')film(0,homecoming);
  else if(v==='holdFilm'){if(Cinema.current?.end)film(13,filmAfter);else Cinema.current?.hold()}
  return
 }
 if(v.startsWith('demo')&&testing){playNumber(+v.slice(4));return}
 if(v.startsWith('watch')){previewFilm(+v.slice(5));return}
 if(v.startsWith('text')){readPart(+v.slice(4));return}
 if(v.startsWith('volume')){volume(+v.slice(6));return}
 if(v.startsWith('extra')){extra(+v.slice(5));return}
 if(v.startsWith('hardplay')){hardStart(+v.slice(8));return}
 if(v.startsWith('chHard')){trials(+v.slice(6),trialFrom);return}
 if(v==='areas'){chooseArea(el('areas').hidden);return}
 if(v==='lookOut'){watchTown();return}
 if(v==='returnHome'){chooseArea(false);Town.focus(atLevel(routePin()).id);return}
 if(/^loc[0-9]+$/.test(v)){chooseArea(false);focusLocation(+v.slice(3));return}
 if(v.startsWith('yard')){house(+v.slice(4));return}
 if(v.startsWith('hop')){playNumber(+v.slice(3));return}
 if(v.startsWith('room')){const i=+v.slice(4);if(data.album[i])viewCat(i);else playNumber(Loom.meet[i]);return}
 if(v.startsWith('pick')){
  const i=+v.slice(4),give=chooseFor==='scarf';
  if(give&&!chooseFavorite(i))return;
  quiet(i,quietOrigin,give||visitPet,give?0:heldTime);return
 }
 const acts={
  shelf,seasons:()=>extra(-1),cloth:clothCard,rarity:rankGuide,
  pocket:()=>openPocket(),resetProgress:()=>openPocket(true),story,world:readWorld,
  beginTest,endTest:()=>{if(testing)location.reload()},forgetTest:releasePermit,
  grand,keepsake,keep:switchPattern,patterns,souvenirs,
  targetMode:()=>{if(mode==='help')setAim(!targetMode)},
  petGift:()=>{if(mode==='help'&&canPetGift()){
   const a=game.list[0];if(!a)return;
   Life.trigger(a,'love');purr();scatter(a.x,a.y,7,a.k);petGift(a);close()
  }},
  loopGift:()=>{if(mode==='help'&&canLoopGift()){loopFor=loopFor===game.link?null:game.link;close()}},
  rehearse:()=>{Guide.repeat(game);close()},help,back,close,post:postcard,undo,rewards,
  quiet:()=>quiet(mode==='albumItem'?viewed:favorite(),mode,mode==='albumItem'),city:()=>city(['pause','hardWin','result'].includes(mode)?area(destination()):page),
  continue:continueRun,leave:()=>{leaveHard();close()},
  scarf:()=>{quietOrigin='rewards';chooser('scarf')},
  challengers:()=>mode==='rewards'&&rewardFrom==='trials'?trials(trialChapter,trialFrom):trials(),
  allprizes:()=>trialFrom==='rewards'?rewards(previousRewards):rewards('trials'),
  guest:()=>viewCat(guest(),'rewards'),trial:()=>hardStart(hero(game)),
  hard:()=>hardStart(viewed),hardRetry:()=>hardStart(game.stage,true),
  sound:soundMenu,toggleSound:()=>enable(!data.sound),
  voice:()=>listenOnce(true),checkSound:()=>listenOnce(false),
  retry,redo:()=>playNumber(Loom.meet[viewed]),restart:()=>playNumber(stageNo(game),true),
  advance:()=>Loom.sum(data)===Loom.end?shelf():playNumber(frontier()),switchRun:()=>playNumber(pendingBook,true)
 };
 acts[v]?.()
});
el('pause').onclick=()=>{unlockSound();menu()};
el('home').onclick=()=>{unlockSound();if(!game.end)city(area(place(game)))};
el('soothe').onclick=()=>{if(!game.end)quiet()};
el('audio').onclick=()=>{if(!game.end)soundMenu()};
el('rewind').onclick=()=>{if(!game.end&&rewind&&!drag)undo()};
el('trials').onclick=()=>{if(!game.end)trials()};
el('help').onclick=()=>{unlockSound();if(!game.end)help()};
el('saveRetry').onclick=save;
el('saveExport').onclick=()=>{
 capture();
 Pocket.download(data,message=>{
  el('saveDetails').open=true;
  el('saveReason').textContent=message+' '+Pocket.warning
 })
};
saveStatus();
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
page=area(place(game));
rememberTester();
if(!game.hard&&!game.turn&&!game.link&&queueSwap<0&&stageNo(game)===1&&!residents().length&&!Loom.sum(data)){
 if(!(data.cinema&1))film(0,homecoming,true);
 else if(!data.started)homecoming()
}
else if(!game.hard&&!game.turn&&residents().length>0&&!game.link&&queueSwap<0)city(page);
requestAnimationFrame(frame);
})();
