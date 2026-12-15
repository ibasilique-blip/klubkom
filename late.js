// A travelling peepshow. Props and poses are sampled from scene time so
// pausing, skipping and the stills for reduced motion share the same artwork.
const Late=(()=>{
'use strict';
const {sin,cos,PI}=Math,TAU=PI*2;
const {circ,draw:path,star,box,line,grad,glint,heart,weave,bow}=Art;
const gold='#ffdc72',cream='#fff5cd',dark='#6b3653',chestnut='#924246';
const unit=x=>Math.max(0,Math.min(1,x));
const ease=(t,a,b)=>{const q=unit((t-a)/(b-a));return q*q*(3-2*q)};
const arc=(t,a,b)=>sin(PI*unit((t-a)/(b-a)))**2;
function at(c,x,y,rot=0,s=1,h=s){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,h)}
function seam(c,d,col=cream,w=1.4){
 c.save();c.setLineDash([3,4]);path(c,d,null,col,w);c.restore()
}
function twinkles(c,x,y,t,start,m=6,r=50){
 for(let i=0;i<m;i++){
  const a=i*TAU/m,q=unit((t-start-.04*(i%4))/.85);
  if(q>0&&q<1)glint(c,x+cos(a)*r*(.25+.75*q),y+sin(a)*r*(.25+.75*q)-q*q*12,10*sin(PI*q),i%2?cream:gold)
 }
}
// Keep only the current scene's textured set pieces in memory.
let scene=-1;const cache=new Map();
function clear(){for(const el of cache.values())el.width=el.height=0;cache.clear();scene=-1}
function stamp(c,key,w,h,make,s=2){
 let el=cache.get(key);
 if(!el){
  el=document.createElement('canvas');el.width=w*s;el.height=h*s;
  const ctx=el.getContext('2d');ctx.scale(s,s);ctx.lineCap=ctx.lineJoin='round';
  make(ctx);cache.set(key,el)
 }
 c.drawImage(el,0,0,w,h)
}
function flower(c,x,y,r,t,petal='#f8848f'){
 at(c,x,y,.11*sin(t*2),r/15);
 for(let i=0;i<5;i++){c.rotate(TAU/5);circ(c,0,-8,6,petal,dark,1.3,7);circ(c,-2,-11,1.2,cream)}
 circ(c,0,0,5,gold,chestnut,1.1);c.restore()
}
function bell(c,x,y,r,rot=0){
 at(c,x,y,rot,r/12);circ(c,0,-11,4,cream,chestnut,2);
 circ(c,0,0,12,grad(c,-12,12,'#fff7c7','#ffcf43','#e47333'),chestnut,1.6);
 path(c,'M-11 -4Q0 1 11 -4',null,'#b7603a',2.4);
 path(c,'M-11 -5Q0 0 11 -5',null,'#fff5b2',1.7);
 circ(c,0,4,2.8,chestnut);line(c,0,5,0,11,chestnut,1.8);
 line(c,-6,-7,-4,-8,cream,2.5);c.restore()
}
function shelf(c,y,w=326){
 at(c,180,y);
 const r=w/2;
 circ(c,0,11,r,grad(c,6,35,'#b44753','#653452'),dark,2,28);
 circ(c,0,0,r,grad(c,-28,24,'#ffbb78','#f18c65','#c75952'),dark,2.4,27);
 c.setLineDash([4,4]);circ(c,0,0,r-8,null,'#ffe8a8',1.4,22);c.restore()
}
function dinghy(c,x,y,r,t){
 at(c,x,y,.12*sin(t*3),r/30);
 path(c,'M-30 0Q-18 19 12 14Q24 13 30 -3Z','#e2624e',dark,2);
 line(c,-26,2,27,-1,cream,3);line(c,2,-44,2,-2,dark,3);
 path(c,'M-1 -42Q-25 -25 -23 -6L-1 -9ZM6 -35L24 -8L7 -10Z','#fff1c4',dark,1.7);
 path(c,'M-1 -42L-12 -33L-1 -34Z','#e9634b',dark,1);
 for(let j=0;j<3;j++)circ(c,j*10-10,7,2,cream);c.restore()
}
const frame='M64 422V222C64 83 306 99 306 205V422Z';
function ice(c){
 // Fine faceted matte on the glass, with tiny frosted branches.
 c.fillStyle=grad(c,117,420,'#9ed8ea','#7ca7da','#4187ab');c.fillRect(54,115,263,310);
 path(c,'M29 265L211 118H265L45 313ZM77 365L323 134V154ZM103 420L326 191V215L143 422Z','#e7ffff24');
 for(let j=0;j<30;j++){
  at(c,73+j*131%225,147+j*157%263, j*2,.45+(j%5)*.24);
  for(let i=0;i<6;i++){
   c.rotate(PI/3);
   path(c,'M0 0V-9M-3 -7L0 -4L3 -7',null,'#ebfeff8f',1.1)
  }c.restore()
 }
 weave(c,54,113,260,310,.57)
}
function greenhouse(c){
 path(c,frame,null,'#183d53',30);
 path(c,frame,null,grad(c,116,415,'#7bd4a5','#329285','#1c606b'),25);
 seam(c,frame,'#ace9ba',1.8);
 path(c,frame,null,'#06496057',7);
 box(c,43,402,287,30,12,'#155262','#133c56',3);
 box(c,39,399,295,19,9,grad(c,399,418,'#91e4b9','#5cb199'),'#205867',2.3);
 line(c,58,404,312,404,'#e9ffd58f',2);
 for(let i=0;i<7;i++){
  const x=91+31*i,y=181-26*sin(PI*i/6);
  star(c,x,y,i===3?12:6,cream,chestnut,.17*i-.5)
 }
}
// Kinetics shared by the shots. Velocity in a jump stays nonzero at landing.
const hop=(t,a,b)=>{const p=unit((t-a)/(b-a));return 4*p*(1-p)};
const ring=(t,a,hz=18)=>t<a?0:sin(hz*(t-a))*Math.exp(-5*(t-a));
const openUp=(t,a,b)=>ease(t,a,b)+.16*ring(t,b);
function close(c,x,y,z=1,roll=0){
 at(c,180,277,roll,z);c.translate(-x,-y)
}
function sparks(c,x,y,t,a,n=9,range=155){
 for(let j=0;j<n;j++){
  const u=unit((t-a-.08*(j%3))/1.52);
  if(!u||u===1)continue;
  const ang=-PI/2+1.48*sin(j*19+3),r=range*(.71+.22*cos(j*11));
  at(c,x+cos(ang)*r*u,y+sin(ang)*r*2*u+range*1.9*u*u,j+u*6,sin(PI*u)**.52);
  if(j%3===1)star(c,0,0,9,gold,chestnut);
  else if(j%3===2)heart(c,0,0,8,'#ff8281',chestnut);
  else glint(c,0,0,11,cream);
  c.restore()
 }
}
function motes(c,t,col=gold){
 c.save();
 for(let j=0;j<18;j++){
  const x=180+(126+56*sin(j*3.73))*(j%2?1:-1)+sin(t*1.3+j)*9;
  const y=395-((t*18+j*91)%310);
  c.globalAlpha=.19+.1*cos(j+3*t);
  circ(c,x,y,2+(j*13%11),col)
 }
 c.restore()
}

function wicker(c,H,x,y,r){
 at(c,x,y,0,r/300);c.translate(-150,-81);
 stamp(c,'basket',300,180,a=>H.basket(a,150,81,300),2.3);
 c.restore()
}
// The cold window, then its reverse angle: all those parcels are tiny quilts.
function bud(c,t){
 const cold=1-ease(t,2.8,4.8),grow=openUp(t,5.26,5.75);
 at(c,0,0,cold*(.04*sin(t*22)+.026*cos(t*27))-.28*grow+.06*sin(t*4),1,1+.25*grow);
 path(c,'M0 0Q15 -55 -17 -76',null,'#174d48',9);
 path(c,'M0 0Q15 -55 -17 -76',null,'#aed754',5);
 for(const side of [-1,1]){
  at(c,2,-43+side*6,side*(-.3*cold+.2*grow+.09*sin(t*6+side)),side,1);
  path(c,'M-3 0C-3 -29 19 -45 49 -44Q49 -4 -3 0Z',grad(c,-44,0,'#ddfc71','#7dc84c','#2b9f74'),'#234d54',2.2);
  path(c,'M-3 0L41 -38M11 -14L10 -25M11 -14L27 -15M23 -25L24 -36',null,'#d9ff9b',1.8);
  circ(c,39,-29,4,'#fffdefc7');c.restore()
 }
 const swell=ease(t,3.4,5.19);
 if(swell){
  at(c,-16,-74,0,.4*swell+.58*grow,(.4*swell+.58*grow)/(1+.68*grow));
  flower(c,0,0,39,t,'#ff8c75');c.restore()
 }
 c.restore()
}
function pot(c,t){
 path(c,'M-43 -5L-33 49Q-31 61 12 58Q29 58 32 48L42 -5Z',grad(c,0,55,'#ae463b','#ee7350','#c84f49'),dark,2.6);
 box(c,-48,-11,96,21,8,grad(c,-11,10,'#ffbe81','#ff8752'),dark,2);
 heart(c,0,34,13,'#fff0a3',chestnut)
}
function quilt(c,i){
 const p=[['#f99870','#e44b67'],['#ace58a','#339690'],['#ffd276','#ee774c']][i];
 const d='M-65 -6Q-65 -30 -37 -21Q3 -10 45 -22Q64 -27 64 -10L66 2Q69 23 42 24Q0 32 -41 24Q-66 22 -65 -6Z';
 path(c,d,grad(c,-23,28,p[0],p[1]),dark,2.6);
 c.save();c.clip(new Path2D(d));weave(c,-68,-24,138,56,.68);c.restore();
 seam(c,'M-58 5Q-55 18 -33 18Q22 25 39 18Q56 17 58 6');
 path(c,'M-52 -16Q0 0 54 -16',null,'#fff9d677',3);
 for(let j=-2;j<=2;j++){
  if((i+j)%2)glint(c,j*21,4-j*j,6,cream);
  else star(c,j*21,4-j*j,7,gold,chestnut,j*.16)
 }
}
function frost(c,t,H){
 // Stay on the plant from first breath to last petal. The clearing circle
 // in the glass opens up into the conservatory behind the little pot.
 const puff=arc(t,.45,1.61),lean=arc(t,.31,1.78),surprise=hop(t,1.59,2.19);
 const warm=ease(t,.71,2.35),sweep=ease(t,2.08,2.92),summer=ease(t,3.1,5.74);
 const recoil=ring(t,5.51,16),slide=ease(t,5.19,6.15);
 const curl=arc(t,4.82,5.47),spring=hop(t,5.47,6.24),squash=ring(t,6.24);
 const catchUp=ease(t,6.05,6.8),tickle=arc(t,6.69,7.2);
 const x=211+21*slide,cy=351-9*lean-7*surprise-22*slide+10*curl-66*spring+10*squash-9*tickle;
 const cx=89+22*lean-9*surprise-23*arc(t,3.04,4.12)+2*slide;
 const drift=ease(t,1.28,2.38)-ease(t,2.38,3.29);
 close(c,169+23*drift+15*curl-19*catchUp,299-15*drift-30*slide+32*catchUp,
   1.12+.28*drift+.14*curl-.13*slide+.22*catchUp,.032*(1-warm)+.018*recoil);
 H.glow(c,180,311,293,'#ffd365',.16+summer*.58);
 at(c,184,408,0,1.07+.47*sweep,1.03+.28*sweep);c.translate(-184,-406);
 c.save();c.clip(new Path2D(frame));
 c.fillStyle=grad(c,116,412,'#193b64','#237578','#69ad73');c.fillRect(54,110,270,310);
 H.glow(c,176,296,177,'#ffe384',.18+.62*summer);
 for(let j=0;j<12;j++){
  at(c,60+j*23,412,cos(j*7)+.12*sin(t*2+j),.7+j%4*.2);
  path(c,'M0 13Q-47 -51 6 -115Q46 -43 0 13Z',grad(c,-114,6,'#8acf80','#28676a'),'#205a61',1.8);
  path(c,'M1 -91Q-6 -48 0 -1',null,'#d8fda95f',2.3);c.restore()
 }
 c.restore();
 at(c,30,100);
 stamp(c,'rim',308,342,a=>{a.translate(-30,-100);greenhouse(a)});
 c.restore();c.restore();
 shelf(c,410,475);
 const center=184,scale=1.07+.47*sweep,vertical=1.03+.28*sweep;
 const glassY=408-406*vertical;
 const rr=96*warm+198*sweep;
 circ(c,x,404,78,'#2d245850',null,0,12);
 at(c,x,400,0,1+.14*curl-.06*recoil,1-.23*curl+.14*recoil);c.translate(0,-60);
 pot(c,t);at(c,0,-4,0,1,1+.38*slide);bud(c,t);c.restore();
 c.restore();
 if(sweep<1){
  c.save();
  const mask=new Path2D();mask.rect(-200,-60,750,680);
  mask.moveTo(207+rr,273);mask.arc(207,273,rr,0,TAU);c.clip(mask,'evenodd');
  at(c,center,glassY,0,scale,vertical);c.translate(-center,0);
  c.clip(new Path2D(frame));c.beginPath();c.rect(53,100,266,287);c.clip();at(c,54,113);
  stamp(c,'ice',264,314,a=>{a.translate(-54,-113);ice(a)});
  c.restore();c.restore();c.restore();
  if(rr>0){
   c.save();c.globalAlpha*=1-sweep;
   circ(c,207,273,rr,null,'#f6ffffa1',3.5);
   for(let i=0;i<15;i++){
    const a=i*2.39,s=sin(a),v=cos(a);
    circ(c,207+v*(rr+2),273+s*(rr+1)+(s>0?15*ease(t,1.81,2.6):0),2.2*warm,'#efffffab',null,0,3.8*warm)
   }
   c.restore()
  }
 }
 // The first cat backs up to make room for the parcels, then springs
 // onto the top step. The floret follows the tip of its nose.
 if(slide){
  at(c,cx,399,0,.89*slide,.48*slide-.07*squash);
  quilt(c,1);c.restore()
 }
 const perch=351-12*slide;
 circ(c,cx,perch+52,59-21*spring,'#2d26585c',null,0,11-5*spring);
 const peek=arc(t,2.87,4.07);
 H.cat(c,54,cx,cy+11*peek,69,t,{yaw:.72-.62*catchUp,look:.9-1.26*catchUp,lookY:-1+.72*peek+1.4*catchUp,brow:.64-.31*slide,
  angle:.05+.14*lean-.17*surprise-.19*spring+.14*tickle,
  face:puff>.18?'ooh':t<1.6?'open':t<2.7?'wide':peek>.31?'squint':t<5.15?'twinkle':t<6.4?'ooh':t<6.87?'wide':t<7.11?'squint':'smile',
  sx:1-.055*puff+.07*curl+.1*squash,sy:1+.056*puff-.1*curl+.08*spring-.12*squash});
 for(let i=0;i<5;i++){
  const f=unit((t-.65-.06*i)/.8);
  if(f>0&&f<1){
   c.save();c.globalAlpha*=.72*sin(PI*f);
   circ(c,132+75*f,355-99*f+i*3,3+16*f,'#e3faff');c.restore()
  }
 }
 twinkles(c,210,264,t,1.48,7,79);
 // Each gift is nudged with a cheek. The helpers recoil on contact and
 // peek back at the pot as their little quilts settle one after another.
 for(let j=0;j<3;j++){
  const start=[2.45,3.14,3.91][j],d=j%2?-1:1;
  if(t<=start)continue;
  const land=start+.54,arrive=ease(t,start,land),pull=ease(t,land-.06,land+.52);
  const drop=hop(t,start,land),shift=d*(268*(1-arrive)-11*ring(t,land));
  const vx=x+shift,vy=375-24*j-65*drop+(20-13*j)*curl+6*ring(t,land);
  if(pull<1){
   const hx=vx+d*(99+177*pull),hy=vy-52-39*drop-34*pull;
   H.cat(c,44+j,hx,hy,53,t,{small:true,angle:-d*(.15+drop*.13),yaw:-d,look:-d,lookY:.7,face:pull>.06?'smile':'twinkle',sy:1-.16*ring(t,land)});
  }
  at(c,vx,vy,d*(.41*(1-arrive)-.06*ring(t,land)),(1+.03*j)*(1+.1*curl),1-.14*curl-.12*ring(t,land)+.1*recoil);
  at(c,-70,-28);stamp(c,'quilt'+j,140,60,a=>{a.translate(70,28);quilt(a,j)});c.restore();
  c.restore()
 }
 if(slide){
  sparks(c,x-22,237,t,5.46,15,164);twinkles(c,x-31,220,t,5.63,7,76);
  const fly=unit((t-5.71)/1.08),hit=hop(t,6.79,7.07),away=unit((t-7.05)/.93);
  if(fly&&away<1){
   const tip=212+(cx-212)*fly+21*sin(fly*PI*2)-147*away;
   flower(c,tip,189+(cy+9-189)*fly-102*sin(PI*fly)-27*hit-186*away+280*away*away,14*ease(t,5.71,5.83),t,'#ff9785')
  }
  twinkles(c,95,333,t,7.09,5,45);
  c.save();c.globalAlpha*=slide;motes(c,t);c.restore()
 }
 c.restore()
}
// An embroidered portière unfurls onto the tea table.
function curtain(c){
 const fabric='M163 11Q183 83 170 170C157 268 192 269 156 309Q128 334 101 309Q77 331 49 310Q12 325 7 306Q30 227 12 6Z';
 path(c,fabric,grad(c,10,325,'#1e395c','#288790','#31968e','#176173'),'#173658',3);
 c.save();c.clip(new Path2D(fabric));
 for(let i=0;i<4;i++){
  at(c,35+i*38,0,0);
  path(c,'M-6 15Q13 107 -6 212Q-9 270 -2 327L14 329Q3 253 14 185Q23 108 6 30Z','#0e355733');
  path(c,'M-3 23Q14 120 -6 221Q-9 274 -5 326',null,'#84f3cc33',5);
  for(let j=0;j<5;j++){
   const y=57+51*j+i%2*20;
   if((j+i)%2)heart(c,2,y,9,'#f98e78',dark);
   else star(c,2,y,9,gold,dark)
  }c.restore()
 }
 weave(c,4,13,177,318,.53);c.restore();
 seam(c,'M165 20C186 176 152 135 163 227C182 344 124 318 101 300Q74 323 49 299Q28 309 14 302',cream,1.7);
 path(c,'M9 293Q27 304 49 292Q80 313 101 292Q125 310 153 295',null,'#ffb467',4)
}
function cup(c,t,H,empty,open){
 const clock=ease(t,4.03,6.19);
 circ(c,0,72*(1-open),108,'#73275177',null,0,16+66*open);
 at(c,0,0,.026*(1-open)*sin(t*3),.97+.16*open);
 H.glow(c,0,2,151,'#ffe193',.34+.35*clock);
 // Handle and enamel bowl disappear behind the lip as the view tips overhead.
 at(c,0,0,0,1,1-.25*open);
 const handle='M78 -6C151 -25 116 54 65 37';
 path(c,handle,null,dark,24);path(c,handle,null,'#f06460',18);path(c,handle,null,'#ffbe8d',7);c.restore();
 if(open<.99){
  at(c,0,0,0,1,1-open);
  path(c,'M-91 0Q-86 73 -37 74Q44 80 62 65Q88 50 90 0Z',grad(c,0,75,'#c1394a','#ff8670','#bf3a58'),dark,3);
  seam(c,'M-81 19Q-60 82 53 58Q72 54 80 21','#fee3a0');
  for(let i=-2;i<=2;i++)glint(c,i*30,43-i*i*2,9,cream);
  c.restore()
 }
 const h=.365+.635*open;
 at(c,0,0,0,1,h);
 circ(c,0,0,91,grad(c,-70,50,'#ffcaa3','#fff7d9'),dark,3.3);
 circ(c,0,0,82,grad(c,-82,82,'#842145','#e3773a','#f3b64c'),'#ce5436',3);
 path(c,'M-62 19Q-51 59 4 69M17 66L29 64',null,'#fff1a99c',5);
 for(let i=0;i<9;i++){
  const q=i*.96+t*.23;circ(c,72*cos(q),72*sin(q),1.6+1.3*sin(i+2*t),'#ffea9f')
 }
 if(empty){c.restore();c.restore();return}
 at(c,-13*(1-open)+sin(t*2),6*(1-open),-.42*(1-open),.58+.42*open);
 circ(c,0,0,65,'#ffce37',chestnut,2.6);circ(c,0,0,60,'#fffad6');
 for(let i=0;i<10;i++){
  c.rotate(TAU/10);path(c,'M-14 -50Q-1 -55 14 -50L2 -9Q0 -6 -2 -9Z',i%2?'#ffdd39':'#ffb129');
  line(c,1,-46,1,-39,'#ffed87',5)
 }
 if(clock>0&&open>0){
  c.save();c.globalAlpha*=ease(t,4.03,4.67)*open;
  circ(c,0,0,55,grad(c,-54,54,'#fff3ca','#fff9e1','#ffdfa1'));
  c.save();c.setLineDash([1.8,3.5]);circ(c,0,0,57,null,'#9d574886',1.6);c.restore();circ(c,0,0,44,null,'#de8850',1);
  for(let i=0;i<12;i++){
   c.rotate(PI/6);
   if(i%3===2)star(c,0,-49,5,'#ee7559',chestnut);
   else line(c,0,-50,0,-47,'#9b3f47',3)
  }
  for(let i=0;i<2;i++){
   // 16:55. A short spring at the stop, including the hour hand's offset.
   const tick=[4.35,4.97,5.59,6.19].reduce((v,a)=>v+openUp(t,a-.13,a),0);
   at(c,0,0,i?-.524-(4-tick)*PI/2:2.574*clock);
   line(c,0,5,0,i?-38:-24,'#443451',i?4:6);
   c.restore()
  }
  circ(c,0,0,6,'#ef6154',dark,1.5);circ(c,-1,-2,2,cream);
  c.restore()
 }
 c.restore();c.restore();c.restore();
}
function teaRoom(c,t,H){
 at(c,-48,-40);
 stamp(c,'room',460,730,c=>{
 c.translate(48,40);
 c.fillStyle=grad(c,60,460,'#182f54','#197674','#318986','#ffd08e');c.fillRect(-80,-110,550,835);
 for(let j=-2;j<13;j++){
  at(c,12+j*35,0);c.fillStyle='#19356336';c.fillRect(0,-80,16,760);
  for(let k=0;k<6;k++)glint(c,25,k*73+j%2*25,3.6,'#9be4ac6b');
  c.restore()
 }
 H.glow(c,176,316,253,'#ffde7f',.55);
 // The garden room has one round window overlooking the incoming sail.
 at(c,93,200,0,1.26);
 circ(c,0,0,58,'#4d324455',dark,2);
 circ(c,0,0,55,grad(c,-55,55,'#fff4b4','#ce7142'),dark,3);
 circ(c,0,0,46,grad(c,-45,45,'#346891','#89d6ca','#36a7b7'),chestnut,2);
 for(let j=0;j<12;j++){
  const angle=TAU*j/12;
  circ(c,50*cos(angle),50*sin(angle),2.1,cream,chestnut,.76)
 }
 c.restore();
 shelf(c,420,526)
 },1.5);
 c.restore();
 at(c,93,200,0,1.26);
 c.save();circ(c,0,0,45,'#ffeeb333');c.clip();
 path(c,'M-48 8Q1 -2 48 10V59H-48Z','#287690');
 for(let j=0;j<7;j++)line(c,-39+9*j+4*sin(t+j),13+j%3*8,-27+9*j+4*sin(j+t),13+j%3*8,'#b4fff0',1.8);
 dinghy(c,-31+5*t+3*sin(t),7+3*cos(t*3),26,t);
 path(c,'M-33 -6Q-27 -31 -10 -34M17 32L25 28',null,'#fff9e9a1',5);
 c.restore();c.restore()
}
function invitation(c,t){
 at(c,52,389+2*sin(t*2),-.21,.85);
 c.translate(-49,-64);
 stamp(c,'card',98,118,c=>{
 c.translate(49,64);
 // Kiwi's island, with a tiny triangular sail over the front door.
 box(c,-45,-48,88,97,7,'#ffe7ac',dark,2.5);box(c,-39,-41,76,82,5,'#ace0df','#cb7f50');
 circ(c,-20,-27,8,'#fff4a2');
 path(c,'M-38 26Q-4 0 36 24V40H-38Z','#57a6b8');
 path(c,'M-33 19Q2 -13 32 19Q2 28 -33 19Z','#fff1a3','#469267',2);
 box(c,-12,-8,29,22,2,'#fff0c2','#ab674c',2);
 path(c,'M-19 -8L1 -25L23 -8Z','#e35b4d',chestnut,1.6);
 box(c,-2,3,7,11,2,'#468685','#38566a',1);path(c,'M-5 -2L4 -9V-2Z',cream,chestnut,1.2);
 bow(c,3,-45,11,.1)
 });c.restore()
}
function curtains(c,t){
 const pull=ease(t,1.07,1.86);
 if(pull===1)return;
 for(let i of [-1,1]){
  at(c,180+i*(200+199*pull),-86+16*pull,-i*.048*pull,i<0?1.17:-1.17,1.91);
  stamp(c,'curtain',185,340,curtain);c.restore()
 }
 for(let j=0;j<2;j++){
  const hot=.21+j*.49,q=ease(t,hot,hot+.52);
  const x=180+(j?1:-1)*(184*pull+45*q),y=227+j*90-18*hop(t,hot,hot+.53);
  Art.button(c,x,y,31+arc(t,hot,hot+.53)*6,t,.12*sin(3*t)+q*PI);
  twinkles(c,180,y,t,hot+.14,5,50)
 }
}
function tea(c,t,H){
 // A single sustained arc around the enamel cup. Rotate the saucer,
 // steepen the lip and push the lens in step with the ticking.
 const lean=arc(t,1.78,3.73),poke=ease(t,2.45,3.12);
 const crane=ease(t,2.88,4.29)-ease(t,6.06,6.9),wind=ease(t,4.8,5.9)-ease(t,6.02,6.83);
 const back=hop(t,6.3,6.92),brake=arc(t,6.79,7.19),dash=unit((t-7.05)/1.25);
 const run=hop(t,7.07,7.5)+.8*hop(t,7.5,7.86);
 const x=253-54*lean+22*back-19*brake+275*dash*dash;
 const y=353+11*lean-85*back+13*brake-50*run-67*crane;
 const zoom=1+.18*poke+.33*crane+.14*wind-.2*ease(t,6.43,7.4);
 close(c,180-37*crane-14*wind+26*ease(t,6.3,6.81)-24*ease(t,7.28,8.41),
   277+44*poke+11*crane-14*back-28*ease(t,7.34,8.26),zoom,.028*lean-.03*back);
 teaRoom(c,t,H);
 // Parallax of the table rises as the camera lifts above the lemon.
 if(crane){
  c.save();c.globalAlpha*=crane;
  c.fillStyle=grad(c,124,507,'#59255200','#db655b','#f59a62','#533566');c.fillRect(-48,126,460,594);
  c.restore()
 }
 const wobble=ring(t,3.02)+ring(t,7.42,15);
 const px=115+25*crane,py=368-36*crane;
 at(c,px,418-86*crane,.07*wobble,.8+.14*crane,.145+.73*crane);
 circ(c,0,10,143,'#5b244455',dark,3);
 circ(c,0,0,142,grad(c,-145,139,'#ffdcc6','#fff7ca','#f5a072'),dark,3);
 for(let j=0;j<24;j++){
  const l=j*PI/12;
  if(j%3===0)heart(c,126*cos(l),126*sin(l),8,'#fa8e6c',chestnut);
  else glint(c,126*cos(l),126*sin(l),5,'#c3464b')
 }
 c.restore();
 invitation(c,t);
 const late=t>=6.23;
 circ(c,x,415-18*crane,73-26*back-9*run,'#4a255863',null,0,11);
 H.cat(c,63,x,y,77,t,{look:late?2*ease(t,6.51,6.81)-1:-1,yaw:late?1.62*ease(t,6.48,6.88)-.72:-.61,
  lookY:.61-.66*ease(t,6.4,7),angle:-.26*lean+.2*back+.25*dash-.12*crane,
  face:!late?lean>.4?'sly':t>3.2?'ooh':'gentle':t<6.8?'ooh':t<7.07?'squint':'wide',brow:late?.72:.28,talk:.5*back,
  sx:1-.06*back+.11*brake+.045*lean,sy:1+.09*back-.15*brake-.07*lean});
 at(c,px,py,.16*wobble+.028*crane,.76+.23*crane);
 cup(c,t,H,t>7.52,crane);
 for(let j=0;j<4;j++){
  const a=4.35+j*.62,p=unit((t-a)/.66);
  if(p&&p<1){
   c.save();c.globalAlpha*=(1-p)*crane;
   circ(c,0,0,76+60*p,null,'#fff9bf',2.3);c.restore()
  }
 }
 // One stray drop spins back into the tea, setting the hands in motion.
 const jump=unit((t-3.04)/.82);
 if(jump&&jump<1){
  const p=4*jump*(1-jump);
  circ(c,67-61*jump,-8-79*p,7*p,'#f39c43',cream,1,11*p);
  for(let j=0;j<4;j++){
   const z=unit((t-3.12-.03*j)/.45);
   if(z&&z<1)circ(c,45+j*13,-16-37*sin(PI*z)+9*z,4*sin(PI*z),'#ffa844',cream,1)
  }
 }
 if(t>3.86&&t<4.35){
  const rip=unit((t-3.86)/.49);
  c.save();c.globalAlpha*=1-rip;circ(c,0,0,73*rip,null,'#fffcd9',2.6);c.restore()
 }
 twinkles(c,0,-2,t,5.79,7,95);
 c.restore();
 // The lemon gets left behind, catches up one beat later.
 const toss=unit((t-7.52)/1.27);
 if(toss>0&&toss<1){
  const tx=105+325*toss,ty=370-177*sin(PI*toss)-37*toss;
  at(c,tx,ty,8*toss-.42,.78+.21*sin(PI*toss),.29+.65*sin(PI*toss));
  circ(c,0,0,37,'#ffbc38',chestnut,2.9);circ(c,0,0,32,'#fff7c8');
  for(let j=0;j<10;j++){c.rotate(TAU/10);path(c,'M-8 -26Q0 -30 8 -26L0 -2Z','#ffd13d')}
  c.restore();twinkles(c,149,358,t,7.53,7,61)
 }
 for(let j=0;j<3;j++){
  const u=unit((t-7.27-j*.18)/.72);
  if(u&&u<1){c.save();c.globalAlpha*=1-u;H.cloud(c,225+48*j-54*u,385-29*u,15+u*29);c.restore()}
 }
 curtains(c,t);c.restore()
}
function atelier(c){
 const wall='#653755';
 path(c,'M18 82Q15 33 88 33Q161 33 158 84L161 240H15Z',grad(c,50,240,'#efac63','#b95242'),wall,4);
 for(let j=0;j<12;j++)line(c,21+j*12,59,21+j*12,232,'#963c4d66',3);
 path(c,'M-2 80Q28 5 86 7Q153 3 178 78L161 87Q130 58 86 67Q43 58 12 91Z',grad(c,5,96,'#ffc373','#f56a50','#af3251'),wall,3);
 seam(c,'M5 75Q29 15 91 15Q142 16 169 74','#ffe4a4',2);
 path(c,'M16 72Q47 45 87 50Q132 45 159 71',null,'#ffb266',5);
 box(c,27,78,122,132,24,'#82404c',wall,4);
 box(c,32,77,112,124,22,grad(c,70,197,'#fffada','#ffe581','#ffb048'),cream,5);
 line(c,88,78,88,164,'#b45747',5);line(c,33,116,144,116,'#b45747',5);
 line(c,90,78,90,164,'#ffe8b8',2);line(c,33,118,144,118,'#ffe8b8',2);
 box(c,19,190,139,22,7,'#489990',wall,3);line(c,27,195,150,195,'#9be1ab',3);
 Art.yarn(c,89,40,21)
}
function note(c,x,y,t,a,dir=1,mag=1){
 const q=unit((t-a)/1.25);
 if(!q||q===1)return;
 at(c,x+dir*68*q,y-123*q+12*sin(PI*q*2),-.23+.55*q,mag*sin(PI*q)**.5);
 circ(c,-6,8,8,cream,dark,1.8,6);
 path(c,'M-1 8V-16Q18 -11 9 0Q5 -6 2 -6V8Z',gold,dark,1.8);c.restore()
}
function cuckoo(c,H,x,y,r,t,tilt,sleep=0,sing=0){
 // Keep the feather and eyelid overlays in the same local space as Thread.bird.
  H.bird(c,x,y,r,t,tilt);
  if(!sleep&&!sing)return;
  at(c,x,y,tilt,r/45);
  if(sleep){
   c.save();c.globalAlpha*=sleep;
   circ(c,16,-12,10.2,'#ffedbb');
   path(c,'M10 -12Q16 -5 23 -13',null,'#243149',2.5);c.restore()
  }
  if(sing){
   at(c,31,-1,.46*sing);
   path(c,'M0 0L17 -2L-1 5Z','#ff9251',chestnut,1.6);c.restore()
  }
  c.restore()
}
function chalet(c){
 path(c,'M55 400V192Q180 24 305 192V430L180 518L55 430Z',grad(c,97,480,'#a14650','#f7a15f','#9a455e','#512c5d'),dark,4);
 for(let j=0;j<13;j++)line(c,64+j*19,197,64+j*19,428,'#75305263',3);
 path(c,'M22 178L161 69Q180 55 201 69L338 178Q346 188 331 202L314 214Q177 129 46 214L28 202Q14 192 22 178Z',grad(c,60,217,'#ffdc7e','#fc7260','#b63558'),dark,4);
 seam(c,'M28 187L166 78Q180 69 194 78L331 186',cream,2);
 path(c,'M42 191L180 110L318 191',null,'#ffbf78',5);
 heart(c,180,111,23,'#ffe881',dark,2);
 const gate='M85 338V236C85 118 275 118 275 236V338Z';
 path(c,gate,grad(c,154,340,'#472951','#403968','#88596e'),dark,18);
 path(c,gate,null,'#ffd17d',12);seam(c,gate,'#e07853',2.3);
 for(let i=0;i<6;i++)glint(c,111+26*i,209+18*sin(i*5),5,cream);
 box(c,57,325,246,29,12,grad(c,325,353,'#90e1bd','#378c8d'),'#472e55',3);
 seam(c,'M68 339H294');
 circ(c,180,426,75,grad(c,350,499,'#fff39a','#ed864b'),dark,4);
 circ(c,180,426,62,'#ffefbb','#aa5149',2.5);
 at(c,180,426);
 for(let i=0;i<12;i++){
  c.rotate(PI/6);
  if(i%3===2)star(c,0,-52,6,'#fa8461',chestnut);
  else line(c,0,-50,0,-54,chestnut,2.8)
 }
 path(c,'M-20 -36L0 0L13 24',null,'#482957',6);circ(c,0,0,6,'#ff6455',dark,1.7);
 c.restore()
}
function clockwork(c,t,H){
 const bob=arc(t,.37,.84)+arc(t,1.01,1.44),nod=arc(t,1.32,2.84);
 const sneak=ease(t,2.2,3.38),pounce=hop(t,3.56,4.17);
 const call1=arc(t,4.42,4.96),call2=arc(t,5.11,5.69),meow=call1+call2;
 const land=ring(t,4.17),pullBack=ease(t,2.86,3.98),lift=ease(t,6.25,7.88);
 const panY=259+48*sneak-45*pullBack-27*ease(t,6.19,7.38);
 const zoom=1.35+.2*nod-.36*pullBack+.13*meow+.09*ease(t,5.64,6.47);
 close(c,172-24*sneak+32*pullBack,panY-559*lift,zoom,.028*nod);
 const swing=.38*sin(PI*t);
 at(c,180,475,swing);
 line(c,0,-16,0,75,dark,10);line(c,0,-16,0,75,'#fead5c',5);bell(c,0,86,24,.13*sin(7*t));c.restore();
 stamp(c,'clock',360,526,chalet);
 // The same blanket the bird was sleeping under gets kicked loose.
 // The corner catches on the windowsill, springs free, and falls.
 const pull=ease(t,2.74,3.53),fall=unit((t-3.52)/.77);
 if(fall<1){
  at(c,178-132*pull-74*fall,308+78*pull-7*nod+342*fall*fall,-.24*pull-1.1*fall);
  const d='M-97 -18Q-78 -30 -44 -20Q-14 -8 28 -18Q81 -31 96 -16L90 28Q16 57 -89 37Z';
  path(c,d,grad(c,-18,44,'#f8f8e9','#accfef','#7a83bc'),'#4e4982',2.4);
  path(c,'M-84 -11Q-17 14 84 -11',null,'#68a1cf',7);seam(c,'M-84 -11Q-17 14 84 -11');
  for(let i=-2;i<=2;i++)star(c,i*35,23-i*i,8,'#ffe1a1','#ad755b',i);
  c.restore()
 }
 if(sneak>0){
  const arrive=ease(t,3.56,4.17),peek=ease(t,5.67,6.09);
  const x=-97+156*sneak+120*arrive+8*land-5*meow,anticipate=arc(t,3.17,3.56);
  const y=506-145*sneak+14*anticipate-93*arrive-91*pounce+9*land-13*meow;
  H.cat(c,72,x,y,56+17*arrive,t,{face:pounce>.06?'squint':meow>.15?'music':peek>.26?'twinkle':arrive>.92?'wide':'impish',
   talk:meow,yaw:.76-.41*arrive+.28*peek,look:.8,lookY:-.85,earL:.46*call1,earR:.4*call2,
   tilt:-.09*call1+.11*call2+.19*pounce-.17*peek,angle:.31*pounce-.18*anticipate,
   sy:1-.13*land+.07*meow-.14*anticipate,sx:1+.09*land-.04*meow+.1*anticipate});
 }
 if(t<6.25){
  const flutter=ease(t,3.53,4.45),surprise=hop(t,4.58,5.19)+.78*hop(t,5.24,5.86);
  const bx=169+21*flutter+121*hop(t,3.37,4.59);
  const by=262+25*nod-21*bob-18*sneak-87*flutter-110*hop(t,3.43,4.65)-32*surprise;
  cuckoo(c,H,bx,by,77-30*flutter,t-arc(t,1.35,2.79)*.19,
   .08+.41*nod-.19*bob-.2*sneak+.41*surprise+.17*cos(4*t)*flutter,ease(t,1.26,1.58)*(1-ease(t,2.51,2.88)),bob)
 }
 note(c,231,225,t,.58);note(c,231,221,t,1.18);
 note(c,211,263,t,4.69,1,1.33);note(c,211,265,t,5.34,1,1.18);
 twinkles(c,186,153,t,6.47,7,69);
 c.restore()
}
// A flight trail drawn from previous points of the same trajectory.
function orbit(q){
 let a=TAU*q;
 return [180+111*sin(a)**3,282-7*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
}
function soar(c,t,H){
 const enter=ease(t,6.25,7.84),p=unit((t-7.84)/2.73),go=ease(t,10.57,11.85);
 const [x,y]=orbit(p);
 // Keep the singer in frame across the clock, the sky and the attic.
 // Both sets move behind her. The embroidered line traces her actual loop.
 close(c,180+12*sin(p*TAU),269+540*go,1+.09*sin(p*PI),.048*sin(t*2)*enter);
 const loop=new Path2D();loop.moveTo(...orbit(0));
 if(p>0){
  for(let j=1;j<=80;j++)loop.lineTo(...orbit(p*j/80));
  H.glow(c,180,280,200,'#ff976a',p*.68);H.cord(c,loop,5);
  for(let j=0;j<21*p;j++){
   const [xx,yy]=orbit(j/21);
   glint(c,xx,yy,(5+3*cos(j+t*7))*ease(p*21-j,0,.52),cream)
  }
 }
 twinkles(c,180,374,t,8.98,8,63);
 twinkles(c,180,211,t,10.47,8,76);
 c.restore();
 const drift=arc(t,6.25,7.84),dive=arc(t,10.57,11.85);
 const z=1+.09*sin(p*PI),angle=.048*sin(t*2)*enter;
 const px=(x-180-12*sin(p*TAU))*z,py=(y-269)*z;
 const bx=180+px*cos(angle)-py*sin(angle)+11*(1-enter)+97*drift-72*go-109*dive;
 const by=277+px*sin(angle)+py*cos(angle)-91*(1-enter)+19*drift+1.5*go+72*dive;
 const bank=.87*ease(p,.08,.29)+4.55*ease(p,.31,.68)+.86*ease(p,.72,.97);
 at(c,bx,by,bank);
 const wing=.32*(1-enter);
 cuckoo(c,H,0,0,51-10*enter+16*hop(p,.3,.66)+36*go,t,wing-.27+.64*sin(p*TAU)-.018*go+.24*dive,0,arc(t,11.71,12.08));c.restore()
}
const tune=[11.85,12.32,13.08,13.4,13.88,14.16,14.74];
function duet(c,t,H){
 const expansion=ease(t,11.6,12.82),jump=hop(t,14.61,15.5);
 const track=ease(t,10.66,11.85);
 close(c,153+32*expansion,294-624*(1-track),1.23-.2*expansion+.15*jump,.04*jump);
 box(c,168,356,199,260,7,grad(c,348,534,"#b55244","#64315c"),dark,3);
 for(let i=0;i<10;i++)line(c,181+19*i,381,181+19*i,549,"#7d34526b",4);
 path(c,"M40 353Q112 355 160 449L183 450V348Z",grad(c,350,448,"#ec8251","#a94e53"),dark,3);
 path(c,"M60 353Q122 355 167 436",null,"#f8be6f",5);
 at(c,148,84,0,1.29);stamp(c,'attic',178,244,atelier);c.restore();
 const show=openUp(t,12.11,12.8);
 let a=0,b=0;
 for(let j=0;j<tune.length;j++){
  const q=arc(t,tune[j]-.14,tune[j]+.23);
  if(j===2||j===3||j>=5)b+=q;
  if(j<2||j===4||j===6)a+=q
 }
 c.save();box(c,191,185,145,149,24,'#ffa83119');c.clip();
 H.cat(c,73,260,396-126*show-13*b,61,t,{small:true,yaw:-.66,look:-1,tilt:-.14+.27*b,face:b>.12?'music':jump>.1?'smile':'twinkle',talk:b,earL:.39*b,sy:1+.09*b});
 c.restore();
 box(c,9,338,218,20,10,grad(c,338,358,'#ffde95','#d75551'),dark,2.6);
 seam(c,'M19 349H215');
 const x=96,y=290-15*a-107*jump;
 circ(c,92,338,49-20*jump,'#4f225873',null,0,8);
 if(t>=11.85)cuckoo(c,H,x,y,63,t,-.19-.18*a+.24*jump,0,a);
 Art.yarn(c,165,318-43*jump,21,.4+1.9*jump);
 for(let j=0;j<tune.length;j++){
  const singer=j===2||j===3||j===5;
  note(c,singer?222:133,singer?250:245,t,tune[j],singer?-1:1,1.22)
 }
 sparks(c,161,251,t,14.75,7,91);c.restore()
}
function fly(c,t,H){
 if(t<7.88)clockwork(c,t,H);
 if(t>=10.66)duet(c,t,H);
 if(t>=6.25&&t<11.85)soar(c,t,H)
}
// A tubular fold of the map. Its ends are cut across packed layers of wool.
function bundle(c){
 path(c,'M36 10L123 12Q160 14 159 53Q159 93 125 93L38 96Z',grad(c,10,99,'#735998','#73cbce','#328396','#285075'),dark,3);
 for(let j=0;j<5;j++){
  at(c,57+j*19,29+j*3%5,0);
  star(c,0,0,5,cream);path(c,'M-4 36V18H4V36Z','#f7a16d',dark,1);
  path(c,'M-8 20L0 12L8 20Z','#f2695d',dark,1.6);
  box(c,-2,22,4,6,1,'#ffef9d');c.restore()
 }
 path(c,'M36 72H152L149 81H43Z','#f96665',dark,1.8);
 seam(c,'M41 77H150');
 circ(c,41,53,36,grad(c,6,87,'#a1eddb','#3d7b9b'),dark,3,43);
 const spiral=new Path2D();
 for(let i=0;i<=128;i++){
  const a=i*.14,w=1+i*.234;
  spiral.lineTo(41+cos(a)*w,53+1.19*sin(a)*w)
 }
 path(c,spiral,null,'#214973',5.7);path(c,spiral,null,'#c9edd8',2.6);
 box(c,91,10,14,84,6,'#ea595c',dark,2);seam(c,'M98 16V89');
 bow(c,98,35,21)
}
function parcel(c,x,y,tilt,z,t,speed=0){
 at(c,x,y,tilt,z);c.translate(-82,-53);
 stamp(c,'roll',165,104,bundle);
 for(let i=0;i<4;i++){
  const kick=arc(t,.47+i*.73,1.17+i*.73);
  bell(c,76+i*21,79-8*kick,8+4*kick,sin(13*t+i)*(.19+kick*.65+speed*.49));
  if(kick)glint(c,68+i*21,62,10*kick,cream)
 }
 c.restore()
}
function workbench(c){
 c.fillStyle='#351c4f';c.fillRect(-200,614,1400,230);
 at(c,-150,346);
 stamp(c,'desk',1580,270,c=>{
 c.translate(150,-346);
 c.fillStyle=grad(c,340,568,'#994157','#351c4f');c.fillRect(-500,379,2000,380);
 box(c,-500,353,2020,63,17,grad(c,347,420,'#fac977','#e87852','#9d464e'),dark,3);
 line(c,-440,361,1420,361,'#ffdc92',4);
 for(let j=-4;j<21;j++){
  at(c,j*72,417);
  path(c,'M-37 -13Q-33 36 0 34Q33 36 37 -13Z',grad(c,-12,36,'#61c6b8','#31658a'),dark,2);
  seam(c,'M-30 -9Q-26 27 0 27Q26 27 30 -9');star(c,0,8,9,gold,chestnut);c.restore()
 }
 },1.5);c.restore()
}
function roll(c,t,H){
 // One continuous dolly along the worktop. The parcel taps the four
 // crowns in time with the chimes before the team hears something inside.
 const arrive=3.37,rot=unit((t-2.84)/(arrive-2.84));
 const peek=ease(t,3.36,3.91),inhale=arc(t,3.69,4.71),last=arc(t,4.47,4.9);
 const pop=ease(t,4.7,5.39),unroll=ease(t,4.71,6.62),settle=ring(t,5.87);
 const lens=ease(t,2.87,3.83)-ease(t,4.43,5.63);
 const follow=ease(t,4.71,6.75);
 const p=(t-.65)/.73,step=Math.floor(p),leg=p-step,fly=4*leg*(1-leg);
 const passing=t<2.84,finalBounce=hop(t,2.84,arrive),drop=ring(t,arrive);
 const spring=hop(t,4.73,5.72)+.36*hop(t,5.72,6.14);
 const bx=passing?118+196*p:706+184*(2*rot-rot*rot)+301*unroll;
 const by=passing?217-109*fly:217+87*rot-86*finalBounce+9*drop+15*unroll-34*spring;
 const angle=passing?.31*sin(PI*p):-.32*finalBounce-.12*drop+.093*sin(PI*unroll*6)*spring;
 const z=passing?.82+.16*fly:.82+.34*ease(t,2.84,arrive)-.30*unroll;
 const cam=130+721*ease(t,.05,3.61)+65*follow;
 close(c,cam,238+52*ease(t,2.66,3.32)+21*follow,
  1.03+.04*cos(t*8.61)*(1-rot)+.64*lens+.05*ease(t,7.6,8.94),-.035*sin(PI*p)*(1-rot)+.051*last);
 workbench(c);
 for(let j=0;j<4;j++){
  const id=[74,77,80,79][j],x=118+196*j,hit=.65+j*.73;
  const tap=arc(t,hit-.13,hit+.1),bounce=hop(t,hit-.2,hit+.23),land=ring(t,hit+.23);
  const slide=ease(t,2.83,3.42);
  const xx=x-136*slide;
  if(Math.abs(xx-cam)>390)continue;
  const cy=300-19*bounce+5*tap+7*land;
  circ(c,xx,355,63-12*bounce,'#44204b60',null,0,10);
  H.cat(c,id,xx,cy,66,t,{look:(bx-xx)/132,lookY:(by-cy)/86,yaw:(bx-xx)/226,
   angle:.12*cos(t*4+j)-.15*slide,sy:1-.12*land-.15*tap,sx:1+.08*land+.12*tap,
   face:tap>.15?'squint':p>j?'smile':'wide',earL:.26*tap,earR:.46*tap,brow:.4*(1-slide)});
  twinkles(c,x,235,t,hit,5,58)
 }
 const left=818;
 if(unroll){
  at(c,left,365,0,1,unroll);
  const len=bx-left;
  box(c,0,-7,len+12,83,11,grad(c,0,79,'#86e4c8','#448ba5','#334969'),dark,3);
  c.save();c.clip();
  path(c,'M-12 37Q126 49 380 35',null,'#ea5259',14);seam(c,'M-12 37Q126 49 380 35');
  for(let i=0;i<11;i++){glint(c,4+i*36,15,5,cream);star(c,15+i*36,60,6,gold)}
  c.restore();c.restore()
 }
 const lift=.14*inhale-.14*last-.11*drop;
 circ(c,bx,355,73*z,'#23164968',null,0,10*z);
 at(c,bx,by-42*lift,angle,z*(1-.56*lift),z*(1+lift));
 parcel(c,0,0,0,1,t,spring);
 const aperture=ease(t,3.14,3.78)-ease(t,4.95,5.66);
 if(aperture>0){
  at(c,-41,0,0,aperture);
  circ(c,0,0,35,grad(c,-43,43,'#17294c','#285379'),'#204566',3.2,42);
  c.restore()
 }
 c.restore();
 const snug=arc(t,5.83,6.2),coo=arc(t,8.13,8.74);
 const sx=842-34*pop,sy=304-6*inhale+11*last-113*hop(t,4.7,5.87)+12*settle+3*snug+5*pop-4*coo;
 if(peek){
  const r=peek*(23+27*peek+8*inhale+10*pop);
  circ(c,sx,357,56*pop,'#4a255858',null,0,9);
  const turn=unit((t-4.7)/1.17);
  H.cat(c,81,sx,sy,r,t,{yaw:.67*pop,look:1,lookY:.59*pop,
   face:t<3.94?'button':t<4.68?'ooh':t<5.92?'squint':t<6.4?'wide':t<8.61?'twinkle':'smile',
   brow:.95-.68*pop,angle:-TAU*turn,tilt:-.24+.18*inhale+.13*pop-.14*coo,
   earR:.43*inhale,earL:.28*last,sy:1-.15*last-.15*settle,sx:1+.08*last+.11*settle,talk:inhale*.86});
  const yank=ease(t,4.7,5.12);
  if(yank<1){
   const tip=sx+7+239*yank,py=sy+6+3*cos(t*11);
   const p=new Path2D();p.moveTo(bx+16,by-9);p.quadraticCurveTo(bx+24,365,bx-6,340);p.bezierCurveTo(tip+53,332,tip+37,py-9,tip,py);
   c.save();c.globalAlpha*=peek*(1-yank);
   H.cord(c,p,3.1);
   for(let j=-1;j<=1;j++)line(c,tip+8,py,tip-3,py+7*j,'#ffe094',1.8);
   c.restore()
  }
 }
 sparks(c,858,304,t,4.72,9,175);
 sparks(c,816,350,t,5.78,10,91);
 const visit=ease(t,6.03,6.84);
 if(visit){
  let stride=0,up=0;
  for(let j=0;j<3;j++){
   const a=6.8+j*.65,u=ease(t,a,a+.51);stride+=u;up+=hop(t,a,a+.51);
   if(u>.92){
    const v=openUp(t,a+.42,a+.58);
    heart(c,913+j*61,395,11*v,'#ff7786',dark);
    twinkles(c,913+j*61,395,t,a+.5,5,31)
   }
  }
  const xx=852+61*stride-205*(1-visit),yy=364-39*up+63*(1-visit);
  const cord=new Path2D();cord.moveTo(left,362);cord.quadraticCurveTo(798,412,911,411);cord.bezierCurveTo(991,420,xx+23,420,xx+31,yy-1);
  c.save();c.globalAlpha*=visit;H.cord(c,cord,3.1);c.restore();
  cuckoo(c,H,xx,yy,32,t,.13*up-.06+.06*cos(t*4))
 }
 c.restore()
}
// Hold the observatory lens over a glimmer in the bay.
function tower(c,t,H){
 const lit=arc(t,.31,.99)+arc(t,1.37,2.07)+arc(t,2.43,3.13);
 at(c,273,190);
 path(c,'M-22 14L-42 154H41L21 14Z',grad(c,5,126,'#f7af79','#fff1ae','#ffc47f'),dark,3);
 path(c,'M-26 48L23 29L26 54L-30 78ZM-33 108L31 80L35 109L-38 137Z','#e6574a',chestnut,2);
 box(c,-34,11,68,13,5,'#4985a6',dark,3);box(c,-20,-22,40,35,4,'#ffde68',dark,3);
 path(c,'M-33 -21Q-19 -55 0 -54Q20 -53 33 -21Z',grad(c,-54,-23,'#fca86f','#e45154'),dark,3);
 line(c,0,-54,0,-71,dark,4);circ(c,0,-70,6,gold,dark,2);
 box(c,-37,-25,74,8,4,'#df6653',dark,2);
 line(c,-15,32,-25,122,'#fff6cc66',7);
 const flare=grad(c,-60,100,'#ffed8c22','#ffe26d8c','#fff8c900');
 at(c,0,0,-.10+.12*cos(t*1.8));c.globalAlpha*=.17+.83*lit;
 path(c,'M0 0L-340 -95V101Z',flare);c.restore();
 H.glow(c,0,-5,55+95*lit,'#ffbd47',.64+.36*lit);glint(c,0,-5,18+25*lit,cream);
 c.restore()
}
function beacon(c,t,H,establish,px,py,scale,turn){
 const approach=ease(t,2.56,3.24),sway=.04*sin(t*2.36);
 const f=establish,lightX=273,lightY=190;
 const tx=257+13*approach,ty=228-35*approach,z0=1.23+.62*approach;
 const a=lightX-tx,b=lightY-ty;
 const dx=301-px,dy=187-py;
 const originX=(1-f)*z0*(cos(sway)*a-sin(sway)*b)+f*scale*(cos(turn)*dx-sin(turn)*dy);
 const originY=(1-f)*z0*(sin(sway)*a+cos(sway)*b)+f*scale*(sin(turn)*dx+cos(turn)*dy);
 at(c,180+originX,277+originY,sway*(1-f)+turn*f,z0*(1-f)+.77*scale*f);c.translate(-lightX,-lightY);
 c.save();c.globalAlpha*=1-f;
 H.glow(c,275,243,141,'#ff8b4a',.44);
 path(c,'M69 351Q105 316 136 350Q144 321 192 323Q233 295 259 328Q320 295 369 341L422 444H47Z',grad(c,302,404,'#42376d','#151d43'),dark,3);
 path(c,'M23 355Q71 339 117 352Q176 359 255 347Q308 339 405 354V612H24Z',grad(c,349,513,'#43588c','#3c4679','#162654'));
 for(let i=0;i<15;i++){
  const y=354+i*5.8;
  line(c,232+19*sin(t*2+i),y,285+27*cos(t*1.7+i),y,i%3?'#ffca6766':'#ffc369',2)
 }
 c.restore();tower(c,t,H);
 c.restore();
 if(f===1)return;
 c.save();c.globalAlpha*=1-ease(t,2.92,3.54);
 // Looking out from the boat through the brass eyepiece.
 const z=1+.57*approach+2.43*f;
 at(c,180,268,0,z);
 const mask=new Path2D();mask.rect(-360,-420,720,844);mask.moveTo(149,0);mask.arc(0,0,149,0,TAU);mask.closePath();
 c.fillStyle='#161334e0';c.fill(mask,'evenodd');
 circ(c,0,0,158,null,'#7c3e50',25);
 circ(c,0,0,158,null,grad(c,-168,172,'#fff0ab','#e98647','#80334f'),17);
 for(let j=0;j<40;j++){
  c.rotate(PI/20);line(c,0,-154,0,-162,cream,j%5?1.2:3.6)
 }
 path(c,'M-125 -37Q-101 -111 -32 -129M105 68Q93 93 67 107',null,'#fffef478',8);c.restore();
 for(let j=0;j<3;j++){
  const a=.66+j*1.06,v=openUp(t,a-.07,a+.27);
  if(!v)continue;
  const x=129+j*51,y=404-6*cos(j*PI);
  H.glow(c,x,y,43*v,'#ffba3a',.79);
  H.star(c,x,y,20*v,.15*sin(t*2+j));twinkles(c,x,y,t,a,6,31)
 }
 const flare=arc(t,2.6,3.28);
 H.glow(c,201,217,360,'#fff6bc',.68*flare);c.restore()
}
function jetty(c,t){
 path(c,"M173 341Q185 313 223 320Q272 283 306 295Q336 275 398 310L494 363Z",grad(c,293,347,"#47396e","#34284c"),dark,2);
 for(let j=0;j<5;j++)box(c,9+82*j,309,17,114,6,grad(c,303,437,'#fb9d57','#813b4c'),dark,3);
 box(c,-51,320,465,17,7,'#feaf6a',dark,3);line(c,-40,324,401,324,cream,2);
 shelf(c,423,503)
}
function rim(c,H,x,y,w,draw){
 // The two layers use exactly the same woven basket silhouette. The
 // occlusion line follows the inner ellipse of the front braid.
 at(c,x,y,0,w/150);
 wicker(c,H,0,0,150);
 c.save();c.beginPath();c.rect(-66,-222,132,206);c.clip();draw(c);c.restore();
 c.save();c.beginPath();c.moveTo(-74,-18);c.quadraticCurveTo(0,1,74,-18);c.lineTo(74,54);c.lineTo(-74,54);c.closePath();c.clip();
 wicker(c,H,0,0,150);c.restore();c.restore()
}
function lens(c,t,H){
 const establish=ease(t,2.81,4.16),reach=ease(t,5.09,5.68);
 const zoom=ease(t,5.12,5.91)-ease(t,7.38,8.12),tug=arc(t,6.32,6.9);
 const pull=ease(t,6.66,7.61),miss=arc(t,5.16,5.92);
 const launch=hop(t,7.66,8.5),bob=ring(t,8.5),dip=ease(t,8.76,9.94);
 const x=250+3*cos(t*3)-14*tug-21*launch-67*dip;
 const y=369+4*sin(t*3)+4*miss-68*launch+13*bob-8*dip;
 const toss=unit((t-4.48)/.84);
 const sx=149+27*toss-8*tug+(x-176)*pull;
 const sy=373-109*toss-83*sin(PI*toss)-16*tug+96*pull;
 const px=184+25*zoom-4*dip,py=294+8*zoom+7*dip+350*(establish-1);
 const z=1.04+.47*zoom+.08*tug+.04*dip,turn=-.041*launch-.032*tug;
 // Pull back through the brass eyepiece. The same beacon recedes into
 // the background while the dock, basket and kitten enter the frame.
 beacon(c,t,H,establish,px,py,z,turn);
 if(establish<=0)return;
 close(c,px,py,z,turn);
 jetty(c,t);
 const wind=arc(t,4.18,4.48),startle=hop(t,4.4,5.25),whoa=hop(t,7.82,8.61);
 const cx=85+8*wind-9*startle-11*whoa-176*dip;
 const cy=361+7*wind-55*startle-41*whoa;
 circ(c,cx,419,65-14*startle-7*whoa,'#2e2c5257',null,0,11);
 H.cat(c,90,cx,cy,72,t,{look:.94,lookY:.31-1.25*hop(t,4.4,5.43)-.85*zoom-.91*launch,
  yaw:.61,face:t<4.15?'twinkle':whoa||startle||zoom>.31?'ooh':t>8.71?'wink':'open',
  brow:.42,earR:.68*whoa,angle:-.21*whoa+.18*startle+.07*tug,sy:1-.11*wind-.076*ring(t,5.25)});
 circ(c,x,423,96-17*launch,'#391e475e',null,0,12);
 const w=207+89*dip;
 at(c,x,y,(.049*sin(t*3)+.15*tug-.24*launch)*(1-dip));
 const peek=reach*(1-pull);
 rim(c,H,0,0,w,a=>{
  if(peek>0){
   H.cat(a,99,-15*peek,50-51*peek-8*miss,53,t,
    {small:true,face:'wide',lookY:-1,yaw:-.45,earR:.56*miss,earL:.5*tug,tilt:-.18*peek+.1*tug})
  }
 });
 c.restore();
 // The star catches on the nearest ear. It trails a loop of red yarn
 // pulled straight one stitch at a time as the kitten burrows inside.
 const snatch=ease(t,7.27,7.63),away=ease(t,9.02,9.84);
 if(pull<1){
  c.save();c.globalAlpha*=1-snatch;
  const p=new Path2D();p.moveTo(cx+28+78*pull,cy+47);
  p.quadraticCurveTo(sx+8+37*tug,451-112*tug,sx,sy);H.cord(c,p,3.6);
  H.glow(c,sx,sy,89,'#ffd86f',.61);
  H.star(c,sx,sy,33*(1-snatch),.16*sin(t*4)+TAU*toss+.66*pull);
  twinkles(c,174,244,t,6.39,7,53);c.restore()
 }
 for(let j=0;j<12;j++){
  const d=unit((t-8.46-.027*(j%3))/.81);
  if(!d||d===1)continue;
  const px=x+(j%2?1:-1)*(54+133*d)*(1-.16*cos(j*6.7));
  circ(c,px,414-(63+42*cos(j*5))*sin(PI*d)+26*d,5*sin(PI*d),'#d6fffc','#a7dffa',1.4,7*sin(PI*d))
 }
 if(away){
  const shine=arc(t,9.02,9.99);
  H.glow(c,x,y-53,195,'#ffd069',.67*away);
  glint(c,x+24,y-47,34*shine,cream);twinkles(c,x+24,y-47,t,9.1,8,94)
 }
 c.restore()
}
// Folded rows of embroidered miniature portraits move in a wave.
function neighbours(c,k){
 const n=[22,20,18,16,12,9][k],first=[2,24,44,62,78,90][k],w=350/n;
 path(c,'M-2 16Q173 36 362 16V46H-2Z',k%2?'#404875':'#48598a','#372e57',2);
 seam(c,'M-2 21Q173 41 362 21','#ffcfa0');
 for(let i=0;i<n;i++){
  const j=i+first,[edge,light,base,shade,mark]=Art.fur(j);
  at(c,w*(i+.5)+4,14+11*sin(PI*i/n)+2.5*sin(81*j),.1*sin(7*j),(.9+.067*k)*Math.min(1,w/17));
  path(c,'M-9 -1Q-11 -15 -4 -8Q0 -9 4 -8Q11 -16 9 0Q12 10 0 10Q-12 10 -9 -1Z',base,edge,1.3);
  path(c,'M-8 -4L-8 -8L-5 -6ZM8 -4L8 -8L5 -6Z','#ffa18e');
  circ(c,0,4,6.5,light,null,0,4.4);
  if(j%3===1)path(c,'M-4 -7Q0 1 4 -7Z',mark);
  if(j%3===2)circ(c,-4,-2,4,shade);
  for(let z of [-1,1]){circ(c,z*3.5,-.5,1.5,'#452f42');circ(c,z*3.5-.5,-1,.5,cream)}
  path(c,'M-2 2Q-1 4 0 2Q1 4 2 2',null,'#452f42',1.25);
  c.restore()
 }
}
function banquet(c,y,t,away){
 at(c,0,y);
 path(c,'M-6 0Q180 -30 366 0V100Q233 158 -6 100Z',grad(c,-17,97,'#86dcd1','#5087a4','#263f70','#192a55'),'#283850',3);
 path(c,'M-5 22Q175 -3 365 22',null,'#17344b',15);
 path(c,'M-5 19Q175 -6 365 19',null,'#ef7472',10);
 seam(c,'M-5 18Q175 -7 365 18');
 for(let i=0;i<11;i++){
  const x=10+34*i,z=32+(i-5)**2*.45;
  glint(c,x,z,4.2,'#ffeda9');glint(c,x+10,z+5,1.8,'#ffd286');
  if(away<1){
   at(c,x,z+4+sin(t*6+i)*4,0,1-away);
   if(i%2)bell(c,0,0,9,.44*sin(t*8+i));else flower(c,0,0,10,t);c.restore()
  }
 }
 c.restore()
}
function greet(c,t,H){
 // The last kitten bobs up twice. On the third beat the camera follows
 // the leap clear of the basket and reveals the whole welcoming party.
 const peek=arc(t,.13,1.14),wave=ease(t,1.14,1.52)-ease(t,1.83,2.18);
 const rise=ease(t,2.12,2.58),spring=ring(t,2.58);
 const reveal=ease(t,3.08,3.94),away=ease(t,5.5,6.46);
 const friends=ease(t,3.42,3.97)-ease(t,5.64,6.18);
 const clap=hop(t,4.15,4.53)+hop(t,4.8,5.15),hug=arc(t,4.89,5.91);
 const leap=ease(t,3.26,3.85),bounce=hop(t,3.26,3.85),land=ring(t,3.85);
 const gather=arc(t,3,3.26);
 const angle=.037*sin(t*6)*(1-rise),zoom=1.08+.17*ease(t,1.32,2.19)+.04*spring-.25*reveal;
 close(c,180,302-36*rise+11*reveal,zoom,angle);
 const basketX=180+6*sin(t*5),basketY=360+6*sin(t*3);
 const cx=180+(basketX-180+11*wave)*(1-leap);
 const cy=(basketY+85-102*peek-96*wave-173*rise+19*spring+18*gather)*(1-leap)+
   leap*(322+11*land-11*clap-6*hug-27*away)-74*bounce;
 const r=102+8*rise-39*leap;
 const hero=()=>{
  H.cat(c,99,cx,cy,r,t,{small:true,face:t<2.26?'wide':t<2.84?'ooh':t<3.09?'twinkle':t<3.27?'squint':
    t<3.88?'wide':t<4.69?'twinkle':t<5.72?'smile':'open',lookY:-1+1.6*rise-.31*leap,
   yaw:.24*sin(t*2.2),earR:.52*peek+.26*wave+.32*clap,earL:.3*peek+.75*wave+.3*clap,
   tilt:.1*peek-.16*wave+.08*spring+.15*bounce+(.13*sin(t*4)-.09*hug)*(1-away)*leap,
   talk:.6*hop(t,2.25,2.89),brow:.4*wave,sy:1-.12*land-.14*gather,sx:1+.09*land+.11*gather});
 };
 const crowd=ease(t,2.74,3.95);
 if(crowd<1){
  c.save();c.globalAlpha*=1-crowd;
  at(c,301,187,0,.77);c.translate(-273,-190);tower(c,t+10,H);c.restore();
  jetty(c,t);c.restore()
 }
 for(let k=0;k<6;k++){
  if(t<k*.36)continue;
  const cheer=hop(t,3.71+k*.086,4.27+k*.086)+hop(t,4.64+k*.085,5.15+k*.085);
  const show=ease(t,3.09+k*.039,3.85+k*.039)-ease(t,5.53+k*.03,6.14+k*.03);
  at(c,-2+2*cos(k*9)+2*cheer,126+27*k-11*cheer+283*(1-show));
  c.globalAlpha*=show;
  stamp(c,'faces'+k,360,42,a=>neighbours(a,k));
  c.restore()
 }
 H.glow(c,basketX,basketY-54,195,'#ffd069',.67*(1-reveal));
 if(reveal<1){
  c.save();c.translate(-312*ease(t,3.43,3.94),14*ease(t,3.43,3.94));
  rim(c,H,basketX,basketY,296,a=>{
   if(t>=3.43)return;
   at(a,0,0,0,150/296);a.translate(-basketX,-basketY);
   hero();a.restore()
  });
  c.restore()
 }
 H.glow(c,180,260,192,'#ffde79',friends*.57);
 if(friends){
  for(let i=0;i<2;i++){
   const d=i?1:-1,xx=180+d*(115+153*(1-friends)-21*hug),y=335-12*clap+3*cos(t*5+i);
   H.cat(c,i,xx,y,57,t,{face:hug>.32?'purr':clap>.32?'smile':'twinkle',yaw:-d*.64,
    look:-d,tilt:-d*(.11+.17*hug),sy:1+.054*clap-.08*hug,earL:clap*.23,earR:clap*.29})
  }
 }
 if(t>=3.43)hero();
 if(crowd>0)banquet(c,390+263*(1-crowd),t,away);
 const snatch=ease(t,5.48,6.06),jump=hop(t,5.43,6.08);
 const sx=cx+92*jump,sy=cy-.765*r-36*hop(t,2.23,2.92)+137*snatch-9*bounce-8*clap-12*jump;
 if(snatch){
  c.save();c.globalAlpha*=snatch;
  const cord=new Path2D();cord.moveTo(-14,380);cord.quadraticCurveTo(90,427,sx,sy);cord.quadraticCurveTo(206,355,233,317);H.cord(c,cord,3.4);c.restore()
 }
 if(rise){
  H.glow(c,sx,sy,84,'#ffbd63',.52*(1-away)*rise);
  H.star(c,sx,sy,(34-7*leap+9*snatch)*rise,.15*sin(t*4)*(1-away)+TAU*snatch)
 }
 sparks(c,cx,214,t,2.27,13,167);
 twinkles(c,cx,161,t,2.41,6,73);
 twinkles(c,180,238,t,3.71,8,94);
 twinkles(c,196,238,t,5.48,6,51);
 c.restore()
}
const scenes=[frost,tea,fly,roll,lens,greet];
function draw(c,id,t,u,H){
 if(id!==scene){clear();scene=id}
 c.save();c.lineJoin=c.lineCap='round';
 scenes[id-7](c,t,H);c.restore()
}
return {draw,clear}
})();
