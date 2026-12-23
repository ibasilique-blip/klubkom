'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const Kittens=require('../engine.js'),Loom=require('../loom.js'),Route=require('../route.js');
const {create}=require('../pocket.js');
const noop=()=>{};
function run(initial){
 const elements={},stub=new Proxy({},{get:()=>noop});
 const element=()=>({addEventListener:noop,focus:noop,dataset:{},classList:stub,style:stub,
  parentNode:stub,setAttribute:noop,getContext:()=>stub});
 let raw=initial?JSON.stringify(initial):null;
 const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}};
 const doc={body:element(),getElementById:id=>elements[id]??=element(),createElement:element,addEventListener:noop};
 const sandbox=vm.createContext({Kittens,Loom:{...Loom,cloth:noop},Route,document:doc,window:stub,matchMedia:()=>({matches:true}),
  Art:{coats:Array(8).fill([])},clearTimeout,setTimeout,performance,Sound:stub,Life:stub,Lights:stub,Fabric:stub,Harbour:stub,
  Pocket:create(storage,Kittens),Encore:{html:o=>o.title+' '+o.body+' '+o.stats+' '+o.actions,mount:noop,stop:noop}});
 for(const file of ['ui','streets','tales','cinema','adventures','guide']){
  vm.runInContext(read(file+'.js'),sandbox,{filename:file+'.js'})
 }
 // Leave out drawing and browser startup. Exercise the same save, routing and reward handlers as the app.
 const body=read('game.js').split("Harbour.init(el('sky'));")[0];
 vm.runInContext(body+`
 render=mat=()=>{};
 globalThis.app={get g(){return game},get html(){return paper.innerHTML},get screen(){return mode},
  get level(){return stageNo(game)},data,playNumber,canPlay,hardStart,leaveHard,save,shelf,extra,
  end(state='win'){game.turn=Math.max(1,game.turn);game.end=state;evt('end',state);result()}
 };
 resetScene();
 })();`,sandbox,{filename:'game.js'});
 return {...{readSave:()=>JSON.parse(raw)},app:sandbox.app}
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
