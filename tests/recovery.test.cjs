'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../engine.js'),R=require('../route.js'),L=require('../loom.js'),{create}=require('../pocket.js');
const key='klubkom.1';
function store(){
  const items=new Map();
  return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)};
}
function profile(n,L,R){
  const d={book:0,journeys:{0:{done:{}}},album:{},inExtra:false,started:true};
  for(let i=1;i<=n;i++){
    const [book,s]=L.pair(i);
    (d.journeys[book]??={done:{}}).done[s]=4;
    if(R.meet.includes(i)) d.album[R.meet.indexOf(i)]={turns:4,chain:1,rows:[]};
  }
  return d;
}
function actionX(g){
  let x=g.suggest();
  if(x!==172)return x;
  let best=-Infinity;
  for(let q=24;q<322;q+=42){
    const h=g.guide(q),score=h.y+(h.target?.k===g.current?260:0);
    if(score>best){best=score;x=q}
  }
  return x;
}
  for(const n of [16,41])test('01 · №'+n+' · запись на каждом шаге финальной цепочки',()=>{
    const d=profile(n-1,L,R),[b,s]=L.pair(n),g=new K.Board(s,()=>{},false,b,17);
    const moves=[21,227,null,274,316,275,22,281,316,null,64,64,21,26,22,null,316,274,274,274,274,274,274,274];
    const disk=store(),api=create(disk,K);
    api.read(key);api.write(key,d);
    let checked=0,broken=0,first=null,legacy=null;
    for(let i=0;i<16000&&!g.end;i++){
      if(n===16){
        if(i%90===0&&moves[i/90]!=null)assert.ok(g.action(moves[i/90]),'Изменился сценарий бросков');
      }else if(g.ready)g.action(actionX(g));
      g.tick();
      if(g.end||!g.after)continue;
      d.journeys[b].active={...g.save(),order:g.queue,queueSwap:-1,rewound:false,strokeGift:false,knotGift:false,rewind:null};
      if(!legacy&&g.after>=0.84){
        legacy=structuredClone(d);
        legacy.journeys[b].active.after=1.0083333333333322;
      }
      const ok=api.write(key,d),read=create(disk,K).read(key);
      checked++;
      if(!ok||!read||L.sum(read)!==n-1||!read.journeys[b].active){
        first??={tick:i,after:g.after};broken++;
      }
    }
    assert.equal(g.end,'win');assert.ok(checked>0);
    assert.equal(broken,0,'Нечитаемых снимков '+broken+' из '+checked+'. Первый '+JSON.stringify(first));
    // Исправление двигателя не должно оставлять старые копии нечитаемыми.
    assert.ok(legacy,'Не найден кадр для старого формата');
    const oldDisk=store();oldDisk.setItem(key,JSON.stringify(legacy));
    const repaired=create(oldDisk,K),recovered=repaired.read(key);
    assert.equal(oldDisk.getItem(key),JSON.stringify(legacy),'Чтение не изменяет исходник');
    assert.ok(recovered&&L.sum(recovered)===n-1,'Старая запись не восстановлена');
    const resumed=K.Board.load(recovered.journeys[b].active,()=>{});
    for(let step=0;step<1500&&!resumed.end;step++)resumed.tick();
    assert.equal(resumed.end,'win','После восстановления цепочка не завершилась');
    assert.ok(repaired.write(key,profile(n,L,R)));
    const fresh=create(oldDisk,K);assert.equal(L.sum(fresh.read(key)),n);
    assert.equal(L.sum(fresh.previous(key)),n-1,'Сохранена партия до исправления таймера');
  });
  test('05 · неудачный импорт сохраняет обе предыдущие версии',()=>{
    const disk=store(),p=create(disk,K);p.read(key);
    p.write(key,profile(5,L,R));assert.ok(p.restore(key,profile(1,L,R)));
    const q=create(disk,K);q.read(key);assert.equal(L.sum(q.previous(key)),5);
    const write=disk.setItem,keys=[key,key+'.before',key+'.won',key+'.rescue'];
    const size=()=>keys.reduce((n,k)=>n+(disk.getItem(k)||'').length,0);
    const cap=size();
    disk.setItem=(k,v)=>{
      if(size()-(disk.getItem(k)||'').length+v.length>cap)throw new Error('QuotaExceededError');
      write(k,v);
    };
    assert.equal(q.restore(key,profile(13,L,R)),false);
    disk.setItem=write;
    const u=create(disk,K);assert.equal(L.sum(u.read(key)),1);
    const old=u.previous(key);assert.ok(old&&L.sum(old)===5,'Исчезла копия с пятью победами');
  });

test('Missing later-world fields in the active board or its undo fail before import',()=>{
 const p=create(store(),K),b=new K.Board(0,()=>{},false,1,17);
 const undo=structuredClone(b.save());b.action(b.suggest());b.tick();
 const d={album:{},book:1,journeys:{1:{done:{},active:{...b.save(),rewind:undo}}}};
 const good=p.decode(p.encode(d)).data;assert.equal(K.Board.load(good.journeys[1].active).turn,1);
 for(const field of ['imprint','gates'])for(const nested of [true,false]){
  const v=structuredClone(d),s=v.journeys[1].active;
  delete (nested?s.rewind:s)[field];assert.throws(()=>p.decode(p.encode(v)),/парт|save/);
 }
});
test('Unreadable snapshots cannot replace the last working disk state',()=>{
 const disk=store(),p=create(disk,K),d=profile(2,L,R);
 p.read(key);assert.ok(p.write(key,d));const before=disk.getItem(key);
 const b=new K.Board(0,()=>{},false,0,17);
 d.journeys[0].active={...b.save(),after:0.01};
 assert.throws(()=>p.decode(p.encode(d)));
 assert.equal(p.write(key,d),false);assert.equal(disk.getItem(key),before);
});
test('Legacy backup survives a refused primary write and replacement of a corrupt profile',()=>{
 const disk=store(),old=profile(5,L,R),current=profile(1,L,R);
 disk.setItem(key+'.before',JSON.stringify(old));disk.setItem(key,JSON.stringify(current));
 const p=create(disk,K);p.read(key);
 const write=disk.setItem;disk.setItem=(k,v)=>{if(k===key)throw Error('Quota');write(k,v)};
 assert.equal(p.restore(key,profile(13,L,R)),false);
 assert.equal(L.sum(p.previous(key)),5);
 disk.setItem=write;disk.setItem(key,'broken');
 const r=create(disk,K);assert.equal(r.read(key),null);assert.ok(r.restore(key,current));
 const q=create(disk,K);assert.equal(L.sum(q.read(key)),1);assert.equal(L.sum(q.previous(key)),5);
 assert.ok(q.restore(key,profile(13,L,R)));
 const t=create(disk,K);assert.equal(L.sum(t.read(key)),13);assert.equal(L.sum(t.previous(key)),1);
 assert.ok(t.write(key,profile(14,L,R)));assert.equal(L.sum(t.previous(key)),1);
 assert.ok(t.reset(key,{}));const reset=create(disk,K);reset.read(key);assert.equal(reset.previous(key),null);
});

test('Reading the second tab preview never waives the stale tab write guard',()=>{
 const disk=store(),one=create(disk,K),two=create(disk,K);
 one.read(key);assert.ok(one.write(key,profile(4,L,R)));
 two.read(key);assert.ok(one.write(key,profile(8,L,R)));
 const onDevice=disk.getItem(key);
 assert.equal(two.write(key,profile(5,L,R)),false);
 const other=two.conflict(key);assert.equal(L.sum(other),8);
 assert.equal(two.available,false);assert.equal(two.write(key,profile(5,L,R)),false);
 assert.equal(disk.getItem(key),onDevice);assert.equal(one.conflict(key),null);
 disk.setItem(key,'{');assert.equal(two.conflict(key),null)
});
