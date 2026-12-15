/* Two bookends of the story. The two knots always belong to the player. */
const Bookends=(()=>{
'use strict';
const {draw,circ,line,box,grad,heart,glint,weave,paw}=Art;
const {cat,bird,star,cloud,basket,cord,glow}=Thread;
const {PI,sin,cos}=Math;
const cut=a=>Math.max(0,Math.min(a,1));
function ease(x,a,b){const f=cut((x-a)/(b-a));return f*f*(3-2*f)}
const bump=(x,a,b)=>sin(PI*cut((x-a)/(b-a)))**2;
function at(c,x,y,r,fn,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r);fn();c.restore()
}
function seam(c,p,w=1.6,col='#fff2c7'){
 c.save();c.setLineDash([3,4]);draw(c,p,null,col,w);c.restore()
}
function cushion(c,x,y,w,tilt=0){
 at(c,x,y,w/154,()=>{
  const face='M-72 -24Q-81 -42 -60 -35Q-46 -30 -30 -32Q2 -38 34 -32Q56 -29 65 -35Q82 -41 73 -21Q68 -7 74 13Q86 41 63 32Q54 27 30 31Q-7 38 -51 29Q-58 28 -68 33Q-85 39 -76 19Q-69 6 -72 -24Z';
  draw(c,face,grad(c,-35,36,'#fffde1','#fff1bb','#f8bd87','#ce755e'),'#873e50',2.8);
  c.save();c.clip(new Path2D(face));weave(c,-80,-38,160,76,.39);c.restore();
  c.save();c.scale(.91,.84);seam(c,face,1.55,'#bb6355');c.restore();
  draw(c,'M-61 -16Q-48 -28 -7 -26M53 -18L64 -24M-65 22L-58 17',null,'#fffbe7',3);
  heart(c,0,0,12,'#e86267','#9e454f')
 },tilt)
}
function table(c,y){
 c.save();c.translate(0,y);
 draw(c,'M-6 0Q180 -30 366 0V100Q233 158 -6 100Z',grad(c,-17,97,'#86dcd1','#5087a4','#263f70','#192a55'),'#283850',3);
 draw(c,'M-5 22Q175 -3 365 22',null,'#17344b',15);
 draw(c,'M-5 19Q175 -6 365 19',null,'#ef7472',10);
 seam(c,'M-5 18Q175 -7 365 18',1.7);
 for(let i=0;i<11;i++){
  const y=32+(i-5)**2*.45,x=10+34*i;
  glint(c,x,y,4.2,'#ffeda9');glint(c,x+10,y+5,1.8,'#ffd286');
 }
 c.restore()
}
function knots(c,x,y,r){
 for(let j=0;j<2;j++)at(c,x+j*14*r,y,r,()=>{
  circ(c,0,0,5.3,'#ef455a','#902f45',1.4);draw(c,'M-3 -3Q0 -1 -1 3M0 -4Q3 -3 3 0',null,'#ffb798',1.3)
 })
}
function gust(c,t,begin,dir){
 const v=cut((t-begin)/1.24);
 if(!v||v===1)return;
 c.save();c.globalAlpha*=sin(v*PI);c.translate(dir>0?-200+580*v:550-580*v,205+62*cos(PI*v));c.scale(dir,1);
 draw(c,'M-170 20Q-114 -9 -36 11C56 34 23 -31 7 0Q-3 22 65 6Q89 0 134 17M-85 18Q-38 19 -20 30M35 17Q109 7 149 36',null,'#fffbdeac',2);
 c.restore()
}
// The open window is a recurring set. Foreground curtains pull against
// the wind. Moving folds share a pivot, so the hem lags behind the fabric.
function windowSeat(c,t,wind=0){
 const wood='#653048';
 for(const side of [-1,1])at(c,side<0?0:360,0,1,()=>{
  c.scale(-side,1);
  draw(c,'M-10 -30H206V40Q55 54 24 258V478H-10Z',grad(c,30,410,'#54294b','#dc6559','#ffae66','#96435a'),wood,5);
  draw(c,'M173 47Q24 76 22 242V420',null,'#ffcd7e',7);
  const tilt=sin(t*2)*.026+wind*(.08+.13*sin(t*7+side));
  c.rotate(-tilt);
  const d='M-45 -46L84 -34Q124 97 48 234C27 278 71 313 11 395L-45 415Z';
  draw(c,d,grad(c,0,391,'#78274e','#d13d55','#f76b57','#bc3551','#64264b'),wood,3);
  draw(c,'M55 -2Q98 74 32 220Q74 73 32 -6M8 290Q43 346 1 378Q19 338 8 290','#ffb16b88');
  draw(c,'M72 -9Q123 78 40 236',null,'#ff9b67',4);
  seam(c,'M65 -10Q116 75 33 234',2,'#ffd985');
  draw(c,'M-16 218Q4 234 45 228L43 242Q22 255 -4 239Z','#ef9a44',wood,2);
  star(c,40,236,13,t*.1);
  c.save();c.translate(39,238);c.rotate(.2*sin(t*3+side)-wind*.68);
  line(c,0,0,0,36,'#ffbf57',2.7);circ(c,0,36,4,'#ffe094',wood,1.5);
  draw(c,'M-1 40L-7 57Q-1 62 6 57L1 40','#ffb34f',wood,1.6);c.restore()
 });
 draw(c,'M-5 403Q185 385 365 403V651H-5Z',grad(c,394,580,'#ffc886','#ae4e57','#472650','#1e234a'));
 table(c,410);
 glow(c,169,374,221,'#ffbf73',.24)
}
function invitation(c,x,y,r,turn,flip=0){
 at(c,x,y,r/64,()=>{
  c.scale(Math.max(.04,Math.abs(cos(flip*PI))),1);
  glow(c,0,0,112,'#ffb757',.48);
  star(c,0,0,63,0);
  if(flip>.5)cushion(c,0,3,60,-.06);
  else{
   circ(c,0,8,12,'#f56e59','#9c3c49',2,10);
   for(let i=-1;i<2;i++)circ(c,14*i,-13+6*i*i,5.2,'#f56e59','#9c3c49',2,6.6);
   glint(c,23,6,5,'#fffce5')
  }
 },turn)
}
function flash(c,x,y,t,color='#fff3ae'){
 if(t<=0||t>1)return;
 c.save();c.globalAlpha*=sin(t*PI);
 for(let k=0;k<9;k++){
  const a=PI*2*k/9,r=30+t*(52+8*(k%3));
  glint(c,x+cos(a)*r,y+sin(a)*r,3+7*(k%2),color)
 }
 c.restore()
}
function roof(c,x,y,s,idx){
 at(c,x,y,s,()=>{
  const edge='#262649',v=idx%3;
  const d='M-93 -2Q-70 -3 -14 -54Q2 -69 16 -54Q71 -4 93 -2Q101 8 92 9Q0 16 -92 9Q-102 7 -93 -2Z';
  box(c,27,-64,22,75,3,'#96506a',edge,3);box(c,23,-73,30,15,4,'#fa8369',edge,3);
  box(c,-71,0,142,270,3,grad(c,0,170,'#d69480','#97567a','#423a6a'),edge,3);
  draw(c,d,grad(c,-57,13,['#e68083','#57cbc0','#9990ea'][v],['#b44968','#436898','#66558e'][v],'#563861'),edge,3);
  for(let j=0;j<3;j++){
   c.save();c.clip(new Path2D(d));c.translate(0,-8-16*j);
   draw(c,'M-63 0Q-48 8 -36 0Q-24 8 -12 0Q0 8 12 0Q24 8 36 0Q48 8 63 0',null,'#ffd1a269',2.6);c.restore()
  }
  circ(c,0,-18,16,'#ffc75c',edge,3);
  for(let k=-1;k<=1;k++)box(c,k*41-12,26,24,45,10,'#ffcf77',edge,3);
  line(c,0,-33,0,-2,edge,3);line(c,-15,-18,15,-18,edge,3);
  glow(c,0,-18,51,'#ffb25d',.4)
 })
}
function rooftops(c,t){
 const travel=t*185,hop=sin(t*4);
 for(let k=0;k<2;k++){
  let s=k?.98:.58;
  for(let j=0;j<10;j++){
   const x=180*j*s-travel*s*(k?1.55:.72);
   if(x< -110||x>473)continue;
   roof(c,x,325+74*k+32*sin(j*31+k)+8*hop,s,j+k)
  }
 }
 gust(c,t,.13,1);gust(c,t,1.45,1);
 for(let j=0;j<18;j++){
  let x=(t*188+91*j)%570-102;
  let y=137+(j%7)*24+31*sin(j+t*3);
  star(c,x,y,6+2*(j%4),t*4+j)
 }
 const dive=ease(t,1.94,3.38);
 const x=136+28*sin(4*t)+63*dive,y=205+38*sin(4*t+.7)+72*dive;
 bird(c,x-105-123*dive,y+44+12*hop,34+13*t,t,-.35*hop);
 invitation(c,x,y,30+13*t+254*dive**5,-.27+t*4.1)
}
function prologue(c,t){
 if(t<3.15){
  const wind=ease(t,1.85,2.9),lift=ease(t,2.29,3.05),dip=bump(t,1.6,2.36);
  windowSeat(c,t,wind);
  Art.yarn(c,65,386,27,.14*wind);
  for(let j=0;j<12;j++){
   const v=ease(t,.06*j,.06*j+.5),u=ease(t,2.55-j*.028,3.65-j*.059);
   if(!v||u>=1)continue;
   at(c,228+8*sin(j*4)+u*215+wind*7*sin(9*t+j*.8),381-9*j-289*(1-v)-166*sin(u*2),1,()=>{
    c.scale(1,.38+.62*(1-v+u));star(c,0,0,48,.25*j+.34*wind+u*4.5)
   })
  }
  const y=316+8*sin(5*t)+31*dip-105*lift;
  bird(c,105+26*dip+53*lift,y,81,t,.12*sin(5*t)+dip*.47-.72*lift);
  if(t>2.15)for(let k=0;k<6;k++){
   const f=ease(t,2.18+k*.072,3.13+k*.06);
   if(f)invitation(c,220+157*f+(k-2)*45*f,261-f*(172+75*sin(k)),27+24*f,k+3*f)
  }
  gust(c,t,1.93,1);
  return
 }
 if(t<6.5){rooftops(c,t-3.15);return}
 if(t<11.36){
  // One invitation lands on the tip of a sleeping nose. Inhale twice.
  const s=t-6.5,down=ease(s,0,1.27),breath=bump(s,1.68,2.38)+bump(s,2.44,3.26);
  const push=ease(s,1.3,2.46),wind=bump(s,3,4.1);
  const recoil=bump(s,3.13,3.62),flight=ease(s,3.23,4.7),spring=bump(s,3.41,4.05);
  const y=295+5*cos(t*2.4)-13*breath+31*recoil-24*spring;
  at(c,180,301,1+.44*push-.59*ease(s,3.23,3.92),()=>{
   c.translate(-180,-301);windowSeat(c,t,wind);
   cushion(c,180,390,275,-.036);
   cat(c,0,180,y,115,t,{sleep:s<1.36,face:s<1.7?'open':s<3.65?'ooh':'twinkle',
    lookY:1-2*flight,brow:1,blink:Math.max(breath*.86,recoil),look:sin(t*2)*.11,
    talk:.11+.77*breath,scaleY:1+.11*breath-.24*recoil,scaleX:1-.07*breath+.16*recoil,
    tilt:.04*sin(t*2)-.1*breath+.17*spring,earL:.29*recoil,earR:-.22*recoil,pawL:spring*.66,pawR:spring*.68});
   const x=180-87*(1-down)*cos(s*5)+36*flight;
   invitation(c,x,y+9-267*(1-down)-202*flight-13*bump(s,1.23,1.57),28+46*flight,(1-down)*4+.15*breath+flight*6.3);
   flash(c,180,299,(s-3.18)*1.42)
  });return
 }
 if(t<13.85){
  const s=t-11.36,flip=ease(s,.47,1.22),w=ease(s,1.97,2.49);
  glow(c,180,270,233,'#ffac63',.62);
  for(let j=0;j<18;j++){
   const a=j*2.4+.16*t,r=111+4*j+9*sin(t*3+j);
   glint(c,180+cos(a)*r,270+sin(a)*r,5+4*cos(j+t*2),'#fff6b3')
  }
  invitation(c,180+306*w,265+9*sin(t*3)-93*w,142+14*flip,.12*cos(3*t)+w*4,flip);
  flash(c,180,258,(s-.84)*.99);
  for(const k of [-1,1])paw(c,0,180+k*(97+26*w),422-32*flip+14*sin(t*4+k),42,k,.16);
  return
 }
 if(t<18.5){
  const s=t-13.85,look=ease(s,.33,.74),run=ease(s,1.36,3.62),jump=ease(s,3.57,4.52),land=bump(s,4.35,4.7);
  const ball=ease(s,.94,3.45);
  c.save();c.translate(-333*run,0);
  for(let k=0;k<2;k++)at(c,360*k,0,1,()=>windowSeat(c,t,k===0?ball:0));
  for(let j=0;j<2;j++)at(c,360*j,0,1,()=>table(c,422));
  const x=96+331*run+91*jump,y=296+17*bump(s,1,1.53)-118*sin(PI*jump)+56*jump+21*land;
  const px=207+362*ball,py=378+6*ball-23*Math.abs(sin(ball*PI*3));
  cord(c,'M-5 383C94 414 74 361 145 381Q'+(px-40)+' '+(440-42*ball)+' '+px+' '+py,5);
  cat(c,0,x,y,58,t,{body:1,tailSide:-1,walk:run&&run<1?s*1.44:undefined,yaw:.7*look,look:.9,lookY:-.95+1.7*look,tilt:-.21+.26*look+.23*sin(PI*jump),face:s<.75?'ooh':s<1.15?'twinkle':jump>.84?'smile':'open',pawR:bump(s,.56,1.41)+.85*jump,pawL:jump,reachR:bump(s,.65,1.46)});
  Art.yarn(c,px,py-34*ease(s,3.1,3.7),38,.12+ball*8);
  basket(c,518,404+14*land,243);
  flash(c,524,350,(s-4.27)*1.88);
  c.restore();return
 }
 const s=t-18.5,rise=ease(s,0,.62),lean=ease(s,1.06,2.4);
 windowSeat(c,t);glow(c,183,265,173,'#ffbd64',.55);
 const x=173+11*lean,y=346-71*rise-12*bump(s,.34,.99);
 cat(c,0,x,y,97+11*lean,t,{small:true,face:s<.8?'ooh':s>2.63?'smile':'twinkle',tilt:.09-.15*lean,look:0,lookY:.76-.76*lean,brow:.32,talk:.36*bump(s,1.71,2.1)});
 Art.yarn(c,266,358,49,-.1*lean);
 basket(c,180,405,300);
 const bx=123+14*lean,by=359-34*lean;
 cord(c,'M-9 474Q40 399 '+bx+' '+by+' Q216 '+(by+5)+' 268 341',7+3*lean);
 knots(c,bx+33,by+6,1.47+lean*.37);
 paw(c,0,bx,by,24+13*lean,-1,.14);
 paw(c,0,232,378,23,1,.11);
 flash(c,bx+42,by+4,(s-1.92)*.87);
 bird(c,306,152+11*sin(t*4),41,t,-.19)
}

// Paint the back rows incrementally. Only the three closest neighbours
// need fully animated paws once the whole square settles for the night.
let rows=[],cached=0;
function gather(count){
 while(cached<count){
  const z=cached++,j=z%20,k=Math.floor(z/20),i=2+z;
  if(!j){
   const el=document.createElement('canvas');el.width=880;el.height=98;
   const a=el.getContext('2d');a.scale(2,2);a.lineCap=a.lineJoin='round';rows[k]=el
  }
  const a=rows[k].getContext('2d');
  cat(a,i,53+j*(k===4?20.93:17.55),24+2.3*sin(z*8),11+.59*k,z,{small:true,face:z%4?'sleep':'smile'})
 }
}
function coast(c,x,y,r,t){
 at(c,x,y,r,()=>{
  circ(c,0,10,80,'#277293','#2a446c',2,20);circ(c,0,6,71,'#77cfc3',null,0,15);
  circ(c,0,1,58,'#eab371','#823c55',1.7,13);circ(c,0,-3,51,'#afd789',null,0,9);
  box(c,-23,-36,43,36,5,'#ffe5a3','#933e4e',2);
  draw(c,'M-33 -31Q-4 -71 2 -65Q17 -53 31 -29Q-3 -25 -33 -31Z',grad(c,-65,-27,'#ffab63','#c44248'),'#713149',2.7);
  box(c,-11,-22,16,21,6,'#378797','#6f4754',2);
  circ(c,11,-16,5,'#fff56f','#b54550',1.6);
  glow(c,11,-16,29,'#ffdf72',.42+.18*sin(t*3));
  for(let j=0;j<5;j++)line(c,-64+j*26,18+5*cos(j+t*4),-55+j*26,18+5*cos(j+t*4),'#ffefb4',2)
 })
}
function border(c,y,t){
 c.save();c.translate(0,y);
 draw(c,'M-18 0Q54 -22 182 0Q298 15 380 -4V425H-15Z',grad(c,-12,174,'#5abaa8','#317694','#364d7e','#1e3557'),'#2c3653',3);
 draw(c,'M-18 19Q54 -3 182 19Q298 34 380 15',null,'#492d52',10);
 draw(c,'M-18 18Q54 -4 182 18Q298 33 380 14',null,'#ff996b',6);
 seam(c,'M-18 17Q54 -5 182 17Q298 32 380 13');
 for(let i=0;i<12;i++){
  let x=i*33+1,q=sin(i*.44-2.8)*9;
  if(i%2)heart(c,x,44+q,9,'#ff8e71','#8d4051');
  else star(c,x,44+q,9,.12*sin(t*1.2+i));
  glint(c,x+16,48+q,3,'#fff0b9')
 }
 weave(c,0,8,360,140,.55);c.restore()
}
// A match cut from the island kitten to its reflection. The wave that
// brings the letter in becomes the stitched edge of the quilt.
function sleeve(c,id,x,y,r,endX,endY){
 const [edge,light,base,shade]=Art.fur(id);
 const path=new Path2D();
 path.moveTo(endX,endY);path.quadraticCurveTo(x+(endX-x)*.36,y+(endY-y)*.15,x,y);
 draw(c,path,null,edge,r*1.7);
 draw(c,path,null,grad(c,y-r,y+r,light,base,shade),r*1.54)
}
function voyage(c,t){
 const w=ease(t,.22,.81),v=ease(t,.75,3.44),zoom=ease(t,2.36,3.6);
 if(w<1){
  cat(c,99,180,279,71,t,{look:-.24,lookY:.8,face:'open'});
  table(c,395);cord(c,'M-14 380Q90 427 180 320Q206 355 233 317',3.4);
  star(c,180,320,36)
 }
 if(!w)return;
 c.save();c.globalAlpha*=w;const a=c.globalAlpha;
 const sea='M-10 226Q88 198 176 224T370 212V660H-10Z';
 draw(c,sea,grad(c,215,501,'#ffa969','#8995c4','#3175a0','#243661','#1c244c'));
 for(let j=0;j<19;j++){
  const sx=(j*89+t*18)%434-39,sy=232+16*j+5*sin(3*t+j);
  line(c,sx,sy,sx+13+12*cos(j+t),sy,'#ffa79071',3);
  if(j<12)glint(c,sx+9,sy,3+2*sin(t*2+j),'#ffec9b')
 }
 coast(c,106-93*zoom,239-39*zoom,1.32+.44*zoom,t);
 const x=103+140*v-63*zoom,y=256+87*v-46*zoom+6*sin(t*5);
 for(let j=0;j<3;j++){
  const d=(t+j/3)%1;
  c.globalAlpha=a*sin(d*PI);
  circ(c,x,y+5,20+68*d+zoom*36,null,'#fff7cd',2,3+d*15)
 }
 c.globalAlpha=a;
 if(v>0)invitation(c,x,y,22+25*v+64*zoom,.26*sin(t*4));
 const tide=427+9*sin(t*5);
 for(let i=0;i<3;i++){
  at(c,-86+i*172+12*sin(t*3),tide,1,()=>{
   draw(c,'M0 7Q59 7 92 -39C121 -90 167 -55 142 -31Q125 -21 129 -40Q111 -26 135 -15Q153 7 172 7V254H0Z',grad(c,-60,72,'#fff4cb','#8fe7d8','#5186ad','#243362'));
   draw(c,'M116 -37Q122 -64 145 -48M29 22Q76 15 94 -16',null,'#feffdd',4)
  })
 }
 const pawIn=ease(t,2.61,3.58);
 sleeve(c,99,392-147*pawIn,382-77*pawIn,49,443,417);
 paw(c,99,392-147*pawIn,382-77*pawIn,49,1,.1);
 c.restore()
}
function lastStitch(c,t){
 const drop=ease(t,3.62,5.9),wiggle=sin(4*t),wait=ease(t,5.82,6.4);
 const sx=231-51*drop,sy=297+73*drop-28*sin(PI*drop);
 const y=264-31*wait+7*wiggle;
 cat(c,99,169,y,114,t,{small:true,look:.9-.9*drop,lookY:.82-wait,brow:.76*(1-wait),face:wait>.45?'twinkle':'open',tilt:.14-.27*drop});
 border(c,341,t);
 cord(c,'M-10 429Q76 396 '+sx+' '+sy+'Q294 392 379 326',6);
 const pull=bump(t,4.65,5.92);
 paw(c,99,93-22*pull,361+30*pull,27,-1,.14);
 paw(c,99,sx+35+35*wait,sy-12-16*pull,30,1,.09);
 invitation(c,sx,sy,58-32*drop,.25*wiggle*(1-drop),0);
 flash(c,sx,sy,(t-5.61)*1.21)
}
function pillow(c,t){
 const tap=bump(t,15.87,16.28)+bump(t,16.35,16.76),push=ease(t,13.4,14.56);
 border(c,88,t);
 at(c,180,296+tap*8,1+.07*push,()=>{
  c.scale(1,1-.12*tap);cushion(c,0,0,302,-.04);
  for(let j=0;j<9;j++){
   let v=ease(t,13.41+.163*j,13.68+.163*j);
   if(!v)break;
   paw(c,(j*11+2)%99,-105+j*27,32-6*sin(j*.6),8*v,j%2?1:-1,.32)
  }
  cord(c,'M-134 14q-18 35 6 44q34 9 40 -3',6);knots(c,-121,58,1.12)
 });
 star(c,62,185+5*sin(t*2),24,.42);glow(c,62,181,58,'#ffdc67',.38);
 const a=ease(t,14.54,15.4),b=ease(t,16.7,17.2);
 sleeve(c,0,13+78*a-95*b,542-198*a+161*b+18*tap,44,-60,565);
 sleeve(c,99,357-92*a+106*b,551-213*a+175*b+18*tap,44,425,561);
 paw(c,0,13+78*a-95*b,542-198*a+161*b+18*tap,44,-1,.17);
 paw(c,99,357-92*a+106*b,551-213*a+175*b+18*tap,44,1,.16);
 if(tap)glow(c,181,292,88,'#ff835b',tap*.38);
 flash(c,179,295,(t-16.26)*1.17);
 bird(c,284,128+10*sin(t*4)-176*b,42,t,.08*sin(t*3))
}
function finale(c,t){
 if(cached<97)gather(Math.min(97,Math.ceil(t*18)+1));
 if(t<3.6){voyage(c,t);return}
 if(t<6.65){lastStitch(c,t);return}
 if(t>=13.36&&t<17.2){pillow(c,t);return}
 const s=t<13.36?t-3.05:t-5.6;
 panorama(c,s)
}

function panorama(c,t){
 const fold=ease(t,8,10.09),near=ease(t,11.6,14.72),tuck=ease(t,12.45,15.64);

 {
  c.save();c.globalAlpha*=1-near*.44;
  for(let k=0;k<rows.length;k++){
   const wave=bump(t,5.9+k*.24,7.1+k*.24);
   c.drawImage(rows[k],-40-5*wave,199+21*k+17*near-11*wave,440,49)
  }
  c.restore()
 }
 const bob=bump(t,4.35,4.85)+bump(t,4.9,5.4)+bump(t,5.45,5.95);
 const slide=ease(t,5.55,6.86);
 const x=188+near*80,y=333-22*near;
 const tilt=.095*sin(3.4*t);
 {
  cat(c,1,281+32*slide+135*near,357+5*bob,65,t,{small:true,look:-.8,face:t>6.24?'purr':'smile',tilt:-.13,pawL:bob});
  cat(c,0,102-46*slide+28*near,342-24*near-11*bump(t,5.5,6.5),71+47*near,t,
   {look:.8-.8*near,tilt:.11+.12*near,small:t>11.7,face:t>14.2?'purr':t>8?'gentle':'smile',pawR:1-slide})
 }
 cat(c,99,x,y,71+18*near,t,{small:t>11.7,tilt:tilt*.6+.07*near,lookY:.8-.65*near,look:-.24,
  face:t>15?'sleep':t>12?'smile':t>6?'gentle':t>2.68?'twinkle':'open'});
 const edge=390-94*fold+85*tuck;
 border(c,edge+39*sin(fold*PI),t);
 if(t<8){
  paw(c,1,250+42*slide,386+8*bob,16,-1,0);paw(c,1,292+42*slide,384+6*bob,16);
 }
 const v=ease(t,7.52,10.92);
 if(t>7.5&&v<1)bird(c,-42+447*v,391-121*sin(v*PI)-76*v,36,t,-.29+.3*v);
 if(fold>0){
  c.save();c.globalAlpha*=fold;
  const py=edge+67+near*76;
  cushion(c,170,py,231,-.04);
  for(let j=0;j<9;j++)paw(c,(j*11+2)%99,82+j*22,py+24+5*sin(j*.5),6,j%2?1:-1,1);
  cord(c,'M42 '+(py+1)+'q-17 32 4 39q24 9 43 -5',3.8);knots(c,49,py+40,.84);
  c.restore()
 }
 if(t>11.66){
  const f=ease(t,11.7,12.8);
  paw(c,99,x-23,edge-8,18*f,-1,.12);
  paw(c,99,x+38,edge-3,18*f,1,.1);
  paw(c,0,55,edge-17,23*f,1,.05);
  glow(c,167,356,76,'#ffc878',near*.12)
 }
}
function cover(c,t){
 const y=311+sin(t*2)*2;
 table(c,409);
 glow(c,176,308,138,'#ffc877',.66);
 cat(c,0,177,y,92,t,{small:true,look:.38*sin(t*1.6),face:sin(t*1.79)>.91?'smile':'twinkle',pawR:.75+.21*sin(4*t)});
 cushion(c,181,392,215,-.04);
 paw(c,0,139,363,18);
 cord(c,'M-16 409Q30 393 87 407C162 442 257 383 312 425C340 456 326 467 291 458',4);
 knots(c,63,403,.98);
 star(c,93,283+5*sin(2.3*t),27,-.29+sin(2.3*t)*.1);
 bird(c,275,233+sin(t*2.7)*8,32,t,-.09);
 Art.yarn(c,297,408,37,.2*sin(t));
}
function clear(){for(const cv of rows)cv.width=0;rows=[];cached=0}
return {prologue,finale,cover,clear}
})();
