'use strict';
const assert=require('node:assert/strict');
const R=require('../route.js'), {Board,levelFor,W}=require('../engine.js');

// Keep this fixture independent of the new content and of the save loader.
const legacyMeet=[
  1,2,3,4,5,8,13,18,22,28,35,40,47,55,63,72,82,91,100,109,
  121,131,144,158,167,179,192,200,211,221,235,244,257,267,279,288,300,310,321,334,
  343,355,365,378,386,400,413,424,436,444,457,467,478,490,500,510,522,533,542,555,
  567,577,586,600,608,621,630,642,653,663,674,686,700,712,721,735,744,756,769,779,
  787,800,809,820,833,843,855,864,878,888,900,910,922,931,942,955,963,973,987,1000
];
const lessons=[1,2,3,4,7,13,14,20,23,36,37,50,74,101,201,301,401,501,601,701,801];
const positions=[1,2,3,4,7,13,14,16,19,25,27,31,39,49,81,113,145,179,213,247,285];
const pair=id=>[(id-1)%100,Math.floor((id-1)/100)];
assert.deepEqual(R.meet.map(R.source),legacyMeet);
assert.deepEqual(lessons.map(R.number),positions);
assert.equal(R.meet.length,100);
for(let i=0;i<100;i++){
  const gap=R.meet[i]-(R.meet[i-1]||0);
  assert.ok(i<5?gap===1:gap>=2&&gap<=5);
  const before=levelFor(i,true,0,12);
  assert.deepEqual(levelFor(i,true,0,17),before,'Hard trial changed '+i);
}
const limits=[7,13,19,28,37,46,55,64,73,82,91,100];
assert.deepEqual(limits.map(i=>R.meet[i-1]),[13,30,48,80,112,144,178,212,246,284,322,360]);
assert.deepEqual([54,82,91,99,100].map(i=>R.meet[i-1]),[173,284,322,355,360]);
const map=Array.from({length:1000},(_,i)=>R.source(i+1));
assert.equal(new Set(map).size,1000);
assert.deepEqual(map.slice(0,13),Array.from({length:13},(_,i)=>i+1));
const inversions=map.slice(0,360).flatMap((id,i)=>id<map[i-1]?[i+1]:[]);
assert.deepEqual(inversions,[27]);
const changes=[0,0,0,0];
for(const [index,id] of map.entries()){
  const n=index+1,[stage,book]=pair(id);
  assert.ok(Number.isInteger(id)&&id>=1&&id<=1000);
  assert.equal(R.number(id),n);
  const extra=R.bonus(n);
  assert.ok(Number.isInteger(extra)&&extra>=0&&extra<=3);
  changes[extra]++;
  const old=levelFor(stage,false,book,12),current=levelFor(stage,false,book,17);
  assert.deepEqual(current,{...old,moves:old.moves+extra},'Field changed '+n);
  if(n<=360&&n>48)assert.equal(book,limits.slice(2).filter(i=>n>R.meet[i-1]).length);
}
assert.ok(changes[0]>500&&changes[1]&&changes[2]&&changes[3]);
for(const id of [...lessons,40,100,200,987,1000]){
  const [stage,book]=pair(id);
  for(const version of [11,12,17]){
    const b=new Board(stage,()=>{},false,book,version);
    assert.ok(b.action(b.suggest()));
    for(let i=0;i<36;i++)b.tick();
    const restored=Board.load(JSON.parse(JSON.stringify(b.save())),()=>{});
    assert.equal(restored.layout,b.layout);
    assert.equal(restored.left,b.left);
    assert.deepEqual(restored.queue,b.queue);
    assert.deepEqual(restored.save(),b.save());
  }
}
console.log('Route OK: 360 story, 300 visits, 120 workshop, 120 seasonal, 100 secrets. Extra moves [0,1,2,3]:', changes);

// Exhaustive reachability smoke test. Try the engine's hint with different
// choices of drop lane when there is no recommended target. This proves one
// legal sequence for each board. It does not measure human difficulty.
function attempt(Board,id,variant,hard=false) {
  const b=new Board((id-1)%100,()=>{},hard,Math.floor((id-1)/100),17);
  // Also try waiting for the pieces to settle on the tightest trials.
  const paused=variant>=30;
  if(paused)variant-=30;
  for(let i=0;!b.end&&i<16000;i++){
    const wait=paused&&!b.link&&b.t<=1+(variant%22)*.05+b.turn*(.295+(variant%32)*.015);
    if(b.ready&&!wait){
      let x=b.suggest();
      if(x===W/2){
        let top=-Infinity;
        const offset=variant<2?24+variant*6:21+(variant*13)%41;
        for(let p=offset;p<W-22;p+=42-variant%4*2){
          const g=b.guide(p), value=g.y+(g.target?.k===b.current?260:0);
          if(value>top){x=p;top=value}
        }
      }
      b.action(x);
    }
    b.tick();
  }
  return b.end==='win';
}
if(process.argv.includes('--solve')){
  const histogram={};
  for(const [index,id] of map.entries()){
    let v=0;
    while(v<16&&!attempt(Board,id,v))v++;
    assert.ok(v<16,'No winning sequence found for '+(index+1)+' (source '+id+')');
    histogram[v+1]=(histogram[v+1]||0)+1;
  }
  console.log('All 1000 boards won via Board.action(). Strategies tried:',histogram);
  for(let id=1;id<=100;id++){
    let v=0;
    while(v<100&&!attempt(Board,id,v,true))v++;
    assert.ok(v<100,'No winning sequence found for hard trial '+id);
  }
  console.log('All 100 hard trials won without extra moves.');
}
