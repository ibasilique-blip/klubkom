/* The film cast wears the exact coats from the album. All moving parts are
   posed from the scene clock, so a seek or a still frame gives the same take. */
const Cast=(()=>{
'use strict';
const {draw,circ,line,glint,grad,weave}=Art;
const {sin,cos,PI,max,min,abs}=Math;
const unit=x=>min(1,max(0,x)), signed=x=>min(1,max(-1,x));
const smooth=x=>(x=unit(x),x*x*(3-2*x));

const ink='#392336',milk='#fffbe8',actors=new Map();
function dispose(a){
 for(const layer of [a.bodyPart,a.ear,a.tail])if(layer)layer.width=0
}
function clear(){actors.forEach(dispose);actors.clear()}
function parts(id){
 if(actors.has(id))return actors.get(id);
 if(actors.size>=8){
  const oldest=actors.keys().next().value;dispose(actors.get(oldest));actors.delete(oldest)
 }
 const a=Art.filmParts(id);actors.set(id,a);return a
}
function stroke(c,path,color,width){
 c.lineWidth=width;c.strokeStyle=color;c.stroke(path)
}
function cheeks(c,d,yaw,glee,q){
 c.save();
 const near=1-d*yaw*.17;
 c.translate(26*d+7*yaw,11-glee*1.85+.25*sin(q));c.scale(near,1);
 const pink=c.createRadialGradient(0,0,0,0,0,11);
 pink.addColorStop(0,'#ff6269ab');pink.addColorStop(.67,'#ff76759f');pink.addColorStop(1,'#ff848000');
 c.save();c.scale(1,.6+.055*glee);circ(c,0,0,11,pink);c.restore();
 for(const x of [-2.9,.45,3.8])line(c,x-1,1.25,x+.32,-1.15,'#ffe0c09e',1.22);
 c.restore()
}
function whiskers(c,d,yaw,q,glee){
 c.save();c.translate(5*yaw,0);c.scale(d*(1-.115*d*yaw),1);
 for(let j=0;j<2;j++){
  const h=sin(q*1.65+d+j*.7)*1.6-glee*3;
  const y=4+5*j;
  const p=new Path2D();
  p.moveTo(35,y);
  p.quadraticCurveTo(45,y-4+3*j+h*.25,54-2*j,y-3+9*j+h);
  p.quadraticCurveTo(45,y-2+3*j+h*.25,35,y+1.9);
  p.bezierCurveTo(33,y+2.2,33,y+.25,35,y);
  draw(c,p,'#603744e8');
 }
 c.restore()
}
function eye(c,d,f,yaw,look,up,shut,brow,q){
 c.save();c.translate(17.1*d+yaw*9+look*1.85,-1.3+up*2.8+.62*d*yaw);
 c.scale(1-.16*d*yaw,1);
 const wide=f==='wide'||f==='ooh',star=f==='twinkle';
 const grin=f==='smile'||f==='tongue'||f==='yawn';
 const rest=f==='purr'||f==='sleep'||f==='blink'||(f==='wink'&&d>0);
 const squeeze=f==='squint',button=f==='button',sly=f==='sly';
 const closed=grin||rest||squeeze?1:shut;
 const h=wide?11.7:star?11:f==='dreamy'?7:sly?5.6:button?7.3:9.9;
 const w=wide?9.6:star?9.35:button?7:8.68;
 let arch=brow+(wide?.62:grin?.23:sly?-.48:0);
 if(f==='impish')arch+=d<0?.7:-.3;
 if(!rest&&!grin&&!squeeze){
  c.save();c.translate(d*1.1,-h-4.1-abs(arch)*1.5+.3*sin(q+d));
  c.scale(d,1);c.rotate(.35*arch);
  c.globalAlpha*=min(.92,.49+abs(arch)*.36);
  draw(c,'M-3.7 0Q-.2 -2.4 3.9 .22',null,ink,1.48);
  c.restore()
 }
 if(squeeze){
  c.scale(d,1);draw(c,'M6 -5L-5 0L6 5',null,ink,3.36)
 }else{
  // Top and bottom lids meet on the same bow. Keep the pupil round and
  // move it behind the lids, including on the two in-between blink frames.
  const depth=grin?-5:rest?4.6:2.8;
  const rise=closed*depth,H=h*(1-closed),W=w-closed*.84;
  const p=new Path2D();
  p.moveTo(-W,0);
  p.bezierCurveTo(-W,-H*1.31+rise,W,-H*1.31+rise,W,0);
  p.bezierCurveTo(W,H*1.31+rise,-W,H*1.31+rise,-W,0);
  if(H>.5){
   draw(c,p,grad(c,-h,h,'#332234','#643443','#c5724e'));
   c.save();c.clip(p);
   const ox=look*2.9+yaw*.55,oy=up*2.6;
   circ(c,ox,oy-.6,w*.83,'#291d31',null,0,h*.9);
   circ(c,ox*.45,oy*.32-h*.55,w*.89,'#61445a4a',null,0,h*.45);
   const flicker=1+.085*sin(q*2.35),sx=ox*.96-2.6,sy=oy*.9-h*.32;
   if(star)glint(c,sx,sy,flicker*5.6,milk);
   else circ(c,sx,sy,flicker*2.72,milk);
   circ(c,sx+6.3,sy+2,.96,'#fffcebde');
   circ(c,ox*.7+2.9,oy*.52+h*.49,1.57,'#ffdc99');
   c.restore()
  }
  stroke(c,p,ink,1.32+1.9*closed);
  if(f==='gentle'&&closed<.5){c.scale(d,1);draw(c,'M7 -3Q9 -3 10 -6',null,ink,1.9)}
 }
 c.restore()
}
function muzzle(c,f,yaw,look,up,talk,q){
 const ooh=f==='ooh'||f==='wow',sing=f==='music',yawn=f==='yawn';
 const happy=f==='smile'||f==='wink'||f==='tongue',smug=f==='impish';
 const opening=max(talk,happy?.83:f==='joy'?.54:0);
 c.save();c.translate(yaw*12.8+look*2.7,up*3.22+1);c.scale(1-.12*abs(yaw),1);
 if(ooh||sing||yawn){
  const size=(yawn?6.8:sing?5.4:4)+.68*sin(q*3.4)+talk;
  const h=size*(1.09+.22*talk);
  circ(c,0,7+h,size,ink,null,0,h);
  circ(c,0,7+1.44*h,size*.76,'#f78088',null,0,h*.37)
 }else{
  if(opening>.01){
   c.save();c.translate(0,9);c.scale(.57+.43*opening,opening*(1+.075*sin(q*3)));
   draw(c,'M-6 -1Q0 -4 6 -1C7 18 -7 18 -6 -1Z','#713142',ink,1.95);
   draw(c,'M-4.45 6Q-.5 2 4.52 5Q4 11 .4 11.6Q-3 11.4 -4.45 6Z','#ff8d92');
   c.restore()
  }
  c.save();c.translate(0,6.6);c.scale(1+.16*opening,1);
  draw(c,smug?'M-8 1Q-3 7 0 0Q6 8 10 -2':'M-8 .45Q-4 6.52 0 0Q4 6.52 8 .45',null,ink,2.28);c.restore()
 }
 draw(c,'M-3.66 3.86Q-4.9 1.4 -.2 1.44Q4.8 1.46 3.68 3.82Q1.4 7.2 0 7.2Q-1.45 7.2 -3.66 3.86Z',ink);
 circ(c,-.5,3.25,2.2,f==='gentle'?'#fa8693':'#b86a78',null,0,1.13);
 circ(c,-1.4,2.88,.68,'#ffd7b6');
 c.restore()
}
function head(c,a,q,tw,p,yaw,look,up,shut,f){
 const glee=f==='smile'||f==='wink'||f==='joy'?1:0,rest=f==='sleep';
 const bounce=.19*max(0,sin(q*.57))**16;
 for(const d of [-1,1]){
  c.save();c.translate(d*27+yaw*3.4,-28+.9*yaw*d);c.scale(-d*(1-yaw*d*.145),1);
  const twitch=d<0?p.earL??.065*sin(q):p.earR??(.06*tw+bounce);
  c.rotate(-.07-.72*twitch-.21*shut-.2*rest+.05*glee);
  c.drawImage(a.ear,-24,-25,48,50);
  c.save();c.translate(-8.2,-9.8);c.rotate(.1*tw);
  draw(c,'M-1 7Q-3 2 -1 -1L.9 2Q2 -1 3 -1L3 4Z',a.wool[1]+'a6');c.restore();c.restore()
 }
 c.drawImage(a.bodyPart,-57,-57,114,114);
 for(const d of [-1,1]){
  cheeks(c,d,yaw,glee,q);
  eye(c,d,f,yaw,look,up,shut,signed(p.brow||0),q);
  whiskers(c,d,yaw,q,glee)
 }
 muzzle(c,f,yaw,look,up,unit(p.talk||0),q);
 if(p.scarf)a.scarf(c);
 if(p.bow&&!a.charm)c.drawImage(a.bowImg,-36,-52,56,40)
}
function cat(c,id,x,y,r,t,o={}){
 if(!(r>0))return;
 // The 100-cat crowd in the last shot is cached at thumbnail size.
 if(r<18&&o.small){Art.cat(c,0,x,y,r,{id,...o,small:true});return}
 const p=o.pose||o,a=parts(id);
 const q=t*2.72+id*2.39,b=sin(q),tw=sin(t*5.6+id*7);
 const clock=(t+17+id*3.57)%(3.12+id%4*.78);
 const blink=smooth(clock/.08)*(1-smooth((clock-.103)/.103));
 const shut=o.blink==null?blink:unit(+o.blink);
 const state=o.sleep?'sleep':o.elated?'smile':p.face||'open';
 const f=state==='open'?a.idle:state==='wow'?'ooh':state;
 const yaw=signed(p.yaw||0);
 const look=signed(p.look??(.25*sin(q*.57))),up=signed(p.lookY||0);
 // Keep the gameplay silhouette at every camera distance. Squash
 // on contact, let the ears follow through, and look before turning.
 const running=Number.isFinite(p.walk),phase=running?p.walk*PI*4:0;
 const step=running?sin(phase):0,upbeat=step*step;
 const tilt=p.tilt??(.025*sin(q*.7));
 c.save();c.translate(x+(p.dx||0)*r,y+((p.dy||0)-upbeat*.114)*r);
 c.rotate((o.angle||0)+tilt+.057*step);
 const stretch=.013*b-.017*shut+.04*upbeat;
 c.scale(r/50*(o.sx||p.scaleX||1)*(1-stretch),r/50*(o.sy||p.scaleY||1)*(1+stretch));
 c.translate(0,-b*.59);
 head(c,a,q,tw,p,yaw,look,up,shut,f);
 c.restore()
}
return {cat,clear}
})();
