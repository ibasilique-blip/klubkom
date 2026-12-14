/* Prepare a real image file before the tap. Web Share needs the original
   activation, so there is no await, encode or network hop before share(). */
const Postcards=(()=>{
'use strict';
let live;
function dispose(){
 if(!live)return;
 const old=live;live=null;
 if(old.url?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(old.url),old.offered?45000:0)
}
function attach(canvas,container,filename){
 dispose();
 const current=live={offered:false};
 const picture=container.querySelector('#post'),save=container.querySelector('#saveCard');
 const download=container.querySelector('#download'),hint=container.querySelector('#postHint');
 const open=container.querySelector('#openCard');
 const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
 const how=touch?'Для сохранения можно удерживать открытку.':'Можно сохранить и правой кнопкой мыши.';
 const fallback=()=>{
  save.hidden=true;download.hidden=false;
  download.className='action';download.textContent='Сохранить открытку';hint.textContent=how
 };
 function ready(blob){
  if(current!==live)return;
  try{
   current.url=blob&&typeof URL.createObjectURL==='function'?URL.createObjectURL(blob):canvas.toDataURL('image/png');
   picture.src=open.href=download.href=current.url;download.download=filename;
   if(touch&&blob&&typeof File==='function'&&navigator.share&&navigator.canShare){
    const files=[new File([blob],filename,{type:'image/png'})];
    if(navigator.canShare({files})){
     save.disabled=false;save.textContent='Сохранить открытку';
     hint.textContent='В меню выбери «Сохранить изображение».';
     save.onclick=async()=>{
      if(save.disabled)return;
      save.disabled=true;current.offered=true;
      try{await navigator.share({files})}
      catch(e){
       if(e?.name==='AbortError'){hint.textContent=how;return}
       fallback();hint.textContent='Меню недоступно. Нажми ещё раз для скачивания или удерживай открытку.'
      }finally{
       save.disabled=false;
       if(!save.hidden){download.hidden=false;download.className='flat';download.textContent='Скачать в файлы'}
      }
     };
     return
    }
   }
  }catch{
   if(!current.url)try{picture.src=open.href=download.href=canvas.toDataURL('image/png');download.download=filename}catch{
    picture.hidden=true;save.hidden=true;hint.textContent='Не удалось подготовить открытку. Вернись и открой её снова.';return
   }
  }
  fallback()
 }
 download.onclick=()=>{current.offered=true;open.hidden=false;hint.textContent=touch?'Нет в загрузках? Удерживай открытку.':'Нет в загрузках? Открой картинку отдельно.'};
 try{canvas.toBlob(b=>ready(b),'image/png')}catch{ready(null)}
}
return {attach,dispose}
})();
