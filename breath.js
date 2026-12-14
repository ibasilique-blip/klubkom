/* A stitched sky over the harbour. The timer belongs to the host. A frame,
   its accessibility cue and its sounds can all sample the very same phase. */
const Breath=(()=>{
'use strict';
const {cat,circ,box,line,glint,grad,weave,draw,sticker}=Art;
const {sin,cos,PI,min,max,ceil,floor,abs}=Math;
const CX=180,CY=177,S=127,R=33,A=S-R,Q=PI*R/4,SIDE=A*2+2*Q;
const W=360,H=420,cream='#fff0c8',ink='#153044';
const words=['Вдох','Пауза','Выдох','Пауза'];
const ease=t=>.5-.5*cos(PI*t);
function phase({elapsed=0,seconds=4,easy=false}={}){
 const length=seconds*(easy?2:4),inCycle=max(0,elapsed)%length;
 const j=floor(inCycle/seconds),at=inCycle-j*seconds;
 const i=easy?j*2:j,progress=at/seconds;
 const fill=i===0?ease(progress):i===1?1:i===2?1-ease(progress):0;
 return {phase:i,label:words[i],progress,fill,value:max(1,ceil(seconds-at)),u:i+progress*(easy?2:1)}
}
// Phase changes fall at the bisectors of the rounded corners. Parameterise
// each piece by distance so the kitten moves at constant speed, even there.
function point(u){
 const i=floor(u),d=(u-i)*SIDE;
 let x,y=-S,a=0;
 if(d<Q){a=(d-Q)/R;x=-A+R*sin(a);y=-A-R*cos(a)}
 else if(d>Q+2*A){a=(d-Q-2*A)/R;x=A+R*sin(a);y=-A-R*cos(a)}
 else x=d-Q-A;
 switch(i&3){
  case 1:return [CX-y,CY+x,a+PI/2];
  case 2:return [CX-x,CY-y,a+PI];
  case 3:return [CX+y,CY-x,a+PI*1.5];
  default:return [CX+x,CY+y,a]
 }
}
function stamp(w,h,density,paint){
 const e=document.createElement('canvas');
 e.width=ceil(w*density);e.height=ceil(h*density);
 const a=e.getContext('2d');a.scale(e.width/w,e.height/h);
 a.lineCap='round';a.lineJoin='round';paint(a);
 return e
}
function haze(a,x,y,r,color,t=.35){
 const g=a.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(t,color.slice(0,7)+'34');g.addColorStop(1,color.slice(0,7)+'00');
 a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)
}
function seam(a,p,color,w=1.1,len=2.2,gap=3){
 a.save();a.setLineDash([len,gap]);draw(a,p,null,color,w);a.restore()
}
function cloud(a,x,y,s,shade){
 a.save();a.translate(x,y);a.scale(s,abs(s));
 const path='M-14 3C-18 -6 -11 -17 1 -16C4 -35 29 -41 37 -17C54 -30 67 -8 61 -5C77 -10 85 1 77 5Q39 9 -14 3Z';
 draw(a,path,shade);
 seam(a,'M-12 -4Q-9 -14 3 -13C6 -33 28 -37 36 -13C49 -24 62 -12 59 -3Q73 -8 76 1','#f5e9d048',1,2.4,3);
 a.restore()
}
function skyline(a,opt,rand){
 const sea=opt.night||opt.aurora;
 a.fillStyle=grad(a,0,H,'#0b213c','#113a57',sea?'#204962':'#286984',sea?'#5e6686':'#b77f83','#112a44');a.fillRect(0,0,W,H);
 const upper=a.createRadialGradient(CX,180,4,CX,175,227);
 upper.addColorStop(0,'#2ba5a955');upper.addColorStop(.72,'#22488c09');upper.addColorStop(1,'#0c173843');
 a.fillStyle=upper;a.fillRect(0,0,W,H);
 // Tiny knots of thread give the sky texture, leaving clear air near the moon.
 for(let i=0;i<206;i++){
  const x=rand()*W,y=rand()*343,m=abs(x-CX),n=abs(y-CY);
  if(m*m+n*n<9100)continue;
  const r=rand()**3*1.06+.29;
  circ(a,x,y,r,i%6===0?'#ffe9b8cb':i%3===0?'#aaf4f59e':'#f1ffff70')
 }
 for(const [x,y,r] of [[85,22,4],[114,97,5],[241,281,4],[152,73,3],[325,93,3],[269,179,3],[31,237,4],[125,285,3],[116,121,2],[199,29,3],[344,238,3],[54,339,4],[272,14,4]]){
  glint(a,x,y,r,'#f3fbd5b0')
 }
 cloud(a,-3,122,.78,'#5e98a236');
 cloud(a,370,196,-.96,'#78a7b532');
 cloud(a,4,284,1.08,'#9b95ad56');
 cloud(a,349,266,-.64,'#acabb347');
 haze(a,180,358,126,sea?'#ffcd9939':'#ffce9884',.51);
 // Distant hills. Narrow spires lead the eye back to the middle of the water.
 const ridge='M-5 323Q22 320 54 332Q99 351 137 341Q178 330 202 341Q235 353 278 326Q334 291 365 306V393H-5Z';
 draw(a,ridge,sea?'#383e62':'#6d5872');
 seam(a,ridge,'#ffe9c037',.98,2.5,4.4);
 for(let i=0;i<42;i++){
  const x=9*i,h=7+rand()*19+abs(x-180)*.09,y=362-h,d=5+rand()*9;
  box(a,x-1,y,d,54,1.3,'#283754');
  a.beginPath();a.moveTo(x-3,y+1);a.lineTo(x+d*.5,y-6-rand()*d);a.lineTo(x+d+1,y+1);a.fillStyle='#283754';a.fill();
  if(i%3)circ(a,x+3,y+5,.85,'#ffc794a5');
  if(i%4)circ(a,x+d-3,y+8,.95,'#ffd397b0');
 }
 a.fillStyle=grad(a,354,420,'#30607c','#163953','#0a2238');
 a.fillRect(0,354,W,66);
 for(let i=0;i<117;i++){
  const y=355+rand()**2*60,u=rand()*W,x=180+(u-180)*(.4+(y-355)*.015);
  const gold=abs(x-175)<16+(y-355)*.3;
  line(a,x,y,x+2+rand()*12,y,gold?'#ffde955f':'#a0e9fb39',.5+rand()*1.04)
 }
 for(let side of [-1,1]){
  a.save();
  if(side===1){a.translate(W,0);a.scale(-1,1)}
  draw(a,'M-4 315Q46 314 93 349Q104 357 138 361Q149 368 134 369H-4Z','#0e2842');
  seam(a,'M-4 367Q73 368 133 366','#face8c82',1.1,3.8,5.6);
  for(let i=0;i<4;i++){
   let x=i*28+(side===1?3:0),y=324+i*6+rand()*10;
   if(side===-1&&i===1)continue;
   a.save();a.translate(x,y);
   const house=i%2?'#253f5a':'#17334e';
   box(a,-15,0,31,366-y,4,house,'#0b243c',1.5);
   box(a,4,-13,6,12,1,house,'#0b243c',1.5);
   draw(a,'M-18 2Q-8 -8 -2 -17Q0 -20 3 -17Q9 -9 18 2Z',i===2&&side===1?'#92536a':'#354661','#101f3a',1.5);
   seam(a,'M-14 0L0 -15L14 0','#fbcd9299',.95,2,2);
   if(i<3)for(let w=-1;w<=1;w+=2)for(let q=0;q<2;q++){
    const u=w*6-2,v=q*10+6;if(y+v>359)continue;
    const warm=rand()>.42;
    if(warm)haze(a,u+1,v+2,8,'#ffc36953');
    box(a,u,v,3.6,5.8,1.7,warm?'#ffe4a0':'#345172');
   }
   circ(a,0,-6,2.2,'#ffd589','#7b5c5a',.6);
   a.restore()
  }
  for(let i=0;i<19;i++){
   const h=i*1.7,u=32+sin(7*i)*5;
   line(a,u,371+h,u+4+rand()*13,371+h,i%4?'#70ccd93b':'#ffce8f8c',.85)
  }
  // Velvet fore-shore, stitched along the edge.
  draw(a,'M-5 333Q15 323 31 353Q44 369 62 370Q88 371 98 377Q111 383 73 386Q41 391 24 399Q10 402 -5 402Z','#0d263eea');
  seam(a,'M-3 337Q11 326 27 354Q44 371 61 372Q81 373 93 378Q100 381 76 383','#86c5cf60',1,2,3);
  a.restore()
 }
 // Lighthouse sewn into the left bank, with a warm pool of light.
 a.save();a.translate(28,302);
 draw(a,'M7 -2L85 11L52 22L5 3Z',grad(a,-2,21,'#ffe9ac57','#ffd39304'));
 draw(a,'M-7 5L-13 65H13L7 5Z',grad(a,5,65,'#efd2a3','#9988a2'),'#1e2b43',1.55);
 draw(a,'M-9 24L8 16L10 26L-10 35ZM-11 45L11 36L12 48L-12 57Z','#a24956');
 box(a,-2.5,11,5,8,2,'#643644');box(a,-4,52,8,13,3.6,'#253552');
 box(a,-8,-7,16,13,2,'#ffb255','#111d3f',1.4);
 draw(a,'M-10 -7L0 -16L10 -7ZM-10 5H10V9H-10Z','#9a4751','#1c2847',1.5);
 haze(a,0,0,24,'#ffb551ba');circ(a,0,-1,4.7,'#fff6ca');
 for(let i of [-5,5])line(a,i,-6,i,5,'#663b51',1);
 line(a,0,-18,0,-15,'#edc586',1.7);a.restore();
 weave(a,0,0,W,H,.27)
}
function orbit(a){
 // A double strand in dark teal and pearl. The illuminated thread is drawn
 // separately, so the active stitch can follow the same metric as the cat.
 for(const [w,color] of [[6,'#0d2f4777'],[3.4,'#86cdce87'],[1.9,'#43849b']]){
  box(a,CX-S,CY-S,2*S,2*S,R,null,color,w)
 }
 a.setLineDash([2,4.2]);box(a,CX-S,CY-S,2*S,2*S,R,null,'#c7eee4d4',1.6);a.setLineDash([]);
 for(let j=0;j<4;j++){
  const [x,y]=point(j);
  haze(a,x,y,18,'#ffdc7777');circ(a,x,y,6.3,'#163850','#d2ecda',1.25);
  glint(a,x,y,5.3,'#ffe19f');
  for(let k=1;k<4;k++){
   const [u,v]=point(j+k*.25);circ(a,u,v,k===2?3:2.28,'#a5e5dd','#285d79',.95)
  }
 }
}
function moon(a){
 // Warm felt with a cooler folded rim. The lettering remains at constant
 // scale as the fabric rises and falls.
 a.translate(155,155);
 const h=a.createRadialGradient(0,0,58,0,0,152);
 h.addColorStop(0,'#ffffcd62');h.addColorStop(.25,'#feeba149');h.addColorStop(.55,'#8ef6e91e');h.addColorStop(1,'#6dead000');
 circ(a,0,0,152,h);
 circ(a,0,2,93,'#193b5370');
 circ(a,0,0,92,grad(a,-92,92,'#fff9d8','#ffcc7b','#fca66f'),'#ffeba9',1.5);
 circ(a,1,1,88.8,'#d39054');
 circ(a,0,0,89,grad(a,-89,89,'#fffbdd','#ffe5ab','#ffbe7a'));
 const shine=a.createRadialGradient(-12,-19,8,-14,-8,97);
 shine.addColorStop(0,'#ffffdad0');shine.addColorStop(.65,'#fff6ca70');shine.addColorStop(1,'#ffc88000');
 circ(a,0,0,88,shine);
 a.save();a.clip();weave(a,-95,-95,190,190,.27);a.restore();
 for(const [x,y,r] of [[-60,-32,7],[-65,-18,3],[-44,52,6],[-39,63,3],[60,18,8],[67,3,4],[57,33,3],[46,-46,3],[25,65,4]]){
  circ(a,x,y,r,'#c777461d',null,0,r*.86)
 }
 a.setLineDash([3.5,4.4]);circ(a,0,0,84,null,'#bb713294',1.5);a.setLineDash([]);
 // A pair of fine laurel stems sewn around the edge.
 for(let d of [-1,1]){
  a.save();a.scale(d,1);
  draw(a,'M12 69C46 68 75 37 71 -16',null,'#b5634172',1.33);
  for(let j=0;j<6;j++){
   a.save();a.rotate(-j*.203-.28);a.translate(0,70);
   draw(a,'M0 0Q-7 -2 -9 -6Q-2 -7 0 0Z M2 1Q-1 6 -6 6Q-4 1 2 1Z','#bb734484');a.restore()
  }
  a.restore()
 }
 for(let [x,y,r] of [[-18,-57,2.4],[19,-57,2.4],[0,-60,7],[0,70,3.8]])glint(a,x,y,r,'#bd7548')
}
function create(c,opt={}){
 const reduced=!!opt.reduced,k=opt.cat|0,id=opt.id|0;
 const density=min(2.4,max(1.25,c.canvas.width/W));
 let seed=(id+1)*181;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const bg=stamp(W,H,density,a=>{skyline(a,opt,rand);orbit(a)});
 const body=stamp(310,310,density,moon);
 const lantern=stamp(112,112,1.5,a=>haze(a,56,56,56,'#ffe09dc4'));
 const sparkles=[[74,132,5],[152,22,4],[301,17,5],[333,144,6],[284,226,5],[76,252,4],[100,330,4],[240,318,3.5],[310,356,3.6],[15,66,4],[41,194,3],[214,90,4.4]];
 function evening(t){
  if(opt.aurora){
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<3;i++){
    const y=26+i*7+7*sin(t*.4+i),x=28*sin(t*.33+i*.66);
    c.beginPath();c.moveTo(-26,y);
    c.bezierCurveTo(95,105-x,192,-35+x,385,y+20);
    c.bezierCurveTo(203,-51+x,83,56-x,-26,y-25);c.closePath();
    c.fillStyle=['#a692ff52','#4bffd855','#96ffca42'][i];c.fill()
   }
   c.restore()
  }
  for(let j=0;j<sparkles.length;j++){
   const [x,y,r]=sparkles[j],f=.65+.35*sin(t*(.81+.14*(j%3))+j*7.31);
   glint(c,x,y,r*f,j%3?'#ffeeccdf':'#8dfffabc')
  }
  for(let i=0;i<9;i++){
   const x=135+(i*29)%87+5*sin(t*.71+i*4.8),y=361+(i*9)%38;
   line(c,x,y,x+2+4*(1+sin(t*.72+i)),y,i%3?'#98e6df49':'#ffce808a',1)
  }
  // A small folded boat rocking between the two quays.
  c.save();c.translate(182+sin(t*.19)*11,380+sin(t*.98)*1.5);
  line(c,-18,3,15,3,'#86dccc82',1.4);
  line(c,-11,6,13,6,'#ffd791ac',1.2);
  c.rotate(.05*sin(t*.94));
  draw(c,'M-16 -5L-9 1Q0 3 10 1L16 -5Z','#b55d59','#302d45',1.25);
  draw(c,'M-13 -6L-2 -20L-2 -7Z M1 -7L1 -24Q8 -20 13 -7Z','#f4e3b2','#39374a',1.12);
  line(c,-12,-4,12,-4,cream,1.34);c.restore();
  c.save();c.globalAlpha=.35+.22*sin(t*1.15);c.drawImage(lantern,3,276,50,50);c.restore()
 }
 function stitch(u){
  const reach=.5;
  // A gradient clipped to half a side travels behind the kitten. Generate
  // only the short visible segment, never an ever-growing history.
  const [x,y]=point(u),[x0,y0]=point(u-reach);
  const light=c.createLinearGradient(x0,y0,x,y);
  light.addColorStop(0,'#fff3aa00');light.addColorStop(.6,'#ffdd8ceb');light.addColorStop(1,'#fff4cd');
  c.beginPath();c.moveTo(x0,y0);
  for(let i=1;i<=29;i++){const p=point(u-reach*(1-i/29));c.lineTo(p[0],p[1])}
  c.strokeStyle=light;c.save();c.globalAlpha=.27;c.lineWidth=7;c.stroke();c.restore();
  c.lineWidth=2.9;c.stroke();
  for(let i=0;i<4;i++){
   const [x,y,angle]=point(u-.15-i*.064),d=(i%2?-1:1)*(4+i*1.4);
   glint(c,x+d*sin(angle),y-d*cos(angle),4.8-.8*i,'#ffdf94')
  }
 }
 function breathe(fill,label,value){
  const size=reduced?79:64+27*fill,len=155*size/92;
  c.save();c.translate(CX,CY);
  for(let i=0;i<2;i++){
   const rad=size+6+i*7;
   circ(c,0,0,rad,null,i?'#c5f6de44':'#e6f4ce80',1.2)
  }
  c.drawImage(body,-len,-len,2*len,2*len);
  Art.sticker(c,label,0,-15,25,ink,'',0,'center',.018);
  Art.sticker(c,String(value),0,17,34,ink,'',0,'center',.015);
  c.restore()
 }
 let idle=0;
 return function paint(state){
  const beat=phase(state),{phase:n,fill,label,value,u}=beat;
  const elapsed=max(0,state.elapsed||0),time=state.time||0;
  if(!state.running&&!elapsed)idle=time;
  // Tie all movement to elapsed time after the first breath, including the harbour.
  const t=reduced?0:idle+elapsed;
  c.save();c.lineJoin='round';c.lineCap='round';
  c.drawImage(bg,0,0,W,H);
  evening(t);breathe(fill,label,value);
  if((state.running||elapsed)&&!reduced)stitch(u);
  const [x,y,direction]=point(reduced?n:u);
  const lively=!reduced&&(state.running||elapsed>0);
  c.drawImage(lantern,x-52,y-52,104,104);
  circ(c,x,y,31,'#ffe4a234','#ffecbac3',1.35);
  // In no-hold mode two sides make one phase. Tilt and tail still follow
  // the full orbit continuously through all four corners.
  const pose=Soul.blend(id,'breath',t,{phase:floor(u),progress:u%1,pauses:!state.easy,fill,reduced},
   {face:n===0?'open':n===2?'ooh':'purr',look:lively?.45*cos(direction):0,lookY:lively?.34*sin(direction):0,
    tilt:lively?.075*cos(direction):0,scaleY:reduced?1:.985+.04*fill,tail:lively?.32*sin(t*1.5):0});
  pose.scarf=opt.special;cat(c,k,x,y,28.5,pose);
  if(opt.gold)Art.star(c,x+(opt.special?16:21),y+18,6,'#ffd268','#885024',.16);
  c.restore();
  return beat
 }
}
return {create,phase};
})();
