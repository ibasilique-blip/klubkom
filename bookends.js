/* Two bookends of the story. The two knots always belong to the player. */
const Bookends=(()=>{
'use strict';
const {draw,circ,line,box,grad,heart,glint,weave}=Art;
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
 invitation(c,x,y,30+13*t+606*dive**8,-.27+t*4.1)
}
function prologue(c,t){
 // A star sweeps across the whole frame, carrying the eye from one
 // set to the next. At the splice the lens is completely covered.
 play(c,t);
 const a=t-3.15,b=t-6.5;
 if(Math.abs(a)<.52){
  const u=(a+.52)/1.04;
  invitation(c,180+620*a,262-144*a,648*sin(u*PI)**3,3.5*a)
 }
 if(b>=0&&b<.44){
  const z=ease(b,0,.44);
  invitation(c,220-109*z,315-450*z,658*(1-z)+38*z,13.465+2.58*z)
 }
}
function play(c,t){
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
 // Pull back as the invitation approaches the lens. The exact same
 // nose and star poses bookend both the moving plate and the canvas take.
 const inside=t>7.81&&t<12.81;
 const now=t<=7.81?t:inside?7.81+(t-7.81)*.626:10.94+t-12.81;
 const s=now-6.5,down=ease(s,0,1.27),breath=bump(s,1.68,2.38)+bump(s,2.44,3.26);
 const push=ease(s,1.3,2.46),wind=bump(s,3,4.1);
 const recoil=bump(s,3.13,3.62),flight=ease(s,3.23,4.7),spring=bump(s,3.41,4.05);
 const study=ease(t,12.81,13.92),flip=ease(t,13.37,14.23),away=ease(t,14.92,16.19);
 const idea=ease(t,14.52,15.37),look=ease(t,15.45,15.86);
 const press=bump(t,15.86,16.6),nudge=bump(t,16.28,16.96),ball=ease(t,16.59,19.51);
 const run=ease(t,17.02,19.4),hurdle=ease(t,19.03,20.24),air=sin(PI*hurdle);
 const land=bump(t,20.01,20.62),rise=ease(t,20.36,21.4),lean=ease(t,21.45,22.91);
 const excited=sin(PI*run),hop=Math.abs(sin(PI*run*3.2))*excited;
 const track=518*run+202*hurdle;
 const zoom=1+.44*push-.59*ease(s,3.23,3.92)+.15*study-.16*idea+.47*rise;
 const x=180+57*nudge+533*run+187*hurdle+10*lean;
 const y=295+(5*cos(now*2.4)-13*breath+31*recoil-24*spring)*(1-idea)+26*idea+16*press+17*nudge+21*run-45*hop-172*air+21*hurdle+25*land-69*rise-7*lean;
 const r=115-28*study-22*idea+13*rise;
 const px=298+698*ball-22*rise,py=376-42*Math.abs(sin(PI*ball*3))-35*ease(t,18.76,19.51);
 const dx=180-87*(1-down)*cos(s*5)+36*flight;
 const dy=295+5*cos(now*2.4)-13*breath+31*recoil-24*spring+9-267*(1-down)-202*flight-13*bump(s,1.23,1.57);
 const tilt=.04*sin(now*2)-.1*breath+.17*spring-.24*study+.31*look-.28*press+.25*nudge+.15*hop+.32*air-.22*lean;
 at(c,180,301,zoom,()=>{
  c.translate(-180-track,-301);
  // Three connected bays on the same sill, with no jump cut during the chase.
  const left=track+180-181/zoom,right=track+180+181/zoom;
  for(let i=-1;i<4;i++){
   const centre=i*360;
   if(centre>right||centre+360<left)continue;
   at(c,centre,0,1,()=>{
    c.beginPath();c.rect(-.45,-150,361,930);c.clip();
    box(c,-1,-145,362,185,0,'#54294b');
    box(c,-1,403,362,363,0,'#1e234a');
    windowSeat(c,now,wind)
   })
  }
  if(t>=14.22){
   c.save();c.globalAlpha*=ease(t,14.22,15.69);
   cord(c,'M-80 404C55 433 89 357 148 398Q'+(px-86)+' '+(421+20*sin(ball*PI*6))+' '+px+' '+py,5);
   c.restore()
  }
  const pad=275-67*study-27*idea;
  if(left<340)cushion(c,180,390+10*press,pad,-.036+.07*nudge);
  glow(c,x,y,176,'#ffbb63',.28*study+.17*lean);
  if(right>770)basket(c,900,406+14*land,236,'back');
  cat(c,0,x,y,r,now,{sleep:s<1.36,
   face:s<1.7?'open':s<3.65?'ooh':t<14.24?'twinkle':t<15.48?'ooh':t<16.03?'twinkle':air>.2||land>.4?'ooh':t>23.15?'smile':rise>.72?'twinkle':'open',
   yaw:.75*look*(1-hurdle),lookY:1-2*flight+.51*study+1.25*look-.86*air-.76*lean,
   look:sin(now*2)*.11-.34*study+1.2*look-.86*rise,brow:1-.64*study,
   blink:Math.max(breath*.86,recoil,press*.9,land,bump(t,14.03,14.21),bump(t,22.74,23.18)),
   talk:.11+.77*breath+.38*lean,scaleY:1+.11*breath-.24*recoil-.17*press-.2*land+.09*air,
   scaleX:1-.07*breath+.16*recoil+.13*press+.15*land-.08*air,
   tilt,earL:.29*recoil+.3*air+.13*lean,earR:-.22*recoil+.34*hop-.22*press});
  if(idea>0){
   c.save();c.globalAlpha*=idea;
   Art.yarn(c,px+116*(1-idea),py-21*sin(PI*idea),37,.23+ball*13-idea*3);
   c.restore()
  }
  if(right>770)basket(c,900,406+14*land,236,'front');
  if(rise>0){
   const bx=884+9*lean,by=392-39*lean;
   c.save();c.globalAlpha*=rise;
   cord(c,'M700 444Q770 396 '+bx+' '+by+'Q941 '+(by+22)+' '+px+' '+py,6+2*lean);
   knots(c,bx+2,by+1,1.1+.25*lean);
   flash(c,bx+9,by,(t-22.41)*1.13);
   bird(c,1078-78*rise,174-67*(1-rise)+8*sin(t*3),34,now,-.19);c.restore()
  }
  if(away<1){
   const ax=dx-74*study-306*away,ay=dy+(47+6*sin(t*3))*study-127*away;
   if(zoom<1.01)glow(c,ax,ay,188,'#ffac63',.31*study);
   invitation(c,ax,ay,28+46*flight+30*study,(1-down)*4+.15*breath+flight*6.3-.22*study-away*3.8,flip);
   flash(c,ax,ay,(t-13.85)*1.02)
  }
  flash(c,180,299,(s-3.18)*1.42);
  flash(c,904,355,(t-20.06)*1.89)
 })
}
// Distant neighbours are cached a few at a time during the establishing shot.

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
function voyage(c,t){
 const w=ease(t,0,.9),v=ease(t,.75,3.44),zoom=ease(t,2.36,3.6);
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

 const tide=427+9*sin(t*5);
 for(let i=0;i<3;i++){
  at(c,-86+i*172+12*sin(t*3),tide,1,()=>{
   draw(c,'M0 7Q59 7 92 -39C121 -90 167 -55 142 -31Q125 -21 129 -40Q111 -26 135 -15Q153 7 172 7V254H0Z',grad(c,-60,72,'#fff4cb','#8fe7d8','#5186ad','#243362'));
   draw(c,'M116 -37Q122 -64 145 -48M29 22Q76 15 94 -16',null,'#feffdd',4)
  })
 }
 c.restore()
}
// The star stays in the same coordinates as the sea recedes. The camera
// then moves away from the last stitch, revealing the rest of the guests.
function finale(c,t){
 if(cached<97)gather(Math.min(97,Math.ceil(t*18)+1));
 const surf=1-ease(t,2.91,3.98);
 if(surf<1)panorama(c,t);
 if(surf>0){
  c.save();c.globalAlpha*=surf;voyage(c,t);c.restore()
 }
 if(t>=.5&&t<6.8){
  const v=ease(t,.75,3.44),zoom=ease(t,2.36,3.6),drop=ease(t,3.62,5.83);
  const x=103+140*v-63*zoom+59*sin(PI*drop);
  const y=256+87*v-46*zoom+6*sin(t*5)*(1-drop)+73*drop-12*sin(PI*drop);
  const size=22+25*v+64*zoom-88*Math.sqrt(drop);
  if(drop){
   c.save();c.globalAlpha*=drop;
   cord(c,'M-8 390 Q93 409 '+x+' '+y+' Q285 372 371 340',5);
   c.restore()
  }
  c.save();c.globalAlpha*=ease(t,.5,.95)*(1-ease(t,6.18,6.8));
  invitation(c,x,y,size,.26*sin(t*4)*(1-drop));c.restore();
  flash(c,180,370,(t-5.65)*1.31);
 }
}
function panorama(c,t){
 const room=ease(t,5.95,7.78),give=ease(t,8.18,10.57),tuck=ease(t,16.64,18.92);
 const fly=ease(t,10.43,14.18),fold=ease(t,11.1,13.53);
 const tap1=bump(t,15.71,16.21),tap2=bump(t,16.17,16.73),tap=tap1+tap2;
 const lean=ease(t,14.44,15.84)-ease(t,16.43,17.9);
 const last=ease(t,3.44,5.92),glance=ease(t,5.81,6.32);
 const edge=341+43*room-86*fold+71*tuck;
 const camera=1+.32*(ease(t,12.58,15.04)-ease(t,16.42,19.33));
 at(c,180,310,camera,()=>{
  c.translate(-180,-310-21*(camera-1));
  if(room){
   c.save();c.globalAlpha*=room;
   for(let k=0;k<rows.length;k++){
    const wave=bump(t,8.23+k*.29,9.44+k*.29);
    c.drawImage(rows[k],-40+wave*6,190+19*k+88*(1-room)-12*wave+9*tuck,440,49)
   }
   c.restore();
   // Three little shuffles ripple through the nearest row.
   const hop=bump(t,7.22,7.75)+bump(t,7.8,8.33)+bump(t,8.33,8.86);
   cat(c,1,458-174*room+44*give+92*fold,342-17*hop,61,t,{look:-.76,face:give>.5?'purr':'smile',tilt:-.14-.11*hop});
   const lx=-90+155*room+22*give+11*fold-15*tuck+12*lean;
   const ly=329-85*fold+47*tuck+8*lean+12*tap1-15*bump(t,8.1,9.2);
   cat(c,0,lx,ly,67+14*fold+7*tuck,t,{yaw:.57*(1-tuck),look:.8*(1-tuck),lookY:.95*fold-.8*tuck,
    tilt:.11+lean*.19-.17*tuck,earR:.26*tap1+.1*sin(t*3),scaleY:1-.09*tap1,
    face:tap1>.44||t>19?'purr':t>16.69?'twinkle':t>11?'gentle':'smile'})
  }
  const x=176+8*sin(t*2)*(1-room)+5*room+65*give+24*tuck-11*lean;
  const y=226+40*last-27*glance+76*room-71*fold+47*tuck+8*lean+12*tap2+4*sin(t*3);
  cat(c,99,x,y,107-40*room+15*fold+4*tuck,t,{
   look:sin(last*PI)-.6*give*(1-tuck),lookY:.82-.92*glance+.94*fold-.79*tuck,
   yaw:.58*sin(last*PI)-.48*give*(1-tuck),scaleY:1-.095*tap2,brow:.6*(1-glance),
   tilt:.08*cos(3*t)-.23*lean,earL:.19*tap2+.08*sin(t*4),
   face:t>19.33?'sleep':tap2>.44||t>17.8?'smile':t>10.3?'gentle':t>5.85?'twinkle':'open'});
  border(c,edge+18*sin(fold*PI),t);
  // The bird pulls on the two knots from the opening scene, uncovering
  // one more pillow. Make the embroidery appear stitch by stitch.
  const py=edge+67+10*tap,px=180;
  if(fold>0){
   const size=246+21*lean;
   at(c,px,py+118*(1-fold),1,()=>{
    c.scale(1,1-.12*tap);
    cushion(c,0,0,size,-.024);
    for(let j=0;j<9;j++){
     const v=ease(t,13.17+j*.155,13.48+j*.155);
     if(!v)break;
     if(j%2)heart(c,-91+22.8*j,28-5*sin(j*.69),6*v,'#f97471','#a54853');
     else star(c,-91+22.8*j,28-5*sin(j*.69),7*v,.025*j)
    }
    cord(c,'M-109 11q-18 33 6 39q16 6 37 -4',4.4);knots(c,-103,48,.92)
   },.36*(1-fold));
   glow(c,180,py,79,'#ff855d',.46*tap);
   flash(c,180,py,(t-16.23)*1.07)
  }
  if(fly>0&&fly<1){
   const bx=-48+473*fly,by=380-216*sin(PI*fly)-83*fly+7*sin(6*t);
   const tug=ease(t,10.8,11.32)*(1-ease(t,12.47,13.23));
   c.save();c.globalAlpha*=tug;cord(c,'M'+(Math.max(14,bx+26))+' '+(edge+36)+'Q'+(bx+46)+' '+(by+119)+' '+(bx+33)+' '+(by-4),4.6);c.restore();
   bird(c,bx,by,33,t,-.36+.45*fly);
  }
 })
}
function cover(c,t){
 const y=311+sin(t*2)*2;
 table(c,409);
 glow(c,176,308,138,'#ffc877',.66);
 cushion(c,181,392,215,-.04);
 cat(c,0,177,y,92,t,{look:.38*sin(t*1.6),face:sin(t*1.79)>.91?'smile':'twinkle',earR:.12+.21*sin(4*t)});
 cord(c,'M-16 409Q30 393 87 407C162 442 257 383 312 425C340 456 326 467 291 458',4);
 knots(c,63,403,.98);
 star(c,80,283+5*sin(2.3*t),27,-.29+sin(2.3*t)*.1);
 bird(c,275,233+sin(t*2.7)*8,32,t,-.09);
 Art.yarn(c,297,408,37,.2*sin(t));
}
function clear(){for(const cv of rows)cv.width=0;rows=[];cached=0}
return {prologue,finale,cover,clear}
})();
