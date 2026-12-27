/* Hand-drawn vector kittens and stitch patterns. Works at any pixel density. */
const Art=(()=>{
'use strict';
const ink='#152e3b',milk='#fff2d6',honey='#ffce69';
const coats=[ // piping, chin, wool, underside, pattern, yarn
 ['#975e4e','#fffcee','#fff7db','#d4afa1','#cea186','#ffefc8'],
 ['#8b422c','#fff0c8','#ffac49','#da6631','#bd482c','#fca542'],
 ['#65488a','#fff3df','#caafff','#8962c1','#8253b4','#b698ef'],
 ['#a23c52','#fff1d2','#ff9097','#e95164','#bf3453','#ff7d87'],
 ['#1d646c','#fff5d5','#70dfc2','#27a39c','#197878','#63d4bb'],
 ['#223453','#fff0ce','#688cca','#374989','#27335e','#85aff0'],
 ['#8b423a','#fff6c6','#ffce92','#e18357','#a45039','#f69769'],
 ['#a66225','#ffffd7','#ffdb5c','#f6a836','#d3791a','#ffda65']
];
const P={};const path=s=>P[s]||(P[s]=new Path2D(s));
const circ=(c,x,y,r,f,s,w=2,ry=r)=>{c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const draw=(c,p,f,s,w=2)=>{let a=typeof p==='string'?path(p):p;if(f){c.fillStyle=f;c.fill(a)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(a)}};
const box=(c,x,y,w,h,r,f,s,b=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke()}};
const line=(c,x,y,u,v,s,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const grad=(c,y1,y2,...colors)=>{let g=c.createLinearGradient(0,y1,0,y2);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g};
const sticker=(c,s,x,y,n,f=milk,bg='',b=0,align='center',thick=.03)=>{
 c.save();c.lineJoin='round';c.lineCap='round';c.font='700 '+n+'px Round, sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(bg&&b>0){c.lineWidth=b;c.strokeStyle=bg;c.strokeText(s,x,y)}
 if(thick){c.lineWidth=n*thick;c.strokeStyle=f;c.strokeText(s,x,y)}
 c.fillStyle=f;c.fillText(s,x,y);c.restore();
};
// Fabric badges are cached in their own local units. Small flying confetti
// keeps a plain silhouette so it can be read even at two pixels across.
const badges=new Map();
const starPath='M-3.8 -6.6C-2.1 -9.7 -1.6 -13.6 1 -13.5Q3.1 -13.4 5.3 -7.2Q6 -6.1 9.5 -5.7C14 -5.1 15.4 -3.1 12.2 -.1L8.7 3.4C8.6 6.4 11.6 12 7.8 12.6Q5.9 12.9 1.8 10.2Q.2 9 -1.7 10.2C-6.8 13.2 -10.2 14 -9.4 9.1L-8.6 4.1Q-8.5 2.2 -11.9 .1C-16.2 -3.2 -14.1 -5.5 -10.6 -5.7Q-5.3 -6.1 -3.8 -6.6Z';
const lovePath='M0 -6.5C-3.7 -14.3 -14.5 -12.8 -14.6 -3.3C-14.8 3 -5.9 9 -.8 12.7Q.1 13.4 1.6 12.3C7.2 8.3 14.8 2.3 14.4 -4C14 -13.4 4.1 -13.7 0 -6.5Z';
function patchwork(c,key,x,y,r,rot,render){
 // Render fabric at camera resolution in extreme close-ups.
 if(r>48){c.save();c.translate(x,y);c.rotate(rot||0);c.scale(r/14,r/14);render(c);c.restore();return}
 let el=badges.get(key);
 if(!el){el=stamp(38,38,render,3.8);badges.set(key,el)}
 const d=r*19/14;
 if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(el,-d,-d,2*d,2*d);c.restore()}
 else c.drawImage(el,x-d,y-d,2*d,2*d)
}
function stitch(c,p,w=.9,colour='#fff6d8d9',scale=.82,rhythm=[1.6,2.4]){
 c.save();c.scale(scale,scale);c.setLineDash(rhythm);draw(c,p,null,colour,w/scale);c.restore()
}
function fabric(c,p,f,edge,lw=1.8){
 draw(c,p,f,edge,lw);
 c.save();c.clip(path(p));
 // Smooth top-lit batting. A darker turn at the edge reads at game size.
 const soft=grad(c,-13,15,'#fff6b05e','#fffde600','#9b354314','#7b385139');
 c.fillStyle=soft;c.fillRect(-18,-18,36,36);weave(c,-18,-18,36,36,.52);c.restore()
}
function star(c,x,y,r,col=honey,edge='',rot=0){
 if(!edge||r<4){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r/14,r/14);draw(c,starPath,col,edge,2);c.restore();return
 }
 patchwork(c,'S'+col+edge,x,y,r,rot,a=>{
  a.save();a.translate(0,1.3);draw(a,starPath,'#a04c37',edge,1.9);a.restore();
  fabric(a,starPath,grad(a,-11,11,'#ffec99',col,col),edge,1.75);
  stitch(a,starPath,1.1,'#fffae1dc',.77);
  draw(a,'M-2.6 -6.7L-.9 -10',null,'#fff9d5',1.45)
 })
}
function glint(c,x,y,r,f){
 c.save();c.translate(x,y);c.scale(r,r);
 draw(c,'M0 -1 Q.1 -.13 .8 0 Q.1 .13 0 1 Q-.1 .13 -.8 0 Q-.1 -.13 0 -1Z',f);c.restore()
}
function heart(c,x,y,r,f,s,w=1.5){
 if(!s||r<4){
  c.save();c.translate(x,y);c.scale(r/13.5,r/13.5);draw(c,lovePath,f,s,w*1.35);c.restore();return
 }
 patchwork(c,'H'+f+s+w,x,y,r,0,a=>{
  fabric(a,lovePath,f,s,w*1.33);
  stitch(a,lovePath,1.04,'#fff5cee6',.79,[1.6,2.9]);
  draw(a,'M-10 -5Q-10 -7 -8 -7',null,'#fff2d6a8',1.75)
 })
}
function bow(c,x,y,size,rot=0,dark=false){
 patchwork(c,dark?'velvet':'bow',x,y,size,rot,a=>{
  const edge=dark?'#342646':'#863640',low=dark?'#1f1939':'#9e3046',hi=dark?'#9286b8':'#ff9b80',main=dark?'#51436c':'#f4595f';
  for(let d of [-1,1]){
   a.save();a.scale(d,1);
   const p='M2.4 -2.3C10.8 -10.5 15.1 -9.1 14.8 .7C14.3 9.1 11.1 10.6 2 3.3Z';
   a.save();a.translate(0,.9);draw(a,p,low,'#532436b2',1.9);a.restore();
   fabric(a,p,grad(a,-8,8,hi,main,main,low),edge,1.65);
   draw(a,'M3.3 -.35Q10.4 -3.4 10.5 -.15Q10.3 1.2 3.2 1.8',low);
   draw(a,'M3.5 .2Q7.2 2.5 8.5 2.1',null,hi,1.4);
   a.save();a.setLineDash([1,1.75]);draw(a,'M5 -2Q14.3 -11.4 12.5 .9Q12 8.2 6 4',null,'#fff1c1df',1);a.restore();a.restore()
  }
  circ(a,0,.7,4.5,'#80343e');
  circ(a,0,0,4.1,grad(a,-4,4,'#ffeeb3','#ffd06a','#e47a41'),'#923f39',1.5);
  circ(a,-1.2,-1.6,1.15,'#fffbe8');
  for(const d of [-1,1])circ(a,d*1.35,.72,.69,'#ac5933')
 })
}
function envelope(c,x,y,r,rot=0){
 patchwork(c,'post',x,y,r,rot,a=>{
  const edge='#85444a',back='M-14.3 -6Q-14.4 -9.8 -10.3 -9.9Q.2 -10.6 10.7 -9.9Q14.4 -9.7 14.3 -5.4L14.2 6.5Q14 10.3 10.4 10.3Q-.6 10.8 -10.7 10.2Q-14.4 10.1 -14.3 6Z';
  a.save();a.translate(0,1.25);draw(a,back,'#b96051',edge,1.6);a.restore();
  fabric(a,back,grad(a,-9,10,'#ffc386','#ffddaa','#ffe9b7'),edge,1.8);
  stitch(a,back,.94,'#a85343a6',.81,[1.3,2.6]);
  draw(a,'M-12.5 8.5Q-2.8 -1 .2 -.5Q3.4 -1 12.4 8.4',null,'#ca7854',1.35);
  const flap='M-13.6 -5.4Q-15.1 -10.1 -9.9 -10.1Q.6 -10.5 10 -10.1Q15 -10.1 13.5 -5.4L2.1 2.9Q0 4.3 -2.2 2.7Z';
  a.save();a.translate(0,1);draw(a,flap,'#b75d4260');a.restore();
  fabric(a,flap,grad(a,-10,3,'#ffffe8','#fff5d5','#ffdb9c'),edge,1.45);
  a.save();a.setLineDash([1.5,2.25]);draw(a,'M-10 -6L-.3 .4L10 -6',null,'#cb745b',1.05);a.restore();
  heart(a,0,2.7,5.6,'#fa5f6b','#8f3546',1.8)
 })
}
function yarn(c,x,y,r,rot=0){
 patchwork(c,'yarn',x,y,r,rot,a=>{
  circ(a,0,.8,13.7,'#c16439','#773745',1.75);
  circ(a,0,-.55,13.4,grad(a,-14,13,'#ffdb85','#ff9753','#d2514a'),'#983c38',1.5);
  a.save();a.clip();weave(a,-15,-15,30,30,.61);
  const strands=['M-7 -13Q.3 -8 12 -5','M-13 -10Q-3 -3 13 -.8','M-13 -4.9Q-6.2 .3 -.4 1.5','M-14 1Q-3.5 9.6 7 11.7','M-14 6Q-6 13 3 14','M-5 5Q.5 -1 10 -6','M-1.6 8.3Q4 1.5 14 -3.2','M4 10Q9 4.6 16 1.5'];
  for(let i=0;i<strands.length;i++){
   const p=strands[i];
   draw(a,p,null,'#af4b3b',3.65);
   draw(a,p,null,'#ffbf68',2.4);
   a.save();a.translate(0,-.44);draw(a,p,null,'#fff3b7',1.04);a.restore()
  }
  a.restore()
 })
}
// All material, seams and embroidered motifs are baked once. Eyes, ears and paws remain articulated.
const sprites=[],faces={},body='M-47 1 C-47 -25 -30 -42 -4 -43 Q3 -43 7 -42 C34 -41 47 -22 48 3 C51 31 33 46 2 47 C-29 48 -51 34 -47 1Z';
const tuft=['','M-10 -38 Q-9 -46 1 -47 L0 -42 Q10 -47 13 -40 L14 -34','M-17 -36 Q-19 -48 -4 -47L-6 -43Q3 -50 12 -46L10 -43Q19 -44 20 -36','','M-14 -39Q-9 -47 2 -49L0 -43Q13 -49 14 -41L19 -38','','','M-10 -38 Q-9 -45 1 -47L1 -43Q12 -47 13 -39'];
function stamp(w,h,fn,density=2.2){
 let el=document.createElement('canvas');el.width=Math.ceil(w*density);el.height=Math.ceil(h*density);
 let a=el.getContext('2d');a.scale(el.width/w,el.height/h);a.translate(w/2,h/2);a.lineCap='round';a.lineJoin='round';fn(a);return el
}
let fiber;
function weave(a,x,y,w,h,amount=1){
 if(!fiber){
  const m=112;fiber=document.createElement('canvas');fiber.width=fiber.height=m;
  let t=fiber.getContext('2d'),im=t.createImageData(m,m),d=im.data,seed=148591;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<d.length;i+=4){
   let u=i/4%m,v=Math.floor(i/4/m);
   let v0=(rand()-.5)*.51+.064*Math.sin(.82*(u+v))+.059*Math.cos(1.7*(u-v));
   d[i]=d[i+1]=d[i+2]=v0>0?255:12;d[i+3]=255*Math.abs(v0)
  }
  t.putImageData(im,0,0);
  for(let i=0;i<440;i++){let x=rand()*112,y=rand()*112;line(t,x,y,x+rand()*5-3,y+rand()*6-3,rand()>.5?'#fff5dc33':'#160f1a26',.8)}
 }
 a.save();a.globalAlpha*=amount;a.scale(.52,.52);a.fillStyle=a.createPattern(fiber,'repeat');a.fillRect(x/.52,y/.52,w/.52,h/.52);a.restore()
}
function thread(a,s,col,w=1.6){
 a.save();a.setLineDash([2.5,3.8]);draw(a,s,null,col,w);a.restore()
}
// Residents have their own sewn portraits. The eight colours in the basket
// keep their original silhouettes so they remain easy to match.
const wool={
 white:coats[0],ginger:coats[1],lilac:coats[2],berry:coats[3],mint:coats[4],blue:coats[5],cream:coats[6],moon:coats[7],
 // seam, muzzle, fur, shadow, trim
 toast:['#733e31','#fff1d2','#e1a56b','#a35b36','#864630'],
 oat:['#96593b','#fff7db','#ffddaa','#e99a61','#b4673f'],
 cinnamon:['#6a3332','#ffddb5','#cd7454','#a2523b','#7b3e31'],
 chocolate:['#522f37','#ffecda','#bc826d','#935549','#60363b'],
 copper:['#813a30','#fff3ce','#f58644','#c5493d','#97352d'],
 honey:['#9e5633','#fff9cd','#ffc655','#e6873b','#aa5d2f'],
 lemon:['#8c6423','#fffae7','#ffe485','#f4ac49','#da761c'],
 petal:['#a15355','#fff5dc','#ffbaac','#de717d','#b54f66'],
 blossom:['#9d455c','#fff0e1','#ef99b2','#cc6385','#a64372'],
 coral:['#752c40','#fff0cf','#ef7461','#c24544','#8e3344'],
 wine:['#682342','#fff1dd','#d65d7c','#b94060','#8c2443'],
 lilacIce:['#674e94','#fff4ec','#debff6','#ab7ce0','#9464c2'],
 grape:['#4b3467','#fbecff','#a88edc','#6d50a4','#4d3079'],
 iris:['#484473','#fff6f5','#969fe4','#6058a6','#45417d'],
 plum:['#5c315e','#ffefd7','#ca8dc3','#945390','#672f6f'],
 haze:['#524a70','#fff7e9','#bdb6d2','#91809d','#635884'],
 soot:['#302842','#fff4df','#897f9e','#565470','#413352'],
 storm:['#262c47','#fff2dd','#8597ab','#53698d','#374568'],
 midnight:['#222940','#fff3d4','#6473a7','#43467e','#242847'],
 azure:['#2d4d7f','#fff8e4','#81b3ee','#4a78c7','#33508e'],
 sky:['#37567c','#fffcee','#a9deff','#75a9d8','#4679bc'],
 ice:['#426885','#ffffff','#d2f3ff','#9cced9','#5c96bf'],
 spruce:['#1b4754','#ecfff1','#5db5ab','#218684','#185c62'],
 pool:['#18606a','#f7ffef','#67d9da','#29a8c0','#156f8d'],
 jade:['#175550','#fbffe3','#65cf93','#36a979','#18755e'],
 pistachio:['#486943','#ffffda','#abe489','#75b06b','#528153'],
 moss:['#445a37','#fffdde','#a4bc6b','#819b4f','#536d3c'],
 sage:['#326052','#faffdd','#98c4a0','#67a08a','#41796d'],
 pear:['#667231','#fffdd5','#dce976','#adb845','#818633'],
 ivory:['#8e685a','#fffef7','#fff6dc','#e4c6a9','#9e6652'],
 bisque:['#905343','#fff8e5','#ffe6c5','#f2bf8e','#c37343'],
 snow:['#646d8a','#ffffff','#f8fbff','#c6d6ef','#7594b6'],
 pinkIce:['#a7577e','#fffdf4','#ffe2ed','#efacd3','#cc749e']
};
// Every line is art-directed for a particular resident in story order.
// A dash in front of a brooch places it on the other side of the crown.
const wardrobe=[
 // The first seven keep their familiar faces and fur.
 ['lilac',2,'','soft'],                               // Плюша
 ['ginger',1,'leaf','point'],                         // Персик
 ['berry',3,'-button','round','twinkle'],             // Пуговка
 ['mint',4,'sprig','soft'],                           // Мята
 ['blue',5,'-blueberry','point','dreamy'],            // Черничка
 ['white',0,'ice','soft'],                            // Снежок
 ['moon',7,'','tuft','dreamy'],                       // Лунный кот
 ['honey','ring','-peg','round','dreamy'],            // Сушка
 ['snow','foam','bubble','round','twinkle'],          // Пенка
 ['cream','waffle','-butter','soft','gentle'],        // Вафля
 ['pool','tiger','sock','point','impish'],            // Полоска
 ['storm','bolt','-cloud','tuft','button'],           // Гроза
 ['lilacIce','tux','cap','round'],                    // Морячок
 ['ivory','rays','sun','soft'],                       // Лучик
 ['copper','wave','-fish','point','joy'],             // Килька
 ['mint','wind','feather','tuft','impish'],           // Ветерок
 ['blossom','dots','-beads','round','gentle'],        // Бусинка
 ['azure','tide','shell','soft','dreamy'],            // Штиль
 ['grape','comet','-star','point','twinkle'],         // Искорка
 ['pistachio','dots','pea','soft','button'],          // Горошек
 ['sky','drop','-drop','round','twinkle'],            // Капля
 ['lemon','blaze','feather','tuft','joy'],            // Чижик
 ['sage','curl','-bloom','soft','dreamy'],            // Липа
 ['oat','split','sprig','point','twinkle'],           // Щепка
 ['soot','eye','-poppy','soft','impish'],             // Мак
 ['honey','tiger','bellflower','round','gentle'],     // Пчёлка
 ['moss','puff','-fern','tuft','button'],             // Укроп
 ['pool','scallop','bell','point','joy'],             // Динька
 ['lilac','smock','note','point','twinkle'],          // Нотка
 ['toast','ring','bagel','soft','button'],            // Бублик
 ['lemon','band','-wings','round','music'],           // Жужа
 ['cinnamon','dove','teacup','soft','impish'],        // Филя
 ['plum','split','-note','point'],                    // Виола
 ['petal','arc','feather','round','dreamy'],          // Тиша
 ['snow','keys','-blackbow','soft','gentle'],         // Клавиша
 ['midnight','blaze','bow','tuft','impish'],          // Бантик
 ['haze','tiger','-baton','point'],                   // Смычок
 ['bisque','curl','pretzel','tuft','music'],          // Крендель
 ['azure','mask','-boat','round','gentle'],           // Муся
 ['honey','baguette','wheat','soft','impish'],        // Батон
 ['lemon','foam','-butter','round'],                  // Пышка
 ['toast','roll','-wheat','round','dreamy'],          // Булочка
 ['chocolate','dots','grapes','point','twinkle'],     // Изюм
 ['oat','dove','-bloom','soft','gentle'],             // Сдоба
 ['cinnamon','waffle','boat','point','joy'],          // Коржик
 ['pinkIce','puff','-heart','tuft','gentle'],         // Пудра
 ['cream','tux','stamp','point'],                     // Марка
 ['coral','eye','-clip','soft','gentle'],             // Скрепка
 ['ivory','swift','-cap','tuft','twinkle'],           // Гонец
 ['storm','blot','pen','round','button'],             // Клякса
 ['petal','ring','-donut','round','button'],          // Пончик
 ['azure','swift','-feather','point','music'],        // Сойка
 ['mint','flap','mail','soft','impish'],              // Конвертик
 ['ginger','curl','-bow','tuft','joy'],               // Шнурок
 ['ice','tiger','-ice','point','gentle'],             // Иней
 ['spruce','blaze','-lemon','soft','gentle'],         // Фикус
 ['sky','scallop','leaf','round','dreamy'],           // Роса
 ['moss','mask','fern','tuft','button'],              // Мохнатик
 ['cinnamon','roll','-sprig','round','joy'],          // Корица
 ['pistachio','rays','kiwi','point','twinkle'],       // Киви
 ['pear','tux','-daisy','soft','button'],             // Груша
 ['sage','split','-teacup','round','gentle'],         // Шалфей
 ['pinkIce','split','cloud','soft','gentle'],         // Зефир
 ['pistachio','wave','-willow','tuft','gentle'],      // Верба
 ['plum','tiger','boot','tuft','joy'],                // Топот
 ['iris','arc','-nightcap','round','dreamy'],         // Соня
 ['spruce','clock','pendulum','soft','impish'],       // Маятник
 ['copper','smock','-gear','point'],                  // Тося
 ['lemon','eye','-wings','tuft','music'],             // Пип
 ['wine','blaze','book','soft'],                      // Лада
 ['storm','band','-moon','point','joy'],              // Кузя
 ['ice','clock','alarm','round','dreamy'],            // Минутка
 ['grape','swift','-flag','tuft','twinkle'],          // Флюгер
 ['bisque','ring','spool','round','joy'],             // Катушка
 ['blue','dots','-thimble','point'],                  // Напёрсток
 ['lilacIce','patch','heart','soft','gentle'],        // Лоскуток
 ['honey','split','-needle','point','button'],        // Иголка
 ['pool','roll','-yarn','round','button'],            // Моток
 ['copper','blot','brush','tuft','twinkle'],          // Кисточка
 ['sky','tide','cap','point','impish'],               // Яшка
 ['moon','band','-star','soft','twinkle'],            // Злата
 ['ivory','puff','blackbow','round','button'],        // Пуфик
 ['coral','comet','star','tuft','joy'],               // Комета
 ['midnight','flap','feather','soft','impish'],       // Атлас
 ['lilacIce','eclipse','moon','round','twinkle'],     // Луна
 ['storm','dipper','-star','point'],                  // Ковшик
 ['haze','foam','-cloud','soft','dreamy'],            // Дымка
 ['honey','tide','planet','round'],                   // Сатурн
 ['cream','dots','-daisy','soft','twinkle'],          // Веснушка
 ['midnight','orion','telescope','tuft','dreamy'],    // Орион
 ['iris','signal','-lantern','point','twinkle'],       // Вега
 ['ginger','flame','-lantern','point','joy'],         // Огонёк
 ['ivory','blaze','daisy','round','button'],          // Ромашка
 ['plum','roll','-bow','soft'],                       // Вальс
 ['wine','scallop','cherry','round','gentle'],        // Вишня
 ['midnight','rays','-lantern','soft','button'],      // Фонарик
 ['jade','band','note','tuft','joy'],                 // Сверчок
 ['snow','dots','-sugar','round','gentle'],           // Сахарок
 ['blossom','embrace','-heart','soft','gentle'],         // Ласка
 ['mint','patch','yarn','tuft','dreamy']              // Клубочек
].map(([color,pattern,charm,shape,idle='open'])=>({wool:wool[color],pattern,charm,shape,idle}));
function coatPattern(c,{wool:[edge,hi,base,shade,trim],pattern}){
 const embroider=(d,f=trim)=>draw(c,d,f);
 const dots=(list,fill=trim)=>{for(const [x,y,r] of list)circ(c,x,y,r,fill)};
 const bib=()=>embroider('M-54 9 Q-35 22 -21 14 Q-11 13 -7 -3 Q-4 -15 0 -17 Q5 -16 7 -2 Q11 13 23 14 Q39 18 53 7 L53 52 H-54Z',hi);
 const crown='M-53 -9 Q-43 -22 -21 -15 Q-8 -8 0 -14 Q14 -22 31 -15 Q47 -11 52 -6 V-55 H-53Z';
 const sidebars=()=>embroider('M-49 -10 Q-22 -8 -47 1 M-49 5 Q-19 0 -47 18 M49 -10 Q22 -8 47 1 M49 5 Q19 0 47 18');
 const cap=(f=trim)=>embroider(crown,f);
 const ears=()=>embroider('M-49 -8Q-21 -12 -24 -44 H-49Z M49 -8Q21 -12 24 -44 H49Z');
 const ridge=()=>{cap();thread(c,'M-49 -16 Q-43 -24 -20 -19 Q-8 -12 0 -18 Q14 -26 31 -19 Q47 -15 51 -10',hi+'b5')};
 const swirl=(f=trim)=>draw(c,'M-38 -19C-28 -44 20 -47 20 -26C20 -8 -13 -10 -10 -24C-9 -30 3 -30 3 -24',null,f,5.5);
 const tail='M-54 0 L-53 -28 Q-12 -14 0 -28 Q17 -45 39 -44 Q17 -40 10 -24 Q-4 -6 -37 -13Z';
 switch(pattern){
  case 'signal':
   embroider('M-55 -50V9 Q-36 5 -29 -9 Q-16 -18 0 -12 Q15 -18 28 -9 Q37 5 55 9V-50Z',trim)
   embroider('M-54 3Q-45 6 -32 19 L-26 44 H-54ZM54 3Q45 6 32 19L26 44H54Z',shade)
   thread(c,'M-46 0 Q-36 -5 -30 -14Q-22 -21 0 -16Q22 -21 30 -14Q36 -5 46 0',base,1.45)
   for(const [x,y,r] of [[-9,-27,4],[6,-29,5],[21,-25,4]]) {circ(c,x,y,r,'#ffd876');circ(c,x-.7,y-.9,r*.5,'#fff2c2')}
   break;
  case 'embrace':
   embroider('M-50 -51H50V55H-50Z','#d86c94')
   embroider('M0 35C-13 30 -41 10 -39 -10C-37 -32 -13 -32 0 -16 C13 -32 37 -32 39 -10 C41 10 13 30 0 35Z',hi);
   thread(c,'M-42 -11 C-39 -35 -15 -36 0 -21 C15 -36 39 -35 42 -11',hi+'bc',1.55)
   break;
  case 'ring':
   ears();sidebars();circ(c,0,-28,12,trim,null,0,9);circ(c,0,-28,6,hi,null,0,4);break;
  case 'foam':
   dots([[-22,-39,18],[0,-42,15],[17,-41,18],[-38,-23,10],[34,-25,9],[-38,26,12],[32,30,7]],shade);
   dots([[-26,-24,8],[-14,-18,4],[-6,-27,6],[9,-30,4],[32,-21,6]],hi);break;
  case 'waffle':
   cap();for(let x=-46;x<43;x+=14)for(let d of [-1,1])line(c,x,-47,x+d*30,-18,base,2.1);sidebars();break;
  case 'tiger':
   embroider('M-37 -45Q-25 -9 -19 -20L-17 -34L-7 -26L0 -12L7 -26L17 -34L19 -20Q25 -9 37 -45L28 -49L4 -39L0 -28L-4 -39L-28 -49Z');
   sidebars();dots([[-10,-16,1.8],[10,-16,1.8]],hi);break;
  case 'bolt':
   cap();embroider('M-3 -46 L-17 -24 L-4 -24 L-10 -10 L15 -29 L5 -29 L16 -46Z',honey);bib();break;
  case 'tux': cap();bib();dots([[-14,-22,2],[13,-22,2]],hi);break;
  case 'rays':
   for(let j=-3;j<=3;j++){c.save();c.translate(0,-14);c.rotate(j*.38);embroider('M-7 -35Q0 5 7 -35Z',j%2?'#ffca4a':shade);c.restore()}
   sidebars();break;
  case 'wave':
   embroider('M-51 -7Q-29 -12 -29 -26Q-11 -7 -1 -26Q13 -6 22 -27Q37 -12 50 -24V-53H-51Z');
   thread(c,'M-47 -14Q-32 -19 -30 -33Q-10 -13 -2 -32Q12 -14 22 -33Q32 -20 44 -26',hi);
   dots([[-32,17,5],[-40,12,2],[32,17,5],[40,12,2]],trim);break;
  case 'wind':
   embroider(tail);draw(c,'M-38 -26Q-18 -16 -2 -31Q9 -43 34 -43M-27 -31Q-19 -27 -12 -33',null,hi,3);
   embroider('M33 -13Q26 -1 49 1V-27Z');break;
  case 'dots':
   dots([[-38,-22,12],[-15,-34,7],[7,-30,11],[29,-24,5],[42,8,10],[-44,19,10],[-29,33,6]]);
   dots([[-31,-14,2],[-23,-21,2.5],[-6,-18,3],[21,-16,3]],hi);break;
  case 'tide':
   embroider('M-56 -32Q-35 -34 -13 -21Q5 -8 20 -18Q33 -26 49 -20V-55H-56Z');
   embroider('M-54 8Q-39 -2 -23 12Q-10 20 2 10Q18 0 30 12Q44 19 52 6V55H-54Z',hi);
   draw(c,'M-43 -40Q-31 -37 -10 -26Q2 -19 12 -23Q31 -31 39 -26',null,base,3.8);break;
  case 'comet':
   embroider(tail);bib();
   draw(c,'M-17 -24Q-2 -25 17 -38',null,honey,2.6);star(c,-19,-25,9,honey,hi,.18);
   glint(c,17,-28,5,hi);glint(c,28,-19,4,honey);break;
  case 'drop':
   ears();embroider('M0 -43 C-31 -10 32 -10 0 -43',trim);circ(c,-3,-26,2,hi);
   dots([[-39,1,6],[-37,17,4],[39,1,6],[38,17,4]]);break;
  case 'blaze':
   embroider('M-51 -3Q-24 -20 -17 -14Q-8 -11 -3 -20Q-11 -13 -26 -18Q-43 -21 -51 -13Z');
   embroider('M48 -6Q35 -14 19 -13Q9 -13 6 -21Q-3 -30 -8 -15Q-36 -14 -51 1V-51H49Z');
   embroider('M-42 21 Q-8 16 -7 -7Q-5 -27 0 -37Q7 -18 7 -6Q8 17 42 21Q30 28 28 47H-28Q-30 28 -42 21Z',hi);break;
  case 'curl': swirl();sidebars();dots([[-24,-15,2],[30,-17,3]],hi);break;
  case 'split':
   embroider('M-50 52V-55H7Q-8 -31 -7 -12Q-4 18 -17 22Q-27 31 -17 51Z',trim);
   circ(c,-19,0,14,base);embroider('M9 -44Q10 -17 26 -18Q32 -12 48 -8V-51Z',shade);
   dots([[35,18,6],[29,27,3]]);break;
  case 'eye':
   ears();circ(c,-22,-9,21,trim);circ(c,-18,-4,15,shade);
   dots([[11,-32,7],[24,-18,4],[37,25,9]]);bib();break;
  case 'puff':
   embroider('M-53 -7Q-43 -31 -20 -19Q-1 -37 11 -18Q38 -27 50 -4L48 -52H-49Z');
   embroider('M-55 -4Q-41 -27 -20 -15Q-1 -34 11 -14Q38 -24 51 3L52 -42Q35 -22 15 -31Q-9 -46 -22 -28Q-50 -43 -55 -31Z',hi);
   dots([[-34,11,8],[-45,3,7],[34,11,8],[45,3,7]],hi);break;
  case 'scallop':
   embroider('M-55 -20Q-36 -2 -28 -25Q-15 -4 -6 -21Q0 -7 12 -24Q26 -8 32 -25Q42 -6 56 -18V-49H-55Z');
   dots([[-23,-26,2],[-3,-30,3],[17,-27,2]],hi);break;
  case 'smock':ridge();sidebars();break;
  case 'band':
   cap();draw(c,'M-40 -26Q-20 -34 3 -30Q17 -34 40 -27',null,honey,6.6);
   embroider('M-50 2Q-34 0 -27 20Q-26 26 -33 42H-53Z M50 2Q34 0 27 20Q26 26 33 42H53Z');break;
  case 'dove':
   ears();embroider('M-44 17 Q-12 23 -16 3Q-25 -13 -19 -23Q-6 -22 0 -9Q6 -22 19 -23Q25 -13 16 3Q12 23 44 17V49H-44Z',hi);
   dots([[-38,-1,6],[38,-1,6]]);break;
  case 'arc':embroider('M-44 -9Q0 -51 44 -9V-52H-44Z');bib();dots([[-26,-26,2],[13,-38,3],[22,-33,2]],hi);break;
  case 'keys':
   for(let x=-33;x<=33;x+=11){line(c,x,-48,x,-16,'#34425a',2)}
   for(let x of [-22,-11,11,22])box(c,x-4,-44,8,22,2,'#2d3747');break;
  case 'mask':
   embroider('M-54 -12C-18 -32 -12 -12 0 -12C12 -12 18 -32 54 -12L54 11Q16 22 0 7Q-16 22 -54 11Z');
   for(let d of [-1,1])circ(c,19*d,-1,14,hi);break;
  case 'baguette':
   cap();for(let x of [-21,0,21]){draw(c,'M'+(x+6)+' -41q-2 17 -15 19Z',hi)}break;
  case 'roll':
   cap();swirl(base);bib();break;
  case 'swift':
   embroider('M-54 18Q-8 -6 6 -47H-54Z M29 -42Q10 -18 48 -8V-48Z');
   circ(c,-19,-1,16,hi);draw(c,'M-48 21Q-30 17 -19 25M31 2Q37 -6 46 -4',null,shade,5.5);break;
  case 'blot':
   dots([[-44,-18,17],[-23,-26,14],[-16,-30,11],[0,-26,12],[20,-24,6],[14,-14,2],[35,-24,8],[41,19,12]],trim);bib();break;
  case 'flap':
   embroider('M-42 -34L0 -11L42 -34V-52H-43Z');thread(c,'M-42 -38L0 -16L42 -38',hi);
   sidebars();heart(c,0,-21,7,'#ff8366',hi);break;
  case 'clock':
   ridge();bib();for(let t=-2;t<=2;t++){c.save();c.translate(0,-9);c.rotate(.48*t);line(c,0,-28,0,-22,honey,2.9);c.restore()}break;
  case 'patch':
   embroider('M-55 0Q-12 -9 -11 -45H-53Z','#795998');
   embroider('M6 -45Q7 -11 29 -15L52 -12V-51Z','#ec8c55');
   thread(c,'M-46 -7Q-18 -12 -16 -45M12 -43Q12 -16 29 -19L47 -17',hi,2);
   dots([[42,22,11],[-39,25,12]],trim);break;
  case 'eclipse':
   embroider('M-47 21Q-20 1 -16 -43H-51Z M49 23Q24 1 11 -46H53Z',trim);
   draw(c,'M7 -37 C-11 -43 -18 -21 0 -18 Q10 -18 11 -25 Q8 -22 3 -24 Q-2 -30 7 -37Z',hi,shade,1.7);break;
  case 'dipper':case 'orion':
   ridge();bib();
   const stars=pattern==='dipper'?[[-30,-20],[-24,-28],[-18,-35],[-9,-31],[9,-27],[12,-34],[-5,-38]]:[[-14,-22],[0,-27],[14,-32]];
   for(let i=0;i<stars.length;i++){if(i)line(c,...stars[i-1],...stars[i],hi,1.5);glint(c,...stars[i],pattern==='dipper'?4.5:7,honey)}
   break;
  case 'flame':
   embroider('M-36 -42Q-28 -16 -15 -19Q-20 -23 -11 -35Q-10 -16 1 -14Q14 -16 18 -35Q20 -25 17 -20Q34 -19 38 -44Z');
   embroider('M-12 -44Q-9 -21 0 -21Q11 -27 6 -47Z',honey);sidebars();break;
 }
 embroider('M-35 44 C-35 27 -18 29 -15 17 Q-23 6 -8 4 Q0 -4 9 4 Q21 5 15 18 C18 29 36 28 35 45Z',hi);
}
// Tiny fabric brooches. Bold outer seams still read at map scale.
// A pin rests across the ear seam. Its felt and the drop shadow are
// baked onto the head once, never filtered on the animation frames.
const pinSprites=new Map();
function brooch(c,tag){
 if(!tag)return;
 const side=tag.startsWith('-')?-1:1;
 const name=side<0?tag.slice(1):tag;
 const hat=name==='cap'||name==='nightcap';
 const [x,y,t,scale]=hat?[23,-37,.21,1.05]:
   name==='boat'||name==='mail'?[27,-29,.19,.95]:
   name==='wheat'||name==='fern'||name==='willow'?[28,-30,.04,1.01]:
   name==='flag'||name==='pendulum'?[27,-29,.29,1.02]:
   name==='bow'||name==='blackbow'?[27,-30,.28,1]:
   [26.5,-29.4,.24,.99];
 let tile=pinSprites.get(name);
 if(!tile){
  tile=stamp(48,42,a=>{
   drawPin(a,name);
   a.save();a.globalCompositeOperation='source-atop';
   a.fillStyle=grad(a,-11,11,'#ffecaf49','#fff1d207','#7c3d531f');a.fillRect(-24,-21,48,42);
   weave(a,-24,-21,48,42,.49);a.restore()
  },2.55);
  pinSprites.set(name,tile)
 }
 c.save();c.translate(x*side,y);c.rotate(t*side);c.scale(scale,scale);
 c.shadowColor='#43213f77';c.shadowOffsetY=2.8;c.shadowBlur=2.8;
 c.drawImage(tile,-24,-21,48,42);c.restore()
}
function drawPin(c,name){
 if(!name)return;
 const moss=['leaf','sprig','wheat','willow','fern','lemon','kiwi','pea'].includes(name);
 const warm=['peg','sun','butter','daisy','button','shell','heart','bell','note','bagel','star','donut','needle','stamp','book','gear','alarm','lantern','cherry','bloom','poppy','moon','flag','pretzel'].includes(name);
 const navy=moss?'#325951':warm?'#7b4145':'#4a3b55',teal='#33847a',mint='#80dca0',pink='#f47b83',red='#bd4259',white='#fff7de',sky='#79c8df',iris='#8b67ae',amber='#ffbf54',cocoa='#a95735',lime='#c6dc6c';
 const p=(s,f=milk,edge=navy,w=1.8)=>draw(c,s,f,edge,w);
 const l=(x,y,X,Y,f=navy,w=1.8)=>line(c,x,y,X,Y,f,w);
 const o=(x,y,r,f,s=navy,w=1.8,h=r)=>circ(c,x,y,r,f,s,w,h);
 const b=(x,y,w,h,r,f,s=navy,a=1.8)=>box(c,x,y,w,h,r,f,s,a);
 const at=(x,y,t=0)=>{c.save();c.translate(x,y);c.rotate(t)};
 const end=()=>c.restore();
 const radial=(n,fn)=>{for(let j=0;j<n;j++){at(0,0,j*Math.PI*2/n);fn();end()}};
 const bead=(x,y,r,f)=>{
  o(x,y,r,f);o(x-r*.28,y-r*.36,r*.23,white,null);
  if(r>4.5){at(x,y);c.setLineDash([1.3,1.9]);o(0,0,r*.73,null,'#fffcd3a1',.88);end()}
 };
 const leaf=(x,y,t,f=mint,s=1)=>{at(x,y,t);c.scale(s,s);p('M0 9Q-14 3 2 -11Q14 2 0 9Z',f);l(0,7,1,-3,teal,1.4);end()};
 const petal=(n,hue,color=amber)=>{
  radial(n,()=>{o(0,-6.8,4.75,hue,navy,1.6,6.2);l(0,-9,0,-7,'#bb5d583f',1.25)});
  o(0,0,6,hue,null);bead(0,0,5,color)
 };
 c.save();
 switch(name){
 case 'leaf':leaf(-3,0,-.8,lime,.92);leaf(4,-2,.54);break;
 case 'sprig':leaf(-6,1,-1.2,lime,.73);leaf(5,2,1.2,mint,.8);leaf(0,-6,-.18,mint,.83);break;
 case 'button':button(c,0,0,11);break;
 case 'blueberry':leaf(5,-6,.9,mint,.85);bead(-5,-2,6,'#7571e6');bead(3,3,7,'#5d7ee7');star(c,3,4,3.8,navy);break;
 case 'ice':case 'sun':
  if(name==='sun'){radial(8,()=>l(0,-11,0,-9,cocoa,2.6));bead(0,0,7,amber)}
  else{radial(6,()=>{l(0,0,0,-11,'#32719d',4);l(-3,-8,0,-5,white,1.8);l(3,-8,0,-5,white,1.8);l(0,-1,0,-11,white,1.9)});bead(0,0,4,sky)}
  break;
 case 'peg':at(0,0,.37);c.scale(1.34,1.14);clothespin(c);end();break;
 case 'bubble':bead(2,2,8,sky);bead(-8,-3,5,'#bdedf7');bead(-3,-10,3,milk);glint(c,6,6,5,white);break;
 case 'butter':at(0,0,.44);b(-9,-9,18,18,4,amber);b(-7,-8,14,13,3,'#ffec93',null);l(-4,-6,2,-6,white);end();break;
 case 'sock':case 'boot':
  p('M-6 -9H6V5Q4 10 -9 10Q-18 4 -6 -1Z',name==='sock'?pink:amber);
  b(-8,-11,16,6,2,milk);l(-8,6,2,6,white);break;
 case 'cloud':p('M-7 6C-16 6 -16 -4 -7 -4C-6 -14 5 -14 6 -5C15 -6 16 6 8 6Z',milk);glint(c,1,7,6,amber);break;
 case 'cap':
  p('M-12 5Q-20 -9 -6 -10Q0 -13 8 -11Q22 -7 12 6Z',white);b(-14,2,28,6,2,'#4476ae');
  l(0,-7,0,0);l(-3,-5,3,-5);p('M-4 -2Q0 3 4 -2',null,navy,1.5);break;
 case 'fish':p('M-5 -2L-13 -7Q-12 0 -13 7L-5 2Q5 13 13 0Q5 -14 -5 -2Z',sky);o(7,-1,1.7,navy,null);p('M1 -4Q-2 0 1 4',null,white,1.9);break;
 case 'feather':case 'pen':
  p('M-8 7Q-11 -7 10 -11L8 -3L5 -2L8 -2Q4 7 -8 7Z',name==='pen'?amber:white);l(-10,10,5,-5,name==='pen'?cocoa:teal,2.1);break;
 case 'beads':bead(-8,0,4,sky);bead(8,0,4,amber);bead(0,4,6,white);glint(c,-2,1,4,white);break;
 case 'shell':p('M-3 9Q-18 -1 -10 -6Q-8 -10 -4 -8Q0 -14 5 -8Q10 -10 11 -4Q16 1 4 9Z','#ffb199');l(-3,6,-7,-4,white);l(3,6,7,-4,white);l(0,4,0,-6,white);b(-5,6,10,4,2,pink);break;
 case 'star':star(c,0,0,13,amber,navy,-.22);glint(c,-2,-2,5,white);break;
 case 'pea':at(0,0,-.70);p('M-13 3Q-9 -6 -4 -6Q7 -9 14 -5Q8 11 -13 3Z',mint);for(let x of [-7,0,7])o(x,-1-x*.15,3.7,lime,teal,1.2);end();break;
 case 'drop':p('M0 -12C-26 16 27 16 0 -12Z',sky);p('M-4 0Q-7 4 -3 5',null,white,2.7);break;
 case 'daisy':petal(7,white);break;
 case 'bloom':petal(5,'#ffa5bf');break;
 case 'poppy':petal(4,'#ff5362',navy);break;
 case 'bellflower':case 'bell':
  o(0,-9,3,amber);o(0,7,4,amber);
  p('M-10 5Q-6 -8 0 -8Q8 -8 10 5Q2 10 -10 5Z',name==='bell'?amber:iris);
  p('M-9 5Q-4 0 0 5Q5 0 9 5',null,white,1.7);l(-3,-4,-4,0,white);break;
 case 'willow':case 'wheat':case 'fern':
  l(-5,9,3,-12,navy,2.6);
  for(let y of [5,-1,-7])for(let s of [-1,1]){at(-y*.38+4*s,y,.83*s);o(0,0,3,name==='fern'?mint:name==='wheat'?amber:white,navy,1.35,5.2);end()}
  break;
 case 'note':
  p('M-3 1V-11Q4 -8 8 -7V-2L1 -5V5Q0 11 -8 9Q-15 3 -3 1Z',amber,navy,2.3);l(-7,4,-5,3,white);break;
 case 'bagel':case 'donut':
  o(0,0,11,name==='bagel'?amber:pink);o(0,0,4.2,name==='bagel'?cocoa:milk);
  radial(5,()=>l(-2,-7,0,-8,white,2));break;
 case 'wings':
  p('M-1 3C-28 2 -3 -20 0 -2C5 -16 22 -1 0 4Z',milk);b(-8,1,16,6,3,amber);l(-3,1,-3,7);l(3,1,3,7);break;
 case 'teacup':o(8,0,4,white);p('M-10 -5H8Q9 9 -3 8Q-10 7 -10 -5',white);l(-8,-2,6,-2,sky,2.5);heart(c,-1,3,3,pink);break;
 case 'blackbow':case 'bow':bow(c,0,0,13,.05,name==='blackbow');break;
 case 'baton':case 'needle':
  l(-9,9,9,-9,navy,5);l(-9,9,9,-9,milk,2.6);if(name==='baton')star(c,6,-6,8,amber,navy);else{bead(8,-8,4,red);p('M6 -8Q-5 -8 -2 0Q2 5 6 0C11 -6 1 -11 -7 -4',null,red,2.2)}
  break;
 case 'pretzel':p('M0 9C-24 3 -3 -16 0 -3C8 18 -24 -2 -5 -8C8 -12 15 1 0 9Z',null,navy,6);p('M0 9C-24 3 -3 -16 0 -3C8 18 -24 -2 -5 -8C8 -12 15 1 0 9Z',null,amber,3.1);break;
 case 'boat':p('M-12 1H12L6 8H-6Z',white);l(-7,4,7,4,sky);p('M1 -1V-12L10 -1Z',pink);p('M-1 -1V-9L-8 -1Z',milk);break;
 case 'grapes':leaf(-4,-8,-1,lime,.65);for(let [x,y] of [[-5,-3],[3,-5],[6,2],[-3,2],[1,8]])bead(x,y,4.5,iris);break;
 case 'heart':heart(c,0,0,11,pink,navy,2);glint(c,-5,-4,4,white);break;
 case 'stamp':
  at(0,0,-.52);b(-10,-10,20,20,3,white);b(-7,-7,14,14,2,'#58a99a',null);
  c.save();c.setLineDash([1.5,3]);b(-8.1,-8.1,16.2,16.2,1.4,null,'#9b6161',1.1);c.restore();star(c,0,0,5.6,'#ffe184');end();break;
 case 'clip':p('M-7 5L-1 -5Q8 -13 8 -3L0 8Q-10 12 -9 4L-1 -10',null,navy,5);p('M-7 5L-1 -5Q8 -13 8 -3L0 8Q-10 12 -9 4L-1 -10',null,sky,2.4);break;
 case 'mail':envelope(c,0,0,13.3);break;
 case 'lemon':leaf(-6,-7,-1.1,lime,.70);p('M-10 5Q-7 -8 6 -7Q14 -9 10 0Q4 13 -10 9Z','#ffdc56');l(-4,-1,-1,-3,white,2);break;
 case 'kiwi':o(0,0,11,lime,navy,2.2);o(0,0,3,milk,null);radial(8,()=>l(0,6,0,7,navy,1.7));break;
 case 'nightcap':p('M-13 3Q-15 -15 3 -13Q13 -12 18 -4Q13 -8 11 3Z',iris);b(-14,1,27,6,3,white);o(18,-4,5,white);star(c,-4,-5,4,amber);break;
 case 'pendulum':case 'alarm':case 'gear':
  if(name==='gear')radial(6,()=>b(-2,6,4,6,1,amber));
  else if(name==='alarm'){o(-7,-7,4,pink);o(7,-7,4,pink)}
  else l(0,0,0,-15,navy,3.5);
  o(0,0,9,amber);o(0,0,name==='gear'?3.5:7,name==='pendulum'?'#ffde84':white,cocoa,1.4);
  if(name==='alarm'){l(0,0,0,-5);l(0,0,4,0)}
  if(name==='pendulum')glint(c,-3,-3,5,white);break;
 case 'book':b(-10,-9,20,17,3,'#36adb1');l(-10,5,9,5,white,2);l(-6,-8,-6,7);l(0,-4,5,-4,milk);break;
 case 'moon':p('M3 -10C-13 -12 -15 12 1 10Q10 10 11 3Q-3 6 3 -10Z',amber);glint(c,7,-5,5,white);break;
 case 'flag':l(-5,-10,-5,10,navy,3);p('M-5 -11L11 -6L-5 0Z',pink);break;
 case 'spool':at(0,0,.55);b(-7,-9,14,18,3,pink);for(let y of [-3,0,3])l(-6,y,6,y-2,white,1.3);for(let s of [-1,1])b(-10,8*s-2,20,4,1,amber);end();break;
 case 'thimble':p('M-9 7L-6 -8Q-5 -11 4 -10L10 8Z',sky);b(-10,5,21,5,2,white);for(let x of [-2,3])for(let y of [-5,0])o(x,y,1,navy,null);break;
 case 'yarn':yarn(c,-1,0,11,.16);p('M6 8C7 16 17 11 14 6',null,cocoa,2.6);p('M6 8C7 16 17 11 14 6',null,amber,1.5);break;
 case 'brush':l(-9,10,6,-4,navy,5.5);l(-9,10,6,-4,amber,2.8);p('M1 -4Q0 -11 11 -11Q9 4 1 -4Z',mint);break;
 case 'telescope':at(0,0,-.9);b(-11,-3,20,6,1,amber);b(-5,-5,15,10,2,iris);b(7,-7,5,14,2,sky);end();break;
 case 'planet':o(0,0,9,'#94acff');at(0,0,-.7);p('M-8 -3C-34 2 11 12 15 0Q14 -3 9 -3',null,navy,4);p('M-8 -3C-34 2 11 12 15 0Q14 -3 9 -3',null,amber,2.2);end();break;
 case 'lantern':o(0,-8,4,amber);b(-8,-7,16,16,6,'#ff9348');b(-5,-5,10,12,4,'#ffec86',null);glint(c,0,0,5,white);break;
 case 'cherry':p('M-5 5Q-1 -9 4 -9L6 6',null,teal,2.4);leaf(-3,-6,-1.3,lime,.72);bead(-6,4,6,red);bead(5,5,6,pink);break;
 case 'sugar':p('M-10 -6L1 -10L10 -7V6L0 11L-10 7Z',white);p('M-10 -6L0 -2L10 -7M0 -2V11',null,sky,2);glint(c,-5,-9,5,amber);break;
 }
 end()
}

for(const w of Object.values(wool))if(w.length<6)w.push(w[2]);
const fur=id=>wardrobe[id]?.wool||coats[0];
function make(k,portrait,density=2.2,film=false){
 const [edge,hi,base,shade,patch]=portrait?portrait.wool:coats[k];
 const part=(w,h,paint)=>stamp(w,h,paint,density);
 const shape=portrait?.shape;

 const bodyPart=part(114,114,c=>{
  c.save();c.shadowOffsetY=4;c.shadowColor='#08142166';c.shadowBlur=6;draw(c,body,shade,edge,2);c.restore();
  draw(c,body,grad(c,-43,49,hi,base,base,shade),edge,2.1);
  c.save();c.clip(path(body));
  if(k<0)coatPattern(c,portrait);
  if(k===0){
   draw(c,'M-47 -9 Q-39 -14 -31 -26 Q-25 -37 -5 -44 L-54 -54Z','#f9b785');
   draw(c,'M29 -43 Q15 -20 36 -20 Q49 -20 51 -1 L53 -46Z','#827376');
   draw(c,'M-40 -24 Q-25 -20 -24 -33 L-31 -32 Q-39 -19 -45 -19Z','#b17455');
  }
  if(k===1||k===4){
   draw(c,'M-28 -44 Q-25 -23 -19 -26 Q-15 -28 -15 -45 M-8 -48 Q0 -3 7 -45 M15 -46 Q19 -14 25 -31 L31 -47Z',patch);
   draw(c,'M-54 -7 Q-22 -8 -47 3 M-52 7 Q-21 4 -46 18 M54 -7 Q22 -8 47 3 M52 7 Q21 4 46 18',patch);
  }
  if(k===2){
   draw(c,'M-47 -8 Q-32 -9 -21 -25 Q-21 -12 -3 -20 Q13 -34 26 -20 Q38 -13 45 -16 L39 -53 L-44 -52Z',patch);
   thread(c,'M-42 -14 Q-34 -12 -23 -30 Q-21 -18 -3 -24 Q14 -38 28 -23 Q39 -17 43 -20','#ebcdff');
   draw(c,'M-48 5 Q-31 1 -32 18 Q-35 33 -48 25 M48 4 Q32 3 33 17 Q35 27 49 24',shade)
  }
  if(k===3){
   heart(c,0,-31,12,patch);heart(c,0,-32,7,'#ffd3ab');
   draw(c,'M-48 -26 Q-25 -10 -46 -6 M48 -26 Q25 -10 46 -6',patch)
  }
  if(k===5){
   draw(c,'M-57 9 Q-18 17 -8 -4 Q1 -25 8 -4 Q18 18 51 9 L52 50 L-53 53Z',hi);
   draw(c,'M-43 -14Q-2 -10 2 -49L-49 -51Z',patch);
   for(let [x,y,z] of [[-22,-27,4],[12,-31,5],[24,-22,3]])glint(c,x,y,z,'#ffdfa1')
  }
  if(k===6){
   draw(c,'M-47 -25 Q-31 -4 -15 -13 Q-2 -24 -4 -45L-48 -48Z M45 -14 Q26 -6 17 -18 Q10 -30 16 -45 L50 -49Z',patch);
   circ(c,-40,20,12,patch);circ(c,38,22,10,shade)
  }
  if(k===7){
   draw(c,'M-48 -25 Q-18 -17 -33 2 Q-19 -1 -26 18 Q-4 12 0 24 Q9 10 26 18 Q22 1 36 4 Q21 -15 48 -27 L50 49 L-50 50Z','#efa138');
   draw(c,'M7 -37 C-11 -41 -16 -22 0 -20 Q10 -20 11 -27 Q8 -24 3 -26 Q-2 -32 7 -37Z',hi,patch,1.3)
  }
  if(k!==5&&k>=0){
   const belly=k===4?'#d9f9e3':k===2?'#f7e6ff':hi;
   draw(c,'M-35 44 C-35 27 -18 29 -15 17 Q-23 6 -8 4 Q0 -4 9 4 Q21 5 15 18 C18 29 36 28 35 45Z',belly);
   if(k===4)for(let [x,y] of [[-30,-14],[30,-14],[25,-23],[-25,-23]])circ(c,x,y,2.25,hi)
  }
  const light=c.createRadialGradient(-7,-13,15,-4,-1,50);light.addColorStop(0,'#fff6dd00');light.addColorStop(.63,'#7c3c4c0c');light.addColorStop(1,'#4522355c');
  c.fillStyle=light;c.fillRect(-53,-52,106,108);
  weave(c,-53,-52,108,108,k===0?.37:.56);
  thread(c,'M-41 -17 C-51 8 -41 35 -20 39 Q0 46 20 39 C43 34 49 9 41 -18',k===0?'#ac755680':'#fff6ccad',1.45);
  if(!film)for(let d of [-1,1]){
   c.save();c.scale(d,1);
   circ(c,27,10,8.5,k===3?'#cb365563':'#ff74708a',null,0,4.9);
   line(c,25,11,26,9,'#ffd2b8ab',1.6);line(c,30,11,31,9,'#ffd2b8ab',1.6);
   c.restore();
  }
  if(k===3||k===4)for(let i=0;i<3;i++)circ(c,-11+11*i,-14+2*(i%2),1.2,patch);
  c.restore();
  const tuftPath=k<0?(shape==='tuft'?tuft[2]:shape==='soft'?tuft[1]:''):tuft[k];
  if(tuftPath){
   // Fade the lower edge into the individual markings.
   const colour=k===2?patch:base;
   draw(c,tuftPath,grad(c,-47,-35,colour,colour,colour+'00'));
   const curl=shape==='tuft'||k===2?'M-15 -41Q-9 -48 -4 -47L-6 -43Q3 -50 12 -46L10 -43Q17 -44 19 -39':'M-9 -41Q-8 -46 1 -47L0 -43Q11 -47 13 -40';
   draw(c,curl,null,edge+'d5',1.55);
   draw(c,'M-6 -42L-2 -44M3 -41L6 -42',null,hi+'88',1.15)
  }
  if(!film)for(let d of [-1,1]){
   c.save();c.scale(d,1);
   draw(c,'M35 2 Q43 -1 51 0 M36 9 Q43 9 50 13',null,k===5?'#342b36':'#603939d6',2.25);c.restore()
  }
  if(portrait)brooch(c,portrait.charm);
 });
 const ear=part(48,50,c=>{
  if(shape==='round'){
   draw(c,'M-12 21Q-24 -20 -10 -20Q10 -17 18 10Z',grad(c,-21,18,patch,base),edge,2);
   draw(c,'M-9 12 Q-15 -19 -4 -9 Q7 -3 10 5Z',grad(c,-14,8,'#ce6d78','#ffad8b','#ffc8ae'));
   thread(c,'M-12 13 Q-17 -23 -6 -15 Q5 -8 12 3','#ffeed997',1.8);
   c.save();c.globalCompositeOperation='source-atop';weave(c,-23,-25,46,50,.39);c.restore();
   return
  }
  if(shape==='point')c.scale(.93,1.04);
  draw(c,'M-12 21 Q-22 8 -15 -19 Q-11 -26 -4 -21 Q11 -11 18 10Z',grad(c,-21,18,k===6?patch:base,k===0?'#deac8b':shade),edge,2);
  draw(c,'M-9 12 Q-14 -16 -8 -14 Q-4 -14 10 5Z',grad(c,-14,8,'#cc5b65','#ffab88','#ffcd9d'));
  thread(c,'M-12 13 Q-18 -26 -7 -18 Q3 -11 11 2','#ffeed997',1.8);
  c.save();c.globalCompositeOperation='source-atop';weave(c,-23,-25,46,50,.39);c.restore()
 });
 const tail=part(40,56,c=>{
  const curve='M-11 20 C6 17 18 0 6 -17 Q3 -21 -1 -19';
  draw(c,curve,null,edge,16);draw(c,curve,null,base,12.4);
  draw(c,'M5 -4Q9 -4 15 -7L14 -11Q8 -8 3 -8M5.2 .1Q12 1.5 14.8 .7L13.5 5Q8.8 6.9 3.3 4.8',patch);
  draw(c,'M4 -16Q2.6 -20 -1 -19',null,hi,11.8);
  c.save();c.globalCompositeOperation='source-atop';weave(c,-20,-28,40,56,.41);c.restore();
  thread(c,'M-9 24Q22 12 11 -14','#fff3c4a4',1.1)
 });
 return {bodyPart,ear,tail}
}
// Two mittens per coat colour, shared by large and small residents.
const paws=new Map();
function mittens(wool){
 if(paws.has(wool))return paws.get(wool);
 const [edge,hi,base]=wool;
 // A tiny mitten in the coat's own colours. The same stamp is used on
 // the blanket, in the album and on a kitten that reaches for a neighbour.
 const paw=stamp(26,27,c=>{
  const outline='M-10.1 1.8C-10.1 -11.8 9.9 -12.7 10.1 .7Q10.4 6.7 5.3 7.5Q3.8 8.2 2.8 7.2Q.5 9.1 -2.6 7.6Q-4 8.4 -6.4 7.4Q-10.1 6 -10.1 1.8Z';
  c.save();c.translate(0,2.4);draw(c,outline,'#52253b54','#40203248',1.8);c.restore();
  fabric(c,outline,grad(c,-10,10,base,hi,hi,hi),edge,1.67);
  draw(c,'M-2.7 7.2Q-3.1 5 -2.2 3.9 M3.1 7Q3.4 4.9 2.5 3.6',null,edge+'b5',1.33);
  draw(c,'M-7.5 -.2Q-7 -3.2 -4.5 -4.1',null,'#fff9e3ce',1.23)
 });
 const pad=stamp(26,27,c=>{
  const outline='M-9.2 -1.6 Q-9.8 -7.8 -5.3 -7.2Q-.1 -12.7 5 -7.6Q9 -8.7 9.9 -2.3C12 10.8 -8.9 12.9 -9.2 -1.6Z';
  c.save();c.translate(0,1.8);draw(c,outline,'#48263b57','#42243744',1.9);c.restore();
  fabric(c,outline,grad(c,-10,10,hi,hi,hi,base),edge,1.76);
  for(const d of [-1,0,1]){
   c.save();c.translate(d*4.85,d?-3.1:-4.7);c.rotate(d*.25);
   circ(c,0,0,1.7,'#f7988b','#c96868',.36,2.1);c.restore()
  }
  draw(c,'M-4.9 3.4Q-5.3 2 -3.4 1.5Q-.4 -2.9 3.5 .8Q6.3 1.7 5 3.7C3.9 6.4 1.6 4.4 .3 4.7Q-4.3 6.2 -4.9 3.4Z','#ee847e','#c96868',.7)
 });

 const pair={paw,pad};paws.set(wool,pair);return pair
}
function flipPaw(c,pair,turn,r){
 // Foreshorten during a wave. The pad turns towards the viewer as the
 // kitten reaches for something, even on a very short sideways gesture.
 const x=1.23*r,y=1.29*r;
 if(turn<=0||turn>=1){
  c.drawImage(turn>=1?pair.pad:pair.paw,-x,-y,x*2,y*2);return
 }
 const lift=turn*turn*(3-2*turn),alpha=c.globalAlpha;
 c.scale(1,.99-.95*lift*(1-lift));
 c.drawImage(pair.paw,-x,-y,x*2,y*2);
 c.globalAlpha=alpha*lift;c.drawImage(pair.pad,-x,-y,x*2,y*2);
 c.globalAlpha=alpha
}
function paw(c,id,x,y,r,side=1,lift=0){
 c.save();c.translate(x,y);c.rotate(-side*.115);
 flipPaw(c,mittens(fur(id)),(lift-.3)*2.5,r);c.restore()
}
const bowImg=stamp(56,40,c=>bow(c,0,0,22,-.07),2.5);
function expression(f){
 return stamp(80,57,c=>{
  const d='#31222a';
  for(let side of [-1,1]){
   c.save();c.translate(side*18.6,-1.8);c.scale(side,1);
   if(f==='blink'||f==='sleep'||f==='purr'||(f==='wink'&&side===1))draw(c,'M-7 0 Q0 8 8 -1',null,d,3.6);
   else if(f==='smile'||f==='yawn'||f==='tongue')draw(c,'M-7 2 Q0 -9 7 2',null,d,3.8);
   else if(f==='squint')draw(c,'M6 -5 L-5 0 L6 5',null,d,3.8);
   else{
    const h=f==='wide'?9.5:f==='sly'?4.4:f==='dreamy'?5.2:f==='button'?5.6:f==='twinkle'?8.9:f==='impish'?6.5:7.8;
    const rx=f==='dreamy'?7:f==='button'?5.3:f==='impish'?6.7:h*.86;
    circ(c,0,0,rx,d,null,0,h);
    if(f==='twinkle')glint(c,-2*side,-3,4.7,'#fffce9');
    else circ(c,-2*side,-h*.35,h*.32,'#fffce9');
    if(h>6)circ(c,2.3*side,h*.42,1.44,'#ffd6a2');
    if(f==='gentle')draw(c,'M4 -4 Q8 -3 9 -6',null,d,2.3);
    if(f==='impish'&&side<0)draw(c,'M-3 -10 Q2 -13 6 -10',null,d,1.9);
    if(f==='wide'||f==='ooh')draw(c,'M-4 -13 Q0 -16 4 -13',null,d,1.9)
   }
   c.restore()
  }
  if(f==='music'){
   circ(c,0,11.5,4.8,d,null,0,5.6);circ(c,0,14,3.2,'#ff8480',null,0,1.9)
  }else if(f==='yawn'||f==='ooh'){
   let n=f==='yawn'?6.8:4;circ(c,0,n+9,n,d,null,0,n*1.22);circ(c,0,9+1.62*n,n*.73,'#f57f80',null,0,n*.45)
  }else{
   if(['smile','tongue','wink'].includes(f))draw(c,'M-5 9 Q0 5 5 9 Q4 22 0 21 Q-5 20 -5 9Z','#ff8186',d,2);
   if(f==='joy')draw(c,'M-5 9 Q0 6 5 9 Q5 16 0 16 Q-5 16 -5 9Z','#ff8186',d,2);
   draw(c,f==='impish'?'M-8 7 Q-4 12 0 6 Q5 15 10 5':'M-9 7 Q-5 14 0 6 Q5 14 9 7',null,d,2.65)
  }
  draw(c,'M-4 3 Q0 .6 4 3 Q0 11 -4 3Z',d);
  if(f==='gentle')circ(c,0,3.5,2.4,'#e87175',null,0,1.45)
 },2.35)
}
// Tiny map residents use smaller bitmaps. Keep only the most recent
// articulated assets; a hundred sleeping cats need not stay in memory.
const smallResidents=new Map(),bigResidents=new Map();
function portrait(id,r){
 const large=r>46,cache=large?bigResidents:smallResidents;
 let b=cache.get(id);if(b)return b;
 const spec=wardrobe[id];
 b=make(typeof spec.pattern==='number'?spec.pattern:-1,spec,large?2.45:1.32);
 if(cache.size>=(large?6:34)){
  const first=cache.keys().next().value;
  for(const layer of Object.values(cache.get(first)))layer.width=0;
  cache.delete(first)
 }
 cache.set(id,b);
 return b
}
// The same reward scarf moves with the kitten in the square, in the
// breathing exercise and on the cushion. Front paws lie over the knit.
let scarfSprite;
function scarf(c){
 if(!scarfSprite)scarfSprite=stamp(100,38,a=>{
  a.translate(-7,-29);
  const edge='#275175',pale='#fff5cb';
  const end='M32 24Q44 32 50 19L54 26Q53 37 39 38L29 32Z';
  const band='M-37 20Q-2 34 31 19Q37 17 38 24Q38 36 6 39Q-31 40 -38 28Q-40 24 -37 20Z';
  for(const p of [end,band]){
   a.save();a.translate(0,1.4);draw(a,p,'#3c243e76','#4224487e',2.4);a.restore();
   draw(a,p,grad(a,20,39,'#acedea','#65d4e5','#2a95c2'),edge,2);
   a.save();a.clip(path(p));weave(a,-42,10,99,38,.51);a.restore()
  }
  draw(a,'M-35 22.5Q-4 35 29 22M43 32Q47 31 48 30',null,'#ebffffbd',1.8);
  thread(a,'M-34 28Q-8 43 29 31M45 35L51 31',pale,1.33);
  for(const j of [-2,-1,0,1,2])glint(a,12*j,32-j*j*.92,3.8,pale);
  circ(a,32,26,8.65,grad(a,18,32,'#baeff2','#5ecee3','#3182b6'),edge,2);
  draw(a,'M26.6 24.7Q27.5 22 30.2 21',null,'#fff7d5c9',1.66);
  glint(a,32.4,26.5,5.25,pale)
 },2.85);
 c.drawImage(scarfSprite,-43,10,100,38)
}
// Films move the cheeks and whiskers with the gaze. Reuse every other
// stitch from the resident's portrait without touching either sprite cache.
function filmParts(id){
 const spec=wardrobe[id],pattern=typeof spec.pattern==='number'?spec.pattern:-1;
 const layers=make(pattern,spec,3.35,true),pair=mittens(spec.wool);
 return {...layers,...spec,stamp,scarf,bowImg,fiber,mitten:(c,turn,r)=>flipPaw(c,pair,turn,r)}
}
function cat(c,k,x,y,r,o={}){
 const individual=Number.isInteger(o.id)&&o.id>=0&&o.id<wardrobe.length;
 const b=individual?portrait(o.id,r):(sprites[k]||(sprites[k]=make(k))),pose=o.pose||o;
 const state=o.sleep?'sleep':o.elated?'smile':o.blink?'blink':pose.face||'open';
 // Only the resting expression varies. Blinks, yawns and play poses take priority.
 const f=individual&&state==='open'?wardrobe[o.id].idle:state;
 const face=faces[f]||(faces[f]=expression(f)),u=r/50;
 c.save();c.translate(x+(pose.dx||0)*r,y+(pose.dy||0)*r);c.rotate((o.angle||0)+(pose.tilt||0));
 c.scale(u*(o.sx||pose.scaleX||1),u*(o.sy||pose.scaleY||1));
 if(!o.small&&!o.sleep){
  c.save();c.translate(36,15);c.rotate((pose.tail||0)*.62+.04);c.drawImage(b.tail,-19,-32,40,56);c.restore()
 }
 for(let side=-1;side<=1;side+=2){
  c.save();c.translate(27*side,-28);c.scale(-side,1);
  c.rotate(-.07-(side<0?pose.earL||0:pose.earR||0)*.72);
  c.drawImage(b.ear,-24,-25,48,50);c.restore();
 }
 c.drawImage(b.bodyPart,-57,-57,114,114);
 c.drawImage(face,-40+(pose.look||0)*4,-29+(pose.lookY||0)*3,80,57);
 if(o.scarf||pose.scarf)scarf(c);
 if(!o.small){
  const pair=mittens(individual?fur(o.id):coats[k]);
  for(let side=-1;side<=1;side+=2){
   const v=side===-1?pose.pawL||0:pose.pawR||0;
   const reach=side<0?pose.reachL||0:pose.reachR||0;
   const turn=Math.max((reach-.035)*4.35,(v-.57)*3.125);
   c.save();c.translate(side*(17+v*5+17*reach),31-13*v-13*reach);
   c.rotate(side*(-.28+.5*v+.63*reach));flipPaw(c,pair,turn,10.5);c.restore()
  }
 }
 if(o.bow&&(!individual||!wardrobe[o.id].charm))c.drawImage(bowImg,-36,-52,56,40);
 c.restore()
}
function prepare(){for(let k=0;k<8;k++)if(!sprites[k]){sprites[k]=make(k);mittens(coats[k])}}
function clothespin(a){
  box(a,-4,-10,8.5,20,2,'#763c39','#66353e',1);
  box(a,-3.7,-10,7,19,1.6,grad(a,-10,10,'#ffe18a','#f6a448','#d67a31'),'#bc6333',1);
  line(a,-2,-8,-2,7,'#ffdf95',1.2);line(a,1,-7,1,-3,'#cd722e',1);
  box(a,-4,-1,8.5,2.2,1,'#713c37');
  circ(a,1.65,0,2.55,'#6d403c','#edd6af',1);
  circ(a,1.65,0,.91,'#ffc871');
  a.save();a.globalCompositeOperation='source-atop';weave(a,-5,-11,10,22,.55);a.restore()
 }
function stud(a){
  circ(a,0,1.3,18.75,'#ad4835','#662f37',2);
  circ(a,0,-.7,18.35,grad(a,-19,18,'#fff2bb','#ffbb62','#ee7533'),'#ffd791',1.45);
  circ(a,0,-.15,14.4,'#ffe19b');
  circ(a,0,-1.45,14.2,grad(a,-15,14,'#b84c29','#eb7839','#ffc46e'),'#bc5929',1.05);
  circ(a,0,.4,13.3,grad(a,-15,13,'#ea6b32','#ffac50','#ffbd6d'));
  a.save();a.clip();weave(a,-15,-15,30,30,.47);a.restore();
  a.save();a.setLineDash([1.4,2.68]);circ(a,0,-.63,16.25,null,'#9f56387f',1.04);a.restore();
  draw(a,'M-13 -10 Q-10 -15 -3 -17',null,'#fffde1',2.2);
  circ(a,1,-17,1.1,'#fffae5');
  for(let i of [-5.7,5.7])for(let j of [-5.7,5.7]){
   circ(a,i,j+.95,3.55,'#ffd89b');
   circ(a,i,j-.4,3.55,'#ab5034');
   circ(a,i,j,2.95,'#613440')
  }
  for(const s of [-1,1]){
   line(a,-5.7,-5.7*s+1,5.7,5.7*s+1,'#743b32c4',4.4);
   line(a,-5.7,-5.7*s,5.7,5.7*s,'#f8ce90',3.65);
   line(a,-5.7,-5.7*s-.65,5.7,5.7*s-.65,'#fff6d7',2.15);
   for(let j=-4;j<=4;j+=3)line(a,j-1,s*j+.4,j+1,s*j-.4,'#ce9b6880',.85)
  }
 }
let studSprite;
function button(c,x,y,r,t=0,rot=.3+Math.sin(t*2)*.08){
 if(!studSprite)studSprite=stamp(44,44,stud,3.8);
 c.save();c.translate(x,y);c.rotate(rot);
 c.drawImage(studSprite,-r*1.1,-r*1.1,r*2.2,r*2.2);c.restore()
}
function blanket(c,x,y,w,h,rows,empty=0){
 c.save();c.translate(x,y);let n=Math.max(rows.length,empty,1),rh=h/n;
 box(c,-1,2,w+2,h+2,Math.min(w,h)*.15,'#653c72');
 box(c,0,0,w,h,Math.min(w,h)*.15,'#dbccdf');c.clip();
 for(let i=0;i<n;i++){
  const row=rows[i], top=h-rh*(i+1),f=row?coats[row.k][5]:'#dad0e3';
  c.fillStyle=f;c.fillRect(0,top,w,rh+.4);
  const a=w/22;
  c.lineWidth=a*.32;
  c.strokeStyle='#fbfcff60';c.lineCap='round';
  for(let col=0;col<22;col++)for(let y0=top+.6*a;y0<top+rh;y0+=.91*a){
   const x0=(col+.5)*a;
   c.beginPath();c.moveTo(x0-.26*a,y0-.35*a);c.lineTo(x0,y0);c.lineTo(x0+.26*a,y0-.35*a);c.stroke()
  }
  if(row){
   const count=3+Math.floor(row.span/78),step=w/(count+1),shift=(row.x/344-.5)*step*.9;
   for(let j=1;j<=count;j++){
    const dx=j*step+shift,dy=top+rh*.5,sz=Math.min(step*.27,rh*.32);
    if(row.lights){circ(c,dx,dy,sz*1.1,'#ffb934','#a36546',sz*.14);glint(c,dx,dy,sz,'#fffada')}else if(row.star)star(c,dx,dy,sz,'#ffe376','#b16239');else if(row.bonus)heart(c,dx,dy,sz,'#fff4e6');else glint(c,dx,dy,sz,'#fffbdf')
   }
  }
  line(c,0,top,w,top,'#62375436',1.35)
 }
 c.restore()
}
return {prepare,fur,paw,envelope,yarn,clothespin,weave,draw,star,heart,glint,circ,box,line,grad,cat,filmParts,bow,button,blanket,sticker,coats,ink,milk,honey}
})();
