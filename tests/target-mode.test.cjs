'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Kittens=require('../engine.js'),Loom=require('../loom.js');
const src=fs.readFileSync(path.join(__dirname,'..','game.js'),'utf8');
const noop=()=>{};
function setup(n=2){
 const [b,stage]=Loom.pair(n);
 const game=new Kittens.Board(stage,noop,false,b,17);
 const handlers={},fields={},el=id=>fields[id]??={};
 const field={addEventListener:(k,f)=>handlers[k]=f,setPointerCapture:noop,setAttribute:noop,
  getBoundingClientRect:()=>({left:0,top:0,width:400,height:452})};
 const ctx=vm.createContext({game,field,el,Kittens,W:Kittens.W,B:Kittens.B,clamp:Kittens.clamp,
  stage:{classList:{toggle:noop}},mode:'',drag:null,clock:1,tipKey:'',
  pause:()=>false,unlockSound:noop,fast:noop,paws:()=>0,rewound:false,respond:noop,
  effect:noop,purr:noop,scatter:noop,say:noop,Life:{trigger:noop},honey:'',
  response:null,hold:null,dirty:false,strokeGift:false,knotGift:false});
 vm.runInContext(src.slice(src.indexOf('function pos('),src.indexOf("el('next').onclick="))+
  '\nglobalThis.arm=()=>{loopFor=game.link};',ctx);
 const finger=(type,x,y=30)=>handlers['pointer'+type]({pointerId:1,button:0,isPrimary:true,
  pointerType:'touch',clientX:x+28,clientY:y+16});
 const status=()=>ctx.aimControls(game,game.ready?{...game.guide(),x:game.aim}:null);
 ctx.setAim(true);
 return {g:game,a:ctx,el,finger,status}
}
test('a release only selects, an explicit confirmation spends exactly one move',()=>{
 const {g,a,finger,status,el}=setup();
 finger('down',129);finger('up',129);
 assert.equal(g.turn,0);assert.match(status()[2],/1 ход/);assert.equal(el('aimFire').disabled,false);
 a.confirmAim();a.confirmAim();assert.equal(g.turn,1);status();assert.equal(el('aimFire').disabled,true)
});
test('cancel and changed prediction block confirmation, free mode restores the old controls',()=>{
 const {g,a,finger}=setup();
 a.cycleAim(1);const previous=g.aim;
 finger('down',40);finger('cancel',40);a.confirmAim();assert.equal(g.turn,0);assert.equal(g.aim,previous);
 a.chooseAim(114);g.queue[0]=g.queue[0]===1?0:1;
 a.confirmAim();assert.equal(g.turn,0);
 a.setAim(false);finger('down',78);finger('up',78);assert.equal(g.turn,1)
});
test('cycling target contact predictions never alters positions or spends a turn',()=>{
 for(const n of [1,31,47,55,168,360,689,997]){
  const {a,g,status}=setup(n),before=structuredClone(g.list);
  const seen=new Set();
  for(let j=0;j<8;j++){
   a.cycleAim(1);seen.add(g.aim);
   assert.match(status()[2],/1 ход/);
  }
  assert.ok(seen.size>1);assert.deepEqual(g.list,before);assert.equal(g.turn,0)
 }
});
test('the armed loop is shared by both modes and only applied once, without an extra throw',()=>{
 const {g,a,finger,status}=setup();
 assert.ok(g.action(129));for(let j=0;j<110;j++)g.tick();
 assert.ok(g.link&&a.canLoopGift());a.arm();
 finger('down',119);finger('up',119);assert.match(status()[2],/Петля.*0 ходов/);
 assert.ok(!g.flying);a.confirmAim();
 assert.equal(g.turn,1);assert.ok(g.flying.extra);assert.equal(a.knotGift,true);
 assert.equal(setup(13).g.level.moon,true)
});
test('one-touch petting and the field gesture share one move allowance',()=>{
 const {g,a}=setup(1);
 a.petGift(g.list[0]);assert.equal(g.gift,0);
 assert.ok(g.action(21));for(let j=0;j<160;j++)g.tick();
 assert.ok(a.canPetGift());a.petGift(g.list[0]);assert.equal(g.gift,1);
 assert.equal(a.canPetGift(),false);a.petGift(g.list[0]);assert.equal(g.gift,1);
});
