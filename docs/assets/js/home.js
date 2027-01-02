(() => {
  function readerExtras(voice){
       const photo=voice.photo?'<a class="voice-image" href="'+voice.photo+'" target="_blank" rel="noopener noreferrer" aria-label="開啟回響照片"><img src="'+voice.photo+'" loading="lazy" alt="讀者回響照片"></a>':'';
       const link=voice.link?'<a class="voice-source" href="'+voice.link+'" target="_blank" rel="noopener noreferrer">查看原文</a>':'';
       return photo+link;
     }
  const setupRecommendationCarousel = () => {
    const rail = document.getElementById('rec-list');
    if (!rail || rail.children.length < 2) return;
    const controls = rail.nextElementSibling;
    const [prev, label, next] = controls.children;
    const stride = () => rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left;
    function update() {
      const step = stride();
      if (!step) return;
      const n = rail.children.length;
      const visible = Math.round((rail.clientWidth - rail.children[0].getBoundingClientRect().width) / step) + 1;
      const first = Math.max(0, Math.min(n-visible, Math.round(rail.scrollLeft / step)));
      controls.hidden = n <= visible;
      prev.disabled = first === 0;
      next.disabled = first + visible >= n;
      const text = (visible > 1 ? (first + 1) + '–' + (first + visible) : first + 1) + ' / ' + n;
      if (label.textContent !== text) label.textContent = text;
    }
    prev.addEventListener('click', () => rail.scrollBy({left:-stride()}));
    next.addEventListener('click', () => rail.scrollBy({left:stride()}));
    rail.addEventListener('scroll', update, {passive:true});
    if (window.ResizeObserver) new ResizeObserver(update).observe(rail);
    else window.addEventListener('resize', update);
    update();
  };

  const setupReaderCarousel = () => {
    const carousel = document.querySelector('[data-reader-carousel]');
    if (!carousel) return;
    const voices = window.V1_CONTENT?.readerVoices || [];
    const stage = carousel.querySelector('[data-reader-stage]');
    const controls = carousel.querySelector('[data-reader-controls]');
    const count = carousel.querySelector('[data-reader-count]');
    const previous = carousel.querySelector('[data-reader-prev]');
    const next = carousel.querySelector('[data-reader-next]');
    let current = 0;

    if (!voices.length) {
      stage.innerHTML = '<div class="home-reader-carousel__placeholder" aria-hidden="true"><span>“</span><span></span></div>';
      controls.hidden = true;
      return;
    }

    const render = () => {
      const voice = voices[current];
      stage.innerHTML = `<article class="home-reader-voice">${voice.editorial?'<div class="social-summary"><small>社群心得・編輯摘要</small><p>'+voice.text+'</p></div>':'<blockquote>'+voice.text+'</blockquote>'}<cite>${voice.who || '匿名讀者'}${voice.when ? `　${voice.when}` : ''}</cite>${readerExtras(voice)}</article>`;
      count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(voices.length).padStart(2, '0')}`;
    };
    const move = (offset) => {
      current = (current + offset + voices.length) % voices.length;
      render();
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    render();
  };

  setupRecommendationCarousel();
  setupReaderCarousel();
})();

;(function init(){
 const rail=document.querySelector('.hero-av');
 if(!rail)return;
 const slides=[...rail.querySelectorAll('.hv-slide')],tools=rail.querySelector('.hv-tools');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,timer,hover=false,focused=false,enabled=!reduce.matches,onscreen=true;
 const current=()=>slides[index].querySelector('video,audio');
 function start(){
   clearTimeout(timer);
   if(rail.querySelector("dialog[open]")||!tools||!enabled||hover||focused||document.hidden||!onscreen||current()?.paused===false)return;
   timer=setTimeout(()=>move(1),8000);
 }
 function move(step){
   current()?.pause();
   slides[index].hidden=true;
   index=(index+step+slides.length)%slides.length;
   slides[index].hidden=false;
   const el=current();
   if(el?.dataset.src){
     el.preload=el.tagName==='VIDEO'?'metadata':'none';
     el.src=el.dataset.src;
     delete el.dataset.src;
   }
   tools.querySelector('span').textContent=(index+1)+' / '+slides.length;
   start();
 }
 for(const slide of slides){
   const player=slide.querySelector('video,audio');
   if(!player)continue;
   const button=slide.querySelector('button.hv-play');
   if(button){
     const box=document.createElement('dialog'),close=document.createElement('button');
     box.className='hv-dialog';
     box.setAttribute('aria-label',player.getAttribute('aria-label'));
     close.type='button';
     close.textContent='關閉 ×';
     close.onclick=()=>box.close();
     player.before(box);
     box.append(close);
     player.controls=false;
     box.onclose=()=>{
       player.pause();
       player.controls=false;
       box.after(player);
       start();
     };
     button.hidden=false;
     button.onclick=()=>{
       clearTimeout(timer);
       box.append(player);
       player.controls=true;
       box.showModal();
       player.play().catch(()=>{});
     };
   }
   const fallback=()=>{
     const link=document.createElement('a');
     link.href=player.src;
     link.textContent='開啟影音檔 ↗';
     link.className='hv-open';
     const box=player.closest('dialog');
     if(box?.open)box.close();
     (box||player).replaceWith(link);
     if(button)button.hidden=true;
   };
   if(player.error)fallback();
   else player.addEventListener('error',fallback,{once:true});
   for(const event of ['play','pause','ended'])player.addEventListener(event,start);
 }
 if(!tools)return;
 const [prev,next,toggle]=tools.querySelectorAll('button');
 prev.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 function update(){
   toggle.setAttribute('aria-label',enabled?'暫停輪播':'開始輪播');
   toggle.textContent=enabled?'Ⅱ':'▶';
   rail.querySelector('.hv-items').setAttribute('aria-live',enabled?'off':'polite');
   start();
 }
 toggle.onclick=()=>{enabled=!enabled;focused=false;update()};
 reduce.onchange=()=>{enabled=!reduce.matches;update()};
 rail.onmouseenter=()=>{hover=true;start()};
 rail.onmouseleave=()=>{hover=false;start()};
 rail.onfocusin=()=>{focused=true;start()};
 rail.onfocusout=e=>{if(!rail.contains(e.relatedTarget)){focused=false;start()}};
 document.addEventListener('visibilitychange',start);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;start()}).observe(rail);
 update();
})();

;(()=>{
 const board=document.querySelector('#quotes .qg-board');
 if(!board)return;
 const find=selector=>board.querySelector(selector);
 const items=[...board.querySelectorAll('.qg-list li')].map(li=>[li.firstElementChild.textContent,li.lastElementChild.textContent]);
 const reels=[...board.querySelectorAll('.qg-strip')];
 const arm=find('.qg-arm'),handle=arm.firstElementChild,play=find('.qg-play'),copy=find('.qg-copy');
 const result=find('#qg-result'),progress=find('.qg-tools b');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const random=n=>Math.floor(Math.random()*n);
 const icons=['gyoza','tea','steam','chili'];
 const animate=async(el,frames,duration,easing='ease-out')=>{
   if(!reduce.matches&&el.animate)await el.animate(frames,{duration,easing}).finished.catch(()=>{});
 };
 let bag=[],last,busy=false,touch,copyTimer;
 function draw(){
   if(!bag.length){
     bag=items.slice();
     for(let i=bag.length-1;i>0;i--){
       const j=random(i+1);
       [bag[i],bag[j]]=[bag[j],bag[i]];
     }
     if(bag.length>1&&bag.at(-1)===last)bag.reverse();
   }
   last=bag.pop();
   return last;
 }
 async function roll(reel,i,final){
   const count=10+i*3;
   for(let j=1;j<=count;j++){
     const icon=reel.firstElementChild.cloneNode(true);
     icon.querySelector('use').setAttribute('href','#qg-'+(j===count?final:icons[(i+j)%4]));
     reel.append(icon);
   }
   await animate(reel,[{transform:'translateY(0)'},{transform:'translateY(-'+count*100+'%)'}],780+240*i,'cubic-bezier(.21,.07,.18,1)');
   reel.replaceChildren(reel.lastElementChild);
   await animate(reel,[{transform:'translateY(-6%)'},{transform:'translateY(3%)'},{transform:'translateY(0)'}],110);
 }
 async function spin(){
   if(busy||!items.length)return;
   busy=true;
   clearTimeout(copyTimer);
   board.classList.remove('qg-fed');
   board.classList.add('qg-busy');
   play.textContent='餃子出爐中…';
   for(const el of [arm,play,copy])el.setAttribute('aria-disabled','true');
   try{
     const [text,source]=draw();
     const finals=['tea','gyoza','steam'];
     if(random(4)===0)finals.fill('gyoza');
     else{
       finals[0]=icons[1+random(3)];
       finals[2]=icons[1+random(3)];
     }
     animate(handle,[{transform:'rotate(9deg)'},{transform:'rotate(142deg)',offset:.4},{transform:'rotate(9deg)'}],580,'ease-in-out');
     animate(find('.qg-lights'),Array.from({length:11},(_,i)=>({filter:'brightness('+(i%2?1.6:1)+')'})),1320);
     await Promise.all(reels.map((reel,i)=>roll(reel,i,finals[i])));
     board.classList.add('qg-eating');
     await animate(find('.qg-bite'),[
       {visibility:'visible',transform:'translateY(0) scale(.93)'},
       {visibility:'visible',transform:'translateY(-105%) scale(1.12) rotate(-14deg)',offset:.6},
       {visibility:'visible',transform:'translateY(-121%) scale(.08)'}],420,'ease-in-out');
     board.classList.remove('qg-eating');
     board.classList.add('qg-fed');
     animate(find('.qg-head'),[{transform:'scale(1)'},{transform:'scale(1.05,.9)'},{transform:'scale(.98,1.06)'},{transform:'scale(1)'}],380);
     result.querySelector('blockquote').textContent='「'+text+'」';
     result.querySelector('p').textContent='《職場政治學》'+(source?' ・ '+source:'');
     progress.textContent=items.length-bag.length;
     copy.hidden=false;
     copy.textContent='複製金句';
     animate(result,[{transform:'translateY(8px)',opacity:.2},{transform:'translateY(0)',opacity:1}],310);
   }finally{
     board.classList.remove('qg-busy','qg-eating');
     play.textContent=bag.length?'再抽一句':'再玩一輪';
     for(const el of [arm,play,copy])el.removeAttribute('aria-disabled');
     busy=false;
   }
 }
 play.addEventListener('click',spin);
 arm.addEventListener('click',spin);
 arm.addEventListener('pointerdown',e=>{
   if(busy||!e.isPrimary||e.button!==0)return;
   touch=e.clientY;
   arm.setPointerCapture(e.pointerId);
 });
 arm.addEventListener('pointermove',e=>{
   if(touch===undefined||!e.isPrimary||reduce.matches)return;
   handle.style.transform='rotate('+Math.max(9,Math.min(140,9+(e.clientY-touch)*1.6))+'deg)';
 });
 arm.addEventListener('lostpointercapture',()=>{touch=undefined;handle.style.transform=''});
 copy.addEventListener('click',async()=>{
   if(busy||!last)return;
   const current=last;
   let label='已複製';
   try{await navigator.clipboard.writeText(result.innerText)}
   catch{
     if(busy||last!==current)return;
     const range=document.createRange();
     range.selectNodeContents(result);
     window.getSelection().removeAllRanges();
     window.getSelection().addRange(range);
     if(!document.execCommand('copy'))label='已選取，請手動複製';
   }
   if(busy||last!==current)return;
   copy.textContent=label;
   clearTimeout(copyTimer);
   copyTimer=setTimeout(()=>copy.textContent='複製金句',2400);
 });
})();
