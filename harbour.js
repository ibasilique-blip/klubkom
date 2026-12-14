/* The harbour is stitched into sky.png. Coordinates below are in the original artwork.
   Only a handful of small sprites animate. No per-frame layout or game-loop work. */
const Harbour=(()=>{
 'use strict';
 const lamps=[
  [91,749,112],[143,399,58],[71,506,55],[182,531,52],[264,515,43],
  [307,429,35],[341,633,54],[432,547,51],[435,636,47],[445,872,65],
  [526,661,31],[547,750,36],[604,717,23],[752,730,18],[800,726,14],
  [958,714,14],[1004,647,29],[1087,705,17],[1149,656,16],[1180,657,17],
  [1209,656,17],[1269,709,55],[1262,838,52],[1333,803,53],[1356,509,40],
  [1437,811,69],[1460,367,62],[1461,470,52],[1546,591,60],[1590,795,85],
  [1608,452,65],[1624,320,51]
 ];
 const stars=[
  [41,99,13],[104,45,19],[132,211,12],[233,295,15],[288,44,26],[403,110,18],
  [443,337,18],[519,73,30],[600,165,16],[604,12,16],[974,38,19],[1048,262,16],
  [1100,100,14],[1257,48,18],[1288,367,18],[1302,209,29],[1384,242,14],
  [1456,157,19],[1549,42,18],[1592,130,13]
 ];
 const chimneys=[[74,132,34],[348,292,27],[1550,165,32]];
 const ripples=[[707,860,36],[798,798,20],[960,797,32],[1001,798,43],[1001,852,49],[1089,777,21]];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const glow='radial-gradient(ellipse,#fff6c1 0%,#ffb9578c 34%,#ff903400 70%)';
 const ray='linear-gradient(to right,transparent,#fffad3 35%,#fffad3 65%,transparent)';
 const glint=ray+' center/88% 1.5px no-repeat,linear-gradient(transparent,#fff8cb 36%,#fff8cb 64%,transparent) center/1.5px 88% no-repeat,'+glow;
 const puff='radial-gradient(ellipse at 38% 34%,#d1e4dc99,transparent 45%),radial-gradient(ellipse at 60% 61%,#9bd8df99,transparent 48%)';
 const streak='radial-gradient(circle at 5% 50%,#fffadc 0 2%,transparent 6%),linear-gradient(90deg,transparent 3%,#ffe8ae 5%,transparent 95%) center/100% 1.3px no-repeat';
 const pool=[],recent=[];
 let coastal=false,sky,layer,observer,media,raf,timer,scale,dx,dy,vw,vh,laundry=false,reduce=false;
 let lights=[],pins=[],roofs=[],water=[],cometAt=0,waveAt=-1e4;
 const quiet=()=>!sky||reduce||media?.matches||document.hidden||!vw||!vh||!layer?.animate;
 function visible([x,y]){x=x*scale+dx;y=y*scale+dy;return x>0&&x<vw&&y>0&&y<vh}
 function pick(points){
  if(!points.length)return;
  let p=points[Math.floor(Math.random()*points.length)];
  for(let i=0;i<5&&recent.includes(p);i++)p=points[Math.floor(Math.random()*points.length)];
  recent.push(p);if(recent.length>4)recent.shift();return p
 }
 function stop(){
  clearTimeout(timer);
  for(const s of pool)if(s.fx){s.fx.onfinish=null;s.fx.cancel();s.fx=null;s.el.style.display='none'}
 }
 function layout(){
  if(!sky)return;
  stop();
  vw=sky.clientWidth;vh=sky.clientHeight;
  const css=getComputedStyle(sky),narrow=vw<vh*.9;
  const pct=(v,f)=>v&&v.endsWith('%')?parseFloat(v)*.01:f;
  scale=Math.max(vw/1672,vh/941);
  dx=(vw-1672*scale)*pct(css.backgroundPositionX,narrow?(laundry?.86:.12):.5);
  dy=(vh-941*scale)*pct(css.backgroundPositionY,.5);
  if(coastal){
   lights=[[375,225,129],[403,372,45],[413,473,48],[436,595,41],[146,645,43],[296,653,56],[1139,519,24],[1378,676,42],[1444,676,45],[1549,624,52],[1474,445,18]].filter(visible);
   pins=[[50,31,11],[133,98,19],[527,32,14],[683,63,21],[610,154,10],[1140,68,11],[1224,148,11],[1320,32,16],[1618,168,17]].filter(visible);
   roofs=[[169,342,36]].filter(visible);water=[[367,874,45],[491,875,56],[566,856,35],[830,915,35],[1248,830,42],[1435,805,39],[1468,881,30]].filter(visible)
  }else{
   lights=lamps.filter(visible);pins=stars.filter(visible);roofs=chimneys.filter(visible);water=ripples.filter(visible)
  }
  if(!quiet())timer=setTimeout(ambient,rnd(580,1300))
 }
 function schedule(){
  cancelAnimationFrame(raf);
  if(sky)raf=requestAnimationFrame(layout)
 }
 function sprite(point,w,h,paint,frames,duration,delay=0){
  if(!point||quiet())return;
  let s=pool.find(v=>!v.fx);
  if(!s){
   if(pool.length>=12)return;
   const el=document.createElement('i');
   layer.appendChild(el);s={el,fx:null};pool.push(s)
  }
  const [x,y]=point;
  s.el.style.cssText='position:absolute;display:block;opacity:0;pointer-events:none;left:'+((x-w*.5)*scale+dx)+'px;top:'+((y-h*.5)*scale+dy)+'px;width:'+w*scale+'px;height:'+h*scale+'px;background:'+paint;
  const fx=s.fx=s.el.animate(frames,{duration,delay,easing:'ease-in-out',iterations:1});
  fx.onfinish=()=>{if(s.fx===fx){s.fx=null;s.el.style.display='none'}}
 }
 function bloom(p,strength,delay=0){
  if(!p)return;
  const r=p[2];
  sprite(p,r*1.72,r*1.64,glow,[
   {opacity:0,transform:'scale(.64)'},{opacity:strength,transform:'scale(1.04)',offset:.39},
   {opacity:strength*.65,transform:'scale(.92)',offset:.6},{opacity:0,transform:'scale(1.18)'}
  ],rnd(1100,1970),delay)
 }
 function twinkle(p,delay=0){
  if(!p)return;
  const size=p[2]*1.35;
  sprite(p,size,size,glint,[
   {opacity:0,transform:'scale(.55)'},{opacity:.8,transform:'scale(1.1)',offset:.42},
   {opacity:0,transform:'scale(.8)'}
  ],rnd(1200,2400),delay)
 }
 function steam(p){
  if(!p)return;
  const w=p[2],wind=(laundry?-1:1)*rnd(.65,1.3);
  const at=(x,y,k)=>'translate('+x*wind*scale+'px,'+y*scale+'px) scale('+k+')';
  sprite(p,w,w*1.6,puff,[
   {opacity:0,transform:at(0,-3,.4)},{opacity:.34,transform:at(-4,-21,.73)},
   {opacity:.19,transform:at(9,-45,1.2)},{opacity:0,transform:at(29,-84,1.55)}
  ],rnd(3700,6200))
 }
 function comet(p){
  if(!p)return;
  const sign=laundry?-1:1;
  const at=(d)=>'translate('+(-d*sign*scale)+'px,'+(d*.42*scale)+'px) scaleX('+sign+') rotate(-23deg)';
  sprite(p,76,10,streak,[{opacity:0,transform:at(-70)},{opacity:.79,transform:at(0)},{opacity:0,transform:at(98)}],1800);
  cometAt=performance.now()+rnd(48000,92000)
 }
 function ambient(){
  if(quiet())return;
  const r=Math.random();
  if(performance.now()>cometAt&&pins.length)comet(pick(pins));
  else if(r<.24&&roofs.length)steam(pick(roofs));
  else if(r<.51&&pins.length)twinkle(pick(pins));
  else if(r<.88&&lights.length)bloom(pick(lights),rnd(.21,.42));
  else if(water.length){
   const p=pick(water);
   sprite(p,p[2],5,glow,[{opacity:0,transform:'scaleX(.2)'},{opacity:.6,transform:'scaleX(1.1)'},{opacity:0,transform:'scaleX(.6)'}],rnd(1450,2700))
  }else twinkle(pick(pins));
  timer=setTimeout(ambient,rnd(1340,3170))
 }
 function pulse(n){
  if(quiet()||n<2||!lights.length)return;
  const now=performance.now(),win=n>=10;
  if(!win&&now-waveAt<1650)return;
  waveAt=now;
  const count=Math.min(lights.length,win?8:Math.min(5,n+1));
  const start=Math.floor(rnd(0,lights.length-count+1));
  for(let i=0;i<count;i++){
   const j=win?Math.round(i*(lights.length-1)/Math.max(count-1,1)):start+i;
   bloom(lights[laundry?lights.length-1-j:j],win?.68:.49,i*(win?97:115))
  }
  if(win&&pins.length){twinkle(pins[0],550);twinkle(pins[pins.length-1],770)}
 }
 function visibility(){if(document.hidden)stop();else schedule()}
 function destroy(){
  stop();cancelAnimationFrame(raf);observer?.disconnect();layer?.remove();pool.length=0;
  document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',schedule);
  media?.removeEventListener?.('change',schedule);sky=null;layer=null
 }
 function init(el){
  if(sky)destroy();
  if(!el)return;
  sky=el;layer=document.createElement('div');layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict';
  sky.appendChild(layer);media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if(window.ResizeObserver){observer=new ResizeObserver(schedule);observer.observe(sky)}
  window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',visibility);
  media?.addEventListener?.('change',schedule);cometAt=performance.now()+rnd(19000,45000);layout()
 }
 function chapter(value,beacon=false){laundry=!!value;coastal=!!beacon;schedule()}
 function setReduced(value){reduce=!!value;if(reduce)stop();else schedule()}
 return {init,chapter,pulse,reduce:setReduced,destroy}
})();
