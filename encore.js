// The last stitch. This scene never advances the board or writes to the save.
const Encore=(()=>{
'use strict';
const {cat,paw,draw,box,circ,grad,line,heart,glint,yarn,star,coats,weave}=Art;
const W=380,H=236,PI=Math.PI;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x)};
const pulse=(t,start,end)=>Math.sin(PI*unit((t-start)/(end-start)))**2;
const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const paper='#fff2d5';
let dispose;
function html(o){
 const col=/^#[0-9a-f]{6}$/i.test(o.rankColor)?o.rankColor:'#d69a49';
 const token=o.rank?'<span class="enc-rank" style="--tint:'+col+'">'+Stitch('paw')+escape(o.rank)+'</span>':'';
 const tag=o.onPet?'button':'div';
 const label=o.onPet?'Погладить котёнка · '+o.level.name:o.level.name+' выглядывает из-под пледа';
 return '<div class="encore '+(o.win?'enc-win':'enc-hug')+(o.hard?' enc-hard':'')+'">'+
  '<div class="enc-story"><'+tag+' class="enc-view" '+(o.onPet?'type="button"':'role="img"')+' aria-label="'+escape(label)+'">'+
  '<canvas id="encoreCat" width="380" height="236" aria-hidden="true"></canvas></'+tag+'>'+
  '<div class="enc-caption"><div class="enc-meta">'+(o.kicker?'<span>'+escape(o.kicker)+'</span>':'')+token+'</div>'+
  '<h1 id="modalTitle">'+escape(o.title)+'</h1>'+
  (o.body?'<div class="enc-line"><p>'+o.body+'</p></div>':'')+'</div></div>'+
  '<div class="enc-controls">'+(o.stats?'<div class="enc-stats">'+escape(o.stats)+'</div>':'')+o.actions+'</div></div>'
}
function sheet(c,d){
 c.width=Math.round(W*d);c.height=Math.round(H*d);
 const a=c.getContext('2d');
 a.scale(c.width/W,c.height/H);a.lineCap=a.lineJoin='round';
 return a
}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 circ(c,x,y,r,g)
}
function seam(c,path,col,size=1.3){
 c.save();c.setLineDash([3.4,4.1]);draw(c,path,null,col,size);c.restore()
}
// A miniature of the harbour at the end of the day. Cache all the scenery,
// including the spun fibre texture and little lit windows, for the whole visit.
function skyline(c,o,v){
 const {win,hard}=o;
 const palette=win?(hard?['#542850','#d36572','#ffde84']:
  [['#196181','#59b6b1','#ffedac'],['#523e80','#d3758b','#ffd98e'],['#253e7c','#668bc8','#ffcc92']][v]):
  [['#27335b','#596fb0','#fdb895'],['#16395d','#437f9d','#f8cd9e'],['#3f315d','#736ba1','#fab696']][v];
 c.fillStyle=grad(c,0,147,...palette);c.fillRect(0,0,W,H);
 glow(c,190,115,164,win?'#fffda8e3':'#ffe6c59c');
 if(win){
  c.save();c.translate(190,117);
  const rays=c.createRadialGradient(0,0,39,0,0,148);
  rays.addColorStop(0,'#fff6ba7d');rays.addColorStop(1,'#fff1a000');
  for(let j=0;j<20;j++){
   c.rotate(PI/10);
   draw(c,'M0 0L-15 -146L12 -146Z',rays)
  }
  c.restore()
 }else{
  c.save();c.translate(306,45);c.rotate(.18);
  glow(c,0,0,64,'#ffe8ac8c');
  const moon='M 6 -23 C -6 -2 8 12 24 7 C 17 32 -19 30 -23 5 Q -28 -21 6 -23Z';
  draw(c,moon,grad(c,-22,24,'#fffce0','#ffe98e','#ffbc63'),'#fce6af',1.7);
  seam(c,'M-2 -19C-32 -9 -18 27 12 17','#cf814e');c.restore()
 }
 for(let j=0;j<55;j++){
  let x=(j*89+11*v)%W,y=(j*31+5*j*j)%100;
  if(Math.abs(x-190)<61&&y>22)continue;
  circ(c,x,y,.45+(j%4)*.23,'#fff6d69e')
 }
 for(const [x,y,w] of [[-4,72,1.1],[50,100,.65],[326,85,.82],[259,94,.56]]){
  c.save();c.translate(x,y);c.scale(w,w);
  draw(c,'M-7 8Q-12 1 13 0Q16 -11 25 -7C34 -28 56 -24 61 -7Q73 -12 79 -1Q105 -1 101 6Q83 10 -7 8',grad(c,-19,11,'#ffeed4be','#fff6c936'));
  c.restore()
 }
 draw(c,'M-1 140Q40 93 129 127L295 138Q341 97 381 112V195H-1Z','#46537370');
 draw(c,'M-1 142C49 143 70 101 144 144L291 140Q354 146 381 129V198H-1Z','#2b476c99');
 for(let n=0;n<13;n++){
  const x=n*33-19, y=128+(n*73%23),k=n%3;
  const col=['#344362','#295266','#3b6074'][k];
  c.save();c.translate(x,y);
  box(c,0,0,37,47,2,col);box(c,27,-13,5,16,1,col);
  draw(c,'M-2 1L12 -13H25L39 1Z',k===0?'#663e56':'#30405b');
  draw(c,'M-1 2H23L37 2V6H-1Z','#272b4c99');
  for(let j=0;j<3;j++){
   const light=j!==k;box(c,5+10*j,10,5.6,8,1.7,light?'#ffdf93':'#282d52');
   if(light)glow(c,8+10*j,14,12,'#ffb5476e')
  }
  c.restore()
 }
 // A striped tower links this coast to the lighthouse on the map.
 if(v===2||o.i>=13&&o.i<=18){
  c.save();c.translate(328,91);
  draw(c,'M-9 8H9L16 69H-16Z',grad(c,9,61,'#ffe5ad','#dfba97'),'#5b4a55',1.4);
  draw(c,'M-10 18L9 12L10 22L-11 29ZM-12 39L11 31L13 43L-14 51Z','#c85648');
  box(c,-8,-9,16,19,2,'#ffe480','#4d3e5b',1.8);
  draw(c,'M-13 -9Q0 -24 13 -9Z M-14 8H14V12H-14Z','#d96150','#51354d',1.6);
  line(c,0,-14,0,-21,'#663754');circ(c,0,-22,2,'#ffdc82');
  glow(c,0,0,28,'#ffef7bd9');glint(c,0,0,7,'#ffffd9');c.restore()
 }
 for(let side of [-1,1]){
  c.save();c.translate(side<0?0:W,0);c.scale(-side,1);
  // Sprigs from a midnight window box.
  for(let j=0;j<11;j++){
   const x=10+j*10,y=178+Math.sin(j*9+side)*9;
   c.save();c.translate(x,y);c.rotate(Math.sin(j*4.9+v)*.93);
   draw(c,'M0 16C-12 11 -15 -24 0 -26C14 -25 14 -3 0 16',grad(c,-26,8,['#599d8c','#90bf93','#6aa587'][j%3],'#1d5860'),'#205461',1.55);
   line(c,0,12,0,-16,'#12495469',1.35);
   if(j%4===0){
    c.translate(8,-(23+j*13%21)+18);for(let k=0;k<5;k++){c.rotate(2*PI/5);circ(c,0,-4.5,3.5,j===4?'#ff936f':'#ffe4b2')}
    circ(c,0,0,2.45,'#ffbc59')
   }
   c.restore()
  }
  c.restore()
 }
 // Art paths are cached by string. Keep moving / unique coordinates out of them.
 weave(c,0,0,W,200,.34);
 const hem='M-3 173Q38 174 89 187C127 200 280 201 329 183Q362 171 383 173V240H-3Z';
 draw(c,hem,paper,'#f8dfa4',3);
 seam(c,'M-3 181Q38 182 80 195C127 208 280 209 329 191Q362 179 383 181','#ce935c91',1.45);
 // Soft pillow. A very slight asymmetry keeps the stitch line hand-drawn.
 circ(c,191,202,126,'#c16b4436',null,0,15);
 const bed='M66 161C60 129 88 118 115 123Q182 137 264 122C302 119 319 136 313 169Q322 192 299 199C268 215 110 214 82 199Q61 193 66 161Z';
 draw(c,bed,grad(c,122,214,'#ffdeb6','#ff9b75','#df665b'),'#74354b',2);
 c.save();c.clip(new Path2D(bed));weave(c,59,117,270,99,.6);c.restore();
 seam(c,'M74 156Q63 126 104 129M307 156Q307 126 275 129M72 184Q77 196 94 195M290 195Q302 196 306 188','#ffdfae',1.6);
 draw(c,'M66 163Q108 149 187 154Q274 149 313 164',null,'#ffdda7',3.1);
 circ(c,190,178,101,'#763b5a40',null,0,18)
}
// Rebuild the real throw-by-throw blanket on a curved surface. The youngest
// row is nearest the kitten's paws, just as it is in the basket during play.
function quilt(c,o){
 const {win,rows}=o;
 const p='M93 153C95 142 123 145 141 147Q195 155 246 146C275 144 285 145 287 160L292 200C295 222 266 216 251 218Q190 227 130 218C102 216 85 220 88 202Z';
 c.save();c.translate(0,3);draw(c,p,'#9e5555','#77384a',1.8);c.restore();
 c.save();draw(c,p,'#ffc684');c.clip(new Path2D(p));
 const n=Math.max(1,rows.length);
 const colors=rows.length?rows.map(r=>coats[r.k][5]).reverse():['#9acdc5'];
 const rw=73/n;
 for(let j=0;j<n;j++){
  const y=145+j*rw;
  c.save();c.translate(0,y);
  c.beginPath();c.moveTo(80,-4);c.quadraticCurveTo(190,11,300,-4);c.lineTo(300,rw-3);
  c.quadraticCurveTo(190,rw+12,80,rw-3);c.fillStyle=colors[j];c.fill();
  draw(c,'M80 -4Q190 11 300 -4',null,'#56294966',1.25);
  draw(c,'M80 -2Q190 13 300 -2',null,'#fff2bd7d',1.8);
  const row=rows[n-1-j];
  for(let k=0;k<23;k++){
   const x=96+k*8.6,h=3.5-((x-190)/110)**2*7.5;
   for(let dy=3;dy<rw-1;dy+=7){
    c.beginPath();c.moveTo(x-2.25,h+dy-1.35);c.quadraticCurveTo(x,h+dy-.45,x,h+dy+2);c.quadraticCurveTo(x+.45,h+dy-.5,x+2.25,h+dy-1.35);
    c.strokeStyle='#fff6e766';c.lineWidth=2.15;c.stroke()
   }
  }
  if(row){
   for(let k=0;k<5;k++){
    const x=119+35*k,y=rw*.5+3.5-((x-190)/110)**2*7.5;
    const sz=Math.min(rw*.32,7);
    if(row.lights||row.star)star(c,x,y,sz,'#ffda66','#b76946');
    else if(row.bonus)heart(c,x,y,sz,'#fff2eb');else if(j%2===k%2)glint(c,x,y,sz*.8,'#fff2d6b0')
   }
  }
  c.restore()
 }
 const volume=c.createLinearGradient(87,0,290,0);
 for(const [p,col] of [[0,'#541b5691'],[.11,'#d76f545e'],[.16,'#fff4c939'],[.23,'#fff4c900'],[.72,'#fff4c900'],[.86,'#fff4c94c'],[1,'#5714409c']])volume.addColorStop(p,col);
 c.fillStyle=volume;c.fillRect(80,140,220,90);
 c.fillStyle=grad(c,147,222,'#fff6cd40','#ffeba900','#792b4500','#78335442');c.fillRect(80,140,220,90);
 weave(c,81,140,216,88,.38);c.restore();
 draw(c,p,null,'#70374a',2.35);
 draw(c,'M94 155C95 143 123 146 141 148Q195 156 246 147C275 145 283 146 286 157',null,'#fff4cdb6',2.35);
 seam(c,'M100 157L94 202Q93 212 105 211L126 213Q190 222 251 213L275 211Q286 211 285 201L280 157','#fff9dfa3',1.45);
 // Prize ribbon on hard wins, a stitched heart on every other attempt.
 c.save();c.translate(190,188);
 if(o.hard&&win){
  c.save();c.rotate(-.15);
  draw(c,'M-15 1L-21 22L-10 18L-6 26L2 12L11 27L14 17L22 19L14 -2Z','#eb5e5c','#7c374a',1.6);
  circ(c,0,0,20.5,'#d47649','#853e48',2);circ(c,0,-2,20,grad(c,-22,18,'#fff0aa','#ffb83c'),'#ffefac',2.6);
  circ(c,0,-1,16,null,'#c5783e',1.5);
  for(let j=0;j<4;j++)circ(c,(j-1.5)*6,-6+Math.abs(j-1.5)*3,2.8,'#934235',null,0,3.5);
  draw(c,'M-8 6Q-8 2 -4 1Q0 -6 5 1Q11 4 8 8Q6 11 1 9Q-9 12 -8 6','#934235');
  c.restore()
 }else{
  c.rotate(-.07);heart(c,0,0,15,win?'#e6565c':'#ff8882','#fff0d3',2.1)
 }
 c.restore()
}
function sparkle(c,t,v,win){
 for(let j=0;j<11;j++){
  const x=(29+v*43+71*j)%370+5,y=19+j*49%84;
  const r=(.65+.34*Math.sin(t*1.7+j*2))*(3+j%5);
  glint(c,x,y,r,'#fff9c7')
 }
 for(const [x,y,r] of (win?[[47,59,14],[93,32,8],[321,41,16],[356,75,7]]:[[57,53,11],[93,22,7]])){
  c.save();c.translate(x,0);c.rotate(Math.sin(t*1.9+x)*.048);
  line(c,0,0,0,y-6,'#ffdfa6c4',1.3);
  circ(c,0,y-r*1.45,2.1,'#ffe891');
  star(c,0,y,r,'#ffce52','#944443',.2*Math.sin(x+t*2.2));
  glint(c,-.45*r,y-.55*r,r*(.26+.23*Math.sin(y+t*3.4)),'#fff8e0');c.restore()
 }
}
function shower(c,age,win,v){
 if(age<=0||age>1.84)return;
 for(let j=0;j<(win?27:7);j++){
  const a=(age-.03*(j%11))/1.5;
  if(a<=0||a>=1)continue;
  const side=j%2?1:-1,u=Math.min(1,a*1.68);
  const fly=1-(1-u)**2;
  const x=190+side*(49+fly*(37+((j*79+v*43)%92)))+Math.sin(a*8+j)*6;
  const h=win?64+j*53%103:57+j*11;
  const y=168-h*4*a*(1-a)-4*a+(win?64*a*a:0);
  c.save();c.globalAlpha=unit(7*a)*unit(4*(1-a));
  c.translate(x,y);c.rotate(side*(a*3.4+.1*j));
  if(!win||v===1&&j%3===0){
   c.rotate(-side*(a*3+.1*j));heart(c,0,0,4+j%5,'#ff8b87','#fff4c9')
  }else if(j%5===0)star(c,0,0,5+j%5,'#ffcf54','#b75b45',0);
  else if(j%3===0)glint(c,0,0,8+j%4,'#fffce0');
  else{
   c.scale(.54+.46*Math.sin(a*12+j),1);box(c,-2,-5,4.5,10,2,['#fff29d','#ff8677','#ffb448','#a0f4da','#fff0d5'][j%5])
  }
  c.restore()
 }
}
// Peel back one corner. Clipping the *real* knit on its moving diagonal
// leaves the edge of the pillow visible under the little embroidered patch.
function corner(c,fg,raise,d,amount){
 const x=190+100*d,y=217-raise;
 c.save();c.translate(x,y);c.scale(-d,1);
 c.beginPath();c.moveTo(-W,-H);c.lineTo(W,-H);c.lineTo(W,H);
 c.lineTo(56*amount,H);c.lineTo(56*amount,0);c.lineTo(0,-53*amount);c.lineTo(-W,-53*amount);c.closePath();c.clip();
 c.scale(-d,1);c.translate(-x,-y);
 c.drawImage(fg,0,-raise,W,H);c.restore();
 c.save();c.translate(x,y);c.scale(-d*amount,amount);
 const flap='M1 -53C13 -52 29 -57 42 -56Q56 -56 55 -42C54 -21 51 -13 56 0Z';
 c.save();c.translate(2,-2);draw(c,flap,'#54214355','#54214333',2);c.restore();
 draw(c,flap,grad(c,-56,-3,'#ffffda','#ffdda1','#f2ad73'),'#854259',1.9);
 seam(c,'M10 -49Q55 -59 50 -41L50 -11','#cc7062');
 line(c,2,-53,55,-1,'#fff5ca',2.4);
 c.translate(36,-36);c.rotate(.24);
 for(const k of [-1,0,1]){
  c.save();c.translate(k*7,k?-4:-8);c.rotate(.36*k);
  circ(c,0,0,2.75,'#f56871','#a93d51',1.1,3.5);
  line(c,-.75,-1.9,-1,-.85,'#ffb499',1);c.restore()
 }
 draw(c,'M-8 5C-6 1 -4 -2 0 -2C4 -2 6 2 8 5Q10 12 2 10Q0 9 -3 10Q-11 12 -8 5Z','#e65363','#a93d51',1.25);
 seam(c,'M-6 6Q0 -4 6 6Q6 8 4 8L-5 8Z','#ffd6a1',1.25);
 c.restore()
}
// One strand, first wriggling up from the ball, then curling into whiskers
// under the nose. The smaller kitten catches the end and offers it back.
function looseEnd(c,t,ballX,ballY,noseX,noseY,tilt,handX,handY){
 const out=smooth((t-.23)/.88),caught=smooth((t-1.76)/.83);
 if(!out)return;
 const co=Math.cos(tilt),si=Math.sin(tilt);
 // Points travel from the ball via the muzzle to the final arc of thread.
 const at=(u,v,x,y)=>{
  const X=noseX+co*u-si*v,Y=noseY+si*u+co*v;
  return [ballX+out*(X-ballX)+caught*(x-X),ballY+out*(Y-ballY)+caught*(y-Y)]
 };
 c.save();c.beginPath();c.moveTo(ballX+9,ballY+5);
 c.bezierCurveTo(...at(-77,120,79,222),...at(-90,-31,133,207),...at(-49,2,144,214));
 c.bezierCurveTo(...at(-31,10,154,221),...at(-36,-12,157,207),...at(-44,-5,149,210));
 c.bezierCurveTo(...at(-58,8,136,218),...at(-16,20,192,220),...at(0,3,217,217));
 c.bezierCurveTo(...at(16,20,264,211),...at(58,8,handX-17,handY+15),...at(44,-5,handX,handY));
 c.bezierCurveTo(...at(36,-12,handX-3,handY-17),...at(31,10,handX-28,handY-19),...at(49,2,handX-23,handY-6));
 for(const [width,col] of [[4.8,'#912844'],[3.1,'#fa5750'],[1.1,'#ffbaa2']]){
  if(width<2)c.setLineDash([3,5]);
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 c.restore()
}
function animateKitten(c,o,v,t,age,side,fg,secret,marked){
 const {i,level,win,reduced}=o;
 const w=!secret&&age<1.6?pulse(age,0,1.6):0;
 const reveal=secret?smooth(age/.36)*(1-smooth((age-1.12)/.45)):0;
 const reach=secret?smooth((age-.66)/.54)*(1-smooth((age-1.69)/.51)):0;
 const yawn=secret?pulse(age,.98,1.92):0;
 const pop=win?smooth(t/.42):smooth(t/.82);
 const hop=win?pulse(t,.12,.73):0;
 const sit=win?pulse(t,.5,.93):0;
 const head=105+28*(1-pop)-17*hop+5*sit;
 const greet=win?pulse(t,.25,1.46):pulse(t,.53,1.96);
 const snug=(1-pop)*.25+(win?0:pulse(t,.2,2.3));
 const hang=reduced?0:Math.sin(1.8*t+i);
 const face=secret&&age<2.25?(age<.94?'wide':yawn>.24?'yawn':reach>.48?'blink':'purr'):age<.83?'purr':age<1.52?'wink':win?
  (t<.24?'ooh':t<1.24?'smile':t<2.43?'twinkle':t<2.62?'blink':'open'):
  (t<.52?'blink':t<1.08?'gentle':t<1.89?'ooh':t<2.3?'wink':'open');
 const tilt=(win?-.055:.105)*(v===1?-1:1);
 const pose=Soul.blend(i,'rest',t,{reduced},{small:true,face,tilt:tilt+.1*hop+side*(w*.123+reach*.23),earR:snug*.5+w*.16,earL:snug*.4+w*.25,
  scaleX:1-.038*hop+.046*sit,scaleY:1+.051*hop-.059*sit,
  look:(w+reveal)*side,lookY:-.49*hop+.23*snug+.85*reveal-.69*yawn});
 const x0=190+2.7*hang+side*(w*6+reach*16),y0=head+5*w+10*reach-7*yawn;
 cat(c,level.cat,x0,y0,74,pose);
 const raise=3*hop+1.1*hang+5*w-3*sit;
 const hint=marked&&age>3?(reduced?.18:.24*pulse(t,1.14,2.56)):0;
 if(hint>.015)corner(c,fg,raise,v===1?1:-1,hint);
 else if(reveal>.015)corner(c,fg,raise,side,reveal);
 else c.drawImage(fg,0,-raise,W,H);
 const offer=smooth((t-2.28)/.48);
 const nuzzle=reduced?.9:pulse((t+4.4)%6.9,4.9,6.8);
 const friendX=298-nuzzle*6,friendY=173+12*(1-smooth(t/.6))+2*hang;
 if(!win){
  const roll=smooth(t/.81),bx=60+54*(1-roll)+6*hang,by=189+Math.sin(hang)*2;
  const tilt=pose.tilt,co=Math.cos(tilt),si=Math.sin(tilt);
  const dx=1.48*4*pose.look*pose.scaleX,dy=1.48*(4+3*pose.lookY)*pose.scaleY;
  looseEnd(c,t,bx,by,x0+dx*co-dy*si,y0+74*(pose.dy||0)+dx*si+dy*co,tilt,friendX-22,friendY+8);
  draw(c,'M91 210C54 192 51 223 24 209C1 197 37 183 30 203Q28 211 15 217',null,'#bf5e4c',2.4);
  yarn(c,bx,by,23,(1-roll)*3+.24*hang)
 }
 for(const d of [-1,1]){
  const periodic=reduced?0:pulse((t+i*.015)%7.7,5.25,6.75);
  const wave=(v===1?-1:1)===d;
  const cover=d===side?reach:0;
  const lift=unit(Math.max(wave||v===2&&win?greet:greet*.17,side===d?w:w*.23,wave?periodic*.78:0))*(1-cover);
  const x=190+d*(35+lift*(17+6*Math.sin(14*t))+29*cover);
  const y=151-raise-31*lift+7*(1-pop)+30*cover-39*cover*(1-cover);
  circ(c,190+d*(35+29*cover),158-raise+30*cover,16,'#5d2c4d37',null,0,6-4*lift);
  paw(c,i,x,y,17.5,d,lift)
 }
 if(!win){
  circ(c,299,202,35,'#7a36532f',null,0,5);
  cat(c,(level.cat+3)%7,friendX,friendY,34,{angle:-.14-.12*nuzzle,face:nuzzle>.2?'purr':'gentle',earL:nuzzle*.4,tail:hang*.24,reachL:offer});
  if(offer>0&&offer<1)glint(c,friendX-42,friendY-6,7*Math.sin(offer*PI),'#fff4bf')
 }
 if(win&&o.hard)glint(c,181,173-raise,(.5+.5*Math.sin(t*3.3))*10,'#fffdeb');
 if(secret&&age<1.5){
  const x=190+side*82;
  glint(c,x,177-raise,10*pulse(age,.02,.66),'#fff7c7');
  glint(c,x-side*12,170-raise,7*pulse(age,.18,.82),'#fff7c7')
 }else if(!secret&&age<1.6){
  c.save();c.globalAlpha=unit((1.6-age)*3.7);
  const x=190+side*(83+Math.sin(age*6)*5);
  heart(c,x,93-41*age,4+10*smooth(age*3.2),'#ff7a81','#fff5d9',1.8);
  glint(c,x-14,91-43*age,6,'#fffad6');c.restore()
 }
}
function stop(){
 if(dispose){dispose();dispose=null}
}
function mount(canvas,o){
 stop();
 const button=canvas.parentElement||canvas;
 const density=Math.min(2.35,Math.max(1.4,globalThis.devicePixelRatio||1));
 const c=sheet(canvas,density);
 const bg=document.createElement('canvas'),fg=document.createElement('canvas');
 const variant=(o.i+(o.turns||0)+(o.chain||0))%3;
 skyline(sheet(bg,density),o,variant);
 quilt(sheet(fg,density),o);
 const begin=performance.now();
 const marked=o.win&&!o.hard&&(o.rank||variant===0);
 let raf=0,last=-1,petAt=-10,side=1,secret=false;
 function paint(ms){
  if(!o.reduced)raf=requestAnimationFrame(paint);
  const t=(ms-begin)*.001;
  const age=t-petAt;
  if(last>=0&&t-last<(t<2.8||age<2.25?.026:.045))return;
  last=t;
  // A static, complete composition for reduced motion. Petting still gives
  // a single change of facial expression and an optional purr.
  const time=o.reduced?3.1:t;
  c.drawImage(bg,0,0,W,H);
  sparkle(c,time,variant,o.win);
  if(!o.reduced)shower(c,t-.15,o.win,variant);
  animateKitten(c,o,variant,time,o.reduced&&secret?.65:age,side,fg,secret,marked)
 }
 function pet(e={}){
  const now=performance.now(),t=(now-begin)*.001;
  if(t-petAt<(secret&&!o.reduced?2.2:.65))return;
  side*=-1;petAt=t;secret=false;
  if(marked){
   const b=canvas.getBoundingClientRect?.();
   if(b&&b.width&&b.height){
    const x=(e.clientX-b.left)*W/b.width-W/2,y=(e.clientY-b.top)*H/b.height;
    if(Math.abs(x)>51&&Math.abs(x)<111&&y>166&&y<231){secret=true;side=Math.sign(x)}
   }
   if(e.detail===0)secret=true
  }
  if(o.reduced){last=-1;paint(now)}
  o.onPet()
 }
 if(o.onPet)button.addEventListener?.('click',pet);
 dispose=()=>{
  cancelAnimationFrame(raf);
  if(o.onPet)button.removeEventListener?.('click',pet);
  bg.width=fg.width=0
 };
 paint(begin)
}
return {html,mount,stop}
})();
