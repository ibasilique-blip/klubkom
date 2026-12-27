'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const Kittens=require('../engine.js'),Loom=require('../loom.js'),Route=require('../route.js');
const Stitch=vm.runInNewContext(read('ui.js')+';Stitch');
const A=vm.runInNewContext(read('adventures.js')+';Adventures',{Loom,Kittens,Stitch});
const fresh=()=>({album:{},journeys:{}});
function earn(d,n){
 const [book,stage]=Loom.pair(n);
 (d.journeys[book]??={done:{}}).done[stage]=7;
 const id=Loom.meet.indexOf(n);
 if(id>=0)d.album[id]={turns:7}
}
test('A resident brings three visits. Other series open at 48, 144 and 246 story wins.',()=>{
 const d=fresh();
 for(const n of [360,361,661,781,901,1001,361.5])assert.equal(A.open(d,n),false);
 for(let n=1;n<=360;n++){
  const id=Loom.meet.indexOf(n);
  if(id>=0)assert.equal(A.open(d,361+3*id),false);
  earn(d,n);
  if(id>=0){
   assert.ok(A.open(d,361+3*id));
   assert.equal(A.open(d,362+3*id),false);
   assert.equal(A.open(d,363+3*id),false)
  }
  for(const [start,gate] of [[661,48],[781,144],[901,246]])assert.equal(A.open(d,start),n>=gate);
 }
 assert.equal(Loom.extra(d),0)
});
test('640 distinct beats and 134 individual patches, one for each complete series',()=>{
 const d=fresh(),lines=new Set(),patches=new Set();
 for(let n=1;n<=360;n++)earn(d,n);
 for(let n=361;n<=1000;n++){
  const size=n<=660?3:10,start=n<=660?361:661;
  const first=n-(n-start)%size,last=first+size-1;
  assert.ok(d.album[A.hero(n,d)]);
  if(n<=660)assert.equal(A.hero(n,d),Math.floor((n-361)/3));
  assert.ok(A.title(n,d));
  assert.ok(A.open(d,n));
  const {html}=A.page(d,n);
  assert.doesNotMatch(html,/undefined|NaN/);
  assert.ok(html.includes('data-do="hop'+n+'"'));
  assert.ok(!html.includes(A.after(n,d)));
  if(n<last)assert.equal(A.open(d,n+1),false);
  assert.equal(A.badge(d,n),'');
  earn(d,n);
  const beat=A.after(n,d);
  lines.add(beat);assert.ok(beat&&beat.length<=90);
  assert.equal(A.next(n,d),n<last?n+1:0);
  const badge=A.badge(d,n);
  assert.equal(!!badge,n===last);
  if(badge){
   assert.match(badge,/<svg/);
   assert.doesNotMatch(badge,/undefined|NaN/);
   patches.add(badge.split('</svg>')[0]);
   assert.ok(A.page(d,first).html.includes(beat));
  }
 }
 assert.equal(lines.size,640);assert.equal(patches.size,134);
 assert.equal(Loom.sum(d),360);assert.equal(Loom.extra(d),640);
 assert.match(A.page(d).sub,/134 из 134/)
});
test('Non-linear imports can replay old wins, fill gaps and earn the correct patch',()=>{
 const d=fresh();
 earn(d,1);earn(d,363);
 assert.ok(A.open(d,361));assert.ok(!A.open(d,362));assert.ok(A.open(d,363));
 assert.equal(A.next(363,d),361);earn(d,361);assert.equal(A.next(361,d),362);
 earn(d,362);assert.ok(A.badge(d,361));assert.equal(A.next(362,d),0);
 earn(d,663);assert.ok(A.open(d,663));assert.ok(!A.open(d,661));
 assert.match(A.page(d,663).html,/48 побед/)
});
test('An earlier campaign can credit a later episode without revealing a future resident',()=>{
 const d=fresh();
 for(let source=1;source<=1000;source++){
  const n=Route.number(source);earn(d,n);
  if(n<=360)continue;
  assert.ok(A.open(d,n));assert.ok(d.album[A.hero(n,d)]);
  if(n>660||d.album[A.hero(n)])continue;
  const who=Kittens.levels[A.hero(n)].name;
  assert.ok(!A.title(n,d).includes(who));assert.ok(!A.after(n,d).includes(who));
  assert.equal(A.badge(d,n),'');
  const page=A.page(d,n);
  assert.equal(page.title,'Кто здесь живёт?');
  assert.ok(!page.html.includes(A.after(n)));
  assert.notEqual(A.page(d,n,true).title,page.title)
 }
 assert.equal(Loom.extra(d),640)
});
test('Start, next, resume and replay reflect actions, not merely a saved board',()=>{
 const d=fresh();earn(d,1);
 const room=A.page(d,361);
 assert.equal(room.portrait,0);assert.match(room.html,/4 ряда и звезда за 16 ходов/);
 assert.ok(!room.html.includes('hop362'));
 assert.equal(A.verb(d,361),'Начать');
 earn(d,361);
 assert.equal(A.verb(d,361),'Сыграть снова');
 assert.equal(A.verb(d,362),'Дальше');
 assert.match(A.page(d,361).html,/Дальше · Часть 2/);
 const [b,i]=Loom.pair(362),attempt={stage:i,turn:0,queueSwap:-1};
 (d.journeys[b]??={done:{}}).side=attempt;
 assert.equal(A.verb(d,362),'Дальше');
 attempt.queueSwap=0;
 assert.equal(A.verb(d,362),'Продолжить');
 attempt.queueSwap=-1;attempt.turn=1;
 assert.match(A.page(d,361).html,/Продолжить · Часть 2/);
 assert.equal(A.title(362,d),'Плюша · 2/3');
});
test('A seasonal visit previews the four starts without replacing an attempt',()=>{
 const d=fresh();
 for(let n=1;n<=143;n++)earn(d,n);
 assert.doesNotMatch(A.seasonsPage(d).html,/adv-season"/);
 earn(d,144);
 assert.match(A.page(d).html,/data-do="seasons"/);
 const sample=A.seasonsPage(d);
 for(const season of ['Весна','Лето','Осень','Зима'])assert.ok(sample.html.includes(season));
 for(const n of [781,811,841,871])assert.ok(sample.html.includes('data-do="extra'+n+'"'));
 earn(d,781);
 assert.match(A.title(782,d),/Первая капель · 2\/10/);
 const [b,i]=Loom.pair(782);
 d.journeys[b].side={stage:i,turn:2};
 const raw=JSON.stringify(d);
 assert.match(A.page(d,781).html,/Сменить сезон/);
 assert.match(A.page(d,781).html,/Продолжить · Часть 2/);
 A.seasonsPage(d);A.page(d,841);
 assert.equal(JSON.stringify(d),raw);
});
test('All patches lead to replay. The story index pins the chosen resident and respects hidden ones',()=>{
 const d=fresh();for(let n=1;n<=999;n++)earn(d,n);
 assert.equal(A.page(d).finished,undefined);
 d.favorite=99;
 assert.match(A.page(d,361).html,/id="advSearch"/);
 const choices=A.page(d,361).html.split('id="advSearch"').pop();
 assert.ok(choices.indexOf('data-resident="99"')<choices.indexOf('data-resident="0"'));
 earn(d,1000);const page=A.page(d);
 assert.equal(page.finished,true);
 assert.match(page.html,/extra658">Повторить историю/);
 assert.doesNotMatch(page.html,/чтобы получить/);
 for(const n of [361,661,781,901])assert.ok(page.html.includes('data-do="extra'+n+'"'));
 const imported=fresh();earn(imported,1);earn(imported,658);
 const hidden=A.page(imported,361).html;
 assert.doesNotMatch(hidden,/Клубочек/);
 assert.match(hidden,/Встреча на 360-м/);
});
