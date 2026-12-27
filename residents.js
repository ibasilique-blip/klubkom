/* A little neighbourhood. Residents have their own clocks and walk on the
   actual street graph. The camera only culls their drawing and hit targets. */
const Residents=(()=>{
'use strict';
const {min,max,abs,hypot,sin,cos,PI}=Math;
const unit=v=>max(0,min(1,v)),smooth=v=>(v=unit(v),v*v*(3-2*v));
const mix=(x,y,k)=>x+(y-x)*k,dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
function street(start,end,handles){
 const [p,q]=handles,points=[start];
 for(let i=1;i<16;i++){
  const t=i/16,u=1-t;
  points.push([0,1].map(j=>u*u*u*start[j]+3*u*u*t*p[j]+3*u*t*t*q[j]+t*t*t*end[j]))
 }
 return [...points,end]
}
// Round the corners at the junctions. Keep cumulative arc length so stride
// and pace are independent of frame rate, turning radius and hill steepness.
function path(points){
 const out=[];
 let length=0,last;
 function add(p){
  const step=last?dist(last,p):0;
  if(last&&step<.01)return;
  out.push({x:p[0],y:p[1],s:length+=step});
  last=p
 }
 add(points[0]);
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],m=dist(a,b),n=dist(b,c);
  if(min(m,n)<18){add(b);continue}
  const r=min(19,m*.39,n*.39);
  const x=mix(b[0],a[0],r/m),y=mix(b[1],a[1],r/m),u=mix(b[0],c[0],r/n),v=mix(b[1],c[1],r/n);
  for(let j=0;j<=5;j++){
   const k=j/5,h=1-k;
   add([h*h*x+2*k*h*b[0]+k*k*u,h*h*y+2*k*h*b[1]+k*k*v])
  }
 }
 add(points[points.length-1]);
 return {out,length,index:1,s:0}
}
// Returning from a house or a quiet visit resumes the same neighbours, in
// the same places. Never retain DOM, audio, callbacks or the old camera.
const streetsByAlbum=new WeakMap();
function create(opt,nodes){
 const {districts,levels,album,reduced}=opt;
 let {medals={},special=-1}=opt;
 const key=Object.keys(album).join(',')+'|'+districts.map(d=>+d.open).join('')+'|'+!!reduced;
 const old=streetsByAlbum.get(album);
 if(!opt.random&&old&&old.nodes===nodes&&old.key===key)return old.resume(medals,special);
 const rnd=opt.random||Math.random,random=(a,b)=>a+rnd()*(b-a);
 const lanes=nodes.slice(0,-1).map((a,i)=>street(a.join,nodes[i+1].join,a.toNext));
 const alleys=nodes.map(n=>street(n.door,n.join,n.branch));
 const gardens=nodes.map(n=>street(n.join,n.yard,n.garden));
 const homes=districts.map(({first,size})=>Array.from({length:size},(_,i)=>first+i).filter(i=>album[i]));
 const actors=[],visible=[],pairs=[];
 // List each walker in the bands within greeting distance. Filling them
 // in actor order keeps the same first neighbour and choice of playmate.
 const bands=new Map(),reach=63,band=y=>Math.floor(y/(2*reach));
 let prev=null,time=0;
 const spot=(i,side)=>[nodes[i].yard[0]+side*21+random(-4,4),nodes[i].yard[1]+random(-7,9)];
 const setCat=(a,id)=>{
  a.id=id;a.soul=Soul.get(id);a.seed=6.28*a.soul.offset;
  a.nextMeet=time+random(.45,3.8);a.rounds=0;a.waitedAtHome=time
 };
 // Two places per house. A kitten in the doorway cannot replace a kitten
 // in the garden. Only the invisible indoor occupant can take a new turn.
 const newcomers=districts.findIndex((d,i)=>d.current&&d.open&&!homes[i].length);
 for(const [home,queue] of homes.entries()){
  if(!queue.length)continue;
  const ids=queue.slice();
  const recent=ids.includes(special)?special:ids.at(-1);
  ids.unshift(ids.splice(ids.indexOf(recent),1)[0]);
  for(let k=ids.length-1;k>1;k--){
   const j=1+Math.floor(rnd()*k);
   [ids[j],ids[k]]=[ids[k],ids[j]]
  }
  const slots=min(2,ids.length);
  for(let j=0;j<slots;j++){
   // On arrival in a newly opened neighbourhood, a previous neighbour can
   // already be exploring the next courtyard. It will walk all the way home.
   const guest=home+1===newcomers&&j===slots-1&&ids.length>1;
   const at=guest?newcomers:home,n=nodes[at];
   const wandering=!!j&&!reduced&&!guest&&rnd()<.82;
   const start=wandering?(rnd()<.54?n.step:n.join):spot(at,j?1:-1);
   const a={home,at,group:ids.filter((_,k)=>k%slots===j),turn:0,
    x:start[0],y:start[1],alpha:1,walk:0,vx:0,vy:0,foot:0,
    dx:0,dy:0,ox:0,oy:0,ear:0,look:0,lookY:0,attention:0,
    side:j?1:-1,wait:reduced?Infinity:wandering?random(.18,2.1):random(2,5.6),
    route:null,room:false,pair:null,near:null,rest:'sniff',last:'',newcomer:wandering,guide:guest?newcomers:-1};
   setCat(a,a.group[0]);
   if(!wandering&&!reduced){a.hold=a.wait;a.rest=rnd()<.48?'sniff':rnd()<.5?'yarn':'moth'}
   actors.push(a)
  }
 }
 function travel(a,to,room=false,ramble=false){
  const h=nodes[a.at],dest=nodes[to],points=[[a.x,a.y]],fromRoom=a.room;
  if(fromRoom)points.push(...alleys[h.id].slice(1));
  else if(dist(points[0],h.step)<1)points.push(...alleys[h.id].slice(10));
  else if(dist(points[0],h.join)>10)points.push(...gardens[h.id].slice(0,12).reverse());
  const delta=Math.sign(to-a.at);
  for(let i=a.at;i!==to;i+=delta){
   const lane=lanes[min(i,i+delta)];
   if(delta>0)for(let k=1;k<lane.length;k++)points.push(lane[k]);
   else for(let k=lane.length-2;k>=0;k--)points.push(lane[k])
  }
  if(room)points.push(...alleys[to].slice(0,-1).reverse());
  else{
   if(ramble){
    const c=nodes[to];
    points.push([c.step[0]+22*c.side,c.step[1]+random(-2,3)],[c.join[0],c.join[1]+9]);
   }
   const other=actors.find(b=>b!==a&&b.alpha>.5&&abs(b.x-dest.yard[0])<34&&abs(b.y-dest.yard[1])<24);
   if(other)a.side=other.x>=dest.yard[0]?-1:1;
   else if(!fromRoom&&to===a.at)a.side*=-1;
   points.push(...gardens[to].slice(1,12),spot(to,a.side))
  }
  // Leave room to round each turn at the square, even on paths
  // sampled every few points. This avoids turning in place at a fork.
  const route=path(points.filter((p,i)=>i===0||i===points.length-1||p===h.join||p===dest.join||
   (dist(p,h.join)>=19&&dist(p,dest.join)>=19)));
  if(route.length<1){a.wait=.25;return}
  const run=ramble||rnd()<.15+.37*a.soul.energy;
  Object.assign(route,{fromRoom,to,room,run,speed:random(40,54)+a.soul.energy*26+(run?35:0),toy:ramble?(rnd()<.5?'yarn':'moth'):''});
  a.route=route;a.room=false;a.rest='';a.wait=0;a.newcomer=false
 }
 function choose(a){
  const home=a.home,at=a.at;
  if(a.room){
   if(home===at&&a.group.length>1){
    a.turn=(a.turn+1)%a.group.length;
    setCat(a,a.group[a.turn])
   }
   travel(a,a.guide>=0?a.guide:at===home||rnd()<.50?at:home);return
  }
  if(a.newcomer){travel(a,at);return}
  if(a.guide===at){
   if(a.rounds++<2)travel(a,at,false,true);
   else travel(a,home,true);
   return
  }
  if(at!==home){
   if(homes[at].length&&!a.visited&&rnd()<.80)travel(a,at,true);
   else travel(a,home,a.group.length>1||rnd()<.42);
   return
  }
  a.visited=false;
  const streets=[];
  for(const d of [-1,1,-2,2]){
   const j=home+d;
   if(!districts[j]?.open||!homes[j].length&&j!==newcomers)continue;
   if(abs(d)===2&&(!districts[home+d/2].open||rnd()>.27))continue;
   // Do not turn the neighbours' gardens into queues.
   if(actors.filter(b=>!b.room&&(b.route?.to??b.at)===j&&!b.route?.room).length<3)streets.push(j)
  }
  if(a.rounds>=2||a.rounds&&(rnd()<.58||time-a.waitedAtHome>20)){travel(a,home,true);return}
  a.rounds++;
  if(streets.length&&rnd()<.76){
   const j=streets[Math.floor(rnd()*streets.length)];
   travel(a,j,!!homes[j].length&&rnd()<.47)
  }else travel(a,home,false,true)
 }
 function advance(a,dt){
  const p=a.route;
  if(!p){
   if((a.wait-=dt)<=0)choose(a);
   return
  }
  const ramp=.48+.52*smooth(min(p.s,p.length-p.s)/23);
  let speed=p.speed*ramp*(a.attention>.68?.5:1);
  if(p.fromRoom&&p.s<55||p.room&&p.length-p.s<55)speed=min(48,speed);
  const step=min(p.length-p.s,speed*dt);
  p.s+=step;
  while(p.out[p.index].s<p.s&&p.index<p.out.length-1)p.index++;
  const b=p.out[p.index],q=p.out[p.index-1],k=unit((p.s-q.s)/(b.s-q.s));
  a.x=mix(q.x,b.x,k);a.y=mix(q.y,b.y,k);
  a.alpha=p.room?smooth((p.length-p.s)/59):p.fromRoom?smooth(p.s/59):1;
  a.vx=(b.x-q.x)/(b.s-q.s);a.vy=(b.y-q.y)/(b.s-q.s);
  a.walk=unit(speed/57);a.foot+=step*(p.run?.175:.194);
  if(p.s<p.length-.001)return;
  a.at=p.to;a.route=null;a.room=p.room;
  if(a.room){
   a.alpha=0;a.visited=a.at!==a.home;
   a.wait=a.visited?random(2.1,4.6):actors.length===1?1.12:random(.9,2.4);
   if(!a.visited){a.rounds=0;a.waitedAtHome=time}
  }else{
   a.alpha=1;
   const pose=rnd();
   a.rest=pose<.15+.1*a.soul.gentle?'nap':pose<.56?'sniff':pose<.77?'yarn':'moth';
   if(a.rest===a.last)a.rest='sniff';
   a.last=a.rest;
   a.wait=random(2.6,5.25)+a.soul.gentle*(a.rest==='nap'?2.9:1);
   a.hold=a.wait
  }
 }
 function meet(a,b){
  const choices=['cuddle','paws','yarn','moth','surprise','flower'];
  if(a.soul.energy+b.soul.energy>1.3)choices.push('surprise','yarn');
  if(a.soul.gentle+b.soul.gentle>1.46)choices.push('cuddle','nap');
  const lawn=!a.route&&!b.route&&a.at===b.at&&!a.newcomer&&!b.newcomer;
  let kind=lawn&&rnd()<.44?'chase':choices[Math.floor(rnd()*choices.length)];
  if(kind===a.lastMeet||kind===b.lastMeet)kind=choices[(choices.indexOf(kind)+2)%6];
  const duration=(kind==='chase'?3.74:kind==='nap'?4.4:kind==='cuddle'?2.95:kind==='yarn'?3.45:2.55)+rnd()*.45;
  const pair={a,b,kind,start:time,duration};
  pairs.push(pair);
  for(const cat of [a,b]){
   cat.pair=pair;cat.lastMeet=kind;cat.nextMeet=time+duration+random(4.5,8);
   cat.ear=1
  }
 }
 function update(dt,cursor){
  time+=dt;
  for(let i=pairs.length-1;i>=0;i--){
   const p=pairs[i];
   if(time>=p.start+p.duration){
    p.a.pair=p.b.pair=null;pairs.splice(i,1)
   }
  }
  for(const row of bands.values())row.length=0;
  for(let i=0;i<actors.length;i++){
   const a=actors[i];
   const attention=cursor&&!a.room?unit(1.28-hypot(cursor.x-a.x,cursor.y-a.y+17)/96):0;
   a.attention=mix(a.attention,attention,1-Math.exp(-dt*12));
   if(!a.pair)advance(a,dt);
   if(!a.route||a.pair)a.walk=max(0,a.walk-dt*7);
   a.dx=a.dy=0;a.ear=max(0,a.ear-dt*1.35);a.near=null;
   if(a.alpha<.5)continue;
   const last=band(a.y+reach);
   for(let k=band(a.y-reach);k<=last;k++){
    let row=bands.get(k);
    if(!row){row=[];bands.set(k,row)}
    row.push(i)
   }
  }
  // Encounters are caused by proximity, independent of scrolling. Walkers
  // who do not stop to play give each other room at a crossing.
  for(let i=0;i<actors.length-1;i++){
   const a=actors[i];
   if(a.alpha<.5)continue;
   for(const j of bands.get(band(a.y))){
    if(j<=i)continue;
    const b=actors[j],x=b.x-a.x,y=b.y-a.y;
    if(abs(y)>reach||abs(x)>reach)continue;
    const d=hypot(x,y);
    if(d>reach)continue;
    if(!a.near)a.near=b;
    if(!b.near)b.near=a;
    if(a.pair&&a.pair===b.pair)continue;
    if(!a.pair&&!b.pair&&a.alpha>.995&&b.alpha>.995&&
       time>=max(a.nextMeet,b.nextMeet)&&abs(x)>26&&abs(y)<21&&d<49&&
       (!a.route||!b.route||a.vx*b.vx<.3)){
     meet(a,b);continue
    }
    if(d>=53)continue;
    // Step perpendicular to relative movement. The direction is chosen
    // from the existing gap between the two walkers, so they don't trade
    // sides on a curve or slide through each other on a diagonal lane.
    const vx=a.vx*a.walk-b.vx*b.walk,vy=a.vy*a.walk-b.vy*b.walk;
    const v=hypot(vx,vy);
    let nx=v>.14?-vy/v:d>.1?x/d:0,ny=v>.14?vx/v:d>.1?y/d:1;
    const side=nx*x+ny*y;
    const w=smooth((53-d)/30)*max(0,34-abs(side))*.51*(side<0?-1:1);
    a.dx-=nx*w;b.dx+=nx*w;
    a.dy-=ny*w;b.dy+=ny*w;
   }
  }
  const ease=1-Math.exp(-dt*11);
  for(const a of actors){
   const dx=max(-15,min(15,a.dx)),dy=max(-14,min(14,a.dy));
   a.ox=mix(a.ox,dx,ease);a.oy=mix(a.oy,dy,ease);
   const friend=a.pair?(a.pair.a===a?a.pair.b:a.pair.a):a.near;
   const look=friend?Math.sign(friend.x-a.x):a.route?a.vx:sin(time*.88+a.seed)*.58;
   const gaze=friend?max(-.8,min(.8,(friend.y-a.y)/35)):a.route?a.vy*.5:0;
   a.look=mix(a.look,look,ease);a.lookY=mix(a.lookY,gaze,ease)
  }
 }

 const toys=[];
 function prop(c,kind,x,y,r,spin,opacity){
  const {draw,circ,glint,line,heart}=Art;
  c.save();c.globalAlpha*=unit(opacity);c.translate(x,y);c.rotate(spin);
  const gold='#ffd977',edge='#723e57',cream='#fff0cc',peach='#ff9480';
  if(kind==='cuddle'||kind==='paws')heart(c,0,0,r,peach,cream,1.9);
  else if(kind==='surprise')glint(c,0,0,r,gold);
  else if(kind==='nap'){
   circ(c,0,0,r,'#cae9ee42','#fff4dcb8',.8);
   circ(c,-r*.31,-r*.31,.8,cream)
  }else if(kind==='moth'){
   c.scale(r/8*(.75+.25*cos(time*17)),r/8);
   for(let d of [-1,1]){
    c.save();c.scale(d,1);
    draw(c,'M0 -1Q6 -12 9 -5Q11 0 5 1Q9 5 4 6Q1 7 0 3Z',gold,edge,1.3);
    circ(c,5,-3,1.8,cream);circ(c,3,3,1.45,peach);c.restore()
   }
   line(c,0,-3,0,4,edge,2)
  }else if(kind==='yarn'){
   c.scale(r/8,r/8);
   draw(c,'M-2 6Q4 12 10 5Q15 1 17 6',null,edge,2.4);
   draw(c,'M-2 6Q4 12 10 5Q15 1 17 6',null,'#ffd7aa',1.25);
   Art.yarn(c,0,0,8)
  }else if(kind==='flower'){
   for(let j=0;j<5;j++){
    c.rotate(PI*.4);circ(c,0,r*.58,r*.45,cream,'#97566a',.9,r*.55)
   }
   circ(c,0,0,r*.5,gold,edge,.9)
  }
  c.restore()
 }
 function animate(a,cursor){
  const mobile=!reduced,clock=mobile?time:0,k=a.soul;
  const r=17.8+(a.id%4)*.43+2*a.attention,phase=clock*k.breath+a.seed;
  let x=a.x+a.ox,y=a.y+a.oy,walking=a.walk,fast=a.route?.run;
  let stride=sin(a.foot)*walking,hop=abs(stride)*(fast?4.6:2.5);
  const lean=a.look*.10*walking;
  let angle=lean+.073*stride,sy=1+abs(stride)*.043;
  let left=max(0,stride*.9),right=max(0,-stride*.9);
  let look=a.look*.8,lookY=a.lookY,face='open',sleepy=false;
  if(a.pair){
   const {a:first,b:second,start,duration,kind}=a.pair;
   const self=a===first,b=self?second:first;
   const t=unit((time-start)/duration),u=smooth(t*5)*smooth((1-t)*5);
   const cx=(first.x+second.x)*.5,cy=(first.y+second.y)*.5;
   const dir=Math.sign(b.x-a.x);
   const close=kind==='cuddle'||kind==='nap',jump=kind==='surprise';
   const gap=close?15:kind==='paws'?16.7:20.5;
   x=mix(x,cx-dir*gap,u);y=mix(y,cy+(self?1:-1),u);
   angle=mix(angle,dir*(close?.20:.11),u);
   look=mix(look,dir,u);lookY=mix(lookY,0,u);
   const pass=sin(PI*t*4),receive=self?max(0,pass):max(0,-pass);
   let raised=0;
   if(kind==='chase'){
    // A broad loop on a lawn, a small separation at the crossing. Both
    // finish beside their original partners and resume their own route.
    const d=t*PI*2,side=Math.sign(first.x-second.x),x0=side*cos(d),y0=side*sin(d);
    const speed=smooth(t*9)*smooth((1-t)*9);
    const sign=self?1:-1;
    x=mix(x,cx+sign*x0*26,u);y=mix(y,cy+sign*y0*15,u);
    stride=sin(d*9+(self?0:PI*.5))*speed;
    angle=-sign*y0*.18+stride*.068;hop+=abs(stride)*4.4;
    look=mix(look,-sign*y0,u);lookY=mix(lookY,sign*x0*.54,u);
    left=max(0,stride*.8);right=max(0,-stride*.8);
    if(u>.3)face=self?'smile':'wide';
    if(self)toys.push(['moth',cx+side*25*cos(d+.82),cy-25+side*18*sin(d+.82),6,.55*y0,speed])
   }else if(close){
    sleepy=kind==='nap'&&u>.65;
    if(u>.33)face='purr';
    sy-=u*.08;
    if(self){
     const f=unit((t-.18)*1.6);
     toys.push([kind,cx+3*sin(f*PI*2),cy-35-16*f,3.8+2.6*f,.07*sin(8*t),sin(PI*f)])
    }
   }else if(kind==='paws'){
    raised=u*(.62+.38*cos(t*PI*10));
    angle+=u*dir*.11;hop+=u*2.7;
    if(u>.45)face=self?'smile':'wink';
    if(self)toys.push([kind,cx,cy-31-t*16,5.9,-.08,u])
   }else if(jump){
    const j=max(0,sin((t-(self?.08:.30))*4*PI));
    hop+=j*11*u;sy+=j*.08*u;left=right=j*u;
    if(u>.5)face=j>.4?'joy':'wide';
    if(j>.12)toys.push(['surprise',x+dir*11,y-42-hop,6,0,j*u])
   }else if(kind==='yarn'){
    raised=u*receive;lookY+=u*.49;
    if(u>.5)face=receive>.3?'wink':'open';
    if(self)toys.push([kind,cx-dir*14*cos(t*PI*4),cy-5-abs(pass)*10,6.6,pass*1.1,u])
   }else if(kind==='flower'){
    raised=u*(self?.91:.64);lookY-=u*.24;
    if(u>.6)face=self?'smile':'purr';
    if(self)toys.push([kind,cx-dir*11*cos(t*PI),cy-16-11*sin(PI*t),6.6,-dir*.47*cos(t*PI),u])
   }else{
    raised=u*(.54+.46*sin(t*PI*7));lookY-=u*.92;
    hop+=u*3.2*max(0,self?pass:-pass);
    if(u>.6)face=raised>.6?'wide':'ooh';
    if(self)toys.push(['moth',cx+20*pass,cy-44-5*cos(PI*t*7),6.5,.4*cos(PI*t*4),u])
   }
   if(dir>0)right=max(right,raised);else left=max(left,raised)
  }else if(a.route?.toy&&a.alpha>.995&&mobile){
   const {toy,s,length}=a.route,u=s/length;
   const f=smooth(u*8)*smooth((1-u)*7);
   if(toy==='moth')lookY-=f*.71;
   toys.push([toy,x+a.vx*24,y-(toy==='moth'?33+5*sin(phase*3):6),6,Math.sin(phase*2)*.75,f])
  }else if(!a.route&&a.hold&&!a.newcomer&&mobile){
   const t=unit(1-a.wait/a.hold),u=smooth(t*5)*smooth((1-t)*6)*(1-a.attention);
   if(a.rest==='nap'){
    sleepy=u>.58;angle-=.23*u;sy-=.14*u;
    const d=(t*2)%1;
    toys.push(['nap',x+13+sin(d*3)*4,y-31-16*d,2+2*d,.17,u*sin(PI*d)])
   }else if(a.rest==='sniff'){
    const n=(.46-.45*cos(t*PI*6))*u;
    lookY+=.86*n;sy-=.06*n;angle+=.07*n
   }else{
    const fly=a.rest==='moth',d=sin(PI*t*(fly?3:4)),side=Math.sign(d);
    const reach=unit(2-abs(d)*1.7)*u;
    look=mix(look,d,u);lookY=mix(lookY,fly?-.98:.84,u);
    angle+=d*u*.12;
    if(fly)hop+=reach*6;
    if(side>0)right=reach;else left=reach;
    if(reach>.7)face=fly?'wide':'wink';
    toys.push([a.rest,x+23*d,y-(fly?44+5*cos(PI*t*6):5),6,d,u])
   }
  }
  if(cursor&&a.attention>.01){
   const weight=a.attention;
   look=mix(look,Math.sign(cursor.x-x),weight);
   lookY=mix(lookY,Math.sign(cursor.y-y+17),weight);
   if(weight>.56){face='smile';sleepy=false;right=max(right,weight*.84)}
  }
  const neighbor=a.pair||a.near;
  const pose=Soul.blend(a.id,'town',clock,{near:!!neighbor,dir:Math.sign(look),interest:a.attention,walk:walking,sleepy,reduced},
   {sleep:sleepy,face,look,lookY,tilt:angle,scaleX:1+(1-sy)*.38,scaleY:sy,
    earL:a.ear*.47,earR:a.ear*.24,tail:mobile?.47*sin(clock*2.66+a.seed):0,pawL:left,pawR:right});
  const center=y-r*.88-hop+(1-sy)*r;
  return {x,y:center,ground:y,r,pose,id:a.id,alpha:a.alpha,hop}
 }
 function paintCat(c,q){
  const {x,y,ground,r,pose,id,alpha,hop}=q,{circ,glint,cat,star}=Art;
  c.save();c.globalAlpha*=alpha;
  // Cast to the north-east, like the painted sunlight on the buildings.
  const contact=r*(1-min(.4,hop*.019));
  circ(c,x+r*.37,ground-r*.14,contact*1.2,'#38284319',null,0,r*.43);
  circ(c,x+r*.25,ground-r*.09,contact,'#32233825',null,0,r*.33);
  circ(c,x,ground,contact*.8,'#39233745',null,0,r*.22);
  pose.scarf=id===special;
  cat(c,levels[id].cat,x,y,r,pose);
  if(medals[id]){
   c.translate(x,y+(pose.dy||0)*r);c.rotate(pose.tilt);
   c.scale((pose.scaleX||1)*r/18,(pose.scaleY||1)*r/18);
   star(c,-12,11,5.7,'#ffd76c','#995035',-.31);glint(c,-13,10,2.2,'#ffffcd')
  }
  c.restore()
 }
 function paint(c,t,view,cursor,height=577,greet=null){
  const dt=prev==null?0:min(.12,max(0,t-prev));prev=t;
  if(!reduced)update(dt,cursor);
  visible.length=toys.length=0;
  for(const a of actors){
   if(a.room||a.alpha<=.005||a.y<view-40||a.y>view+height+40)continue;
   const before=toys.length,q=animate(a,cursor);
   if(greet&&q.id===0)toys.length=before;
   visible.push(q)
  }
  visible.sort((a,b)=>a.ground-b.ground);
  for(const q of visible){greet?.(q);paintCat(c,q)}
  for(const toy of toys)if(toy[5]>.01)prop(c,...toy)
 }
 function hit(x,y,r=26){
  let nearest=r,id=-1;
  for(const q of visible){
   if(q.alpha<.5)continue;
   const d=hypot(q.x-x,q.y-y);
   if(d<nearest){nearest=d;id=q.id}
  }
  return id
 }
 // A passing face should not disappear behind a house label. Use
 // continuous distance and the same opacity that paints arrivals.
 function overlap(cx,cy,half){
  let value=0;
  for(const q of visible){
   const gapX=max(0,abs(q.x-cx)-half),gapY=max(0,abs(q.y-cy)-10);
   const near=1-smooth((hypot(gapX,gapY)-q.r*.18)/(q.r*.96));
   value=max(value,near*q.alpha)
  }
  return value
 }
 const scene={paint,hit,overlap};
 if(!opt.random)streetsByAlbum.set(album,{key,nodes,resume(badges,scarf){
  medals=badges;special=scarf;prev=null;return scene
 }});
 return scene
}
return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Residents;
