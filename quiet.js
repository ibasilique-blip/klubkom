/* The room and practice share one clock, a tactile surface and one voice.
   Every exit, including a change of resident, releases all three together. */
const Quiet=(()=>{
'use strict';
const {box,circ,cat,line,draw,heart,star,glint,grad,weave,blanket,milk,honey}=Art;
const W=336,H=264,PI=Math.PI,clamp=x=>Math.max(0,Math.min(x,1));
const caress={left:'Почеши за левым ушком',right:'Почеши за правым ушком',nose:'Коснись кончика носа',
 head:'Погладь по макушке',chin:'Почеши под подбородком',cheek:'Погладь по щёчке'};
function background(b,opt,night,fabric){
  b.fillStyle=night?grad(b,0,H,'#192e57','#596093','#f9a78b'):grad(b,0,H,'#57b0b7','#ffe2ad','#f49872');
  b.fillRect(0,0,W,H);
  if(night){
   circ(b,279,44,28,'#ffe79d24');circ(b,279,44,19,'#ffecb3');
   circ(b,274,38,3,'#f8cb8f');circ(b,284,50,5,'#ffda9d');
   for(let i=0;i<48;i++)circ(b,8+(i*59)%321,10+(i*97)%113,i%3*.42+.5,'#fff6cabf');
  }else{
   for(let i=0;i<3;i++){let x=[10,231,283][i],y=[59,31,86][i];
    for(let j=0;j<4;j++)circ(b,x+j*13,y,17,'#fff5cf',null,0,[8,17,13,7][j])}
  }
  for(let i=0;i<12;i++){
   const x=i*33-10,y=120+Math.sin(i*3.7)*11;
   box(b,x,y,32,63,4,night?'#35416e':'#679798');
   b.beginPath();b.moveTo(x-3,y);b.lineTo(x+15,y-16);b.lineTo(x+35,y);b.closePath();b.fillStyle=night?'#302f54':'#bb7270';b.fill();
   for(let j=0;j<2;j++)box(b,x+6+j*13,y+6,7,11,3,night?'#ffcd79':'#ffedbe')
  }
  b.fillStyle=grad(b,155,216,'#427e94','#7bd4c8');b.fillRect(0,155,W,120);
  for(let i=0;i<30;i++)line(b,i*79%333,i*17%43+158,i*79%333+9,i*17%43+158,'#ffeeb180',2);
  {
   box(b,-18,187,372,89,29,'#ffe4a3','#905269',4);
   blanket(b,-5,197,W+10,Math.max(78,Math.min(104,fabric.length*14)),fabric.slice(-7));
   circ(b,168,204,120,'#56274b49','',0,17);
   draw(b,'M-8 15 Q64 43 114 13 Q220 48 341 7',null,'#754458',2);
   for(const [x,y] of [[22,24],[56,29],[90,24],[254,22],[309,15]]){
    line(b,x,y,x,y+11,'#754458',2);circ(b,x,y+12,9,'#ffdf713b');if(opt.festive){star(b,x,y+12,9,honey,'#b85c40',.07);glint(b,x,y+12,5,milk)}else circ(b,x,y+12,4,'#fff3b2','#bb693f',1.2)}
  }
  weave(b,0,0,W,H,.16);
 }
// One tiny portrait renderer for the album, with the same light, fabric and
// coat as the room. The game owns the animation clock and drops it on exit.
function portrait(c,opt){
 const {id,cat:k,rows,reduced}=opt,night=!!(opt.night||opt.aurora);
 const bg=document.createElement('canvas');
 bg.width=c.canvas.width;bg.height=c.canvas.height;
 const b=bg.getContext('2d');b.scale(bg.width/W,bg.height/H);
 background(b,opt,night,rows.length?rows:[4,k,2].map((k,i)=>({k,span:150,x:115+i*42,bonus:i===1})));
 const start=performance.now();
 let last=-100;
 function paint(ms){
  if(ms-last<48)return;
  last=ms;
  const t=(ms-start)/1000,hello=reduced?0:clamp(1-t/1.12);
  c.drawImage(bg,0,0,W,H);
  const pose=Soul.blend(id,'pet',t,{dx:.45,dy:.2,attention:hello,favorite:hello,heat:hello,reduced},
   {face:hello>.23?'purr':'smile',scarf:opt.special});
  cat(c,k,168,124,94,pose);
  if(hello>0){
   c.save();c.globalAlpha=Math.min(1,hello*2);
   heart(c,267,87-21*(1-hello),12,'#ff737c','#fff6da',1.6);c.restore()
  }
 }
 paint(start);return reduced?null:paint
}
let cleanup;
function stop(){if(cleanup)cleanup();cleanup=null}
function mount(host,opt={}){
 stop();
 const id=opt.id|0,k=opt.cat|0,night=!!(opt.night||opt.aurora),reduced=!!opt.reduced;
 const soul=Soul.get(id),name=opt.name||soul.name,prefs=opt.prefs||{};
 const hasAudio=!!(window.AudioContext||window.webkitAudioContext),vib=typeof navigator.vibrate==='function';
 const dpr=Math.min(2.25,Math.max(1.25,window.devicePixelRatio||1));
 const btn=(key,label,icon='',cls='')=>'<button type="button" class="'+cls+'" data-q="'+key+'">'+(icon?Stitch(icon):'')+label+'</button>';
 const toggle=(key,label,icon='')=>btn(key,label+'<i>'+Stitch('check')+'</i>',icon,'q-toggle');
 host.innerHTML='<header class="q-bar">'+btn('exit','Назад','back')+'<h1 id="modalTitle"></h1>'+
  (opt.canChange?btn('swap','Сменить','swap'):'<span></span>')+'</header>'+
  '<div class="q-tabs" role="group" aria-label="Тихая минутка">'+btn('pet','Погладить','paw')+btn('breath','Дышать','breath')+'</div>'+
  '<canvas class="q-pet" role="button" tabindex="0"></canvas>'+
  '<canvas class="q-sky" role="img" hidden></canvas>'+
  '<div class="q-story"><strong>'+Stitch('paw')+'<span></span></strong><p></p>'+
    (opt.onFavorite?btn('favorite','', '', 'q-favorite'):'')+'</div>'+
  '<div class="q-tempo" hidden><div class="q-pace">'+btn('less','','minus')+'<output></output>'+btn('more','','plus')+'</div>'+toggle('easy','Без пауз')+'</div>'+
  '<div class="q-guidance" hidden>Дыши как удобно. Можно остановиться в любой момент.</div>'+
  '<div class="q-music" role="group" aria-label="Звук и отклик">'+
   (hasAudio?toggle('music','Музыка')+toggle('purr','Мурчание')+(opt.sea?toggle('sea','Море'):''):'<small>Браузер не поддерживает звук</small>')+
   (vib?toggle('vib','Вибро'):'')+'</div>'+
  '<div class="q-controls" hidden>'+btn('run','Начать','play')+btn('reset','Сначала','undo')+'</div>'+
  '<div class="q-sr" role="status" aria-atomic="true"></div>';
 const find=s=>host.querySelector(s),key=id=>find('[data-q="'+id+'"]'),canvas=find('.q-pet'),sky=find('.q-sky'),status=find('.q-sr');
 find('h1').textContent=name;
 function favoriteChoice(){
  const choice=key('favorite'),scarf=!!opt.wearer;
  const text=scarf?(opt.special?'Голубой шарф здесь':'Сейчас шарф носит '+opt.wearer):soul.bio;
  find('.q-story p').textContent=text;
  if(!choice)return;
  choice.disabled=!!opt.chosen;
  choice.innerHTML=opt.chosen?Stitch('check')+'Твой любимец':scarf?'Передать шарф и выбрать любимцем':'Выбрать любимцем'
 }
 favoriteChoice();
 find('.q-story span').textContent=caress[soul.spot];
 key('swap')?.setAttribute('aria-label','Сменить котёнка');
 key('less').setAttribute('aria-label','Сократить каждую фазу на секунду');
 key('more').setAttribute('aria-label','Удлинить каждую фазу на секунду');
 canvas.setAttribute('aria-label','Погладить. '+name+'. '+caress[soul.spot]);
 function surface(node,w,h){
  node.width=Math.round(w*dpr);node.height=Math.round(h*dpr);
  const ctx=node.getContext('2d');ctx.scale(node.width/w,node.height/h);ctx.lineJoin=ctx.lineCap='round';return ctx
 }
 const bg=document.createElement('canvas'),b=surface(bg,W,H),c=surface(canvas,W,H);
 const rows=(opt.rows||[]).filter(r=>r&&Art.coats[r.k]);
 const fabric=rows.length?rows:[4,k,2].map((k,i)=>({k,span:150,x:115+i*42,bonus:i===1}));
 let breathe=!!prefs.breath,running=false,easy=!!prefs.easy,seconds=Math.min(7,Math.max(2,Math.round(+prefs.seconds)||4));
 let elapsed=breathe?opt.resumeAt||0:0,started=0,paintSky=null,enabled=!!opt.sound,purr=hasAudio&&enabled&&prefs.purr!==false;
 let vibrate=vib&&!!prefs.vibrate,sea=!!(hasAudio&&enabled&&opt.sea&&prefs.sea);
 let frame=0,last=0,t=0,preview=0,disposed=false,suspended=document.hidden;
 let point=null,attention=0,heat=0,favorite=0,dx=0,dy=0,left=0,right=0,look=0,lookY=0,nextBlink=2,blink=0,nextHeart=0,nextBuzz=0,lastVoice=0;
 const flecks=[],events=[],listen=(el,type,fn)=>{el.addEventListener(type,fn);events.push(()=>el.removeEventListener(type,fn))};
 let music=!!opt.musicEnabled&&prefs.music!==false,canMusic=!!opt.musicEnabled;
 const save=()=>opt.onPrefs?.({...prefs,seconds,easy,vibrate,music:canMusic?music:prefs.music,purr:enabled?purr:prefs.purr,sea:enabled?sea:prefs.sea,breath:breathe});
 function say(text){if(status.textContent!==text)status.textContent=text}
 function sound(){
  if(!enabled||suspended)return;
  Sound.unlock();Sound.sea(sea);if(purr)Sound.prepare(id)
 }
 function voice(value){
  value=purr&&!suspended?value:0;
  if(Math.abs(value-lastVoice)>.012||(!value&&lastVoice)){
   Sound.pet(id,value);lastVoice=value
  }
 }
 function update(){
  opt.onMood?.(music,breathe,running);
  for(const [keyId,val] of Object.entries({music,pet:!breathe,breath:breathe,purr,vib:vibrate,sea,easy}))key(keyId)?.setAttribute('aria-pressed',String(val));
  host.dataset.scene=breathe?'breath':'pet';
  host.classList.toggle('four',hasAudio&&vib&&opt.sea&&!breathe);
  host.classList.toggle('q-running',running);
  canvas.hidden=find('.q-story').hidden=breathe;
  sky.hidden=find('.q-controls').hidden=!breathe;
  find('.q-tempo').hidden=!breathe||running;
  find('.q-guidance').hidden=!running;
  find('.q-music').hidden=find('.q-tabs').hidden=running;
  if(key('swap'))key('swap').hidden=running;
  if(vib)key('vib').hidden=breathe;
  if(key('purr'))key('purr').title=Sound.voice(id);
  find('output').textContent=seconds+' с';find('output').setAttribute('aria-label',seconds+' с на каждый шаг');
  key('less').disabled=seconds<=2;key('more').disabled=seconds>=7;
  key('run').innerHTML=Stitch(running?'pause':'play')+(running?'Пауза':elapsed?'Продолжить':easy?'Начать без пауз':'Дышать по квадрату');
  key('reset').hidden=running||!elapsed;
  sky.setAttribute('aria-label',(easy?'Вдох и выдох':'Дыхание по квадрату')+', '+seconds+' с на каждую фазу');
  render(0,performance.now())
 }
 function lights(){
  const time=reduced?0:t;
  if(opt.aurora){
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<3;i++){
    const y=29+i*13+7*Math.sin(time*.49+i),v=38*Math.sin(time*.39+i*.8);
    c.beginPath();c.moveTo(-20,y);
    c.bezierCurveTo(95,102-v,203,-13+v,360,y);
    c.bezierCurveTo(224,-15+v,76,57-v,-20,y-29);c.closePath();
    c.fillStyle=['#a597ff5a','#50ffc666','#fff1ac4d'][i];c.fill();
   }
   c.restore()
  }
  if(night||opt.aurora)for(let i=0;i<9;i++)glint(c,17+i*37,16+i*59%88,3.8+Math.sin(time*1.6+i*5)*2,milk);
 }
 function stroke(x,y,d){
  const u=(x-168)/94,v=(y-124)/94;
  if(Math.hypot(u,v)>1.16)return;
  dx=u;dy=v;
  attention=1;
  const affinity=Soul.affinity(id,dx,dy);
  favorite=Math.max(favorite,affinity);
  heat=clamp(heat+.18+Math.min(.24,d*.009)+.43*affinity);
  if(y<90){if(x<154)left=1;if(x>182)right=1}
  if(!reduced&&t>=nextHeart){
   nextHeart=t+.22+Math.random()*.25;
   flecks.push({x,y,at:t,drift:(Math.random()-.5)*40,heart:affinity>.7||Math.random()>.48});
   if(affinity>.7)flecks.push({x:x-16,y:y+11,at:t,drift:-16,heart:false})
  }
  if(vibrate&&t>=nextBuzz){try{navigator.vibrate(affinity>.7?[11,38,9]:9)}catch{}nextBuzz=t+.5}
  voice(heat)
 }
 function pet(dt){
  heat=Math.max(0,heat-dt*.42);attention=Math.max(0,attention-dt*.57);
  favorite=Math.max(0,favorite-dt*.53);
  left=Math.max(0,left-dt*1.7);right=Math.max(0,right-dt*1.7);
  const a=1-Math.exp(-dt*12);
  look+=(dx*attention-look)*a;lookY+=(dy*attention-lookY)*a;
  voice(heat);
  if(t>nextBlink){blink=t+.135;nextBlink=t+1.6+Math.random()*4}
  const move=reduced?0:1,knead=move*Math.sin(t*(5.2+soul.energy*2))*heat;
  const px=168+move*look*5,py=124+move*lookY*3;
  const face=heat>.57||favorite>.4?'purr':heat>.09?'smile':!reduced&&t<blink?'blink':'open';
  const pose=Soul.blend(id,'pet',t,{dx,dy,attention,heat,favorite,reduced},
   {face,look:move*look,lookY:move*lookY,tilt:move*look*.08,earL:move*.45*left,earR:move*.45*right,
    pawL:move*.34*heat+.28*knead,pawR:move*.34*heat-.28*knead});
  pose.scarf=opt.special;cat(c,k,px,py,94,pose);
  c.save();c.translate(px,py+94*(pose.dy||0));c.rotate(pose.tilt);c.scale(pose.scaleX||1,pose.scaleY||1);
  if(opt.gold){line(c,0,51,0,61,'#954330',4);star(c,0,64,12,honey,'#975222',.12);glint(c,-2,61,4,'#fff9d8')}
  c.restore();
  for(let i=flecks.length-1;i>=0;i--){
   const f=flecks[i],u=(t-f.at)/1.07;if(u>=1){flecks.splice(i,1);continue}
   c.globalAlpha=clamp(2-u*2);const x=f.x+f.drift*u,y=f.y-17-62*u,size=6+Math.sin(PI*u)*6;
   if(f.heart)heart(c,x,y,size,'#ff737c','#fff6da',1.6);else glint(c,x,y,size,'#fff9b6');c.globalAlpha=1;
  }
 }
 function clock(now){return elapsed+(running?Math.max(0,now-started)/1000:0)}
 function render(dt,now){
  if(!breathe){c.drawImage(bg,0,0,W,H);lights();pet(dt);return}
  if(!paintSky)paintSky=Breath.create(surface(sky,360,420),opt);
  const beat=paintSky({time:t,elapsed:clock(now),running,easy,seconds});
  say(running?beat.label:elapsed?'На паузе':'');
  if(running)voice(.25+.51*beat.fill)
 }
 function tick(now){
  if(disposed||suspended)return;
  if(!host.isConnected||!host.contains(canvas)){stop();return}
  frame=requestAnimationFrame(tick);
  const dt=last?Math.max(0,(now-last)/1000):0;
  if(last&&dt<((reduced||breathe&&!running)?.064:!breathe&&!heat?.031:.014))return;
  last=now;t+=dt;
  if(breathe&&!running&&(elapsed||reduced))return;
  render(dt,now)
 }
 function pause(){
  clearTimeout(preview);
  if(running){elapsed=clock(performance.now());running=false}
  voice(0)
 }
 function reset(){
  pause();elapsed=0;point=null;heat=attention=favorite=0;
  flecks.length=0;last=0;say('');Sound.quietStop()
 }
 function suspend(){
  suspended=true;cancelAnimationFrame(frame);frame=0;pause();point=null;
  heat=attention=favorite=0;last=0;Sound.quietStop();update()
 }
 function resume(){
  if(disposed||document.hidden||!suspended)return;
  suspended=false;Sound.sea(sea);frame=requestAnimationFrame(tick)
 }
 function input(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  const d=point?Math.hypot(x-point.x,y-point.y):5;
  point={id:e.pointerId,x,y};if(d>.5)stroke(x,y,d)
 }
 function end(e){if(e.pointerId===point?.id)point=null}
 listen(canvas,'pointerdown',e=>{
  if(breathe||point||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);sound();input(e)
 });
 listen(canvas,'pointermove',e=>{if(e.pointerId===point?.id)input(e)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,ev,end);
 listen(canvas,'keydown',e=>{if(!breathe&&(e.key===' '||e.key==='Enter')){e.preventDefault();sound();stroke(168,76,47)}});
 listen(host,'click',e=>{
  e.stopPropagation();
  const action=e.target.closest('button')?.dataset.q;
  if(!action)return;
  switch(action){
   case 'exit':stop();opt.onExit?.();return;
   case 'favorite':
    if(!opt.chosen&&opt.onFavorite?.()){
     opt.chosen=true;opt.special=!!opt.wearer;favoriteChoice();
     say(name+' · твой любимец'+(opt.special?', голубой шарф здесь':''))
    }
    break;
   case 'swap':pause();stop();opt.onChange?.(breathe,elapsed);return;
   case 'pet':case 'breath':
    if(breathe===(action==='breath'))return;
    reset();breathe=action==='breath';sound();save();break;
   case 'music':
    if(!canMusic){canMusic=true;opt.onMusic?.()}
    music=!music;save();break;
   case 'vib':
    vibrate=!vibrate;
    if(vibrate)try{navigator.vibrate(12)}catch{}
    save();break;
   case 'purr':case 'sea':
    if(!enabled){enabled=true;opt.onSound?.(true)}
    if(action==='purr')purr=!purr;else sea=!sea;
    sound();
    if(action==='purr'){
     if(!purr)voice(0);
     else if(!breathe)stroke(168,76,47);
     else if(!running){
      clearTimeout(preview);voice(.55);
      preview=setTimeout(()=>voice(0),1400)
     }
    }
    save();break;
   case 'easy':{
    // Keep the current lung volume when removing or restoring holds.
    const {phase,progress}=Breath.phase({elapsed,easy,seconds});
    easy=!easy;
    elapsed=seconds*(easy?(phase===0?progress:phase===1?1:phase===2?1+progress:0):phase+progress);
    save();break
   }
   case 'more':case 'less':{
    const n=seconds+(action==='more'?1:-1);
    elapsed*=n/seconds;seconds=n;save();break
   }
   case 'run':
    if(running)pause();
    else{clearTimeout(preview);sound();started=performance.now();running=true;last=0}
    break;
   case 'reset':reset();sound();key('run').focus({preventScroll:true});break
  }
  update()
 });
 listen(document,'visibilitychange',()=>document.hidden?suspend():resume());
 listen(window,'pagehide',suspend);listen(window,'pageshow',resume);
 cleanup=()=>{
  disposed=true;clearTimeout(preview);cancelAnimationFrame(frame);Sound.quietStop();events.forEach(remove=>remove());
  if(point&&canvas.hasPointerCapture(point.id))canvas.releasePointerCapture(point.id);
  if(vibrate)try{navigator.vibrate(0)}catch{}
  bg.width=0;paintSky=null
 };
 background(b,opt,night,fabric);update();
 if(!suspended){if(purr)Sound.prepare(id);if(sea)Sound.sea(true);frame=requestAnimationFrame(tick)}
}
return {mount,stop,portrait};
})();
