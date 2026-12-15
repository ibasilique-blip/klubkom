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
function moonSheet(c,t,H){
 const a=ease(t,5.01,5.4)+.4*ring(t-5.33,13),b=ease(t,5.53,5.88)+.37*ring(t-5.84,14),
       wind=8*sin(t*4), x=180+8*sin(t*2.1);
 move(c,x,224+5*sin(t*3),.055*sin(t*2.2),1.52+.17*ease(t,5.2,6.9));
 H.glow(c,0,0,118,'#fffea4',.72);
 H.cord(c,'M-182 -80Q0 -37 179 -75',3.3);
 const s=new Path2D(`M-80 -59 Q-7 -48 79 -60 Q72 -22 ${86+wind} 47 C22 68 ${-16-wind} 43 ${-89+wind} 65 Q-73 11 -80 -59Z`);
 path(c,s,grad(c,-60,63,'#d7eeff','#fffce4','#fffbe4','#acd6ee'),'#586995',2.6);
 texture(c,s,-96,-66,196,138);
 dash(c,new Path2D(`M-73 -51Q1 -42 72 -52 Q67 -23 ${78+wind} 41 C28 59 ${-20-wind} 35 ${-79+wind} 56 Q-66 9 -73 -51Z`),'#6fa4c8',1.8);
 path(c,'M-69 -52L-61 -45L-71 28Z M69 -54L60 -43L66 2Z','#5092ce3a');
 // One opaque silhouette. The ears pop clear of the forehead one at a time.
 c.save();c.clip(s);
 move(c,0,26+71*(1-a),.12*sin(t*4));
 for(const side of [-1,1]){
  const q=side===-1?a:b;
  move(c,side*25,-11,-side*.18*sin(t*5),side,.07+q*.93);
  path(c,'M-21 -7Q6 -41 16 -40Q25 -41 20 8Q9 1 -21 -7Z','#a7c6da');
  path(c,'M-9 -8Q5 -29 11 -29Q15 -27 13 -4Z','#f7ddd2');
  c.restore()
 }
 circ(c,0,0,47,'#a7c6da',null,0,34);
 const peek=pop(t,5.56,6.48),bat=pop(t,6.13,6.88);
 for(const side of [-1,1]){
  const d=side===-1?peek:bat;
  move(c,side*(46+6*d),22-29*d,side*.35);
  circ(c,0,0,13,'#95b5d4',null,0,14);
  paw(c,0,0,0,12,side,.92);c.restore();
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
 const drip=ease(t,6.01,6.62);
 drop(c,3,54+6*drip+12*ease(t,6.44,6.74),3+drip*3,1+.62*pop(t,6.23,6.81));
 c.restore()
}
function roofs(c,t,H){
 if(t>=2.72&&t<4.15){
  // Reverse angle from the "moon". Plush reaches up; the moon dodges.
  portrait(c,t,H);
  const p=pop(t,2.92,3.85),snap=ring(t-3.38,13),up=ease(t,2.72,3.61);
  H.cord(c,`M-8 454Q156 482 211 379Q${228+36*p} 246 375 171`,4);
  H.cat(c,0,131+16*up,363-69*p+12*snap,114,t,{
   body:1,yaw:.77,look:1,lookY:-1,brow:t<3.4?-.45:.94,talk:.59*pop(t,3.57,4.2),
   angle:-.17-.28*p+.12*up,face:t<3.35?'sly':t<3.53?'squint':'wide',
   earL:.5*p,earR:.76*snap,pawR:p,reachR:p,pawL:.42*up});
  const x=292-21*up+12*snap,y=115+49*up-21*snap;
  H.glow(c,x,y,150,'#ffde7d',.8);doubleMoon(c,x,y,89,t);
  surprise(c,70,228,t-3.49,1.17);ledge(c,471);
  return
 }
 if(t>=4.92&&t<6.73){
  portrait(c,t,H);
  moonSheet(c,t,H);
  burst(c,230,184,t-5.8,.86,61);return
 }
 if(t>=6.73){
  portrait(c,t,H);H.cord(c,'M-10 149Q184 202 379 124',4);
  const rain=clamp((t-6.73)/.77),wrinkle=ring(t-7.49,15),
        cuddle=ease(t,7.85,8.45),nudge=ring(t-8.38,12);
  ledge(c,456);
  const ax=64+39*cuddle+8*nudge,by=347+24*wrinkle+7*cuddle,
        bx=263-29*cuddle+6*nudge;
  H.cat(c,6,ax,341-5*cuddle,96,t,{body:1,look:1,yaw:.48,
    lookY:-1+rain,angle:.12+.21*cuddle,face:t<7.5?'wide':t<8?'ooh':'smile',
    pawL:.62,pawR:.24+.55*cuddle,talk:.92*pop(t,7.61,8.03)});
  H.cat(c,0,bx,by,98,t,{body:1,angle:-.18*cuddle+.05*wrinkle,
    lookY:-1,face:t<7.48?'twinkle':t<7.78?'squint':t<8.19?'ooh':'purr',
    pawR:.61,pawL:.26+.42*cuddle,brow:.6,earL:.35*wrinkle,earR:.45*wrinkle});
  if(rain<1)drop(c,bx-10*(1-rain),101+250*rain*rain,12,1+.33*rain);
  spray(c,bx,by,t-7.5,.54,67,7);
  const n=ease(t,7.98,8.34);
  if(n>0)heart(c,175+7*sin(t*5),254-55*n-14*(t-8),22*n+6*ring(t-8.28),'#ff7a85','#973549');
  burst(c,174,194,t-8.31,.87,51,7);
  return
 }
 const s=t<2.72?t:t-1.43;
 const lift=ease(s,.8,2.47),flip=ease(s,2.8,3.55),pull=pop(s,.22,1.52),bounce=ring(s-2.43);
 const x=174+15*sin(s*1.4)+10*lift,y=345-134*lift-9*bounce+6*sin(s*2.55);
 const y1=318+17*pull-13*bounce,arm=.78*pull;
 H.cord(c,`M${x} ${y} L367 ${137+58*(1-lift)}`,3.9);
 H.glow(c,x,y,128,'#ffeb96',.71-.43*flip);
 move(c,x,y,0,Math.max(.024,abs(cos(flip*PI))),1);
 if(flip<.5)doubleMoon(c,0,0,63,t);
 else{move(c,-119,-148,0,.66);moonSheet(c,t,H);c.restore()}
 c.restore();
 burst(c,x,y,s-2.13,1.1,88);burst(c,x,y,s-3.16,1.2,102);
 ledge(c,427);
 for(const [xc,rx]of [[92,71],[261,54]])circ(c,xc,425,rx,'#632c484d',null,0,10);
 move(c,265,416,-.05);
 const rag='M-67 -9Q-21 -19 53 -8L68 24Q24 16 -52 26Z';
 path(c,rag,grad(c,-14,24,'#71bcf6','#406fa9'),indigo,1.65);
 dash(c,'M-60 -5Q-21 -14 49 -4L60 18Q20 12 -49 21','#ffe2a4');
 heart(c,-19,-1,10,'#ff7581','#892c45');c.restore();
 const hop=arc(s,1.75,2.49),sn=ring(s-2.49,19);
 H.cat(c,0,270-16*lift,332-29*hop+11*sn,52,t,{
  body:1,yaw:-.53,angle:-.21+.17*hop,face:hop>.4?'ooh':lift>.7?'wide':'',look:-1,
  pawL:.36+.45*lift,pawR:hop,lookY:1-2*lift,brow:.9*lift});
 H.cat(c,6,91-8*pull,y1,59,t,{
  body:1,yaw:.53,face:pull>.3?'squint':flip>.42?'ooh':lift>.6?'smile':'',
  lookY:-lift,look:1,angle:-.22*pull+.18*lift,pawR:arm+.22*lift,pawL:.4*lift});
 const hand=arm+.22*lift,angle=-.22*pull+.18*lift,dx=59*(11+hand*25)/50,dy=59*(83-55*hand)/50;
 const gripX=91-8*pull+cos(angle)*dx-sin(angle)*dy,gripY=y1+sin(angle)*dx+cos(angle)*dy;
 H.cord(c,`M-5 414Q83 461 ${gripX} ${gripY} Q${160-17*pull} ${gripY+3-41*arm} ${x-6} ${y+58}`,3.1);
 paw(c,6,gripX,gripY,12,1,hand)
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
function bonnet(c,t,H){
 portrait(c,t,H,'#234e78');
 const impact=ring(t-3.76,13),turn=ease(t,4.31,4.73),flip=ring(t-4.81,16);
 const smack=pop(t,4.38,5.23),snug=ease(t,4.96,5.45);
 const x=180-12*turn+8*flip+21*snug,y=328+25*impact+8*flip-11*snug;
 H.cat(c,8,340-26*turn,350-76*smack+9*snug,87,t,{body:1,yaw:-.86,look:-1,lookY:-1,angle:-.21-.29*smack,face:smack>.82?'squint':t>4.98?'smile':'sly',pawL:.3+smack*.5,reachL:.6*smack,brow:-.49});
 H.cat(c,10,28+20*turn,333-17*turn,82,t,{body:1,yaw:.88,look:1,lookY:-1,face:turn>.6?'smile':'ooh',angle:.12,pawL:.56*turn,talk:pop(t,4.6,5.14)});
 H.cat(c,9,x,y,99,t,{body:1,face:t<3.8?'wide':t<4.06?'squint':t>5.1?'smile':'ooh',angle:-.16*impact+.12*turn-.29*snug,yaw:turn*.75,look:turn,lookY:-1,brow:.8,pawL:.74*turn,pawR:.33+.47*turn,sy:1-impact*.14,sx:1+impact*.13});
 const dropIn=clamp((t-3.45)/.31),dy=178*(1-dropIn**2);
 sock(c,x+20*turn-21*snug,y-94-dy+.11*99*impact,PI-.14-.35*snug+.45*impact,1.76,.24+.61*impact-.98*flip);
 if(smack>.04)paw(c,8,342-132*smack,321-114*smack,19,1,.97*smack);
 burst(c,x,235,t-3.76,.78,104);surprise(c,267,203,t-4.8,-.93);
 move(c,0,14*sin(t*4));
 path(c,'M-5 367Q108 441 368 447V660H-5Z',grad(c,365,610,'#fffbe8','#abdff0','#467ab4'),indigo,3);
 dash(c,'M-5 380Q101 452 368 460','#648cca',2.3,5);c.restore()
}
// Five passengers and a stowaway sock. The hem of the sheet rolls upwards
// at the same point where a tiny nose comes up through the harbour mist.
function laundry(c,t,H){
 if(t>=3.45&&t<5.43)return bonnet(c,t,H);
 const lift=ease(t,.08,.86),swish=ring(t-.66,10),mist=ease(t,7.36,7.97);
 const sniff=pop(t,5.6,6.4)+.71*pop(t,6.55,7.3),rise=44*lift+10*swish;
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
 H.cat(c,12,66,201-5*lift,53,t,{small:true,pawR:.87*lift,look:1,lookY:.4,face:t>.86&&t<3.35?'smile':t>7.6?'squint':t>3.9?'ooh':'',yaw:.62,brow:sniff,angle:.1*lift-.23*sniff});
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
  const f=clamp((t-7.49-abs(j-2)*.048)/.98);
  const y=ht(x)-r-27*hop-13*sniff*(j===2)-136*arc(f,0,1)+182*f*f;
  c.save();c.globalAlpha*=1-ease(f,.18,.82);
  circ(c,x,ht(x)-1,r,'#56457259',null,0,6);
  H.cat(c,7+j,x,y,r,t,{angle:(m-1)*3+.25-.11*j-.38*hop+f*(2-j)*1.66,yaw:.24*(2-j),face:f>0?'ooh':d<0?'smile':hop>.17?'squint':sniff>.2?'wide':'',look:(2-j)*.4,lookY:sniff});
  burst(c,x,y,t-(a+1.17),.51,39,4);c.restore()
 }
 if(t>2.85&&t<3.45){
  const sd=clamp((t-2.85)/.91);
  sock(c,-29+225*sd,169+154*sd-111*arc(t,2.85,3.76),PI*(3*sd)-.1,.78)
 }
 // The line of five tilts towards the breathing hem. The sock flies off
 // when a sneeze turns the sheet into a sail.
 if(t>=5.43&&t<7.65){
  const x=176,y=ht(x)-37-13*sniff;
  sock(c,x,y-26,PI-.3,.65,.23+.4*sin(t*7))
 }
 if(t>=5.43){
  const up=ease(t,5.44,6.2),huff=pop(t,6.23,6.86)+1.21*pop(t,6.84,7.58);
  const sneeze=ease(t,7.36,7.72),gust=ring(t-7.61,11),drift=ease(t,7.84,8.97);
  const x=181+sin(t*4)*4-47*drift,y=472-61*up-11*huff-93*sneeze+21*gust;
  c.save();c.globalAlpha*=up;
  for(let j=0;j<4;j++){
   const dy=12*sin(t*2+j)-25*gust;
   H.cloud(c,-15+j*125+(j-1.5)*58*drift,y+58+dy+j%2*14+(j>1?drift*87:0),147)
  }
  H.glow(c,x,y,110,'#fff6b8',.43+.24*huff);
  move(c,x,y,.09*sin(t*6),(.67+.66*up+.19*huff+1.15*sneeze)*(1-.21*gust),(.8+.52*up+1.03*sneeze)*(1+.28*gust));
  for(const d of [-1,1]){
   circ(c,13*d,9,17,'#fff9da',null,0,11);
   for(let j=0;j<3;j++)line(c,d*20,8+j*3,d*(35+j*5),3+j*7+(j-1)*huff*2,'#704359b5',1.8)
  }
  path(c,'M-10 -2C-11 -9 10 -10 10 -2Q8 6 0 7Q-8 6 -10 -2',grad(c,-6,7,'#fe9698','#c84765'),edge,1.8);
  circ(c,-4,-3,2,'#fff4ca');c.restore();c.restore();
  burst(c,x,y,t-6.14,.67,54,7);
  if(sneeze){
   c.save();c.globalAlpha*=sneeze;
   for(let i=0;i<3;i++)H.cloud(c,i*138+17*sin(i+t),430+14*i,148);
   c.restore()
  }
  if(t>=7.65){
   const f=clamp((t-7.65)/1.35),flying=arc(t,7.65,9);
   const xx=177+150*f-44*sin(f*PI),yy=264+49*f-128*flying;
   sock(c,xx,yy,PI+f*7.75,1.18-.9*f,.6*sin(f*15));
   for(let j=0;j<6;j++)glint(c,xx-32*sin(j*7+f)-8,yy+j*9,6*flying,cream);
   burst(c,181,244,t-7.68,.68,106,12);
   H.glow(c,322,327,102,'#ffda79',.87*ease(t,8.15,8.45));
   glint(c,322,327,21*ease(t,8.12,8.35),cream)
  }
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
// The answering wave: first a glimpse through glass, then the reverse shot.
// The far tip of the wet tail drags behind the curl at the base.
function spyglass(c,t,H){
 const settle=ease(t,2.56,3.63);
 portrait(c,t,H,'#162758');
 const sea=grad(c,322,521,'#71d1da','#396ca4','#122051');
 c.fillStyle=sea;c.fillRect(0,365,360,275);
 for(let j=0;j<9;j++){
  const x=j*53%351-11,y=371+j*8;
  line(c,x+7*sin(t*5+j),y,x+29,y,'#a7f2ec9f',3)
 }
 const x=208+67*settle+8*sin(t*3),y=380+82*settle+9*sin(t*4);
 move(c,x,y,.068*sin(t*3)+.08*(1-settle),2.29-.18*settle);
 sail(c,t,H);c.restore();
 H.glow(c,258,182,256,'#fff492',.22);
 const r=154+6*settle;
 const p=new Path2D();p.rect(0,0,360,640);
 p.moveTo(180+r,285);p.arc(180,285,r,0,2*PI);
 c.save();c.fillStyle='#151638f2';c.fill(p,'evenodd');c.restore();
 circ(c,180,285,r,null,'#260f38',18);
 circ(c,180,285,r,null,grad(c,120,433,'#ffde93','#e97f4c','#913752','#d9895e'),10);
 c.save();c.setLineDash([3.6,6.5]);circ(c,180,285,r,null,'#fff2ba',2.1);c.restore();
 path(c,'M53 229Q72 178 122 159',null,'#fffbe780',9);
 path(c,'M135 154Q145 149 153 150 M303 342Q311 331 311 321',null,'#fffbe780',6);
 burst(c,149,225,t-3.34,.81,68);spray(c,149,225,t-3.39,.84,54,6)
}
function signal(c,t,H){
 portrait(c,t,H,'#20356c');
 H.glow(c,350,237,247,'#ffdc72',.57);
 const wave=pop(t,5.47,6.3)+pop(t,6.27,7.08),hop=arc(t,5.59,6.16)+.7*arc(t,6.36,6.95);
 const blink=pop(t,5.39,5.59)+pop(t,7.05,7.36),sidestep=ease(t,5.34,6.9);
 const x=105+55*sidestep,y=297-35*hop+12*(ring(t-6.16)+ring(t-6.95));
 ledge(c,452);circ(c,x,450,70-hop*22,'#6e304669',null,0,8);
 H.cat(c,18,x,y,86,t,{body:1,yaw:.65,look:1,lookY:-.37,
  face:t<5.68?'wide':t<6.95?'joy':'twinkle',blink,brow:.77-.94*wave,
  pawR:.45+.55*wave,reachR:.8*wave,pawL:.19+.67*hop,angle:.13-.46*wave,
  talk:wave,earR:.8*ring(t-5.83),earL:.7*ring(t-6.61)});
 for(const [j,a]of [[0,5.84],[1,6.61]]){
  const p=clamp((t-a)/1.1);
  if(p>0&&p<1){
   const xx=222+98*p+8*sin(p*PI*2),yy=217-107*p;
   H.glow(c,xx,yy,58,'#ffdb77',.6*sin(PI*p));
   heart(c,xx,yy,(j?21:15)*sin(PI*p)**.63,'#ff7d82','#9e3852')
  }
 }
 surprise(c,249,218,t-5.84,-.74)
}
function starBath(c,t,H){
 // The reflection in the saucer sits behind the lip. After a sip the little
 // star shakes its points dry, leaving a tiny rainbow of flying droplets.
 portrait(c,t,H,'#344372');
 const jump=arc(t,11.22,12.15),dip=ring(t-12.15,16);
 const twirl=ease(t,11.31,12.12),shake=ring(t-12.73,26),up=ease(t,12.41,13.04);
 const y=341-130*jump+56*dip-24*up+5*sin(t*3),x=146+65*sin(PI*twirl)*cos(PI*twirl)+15*shake;
 pots(c,22,312,98);pots(c,317,338,82);
 H.cat(c,18,264,205+21*dip,79,t,{angle:-.24+.22*dip,yaw:-.57,look:-1,lookY:1-jump,face:t<12.15?'twinkle':t<12.38?'squint':'smile',brow:.78,earL:shake,pawL:.64});
 pots(c,301,328,96);
 ledge(c,454);saucer(c,180,385,1.79);
 if(t>12.15&&t<13.28){
  const p=clamp((t-12.15)/1.13);
  circ(c,180,386,130*p,null,'#effff6',3*(1-p),26*p)
 }
 H.glow(c,x,y,118,'#ffec78',.91);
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
 spray(c,146,376,t-12.15,.86,86,9);
 burst(c,x,y,t-12.73,1.28,103,10)
}
function sail(c,t,H){
  line(c,8,3,8,-148,indigo,6);
  path(c,'M14 -141Q91 -79 81 -21Q51 -35 15 -23Z',grad(c,-155,-14,'#fff8df','#ffc483'),edge,2.4);
  dash(c,'M20 -127Q80 -71 75 -29Q50 -42 21 -30Z','#bd7548',1.5);
  path(c,'M6 -146Q-18 -159 -41 -138Q-19 -140 6 -119Z','#f86964',edge,2);
  H.basket(c,-12,-50,108);
  const emerge=ease(t,2.76,3.55)+.21*ring(t-3.49,13);
  if(emerge>0){
   const twitch=sin(t*8)*.84+.53*ring(t-4.59,15);
   move(c,-32,-61,-.11*emerge,emerge,emerge);
   const tail=new Path2D(`M5 0C-38 -4 -38 -36 -22 -42C-7 -49 ${-8+twitch*11} -34 ${-12+twitch*21} ${-55+sin(t*8-2)*4}`);
   path(c,tail,null,'#1a4e59',20);
   path(c,tail,null,'#6bcfb5',15);
   c.save();c.lineCap='butt';dash(c,tail,'#399389',14,6);c.restore();
   path(c,'M-25 -15Q-31 -24 -26 -31',null,'#aff5ce',2.6);c.restore()
  }
  circ(c,0,21,96,'#16306859',null,0,10);
  path(c,'M-103 -27Q-8 -15 103 -31Q81 21 49 24H-57Q-87 19 -103 -27Z',grad(c,-27,24,'#f9a150','#ae3e4c'),edge,2.6);
  path(c,'M-101 -24Q1 -12 100 -28',null,'#ffeda4',6);
  for(let j=-1;j<2;j++){circ(c,j*46,0,10,gold,edge,2);circ(c,j*46,0,6,'#34436a');circ(c,j*46-2,-2,2,cream)}
}
function lamp(c,t,H){
 if(t>=2.56&&t<5.32)return spyglass(c,t,H);
 if(t>=11.22)return starBath(c,t,H);
 if(t<2.56){
  const sweep=ease(t,.15,1.75),push=ease(t,1.75,2.56);
  move(c,-67*push,-65*push,0,1+.28*push);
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
  move(c,lightX,lightY,-.43+.88*sweep);
  const b=c.createLinearGradient(0,0,320,0);b.addColorStop(0,'#fff6aee3');b.addColorStop(.7,'#fffaae55');b.addColorStop(1,'#fff5aa00');
  path(c,'M0 -6L335 -97V99L0 6Z',b);c.restore();
  H.glow(c,lightX,lightY,83,'#fff384',.99);glint(c,lightX,lightY,23+6*sweep,'#fff9cf');

  ledge(c,438);
  circ(c,98,438,68,'#98283851',null,0,12);
  H.cat(c,18,97,333-8*pop(t,1.58,2.4),57,t,{body:1,yaw:.74,brow:sweep,talk:pop(t,.27,1.7),face:t<1.4?'gentle':'ooh',angle:.15,look:1,lookY:-.9,pawR:sweep*.93,reachR:.67*sweep});
  c.restore()
 }else if(t<8.64)signal(c,t,H);
 else{
  move(c,123*(1-ease(t,8.12,10.2)),0);ledge(c,387);
  pots(c,171,320,54);pots(c,65,334,48);pots(c,305,343,38);
  const n=ease(t,9.17,10.24);
  H.cat(c,18,265,339-92*n,49,t,{face:t>10.85?'twinkle':'',angle:-.22,yaw:-.54,look:-1,lookY:.95,pawL:.8*n,brow:n});
  pots(c,261,336,53);
  move(c,181,403);
  saucer(c,0,0,.97);
  const shine=ease(t,10.12,10.91),up=ease(t,10.37,11.21);
  H.glow(c,0,-37*up,101,'#fff491',shine*.87);
  H.star(c,0,-37*up+4*sin(t*3),2+shine*28,.12*sin(t*3));
  burst(c,0,-34,t-10.79,1.36,79);c.restore();c.restore()
 }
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
function hangingDrop(c,t,H){
 portrait(c,t,H,'#13516a');
 const lean=ease(t,2.58,3.32),whoops=ring(t-3.83,14);
 const shiver=pop(t,4.11,4.83),toss=ease(t,4.64,4.95),flick=ring(t-4.86,16);
 const x=81+58*lean+8*sin(t*27)*shiver+11*toss,y=374-31*lean+34*whoops+24*shiver-26*flick;
 H.cat(c,27,x,y,119,t,{
   body:1,yaw:.67-.62*lean,look:1,lookY:-1,face:t<3.8?'twinkle':t<4.13?'squint':t<4.57?'ooh':t<4.98?'squint':'wide',
   brow:lean,tilt:-.09-.16*flick,earR:whoops-.4*shiver+.65*flick,pawL:.84*shiver,pawR:.74*shiver,talk:shiver});
 const fall=clamp((t-3.37)/.46),bend=14*pop(t,2.95,3.51)-20*ring(t-3.37,12);
 move(c,222,135+bend,.1+bend*.007);
 const leaf='M-275 -83C-185 54 -87 -22 1 4C-76 -115 -180 -49 -275 -83Z';
 path(c,leaf,grad(c,-79,15,'#e1ef85','#7dd582','#278e78'),'#125a63',3);
 texture(c,leaf,-266,-84,268,104);
 path(c,'M-257 -69C-134 -4 -84 -38 -3 1',null,'#448463',4);
 dash(c,'M-173 -42Q-82 -63 -19 -14','#eeffa5',2.1,5);c.restore();
 const fly=clamp((t-4.87)/.48);
 const dx=fall<1?223:x+82+72*fly;
 const dy=fall<1?164+bend+67*fall*fall:y-111+9*whoops-85*arc(fly,0,1)-21*toss;
 move(c,dx,dy,.1*sin(t*4)-.33*shiver,.99+.48*whoops);
 drop(c,0,0,22,1+.38*pop(t,3.12,3.55)-.46*whoops+.18*shiver);
 c.restore();surprise(c,270,232,t-3.81,-.74);
 if(t>4.87)spray(c,x+74,y-103,t-4.87,.57,67,4)
}
function solo(c,t,H){
 portrait(c,t,H,'#106277');
 const push=ease(t,5.11,5.79);
 const fall=clamp((t-5.12)/.76),ding=pop(t,5.79,6.17);
 const a=pop(t,6.63,6.97),b=pop(t,6.92,7.3),tail=ring(t-7.19);
 const moveIn=ease(t,5.13,6.7),zx=63+112*moveIn;
 const x=zx+9*tail,y=284+14*(a+b)-11*pop(t,7.11,7.86);
 H.cat(c,27,x,y,79,t,{body:1,yaw:1-moveIn,look:1-.92*moveIn,lookY:-1+fall*2,face:t<5.99?'wide':t<6.44?'ooh':t<7.11?'sly':'joy',tilt:.12-.23*a+.21*b,walk:moveIn<1?t:undefined,pawL:.24,pawR:.32,brow:.8-.96*(a+b),talk:pop(t,7.06,7.66)});
 ledge(c,457);
 keys(c,180,396,1.69,[0,0,a,b,ding,0]);
 const touch=ease(t,6.26,6.59);
 if(touch>0)for(const i of [-1,1]){
  const press=i===1?b:a;
  paw(c,27,180+i*28,346+28*touch+29*press-11*tail,18*touch,i,.28*press)
 }
 if(fall<1){
  const xx=226+35*fall,yy=117+282*fall*fall;
  H.glow(c,xx,yy,69,'#fffca6',.55*push);drop(c,xx,yy,18,1+.52*fall)
 }
 spray(c,261,397,t-5.88,.74,87,8);
 for(const [index,at] of [[1,5.88],[-1,6.79],[1,7.09]]){
  const u=t-at,xx=at===5.88?261:180+index*30;
  song(c,xx,381,u,index,1.03,index===1?'#ffdb66':'#ff9388');
  burst(c,xx,390,u,.85,61,8)
 }
}
function garden(c,t,H){
 if(t>=5.12)return solo(c,t,H);
 if(t>=2.47)return hangingDrop(c,t,H);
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
 const bell=hit.reduce((p,a)=>p+pop(t,a-.19,a+.23),0);
 const stretch=pop(t,2.28,3.54)*.48+.145*sin(t*8);
 const x=312+3*sin(t*5),y=184+bend*1.28+stretch*18;
 drop(c,x,y,9+3*ease(t,1.96,3.28),1+stretch);
 ledge(c,427);
 H.cat(c,27,59,333-11*bell,54,t,{body:1,yaw:.57,look:1,lookY:-1,tilt:.1+.17*bell,face:bell>.62?'ooh':'twinkle',pawR:bell*.8});
 keys(c,240,382,1,[0,0,0,0,0,0]);
 saucer(c,75,413,.69);
 H.cord(c,'M-8 438Q31 418 74 417Q126 414 155 450',3.4);
 for(let i of [-1,1])H.star(c,74+21*i,406+i*4*sin(t*2),11+i*2*cos(t*3),.17*i)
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
function wind(c,t,H){
 portrait(c,t,H,'#654574');
 const flutter=ring(t-.63,14),gust=ease(t,.38,1.57),swirl=pop(t,.56,1.6);
 const x=164+118*gust-81*swirl,y=391-235*gust-48*swirl-17*flutter;
 H.cat(c,28,147+36*gust,315-24*swirl,101,t,{body:1,yaw:.76*gust,
  look:gust*2-1,lookY:1-2*gust,tilt:.24*swirl-.09,face:t<.63?'gentle':t<.81?'squint':'ooh',brow:gust,
  pawL:.52*swirl,pawR:.82*swirl,reachR:swirl});
 keys(c,180,433,1.82,[0,0,0,0,0,0]);
 for(let i=0;i<4;i++){
  const a=clamp((t-.23-i*.14)/1.07);if(!a||a===1)continue;
  move(c,-96+a*553,255+44*i-100*a,-.29);
  c.save();c.globalAlpha*=sin(a*PI)*.6;
  path(c,'M-95 19C-26 23 52 -43 67 -8C73 13 43 20 45 -4M83 -7Q88 -9 104 -8',null,cream,2.7);
  c.restore();c.restore()
 }
 move(c,x,y,-.06+.36*flutter+gust*5.77,1.64-.81*gust,1.67-1.02*gust-.47*swirl);
 stamp(c,'score',-65,-39,130,78,score);c.restore();
 surprise(c,64,236,t-.71,.89)
}
function duet(c,t,H){
 portrait(c,t,H,'#654172');
 const a=pop(t,3.71,4.1),b=pop(t,4.06,4.43),push=ease(t,3.48,4.65);
 const x=78+16*push,y=324-14*a+8*b;
 ledge(c,450);circ(c,258,449,86,'#75394554',null,0,11);
 H.cat(c,37,258,280+7*a-19*b,89,t,{body:1,look:-1,yaw:-.63,lookY:.6,pawR:.57*b,pawL:.83*b,tilt:-.26+.17*b,brow:.42,face:b>.1?'joy':'twinkle',talk:b});
 H.cat(c,28,x,y,89,t,{body:1,look:1,yaw:.54,lookY:-.76,hidePawL:true,hidePawR:true,tilt:.14-.31*a,face:a>.1?'music':b>.1?'smile':'wide',talk:a});
 keys(c,112,415,1.48,[0,a,b,0],4);
 paw(c,28,89,386+34*a,18,-1,.17);paw(c,28,139,386+34*b,18,1,.17);
 song(c,148,276,t-3.88,1,.89,'#ff968a');song(c,212,222,t-4.18,-1,1.2);
 burst(c,141,399,t-4.2,.61,61,5)
}
function paperBoat(c){
 path(c,'M-50 -9L-24 -1L-5 -43L19 -1L50 -10L26 19L-29 18Z',grad(c,-40,21,'#fff4bc','#fff0c8','#feb55f'),edge,2.6);
 path(c,'M-24 -1L-4 -43L2 0Z','#ee8f55',edge,1.8);path(c,'M-47 -8Q-2 4 48 -10',null,edge,2);
 note(c,-5,9,8,0,'#875063')
}
function fold(c,t,H){
 portrait(c,t,H,'#57427d');
 // The two corners hinge into a crease. The back flap flips through
 // the centre line and becomes a sail. The last fold makes the keel.
 const a=ease(t,6.82,7.22),b=ease(t,7.31,7.67),s=ease(t,7.53,7.93);
 const down=clamp((t-7.86)/.7),wet=ring(t-8.56,12),float=ease(t,8.56,9.74);
 c.fillStyle=grad(c,370,560,'#51afb5','#377bab','#243b71');c.fillRect(0,365,360,275);
 for(let i=0;i<19;i++){
  const x=i*98%361+9*sin(t*2+i),y=370+i*9%81;
  line(c,x,y,x+6+i%4*9,y,i%3?'#74d5d4':'#ffee9b',2)
 }
 const x=180+22*sin((t-6.7)*4)+124*float,y=233+24*ring(t-6.75)+23*ring(t-7.35)-19*arc(t,7.77,8.56)+144*down*down+33*wet;
 const size=2.02-.38*down;
 move(c,x,y,.12*sin(t*4)-.16*wet,size);
 if(s<1){
  // The visible print stays attached to the unfolded portion of the page.
  const p=new Path2D(`M${-57+52*a} ${-31-12*b} L${57-62*a} ${-31-12*b}L${57-7*b} ${-9*b}L${56-30*s} ${29-10*s} L${-53+24*s} ${28-10*s}L${-56+6*b} ${-9*b}Z`);
  path(c,p,grad(c,-44,31,'#fff4bc','#fff0c8','#feb55f'),edge,2.4);
  c.save();c.clip(p);page(c,t);c.restore();
  for(const side of [-1,1]){
   move(c,-5,0,0,side,1);
   const x=side===1?62:52;
   const flap=new Path2D(`M0 ${-31-12*b} L${x*(1-a*1.14)} ${-31+52*a}L${x*(1-.58*b)} ${-2*b}Z`);
   path(c,flap,grad(c,-43,24,'#fff4c9','#ffa456'),edge,1.7);c.restore()
  }
  move(c,0,0,0,1,b>.48?b:.48);
  c.globalAlpha*=b;
  path(c,'M-50 -9Q0 2 50 -10L26 19L-29 18Z',grad(c,-9,20,'#fff0c8','#fca648'),edge,2.1);
  note(c,-5,9,8,0,'#875063');c.restore()
 }else paperBoat(c);
 c.restore();
 burst(c,x,y,t-7.62,.99,112,8);
 spray(c,x,393,t-8.56,.69,69,10);
 if(down===1){
  const v=ease(t,8.56,9.23);
  circ(c,x,408,85+54*v,null,'#aef5ec',2,7+8*v);
  H.glow(c,x-88,396,57,'#ffef82',.85*v);
  H.star(c,x-88,396-17*arc(t,8.62,9.31),15*v,t*.87)
 }
}
function mill(c,time,H){
 if(time<1.58)return wind(c,time,H);
 if(time>=3.49&&time<4.68)return duet(c,time,H);
 if(time>=6.78)return fold(c,time,H);
 const t=time-1.6;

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
 H.cat(c,37,224,363-most*6,41,time,{yaw:-.5,talk:most,face:most>.13?'music':'',angle:.11*sin(t*4),look:-.84,pawL:most*.86,pawR:most*.7});
 box(c,170,391,108,20,8,grad(c,390,412,'#ffe38d','#d67447'),edge,2.2);
 H.star(c,224,401,11);
 move(c,224,217);
 circ(c,0,0,22,'#fbbe4f',edge,2.8);
 move(c,0,0,rot);H.star(c,0,0,15);c.restore();c.restore();
 const release=ease(time,6.31,6.78);
 const x=224-wing*cos(rot)-119*release,y=217-wing*sin(rot)-58*release,size=.94-.51*(1-cos(rot))*.5+1.52*release;
 move(c,x,y,-.07+.24*sin(rot),size,Math.max(.08,size*(.59+.41*cos(rot)+.71*release)));
 page(c,time);c.restore();
 H.cat(c,28,81,351-4*most,56,time,{small:true,talk:most,yaw:.6,face:t>5?'smile':'',look:1,lookY:-.4,angle:.12*sin(t*4)});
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
 const a=clamp((t-4.2)/.7),b=clamp((t-4.9)/.9),d=clamp((t-5.8)/1.13);
 const x=141-44*a+166*b-396*d,y=75+190*a*a-120*arc(b,0,1)+21*b-128*arc(d,0,1)-6*d;
 const bounce=ring(t-4.9,16)+ring(t-5.8,16);
 move(c,x,y+22*bounce,.23-.5*a+2*PI*(b-d),1+.21*bounce,1-.21*bounce);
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
  move(c,x,y,.1*sin(t*3.4)+.13+.17*(1-fx)-.23*brake+.29*stop);
  H.cat(c,45,-4,-57-11*tumble,52,t,{face:t<.85?'twinkle':t<2?'smile':t<2.84?'ooh':t<3.12?'squint':'wide',yaw:.46-brake,look:1-2*brake,lookY:-brake,earL:stop,pawR:.7+.36*sin(t*6),tailSide:-1});
  H.basket(c,0,0,170);
  for(let j=0;j<2;j++){
   const lift=arc(t,2.78+j*.13,3.69+j*.14);
   move(c,-54+34*j-26*lift,-19-4*j-12*tumble-(61+45*j)*lift,.14-.25*j+1.8*lift);
   circ(c,0,2,21,grad(c,-12,14,'#ffe7a1','#f1913f','#ac483c'),edge,1.9,13);
   for(let k=-1;k<=1;k++)line(c,-3+k*8,-5,1+k*8,3,'#ffe9a7',3.4);c.restore()
  }
  const fly=clamp((t-2.98)/1.31);
  bag(c,44-fly*97,-4-328*(1-(1-fly)**2),-.18-4*fly,.49+.38*fly,H);
  paw(c,45,-3,-19,13,-1,.22);c.restore();
  spray(c,bx,by,t-2.2,.69,39,5);
  surprise(c,x-42,y-106,t-3.17,.75)
 }else{
  const reveal=ease(t,4.32,5.46),fly=ease(t,4.97,7.21),settle=ease(t,7.24,8.18);
  const run=ease(t,6.39,8.16),load=pop(t,8.39,8.89);
  const jump=arc(t,8.88,9.94),tap=pop(t,9.16,9.86),land=ring(t-9.94,15);
  // Follow the kitten into the final shot. Hold the bell in frame.
  const dolly=ease(t,7.84,9.34);
  move(c,-40*dolly,-82*dolly+98*(1-reveal),0,1+.24*dolly);
  ledge(c,436);bell(c,t);
  const sx=-81+171*run+48*jump+7*land,sy=326+19*load-66*jump+21*land;
  circ(c,sx,430,54-18*jump,'#68294353',null,0,9);
  H.cat(c,45,sx,sy,59,t,{body:1,angle:-.08+.18*load-.16*jump,look:1,lookY:-.8+1.75*pop(t,7.11,8.31),yaw:.74,
   tailSide:-1,walk:run<1?t:undefined,pawR:.11+.89*tap,reachR:tap,pawL:.84*jump,earR:land,
   face:t<7.5?'ooh':load>.5?'squint':jump>.4?'joy':t>9.94?'smile':'twinkle',brow:.4-load});
  const x=-56+213*fly+44*settle+6*ring(t-7.2,9)-24*pop(t,6.33,7.18),
    y=222+128*fly-58*sin(PI*fly)+30*settle+11*ring(t-7.21,8),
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
