'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Kittens=require('../engine.js'),Loom=require('../loom.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noop=()=>{};
function play(n,moves){
 const [book,stage]=Loom.pair(n),g=new Kittens.Board(stage,noop,false,book,17);
 for(const [x,steps] of moves){
  assert.ok(g.action(x));
  for(let i=0;i<steps;i++)g.tick()
 }
 assert.ok(g.link);
 return g
}
// Capture both Canvas paths so the reference does not reuse the game's hit test.
function canvas(g,reduced){
 const curves=[];
 let from;
 const c=new Proxy({
  moveTo(x,y){from=[x,y]},
  quadraticCurveTo(...args){curves.push([...from,...args])}
 },{get:(o,k)=>o[k]??noop});
 const stub=new Proxy({},{get:()=>noop});
 const ctx=vm.createContext({game:g,c,reduced,...Kittens,railView:{...g.sheet},drag:null,
  clock:0,fastUntil:0,cacheTime:0,preview:null,litPreview:0,aimTime:0,blinkTo:0,
  Life:{update:noop,pose:()=>({}),draw:noop},Guide:stub,Fabric:stub,Lights:stub,
  hud:noop,response:null,missAt:-10,swapAt:-10,drawTrail:noop,circ:noop,cat:noop,heart:noop,box:noop,fx:[],pop:[]});
 const src=read('game.js');
 vm.runInContext(src.slice(src.indexOf('function aimRail('),src.indexOf('function fast(')),ctx);
 return dt=>{
  curves.length=0;ctx.clock+=dt;ctx.render(dt);
  assert.equal(curves.length,2);
  return {curves:curves.slice(),preview:ctx.litPreview}
 }
}
function touches([ax,ay,bx,by,cx,cy],[x,y]){
 for(let i=0;i<=1000;i++){
  const t=i/1000,s=1-t;
  if(Math.hypot(s*s*ax+2*s*t*bx+t*t*cx-x,s*s*ay+2*s*t*by+t*t*cy-y)<=Kittens.LAMP_RADIUS)return true
 }
 return false
}
for(const [n,moves,aim,raw,expected] of [
 [47,[[318,90],[125,180]],273,2,0],
 [168,[[259,180],[109,180]],294,3,3]
])for(const reduced of [true,false])test('Thread, preview and awarded lights agree on level '+n+', reduced motion '+reduced,()=>{
 const g=play(n,moves),paint=canvas(g,reduced);
 const original=structuredClone(g.list);
 let last;
 for(const x of [105,aim,172,aim,105,aim]){
  g.aimAt(x);
  for(const dt of [1/120,1/60,.12,.12]){
   last=paint(dt);
   const visible=g.level.lamps.reduce((bits,lamp,i)=>last.curves.some(c=>touches(c,lamp))?bits|(1<<i):bits,0);
   assert.equal(g.lampTouches(),visible,'drawn thread at x='+x);
   assert.equal(last.preview,g.lampHits());
  }
 }
 assert.deepEqual(g.list,original);
 assert.equal(g.lampTouches(),raw);assert.equal(last.preview,expected);
 assert.ok(g.action(aim));assert.equal(g.flying.mask,expected);
 assert.deepEqual(paint(0).curves,last.curves,'thread jumped on release');
 for(let i=0;i<50;i++)g.tick();
 assert.equal(g.lit,expected)
});

test('Level 4 lesson describes first contact and can be skipped',()=>{
 let skip;
 const button={classList:{add:noop,remove:noop},setAttribute:noop,focus:noop,parentNode:{appendChild:b=>skip=b}};
 const document={getElementById:()=>button,createElement:()=>({...button})};
 const guide=vm.runInNewContext(read('guide.js')+'\nGuide',{Kittens,Art:{},document});
 const d={guided:7},g=new Kittens.Board(3,(k,a)=>guide.event(g,k,a),false,0,17);
 guide.begin(g,d,false,noop);
 g.action(g.suggest());for(let i=0;i<200;i++)g.tick();
 g.aimAt(138);const p=g.guide();
 assert.ok(p.hit.pin);assert.equal(p.path.length,2);
 assert.match(guide.caption(g,p,true)[1],/Пунктир покажет место удара/);
 assert.equal(skip.hidden,false);skip.onclick();
 assert.equal(skip.hidden,true);assert.equal(d.guided,15);
 assert.equal(g.ready,true)
});
