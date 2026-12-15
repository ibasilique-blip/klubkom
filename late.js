// A travelling peepshow. Props and poses are sampled from scene time so
// pausing, skipping and the stills for reduced motion share the same artwork.
const Late=(()=>{
'use strict';
const {sin,cos,PI}=Math,TAU=PI*2;
const {circ,draw:path,star,box,line,grad,glint,heart,weave,bow,paw}=Art;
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
 const warm=ease(t,.85,2.42),puff=arc(t,.45,1.61);
 const reverse=t>=2.52,wide=t>=5.42;
 if(!reverse){
  const inwards=ease(t,1.55,2.75);
  close(c,162+4*inwards,293-5*inwards,1.12+.14*inwards,.038*(1-inwards));
  at(c,30,100);
  stamp(c,'green',308,342,a=>{
   a.translate(-30,-100);a.save();a.clip(new Path2D(frame));ice(a);a.restore();greenhouse(a)
  });
  c.restore();
  if(warm>0){
   c.save();c.beginPath();c.arc(208,273,91*warm,0,TAU);c.clip();
   c.fillStyle=grad(c,180,393,'#193f60','#28645e','#93bb5a');c.fillRect(60,110,260,325);
   H.glow(c,212,267,102,'#ffe35a',.65);
   at(c,209,327);bud(c,t);pot(c,t);c.restore();
   c.restore();circ(c,208,273,91*warm,null,'#f6ffffa1',3.5);
   for(let i=0;i<13;i++){
    const a=i*2.39,s=sin(a),v=cos(a);
    circ(c,208+v*93*warm,273+s*93*warm+(s>0?15*ease(t,1.81,2.6):0),2.2,'#efffffab',null,0,3.8)
   }
  }
  shelf(c,429,420);
  const lean=arc(t,.27,1.62),surprise=hop(t,1.59,2.19);
  H.cat(c,54,111+14*lean-9*surprise,354-10*lean-7*surprise,74,t,{body:0,yaw:.87,look:1,lookY:-1,brow:.75,angle:.09+.15*lean-.17*surprise,face:puff>.18?'ooh':t>1.6?'wide':'open',pawR:.91*warm,sx:1-.065*puff,sy:1+.065*puff});
  for(let i=0;i<5;i++){
   const f=unit((t-.65-.06*i)/.8);
   if(f>0&&f<1){
    c.save();c.globalAlpha*=.72*sin(PI*f);
    circ(c,135+79*f,378-112*f+i*3,3+16*f,'#e3faff');c.restore()
   }
  }
  twinkles(c,210,264,t,1.48,7,79);c.restore();return
 }
 const recoil=ring(t,5.51,16),slide=ease(t,5.42,6.03);
 const curl=arc(t,4.82,5.47);
 const x=180+71*slide;
 const summer=ease(t,3.1,5.74);
 H.glow(c,180,311,293,'#ffd365',.16+summer*.58);
 close(c,180,288,wide?1.19-.13*slide:1.22+.2*curl,.017*recoil);
 at(c,180,308,0,1.58,1.27);c.translate(-184,-265);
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
 shelf(c,405,425);
 if(wide){
  const jump=hop(t,5.47,6.24),squash=ring(t,6.24),tickle=arc(t,6.69,7.2);
  const cx=104-183*(1-slide),cy=284-69*jump+11*squash-9*tickle;
  circ(c,cx,408,62,'#2d26585c',null,0,12);
  H.cat(c,54,cx,cy,66,t,{body:1,yaw:.45-.35*tickle,look:.8-1.5*tickle,lookY:-.7+1.2*tickle,face:t<6.45?'ooh':t<6.89?'wide':t<7.1?'squint':'smile',brow:.35,pawR:.84*jump+.58*ease(t,7,7.38),pawL:.72*jump,angle:-.19*jump+.14*tickle,sy:1-.1*squash});
 }
 circ(c,x,404,78,'#2d245850',null,0,12);
 at(c,x,400,0,1+.14*curl-.06*recoil,1-.23*curl+.14*recoil);c.translate(0,-60);
 pot(c,t);at(c,0,-4,0,1,1+.38*slide);bud(c,t);c.restore();
 for(let j=0;j<3;j++){
  const start=[2.57,3.19,3.98][j],side=j%2?-1:1;
  if(t<=start)continue;
  const arrive=openUp(t,start,start+.46),pull=ease(t,start+.42,start+.85);
  const drop=hop(t,start,start+.46),shift=side*242*(1-arrive);
  if(pull<1){
   const hx=side*(116+165*pull)+shift;
   const hy=-7-24*j-30*drop;
   H.cat(c,44+j,hx,hy,51,t,{small:true,angle:-side*(.15+drop*.13),yaw:-side,look:-side,lookY:.6,face:pull?'smile':'twinkle'});
  }
  at(c,shift,35-24*j-26*drop,side*.31*(1-arrive),1+.03*j);
  at(c,-70,-28);stamp(c,'quilt'+j,140,60,a=>{a.translate(70,28);quilt(a,j)});c.restore();
  if(pull<1){
   paw(c,44+j,side*(59+168*pull),-8-22*hop(t,start+.42,start+.85),14,-side,.25+.64*pull)
  }
  c.restore()
 }
 c.restore();
 if(wide){
  sparks(c,x-22,237,t,5.46,15,164);twinkles(c,x-31,220,t,5.63,7,76);
  // The blossom sheds one last floret onto Iney's nose.
  const fly=unit((t-5.71)/1.08),hit=hop(t,6.79,7.07),away=unit((t-7.05)/.93);
  if(fly&&away<1){
   flower(c,202-94*fly+21*sin(fly*PI*2)-147*away,224+64*fly-139*sin(PI*fly)-27*hit-186*away+280*away*away,13,t,'#ff9785')
  }
  twinkles(c,101,273,t,7.09,5,45);
  motes(c,t)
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
function cup(c,t,H,empty=false){
 const open=t>3?1:0,clock=ease(t,4.03,6.19);
 if(t<3.2)circ(c,180-29*open,413,108,'#73275177',null,0,16);
 at(c,180-29*open,341-41*open,.035*(1-open)*sin(t*3),.97+.16*open);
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
 if(clock>0){
  c.save();c.globalAlpha*=ease(t,3.91,4.94);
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
 twinkles(c,151,297,t,5.79,7,95)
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
function tick(c,t,H){
 c.fillStyle=grad(c,54,507,'#592552','#db655b','#f59a62','#533566');c.fillRect(0,0,360,640);
 const tip=ease(t,3.2,3.85),wind=ease(t,5.01,6.25);
 close(c,151,300,1.04+.18*tip+.38*wind,.21*(1-tip)-.1*hop(t,4.1,5.88));
 circ(c,151,310,150,'#5b244455',dark,3);
 circ(c,151,300,147,grad(c,139,421,'#ffdcc6','#fff7ca','#f5a072'),dark,3);
 for(let j=0;j<24;j++){
  const l=j*PI/12;
  if(j%3===0)heart(c,151+130*cos(l),300+130*sin(l),8,'#fa8e6c',chestnut);
  else glint(c,151+130*cos(l),300+130*sin(l),5,'#c3464b')
 }
 // Reverse angle, straight down. The lemon becomes the dial in four ticks.
 cup(c,t,H);
 for(let j=0;j<4;j++){
  const a=4.35+j*.62,p=unit((t-a)/.66);
  if(p&&p<1){
   c.save();c.globalAlpha*=1-p;
   circ(c,151,300,76+60*p,null,'#fff9bf',2.3);c.restore()
  }
 }
 const away=ease(t,3.26,3.89);
 if(away<1){
  at(c,196+48*away,211-165*away,.31);
  line(c,0,-180,0,0,'#235d50',65);line(c,0,-180,0,0,'#92b66b',60);
  paw(c,63,0,0,36,1,.14);c.restore();
  for(let j=0;j<5;j++){
   const x=unit((t-3.24-.04*j)/.45);
   if(x&&x<1)circ(c,169+j*17,233-54*sin(PI*x)+19*x,5*sin(PI*x),'#ffa844',cream,1)
  }
 }
 c.restore()
}
function tea(c,t,H){
 if(t>=3.21&&t<6.23){tick(c,t,H);return}
 const late=t>=6.23,lean=arc(t,1.84,3.55),poke=ease(t,2.53,2.98);
 const back=hop(t,6.24,6.85),brake=arc(t,6.76,7.13),dash=unit((t-7.02)/1.16);
 const x=251-42*lean+26*back-17*brake+318*dash*dash,y=274+21*lean-45*back+18*brake;
 close(c,late?224-57*ease(t,7.14,8.39):180,late?264:265+39*poke,late?1.28-.37*ease(t,6.93,8.5):1+.43*poke,-.032*back);
 teaRoom(c,t,H);
 const radius=77;
 circ(c,x,415,75,'#4a255863',null,0,11);
 H.cat(c,63,x,y,radius,t,{body:1,walk:dash>0?t-7.02:undefined,look:late?2*ease(t,6.51,6.81)-1:-1,yaw:late?1.62*ease(t,6.48,6.88)-.72:-.61,lookY:1-.97*ease(t,6.4,7),angle:-.13*lean+.2*back+.25*dash,hidePawL:!late&&poke>.5,face:!late?lean>.4?'sly':'gentle':t<6.8?'ooh':t<7.07?'squint':'wide',pawL:late?back:lean,reachL:late?.5*back:poke,pawR:back,brow:late?.72:.28,talk:.5*back,sx:1-.06*back+.11*brake,sy:1+.09*back-.15*brake});
 const wobble=ring(t,3.02)+ring(t,7.42,15);
 at(c,129,423,.16*wobble,.76);c.translate(-180,-414);
 cup(c,0,H,t>7.52);c.restore();
 if(lean && !late && poke>.5) paw(c,63,x-49*lean-21*poke,y+130-84*lean-20*poke,17,-1,1-poke);
 if(late){
  // The lemon gets left behind, catches up one beat later.
  const toss=unit((t-7.52)/1.27);
  if(toss>0){
   const tx=124+325*toss,ty=365-177*sin(PI*toss)-37*toss;
   at(c,tx,ty,8*toss,.23+.57*sin(PI*toss));
   circ(c,0,0,37,'#ffbc38',chestnut,2.9);circ(c,0,0,32,'#fff7c8');
   for(let j=0;j<9;j++){c.rotate(TAU/9);path(c,'M-8 -26Q0 -30 8 -26L0 -2Z','#ffd13d')}
   c.restore();twinkles(c,149,358,t,7.53,7,61)
  }
  for(let j=0;j<3;j++){
   const u=unit((t-7.27-j*.18)/.72);
   if(u&&u<1){c.save();c.globalAlpha*=1-u;H.cloud(c,225+48*j-54*u,364-29*u,15+u*29);c.restore()}
  }
 }
 invitation(c,t);curtains(c,t);c.restore()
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
 const closeup=t<3.56,bob=arc(t,.37,.84)+arc(t,1.01,1.44),nod=arc(t,1.32,2.84);
 const sneak=ease(t,2.2,3.38),pounce=hop(t,3.56,4.17);
 const call1=arc(t,4.42,4.96),call2=arc(t,5.11,5.69),meow=call1+call2;
 const land=ring(t,4.17),off=unit((t-6.38)/.91);
 if(closeup)close(c,172-24*sneak,259+48*sneak,1.35+.24*nod-.18*sneak,.028*nod);
 else close(c,180,262-27*ease(t,6.19,7.38),.96+.19*meow+.12*ease(t,5.64,6.47));
 const swing=.38*sin(PI*t);
 at(c,180,475,swing);
 line(c,0,-16,0,75,dark,10);line(c,0,-16,0,75,'#fead5c',5);bell(c,0,86,24,.13*sin(7*t));c.restore();
 stamp(c,'clock',360,526,chalet);
 if(closeup){
  const y=262+25*nod-21*bob-18*sneak;
  cuckoo(c,H,169,y,77,Math.min(t,1.65)+sneak,.08+.41*nod-.19*bob-.2*sneak,ease(t,1.26,1.58)*(1-ease(t,2.51,2.88)),bob);
  note(c,231,225,t,.58);note(c,231,221,t,1.18);
  // The little blanket pulls away with the kitten's paw.
  const pull=ease(t,2.74,3.52);
  at(c,178-166*pull,308+63*pull-7*nod,-.14*pull);
  const d='M-97 -18Q-78 -30 -44 -20Q-14 -8 28 -18Q81 -31 96 -16L90 28Q16 57 -89 37Z';
  path(c,d,grad(c,-18,44,'#f8f8e9','#accfef','#7a83bc'),'#4e4982',2.4);
  path(c,'M-84 -11Q-17 14 84 -11',null,'#68a1cf',7);seam(c,'M-84 -11Q-17 14 84 -11');
  for(let i=-2;i<=2;i++)star(c,i*35,23-i*i,8,'#ffe1a1','#ad755b',i);
  c.restore();
  if(sneak){
   H.cat(c,72,49,472-112*sneak,56,t,{face:'impish',yaw:.9,look:1,lookY:-1,pawR:sneak,reachR:1});
  }
 }else{
  const arrival=ease(t,3.56,4.17),peek=ease(t,5.67,6.09);
  const x=68+104*arrival+13*land-5*meow,y=398-134*arrival-103*pounce+13*land-6*meow;
  c.save();c.beginPath();c.rect(-90,-40,536,330+48*arrival+180*(1-arrival));c.clip();
  H.cat(c,72,x,y,73,t,{small:arrival===1,face:pounce?'squint':meow>.15?'music':peek>.26?'twinkle':'wide',talk:meow,yaw:.34+.45*peek,look:.8,lookY:-1,earL:.46*call1,earR:.4*call2,tilt:-.09*call1+.11*call2+.19*pounce-.17*peek,angle:.34*pounce,sy:1-.13*land+.07*meow,pawL:call1+.6*off,pawR:call2+.89*peek});
  c.restore();
  if(arrival===1){
   paw(c,72,133,325-14*call1,16,-1,call1);paw(c,72,218,325-14*call2,16,1,call2)
  }
  const flutter=ease(t,3.73,4.45),surprise=hop(t,4.58,5.19)+.78*hop(t,5.24,5.86);
  const bx=190+124*hop(t,3.53,4.58)+263*off,by=251-94*flutter-78*hop(t,3.56,4.5)-35*surprise-109*off+58*off*off;
  cuckoo(c,H,bx,by,56-9*flutter,t,.41*surprise-.32*off+.14*cos(4*t));
  note(c,222,244,t,4.69,1,1.33);note(c,222,247,t,5.34,1,1.18);
  twinkles(c,186,153,t,6.47,7,69)
 }
 c.restore()
}
// A flight trail drawn from previous points of the same trajectory.
function orbit(q){
 let a=TAU*q;
 return [180+111*sin(a)**3,282-7*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
}
function soar(c,t,H){
 const enter=ease(t,7.38,7.84),p=unit((t-7.84)/2.73),go=unit((t-10.57)/.95);
 const [x,y]=orbit(p),dx=-247*(1-enter)+301*go*go,dy=84*(1-enter)-45*go+160*go*go;
 const z=.84+.15*enter+.09*sin(p*PI)+.38*go;
 for(let j=0;j<4;j++)H.cloud(c,(-200*(t-7.38)+366*j+720)%760-135,142+j*78,52+j*13);
 close(c,180+12*sin(p*TAU),269,z,.055*sin(t*2));
 const loop=new Path2D();
 for(let j=0;j<=80;j++){
  const q=p*j/80,[xx,yy]=orbit(q);loop.lineTo(xx,yy)
 }
 if(enter<1)loop.lineTo(x+dx,y+dy);
 if(go)loop.quadraticCurveTo(126,202,x+dx,y+dy);
 if(enter===1){
  H.glow(c,180,280,200,'#ff976a',p*.68);H.cord(c,loop,5);
  for(let j=0;j<21*p;j++){
   const [xx,yy]=orbit(j/21);glint(c,xx,yy,5+3*cos(j+t*7),cream)
  }
 }
 const dir=1-2*ease(p,.23,.27)+2*ease(p,.73,.77);
 at(c,x+dx,y+dy,0,dir===0?.03:dir,1);
 cuckoo(c,H,0,0,41+17*hop(p,.3,.66)+67*go,t,-.27+.64*sin(p*TAU)+.38*go);c.restore();
 twinkles(c,180,374,t,8.98,8,63);
 if(p>.14)twinkles(c,180,211,t,10.47,8,76);
 c.restore()
}
const tune=[11.85,12.32,13.08,13.4,13.88,14.16,14.74];
function duet(c,t,H){
 const expansion=ease(t,11.6,12.82),jump=hop(t,14.61,15.5);
 close(c,153+32*expansion,294,1.23-.2*expansion+.15*jump,.04*jump);
 box(c,168,356,199,260,7,grad(c,348,534,"#b55244","#64315c"),dark,3);
 for(let i=0;i<10;i++)line(c,181+19*i,381,181+19*i,549,"#7d34526b",4);
 path(c,"M40 353Q112 355 160 449L183 450V348Z",grad(c,350,448,"#ec8251","#a94e53"),dark,3);
 path(c,"M60 353Q122 355 167 436",null,"#f8be6f",5);
 at(c,148,84,0,1.29);stamp(c,'attic',178,244,atelier);c.restore();
 const come=ease(t,11.52,12.04),show=openUp(t,12.11,12.8);
 let a=0,b=0;
 for(let j=0;j<tune.length;j++){
  const q=arc(t,tune[j]-.14,tune[j]+.23);
  if(j===2||j===3||j>=5)b+=q;
  if(j<2||j===4||j===6)a+=q
 }
 c.save();box(c,191,185,145,149,24,'#ffa83119');c.clip();
 H.cat(c,73,260,396-126*show-13*b,61,t,{small:true,yaw:-.66,look:-1,tilt:-.14+.27*b,face:b>.12?'music':jump>.1?'smile':'twinkle',pawL:b,talk:b});
 c.restore();
 if(show>.8){
  paw(c,73,228,333-18*b,14,-1,b);paw(c,73,295,333-18*b,14,1,b)
 }
 box(c,9,338,218,20,10,grad(c,338,358,'#ffde95','#d75551'),dark,2.6);
 seam(c,'M19 349H215');
 const x=-55+151*come,y=290-67*(1-come)-15*a-107*jump;
 circ(c,92,338,49-20*jump,'#4f225873',null,0,8);
 cuckoo(c,H,x,y,63,t,-.19-.18*a+.24*jump,0,a);
 Art.yarn(c,165,318-43*jump,21,.4+1.9*jump);
 for(let j=0;j<tune.length;j++){
  const singer=j===2||j===3||j===5;
  note(c,singer?222:133,singer?250:245,t,tune[j],singer?-1:1,1.22)
 }
 sparks(c,161,251,t,14.75,7,91);c.restore()
}
function fly(c,t,H){
 if(t<7.38)clockwork(c,t,H);
 else if(t<11.52)soar(c,t,H);
 else duet(c,t,H)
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
 stamp(c,'desk',1200,270,c=>{
 c.translate(150,-346);
 c.fillStyle=grad(c,340,568,'#994157','#351c4f');c.fillRect(-500,379,1600,380);
 box(c,-500,353,1620,63,17,grad(c,347,420,'#fac977','#e87852','#9d464e'),dark,3);
 line(c,-440,361,973,361,'#ffdc92',4);
 for(let j=-4;j<15;j++){
  at(c,j*72,417);
  path(c,'M-37 -13Q-33 36 0 34Q33 36 37 -13Z',grad(c,-12,36,'#61c6b8','#31658a'),dark,2);
  seam(c,'M-30 -9Q-26 27 0 27Q26 27 30 -9');star(c,0,8,9,gold,chestnut);c.restore()
 }
 },1.5);c.restore()
}
function relay(c,t,H){
 const p=(t-.65)/.73,step=Math.floor(p),leg=p-step;
 const fly=4*leg*(1-leg);
 const bx=118+196*p,by=333-147*fly-8*ease(t,0,1);
 close(c,149+602*ease(t,.29,3.16),281,1.04+.09*cos(t*8.61),-.03*sin(PI*p));
 workbench(c);
 for(let j=0;j<4;j++){
  const id=[74,77,80,79][j],x=118+196*j;
  const tap=arc(t,.39+j*.73,.92+j*.73),a=unit((t-.54-j*.73)/.55);
  if(Math.abs(x-bx)>437)continue;
  circ(c,x,368,76,'#44204b60',null,0,13);
  H.cat(c,id,x,241-10*tap+12*ring(t,.86+j*.73),67,t,{look:(bx-x)/132,lookY:(by-266)/86,yaw:(bx-x)/226,body:1,tilt:.16*cos(t*4+j),sy:1-.08*ring(t,.85+j*.73),face:tap>.36?'squint':p>j?'smile':'wide',pawL:tap,pawR:tap,brow:.4*(1-a)});
  if(tap)twinkles(c,x,301,t,.57+j*.73,5,78)
 }
 parcel(c,bx,by,.25*cos(t*8.61)+.45*sin(PI*p),.82+.21*fly,t,1);
 c.restore()
}
function sneeze(c,t,H){
 const peek=ease(t,3.26,3.72),inhale=arc(t,3.69,4.71),pop=unit((t-4.7)/.49),last=arc(t,4.47,4.9);
 const pull=.13*inhale-.15*last;
 close(c,183+5*inhale,265,1+.14*inhale-.13*pop,.035*sin(t*6)+.05*last);
 workbench(c);
 // A look right down the barrel of the quilt. Two ears spring out, then…
 const tuck=1+pull;
 at(c,205+161*pop,270+pull*113,-.12-.21*pop,1.28,tuck);
 c.translate(-190,-270);
 at(c,91,145,0,2.38);stamp(c,'roll',165,104,bundle);c.restore();
 circ(c,181,270,77,grad(c,188,316,'#17294c','#285379'),'#204566',4,92);
 c.restore();
 const sx=191-195*pop,sy=349-71*peek-14*inhale+20*last-148*hop(t,4.7,5.35);
 if(peek){
  const r=(26+42*peek+12*inhale+78*pop)*peek;
  H.cat(c,81,sx,sy,r,t,{face:pop?'squint':inhale>.13?'ooh':'button',brow:.95,tilt:-.24+.18*inhale,earR:.43*inhale,earL:.28*last,pawL:last,pawR:last,sy:1-.15*last,sx:1+.08*last,talk:inhale*.86});
  if(!pop){
   // A loose thread tickles Pufik's nose.
   const p=new Path2D();p.moveTo(332,288);p.quadraticCurveTo(263,335,250,308);p.bezierCurveTo(223,302,238,sy+18,sx+7,sy+6);H.cord(c,p,3.1);
   for(let j=-1;j<=1;j++)line(c,sx+8,sy+6,sx-3,sy+5+7*j,'#ffe094',1.8)
  }
 }
 sparks(c,185,248,t,4.72,9,184);c.restore()
}
function unfurl(c,t,H){
 const roll=unit((t-5.19)/1.42),spin=unit((t-5.19)/.68),snug=ring(t,5.87);
 const bx=135+227*roll,by=334-17*hop(t,5.19,5.74)-4*sin(13*roll);
 const x=176-88*spin,y=272-79*hop(t,5.19,5.87)+18*snug;
 const arrive=ease(t,6.19,6.88);
 close(c,170+28*arrive,293,1+.07*ease(t,7.1,8.9),.038*(1-spin));
 workbench(c);
 at(c,34,378);
 const len=bx-34;
 box(c,0,-7,len+12,83,11,grad(c,0,79,'#86e4c8','#448ba5','#334969'),dark,3);
 c.save();c.clip();
 path(c,'M-12 37Q126 49 348 35',null,'#ea5259',14);seam(c,'M-12 37Q126 49 348 35');
 for(let i=0;i<11;i++){glint(c,4+i*36,15,5,cream);star(c,15+i*36,60,6,gold)}
 c.restore();c.restore();
 circ(c,x,379,64,'#2221455c',null,0,9);
 const pounce=hop(t,8.17,8.75);
 H.cat(c,81,x,y,58,t,{body:1,yaw:.67,look:1,lookY:.73,angle:TAU*(1-spin),tilt:-.12+.3*arrive-.08*pounce,face:spin<1?'squint':t<6.41?'ooh':t<8.61?'twinkle':'smile',sy:1-.14*snug,sx:1+.06*snug,pawL:1-spin,pawR:1-spin+.81*pounce});
 parcel(c,bx,by,.12*cos(t*6),1.08-.25*roll,t,.74);
 sparks(c,158,339,t,5.78,10,110);
 if(arrive){
  let step=0,up=0;
  for(let j=0;j<3;j++){
   const a=6.8+j*.65,p=ease(t,a,a+.51);step+=p;up+=hop(t,a,a+.51);
   if(p===1){
    const v=ring(t,a+.51);
    heart(c,145+j*61,397,11*(1+.2*v),'#ff7786',dark);
    twinkles(c,145+j*61,397,t,a+.5,5,31)
   }
  }
  const xx=84+61*step-172*(1-arrive),yy=365-39*up-42*(1-arrive);
  cuckoo(c,H,xx,yy,32,t,.13*up-.06+.06*cos(t*4));
  const p=new Path2D();p.moveTo(126,361);p.quadraticCurveTo(109,400,156,407);p.bezierCurveTo(223,418,xx+23,420,xx+31,yy-1);
  H.cord(c,p,3.1)
 }
 c.restore()
}
function roll(c,t,H){
 if(t<3.2)relay(c,t,H);
 else if(t<5.19)sneeze(c,t,H);
 else unfurl(c,t,H)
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
function beacon(c,t,H){
 const approach=ease(t,2.56,3.24),sway=.04*sin(t*2.36);
 close(c,257+13*approach,228-35*approach,1.23+.62*approach,sway);
 H.glow(c,275,243,141,'#ff8b4a',.44);
 path(c,'M69 351Q105 316 136 350Q144 321 192 323Q233 295 259 328Q320 295 369 341L422 444H47Z',grad(c,302,404,'#42376d','#151d43'),dark,3);
 path(c,'M23 355Q71 339 117 352Q176 359 255 347Q308 339 405 354V612H24Z',grad(c,349,513,'#43588c','#3c4679','#162654'));
 for(let i=0;i<15;i++){
  const y=354+i*5.8;
  line(c,232+19*sin(t*2+i),y,285+27*cos(t*1.7+i),y,i%3?'#ffca6766':'#ffc369',2)
 }
 tower(c,t,H);
 c.restore();
 // Looking out from the boat through the brass eyepiece.
 const z=1+.57*approach;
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
 H.glow(c,201,217,360,'#fff6bc',.82*flare)
}
function jetty(c,t,H){
 at(c,0,0,0,.77);c.translate(105,53);tower(c,t,H);c.restore();
 path(c,"M173 341Q185 313 223 320Q272 283 306 295Q336 275 398 310L494 363Z",grad(c,293,347,"#47396e","#34284c"),dark,2);
 for(let j=0;j<5;j++)box(c,9+82*j,309,17,114,6,grad(c,303,437,'#fb9d57','#813b4c'),dark,3);
 box(c,-51,320,465,17,7,'#feaf6a',dark,3);line(c,-40,324,401,324,cream,2);
 shelf(c,423,503)
}
function pawFromBasket(c,t,H){
 const closeup=t>=5.4&&t<7.72,final=t>=7.72;
 const reach=ease(t,5.36,6.35),miss=hop(t,5.12,5.66),pull=ease(t,6.73,7.72),tug=arc(t,6.36,6.99);
 const launch=hop(t,7.66,8.5),bob=ring(t,8.49),dip=ease(t,9.11,9.62);
 const x=250+5*cos(t*3)-14*tug-21*launch-39*dip;
 const y=376+4*sin(t*3)+4*miss-67*launch+24*bob+8*dip;
 const tipX=x-84*reach*(1-pull)-24*miss,tipY=y-23-(69*reach+57*miss)*(1-pull);
 const toss=unit((t-4.48)/.84);
 const sx=95+65*toss+18*pull-10*tug+64*pull,sy=340-63*toss-104*sin(PI*toss)-8*tug+77*pull;
 if(closeup)close(c,207-11*tug,313,1.65+.24*tug,-.044*tug);
 else if(final)close(c,173+27*dip,292,1+.31*dip,-.05*launch);
 else close(c,169,280+8*toss,1.15-.14*toss,-.03*sin(t*1.7));
 jetty(c,t,H);
 const pawsUp=arc(t,4.21,5.28),startle=hop(t,4.82,5.59),whoa=hop(t,7.82,8.61);
 const cx=89+8*pawsUp-23*startle-11*whoa,cy=285-13*pawsUp-36*startle-41*whoa;
 circ(c,cx,419,65,'#2e2c5257',null,0,11);
 H.cat(c,90,cx,cy,72,t,{body:1,tailSide:-1,look:.9,lookY:.94-1.93*hop(t,4.4,5.43)-.9*launch,yaw:.56,face:t<4.15?'twinkle':whoa||startle||closeup?'ooh':t>8.91?'wink':'open',brow:.42,earR:.68*whoa,pawR:.62+pawsUp*.38,pawL:.57+.4*startle+.28*whoa,angle:-.21*whoa-.14*startle+.07*tug});
 circ(c,x,423,96-17*launch,'#391e475e',null,0,12);
 at(c,x,y,.08*sin(t*3)+.15*tug-.24*launch);
 wicker(c,H,0,0,207);H.cord(c,'M-92 8Q-16 39 55 20Q88 11 111 39',3.5);c.restore();
 const hand=reach*(1-pull)+miss;
 if(hand>0){
  const arm=new Path2D();arm.moveTo(x,y-21);arm.quadraticCurveTo(x+13*miss+1,y-25-67*hand,tipX,tipY);
  path(c,arm,null,'#205966',34);path(c,arm,null,grad(c,tipY,y,'#c3f3d4','#71d7be','#43a69e'),29);
  if(hand>.68){
   at(c,tipX*.39+x*.61,tipY*.94+y*.06,-.72,hand);
   path(c,'M-10 -4Q-4 1 4 -12',null,'#3d9e927e',4);c.restore()
  }
 }
 if(pull<1){
  const p=new Path2D();p.moveTo(cx-26,cy+62);p.quadraticCurveTo(sx-28,420,sx,sy);H.cord(c,p,3.6);
  const size=37*(1-ease(t,7.42,7.72));
  H.glow(c,sx,sy,89,'#ffd86f',.61);H.star(c,sx,sy,size,.16*sin(t*4)+TAU*toss+.66*pull);
  if(hand) paw(c,99,tipX,tipY,21*Math.min(1,hand*4),1,1-.94*reach);
  twinkles(c,162,274,t,6.39,7,53)
 }
 c.restore();
 if(final){
  for(let j=0;j<12;j++){
   const d=unit((t-8.46-.027*(j%3))/.81);
   if(!d||d===1)continue;
   const px=x+(j%2?1:-1)*(54+133*d)*(1-.16*cos(j*6.7));
   circ(c,px,414-(63+42*cos(j*5))*sin(PI*d)+26*d,5*sin(PI*d),'#d6fffc','#a7dffa',1.4,7*sin(PI*d))
  }
  const flash=ease(t,8.93,9.65);
  H.glow(c,217,374,174,'#ffe073',.78*flash);
  if(flash){
   glint(c,213,367,44*flash,cream);twinkles(c,215,367,t,9.1,8,94)
  }
 }
}
function lens(c,t,H){
 if(t<3.08)beacon(c,t,H);
 else{
  pawFromBasket(c,t,H);
  H.glow(c,201,217,427,'#fff6bc',.89*(1-ease(t,3.08,3.66)))
 }
}
// At this distance each kitten is only eighteen pixels wide. Sewing the
// audience as independent rows of faces and paws keeps the full guest list
// without evicting the large portraits from Art's LRU cache.
function neighbours(c,k,pads){
 const n=[22,20,18,16,12,9][k],first=[2,24,44,62,78,90][k],w=350/n;
 if(!pads){
  path(c,'M-2 16Q173 36 362 16V46H-2Z',k%2?'#404875':'#48598a','#372e57',2);
  seam(c,'M-2 21Q173 41 362 21','#ffcfa0');
 }
 for(let i=0;i<n;i++){
  const j=i+first,[edge,light,base,shade,mark]=Art.fur(j);
  at(c,w*(i+.5)+4,14+11*sin(PI*i/n)+2.5*sin(81*j),.1*sin(7*j),(.9+.067*k)*Math.min(1,w/17));
  if(pads){
   circ(c,6,4,3.4,light,edge,1);circ(c,6,5,1.7,'#e99087');
  }else{
   path(c,'M-9 -1Q-11 -15 -4 -8Q0 -9 4 -8Q11 -16 9 0Q12 10 0 10Q-12 10 -9 -1Z',base,edge,1.3);
   path(c,'M-8 -4L-8 -8L-5 -6ZM8 -4L8 -8L5 -6Z','#ffa18e');
   circ(c,0,4,6.5,light,null,0,4.4);
   if(j%3===1)path(c,'M-4 -7Q0 1 4 -7Z',mark);
   if(j%3===2)circ(c,-4,-2,4,shade);
   for(let z of [-1,1]){circ(c,z*3.5,-.5,1.5,'#452f42');circ(c,z*3.5-.5,-1,.5,cream)}
   path(c,'M-2 2Q-1 4 0 2Q1 4 2 2',null,'#452f42',1.25);
   circ(c,-5,6,2.6,light,edge,.8)
  }
  c.restore()
 }
}
// The shot starts at the other side of the basket. First just a pair of
// ears, then a feint. Klubochek has been wearing the star as a crown.
function ears(c,t,H){
 const peek=arc(t,.13,1.14),wave=ease(t,1.14,1.52)-ease(t,1.83,2.18);
 const rise=ease(t,2.12,2.58),spring=ring(t,2.58);
 const angle=.053*sin(t*6)*(1-rise),zoom=1.08+.17*ease(t,1.32,2.19)+.04*spring;
 const bob=6*sin(t*3);
 close(c,180,302-36*rise,zoom,angle);
 shelf(c,422,416);
 const x=180+6*sin(t*5),y=360+bob;
 H.glow(c,x,y-54,195,'#ffd069',.67);
 const basket=c2=>wicker(c2,H,x,y,296);
 basket(c);
 const cx=x+11*wave,cy=y+85-102*peek-96*wave-173*rise+19*spring;
 c.save();c.beginPath();c.rect(-16,-40,400,y+20);c.clip();
 H.cat(c,99,cx,cy,102+8*rise,t,{small:true,face:t<2.26?'wide':t<2.84?'ooh':'twinkle',lookY:-1+1.6*rise,yaw:.24*sin(t*2.2),earR:.52*peek+.26*wave,earL:.3*peek+.75*wave,tilt:.1*peek-.16*wave+.08*ring(t,2.58),talk:.6*hop(t,2.25,2.89),brow:.4*wave});
 if(rise){
  const ystar=cy-84-36*hop(t,2.23,2.92);
  H.glow(c,cx,ystar,88,'#ffcd66',.62*rise);
  H.star(c,cx,ystar,34*rise,.13*sin(t*7))
 }
 c.restore();
 // Only the near lip passes in front of the ears.
 c.save();c.beginPath();c.moveTo(x-165,y-29);c.quadraticCurveTo(x,y+6,x+165,y-29);c.lineTo(x+165,y+100);c.lineTo(x-165,y+100);c.closePath();c.clip();
 basket(c);c.restore();
 if(wave)paw(c,99,x+85+6*sin(t*26),y-72*wave,22*wave,1,1);
 if(rise){
  for(let d of [-1,1])paw(c,99,x+52*d,y-12-14*rise+5*spring,22*rise,d,.18);
  sparks(c,cx,214,t,2.27,13,167);
  twinkles(c,cx,161,t,2.41,6,73)
 }
 c.restore()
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
 // Prewarm one strip per beat before the square fills up.
 for(let k=0;k<6;k++){
  if(t<k*.36)continue;
  const wave=hop(t,3.71+k*.086,4.27+k*.086)+hop(t,4.64+k*.085,5.15+k*.085);
  const show=ease(t,3.24+k*.039,3.84+k*.039)-ease(t,5.53+k*.03,6.14+k*.03);
  at(c,-2+2*cos(k*9),132+27*k-12*wave+291*(1-show));
  c.globalAlpha*=show;
  stamp(c,'faces'+k,360,42,a=>neighbours(a,k,false));
  c.translate(4*wave,-6*wave-3);
  stamp(c,'paws'+k,360,42,a=>neighbours(a,k,true));
  c.restore()
 }
 if(t<3.33){ears(c,t,H);return}
 const friends=ease(t,3.42,3.97)-ease(t,5.64,6.18);
 const clap=hop(t,4.15,4.53)+hop(t,4.8,5.15),hug=arc(t,4.89,5.91);
 const away=ease(t,5.5,6.46),bounce=hop(t,3.33,3.82),land=ring(t,3.82);
 const x=180,y=279+(35+9*land)*(1-away)-71*bounce-7*clap,r=71;
 H.glow(c,180,260,192,'#ffde79',friends*.57);
 if(friends){
  for(let i=0;i<2;i++){
   const d=i?1:-1,xx=180+d*(115+153*(1-friends)-21*hug),cy=335-12*clap+3*cos(t*5+i);
   H.cat(c,i,xx,cy,57,t,{face:hug>.32?'purr':clap>.32?'smile':'twinkle',yaw:-d*.64,look:-d,tilt:-d*(.11+.17*hug),pawL:clap,pawR:clap,tailSide:d})
  }
 }
 H.cat(c,99,x,y,r,t,{face:t<3.88?'wide':t<4.69?'twinkle':t<5.72?'smile':'open',lookY:.8,look:-.24,angle:0,tilt:(.13*sin(t*4)-.09*hug)*(1-away),sy:1-.11*land,pawL:.53*clap,pawR:.52*clap});
 banquet(c,395,t,away);
 const snatch=ease(t,5.48,6.06),jump=hop(t,5.43,6.08);
 const sx=180+92*jump,sy=y-59+100*snatch-48*bounce-11*clap-27*jump;
 if(snatch){
  c.save();c.globalAlpha*=snatch;
  const cord=new Path2D();cord.moveTo(-14,380);cord.quadraticCurveTo(90,427,sx,sy);cord.quadraticCurveTo(206,355,233,317);H.cord(c,cord,3.4);c.restore()
 }
 H.glow(c,sx,sy,84,'#ffbd63',.52*(1-away));
 H.star(c,sx,sy,27+9*snatch,.15*sin(t*4)*(1-away)+TAU*snatch);
 twinkles(c,180,238,t,3.71,8,94);
 twinkles(c,196,238,t,5.48,6,51)
}
const scenes=[frost,tea,fly,roll,lens,greet];
function draw(c,id,t,u,H){
 if(id!==scene){clear();scene=id}
 c.save();c.lineJoin=c.lineCap='round';
 scenes[id-7](c,t,H);c.restore()
}
return {draw,clear}
})();
