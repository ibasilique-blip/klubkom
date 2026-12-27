/* Painted once per resize or chapter. Layout coordinates match the 400-unit playfield. */
const Atelier=(()=>{
'use strict';
const {box,circ,cat,line,grad,bow,star,heart,glint,blanket,sticker:txt,draw,ink,milk,honey,coats,weave}=Art;
const palettes=[
 ['#285368','#14304a','#1a4454','#102b3b','#7fb5b6','#e0936c'],
 ['#218681','#104a55','#206664','#113e51','#93ceaf','#f09f68'],
 ['#525890','#1e2652','#37457b','#20264e','#a4a4dc','#e69777'],
 ['#307773','#164354','#255757','#153b48','#9edaa4','#ffb976'],
 ['#8d5968','#492e4d','#673c5a','#372a4a','#f7a586','#f9b06d'],
 ['#4c7085','#1e384f','#305e79','#122f47','#a1d5e6','#efa47c'],
 ['#b56350','#472f48','#674053','#3e263b','#ffca96','#e78e6a'],
 ['#368f80','#153f4e','#22605b','#1c3645','#9ce6b2','#e6a96a'],
 ['#836272','#312845','#544065','#352441','#f7b976','#ee8783'],
 ['#726899','#3f315b','#5b4477','#32274e','#e7b5cf','#e79571'],
 ['#48599b','#19254c','#333973','#171838','#98c4ff','#f4bd6d'],
 ['#a95574','#3c234a','#672e5e','#361e40','#ffc086','#ea9385']
];
function seam(c,s,col,w=1.35,dash=[3,4]){
 c.save();c.setLineDash(dash);draw(c,s,null,col,w);c.restore()
}
function swatch(c,s,f,edge,lw=2,w=400,h=92){
 const p=new Path2D(s);
 draw(c,p,f,edge,lw);
 c.save();c.clip(p);weave(c,0,0,w,h,.29);c.restore()
}
// Glint 01. Share the exact stitch paths across the cover and exported cards.
// Drawing the paths here also keeps export synchronous on a first offline open.
function word(c){
 c.save();c.lineCap=c.lineJoin='round';c.translate(8,3.3);c.rotate(-.021);
 const letters=[
  'M9 10Q6 24 9 40M30 9Q22 21 9 26M15 24Q21.45 27 28.26 39',
  'M38.6 39C43.6 35 43 20 49 19C55 17 53 34 58 38',
  'M63 18C64 26 66 38 72.7 37Q81.8 36 80.84 18C80.84 35 80.84 53 68 48',
  'M108 8C103 14 91.17 6 91.17 29C91.17 45 109.62 43 108.66 30C107.7 18 95.7 19 91.17 28',
  'M118.54 19L118.54 39M134 18Q128 27 119.3 28M124 27Q129 29 135 39',
  'M178 39Q179 26 181 19Q182 15 190 32Q200 13 201 19Q203 29 204 38'
 ];
 const seams=[[2.85, 3.2], [2.85, 3.2], [2.89, 3.63, 2.89, 3.63, 2.89, 3.63, 2.89, 3.63, 2.89, 17.16, 2.85, 3.15, 2.85, 3.15, 2.85, 3.15, 2.85, 3.15, 2.85, 3.15, 2.85, 3.15, 2.85, 90.0], [2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 3.15, 2.84, 100.0], [2.85, 3.2], [2.85, 3.2]];
 for(const [y,ink,width] of [[0,'#16273d',10.4],[3.6,'#16273d',12],[2.45,'#ad583d',9.7],[.5,'#ffb965',9],[0,'#fff1c9',8]]){
  c.save();c.translate(0,y);
  for(const d of letters)draw(c,d,null,ink,width);
  c.restore()
 }
 letters.forEach((d,i)=>seam(c,d,'#fffef1',1.65,seams[i]));
 const end='M155 40C167 57 190 44 209 48C219 50 228 45 228 33C228 21 215 25 219 33Q221 38 232 33',thread=c.createLinearGradient(159.5,0,168.3,0);
 thread.addColorStop(0,'#783648');thread.addColorStop(.5,'#dd774a');thread.addColorStop(1,'#ffcb64');
 draw(c,end,null,'#783648',2.4);draw(c,end,null,thread,1.2);
 c.save();c.translate(156.5,28);c.rotate(7.7*Math.PI/180);
 const ball='M-14.2 -4.8C-15.3 -17.8 -13.2 -19.3 -5.9 -13.5Q0 -15.1 5.9 -13.5C13.2 -19.3 15.3 -17.8 14.2 -4.8C20 8.8 11.3 15.9 0 15.9C-11.3 15.9 -20 8.8 -14.2 -4.8Z',wool=c.createLinearGradient(0,-16,0,15.9);
 wool.addColorStop(0,'#ffde78');wool.addColorStop(.49,'#ff9947');wool.addColorStop(1,'#de5942');
 draw(c,ball,wool,'#783648',1.8);
 c.scale(.91,.91);c.clip(new Path2D(ball));c.scale(1/.91,1/.91);
 for(const d of ["M-8.4 -8.7Q.25 -1.75 12.2 -1.08", "M-11.16 -5.21Q-1.7 2.65 11.85 3.4", "M-12.35 -.45Q-3.7 6.4 9.25 7.65", "M-10.45 6.08Q-4.65 10.35 3 11.8", "M-.7 -8.65Q1.2 -10.1 3.1 -10.95", "M4.7 -6.76Q7.4 -9 10.2 -10.06", "M9.85 -5.5L11.25 -5.94"])draw(c,d,null,'#ffe89d',1.95);
 c.restore();
 for(const [x,y,r,col] of [[222,11,8,'#ed9738'],[41,7,5,'#ffc162']]){
  c.save();c.translate(x,y);c.scale(r,r);draw(c,'M0 -1 Q.1 -.13 .8 0 Q.1 .13 0 1 Q-.1 .13 -.8 0 Q-.1 -.13 0 -1Z',col);c.restore()
 }
 c.restore()
}
function control(c,home){
 c.save();c.translate(27,26);c.rotate(home?.072:-.08);
 if(home){
  const house='M-17 1L0 -16L17 0L17 16Q17 20 12 20L-12 20Q-17 20 -17 15Z';
  draw(c,house,grad(c,-10,20,'#fffbd9','#ffd396'),'#75374a',2.7);
  const roof='M-21 -3L-17 -7Q-18 -26 -12 -18L-8 -14L-4 -18Q0 -22 5 -18L10 -14L15 -19Q19 -21 18 -7L22 -3Q26 4 19 5L0 -9L-19 5Q-25 5 -21 -3Z';
  draw(c,roof,grad(c,-21,6,'#ffaf72','#f25951'),'#79354b',2.4);
  seam(c,'M-19 0L0 -15L20 0','#ffe2ae',1.6);
  heart(c,0,7,7.3,'#e34c53','#a04344',1.7);
  line(c,-13,16,-11,16,'#d79666',2);line(c,11,16,13,16,'#d79666',2)
 }else{
  circ(c,0,2,21,'#c17345','#6f3c3a',2);
  circ(c,0,0,20.5,grad(c,-20,20,'#ffe2a3','#ffc776','#e89455'),'#ffe9b6',1.7);
  circ(c,0,0,16.3,'#ffedb3','#d68a46',1.4);
  c.save();c.clip();weave(c,-17,-17,34,34,.39);c.restore();
  c.save();c.setLineDash([2.4,4]);circ(c,0,0,18,null,'#9b6239',1);c.restore();
  for(let j of [-1,1]){box(c,j*5-2.9,-8.7,5.8,17.4,3,'#7c503a');box(c,j*5-2.9,-7.2,5.8,16,3,'#254050')}
 }c.restore()
}
function ribbon(c){
 const band='M37 21Q46 10 69 11Q204 15 311 9Q354 8 364 20L361 63Q344 79 311 76Q193 73 72 77Q35 79 30 58Z';
 c.save();c.translate(0,3);draw(c,band,'#8e4d44','#321f32',3);c.restore();
 swatch(c,band,grad(c,9,80,'#fff8dc','#ffefc6','#ffe3aa'),'#d38b57',1.8);
 seam(c,'M51 18Q210 23 336 14M47 72Q213 67 334 71','#c9834c',1.2,[3,4]);
 for(const x of [83,304]){line(c,x,25,x,60,'#fbfff177',1)}
 draw(c,'M307 71C306 90 289 86 289 79C290 69 319 88 349 72',null,'#9d4342',4.5);
 draw(c,'M307 71C306 90 289 86 289 79C290 69 319 88 349 72',null,'#ff9866',2.8);
 c.save();c.translate(347,43);c.rotate(-.13);
 circ(c,0,2,38,'#913d40','#41263d',2.6);
 circ(c,0,0,37,grad(c,-36,37,'#ffb27b','#f97954','#c4424b'),'#ffb883',2);
 for(let i=0;i<5;i++){
  c.rotate(1.25663);for(let j of [0,4]){
   c.beginPath();c.moveTo(-26,-22+j);c.quadraticCurveTo(-3,-40+j,22,-24+j);c.strokeStyle=j?'#b84744':'#e26a4d';c.lineWidth=3.6;c.stroke();
   c.strokeStyle=j?'#ff926b':'#ffd18e';c.lineWidth=1.45;c.stroke()
  }
 }
 circ(c,0,0,26.8,'#a73740','#ffaf7a',1.4);circ(c,0,-1,25.9,grad(c,-28,28,'#fff8d9','#ffedc4'),'#be6555',1.2);c.restore()
}
function pocket(c,theme){
 const p=palettes[theme];
 const s='M17 25Q21 10 40 11Q163 8 283 12Q302 12 305 30L318 37L304 45L305 59Q302 77 282 77Q155 82 35 78Q11 75 13 57Z';
 c.save();c.translate(0,2);draw(c,s,'#08182b','#0e1930',2);c.restore();
 swatch(c,s,grad(c,10,78,p[0],p[3]),p[4],1.2);
 seam(c,'M21 27Q23 15 42 16Q166 13 282 17Q300 17 300 31L309 37L299 43L300 59Q297 72 281 72Q137 77 35 73Q15 70 18 58Z','#e7ddc288',1.35,[3.2,4.4]);
 c.save();c.translate(352,50);c.rotate(.07);
 circ(c,0,0,33,'#945146','#35253a',2.5);
 circ(c,0,-2,32,grad(c,-32,30,'#ffd583','#e08955'),'#ffe2aa',2);
 c.save();c.setLineDash([2.4,3.6]);circ(c,0,-2,29.7,null,'#8e4f43',1);c.restore();
 circ(c,0,-3,27,'#633548','#cd7149',3);circ(c,0,-2,24,grad(c,-26,20,'#754150','#b46450'));
 c.restore()
}
function rim(c,theme){
 let p=palettes[theme];
 const band='M-14 120Q-16 82 20 82Q168 80 325 82Q359 82 358 118L359 392Q360 430 322 432Q160 436 21 432Q-14 431 -14 397Z';
 draw(c,band,grad(c,80,440,p[0],p[3],p[0]),p[4],2);
 c.save();c.clip(new Path2D(band));weave(c,-16,80,375,355,.55);c.restore();
 c.save();c.setLineDash([3.8,4.4]);box(c,-9,87,362,340,26,null,'#ffe4b9b0',1.35);c.restore();
 // Interlaced edge binding
 for(let x=14;x<=331;x+=7){line(c,x,83,x-3,90,'#091c2959',2.35);line(c,x+1.6,82,x-1.6,89,p[4],2)}
 for(let y=119;y<398;y+=12)for(let x of [-9,353]){
  line(c,x-3,y,x+2.7,y+6.6,p[4],1.3);line(c,x+3,y,x-2.7,y+6.6,'#fff3ccad',1.3)
 }
 box(c,-2,93,348,325,20,grad(c,93,417,p[1],p[2],p[3]),'#081c33',2.3);
 c.save();c.clip();weave(c,-2,93,348,327,.29);
 for(let i=0;i<8;i++)for(let j=0;j<7;j++){
  const x=16+44*i+(j%2?17:0),y=137+j*48;
  if((i+j)%3===0)glint(c,x,y,4.3,'#fff7dd26');
  else circ(c,x,y,1.3,'#c6def124')
 }
 if(theme===2)for(let i=0;i<3;i++){
  c.save();c.translate(3-i*5,262+i*7);seam(c,'M-20 1 C85 18 104 -35 188 -8 S295 16 360 -10','#cfdeff20',1.3,[5,4]);c.restore()
 }
 const g=c.createLinearGradient(-1,0,344,0);
 for(let [pos,v] of [[0,.22],[.06,0],[.94,0],[1,.22]])g.addColorStop(pos,'rgba(2,18,29,'+v+')');
 c.fillStyle=g;c.fillRect(-2,93,350,330);c.restore();
 seam(c,'M11 105H333','#f8e6d677',1.6,[5,6]);
 for(const x of [-6,350]){circ(c,x,105,4.8,'#8c5141','#64384b',1.1);circ(c,x,103,4.4,'#f4b964','#ffe5a6',1);circ(c,x,103,1.5,'#995039')}
}
function portrait(c,k,rows,total,asleep,id,pose={}){
 c.save();c.translate(46,45);c.rotate(-.06);
 circ(c,0,1,37,'#173b4c','#ffe2a3',2);circ(c,0,1,33,'#245465','#85b6aa',2);
 for(const d of [-1,1]){glint(c,28*d,-17,4,'#ffe490');glint(c,31*d,-3,2.4,'#fff2bb')}
 cat(c,k,0,-7,31,{sleep:asleep,look:.6,angle:-.04,...pose,id});
 blanket(c,-32,5,64,25,rows,total);
 for(const side of [-1,1]){
  const up=(side<0?pose.pawL:pose.pawR)||0;
  Art.paw(c,id,14*side,6-up*3.1,5.95,side,up)
 }
 c.restore()
}
function next(c,k){
 c.save();c.translate(37,39);c.rotate(.072);
 if(k>=0)cat(c,k,0,-4,24,{angle:-.1,look:-.77});else txt(c,'–',0,-2,24,milk);
 draw(c,'M-33 10 Q0 16 33 10L32 27Q0 38 -32 28Z',grad(c,10,32,'#ffecaf','#ffc768'),'#9c503a',1.6);
 c.save();c.clip(new Path2D('M-33 10 Q0 16 33 10L32 27Q0 38 -32 28Z'));weave(c,-35,8,70,30,.41);c.restore();
 seam(c,'M-30 27Q0 35 30 26','#de804b',1.3);c.restore()
}
return {word,control,ribbon,portrait,next,pocket,rim}
})();
/* A souvenir assembled locally from all nineteen completed levels.
   The 18 blanket patches and the lunar border use the player's actual stitches. */
const Keepsake=(()=>{
 const {circ,line,glint,grad,draw,heart,box,weave,cat,star,blanket,sticker:txt,milk,coats}=Art;
 function group(a,levels,album){
  const W=420,H=574;
  box(a,0,0,W,H,0,grad(a,0,H,'#151c46','#433f78','#bd777e','#224659','#102644'));
  for(let i=0;i<46;i++){
   const x=(87*i+11)%W,y=(19+i*67)%235;
   if(y<75&&x>80&&x<332)continue;
   glint(a,x,y,1.8+i%6,'#ffe9ac')
  }
  for(const [x,y] of [[74,118],[316,148],[180,116],[243,119]]){
   line(a,x,0,x,y,'#f1cb882f',1.25)
  }
  const halo=a.createRadialGradient(210,160,20,210,160,141);
  halo.addColorStop(0,'#ffb757ee');halo.addColorStop(1,'#ffbe4900');circ(a,210,160,141,halo);
  a.save();a.translate(88,10);Atelier.word(a);a.restore();
  circ(a,210,160,83,'#ffbd61','#de8b4d',3);
  circ(a,210,160,78,'#ffeac0');a.save();a.setLineDash([3.5,4]);circ(a,210,160,80,null,'#fffada',1.45);a.restore();
  for(let i=0;i<11;i++){
   const x=i*41-12,y=155+Math.sin(i*.9)*21+(i*19)%28;
   box(a,x,y,42,110,3,i%2?'#203757':'#342f56');
   a.beginPath();a.moveTo(x-3,y+1);a.lineTo(x+2,y-26);a.lineTo(x+9,y-20);a.lineTo(x+21,y-30);a.lineTo(x+31,y-20);a.lineTo(x+39,y-26);a.lineTo(x+45,y+1);a.closePath();a.fillStyle=i%3?'#1a2a46':'#743c50';a.fill();
   for(let j=0;j<3;j++)box(a,x+6+j*11,y+10,7,9,2,j===i%3?'#ffe891':'#645880')
  }
  for(let i=0;i<12;i++){
   const x=18+35*i,y=70+Math.sin(3.14*i/11)*16;
   if(i>=4&&i<8)continue;
   line(a,x,0,x,y,'#e5af7899',1.3);
   if(i%2)star(a,x,y,9,'#ffd56d','#a45452');else Lights.lantern(a,x,y,1,.84)
  }
  weave(a,0,0,W,H,.3);
  cat(a,7,210,164,68,{id:6,face:'smile',angle:-.053,pawL:1,pawR:.85});
  for(let s of [-1,1]){star(a,210+s*80,164,11,'#ffda82','#ad6455');glint(a,210+s*67,139,7,milk)}
  const chapters=[0,7,13];
  for(let row=0;row<3;row++){
   const y=243+row*83;
   box(a,10,y+9,400,58,14,'#102941');
   for(let j=0;j<6;j++){
    const index=chapters[row]+j,k=levels[index].cat,x=47.5+65*j;
    cat(a,k,x,y-4*(j%2),33.4,{id:index,face:['sleep','wink','purr','smile','open','purr','smile','sleep'][(j+row*3)%8],angle:Math.sin(index*7)*.115});
    blanket(a,x-31.7,y+14,63.4,39,album[index].rows);
    for(let d of [-1,1])Art.paw(a,index,x+d*13,y+15,5.6,d)
   }
  }
  box(a,13,465,394,94,12,'#102944');
  for(let j=0;j<6;j++){
   const row=album[6].rows[j];
   line(a,26+j*62,477,84+j*62,477,coats[row?.k??j][5],4)
  }
  txt(a,'Все дома',210,507,34,milk,'#0e2031',3.3,'center',.056);
  heart(a,108,506,9,'#fe8361');heart(a,312,506,9,'#fe8361');
  txt(a,'Сонные крыши   ·   Прачечная   ·   Маяк',210,538,15,'#ffdaa0');
  a.save();a.setLineDash([4,5]);box(a,7,7,W-14,H-14,17,null,'#ffe3aeac',1.5);a.restore()
 }
 return {group}
})();
