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
function frost(c,t,H){
 const warm=ease(t,1.1,2.56),puff=arc(t,.62,1.93);
 H.glow(c,176,302,190,'#5dcdda',.48);

 at(c,30,100);
 stamp(c,'green',308,342,a=>{
  a.translate(-30,-100);a.save();a.clip(new Path2D(frame));ice(a);a.restore();greenhouse(a)
 });
 c.restore();
 if(warm>0){
  c.save();c.beginPath();c.arc(209,276,92*warm,0,TAU);c.clip();
  c.fillStyle=grad(c,190,400,'#385268','#28645e','#56864b');c.fillRect(60,110,260,325);
  for(let j=0;j<27;j++){
   const x=148+(j*17%147),y=191+(j*33%124);
   circ(c,x,y-8*sin(t+j),j%3?1:3,'#fff68e55')
  }
  H.glow(c,212,267,102,'#ffe35a',.65);
  at(c,213,341,.06*sin(19*t)*(1-.94*ease(t,3,4.75)));
  path(c,'M0 0Q15 -55 -17 -76',null,'#174d48',9);
  path(c,'M0 0Q15 -55 -17 -76',null,'#aed754',5);
  path(c,'M-4 -54Q-36 -47 -41 -103Q19 -101 -4 -54Z',grad(c,-107,-55,'#ecff8f','#75bf50'),'#275447',2.3);
  path(c,'M-33 -93L-5 -54M-27 -72L-15 -69L-12 -86',null,'#78a747',2.5);
  path(c,'M4 -38Q5 -73 52 -71Q43 -34 4 -38Z',grad(c,-72,-34,'#aeec6d','#39ac71'),'#205856',2.3);
  path(c,'M4 -37L42 -64M22 -49V-61M22 -49L36 -47',null,'#dcff9c',1.6);
  circ(c,39,-59,4,'#e9fff0');c.restore();
  path(c,'M169 330L179 384Q180 393 223 390Q240 390 243 380L253 328Z',grad(c,330,383,'#ae463b','#ee7350','#c84f49'),dark,2.6);
  box(c,163,322,96,21,8,'#ffa267',dark,2);heart(c,212,365,13,'#fff0a3',chestnut);
  c.restore();circ(c,209,276,92*warm,null,'#f6ffffa1',3.5);
  for(let i=0;i<13;i++){
   const a=i*2.39,s=sin(a),v=cos(a);
   circ(c,209+v*94*warm,276+s*94*warm+(s>0?16*ease(t,2.21,4.6):0),2.2,'#efffffab',null,0,3.8)
  }
 }
 for(let i=0;i<5;i++){
  const x=83+45*i+3*sin(t*2+i),y=391+5*cos(t*3-i);
  at(c,x,y,.1*cos(t*4+i));
  path(c,'M-18 -2Q-12 11 9 7Q14 5 18 -3Z','#285674','#17436b',1.3);
  line(c,1,-15,1,0,'#1e4f6c',1.5);
  path(c,'M-1 -15L-11 -4H-1Z','#fdffedbf');
  H.glow(c,4,-8,18,'#ffae49',.93);circ(c,4,-8,3,cream);
  line(c,-15,0,15,-1,'#f7ab53',1.4);c.restore()
 }

 shelf(c,424);
 const lean=arc(t,.24,2.09);
 circ(c,95+14*lean-10*warm,414,61,'#3c2a505f',null,0,12);
 H.cat(c,54,95+20*lean-10*warm,350-2*lean,66,t,{look:1,lookY:-1,angle:.08+.23*lean,face:puff>.18?'ooh':t>3.86?'smile':'twinkle',pawR:.45*warm,sx:1-.065*puff,sy:1+.065*puff});
 for(let i=0;i<5;i++){
  const f=unit((t-.64-.077*i)/.85);
  if(f>0&&f<1){
   c.save();c.globalAlpha*=.67*sin(PI*f);
   circ(c,117+83*f,355-74*f+i*4,4+22*f,'#e3faff');c.restore()
  }
 }
 twinkles(c,210,264,t,1.83,7,79);
 // Blankets and mittens arrive in pairs from the outside of the window.
 for(let j=0;j<10;j++){
  const a=-2.8+j*.495,b=ease(t,2.58+j*.144,3.1+j*.144);
  if(!b)continue;
  const x=189+cos(a)*112,y=264+sin(a)*101;
  at(c,x,y,a-PI/2,.8*b);
  c.translate(0,42*(1-b)-arc(t,2.8+j*.144,3.18+j*.144)*6);
  const color=['#f76f6b','#fdbe59','#5cb398','#9762ac'][j%4];
  box(c,-34,0,68,42,10,color,dark,2);line(c,-29,22,29,22,cream,4);seam(c,'M-29 31L-12 31M12 31H29');
  glint(c,0,32,6,cream);
  for(let i of [-1,1])paw(c,44+j,i*16,0,15,i,b);
  c.restore()
 }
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
function cup(c,t,H){
 const open=ease(t,2.82,4.74),clock=ease(t,3.65,5.45);
 circ(c,180-29*open,413,108,'#73275177',null,0,16);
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
 at(c,-13*(1-open)+sin(t*2),6*(1-open),-.42*(1-open),.58+.42*open);
 circ(c,0,0,65,'#ffce37',chestnut,2.6);circ(c,0,0,60,'#fffad6');
 for(let i=0;i<10;i++){
  c.rotate(TAU/10);path(c,'M-14 -50Q-1 -55 14 -50L2 -9Q0 -6 -2 -9Z',i%2?'#ffdd39':'#ffb129');
  line(c,1,-46,1,-39,'#ffed87',5)
 }
 if(clock>0){
  c.save();c.globalAlpha*=clock;
  circ(c,0,0,55,grad(c,-54,54,'#fff3ca','#fff9e1','#ffdfa1'));
  c.save();c.setLineDash([1.8,3.5]);circ(c,0,0,57,null,'#9d574886',1.6);c.restore();circ(c,0,0,44,null,'#de8850',1);
  for(let i=0;i<12;i++){
   c.rotate(PI/6);
   if(i%3===2)star(c,0,-49,5,'#ee7559',chestnut);
   else line(c,0,-50,0,-47,'#9b3f47',3)
  }
  for(let i=0;i<2;i++){
   // 16:55. A short spring at the stop, including the hour hand's offset.
   at(c,0,0,i?-.524-(1-clock)*TAU+.11*arc(t,5,5.45):2.574*clock);
   line(c,0,5,0,i?-38:-24,'#443451',i?4:6);
   c.restore()
  }
  circ(c,0,0,6,'#ef6154',dark,1.5);circ(c,-1,-2,2,cream);
  c.restore()
 }
 c.restore();c.restore();c.restore();
 twinkles(c,151,297,t,4.61,7,95)
}
function tea(c,t,H){
 const pull=ease(t,1.22,2.49),change=ease(t,2.84,4.77);
 H.glow(c,180,273,155,'#ff9951',.41);
 // The garden room has one round window overlooking the incoming sail.
 at(c,91,218,0,1-.19*change);
 circ(c,0,0,55,grad(c,-55,55,'#fff4b4','#ce7142'),dark,3);
 circ(c,0,0,46,grad(c,-45,45,'#346891','#89d6ca','#36a7b7'),chestnut,2);
 for(let j=0;j<12;j++){
  const angle=TAU*j/12;
  circ(c,50*cos(angle),50*sin(angle),2.1,cream,chestnut,.76)
 }
 c.save();circ(c,0,0,45,'#ffeeb333');c.clip();
 path(c,'M-48 8Q1 -2 48 10V59H-48Z','#287690');
 for(let j=0;j<7;j++)line(c,-39+9*j+4*sin(t+j),13+j%3*8,-27+9*j+4*sin(j+t),13+j%3*8,'#b4fff0',1.8);
 dinghy(c,13*sin(t),7+3*cos(t*3),26,t);
 path(c,'M-33 -6Q-27 -31 -10 -34M17 32L25 28',null,'#fff9e9a1',5);
 c.restore();c.restore();
 shelf(c,405,314);
 const x=218+65*change,y=259-22*change;
 at(c,x,y+47-5*change);
 path(c,'M-65 -6Q-65 -24 -37 -19Q-7 -13 22 -19Q67 -29 65 -2Q70 21 42 21Q-5 16 -40 22Q-69 23 -65 -6Z',grad(c,-21,24,'#fff0b0','#ff9766','#df5d56'),dark,2.6);
 seam(c,'M-58 8Q-52 17 -27 13Q22 7 37 13Q54 15 56 7');
 circ(c,0,-4,49,'#53233f6d',null,0,10);
 c.restore();
 H.cat(c,63,x,y-10,60-10*change,t,{look:-1,lookY:.8,angle:.09-.2*change,face:change>.68?'twinkle':'gentle',pawR:change});
 cup(c,t,H);
 // Kiwi's island, with a tiny triangular sail over the front door.
 at(c,71-16*change,354+20*change+4*sin(t*2),-.21,1-.21*change);
 box(c,-45,-48,88,97,7,'#ffe7ac',dark,2.5);box(c,-39,-41,76,82,5,'#ace0df','#cb7f50');
 circ(c,-20,-27,8,'#fff4a2');
 path(c,'M-38 26Q-4 0 36 24V40H-38Z','#57a6b8');
 path(c,'M-33 19Q2 -13 32 19Q2 28 -33 19Z','#fff1a3','#469267',2);
 box(c,-12,-8,29,22,2,'#fff0c2','#ab674c',2);
 path(c,'M-19 -8L1 -25L23 -8Z','#e35b4d',chestnut,1.6);
 box(c,-2,3,7,11,2,'#468685','#38566a',1);path(c,'M-5 -2L4 -9V-2Z',cream,chestnut,1.2);
 bow(c,3,-45,11,.1);c.restore();
 if(pull<1){
  for(let i of [-1,1]){
   at(c,180+i*(169+185*pull),113+5*pull,-i*.055*pull,i<0?1:-1,1);
   stamp(c,'curtain',185,340,curtain);c.restore()
  }
  for(let j=0;j<2;j++){
   const hot=.35+j*.6,q=ease(t,hot,hot+.54);
   const x=180+(j?1:-1)*(184*pull+35*q),y=233+j*78-14*arc(t,hot,hot+.53);
   Art.button(c,x,y,24+arc(t,hot,hot+.54)*4,t,.12*sin(3*t)+q*PI);
   twinkles(c,180,y,t,hot+.16,5,40)
  }
  c.save();c.globalAlpha*=1-ease(t,1.72,2.45);at(c,180,130-41*pull);
  line(c,-172,0,172,0,dark,12);line(c,-172,-2,172,-2,'#fcaf64',7);
  for(let i=-4;i<=4;i++)box(c,i*35-3,-6,8,17,4,cream,chestnut,1.6);
  bow(c,0,2,27,.08);c.restore();c.restore()
 }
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
function fly(c,t,H){
 const tug=ease(t,.45,2.32),fall=ease(t,2.03,3.94),toSky=ease(t,2.78,4.23),turn=ease(t,4.17,6.78),sing=ease(t,6.35,8.2),land=ease(t,8.13,10.5);
 const a=turn*TAU,x=93+68*tug+2*toSky+76*sin(a)-54*sing+25*land;
 const y=324-119*tug+2*toSky+74*(1-cos(a))+50*sing+107*land+7*cos(t*4)*(1-.68*land);
 const r=47+6*toSky-11*land;
 const tilt=.13*sin(t*2)+.58*arc(t,.1,1.15)-.2*tug+.39*turn+a+.24*land;
 const beakX=x+r*cos(tilt),beakY=y+r*sin(tilt);
 if(toSky<1){
  const drop=toSky*155;
  c.save();c.globalAlpha*=1-toSky;
  at(c,0,drop);
  const tip=beakX,height=beakY-12*toSky,far=266+129*fall;
  const sheet=new Path2D();
  sheet.moveTo(tip,height);sheet.bezierCurveTo(tip+70,height+44+19*sin(t*3),277,far+27,352,far);
  sheet.lineTo(381,491);sheet.lineTo(-20,475);sheet.closePath();
  path(c,sheet,grad(c,235,481,'#fff9ea','#bbd6ef','#747bb4'),'#4e5982',3);
  c.save();c.clip(sheet);
  for(let j=0;j<4;j++){
   const band=new Path2D();band.moveTo(-5,337+j*30);
   band.bezierCurveTo(88,318+j*30+8*cos(4*t),228,371+j*30+5*sin(4*t),369,303+j*30);
   path(c,band,null,'#ffffff33',13);path(c,band,null,'#bba0d742',2)
  }
  path(c,sheet,null,'#6da6cb',13);seam(c,sheet,'#fff7dd',2);
  for(let j=0;j<11;j++)star(c,60+j*30,307+j*69%99,7,'#ffe1a1','#ad755b',j);
  c.restore();
  for(let i=0;i<4;i++){
   const q=ease(t,1.23+i*.23,3.35+i*.23);
   const xx=183+i*45+q*220+25*tug;
   H.cloud(c,xx,height+(far-height)*(xx-tip)/(350-tip)+2*i+13+110*q*q,54-i*3)
  }
  H.cat(c,72,69,401,48,t,{look:1,lookY:-1,face:t<1.4?'ooh':'smile',pawR:tug});
  c.restore();c.restore()
 }
 const arrive=ease(t,7.08,9.45);
 if(arrive){
  at(c,359-177*arrive,236+71*(1-arrive));
  H.glow(c,84,123,168,'#ffbd6c',.83);stamp(c,'attic',176,242,atelier);
  const show=ease(t,8.16,9.98);
  c.save();box(c,33,81,114,110,18,'#ffa83119');c.clip();
  H.cat(c,73,89,221-72*show,41,t,{look:-1,angle:-.15,face:land>.72?'wink':'twinkle'});
  c.restore();Art.yarn(c,129,184,19,.4);c.restore()
 }
 c.save();c.globalAlpha*=ease(t,1.72,2.95);
 const curl=new Path2D();curl.moveTo(beakX,beakY);
 curl.bezierCurveTo(beakX-2,beakY+30,x-11,y+42,x-62,y+32+7*cos(t*5));
 curl.bezierCurveTo(x-101,y+17+21*cos(t*4),x-75,y+85,x-17,y+79);
 curl.bezierCurveTo(x+15,y+64,x-14,y+53,x-60,y+84);
 curl.quadraticCurveTo(x-78,y+100,-25,y+75+35*cos(3*t));H.cord(c,curl,3.2);c.restore();
 if(turn>0&&turn<1)for(let i=1;i<15;i++){
  const b=a-i*.18;if(b<0)break;
  glint(c,163+76*sin(b),207+74*(1-cos(b)),(15-i)*.52,gold)
 }
 if(land>0){
  at(c,218,421,0,land);
  box(c,-112,-20,121,19,8,grad(c,-15,-2,'#ffc375','#c94f4c'),dark,2.4);
  seam(c,'M-103 -11H1');
  c.restore()
 }
 H.bird(c,x,y,r,t,tilt);
 for(let i=0;i<6;i++){
  const q=unit((t-6.61-i*.34)/1.37);
  if(!q||q===1)continue;
  at(c,beakX+27+74*q,beakY-98*q,-.33+.55*q,1.07*sin(PI*q));
  circ(c,-6,8,7,i%2?gold:cream,dark,1.6,5);
  path(c,'M0 7V-14Q15 -11 9 0Q6 -5 0 -5Z',gold,dark,1.5);c.restore()
 }
 twinkles(c,144,334,t,9.45,6,71)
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
function roll(c,t,H){
 const rush=unit(t/2.92),a=rush*TAU-PI*.69;
 const drop=ease(t,2.9,3.57),pop=ease(t,3.34,4.25),snug=arc(t,4.02,4.46);
 const bx=180+65*cos(a)*(1-drop)+32*drop+39*pop,by=280+63*sin(a)*(1-drop)+94*drop-8*sin(4*TAU*rush)**2-73*sin(PI*drop);
 const x=190-pop*78,y=355+12*pop-127*sin(PI*pop)+snug*4;
 shelf(c,416,342);
 const places=[[74,294,190],[77,300,353],[80,60,354],[79,65,190]];
 for(let j=0;j<4;j++){
  if(pop===1)continue;
  const [i,xx,yy]=places[j],q=arc(t,.27+j*.73,1.03+j*.73),hand=xx>180?-1:1;
  const depart=ease(t,2.91+j*.06,3.72+j*.06);
  c.save();c.translate((xx>180?1:-1)*156*depart,-sin(PI*depart)*36);
  if(j===0||j===3)H.cloud(c,xx,yy+46,58);
  else circ(c,xx,400,44,'#50214c65',null,0,8);
  H.cat(c,i,xx,yy-13*q,49,t,{look:(bx-xx)/141,lookY:(by-yy)/151,
   scaleY:1-.13*q,small:true,angle:.13*sin(4*t+j),face:q>.55?'smile':t>2.7?'ooh':'open'});
  paw(c,i,xx-16*hand,yy+32-13*q,12,-hand,.17);c.restore()
 }
 if(pop>0){
  const len=23+175*pop;
  at(c,bx-16,382);
  box(c,-len,-3,len+18,68,11,grad(c,0,64,'#86e4c8','#448ba5','#334969'),dark,3);
  c.save();c.clip();
  path(c,'M-233 34Q-100 43 24 35',null,'#ea5259',14);seam(c,'M-233 34Q-100 43 24 35');
  for(let i=0;i<6;i++){glint(c,4-i*37,16,5,cream);star(c,15-i*37,55,6,gold)}
  c.restore();c.restore()
 }
 const size=.84+.13*sin(a)+.23*drop;
 at(c,bx,by,.24*cos(a)-.23*arc(t,2.93,3.73)+.14*pop,size);
 c.translate(-82,-53);stamp(c,'roll',165,104,bundle);
 for(let i=0;i<4;i++){
  const kick=arc(t,.47+i*.73,1.17+i*.73);
  bell(c,76+i*21,79-8*kick,8+4*kick,sin(13*t+i)*(.19+kick*.65));
  if(kick)glint(c,68+i*21,62,10*kick,cream)
 }
 c.restore();
 // The catching paw overlaps the binding only while it is holding the roll.
 for(let j=0;j<4;j++){
  const [i,xx,yy]=places[j],q=arc(t,.27+j*.73,1.03+j*.73);
  if(pop===1)continue;
  const d=xx>180?-1:1;
  const depart=ease(t,2.91+j*.06,3.72+j*.06);
  const ox=xx+d*(17+29*q-156*depart),oy=yy+30+q*(j===0||j===3?-4:-27)-sin(PI*depart)*36;
  paw(c,i,ox,oy,12+2*q,d,.18+.55*q)
 }
 if(pop){
  c.save();c.globalAlpha*=ease(t,3.34,3.55);
  circ(c,108+30*(1-pop),416,46*pop,'#2221455c',null,0,7);
  H.cat(c,81,x,y,21+33*pop,t,{angle:TAU*(1-pop)-.15,face:pop<.95?'squint':t<4.6?'ooh':'smile',scaleY:1-.16*snug,scaleX:1+.08*snug,pawL:1-pop,pawR:1-pop});
  c.restore()
 }
 twinkles(c,184,315,t,3.39,12,118);
 const enter=ease(t,4.02,4.5);
 if(enter>0){
  const step=unit((t-4.21)/.52)*1+unit((t-4.73)/.52)+unit((t-5.25)/.52);
  const measure=sin(PI*step)**2;
  const n=16+65*step;
  H.bird(c,n-85*(1-enter),432-21*measure-15*(1-enter),24,t,.18*measure);
  for(let j=0;j<3;j++)if(step>j+1)glint(c,75+65*j,445,6,cream)
 }
}
// Hold the observatory lens over a glimmer in the bay.
function tower(c,t,H){
 const beam=arc(t,.95,3.28),lit=arc(t,1.46,2.07)+arc(t,2.11,2.85);
 at(c,273,190);
 path(c,'M-22 14L-42 154H41L21 14Z',grad(c,5,126,'#f7af79','#fff1ae','#ffc47f'),dark,3);
 path(c,'M-26 48L23 29L26 54L-30 78ZM-33 108L31 80L35 109L-38 137Z','#e6574a',chestnut,2);
 box(c,-34,11,68,13,5,'#4985a6',dark,3);box(c,-20,-22,40,35,4,'#ffde68',dark,3);
 path(c,'M-33 -21Q-19 -55 0 -54Q20 -53 33 -21Z',grad(c,-54,-23,'#fca86f','#e45154'),dark,3);
 line(c,0,-54,0,-71,dark,4);circ(c,0,-70,6,gold,dark,2);
 box(c,-37,-25,74,8,4,'#df6653',dark,2);
 line(c,-15,32,-25,122,'#fff6cc66',7);
 const flare=grad(c,-60,100,'#ffed8c22','#ffe26d8c','#fff8c900');
 at(c,0,0,-.38+.36*cos(t*1.8));c.globalAlpha*=.32+.68*beam;
 path(c,'M0 0L-340 -95V101Z',flare);c.restore();
 H.glow(c,0,-5,55+95*lit,'#ffbd47',.64+.36*lit);glint(c,0,-5,18+25*lit,cream);
 c.restore()
}
function scope(c,t,H){
 const pass=ease(t,.98,1.68),back=ease(t,5.1,6.38);
 const x=108-262*pass+303*back,y=195+84*arc(t,1,2.32)+17*back;
 if(x<-116)return;
 const tw=arc(t,.23,1.64),shine=ease(t,5.61,6.79),open=tw+shine;
 at(c,x,y,.11*cos(t*3),.745+.245*back);
 line(c,-93,37,-210,97,dark,44);line(c,-93,37,-211,96,'#e08649',36);
 line(c,-98,30,-214,88,'#ffc369',9);
 circ(c,0,0,99,grad(c,-98,88,'#ffe098','#d98337','#e27944'),dark,3);
 circ(c,0,0,90,'#295079',chestnut,3);
 for(let j=0;j<24;j++){
  const a=j*PI/12;
  line(c,93*cos(a),93*sin(a),97*cos(a),97*sin(a),cream,j%3?1:2.25)
 }
 circ(c,0,0,84,grad(c,-85,75,'#122b56','#53488c','#9074b8'),'#fff1aa',3);
 c.save();c.clip();
 for(let i=0;i<21;i++)glint(c,(i*29%169)-84,(i*41%166)-83,2.5,cream);
 H.glow(c,0,0,82,'#ffab68',.4+.6*open);
 if(back>0){
  const v=ease(t,5.9,6.93);
  for(let j=0;j<6;j++){
   const x=-77+j*25,y=39+15*sin(1.67*j);
   box(c,x,y,24,54,3,'#94516a','#643659',2);path(c,new Path2D('M'+(x-4)+' '+y+'l16 -18 16 18Z'),'#e96a57',dark,2);
   box(c,x+9,y+7,8,10,2,'#fff7a5')
  }
  H.glow(c,0,15,98,'#ffe181',v);glint(c,0,15,51*v,cream)
 }else if(tw<1)flower(c,0,0,46*(1-tw),t);
 if(open>.14)H.star(c,0,-5,53*Math.min(1,1.33*open)*(1-back*.96),tw*1.1);
 path(c,'M-64 -28Q-49 -62 -15 -68M62 20Q58 36 43 49',null,'#f0ffff91',7);
 c.restore();c.restore()
}
function lens(c,t,H){
 tower(c,t,H);
 const reach=ease(t,3.02,4.12),pull=ease(t,4.18,5.15),hand=reach-pull;
 const boat=4*cos(t*2.17);
 c.save();c.translate(0,boat);
 for(let j=0;j<5;j++)box(c,10+82*j,311,17,113,6,grad(c,303,437,'#fb9d57','#813b4c'),dark,3);
 box(c,-12,319,386,17,7,'#feaf6a',dark,3);line(c,0,323,360,323,cream,2);
 shelf(c,424,378);
 circ(c,89,420,73,'#2e2c5257',null,0,11);
 H.cat(c,90,83,353,69,t,{look:.9,lookY:-1+.42*reach,face:t<1.6?'twinkle':hand>.55?'wide':t>4.86?'smile':'open',pawR:hand*.8,angle:-.1+.21*reach});
 at(c,229,370,.05*sin(t*2));
 const xx=-67+67*pull,yy=-76+56*pull;
 H.basket(c,0,0,213);H.cord(c,'M-92 8Q-16 39 55 20Q88 11 111 39',3.5);
 if(hand>0){
  c.save();c.beginPath();c.rect(-147,-165,277,143);c.clip();
  const arm=new Path2D();arm.moveTo(1,-18);arm.quadraticCurveTo(-18,-61*hand,-54*hand,-21-hand*48);
  path(c,arm,null,'#205966',34);path(c,arm,null,grad(c,-74,-20,'#c3f3d4','#71d7be','#43a69e'),29);
  if(hand>.68){
   at(c,-23*hand,-45*hand,-.73,hand);
   path(c,'M-16 -8Q-8 -5 -3 -12Q-7 -17 -14 -16',null,'#3d9e9291',4);c.restore()
  }
  c.restore()
 }
 if(pull<1){
  const size=37*(1-ease(t,4.88,5.15));
  H.glow(c,xx,yy,85,'#ffd86f',.53);H.star(c,xx,yy,size,.16*sin(t*4)+.66*pull);
  path(c,new Path2D('M'+(xx-5)+' '+yy+'q5 -3 10 1q-5 9 -10 -1Z'),'#aa604380');
  if(hand) paw(c,99,-54*hand,-21-48*hand,21*ease(t,3.02,3.23)*(1-ease(t,4.91,5.15)),1,1-reach)
 }
 c.restore();c.restore();
 twinkles(c,164,274,t,4.05,7,60);scope(c,t,H)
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
function greet(c,t,H){
 const open=ease(t,.38,1.63),arrive=ease(t,1.32,2.14),leave=ease(t,3.21,4);
 const pat=arc(t,2.23,2.62)+arc(t,2.75,3.23);
 // Prewarm two little strips per beat before the square fills up.
 for(let k=0;k<6;k++){
  if(t<k*.18)continue;
  const p=arc(t,2.16+k*.03,2.56+k*.03)+arc(t,2.64+k*.03,3.1+k*.03);
  at(c,-2+2*cos(k*9),166+26*k-4*p+276*(1-arrive)+276*leave);
  c.globalAlpha*=ease(t,1.39,2.02)*(1-ease(t,3.26,3.76));
  stamp(c,'faces'+k,360,42,a=>neighbours(a,k,false));
  c.translate(3*p,6*p-3);
  stamp(c,'paws'+k,360,42,a=>neighbours(a,k,true));
  c.restore()
 }
 const gather=arrive*(1-leave);
 if(gather){
  c.save();c.globalAlpha*=gather;
  path(c,'M-3 119Q174 190 363 119',null,dark,3.5);
  path(c,'M-3 118Q174 189 363 118',null,'#fca671',2);
  for(let i=0;i<13;i++){
   const xx=12+i*28,yy=164-(i-6)**2*.85;
   H.glow(c,xx,yy,16,'#ffbe66',.79);star(c,xx,yy,7.5+sin(3*t+i),i%2?cream:gold,chestnut,.21*sin(i+t*5))
  }
  c.restore()
 }
 if(gather){
  H.glow(c,180,276,139,'#ffdf79',gather*.54);
  for(let i=0;i<2;i++){
   const side=i?1:-1,xx=180+side*(110+153*(1-gather)),y=342+5*pat;
   H.cat(c,i,xx,y,58,t,{face:pat>.36?'smile':'twinkle',look:-side,tilt:-side*.07,small:true});
   paw(c,i,xx-21,y+30,14,-1,.16);
   paw(c,i,xx+33+12*pat,y+12+17*pat,14,1,.81-.8*pat)
  }
 }
 const r=71+14*(1-open),y=279-8*arc(t,.72,1.74)-15*(1-open)+10*arrive*(1-leave);
 H.cat(c,99,180,y,r,t,{lookY:.8,look:-.24,face:t<1.15?'ooh':t<2.15?'twinkle':t<3.49?'smile':'open',tilt:.11*sin(4*t)*(1-leave),small:true});
 const rise=6*sin(3*t)*(1-leave);
 at(c,0,395+rise);
 path(c,'M-6 0Q180 -30 366 0V100Q233 158 -6 100Z',grad(c,-17,97,'#86dcd1','#5087a4','#263f70','#192a55'),'#283850',3);
 path(c,'M-5 22Q175 -3 365 22',null,'#17344b',15);
 path(c,'M-5 19Q175 -6 365 19',null,'#ef7472',10);
 seam(c,'M-5 18Q175 -7 365 18');
 for(let i=0;i<11;i++){
  const x=10+34*i,z=32+(i-5)**2*.45;
  glint(c,x,z,4.2,'#ffeda9');glint(c,x+10,z+5,1.8,'#ffd286');
  if(leave<1){
   at(c,x,z+4+sin(t*6+i)*4,0,1-leave);
   if(i%2)bell(c,0,0,9,.44*sin(t*8+i));else flower(c,0,0,10,t);c.restore()
  }
 }
 c.restore();
 const sy=348+6*open-34*leave+rise;
 H.cord(c,'M-14 380Q90 427 180 '+sy+'Q206 355 233 317',3.4);
 H.glow(c,180,sy,84,'#ffbd63',.52*(1-leave));
 at(c,180,sy,.12*sin(t*4)*(1-leave),.46+.54*open,1);
 H.star(c,0,0,36+9*(1-leave));
 if(open<1){
  c.save();c.globalAlpha*=1-open;
  path(c,'M-38 -11L-13 -16L0 22L13 -18L31 -13M15 36L0 22L-21 33',null,'#ffeebd',3);c.restore()
 }
 c.restore();
 paw(c,99,180-22-25*open,sy+8+12*pat,16*(1-.9*leave),-1,.3);
 paw(c,99,180+21+20*open,sy-1+7*pat,16,1,.18);
 twinkles(c,180,sy,t,1.1,12,110)
}
const scenes=[frost,tea,fly,roll,lens,greet];
function draw(c,id,t,u,H){
 if(id!==scene){clear();scene=id}
 c.save();c.lineJoin=c.lineCap='round';
 scenes[id-7](c,t,H);c.restore()
}
return {draw,clear}
})();
