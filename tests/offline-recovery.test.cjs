'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const root='https://example.org/klubkom/',bell=root+'audio/bell.mp3?v=9';
function worker(failed){
 const events={},files=new Map(),downloads=[];
 const self={registration:{scope:root},addEventListener:(k,fn)=>events[k]=fn,clients:{claim:async()=>{}}};
 const cache={
  async addAll(requests){
   downloads.push(...requests.map(r=>r.url));
   if(requests.some(r=>failed.has(r.url)))throw Error('offline');
   for(const r of requests)files.set(r.url,r)
  },
  async put(req){files.set(req.url,req)},
  async keys(){return [...files.values()]}
 };
 const caches={open:async()=>cache,match:async k=>files.has(k.url||k)?new Response('cached'):null};
 vm.runInNewContext(read('sw.js'),{self,caches,Request,Response,URL,fetch:async()=>{throw Error('offline')}});
 async function run(type,props={}){
  let reply;const waits=[];
  events[type]({...props,waitUntil:p=>waits.push(p),respondWith:p=>reply=p});
  await Promise.all(waits);return reply
 }
 async function status(retry=false){
  let status;await run('message',{data:{type:'offline-status',retry},source:{postMessage:m=>status=m}});
  return status
 }
 return {run,status,downloads,files}
}
test('A single absent sound leaves the full game playable offline and retries only that sound',async()=>{
 const failed=new Set([bell]),w=worker(failed);
 await w.run('install');assert.equal(w.files.has(bell),false);
 for(const url of [root,root+'game.js?v=18',root+'engine.js?v=18']){
  const result=await w.run('fetch',{request:new Request(url)});assert.equal(await result.text(),'cached')
 }
 const first=await w.status();assert.equal(first.ready,true);assert.equal(first.missing,1);
 failed.clear();w.downloads.length=0;
 assert.equal((await w.status(true)).missing,0);assert.deepEqual(w.downloads,[bell]);
 assert.equal(w.files.size,119);
});
test('Shell install rejects a missing essential game script and never claims readiness',async()=>{
 const w=worker(new Set([root+'game.js?v=18']));
 await assert.rejects(w.run('install'));assert.equal((await w.status()).ready,false);
});
