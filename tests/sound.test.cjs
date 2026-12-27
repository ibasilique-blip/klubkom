// node --test tests/sound.test.cjs  (Node 18+, no dependencies)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const Soul = require('../soul.js');
const { Board } = require('../engine.js');
const Loom = require('../loom.js');
const flush = () => new Promise(resolve => setImmediate(resolve));
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-6, a+' vs '+b);
const lengths = {purr:9,purr1:8.9,purr2:7.33,sea:22.5,basket:48};

// Use the public API. Record scheduled Web Audio events, not simulated sound pressure.
function rig({defer=[], suspended=false, legacy=false, music=0, effects=.75, durations={}}={}) {
  let ms=0, probe, resume;
  const handlers={}, sources=[], devices=[], pending=new Map(), requests=[];
  const listen=(name,fn)=>{handlers[name]=fn};
  function param(value=0) {
    const events=[];
    const op=type=>(v,t)=>{events.push([type,v,t]); if(t===undefined||t<=ms/1000)p.value=v};
    const p={events,value,setValueAtTime:op('set'),setTargetAtTime:op('target'),
      linearRampToValueAtTime:op('ramp'),cancelScheduledValues:t=>events.push(['cancel',t])};
    if(!legacy)p.cancelAndHoldAtTime=t=>events.push(['hold',t]);
    return p;
  }
  const node=props=>({...props,connect(n){this.next=n},disconnect(){this.disconnected=true}});
  class Context {
    constructor(){this.state=suspended?'suspended':'running'; devices.push(this)}
    get currentTime(){return ms/1000}
    sampleRate=legacy?44100:48000;
    destination={};
    createGain(){return node({gain:param(1)})}
    createBiquadFilter(){return node({frequency:param(),gain:param(),Q:param(1)})}
    createBuffer(){return {key:'warm'}}
    createBufferSource(){
      const v=node({playbackRate:param(1),stops:[],start(t=ms/1000,offset=0){
        this.at=t;this.offset=offset;this.key=this.buffer.key;sources.push(this)
      },stop(t=ms/1000){this.stops.push(t)}});
      return v;
    }
    decodeAudioData(key,ok,fail){
      const done=()=>ok({key,duration:durations[key]??lengths[key]??1});
      if(defer.includes(key))pending.set(key,{done,fail}); else done()
    }
    suspend(){this.state='suspended';return Promise.resolve()}
    resume(){return new Promise(resolve=>{resume=()=>{this.state='running';resolve()}})}
    close(){this.state='closed';return Promise.resolve()}
  }
  const window={addEventListener:listen,[legacy?'webkitAudioContext':'AudioContext']:Context};
  const document={hidden:false,addEventListener:listen}, navigator={audioSession:{type:'auto'}};
  const S=vm.runInNewContext(read('sound.js')+'\nSound',{
    window,document,navigator,Soul,Date:{now:()=>ms},setTimeout:f=>(probe=f),clearTimeout:()=>{probe=null},
    fetch:async url=>{const key=url.split('/')[1].split('.')[0];requests.push(url);return {ok:true,arrayBuffer:async()=>key}}
  });
  S.init(true,null,{music,effects});
  assert.equal(devices.length,0,'wait for a user gesture');
  handlers.touchend({});
  return {S,sources,devices,navigator,handlers,pending,requests,document,probe:()=>probe(),
    advance:n=>{ms+=n}, resume:()=>resume(), get:key=>sources.find(v=>v.key===key)};
}

for(const legacy of [false,true])test('win releases existing tails and cancels future starts, legacy='+legacy,async()=>{
  const {S,advance,get}=rig({music:.56,legacy});
  S.effect('starlight',.38);S.effect('combo3');S.effect('merge');S.pet(0,.5);S.sea(true);
  S.effect('bell',.3,1,0,true);
  await flush();advance(80);
  S.effect('lantern',.36,1,.15);S.effect('combo4');
  await flush();advance(20);
  S.purr(1,false,true);await flush();
  const p=get('purr1');near(p.at,.208);
  for(const key of ['starlight','combo3','combo4','merge']){
    const s=get(key),ev=s.next.gain.events;
    assert.ok(s.stops.at(-1)<p.at,key);
    assert.ok(ev.some(([op,v,t])=>op==='ramp'&&v===0&&t>.10&&t<p.at));
    assert.ok(ev.some(e=>e[0]===(legacy?'cancel':'hold')));
    const ramp=ev.findLastIndex(([op])=>op==='ramp');
    assert.equal(ev[ramp-1][0],'set','anchor the fade even with cancelAndHoldAtTime');
    near(ev[ramp-1][2],.10);
  }
  assert.ok(get('lantern').stops[0]<get('lantern').at);
  for(const key of ['basket','sea','purr','bell'])assert.deepEqual(get(key).stops,[]);
  S.effect('thread');await flush();assert.ok(get('thread'),'next scene can play immediately');
});

test('level 176, two physics ticks per frame: the final contact cannot escape the win',async()=>{
  const {S,get}=rig();
  const frames=[];
  let frame=0;
  const b=new Board(75,(type,event)=>frames.push({frame,type,event}),false,1);
  for(;frame<6000&&!b.end;frame++){
    if(b.ready)b.action(b.suggest());
    b.tick();b.tick()
  }
  assert.equal(b.end,'win');
  const last=frames.filter(x=>x.frame===frame-1);
  assert.ok(last.some(x=>x.type==='hit'&&x.event.pinX===undefined));
  assert.equal(last.at(-1).type,'end');
  // Replay only the last frame's calls; prime ensures a cache hit still yields a microtask.
  const id=Loom.helpers[176];
  S.prime(['wool','wool1']);S.prepare(id);await flush();
  S.effect('wool',.199);await flush(); // the 13th contact uses the first take
  S.effect('wool',.291);S.purr(id,false,true);await flush();
  assert.equal(get('wool1'),undefined);
  assert.ok(get(S.profile(id).key));
});

test('decodes completed after victory and an earlier purr cannot re-enter the mix',async()=>{
  const {S,get,pending,advance}=rig({defer:['button','starlight','combo2','purr1']});
  S.effect('button');S.effect('starlight');S.effect('combo2');S.purr(1);await flush();
  S.purr(2,false,true);await flush();advance(140);
  assert.equal(pending.size,4);
  for(const entry of pending.values())entry.done();
  await flush();for(const key of pending.keys())assert.equal(get(key),undefined);
  assert.ok(get('purr2'));
});

test('iOS resume queue retains victory and preview, discards old impacts',async()=>{
  const {S,resume,get,navigator}=rig({suspended:true,legacy:true});
  assert.equal(navigator.audioSession.type,'playback');
  S.effect('bell',.3,1,0,true);
  for(let i=0;i<13;i++)S.effect('jump'); // otherwise the old queue fills all 14 slots
  S.purr(0,false,true);
  resume();await flush();
  assert.ok(get('purr')&&get('bell'));assert.equal(get('jump'),undefined);
  S.setEnabled(false);assert.equal(navigator.audioSession.type,'auto');
});

test('a stopped clock cannot replay a decode on the replacement graph',async()=>{
  const {S,devices,probe,get,pending}=rig({defer:['chime']});
  S.effect('chime');await flush();probe();S.unlock();
  assert.equal(devices.length,2);
  pending.get('chime').done();await flush();assert.equal(get('chime'),undefined);
});

test('interrupted context: the next touch resumes once and drops stale contacts',async()=>{
  const {S,devices,handlers,get,resume,advance}=rig({legacy:true});
  devices[0].state='interrupted';devices[0].onstatechange();
  assert.equal(S.status(),'waiting');
  handlers.touchend({});S.effect('button');S.purr(1,false,true);
  advance(120);resume();await flush();
  assert.equal(devices.length,1);
  assert.equal(S.status(),'ready');assert.equal(get('button'),undefined);
  near(get('purr1').at,.228);
});

test('hide, return, unlock: no stale victory and no unrequested sea',async()=>{
  const {S,handlers,resume,pending,get}=rig({defer:['purr','sea','thread']});
  S.purr(0,false,true);S.sea(true);S.effect('thread');await flush();
  handlers.pagehide();handlers.pageshow();handlers.touchend({});resume();await flush();
  for(const p of pending.values())p.done();await flush();
  for(const key of pending.keys())assert.equal(get(key),undefined);
  assert.equal(S.status(),'ready');
});

test('mute during decode, explicit preview and late win timeout',async()=>{
  const {S,advance,get,pending}=rig({defer:['purr','purr1','tap']});
  S.purr(0,false,true);await flush();advance(1510);pending.get('purr').done();await flush();
  assert.equal(get('purr'),undefined);
  S.effect('tap');S.purr(1,false,true);await flush();S.mix(0,0);
  pending.get('purr1').done();pending.get('tap').done();await flush();
  assert.equal(get('tap'),undefined);assert.equal(get('purr1'),undefined);
  S.purr(2,true);await flush();near(get('purr2').at,1.518);
});

test('star variations stay in order; effects gain is not applied twice',async()=>{
  const {S,sources,requests}=rig();
  S.prime(['starlight']);await flush();
  for(let i=0;i<4;i++){S.effect('starlight',.38);await flush()}
  assert.deepEqual(sources.map(x=>x.key),['starlight','starlight1','starlight','starlight2']);
  for(const v of sources){near(v.next.gain.value,.3192);near(v.next.next.gain.value,.75)}
  assert.equal(requests.length,3);assert.ok(requests.every(url=>url.endsWith('?v=14')));
});

for(const padded of [false,true])test('all long loops respect decoder padding, padded='+padded, async()=>{
  const durations=padded?{sea:22.535986,purr:9.035986,purr1:8.963991,purr2:7.379977}:{};
  const {S,sources}=rig({durations});
  S.sea(true);S.sea(true);await flush();
  for(let id=0;id<3;id++){S.pet(id,.5);await flush()}
  assert.equal(sources.length,4);
  for(const v of sources){
    assert.ok(v.loop);near(v.loopStart,padded?1105/32000:0);near(v.loopEnd-v.loopStart,lengths[v.key]);
    assert.ok(v.offset>=v.loopStart&&v.offset<v.loopEnd)
  }
  const sea=sources.find(v=>v.key==='sea');
  assert.ok(sea.next.gain.events.some(([op,v,t])=>op==='ramp'&&v>=.16&&v<=.18&&t>=2));
  S.quietStop();assert.ok(sea.stops.length)
});

test('100 short replies fit their recordings with an attack and a soft ending',async()=>{
  for(let id=0;id<100;id++){
    const {S,get}=rig(),p=S.profile(id);
    S.purr(id);await flush();
    const v=get(p.key);
    near(v.at,.008);near(v.playbackRate.value,p.rate);
    assert.ok(v.offset>=0&&v.offset+p.length*p.rate<=lengths[p.key]);
    const mid=v.next.next;
    assert.equal(mid.type,'peaking');near(mid.frequency.value,285);near(mid.gain.value,2.3);
    const env=mid.next.next.gain.events;
    assert.equal(env[0][1],0);assert.equal(env.at(-1)[1],0);
    near(env[1][2]-v.at,p.attack);near(env.at(-1)[2]-v.at,p.length);
  }
});

test('HTML and offline cache select the same new script and unchanged MP3 URLs',()=>{
  const sw=read('sw.js'),script=read('index.html').match(/src="(sound\.js\?v=\d+)"/)[1];
  assert.notEqual(script,'sound.js?v=14');assert.ok(sw.includes('"'+script+'"'));
  assert.ok(!sw.includes('v14-971587e83efd'));
  for(const key of ['sea','purr','purr1','purr2','starlight','starlight1','starlight2'])
    assert.ok(sw.includes('"audio/'+key+'.mp3?v=14"'));
});

// Both samples are temporary. Neither button can turn a muted game back on.
test('muted purr audition uses one isolated voice, restores session and never starts a score',async()=>{
  const {S,get,sources,resume,devices,navigator}=rig({music:0});
  S.setEnabled(false);S.mix(.68,0);
  const states=[];
  S.preview(1,s=>states.push(s));
  assert.equal(S.status(),'off');resume();await flush();
  const voice=get('purr1');
  assert.ok(voice);assert.equal(voice.loop,false);
  assert.equal(sources.length,1);assert.deepEqual(states,['loading','playing']);
  assert.equal(navigator.audioSession.type,'playback');
  S.effect('paw');S.purr(1);await flush();
  assert.equal(sources.length,1);
  voice.onended();
  assert.equal(states.at(-1),'done');assert.equal(devices[0].state,'suspended');
  assert.equal(navigator.audioSession.type,'auto');assert.equal(S.status(),'off');
});
test('muted sound check ends after the last source without changing master mute',async()=>{
  const {S,resume,get,sources,devices}=rig();
  S.setEnabled(false);S.test();resume();await flush();
  assert.deepEqual(sources.map(s=>s.key),['paw0','paw2','bell']);
  get('paw0').onended();get('paw2').onended();
  assert.equal(devices[0].state,'running');
  get('bell').onended();assert.equal(devices[0].state,'suspended');
  assert.equal(S.status(),'off')
});
test('leaving sound settings, replacing an audition and hiding prevent late samples',async()=>{
  const {S,handlers,pending,resume,get,navigator,devices}=rig({defer:['purr','purr1','purr2']});
  S.setEnabled(false);S.preview(0);resume();await flush();
  S.preview(1);await flush();
  pending.get('purr').done();await flush();assert.ok(!get('purr'));
  S.stopPreview();pending.get('purr1').done();await flush();assert.ok(!get('purr1'));
  S.preview(2);resume();await flush();handlers.pagehide();
  pending.get('purr2').done();await flush();assert.ok(!get('purr2'));
  assert.equal(S.status(),'off');assert.equal(devices[0].state,'suspended');
  assert.equal(navigator.audioSession.type,'auto')
});
test('audition decode failure leaves no playing session or preference change',async()=>{
  const {S,pending,resume,navigator,devices}=rig({defer:['purr']});
  const states=[];
  S.setEnabled(false);S.preview(0,x=>states.push(x));resume();await flush();
  pending.get('purr').fail(new Error('Missing'));await flush();
  assert.deepEqual(states,['loading','missing']);
  assert.equal(S.status(),'off');assert.equal(devices[0].state,'suspended');
  assert.equal(navigator.audioSession.type,'auto')
});
