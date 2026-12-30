(()=>{
 const rows=[...document.querySelectorAll('.av-row')];
 const field=document.querySelector('#av-search'), buttons=[...document.querySelectorAll('[data-av]')];
 const types={audio:'音頻',video:'視頻'};
 const navLinks=[...document.querySelectorAll('#nav .av-menu a')];
 let kind='';
 function sync(){
   const type=new URLSearchParams(location.search).get('type');
   kind=Object.hasOwn(types,type)?types[type]:'';
   for(const el of buttons){
     const selected=el.dataset.av===kind;
     el.setAttribute('aria-pressed',String(selected));
     el.classList.toggle('active',selected);
   }
   for(const link of navLinks){
     const selected=link.textContent===kind;
     link.classList.toggle('here',selected);
     if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
   }
   filter();
 }
 function filter(){
   let n=0;
   const query=field.value.trim().toLowerCase();
   for(const row of rows){
     row.hidden=!!((kind&&row.dataset.kind!==kind)||!row.textContent.toLowerCase().includes(query));
     const frame=row.querySelector('iframe[data-src]');
     if(row.hidden){
       row.querySelector('audio,video')?.pause();
       if(frame?.hasAttribute('src'))frame.removeAttribute('src');
     }else{
       n++;
       if(frame&&!frame.hasAttribute('src')){
         const url=new URL(frame.dataset.src);
         if(frame.classList.contains('av-youtube')&&/^https?:$/.test(location.protocol)&&!location.pathname.startsWith('/preview/')){
           url.searchParams.set('enablejsapi','1');
           url.searchParams.set('origin',location.origin);
         }
         frame.src=url.href;
       }
     }
   }
   document.querySelector('#av-count').textContent='共 '+n+' 則';
   const empty=document.querySelector('#av-empty');
   empty.hidden=n!==0;
   if(!n)empty.textContent=query?'找不到相符的影音，請更換關鍵字或分類。':'目前尚無'+(kind||'影音')+'作品。';
 }
 buttons.forEach(b=>b.onclick=()=>{
   const url=new URL(location.href);
   const type=Object.keys(types).find(key=>types[key]===b.dataset.av);
   if(type)url.searchParams.set('type',type);else url.searchParams.delete('type');
   if(url.href!==location.href)history.pushState(null,'',url);
   sync();
 });
 window.addEventListener('popstate',sync);
 field.oninput=filter;
 document.addEventListener('play',e=>{for(const el of document.querySelectorAll('audio, video'))if(el!==e.target)el.pause()},true);
 sync();
})();
