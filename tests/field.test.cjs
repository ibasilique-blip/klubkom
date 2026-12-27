'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Kittens=require('../engine.js'),Loom=require('../loom.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noop=()=>{};
function make(n){
 const [book,i]=Loom.pair(n);
 return new Kittens.Board(i,noop,false,book,17)
}
// Exercise the registered pointer handlers. There is no DOM, network or
// storage here. An ordinary release still goes through Board.action.
function setup(){
 const g=make(1);
 g.action(21);
 for(let i=0;i<160;i++)g.tick();
 const handlers={},replies=[],field={
  addEventListener:(k,f)=>handlers[k]=f,setPointerCapture:noop,
  getBoundingClientRect:()=>({left:0,top:0,width:400,height:452})
 };
 const ctx=vm.createContext({game:g,field,W:Kittens.W,B:Kittens.B,drag:null,clock:1,
  pause:()=>false,unlockSound:noop,fast:noop,paws:()=>0,rewound:false,
  effect:noop,purr:noop,scatter:noop,say:noop,Life:{trigger:noop},honey:'',
  respond:(...s)=>replies.push(s),response:null,hold:null,dirty:false,strokeGift:false
 });
 const src=read('game.js');
 vm.runInContext(src.slice(src.indexOf('function pos('),src.indexOf("el('next').onclick=")),ctx);
 const finger=(type,x,y)=>handlers['pointer'+type]({pointerId:42,button:0,isPrimary:true,
  pointerType:'touch',clientX:x+28,clientY:y+16});
 const {x,y}=g.list[1];
 return {g,replies,finger,x,y}
}
for(const bends of [1,2,3,4])test('Release after '+bends+' stroke movements on a settled kitten',()=>{
 const {g,replies,finger,x,y}=setup(),aim=g.aim;
 finger('down',x,y);
 for(let i=0;i<bends;i++)finger('move',x+(i%2?-22:22),y);
 if(bends===2)finger('move',x,y-150);
 finger('up',x,y);
 assert.equal(g.turn,bends===1?2:1);
 assert.equal(g.left,bends===1?9:bends===2?10:11);
 assert.equal(g.gift,bends>=3?1:0);
 if(bends>1){
  assert.match(replies[0][0],/Мур/);assert.equal(g.aim,aim);
  finger('down',120,40);finger('up',120,40);assert.equal(g.turn,2)
 }
});
test('Cancelled pet does not release or arm a delayed throw',()=>{
 const {g,finger,x,y}=setup();
 finger('down',x,y);finger('move',x+22,y);finger('move',x-22,y);
 finger('cancel',x,y);finger('up',x,y);assert.equal(g.turn,1);assert.equal(g.left,10)
});
test('A link without a swap prompts a jump and leaves the swap lesson open',()=>{
 const c={classList:{add:noop,remove:noop},setAttribute:noop,focus:noop,parentNode:{appendChild:noop}};
 const document={getElementById:()=>c,createElement:()=>({...c})};
 const Guide=vm.runInNewContext(read('guide.js')+'\nGuide',{Kittens,Art:{},document});
 const data={guided:0},g=make(2);
 g.emit=(type,a)=>Guide.event(g,type,a);Guide.begin(g,data,false,noop);
 g.action(129);
 for(let i=0;i<110;i++)g.tick();
 assert.ok(g.link);assert.equal(Guide.caption(g,g.guide(),false)[0],'Нить готова');
 assert.equal(data.guided,0);assert.ok(g.action(125));
 for(let i=0;i<190;i++)g.tick();
 assert.equal(data.guided,0)
});
test('The last roll on stage 55 can make a jump with zero moves, including after reload',()=>{
 const g=make(55);
 const seq=[[0,95],[35,47],[72,131],[163,213],[254,173],[289,173],[324,254],[359,318],[394,318],[429,179],[464,142],[555,315],[590,265],[625,200],[660,124],[695,143]];
 for(let t=0;t<837;t++){
  if(seq[0]?.[0]===t)assert.ok(g.action(seq.shift()[1]));
  g.tick()
 }
 assert.equal(g.end,'');assert.equal(g.left,0);assert.equal(g.ready,false);
 assert.equal(g.rows.length,3);
 const restored=Kittens.Board.load(structuredClone(g.save()),noop);
 for(const game of [g,restored]){
  for(let t=837;t<1000;t++)game.tick();
  assert.equal(game.end,'');assert.ok(game.link);assert.equal(game.ready,true);
  assert.ok(game.action(172));assert.equal(game.left,0);
  for(let t=0;t<65;t++)game.tick();
  assert.ok(game.rows.length>3)
 }
});
test('A settled last throw still ends; light jitter cannot postpone it indefinitely',()=>{
 const g=make(1);g.turn=g.level.moves;
 for(let i=0;i<400;i++)g.tick();
 assert.equal(g.end,'moves')
});
