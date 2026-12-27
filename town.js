const Town=(()=>{
'use strict';
const {box,circ,line,glint,sticker}=Art;
const W=376,H=550,I='#182d40',S='#311e37',cream='#ffedbb',gold='#ffd063',rose='#ff8582';
const {sin,cos,PI,max,min,abs}=Math,clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
// World units are half a source pixel. The twelve landmarks still use the
// original coast, their own approach paths, the parks and roof lighting.
const zones=[10,15,15,15],pitch=166,oldSpan=587;
const spans=zones.map(n=>oldSpan+pitch*(n-3)),height=spans.reduce((a,b)=>a+b,0);
const starts=spans.map((_,p)=>spans.slice(p+1).reduce((a,b)=>a+b,0));
const adj=p=>starts[p],end=p=>starts[p]+spans[p];
const districtAt=y=>y<starts[2]?3:y<starts[1]?2:y<starts[0]?1:0;
const firstDoor=[0,10,25,40];
const nodes=Streets.houses.map(h=>{
 const {page,id,landmark}=h;
 const lower=Streets.houses[id-1];
 const inherit=landmark<0&&lower.landmark>=0&&lower.page===page?lower.landmark+1:landmark<0&&id===firstDoor[page]?page*3:landmark;
 const side=inherit<0?((id+(id>=9?1:0))%2?-1:1):(inherit%2?-1:1);
 const row=firstDoor[page]+zones[page]-id-1;
 const count=Streets.houses.slice(firstDoor[page],id).filter(b=>b.landmark<0).length;
 const x=188-side*92,y=adj(page)+161+pitch*row;
 const offset=inherit>=0?[17,23,18,21,25,16,19,24,20,18,23,18][inherit]:14+(id*73%14);
 const jy=y+(inherit>=0?[52,48,53][inherit%3]:48+(id*31%7));
 const door=[x,y-8],join=[188+side*offset,jy],yard=[188+side*97,y+5];
 const branch=[[x,jy-4],[x+36*side,jy]];
 const garden=[[join[0]+33*side,jy],[yard[0]-17*side,y+26]];
 return {...h,x,y,row,count,side,door,join,yard,branch,garden}
});
const icons=nodes.filter(n=>n.landmark>=0);
// Interpolate x over the whole uphill walk. The same cubic control points
// drive the paving, the centre line of each bridge and the residents' feet.
function curve(a,handles,b,t){
 const u=1-t;
 return a.map((v,i)=>u*u*u*v+3*t*u*u*handles[0][i]+3*u*t*t*handles[1][i]+t*t*t*b[i])
}
for(const n of nodes)n.step=curve(n.door,n.branch,n.join,.55);
const sidewalks=nodes.map(n=>'M'+n.door.join(' ')+'C'+[...n.branch,n.join].flat().join(' '));
function spline(){
 // A clamped cubic spline gives matching slope and curvature even where
 // the intervals get longer at a stream. Solve for the street tangents.
 const x=i=>nodes[i].join[0],gap=i=>nodes[i].join[1]-nodes[i+1].join[1];
 const last=nodes.length-1,s=[0],u=[0];s[last]=0;
 for(let i=1;i<last;i++){
  const a=gap(i-1),b=gap(i),d=2*(a+b)-b*u[i-1];
  u[i]=a/d;
  s[i]=(3*(b*(x(i)-x(i-1))/a+a*(x(i+1)-x(i))/b)-b*s[i-1])/d
 }
 for(let i=last-1;i>=0;i--){
  s[i]-=u[i]*s[i+1];
  const a=nodes[i],b=nodes[i+1],h=gap(i)/3;
  a.toNext=[[x(i)+s[i]*h,a.join[1]-h],[x(i+1)-s[i+1]*h,b.join[1]+h]]
 }
}
spline();
const roads='M'+nodes[0].join.join(' ')+nodes.slice(0,-1).map((n,i)=>'C'+[...n.toNext,nodes[i+1].join].flat().join(' ')).join('');
let cleanup=null,slide=null,locate=null,display=null;
function stop(){if(cleanup)cleanup();cleanup=slide=locate=display=null}
function labels(on){display?.(!!on)}
function move(page){if(slide&&Number.isInteger(page)&&page>=0&&page<4)slide(page)}
function focus(id){if(Number.isInteger(id)&&nodes[id])locate?.(nodes[id])}
// The artist's camera is orthographic. The miniature extends beyond both
// ends of the journey and has 322 points of real coastline on either side.
// The renderer, walking splines, hit areas and postcard crop share map units.
const atlas=typeof Image==='undefined'?null:new Image();
if(atlas)atlas.src='map.webp?v=9';
const ready=()=>!!atlas&&atlas.complete!==false&&(atlas.naturalWidth||atlas.width)>0;
// The artwork spans 19,556 source pixels vertically. Retain full-size
// images only around the viewport. A small overview covers fast flights
// and uncached visits. All images share world coordinates to the half pixel.
const band=400,bleed=146,total=height+2*bleed,stripCount=Math.ceil(total/band);
const decoded=pic=>!!pic&&pic.complete!==false&&(pic.naturalWidth||pic.width)>0;
function sheet(name,notify){
 if(typeof Image==='undefined')return null;
 const pic=new Image();
 pic.decoding='async';
 if(notify)pic.onload=notify;
 pic.src=name+'.webp?v=13';
 return pic
}
const overview=sheet('bay');
function afterLoad(fn){
 if(ready())return ()=>{};
 atlas?.addEventListener?.('load',fn,{once:true});
 return ()=>atlas?.removeEventListener?.('load',fn)
}
function seascape(c,margin,width,top,h,detail){
 const edge=min(margin,322),bottom=top+h;
 if(top< -bleed||bottom>height+bleed||margin>322){
  c.fillStyle='#479ea9';c.fillRect(-margin,top,width,h)
 }
 const first=max(0,Math.floor((top+bleed)/band));
 const last=min(stripCount-1,Math.ceil((bottom+bleed)/band)-1);
 let simple=false;
 for(let i=first;i<=last;i++){
  const a=i*band-bleed,y=max(top,a),b=min(bottom,a+band,height+bleed);
  const img=detail?.(i);
  const sharp=decoded(img),pic=sharp?img:overview;
  if(!decoded(pic)){
   if(!simple){
    c.save();c.beginPath();c.rect(-margin,top,width,h);c.clip();
    fallback(c,margin,width,top,h);c.restore();simple=true;i=first-1
   }
   continue
  }
  const u=sharp?2:pic.width/1020,v=sharp?2:pic.height/total;
  const start=(sharp?y-a:y+bleed)*v,hh=(b-y)*v;
  c.drawImage(pic,(322-edge)*u,start,(376+2*edge)*u,hh,-edge,y,376+2*edge,b-y);
  for(let j=322;j<margin;j+=48){
   c.drawImage(pic,0,start,48*u,hh,-j-48,y,48,b-y);
   c.drawImage(pic,972*u,start,48*u,hh,W+j,y,48,b-y)
  }
 }
}
function scenery(width,h,margin,density,refresh){
 const pool=new Map();
 const fetchBand=i=>{
  if(i<0||i>=stripCount)return;
  if(!pool.has(i))pool.set(i,sheet('coast'+i,refresh));
  return pool.get(i)
 };
 const bounds=top=>[Math.max(0,Math.floor((top+bleed)/band)),
   Math.min(stripCount-1,Math.ceil((top+bleed+h)/band)-1)];
 function prepare(top){
  const [lo,hi]=bounds(top);
  for(let i=lo;i<=hi;i++)fetchBand(i)
 }
 function paint(c,top,destination){
  // On a long jump only request the destination, not every district
  // that passes under the camera in less than a second.
  const jumping=destination!=null&&abs(destination-top)>h;
  if(jumping)prepare(destination);
  const [lo,hi]=bounds(jumping?destination:top);
  seascape(c,margin,width,top,h,jumping?i=>pool.get(i):fetchBand);
  if(!jumping){fetchBand(lo-1);fetchBand(hi+1)}
  for(const [i,img] of pool)if(i<lo-1||i>hi+1){
   if(img)img.onload=null;
   pool.delete(i)
  }
 }
 function dispose(){
  for(const img of pool.values())if(img)img.onload=null;
  pool.clear();overview?.removeEventListener?.('load',refresh)
 }
 if(refresh&&!decoded(overview))overview?.addEventListener?.('load',refresh,{once:true});
 return {paint,dispose,prepare}
}

// As the road climbs, jade and lemon give way to copper and indigo.
// Blend the colours at the bridges. Shade only the scenery, so the
// residents, signs, fog and animated lights keep their original colours.
const light=[
 ['#16405faa','#ffbc73'],['#19365aaa','#ffb06f'],
 ['#672167b6','#ff8441'],['#231d56d2','#ff9a67']
];
function daylight(c,x,y,w,h){
 c.save();
 c.globalCompositeOperation='overlay';
 const wash=c.createLinearGradient(0,0,0,height);
 for(let p=3;p>=0;p--){
  const a=adj(p)/height;
  wash.addColorStop(a+80/height,light[p][0]);wash.addColorStop(a+(spans[p]-80)/height,light[p][0])
 }
 c.fillStyle=wash;c.fillRect(x,y,w,h);
 c.globalCompositeOperation='multiply';
 const bank=c.createLinearGradient(-300,0,680,0);
 bank.addColorStop(0,'#12317cb8');bank.addColorStop(.29,'#18327b2e');bank.addColorStop(.51,'#2e285b0b');
 bank.addColorStop(.73,'#0a2d7b4b');bank.addColorStop(1,'#15256dbb');
 c.fillStyle=bank;c.fillRect(x,y,w,h);
 function pool(cx,cy,rx,ry,rotation,a,b){
  c.save();c.translate(cx,cy);c.rotate(rotation);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,a);g.addColorStop(.56,b);g.addColorStop(1,b.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(const n of nodes){
  if(n.y+116<y||n.y-191>y+h)continue;
  const sun=light[n.page][1];
  c.globalCompositeOperation='overlay';
  pool(n.x-22,n.y-39,203,132,.43,sun+'8d',sun+'42');
  c.globalCompositeOperation='screen';
  pool(n.x-31,n.y-76,102,61,.41,sun+'30',sun+'12');
  pool(n.x,n.y-26,49,29,.03,'#ffc86954','#ff8d431a');
  pool(n.x-10,n.y-66,211,43,.54,'#fff09726','#f0e99a10')
 }
 c.restore()
}
function paintView(c,id,banner){
 const n=icons[id],width=banner?376:336,height=banner?106:157;
 const scale=banner?.88:1.04,left=n.x-n.side*8-(banner?78:74)/scale,top=n.y-(banner?99:132)/scale;
 c.save();
 c.beginPath();c.rect(0,0,width,height);c.clip();
 if(ready()){
  c.scale(scale,scale);c.translate(-left,-top);
  const oldY=(3-n.page)*oldSpan+493-(n.landmark%3)*pitch;
  c.drawImage(atlas,-322,n.y-oldY-146,1020,2640);
  daylight(c,left,top,width/scale,height/scale);
  c.globalAlpha*=.5;c.drawImage(atlas,-322,n.y-oldY-146,1020,2640)
 }
 c.restore();
 const g=c.createLinearGradient(5,0,width,0);
 g.addColorStop(0,'#15284200');g.addColorStop(.24,'#1528420f');g.addColorStop(.47,'#152842cb');g.addColorStop(1,'#152842ea');
 c.fillStyle=g;c.fillRect(0,0,width,height)
}
function vista(context,id){
 const draw=()=>paintView(context,id,true);
 draw();afterLoad(draw);return true
}
function card(context,id){paintView(context,id,false)}
// While the sheet downloads, the little folding map has the same doors
// and hit areas. It also serves as an offline fallback on a failed request.
function fallback(c,margin,width,top,height){
 c.fillStyle='#8ab894';c.fillRect(-margin,top,width,height);
 c.lineCap='round';c.lineWidth=21;c.strokeStyle='#f3d398';
 c.stroke(new Path2D(roads));
 c.lineWidth=11;for(const d of sidewalks)c.stroke(new Path2D(d));
 for(const {x,y} of nodes){
  box(c,x-30,y-64,60,58,7,'#ffdfac');
  Art.draw(c,'M'+(x-41)+' '+(y-51)+'l41 -36 41 36Z','#b05e43');
  box(c,x-9,y-35,18,28,7,'#875946')
 }
}
function plaque(c,d,crowd,n,first=false){
 const {name,open,current}=d;
 const done=d.done,size=d.limit;
 const full=done===size;
 c.save();c.font='700 13px Round,sans-serif';
 const nameWidth=c.measureText(name).width,sz=min(13.4,13*111/max(1,nameWidth));
 const badge=full?24:done>=10||size>=10?43:32;
 const w=Math.ceil(nameWidth*sz/13+(open?badge+21:35)),left=-w/2;
 const covered=crowd.overlap?.(n.x,n.y+15,w/2)||0;
 c.globalAlpha*=1-.82*covered;
 const ink=open?'#402b33':'#36484a';
 box(c,left+.6,-10,w,25,11,'#3c24364a');
 box(c,left,-12,w,24,10,current?'#b6662c':open?'#8b5e46':'#51544e');
 box(c,left,-13,w,23,10,current?'#ffd374':open?'#fff0ce':'#fbf1dceb','#fff8dfb8',.95);
 if(!open){
  const k=left+12;
  circ(c,k,-4,3.05,null,ink,1.55,3.65);box(c,k-4.6,-3.65,9.2,7.35,2,ink);
  circ(c,k,0,1,'#ffe9bd')
 }else{
  const x=(w-badge)/2-4;
  box(c,x-badge/2,-10,badge,17,7,full?'#317269':current?'#833d29':'#67453e');
  if(first&&!done){
   Art.heart(c,x,-1.4,6.4,rose,cream,1.2)
  }else if(full){
   c.save();c.translate(x,-1.5);c.lineCap=c.lineJoin='round';
   Art.draw(c,'M-5 0 L-1 4 L6 -4',null,'#edffdd',2.35);c.restore()
  }else sticker(c,done+'/'+size,x,-.7,11.6,'#fff5d8','',0,'center',.025);
 }
 sticker(c,name,open?-badge/2+2:6,-.7,sz,ink,'',0,'center',.024);
 c.restore()
}
function lum(c,x,y,r,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,202,81,'+alpha+')');g.addColorStop(1,'#ffae4300');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
// In the illustration the lamp is behind the gallery, under a circular
// roof 37.5 units across and 22.4 deep. Rotate in the horizontal plane
// *before* projecting it. A sweep away from us goes behind the cap.
function lighthouse(c,t){
 const a=t*.69-.14,dx=cos(a),dy=sin(a);
 c.save();c.translate(-5.25,-94.5);
 c.save();
 c.beginPath();c.rect(-172,-106,344,212);
 c.moveTo(18.6,-7.1);c.ellipse(0,-7.1,18.6,11.9,0,0,2*PI);
 c.clip('evenodd');
 c.beginPath();c.rect(-172,-106,344,212);
 c.moveTo(2.95,-19.5);c.arc(0,-19.5,2.95,0,2*PI);c.clip('evenodd');
 c.save();c.scale(1,.596);c.rotate(a);
 const gradient=(reach,near,mid)=>{
  const g=c.createLinearGradient(11,0,reach,0);
  g.addColorStop(0,near);g.addColorStop(.45,mid);g.addColorStop(1,'#fffbb600');
  return g
 };
 Art.draw(c,'M12 -8L148 -42Q166 0 148 42L12 8Z',gradient(153,'#fff7a955','#ffea9625'));
 Art.draw(c,'M12 -4.5L138 -29Q147 0 138 29L12 4.5Z',gradient(140,'#fffec7d8','#fff5bc66'));
 Art.draw(c,'M12 -2L133 -12L133 12L12 2Z',gradient(131,'#fffdea8a','#fffbca2a'));
 c.restore();
 const x=dx*14.7,y=dy*8.7;
 lum(c,x,y,19,.52);
 if(dy>0)circ(c,x,y,4.5,'#fffddd',null,0,3.3);
 c.restore();
 // A little reflected light on the copper roof.
 lum(c,x,y,13,.13+.24*max(0,dy));
 c.restore()
}
// Decorations are derived from completed houses and rescued neighbours.
// No new save flags or timed rewards. They also render on the still map.
function keepsakes(c,n,d,t,album){
 const side=n.side||1,x=side*33,phase=t*.92+n.id;
 const complete=d.done===d.limit;
 if(complete){
  c.save();c.translate(x,-17);
  line(c,0,-10,0,2,'#633c38',2);
  box(c,-5,-10,10,11,3,'#ffd979','#714334',1.5);
  box(c,-6,-12,12,3,1.4,'#a95448');
  lum(c,0,-4,15,.42);c.restore()
 }
 if(d.rarity>=2){
  const y=n.landmark===2?-126:-89;
  lum(c,0,y,15,.44);glint(c,0,y,5+sin(phase),'#ffe6a1')
 }
 if(d.rarity>=3)for(let k=0;k<4;k++){
  const xx=sin(phase*.6+k*2)*42,yy=-37+14*sin(k+phase);
  lum(c,xx,yy,7,.38);circ(c,xx,yy,1.65,'#fff6b2')
 }
 if(d.sprout){
  c.save();c.translate(-x,-16);
  box(c,-8,-4,16,10,3,'#bd6551','#733640',1.4);
  box(c,-10,-7,20,5,2,'#ef9b6e','#733640',1.2);
  if(d.sprout>1){
   line(c,0,-6,-1,-18,'#254c40',2);
   Art.draw(c,'M0 -13Q-10 -10 -11 -21Q-3 -22 0 -13 M-1 -17Q1 -27 10 -25Q10 -16 -1 -17','#92de80','#254c40',1.4)
  }
  c.restore()
 }
 if(!complete)return;
 if(album[81]&&n.landmark>=0){
  c.save();c.translate(-x,-56);c.rotate(.1*sin(phase));
  Art.draw(c,'M0 0Q-14 6 -13 14L-8 11L-6 15L2 1L10 14L11 9L16 10Q12 4 0 0','#da6378','#883c54',1);
  Art.draw(c,'M0 0Q-17 -12 -13 1Q-13 9 0 0Q15 7 13 -4Q10 -10 0 0','#ff9b98','#833a58',1);
  circ(c,0,0,3,'#ffd28b');c.restore()
 }
 if(album[90]&&n.landmark<0&&n.id%3===0){
  c.save();c.translate(-6,-105);
  Art.draw(c,'M-20 4L-8 -5L8 2L17 -10',null,'#ffefbbab',1);
  for(const [a,b] of [[-20,4],[-8,-5],[8,2],[17,-10]])glint(c,a,b,2.7,'#fff7c6');
  c.restore()
 }
 if(album[98]){
  c.save();c.translate(x,-21);Art.draw(c,'M0 3C-8 -2 -2 -6 0 -3C3 -6 7 -2 0 3','#c34a5b');c.restore()
 }
}
// One-off map moments are camera independent. The bakery uses the same
// resident pose as hit testing and the actual rows saved in the album.
function sunset(c,x,y,spread,depth,strength){
 c.save();c.translate(x,y);c.scale(spread,depth);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'#17274300');g.addColorStop(.48,'#17274312');g.addColorStop(1,'#17274360');
 c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(-12,-12,24,24);c.restore()
}
function welcomeHome(c,q,rows,t,reduced){
 const home=nodes[0],strength=reduced?1:ease(t/.35)*ease((2.4-t)/.45);
 if(!strength)return;
 const x=q.x,y=q.ground;
 c.save();c.globalAlpha*=strength;
 if(!reduced)sunset(c,174,home.y,260,162,1);
 lum(c,home.x,home.y-22,108,.36);lum(c,x,y,81,.45);
 for(const [dx,dy] of [[-34,-27],[1,-49],[33,-37],[1,-21]]){
  lum(c,home.x+dx,home.y+dy,28,.83);lum(c,home.x+dx,home.y+dy,11,.92)
 }
 const spread=reduced?1:.34+.66*ease(t/.47);
 c.save();c.translate(x,y);c.rotate(-.11);c.scale(spread,1);
 circ(c,2,6,43,'#4c304357',null,0,11);
 Art.blanket(c,-39,-9,78,23,rows);c.restore();
 const sx=home.door[0],sy=home.door[1],X=x-32,Y=y+10;
 const path=new Path2D();
 path.moveTo(sx,sy);path.bezierCurveTo(sx,home.y+42,127,home.y+48,159,home.y+48);
 path.bezierCurveTo(198,home.y+48,196,home.y+23,182,home.y+24);
 path.bezierCurveTo(165,home.y+26,178,home.y+57,208,home.y+47);
 path.quadraticCurveTo(X+3,Y+21,X,Y);
 for(const [col,w] of [['#982937',4.7],['#e64140',3.8],['#ff8170',1.9],['#ffecd2',1]]){
  if(w===1)c.setLineDash([.5,2]);
  c.strokeStyle=col;c.lineWidth=w;c.stroke(path)
 }
 c.setLineDash([]);Art.yarn(c,X,Y-5,12.8,-.26);
 q.r+=9*strength;q.y-=10*strength;
 if(strength>.26){q.pose.face='smile';q.pose.sleep=false;q.pose.tilt=-.1}
 const heart=reduced?1:ease((t-.32)/.3);
 if(heart){
  Art.heart(c,x+30,q.y-31-3*heart,7*heart,'#ff7463','#ffefb8',1.55);
  glint(c,x+42,q.y-8,3.6,'#fff7b3');glint(c,home.x+5,home.y-60,4.9,'#fff7b3')
 }
 c.restore()
}
function crossing(c,t,reduced){
 const from=nodes[9],to=nodes[10],y=adj(0);
 const a=reduced?1:ease(t/.46)*ease((2.95-t)/.63);
 if(!a)return;
 c.save();c.globalAlpha*=a;
 if(!reduced){
  sunset(c,175,y,250,216,1);
  const x0=from.x+3,y0=from.y-88,x1=to.x+4,y1=to.y-44;
  const aim=ease(t/1.36),length=Math.hypot(x1-x0,y1-y0);
  c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0)+.83*(1-aim));
  const g=c.createLinearGradient(0,0,length+68,0);
  g.addColorStop(0,'#fffbc6af');g.addColorStop(.46,'#fff6ac51');g.addColorStop(1,'#fffaad00');
  for(const width of [62,39,15]){
   c.beginPath();c.moveTo(2,-2);c.lineTo(length+66,-width);c.lineTo(length+66,width);c.lineTo(2,2);
   c.fillStyle=g;c.fill()
  }
  c.restore();
  lum(c,x0,y0,45,.91);lum(c,x0,y0,15,.98);glint(c,x0+11,y0-6,4,cream);
  lum(c,x1,y1,68,.66*aim);lum(c,x1,y1,22,.8*aim);
  if(aim>.96)glint(c,x1-9,y1-10,5,cream)
 }
 // Centre each pair on the spline under the painted bridge.
 for(let k=0;k<3;k++){
  const y0=y+27-k*30,u=(from.join[1]-y0)/(from.join[1]-to.join[1]);
  const cx=curve(from.join,from.toNext,to.join,u)[0];
  const power=reduced?1:ease((t-.22-k*.28)/.28);
  if(!power)continue;
  for(const sign of [-1,1]){
   const x=cx+15*sign,py=y0-13;
   c.save();c.globalAlpha*=power;
   lum(c,x,py,28,.82);lum(c,x,py,12,.81);
   box(c,x-1.5,py+3,3,10,1,'#653839');
   box(c,x-4,py-5,8,11,3,'#ffe965','#883c33',1);
   box(c,x-4,py+3,8,2.5,1,'#ba4734','#6a3126',.7);
   box(c,x-5,py-6,10,2.5,1,'#ba4734','#763c2d',.6);
   circ(c,x,py,2,'#fffed5',null,0,3);
   circ(c,x+sign*4,y0+3,7,'#fffabd96',null,0,.8);c.restore()
  }
 }
 c.restore()
}

function streetLife(c,n,d,t,album,bridge=false){
 c.save();c.translate(n.x,n.y);
 const phase=t*.87+n.id*2.6;
 if(d.open){
  lum(c,0,-28,19,.19+.055*sin(phase));
  if(n.landmark===2&&(!bridge||t>=2.95))lighthouse(c,t);
  if(n.id===3){
   for(let k=0;k<4;k++){
    const u=(t*.219+k*.25)%1,x=13*cos(t*1.1+k)+12*u,y=-79-44*u;
    c.save();c.globalAlpha=sin(u*PI)*.77;circ(c,x,y,2.5+k,'#93f4ff83','#e3ffff',.96);
    circ(c,x-1,y-1.1,.97,'#ffffff');c.restore()
   }
  }
  if(n.id===8||n.id===51)lum(c,0,-71,42,.26+.1*sin(phase*2));
  if([0,1,6,9].includes(n.landmark)||[2,4,12].includes(n.id)){
   const x=n.landmark<0?n.id===12?0:31:(n.landmark===6?24:n.landmark===9?28:26)*n.side;
   const y=n.landmark<0?-85:n.landmark===6?-101:n.landmark===9?-105:-110;
   for(let i=0;i<4;i++){
    const u=(t*.196+i*.25+n.id*.37)%1;
    c.save();c.globalAlpha=.44*sin(PI*u);
    circ(c,x+19*u+4*u*sin(t*1.8+5*u),y-31*u,2+u*5,'#fff7e2',null,0,3+u*5);c.restore()
   }
  }
 }
 if(d.open)keepsakes(c,n,d,t,album);
 if(d.decorated){
  c.save();c.translate(-n.side*5,-49);c.rotate(-n.side*.12);
  Art.draw(c,'M-43 0Q-23 15 0 1Q20 15 43 0',null,'#73432f',1.2);
  for(let i=0;i<13;i++){
   const x=(i-6)*7,y=3+6.4*sin(i%6*PI/6);
   lum(c,x,y,7.5,.38+.25*sin(2*phase+i*.59));
   circ(c,x,y,2.55,['#ffe580','#ffab86','#adf2e5'][i%3],'#995038',.75,3.1);
   circ(c,x-.4,y-.66,1.2,'#fffbd0')
  }
  c.restore()
 }
 c.restore()
}
function water(x,y){
 return y<40||y>=height-30||x<-102||x>478||starts.some(v=>abs(y-v)<20&&abs(x-188)>27)
}
function tide(c,top,height,width,margin,t){
 c.save();
 const low=top+height;
 for(let bank=0;bank<=4;bank++){
  const y=bank===4?end(0):adj(3-bank);
  if(y<top-170||y>low+170)continue;
  for(let j=0;j<width/16;j++){
   const x=-margin+(j*73.5+bank*46.2)%width;
   const v=y+(bank===4||bank===0?(bank===4?1:-1)*(j*22.1%129):j*11.1%23-10);
   if(v<top||v>low||abs(x-188)<39||bank===4&&abs(x-298)<51)continue;
   c.globalAlpha=.17+.15*sin(t*1.64+j*2.36);
   const u=x+4*sin(j+t*.8);
   line(c,u,v,u+6+4*cos(t+j),v,j%4?'#e9fff5':'#ffe789',1.2)
  }
 }
 c.restore()
}

// The same breeze moves loose petals, pollen and the wings of small
// visitors. Everything lives at a position in town, independent of the scroll.
function air(width,margin,height,reduced){
 const motes=[],leaves=[],visitors=[],flock=[];
 let seed=1469;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const total=end(0),span=width+60;
 const wind=t=>sin(t*.65)+.44*sin(t*1.91)+.18*cos(t*2.74);
 const scale=min(2.2,width/W);
 const pollen=['#ffdb89','#fff5ac','#ffb887','#cef5ff'];
 const petals=[['#a3dfb9','#fac99d'],['#e7ee88','#ffc1a7'],['#feb578','#ff97ad'],['#b1c9ff','#ffccf3']];
 const paint=[['#ffd679','#fe9075','#693953'],['#ffaba2','#ef6d84','#733456'],['#8fe6d9','#59a0c6','#323267'],['#ecd4ff','#ac8fe6','#412f77']];
 for(let q=0;q<4;q++){
  const y=adj(q),ratio=spans[q]/oldSpan;
  for(let j=0;j<28*scale*ratio;j++)motes.push({q,x:rnd()*width-margin,y:y+16+rnd()*(spans[q]-32),k:rnd()*6.28,r:rnd()**2*1.43+.58,s:.42+rnd()*.73});
  for(let j=0;j<7*scale*ratio;j++)leaves.push({q,x:rnd()*width-margin,y:y+42+rnd()*(spans[q]-94),k:rnd()*6.28,r:rnd()*2.3+3.4,s:.55+rnd()*.78});
  for(let i=0;i<zones[q]+Math.min(4,Math.floor(margin/165));i++){
   const node=nodes[firstDoor[q]+((i+q)%zones[q])];
   const x=i<zones[q]?node.yard[0]+node.side*17:i%2?-margin*rnd():W+margin*rnd();
   visitors.push({x,y:node.y-42,q,i:(i+q*2)%4,s:.78+rnd()*.31,k:rnd()*6.28})
  }
 }
 function butterfly(c,x,y,angle,size,beat,i){
  const [rim,mid,ink]=paint[i];
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.lineCap='round';
  for(let side of [-1,1]){
   c.save();c.scale(side*(.15+.85*beat),1);
   c.beginPath();c.moveTo(0,.6);c.bezierCurveTo(1,-5,8,-9,7.4,-3.3);c.quadraticCurveTo(7,0,4,.32);c.bezierCurveTo(8.5,1.9,4.2,7.4,1.7,4);c.closePath();
   c.fillStyle=rim;c.fill();c.strokeStyle=ink;c.lineWidth=1.12;c.stroke();
   circ(c,3.7,-1.75,2.05,mid,null,0,1.6);circ(c,5.3,-3.7,1.02,'#fff9d9');circ(c,3.3,2,.9,'#fff9da');
   c.restore();
   line(c,0,-2,side*1.85,-4.7,ink,.63)
  }
  circ(c,0,.2,1.05,ink,null,0,3.2);
  c.restore()
 }
 function stir(x,y,t){
  if(reduced||y<86||y>=total-28)return false;
  // A tap on a lawn startles a handful of butterflies. After this,
  // let the grass settle so repeated taps do not cover the houses.
  if(flock.length&&t-flock[flock.length-1].start<.72)return false;
  const q=districtAt(y);
  for(let j=0;j<3;j++)flock.push({x,y,start:t+j*.085,i:(q+j)%4,dir:j-1});
  return true
 }
 function flit(c,t,top,cursor){
  c.save();
  const limit=top+height+16;
  for(const m of motes){
   if(m.y<top-65||m.y>limit+65)continue;
   const a=t*m.s+m.k;
   let x=m.x+sin(a*.48)*22+wind(.6*t+m.k)*7,y=m.y+cos(a*.56)*17-11*sin(a*.24);
   if(cursor&&!reduced){
    const dx=x-cursor.x,dy=y-cursor.y,v=max(0,1-(dx*dx+dy*dy)/4096);
    x+=dx*v*.65;y+=dy*v*.65
   }
   const flicker=.5+.49*sin(a*1.7+sin(a*.67));
   const lum=pollen[m.q];
   if(m.r>1.36){
    c.globalAlpha=.12*flicker;circ(c,x,y,m.r*3.1,lum);
    c.globalAlpha=.23*flicker;circ(c,x,y,m.r*1.75,lum)
   }
   c.globalAlpha=.15+flicker*.75;circ(c,x,y,m.r,lum)
  }
  for(const m of leaves){
   if(m.y<top-97||m.y>limit+94)continue;
   const u=(m.k+t*m.s*.075)%1,a=m.k+u*10.6;
   const x=m.x+(u-.5)*63+sin(a)*13+wind(t*.63+m.k)*6,y=m.y+u*154-76+5*cos(a);
   c.save();c.translate(x,y);c.rotate(sin(a)*1.37+u*2.4);c.scale(.28+.72*abs(sin(1.51*a)),1);
   c.globalAlpha=sin(PI*u)*.88;
   c.beginPath();c.moveTo(0,-m.r);c.bezierCurveTo(4,0,2,m.r,-1,m.r);c.quadraticCurveTo(-4,0,0,-m.r);
   c.fillStyle=petals[m.q][m.k>3?1:0];c.fill();
   line(c,0,-m.r*.54,-1,m.r*.77,'#8334577d',.63);
   c.restore()
  }
  c.globalAlpha=1;
  for(const m of visitors){
   if(m.y<top-77||m.y>limit+86)continue;
   const a=t*m.s+m.k,active=.16+.84*ease(.68+sin(.46*a));
   let x=m.x+sin(a*.913)*32+sin(a*.39)*23+wind(a)*5,y=m.y+12*cos(.63*a)+sin(2.04*a)*10*active+3*sin(a*3.66);
   let tilt=cos(a*.913)*.53+sin(a*2.9)*.16;
   butterfly(c,x,y,tilt,m.s,.55+.45*sin(a*(9+3*m.s)+sin(a*2)*2),m.i)
  }
  while(flock.length&&t-flock[0].start>2.88)flock.shift();
  for(let f of flock){
   const u=clamp((t-f.start)/2.88);
   if(!u||u>=1)continue;
   const x=f.x+f.dir*u*90+sin(u*12+f.i)*u*16,y=f.y-133*u+sin(u*15+f.i)*10;
   c.globalAlpha=ease(u*8)*(1-ease((u-.65)/.35));
   butterfly(c,x,y,.46*f.dir+.13*sin(u*22),.61+u*.34,.52+.47*sin(u*44+f.i),f.i)
  }
  c.restore()
 }
 return {flit,stir}
}

// Six softly joined cloud silhouettes, lit from the same upper left as
// the rooftops. Each row carries the sunlight of a different district.
const mist=typeof Image==='undefined'?null:new Image();
if(mist)mist.src='clouds.webp?v=10';
const wispsReady=()=>!!mist&&mist.complete!==false&&(mist.naturalWidth||mist.width)===1500;
const zoneTitles=['Гавань','Холмы','Центр','Высоты'];
const locks=Streets.names.map((_,loc)=>{
 const street=nodes.filter(n=>n.loc===loc);
 return {id:street[0].id,page:street[0].page,y:street[street.length>>1].y-27}
});
const skies=['','#9cc4d8','#c7b6cd','#8a98c6'];
const lifted=new WeakMap();
function skyTag(c,page,unlockAfter,title){
 const ink='#493139',text='Откроется после уровня '+(unlockAfter??100+(page-1)*300);
 c.font='700 13px Round,sans-serif';
 const size=min(13,13*245/max(1,c.measureText(text).width)),w=max(207,32+Math.round(c.measureText(text).width*size/13));
 const left=-w*.5;
 box(c,left+1,-26,w,61,20,'#33417751');
 box(c,left,-31,w,61,20,'#965a41');
 box(c,left,-34,w,60,20,Art.grad(c,-34,26,'#fff7de','#ffe9be'),'#fffce4',1.8);
 c.save();c.setLineDash([3,3]);box(c,left+4,-30,w-8,52,16,null,'#b8784c95',.85);c.restore();
 sticker(c,title,0,-10,18.5,ink);
 sticker(c,text,0,9,size,ink);
 const dx=12+c.measureText(title).width*.715;
 glint(c,dx,-11,4.5,'#db8951');glint(c,-dx,-11,4.5,'#db8951');
 // A brass cat padlock, fastened into the edge of the fabric.
 c.translate(0,-36);
 const loop='M-8 -5V-12C-8 -23 8 -23 8 -12V-5';
 Art.draw(c,loop,null,'#7e4332',7);
 Art.draw(c,loop,null,'#f1ad52',4.1);
 Art.draw(c,'M-9 -8V-13Q-9 -18 -3 -19',null,'#fff0ab',1.4);
 const head='M-14 4Q-15 1 -13 -10Q-13 -14 -9 -12L-5 -8Q0 -9 5 -8L9 -12Q13 -14 13 -10Q15 1 14 4C13 15 -13 15 -14 4Z';
 Art.draw(c,head,'#ce7138','#83402d',1.8);
 c.translate(0,-1.8);Art.draw(c,head,Art.grad(c,-12,12,'#ffde80','#ffac47'),'#84412b',1.5);
 Art.draw(c,'M-11 -4L-11 -9L-8 -6M11 -4L11 -9L8 -6','#de703c');
 Art.draw(c,'M-8 -3Q-6 -5 -4 -5',null,'#fff5c5',1.85);
 circ(c,0,.4,3.25,'#743e36');
 Art.draw(c,'M-1.7 2H1.7L2.4 6Q0 6.6 -2.4 6Z','#743e36')
}
function fog(opt,margin){
 const {districts,album,reduced}=opt;
 const hidden=zoneTitles.map((_,p)=>p>0&&districts.slice(firstDoor[p],firstDoor[p]+zones[p]).every(d=>!d.open));
 // Only part the clouds once, on the first visit after a district opens.
 // Keep no player data here. The key only lasts as long as this session.
 const old=album&&lifted.get(album);
 const waiting=hidden.map((isLocked,p)=>!reduced&&!isLocked&&(old?.[p]||false));
 const starts=[],progress=hidden.map(isLocked=>isLocked?0:1);
 const pending=hidden.map((locked,p)=>locked||waiting[p]);
 if(album)lifted.set(album,pending);
 const layers=[];
 const spread=Math.max(236,margin),extra=Math.ceil((spread-236)/193);
 for(let page=3;page>0;page--){
  if(!pending[page])continue;
  let seed=14437+page*487;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const start=adj(page),banks=[];
  const add=(x,y,s,ratio)=>{
   const key=rnd()*6.28,id=Math.floor(rnd()*6),w=s*ratio*100;
   if(x-w>W+min(margin,spread)+10||x+w<-min(margin,spread)-10)return;
   banks.push({x,y:y+start,s,w,key,id})
  };
  for(let row=0;row<Math.ceil(spans[page]/94);row++){
   const y=59+row*94;
   for(let j=-2-extra;j<=3+extra;j++){
    const x=90+193*j-89*(row%2)+rnd()*54-27;
    const s=1.06+rnd()*.61;
    add(x,y+(rnd()-.5)*35,s,1.04+rnd()*.4);
    if(rnd()>.32)add(x-83+rnd()*152,y+31+rnd()*19,.41+rnd()*.55,1+rnd()*.4);
   }
  }
  layers.push({start,page,banks})
 }
 function paint(c,t,top,height,opacity){
  const end=top+height;
  for(const {start,page,banks} of layers){
   if(!pending[page]||end<start-60||top>start+spans[page]+60)continue;
   if(waiting[page]){
    if(starts[page]===undefined&&end>start+84&&top<start+spans[page]-84)starts[page]=t;
    progress[page]=starts[page]===undefined?0:ease((t-starts[page])/1.43);
    if(progress[page]===1){pending[page]=false;continue}
   }
   const u=progress[page],wash=skies[page];
   c.save();c.globalAlpha=1-u;
   // Opaque backing under the moving tufts hides every roof, even
   // while the cloud sheet is decoding or the player scrolls quickly.
   const half=W/2+spread;
   c.fillStyle=wash;c.fillRect(W/2-half,start,2*half,spans[page]);
   const loaded=wispsReady();
   for(const {x,y,s,w,id,key} of banks){
    if(end<y-62*s||top>y+58*s)continue;
    const dx=sin(t*.17+key)*8+u*(x<188?-1:1)*(90+78*s),dy=cos(t*.35+key)*2.2;
    c.globalAlpha=1-u;
    if(loaded)c.drawImage(mist,id*250,(page-1)*130,250,130,x+dx-w,y+dy-s*55.5,2*w,104*s);
    else{
     // Keep the map legible while the cloud atlas decodes or on a failed download.
     const shade=c.createLinearGradient(0,y-32*s,0,y+33*s);
     shade.addColorStop(0,'#fffcec');shade.addColorStop(1,wash);
     circ(c,x+dx,y+dy,w*.88,shade,null,0,32*s);
     circ(c,x+dx+w*.16,y+dy-13*s,w*.5,shade,null,0,39*s)
    }
   }
   c.restore();
   if(!opacity||!hidden[page])continue;
   for(const {id,y,page:p} of locks){
    if(p!==page||end<y-68||top>y+36)continue;
    c.save();c.globalAlpha=opacity;c.translate(W/2,y);
    skyTag(c,page,districts[id].unlockAfter,districts[id].location||zoneTitles[page]);c.restore()
   }
  }
 }
 return {paint,hidden,progress}
}

function mount(el,opt){
 stop();

 const {reduced}=opt,ctx=el.getContext('2d',{alpha:false});
 const margin=Math.max(0,Math.round(opt.margin||0)),width=W+2*margin;
 const H=min(990,max(270,Math.round(Number(opt.height)||550)));
 const above=opt.above||0,below=opt.below||0,START=above?-above:0,END=height-H+below;
 const bound=y=>max(START,min(END,y));
 const clouds=fog(opt,margin);
 const visible=max(1,H-above-below),middle=above+visible/2;
 const active=nodes.find(n=>opt.districts[n.id].current);
 const arrival=opt.arrival===1&&opt.album[0]&&active?.id===0;
 const bridge=opt.arrival===48&&active?.id===10;
 // The house extends 131 units above its door and the sign 36 below.
 // On a short landscape screen favour the door and the tappable sign.
 const anchor=n=>n.y-min(47,max(0,visible/2-39));
 const target=n=>bound((clouds.hidden[n.page]?locks[n.loc].y-13:
  bridge&&n===active?min(adj(0)-25,anchor(n)+max(0,visible/2-95)):anchor(n))-middle);
 function homeView(page){
  if(active?.page===page)return target(active);
  if(clouds.hidden[page])return target(nodes[firstDoor[page]]);
  return bound(adj(page)+spans[page]*.5-middle)
 }
 const density=min(2,max(1,Math.round(opt.density||(typeof devicePixelRatio==='number'?devicePixelRatio:2))));
 el.width=width*density;el.height=H*density;
 ctx.lineJoin=ctx.lineCap='round';
 const settle=v=>Math.round(bound(v)*density)/density;
 let view=settle(Number.isFinite(opt.view)?opt.view:nodes[opt.focused]?target(nodes[opt.focused]):homeView(opt.page||0));
 // A tall screen can put two houses at the same end stop. Remember
 // which one was chosen until the next manual scroll.
 let pinned=nodes[opt.focused]||active,nearest=-1,direction=0;
 if(pinned&&abs(view-target(pinned))>1)pinned=null;
 let current=opt.page,aim=null,glide=0,action=null,cursor=null;
 let t=0,last=0,frame=0,ended=false,dirty=true,announced=null;
 const land=scenery(width,H,margin,density,()=>{if(!ended){dirty=true;request()}});
 const crowd=Residents.create(opt,nodes);
 const welcome=q=>{if(q.id===0&&abs(q.x-nodes[0].yard[0])<78)welcomeHome(ctx,q,opt.album[0].rows,t,reduced)};
 const skyLife=air(width,margin,H,reduced);
 let opacity=opt.observing?0:1,showSigns=opacity;
 display=on=>{
  showSigns=on?1:0;
  if(reduced)opacity=showSigns;
  dirty=true;request()
 };

 const unlisten=afterLoad(()=>{dirty=true;request()});
 const refont=()=>{if(!ended){dirty=true;request()}};
 if(!wispsReady())mist?.addEventListener?.('load',refont,{once:true});
 document.fonts?.ready?.then(refont);
 const ripples=[];
 let lastCue=-Infinity;
 function spark(q){
  const wet=water(q.x,q.y);
  const flock=!wet&&!reduced&&skyLife.stir(q.x,q.y,t);
  const now=Date.now();
  if(now-lastCue>245){
   opt.onCue?.(wet?'splash':flock?'flutter':'thread');
   lastCue=now
  }
  if(reduced||flock)return;
  if(ripples.length>=3)ripples.shift();
  ripples.push({t,x:q.x,y:q.y,water:wet})
 }
 function glints(){
  while(ripples.length&&t-ripples[0].t>1.3)ripples.shift();
  for(const r of ripples){
   const u=(t-r.t)/1.3;
   ctx.save();ctx.translate(r.x,r.y);ctx.globalAlpha=1-ease(u);
   if(r.water){
    for(let i=0;i<2;i++){let size=(u-i*.22)*40;if(size>1)circ(ctx,0,2,size,null,'#fff6ca',1.2,size*.29)}
    const z=clamp(u*1.6),s=sin(z*PI);
    if(s>.03){
     ctx.translate(z*50-25,-s*28);ctx.rotate((z-.5)*2.66);ctx.scale(s,s);
     Art.draw(ctx,'M-6 0L-12 -5Q-16 0 -12 5Z','#ff9e74',I,1.2);
     circ(ctx,0,0,8,'#ffc177',I,1.25,5.6);circ(ctx,4,-1,1.3,I)
    }
   }else{
    for(let j=0;j<5;j++){
     const a=j*1.256+u*.58,s=13+u*28;
     glint(ctx,sin(a)*s,cos(a)*s-u*23,2.5+3*sin(u*PI),j%2?gold:cream)
    }
   }
   ctx.restore()
  }
 }
 function paint(){
  const top=settle(view);
  ctx.setTransform(density,0,0,density,margin*density,-top*density);
  land.paint(ctx,top,aim?.to);
  tide(ctx,top,H,width,margin,t);
  for(const n of nodes){
   if(n.y<top-40||n.y>top+H+(n.landmark===2?192:158))continue;
   streetLife(ctx,n,opt.districts[n.id],t,opt.album,bridge&&!reduced)
  }
  if(opt.album[99]){
   // A short comet over the water, behind the residents and map labels.
   const age=opt.reduced?.42:(t%9)/2;
   if(age<1){
    const x=313-age*111,y=top+H*.29+age*76;
    ctx.save();ctx.globalAlpha=.93*sin(age*PI);
    const tail=ctx.createLinearGradient(x,y,x+52,y-35);
    tail.addColorStop(0,'#fff2b8');tail.addColorStop(1,'#ffecb000');
    line(ctx,x,y,x+52,y-35,tail,2);glint(ctx,x,y,5.5,'#fff4cc');ctx.restore()
   }
  }
  skyLife.flit(ctx,t,top,cursor);
  crowd.paint(ctx,t,top,cursor,H,arrival&&t<2.4?welcome:null);
  clouds.paint(ctx,t,top,H,opacity);
  if(bridge&&t<2.95)crossing(ctx,t,reduced);
  if(opacity>0){
   for(const n of nodes){
    if(clouds.hidden[n.page]||n.y<top-30||n.y>top+H)continue;
    ctx.save();ctx.globalAlpha=opacity*clouds.progress[n.page];
    ctx.translate(n.x,n.y+15);plaque(ctx,opt.districts[n.id],crowd,n,opt.firstSteps);ctx.restore()
   }
  }
  glints();
  if(top!==announced){
   announced=top;opt.onView?.(top,(top-START)/(END-START));
   const center=top+middle,p=districtAt(center);
   if(p!==current){current=p;opt.onPage?.(p)}
   const chosen=pinned&&abs(top-target(pinned))<=1?pinned:
    nodes.reduce((a,b)=>abs(anchor(a)-center)<=abs(anchor(b)-center)?a:b);
   // Offer a way back as soon as the current house drifts to the edge,
   // even if its sign is still visible. Never point beyond an end stop.
   const delta=active?target(active)-top:0;
   const limit=min(104,max(0,visible/2-84));
   const dir=abs(delta)>min(36,.1*visible)&&abs(anchor(active)-center)>limit?Math.sign(delta):0;
   if(chosen.id!==nearest||dir!==direction){
    nearest=chosen.id;direction=dir;opt.onFocus?.(nearest,direction)
   }
  }
 }
 const point=e=>{
  const r=el.getBoundingClientRect();
  return {x:(e.clientX-r.left)*width/r.width-margin,y:(e.clientY-r.top)*H/r.height}
 };
 const world=a=>({x:a.x,y:a.y+settle(view)});
 function hit(q){
  const page=districtAt(q.y);
  if(clouds.progress[page]<.35&&!clouds.hidden[page])return;
  if(clouds.hidden[page]){
   if(showSigns&&abs(q.x-W/2)<119){
    const lock=locks.find(d=>d.page===page&&abs(q.y-d.y+13)<46);
    if(lock)return {fn:opt.onDistrict,id:lock.id}
   }
   return
  }
  const r=max(25,22*width/el.getBoundingClientRect().width);
  if(showSigns)for(const n of nodes)if(abs(q.x-n.x)<=88&&abs(q.y-n.y-13)<19){
   const close=crowd.hit(q.x,q.y,18);
   if(Number.isInteger(close)&&close>=0&&crowd.overlap?.(n.x,n.y+15,75)>.38)return {fn:opt.onCat,id:close};
   return {fn:opt.onDistrict,id:n.id}
  }
  const id=crowd.hit(q.x,q.y,r);
  if(Number.isInteger(id)&&id>=0)return {fn:opt.onCat,id};
  for(const n of nodes){
   const dx=abs(q.x-n.x),dy=n.y-q.y;
   if((showSigns&&dx<=81&&abs(dy+13)<r)||(dx<63&&dy>0&&dy<(dx<38?121:86)))return {fn:opt.onDistrict,id:n.id}
  }
 }
 function request(){
  if(!frame&&!ended&&!document.hidden)frame=requestAnimationFrame(step)
 }
 function flyTo(y,n=null){
  glide=0;pinned=n;announced=null;
  const to=bound(y),dist=abs(view-to);
  if(reduced||dist<2){aim=null;view=to;dirty=true}
  else{
   aim={from:view,to,at:0,span:.36+min(.65,dist/1860)};
   land.prepare(to)
  }
  request()
 }
 slide=p=>flyTo(homeView(p),active?.page===p?active:null);
 locate=n=>flyTo(target(n),n);
 function down(e){
  if(action||e.button>0||e.isPrimary===false)return;
  cursor=world(point(e));
  action={...point(e),start:view,pointer:e.pointerId,item:hit(cursor),moved:false,wasMoving:!!aim||abs(glide)>35,prevY:cursor.y-view,at:e.timeStamp};
  aim=null;glide=0;
  el.setPointerCapture?.(e.pointerId)
 }
 function drag(e){
  const p=point(e);
  if(!action){
   cursor=world(p);
   if(el.style)el.style.cursor=hit(cursor)?'pointer':'grab';
   return
  }
  if(e.pointerId!==action.pointer)return;
  const d=p.y-action.y;
  if(!action.moved&&Math.hypot(d,p.x-action.x)<7)return;
  action.moved=true;cursor=null;pinned=null;
  const dt=max(6,e.timeStamp-action.at);
  const speed=1000*(action.prevY-p.y)/dt;
  glide=min(1850,max(-1850,(dt>72?0:glide*.36)+speed*.64));
  action.at=e.timeStamp;action.prevY=p.y;
  view=bound(action.start-d);dirty=true;
  if(el.style)el.style.cursor='grabbing';
  request()
 }
 function clear(){
  action=null;cursor=null;
  if(el.style)el.style.cursor='grab'
 }
 function cancel(){if(action)glide=0;clear()}
 function up(e){
  if(!action||action.pointer!==e.pointerId)return;
  const a=point(e),dx=a.x-action.x,dy=a.y-action.y,q=action.item;
  const tap=!action.moved&&!action.wasMoving&&Math.hypot(dx,dy)<8;
  if(!action.moved||e.timeStamp-action.at>70||reduced)glide=0;
  clear();
  if(tap&&q)q.fn(q.id);
  else if(tap&&clouds.progress[districtAt(world(a).y)]>=.35)spark(world(a));
  else request()
 }
 function wheel(e){
  if(e.ctrlKey||e.metaKey||!e.deltaY)return;
  const dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?H:1);
  aim=null;glide=0;
  if((view<=START&&dy<0)||(view>=END&&dy>0))return;
  e.preventDefault();cursor=null;pinned=null;
  view=bound(view+dy*H/el.getBoundingClientRect().height);dirty=true;request()
 }
 function key(e){
  const from=aim?.to??view;
  const keys={ArrowUp:from-79,ArrowDown:from+79,PageUp:from-H*.83,PageDown:from+H*.83,Home:START,End:END};
  if(e.ctrlKey||e.altKey||e.metaKey||!Object.hasOwn(keys,e.key))return;
  e.preventDefault();flyTo(keys[e.key])
 }
 const events={pointerdown:down,pointermove:drag,pointerup:up,pointerleave:()=>{if(!action)cursor=null},pointercancel:cancel,lostpointercapture:cancel,wheel,keydown:key};
 function visibility(){
  last=0;
  if(document.hidden){cancel();glide=0;cancelAnimationFrame(frame);frame=0}
  else{dirty=true;request()}
 }
 function step(now){
  frame=0;if(ended||document.hidden)return;
  const dt=last?min(.065,(now-last)/1000):0;
  if(aim){
   if(!aim.at)aim.at=now;
   const f=clamp((now-aim.at)*.001/aim.span);
   view=aim.from+(aim.to-aim.from)*ease(f);dirty=true;
   if(f>=1)aim=null
  }else if(!action&&glide){
   const next=bound(view+glide*dt);
   glide=next<=START||next>=END||abs(glide)<8?0:glide*Math.exp(-dt*5.2);
   view=next;dirty=true
  }
  if(dirty||!reduced&&(!last||dt>=.03)){
   last=now;dirty=false;
   if(!reduced)t+=dt;
   if(opacity!==showSigns)opacity=clamp(opacity+(showSigns?dt:-dt)*3.7);
   paint()
  }
  if(!reduced||aim||glide||dirty)request()
 }
 if(el.style){el.style.touchAction='none';el.style.cursor='grab'}
 el.tabIndex=0;
 for(const name in events)el.addEventListener(name,events[name],{passive:name!=='wheel'&&name!=='keydown'});
 document.addEventListener('visibilitychange',visibility);
 paint();dirty=false;
 if(!reduced)request();
 cleanup=()=>{
  ended=true;land.dispose();
  unlisten();mist?.removeEventListener?.('load',refont)
  cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',visibility);
  for(const k in events)el.removeEventListener(k,events[k]);

 }
}
return {mount,move,focus,stop,vista,card,labels,height}
})();
