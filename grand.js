/* One card per player. Each pocket is woven from that kitten's saved rows. */
const Grand=(()=>{
'use strict';
const {box,draw,grad,line,circ,cat,star,heart,glint,weave,coats,sticker}=Art;
const cream='#fff1cc',sun='#ffce62',night='#16243d',wine='#793548',W=660,H=850;
function sew(a,d,color=cream,w=1.3,dash=[3,4]){
 a.save();a.setLineDash(dash);draw(a,d,null,color,w);a.restore()
}
function glow(a,x,y,r,f){
 const g=a.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');circ(a,x,y,r,g)
}
function sky(a,gold){
 box(a,0,0,W,H,0,gold?'#3c223c':'#152b46');
 box(a,0,0,W,144,0,grad(a,0,168,...(gold?['#381935','#914252','#ffbd5a','#ffe8a6']:['#102445','#414882','#d17f95','#ffca90'])));
 for(let i=0;i<64;i++){
  const x=17+(i*79)%624,y=17+((i*i*31+17*i)%91);
  if(x>166&&x<490&&y<91)continue;
  if(i%3)circ(a,x,y,.8+i%4*.25,cream);
  else glint(a,x,y,2+i%6,sun)
 }
 glow(a,90,66,79,'#ffb445aa');
 a.save();a.translate(88,65);a.rotate(-.27);
 const moon='M10 -37C-12 -21 -7 18 34 14C8 61 -55 31 -36 -15Q-22 -41 10 -37Z';
 draw(a,moon,grad(a,-38,37,'#fffada','#ffcb63'),wine,2.4);
 sew(a,'M1 -34C-42 -34 -50 24 -7 34Q14 38 29 18','#fffdf0',1.8);
 draw(a,'M-27 4Q-23 10 -19 5 M-16 13Q-13 18 -10 14',null,'#934436',2.2);
 circ(a,-26,13,4.7,'#ffac72',null,0,2.6);
 a.restore();
 star(a,104,53,11,'#ffda71',wine,.19);
 // Stitched comet curling around the roof of the lighthouse.
 draw(a,'M483 63C515 28 565 28 545 52C527 72 493 39 532 33Q571 26 605 64',null,sun,2.3);
 sew(a,'M501 75C533 46 553 37 587 61','#ffc692',1.1);
 glow(a,602,66,37,'#ffb72bcb');
 star(a,602,64,21,'#ffd85d',wine,.25);glint(a,602,64,8,cream);
 for(const [x,y,r] of [[145,47,9],[127,78,6],[572,80,7],[631,44,5],[494,27,5]])glint(a,x,y,r,cream);
 if(gold)for(const [x,y,r] of [[157,72,23],[548,76,23]]){
  for(let i=0;i<16;i++){
   const h=Math.PI*i/8,d=r*(i%2?.8:1);
   line(a,x+Math.cos(h)*d*.55,y+Math.sin(h)*d*.55,x+Math.cos(h)*d,y+Math.sin(h)*d,sun,1.8)
  }
  star(a,x,y,9,sun,wine,.13)
 }
 a.save();a.translate(168,14);a.scale(1.34,1.34);Atelier.word(a);a.restore();
 // Distant skyline behind warm windows and tiled roofs.
 a.save();a.beginPath();a.rect(0,0,W,144);a.clip();
 for(let i=0;i<32;i++){
  const x=i*22-10,y=94+(i*31)%35;
  box(a,x,y,26,69,2,gold?'#9c4c51':'#654f79');
  if(i%4===0)circ(a,x+12,y,12,gold?'#9c4c51':'#654f79');
  for(let j=0;j<2;j++)box(a,x+5+9*j,y+6,5,7,2,i%3===j?'#ffcd70':'#f1bfd64a')
 }
 for(let i=0;i<15;i++){
  const x=i*48-6,y=121+8*Math.sin(i*1.72)+i%3*3;
  a.save();a.translate(x,y);
  const wall=gold?['#562a43','#813644','#673244']:['#284063','#493155','#245270'];
  box(a,-24,0,48,61,3,wall[i%3],night,1.5);
  box(a,10,-16,8,15,2,wall[i%3],night,1.6);
  draw(a,'M-27 0L-21 -10Q-20 -21 -14 -14L-11 -11L0 -19L12 -11Q21 -22 21 -10L27 0Q21 3 15 0Q9 4 3 0Q-4 4 -9 0Q-15 4 -20 0Q-24 2 -27 0Z',i%3===1?'#bd5059':night,night,1.9);
  sew(a,'M-23 -2L-15 -8L0 -15L16 -7L23 -2','#f8a884',1.1);
  for(let j=0;j<3;j++){
   const u=-18+j*14,lit=(i+j)%3!==1;
   if(lit)glow(a,u+4,10,14,'#ff9b4066');
   box(a,u,4,8,13,3,lit?'#ffdb81':'#746184',night,1.6);line(a,u,10,u+8,10,night,1.2)
  }
  a.restore()
 }
 a.restore();a.save();a.translate(491,91);
 draw(a,'M-9 10L-15 71H15L9 10Z',cream,night,2);
 draw(a,'M-10 21L10 15L11 26L-11 34Z M-12 44L12 36L13 48L-13 56Z','#f27364',night,1.3);
 box(a,-10,-3,20,16,3,sun,night,2);line(a,0,-3,0,12,night,1.8);
 draw(a,'M-15 -3L0 -14L15 -3Z','#fd7d61',night,2);
 box(a,-14,10,28,5,2,'#dc5553',night,2);circ(a,0,-15,2.7,sun,night,1.2);
 glow(a,0,5,27,'#ffd25191');a.restore();
 weave(a,0,0,W,172,.31)
}
// Every visible stripe comes from one merge. Condense the blanket stitches
// to one line per stripe to keep the weave legible at postcard size.
function pocket(a,x,y,rows,k){
 a.save();a.translate(x,y);
 const n=rows.length||1,h=28/n;
 box(a,-30.7,1,61.4,29,5,'#381f42');
 box(a,-30.5,0,61,28,4,coats[k][5]);a.clip();
 for(let j=0;j<n;j++){
  const r=rows[j],top=28-h*(j+1),mid=top+h*.5;
  a.fillStyle=coats[r?.k??k][5];a.fillRect(-31,top,62,h+.4);
  line(a,-31,top,31,top,'#3f244828',.8);
  const shift=((r?.x??172)/344-.5)*5,size=Math.min(1.75,h*.34);
  a.beginPath();
  for(let i=-6;i<=6;i++){
   const dx=i*5+shift;
   a.moveTo(dx-1.42,mid-size*.66);a.lineTo(dx,mid+size*.66);a.lineTo(dx+1.42,mid-size*.66)
  }
  a.strokeStyle='#fff9e456';a.lineWidth=1.17;a.stroke();
  if(r?.star||r?.bonus||r?.lights){
   const f=r.star?star:r.lights?glint:heart;
   for(const sign of [-1,1])f(a,sign*(14+Math.min(7,(r.span||0)/48)),mid,size*1.25,cream)
  }
 }
 box(a,-31,0,62,28,0,grad(a,0,28,'#fff9e04f','#fff7cd00','#32204448'));
 sew(a,'M-28 1V27M28 1V27','#fffbdfba',1.25,[2,3]);a.restore()
}
function starPin(a,x,y,tilt){
 star(a,x,y+1.2,9.3,'#c2642c',wine,tilt);
 star(a,x,y,8.8,'#ffce38','#914026',tilt);
 glint(a,x-.9,y-1.6,4.1,'#fffed9')
}
function quilt(a,levels,album,medals,gold){
 const edge=gold?'#9e5633':'#335e78',thread=gold?sun:'#92b5c5';
 box(a,17,144,626,604,24,gold?'#49223f':'#172a46',night,3);
 box(a,17,144,626,604,24,null,edge,11);
 a.save();a.setLineDash([3.5,5]);box(a,17,144,626,604,24,null,thread,2.1);a.restore();
 const faces=['smile','open','sleep','wink','open','purr','wide','smile','squint','tongue','yawn','purr','sly','open','wink','ooh'];
 for(let row=0;row<10;row++){
  const y=170+row*59;
  for(let j=0;j<10;j++){
   const i=row*10+j,x=55.5+61*j,k=levels[i].cat;
   const v=Math.sin(i*7.713),u=Math.cos(i*13.9);
   cat(a,k,x+v*1.2,y-2.1*u,27.7+v*.74,{id:i,small:true,face:faces[Math.floor((Math.sin(i*84.173)*.499+.5)*faces.length)],look:v,lookY:.5*u,angle:v*.16,earR:.15*u,earL:.15*v})
  }
  for(let j=0;j<10;j++){
   const i=row*10+j,x=55.5+61*j,k=levels[i].cat;
   pocket(a,x,y+11,album[i]?.rows||[],k);
   for(const s of [-1,1]){
    const px=x+s*(13+2*Math.cos(i)),py=y+12+Math.sin(i*s);
    circ(a,px,py+1,6.3,'#331a4255',null,0,5.1);
    Art.paw(a,i,px,py,5.7,s)
   }
   if(medals[i])starPin(a,x,y+20,.2*Math.cos(i))
  }
 }
}
function footer(a,gold){
 const color=gold?sun:'#ff9081',piping=gold?'#ffd27b':'#f07a72';
 for(let i=0;i<61;i++){
  const x=30+i*10;
  line(a,x,749,x-2,757+(i%2)*2,piping,3);
  line(a,x+2,749,x+3,757,cream,2)
 }
 for(const s of [-1,1]){
  a.save();a.translate(s<0?0:660,0);a.scale(-s,1);
  draw(a,'M28 811C53 780 98 844 123 809S92 784 104 800Q111 811 161 797',null,piping,3);
  circ(a,65,799,25,grad(a,775,821,cream,color,gold?'#cd632c':'#ba384e'),wine,2.5);
  a.translate(65,799);
  draw(a,'M-19 -9Q1 -7 15 13M-15 -15Q3 -12 19 7M-8 -18Q9 -16 20 0M-20 -2Q-4 0 10 17M-18 6Q-8 9 2 20M-9 12Q-3 -1 13 -12M-4 15Q4 1 17 -8',null,cream,2.25);
  glint(a,38,-24,6.2,sun);glint(a,-32,-11,5,cream);a.restore()
 }
 box(a,136,768,388,60,30,gold?'#f8bc54':'#213f60',night,2.7);
 a.save();a.setLineDash([4,5]);box(a,141,773,378,50,25,null,gold?'#ffe9a8':'#90b8c5',1.65);a.restore();
 for(const s of [-1,1]){
  if(gold)starPin(a,330+161*s,797,.18*s);
  else heart(a,330+146*s,797,12,color,wine,1.8)
 }
 sticker(a,gold?'Сто золотых лап':'Все сто дома',330,798,gold?33:36,gold?'#612d39':cream,gold?'#ffe99a':night,3.8,'center',.048)
}
function group(a,levels,album,medals={}){
 const gold=levels.length===100&&levels.every((_,i)=>medals[i]);
 a.save();a.lineCap=a.lineJoin='round';
 sky(a,gold);quilt(a,levels,album,medals,gold);footer(a,gold);
 a.setLineDash([4,5]);box(a,6.5,6.5,W-13,H-13,17,null,gold?'#ffd375':'#ffdeb997',1.8);a.restore()
}
return {group}
})();
