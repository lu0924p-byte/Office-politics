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
