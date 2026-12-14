/* A free hem responds to the line above it. All spring and contact state is
   local to the illustration, so the guide and the physics share one rail. */
const Fabric=(()=>{
 'use strict';
 const {box,circ,line,grad,draw,weave,heart}=Art;
 const {abs,sin,cos,exp,min,max,atan2}=Math;
 const limit=(v,d)=>max(-d,min(d,v));
 const N=20;
 const row=()=>new Float32Array(N+1);
 const height=row(),velocity=row(),load=row(),edge=row(),lip=row();
 const impacts=[],pulses=new Map();
 let previous=null,drift=0,wind=0,peg,medal,folds;
 function reset(){
  previous=null;drift=wind=0;impacts.length=0;pulses.clear();
  height.fill(0);velocity.fill(0);load.fill(0)
 }
 function impact(e){
  if(impacts.length<6)impacts.push(e)
 }
 function pin(e){
  const k=e.pinX*1024+e.pinY,old=pulses.get(k);
  const amplitude=min(1,.51+abs(e.speed||0)/1300);
  if(old&&old.age<.09&&old.amplitude>=amplitude)return;
  pulses.set(k,{age:0,angle:atan2(e.pinY-e.y,e.pinX-e.x),amplitude})
 }
 // Paint fine seams and material once. A common density keeps small details
 // sharp even at the largest button size without resizing the board canvas.
 function tile(w,h,paint){
  const el=document.createElement('canvas');
  el.width=w*3;el.height=h*3;
  const a=el.getContext('2d');a.scale(3,3);a.translate(w/2,h/2);
  a.lineJoin=a.lineCap='round';paint(a);return el
 }
 function buttons(c,g,dt,t,reduced){
  if(!g.pins.length)return;
  for(const p of g.pins){
   const key=p.x*1024+p.y,state=pulses.get(key),u=p.r/20;
   c.save();c.translate(p.x,p.y);c.scale(u,u);
   circ(c,0,2.6,20,'#061b287a');
   if(state){
    const age=state.age=min(.66,state.age+dt),gain=state.amplitude;
    if(!reduced){
     // Compression follows the impact normal. The thread exerts a faster
     // restoring torque, leaving two short, progressively smaller rebounds.
     const push=sin(age*31)*exp(-age*8)*gain;
     const twist=sin(age*42)*exp(-age*7.8)*gain;
     c.rotate(state.angle);c.translate(3.9*push,0);
     c.scale(1-.245*push,1+.205*push);
     c.rotate(-state.angle+(cos(state.angle)<0?-1:1)*.34*twist)
    }
    if(age>=.66||reduced)pulses.delete(key)
   }
   c.rotate(.31*sin(p.x*1.1)+.09);
   Art.button(c,0,0,20,0,0);c.restore()
  }
 }
 function badge(a){
  for(const side of [-1,1]){
   a.save();a.scale(side,1);
   draw(a,'M10 5Q15 4 17 -2',null,'#5e9990',1.2);
   draw(a,'M13 3Q13 -2 10 -2Q9 1 13 3 M15 1Q20 -1 20 2Q17 4 15 1 M16 0Q15 -4 19 -6Q21 -3 16 0','#5e9990');
   a.restore()
  }
  heart(a,0,0,7,'#ec6659','#fffbe1',2);
  draw(a,'M-5 -2 Q-5 -5 -2 -5',null,'#ffa398',1.3)
 }
 function cotton(a){
  box(a,-90,-26,180,52,0,grad(a,-26,26,'#e7bb94','#fff3d4','#fff8e6','#edd3b6'));
  for(let i=-2;i<=2;i++){
   const x=i*36-7;
   let fill=a.createLinearGradient(x-12,0,x+12,0);
   fill.addColorStop(0,'#724d3800');fill.addColorStop(.35,'#82513b2c');
   fill.addColorStop(.6,'#ffe6c615');fill.addColorStop(.79,'#fffdee82');fill.addColorStop(1,'#fffdee00');
   a.save();a.translate(x,-26);a.transform(1,0,i*.068,1,0,0);
   a.fillStyle=fill;a.fillRect(-12,0,24,52);a.restore()
  }
  weave(a,-90,-26,180,52,.36)
 }
 function simulate(s,g,dt,reduced){
  const width=s.x2-s.x1,delta=s.tilt-(previous??s.tilt);
  previous=s.tilt;load.fill(0);
  // A kitten pressing down leaves a broad indentation. Place the pressure
  // at the tangent point of its circular body, not at the centre projection.
  for(const a of g.list){
   const r=g.sheet,near=r.y1+r.m*(a.x-r.x1)-a.r*r.len-a.y;
   if(a.x<r.x1||a.x>r.x2||abs(near)>3.5)continue;
   const contact=(a.x-s.x1-s.m*a.r/s.len)/width*N;
   for(let i=1;i<N;i++){
    const q=(i-contact)*width/(N*a.r);
    if(abs(q)<1.5)load[i]+=min(1.7,a.r/21)*(1-q*q/2.25)**2*(1-abs(near)/3.5)
   }
  }
  if(reduced){height.fill(0);velocity.fill(0);impacts.length=0;drift=wind=0;return}
  // The bottom of the fabric lags behind the line when it tips.
  wind=limit(wind-62*delta,125);
  for(let i=0;i<=N;i++)velocity[i]=limit(velocity[i]-delta*(i/N-.5)*204,205);
  for(const e of impacts){
   if(e.dir!==undefined){wind=limit(wind-29*e.dir,125);continue}
   const x=(e.x-s.x1)*N/width,gain=175+min(e.k||0,5)*14;
   for(let i=0;i<=N;i++)velocity[i]=limit(velocity[i]+gain*exp(-.22*(i-x)**2),238);
  }
  impacts.length=0;
  // Damped wave equation with free ends and a vertical restoring force.
  // Cap the timestep to keep the discrete spring stable after a slow frame.
  const steps=max(1,Math.ceil(min(dt,.12)*120)),h=min(dt,.12)/steps;
  for(let n=0;n<steps;n++){
   wind-=h*(165*drift+9*wind);drift+=wind*h;
   for(let i=0;i<=N;i++){
    const y=height[i],lap=height[i?i-1:0]+height[i<N?i+1:N]-2*y;
    velocity[i]+=h*(1140*lap+188*(2.5*load[i]-y)-8.7*velocity[i])
   }
   for(let i=0;i<=N;i++)height[i]=limit(height[i]+h*velocity[i],11)
  }
 }
 function sheet(c,s,g,dt,t,reduced){
  if(!folds){
   peg=tile(14,24,Art.clothespin);medal=tile(44,18,badge);folds=tile(180,52,cotton)
  }
  simulate(s,g,dt,reduced);
  const L=s.x2-s.x1,w=L/N;
  const phase=reduced?0:t*2.35,air=reduced?0:1.75*sin(t*1.8)+1.2*cos(t*3.1);
  const dx=limit(drift+air,9);
  for(let i=0;i<=N;i++){
   const u=i/N;
   const gather=1.36*sin(18.9*u-.45)+.78*cos(31.4*u);
   const wave=reduced?0:1.6*sin(8.7*u-phase)+.71*sin(13.6*u+phase*.79);
   edge[i]=35+wave+gather+height[i]-.95*cos(6.28*u);
   lip[i]=sin(Math.PI*u)*(.1+limit(height[i]*.245-.44*load[i],1.7))
  }
  const curve=(a,d,shift,reverse=false)=>{
   const start=reverse?N:0,end=N-start,step=reverse?-1:1;
   for(let i=start+step;i!==end;i+=step)c.quadraticCurveTo(i*w+shift,a[i]+d,(i+step*.5)*w+shift,(a[i]+a[i+step])*.5+d);
   c.lineTo(end*w+shift,a[end]+d)
  };
  c.save();c.translate(s.x1,s.y1);c.transform(1,(s.y2-s.y1)/L,0,1,0,0);
  c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(0,0);curve(lip,0,0);
  c.quadraticCurveTo(L+.28*dx+1.5,16,L+dx,edge[N]);curve(edge,0,dx,true);
  c.quadraticCurveTo(.28*dx-1.6,16,0,0);c.closePath();
  c.lineWidth=3.25;c.strokeStyle='#103a436b';c.stroke();
  c.lineWidth=1.8;c.strokeStyle='#ffd9b1';c.stroke();
  c.save();c.clip();c.transform(1,0,dx/35,1,0,0);
  c.drawImage(folds,-4,-1,L+8,52);c.restore();
  c.save();c.clip();
  const stripe=(a,d,x,col,b)=>{
   c.beginPath();const trim=a===edge?4:0;
   c.moveTo(x-trim,a[0]+d);if(trim)c.lineTo(x,a[0]+d);curve(a,d,x);
   if(trim)c.lineTo(x+L+trim,a[N]+d);
   c.lineWidth=b;c.strokeStyle=col;c.stroke()
  };
  stripe(edge,-8.7,dx*.77,'#e86959',1.5);
  stripe(edge,-4.5,dx*.9,'#e86959',3.1);
  c.setLineDash([2.15,3.7]);
  stripe(edge,-4.5,dx*.9,'#ffddae',.91);
  stripe(lip,5.3,0,'#b78968ba',1.02);
  c.restore();
  c.save();c.translate(L*.5+.37*dx,14.8+.35*height[N/2]);
  c.rotate((edge[11]-edge[9])*.034);c.drawImage(medal,-22,-9,44,18);c.restore();
  stripe(lip,0,0,'#934b31',3.8);
  stripe(lip,-.63,0,'#ffc66d',2.45);
  c.setLineDash([2,4.1]);stripe(lip,-.8,0,'#fff3be',1.35);c.setLineDash([]);
  for(const i of [0,N]){
   c.save();c.translate(i?L-6:6,0);
   c.rotate((i?.14:-.14)+.008*height[i]-.011*drift);
   c.drawImage(peg,-7,-12,14,24);c.restore()
  }
  c.restore()
 }
 return {reset,impact,pin,sheet,buttons}
})();
