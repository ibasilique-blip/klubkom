'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const Kittens=require('../engine.js'),Loom=require('../loom.js'),Route=require('../route.js');
const {create}=require('../pocket.js');
const noop=()=>{};
function run(initial,override){
 const elements={},stub=new Proxy({},{get:()=>noop});
 const element=()=>({listeners:{},addEventListener(k,f){this.listeners[k]=f},focus:noop,dataset:{},classList:stub,style:stub,
  parentNode:stub,setAttribute:noop,getContext:()=>stub});
 let raw=initial?JSON.stringify(initial):null;
 const storage=override||{getItem:()=>raw,setItem:(key,value)=>{raw=value}};
 const doc={listeners:{},body:element(),getElementById:id=>elements[id]??=element(),createElement:element,addEventListener(k,f){this.listeners[k]=f}};
 const sandbox=vm.createContext({Kittens,Loom:{...Loom,cloth:noop},Route,document:doc,window:stub,matchMedia:()=>({matches:true}),
  Art:{coats:Array(8).fill([]),cat:noop},Town:stub,clearTimeout,setTimeout,performance,Sound:stub,Life:stub,Lights:stub,Fabric:stub,Harbour:stub,
  Pocket:create(storage,Kittens),Encore:{html:o=>o.title+' '+o.body+' '+o.stats+' '+o.actions,mount:noop,stop:noop}});
 for(const file of ['ui','streets','tales','cinema','adventures','guide']){
  vm.runInContext(read(file+'.js'),sandbox,{filename:file+'.js'})
 }
 // Leave out drawing and browser startup. Exercise the same save, routing and reward handlers as the app.
 const body=read('game.js').split("Harbour.init(el('sky'));")[0];
 vm.runInContext(body+`
 render=mat=()=>{};
 globalThis.app={get dirty(){return dirty},get g(){return game},get html(){return paper.innerHTML},get screen(){return mode},
  get level(){return stageNo(game)},data,playNumber,canPlay,hardStart,leaveHard,save,shelf,extra,city,menu,result,goalList,back,
  end(state='win'){game.turn=Math.max(1,game.turn);game.end=state;evt('end',state);result()}
 };
 resetScene();
 })();`,sandbox,{filename:'game.js'});
 const press=action=>{
  const tag=elements.paper.innerHTML.match(new RegExp('<button[^>]*data-do="'+action+'"[^>]*>'))?.[0];
  assert.ok(tag&&!tag.includes('disabled'),action+' unavailable in '+sandbox.app.screen);
  elements.paper.listeners.click({target:{closest:()=>({dataset:{do:action}})}})
 };
 return {doc,pocket:sandbox.Pocket,elements,readSave:()=>JSON.parse(raw),app:sandbox.app,press}
}
function legacy(k,n){
 const d={album:{},book:0,started:true,journeys:{0:{done:{}}}};
 for(let j=0;j<k;j++)d.journeys[0].done[j]=4;
 Route.meet.forEach((m,i)=>{if(Route.source(m)<=k)d.album[i]={turns:4,chain:1,rows:[]}});
 const g=new Kittens.Board(n-1,noop,false,0,12);
 g.action(g.suggest());g.tick();
 d.journeys[0].active={...g.save(),order:g.queue};
 return d
}
test('Loss and retry on a paused legacy level ahead of the new frontier',()=>{
 const {app:a}=run(legacy(36,37));
 assert.equal(a.level,27);assert.equal(Loom.frontier(a.data),26);
 a.end('full');assert.ok(a.canPlay(27));a.playNumber(27,true);
 assert.equal(a.level,27);assert.equal(a.g.turn,0);assert.ok(!a.g.end);
 a.end();a.playNumber(26);assert.equal(a.level,26);
});
test('Side completion and reload preserve a paused story replay, including the queue',()=>{
 const d=legacy(14,3),initial=d.journeys[0].active;
 const {app:a,readSave}=run(d);
 assert.equal(a.level,3);a.playNumber(361);assert.equal(a.level,361);
 a.end();const {app:b}=run(readSave());
 assert.equal(b.level,3);assert.equal(b.g.turn,1);assert.deepEqual(b.g.queue,initial.order);
 assert.ok(Loom.has(b.data,361));
});
test('The first shelf after migration shows the split of all prior wins',()=>{
 const {app:a}=run(legacy(100,3));
 a.shelf();assert.match(a.html,/В сюжете — 48, в приключениях — 52/);
});
test('Cancelling a level change keeps the trial active, including after reload',()=>{
 const {app:a,readSave,press}=run();
 a.end();a.playNumber(2);assert.ok(a.g.action(a.g.suggest()));a.g.tick();
 a.hardStart(0);assert.ok(a.g.action(a.g.suggest()));a.g.tick();a.save();
 const before=readSave();
 a.city();press('shelf');press('volume0');press('hop1');
 assert.equal(a.screen,'replaceRun');press('back');
 assert.ok(a.g.hard);assert.deepEqual(readSave(),before);
 const b=run(readSave()).app;
 assert.ok(b.g.hard);assert.equal(b.g.turn,1);assert.equal(b.g.stage,0);
 assert.deepEqual(b.g.queue,before.active.order);
 press('hop1');press('switchRun');
 assert.equal(a.level,1);assert.equal(a.g.hard,false);assert.equal(a.g.turn,0);
 assert.deepEqual(readSave().trials[0],before.active);
 assert.equal(readSave().journeys[0].active.stage,0);
});
for(const target of [2,361])for(const state of ['win','full']){
 test('City action after trial '+state+' resumes the displayed board '+target,()=>{
  const {app:a,press}=run();
  a.end();a.playNumber(target);assert.ok(a.g.action(a.g.suggest()));a.g.tick();
  const queue=[...a.g.queue];
  a.hardStart(0);a.end(state);press('city');
  const button=a.html.match(/<button id="mapGo"[^>]*>.*?<\/button>/)[0];
  assert.match(button,/<strong>Продолжить<\/strong>/);
  assert.ok(button.includes(target===2?'2 · Персик':'Плюша · 1/3'));
  press('continue');assert.equal(a.level,target);assert.equal(a.g.hard,false);
  assert.equal(a.g.turn,1);assert.deepEqual(a.g.queue,queue);
 })
}
test('A migrated workshop attempt keeps its series accessible before the first win',()=>{
 const {app:a,readSave}=run(legacy(30,31));
 assert.equal(a.level,662);a.playNumber(Loom.frontier(a.data));
 const {app:b,press}=run(readSave());
 b.extra(0);press('extra661');press('hop662');
 assert.equal(b.g.turn,1);assert.equal(b.level,662);
 b.end();assert.equal(b.canPlay(661),false);assert.equal(b.canPlay(663),false)
});
for(const turn of [0,1])test('The migrated workshop attempt is reachable from both links after '+turn+' drops',()=>{
 const d=legacy(32,33),g=new Kittens.Board(32,noop,false,0,12);
 [g.queue[0],g.queue[1]]=[g.queue[1],g.queue[0]];
 if(turn){assert.ok(g.action(g.suggest()));g.tick()}
 d.journeys[0].active={...g.save(),order:g.queue,queueSwap:0};
 const {app:a,readSave}=run(d);
 assert.equal(a.level,669);a.playNumber(24);
 for(const viaSeries of [false,true]){
  const {app:b,press}=run(readSave());
  b.extra(0);
  if(viaSeries){
   press('extra661');
   for(const other of [668,670])assert.ok(b.html.includes('data-do="hop'+other+'" disabled'));
  }
  press('hop669');assert.equal(b.level,669);assert.equal(b.g.turn,turn);
  assert.deepEqual(b.g.queue,g.queue);assert.equal(b.canPlay(670),false)
 }
});
test('Full campaign, reward screens, optional adventures, hard trial and reload',()=>{
 const {app:a,readSave}=run();
 assert.equal(a.data.guided,0);assert.ok(!a.canPlay(2)&&!a.canPlay(361));
 for(let n=1;n<=1000;n++){
  assert.ok(a.canPlay(n),'unlocked '+n);a.playNumber(n);
  assert.equal(a.level,n);a.end();
  assert.doesNotMatch(a.html,/undefined|NaN/,'result '+n);
  if(n===7)assert.match(a.html,/Узор готов/);
  if(n===48)assert.equal(Object.keys(a.data.album).length,19);
  if(n===360)assert.match(a.html,/Все сто дома/);
  if(n===1000)assert.match(a.html,/Все приключения/);
 }
 a.shelf();assert.match(a.html,/360 из 360/);a.extra(0);assert.match(a.html,/640/);
 a.hardStart(99);assert.ok(a.g.hard);a.end();assert.equal(a.data.medals[99],1);a.leaveHard();
 const {app:b}=run(readSave());
 assert.equal(Loom.sum(b.data),360);assert.equal(Loom.extra(b.data),640);
 assert.equal(Object.keys(b.data.album).length,100);assert.ok(b.data.medals[99]);
});

test('Failed win stays dirty, offers a file on the result screen and retries the same reward once',()=>{
 let full=true,raw=null;
 const disk={getItem:()=>raw,setItem:(_,v)=>{if(full)throw Error('Quota');raw=v}};
 const {app,elements}=run(null,disk);
 app.end();assert.equal(app.dirty,true);assert.equal(raw,null);
 assert.equal(elements.saveAlert.hidden,false);
 assert.equal(typeof elements.saveExport.onclick,'function');
 full=false;elements.saveRetry.onclick();
 assert.equal(app.dirty,false);assert.equal(elements.saveAlert.hidden,true);
 assert.equal(Loom.sum(JSON.parse(raw)),1);
 assert.equal(Object.keys(JSON.parse(raw).album).length,1);
});
test('A stale tab cannot overwrite the other tab, even after retrying',()=>{
 let raw=null;
 const disk={getItem:()=>raw,setItem:(_,v)=>{raw=v}};
 const a=run(null,disk),b=run(null,disk);
 a.app.end();const other=raw;
 b.app.end();b.app.playNumber(2);b.app.end();
 assert.equal(Loom.sum(b.app.data),2);assert.equal(b.elements.saveAlert.hidden,false);
 assert.match(b.elements.saveReason.textContent,/вкладке/);
 b.elements.saveRetry.onclick();assert.equal(b.app.dirty,true);
 assert.equal(other,raw);assert.equal(Loom.sum(JSON.parse(raw)),1);
});
test('Save alert keeps keyboard input out of the game and always honours export',()=>{
 let quota=true,writes=0,value;
 const disk={getItem:()=>null,setItem:()=>{writes++;if(quota)throw Error('full')}};
 const {elements,app,pocket,doc}=run(null,disk);
 app.save();const turn=app.g.turn;
 doc.listeners.keydown({key:'Enter',target:{tagName:'SUMMARY',closest:()=>elements.saveAlert},preventDefault:noop});
 assert.equal(app.g.turn,turn);
 pocket.download=d=>{value=JSON.stringify(d)};
 quota=false;elements.saveExport.onclick();
 assert.equal(writes,1);assert.ok(value);assert.equal(app.dirty,true)
});

test('Pause keeps all live goals, separates restart and offers no destructive shortcut',()=>{
 const {app:a,press}=run();
 a.menu();assert.match(a.html,/Начать уровень заново/);assert.doesNotMatch(a.html,/resetProgress/);
 assert.match(a.html,/Мой прогресс/);assert.match(a.html,/pauseLogo/);
 press('close');
 for(let n=1;n<52;n++){a.playNumber(n);a.end()}
 a.playNumber(52);a.menu();
 for(let name of ['Ряды','Звёзды','Фонари'])assert.ok(a.html.includes(name),name);
 assert.match(a.html,/Пауза/);
 a.g.stars=a.g.level.stars.length;a.g.lit=1;
 a.g.rows=Array.from({length:5},()=>({k:1,x:70,span:60}));
 a.end('moves');assert.match(a.html,/тёмный фонарь/);
 assert.doesNotMatch(a.html,/Поймай звезду/);
});
test('Name the immediate destination separately from an upcoming first meeting',()=>{
 const {app:a}=run();
 for(let n=1;n<=6;n++){
  a.playNumber(n);a.end();
  if(n===1){assert.match(a.html,/Дальше · Персик · 2/);assert.doesNotMatch(a.html,/За золотую лапу/)}
 }
 assert.match(a.html,/Снова · Плюша · 7/);assert.match(a.html,/Снежок ждёт на уровне 8/);
});
test('A replay compares both blankets, writes only on confirmation and can revert',()=>{
 const {app:a,press,readSave}=run();
 a.g.rows=[{k:2,x:33,span:44}];a.end();
 a.playNumber(1,true);a.g.rows=[{k:4,x:65,span:76}];a.end();
 press('patterns');assert.match(a.html,/homePattern/);assert.match(a.html,/roundPattern/);
 press('back');assert.equal(readSave().album[0].rows[0].k,2);
 press('patterns');press('keep');assert.equal(readSave().album[0].rows[0].k,4);
 assert.match(a.html,/Вернуть прежний/);
 press('patterns');press('keep');assert.equal(readSave().album[0].rows[0].k,2);
 assert.equal(a.g.rows[0].k,4);
});
test('Frontier unlocks lead to their actual section and the last scene groups all cards',()=>{
 const {app:a,press}=run();
 for(let n=1;n<=360;n++){
  a.playNumber(n);a.end();
  const action=({48:'extra661',144:'seasons',246:'extra901'})[n];
  if(action){assert.ok(a.html.includes('data-do="'+action+'"'));press(action);assert.equal(a.screen,'adventures');a.back()}
 }
 assert.match(a.html,/Все сто дома/);press('souvenirs');
 for(const s of ['post','cloth','grand'])assert.ok(a.html.includes('data-do="'+s+'"'));
 press('back');assert.match(a.html,/Все сто дома/);
});
