// The lesson points into the current board. No scripted drops, altered
// physics, input gating, extra moves or changes to the player's queue.
const Guide=(()=>{
'use strict';
const {W,R,clamp}=Kittens;
const {circ,glint,line,draw,cat}=Art;
// Append new topics, never reuse or renumber a saved bit. Entry stages
// below only establish what a player with a pre-guide save already knew.
const topics=[
 ['pair',1,'Первый плед'],['swap',2,'Смена котят'],['star',3,'Звезда'],
 ['pin',4,'Отскок'],['wind',7,'Ветер'],['moon',13,'Лунный кот'],
 ['rail',14,'Простыня'],['post',20,'Письмо'],['rain',23,'Цветок'],
 ['lamp',36,'Фонарик'],['double',37,'Два огонька'],['tune',50,'Мелодия'],
 ['twins',74,'Мотыльки'],['mirror',101,'Отражение'],['dew',201,'Роса'],
 ['trace',301,'След на воде'],['drift',401,'Плавучие огни'],['gates',501,'Застёжки'],
 ['inverse',601,'Изнанка'],['circle',701,'Хоровод'],['tidal',801,'Прилив'],
 ['undo',0,'Отмена']
];
const flags={},names={};
topics.forEach(([key,,name],i)=>{flags[key]=1<<i;names[key]=name});
const control=id=>document.getElementById(id);
const stars=['star','wind','post','rain','mirror','dew','trace','tidal'];
const lights=['lamp','double','twins','tune','circle','drift'];
const many=['mirror','dew','tidal','tune','circle'];
const oneStep=['undo','rain','moon'];
const hasLamps=g=>g.lightCount<(g.level.lamps?.length||0);
let state=null,skip=null;
function encountered(g){
 const l=g.level,items=[];
 if(l.moon)return ['moon'];
 for(const key of ['mirror','dew','trace','drift','gates','inverse','circle','tidal']){
  if(l[key])items.push(key)
 }
 if(l.lamps?.length)items.push(l.rule==='tune'||l.rule==='twins'?l.rule:l.lamps.length>1?'double':'lamp');
 if(l.rail)items.push('rail');
 if(l.stars.length)items.push(['rain','post','wind'].includes(l.rule)?l.rule:'star');
 if(l.pins.length)items.push('pin');
 if(!g.book&&g.layout===1)items.push('swap');
 if(!g.book&&!g.layout)items.push('pair');
 return items
}
function live(key,g){
 if(stars.includes(key))return g.star!==undefined;
 if(lights.includes(key))return hasLamps(g);
 if(key==='gates'||key==='pin')return g.pins.length>0;
 if(key==='swap')return !g.link&&g.left>=2&&g.current!==g.coming;
 return true
}
function eligibleUndo(g){
 const b=control('rewind');
 return !g.hard&&b&&!b.hidden&&!b.disabled
}
function select(g,replay){
 const choices=encountered(g);
 // Give the most recently introduced mechanic priority on mixed boards.
 const key=choices.filter(k=>live(k,g)&&(replay||!(state.seen&flags[k])))
  .sort((a,b)=>flags[b]-flags[a])[0];
 return key||(replay?'pair':'')
}
function showButton(label,part){
 const key=label+part;
 if(state.label===key)return;
 state.label=key;
 if(!skip){
  skip=document.createElement('button');
  skip.id='skipGuide';skip.type='button';
  control('brand').parentNode.appendChild(skip);
  skip.onclick=()=>{
   if(!state?.key)return;
   finish();
   control('field').focus({preventScroll:true})
  }
 }
 skip.innerHTML='<span>'+label+'</span><small>'+part+'Пропустить</small>';
 skip.setAttribute('aria-label','Пропустить подсказку «'+label+'»');
 skip.hidden=false;control('brand').hidden=true
}
function clear(){
 if(skip){skip.hidden=true;control('brand').hidden=false}
 const b=state?.button;
 if(b)b.classList.remove('guideTarget');
 if(state){state.button=null;state.label='';state.cue=null;state.key=''}
}
function start(key){
 clear();
 if(!key)return;
 Object.assign(state,{key,plans:{},tested:false,swapped:false,initialGates:state.g.gates,animation:null})
}
function begin(g,data,reduced,onDirty){
 clear();
 let seen=data.guided||0;
 if(data.guided===undefined){
  for(const [key,n] of topics){
   if(n&&data.journeys?.[Math.floor((n-1)/100)]?.done?.[(n-1)%100])seen|=flags[key]
  }
 }
 state={g,data,reduced,onDirty,seen};
 start(select(g,false))
}
function available(g){return !!g&&g===state?.g&&!g.end&&!g.complete}
function repeat(g){
 if(available(g))start(state.key&&live(state.key,g)?state.key:select(g,true))
}
function finish(){
 const s=state;
 s.seen|=flags[s.key];
 if(s.data.guided!==s.seen){s.data.guided=s.seen;s.onDirty()}
 clear()
}
function event(g,type,a){
 const s=state;
 if(!s||s.g!==g)return;
 const k=s.key;
 if(type==='end'){
  clear();
  return
 }
 if(!k)return;
 if(type==='swap'){s.plans={};s.swapped=true;return}
 if(type==='undo'){if(k==='undo')finish();return}
 if(type==='drop'){
  if(k==='pin'&&s.tested||k==='swap'&&s.swapped)finish();
  else if(k==='undo')clear()
 }else if(type==='hit'&&k==='pin'&&a.pinX!==undefined)finish();
 else if(type==='merge'&&k==='moon'&&a.k===7)finish();
 else if(type==='row'&&k==='pair'&&!a.bonus)finish();
 else if(type==='tilt'&&(k==='rail'||k==='inverse')&&a.dir&&a.dir!==g.sheet.tilt)finish();
 else if(type==='fly'&&k==='gates'&&g.gates!==s.initialGates)finish();
 else if(type==='lit'&&lights.includes(k)){
  if(!hasLamps(g)||!many.includes(k)&&k!=='double'||k==='double'&&(a.mask&(a.mask-1)))finish()
 }else if(type==='star'&&stars.includes(k)){
  if(!many.includes(k)||g.stars>=2||g.star===undefined)finish()
 }
}
// Computing a predicted bounce is costlier than drawing a hint. Recompute
// only as a position actually changes, never resimulate the level on input.
function plan(g,key,fn){
 const stamp=[g.turn,g.current,g.id,g.list.length,g.link?1:0,Math.floor(g.t*3)].join('/');
 const cached=state.plans[key];
 if(!cached||cached.stamp!==stamp)state.plans[key]={stamp,value:fn()};
 return state.plans[key].value
}
function matching(g,kind=g.current){
 return plan(g,'match'+kind,()=>{
  let best=null,score=-Infinity;
  const margin=R[kind]+1;
  for(const a of g.list){
   if(a.k!==kind||g.link?.includes(a)||a.bow&&g.link)continue;
   const x=clamp(a.x,margin,W-margin);
   if(g.guide(x,kind).target!==a)continue;
   const value=-Math.abs(x-W/2)-a.y*.25;
   if(value>score){best={x,a};score=value}
  }
  return best
 })
}
function lampPlan(g){
 return plan(g,'lamp',()=>{
  // On mixed boards the game's default suggestion prioritises a star.
  // Find the widest useful patch of light even when that star is elsewhere.
  const x=g.suggest(),mask=g.lampHits(x);
  if(g.star===undefined||g.level.rule==='rain')return mask?{x,mask}:null;
  let best=null,score=0;
  for(let i=g.safeX;i<=W-g.safeX;i+=3){
   const hit=g.lampHits(i);
   if(!hit)continue;
   const value=(hit&(hit-1)?4:1)+Number(g.lampHits(i-10)===hit)+Number(g.lampHits(i+10)===hit)+Number(g.starHit(i))*.5;
   if(value>score){score=value;best={x:i,mask:hit}}
  }
  return best
 })
}
function starPoint(g){
 return [g.star,g.level.rule==='rain'?132:g.link?64:g.level.lamps?.length?90:132,g.link?32:22]
}
function openPair(g,preview){
 const good=preview?.target?.k===g.current&&!(g.link&&preview.target.bow);
 const best=good?{a:preview.target,x:g.aim}:matching(g);
 const a=best?.a;
 return {x:best?.x,marks:a?[[a.x,a.y,a.r+7]]:[],good}
}
const signed=(message,visual={})=>({message,...visual});
const swapForPair=g=>!control('next').disabled&&g.current!==g.coming&&matching(g,g.coming);
function warmUp(g,p,drag,heading,sub,extra=[]){
 const v=openPair(g,p);
 if(!v.x&&swapForPair(g)){
  return signed(['Следующий подходит!','Нажми «Сменить» и собери пару.'],{button:'next',marks:extra})
 }
 if(!v.x)return signed(['Пока нет пары','Брось котёнка туда, где больше места.'],{marks:extra});
 if(drag&&v.good)return signed(['Можно отпускать','Из пары получится котик с бантиком.'],v);
 return signed([heading,sub],{...v,marks:v.marks.concat(extra)})
}
function aimStar(g,drag,key){
 const {rule}=g.level;
 const rain=rule==='rain',post=key==='post';
 const good=g.starHit();
 const v={x:good?g.aim:g.star,marks:[starPoint(g)],good};
 if(rain){
  if(g.link)return signed(['Сначала прыгни','Цветок польём обычным броском.']);
  return signed(drag&&good?['Прямо над цветком!','Отпусти, чтобы его полить.']:
    key==='tidal'?['Прилив вернул цветок','Брось котёнка над ним до отлива.']:
    key==='dew'?['Сначала цветок','Брось котёнка над ним. Появится звезда.']:
    ['Цветок ждёт каплю','Отпусти котёнка прямо над цветком.'],v)
 }
 if(drag&&good)return signed([post?'Письмо на нити!':'Звезда на нити!','Отпусти, чтобы вплести в плед.'],v);
 if(key==='mirror'&&g.stars%2===0)v.reflection=clamp(W-(good?g.aim:g.star),67,W-67);
 return signed(post?['Почта для котят','Отпусти в круге с конвертом.']:
  key==='mirror'?(g.stars%2?['Вот и отражение!','Прыгни в круг на другой стороне.']:['Поймай звезду','Отпусти в круге. Вторая появится напротив.']):
  key==='wind'?['Ветер стих','Прыгни в круг, пока звезда на месте.']:
  key==='trace'?['Звезда напротив','Прыгни в круг, где отразился твой бросок.']:
  key==='tidal'?['Отлив открыл звезду','Лови её в прыжке до нового броска.']:
  ['Прыжок за звездой','Отпусти котёнка в золотом круге.'],v)
}
function lamps(g,p,drag,k){
 const l=g.level,all=l.lamps,number=g.lightCount+1;
 const tune=k==='tune'||k==='circle',twins=k==='twins',multi=k==='double';
 const expected=tune?1<<g.lightCount:(1<<all.length)-1;
 const mark=mask=>all.flatMap(([x,y],i)=>!(g.lit&(1<<i))&&mask&(1<<i)?[[x,y,23]]:[]);
 if(!g.link){
  return warmUp(g,p,drag,
   tune?'Найди № '+number:twins?'Два мотылька':multi?'Два огонька':'Зажги фонарь',
   k==='circle'?'После прыжка номера сдвинутся. Собери пару.':
   k==='drift'?'Бросок сдвинет огни. Собери пару для прыжка.':
   tune?'Собери пару. Звони по порядку, по одной ноте.':
   twins?'Собери пару. Ловить будем обоих сразу.':
   multi?'Собери пару. Попробуем зажечь два сразу.':
   'Собери пару, чтобы появилась красная нить.',mark(expected))
 }
 const mask=g.lampHits(),best=lampPlan(g);
 if(!mask&&!best)return signed(['Нужен другой угол','Заверши прыжок и собери новую пару.'],{marks:mark(expected)});
 const good=!!mask&&(!multi||!!(mask&(mask-1))||!best||!(best.mask&(best.mask-1)));
 const v={good,marks:mark(good?mask:best.mask),x:good?g.aim:best.x};
 const n='№ '+number;
 if(drag&&good)return signed([twins?'Оба на нити!':tune?'На нити '+n:mask&(mask-1)?'Сразу два!':'Фонарь на нити!',
   tune?'Отпусти, чтобы зазвенел бубенчик.':twins?'Отпусти, чтобы они остались вместе.':'Отпусти, чтобы зажечь свет.'],v);
 return signed(twins?['Оба за один прыжок','Веди нить, пока светятся оба мотылька.']:
   tune?[k==='circle'&&g.lightCount?'Теперь '+n:'Бубенчик '+n,'Задень его красной нитью и отпусти.']:
   multi&&v.marks.length>1?['Один прыжок на двоих','Проведи нить через два фонаря.']:
   ['Зажги фонарь','Веди котёнка. Задень фонарь нитью и отпусти.'],v)
}
function sheet(g,p,drag,reverse){
 const {x1,x2,y1,y2,tilt}=g.sheet;
 const heading=reverse?'Наоборот!':'Наклон простыни';
 if(!g.link)return warmUp(g,p,drag,heading,reverse?
  'Прыжок опустит дальний край. Собери пару.':'Собери пару. Прыжок наклонит простыню.',
  [[x1,y1,13],[x2,y2,13]]);
 const actual=g.sheetAt().tilt;
 const good=!!actual&&actual!==tilt;
 const dir=good?actual:tilt?-tilt:-1;
 const x=good?g.aim:W/2+(reverse?-1:1)*dir*37;
 const s=g.sheetAt(x),edge=[dir>0?x2:x1,dir>0?s.y2:s.y1,17];
 return signed(drag&&good?[dir>0?'Опустится правый край':'Опустится левый край','Отпусти и посмотри, куда скатится котёнок.']:
  [heading,reverse?'Веди вбок. Опустится противоположный край.':
   'Веди вбок. Край с этой стороны опустится.'],{x,good,marks:[edge]})
}
function cueFor(g,p,drag){
 const k=state.key;
 if(k==='undo')return signed(['Один бросок назад','Ошибся? Кнопка «Отмена» доступна раз за партию.'],{button:'rewind'});
 if(k==='swap'){
  if(!state.swapped&&!control('next').disabled&&!drag)return signed(['Кто следующий?','Нажми «Сменить». Это не тратит ход.'],{button:'next'});
  return warmUp(g,p,drag,state.swapped?'Поменялись!':'Попробуй собрать пару','Опусти котёнка на такого же в корзинке.')
 }
 if(k==='pair'){
  if(!g.link){
   const first=!g.turn&&!g.book&&g.layout===0&&g.current===0;
   return warmUp(g,p,drag,first?'Соедини белых котят':'Собери пару',
    first?'Веди пальцем по полю и отпусти над белым.':'Отпусти над таким же. Два бантика дадут нить.')
  }
  const v=openPair(g,p);
  if(!v.x)return signed(['Бантики связались!','Прыгни на свободное место, чтобы связать ряд.']);
  return signed(drag&&v.good?['Можно отпускать!','За прыжок получишь ряд, за пару ещё один.']:
   ['Бантики связались!','Прыжок даст ряд. Ищи такого же без бантика.'],v)
 }
 if(k==='moon'){
  const v=openPair(g,p);
  if(!v.x&&swapForPair(g))return signed(['Как найти Лунного?','Нажми «Сменить», чтобы собрать первую пару.'],{moon:true,button:'next'});
  return signed(['Собирай пары покрупнее','Два персиковых дадут Лунного кота.'],{...v,moon:true})
 }
 if(k==='pin'){
  const pin=g.pins[0];
  if(!pin)return null;
  if(!drag&&g.link&&g.star!==undefined)return signed(['Прыжок с отскоком','Поймай звезду и посмотри, куда отскочит котёнок.'],{x:g.star,marks:[[pin.x,pin.y,pin.r+6]]});
  const hit=p?.hit?.pin;
  if(drag&&hit)state.tested=true;
  if(state.tested&&!hit)return warmUp(g,p,drag,'Путь свободен','Целься в такого же котёнка.');
  if(state.tested&&hit){
   const goal=matching(g);
   const tip=p.path.length>2?'Пунктир покажет, куда отскочит котёнок.':'Пунктир покажет место удара. Попробуй обойти пуговицу.';
   return signed(['Пуговица пружинит',goal?'Веди палец к паре, чтобы обойти пуговицу.':tip],{x:goal?.x,marks:goal?[[goal.a.x,goal.a.y,goal.a.r+7]]:[]})
  }
  return signed(['Попробуй прицелиться','Не отпуская, веди котёнка к пуговице.'],{x:pin.x+10,marks:[[pin.x,pin.y,pin.r+7]]})
 }
 if(k==='rail'||k==='inverse')return sheet(g,p,drag,k==='inverse');
 if(k==='gates'){
  if(!g.link)return warmUp(g,p,drag,'Отстегни пуговицу','Собери пару. Прыжок освободит проход.',g.pins.map(a=>[a.x,a.y,a.r+6]));
  const gate=g.gateAt(g.aim);
  const a=g.pins.find(v=>gate===(v.x<W/2?1:2))||g.pins[0];
  if(!a)return null;
  return signed([gate===1?'Откроется слева':gate===2?'Откроется справа':'Выбери сторону','Прыгни туда, где нужно отстегнуть пуговицу.'],{good:!!gate,x:gate?g.aim:a.x,marks:[[a.x,a.y,a.r+6]]})
 }
 if(lights.includes(k))return lamps(g,p,drag,k);
 if(stars.includes(k)){
  if(g.star===undefined)return null;
  const showTide=k==='tidal'&&!g.turn&&matching(g);
  if(showTide)return warmUp(g,p,drag,'Смена прилива','Собери пару. После броска появится звезда.',[starPoint(g)]);
  if(g.level.rule==='rain'||g.link)return aimStar(g,drag,k);
  if(k==='tidal')return signed(['Ждём прилив','Сделай бросок. Звезда сменится цветком.'],{marks:[starPoint(g)]});
  const name=k==='wind'?'Ветерок':k==='trace'?'След на воде':k==='mirror'?'Звезда и её двойник':
   k==='post'?'Доставь письмо':k==='dew'?'Теперь звезда':'Вплети звезду';
  const sub=k==='wind'?'Собери пару. Ветер сдвинет звезду.':k==='trace'?'Собери пару. Звезда окажется напротив броска.':
   'Собери пару, чтобы прыгнуть по нити.';
  const cue=warmUp(g,p,drag,name,sub,[starPoint(g)]);
  if(k==='trace'&&cue.x)cue.reflection=clamp(W-(drag?g.aim:cue.x),67,W-67);
  return cue
 }
}
function caption(g,preview,drag){
 const s=state;
 if(!s||s.g!==g)return;
 s.cue=null;
 if(!g.ready||g.complete||g.danger>.1)return;
 if(!s.key&&!(s.seen&flags.undo)&&eligibleUndo(g))start('undo');
 if(!s.key)return;
 const cue=cueFor(g,preview,drag);
 if(!cue){clear();return}
 const button=cue.button?control(cue.button):null;
 if(button!==s.button){
  s.button?.classList.remove('guideTarget');
  button?.classList.add('guideTarget');
  s.button=button
 }
 const k=s.key;
 const step=k==='swap'?s.swapped:k==='pin'?s.tested:many.includes(k)?g.lightCount+g.stars>0:!!g.link;
 showButton(names[k],oneStep.includes(k)?'':(step?'2/2':'1/2')+' · ');
 s.cue=cue;
 return cue.message
}
// The animated example only demonstrates a horizontal swipe and release.
// As soon as the player touches the board it cedes the field to the real
// trajectory. The border continues to reflect the actual hit test.
function mark(c,x,y,r,t,ok){
 const beat=state.reduced?0:Math.sin(t*3.5);
 r+=beat*1.25;
 const edge=ok?'#b8ffe3':'#ffdf90';
 c.save();c.lineCap='round';
 circ(c,x,y,r,null,'#173341b8',4.1);
 c.setLineDash([3.9,5.2]);c.lineDashOffset=state.reduced?0:-t*8;
 circ(c,x,y,r,null,edge,2.6);
 c.setLineDash([]);
 glint(c,x+r*.73,y-r*.69,4.6+beat,edge);
 c.restore()
}
function gesture(c,g,x,t){
 // Even when the opening shot is already lined up, demonstrate that the
 // finger can start anywhere on the board and glide to the target.
 const first=state.key==='pair'&&!g.turn&&!g.link&&!state.reduced;
 const from=first&&Math.abs(x-g.aim)<12?x+(x>W/2?-72:72):g.aim;
 const dist=x-from,near=Math.abs(dist)<12;
 const u=state.reduced?1.6:t%4.35;
 if(u>2.38)return;
 c.save();
 c.globalAlpha*=Math.min(1,u*5,(2.38-u)*4)*.95;
 const f=clamp((u-.46)/.94,0,1),eased=f*f*(3-2*f);
 const side=x>259?-1:1,xx=from+dist*eased;
 // Work just below the bow; never cover the actual face or spot.
 const y=(g.link?64:42)+R[g.current]+4;
 if(!near){
  c.save();c.lineCap='round';c.setLineDash([2.4,6]);
  line(c,from,y,x,y,'#163441',4);line(c,from,y,x,y,'#ffe7a5',2.4);c.restore();
  circ(c,x,y,6,'#ffe193','#924a37',1.4)
 }
 const hold=near?.46:1.49;
 const lift=state.reduced?0:clamp((u-hold)/.31,0,1);
 const size=state.reduced?.86:.87+.12*lift;
 if(lift<1)circ(c,xx,y,8+lift*17,'#ffedb247','#fff5d3',1.9);
 c.translate(xx,y-lift*8);c.rotate(.12*side);c.scale(side*size,size);
 c.lineJoin='round';c.lineCap='round';
 draw(c,'M-4 17L-4 3C-4 -3 4 -3 4 3V11Q8 8 11 13Q16 11 18 16Q24 15 23 24C23 34 17 39 8 39C0 39 -5 34 -12 25Q-16 18 -10 17Q-8 17 -4 22Z','#fff4d8','#713946',2.5);
 draw(c,'M-3 26Q-3 31 3 35Q17 41 21 26Q11 35 -3 26','#ffce99');
 draw(c,'M4 10V16M11 12V18M18 15V21',null,'#ad6955',1.9);
 c.restore()
}
function paintMoon(c){
 c.save();c.translate(172,175);
 Art.box(c,-83,-24,166,50,23,'#113a46e6','#fff0b9',1.5);
 cat(c,6,-57,0,16,{small:true});
 Art.sticker(c,'+',-28,0,17);
 cat(c,6,0,0,16,{small:true});
 Art.sticker(c,'›',28,-2,24);
 cat(c,7,56,0,20,{small:true});
 c.restore()
}
function paint(c,g,t,drag){
 const s=state;
 if(!s||s.g!==g||!s.cue||!g.ready||g.complete||g.danger>.1)return;
 const {marks,x,good,moon,reflection}=s.cue;
 if(!s.animation||s.animation.link!==g.link||s.animation.turn!==g.turn||drag)
  s.animation={link:g.link,turn:g.turn,at:t};
 c.save();c.globalAlpha=1;
 if(marks)for(const target of marks)mark(c,...target,t,drag&&good);
 if(moon&&!drag)paintMoon(c);
 if(reflection&&Math.abs(reflection-g.star)>58){
  c.save();c.globalAlpha=.74;Art.star(c,reflection,g.link?64:132,11,'#ffe09f70','#ffe6aa');c.restore()
 }
 if(!drag&&Number.isFinite(x))gesture(c,g,x,t-s.animation.at);
 c.restore()
}
return {begin,available,repeat,event,caption,draw:paint}
})();
