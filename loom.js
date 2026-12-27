/* One stitch per finished level. The picture can always be reconstructed
   from the local scores. No separate currency, account or network calls. */
const Loom=(()=>{
 'use strict';
 const tiers=[
  ['Обычный','#72bba6','Знакомство с корзинкой и первые узоры.'],
  ['Необычный','#76b9da','У каждого своя любимая игра и особая повадка.'],
  ['Редкий','#ba92d5','Особые задачи и финалы глав. На крыше появится звезда.'],
  ['Звёздный','#ff977e','Первый встретится на 173-м уровне. У дома зажгутся светлячки.'],
  ['Легендарный','#ffc454','Меняют город навсегда. Встречи в Высотах на уровнях 284, 322, 355 и 360.']
 ].map(([name,color,hint],index)=>({name,color,hint,index}));
 // The tiers belong to residents, not to the matching colours. Fixed IDs
 // keep old collections intact and make the unlock path deterministic.
 const special=[
  [82,91,99,100],
  [54,55,64,72,73,81,89,90,97,98],
  [7,13,19,28,36,37,45,46,53,62,63,71,79,80,87,88,95,96],
  [5,6,11,12,17,18,26,27,34,35,43,44,51,52,60,61,69,70,77,78,85,86,92,93,94]
 ];
 const rank=i=>tiers[[4,3,2,1,0][[...special,null].findIndex(a=>!a||a.includes(i+1))]];
 const color=['#f8bb68','#83d5d8','#a9db9b','#6faad7','#ff885d','#ec9baf','#b8a4e3','#f4ca54','#97cdcf','#f5e2be'];
 // Story positions change. The keys in a save still name the original
 // board, so old scores, stickers, trials and film access travel together.
 const route=typeof Route==='undefined'?require('./route.js'):Route;
 const meet=route.meet, end=meet[meet.length-1];
 const sizes=[[3,2,2],[2,2,2],[2,1,1,2],[2,2,1,2,2],[2,1,2,2,2],[2,2,2,1,2],[1,2,2,2,2],[2,2,1,2,2],[2,2,2,2,1],[2,1,2,2,2],[2,2,2,1,2],[2,2,2,2,1]];
 let tenant=0;
 const houseEnds=sizes.map(area=>area.map(count=>meet[(tenant+=count)-1]));
 const ends=houseEnds.map(row=>row.at(-1));
 const helpers=[],plots=meet.map(()=>[]);
 const harbour={6:4,7:0,9:4,10:1,11:2,12:3,14:5,16:6};
 let newest=-1;
 for(let n=1;n<=end;n++){
  if(n===meet[newest+1])newest++;
  const i=harbour[n]??newest;
  helpers[n]=i;plots[i].push(n)
 }
 const guestAt=n=>meet.findIndex(m=>m>=n);
 const pair=n=>{const s=route.source(n)-1;return [Math.floor(s/100),s%100]};
 const number=(b,i)=>route.number(100*b+i+1);
 function won(d,b,i){return !!d.journeys?.[b]?.done?.[i]}
 const keys=Array.from({length:1000},(_,i)=>pair(i+1));
 function has(d,n){const k=keys[n-1];return !!k&&won(d,k[0],k[1])}
 function count(d,lo,hi){let result=0;for(let n=lo;n<=hi;n++)if(has(d,n))result++;return result}
 function sum(d){return count(d,1,end)}
 function extra(d){return count(d,end+1,1000)}
 function frontier(d){let n=1;while(n<end&&has(d,n))n++;return n}
 function chapter(n){return ends.findIndex(x=>x>=n)}
 function open(d,id){return Number.isInteger(id)&&id>=0&&id<ends.length&&(id===0||frontier(d)>ends[id-1]||count(d,ends[id-1]+1,ends[id])>0)}
 function focus(d){return chapter(frontier(d))}
 // A first launch after upgrading can have a side board in the old active
 // slot. Separate attempts so that a visit never replaces a story game.
 function migrate(d){
  d.journeys??={};
  if(!d.journeys[0]){
   const done={};
   for(const [id,item] of Object.entries(d.album))done[id]=item.best||item.turns;
   d.journeys[0]={done,active:d.active?.hard?d.homeRun:d.active};
   for(const id of Object.keys(done)){
    const kitten=meet.indexOf(number(0,+id));
    if(kitten>=0&&!d.album[kitten])d.album[kitten]={...d.album[id]}
   }
  }
  for(const [b,run] of Object.entries(d.journeys)){
   if(run.active&&number(+b,run.active.stage)>end&&!run.side){
    run.side=run.active;run.active=null;
    if(+b===(d.book??0))d.inExtra=true
   }
  }
  return d
 }
 function tag(i){
  const t=rank(i);
  return '<span class="threadRank" style="--thread:'+t.color+'"><i aria-hidden="true"></i>'+t.name+'</span>'
 }
 function tally(d,i){return plots[i].filter(n=>won(d,...pair(n))).length}
 // Embroidery is a picture of the actual victories, including out-of-order
 // saves. Each thread belongs to one resident and one specific level.
 const fabrics=[
  ['#453563','#e9b1fd','#ffcf79','#a6eddb'],['#753741','#ffab68','#fff2be','#8adbb4'],
  ['#1d5361','#93e3c0','#f9c968','#ff9a83'],['#2a4269','#9cdcff','#ffd26d','#ffabb8'],
  ['#593353','#ff99a2','#ffe198','#c4ccff'],['#174f4d','#ffd978','#a9e7ac','#ffab99'],
  ['#46406e','#afc6fe','#ffb8a1','#ffe699'],['#653451','#ffa7d2','#ffd886','#a5e2df'],
  ['#3a4854','#ffecbf','#8ddcdd','#ff936d'],['#253456','#ffcc60','#f5b2c3','#9edaef']
 ];
 // Each appliqué has a silhouette and contrasting embroidery in local units.
 const stitchArt={
  heart:['M0 6C-14 -2 -4 -10 0 -4C4 -10 14 -2 0 6Z','M-4 -2Q-4 -4 -2 -3'],
  leaf:['M-5 5Q-9 -5 5 -6Q8 6 -5 5Z','M-4 4L3 -3M-1 1V-2M0 0H3'],
  star:['M0 -7L2 -2.4L7 -2L3.3 1.2L4.2 6L0 3.4L-4.2 6L-3.3 1.2L-7 -2L-2 -2.4Z','M-1 -1L0 -3'],
  rose:['M0 -4C4 -11 6 -4 4 -2C10 -1 7 5 3 4C1 10 -4 7 -4 4C-10 4 -7 -3 -4 -2C-6 -6 -2 -8 0 -4Z','M-1 0A1.4 1.4 0 1 1 1 1A1.4 1.4 0 0 1 -1 0Z'],
  moon:['M1 -6Q-4 2 6 2C4 9 -6 7 -6 0Q-6 -6 1 -6Z','M-4 -2Q-5 0 -3 2'],
  fish:['M-3 0Q2 -8 7 0Q2 8 -3 0L-7 3V-3Z','M1 -2Q-1 0 1 2M4 -.4V0'],
  bow:['M0 -1Q-9 -9 -6 3Q-6 6 0 2Q8 8 6 -1Q6 -7 0 -1Z','M-1 -1L-1 2M1 -1L1 2'],
  bell:['M-6 3Q-4 1 -4 -2C-4 -8 4 -8 4 -2Q4 1 6 3ZM-1 5Q0 7 1 5Z','M-3 1H3M-2 -2V-3'],
  note:['M-2 -5L5 -7V1C5 5 -1 5 0 2Q1 0 3 0V-3L0 -2V4C0 8 -7 7 -5 4Q-4 2 -2 2Z','M-1 -4L3 -5'],
  post:['M-6 -4H6V4H-6Z','M-5 -3L0 1L5 -3'],
  stone:['M0 -6L5 0L0 6L-5 0Z','M-1 0L0 -2'],
  drop:['M0 -7Q9 4 0 6Q-9 4 0 -7Z','M-2 1L-1 3'],
  bun:['M-6 -1C-6 -8 6 -8 6 -1Q6 6 -1 6Q-6 6 -6 -1Z','M-4 -2L-2 0M-1 -3L1 -1M2 -3L4 -1'],
  spool:['M-6 -1C-5 -9 6 -7 6 0C6 8 -7 8 -6 -1Z','M-4 -2L2 2M-4 1L0 4M-1 -4L4 -1M1 0L3 -2'],
  paw:['M-4 4Q-5 2 -1 0Q1 -1 4 3Q5 6 1 5Q-4 6 -4 4ZM-6 -1L-6 -2M6 -1L6 -2M-2 -4V-5M2 -4V-5','M-2 3L0 2']
 };
 // Pairs follow individual charms and occupations in portrait order.
 const threads=[
  'heart0 bun1 stone4 leaf2 rose3 star8 moon9',
  'bow1 drop3 bun5 fish2 star6 fish8',
  'star5 fish1 leaf2 stone7 drop3 star0',
  'leaf5 drop3 rose5 leaf2 leaf1 rose4 rose5 leaf2 bell1',
  'note6 bun1 note5 bow8 note0 heart7 note9 bow4 note3',
  'bun1 fish3 bun8 bun7 bun5 rose4 leaf1 stone5 bun8',
  'post4 stone6 post5 drop3 bun1 post2 heart4 bow3 star8',
  'leaf2 drop3 leaf5 rose1 leaf4 rose5 leaf2 heart7 leaf6',
  'paw8 moon0 bell5 note4 note3 post2 paw1 star5 leaf6',
  'spool0 stone3 bow2 star4 spool1 leaf3 paw8 star5 heart6',
  'star4 post3 moon7 moon9 drop6 stone5 star1 star3 star9',
  'bell1 rose5 note6 rose4 bell9 leaf2 stone3 heart7 spool9'
 ].join(' ').split(' ');
 function strip(d,i,compact=false){
  const slots=plots[i], n=tally(d,i), code=threads[i];
  const motif=code.slice(0,-1),[base,...dyes]=fabrics[+code.slice(-1)];
  const partner=['leaf','stone','heart','star','rose','drop','bow','moon','paw','bell'][(i*7+Math.floor(i/10))%10];
  const many=slots.length>12,step=Math.min(37,203/slots.length);
  const tilt=(i%5-2)*4,scale=many?.76:slots.length===1?1.8:1.4;
  const marks=slots.map((number,j)=>{
   const have=won(d,...pair(number)),sign=j%2?-1:1;
   const x=(116+(j-(slots.length-1)*.5)*step).toFixed(1);
   const y=22+sign*(many?5:slots.length===1?0:1+i%3);
   const [shape,detail]=stitchArt[j%2?partner:motif];
   const dye=dyes[(j+Math.floor(j/3)+Math.floor(i/10))%3];
   const paint=have?'fill="'+dye+'" stroke="'+dye+'" stroke-width="1.45"':
    'fill="none" stroke="#fff3da" stroke-opacity=".46" stroke-width="1.15" stroke-dasharray="1.7 2.4"';
   return '<g transform="translate('+x+' '+y+') rotate('+sign*tilt+') scale('+scale+')">'+
    '<path d="'+shape+'" '+paint+'/>'+(have?'<path d="'+detail+'" stroke="'+base+'" fill="none" stroke-width="1.22" opacity=".77"/>':'')+'</g>'
  }).join('');
  const trim='M11 13Q11 8 16 8Q116 6 216 8Q222 8 222 14V30Q222 36 216 36Q116 38 16 36Q10 36 10 30Z';
  const branch='M22 22H90M32 22q-7 -12 -14 -8q6 9 14 8M54 22q-7 11 -14 7q6 -8 14 -7M73 22q-5 -12 -15 -9q5 9 15 9';
  const embroidery=slots.length===1?'<path d="'+branch+'" stroke="'+dyes[1]+'"/><path transform="translate(232 44) rotate(180)" d="'+branch+'" stroke="'+dyes[1]+'"/>':'';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" class="tenStitches'+(compact?' shortStitches':'')+'" width="232" height="44" viewBox="0 0 232 44" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
   '<path fill="'+base+'" stroke="'+base+'" stroke-width="2.8" d="M4 12Q4 4 15 4Q85 2 217 4Q228 4 228 14L228 32Q228 39 218 40Q100 42 13 40Q4 40 4 32Z"/>'+
   '<path d="'+trim+'" stroke="#fff0c9" stroke-opacity=".69" stroke-dasharray="3 3.8" stroke-width="1.25"/>'+
   '<g stroke-width="1.5">'+embroidery+'</g>'+marks+'</svg>';
  return compact?svg:svg+'<span>Личный узор · '+n+' из '+slots.length+'</span>'
 }
 // Embroidered moon, lighthouse and kitten watching the tide.
 function cloth(c,d,width=320){
  const step=width/40;
  const {box,line}=Art;
  c.save();c.scale(step,step);box(c,0,0,40,25,1.65,'#192e44');
  c.clip();c.lineCap='round';
  const star=[[2,6],[5,3],[10,7],[12,2],[15,5],[17,8],[19,3],[22,6],[26,1],[32,7],[36,3],[38,9],[1,11]];
  for(let y=0;y<25;y++)for(let x=0;x<40;x++){
   const k=(24-y)*40+(y%2?39-x:x),have=has(d,1+Math.floor(k*end/1000));
   let col=['#263861','#384775','#645588','#ba7f95','#f6aa8e','#ffca8b'][Math.min(5,Math.floor(y/3))];
   const moon=(x-27)**2+(y-6)**2;
   if(moon<18)col=(x-28.6)**2+(y-4.75)**2<13?'#424b77':'#ffe6a6';
   if(star.some(([a,b])=>x===a&&y===b))col='#ffe8b7';
   if(y>=16)col=['#419bab','#4bb1b6','#34798d','#356d89'][(x*7+(x>>2)+y*13)%4];
   if(y>=16&&Math.abs(x-27)<(y-15)*.43&&((x+y*2)%4))col='#ffc886';
   if(x>=10&&x<22&&Math.abs(y-10)<(x-9)*.22)col='#ffd993';
   if(y>=16-Math.max(0,5-Math.abs(x-7))*.37&&x<14+(y-16)*2)col=y<17?'#33475e':'#233850';
   if(Math.abs(x-7)<=1+(y>=13?1:0)&&y>=10&&y<=15)col=y===12?'#e78261':'#ffdba1';
   if(y===10&&x===7)col='#fffbd6';
   if(y===11&&Math.abs(x-7)<3||y===9&&Math.abs(x-7)<2||y===8&&x===7)col='#d06750';
   if(y>=22)col=(y===22&&x%4)?'#2a5361':'#203446';
   const ear=y>=11&&y<=14&&(Math.abs(x-20)>=3-(y-11)&&Math.abs(x-20)<=3);
   const head=(x-20)**2+(y-15)**2<=14,back=(x-20)**2*.8+(y-20)**2<=12;
   if(ear||head||back)col=y===17?'#f37b59':x===23||x===17?'#ffcb83':(y<14&&x===20||y===19&&x<19)?'#e99058':'#ffdfad';
   if((y===21&&x>=23&&x<=27)||(y===20&&x===28)||(y===19&&x>=27&&x<=28))col='#ffd096';
   if(!have)c.globalAlpha=.22;
   box(c,x+.032,y+.05,.936,.9,.19,col);
   line(c,x+.23,y+.64,x+.65,y+.24,'#fff2d63d',.16);
   c.globalAlpha=1
  }
  c.restore()
 }
 function glow(c,n,width=320){
  const scale=width/40;
  c.save();c.scale(scale,scale);
  c.shadowColor='#ffc554';c.shadowBlur=width/11;
  for(let k=Math.ceil((n-1)*1000/end);k<Math.ceil(n*1000/end);k++){
   const y=24-Math.floor(k/40),x=y%2?39-k%40:k%40;
   Art.box(c,x+.04,y+.04,.92,.89,.15,'#ffda70','#fff9b8',.14);
   Art.glint(c,x+.47,y+.51,.72,'#fffdda')
  }
  c.restore()
 }
 return {glow,stitchArt,threads,fabrics,meet,houseEnds,ends,end,pair,number,helpers,plots,tally,guestAt,tiers,rank,color,won,has,count,sum,extra,open,frontier,focus,tag,strip,cloth,migrate}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Loom;
