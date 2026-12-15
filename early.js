/* The red thread, from the eaves to the post office. All poses use the
   director's playhead, so replay, pause and reduced-motion stills agree. */
const Early=(()=>{
'use strict';
const {sin,cos,PI,abs,exp}=Math;
const {circ,box,line,draw:path,grad,glint,heart,weave,paw}=Art;
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(t,a,b){const m=clamp((t-a)/(b-a));return m*m*(3-2*m)}
const pop=(t,a,b)=>sin(PI*clamp((t-a)/(b-a)))**2;
const ring=(t,speed=13)=>t>=0?sin(t*speed)*exp(-3*t):0;
const edge='#61374b',gold='#ffe39c',cream='#fff7d4',indigo='#38416b';
function move(c,x,y,r=0,k=1,v=k){
 c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k,v)
}
function dash(c,p,col,w=1.5,st=3.1){
 c.save();c.setLineDash([st,st*1.4]);path(c,p,null,col,w);c.restore()
}
function texture(c,p,x,y,w,h,amount=.36){
 c.save();c.clip(typeof p==='string'?new Path2D(p):p);weave(c,x,y,w,h,amount);c.restore()
}
function burst(c,x,y,t,d=1,r=65,n=9){
 const p=t/d;if(p<0||p>=1)return;
 for(let j=0;j<n;j++){
  const a=PI*2*j/n+p*.23,q=r*(.14+.92*(1-(1-p)**2))*(.88+.19*sin(j*17));
  glint(c,x+q*sin(a),y+q*cos(a)+p*p*19,(j%3+2)*2.4*sin(PI*p)**1.6,j%2?cream:'#ffce6c')
 }
}
// Cache only rigid props. Rebuild moving seams and fabric surfaces from
// their live control points. Drop the rasters when changing reels.
let scene=0;const props=new Map();
function clear(){
 for(const el of props.values()){el.width=0;el.height=0}
 props.clear();scene=0
}
function stamp(c,key,x,y,w,h,make){
 let el=props.get(key);
 if(!el){
  el=document.createElement('canvas');el.width=w*2;el.height=h*2;
  const a=el.getContext('2d');a.scale(2,2);a.translate(-x,-y);a.lineJoin=a.lineCap='round';
  make(a);props.set(key,el)
 }
 c.drawImage(el,x,y,w,h)
}
function ledge(c,h){
 move(c,0,h);
 stamp(c,'tiles',-4,-27,368,92,tiles);c.restore()
}
function tiles(c){
 path(c,'M-3 -15Q200 -25 363 -15V30H-3Z',grad(c,-16,32,'#ffc976','#ed9361','#993c47'),edge,2.2);
 for(let i=0;i<11;i++){
  move(c,i*37-5,14+sin(i)*1.6);
  box(c,-20,-2,40,45,11,grad(c,-2,35,'#ffad6b','#d7564e','#9b3743'),edge,2);
  path(c,'M-14 8Q-15 3 -9 3H6',null,'#ffea999e',2.6);
  c.restore()
 }
 path(c,'M-3 8Q175 4 363 10',null,'#743444',6);
 path(c,'M-3 6Q175 2 363 8',null,'#ffe0a3',3.2);
 dash(c,'M-2 -9Q172 -17 362 -8','#ae5145',1.6)
}
function drop(c,x,y,r,s=1){
 move(c,x,y,0,r/10,s*r/10);
 const p='M0 -15C-3 -10 -10 -2 -10 3A10 10 0 0 0 10 3C10 -2 3 -10 0 -15Z';
 path(c,p,grad(c,-12,13,'#f6fffd','#68ddf5','#3289cc'),'#436196',1.5);
 path(c,'M-5 -1Q-9 5 -4 7',null,'#fffffb',2.3);circ(c,3,9,1.5,'#94ffff');c.restore()
}
// First night. A round sail of linen turns edge-on as a gust catches it.
function roofs(c,t,H){
 const lift=ease(t,.8,2.47),flip=ease(t,2.8,3.8),
       pull=pop(t,.22,1.52),peek=pop(t,3.68,4.66),bounce=ring(t-2.43),
       x=174+15*sin(t*1.4)+10*lift,y=345-134*lift-9*bounce+6*sin(t*2.55);
 const jump=pop(t,4.1,4.79),hide=ease(t,4.1,4.82),y1=355+8*pull,
       x2=270-48*hide,y2=366+7*hide-37*jump+6*ring(t-4.79),arm=.78*pull;
 H.cord(c,`M-7 385 C58 466 124 409 ${115-7*arm} ${y1+37-18*arm} Q${153+14*pull} ${381-44*pull} ${x} ${y} L367 ${137+58*(1-lift)}`,3.9);
 H.glow(c,x,y,128,'#ffeb96',.71-.43*flip);
 move(c,x,y,-.07+.095*sin(t*2),Math.max(.024,abs(cos(flip*PI))),1);
 if(flip<.5){
  circ(c,0,0,63,grad(c,-64,65,'#fffdf1','#fff5ae','#ffc77e'),'#ca7c4e',2.6);
  circ(c,0,0,61,null,'#fffade',3.1);
  for(const [a,b,r] of [[-32,-24,12],[-10,-41,6],[25,7,9],[20,28,5],[-21,37,5]]){
   circ(c,a,b+2,r,'#fff8c9');circ(c,a,b,r,'#edd496')
  }
  c.save();c.setLineDash([3,5]);circ(c,0,0,55,null,'#d78e58',1.35);c.restore();
  path(c,'M-36 9Q-30 18 -23 10M-11 10Q-4 19 3 11M-21 20Q-18 24 -14 20',null,'#b1654e',3.2)
 }else{
  const b=6*sin(t*4),s=new Path2D(`M-80 -59 Q-7 -48 79 -60 Q72 -22 ${86+b} 47 C22 68 ${-16-b} 43 ${-89+b} 65 Q-73 11 -80 -59Z`);
  path(c,s,grad(c,-60,63,'#d7eeff','#fffce4','#fffbe4','#acd6ee'),'#586995',2.6);
  texture(c,s,-96,-66,196,138);
  dash(c,new Path2D(`M-73 -51Q1 -42 72 -52 Q67 -23 ${78+b} 41 C28 59 ${-20-b} 35 ${-79+b} 56 Q-66 9 -73 -51Z`),'#6fa4c8',1.8);
  path(c,'M-69 -52L-61 -45L-71 28Z M69 -54L60 -43L66 2Z','#5092ce3a');
  for(let side of [-1,1]){
   move(c,side*30,-3,0,side,1);
   path(c,'M-21 5Q3 -28 14 -24Q23 -25 17 16Q9 8 -21 5Z','#89adc998','#8baac4',1.7);
   path(c,'M-7 1Q6 -15 10 -14Q15 -13 12 4Z','#fff4e1ac');
   move(c,35,-53,.06,1.25);box(c,-4,-14,8,27,2,'#ffc96b','#8f5042',1.7);circ(c,0,0,3.2,'#f58758','#995042',1.2);c.restore();
   c.restore()
  }
  for(const [offset,a,b]of [[3.8,-81,63],[4.6,74,48],[5.32,-76,57]]){
   let m=clamp((t-offset)/.76);if(m>0&&m<1)drop(c,a,b+8+m*m*85,6*sin(m*PI)**.5,1.15)
  }
 }
 c.restore();
 burst(c,x,y,t-2.13,1.1,88);burst(c,x,y,t-3.57,1.2,102);
 ledge(c,416);
 for(const [xc,rx]of [[92,71],[x2,54]])circ(c,xc,414,rx,'#632c484d',null,0,10);
 move(c,235,404,-.05);
 const rag='M-67 -9Q-21 -19 53 -8L68 24Q24 16 -52 26Z';
 path(c,rag,grad(c,-14,24,'#71bcf6','#406fa9'),indigo,1.65);
 dash(c,'M-60 -5Q-21 -14 49 -4L60 18Q20 12 -49 21','#ffe2a4');
 heart(c,-19,-1,10,'#ff7581','#892c45');c.restore();
 H.cat(c,0,x2,y2,54,t,{face:jump>.4?'ooh':hide>.7?'sly':'',angle:-.21+.24*hide+.1*peek,look:-1,pawL:.36+.45*peek,lookY:1-2*hide});
 H.cat(c,6,91-8*pull,y1,65,t,{face:pull>.3?'squint':flip>.42&&flip<.96?'ooh':flip>.96?'smile':'',lookY:-lift,look:1,angle:-.13*pull+.13*lift,pawR:arm+.22*lift,pawL:.4*lift});
 const knotX=x2-21, knotY=y2+29-8*peek;
 if(hide<1){
  c.save();c.globalAlpha*=1-hide;
  H.cord(c,`M216 403 C235 422 259 411 ${knotX} ${knotY}`,2.5);
  paw(c,0,knotX,knotY,10,-1,.16);c.restore()
 }
 burst(c,242,396,t-4,.9,48);
}

// Five passengers and a stowaway sock. The hem of the sheet rolls upwards
// at the same point where a tiny nose comes up through the harbour mist.
function laundry(c,t,H){
 const lift=ease(t,.08,.86),swish=ring(t-.66,10),mist=ease(t,4.68,5.95);
 const sniff=pop(t,3.85,4.56)+.55*pop(t,4.64,5.29),rise=44*lift+10*swish;
 const ht=x=>312-rise+(.33+lift*.16)*x-26*(x/340)**3+sin(t*3.2-x*.023)*4;
 const fold=12*sniff;
 // Captain hangs from the washing line, hoisting the blanket with one paw.
 H.cord(c,'M-6 145Q129 62 366 169',3.7);
 for(let j=0;j<3;j++){
  let x=160+74*j,y=113+10*j+4*j*j;
  move(c,x,y,.15*sin(t*2.7+j));
  line(c,0,0,0,29+j%2*17,gold,1.7);H.star(c,0,30+j%2*17,j===1?16:11);
  c.restore()
 }
 move(c,0,6*sin(t*2.3)-8*lift);
 path(c,'M-8 227Q20 224 112 232Q52 292 -8 284Z',grad(c,234,272,'#8edcca','#3a8296'),indigo,2);
 dash(c,'M-7 276Q58 278 104 235',cream,1.8);c.restore();
 H.cat(c,12,66,201-5*lift,53,t,{small:true,pawR:.87*lift,look:1,lookY:.4,face:t>.86&&t<3.35?'smile':t>3.9?'ooh':'',angle:.1*lift-.23*sniff});
 H.cord(c,`M98 211 Q118 240 54 ${ht(54)+9} L-12 ${ht(0)-2}`,3.4);
 paw(c,12,98,212+8*(1-lift),12,1,.21);paw(c,12,47,235-4*lift,11,-1,.1);
 const cloth=new Path2D(),hem=new Path2D();
 for(let i=-2;i<=38;i++){
  let x=i*10,y=ht(x)-fold*exp(-(((x-195)/37)**2));
  cloth[i===-2?'moveTo':'lineTo'](x,y);hem[i===-2?'moveTo':'lineTo'](x,y+9);
 }
 cloth.lineTo(373,648);cloth.lineTo(-10,648);cloth.closePath();
 c.save();c.globalAlpha*=1-.82*mist;
 path(c,cloth,grad(c,273,585,'#fff9df','#b2dff2','#78b7e1','#23355e'),indigo,2.4);
 dash(c,hem,'#5788bb',1.8);
 texture(c,cloth,-4,249,372,335,.3);
 c.save();c.clip(cloth);
 for(let j=0;j<5;j++){
  let x=54+j*74;
  move(c,x,ht(x)+13,.43);
  path(c,'M-7 0Q-5 61 -29 221L10 208L6 4Z',grad(c,0,151,'#7395d400','#517ec969'));
  path(c,'M9 0L24 173H4Z','#fffce81f');c.restore()
 }
 c.restore();c.restore();
 for(let j=0;j<5;j++){
  const a=.65+.36*j,d=t-(a+1.23),end=297-j*60,m=ease(t,a,a+1.23);
  if(!m)continue;
  const x=-55+(end+55)*m+13*ring(d,10);
  const hop=d<0?0:Math.max(0,sin(d*9.5))*exp(-2*d),r=31+j%2*2;
  const y=ht(x)-r-27*hop-13*sniff*(j===2);
  circ(c,x,ht(x)-1,r,'#56457259',null,0,6);
  H.cat(c,7+j,x,y,r,t,{angle:(m-1)*3+.25-.11*j-.38*hop,face:d<0?'smile':hop>.17?'squint':sniff>.2?'wide':'',look:(2-j)*.4,lookY:sniff});
  burst(c,x,y,t-(a+1.17),.51,39,4)
 }
 const sd=ease(t,2.85,3.68);
 if(sd>0){
  move(c,6+205*sd,178+145*sd*sd-48*sin(sd*PI)+12*ring(t-3.66),6.8*sd-.1+.24*sin(t*4),.77);
  const p='M-14 -31H13V6C14 32 -37 30 -34 8Q-33 -4 -14 -5Z';
  path(c,p,grad(c,-31,21,'#ef937f','#e7566c'),edge,2.6);
  path(c,'M-25 -3Q-33 3 -25 23Q-46 11 -25 -3Z',cream,edge,1.5);
  box(c,-18,-37,35,13,5,cream,edge,2);line(c,-13,-15,12,-15,cream,4);
  dash(c,'M-9 -10Q-8 3 -19 4',cream,1.4);c.restore()
 }
 const fog=ease(t,4,5.15);
 if(mist){
  c.save();c.globalAlpha*=mist;
  for(let j=0;j<4;j++)H.cloud(c,-10+j*93+14*sin(t+j),375+j*24-22*mist,145);
  c.restore()
 }
 if(fog){
  c.save();c.globalAlpha*=fog*.92;
  for(let j=0;j<5;j++)H.cloud(c,(j%2?145:265)+(1-mist)*(j%2?-253:210)+16*sin(j+t),409+40*j,197);
  c.restore()
 }
 const up=ease(t,3.68,4.39);
 if(up){
  const x=197+sin(t*4)*3,y=448-32*up-6*sniff;
  H.glow(c,x,y,83,'#fff6b8',pop(t,3.94,5.85)*.91);
  H.glow(c,x-18,y+11,58,'#fff9e7',.4+.5*sniff);
  move(c,x,y,.09*sin(t*6),up);
  for(let d of [-1,1]){
   circ(c,13*d,9,17,'#fff9da',null,0,11);
   for(let j=0;j<3;j++)line(c,d*20,8+j*3,d*(35+j*5),3+j*7,'#704359b5',1.8)
  }
  path(c,'M-10 -2C-11 -9 10 -10 10 -2Q8 6 0 7Q-8 6 -10 -2',grad(c,-6,7,'#fe9698','#c84765'),edge,1.8);
  circ(c,-4,-3,2,'#fff4ca');c.restore();
  burst(c,x,y,t-4,.67,54,7)
 }
}
// A cloud bank crosses the lens, travelling in two layers at different
// speeds. The new set slides in behind it, in the direction of camera travel.
function vapour(c,t,at,d,H,warm=false){
 const m=(t-at)/d;
 if(m<=0||m>=1)return;
 const x=180+620*(1-2*m);
 for(let i=0;i<4;i++)H.cloud(c,x+cos(i*4)*34,183+i*128,315);
 if(warm)H.glow(c,x,325,239,'#ff9658',.83);
 for(let i=0;i<3;i++)H.cloud(c,x+(m-.47)*235+cos(i*4.5)*64,330+i*108,239)
}
function saucer(c,x,y,k){
 move(c,x,y,0,k);
 circ(c,0,13,86,'#4c2f525e',null,0,23);
 path(c,'M-86 -1 Q-78 35 0 32Q75 34 86 -1Z',grad(c,-2,30,'#fff3b7','#ff9361','#bc584d'),edge,2.5);
 circ(c,0,0,86,grad(c,-20,20,'#ffb067','#fff7be'),edge,2.5,22);
 circ(c,0,0,75,grad(c,-16,16,'#3d6299','#559fdd','#8be7e0'),'#a95140',2.2,16);
 path(c,'M-65 1Q-51 -8 -29 -8M35 8Q49 7 58 3',null,'#eef4dc',2.8);
 c.restore()
}
function pots(c,x,y,r){
 move(c,x,y,0,r/48);
 stamp(c,'pot',-50,-47,100,98,pot);c.restore()
}
function pot(c){
 circ(c,0,38,43,'#54283f4f',null,0,9);
 const p='M-42 -23L-34 30Q-34 44 0 44Q33 44 34 29L42 -23Z';
 path(c,p,grad(c,-14,44,'#a64249','#fb9860','#c15650'),edge,2.4);
 texture(c,p,-44,-22,88,67);
 path(c,'M-23 -4L-20 25',null,'#ffdd9980',5);
 dash(c,'M-31 28Q2 38 31 28',cream,2);
 box(c,-46,-36,92,30,7,grad(c,-34,-8,'#ffdf8a','#ff9656','#ec634d'),edge,2.2);
 circ(c,0,-31,46,'#ffc36b',edge,2.4,10);circ(c,0,-31,39,'#793e49',null,0,6);
 heart(c,3,11,10,'#ffdf76','#983943')
}
function lamp(c,t,H){
 if(t<5.64){
  const sweep=ease(t,.15,1.75)-ease(t,3.28,5.2),pan=ease(t,4.72,6.3);
  move(c,-150*pan,0);
  const lightX=60,lightY=190;
  const lighthouse='M-22 22L-43 234H43L22 22Z';
  move(c,lightX,lightY);
  path(c,lighthouse,grad(c,20,219,'#fff4ca','#f4b586'),edge,2.4);
  c.save();c.clip(new Path2D(lighthouse));
  for(let i=0;i<3;i++)line(c,-53,88+62*i,50,39+62*i,'#e36555',25);
  path(c,'M3 26L18 210H49V19Z','#71294e2b');
  weave(c,-47,20,100,216,.38);c.restore();
  box(c,-8,74,16,27,8,'#3f4569',edge,2);line(c,-2,81,-2,92,'#ffda72',2.5);
  box(c,-23,-25,46,51,4,'#ffbd4f',indigo,2.6);
  for(let x=-17;x<=17;x+=17)line(c,x,-24,x,22,'#89463e',2.4);
  path(c,'M-31 -21Q-25 -40 0 -43Q27 -39 31 -21Z',grad(c,-45,-20,'#ffbe74','#c73453'),edge,2.6);
  box(c,-33,19,66,11,4,'#bf3f55',edge,2.2);
  line(c,0,-43,0,-51,edge,3);circ(c,0,-52,5,gold,edge,2);c.restore();
  const boatX=245+9*sin(t*.86),boatY=308+5*sin(t*2.6);
  path(c,'M-10 315Q44 310 112 319T245 313T510 304V645H-10Z',grad(c,300,460,'#4697b6','#22518c','#193567'));
  for(let j=0;j<35;j++){
   const x=(j*91)%412+19*sin(t*.94+j*7),y=322+((j*43)%129);
   line(c,x,y,x+7+j%4*7,y,j%5?'#75cde4ad':'#ffe098cf',1.9)
  }
  move(c,boatX,boatY,.06*sin(t*1.7),.93);
  line(c,8,3,8,-148,indigo,6);
  path(c,'M14 -141Q91 -79 81 -21Q51 -35 15 -23Z',grad(c,-155,-14,'#fff8df','#ffc483'),edge,2.4);
  dash(c,'M20 -127Q80 -71 75 -29Q50 -42 21 -30Z','#bd7548',1.5);
  path(c,'M6 -146Q-18 -159 -41 -138Q-19 -140 6 -119Z','#f86964',edge,2);
  H.basket(c,-12,-50,108);
  const twitch=ring(t-2.75,9)+.32*sin(t*4);
  const tail=new Path2D(`M-48 -43Q-80 -48 -76 -77C-74 -108 ${-45+twitch*16} -80 ${-56+twitch*23} ${-102-twitch*8}`);
  path(c,tail,null,'#1a4e59',20);path(c,tail,null,'#6bcfb5',15);dash(c,tail,'#399389',14,8);
  circ(c,0,21,96,'#16306859',null,0,10);
  path(c,'M-103 -27Q-8 -15 103 -31Q81 21 49 24H-57Q-87 19 -103 -27Z',grad(c,-27,24,'#f9a150','#ae3e4c'),edge,2.6);
  path(c,'M-101 -24Q1 -12 100 -28',null,'#ffeda4',6);
  for(let j=-1;j<2;j++){circ(c,j*46,0,10,gold,edge,2);circ(c,j*46,0,6,'#34436a');circ(c,j*46-2,-2,2,cream)}
  c.restore();
  for(let j=0;j<4;j++){
   const q=boatY+22+j*5;
   line(c,boatX-63+sin(t*3+j)*16,q,boatX+49-j*7,q,j%2?'#a4fff19e':'#f3eeab60',1.7)
  }
  c.save();c.globalAlpha*=(1-.89*sweep)*.59;c.fillStyle='#152349';c.fillRect(-2,0,610,645);c.restore();
  move(c,lightX,lightY,-.43+.88*sweep);
  const b=c.createLinearGradient(0,0,320,0);b.addColorStop(0,'#fff6aee3');b.addColorStop(.7,'#fffaae55');b.addColorStop(1,'#fff5aa00');
  path(c,'M0 -6L335 -97V99L0 6Z',b);c.restore();
  H.glow(c,lightX,lightY,83,'#fff384',.99);glint(c,lightX,lightY,23+6*sweep,'#fff9cf');
  burst(c,boatX-62,boatY-86,t-2.85,1.3,57);
  ledge(c,438);
  circ(c,98,438,68,'#98283851',null,0,12);
  H.cat(c,18,97,380-7*pop(t,2.9,3.8),63,t,{face:t<1.4?'gentle':t<2.96?'ooh':'smile',angle:.15,look:1,lookY:-.9,pawR:sweep*(.52+sin(t*7)*.38)});
  c.restore()
 }else{
  move(c,123*(1-ease(t,5.12,7.2)),0);ledge(c,387);
  pots(c,171,320,54);pots(c,65,334,48);pots(c,305,343,38);
  const n=ease(t,6.17,7.24);
  H.cat(c,18,265,339-83*n,47,t,{face:t>7.85?'twinkle':'',angle:-.22,look:-1,lookY:.95,pawL:.8*n});
  pots(c,261,336,53);
  move(c,181,403);
  saucer(c,0,0,.97);
  const shine=ease(t,7.12,7.91),up=ease(t,7.57,8.85);
  H.glow(c,0,-41*up,101,'#fff491',shine*.87);
  H.star(c,0,-41*up+4*sin(t*3),2+shine*28,.12*sin(t*3));
  burst(c,0,-34,t-7.79,1.36,79);c.restore();c.restore()
 }
 vapour(c,t,4.57,2.16,H)
}
function note(c,x,y,r,angle=0,col=gold,s=edge){
 move(c,x,y,angle,r/14);
 path(c,'M-3 2Q-4 -7 -3 -13L12 -16V4C13 11 1 14 1 8Q0 4 8 3V-8L1 -6V6C1 14 -13 15 -13 9Q-13 4 -3 2Z',col,s,1.55);
 path(c,'M-9 7L-6 5M0 -11L7 -13',null,'#fff8d2',1.6);
 c.restore()
}
function song(c,x,y,age,side=1,d=1.1,col=gold){
 if(age<0||age>=d)return;
 const q=age/d;
 c.save();c.globalAlpha*=1-ease(q,.6,1);
 note(c,x+side*(sin(q*PI)*15+q*36),y-q*87,16*sin(PI*q)**.7,.24*side*sin(PI*q*2+.3),col);
 c.restore()
}
function keys(c,x,y,r,k,m=6){
 move(c,x,y,0,r);
 box(c,-17*m,-15,34*m,64,10,grad(c,-14,42,'#ffbe74','#b54348'),edge,2.7);
 for(let j=0;j<m;j++){
  move(c,(j-(m-1)/2)*32,0);
  box(c,-16,-8,32,48,4,'#d89e68',edge,1.8);
  box(c,-16,-10+k[j]*8,32,43,4,grad(c,-10,40,'#ffdfa7',k[j]>.23?'#ffe565':'#fffee4'),edge,2);
  if(k[j])glint(c,0,25,9*k[j],'#ff9963');
  c.restore()
 }
 for(let j=1;j<m;j++)if(j%5!==3){
  box(c,32*(j-m/2)-7,-12,14,29,4,'#282543',edge,1.75);
  box(c,32*(j-m/2)-6,-12,12,22,3,grad(c,-12,11,'#65609a','#3d416d'));
  line(c,32*(j-m/2)-3,5,32*(j-m/2)+3,5,'#837cb2',1.6)
 }
 c.restore()
}
function garden(c,t,H){
 // The upper leaf is a taut strip of velvet, bouncing at each release.
 const hit=[.94,1.56,2.18];
 const rebound=hit.reduce((p,a)=>p+ring(t-a+.56,16),0),bend=5*rebound+4*sin(t*3.6);
 move(c,0,bend*.5,bend*.0025);
 path(c,'M-27 87C27 98 41 220 220 171Q289 152 321 182Q308 149 259 144C124 127 124 80 -3 85Z',grad(c,109,183,'#ceec78','#6aca91','#269c83'),'#195967',2.5);
 path(c,'M-3 94C62 105 124 186 198 165Q282 137 315 179',null,'#478a62',3);
 dash(c,'M9 94Q89 91 145 129Q170 142 226 148M67 148Q120 191 211 165','#edffa3',1.9);
 for(let j=0;j<5;j++){
  move(c,51+j*31,117+14*j-2*j*j,.36);
  path(c,'M5 12Q5 -2 27 -12',null,'#478a6266',2.6);
  c.restore()
 }
 c.restore();
 for(let i=0;i<3;i++){
  const x=119+i*63,age=t-hit[i],jump=ring(age,17),y=260-i*9+16*jump;
  const a=clamp((age+.54)/.54),top=[183,184,174][i]+bend*(x*.0025+.5);
  const angle=.42*jump+(i-1)*.18+.061*sin(t*3+i);
  const stalk=new Path2D(`M${x} ${y} Q${x-90*angle} ${y+66} ${x-2} 406`);
  path(c,stalk,null,'#1f5966',6);path(c,stalk,null,'#67c695',3);
  move(c,x,y,angle);
  path(c,'M4 54Q-31 52 -23 30Q-6 25 4 54ZM3 64Q7 34 36 37Q32 62 3 64Z',grad(c,26,60,'#d4f376','#43be89'),'#217669',1.8);
  move(c,0,-17,.32*jump);
  line(c,0,7,0,44,edge,3);
  circ(c,0,44,7,'#ffcd56',edge,1.8);
  const flower='M-28 35C-13 29 -29 2 -6 0Q-3 -2 1 -2C28 -1 16 25 28 35Q20 43 10 36Q0 48 -10 36Q-20 43 -28 35Z';
  path(c,flower,grad(c,0,39,'#9ce9fc','#7794fb','#755ac6'),'#513b83',2.2);
  texture(c,flower,-29,-4,59,50,.41);
  path(c,'M-13 11Q-12 4 -7 6M-9 28Q-6 16 -6 15M10 28Q8 20 7 17',null,'#d7fbffaa',2.6);
  dash(c,'M-19 31Q-14 34 -10 31Q0 40 10 31Q17 34 21 30',cream,1.4,2.3);
  c.restore();c.restore();
  if(age<0)drop(c,x,top+(y-16-top)*a*a,9+.6*cos(age*16),1+.26*pop(age,-.64,-.38));
  burst(c,x,y-7,age,.69,37,7);song(c,x+5,y-12,age,1,.88,['#ffe775','#ff968a','#ffd087'][i])
 }
 for(let j=0;j<10;j++){
  move(c,103+j*20,392+sin(j)*6,(j%2?1:-1)*.63+.09*sin(t*4+j));
  path(c,'M0 3 C-28 -12 -15 -51 0 -52C26 -39 21 -16 0 3',grad(c,-53,0,j%2?'#7fdf9d':'#bce778','#2d8476'),'#1e5a6d',1.9);
  line(c,0,-2,0,-35,'#1657779b',1.8);c.restore()
 }
 const bell=pop(t,3.88,4.45);
 const stretch=pop(t,2.28,3.54)*.48+.145*sin(t*8);
 const x=312+3*sin(t*5),y=184+bend*1.28+stretch*18;
 if(t<4.05)drop(c,x,y,(9+3*ease(t,1.96,3.28))*(1-ease(t,3.7,4.05)),1+stretch);
 if(t>3.7){
  const fall=ease(t,3.7,4.1);
  note(c,x-38*fall,y+187*fall,18*pop(t,3.7,4.25),-fall*.5,'#ffe167')
 }
 ledge(c,427);
 H.cat(c,27,59,357-15*bell,54,t,{look:1,lookY:-1+1.8*ease(t,3.41,4.26),angle:.1+.17*bell,face:t>4.2?'smile':'twinkle',pawR:bell*.8});
 keys(c,240,382,1,[0,0,0,0,bell,0]);
 saucer(c,75,413,.69);
 H.cord(c,'M-8 438Q31 418 74 417Q126 414 155 450',3.4);
 for(let i of [-1,1])H.star(c,74+21*i,406+i*4*sin(t*2),11+i*2*cos(t*3),.17*i);
 burst(c,286,387,t-4,.91,55);song(c,274,383,t-4.04,-1,1.2,'#ffbc75')
}
function score(c){
 const p='M-57 -31Q-23 -23 1 -30Q36 -37 57 -24Q51 0 60 29Q37 23 3 30Q-19 38 -53 27Q-59 7 -57 -31Z';
 path(c,p,grad(c,-31,29,'#fff1b7','#fffadf','#ffda97'),edge,2.15);
 texture(c,p,-59,-40,120,80,.31);
 for(let j=0;j<4;j++){
  move(c,0,j*5-8);
  path(c,'M-46 -1Q-25 4 0 0Q28 -5 48 -2',null,'#b76c58',1.1);
  c.restore()
 }
 for(let j=0;j<5;j++){
  let x=20*j-40;
  note(c,x,-1-2*sin(j*2),10,.05*sin(j),indigo,indigo);
  if(j%2===0){
   for(let d=0;d<5;d++)circ(c,x+4*sin(d*PI*.4),17+4*cos(d*PI*.4),3,'#fa775d');
   circ(c,x,17,2.4,gold)
  }else Art.star(c,x,19,6,gold,'#b55741')
 }
 dash(c,'M-51 -24Q-20 -17 0 -23T48 -21','#d28a54',1.3)
}
function mill(c,t,H){
 const singing=[.5,2.3,2.6,4.1,4.4,4.7],tap=singing.map(a=>pop(t,a-.13,a+.23));
 const most=Math.max(...tap);
 // The axle slows down slightly at the leftmost position to show the paper.
 const a=(t-.5)*PI/ .9,rot=a-.54*sin(a),wing=93;
 ledge(c,433);
 stamp(c,'mill',143,117,164,324,c=>{
 const body='M171 208L151 420Q221 439 297 420L279 208Z';
 path(c,body,grad(c,212,433,'#c06853','#ffcd80','#f49360'),edge,2.7);
 texture(c,body,145,205,166,232);
 for(let i=0;i<6;i++)line(c,198+i%3*29,277+i*26,207+i%3*29,277+i*26,'#a1554469',4);
 path(c,'M275 223L291 414Q267 420 251 416L262 213Z','#b349474a');
 path(c,'M158 221Q159 156 225 129Q284 154 294 221Z',grad(c,130,231,'#ffae5b','#f8685e','#a52b50'),edge,2.9);
 dash(c,'M165 214Q179 160 225 136Q271 161 286 214',gold);
 });
 move(c,224,217,rot);
 stamp(c,'blades',-112,-112,224,224,c=>{
 for(let j=0;j<4;j++){
  c.rotate(PI*.5);line(c,0,0,0,97,edge,11);line(c,0,0,0,97,'#bc6643',7);
  const blade='M-6 24Q-1 20 16 23L29 97Q18 106 -8 104Z';
  path(c,blade,grad(c,26,106,'#ffdc81','#fffbea','#f8b566'),edge,2.4);
  texture(c,blade,-9,24,40,83,.38);
  dash(c,'M-1 30H11L22 93L-2 97Z','#be6a46',1.6);
  for(let n=0;n<3;n++)line(c,-4,42+n*17,16+n*3,42+n*17,'#c67b4e',2.6)
 }
 });c.restore();
 box(c,182,314,84,90,32,'#ffcf71',edge,2.5);
 H.glow(c,224,360,94,'#ffae4b',.76);
 H.cat(c,37,224,363-most*6,41,t,{face:most>.13?'music':'',angle:.11*sin(t*4),look:-.84,pawL:most*.86,pawR:most*.7});
 box(c,170,391,108,20,8,grad(c,390,412,'#ffe38d','#d67447'),edge,2.2);
 H.star(c,224,401,11);
 move(c,224,217);
 circ(c,0,0,22,'#fbbe4f',edge,2.8);
 move(c,0,0,rot);H.star(c,0,0,15);c.restore();c.restore();
 const x=224-wing*cos(rot),y=217-wing*sin(rot),size=.94-.51*(1-cos(rot))*.5;
 move(c,x,y,-.07+.24*sin(rot),size,Math.max(.08,size*(.59+.41*cos(rot))));
 stamp(c,'score',-65,-39,130,78,score);c.restore();
 H.cat(c,28,81,351-4*most,56,t,{small:true,face:t>5?'smile':'',look:1,lookY:-.4,angle:.12*sin(t*4)});
 const right=tap[1]+tap[3]+tap[5],left=tap[0]+tap[2]+tap[4];
 keys(c,82,401,.94,[0,left,right,0],4);
 paw(c,28,66,384+23*left,13,-1,.2);
 paw(c,28,97,385+23*right,13,1,.2);
 for(let i=0;i<singing.length;i++){
  let age=t-singing[i];
  song(c,255,352,age,1,.92,i%2?'#ff9f85':gold);
  if(age>0&&age<.7)song(c,i%2?109:49,368,age,i%2?1:-1,.79,'#ffefa8')
 }
}
function bag(c,x,y,r,k,H){
 move(c,x,y,r,k);
 stamp(c,'parcel',-74,-66,148,121,c=>{
 const p='M-62 -43Q-2 -50 56 -43L64 40Q0 50 -60 44Z';
 path(c,p,grad(c,-46,46,'#ffce82','#ffe4a5','#e28647'),edge,2.8);
 texture(c,p,-65,-49,131,98);
 path(c,'M-54 -33L-55 38L-33 38Q-44 23 -42 -37Z M46 -36L51 35L58 39L50 -31Z','#b7624947');
 path(c,'M-64 -48Q3 -61 60 -49L64 -29Q7 -36 -67 -26Z',grad(c,-57,-26,'#ffe29d','#ffc570'),edge,2.4);
 dash(c,'M-58 -41Q-11 -49 54 -43M-52 33Q-10 39 56 33','#b76249',1.6);
 H.cord(c,'M-2 -51Q-2 0 1 44M-61 5Q0 1 60 -3',4);
 Art.bow(c,1,-44,21,.15);
 move(c,4,2,-.14);
 box(c,-28,-19,56,40,7,cream,'#b26947',1.9);
 heart(c,0,1,14,'#ff6469','#9b3850');c.restore();
 });c.restore()
}
function bell(c,t){
 const d=t-7.22,swing=ring(d,12)*.7;
 const post='M265 429L284 180H309L325 429Z';
 path(c,post,grad(c,190,420,'#ffd780','#c76748','#924258'),edge,2.5);
 texture(c,post,263,176,71,243);
 for(let j=0;j<3;j++){
  move(c,275,j*55+235);
  path(c,'M3 -12L36 7L37 28L1 10Z','#ffdb9a');
  c.restore()
 }
 path(c,'M254 179H332L296 135Z','#d85446',edge,2.6);
 circ(c,296,136,8,gold,edge,2);
 box(c,177,172,150,22,9,grad(c,171,198,'#ffe98a','#ea774a'),edge,2.5);
 dash(c,'M194 184H316','#ba5340');
 move(c,212,190,-swing);
 line(c,0,0,0,31,edge,7);
 circ(c,0,27,10,gold,edge,2.5);
 const shape='M-42 95C-27 78 -43 30 0 30C43 30 27 78 42 95Q5 104 -42 95Z';
 path(c,shape,grad(c,32,88,'#fff4a3','#ffb44b','#e9833a'),'#924141',2.8);
 texture(c,shape,-43,30,86,69,.34);
 path(c,'M-21 56Q-17 44 -8 44M-22 62V74',null,cream,4.8);
 dash(c,'M-32 87Q0 93 32 87',cream,2.2);
 circ(c,0,97,44,'#ffcf5d',edge,2.6,12);
 circ(c,0,99,36,'#924a41',null,0,7);
 circ(c,19*ring(d,17),104,11,grad(c,96,114,'#ffed9f','#fd9956'),edge,2.3);
 Art.bow(c,0,30,24,.01);c.restore();
 Art.envelope(c,295,347,34,.09)
}
function parcels(c,t,H){
 if(t<=4.3){
  const slope='M-8 231 Q126 298 178 353 Q223 397 375 400V643H-8Z';
  path(c,slope,grad(c,236,579,'#c4e884','#6fbb81','#216f72','#182a4f'),'#204360',2.6);
  texture(c,slope,0,232,360,298,.28);
  path(c,'M-6 284Q126 340 168 393Q243 445 365 432V493Q212 507 131 437Q38 356 -6 363Z',grad(c,319,492,'#3576b9','#5dd7d3','#4578ac'),'#423963',2.3);
  path(c,'M-6 291Q126 347 165 399Q243 453 365 440',null,'#ffeaaf',2.7);
  dash(c,'M-7 337Q92 374 145 430Q214 478 375 470','#e2fff677',2.3,7.2);
  for(let j=0;j<17;j++){
   const x=(37*j+t*14)%370-7;
   const y=303+x*.83-x*x*.001+.2*sin(t*3+j);
   line(c,x,y,x+11,y+1.5,'#fffaca6c',2.1)
  }
  // A boat folded out of the score follows the parcels downstream.
  const fx=t*.25,bx=-55+271*fx,by=307+.95*bx-.0015*bx*bx+5*sin(t*5.2);
  move(c,bx,by,.31+.11*sin(t*4),.73);
  path(c,'M-50 -9L-24 -1L-5 -43L19 -1L50 -10L26 19L-29 18Z',grad(c,-40,21,'#fff4bc','#fff0c8','#feb55f'),edge,2.6);
  path(c,'M-24 -1L-4 -43L2 0Z','#ee8f55',edge,1.8);path(c,'M-47 -8Q-2 4 48 -10',null,edge,2);
  note(c,-5,9,8,0,'#875063');c.restore();
  const sx=bx+43,sy=by+28*sin(t*5.2)+20;
  H.glow(c,sx,sy,39,'#ffef89',.9);H.star(c,sx,sy,13,t*.4);
  const x=92+206*ease(t,.15,4.16),
    ground=x<178?234+.665*x:353+47*(1-((x-375)/197)**2),
    y=ground-41-5*sin(t*4.9);
  circ(c,x,ground+4,76,'#1e4c5b62',null,0,10);
  move(c,x,y,.1*sin(t*3.4)+.13+.17*(1-fx));
  H.cat(c,45,-4,-57,52,t,{face:t<.85?'twinkle':t<2?'smile':'ooh',look:1,pawR:.7+.36*sin(t*6)});
  H.basket(c,0,0,170);
  for(let j=0;j<2;j++){
   move(c,-54+34*j,-19-4*j,.14-.25*j);
   circ(c,0,2,21,grad(c,-12,14,'#ffe7a1','#f1913f','#ac483c'),edge,1.9,13);
   for(let k=-1;k<=1;k++)line(c,-3+k*8,-5,1+k*8,3,'#ffe9a7',3.4);c.restore()
  }
  bag(c,44,-4,-.18,.49,H);paw(c,45,-3,-19,13,-1,.22);
  c.restore()
 }else{
  const reveal=ease(t,4.32,5.46),fly=ease(t,4.97,7.21),settle=ease(t,7.24,8.85);
  move(c,0,98*(1-reveal));
  bell(c,t);
  H.cat(c,45,61,372+113*(1-ease(t,6.69,7.54)),55,t,{angle:-.16+.24*settle,look:1,lookY:-.8,pawR:.5+.37*sin(t*5),face:t<7.23?'ooh':'smile'});
  ledge(c,436);
  c.restore();
  const x=-56+213*fly+28*settle+6*ring(t-7.2,9)-24*pop(t,6.33,7.18),
    y=222+128*fly-58*sin(PI*fly)+30*settle+11*ring(t-7.21,8),
    rot=-.17+.21*sin(t*3)-.22*fly+.35*settle;
  bag(c,x,y,rot,.93,H);
  burst(c,209,291,t-7.2,.91,74);
  song(c,225,252,t-7.18,-1,.99);song(c,238,253,t-7.57,1,1.16,'#ffae98')
 }
 vapour(c,t,3.38,1.83,H,true)
}
const frames=[null,roofs,laundry,lamp,garden,mill,parcels];
function draw(c,id,t,u,H){
 if(id!==scene){clear();scene=id}
 c.save();c.lineCap=c.lineJoin='round';frames[id](c,t,H);c.restore()
}
return {draw,clear}
})();
