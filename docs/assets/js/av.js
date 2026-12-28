(()=>{
 const rows=[...document.querySelectorAll('.av-row')];
 const field=document.querySelector('#av-search'), buttons=[...document.querySelectorAll('[data-av]')];
 let kind='';
 function filter(){
   let n=0;
   const query=field.value.trim().toLowerCase();
   for(const row of rows){
     row.hidden=!!((kind&&row.dataset.kind!==kind)||!row.textContent.toLowerCase().includes(query));
     if(row.hidden)row.querySelector('audio,video')?.pause();else n++;
   }
   document.querySelector('#av-count').textContent='共 '+n+' 則';
   document.querySelector('#av-empty').hidden=n!==0;
 }
 buttons.forEach(b=>b.onclick=()=>{
   kind=b.dataset.av;
   buttons.forEach(el=>{el.setAttribute('aria-pressed',String(b===el));el.classList.toggle('active',el===b)});
   filter();
 });
 field.oninput=filter;
 document.addEventListener('play',e=>{for(const el of document.querySelectorAll('audio, video'))if(el!==e.target)el.pause()},true);
 filter();
})();
