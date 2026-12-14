/* A tiny, visual-only director. Own clock (seconds), random stream, and transient
   state: it never changes the physics, the queue, a kitty, or the user's save. */
const Life=(()=>{
 'use strict';
 const TAU=Math.PI*2, sin=Math.sin, abs=Math.abs;
 const sat=x=>x>1?1:x< -1?-1:x, unit=x=>x>1?1:x<0?0:x;
 const neutral={look:0,lookY:0,scaleX:1,scaleY:1,tilt:0,dy:0,dx:0,reachL:0,reachR:0,face:'open',earL:0,earR:0,tail:0,pawL:0,pawR:0,mark:'',markAlpha:0,markLift:0};
 const actors=new Map();
 let scene,seed,time,stamp,lastTurn,lastStar,lastChain,quiet,nextIdle,iconUntil,iconId,hitId,recheck,xcheck,lastLink,lastNoise,history;
 let toy,toyAfter,sharedAt,soft,encounterId,visits;
 let responseId,approachId,approachUntil,receiverId,receiverX;
 const prizes=g=>g.stars+(g.lightCount||0);
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  return (seed>>>0)/4294967296;
 }
 const between=(a,b)=>a+(b-a)*random();
 function reset(s){
  seed=(s!==undefined?s:(Math.random()*4294967296))>>>0||197973;
  actors.clear();scene=null;toy=null;toyAfter=between(3.2,6);sharedAt=-10;encounterId=0;visits=[];soft=false;time=stamp=quiet=0;lastTurn=lastChain=lastStar=-1;nextIdle=between(.68,1.56);
  iconUntil=recheck=approachUntil=0;lastLink=null;iconId=hitId=responseId=approachId=receiverId=-1;receiverX=xcheck=-1000;lastNoise=-10;history=[];
 }
 // Each coat has its own mix of energy, curiosity, and two favorite activities.
 const traits=[
  [.80,.75,'peek','knead'], [1.13,.91,'catch','wash'], [.72,.54,'curl','stretch'],
  [1,.99,'listen','song'], [1.12,.87,'sniff','wave'], [.83,.48,'hide','watch'],
  [.94,.64,'pose','wash'], [.69,.56,'song','curl']
 ];
 // Each gesture is a family, not a clip. Direction, tempo, emphasis, duration
 // and gaze depend on temperament, available space, and the last interaction.
 const gestures={
  peek:['wide',.82],knead:['purr',1.64],catch:['sly',.78],wash:['tongue',1.49],
  curl:['sleep',2.92,'z'],stretch:['yawn',1.48],listen:['open',.99],song:['ooh',1.1,'note'],
  sniff:['squint',1.05],wave:['wink',1.16],hide:['blink',.9],watch:['open',1.22],
  pose:['sly',1.03],flop:['purr',1.1],think:['open',1.04,'question'],nod:['blink',.65],
  nuzzle:['purr',1.39],greet:['smile',.9],echo:['ooh',.92,'note'],sneak:['sly',.84],
  doze:['sleep',2.06],chirp:['ooh',.6],bounce:['smile',.65],shine:['wide',.88,'spark'],
  delight:['smile',1.13,'heart'],cuddle:['purr',1.45,'heart'],tickle:['tongue',.95],
  blush:['wink',1.07,'heart'],startle:['wide',.71,'question'],giggle:['smile',.94],
  pat:['purr',1.06],pounce:['ooh',.62],sneeze:['squint',.65],cheer:['smile',.78],
  five:['wide',1.64],hug:['purr',2.02],bonk:['smile',1.34],lap:['purr',1.82],
  groom:['tongue',1.9],tip:['wink',1.48],tuck:['sleep',2.64],pillow:['purr',2.64],
  copy:['wide',1.28],shy:['blink',1.34],trill:['ooh',1.12,'note'],lean:['purr',1.42],
  yawn:['yawn',2.9,'z'],shiver:['smile',.97],scoop:['wide',1.2],roll:['wink',1.3],
  offer:['open',2.64],returnBall:['wide',2.64],snuggle:['smile',1.92,'heart']
 };
 const quietKinds=['peek','knead','catch','wash','curl','stretch','listen','song','sniff','wave','hide','watch','pose','flop','think','nod','doze','sneeze'];
 // The proximity of the other cat determines which gestures can connect.
 const horizontal=['five','hug','groom','tip','bonk','wave','shy','sniff','trill','yawn'];
 const stacked=['tuck','lap','sniff','shy','listen','knead','yawn','greet','trill'];
 const distant=['wave','listen','shy','greet','sneak','watch','trill','yawn','peek'];
 const replies={
  five:['five'],hug:['hug','snuggle'],groom:['lean','hug','lap'],tip:['giggle','shiver','roll'],
  bonk:['bonk'],wave:['greet','copy'],shy:['peek','giggle'],sniff:['sneeze','greet'],
  trill:['echo','trill'],yawn:['yawn','pillow'],tuck:['pillow'],lap:['pillow','lean'],
  listen:['chirp','sneeze'],knead:['lean','shiver'],greet:['wave','roll'],
  sneak:['peek','startle'],watch:['nod','greet'],peek:['wave','nod']
 };
 const echoes={
  echo:['trill','nod'],trill:['echo','chirp'],yawn:['yawn','curl'],sneeze:['startle','hide','shiver'],
  giggle:['giggle','roll'],shiver:['shiver','giggle'],copy:['copy','wave'],wave:['wave','copy'],
  startle:['peek','startle'],pillow:['doze','yawn'],greet:['greet','nod'],roll:['roll','giggle']
 };
 const touchReplies={pet:['lean','nuzzle','greet'],love:['snuggle','lean','pat'],tickle:['giggle','shiver','peek'],surprise:['startle','peek']};
 const welcome=['peek','listen','greet','watch'],celebrate=['wave','peek','greet','chirp'],wonder=['chirp','wave','pose'];
 const touches={pet:['pat','cuddle','knead','nuzzle'],tickle:['tickle','giggle','sneeze','delight'],surprise:['startle','shine','pounce'],love:['blush','delight','cuddle']};
 function make(a,fresh){
  const trait=traits[a.k]||traits[0],energy=trait[0]*between(.91,1.08);
  const s={id:a.id,a,pose:{...neutral},trait,energy,focus:trait[1]*between(.82,1.04),phase:random()*TAU,
   speed:between(2.15,3.54)*energy,side:random()<.5?-1:1,glance:0,glanceY:0,blinkAt:time+between(.7,5.1),blinkEnd:0,
   checkAt:time+between(.18,1.5),earAt:time+between(.9,6.2),earSide:1,until:0,start:0,kind:'',rank:0,
   buddy:-1,sign:1,gain:1,rate:1,rest:time,seen:stamp,lastHit:a.hit,bump:-3,arrive:fresh?time:-3,
   recent:[],encounter:0,lastPal:-1,affection:0,metAt:-20,blinkAgain:false,lastTouch:-5,approach:0,force:1,reached:-1};
  actors.set(a.id,s);return s;
 }
 function choose(s,pool){
  let best='',weight=-1;
  for(let i=0;i<pool.length;i++){
   const k=pool[i];
   if(quiet<5&&(k==='curl'||k==='doze'))continue;
   let w=(k===s.trait[2]||k===s.trait[3]?2.1:1)*(.13+.87*random());
   if(history.includes(k))w*=.15;
   if(s.recent.includes(k))w*=.04;
   if(k===s.recent[0])w*=.04;
   if(w>weight){weight=w;best=k}
  }
  return best||'listen';
 }
 function play(s,kind,rank,other,delay=0){
  if(time<s.until&&s.rank>rank)return false;
  const g=gestures[kind];
  s.encounter=0;s.rank=rank;s.kind=kind;s.start=time+delay;s.until=s.start+g[1]*between(.83,1.21)/s.energy;
  s.gain=between(.83,1.13);s.rate=between(.87,1.32)*s.energy;
  s.sign=other?(other.a.x<s.a.x?-1:1):(random()<.68?s.side:-s.side);
  s.buddy=other?other.id:-1;
  s.rest=s.until+between(1.7,4.7)/s.energy;
  s.recent.unshift(kind);if(s.recent.length>3)s.recent.length=3;
  history.unshift(kind);if(history.length>6)history.length=6;
  if(g[2]&&(rank>=4||time>iconUntil)){
   iconId=s.id;iconUntil=s.until+(rank>=4?.9:4.7)
  }else if(iconId===s.id)iconId=-1;
  return true;
 }
 function trigger(a,kind){
  const s=actors.get(a?.id??a);
  if(!s||!Object.hasOwn(touches,kind)||time-s.lastTouch<.16)return false;
  s.lastTouch=time;quiet=0;
  play(s,choose(s,touches[kind]),4);
  // A second cat may nudge in for a caress of its own.
  if(!soft&&!scene.end&&!scene.link&&time-sharedAt>.92){
   const pal=nearby(s.a,s,kind==='surprise'?38:17,true);
   if(pal&&play(pal,choose(pal,touchReplies[kind]),2,s,between(.13,.25))){
    sharedAt=lastNoise=time;responseId=pal.id;remember(s,pal);
    if(random()<.49)relay(pal,s,.37)
   }
  }
  return true;
 }
 function nearby(a,exclude,range,resting){
  let best=null,score=range;
  for(const s of actors.values()){
   const b=s.a;
   if(s===exclude||s.seen!==stamp||s.id===hitId||scene.link?.includes(b))continue;
   if(resting&&(time<s.rest||abs(b.vy)>24||abs(b.vx)>24))continue;
   const d=Math.hypot(b.x-a.x,b.y-a.y)-b.r-(a.r||0);
   if(d<score){score=d;best=s}
  }
  return best;
 }
 const still=s=>abs(s.a.vx)<22&&abs(s.a.vy)<23;
 function free(s){
  return s&&s.seen===stamp&&time>=s.rest&&time>s.until&&time-s.bump>.23&&still(s)&&
   s.id!==hitId&&!scene.link?.includes(s.a)
 }
 function remember(a,b){
  for(const s of [a,b]){
   const pal=s===a?b:a;
   s.affection=s.lastPal===pal.id&&time-s.metAt<26?Math.min(3,s.affection+1):1;
   s.lastPal=pal.id;s.metAt=time
  }
 }
 // Pick a close, settled neighbor. Rarely repeat a recent pair, but let
 // familiar cats seek each other out again after some time apart.
 function neighbor(s,except,range){
  let friend=null,best=0;
  for(const p of actors.values()){
   if(p===s||p===except||!free(p))continue;
   const gap=Math.hypot(s.a.x-p.a.x,s.a.y-p.a.y)-s.a.r-p.a.r;
   if(gap>range)continue;
   let w=(1-unit(gap/range)*.67)*between(.54,1);
   if(p.id===s.lastPal)w*=time-s.metAt<8?.23:1+.16*s.affection;
   if(w>best){best=w;friend=p}
  }
  return friend
 }
 // No precalculated sequence. An expression propagates in space only if the
 // next resting kitten is in reach. Each new responder considers its own mood.
 function relay(source,other,delay){
  const pool=echoes[source.kind];
  if(!pool||soft||actors.size<3)return 0;
  const pal=neighbor(source,other,28);
  if(!pal)return 0;
  const answer=choose(pal,pool);
  if(!play(pal,answer,source.rank,source,source.start-time+delay))return 0;
  pal.encounter=source.encounter;
  return pal.until
 }
 // Keep the thread toy away from the guide, signs, sheet and neighbors'
 // faces. This runs at a social decision, never in the per-kitten loop.
 function canToss(a,b){
  if(toy||soft||time<toyAfter||scene.danger||scene.pending||scene.link||scene.flying)return false;
  const mid=(a.x+b.x)*.5,top=Math.min(a.y-a.r,b.y-b.r)-35;
  if(top<122||abs(scene.aim-mid)<31||abs(a.y-b.y)>20)return false;
  if(scene.sheet&&top<Math.max(scene.sheet.y1,scene.sheet.y2))return false;
  for(const q of scene.list){
   if(q===a||q===b)continue;
   if(abs(q.x-mid)<q.r+14&&q.y+q.r>top&&q.y-q.r<Math.max(a.y,b.y))return false
  }
  for(const q of scene.pins||[])if(abs(q.x-mid)<q.r+14&&q.y+q.r>top)return false;
  return true
 }
 function playPair(s,p){
  const a=s.a,b=p.a,r=a.r+b.r,dist=Math.hypot(a.x-b.x,a.y-b.y);
  const close=dist<r+8,side=close&&abs(a.y-b.y)<r*.40;
  const pool=side?horizontal:close?stacked:distant;
  let kind='',weight=-1;
  for(const k of pool){
   if((k==='yawn'||k==='tuck')&&quiet<5)continue;
   let w=between(.2,1.04);
   if(s.recent.includes(k)||visits.includes(k))w*=.14;
   if(k==='hug'||k==='groom'||k==='tuck')w*=1.24/s.energy*(s.lastPal===p.id?1+.31*s.affection:1);
   if(k==='five'||k==='bonk'||k==='tip')w*=1.4*s.energy;
   if(k==='trill')w*=scene.level?.rule==='tune'?1.5:.85;
   if(k==='yawn')w*=Math.min(1.7,quiet*.076)/s.energy;
   if(w>weight){kind=k;weight=w}
  }
  const toss=side&&canToss(a,b)&&random()<.53;
  if(toss)kind='offer';
  // A small upper kitten can knead the fleece of a bigger one.
  if((kind==='tuck'||kind==='lap'||kind==='knead')&&a.y>b.y)[s,p]=[p,s];
  visits.unshift(kind);if(visits.length>4)visits.pop();
  remember(s,p);sharedAt=time;
  const reply=toss?'returnBall':choose(p,replies[kind]);
  const sync=toss||kind==='five'||kind==='bonk'||kind==='hug'||kind==='tuck';
  const delay=sync?0:kind==='yawn'?between(.49,.74):between(.17,.39);
  play(s,kind,1,p);
  play(p,reply,1,s,delay);
  s.encounter=p.encounter=++encounterId;
  if(sync){
   s.until=p.until=time+gestures[kind][1]*between(.9,1.12)/Math.sqrt(s.energy*p.energy);
   s.rest=s.until+between(1.04,2.5);
   p.rest=p.until+between(1.04,2.5)
  }
  if(toss){
   toy={from:s,to:p,at:time,end:s.until,encounter:encounterId};
   toyAfter=toy.end+between(12,21)
  }
  const sleepy=kind==='yawn';
  const third=!sync&&random()<(sleepy ? .83 : .51)?relay(p,s,sleepy ? .56 : between(.24,.43)):0;
  nextIdle=Math.max(nextIdle,s.until+.18,p.until+.1,third-.12)
 }
 function atmosphere(){
  let actor=null,best=0;
  for(const s of actors.values()){
   if(!free(s))continue;
   const score=between(.23,1)*(.5+unit((time-s.rest)/5))*(.8+.2*s.energy);
   if(score>best){best=score;actor=s}
  }
  if(!actor)return;
  // A lone kitten gets its own rituals too. Keep extra quiet when aiming.
  const chance=encounterId ? .8 : .96;
  const pal=!soft&&time-sharedAt>1.3&&random()<chance?neighbor(actor,null,22):null;
  if(pal)playPair(actor,pal);
  else{
   play(actor,choose(actor,quietKinds),1);
   nextIdle=Math.max(nextIdle,actor.until+.1)
  }
 }
 // A bystander's reply can ripple to one more neighbor. A new cat can be
 // high in the air, in which case we look underneath, near the landing.
 function answer(source,kinds,range){
  if(time-lastNoise<.64)return;
  const prev=actors.get(responseId);
  if(prev&&prev.rank===2&&time<prev.until-.12)return;
  const a=source.a;
  const pal=nearby(a,source,range,true)||
   (a.fromJump&&a.y<120?nearby({x:a.x,y:260},source,108,true):null);
  if(!pal||pal.id===approachId&&time<approachUntil)return;
  if(play(pal,choose(pal,kinds),2,source,between(.075,.16))){
   lastNoise=time;responseId=pal.id;
   if(!soft&&time-sharedAt>1.17&&random()<.42){
    sharedAt=time;relay(pal,source,between(.19,.28))
   }
  }
 }
 function onScene(g,dragging,hit){
  const total=prizes(g),star=total>lastStar,turn=g.turn!==lastTurn,merged=g.chain>lastChain,linked=g.link!==lastLink;
  const motion=dragging||turn||merged||linked||g.flying;
  if(motion||g.danger||g.after)quiet=0;
  if(toy&&(motion||g.end||time>=toy.end||g.link||g.after||g.danger||soft))toy=null;
  // Keep the receiver's expression through the release; short taps shouldn't
  // need a sustained drag for the response to be visible.
  if(turn||lastLink&&g.flying&&linked){
   approachId=abs(g.aim-receiverX)<12?receiverId:-1;
   approachUntil=time+(turn?.44:.82);receiverId=-1
  }
  if(!dragging||g.end){hitId=-1;recheck=0}
  else if(hit!==undefined){hitId=hit?.id??-1}
  else if(time>=recheck||abs(xcheck-g.aim)>4){
   hitId=g.guide?.()?.hit?.id??-1;recheck=time+.055;xcheck=g.aim
  }
  let newborn=null,loud=null;
  for(let i=0;i<g.list.length;i++){
   const a=g.list[i],s=actors.get(a.id)||make(a,stamp>1);
   s.a=a;s.seen=stamp;
   // An interrupted conversation returns to neutral through ordinary pose
   // smoothing. Aiming/landing always takes precedence over an idle gesture.
   if(s.encounter&&time>=s.until)s.encounter=0;
   if(s.encounter&&(motion||g.end||g.after||g.danger||!still(s)||soft)){
    s.encounter=0;s.until=time;s.rest=Math.min(s.rest,time+.55)
   }
   if(s.arrive===time&&a.bow&&merged)newborn=s;
   if(a.hit!==s.lastHit){
    s.lastHit=a.hit;
    if(time-s.bump>.18){
     s.bump=time;s.force=.62+.46*unit(s.approach/700);
     if(!loud||loud.force<s.force)loud=s;
    }
   }
   s.approach=abs(a.vy)+.38*abs(a.vx);
  }
  if(actors.size!==g.list.length)for(const [id,s] of actors)if(s.seen!==stamp)actors.delete(id);
  if(toy){
   const {from,to,encounter}=toy;
   if(from.seen!==stamp||to.seen!==stamp||from.encounter!==encounter||to.encounter!==encounter)toy=null
  }
  if(g.ready){
   const recipient=hit||actors.get(hitId)?.a;
   receiverId=recipient?.k===g.current?recipient.id:-1;
   receiverX=g.aim
  }
  if(g.link||g.end)approachUntil=0;
  if(newborn){
   play(newborn,star?'shine':g.chain>1?'cheer':'bounce',3);
   answer(newborn,star?wonder:g.chain>1?celebrate:welcome,g.chain>1||star?93:48)
  }else if(loud&&loud.force>.7){
   // A proper landing is sometimes caught by a bigger neighbor.
   const pad=!soft&&!g.link&&time-sharedAt>1.2&&random()<.53?nearby(loud.a,loud,8,true):null;
   if(pad&&pad.a.y>loud.a.y+8&&pad.a.r>=loud.a.r*.85&&time>loud.until){
    play(pad,'scoop',2,loud,.04);play(loud,'lean',2,pad,.16);
    remember(loud,pad);sharedAt=lastNoise=time;responseId=pad.id
   }else answer(loud,welcome,55)
  }
  if(!motion&&time>=nextIdle&&quiet>.65&&!g.link&&!g.end){
   nextIdle=time+between(1.34,2.52);atmosphere()
  }
  lastTurn=g.turn;lastStar=total;lastChain=g.chain;lastLink=g.link
 }
 function animate(s,dt,dragging,reduced,response,fast){
  const p=s.pose,a=s.a,g=scene;
  const linked=g.link?.includes(a),target=dragging&&s.id===hitId;
  const ready=s.id===approachId&&time<approachUntil&&!dragging;
  const age=time-s.arrive,bump=time-s.bump;
  const speed=a.vy||0,falling=speed>135&&!g.link;
  if(time>=s.blinkAt){
   s.blinkEnd=time+between(.082,.154);
   s.blinkAgain=!s.blinkAgain&&random()<.13;
   s.blinkAt=s.blinkEnd+(s.blinkAgain?.14:between(2.18,7.6)/s.energy)
  }
  if(time>=s.checkAt){
   s.checkAt=time+between(.86,2.77)/s.energy;
   const other=g.list[(random()*g.list.length)|0];
   const scan=other&&other!==a&&random()<s.focus;
   s.glance=scan?sat((other.x-a.x)/75):between(-.43,.43);
   s.glanceY=scan?sat((other.y-a.y)/88):between(-.25,.23)
  }
  if(time-s.earAt>.34){s.earAt=time+between(2.5,9.1)/s.energy;s.earSide=random()<.5?-1:1}
  const ageEar=time-s.earAt, ear=ageEar>=0?sin(20*ageEar)*.51*(1-ageEar/.34):0;
  const breathe=sin(time*s.speed+s.phase);
  let lean=0,lift=0,ears=0,tail=.21*sin(s.phase+time*s.energy*1.94),l=0,r=0,face='open',mark='',alpha=0;
  let dx=0,reach=0,lx=s.glance,ly=s.glanceY,sideEar=0,squash=-.011*breathe,stretch=1;
  const active=time>=s.start&&time<s.until;
  const close=dragging?sat((g.aim-a.x)/76):0;
  if(dragging){lx=close*s.focus;ly=-s.focus*.85}
  if(active&&!falling&&(!dragging||s.rank>=2&&!target||s.rank===4)&&(!linked||s.rank>=4)){
   const k=s.kind,age=time-s.start,u=age/(s.until-s.start);
   const em=unit(Math.min(u*(s.rank===2?8:6)+(s.rank===4?.42:0),(1-u)*5)),f=em*s.gain;
   const wave=sin(age*10*s.rate),slow=sin(u*Math.PI),dir=s.sign;
   const buddy=actors.get(s.buddy);
   lx=buddy?sat((buddy.a.x-a.x)/64):.34*dir;
   ly=buddy?sat((buddy.a.y-a.y)/72):-.1;
   if(em>.38)face=gestures[k][0];
   if(iconId===s.id&&gestures[k][2]&&!toy&&!g.link&&(!dragging||s.rank===4)){mark=gestures[k][2];alpha=em;p.markLift=u*.55}
   let hand=0;
   switch(k){
    case 'five':{
     // Two paws meet on the same beat, even for differently sized cats.
     const meet=unit(1-abs(u-.48)*4),beat=meet*meet*(3-2*meet);
     hand=em*(.34+.66*unit((u-.12)*4));reach=beat;
     lean=dir*(.12*beat-.11*em*(1-beat));lift=-.08*beat;
     dx=dir*.078*beat;ears=beat*.76-em*.38;tail=wave*f;
     if(u>.43&&u<.55)face='squint';else if(u>.55&&em>.38)face='smile';break
    }
    case 'tip':{
     const tap=unit(sin(Math.PI*unit((u-.1)*1.8)));
     hand=em*(.66+.34*tap);reach=tap;lean=.14*dir*tap;dx=.088*dir*tap;
     tail=wave*f;lift=-.05*tap;sideEar=dir*.71*tap;break
    }
    case 'lap':case 'tuck':case 'pillow':{
     const top=k!=='pillow';
     lean=.205*dir*f;ears=f*.64;tail=.82*f;
     squash+=f*(top?.061:.085);lift=(top?.059:.026)*em;
     l=r=.29*f;
     if(k==='lap'){l+=(.36+.32*wave)*f;r+=(.36-.32*wave)*f}
     if(u<.28&&em>.38&&k==='tuck')face='yawn';
     break
    }
    case 'lean':case 'hug':case 'snuggle':case 'bonk':{
     const bump=k==='bonk';
     const close=bump?sin(Math.PI*unit((u-.08)*1.44)):em*(.9+.1*wave);
     lean=.214*dir*close;dx=dir*.092*close;ears=.66*close;
     hand=.76*close;reach=.7*close;
     lift=(bump?-.084:.045)*close;
     tail=.42*f*wave;squash+=.056*close;
     if(bump&&u>.41&&u<.52)face='squint';break
    }
    case 'groom':{
     const paw=.52+.44*sin(4*TAU*u);
     lean=dir*(.185+.045*wave)*em;dx=.078*dir*em;ears=.31*f;
     lift=-.064*paw*em;hand=.81*em;reach=paw*em;sideEar=dir*.38*em;
     if(paw<.43&&em>.38)face='purr';break
    }
    case 'shy':
     l=r=em;ears=.74*f;squash+=.072*f;lean=-.14*dir*f;
     if(u>.46&&em>.38){face='wink';if(dir<0)l=.1;else r=.1}
     break;
    case 'trill':
     lift=-.093*abs(wave)*em;lean=dir*.16*wave*f;ears=-.64*em;
     l=(.49+.46*wave)*f;r=(.49-.46*wave)*f;ly=-.72;break;
    case 'yawn':
     if(u>.4&&em>.38)face='sleep';
     l=r=.88*em*unit((.48-u)*6);lean=dir*.19*f*unit(u*3);ears=.71*f;
     squash+=(u<.32?-.073:.079)*em;tail=.8*f*slow;break;
    case 'roll':case 'shiver':
     lean=(k==='roll'?.213:.11)*f*wave;ears=wave*.64*em;l=r=.65*em;
     squash+=.062*f*abs(wave);lift=-.068*em*abs(wave);break;
    case 'copy':
     hand=em*(.78+.22*wave);reach=.69*em;lean=dir*.14*f;sideEar=wave*.84;break;
    case 'scoop':
     l=r=em;ears=.7*em;lean=dir*.13*f;squash+=.096*em;ly=-.9;
     if(u>.43&&em>.38)face='purr';break;
    case 'offer':case 'returnBall':{
     const sender=k==='offer',pass=ballTime(u);
     const take=sender?1-pass.x:pass.x;
     lx=dir*(.44+.5*(1-take));ly=.13-1.11*pass.height;
     hand=em*(.49+.51*take);reach=em*(.3+.68*take);
     lean=dir*(.056+.091*take)*em;lift=-.067*pass.height;
     tail=f*wave;ears=-.38*pass.height+.28*take;
     if(em>.38&&take>.82)face=sender?'smile':'wink';break
    }
    case 'knead': l=(.5+.47*wave)*f;r=(.5-.47*wave)*f;squash+=.035*f*abs(wave);ears=.3*f;break;
    case 'wash': hand=(.69+.3*wave)*f;lean=-.11*f*dir;ly=.48; if(wave<0)face='squint';break;
    case 'sneeze': squash+=(.12*wave)*f;ears=.83*f;lean=dir*.086*f;break;
    case 'catch': case 'wave': hand=(.76+.18*wave)*f;lean=-dir*.105*f;tail=.8*f*wave;break;
    case 'hide': l=r=.91*f;ears=.8*f;squash+=.075*f;break;
    case 'stretch': l=r=.55*f;ears=.62*f;squash-=.064*f;lean=.083*dir*f;break;
    case 'flop': case 'curl': case 'doze': ears=.7*f;squash+=.076*f;lean=.21*f*dir;tail=.77*f;break;
    case 'listen': case 'watch': case 'think': lean=dir*.184*f;sideEar=dir*.6*f;ly=buddy?ly:-.55;break;
    case 'nuzzle': case 'pat': case 'cuddle': lean=dir*.18*f*slow;tail=.61*wave*f;ears=.63*f;squash+=.046*f;hand=.44*f;break;
    case 'song': case 'echo': case 'chirp': hand=.62*f;lean=dir*.1*f;lift=-.065*f*abs(wave);ly=-.71;break;
    case 'sniff': case 'sneak': lean=.17*dir*f*(.7+.3*wave);sideEar=dir*.46*f;break;
    case 'peek': case 'greet': case 'pose': lean=dir*.135*f;lift=-.053*f;ears=-.54*f;if(k==='greet')hand=.68*f;break;
    case 'nod': case 'blush': lean=.12*dir*f;ears=.29*f;squash+=.081*f;break;
    case 'startle': case 'pounce': l=r=.87*f;lift=-.088*f;ears=-.92*f;ly=-.66;break;
    case 'giggle': case 'delight': case 'tickle': lean=.12*f*wave;l=r=.65*f;squash+=.064*f*abs(wave);tail=.71*f*wave;break;
    default: lift=-.05*f*slow;ears=-.65*f;l=r=.68*f;lean=.075*dir*f;
   }
   if(hand){if(dir<0)l=hand;else r=hand}
   l*=1.1;r*=1.1;
  }
  if(s.rank<4||!active){
   if(g.flying&&!dragging&&!soft&&s.a.y>135){
    const flight=g.flying,near=unit(1-abs(flight.x-s.a.x)/142);
    if(near>.08){
     lx=sat((flight.x-a.x)/86);ly=-.86;ears=-.53*near;
     const follow=sin(Math.PI*unit((flight.age/.39-.12*(1-near))*1.07));
     lift=-.05*follow*near;
     if(near>.52&&follow>.42)face='ooh'
    }
   }
   if(bump<.19){face='squint';ears=.62;mark=''}
   if(ready&&!falling&&bump>.2){
    face='wide';lx=sat((g.aim-a.x)/66);ly=-1;l=r=.72;ears=-.72;lean=lx*.09;mark=''
   }
   if(falling){face=a.fromJump?'smile':speed>390?'wide':'ooh';lx=sat(a.vx/200);ly=.95;l=r=.7;ears=.45;mark=''}
   if(linked||target){
    lx=linked?sat((g.aim-a.x)/90):close;ly=-1;
    const match=target&&a.k===g.current;
    face=linked?'smile':match?'wide':'open';ears=match||linked?-.74:-.32;
    if(linked&&!dragging&&quiet>.82&&!soft){
     // The two ends of the thread exchange occasional glances while waiting.
     const first=g.link[0]===a,other=g.link[first?1:0];
     const beat=(quiet+.2*s.focus)%4.4-(first?.04:.41);
     if(beat>.73&&beat<1.92){
      lx=sat((other.x-a.x)/42);ly=sat((other.y-a.y)/46);
      if(beat>1&&beat<1.7){face=first?'wink':'purr';ears=.47;tail=.66*lx}
     }
    }
    if(match||linked){
     const atStar=linked&&g.star!==undefined&&abs(g.aim-g.star)<=29;
     if(s.reached<0)s.reached=time;
     const wave=sin(Math.PI*unit((time-s.reached)/.4));
     l=r=atStar?.95:.53+.28*wave;lean=.094*lx;
     if(atStar)face='purr';
    }
   }
  }
  if(!(linked||target&&a.k===g.current))s.reached=-1;
  if((face==='open'||face==='wide')&&time<s.blinkEnd)face='blink';
  if(g.end==='win'||g.after>.46){face='sleep';ears=.52;mark='';l=r=0}
  if(reduced){
   Object.assign(p,neutral);p.face=face==='blink'?'open':face;
   p.mark=mark;p.markAlpha=mark?1:0;return
  }
  if(bump<.24)squash+=sin(bump*26)*.16*(1-bump/.24)*s.force;
  if(age<.24)stretch=1-.35*Math.cos(age*20)*(1-age/.24)**2;
  if(falling)squash-=unit(speed/800)*.082;
  p.look+=(sat(lx)-p.look)*fast;p.lookY+=(sat(ly)-p.lookY)*fast;
  p.earL+=(sat(ears+sideEar+(s.earSide<0?ear:0))-p.earL)*fast;
  p.earR+=(sat(ears-sideEar+(s.earSide>0?ear:0))-p.earR)*fast;
  p.tail+=(tail-p.tail)*response;p.pawL+=(unit(l)-p.pawL)*response;p.pawR+=(unit(r)-p.pawR)*response;
  if(ready||target||linked||falling||g.end||g.after>.46){reach=dx=0}
  p.reachL+=((s.sign<0?unit(reach):0)-p.reachL)*fast;
  p.reachR+=((s.sign>0?unit(reach):0)-p.reachR)*fast;
  p.dx+=(dx-p.dx)*response;
  p.tilt+=(lean-p.tilt)*response;p.dy+=(lift-p.dy)*response;
  p.scaleX=(1+squash)*stretch;p.scaleY=(1-squash)*stretch;
  p.face=face;p.mark=mark;p.markAlpha=mark?alpha:0;if(!mark)p.markLift=0;
 }
 function update(g,dt,dragging=false,reduced=false,hit){
  if(scene!==g){
   if(scene)reset();
   scene=g;lastTurn=g.turn;lastChain=g.chain;lastStar=prizes(g);lastLink=g.link
  }
  dt=Number.isFinite(dt)?Math.min(.25,Math.max(0,dt)):0;
  time+=dt;stamp++;quiet+=dt;
  soft=reduced;onScene(g,dragging,hit);
  const response=1-Math.exp(-dt*17),fast=1-Math.exp(-dt*27);
  for(const s of actors.values())animate(s,dt,dragging,reduced,response,fast)
 }
 // A single scrap of yarn crosses from paw to paw and back. Its route
 // belongs to the two actors, never to the physics board or the saved game.
 const ball={x:0,height:0};
 function ballTime(u){
  const t=unit((u-.155)/.69)*2,j=t>1?2-t:t;
  ball.x=j*j*(3-2*j);ball.height=4*j*(1-j);return ball
 }
 function draw(c){
  if(!toy||typeof Art==='undefined'||!Art.yarn)return;
  const {from,to,at,end}=toy,u=unit((time-at)/(end-at));
  const strength=unit(Math.min(u,1-u)*7);
  const a=from.a,b=to.a,dir=from.sign,pass=ballTime(u);
  const ax=a.x+a.r*.87*dir,bx=b.x-b.r*.87*dir;
  const ay=a.y+a.r*.225,by=b.y+b.r*.225;
  const x=ax+(bx-ax)*pass.x,y=ay+(by-ay)*pass.x-(Math.max(a.r,b.r)*1.21+19)*pass.height;
  const size=Math.max(5.4,Math.min(8.7,(a.r+b.r)*.115));
  c.save();c.globalAlpha*=strength;
  const path=dir*(u<.5?1:-1);
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x-7*path,y+10,x-14*path,y+1,x-16*path,y+8);
  c.strokeStyle='#f8be5b';c.lineWidth=1.6;c.stroke();
  Art.yarn(c,x,y,size,dir*TAU*pass.x);c.restore()
 }
 function pose(a){return actors.get(a?.id??a)?.pose||neutral}
 reset();
 return {update,reset,pose,trigger,draw};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Life;
