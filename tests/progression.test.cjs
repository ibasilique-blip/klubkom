'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const Kittens=require('../engine.js'),Loom=require('../loom.js'),R=require('../route.js');
const {create}=require('../pocket.js');
const item=()=>({turns:5,chain:2,rows:[{k:2,x:172,span:96}]});
function legacy(k){
 const d={album:{},medals:{},book:Math.min(9,Math.floor(k/100)),journeys:{},started:true};
 for(let n=1;n<=k;n++)(d.journeys[Math.floor((n-1)/100)]??={done:{}}).done[(n-1)%100]=5;
 R.meet.forEach((n,i)=>{if(R.source(n)<=k)d.album[i]=item()});
 return d
}
test('All old linear saves preserve every victory, resident and earned film',()=>{
 for(let k=0;k<=1000;k++){
  const d=legacy(k),bytes=JSON.stringify(d.album);
  Loom.migrate(d);
  assert.equal(Loom.sum(d)+Loom.extra(d),k);
  assert.equal(JSON.stringify(d.album),bytes);
  for(const [i,n] of R.meet.entries())assert.equal(Loom.has(d,n),!!d.album[i]);
  for(const n of Loom.ends)assert.equal(Loom.has(d,n),R.source(n)<=k);
  const f=Loom.frontier(d);
  assert.ok(k===1000||!Loom.has(d,f));
 }
 assert.equal(Loom.sum(legacy(100)),48);
 assert.equal(Loom.extra(legacy(100)),52);
});
test('No future helper, first completed motif at 7, each story stitch exactly once',()=>{
 const d=legacy(0),slots=Loom.plots.flat().sort((a,b)=>a-b);
 assert.deepEqual(slots,Array.from({length:360},(_,i)=>i+1));
 assert.equal(Loom.houseEnds.flat().length,55);
 assert.equal(Math.min(...Loom.plots.map(p=>p.at(-1))),7);
 for(let n=1;n<=360;n++){
  assert.equal(Loom.frontier(d),n);
  const [b,s]=Loom.pair(n),i=Loom.helpers[n];
  assert.equal(Loom.number(b,s),n);
  assert.ok(R.meet[i]<=n);
  if(R.meet.includes(n))assert.equal(R.meet[i],n);
  (d.journeys[b]??={done:{}}).done[s]=1;
  assert.equal(Loom.sum(d),n);
  assert.equal(Loom.extra(d),0)
 }
 assert.equal(Loom.plots.filter((p,i)=>Loom.tally(d,i)===p.length).length,100);
 assert.equal(Loom.focus(d),11)
});
test('All saved boards and nested rewinds round trip across three editions',()=>{
 const api=create(null,Kittens);
 for(const v of [11,12,17])for(let b=0;b<10;b++)for(let i=0;i<100;i++){
  const g=new Kittens.Board(i,()=>{},false,b,v);
  const rewind=structuredClone(g.save());
  g.action(g.suggest());g.tick();
  const active={...g.save(),order:g.queue,rewind};
  const d={book:b,album:{},journeys:{[b]:{done:{},active}}};
  const next=Loom.migrate(api.decode(api.encode(d)).data);
  const after=api.decode(api.encode(next)).data;
  const run=after.journeys[b],slot=Loom.number(b,i)>360?'side':'active';
  assert.ok(run[slot]);
  const loaded=Kittens.Board.load(run[slot],()=>{});
  assert.equal(loaded.layout,g.layout);assert.equal(loaded.left,g.left);
  assert.deepEqual(loaded.queue,g.queue);assert.equal(loaded.turn,1);
  assert.equal(Kittens.Board.load(run[slot].rewind,()=>{}).turn,0)
 }
});
test('All changed files are versioned together, and the story and epilogue end at 360',()=>{
 const html=read('index.html'),sw=read('sw.js');
 for(const [_,name] of html.matchAll(/(?:src|href)="([a-z-]+\.(?:css|js)\?v=\d+)"/g))assert.ok(sw.includes('"'+name+'"'),name);
 const levels=vm.runInNewContext(read('cinema.js')+'\nCinema.levels',{Loom,Art:{},FilmIndex:{},document:{addEventListener(){}},window:{addEventListener(){}}});
 assert.deepEqual([...levels],[0,13,30,48,80,112,144,178,212,246,284,322,360,360])
});
test('Swap and moon lessons require the actual action, even on a win',()=>{
 const control={hidden:false,disabled:false,classList:{add(){},remove(){}}};
 const guide=vm.runInNewContext(read('guide.js')+'\nGuide',{Kittens,Art:{},document:{getElementById:()=>control}});
 const d={guided:0},swap=new Kittens.Board(1),moon=new Kittens.Board(12);
 const begin=g=>guide.begin(g,d,false,()=>{});
 begin(swap);guide.event(swap,'drop',{});guide.event(swap,'end','win');assert.equal(d.guided,0);
 begin(swap);guide.event(swap,'swap');guide.event(swap,'drop',{});assert.equal(d.guided,2);
 begin(moon);guide.event(moon,'merge',{k:3});guide.event(moon,'end','win');assert.equal(d.guided,2);
 begin(moon);guide.event(moon,'merge',{k:7});assert.equal(d.guided,34);
});
