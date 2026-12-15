/* The little streets inside a district. A house follows the same local
   coordinates as its door, cameo and hanging sign, even when mirrored. */
const Streets=(()=>{
'use strict';
const {box:B,circ:E,line:L,grad:G,glint,star,heart}=Art;
const {PI,cos,sin}=Math,TAU=PI*2;
const houses=[
 [['Булочная',0,'shop','bread'],['Лавка зонтов',2,'tent','umbrella'],['Мансарда',1,'gable','moon']],
 [['Мыльная лавка',4,'shop','foam'],['Дом прищепок',5,'gable','linen'],['Прачечная',1,'hall','foam']],
 [['Лодочная',1,'gable','sail'],['Дом рыбака',3,'shop','fish'],['Лавка фонарей',0,'hall','light'],['Маяк',0,'tower','beacon']],
 [['Дом садовника',3,'gable','leaf'],['Вишнёвый киоск',2,'shop','cherry'],['Чайный дом',1,'hall','tea'],['Пасека',3,'tent','hive'],['Висячий сад',0,'garden','flower']],
 [['Шарманка',2,'shop','note'],['Дом скрипача',0,'gable','strings'],['Дом колокольцев',1,'hall','bell'],['Нотная лавка',3,'shop','keys'],['Эстрада',5,'tent','note']],
 [['Лавка зерна',4,'shop','wheat'],['Амбар',0,'hall','hay'],['Дом мельника',3,'gable','wheat'],['Пряничная',2,'shop','cookie'],['Мельница',1,'tower','mill']],
 [['Киоск открыток',2,'tent','letter'],['Бумажная лавка',3,'shop','quill'],['Голубятня',4,'tower','bird'],['Дом почтальона',1,'gable','bag'],['Почтамт',0,'hall','letter']],
 [['Лавка семян',0,'shop','leaf'],['Розовый сад',2,'glass','flower'],['Дом травника',3,'gable','tea'],['Лимонный двор',1,'garden','lemon'],['Оранжерея',1,'glass','leaf']],
 [['Часовая лавка',3,'shop','clock'],['Дом кукушки',0,'gable','bird'],['Дом маятника',5,'hall','swing'],['Звонница',1,'tower','bell'],['Куранты',4,'tower','time']],
 [['Лавка пряжи',2,'shop','yarn'],['Дом ткача',4,'hall','linen'],['Дом портнихи',0,'gable','button'],['Красильня',5,'shop','foam'],['Швейная',1,'hall','yarn']],
 [['Звёздная лавка',4,'shop','star'],['Дом картографа',1,'hall','quill'],['Дом Луны',5,'gable','moon'],['Планетарий',4,'dome','planet'],['Обсерватория',5,'dome','scope']],
 [['Кондитерская',2,'shop','cookie'],['Дом свечей',3,'gable','light'],['Карусель',1,'tent','horse'],['Дом фейерверков',4,'hall','star'],['Шапито',0,'tent','star']]
];
const names=houses.map(row=>row.map(([name])=>name));
const height=id=>id<2?304:id===2?354:406;
const lanes=[
 [94,259,109],[252,93,243],[90,259,104,256],
 [93,267,111,276,108],[253,85,238,92,256],[99,266,88,252,101],
 [97,263,110,274,103],[270,106,257,90,245],[89,245,79,247,95],
 [266,91,251,82,249],[102,263,79,244,98],[261,90,243,82,254]
];
function points(id){
 const ys=id<2?[229,148,66]:id===2?[280,210,134,63]:[333,269,204,140,73];
 return lanes[id].map((x,i)=>({x,y:ys[i],yLabel:ys[i]+51}))
}

// Districts share the fabric, light direction and plant species of the atlas.
const ground=[
 ['#a4d991','#c7e993','#98d08c','#59986a','#57bdb5','#329487','#1c6a66','#154960','#fff2bd','#f2d291','#c09058','#dafdaf'],
 ['#c7e887','#eced9a','#b2d567','#7b9d3a','#c2e257','#87ba43','#488750','#295345','#fff4ba','#efcf8f','#c68c51','#e2fd81'],
 ['#eece79','#f7dfa0','#dbae61','#ba7747','#ffcd47','#f99437','#ce5842','#834348','#fff2bc','#ffda92','#c88349','#ffdc83'],
 ['#93a9af','#91b3af','#739699','#426c7a','#68bcc0','#378594','#345477','#23335a','#ffe7a8','#e0b587','#9b6c65','#99b7d0']
];
const tiles=[
 ['#ffbe71','#f66d40','#d5402d','#9d3130','#6f342f'],
 ['#91e8cc','#37b8ab','#1d8890','#1c586f','#153f54'],
 ['#ffb9b1','#f57892','#c5496c','#903457','#632b49'],
 ['#ffe392','#fcb64f','#ea7525','#b74c24','#804531'],
 ['#9dc4ff','#5b8fce','#3e60a5','#2a407d','#202b5a'],
 ['#d6a6f8','#a571c8','#7c469f','#633873','#42295d']
];
const dark='#774337',wood='#aa6541',gold='#ffbf51',milk='#fff5d2',light='#ffffec',pane='#20465b';
const D=(c,d,...paint)=>Art.draw(c,new Path2D(d),...paint);
function at(c,x,y,s,f){
 c.save();c.translate(x,y);c.scale(s,s);f();c.restore()
}
function haze(c,x,y,r,color,h=r){
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.save();c.translate(x,y);c.scale(r,h);E(c,0,0,1,g);c.restore()
}
const shadow=(c,x,y,r,h,a='#42324275')=>haze(c,x,y,r,a,h);
function randomSource(i){
 let seed=3583+(i+1)*5819;
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function bloom(c,x,y,r,col){
 E(c,x+.4,y+r*.38,r,'#51283875','',0,r*.82);
 for(let j=0;j<5;j++)E(c,x+cos(j*TAU/5)*r*.58,y+sin(j*TAU/5)*r*.5,r*.5,col);
 E(c,x,y,r*.42,'#f99834');E(c,x-.2,y-.4,r*.29,'#ffeb67')
}
function flowerbed(c,x,y,r,R,k,flowers=true){
 shadow(c,x+2,y+1,r*1.75,r*.52);
 for(let j=-2;j<3;j++){
  const px=x+r*j*.39,py=y-r*(.2+.13*R()),b=r*(.23+R()*.18);
  E(c,px,py+1,b,k[7]);
  E(c,px-.35,py,b,G(c,py-b,py+b,k[11],'#78ad51','#28725b'));
  if(flowers&&R()<.72)bloom(c,px,py-b*.43,b*.64,['#fff5ce','#ff7965','#fcaf68','#ff97ac'][j+2]||milk)
 }
}
function tree(c,x,y,r,R,k,district,variant){
 const pine=district===3&&variant!==3;
 const foliage=variant===3?[
  ['#bfdf7f','#66b577','#349074','#206063'],
  ['#fff4b0','#ffa2aa','#de718c','#9a5365'],
  ['#ffe96c','#fdb623','#f49230','#a45132'],
  ['#ffb9d9','#bc8fc9','#845898','#404571']
 ][district]:k.slice(4,8);
 shadow(c,x+r*.55,y-r*.11,r*1.8,r*.75);
 shadow(c,x,y,r*.8,r*.3,'#281e32bb');
 at(c,x,y,r/20,()=>{
  D(c,'M-2 -23Q-1 -4 -5 0Q0 2 4 0L2 -11L11 -21L1 -16L1 -26Z',dark,k[7],.7);
  D(c,'M-3 -1Q-1 -5 -1 -13',null,'#e89856',1.35);
  if(pine){
   for(let j=0;j<3;j++){
    const a=1-j*.15;
    at(c,0,-9-12*j,a,()=>{
     D(c,'M-19 -7Q-10 -20 -4 -38Q0 -48 4 -38Q10 -18 19 -7C16 5 -14 6 -19 -7Z',G(c,-39,3,...foliage),foliage[3],.8);
     D(c,'M-16 -10Q-7 -24 -4 -37L-6 -13L-10 -15L-10 -10Z','#fff6d546');
     D(c,'M4 -31Q15 -7 18 -7Q13 0 4 1L6 -8L3 -7Z','#141c593d')
    })
   }
  }else{
   c.scale(variant===1?.75:1,variant===1?1.37:1);
   for(let [u,v,a] of [[11,-25,10],[-10,-22,11],[0,-28,18]]){
    const g=c.createRadialGradient(u-a*.38,v-a*.67,.1,u,v,a*1.13);
    foliage.forEach((col,i)=>g.addColorStop([0,.45,.84,1][i],col));
    E(c,u,v+1.2,a,foliage[3]);E(c,u,v,a,g)
   }
   for(let i=0;i<21;i++){
    const u=R()*29-15,v=-27-Math.sqrt(225-u*u)+R()*21;
    E(c,u,v,.38+R()*1.3,R()>.5?'#ffffce58':'#28374926',null,0,.55)
   }
   D(c,'M-11 -37Q-6 -43 1 -42',null,'#ffffbf66',2.5);
   if(district===1&&variant!==3)for(let [u,v] of [[-13,-29],[4,-17],[7,-34],[13,-22],[-8,-19]]){
    E(c,u+.5,v+1,2.5,'#6342398a');E(c,u,v,2.1,G(c,v-2,v+2,'#ffcb5c','#f35536','#b83332'));
    L(c,u,v-2,u+1,v-3,'#27573e',.8);E(c,u-.6,v-.8,.52,milk)
   }
  }
 })
}
function trail(c,pts,h,k,R){
 const road=new Path2D();
 const xs=pts.map(({x})=>x<180?168:192);
 road.moveTo(180,h+6);
 let prev=h,center=180;
 for(let i=0;i<pts.length;i++){
  const {x,y}=pts[i],u=xs[i],v=y+13,mid=(prev+v)*.5;
  road.bezierCurveTo(center,mid,u,mid,u,v);
  road.moveTo(x,y+17);
  road.bezierCurveTo(x,y+58,u,v+27,u,v);
  prev=v;center=u
 }
 road.bezierCurveTo(center,32,180,40,180,-12);
 for(let [w,col] of [[24,k[3]+'65'],[22,k[10]],[20,k[8]],[17,k[9]]])Art.draw(c,road,null,col,w);
 // place small clusters of pavers on the bends
 for(let i=0;i<pts.length;i++){
  let {x,y}=pts[i],u=xs[i],v=y+13;
  for(let n=0;n<18;n++){
   let a=R(),b=1-a,m=1+R()*2;
   const px=x*b*b*(b+3*a)+u*a*a*(a+3*b)+13*R()-6.5;
   const py=(y+17)*b**3+3*(y+58)*a*b*b+3*(v+27)*a*a*b+v*a**3+R()*10-5;
   E(c,px,py,m,R()>.3?'#fff8d45e':'#b0765244',null,0,m*.48)
  }
  for(let j=-1;j<2;j++){
   B(c,u+j*3,v+j*7.3,4+R()*3,3.5,1.65,'#a3633733');
   B(c,u+j*3-.5,v+j*7.3-1,4+R()*3,3.5,1.65,k[8]+'a7')
  }
 }
}
function landscape(c,id,pts,k,R){
 const h=height(id),d=id/3|0;
 const side=pts.at(-1).x<180?1:-1;
 c.fillStyle=G(c,0,h,...k.slice(0,3));c.fillRect(0,0,360,h);
 for(let i=0;i<64;i++){
  let x=R()*360,y=R()*h,r=R()*70+16;
  haze(c,x,y,r,R()<.5?k[3]+'52':k[11]+'85',r*.74)
 }
 for(let i=0;i<510;i++){
  let x=R()*360,y=R()*h,j=1+R()*2;
  E(c,x,y,j,R()>.52?'#fffcee56':'#555d3526',null,0,j*.43);
  if(i%4===0){
   L(c,x,y,x-1.8,y-3,k[3]+'8a',1);L(c,x+.4,y,x+2,y-2.2,k[3]+'8a',1)
  }
 }
 // Harbor coves, sweeping hill terraces, brick paths, shadowed valleys.
 c.save();if(side<0){c.translate(360,0);c.scale(-1,1)}
 const rim=new Path2D('M-6 41Q22 66 58 31T144 11Q161 18 176 19Q200 16 211 36Q234 71 279 64Q334 57 321 122T359 189L374 195V-12H-12Z');
 const water=d===0;
 for(const [s,col] of [[18,k[3]+'4a'],[12,water?'#fdedb1':k[11]],[8,water?'#be8357':k[3]],[4,water?'#fcffd6':k[3]]])Art.draw(c,rim,null,col,s);
 Art.draw(c,rim,water?G(c,0,131,'#299eb7','#48cfcd','#85e2c3'):G(c,0,131,k[7],k[6],k[5]));
 c.save();c.clip(rim);
 for(let j=0;j<130;j++){
  const x=R()*360,y=R()*114;
  E(c,x,y,R()*5+1,j%3?'#ffffec73':'#19375247',null,0,.35+R()*.46)
 }
 c.restore();c.restore();
 trail(c,pts,h,k,R);
 // Objects grouped in depth bands, with open space for the range chips.
 for(let n=0;n<2;n++){
  const s=n?1:-1,m=n?360:0;
  for(let j=-10;j<h+45;j+=18+R()*15){
   const x=m-s*(2+R()*19),r=12+R()*13;
   tree(c,x,j,r,R,k,d,R()*4|0);
   if(R()<.72)flowerbed(c,m-s*27,j+4,5+R()*8,R,k)
  }
 }
 for(let j=0;j<pts.length;j++){
  const {x,y}=pts[j],s=x<180?1:-1;
  for(let z of [-1,1]){
   const tx=x+z*(46+7*R());
   if(Math.abs(tx-180)>33||j===pts.length-1)tree(c,tx,y-14,10+R()*6,R,k,d,R()*4|0);
   flowerbed(c,tx,y-4,11+R()*5,R,k)
  }
  if(j>0){
   const u=x+s*62,v=y+68;
   flowerbed(c,u,v,6+R()*4,R,k);
   flowerbed(c,x-s*45,y+62,8+R()*6,R,k)
  }
 }
 for(let n=0;n<54;n++){
  const x=R()*360,y=R()*h;
  if(Math.abs(x-180)>36&&y>68)bloom(c,x,y,R()*1.5+.75,n%2?'#fff7cf':'#ffae6a')
 }
}

function windowPane(c,x,y,w,h,t,door=false){
 at(c,x,y,1,()=>{
  B(c,-w/2-2,-h-1,w+4,h+4,[w,w,1,1],dark);
  B(c,-w/2-1,-h-2,w+2,h+3,[w,w,1,1],milk);
  B(c,-w/2,-h,w,h,[w,w,0,0],door?t[3]:pane,dark,1);
  B(c,-w/2+1.4,-h+1.7,w-2.8,h-3.3,[w,w,0,0],G(c,-h,0,pane,'#ed8734','#ffe373','#fff7c6'),pane,.7);
  if(door){
   B(c,-w/2+.65,-h*.55,w-1.3,h*.55,[2,2,.6,.6],G(c,-h*.6,0,t[1],t[3]),t[4],.8);
   L(c,0,-h*.55,0,-1,t[4],.8);
   for(let v of [-1,1]){
    B(c,v*3.75-2.5,-h*.39,5,h*.29,.65,t[2],t[1],.7);E(c,v*1.9,-h*.42,1.1,gold,dark,.5)
   }
   B(c,-w/2-2,-1,w+4,3,.65,wood,dark,.9);
   L(c,-w/2-1,-1,w/2+1,-1,'#ffc773',1)
  }else{
   L(c,0,-h+1,0,-.6,pane,1);
   L(c,-w/2+.4,-h*.59,w/2-.4,-h*.59,pane,1.2);
   B(c,-w/2-2,-.8,w+4,2.7,.6,wood,dark,.65)
  }
  E(c,-w*.21,-h*.68,w*.065,'#fffde8','',0,1.6)
 })
}
function chimney(c,x,y){
 B(c,x-5,y-14,9,18,1,wood,dark,1);
 B(c,x-4.4,y-12,5,16,.7,'#df8351');
 L(c,x-4,y-8,x+2,y-8,'#ffbb69',.8);
 L(c,x-1,y-12,x-1,y-8,'#ffbb69',.7);
 B(c,x-7,y-15,13,4,1.4,'#b8553b',dark,1);
 L(c,x-6,y-14.6,x+3,y-14.6,'#ffd58a',1);
 B(c,x-5,y-16,9,2,1,dark)
}
function tilework(c,t,shape,glass){
 let form=new Path2D(shape);
 Art.draw(c,form,G(c,-36,-1,t[0],t[1],t[2]),t[4],1.65);
 c.save();c.clip(form);
 if(glass){
  for(let x=-60;x<50;x+=11){
   L(c,x+19,-41,x,0,'#216679',2.9);
   L(c,x+18,-41,x-1,0,milk,1.45);
   L(c,x+24,-39,x+5,0,'#f3fff862',2.35)
  }
  for(let y=-31;y<=-5;y+=12){
   L(c,-51,y+1,49,y+1,'#267580',2.65);L(c,-51,y,49,y,milk,1.5)
  }
 }else{
  for(let j=0;j<5;j++)for(let i=-6;i<7;i++){
   const x=i*9.6+4.8*(j%2),y=-2-j*7;
   D(c,'M'+x+' '+(y-8)+'v6q4 4 9.6 0v-8',i%3===j%3?'#faff8620':'#64223212',t[3]+'ba',1.25);
   L(c,x+1.8,y-7,x+1.3,y-4,'#fff3c661',1)
  }
 }
 c.restore()
}
function striped(c,a,b,y,t,n,flare=5){
 for(let j=0;j<n;j++){
  const x=a+j*(b-a)/n,u=(b-a)/n,p=x+flare*(j/n*2-1),v=u+2*flare/n;
  c.beginPath();c.moveTo(x,y-9);c.lineTo(x+u,y-9);c.lineTo(p+v,y);
  c.bezierCurveTo(p+v,y+6,p,y+6,p,y);c.closePath();
  c.fillStyle=G(c,y-9,y+4,...(j%2?[milk,'#fffbd7','#e1a961']:[t[0],t[1],t[3]]));
  c.fill();c.strokeStyle=j%2?wood:t[3];c.lineWidth=.65;c.stroke()
 }
}
function cottage(c,kind,t,R,k,sign){
 const shop=kind==='shop',hall=kind==='hall',glass=kind==='glass',garden=kind==='garden';
 const w=hall||glass?41:shop?37:32;
 c.save();c.translate(-7,0);
 // Shadowed side wall and gable
 at(c,w,0,1,()=>{
  D(c,'M-2 -5L11 -36L21 -19V16L0 28Z',G(c,-20,25,dark,'#d38e5a','#dca869'),dark,1.5);
  D(c,'M3 -1L12 -27L18 -19V11L3 19Z','#ffe6a447');
  D(c,'M1 24L21 13V18L1 30Z',wood,dark,1.35);
  if(!garden){
   D(c,'M10 -36L19 -40L26 -18L21 -16Z',t[3],t[4],1)
  }
  for(let x of [6,15]){
   c.save();c.transform(.54,-.3,0,.88,x,x===6?13:8);
   windowPane(c,0,0,10,15,t);c.restore()
  }
 });
 B(c,-w,-8,w*2,36,2,G(c,-8,28,dark,'#edb777',milk,'#efbe79'),dark,1.6);
 B(c,-w-1,23,w*2+2,6,1,wood,dark,1.1);
 B(c,-w-1,23,w*2+2,2,1,'#eb9c57');
 for(let x of [-w+1,w-1]){
  B(c,x-1.75,-6,3.5,31,.7,wood,dark,.7);L(c,x-1,-3,x-1,21,'#ffc676',.85)
 }
 for(let i=0;i<12;i++){
  B(c,Math.floor(R()*(w*2-9))-w+2,R()*21,3+R()*2,2,.7,'#a35e332a')
 }
 const xw=(w+8)*.56;
 for(let j of [-1,1]){
  let x=xw*j;
  for(let l of [-1,1]){
   B(c,x+l*(shop?9:7)-1.5,6,3,13,.5,t[2],t[4],.6);
   for(let a=7;a<19;a+=4)L(c,x+l*(shop?9:7)-1,a,x+l*(shop?9:7)+1,a,t[0],.65)
  }
  windowPane(c,x,19,shop?14:10,16,t);
  flowerbed(c,x,21,6,R,k);
  B(c,x-6.5,20.8,13,3.4,.55,'#cc6b48',dark,.7)
 }
 if(shop){
  for(let j of [-1,1])striped(c,j*xw-8,j*xw+8,6,t,5,3)
 }
 if(!garden&&!glass)chimney(c,w-8,-30);
 if(!garden){
  const roof='M'+(-w-6)+' -4L'+(-w+9)+' -35H'+(w+14)+'L'+(w+5)+' -4Q'+(w-1)+' -1 '+(w-6)+' -3H'+(-w-6)+'Z';
  tilework(c,t,roof,glass);
  L(c,-w+8,-35,w+13,-35,t[4],4.2);
  L(c,-w+8,-36,w+13,-36,t[0],2.1);
  L(c,-w-5,-3,w+4,-3,t[4],3.5);L(c,-w-5,-4,w+4,-4,t[0],1.2);
  if(glass){
   B(c,-12,-40,34,5,1,milk,t[3],.9);
   for(let j=-1;j<5;j++)L(c,j*5-3,-40,j*5-3,-35,t[3],1);
   D(c,'M-15 -40Q-9 -50 6 -50Q17 -50 25 -40Z',G(c,-50,-40,t[0],t[2]),t[3],1);
   D(c,'M-5 -40Q-3 -49 6 -50Q11 -49 15 -40M6 -49V-40',null,milk,1.1);
   E(c,6,-51,3,gold,dark,.9,1.8)
  }else if(hall){
   for(let x of [-23,25])at(c,x,-15,.8,()=>{
    B(c,-7,-9,14,12,1,milk,dark,1);
    windowPane(c,0,2,7,10,t);
    D(c,'M-10 -8L0 -17L11 -8L8 -6L0 -13L-8 -6Z',t[0],t[4],1.3)
   })
  }
 }else{
  D(c,'M-36 -1V-13L-15 -29H53V-14L38 -1Z','#68994c',dark,1.4);
  B(c,-35,-12,73,12,1.3,G(c,-12,0,'#ffda81',wood),dark,1);
  for(let j=-30;j<=36;j+=8)L(c,j,-2,j,-14,dark,2.5);
  for(let j=-23;j<45;j+=12)flowerbed(c,j,-19,9+R()*6,R,k);
  for(let j=-31;j<40;j+=9)flowerbed(c,j,-9,6+R()*3,R,k);
  striped(c,-8,13,-27,t,5,9);
  L(c,0,-29,0,-21,wood,1.6)
 }
 // projecting porch and dormer
 const peak=kind==='gable'?-39:hall?-33:-26;
 D(c,'M-8 29V-8L2 '+peak+'L21 -5V26L12 30Z','#7d453291');
 D(c,'M-12 28V-8Q-11 -14 0 '+peak+'Q12 -13 12 -8V28Z',G(c,-20,25,'#ee9a4d',milk,'#ffd881'),dark,1.4);
 if(sign==='bread'||sign==='cookie'||sign==='foam'||sign==='note'){
  B(c,-13,-40,26,6,1.2,'#b66c42',dark,.7);
  D(c,'M-16 -38Q-10 -50 0 -50Q11 -50 16 -38Z',t[2],t[4],1);
  D(c,'M-12 -40Q-7 -48 0 -48Q7 -48 12 -40',null,t[0],1.2);
  if(sign==='bread'||sign==='cookie'){
   B(c,-6,-46,12,6,3,gold,dark,.8);
   for(let u of [-4,0,4])L(c,u,-43,u+.58,-46,milk,1)
  }else if(sign==='foam'){
   E(c,-3,-43,2.6,'#9ce9ed',milk,.8);E(c,2,-44,2.2,'#bbf2f9',milk,.8)
  }else{E(c,-2,-42,2,milk);L(c,-.5,-42,-.5,-47,milk,1.4)}
 }
 if(kind==='gable'||hall){
  D(c,'M0 '+peak+'l13 -1L24 -10L14 -6Z',t[2],t[4],1.1);
  for(let j=0;j<3;j++)L(c,3+j*3,peak+3+j*7,14+j*3,peak+3+j*7,t[3],.9)
 }
 for(let [delta,col,b] of [[1,t[4],5],[0,t[1],3.1],[-1,t[0],1.35]]){
  D(c,'M-16 '+(-5+delta)+'Q-13 -8 0 '+(peak+delta)+'Q12 -9 16 '+(-5+delta),null,col,b)
 }
 if(sign==='fish'||sign==='sail'||sign==='leaf'||sign==='wheat'){
  L(c,-14,-35,-14,-50,dark,1.8);L(c,-23,-45,-5,-45,dark,1.25);
  if(sign==='fish'||sign==='sail'){
   D(c,'M-23 -49L-20 -46Q-13 -51 -6 -45Q-13 -39 -20 -44L-23 -41Z',gold,dark,.8);
   E(c,-10,-45,.65,dark)
  }else D(c,'M-22 -49L-14 -45L-22 -41ZM-10 -48L-4 -45L-10 -42Z',gold,dark,.7);
  E(c,-14,-50,1.7,gold,dark,.65)
 }
 if(sign==='light'||sign==='star'||sign==='bell'){
  for(let j of [-1,1]){
   L(c,j*31,-4,j*31,1,dark,1.4);E(c,j*31,1,3.6,gold,dark,.8,4.2);E(c,j*31,0,2,milk)
  }
 }
 windowPane(c,0,29,16,24,t,true);
 c.restore();
 return [-7,peak===-39?-16:-12,10]
}

function roundHouse(c,kind,sign,t){
 const tent=kind==='tent',dome=kind==='dome',mill=sign==='mill',beacon=sign==='beacon';
 const w=dome||tent?37:mill?26:23;
 let wall=c.createLinearGradient(-w,0,w,12),g=dome?t:['#ffe89e','#fff6cf','#efcb8b','#a76a47','#794133'];
 for(let j=0;j<5;j++)wall.addColorStop([0,.25,.58,.88,1][j],g[j]);
 const shape=new Path2D('M-'+w+' 18Q-'+(w-1)+' 27 -4 30Q'+w+' 31 '+w+' 18L'+(w-6)+' -25H-'+(w-6)+'Z');
 Art.draw(c,shape,wall,dark,1.4);
 c.save();c.clip(shape);
 if(beacon||tent){
  for(let j=-4;j<=4;j++){
   if(tent){
    L(c,j*10,-6,j*12,29,t[2]+'cb',5);
    L(c,j*10,-5,j*12,28,t[3]+'a3',1)
   }else if(j===0||j===1)D(c,'M-24 '+(j*25-22)+'q24 12 48 0',null,t[2],11)
  }
 }else{
  for(let j=-4;j<=5;j++)D(c,'M-39 '+(j*7-12)+'q32 17 77 4',null,dome?'#ffdd983c':'#8c51232e',.85)
 }
 c.restore();
 const ledge='M-'+w+' 18C-'+(w-4)+' 31 '+(w-8)+' 34 '+w+' 18';
 D(c,ledge,null,dark,6);D(c,ledge,null,t[2],4.2);D(c,ledge,null,gold,1.6);
 for(let j of [-1,1]){
  const u=(w-8)*j;
  c.save();c.transform(.85,-.36*j,0,1,u,16);
  windowPane(c,0,0,9,14,t);c.restore()
 }
 windowPane(c,-3,29,16,22,t,true);
 if(tent){
  D(c,'M-46 -13Q-1 -25 46 -13L40 2Q0 10 -42 1Z',t[4],t[4],1);
  for(let j=-5;j<=4;j++){
   let u=j*9,v=-7-u*u*.0035,a=j*2;
   D(c,'M'+a+' -38Q'+(u*.57)+' -23 '+u+' '+v+'q4 11 10 '+(-j*.42)+'Q'+(u*.57+6)+' -22 '+(a+2.5)+' -38Z',G(c,-38,1,...(j%2?[milk,'#fff7cd','#efad59']:[t[0],t[1],t[2],t[3]])),j%2?wood:t[3],.82)
  }
  E(c,0,-38,11,t[2],t[4],1.1,3.2);
  E(c,-1,-41,7,gold,dark,.8,2.2);
  L(c,0,-40,0,-56,dark,1.8);D(c,'M0 -55Q10 -58 16 -52L1 -48Z',t[1],t[4],1);
  return [-3,-8,11]
 }
 if(dome){
  D(c,'M-40 -8C-37 -56 35 -61 40 -8Q0 6 -40 -8Z',G(c,-45,-2,t[0],t[1],t[3],t[4]),t[4],1.7);
  for(let j=-3;j<=3;j++){
   const u=j*12;
   D(c,'M-6 -43Q'+u+' -33 '+u+' '+(-2-Math.abs(j)*1.5),null,t[4],2.3);
   D(c,'M-6 -43Q'+(u-1)+' -33 '+(u-1)+' '+(-2-Math.abs(j)*1.5),null,t[0],1)
  }
  D(c,'M-40 -8Q-6 5 40 -8',null,t[4],6);D(c,'M-40 -8Q-6 5 40 -8',null,gold,2.5);
  E(c,-6,-44,5,gold,dark,.8,2);
  if(sign==='scope')at(c,10,-24,1,()=>{
   c.rotate(-.49);
   E(c,-1,0,10,t[4],gold,1.8);
   B(c,-1,-7,36,14,2,G(c,-7,7,t[0],t[3],t[4]),t[4],1);
   for(let x of [4,9,29])B(c,x,-8,2.5,16,.7,gold,dark,.6);
   B(c,29,-10,7,20,1.3,gold,dark,.8);
   E(c,36,0,6,'#66d6fc',milk,1.5,9.2);E(c,34,-3.5,1.8,light)
  });
  return [-3,-3,9]
 }
 if(beacon||sign==='bell'||sign==='bird'){
  E(c,0,-20,26,t[3],t[4],1.2,7);
  B(c,-16,-42,32,22,4,G(c,-39,-21,'#ed7b2d',gold,milk),dark,1.3);
  for(let x of [-16,-7,7,16])B(c,x-1.8,-43,3.6,23,1,t[3],t[4],.8);
  D(c,'M-25 -23Q-6 -11 25 -23',null,t[4],4);
  D(c,'M-25 -23Q-6 -11 25 -23',null,gold,1.6);
  for(let j=-3;j<=3;j++)L(c,j*7,-17-j*j*.46,j*7,-24-j*j*.52,t[4],1.3);
  D(c,'M-24 -30Q0 -19 24 -30',null,t[4],1.8);
  D(c,'M-23 -41Q-20 -52 -1 -54Q17 -53 23 -42Q0 -32 -23 -41',G(c,-53,-38,t[0],t[1],t[3]),t[4],1.6);
  E(c,-1,-54,3,gold,dark,.8);
  if(beacon){haze(c,-1,-31,23,'#fff199c6');E(c,-1,-31,4,light,null,0,6);return}
  return [-1,-31,8.7]
 }
 D(c,'M-29 -24Q-10 -36 0 -52Q10 -35 28 -25Q1 -14 -29 -24Z',G(c,-50,-19,t[0],t[1],t[3]),t[4],1.6);
 E(c,0,-52,2.7,gold,dark,.8);
 D(c,'M-26 -25Q0 -16 25 -25',null,gold,1.35);
 if(!mill)return [0,-12,16]
}
// Hand-painted shop signs, without text. Their wood rims recur in the atlas.
function cameo(c,u,v,r,sign,t){
 at(c,u,v,r/10,()=>{
  E(c,.6,1.4,11,'#4f324377');
  E(c,0,0,10.6,G(c,-10,10,'#ffffc4',gold,'#c67934'),dark,1);
  E(c,0,0,8.2,G(c,-8,8,t[4],t[2]),t[3],1);
  const pins=(d,col=milk,b=1.3)=>D(c,d,null,col,b);
  switch(sign){
   case 'star':star(c,0,0,6.9,gold,dark);break;
   case 'clock':case 'swing':case 'time':
    E(c,0,0,8,milk,dark,.8);
    for(let j=0;j<12;j++)E(c,cos(j*PI/6)*6.45,sin(j*PI/6)*6.45,j%3?.37:.72,dark);
    pins('M-3.5 -2L0 0L2 -5',pane,1.1);E(c,0,0,1,'#f57b41');break;
   case 'moon':D(c,'M3 -6C-8 -7 -8 7 2 6Q6 5 6 2Q-3 4 3 -6',gold);glint(c,4,-3,2.1,milk);break;
   case 'hay':
    for(let j of [-1,1]){E(c,j*3,2,3,gold,milk,.8);E(c,j*3,2,1,wood)}
    E(c,0,-3,3,gold,milk,.8);E(c,0,-3,1,wood);break;
   case 'bread':
    c.rotate(-.44);B(c,-7,-3.4,14,7,4,gold,dark,.7);
    for(let x of [-4,0,4])L(c,x-1,-.8,x,-3,milk,1.3);break;
   case 'keys':
    B(c,-6,-4,12,9,.65,milk,dark,.6);
    for(let x of [-3,0,3]){L(c,x,-4,x,4,dark,.65);B(c,x-1,-4,2,5,0,pane)}break;
   case 'strings':
    c.rotate(.46);E(c,0,3,4,gold,milk,.5,3.2);E(c,0,-1,3,gold,milk,.5);
    L(c,0,-7,0,4,pane,1.25);L(c,-1,-7,1,-7,milk,1.2);break;
   case 'note':
    pins('M-3.4 4V-4L4 -6V2 M-3 -2L4 -4',milk,1.7);E(c,-4.5,4,2.2,milk);E(c,2.8,2,2.2,milk);break;
   case 'planet':case 'scope':E(c,0,0,4.8,gold);c.rotate(-.48);E(c,0,0,7.5,null,milk,1.3,1.9);break;
   case 'bird':
    D(c,'M-7 -1L-3 0Q-2 -4 1 -3Q4 -8 5 -1L7 0L5 1Q3 7 -3 4Z',milk);E(c,3,-1.5,.83,dark);break;
   case 'fish':
    D(c,'M-6 -4L-3 -1Q2 -7 7 0Q1 6 -3 1L-6 4Z',milk);E(c,4,-.5,.9,dark);break;
   case 'light':case 'bell':
    D(c,'M-6 4Q-4 2 -4 -2C-4 -7 4 -7 4 -2Q4 2 6 4Z',gold,milk,.8);
    E(c,0,5,1.6,milk);E(c,0,-6,1.2,milk);break;
   case 'linen':pins('M-6 -4Q-3 -6 -2 -3Q0 0 2 -3Q3 -6 6 -4');
    D(c,'M-6 -3L-3 -5Q0 -1 3 -5L6 -3L5 0L3 -1V5H-3V-1L-5 0Z',milk);heart(c,0,1,1.5,t[1]);break;
   case 'bag':pins('M-3 -2Q-3 -7 0 -7Q3 -7 3 -2');B(c,-6,-3,12,8,2,gold,milk,.9);
    pins('M-5 0H5');B(c,-1,-1,2,3,.4,milk);break;
   case 'letter':
    B(c,-6,-4,12,8.5,1,milk,dark,.65);pins('M-5 -3L0 1L5 -3',t[3],1);
    heart(c,0,1.2,2.1,'#ef6955');break;
   case 'lemon':E(c,0,1,5.5,gold,milk,.8,4.4);E(c,2,-3.9,3,'#9eda63','',0,1.6);break;
   case 'cherry':pins('M-4 3L0 -5L4 1');E(c,3,2,2.9,'#f94b38',milk,.9);E(c,-3,3,3,'#f94b38',milk,.9);break;
   case 'wheat':
    pins('M0 6V-6');for(let j=-1;j<=1;j++)for(let s of [-1,1])E(c,s*2,j*3-1,1.6,gold,null,0,1.5);break;
   case 'leaf':case 'quill':
    D(c,'M-5 5Q-7 -5 6 -6Q5 6 -5 5',sign==='leaf'?'#abdb58':gold,milk,.68);
    pins('M-5 5L2 -2',milk,1.3);break;
   case 'flower':bloom(c,0,0,6.1,'#ffa6a0');break;
   case 'button':case 'cookie':E(c,0,0,6.2,gold,milk,1);
    for(let j=0;j<4;j++)E(c,j&1?2:-2,j>1?2:-2,1.14,dark);break;
   case 'foam':for(let [x,y,s] of [[-3,2,3.5],[3,-3,2.6],[-4,-4,1.3],[4,3,1.3]]){
    E(c,x,y,s,'#77dedc77',milk,1);E(c,x-.6,y-.6,.86,light)
   }break;
   case 'sail':D(c,'M-7 3H7L4 6H-4ZM-6 2L0 -6V2ZM1 -3L6 2H1Z',milk);break;
   case 'umbrella':pins('M0 6V-6');D(c,'M-6 0Q-2 -8 2 -5Q6 -4 6 0Z',milk);break;
   case 'tea':B(c,-5,-2,9,6,2,milk);E(c,4,0,2,null,milk,1.4);
    pins('M-2 -4L-3 -6M1 -4L0 -6');break;
   case 'hive':for(let i=0;i<3;i++)B(c,-3-i,-5+3*i,6+i*2,3.5,2,gold,dark,.6);E(c,0,3,1.5,dark);break;
   case 'yarn':E(c,0,0,5.7,milk);pins('M-5 2Q0 1 2 -5M-4 4Q1 3 4 -3M-3 -5L-1 0M3 0L5 3',t[2],1.2);break;
   case 'horse':D(c,'M-3 -6L3 -4Q7 0 4 4L5 6H-3Q0 2 0 0L-5 2L-6 -1L-3 -4Z',gold,milk,.7);E(c,-1,-2,.7,dark);break;
   default:heart(c,0,0,6,gold)
  }
 })
}

function drawHouse(c,house,point,k,R){
 const [,color,kind,sign]=house;
 const t=tiles[color],x=point.x,y=point.y;
 const mirror=x>180?-1:1;
 const scale=kind==='tower'||kind==='tent'?1.055:kind==='hall'?1:kind==='shop'?1.035:1.09;
 at(c,x,y,scale,()=>{
  shadow(c,14,15,75,25,'#333345a8');
  shadow(c,24,17,62,14,'#40303c66');
  D(c,'M-26 22Q13 1 42 4L68 12Q80 23 48 27L7 31Z','#41314029');
  shadow(c,1,25,56,12,'#322537c5');
  c.scale(mirror,1);
  flowerbed(c,-42,21,11,R,k);
  flowerbed(c,40,16,14,R,k);
  let badge=['tower','dome','tent'].includes(kind)?roundHouse(c,kind,sign,t):cottage(c,kind,t,R,k,sign);
  if(badge)cameo(c,...badge,sign,t);
  flowerbed(c,38,24,9,R,k);
  flowerbed(c,-35,29,7,R,k)
 })
}
// Little interludes in the verges. Leave the foreground clear on the
// side where the next house approaches the path.
function fence(c,x,y,n){
 at(c,x,y,1,()=>{
  shadow(c,1,0,9*n,5);
  for(let h of [-9,-3]){L(c,-n*5,h,n*5,h,wood,3.3);L(c,-n*5,h-1,n*5,h-1,'#ffd384',1.1)}
  for(let j=0;j<n;j++)at(c,10*j-5*(n-1),0,1,()=>{
   D(c,'M-2.6 0V-12L0 -15L2.6 -12V0Z',G(c,-15,0,'#fff6bf','#df935c'),dark,.8);
   L(c,-2,-11,-2,-1,milk,1);E(c,0,-9,.82,wood)
  })
 })
}
function lantern(c,x,y,d){
 at(c,x,y,1,()=>{
  shadow(c,2,0,9,3.3);
  E(c,0,0,4,wood,dark,.7,2.3);
  B(c,-1.7,-21,3.4,21,1,wood,dark,.7);
  L(c,-.7,-18,-.7,-4,'#ffb769',.8);
  D(c,'M-6 -29L-4 -19H4L6 -29Z',G(c,-29,-19,'#ffae40',light,'#fcb63c'),dark,1.25);
  D(c,'M-7 -29L-1 -34L7 -29Z',d===3?'#437594':'#39867a',dark,1);
  E(c,0,-34,1.25,gold);haze(c,0,-24,d===3?26:14,'#ffca55a6');E(c,0,-23,2,light,'',0,3)
 })
}
function wash(c,x,y,s=1){
 at(c,x,y,s,()=>{
  shadow(c,2,3,43,7);
  for(let u of [-32,32]){
   L(c,u,0,u,-31,dark,4.6);L(c,u-1,0,u-1,-31,'#d38751',1.7);
   E(c,u,-31,3,gold,dark,1)
  }
  D(c,'M-32 -27Q0 -12 32 -27',null,dark,1.3);
  for(let j=-1;j<=1;j++)at(c,j*17,-19-j*j*2,1,()=>{
   c.rotate(-j*.24);
   const color=j===0?milk:j===1?'#ff8891':'#63d9cd';
   D(c,'M-7 0H7Q6 10 4 15Q-2 12 -9 15Q-6 9 -7 0',color,wood,.7);
   if(j===0)heart(c,-.6,7,3,'#e85a56');
   else{L(c,-7,10,5,10,milk,1.6);L(c,-6,3,6,3,milk,.8)}
   for(let p of [-5,5])B(c,p-1,-2,2,4,.6,gold,dark,.5)
  })
 })
}
function cart(c,x,y,t){
 at(c,x,y,1,()=>{
  shadow(c,3,2,30,6);
  B(c,-18,-15,34,14,2,G(c,-15,0,t[1],t[2],t[3]),t[4],1.2);
  for(let u of [-13,12]){
   L(c,u,-9,u,-28,wood,2.5);E(c,u,-1,5.5,wood,dark,1.3);E(c,u,-1,3.5,milk);E(c,u,-1,1.8,dark)
  }
  for(let j=-2;j<=2;j++)E(c,j*5,-17,3,j%2?gold:'#ff6848',dark,.7);
  B(c,-19,-16,36,3,1,gold,dark,.8);heart(c,-.5,-7.5,4,milk);
  striped(c,-15,15,-26,t,7,5)
 })
}
function field(c,x,y){
 at(c,x,y,1,()=>{
  shadow(c,0,0,29,8);
  for(let i=0;i<15;i++){
   at(c,i*3-21,(i%2)*4,.85,()=>{
    c.rotate(.18*sin(i*3.6));
    L(c,0,0,0,-17,'#bd772c',1.3);
    for(let j=0;j<6;j++)E(c,j%2?1:-1,-11-j*2,1.6,j%2?'#ffdf64':'#ffb24d',wood,.4,2.5)
   })
  }
  fence(c,0,7,5)
 })
}
function arbor(c,x,y,R,k){
 at(c,x,y,1,()=>{
  shadow(c,3,1,37,6);
  D(c,'M-20 0V-13C-20 -40 20 -40 20 -13V0',null,wood,6);
  for(let j=0;j<15;j++){
   const a=j*PI/14,u=21*cos(a),v=-4-25*sin(a);
   E(c,u,v,6,G(c,v-6,v+6,'#afe265','#43995d','#266e56'));
   if(j%2===0)bloom(c,u-1,v-1,3.9,j%3?'#ff9596':milk)
  }
  flowerbed(c,-20,3,10,R,k);flowerbed(c,20,3,10,R,k)
 })
}
function tuckedCorner(c,id,pts,k,R){
 const h=height(id),d=id/3|0;
 const left=pts.at(-1).x<180;
 c.save();if(!left){c.translate(360,0);c.scale(-1,1)}
 if(d===0){
  // Plank bridge to the next street
  for(let j=0;j<4;j++){
   B(c,165-j*.7,7*j-2,29+j*.4,7.8,1.3,G(c,j*7,j*7+7,'#ffc67a','#bd7547'),dark,.75);
   L(c,172,j*7+1,183,j*7+1,'#ffebba',.7)
  }
  for(let x of [164,194]){
   B(c,x-2,6,5,17,1,wood,dark,.7);E(c,x+.5,6,3,milk,wood,1,1.8)
  }
  if(id<2){
   if(id===1){wash(c,99,h/2+16);wash(c,258,h-19,.87)}
   else{cart(c,264,h-20,tiles[1]);fence(c,92,165,6);flowerbed(c,75,166,14,R,k);flowerbed(c,108,166,11,R,k)}
   lantern(c,136,h/2+17,d)
  }else{fence(c,79,326,5);flowerbed(c,98,326,12,R,k)}
 }else{
  for(let x of [234,294])tree(c,x,54,13,R,k,d,1);
  if(id===3||id===7)arbor(c,266,58,R,k);
  else if(id===5)field(c,263,51);
  else if(id===9)wash(c,265,50,.86);
  else if(id===6){
   shadow(c,266,54,22,6);
   L(c,264,52,264,36,dark,5);
   B(c,250,20,28,21,6,G(c,20,41,'#ffb167','#f35940','#9e3c35'),dark,1);
   B(c,256,26,16,3,1,dark);heart(c,264,35,3.5,milk);
   B(c,254,15,20,8,3,'#db5635',dark,1.2);L(c,256,16,271,16,'#ffc374',1.3)
  }else if(id===10){
   E(c,262,46,29,'#44586b',k[11],1,10);
   for(let j=0;j<5;j++){let u=248+j*7,v=45-7*sin(j*.72);glint(c,u,v,3,milk)}
  }else cart(c,265,48,tiles[id%6]);
  flowerbed(c,246,55,8,R,k);flowerbed(c,286,56,7,R,k);
  for(let j=0;j<11;j++){
   const x=R()*93+215,y=R()*18+5;
   E(c,x,y,.6+R(),d===3?'#fff4bd':'#fff8c869')
  }
 }
 const u=258,v=h-23;
 if(id>2){
  if(id===5)field(c,u,v);
  else if(id===4||id===8||id===11)arbor(c,u,v,R,k);
  else if(id===10){fence(c,u,v,5);lantern(c,u+31,v,3)}
  else cart(c,u,v+2,tiles[(id+1)%6]);
  flowerbed(c,u-28,v+6,9,R,k)
 }
 c.restore();
 for(let j=1;j<pts.length;j++){
  const {x,y}=pts[j],u=x+(x<180?1:-1)*63;
  if(j%2===1||d===3)lantern(c,u,y+55,d);
  if(j>1&&j%2===0&&id!==1){
   const q=x+(x<180?-1:1)*57;
   fence(c,q,y+58,3);flowerbed(c,q+8,y+59,8,R,k)
  }
 }
}
function render(c,id,pts){
 const k=ground[id/3|0],R=randomSource(id);
 c.lineJoin=c.lineCap='round';
 landscape(c,id,pts,k,R);
 tuckedCorner(c,id,pts,k,R);
 for(let i=pts.length-1;i>=0;i--)drawHouse(c,houses[id][i],pts[i],k,R);
 const h=height(id),night=id>=9;
 haze(c,78,75,228,night?'#c0ccff21':'#ffffaa37');
 for(let x of [0,360])haze(c,x,h-5,99,night?'#14205388':'#1554464b',h*.8);
 if(night){
  c.fillStyle='#181e5a23';c.fillRect(0,0,360,h);
  for(let {x,y} of pts)haze(c,x,y+13,64,'#ffbf4646',45)
 }
 if(id===4||id===11||id===9)garland(c,1,night);
 Art.weave(c,0,0,360,h,.45)
}
function wheel(c,x,y,t){
 at(c,x,y,1,()=>{
  c.rotate(t*.45+.38);
  for(let j=0;j<4;j++){
   c.rotate(PI/2);
   L(c,0,0,0,-39,dark,3);L(c,0,0,0,-39,'#ffc676',1.4);
   D(c,'M1 -10L7 -10L11 -39H1Z',milk,dark,1.1);
   for(let n=0;n<5;n++)L(c,1,-14-n*5,7+n*.65,-14-n*5,wood,.6)
  }
  E(c,0,0,6.5,gold,dark,1.35);E(c,0,0,3,'#eb6044',dark,.8)
 })
}
function boat(c,x,t){
 at(c,x+16*sin(t*.28),39+1.5*sin(t*1.6),.88,()=>{
  for(let j=-2;j<=2;j++){
   const u=j*11+sin(t*2+j)*2;
   L(c,u-5,5+cos(t*1.4+j),u+4,5+cos(t*1.4+j),'#fffccada',1.3)
  }
  c.rotate(.07*sin(t*1.6));
  E(c,1,4,21,'#115c7f57',null,0,3.7);
  Art.draw(c,'M-17 -2H18L11 4Q0 7 -10 4Z','#ef5936',dark,1);
  L(c,-17,-2,18,-2,milk,2.3);L(c,-1,-24,-1,-2,dark,1.6);
  Art.draw(c,'M-3 -22Q-13 -15 -15 -5L-3 -5ZM1 -19L14 -5H1Z',milk,wood,.8);
  Art.draw(c,'M0 -24L10 -23L0 -20Z','#f37256')
 })
}
function garland(c,y,night){
 at(c,0,y,1,()=>{
  for(let x of [0,180]){
   at(c,x,0,1,()=>{
    D(c,'M-8 -6Q100 36 188 -6',null,night?'#26244e':wood,1.4);
    for(let j=0;j<12;j++){
     const a=(j+.4)/12,u=-8+216*a-20*a*a,v=-6+84*a*(1-a);
     if(night){
      haze(c,u,v+3,11,'#ffbb2ced');L(c,u,v,u,v+2,dark,1.4);
      E(c,u,v+3.5,2.3,j%3?milk:'#ff8c59','',0,3.1)
     }else at(c,u,v,.85,()=>{
      c.rotate(.36-a*.7);
      D(c,'M-5 0H5L.8 10Z',[milk,'#fd8655','#46bbb3',gold][j%4],wood,.68)
     })
    }
   })
  }
 })
}
function floaters(c,id,pts,t){
 // Motifs drift only in the gaps. Their phase depends on the building.
 const [first,,third]=pts,port=id<3,night=id>=9;
 if(port)boat(c,pts.at(-1).x<180?266:94,t);
 if(id===2){
  const {x,y}=pts[3];
  const sweep=sin(t*.54)*.85;
  at(c,x,y-32,1,()=>{
   c.rotate(PI+sweep*.5);
   const g=c.createLinearGradient(0,0,151,0);
   g.addColorStop(0,'#fffde271');g.addColorStop(1,'#ffea9700');
   Art.draw(c,'M0 -3L162 -25V25L0 4Z',g)
  })
 }
 if(id===1||id===4||id===9){
  for(let j=0;j<7;j++){
   const point=pts[j%pts.length],s=point.x<180?1:-1;
   const a=(t*.138+j*.604)%1,r=.5+.5*sin(j*1.2);
   at(c,point.x+(32+sin(t*1.5+j)*9)*s,point.y-28-a*33,.58+r*.5,()=>{
    c.globalAlpha*=Math.sin(a*PI);
    if(id===4){
     c.rotate(.32*sin(j+t*1.6));E(c,-2,2,2.5,'#76427e','',0,1.8);Art.draw(c,'M0 2V-7L4 -5',null,'#76427e',1.75)
    }else{
     E(c,0,0,5,'#6fe6f054',light,.85);E(c,-1.8,-1.7,1.4,light);E(c,1.6,3,.81,'#ff94b9')
    }
   })
  }
 }else{
  for(let i=0;i<pts.length;i++){
   if(houses[id][i][2]!=='shop')continue;
   const {x,y}=pts[i];
   for(let j=0;j<3;j++){
    const a=(t*.32+j/3)%1;
    E(c,x+(x<180?23:-23)+sin(t*1.4+2*a)*a*7,y-48-22*a,2.3+3*a,'rgba(255,250,222,'+(.61*(1-a))+')')
   }
  }
 }
 if(night){
  for(let j=0;j<19;j++){
   const x=(j*47+18)%350+6*sin(t+j),y=(j*79+31)%389+7*cos(t*.68+j);
   const z=(1+sin(t*1.36+1.1*j))*.5;
   if(z>.37)glint(c,x,y,z*2.7,'#ffeebd')
  }
 }else{
  for(let j=0;j<2;j++){
   const x=180+sin(t*.72+j*2.5)*22,y=(j?first:third).y+9+20*cos(t*.93+j*2),wing=.23+.77*Math.abs(sin(t*8+j*2));
   E(c,x+2,y+7,3.7,'#26373d39','',0,1.3);
   at(c,x,y,1,()=>{
    c.rotate(.4*cos(t*.9+j));c.scale(wing,1);
    for(let s of [-1,1]){
     E(c,s*2.7,-1,2.4,j?milk:'#ff9a5c',j?'#ce9255':'#ba574e',.65,2.7);
     E(c,s*1.9,1.8,1.7,j?'#f7c860':'#ffc06e',wood,.45)
    }
    L(c,0,-1.5,0,2,dark,1.1)
   })
  }
 }
}
let frame=null;
function clear(){
 if(frame){frame.image.width=frame.image.height=1;frame=null}
}
function paint(c,id,states,t=0,reduce=false){
 if(!frame||frame.id!==id){
  clear();
  const image=document.createElement('canvas'),pts=points(id),h=height(id),dpr=2;
  image.width=360*dpr;image.height=h*dpr;
  const ctx=image.getContext('2d');ctx.scale(dpr,dpr);
  render(ctx,id,pts);frame={id,image,pts,h}
 }
 const {image,pts,h}=frame;
 c.drawImage(image,0,0,360,h);
 t=reduce?0:t;
 c.save();c.lineJoin=c.lineCap='round';
 for(let i=0;i<pts.length;i++){
  const {x,y}=pts[i],s=x<180?1:-1,cat=states[i]?.cat;
  if(houses[id][i][3]==='mill')wheel(c,x,y-18,t);
  if(states[i]?.current){
   // A breathing lamplight in the doorway, under the kitten and the HTML chip.
   const pulse=.5+.5*cos(t*2.2),u=x-s*6;
   haze(c,u,y+18,23+8*pulse,'#ffe28488',21);
   haze(c,u,y+32,31,'#fff093a8',8+2*pulse);
   for(let j=0;j<3;j++){
    const a=(t*.4+j*.36)%1;
    glint(c,u+(j-1)*11+2*sin(j+a*PI),y+32-a*22,3.9*sin(a*PI),light)
   }
  }
  if(cat>=0){
   let u=x+s*34,v=y+20,j=t+i*2;
   E(c,u,v+10,14,'#3c2d4155',null,0,4);
   Art.cat(c,Kittens.levels[cat].cat,u,v+sin(j*2.2)*.44,12,{id:cat,look:sin(j*1.7)*.53,tilt:sin(j*2)*.06,pawR:Math.max(0,sin(j*1.4))**6*.95,tail:sin(j*3)*.3,blink:!reduce&&cos(j*1.3)>.997})
  }
 }
 floaters(c,id,pts,t);
 c.restore()
}
return {names,height,points,paint,clear}
})();
