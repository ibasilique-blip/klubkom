/* Motifs shared by the little films. One unit is 1/360 of the stage width. */
const Thread=(()=>{
'use strict';
const {circ,grad,draw,box,line,glint}=Art,{sin,cos,PI}=Math;
function cat(c,i,x,y,r,t,o={}){
 const q=t*2.72+i*2.39,b=sin(q),tw=sin(t*5.6+i*7);
 const blink=(t+17+i*3.57)%(3.12+i%4*.78)<.12;
 Art.cat(c,Kittens.levels[i].cat,x,y-b*r*.012,r,{id:i,scaleX:1-b*.012,scaleY:1+b*.015,tilt:.025*sin(q*.7),
  tail:.23*tw+.11*sin(q+2),earR:.04*tw+.19*Math.pow(Math.max(0,sin(q*.57)),16),earL:.055*b,look:.25*sin(q*.57),
  face:blink?'blink':'open',...o})
}
function glow(c,x,y,r,col='#ffdb83',alpha=.5){
 if(r<.1||alpha<=0)return;
 c.save();c.globalAlpha*=Math.min(1,alpha);
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(.44,col+'70');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function star(c,x,y,r,rot=0){
 Art.star(c,x,y,r,'#ffc451','#a04d42',rot)
}
function cord(c,d,w=4){
 const p=typeof d==='string'?new Path2D(d):d;
 c.save();c.lineCap='round';c.lineJoin='round';
 c.translate(0,w*.25);draw(c,p,null,'#571e4099',w*1.35);
 c.translate(0,-w*.25);draw(c,p,null,'#972446',w*1.32);
 draw(c,p,null,'#ff5562',w);
 c.translate(0,-w*.18);c.setLineDash([w*.6,w*.7]);draw(c,p,null,'#ffb994',w*.26);c.restore()
}
function cloud(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/100,r/100);
 const p='M-74 28C-106 28 -106 -10 -77 -12C-74 -34 -56 -38 -42 -33C-25 -70 33 -63 40 -25C53 -40 81 -32 82 -9C105 -4 104 24 76 28Q0 38 -74 28Z';
 draw(c,p,grad(c,-54,35,'#fff8dc','#fffbe9','#c0dfed','#889ac7'));
 draw(c,'M-73 12Q-57 -8 -40 3Q-32 -27 -4 -19Q-26 -17 -33 12Q-54 2 -73 12Z','#fffbea8a');
 draw(c,'M15 3Q29 -10 44 0Q28 -4 15 3Z','#fffefaaf');c.restore()
}
function bird(c,x,y,r,t,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/45,r/45);
 const blue='#203e60',cream='#ffedbb',flap=sin(t*11.3),blink=(t+1)%3.46<.115;
 c.lineJoin=c.lineCap='round';
 for(let j=0;j<2;j++){
  c.save();c.translate(-16,12);c.rotate(.27*flap-.4*j);
  draw(c,'M-2 0Q-46 -21 -43 -5Q-42 3 -8 10Z',j?'#fb7b55':'#5294ba',blue,2.4);c.restore()
 }
 for(let j=0;j<2;j++){
  const xx=-3+j*16;
  line(c,xx,23,xx-3,35,blue,3.4);line(c,xx-4,35,xx+5,35,blue,4);line(c,xx-4,34,xx+5,34,'#ffaf54',2.2)
 }
 draw(c,'M-16 -13 C-4 -42 20 -38 17 -51Q28 -48 19 -34Q30 -38 33 -44Q36 -31 26 -27',grad(c,-50,-27,'#ffdf72','#ff7758'),blue,2.8);
 const body='M-31 -1C-30 -25 -16 -34 2 -35C25 -41 37 -24 35 -4C37 18 21 32 0 31C-24 31 -35 18 -31 -1Z';
 draw(c,body,grad(c,-39,36,'#89f0dc','#50c8c7','#4487ae','#345186'),blue,3);
 c.save();c.clip(new Path2D(body));circ(c,12,13,26,grad(c,-10,30,cream,'#ffcd80','#f39358'),null,0,25);
 for(let k=0;k<3;k++)for(let j=0;j<2;j++){
  c.save();c.translate(k*11+j*4.5,9+9*j);draw(c,'M-3 0Q0 3 3 0',null,'#b95a4399',1.7);c.restore()
 }
 c.restore();draw(c,'M28 -9 50 -3 29 4Z','#ffb549','#79343c',2.2);line(c,33,-7,42,-4.8,cream,1.8);
 circ(c,15,-12,12.5,cream);
 if(blink)draw(c,'M9 -12Q14 -6 21 -12',null,blue,2.4);
 else{circ(c,17,-12,6.4,'#292341');circ(c,19,-14.8,2.6,'#fffaf0')}
 circ(c,5,0,6.3,'#ff887a',null,0,3.5);
 c.save();c.translate(-13,5);c.rotate(.24+.47*flap);
 const wing='M5 6Q-8 25 -34 10Q-41 4 -30 2C-50 -17 -26 -14 -21 -11Q7 -18 5 6Z';
 draw(c,wing,grad(c,-12,16,'#9df2ce','#48b3b5','#337aaa'),blue,2.6);
 c.setLineDash([2,3]);draw(c,'M-28 6Q-17 16 -3 8',null,cream,1.3);
 glint(c,-15,-2,5,cream);c.restore();c.restore()
}
function basket(c,x,y,w){
 c.save();c.translate(x,y);c.scale(w/150,w/150);c.lineJoin=c.lineCap='round';
 circ(c,0,35,60,'#351d495c',null,0,9);
 draw(c,'M-51 -10C-55 -45 57 -45 52 -10',null,'#763546',9);
 draw(c,'M-51 -10C-55 -45 57 -45 52 -10',null,'#ffbf74',5);
 const p='M-69 -15Q-72 28 -57 34Q0 45 57 34Q71 31 69 -15Z';
 draw(c,p,grad(c,-13,38,'#c9644b','#ffbd71','#d67051','#99374d'),'#713447',3);
 c.save();c.clip(new Path2D(p));
 for(let j=0;j<5;j++){
  c.save();c.translate(0,-10+j*10);draw(c,'M-76 -7Q0 7 76 -7',null,'#8d394c96',2);
  c.setLineDash([8,7]);c.lineDashOffset=j%2?0:7;draw(c,'M-76 -3Q0 11 76 -3',null,'#ffdc928c',4.4);c.restore()
 }
 c.restore();
 circ(c,0,-14,72,'#f69a57','#783447',3,12);circ(c,0,-16,66,'#763747',null,0,7);
 draw(c,'M-69 -13Q0 4 69 -13',null,'#883441',10);
 draw(c,'M-69 -14Q0 3 69 -14',null,'#ffbb6a',6);
 c.setLineDash([2,4]);draw(c,'M-67 -16Q0 1 67 -16',null,'#fff1b9',2);c.setLineDash([]);
 Art.heart(c,0,15,12,'#ff6464','#933747');c.restore()
}
return {cat,star,cord,glow,bird,cloud,basket}
})();
