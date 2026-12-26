// The pause menu reports only verified cache contents of this version.
(()=>{
 'use strict';
 const workers=navigator.serviceWorker;
 let message='Офлайн-режим недоступен.',registration,retried=false;
 function render(text){
  message=text;
  const line=document.getElementById('offlineStatus');
  if(line)line.textContent=text
 }
 function check(retry=false){
  const active=registration?.active;
  if(active&&workers.controller===active)active.postMessage({type:'offline-status',retry});
 }
 window.showOfflineStatus=()=>{render(message);check()};
 if(!workers||!window.isSecureContext)return;
 message='Офлайн-режим пока не готов.';
 workers.addEventListener('message',async e=>{
  const s=e.data;
  if(e.source!==workers.controller||s?.type!=='offline-status'||s.version!==18)return;
  if(!s.ready){render('Офлайн-режим пока не готов. Открой игру с сетью.');return}
  const sound=s.missing?'Не загружено звуков — '+s.missing+'.':'Звук готов.';
  let films='Фильмы загружаются при просмотре.';
  try{
   const root=new URL('./',document.baseURI).href;
   const cache=await caches.open('klubkom:'+root+':films');
   const saved=new Set((await cache.keys()).map(r=>r.url));
   const list=Object.entries(FilmIndex);
   const count=list.filter(([id,f])=>['.mp4','-music.m4a','-fx.m4a'].every(ext=>
    saved.has(root+'films/'+id.padStart(2,'0')+ext+'?v='+f.version))).length;
   films='Фильмы со звуком — '+count+' из '+list.length+'.'
  }catch{}
  if(e.source===workers.controller)render('Игра доступна без сети. '+sound+' '+films);
  if(s.missing&&!retried&&navigator.onLine!==false){retried=true;check(true)}
 });
 workers.addEventListener('controllerchange',()=>{render('Проверяем офлайн-режим…');check()});
 window.addEventListener('online',()=>check(true));
 window.addEventListener('load',async()=>{
  try{
   registration=await workers.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const installing=registration.installing;
   installing?.addEventListener('statechange',()=>{
    if(installing.state==='redundant')render('Офлайн-версия не обновилась. Открой игру с сетью.');
    if(installing.state==='installed'&&registration.waiting)render('Закрой вкладки игры и открой её заново для обновления.')
   });
   await workers.ready;check()
  }catch{render('Не удалось подготовить игру для запуска без сети.')}
 },{once:true});
})();
