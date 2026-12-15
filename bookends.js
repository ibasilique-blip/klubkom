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
function prologue(c,t){
 const fly=ease(t,1.65,3.42),pan=ease(t,2.55,3.91),push=ease(t,8.65,11.35),take=ease(t,10.62,12);
 const scoot=ease(t,6.14,7.06),pat=bump(t,7.06,7.48)+bump(t,7.49,7.98),w=sin(t*2.5);
 // The sill stays in the shot while the stack is carried off the square.
 c.save();c.translate(-450*pan,0);
 table(c,377);
 circ(c,130,369,97,'#2e335c61',null,0,13);
 for(let j=0;j<7;j++){
  const v=ease(t,.3+j*.16,.68+j*.16),z=ease(t,1.77+j*.065,3.62+j*.054);
  if(z>=.99||v<=0)continue;
  const x=184+sin(j*4)*5+z*286-30*(1-v),y=356-8*j-100*(1-v)-sin(z*PI*.77)*(183-j*8);
  star(c,x,y,(40-21*z)*ease(v,0,.56),.11*j+z*3.6+(1-v)*.35)
 }
 const bob=sin(t*4.2),lean=bump(t,1.38,2.15);
 bird(c,92+18*lean+fly*75,295+bob*3+14*lean-99*fly,60,t,.12*bob+.33*lean-.65*fly);
 Art.yarn(c,36,356,25,t*.35);
 c.restore();
 gust(c,t,1.47,1);gust(c,t,1.86,1);
 // Scatter a flock of invitations in arcs, in several depth planes.
 for(let j=0;j<28;j++){
  const z=cut((t-1.9-(j%7)*.11)/2.4);
  if(!z||z===1)continue;
  let x=183+sin(j*7)*24+(j%3?1:-1)*(380*z+90*sin(z*PI+j)*z);
  let y=317-190*sin(PI*z*.74)-100*sin(j*11)*sin(PI*z)-80*z;
  star(c,x,y,Math.max(2,(8+j%6*4)*sin(PI*z)),j-z*5)
 }
 if(!pan)return;
 c.save();c.translate(360*(1-pan)+180,333);c.scale(1+push*.21,1+push*.21);c.translate(-180,-333);
 table(c,402);
 const tip=ease(t,5.57,5.94),ax=180-78*scoot,ay=329-tip*26-13*sin(PI*scoot)+2*w;
 circ(c,179,389,146,'#20234f69',null,0,19);
 c.save();c.translate(190+43*scoot,368+pat*5);c.scale(1,.86-pat*.17);cushion(c,0,0,174,.04);c.restore();
 const lift=ease(t,8.76,9.7);
 if(t<8.9)glint(c,143,241+sin(t*2)*4,5,'#ffe496');
 cat(c,0,ax,ay,78,t,{sleep:t<5.66,face:t<6.62?'ooh':t>7.55?'smile':'twinkle',
  scaleY:1+.036*w-.13*bump(t,5.04,5.67),look:1,lookY:t<6?0:.55,tilt:-.12+.22*tip-.12*pat,
  pawR:.2+.68*lift+.41*(scoot-pat),reachR:.7*scoot,earL:.23*bump(t,5.2,6.4),tail:.3*w});
 
 const into=ease(t,3.2,5.13),away=ease(t,7.75,8.73);
 if(away<1){
  const px=120+60*into+41*scoot+243*away+45*sin(PI*into*2),py=49+288*into-34*tip-34*scoot-146*away-9*bump(t,5.16,5.53);
  const r=17+13*into+26*scoot,turn=(1-into)*3+away*4;
  glow(c,px,py,r*2.1,'#ffc459',.36);
  at(c,px,py,1,()=>{
   c.scale(Math.max(.03,Math.abs(cos(PI*ease(t,5.93,6.78)))),1);star(c,0,0,r);
   if(t>6.35)cushion(c,0,2,r*.96)
  },turn)
 }
 if(t>=8.68){
  const a=150+12*lift,b=345-42*lift;
  cord(c,'M-10 402 Q80 368 '+a+' '+b+' C235 308 249 407 326 388 Q376 374 389 471',5);
  knots(c,a+16,b+5,1);
  Art.yarn(c,310,383,31,.6*lift);
  for(let j=0;j<3;j++)glint(c,a+30+j*12,b-17+sin(t*4+j)*5,3+2*sin(4*t+j),'#fff1b6')
 }
 c.restore();
 if(take>0){
  c.save();c.translate(180,651-242*take);c.scale(1+.48*take,1+.48*take);basket(c,0,0,238);
  cord(c,'M-12 -45Q57 -136 99 -38Q122 69 37 62',4);
  Art.yarn(c,21,-37,34,.3+take);c.restore()
 }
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
function finale(c,t){
 const sit=ease(t,3.57,4.75),fold=ease(t,8,10.09),near=ease(t,11.6,14.72),tuck=ease(t,12.45,15.64);
 if(t<4||!rows.length)gather(Math.min(97,Math.ceil(31*t)+1));
 if(sit){
  c.save();c.globalAlpha*=sit*(1-near*.44);
  for(let k=0;k<rows.length;k++){
   const wave=bump(t,5.9+k*.24,7.1+k*.24);
   c.drawImage(rows[k],-40-5*wave,256+21*k-57*sit+17*near-11*wave,440,49)
  }
  c.restore()
 }
 const bob=bump(t,4.35,4.85)+bump(t,4.9,5.4)+bump(t,5.45,5.95);
 const slide=ease(t,5.55,6.86);
 const x=180+sit*8+near*80,y=279+sit*54-22*near;
 const tilt=.095*sin(3.4*t),pull=bump(t,12.3,14.88);
 if(sit>.001){
  cat(c,1,281+32*slide+135*near,357+5*bob,65*sit,t,{look:-.8,face:t>6.24?'purr':'smile',tilt:-.13,pawL:bob});
  cat(c,0,102-46*slide+28*near,342-24*near-11*bump(t,5.5,6.5),sit*(71+47*near),t,
   {look:.8-.8*near,tilt:.11+.12*near,face:t>14.2?'purr':t>8?'gentle':'smile',pawR:1-slide})
 }
 cat(c,99,x,y,71+18*near,t,{tilt:tilt*.6+.07*near,pawR:.9*pull,lookY:.8-.65*near,look:-.24,
  face:t>15?'sleep':t>12?'smile':t>6?'gentle':t>2.68?'twinkle':'open'});
 if(t<4.4){
  const set=ease(t,0,1.35),island=ease(t,1.17,2.27),travel=ease(t,1.75,3.32);
  c.save();c.globalAlpha*=1-ease(t,3.85,4.38);
  table(c,395);
  const sx=180+sin(PI*set)*24,sy=320+60*set;
  cord(c,'M-14 380Q90 427 '+sx+' '+sy+' Q206 '+(355-48*bump(t,.2,1.8))+' 233 317',3.4);
  star(c,sx,sy,36-22*set,.4*sin(4*t)*(1-set));
  if(island){
   glow(c,80,237,85,'#ffe29c',.48*island);coast(c,74,243,island*.79,t);
   star(c,-18+79*travel,288-36*travel+5*sin(t*7),10,t*1.2)
  }
  c.restore()
 }
 if(!sit)return;
 const edge=409-19*sit-94*fold+85*tuck;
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
 cat(c,0,177,y,92,t,{look:.38*sin(t*1.6),face:sin(t*1.79)>.91?'smile':'twinkle',pawR:.75+.21*sin(4*t)});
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
