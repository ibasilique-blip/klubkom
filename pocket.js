// Personal saves live outside the static build. The only exchange format is a
// file the player explicitly exports or picks. No network or account required.
const Pocket=(()=>{
'use strict';
const LIMIT=4*1024*1024;
const count=o=>Object.keys(o||{}).length;
const check=ok=>{if(!ok)throw Error('Invalid Klubkom save')};
const number=(n,min,max)=>check(Number.isFinite(n)&&n>=min&&n<=max);
const integer=(n,min,max)=>{check(Number.isInteger(n));number(n,min,max)};
const flag=v=>check(typeof v==='boolean');
const optional=(v,fn)=>{if(v!==undefined)fn(v)};
const plain=v=>check(v!==null&&typeof v==='object'&&!Array.isArray(v));
const date=d=>check(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d));
function shape(obj,names,flags=''){
 plain(obj);
 const keys=(names+' '+flags).split(' ');
 for(const k of Object.keys(obj))check(k&&keys.includes(k));
 if(flags)for(const k of flags.split(' '))optional(obj[k],flag)
}
function indexed(obj,fn,min=0,max=99){
 plain(obj);
 for(const [k,v] of Object.entries(obj)){
  check(/^(0|[1-9]\d?)$/.test(k));
  integer(+k,min,max);fn(v,+k)
 }
}
function rows(rs){
 check(Array.isArray(rs)&&rs.length<=128);
 for(const r of rs){
  shape(r,'k x span lights','star bonus');
  integer(r.k,0,7);number(r.x,-10,354);number(r.span,0,360);
  optional(r.lights,n=>integer(n,0,16))
 }
}
// Narrow numeric schemas keep arbitrary strings, object keys and unbounded
// drawing loops out of game state, including a snapshot nested inside undo.
function validate(data,engine,onRepair){
 shape(data,'album medals stars snow mix active where parked trials favorite homeRun guest quietPrefs book journeys cinema guided','freeHarbour sound started inExtra');
 optional(data.guided,n=>integer(n,0,2147483647));
 optional(data.cinema,n=>integer(n,0,16383));
 const turns=n=>integer(n,0,128),stage=n=>integer(n,0,99);
 function snapshot(s,book=0,undo=false){
  if(s==null)return;
  shape(s,'book route imprint gates stage t id gift turn list rows stars lit chain maxChain aim block danger flying lastMerge after sheet queueSwap order rewind','hard pending linked strokeGift knotGift rewound');
  stage(s.stage);check((s.book??0)===book&&(!book||!s.hard));
  optional(s.route,n=>check(n===12||n===17&&!s.hard));
  const l=engine.levelFor(s.stage,!!s.hard,book,s.route??11);
  integer(s.gift??0,0,1);integer(s.turn,0,l.moves+(s.gift||0));
  integer(s.id,0,10000);number(s.t,0,1e9);
  integer(s.stars??0,0,l.stars.length);
  integer(s.lit??0,0,(1<<(l.lamps?.length||0))-1);
  integer(s.chain,0,256);integer(s.maxChain,s.chain,256);
  number(s.aim,0,344);number(s.block,0,2);number(s.danger,0,1e9);
  number(s.lastMerge,-10,1e9);number(s.after,0,Math.max(1,s.t));
  optional(s.imprint,n=>number(n,0,344));optional(s.gates,n=>integer(n,0,3));
  optional(s.queueSwap,n=>integer(n,-1,s.turn));
  if(s.order!==undefined){
   check(Array.isArray(s.order)&&s.order.length>=l.moves+2&&s.order.length<=256);
   s.order.forEach(n=>integer(n,0,2))
  }
  rows(s.rows);
  const ids=new Set(),bows=new Set();
  function cat(a){
   shape(a,'id k x y vx vy r born hit angle w','bow fromJump onSheet');
   integer(a.k,0,7);integer(a.id,1,s.id);check(!ids.has(a.id));ids.add(a.id);
   check(a.r===engine.R[a.k]);number(a.x,-20,364);number(a.y,-1000,450);
   number(a.born,-10,s.t);number(a.hit,-20,s.t);
   for(const k of ['vx','vy','angle','w'])number(a[k],-10000,10000)
  }
  check(Array.isArray(s.list)&&s.list.length<=100);
  let pair=false;
  for(const a of s.list){
   cat(a);
   if(a.bow&&a.k<7){if(bows.has(a.k))pair=true;bows.add(a.k)}
  }
  if(s.linked)check(pair&&!s.flying);
  if(s.sheet!==undefined)check(!!s.sheet===!!l.rail);
  if(s.sheet!=null){
   const t=s.sheet;
   shape(t,'impact x1 x2 y1 y2 tilt m len','sheet');
   check(l.rail&&t.x1===l.rail[0]&&t.x2===l.rail[1]&&t.sheet);
   number(t.y1,0,416);number(t.y2,0,416);number(t.len,1,2);
   number(t.impact,0,1);number(t.tilt,-1.001,1.001);number(t.m,-1,1)
  }
  if(s.flying!=null){
   const f=s.flying;
   shape(f,'a b x y age mask initialTilt dir','extra');
   cat(f.a);cat(f.b);check(f.a.k===f.b.k&&f.a.k<7);
   number(f.x,0,344);number(f.y,0,416);number(f.age,0,1);
   if(f.mask!==undefined)integer(f.mask,0,(1<<(l.lamps?.length||0))-1);
   if(s.sheet||f.initialTilt!==undefined||f.dir!==undefined){
    number(f.initialTilt,-1.001,1.001);integer(f.dir,-1,1)
   }
  }
  // The import preview and the running game must accept exactly the same
  // snapshots, including later books and the undo slot.
  let board;
  try{board=engine.Board.load(s,()=>{})}
  catch{throw Error('Невозможно продолжить партию. Проверь файл сохранения.')}
  if(s.after>0){
   // Older versions could keep waiting for late merges after crossing 1s.
   check(board.complete&&!s.linked&&!s.flying);
   if(s.after>1){s.after=1;onRepair?.()}
  }
  if(s.rewind!=null){
   check(!undo&&s.rewind.stage===s.stage&&s.rewind.route===s.route&&!s.hard&&!s.rewind.hard);
   snapshot(s.rewind,book,true)
  }
 }
 indexed(data.album,a=>{
  shape(a,'rows turns chain best');rows(a.rows);
  turns(a.turns);optional(a.best,turns);optional(a.chain,n=>integer(n,0,256))
 });
 optional(data.where,stage);optional(data.book,n=>integer(n,0,9));
 optional(data.favorite,n=>integer(n,-1,99));
 if(data.guest!=null){shape(data.guest,'day id');date(data.guest.day);stage(data.guest.id)}
 if(data.mix!==undefined){
  shape(data.mix,'music effects');number(data.mix.music,0,1);number(data.mix.effects,0,1)
 }
 if(data.quietPrefs!==undefined){
  shape(data.quietPrefs,'seconds','music purr sea breath easy vibrate');
  optional(data.quietPrefs.seconds,n=>integer(n,2,7))
 }
 optional(data.medals,v=>indexed(v,turns));
 optional(data.snow,v=>indexed(v,flag));
 optional(data.stars,s=>{plain(s);for(const [day,id] of Object.entries(s)){date(day);integer(id,1,100)}});
 snapshot(data.active);snapshot(data.homeRun);
 optional(data.parked,v=>indexed(v,s=>snapshot(s)));
 optional(data.trials,v=>indexed(v,(s,i)=>{check(s?.stage===i&&s.hard);snapshot(s)}));
 if(data.journeys!==undefined)indexed(data.journeys,(j,book)=>{
  shape(j,'done active side');indexed(j.done,turns);snapshot(j.active,book);
  if(j.side!=null){check(!j.side.hard);snapshot(j.side,book)}
 },0,9);
 return data
}
function encode(data,at=Date.now()){
 return JSON.stringify({game:'klubkom',format:1,at,data})
}
function decode(text,engine){
 check(typeof text==='string'&&text.length<=LIMIT);
 const copy=JSON.parse(text);
 shape(copy,'game format at data');
 check(copy.game==='klubkom'&&copy.format===1);
 integer(copy.at,0,8640000000000000);validate(copy.data,engine);return copy
}
const unavailable='Автосохранение недоступно. До закрытия игры сохрани копию в файл.';
const changed='В другой вкладке изменился прогресс. Сохрани эту партию в файл. Сравнить версии можно в разделе «Мой прогресс».';
const corrupt='Не удалось прочесть сохранение. Оно осталось на устройстве. Можно восстановить игру из файла.';
function create(storage,engine){
 const store=()=>storage||localStorage;
 const rules=()=>engine||Kittens;
 let raw,warning='',loading=false;
 let repaired=false;
 // Only the on-device record can contain a rollback slot. Public files keep
 // their original format and never include a second player's backup.
 function unpack(text){
  const value=JSON.parse(text);
  plain(value);delete value._before;
  repaired=false;
  return validate(value,rules(),()=>{repaired=true})
 }
 function read(key){
  try{raw=store().getItem(key);warning=''}
  catch{warning=unavailable;return null}
  if(raw===null)return null;
  try{return unpack(raw)}
  catch{warning=corrupt;return null}
 }
 function commit(key,value,replacing,reset=false){
  // A reloading app still gets pagehide and visibilitychange. Do not let
  // those autosaves overwrite a confirmed import or reset with the old board.
  if(loading)return true;
  if(!replacing&&(warning===corrupt||warning===changed))return false;
  try{
   const local=store(),current=local.getItem(key);
   if(raw!==undefined&&raw!==current){warning=changed;return false}
   if(raw===undefined&&current!==null){warning=changed;return false}
   // Save the exact serialised state that passed validation. An import
   // switches the live game and its rollback slot in one atomic setItem.
   const nextValue=validate(JSON.parse(JSON.stringify(value)),rules());
   if(reset)nextValue._before=null;
   else if(replacing){
    try{nextValue._before=current===null?previous(key):unpack(current)}
    catch{nextValue._before=previous(key)}
   }else if(current!==null){
    const disk=JSON.parse(current);
    if(repaired&&!previous(key)){
     // Retain the exact pre-repair snapshot until the next import. A valid
     // existing rollback slot always has priority over this extra copy.
     delete disk._before;nextValue._before=disk
    }else if('_before' in disk)nextValue._before=disk._before
   }
   const next=JSON.stringify(nextValue);
   if(local.getItem(key)!==current){warning=changed;return false}
   if(next!==current)local.setItem(key,next);
   // Legacy rollback data is superseded only after a successful switch.
   if(replacing)try{local.removeItem(key+'.before')}catch{}
   repaired=false;raw=next;warning='';loading=replacing;return true
  }catch{warning=unavailable;return false}
 }
 function reset(key,{sound,mix,quietPrefs}){
  // Explicitly keep only preferences. A save with no freeHarbour flag is
  // interpreted by the game as an older player with all harbour homes open.
  return commit(key,{album:{},freeHarbour:false,sound,mix,quietPrefs},true,true)
 }
 function previous(key){
  try{
   let saved;
   try{saved=JSON.parse(raw)}catch{}
   if(saved&&Object.hasOwn(saved,'_before')){
    return saved._before===null?null:validate(saved._before,rules())
   }
   const prior=store().getItem(key+'.before');
   if(prior&&prior!==raw)return validate(JSON.parse(prior),rules())
  }catch{}
  return null
 }
 const api={
  read,write:(key,data)=>commit(key,data,false),
  get available(){return !warning},get warning(){return warning},
  // Inspect the other tab without modifying raw, the rollback slot or
  // the optimistic-write guard. Imported data is validated before display.
  conflict(key){
   if(warning!==changed)return null;
   try{
    const latest=JSON.parse(store().getItem(key));plain(latest);delete latest._before;
    return validate(latest,rules())
   }catch{return null}
  },
  previous,decode:t=>decode(t,rules()),encode,
  download:(value,note)=>{
   try{const text=encode(value);decode(text,rules());download(makeFile(text),note)}
   catch{note('Не удалось проверить копию. Оставь вкладку открытой.')}
  },
  restore:(key,v)=>commit(key,validate(v,rules()),true),
  reset,html,mount:(paper,key,data,askReset=false)=>mount(api,paper,key,data,askReset)
 };
 return api
}
function totals(d){
 const cats=count(d.album),books=d.journeys||{};
 const initial=books[0]?0:cats;
 return [Object.values(books).reduce((n,j)=>n+count(j.done),initial),cats,count(d.medals)]
}
const summary=d=>{const [levels,cats,paws]=totals(d);return 'Пройдено '+levels+' · Дома '+cats+' · Лап '+paws};
function html(){
 return `<div class="heading"><h1 id="modalTitle">Мой прогресс</h1><div id="savePlace" class="eyebrow"></div></div>
 <div class="pocketCard"><canvas width="200" height="194" aria-hidden="true"></canvas>
 <div><b id="saveLevels"></b><span id="saveCats"></span><span id="savePaws"></span></div></div>
 <div id="saveFiles">
 <p id="saveInfo"></p>
 <section id="versions" hidden>
  <h2>Две партии</h2>
  <p><b>В этой вкладке</b><br><span id="hereSave"></span></p>
  <p><b>На устройстве</b><br><span id="otherSave"></span></p>
  <button class="flat" id="otherFile">Скачать копию с устройства</button>
  <p class="pocketHelp">Сохрани обе копии. Чтобы вернуться к партии на устройстве, открой игру заново. Другую копию можно восстановить из файла.</p>
 </section>
 <section id="saveResetPrompt" hidden>
 <h2 id="saveResetQuestion" tabindex="-1" aria-describedby="saveLoss">Сбросить весь прогресс?</h2>
 <p id="saveLoss">Придётся заново найти котят, вышить узоры, открыть сцены и собрать награды. Начатые партии и предыдущее сохранение на этом устройстве удалятся.</p>
 <p class="pocketHelp">Сначала сохрани копию. После сброса вернуть прогресс можно только из файла.</p>
 </section>
 <button class="action" id="saveCopy">Сохранить копию в файл</button>
 <button class="flat" id="saveDownload" hidden>Скачать напрямую</button>
 <div id="saveTransfers">
 <button class="action minor" id="saveChoose">Восстановить из файла</button>
 <input type="file" id="saveFile" accept=".json,application/json" hidden>
 <button class="flat" id="saveUndo" hidden>Вернуть прошлое сохранение</button>
 <p class="pocketHelp">Для переноса на iPhone сохрани копию в «Файлы». Открой игру с иконки и выбери «Восстановить из файла».</p>
 <button class="flat" id="saveReset">Сбросить весь прогресс</button>
 </div>
 <div id="saveResetActions" hidden>
 <button class="action" id="saveErase" aria-describedby="saveLoss">Да, сбросить весь прогресс</button>
 <button class="action minor" id="saveKeep">Оставить как есть</button>
 </div>
 </div>
 <div id="saveConfirm" hidden>
 <h2 id="saveQuestion" tabindex="-1">Заменить прогресс?</h2>
 <p id="savePreview"></p><p class="pocketHelp">Игра откроется заново. Вернуть предыдущую партию можно здесь же.</p>
 <button id="saveReplace" class="action">Заменить и открыть игру</button>
 <button id="saveCancel" class="action minor">Оставить как есть</button>
 </div><div id="saveMessage" role="status"></div>`
}
function makeFile(text){
 const at=new Date(),month=n=>String(n).padStart(2,'0');
 const filename='klubkom-'+at.getFullYear()+'-'+month(at.getMonth()+1)+'-'+month(at.getDate())+'-'+month(at.getHours())+month(at.getMinutes())+'.json';
 const blob=new Blob([text],{type:'application/json'});
 return {filename,blob}
}
function download({filename,blob},note){
  try{
   const a=document.createElement('a');a.hidden=true;
   const url=URL.createObjectURL(blob);a.href=url;a.download=filename;
   document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   note('Проверь папку загрузок. Файл называется '+filename)
  }catch{note('Не удалось скачать копию. Проверь разрешение на загрузку файлов.')}
}
function mount(api,paper,key,data,askReset){
 const $=id=>paper.querySelector('#'+id),note=s=>$('saveMessage').textContent=s;
 const [levels,cats,paws]=totals(data);
 $('savePlace').textContent=api.available?'Сохранено на этом устройстве':'Только до закрытия игры';
 $('saveLevels').textContent='Сюжет '+Loom.sum(data)+'/360 · Приключения '+Loom.extra(data)+'/640';
 $('saveCats').textContent='Котят дома · '+cats;
 $('savePaws').textContent='Золотых лап · '+paws;
 $('saveInfo').textContent=api.warning||'Всего пройдено уровней — '+levels+'. Игра сохраняется здесь автоматически и не отправляет прогресс на сервер. При удалении данных сайта сохранение пропадёт.';
 // The little pocket shows the player's own kitten and actual blanket.
 const id=data.album[data.favorite]?data.favorite:+Object.keys(data.album).at(-1)||0;
 const ctx=paper.querySelector('.pocketCard canvas').getContext('2d');
 ctx.scale(2,2);ctx.lineCap='round';ctx.lineJoin='round';
 Art.cat(ctx,Kittens.levels[id].cat,50,44,38,{id,face:'smile',tilt:-.09});
 Art.blanket(ctx,10,63,80,27,data.album[id]?.rows||[{k:4,span:66,x:170},{k:1,span:84,x:178,star:true}]);
 const {filename,blob}=makeFile(encode(data));
 const saveFile=()=>download({filename,blob},note);
 let file;
 try{
  if(navigator.maxTouchPoints>0&&navigator.share&&navigator.canShare&&typeof File==='function'){
   const f=new File([blob],filename,{type:blob.type});
   if(navigator.canShare({files:[f]}))file=f
  }
 }catch{}
 $('saveDownload').hidden=!file;$('saveDownload').onclick=saveFile;
 $('saveCopy').onclick=file?async()=>{
  try{await navigator.share({files:[file]});note('Копия создана. Партия продолжается с того же места.')}
  catch(e){note(e.name==='AbortError'?'Сохранение отменено.':'Выбери «Скачать напрямую».')}
 }:saveFile;
 const other=api.conflict(key);
 if(other){
  $('versions').hidden=false;
  const describe=d=>{
   const j=d.journeys?.[d.book||0],s=(d.inExtra?j?.side:null)||j?.active;
   const n=s&&Loom.number(d.book||0,s.stage);
   return summary(d)+(s&&n?' · Уровень '+n+' · Сделано ходов '+s.turn:'')
  };
  $('hereSave').textContent=describe(data);$('otherSave').textContent=describe(other);
  $('saveCopy').textContent='Скачать партию из этой вкладки';
  $('otherFile').onclick=()=>api.download(other,note)
 }
 const previous=api.previous(key);
 let pending=null;
 const confirmReset=visible=>{
  $('versions').hidden=!other||visible;
  $('saveTransfers').hidden=$('saveInfo').hidden=visible;
  $('saveResetPrompt').hidden=$('saveResetActions').hidden=!visible;
  note('');
  if(visible){
   paper.scrollTop=0;
   $('saveResetQuestion').focus({preventScroll:true})
  }else $('saveReset').focus()
 };
 $('saveReset').onclick=()=>confirmReset(true);
 $('saveKeep').onclick=()=>{
  if(askReset)paper.querySelector('[data-do="back"]').click();else confirmReset(false)
 };
 $('saveErase').onclick=e=>{
  if(e.detail>1||$('saveResetActions').hidden||$('saveFiles').hidden)return;
  if(!api.reset(key,data)){
   note(api.warning===changed?changed:'Не удалось сбросить прогресс. Проверь доступ к хранилищу на устройстве.');return
  }
  $('saveErase').disabled=true;location.reload()
 };
 if(askReset)confirmReset(true);
 const toggle=confirm=>{
  $('saveFiles').hidden=confirm;$('saveConfirm').hidden=!confirm;note('');
  if(!confirm)pending=null;
  (confirm?$('saveQuestion'):$('saveCopy')).focus()
 };
 const preview=(value,label)=>{
  pending=value;
  $('savePreview').textContent=label+' · '+summary(value);
  toggle(true)
 };
 $('saveUndo').hidden=!previous;
 $('saveUndo').onclick=()=>preview(previous,'До восстановления');
 $('saveCancel').onclick=()=>toggle(false);
 $('saveChoose').onclick=()=>{$('saveFile').value='';$('saveFile').click()};
 $('saveFile').onchange=async e=>{
  const f=e.target.files?.[0];if(!f)return;
  if(f.size>LIMIT){note('Файл слишком большой. Выбери копию, сохранённую в игре.');return}
  try{
   const {data:next,at}=api.decode(await f.text());
   if(!e.target.isConnected||$('saveTransfers').hidden)return;
   preview(next,new Date(at).toLocaleString('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))
  }catch(e){
   note(e.message?.startsWith('Невозможно продолжить')?e.message+' Текущая игра осталась на месте.':'Эта копия не подходит. Текущая игра осталась на месте.')
  }
 };
 $('saveReplace').onclick=()=>{
  if(!pending)return;
  if(!api.restore(key,pending)){
   toggle(false);note(api.warning===changed?changed:'Не удалось записать копию. Проверь свободное место и разрешение на сохранение. Текущая игра осталась на месте.');return
  }
  pending=null;location.reload()
 }
}
const local=create();
if(typeof module!=='undefined'&&module.exports)module.exports={create};
return local
})();
