const Lights=(()=>{
 const {circ,line,glint,grad,draw,heart,box,weave,sticker}=Art;
 const sprites=new Map(),ink='#623747',milk='#fff8d5',gold='#ffd16a';
 // Each felt patch, its piping and yarn are painted just once at high density.
 function tile(key,paint){
  if(!sprites.has(key)){
   const tile=document.createElement('canvas');tile.width=tile.height=160;
   const a=tile.getContext('2d');a.scale(4,4);a.translate(20,20);a.lineCap='round';a.lineJoin='round';
   paint(a);sprites.set(key,tile)
  }
  return sprites.get(key)
 }
 function halo(c,x,y,r,alpha=1){
  const light=tile('halo',a=>{
   const g=a.createRadialGradient(0,0,2,0,0,20);
   g.addColorStop(0,'#fff2a1ed');g.addColorStop(.33,'#ffcb64ab');g.addColorStop(.68,'#ff9b3341');g.addColorStop(1,'#ff974100');
   circ(a,0,0,20,g)
  });
  c.save();c.globalAlpha*=alpha;c.drawImage(light,x-r,y-r,2*r,2*r);c.restore()
 }
 function patch(a,p,colors,edge=ink,seam=milk){
  a.save();a.translate(0,1.1);draw(a,p,edge,edge,1.8);a.restore();
  draw(a,p,grad(a,-11,13,...colors),edge,1.85);
  a.save();a.clip(new Path2D(p));weave(a,-18,-18,36,36,.52);a.restore();
  a.save();a.scale(.82,.82);a.setLineDash([1.5,2.25]);draw(a,p,null,seam,1);a.restore()
 }
 function face(a,sleep,y=1){
  for(let k of [-1,1]){
   const x=k*4;
   if(sleep)draw(a,'M'+(x-1.6)+' '+y+'q1.6 2.4 3.2 0',null,ink,1.55);
   else{circ(a,x,y,1.28,'#442734',null,0,1.86);circ(a,x-.29,y-.52,.46,milk)}
   circ(a,5.9*k,y+2.7,1.8,'#ff837a',null,0,1)
  }
  draw(a,'M-2 2.9Q-.76 4 0 2.75Q.8 4 2 2.9',null,ink,1.08)
 }
 function loop(a){
  circ(a,0,-12.1,3.8,null,ink,3.8);circ(a,0,-12.1,3.8,null,gold,1.85);
  draw(a,'M-3.5 -14Q-2.3 -16.3 -.5 -15.9',null,milk,1.1)
 }
 function lamp(a,lit){
  loop(a);
  box(a,-5.7,9,11.4,5.3,2.65,'#ef9156',ink,1.9);
  line(a,-2.8,12,2.8,12,gold,1.4);
  const p='M-10 -5Q-11 -16 -4 -10Q0 -11 4 -10Q11 -16 10 -5C15 2 11 11 5 11Q0 12 -5 11C-11 11 -15 2 -10 -5Z';
  patch(a,p,lit?['#ffac49','#ffdf73','#fff2a6','#ffa143']:['#8396d0','#6075ad','#4a5488','#343663'],lit?'#984637':'#2d2345',lit?milk:'#c6d9fc');
  if(lit){
   circ(a,0,1,8.5,'#fffaca',null,0,7.7);face(a,true)
  }else{
   glint(a,0,1,6,'#ffefb5');
   circ(a,0,1,1.6,'#fffcee');
   glint(a,4.2,-3.3,1.95,milk)
  }
  draw(a,'M-7 -5Q-6 -7 -4 -7.3',null,'#ffffffaa',1.45)
 }
 function bell(a,lit,n){
  loop(a);
  circ(a,0,11.6,3.7,gold,ink,1.9);
  patch(a,'M-9 -2C-9 -14 9 -14 9 -2Q9 4 12 6Q15 11 9 11L-9 11Q-15 11 -12 6Q-9 4 -9 -2Z',lit?['#fff8c4','#ffdd75','#f79142']:['#baeede','#65cec9','#3a929f']);
  line(a,-9,8,9,8,lit?'#a55139':'#325b74',1.8);
  if(n)sticker(a,String(n),0,-.55,14.4,ink,milk,1.6);
  else{
   circ(a,-1.7,2.3,3,ink,null,0,2.35);
   draw(a,'M1 2L1 -5L4 -3.1',null,ink,2.25)
  }
 }
 function moth(a,lit,side){
  for(const s of [-1,1]){
   a.save();a.scale(s,1);
   draw(a,'M1 -4Q2 -10 6 -11',null,ink,2);
   circ(a,6.3,-11.2,1.7,gold,ink,1.1);
   patch(a,'M0 -1C3 -7 16 -14 14 -3Q14 2 10 3Q13 11 7 11Q2 11 0 6Z',lit?['#fff6b8','#ffca62','#ff8e52']:side?['#c1edff','#78cfe3','#6496d4']:['#fbe5ff','#e1a4f6','#b17bd6']);
   glint(a,8,-.8,3,milk);
   circ(a,7,6,1.15,milk);a.restore()
  }
  circ(a,0,3.5,2.6,gold,ink,1.6,5.2);
  circ(a,0,-1.6,4.1,milk,ink,1.75);
  for(const s of [-1,1])circ(a,1.7*s,-1.5,.75,ink,null,0,1.2)
 }
 function token(a,kind){
  if(kind==='post'){
   Art.envelope(a,0,0,14.4)
  }else if(kind==='rain'){
   draw(a,'M1 14Q-14 17 -14 6Q-6 5 1 14Q6 5 14 6Q14 17 1 14Z','#60d8a4',ink,1.8);
   patch(a,'M-6 -8C-5 -17 5 -17 6 -8C15 -11 19 2 10 4C13 13 3 16 0 10C-3 16 -13 13 -10 4C-19 2 -15 -11 -6 -8Z',['#fff5e0','#ffa5a1','#f27684']);
   circ(a,0,0,6.8,gold,ink,1.55);
   a.scale(.72,.72);face(a,false,-.7)
  }else{
   if(kind==='wind'){
    const breeze='M-17 -4Q-11 -2 -8 -5Q-5 -8 -9 -9M-15 1Q-11 2 -6 .3M-12 5Q-8 7 -5 5.4';
    draw(a,breeze,null,'#235560',3.65);draw(a,breeze,null,'#9be5cf',2.22);
    a.translate(3,-.5);a.scale(.83,.83)
   }
   Art.star(a,0,0,15,gold,'#854237');
   face(a,false,.35)
  }
 }
 function paint(c,kind,x,y,r,lit=false,n=0){
  const sprite=tile(kind+(lit?'+':'-')+n,a=>{
   if(kind==='lamp')lamp(a,lit);
   else if(kind==='tune')bell(a,lit,n);
   else if(kind==='twins')moth(a,lit,n);
   else token(a,kind)
  });
  const d=r*20/15;c.drawImage(sprite,x-d,y-d,d*2,d*2)
 }
 function stamp(c,kind,x,y,r){paint(c,kind,x,y,r,kind==='lamp'||kind==='tune')}
 function lantern(c,x,y,mode=0,r=1){
  if(mode)halo(c,x,y,32*r);
  paint(c,'lamp',x,y,15*r,!!mode)
 }
 let flashes=[],heat=[],lastT,wind;
 function reset(){flashes=[];heat=[];lastT=wind=undefined}
 function touch(h,t){for(let i=0;i<8;i++)if(h&(1<<i))flashes[i]=t}
 function ring(c,x,y,r,on,hot=false){
  c.save();
  if(!on)c.setLineDash([2.4,4.2]);
  circ(c,x,y,r,on?'#ffc76345':hot?'#ffcd8825':'#829cd422',on?'#ffe58d':hot?'#ffdb8d':'#bedbecbb',on?2:1.55);
  c.restore()
 }
 function drawBoard(c,g,t,reduce){
  const {lamps,rule}=g.level;
  if(!lamps?.length)return;
  const kind=rule==='twins'||rule==='tune'?rule:'lamp';
  const mask=g.link?g.lampHits(g.aim):g.flying?.mask||0;
  const raw=g.link&&kind!=='lamp'?g.lampTouches(g.aim):mask;
  const blend=reduce||lastT===undefined?1:1-Math.exp(-Math.max(0,t-lastT)*17);
  lastT=t;
  for(let i=0;i<lamps.length;i++){
   const [x,y]=lamps[i],b=1<<i,lit=!!(b&g.lit),hit=!!(b&mask),near=!!(raw&b),dt=t-(flashes[i]??-10);
   const next=kind!=='tune'||i===g.lightCount;
   const wave=reduce?0:Math.sin(t*2.7+i*2.38);
   const warmth=heat[i]=lit?1:(heat[i]||0)*(1-blend)+(hit?1:near&&next?.35:0)*blend;
   const f=reduce||!lit?1:Math.min(1,Math.max(0,dt/.57));
   const scale=lit?1-.37*f*f*(3-2*f)+.18*Math.sin(f*Math.PI*2)*(1-f):1+.07*warmth;
   c.save();
   if(g.link&&!lit&&next)ring(c,x,y,Kittens.LAMP_RADIUS,hit,near);
   if(warmth>.01)halo(c,x,y,scale*32,warmth*(.88+.06*wave));
   if(!lit&&!next)c.globalAlpha*=.71;
   c.save();c.translate(x,y+(reduce?0:.58*wave));
   if(!reduce){
    const toward=Math.max(-1,Math.min(1,(g.aim-x)/86));
    c.rotate(.043*wave+.084*toward*(g.link?.95:.45)+.23*(1-f)*Math.sin(f*7));
    const flap=kind==='twins'&&!lit?.12*(.5+.5*Math.sin(t*7.1+i*3.1))**4:0;
    c.scale(1-.012*wave-flap,1+.019*wave)
   }
   const n=kind==='tune'?i+1:kind==='twins'?i:0;
   if(warmth<.995)paint(c,kind,0,0,15*scale,false,n);
   if(warmth>.005){c.globalAlpha*=warmth;paint(c,kind,0,0,15*scale,true,n)}
   c.restore();
   if(kind==='tune'&&next&&!lit)glint(c,x+12,y-11,4.1+.36*wave,milk);
   if(f<1){
    const d=13+20*f;
    c.globalAlpha*=1-f*f;
    for(let j=0;j<5;j++){
     const a=j*1.257+f*.42;
     glint(c,x+Math.cos(a)*d,y+Math.sin(a)*d,3.7*(1-f*.53),milk)
    }
   }
   c.restore()
  }
 }
 function drawStar(c,g,t,reduce){
  if(g.star===undefined||g.after||g.flying)return;
  const l=g.level,rain=l.rule==='rain',active=rain?!g.link:!!g.link;
  const kind=rain?'rain':l.rule==='wind'||l.rule==='post'?l.rule:'star';
  let x=g.star,y=rain?132:g.link?64:l.lamps?.length?90:132;
  if(kind==='wind'&&!reduce){
   if(!wind||wind.n!==g.stars)wind={n:g.stars,turn:g.turn,x,from:x,at:t};
   if(wind.turn!==g.turn)wind={n:g.stars,turn:g.turn,x,from:wind.x,at:t};
   if(!g.ready&&!g.link){
    const u=Math.min(1,(t-wind.at)/.24);
    x=wind.from+(x-wind.from)*u*u*(3-2*u);
    y-=6*Math.sin(u*Math.PI)
   }
  }
  const hit=active&&g.starHit(g.aim),wave=reduce?0:Math.sin(2.46*t+.65);
  if(active)ring(c,x,y,g.starRadius||(rain?25:29),hit,true);
  if(hit&&!rain)return;
  c.save();c.translate(x,y+wave*(active?1.12:.45));
  if(hit)halo(c,0,0,33,.88);
  c.rotate(wave*.073+(kind==='post'?-.14:0));
  stamp(c,kind,0,0,active?(hit?17:15):11.7);
  glint(c,active?14:11,active?-12:-9,3.5+.35*wave,milk);
  c.restore()
 }
 function how(c,kind='lamp'){
  c.save();
  for(const [color,width] of [['#854552',4],['#ff6957',2.45]]){
   line(c,7,40,26,4,color,width);line(c,26,4,58,40,color,width)
  }
  if(kind==='twins'){paint(c,kind,15,26,12,false,0);paint(c,kind,45,26,12,false,1)}
  else if(kind==='tune')paint(c,kind,42,23,14,true,1);
  else lantern(c,42,23,1,.95);
  heart(c,26,5,5,'#fd6358');c.restore()
 }
 return {drawBoard,drawStar,lantern,stamp,touch,reset,how}
})();
