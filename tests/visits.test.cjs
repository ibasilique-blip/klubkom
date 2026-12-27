'use strict';
// Use the browser handlers and a memory-only profile. Screens render into a
// minimal DOM while the drawing code is exercised separately on a canvas.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const Kittens=require('../engine.js'),Loom=require('../loom.js'),Route=require('../route.js'),Soul=require('../soul.js');
const noop=()=>{};
function run(){
 const stub=new Proxy({},{get:()=>noop}),nodes=new Map();
 const element=()=>({focus:noop,addEventListener:noop,dataset:{},classList:stub,style:stub,
   parentNode:{},setAttribute:noop,getContext:()=>stub,querySelectorAll:()=>[]});
 function el(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)}
 const doc={body:element(),getElementById:el,createElement:element,addEventListener:noop};
 let visit=null,saved;
 const sandbox=vm.createContext({Kittens,Loom,Route,Soul,document:doc,window:stub,matchMedia:()=>({matches:true}),
  Art:{coats:Array(8).fill([]),box:noop,cat:noop,star:noop},clearTimeout,setTimeout,performance,Sound:stub,Life:stub,Lights:stub,Fabric:stub,Harbour:stub,
  Quiet:{stop:noop,portrait:noop,mount:(host,opt)=>{visit=opt}},
  Pocket:{available:true,read:()=>null,write:(key,d)=>{saved=JSON.parse(JSON.stringify(d));return true}}});
 for(const f of ['ui','streets','tales','film-index','cinema','adventures','guide'])
  vm.runInContext(read(f+'.js'),sandbox,{filename:f+'.js'});
 const body=read('game.js').split("Harbour.init(el('sky'));")[0];
 vm.runInContext(body+`
 render=mat=()=>{};
 resetScene();
 globalThis.app={data,quiet,viewCat,chooser,story,chooseFavorite,awardHard,get html(){return paper.innerHTML}};
 })();`,sandbox,{filename:'game.js'});
 const {app}=sandbox;
 for(let i=0;i<100;i++)app.data.album[i]={turns:4,chain:1,rows:[]};
 app.data.favorite=99;
 return {app,el,visit:()=>visit,saved:()=>saved}
}
test('opening a visit or changing guests never silently passes the scarf',()=>{
 const {app:a,visit,saved}=run();
 a.data.snow={0:true,1:true,2:true};
 a.quiet(0,'albumItem',true);
 assert.equal(visit().chosen,false);assert.equal(visit().wearer,'Клубочек');
 assert.equal(a.data.favorite,99);assert.equal(saved(),undefined);
 a.quiet(1,'city',true);assert.equal(a.data.favorite,99);
 visit().onFavorite();assert.equal(a.data.favorite,1);assert.equal(saved().favorite,1);
 a.quiet(1,'city');assert.ok(visit().special&&visit().chosen);
 assert.equal(a.chooseFavorite(100),false);assert.equal(a.data.favorite,1);
});
test('unlocking the scarf respects a previously selected favourite',()=>{
 const {app:a}=run();
 a.data.snow={0:true,1:true};a.awardHard(3,'2026-12-27');
 assert.equal(a.data.favorite,99);assert.equal(a.data.snow[3],true)
});
test('full picker pins one favourite, preserves all residents, and matches Cyrillic е/ё',()=>{
 const {app:a,el}=run();a.chooser('pet');
 assert.match(a.html,/data-do="pick99" class="pickPinned"/);
 assert.equal((a.html.match(/data-do="pick\d+"/g)||[]).length,100);
 const search=el('pickFilter');search.value='  НАПЕРСТОК  ';search.oninput();
 assert.equal(el('pick99').parentNode.hidden,true);
 const shown=Kittens.levels.filter((_,i)=>!el('pick'+i).parentNode.hidden);
 assert.deepEqual(shown.map(x=>x.name),['Напёрсток']);
 search.value='';search.oninput();assert.equal(el('pick99').parentNode.hidden,false)
});
test('profiles keep the original bio, quilt, trial and personal story actions for all 100 friends',()=>{
 const {app:a}=run();
 for(let i=0;i<100;i++){
  a.viewCat(i,'house');assert.ok(!a.html.includes('undefined'));
  for(const action of ['post','hard','quiet','extra'+(361+3*i)])assert.ok(a.html.includes('data-do="'+action+'"'));
  assert.match(a.html,/Как мы встретились/);
 }
 assert.equal(a.data.favorite,99)
});
test('only available films load local covers, all twelve chapters also have a read control',()=>{
 const {app:a}=run();a.story('house');
 assert.equal((a.html.match(/<img /g)||[]).length,1);
 assert.ok(!a.html.includes('data-do="text1"'));
 a.data.cinema=16383;a.story('house');
 assert.equal((a.html.match(/<img /g)||[]).length,14);
 assert.equal((a.html.match(/>Читать<\/button>/g)||[]).length,12);
 for(let id=0;id<14;id++)assert.ok(a.html.includes('films/'+String(id).padStart(2,'0')+'.webp?v='))
});
