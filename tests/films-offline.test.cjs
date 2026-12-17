const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const fs=require('node:fs');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const root='https://example.org/klubkom/';
const film=root+'films/03.mp4?v=1';

function worker() {
  const events={},stores=new Map(),requests=[],shell=[];
  let result=200,write=true,offline=false;
  const caches={
    keys:async()=>[...stores.keys()],
    delete:async key=>stores.delete(key),
    match:async(req,{cacheName})=>stores.get(cacheName)?.get(req.url)?.clone(),
    async open(key){
      if(!stores.has(key))stores.set(key,new Map());
      return {
        addAll:async files=>shell.push(...files),
        async put(req,res){
          if(!write)throw Error('quota');
          stores.get(key).set(req.url,res)
        }
      }
    }
  };
  const self={registration:{scope:root},clients:{claim:async()=>{}},addEventListener:(k,fn)=>events[k]=fn};
  async function fetch(req){
    requests.push(req.url);
    if(offline)throw Error('offline');
    return new Response('file '+req.url,{status:result})
  }
  vm.runInNewContext(read('sw.js'),{self,Request,Response,URL,caches,fetch});
  function run(type,request){
    let response;const wait=[];
    events[type]({request,waitUntil:p=>wait.push(p),respondWith:p=>response=p});
    return Promise.all([response,...wait]).then(([res])=>res)
  }
  return {shell,stores,requests,run,get:(url,options)=>run('fetch',new Request(url,options)),
    status:v=>result=v,write:v=>write=v,disconnect:()=>offline=true}
}

test('install caches the matching shell without prefetching any film',async()=>{
  const w=worker();
  await w.run('install');
  const urls=w.shell.map(r=>r.url.slice(root.length));
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(!urls.some(s=>s.startsWith('films/')||s.includes('.mp4')));
  const html=read('index.html');
  for(const src of ['sound.js','cinema.js','cinema.css','film-index.js']){
    const asset=urls.find(s=>s.startsWith(src+'?v='));
    assert.ok(asset&&html.includes('"'+asset+'"'),src)
  }
  assert.ok(html.indexOf('film-index.js?')<html.indexOf('cinema.js?'))
});

test('all four movie resources survive an application update and replay offline',async()=>{
  const w=worker();
  await w.run('install');
  const parts=['.mp4','.webp','-fx.m4a','-music.m4a'].map(s=>root+'films/13'+s+'?v=1');
  for(const url of parts)assert.equal(await (await w.get(url)).text(),'file '+url);
  const old='klubkom:'+root+':v15',other='klubkom:https://example.org/other/:v15';
  w.stores.set(old,new Map());w.stores.set(other,new Map());
  await w.run('activate');
  assert.ok(!w.stores.has(old));assert.ok(w.stores.has(other));
  w.disconnect();
  for(const url of parts)assert.equal(await (await w.get(url)).text(),'file '+url);
  assert.deepEqual(w.requests,parts);
  await assert.rejects(w.get(parts[0].replace('v=1','v=2')),/offline/)
});

test('range reads, other origins, unrecognized paths, and writes bypass the film cache',async()=>{
  const w=worker();
  assert.equal(await w.get(film,{headers:{Range:'bytes=0-50'}}),undefined);
  assert.equal(await w.get(film,{method:'POST'}),undefined);
  for(const bad of [film.replace('example.org','example.net'),film.replace('/klubkom/','/app/'),
    film.replace('03','14'),film.replace('03','3'),film.replace('.mp4','.js'),film+'&foo=2',film.replace('?v=1','')]){
    assert.equal(await w.get(bad),undefined)
  }
  assert.deepEqual(w.requests,[])
});

test('partial and missing responses cannot poison subsequent playback',async()=>{
  const w=worker();
  for(const code of [206,404,500,200,200]){
    w.status(code);assert.equal((await w.get(film)).status,code)
  }
  assert.equal(w.requests.length,4)
});

test('storage quota failures leave the network response intact',async()=>{
  const w=worker();
  w.write(false);
  assert.equal(await (await w.get(film)).text(),'file '+film);
  w.write(true);assert.equal((await w.get(film)).status,200);
  await w.get(film);assert.equal(w.requests.length,2)
});
