/* The red thread, from the eaves to the post office. All poses use the
   director's playhead, so replay, pause and reduced-motion stills agree. */
const Early=(()=>{
'use strict';
const {sin,cos,PI,abs,exp}=Math;
const {circ,box,line,draw:path,grad,glint,heart,weave}=Art;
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
// A foreground lens uses the same painted sky, softening the distant lights.
// The cut, parallax and rack of focus never depend on a previous frame.
function portrait(c,t,H,col='#29326f'){
 c.fillStyle=grad(c,80,600,col+'8f',col+'a7',col+'ee');
 c.fillRect(0,0,360,640);
 H.glow(c,174,310,246,'#ffd494',.53);
 for(let i=0;i<17;i++){
  const x=180+sin(i*2.6)*161+14*cos(t*.57+i),y=119+(i*39)%328+10*sin(t*.77+i);
  const a=.14+.08*sin(i+t*2);
  c.save();c.globalAlpha*=a;
  circ(c,x,y,3+4*(i%4),i%2?'#ffca68':'#fffadb');c.restore()
 }
}
// Hand-drawn squash, suspension and recoil, sampled in seconds.
function arc(t,a,b){const v=clamp((t-a)/(b-a));return 4*v*(1-v)}
function spray(c,x,y,t,d=.72,r=48,n=5){
 const a=t/d;if(a<0||a>=1)return;
 for(let i=0;i<n;i++){
  const v=(i+.5)/n*2-1;
  const h=r*(1.4-.86*abs(v))*(1+.14*sin(i*5.8));
  move(c,x+v*r*1.62*a,y-4*h*a*(.88-a),v*(1.4-3*a));
  drop(c,0,0,(3+i%3*1.7)*(1-a*a),1.17);c.restore()
 }
}
function surprise(c,x,y,t,s=1){
 const u=clamp(t/.55),k=1-(1-u)**3;
 if(!u||u===1)return;
 move(c,x,y,-.4,s);
 for(let i=-1;i<2;i++){
  move(c,0,0,i*.54);
  const a=16+15*k+u*12;
  line(c,0,-a,0,-a-(i?14:22)*sin(PI*k)**.55,gold,5*(1-u));
  c.restore()
 }
 c.restore()
}
function doubleMoon(c,x,y,r,t){
 move(c,x,y,-.07+.095*sin(t*2),r/63);
 circ(c,0,0,63,grad(c,-64,65,'#fffdf1','#fff5ae','#ffc77e'),'#ca7c4e',2.6);
 circ(c,0,0,61,null,'#fffade',3.1);
 for(const [a,b,r] of [[-32,-24,12],[-10,-41,6],[25,7,9],[20,28,5],[-21,37,5]]){
  circ(c,a,b+2,r,'#fff8c9');circ(c,a,b,r,'#edd496')
 }
 c.save();c.setLineDash([3,5]);circ(c,0,0,55,null,'#d78e58',1.35);c.restore();
 path(c,'M-36 9Q-30 18 -23 10M-11 10Q-4 19 3 11M-21 20Q-18 24 -14 20',null,'#b1654e',3.2);
 c.restore()
}
// A single moving camera tracks the double moon and follows the last
// drop back down to the two friends. The horizon travels more slowly.
function camera(c,t,H,x,y,zoom,depth=0,col='#29326f'){
 if(depth>.001){
  c.save();c.globalAlpha*=depth;portrait(c,t,H,col);c.restore()
 }
 move(c,180,300,0,zoom);c.translate(-x,-y)
}
function contact(c,id,x,floor,r,t,H,pose={},rise=0,impact=0){
 const sy=(pose.sy||1)*(1-.16*impact);
 const u=1/(1+.008*rise);
 circ(c,x,floor,r*.95*u,'#5927463d',null,0,8*u);
 circ(c,x,floor,r*.61*u,'#4923464d',null,0,4*u);
 H.cat(c,id,x,floor-.918*r*sy-rise,r,t,{...pose,sy,sx:(pose.sx||1)*(1+.12*impact)})
}
function moonSheet(c,t,H){
 const a=ease(t,5.01,5.4)+.28*ring(t-5.33,13),b=ease(t,5.53,5.88)+.32*ring(t-5.84,14);
 const wind=8*sin(t*4);
 H.glow(c,0,0,122,'#fffea4',.72);
 H.cord(c,'M-245 -87Q0 -34 245 -84',3.3);
 const s=new Path2D(`M-80 -59 Q-7 -48 79 -60 Q72 -22 ${86+wind} 47 C22 68 ${-16-wind} 43 ${-89+wind} 65 Q-73 11 -80 -59Z`);
 path(c,s,grad(c,-60,63,'#d7eeff','#fffce4','#fffbe4','#acd6ee'),'#586995',2.6);
 texture(c,s,-96,-66,196,138);
 dash(c,new Path2D(`M-73 -51Q1 -42 72 -52 Q67 -23 ${78+wind} 41 C28 59 ${-20-wind} 35 ${-79+wind} 56 Q-66 9 -73 -51Z`),'#6fa4c8',1.8);
 path(c,'M-69 -52L-61 -45L-71 28Z M69 -54L60 -43L66 2Z','#5092ce3a');
 c.save();c.clip(s);
 const peek=pop(t,5.56,6.48),bat=pop(t,6.13,6.88);
 move(c,-9*peek+10*bat,23+71*(1-a)-5*bat,.1*sin(t*4)+.24*(bat-peek));
 for(const side of [-1,1]){
  const q=side===-1?a:b;
  move(c,side*25,-11,-side*.18*sin(t*5),side,.07+q*.93);
  path(c,'M-21 -7Q6 -41 16 -40Q25 -41 20 8Q9 1 -21 -7Z','#a7c6da');
  path(c,'M-9 -8Q5 -29 11 -29Q15 -27 13 -4Z','#f7ddd2');
  c.restore()
 }
 circ(c,0,0,47,'#a7c6da',null,0,38);
 for(const side of [-1,1]){
  const closed=pop(t,6.2,6.52);
  circ(c,side*15,-5,4,'#486699',null,0,5.7-4.7*closed);
  if(closed<.6)circ(c,side*15-1,-7,1.35,'#fff9e2');
  circ(c,side*23,2,6,'#e999a585',null,0,3.5)
 }
 path(c,'M-6 2Q-1 8 0 1Q3 7 7 2',null,'#486699',1.85);
 circ(c,0,0,2.6,'#995f7e',null,0,1.75);
 c.restore();c.fillStyle='#fffbe128';c.fillRect(-97,-60,195,145);c.restore();
 for(const side of [-1,1]){
  move(c,side*62,-55,side*.06,1.2);
  box(c,-4,-14,8,27,2,'#ffc96b','#8f5042',1.7);circ(c,0,0,3.2,'#f58758','#995042',1.2);c.restore()
 }
}
function roofs(c,t,H){
 const lift=ease(t,.79,2.4),pull=pop(t,.16,1.61),bounce=ring(t-2.39);
 const hop=arc(t,2.91,3.82),smack=ring(t-3.36,13),turn=ease(t,3.38,4.84),flip=ease(t,4.12,4.82);
 const chase=ease(t,2.12,3.41),up=ease(t,3.55,5.17),down=ease(t,6.34,7.53);
 const x=183+10*sin(t*1.7)+24*hop+24*turn,y=325-125*lift-15*bounce-18*smack+4*sin(t*3);
 const snuggle=ease(t,7.72,8.41),nudge=ring(t-8.36),wrinkle=ring(t-7.5,15);
 const ax=92-22*pull+31*snuggle+6*nudge,bx=269-32*chase-18*snuggle+3*nudge;
 const floor=415;
 camera(c,t,H,180+39*chase-47*down,300-21*chase-63*up+126*down,
  1+.29*chase+.51*up-.21*down,.72*up-.12*down);
 ledge(c,426);
 H.cord(c,`M${x} ${y} Q${x+95} ${y+3} 409 ${125+80*(1-lift)}`,3.9);
 H.glow(c,x,y,129,'#ffeb96',.68-.43*flip);
 const wobble=.095*sin(t*5)*lift+.11*smack;
 move(c,x,y,wobble,Math.max(.023,abs(cos(flip*PI))),1);
 if(flip<.5)doubleMoon(c,0,0,63,t);
 else moonSheet(c,t,H);
 c.restore();
 burst(c,x,y,t-2.12,1.04,88);burst(c,x,y,t-4.55,1.2,102);
 const slack=ease(t,1.52,2.33),x1=ax+8-86*slack,y1=372+5*pull+38*slack+8*ring(t-1.64);
 // Split the same Bezier on release, threading the yarn behind the cheek.
 const u=ease(t,1.48,1.86),mx=154-26*pull,my=390-21*pull+34*slack;
 const lx=x1+u*(mx-x1),ly=y1+u*(my-y1),rx=mx+u*(x-mx),ry=my+u*(y+57-my);
 const kx=lx+u*(rx-lx),ky=ly+u*(ry-ly);
 H.cord(c,`M-16 412 Q43 422 ${x1} ${y1} Q${lx} ${ly} ${kx} ${ky}`,3.3);
 contact(c,6,ax,floor,59,t,H,{yaw:.62,angle:-.31*pull+.17*lift+.13*snuggle,face:pull>.3?'squint':t<3?'wide':t<5.78?'ooh':t<7.48?'twinkle':t<7.9?'wide':'smile',
  lookY:-lift+down,look:1,earR:.51*smack,talk:.83*pop(t,7.64,7.93)},12*arc(t,1.66,2.25),.87*pull+.64*ring(t-2.25));
 const load=pop(t,2.58,3.08);
 if(u<1)H.cord(c,`M${kx} ${ky} Q${rx} ${ry} ${x} ${y+57}`,3.3);
 contact(c,0,bx,floor,52,t,H,{yaw:-.63+.46*down,look:-1+.91*down,lookY:1-2*lift+snuggle,
  face:t<1.37?'gentle':t<2.49?'wide':t<3.28?'sly':t<3.57?'squint':t<5.73?'wide':t<7.47?'twinkle':t<7.76?'squint':t<8.19?'ooh':'purr',
  tilt:-.13-.23*hop+.14*smack-.06*snuggle,earL:.48*wrinkle,earR:.56*wrinkle,brow:hop},
  33*arc(t,1.65,2.4)+69*hop+.5*nudge,load+ring(t-2.4)+ring(t-3.82)+wrinkle);
 surprise(c,269,264,t-3.38,-.71);burst(c,222,211,t-5.8,.86,61);
 const drip=ease(t,6.01,6.66),rain=clamp((t-6.64)/.86);
 if(t<7.5){
  const dx=x+13-53*wobble;
  drop(c,dx+(bx-dx)*rain,y+51+9*drip+(316-y-60)*rain*rain,1+5*drip,1+.72*pop(t,6.21,6.93)+.41*rain)
 }
 spray(c,bx,316,t-7.5,.62,55,7);
 const n=ease(t,7.93,8.35);
 if(n>0)heart(c,173+6*sin(t*5),318-37*n-13*(t-8),14*n+4*ring(t-8.28),'#ff7a85','#973549');
 burst(c,173,274,t-8.28,.8,34,7);c.restore()
}


function sock(c,x,y,a,r,flop=0){
 move(c,x,y,a,r);
 // The cuff seats on the head first. The toe keeps moving after it lands.
 move(c,0,-11,flop);
 const p='M-14 -6H14V13C14 43 -37 40 -34 17Q-33 5 -14 4Z';
 path(c,p,grad(c,-5,34,'#ef937f','#e7566c'),edge,2.6);
 texture(c,p,-38,-8,54,45);
 path(c,'M-25 8Q-33 14 -25 32Q-46 20 -25 8Z',cream,edge,1.5);
 dash(c,'M-9 0Q-8 13 -19 14',cream,1.4);c.restore();
 box(c,-18,-21,36,13,5,cream,edge,2);
 for(let i=-2;i<3;i++)line(c,i*6,-18,i*6,-11,'#efd39b',1.8);
 c.restore()
}
// The washing line, the five rolling kittens and their reflections in
// the fabric share the same local coordinates throughout the push-in.
function laundry(c,t,H){
 const lift=ease(t,.08,.86),swish=ring(t-.66,10),mist=ease(t,7.36,7.97);
 const sniff=pop(t,5.6,6.4)+.71*pop(t,6.55,7.3),rise=44*lift+10*swish;
 const zoom=ease(t,2.67,3.84)-ease(t,4.81,5.89);
 const smack=arc(t,4.47,5.19),flutter=ring(t-4.81,15),impact=ring(t-3.76,14);
 const recoil=ring(t-7.61,12),sneeze=ease(t,7.36,7.72);
 const ht=x=>312-rise+(.33+lift*.16)*x-26*(x/340)**3+sin(t*3.2-x*.023)*4+8*impact*exp(-(((x-177)/37)**2))-48*sneeze-18*recoil;
 const fold=12*sniff;
 camera(c,t,H,180-4*zoom,300+7*zoom,1+1.6*zoom,.68*zoom,'#234e78');
 H.cord(c,'M-6 145Q129 62 366 169',3.7);
 for(let j=0;j<3;j++){
  let x=160+74*j,y=113+10*j+4*j*j;
  move(c,x,y,.15*sin(t*2.7+j));
  line(c,0,0,0,29+j%2*17,gold,1.7);H.star(c,0,30+j%2*17,j===1?16:11);
  c.restore()
 }
 // A windblown pillow lifts the low end of the line.
 move(c,0,11*sin(t*2.3)-8*lift);
 path(c,'M-8 139Q56 108 119 115Q101 174 90 191Q51 183 -8 210Z',grad(c,127,206,'#fff2b7','#ec9875','#b85d75'),indigo,2);
 dash(c,'M-2 201Q47 180 86 185L110 122Q64 114 0 143',cream,1.8);
 heart(c,51,155,16,cream,'#aa555d');c.restore();
 const cloth=new Path2D(),hem=new Path2D();
 for(let i=-2;i<=38;i++){
  let x=i*10,y=ht(x)-fold*exp(-(((x-180)/37)**2));
  cloth[i===-2?'moveTo':'lineTo'](x,y);hem[i===-2?'moveTo':'lineTo'](x,y+9);
 }
 cloth.lineTo(373,648);cloth.lineTo(-10,648);cloth.closePath();
 c.save();c.globalAlpha*=1-.84*mist;
 path(c,cloth,grad(c,273,585,'#fff9df','#b2dff2','#78b7e1','#23355e'),indigo,2.4);
 dash(c,hem,'#5788bb',1.8);
 texture(c,cloth,-4,210,372,408,.3);
 c.save();c.clip(cloth);
 for(let j=0;j<5;j++){
  let x=54+j*74;
  move(c,x,ht(x)+13,.43);
  path(c,'M-7 0Q-5 61 -29 221L10 208L6 4Z',grad(c,0,151,'#7395d400','#517ec969'));
  path(c,'M9 0L24 173H4Z','#fffce81f');c.restore()
 }
 c.restore();c.restore();
 let bx=0,by=0,tilt=0;
 for(let j=0;j<5;j++){
  const a=.65+.36*j,d=t-(a+1.23),end=297-j*60,m=ease(t,a,a+1.23);
  if(!m)continue;
  const center=j===2,neighbor=j===1;
  const x=-55+(end+55)*m+13*ring(d,10)+(neighbor?-28*smack:center?-4*flutter:0);
  const hop=d<0?0:Math.max(0,sin(d*9.5))*exp(-2*d),r=31+j%2*2;
  const f=clamp((t-7.49-abs(j-2)*.048)/1.22);
  const y=ht(x)-13*sniff*center,air=27*hop+37*smack*neighbor+168*arc(f,0,1)+205*f*f;
  const turn=ease(t,4.07,4.66)-ease(t,4.98,5.53),wist=ease(t,3.05,3.8)-ease(t,5.07,5.76);
  const wiggle=ring(t-(a+1.23)),pressure=.55*wiggle+(center?impact:neighbor?ring(t-5.19):0);
  const angle=(m-1)*4+.22-.11*j-.38*hop+f*(2-j)*1.66+.12*sniff*(2-j)+(center?.26*turn-.23*impact:neighbor?-.26*smack:0);
  if(center){bx=x;by=y-.918*r*(1-.16*pressure)-air;tilt=angle}
  c.save();c.globalAlpha*=1-ease(f,.66,.99);
  contact(c,7+j,x+(2-j)*36*f,y,r,t,H,{angle,yaw:.24*(2-j)+.61*center*turn,earR:center?flutter*.5:wiggle*.42,
   face:f>0?'ooh':d<0?'smile':hop>.17?'squint':t>5.58?'wide':center?t<3.75?'wide':t<4?'squint':t<4.96?'ooh':'smile':neighbor&&smack>.89?'squint':t>4.91?'joy':'gentle',
   look:(2-j)*.4+center*turn,lookY:-wist+ease(t,5.39,5.91)},air,pressure);
  burst(c,x,y-11,t-(a+1.17),.51,39,4);c.restore()
 }
 // Keep the cuff attached to the forehead from impact until the sneeze.
 if(t>=2.85&&t<7.65){
  const sd=clamp((t-2.85)/.91);
  const x=bx+21*tilt-4*flutter,y=by-33+4*impact;
  sock(c,-29+(x+29)*sd,169+(y-169)*sd-105*arc(sd,0,1),PI*(3*sd)-.1+tilt+.24*impact,.68,.23+.42*impact-.8*flutter+.13*sin(t*5));
  burst(c,bx,by-27,t-3.76,.78,47);
  surprise(c,bx+34,by-31,t-4.8,-.4)
 }
 if(t>=5.43){
  const up=ease(t,5.44,6.2),huff=pop(t,6.23,6.86)+1.21*pop(t,6.84,7.58);
  const drift=ease(t,7.84,8.97);
  const x=181+sin(t*4)*4-47*drift,y=472-61*up-11*huff-71*sneeze+21*recoil;
  c.save();c.globalAlpha*=up;
  for(let j=0;j<4;j++){
   const dy=12*sin(t*2+j)-25*recoil;
   H.cloud(c,-15+j*125+(j-1.5)*58*drift,y+58+dy+j%2*14+(j>1?drift*87:0),147)
  }
  H.glow(c,x,y,110,'#fff6b8',.43+.24*huff);
  H.cat(c,12,x,y-3,29+19*up+6*huff+49*sneeze,t,{sx:1+.12*huff-.18*recoil,sy:1-.08*huff+.19*recoil,
   face:sneeze>.76?'smile':huff>.7?'squint':'ooh',lookY:-1,look:drift,angle:-.19*huff+.21*drift,earL:.47*huff,earR:-.36*recoil});
  c.restore();burst(c,x,y,t-6.14,.67,54,7);
  if(sneeze){
   c.save();c.globalAlpha*=sneeze;
   for(let i=0;i<3;i++)H.cloud(c,i*138+17*sin(i+t),434+14*i,148);
   c.restore()
  }
  if(t>=7.65){
   const f=clamp((t-7.65)/1.35),flying=arc(t,7.65,9);
   const xx=177+150*f-44*sin(f*PI),yy=181+132*f-83*flying;
   sock(c,xx,yy,PI-.09+f*7.75,.68-.4*f,.6*sin(f*15));
   for(let j=0;j<6;j++)glint(c,xx-32*sin(j*7+f)-8,yy+j*9,6*flying,cream);
   burst(c,181,244,t-7.68,.68,106,12);
   H.glow(c,322,327,102,'#ffda79',.87*ease(t,8.15,8.45));
   glint(c,322,327,21*ease(t,8.12,8.35),cream)
  }
 }
 c.restore()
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
// The lens closes around the bobbing boat, then opens on the reply.
function lens(c,t,k,H){
 if(!k)return;
 const r=156+245*(1-k),p=new Path2D();
 p.rect(0,0,360,640);p.moveTo(180+r,286);p.arc(180,286,r,0,2*PI);
 c.save();c.globalAlpha*=k;c.fillStyle='#151638f2';c.fill(p,'evenodd');
 circ(c,180,286,r,null,'#260f38',18);
 circ(c,180,286,r,null,grad(c,120,433,'#ffde93','#e97f4c','#913752','#d9895e'),10);
 c.save();c.setLineDash([3.6,6.5]);circ(c,180,286,r,null,'#fff2ba',2.1);c.restore();
 path(c,'M53 229Q72 178 122 159',null,'#fffbe780',9);
 path(c,'M135 154Q145 149 153 150 M303 342Q311 331 311 321',null,'#fffbe780',6);
 c.restore()
}
function starBath(c,t,H){
 // The reflection in the saucer sits behind the lip. After a sip the little
 // star shakes its points dry, leaving a tiny rainbow of flying droplets.
 const glow=ease(t,9.66,10.8),peep=ease(t,9.18,10.11),wait=ease(t,10.25,11.24);
 const magnify=ease(t,9.87,11.49);
 camera(c,t,H,180,289+11*magnify,.68+.35*magnify,.15+.71*magnify,'#344372');
 const jump=arc(t,11.22,12.15),dip=ring(t-12.15,16);
 const twirl=ease(t,11.31,12.12),shake=ring(t-12.73,26),up=ease(t,12.41,13.04);
 const y=341+39*(1-wait)-130*jump+56*dip-24*up+5*sin(t*3),x=146+65*sin(PI*twirl)*cos(PI*twirl)+15*shake;
 pots(c,22,312,98);pots(c,317,338,82);
 H.cat(c,18,293-29*peep,310-98*peep+21*dip+11*ring(t-10.1),79,t,{angle:-.24+.22*dip,yaw:-.57,look:-1,lookY:1-jump,face:t<10.64?'wide':t<12.15?'twinkle':t<12.38?'squint':'smile',brow:.78,earL:shake});
 pots(c,301,328,96);
 move(c,180,454,0,1.62);c.translate(-180,0);ledge(c,0);c.restore();saucer(c,180,385,1.79);
 if(t>12.15&&t<13.28){
  const p=clamp((t-12.15)/1.13);
  circ(c,180,386,130*p,null,'#effff6',3*(1-p),26*p)
 }
 if(glow>0){
 H.glow(c,x,y,118,'#ffec78',.91*glow);
 burst(c,x,y,t-10.75,.97,85);
 move(c,x,y,0,glow);c.translate(-x,-y);
 move(c,x,y,twirl*2*PI+.39*shake+.08*sin(t*4),1+.18*dip,1-.29*dip);
 H.star(c,0,0,54);
 for(const i of [-1,1]){
  move(c,i*14,-1,0,i,1);
  if(dip>.08||up>.31)path(c,'M-4 1Q.5 -5 5 .5',null,edge,3.4);
  else {circ(c,0,0,4.1,edge,null,0,5.1);circ(c,1,-2,1.56,cream)}
  circ(c,5,9,6,'#fa705d',null,0,3);c.restore()
 }
 if(up>.3)path(c,'M-6 5Q-1 16 6 5',null,edge,2.8);
 else circ(c,0,7,3.2,edge);
 c.restore();
 c.restore()
 }
 spray(c,146,376,t-12.15,.86,86,9);
 burst(c,x,y,t-12.73,1.28,103,10);c.restore()
}
function sail(c,t,H){
  line(c,8,3,8,-148,indigo,6);
  path(c,'M14 -141Q91 -79 81 -21Q51 -35 15 -23Z',grad(c,-155,-14,'#fff8df','#ffc483'),edge,2.4);
  dash(c,'M20 -127Q80 -71 75 -29Q50 -42 21 -30Z','#bd7548',1.5);
  path(c,'M6 -146Q-18 -159 -41 -138Q-19 -140 6 -119Z','#f86964',edge,2);
  const emerge=ease(t,2.71,3.52),duck=pop(t,4.31,4.95),curious=ease(t,5.85,6.68);
  // Only the tips of Kluboček's ears are seen above the wicker rim.
  c.save();c.beginPath();c.rect(-69,-155,114,94);c.clip();
  H.cat(c,99,-20+3*sin(t*3),-27-21*emerge+11*duck-5*ring(t-3.44)-3*curious,39,t,
   {tilt:-.08+.12*sin(t*4),earL:.67*ring(t-3.45),earR:.7*ring(t-4.53),look:-1});
  c.restore();
  H.basket(c,-12,-50,108);
  burst(c,-20,-94,t-3.36,.92,42,6);
  spray(c,-12,-57,t-4.56,.75,26,4);
  circ(c,0,21,96,'#16306859',null,0,10);
  path(c,'M-103 -27Q-8 -15 103 -31Q81 21 49 24H-57Q-87 19 -103 -27Z',grad(c,-27,24,'#f9a150','#ae3e4c'),edge,2.6);
  path(c,'M-101 -24Q1 -12 100 -28',null,'#ffeda4',6);
  for(let j=-1;j<2;j++){circ(c,j*46,0,10,gold,edge,2);circ(c,j*46,0,6,'#34436a');circ(c,j*46-2,-2,2,cream)}
}
function lamp(c,t,H){
 if(t<8.64){
  const sweep=ease(t,.15,1.75);
  const focus=ease(t,1.49,3.06)-ease(t,4.43,5.87),push=ease(t,5.31,6.52);
  const emit=pop(t,5.47,6.3)+pop(t,6.27,7.08),hop=arc(t,5.52,6.15)+.67*arc(t,6.27,6.91);
  const reply=ease(t,5.49,6.98);
  camera(c,t,H,180+51*focus-48*push,300-61*focus-11*push,1+1.41*focus+.37*push,.46*focus);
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
  sail(c,t,H);
  c.restore();
  for(let j=0;j<4;j++){
   const q=boatY+22+j*5;
   line(c,boatX-63+sin(t*3+j)*16,q,boatX+49-j*7,q,j%2?'#a4fff19e':'#f3eeab60',1.7)
  }
  c.save();c.globalAlpha*=(1-.89*sweep)*.59;c.fillStyle='#152349';c.fillRect(-2,0,610,645);c.restore();
  move(c,lightX,lightY,-.43+.88*sweep+.059*sin(t*2));
  c.globalAlpha*=1-.78*focus-.16*push+.16*emit;
  const b=c.createLinearGradient(0,0,320,0);b.addColorStop(0,'#fff6aee3');b.addColorStop(.7,'#fffaae55');b.addColorStop(1,'#fff5aa00');
  path(c,'M0 -6L335 -97V99L0 6Z',b);c.restore();
  H.glow(c,lightX,lightY,83,'#fff384',.99);glint(c,lightX,lightY,23+6*sweep,'#fff9cf');

  ledge(c,438);
  const cx=97+36*reply,cy=427;
  contact(c,18,cx,cy,67,t,H,{yaw:.66,brow:sweep-.92*emit,talk:pop(t,.27,1.7)+emit,
   face:t<1.4?'gentle':t<4.15?'ooh':t<5.65?'wide':t<6.96?'joy':'twinkle',
   angle:.15-.39*emit,look:1,lookY:-.9+.6*reply,earR:.85*ring(t-5.83),earL:.69*ring(t-6.61)},
   13*arc(t,1.46,2.27)+38*hop,ring(t-6.15)+ring(t-6.91));
  for(const [j,a]of [[0,5.84],[1,6.61]]){
   const p=clamp((t-a)/.98);
   if(p>0&&p<1){
    const xx=140+90*p+8*sin(p*PI*2),yy=282-56*sin(p*PI)-68*p;
    H.glow(c,xx,yy,95,'#ffdb77',.87*sin(PI*p));
    heart(c,xx,yy,(j?21:15)*sin(PI*p)**.63,'#ff7d82','#9e3852')
   }
   H.glow(c,boatX-16,boatY-81,64,'#fff198',.66*pop(t,a+.61,a+1.49));
   burst(c,boatX-16,boatY-81,t-a-.9,.67,53,6)
  }
  c.restore();lens(c,t,focus,H)
 }else starBath(c,t,H);
 vapour(c,t,7.57,2.16,H)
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
// A drop sticks to one ear. When the ear flicks it flies into the
// keyboard; the pianist patiently tries to reproduce the exact note.
function garden(c,t,H){
 const look=ease(t,1.88,2.54),peep=ease(t,2.25,3.81),land=ring(t-3.83);
 const drift=ease(t,4.63,5.85),rush=ease(t,1.96,3.47),step=ease(t,4.86,6.55);
 const shiver=pop(t,4.11,4.83),toss=ease(t,4.64,4.95),flick=ring(t-4.86,16);
 const breath=pop(t,6.19,6.55),first=pop(t,6.61,6.96),again=pop(t,6.92,7.29);
 camera(c,t,H,180+76*peep-59*drift,300-51*peep+95*drift,
  1+.91*peep-.29*drift,.53*peep,'#13516a');
 // The upper leaf is a taut strip of velvet, bouncing at each release.
 const hit=[.94,1.56,2.18];
 const rebound=hit.reduce((p,a)=>p+ring(t-a+.56,16),0),bend=5*rebound+4*sin(t*3.6)-5*ring(t-3.35,12);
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
 const bell=hit.reduce((p,a)=>p+pop(t,a-.19,a+.23),0);
 const leap=arc(t,1.98,2.68)+.74*arc(t,2.68,3.47);
 const landings=ring(t-2.68)+ring(t-3.47);
 const head=59+201*rush+4*sin(27*t)*shiver+4*toss-86*step+33*again;
 const play=first+again,hitKey=ring(t-6.79)+ring(t-7.09);
 const cy=351-11*bell-44*leap+9*landings+10*land+12*shiver-14*flick+9*breath+13*play-13*arc(t,7.23,7.7);
 const lean=.08+.17*bell-.14*rush+.12*leap+.17*shiver-.25*flick+.17*(again-first);
 const x=312+3*sin(t*5),y=184+bend*1.28+13*pop(t,2.71,3.68);
 const fall=clamp((t-3.37)/.46),fly=clamp((t-4.87)/1.01),impact=pop(t,5.81,6.16);
 const face=t<2.3?(bell>.62?'ooh':'twinkle'):t<3.81?'wide':t<4.11?'squint':t<4.53?'ooh':t<5?'squint':t<5.99?'wide':t<6.44?'ooh':t<7.08?'sly':'joy';
 ledge(c,427);
 keys(c,196,401,1.15,[0,0,first,again,0,impact]);
 saucer(c,46,409,.45);
 H.cord(c,'M-8 438Q31 418 74 417Q126 414 155 450',3.4);
 for(let i of [-1,1])H.star(c,47+11*i,404+i*4*sin(t*2),8+i*2*cos(t*3),.17*i);
 circ(c,head,401,49-24*leap,'#4d274543',null,0,7);
 H.cat(c,27,head,cy,54,t,{yaw:.69-.61*look+.31*(again-first),
  look:1-.85*step,lookY:-1+2*ease(t,5.12,5.78),tilt:lean,
  sy:1-.16*landings-.14*land+.08*flick-.14*play,sx:1+.09*landings+.12*land-.07*flick+.11*play,
  face,brow:peep-1.2*play,earR:.45*land-.38*shiver+.6*flick,earL:.4*hitKey,talk:shiver+play});
 const dx=head+35;
 const dy=cy-53+6*land-6*toss;
 if(fly<1){
  // Stay glued to the flicking right ear until the instant of release.
  const a=fall<1?x+(dx-x)*fall:fly?299-11*fly+19*sin(PI*fly):dx;
  const b=fall<1?y+(dy-y)*fall*fall:fly?289+112*fly*fly-64*arc(fly,0,1):dy;
  move(c,a,b,.08*sin(t*4)-.35*shiver+.28*fly,1+.42*land);
  drop(c,0,0,9+3*ease(t,2,3.53),1+.5*pop(t,3.12,3.55)-.49*land+.3*shiver+.44*fly);c.restore()
 }
 surprise(c,315,309,t-3.81,-.3);
 spray(c,296,285,t-4.87,.57,34,4);spray(c,288,403,t-5.88,.74,66,8);
 for(const [xx,at,d] of [[288,5.88,1],[178,6.79,-1],[214,7.09,1]]){
  song(c,xx,387,t-at,d,1.01,d===1?'#ffdb66':'#ff9388');
  burst(c,xx,390,t-at,.81,48,7)
 }
 c.restore()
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
  if(j%2===0){
   for(let d=0;d<5;d++)circ(c,x+4*sin(d*PI*.4),17+4*cos(d*PI*.4),3,'#fa775d');
   circ(c,x,17,2.4,gold)
  }else Art.star(c,x,19,6,gold,'#b55741')
 }
 dash(c,'M-51 -24Q-20 -17 0 -23T48 -21','#d28a54',1.3)
}
// The melody visibly grows on the page, one more note each revolution.
// Keep the moving notes off the raster cache shared by the stiff paper.
function page(c,t){
 stamp(c,'score',-65,-39,130,78,score);
 for(let i=0;i<3;i++){
  const a=t-[2.1,4.2,6.3][i],k=ease(a,-.09,.16)+.35*ring(a-.14);
  if(k>0)note(c,(i-1)*31,-2+sin(3*i),11*k,.13*sin(i),indigo,indigo)
 }
}
function wind(c,t){
 for(let i=0;i<4;i++){
  const a=clamp((t-.23-i*.14)/1.07);if(!a||a===1)continue;
  move(c,-96+a*553,298+38*i-139*a,-.29);
  c.globalAlpha*=sin(a*PI)*.6;
  path(c,'M-95 19C-26 23 52 -43 67 -8C73 13 43 20 45 -4M83 -7Q88 -9 104 -8',null,cream,2.7);
  c.restore()
 }
}
function paperBoat(c){
 path(c,'M-50 -9L-24 -1L-5 -43L19 -1L50 -10L26 19L-29 18Z',grad(c,-40,21,'#fff4bc','#fff0c8','#feb55f'),edge,2.6);
 path(c,'M-24 -1L-4 -43L2 0Z','#ee8f55',edge,1.8);path(c,'M-47 -8Q-2 4 48 -10',null,edge,2);
 note(c,-5,9,8,0,'#875063')
}
function fold(c,t,H){
 const a=ease(t,6.82,7.22),b=ease(t,7.31,7.67),s=ease(t,7.53,7.93);
 const down=clamp((t-7.86)/.7),wet=ring(t-8.56,12),float=ease(t,8.56,9.74);
 const x=180+22*sin((t-6.7)*4)+72*float,y=371+24*ring(t-6.75)+23*ring(t-7.35)-19*arc(t,7.77,8.56)+144*down*down+22*wet;
 const size=1.5-.29*down;
 move(c,x,y,.12*sin(t*4)-.16*wet,size);
 // Each corner is shared by the two adjacent folds. The final outline is
 // the exact paper boat seen downstream at the beginning of the next reel.
 if(!a)page(c,t);
 else if(s<1){
  const l=-57+7*b,r=57-7*b,h=-31-12*b;
  const corner=-5,tipL=-57+52*a,tipR=57-62*a;
  const p=new Path2D();
  p.moveTo(l,-9*b);
  p.lineTo(-57+33*b,-b);
  p.lineTo(tipL,h);p.lineTo(tipR,h);
  p.lineTo(57-38*b,-b);p.lineTo(r,-10*b);
  p.lineTo(56-30*s,29-10*s);p.lineTo(-53+24*s,28-10*s);
  p.closePath();
  path(c,p,grad(c,-44,31,'#fff4bc','#fff0c8','#feb55f'),edge,2.4);
  c.save();c.clip(p);page(c,t);c.restore();
  for(const side of [-1,1]){
   move(c,corner,0,0,side,1);
   const w=side===1?62:52;
   const flap=new Path2D();
   flap.moveTo(0,h);
   flap.lineTo(w*(1-a)+a*(.3-7*b),-31+45*a-12*b);
   flap.lineTo(w*(1-b)+(side>0?24:19)*b,-b);
   flap.closePath();
   path(c,flap,grad(c,-43,24,side<0?'#ffbd6a':'#fff0b3',side<0?'#e67749':'#fffdd6'),edge,1.7);
   c.restore()
  }
  const seam=28-37*b;
  const keel=new Path2D(`M${l} ${seam} Q-2 ${29-25*b} ${r} ${seam-b} L${56-30*s} ${29-10*s} L${-53+24*s} ${28-10*s} Z`);
  path(c,keel,grad(c,-9,20,'#fff0c8','#feb55f'),edge,2.2);
  if(b>0)note(c,-5,24-15*b,8*b,0,'#875063')
 }else paperBoat(c);
 c.restore();
 burst(c,x,y,t-7.62,.99,112,8);
 spray(c,x,531,t-8.56,.69,69,10);
 if(down===1){
  const v=ease(t,8.56,9.23);
  circ(c,x,534,66+48*v,null,'#aef5ec',2*v,7+8*v);
  H.glow(c,x-83,530,57,'#ffef82',.85*v);
  H.star(c,x-83,530-17*arc(t,8.62,9.31),15*v,t*.87)
 }
}
function mill(c,time,H){
 const t=time-1.6;
 const close=1-ease(time,.39,1.96),zoom=ease(time,2.75,3.82)-ease(time,4.29,5.55);
 const kiss=ease(time,6.36,7.49),follow=ease(time,7.87,8.95);
 camera(c,time,H,180-65*close-18*zoom+12*kiss+31*follow,
   290+39*close+55*zoom+99*kiss+89*follow,1+.58*close+.47*zoom+.36*kiss,
   .64*close+.26*zoom+.64*kiss,'#614672');
 c.fillStyle=grad(c,470,653,'#77ddd3','#377bab','#243b71');c.fillRect(-1,470,362,320);
 for(let i=0;i<31;i++){
  const x=i*98%361+9*sin(t*2+i),y=482+i*19%129;
  line(c,x,y,x+6+i%4*9,y,i%3?'#9ef6ef':'#ffee9b',2)
 }
 const singing=[.5,2.3,2.6,4.1,4.4,4.7],tap=singing.map(a=>pop(t,a-.13,a+.23));
 const most=Math.max(...tap);
 // The axle slows down slightly at the leftmost position to show the paper.
 const a=(t-.5)*PI/1.05,rot=a-.54*sin(a),wing=93;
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
 H.cat(c,37,224,363-most*6,41,time,{yaw:-.5,talk:most,face:most>.13?'music':'',angle:.11*sin(t*4),look:-.84,earL:.4*ring(time-4.13),earR:.31*ring(time-6.31)});
 box(c,170,391,108,20,8,grad(c,390,412,'#ffe38d','#d67447'),edge,2.2);
 H.star(c,224,401,11);
 move(c,224,217);
 circ(c,0,0,22,'#fbbe4f',edge,2.8);
 move(c,0,0,rot);H.star(c,0,0,15);c.restore();c.restore();
 const gust=ease(time,.39,1.89),flutter=ring(time-.63),swirl=pop(time,.52,1.7);
 const right=tap[1]+tap[3]+tap[5],left=tap[0]+tap[2]+tap[4];
 keys(c,82,401,.94,[0,left,right,0],4);
 const nod=left-right,pose=ring(time-1.86);
 contact(c,28,81-13*nod+9*swirl,400,54,time,H,{
  talk:most,yaw:.65*gust,face:time<.61?'gentle':time<.79?'squint':time<1.99?'ooh':time>6.4?'smile':most>.28?'music':'wide',
  look:gust*2-1,lookY:1-2*gust+.87*zoom,tilt:-.25*nod+.12*sin(t*4)-.18*swirl,earL:.32*pose,brow:gust
 },14*swirl,.7*most+.42*pose);
 for(let i=0;i<singing.length;i++){
  let age=t-singing[i];
  song(c,254,344,age,1,.92,i%2?'#ff9f85':gold);
  song(c,i%2?114:53,352,age,i%2?1:-1,.79,'#ffefa8')
 }
 wind(c,time);
 surprise(c,39,289,time-.71,.59);
 if(time<6.78){
  // The same sheet is carried from the keys to a sail, then slips free.
  // Keep its projected corners and angle continuous on both handoffs.
  const release=ease(time,6.27,6.78);
  const lock=ease(time,1.46,2.08);
  const flightX=110+21*gust+66*swirl,flightY=396-179*gust-81*swirl-11*flutter;
  const x=(flightX*(1-lock)+lock*(224-wing*cos(rot)))*(1-release)+release*(180+22*sin((time-6.7)*4));
  const y=(flightY*(1-lock)+lock*(217-wing*sin(rot)))*(1-release)+release*(371+24*ring(time-6.75));
  const size=(1-.06*gust-.51*(1-cos(rot))*.5*lock)*(1-release)+1.5*release;
  const spin=(-.07+.36*flutter*(1-lock)+gust*2*PI+.24*lock*sin(rot))*(1-release)+release*(2*PI+.12*sin(time*4));
  move(c,x,y,spin,size,size*(1-.42*swirl-.41*(1-cos(rot))*lock*(1-release)));
  page(c,time);c.restore();
  burst(c,119,220,time-2.08,.61,48,7);
  burst(c,132,212,time-6.28,.71,71,8)
 }else fold(c,time,H);
 c.restore()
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
 const d=t-7.22,swing=ring(d,12)*.7+.76*ring(t-9.49,12);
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
 circ(c,19*(ring(d,17)+ring(t-9.5,17)),104,11,grad(c,96,114,'#ffed9f','#fd9956'),edge,2.3);
 Art.bow(c,0,30,24,.01);c.restore();
 Art.envelope(c,295,347,34,.09)
}
function puff(c,x,y,z,t,at,H){
 // Two freshly woken clouds catch the parcel in turn.
 const squash=ring(t-at,13),pink=ease(t,at-.06,at+.4),startle=pop(t,at-.24,at+.27);
 move(c,x,y+20*squash+6*sin(t*3+x),.04*cos(t*3+x),z*(1+.19*squash),z*(1-.28*squash));
 H.cloud(c,0,0,119);
 H.glow(c,0,-26,83,'#ffab7f',.39*pink);
 for(let i of [-1,1]){
  move(c,i*24,-20,0,i,1);
  if(t<at-.23)path(c,'M-6 1Q-2 8 7 2',null,indigo,3.6);
  else if(startle>.23){
   circ(c,0,0,5.1,indigo,null,0,6.5);circ(c,-1,-2,2,cream)
  }else path(c,'M-6 1Q-1 -7 7 1',null,indigo,3.6);
  c.globalAlpha*=pink;
  circ(c,13,10,13,'#f98b81',null,0,7.6);
  for(let j=0;j<3;j++)line(c,8+j*5,11,10+j*5,7,cream,1.4);c.restore()
 }
 if(startle>.15)circ(c,0,-9,4.8,indigo);
 else path(c,'M-7 -11Q0 -2 7 -11',null,indigo,2.9);
 const n=clamp((t-at-.17)/1.11);
 if(n>0&&n<1)heart(c,-51-28*n,-51-59*n,14*sin(PI*n),'#fc7584',edge);
 c.restore()
}
function cloudMail(c,t,H){
 portrait(c,t,H,'#833b68');
 for(let j=0;j<4;j++)H.cloud(c,j*109+28*sin(t+j),453+j%2*29,142);
 puff(c,93,357,1.08,t,4.9,H);puff(c,269,392,1.22,t,5.8,H);
 // The parcel keeps spinning through two different ballistic arcs.
 const a=clamp((t-4.3)/.6),b=clamp((t-4.9)/.9),d=clamp((t-5.8)/1.13);
 const x=141-44*a+166*b+220*d,y=75+190*a*a-120*arc(b,0,1)+21*b-128*arc(d,0,1)-6*d;
 const bounce=ring(t-4.9,16)+ring(t-5.8,16);
 move(c,x,y+22*bounce,.23-.5*a+2*PI*(b+d),1+.21*bounce,1-.21*bounce);
 bag(c,0,0,0,.85,H);c.restore();
 for(const [j,at] of [[0,4.9],[1,5.8]]){
  burst(c,j?267:91,j?331:297,t-at,.68,79,9);
  if(t>at)for(let i=0;i<3;i++){
   const r=(t-at)*1.07-i*.16;if(r<0||r>1)continue;
   move(c,(j?314:133)+17*i+7*sin(t*8+i),(j?301:258)-r*114);
   c.globalAlpha*=sin(PI*r)*.73;
   path(c,'M0 12C-11 4 11 -9 0 -16',null,cream,3.4);c.restore()
  }
 }
}
function parcels(c,time,H){
 const t=time>7.3?time-3:time;
 if(time>4.3&&time<=7.3)cloudMail(c,time,H);
 else if(time<=4.3){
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
  paperBoat(c);c.restore();
  const sx=bx+43,sy=by+28*sin(t*5.2)+20;
  H.glow(c,sx,sy,39,'#ffef89',.9);H.star(c,sx,sy,13,t*.4);
  const tumble=arc(t,.47,1.41)+.68*arc(t,1.41,2.22)+.49*arc(t,2.22,2.89);
  const stop=ring(t-2.9,15),brake=ease(t,2.6,3.1);
  const x=81+163*ease(t,.15,3.02)+12*stop,
    ground=x<178?234+.665*x:353+47*(1-((x-375)/197)**2),
    y=ground-41-5*sin(t*4.9)-41*tumble+8*stop;
  circ(c,x,ground+4,76-tumble*27,'#1e4c5b62',null,0,10);
  const wobble=.1*sin(t*3.4)+.13+.17*(1-fx)-.23*brake+.29*stop;
  move(c,x,y,wobble);
  H.cat(c,45,-4,-57-11*tumble,52,t,{face:t<.85?'twinkle':t<2?'smile':t<2.84?'ooh':t<3.12?'squint':'wide',yaw:.46-brake,look:1-2*brake,lookY:-brake,earL:stop,earR:.28*sin(t*5.3)});
  H.basket(c,0,0,170);
  for(let j=0;j<2;j++){
   const lift=arc(t,2.78+j*.13,3.69+j*.14);
   move(c,-54+34*j-26*lift,-19-4*j-12*tumble-(61+45*j)*lift,.14-.25*j+1.8*lift);
   circ(c,0,2,21,grad(c,-12,14,'#ffe7a1','#f1913f','#ac483c'),edge,1.9,13);
   for(let k=-1;k<=1;k++)line(c,-3+k*8,-5,1+k*8,3,'#ffe9a7',3.4);c.restore()
  }
  c.restore();
  const fly=clamp((t-2.98)/1.32),release=ease(fly,0,.57);
  const tx=x+44*cos(wobble)+4*sin(wobble),ty=y-4*cos(wobble)+44*sin(wobble);
  bag(c,tx+(141-tx)*fly,ty+(75-ty)*(1-(1-fly)**2),
   wobble*(1-release)-.18+.41*fly-2*PI*fly,.49+.36*fly,H);
  spray(c,bx,by,t-2.2,.69,39,5);
  surprise(c,x-42,y-106,t-3.17,.75)
 }else{
  const reveal=ease(t,4.32,5.46),fly=ease(t,4.97,7.21),settle=ease(t,7.24,8.18);
  const run=ease(t,6.39,8.16),load=pop(t,8.39,8.89);
  const jump=arc(t,9.03,9.95),land=ring(t-9.94,15);
  // Follow the kitten into the final shot. Hold the bell in frame.
  const dolly=ease(t,7.84,9.34);
  move(c,-40*dolly,-82*dolly+98*(1-reveal),0,1+.24*dolly);
  ledge(c,436);bell(c,t);
  const skip=arc(t,6.38,7.29)+.73*arc(t,7.29,8.17);
  const sx=-81+165*run+44*jump+7*land;
  contact(c,45,sx,428,59,time,H,{angle:-.08+.18*load+.23*jump-.09*skip,look:1,
   lookY:-.8+1.75*pop(t,7.11,8.31),yaw:.74,earR:land,earL:-.42*jump,
   face:t<7.5?'ooh':load>.5?'squint':jump>.4?'joy':t>9.94?'smile':'twinkle',brow:.4-load},
   38*skip+69*jump,load+land+.56*ring(t-7.29)+.57*ring(t-8.17));
  const x=-56+247*fly+10*settle+6*ring(t-7.2,9)-24*pop(t,6.33,7.18),
    y=222+116*fly-58*sin(PI*fly)+42*settle+11*ring(t-7.21,8),
    rot=-.17+.21*sin(t*3)*(1-settle)-.22*fly+.35*settle;
  bag(c,x,y,rot,.93,H);
  burst(c,209,291,t-7.2,.91,74);
  song(c,225,252,t-7.18,-1,.99);song(c,238,253,t-7.57,1,1.16,'#ffae98');
  burst(c,209,291,t-9.46,.95,94);
  const love=ease(t,9.5,9.92);
  if(love)heart(c,169-39*love,258-74*love-22*(t-9.52),18*love,'#ff7085',edge);
  c.restore()
 }
 vapour(c,time,3.64,1.31,H,true);vapour(c,time,6.39,1.83,H,true)
}
const frames=[null,roofs,laundry,lamp,garden,mill,parcels];
function draw(c,id,t,u,H){
 if(id!==scene){clear();scene=id}
 c.save();c.lineCap=c.lineJoin='round';frames[id](c,t,H);c.restore()
}
return {draw,clear}
})();
