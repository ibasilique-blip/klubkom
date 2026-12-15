/* Stitched scenery for the storybook. Three reusable planes, one scene
   in memory. All motion is sampled from the film clock, never wall time. */
const Dusk=(()=>{
'use strict';
const {box,draw,line,circ,grad,star,glint,weave}=Art;
const {sin,cos}=Math, W=360,H=640,skyH=402;
const garland=[[14,77,47,9.5],[74,80,12,7.6],[135,60,20,6]];
// Zenith, middle sky, last light, far hills, scattered light, moon x.
const dusk=[
 ['#15254f','#267f9d','#ffb98a','#527c91','#fff0a7',294],
 ['#182053','#4763a2','#e899b1','#705f92','#ffd8a0',60],
 ['#1e366c','#478fb0','#f3c696','#607ba0','#ffebc2',79],
 ['#19245a','#3d6994','#ffab86','#704778','#ffdf8e',292],
 ['#13506f','#459f98','#ffd890','#457986','#fff19c',299],
 ['#333165','#896aa1','#ffad92','#70497b','#ffe2ac',66],
 ['#30285e','#a6527b','#ffc984','#815175','#ffd78c',287],
 ['#163464','#539bb9','#add8de','#6c85b1','#cdf8ff',72],
 ['#163354','#21898c','#fecb7c','#407679','#fff5ae',288],
 ['#142350','#42649f','#e69bae','#65477e','#ffda9d',63],
 ['#251f57','#81549f','#ffad8e','#624881','#ffb9a5',299],
 ['#0e153f','#303e8d','#a975a1','#483e85','#b2dfff',64],
 ['#2c1e56','#815190','#ff916c','#683b78','#ffdd96',294],
 ['#14234f','#236784','#f7ad89','#405881','#ffcd98',291]
];
let film;
const fill=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function surface(w,h,paint,d=2){
 const el=document.createElement('canvas');
 el.width=Math.ceil(w*d);el.height=Math.ceil(h*d);
 const c=el.getContext('2d');
 c.scale(el.width/w,el.height/h);c.lineJoin=c.lineCap='round';paint(c);
 return el
}
function halo(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 fill(c,g,x-r,y-r,2*r,2*r)
}
function dashes(c,p,col,size=1,a=2.1,b=3.2){
 c.save();c.setLineDash([a,b]);draw(c,p,null,col,size);c.restore()
}
function stitchMoon(c,id,x){
 c.save();c.translate(x,133+(id%3)*6);c.rotate(x<180?-.22:.09);
 halo(c,0,0,86,'#ffe59550');
 halo(c,0,0,48,'#ffe99a65');
 if(id===1||id===6||id===9){
  circ(c,0,1,25.4,'#a4605b');
  circ(c,0,0,25,grad(c,-22,23,'#fffad9','#ffea94','#f5b55b'),'#fff1b3',1.6);
  circ(c,-8,-7,4.4,'#edb65d5c');circ(c,13,6,6.2,'#e78a444d');circ(c,6,13,2,'#c2605444');
  c.setLineDash([1.6,3.5]);circ(c,0,0,21.8,null,'#cb7f4aaa',1.1)
 }else{
  const moon='M4 -26C-5 -11 5 9 22 7Q28 6 25 11C11 38 -29 29 -28 -2Q-26 -24 1 -29Q7 -30 4 -26Z';
  c.save();c.translate(.2,2.3);draw(c,moon,'#b46050');c.restore();
  draw(c,moon,grad(c,-25,26,'#fffcde','#fff2a8','#ffb75e'),'#fff6c2',1.5);
  dashes(c,'M-.8 -24C-31 -17 -32 20 -4 23Q11 26 21 12Q0 12 -2 -12','#c46646a8',1.2);
  glint(c,17,-10,8,'#ffea9a');glint(c,23,-20,2.1,'#fffdd5')
 }
 c.restore()
}
function sky(c,id,col){
 const [midnight,zenith,sunset,,silk,mx]=col;
 fill(c,grad(c,0,391,midnight,midnight,zenith,sunset),0,0,W,H);
 // A fan of refracted light rising from behind the town.
 c.save();c.translate(180,376);
 const fans=c.createRadialGradient(0,0,24,0,0,327);
 fans.addColorStop(0,silk+'2d');fans.addColorStop(1,silk+'00');
 c.rotate(-.8);
 for(let j=0;j<8;j++){
  c.rotate(.217);
  draw(c,'M0 0L-21 -325L16 -325Z',fans)
 }
 c.restore();
 halo(c,174,367,202,silk+'96');
 halo(c,mx>180?55:249,194,167,(id===11?'#548ced':'#62cde1')+'25');
 // Cotton rays, pinprick stars and a faint trail woven through the sky.
 for(let j=0;j<148;j++){
  const x=(j*179.76+j*j*.302+id*73.2)%W,y=(j*11+j*j*.87+id*81)%276;
  if((x-mx)**2+(y-139)**2<950||y>178&&x>60&&x<300)continue;
  const r=.28+(j%8)*.115;
  circ(c,x,y,r,j%3?'#fff0bfaf':'#e1f5ffd9');
  if(j%7===0)halo(c,x,y,5,'#ffe2a678')
 }
 if(id===11||id===10){
  c.save();if(mx>180){c.translate(W,0);c.scale(-1,1)}
  dashes(c,'M140 153L169 119L223 120L217 143L255 156L302 122L337 143','#bfc8f387',.85,1.2,2.95);
  for(const [x,y] of [[140,153],[169,119],[223,120],[217,143],[255,156],[302,122],[337,143]]){
   halo(c,x,y,11,'#bfeaff88');glint(c,x,y,4,'#eafaff')
  }
  c.restore()
 }
 stitchMoon(c,id,mx);
 if(id===0||id===12||id===13||id===5){
  // Thread line and soft halos are baked, little appliqué stars sway underneath.
  for(const d of [0,1]){
   c.save();if(d){c.translate(W,0);c.scale(-1,1)}
   draw(c,'M-4 71Q60 112 180 36',null,'#170f36a0',2);
   draw(c,'M-4 70Q60 111 180 35',null,'#e7b16f',1.2);
   for(const [x,y] of [[14,78],[42,81],[74,80],[106,72],[135,60],[164,45]]){
    circ(c,x,y+2,3.1,'#f6a158','#a55b44',1);
    halo(c,x,y+3,16,silk+'7e');circ(c,x,y+1.5,2.5,'#fff6a1')
   }
   for(const [x,y,h,r] of garland)halo(c,x,y+h,r*2.5,'#ffce7270');
   c.restore()
  }
 }
 if(id===4||id===6||id===8)for(const dir of [1,-1]){
  c.save();if(dir<0){c.translate(W,0);c.scale(-1,1)}
  // Sprigs project over the edge like a handmade paper theatre.
  c.translate(-9,dir<0?150:103);c.rotate(dir<0?-.26:0);
  if(id===6)c.translate(0,36);
  c.scale(.8,dir>0?1.15:.76);
  draw(c,'M-5 -3Q48 -9 33 41Q28 78 -9 91',null,'#14254e',6);
  draw(c,'M-5 -3Q48 -9 33 41Q28 78 -9 91',null,id===6?'#d9825a':'#5eb991',3);
  for(let j=0;j<11;j++){
   c.save();const r=j*.29;c.translate(33*sin(r)+2,-2+42*(1-cos(r)));
   c.rotate(r+(j%2?.58:-.6));
   draw(c,'M0 0Q6 -21 24 -9Q22 7 0 0Z',grad(c,-9,6,id===6?'#ffbd5d':'#90dda4',id===6?'#8d3e52':'#1b686b'),'#15274a',1.3);
   draw(c,'M1 -1L16 -6',null,id===6?'#a74b52':'#127369',1.1);
   c.restore()
  }
  for(const [x,y] of [[19,7],[39,43],[16,71]]){
   c.save();c.translate(x,y);c.scale(.9,.81);
   for(let j=0;j<5;j++){
    c.rotate(Math.PI*.4);circ(c,0,-5,4.4,id===4?'#ffaea4':'#ffe6ad','#a35c5b',1)
   }
   circ(c,0,0,3.8,'#ffba4a','#995049',1.15);
   c.restore()
  }
  c.restore()
 }
 weave(c,0,0,W,423,.31)
}
function cotton(c,col){
 const p='M4 60Q2 54 17 52C14 41 33 33 42 40Q47 27 65 28C70 1 113 1 119 28Q137 19 151 42Q170 39 175 52Q193 53 186 60Q116 73 4 60Z';
 draw(c,p,grad(c,4,69,'#fffadb',col[2],col[1]+'45'));
 c.save();c.clip(new Path2D(p));
 draw(c,'M31 52Q35 40 56 48C52 39 77 24 90 39C96 27 122 27 122 37Q132 31 142 38C156 55 167 49 172 53L197 77H10Z',grad(c,33,61,'#fff9e985','#fff9d200'));
 draw(c,'M51 35Q55 27 70 31Q70 13 89 9M119 30Q132 23 143 35M20 49Q24 40 33 41',null,'#fff7d5cd',2.1);
 draw(c,'M-7 55Q15 51 30 58Q42 51 57 54Q74 40 94 51Q120 41 141 57L185 50V77H-7Z',col[3]+'35');
 weave(c,0,0,190,73,.31);
 c.restore()
}


// Perspective eaves, batten shadows, chimney pots and yellow windowpanes.
function cottage(c,x,y,sz,k){
 const [shade,front,roof,rim]=[
  ['#346380','#7397a1','#a94d55','#f29c6b'],['#433e6a','#80749a','#36778b','#91d5c1'],
  ['#80445f','#cd8374','#983f58','#f59471'],['#385776','#6e8c9c','#5b4b8a','#c9a0bd']
 ][k%4];
 c.save();c.translate(x,y);c.scale(sz*(k%2?1:-1),sz);
 const edge='#20274b';
 box(c,-18,-30,38,45,2,shade,edge,1.1);
 draw(c,'M-18 -29L-7 -46L4 -30V10H-18Z',grad(c,-34,-2,front,shade),edge,1);
 box(c,7,-45,6,22,.65,shade,edge,1);box(c,6,-47,8,4,1,front,edge,1);
 draw(c,'M-18 -22L-7 -37L2 -22L20 -20V-29L-8 -47L-18 -30Z','#35244e8c');
 draw(c,'M-8 -45Q1 -42 13 -43L23 -27Q18 -25 4 -26Z',grad(c,-45,-27,rim,roof,roof),'#46264b',1.1);
 draw(c,'M-21 -27Q-18 -31 -8 -45L4 -26Q12 -25 23 -27',null,edge,4.6);
 draw(c,'M-21 -28Q-18 -32 -8 -46L4 -27Q12 -26 23 -28',null,roof,3.4);
 draw(c,'M-21 -28Q-18 -33 -8 -47L4 -28M-7 -47Q3 -45 12 -45',null,rim,1.8);
 draw(c,'M-1 -37Q7 -35 16 -37M2 -33Q11 -31 18 -33',null,'#5c214648',1.1);
 // Lantern roundel inset into the attic. Warm light creeps under the eaves.
 circ(c,-7.8,-31.5,3.4,'#382a4b');
 circ(c,-7.8,-32,2.35,k===2?'#507791':'#ffd677');
 for(let j=0;j<3;j++){
  const lx=[-13,-4,10][j],ly=j===2?-20:-21,lit=(k*2+j)%5;
  box(c,lx-3.7,ly-.7,7.4,11,2.1,edge);
  box(c,lx-2.3,ly+.7,4.6,7.5,1.6,lit?grad(c,ly,ly+7,'#fff5ac','#ff994e'):'#324773');
  if(lit){
   halo(c,lx,ly+4,10,'#ffae4866');
   line(c,lx-2.7,ly+4,lx+2.7,ly+4,'#af535476',.9);
   line(c,lx-3.3,ly+9.8,lx+3.3,ly+9.8,'#994955',1.45)
  }
 }
 c.restore()
}
function light(c){
 c.save();c.translate(322,327);
 draw(c,'M-8 8H8L15 72H-15Z',grad(c,10,71,'#ffe4ba','#b47c86'),'#593456',1.75);
 draw(c,'M-9 19L9 14L10 25L-10 31ZM-12 43L12 35L13 47L-13 56Z','#b9434a');
 draw(c,'M-8 11L-4 13L-5 66H-15Z','#5532565e');
 box(c,-7,-9,14,19,2,'#ffc96b','#553652',2);
 draw(c,'M-12 -9Q0 -22 12 -9Z M-12 7H12V12H-12Z','#d45a42','#5a3554',1.6);
 line(c,0,-14,0,-20,'#623857');circ(c,0,-21,2,'#ffdb8a');
 halo(c,0,0,29,'#ffdd7bf7');circ(c,0,0,4,'#fff8bc');
 c.restore()
}
function copse(c,x,y,s,k){
 const ink='#1a3854';
 c.save();c.translate(x,y);c.scale(s,s);
 for(const [xx,yy,r] of [[-8,-12,11],[8,-8,11],[0,-24,12]]){
  circ(c,xx,yy,r,grad(c,yy-r-5,yy+r,['#699698','#a97986','#62ac99','#6485a2'][k%4],ink),ink,1.1,r*1.43);
  draw(c,'M-8 -14Q-6 -6 0 -4L1 -24M0 -6L8 -11M0 -8V1',null,ink,2)
 }
 c.restore()
}
function shore(c,id,col){
 c.translate(16,-235);
 c.save();
 if([2,4,7,8,11].includes(id)){c.translate(360,0);c.scale(-1,1)}
 if(id===4||id===5||id===6){c.translate(0,-46);c.scale(1,1.13)}
 draw(c,'M-17 307C45 298 80 378 132 350S239 317 274 340Q333 276 382 299V442H-17Z',grad(c,309,400,col[3]+'83',col[3]));
 draw(c,'M-17 344C15 323 49 328 96 367S195 364 233 368Q313 372 382 325V441H-17Z',grad(c,319,404,col[3],'#444371'));
 if(id===7||id>=9){
  const snowy=id===7;
  for(let j=0;j<57;j++){
   const x=(j*89+337)%377,y=352+sin(j)*9+(1-(x-180)**2*.00003)*22;
   c.save();c.translate(x,y);c.scale(.55+cos(j*21.39)*.35,.64+sin(j*.41)*.34);
   draw(c,'M-16 0L-10 -11H-13L-6 -24H-10L0 -46L10 -24H6L13 -11H9L16 0Z','#2c416da6');
   if(snowy)draw(c,'M-8 -28L0 -47L7 -29Q-2 -28 -4 -33Z','#dbeceda6');
   c.restore()
  }
 }
 c.restore()
 for(let i=0;i<49;i++){
  const x=i*8-15,y=381+sin(i*1.73+id)*9-(x-180)**2*.00069;
  c.save();c.translate(x,y);c.scale(.65+.32*sin(i*435),.6+cos(i*19.3)*.31);
  draw(c,'M-8 -1L-.1 -10L8 -1V28H-8Z','#343c6e90');
  if(i%3)box(c,-3,2,3,4,.3,'#ffcd7598');
  c.restore()
 }
 const water=grad(c,377,639,col[3],'#324869','#12294d','#101f3e','#0c1831');
 fill(c,water,-16,382,392,260);
 fill(c,grad(c,380,447,col[2]+'92',col[3]+'00'),-16,382,392,67);
 // Dark headlands at different depths. Leave a clear view of the sea.
 draw(c,'M-20 365C47 367 65 364 114 397Q129 408 95 408H-21ZM378 365Q310 360 258 386Q240 395 266 394H378Z','#253a5e');
 for(let i=0;i<30;i++){
  const x=i%2?i*3.7:357-i*3.7;
  circ(c,x,382+(i%2?0:-5)+i*.49,12,'#26365a',null,0,6+i%4*2)
 }
 for(let j=0;j<43;j++){
  const x=(j*113+13)%392-16,y=(j*23%37)+410;
  line(c,x,y,x+2+(j*7%13),y,j%3?'#f1bd9636':'#c989ac55',.8+j%3*.44)
 }
 for(let j=0;j<19;j++){
  const x=161+sin(j*6.1+.9+id)*(6+j*1.65),y=384+j*3.2;
  circ(c,x,y,3+(j*19%14),'#ffcea952',null,0,.9)
 }
 const beacon=id===2||id===13;
 if(beacon)light(c);
 for(let j=0;j<7;j++){
  const k=j+id*3;
  const x=j<4?89-31*j:276+43*(j-4);
  const y=j<4?402-j*3:387+(j-4)*5;
  if(beacon&&j===5)continue;
  if(k%4===1||j===0&&id%3||j===4&&id%3)copse(c,x,y,.9+sin(k)*.28,k);
  else cottage(c,x,y,.57+cos(k*31.11)*.16,k)
 }
 for(let j=0;j<7;j++){
  const k=j+id;
  if(j===3)continue;
  const x=j<3?72-j*39:283+(j-4)*41;
  const y=436+sin(k*2.777)*6-(x-180)**2*.00046;
  if(k%3===1)copse(c,x,y,.97+cos(k)*.37,k);
  else cottage(c,x,y,1+sin(k*27.75)*.22,k)
 }
 for(const side of [1,-1]){
  c.save();if(side<0){c.translate(W,0);c.scale(-1,1)}
  const x=37+10*sin(id*side),y=427+cos(id*9.72)*9;
  cottage(c,x,y+30,1.43,id+(side<0?1:2));
  draw(c,'M-19 446Q0 436 27 447Q42 433 67 449Q96 438 115 460Q152 462 191 496L190 545H-19Z',grad(c,440,513,'#18455c','#172349'));
  copse(c,-3,459,1.45,1+id);copse(c,81,470,.92,3+id);
  c.restore()
 }
 fill(c,grad(c,417,H,'#23194000','#172746a3','#111e3cef','#0a162e'),-16,417,392,H-417);
 weave(c,-16,296,392,348,.31)
}

function clear(){
 if(film)for(const el of [film.back,film.bay,film.cloud])el.width=1;
 film=null
}
function prepare(id,density){
 clear();
 const col=dusk[id];
 // Only the sky visible above the waterline needs backing memory.
 const density2=Math.min(2,Math.max(1.25,density));
 film={id,back:surface(W,skyH,c=>sky(c,id,col),density2),
  bay:surface(W+32,H-235,c=>shore(c,id,col),density2),
  cloud:surface(192,74,c=>cotton(c,col),density2)}
}
const clouds=[[-39,171,.72],[318,196,.56],[23,270,.56],[330,239,.84],[-39,235,1.16],[277,170,.38]];
function paint(c,id,t=0,u=0){
 if(!film||film.id!==id)prepare(id,c.canvas.width/W);
 c.save();c.lineJoin=c.lineCap='round';
 const opacity=c.globalAlpha;
 c.drawImage(film.back,0,0,W,skyH);
 const drift=8*sin(.38*t+.67*id)+10*u;
 for(let j=0;j<clouds.length;j++){
  const [x,y,scale]=clouds[j],w=192*scale;
  const xf=x+(j+1)*drift*.22-10+12*sin(id*31+j*11);
  c.globalAlpha=opacity*((j===4||j===3) ? .53 : .42);
  c.drawImage(film.cloud,xf-w*.45,y+sin(id+j*1.2)*18+1.4*sin(t*.7+j*3),w,74*scale)
 }
 for(let j=0;j<13;j++){
  const x=(j*83+id*71)%358+3,y=(j*59+id*52)%182+46;
  if((x-dusk[id][5])**2+(y-139)**2<1125)continue;
  const p=.5+.5*cos(j*3.7+t*1.25);
  c.globalAlpha=opacity*(.43+.55*p);glint(c,x,y,1.4+3*p,'#fffbd4')
 }
 c.globalAlpha=opacity;
 const dx=sin(t*.39)*2+(u-.5)*9;
 c.drawImage(film.bay,-16+dx,235,W+32,H-235);
 for(let j=0;j<7;j++){
  const x=150+29*cos(j*3.89)+sin(t*1.23+j)*4+dx,y=387+j*8;
  c.globalAlpha=opacity*(.34+.26*sin(t*1.82+j*2.3));
  line(c,x,y,x+8+sin(t*1.61+j*5)*5,y,'#ffeac3',1.2)
 }
 c.globalAlpha=opacity;
 if(id===2||id===13){
  const x=322+dx,y=327;
  const lamp=.5+.5*cos(t*1.04);
  c.globalAlpha=opacity*(.18+.21*lamp);
  c.save();c.translate(x,y);c.rotate(-.055+.087*sin(t*.66));c.scale(.77+.22*lamp,.83);
  const ray=c.createLinearGradient(-173,0,0,0);
  ray.addColorStop(0,'#ffe49300');ray.addColorStop(1,'#fff19c');
  draw(c,'M0 4L-173 25V-25L0 -4Z',ray);c.restore();
  c.globalAlpha=opacity;
  glint(c,x,y,8+lamp*1.8,'#fff8b3')
 }
 if(id===0||id===5||id>=12){
  for(const side of [-1,1]){
   c.save();if(side===1){c.translate(W,0);c.scale(-1,1)}
   for(const [x,y,h,r] of garland){
    c.save();c.translate(x,y);c.rotate(.085*sin(t*1.6+side+x*.22));
    line(c,0,0,0,h,'#f3c987',1);
    star(c,0,h,r,'#ffbf51','#ae5950');c.restore()
   }
   c.restore()
  }
 }
 if(id===7){
  for(let j=0;j<46;j++){
   const y=65+(j*117.3+t*(11+j%8))%354,x=(j*143.2+7*sin(j+1.03*t))%368;
   c.globalAlpha=opacity*.67*sin((y-65)*Math.PI/354);
   circ(c,x,y,.72+j%3*.49,'#ebfaff')
  }
 }
 // Airborne fibres hover just above the lower roofs.
 for(let j=0;j<14;j++){
  const x=32+(.5+.5*cos(j*18.12+id))*70+7*sin(t*.85+j);
  const y=311+cos(j*4.581+id)*114+12*sin(t*.53+j);
  c.globalAlpha=opacity*(.34+.26*sin(j*2.635+1.88*t));
  circ(c,j%2?x:W-x,y,.92+j%3*.28,'#fffaac')
 }
 c.restore()
}
return {paint,clear}
})();

