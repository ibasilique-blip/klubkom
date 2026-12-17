// Run with node --test tests/*.test.cjs. No network or audio device required.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../sound.js'),'utf8');

function rig(options={}) {
  let clock=0;
  const events={},starts=[],pending=[];
  const listen=(k,fn)=>{events[k]=fn};
  const node=(ops={})=>({connect(to){this.next=to},disconnect(){},...ops});
  const gain=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},
    linearRampToValueAtTime(v){this.value=v}});
  class Context {
    state='running';
    destination={};
    get currentTime(){return clock}
    createGain(){return node({gain:gain()})}
    createBufferSource(){
      return node({playbackRate:{},start(t,pos){starts.push({t,pos,src:this})},
        stop(when){this.stopped=true;this.stopTime=when}})
    }
    decodeAudioData(k,ok,fail){
      const ready=()=>k==='bad'?fail(Error('bad stem')):ok({duration:6,key:k});
      if(options.defer)pending.push(ready);else ready();
      if(k==='bad')return Promise.reject(Error('bad stem'))
    }
    suspend(){this.state='suspended';return Promise.resolve()}
    resume(){this.state='running';return Promise.resolve()}
  }
  const sound=vm.runInNewContext(source+'\nSound',{
    window:{AudioContext:Context,addEventListener:listen},
    document:{hidden:false,addEventListener:listen},navigator:{},
    setTimeout(){},clearTimeout(){},
    fetch(){throw Error('A film should not trigger the game score')}
  });
  sound.init(!options.off,null,{music:.5,effects:.6});
  sound.scene(null,0);
  sound.unlock();
  return {sound,film:sound.film(),starts,events,pending,advance:s=>clock+=s}
}

test('both stems start on a single audio clock and follow the game sliders',async()=>{
  const {film,sound,starts}=rig();
  await film.load('music','fx');
  assert.equal(starts.length,0);
  film.sync(1.75);
  const [m,e]=starts;
  assert.deepEqual(starts.map(v=>v.src.buffer.key),['music','fx']);
  assert.equal(m.pos,e.pos);
  assert.equal(e.pos,1.75);
  assert.equal(m.t,e.t);
  const score=m.src.next.next,fx=e.src.next.next;
  assert.notEqual(fx,score);
  assert.equal(score.gain.value,.68*.5);
  assert.equal(fx.gain.value,.6);
  sound.mix(0,.89);
  assert.equal(score.gain.value,0);
  assert.equal(fx.gain.value,.89);
  sound.mix(.8,0);
  assert.equal(score.gain.value,.8*.68);
  assert.equal(fx.gain.value,0);
  assert.equal(starts.length,2);
});

test('ordinary jitter does not retrigger stems, seeks resync both',async()=>{
  const {film,starts,advance}=rig();
  await film.load('music','fx');
  film.sync(0);advance(.54);film.sync(.53);
  assert.equal(starts.length,2);
  film.sync(3);
  assert.equal(starts.length,4);
  assert.ok(starts.slice(0,2).every(s=>s.src.stopped));
  assert.ok(starts.slice(2).every(s=>s.pos===3));
  assert.equal(starts[2].t,starts[3].t);
  advance(.5);film.pause();advance(.55);
  assert.ok(starts.slice(2).every(s=>s.src.stopTime<.54+.5+.06));
  film.sync(3.5);
  assert.equal(starts.length,6);
  film.dispose();film.sync(4);
  assert.ok(starts.every(s=>s.src.stopped));
  assert.equal(starts.length,6)
});

test('skipping during decode leaves no audio, failed decodes never play one stem',async()=>{
  const {film,starts,pending}=rig({defer:true});
  const done=film.load('m','f');
  pending[0]();film.sync(0);
  film.dispose();pending[1]();await done;film.sync(.5);
  assert.equal(starts.length,0);
  const r=rig();
  await assert.rejects(r.film.load('m','bad'),/bad stem/);
  r.film.sync(.5);assert.equal(r.starts.length,0)
});

test('hidden pages are silent, a new gesture can resume the soundtrack',async()=>{
  const {film,starts,sound,events}=rig();
  await film.load('m','f');film.sync(.25);
  events.pagehide();
  assert.ok(starts.every(s=>s.src.stopped));
  film.sync(.5);assert.equal(starts.length,2);
  events.pageshow();sound.unlock();film.sync(.5);
  assert.equal(starts.length,4);
  sound.setEnabled(false);film.sync(2);
  assert.ok(starts.every(s=>s.src.stopped));assert.equal(starts.length,4)
});

test('master mute bypasses decoding and leaves video playback independent',async()=>{
  const {film,pending,starts}=rig({off:true,defer:true});
  await film.load('m','f');film.sync(2);film.dispose();
  assert.equal(pending.length,0);assert.equal(starts.length,0)
});
