(() => {
'use strict';
const page=document.body.dataset.page;
const modal=document.querySelector('#modal');
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=t=>E(t).replace(/\n/g,'<br>'),paras=t=>String(t||'').split(/\n+/).filter(Boolean).map(x=>'<p>'+E(x)+'</p>').join('');
const num=n=>String(n).padStart(2,'0'), safeURL=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?E(u.href):''}catch{return ''}};
const primaryTabs={home:'首頁',about:'關於本書',media:'媒體推介',posts:'跨界洞見',books:'電子書',plan:'2027賦能',quiz:'敏感度量表'};
const bookTabs=['about','author','recommendations','readers'];
const tabs={...primaryTabs,author:'作者介紹',recommendations:'專文推薦',readers:'讀者回響'};
const vis=k=>D[k].filter(x=>!x.hide);
const byPublication=(a,b)=>(b.date||'').localeCompare(a.date||'');

const go=(p,t,cl='')=>'<a class="'+cl+'" href="'+(p==="home"?"index":p)+'.html">'+t+'</a>';
const out=(url,t,c='')=>safeURL(url)?'<a class="'+c+'" href="'+safeURL(url)+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>':'';
function card(x,i){
 if(x.cover)return '<button type="button" class="volume" data-detail="books/'+i+'"><span class="sleeve illustrated"><span class="series">職場政治學　 /　'+num(i+1)+'</span><strong>'+E(x.title)+'</strong>'+(x.sub?'<span class="sub">'+E(x.sub)+'</span>':'')+'<em>盧世安　著</em><img src="'+E(x.cover)+'" alt="" width="1672" height="941"></span><span class="booknote">'+E(x.tag)+' <b>看介紹</b></span></button>';
 return '<button type="button" class="volume v'+i%6+'" data-detail="books/'+i+'"><span class="sleeve">'+('<span class="series">職場政治學　 /　'+num(i+1)+'</span><strong>'+E(x.title)+'</strong><span class="sub">'+E(x.sub)+'</span><img class="piece" src="'+PICS['gold-king-transparent.png']+'" alt=""><em>盧世安　著</em>')+'</span><span class="booknote">'+E(x.tag)+' <b>看練習 ↗</b></span></button>'
}
function pressDate(x){
 return [x.tag==='廣播專訪'?'已播出':'',x.precision,x.date,x.clock].filter(Boolean).join(' ')
}
function relatedMedia(x){
 const links=[];
 if(x.alt)links.push(out(x.alt,'Apple Podcasts 單集介紹與日期'));
 if(x.articleA)links.push(out(x.articleA,'人物誌｜2026.11.04　EP61 節目介紹'));
 if(x.articleB)links.push(out(x.articleB,'JW 智緯｜張敏敏談職場政治與日常察覺'));
 if(safeURL(x.link)&&x.link.includes('TlR6baziBr8')){
  for(const [s,label] of [[424,'07:04　銷量成長與利潤落差'],[794,'13:14　幫忙怎麼變成固定接手'],[1049,'17:29　設計平台專屬組合']]){
   const url=new URL(x.link);url.searchParams.set('t',s+'s');links.push(out(url.href,label))
  }
 }
 return links.length?'<section class="presslinks"><strong>'+(x.link.includes('TlR6baziBr8')?'影片章節':'同集資料與延伸閱讀')+'</strong>'+links.join('')+'</section>':''
}
function pressNotes(x){
 return (x.duration?'<div class="presscount">片長　'+E(x.duration)+'</div>':'')+(x.scope?'<div class="pressnote">'+lines(x.scope)+'</div>':'')+out(x.link, x.link==='https://www.pbs.gov.tw/live/hls.html'?'警廣即時收聽（非回放）':x.tag==='廣播專訪'?'收聽本集':x.link.includes('ddHyjAen8OE')?'觀看完整訪談':x.tag==='讀書筆記'?'閱讀 Facebook 貼文':x.tag==='影音說書'?'觀看完整影片':x.tag==='作者專訪'||x.tag==='Podcast 討論'?'收聽原節目':'閱讀原文','cta')+relatedMedia(x)
}
function outlet(x){return x.source.split(/[｜・]/)[0].trim()}
function row(k,x,i){
 if(k==='media'&&page==='media')return mediaCard(x,Number(i));
 const meta=[(k==='media'?pressDate(x):x.date)?.replaceAll('-','.'),x.tag,k==='posts'?x.series:x.source,x.label].filter(Boolean).map(E).join('　·　');
 return '<button class="story" data-detail="'+k+'/'+i+'">'+(k==='posts'&&x.photo?'<img class="insightCover" src="'+E(x.photo)+'" loading="lazy" alt="">':'<span class="nn">'+num(i+1)+'</span>')+'<span><small>'+meta+'</small><strong>'+E(x.title)+'</strong><span class="excerpt">'+E(x.body.split('\n')[0])+'</span>'+(k==='posts'?stats(x):'')+'</span><b>↗</b></button>'
}

const articleCounts=new Map();
const readingEndpoint='https://office-politics-visits-27.lu0924p.chatgpt.site/reads';
const readOptions={credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'};
function stats(x){
 const n=i=>i.toLocaleString('zh-TW');
 const total=x.initialViews+(articleCounts.get(x.readId)||0);
 return '<span class="readingStats"><span>'+n(x.words)+' 字</span><span>約 '+n(x.minutes)+' 分鐘</span><span>累積閱讀 <span data-read="'+E(x.readId)+'" data-base="'+x.initialViews+'">'+n(total)+'</span> 次</span></span>';
}
function displayReads(){
 if(typeof updateTop==='function')updateTop();
 for(const el of document.querySelectorAll('[data-read]')){
   const n=articleCounts.get(el.dataset.read)||0;
   el.textContent=(Number(el.dataset.base)+n).toLocaleString('zh-TW');
 }
}
function noteReads(id,n){
 if(Number.isSafeInteger(n)&&n>=0)articleCounts.set(id,Math.max(n,articleCounts.get(id)||0));
}
async function getReads(){
 try{
  const r=await fetch(readingEndpoint,readOptions);
  if(!r.ok)return;
  const {counts}=await r.json();
  for(const [id,n] of Object.entries(counts))noteReads(id,n);
  displayReads();
 }catch{}
}
function recordReading(x,el){
 if(!x.readId||location.origin!=='https://officepolitics.com.tw'||window.top!==window.self||
    navigator.webdriver||/bot|crawler|spider|headless|preview/i.test(navigator.userAgent))return;
 const key='op.read.'+x.readId;
 async function register(){
  if(!el.isConnected||(page!=='read'&&!modal.open)||document.visibilityState!=='visible')return;
  let last=0;
  try{last=Number(localStorage.getItem(key))||0}catch{}
  const time=Date.now();
  if(time-last<1800000&&last<=time)return;
  try{localStorage.setItem(key,String(time))}catch{}
  try{
    const r=await fetch(readingEndpoint+'/'+x.readId,{...readOptions,method:'POST',keepalive:true});
    if(!r.ok){try{localStorage.removeItem(key)}catch{}return}
    const result=await r.json();
    if(result.id===x.readId){noteReads(result.id,result.reads);displayReads()}
  }catch{}
 }
 function visible(){
   if(document.hidden)return;
   document.removeEventListener('visibilitychange',visible);
   if(navigator.locks)navigator.locks.request(key,register).catch(()=>{});
   else register();
 }
 if(document.hidden)document.addEventListener('visibilitychange',visible);
 else visible();
}

const opVersion=function version(title,photo){
 let v=0;
 for(const c of title+'|'+(photo||''))v=(Math.imul(v,31)+c.codePointAt(0))>>>0;
 return v.toString(36);
};
const articleHref=x=>x.permalink||'https://officepolitics.com.tw/article-'+encodeURIComponent(x.readId)+'.html?v='+opVersion(x.title,x.photo);
const totalReads=x=>x.initialViews+(articleCounts.get(x.readId)||0);
function shareLinks(x){
 const url=articleHref(x),encoded=encodeURIComponent(url),title=encodeURIComponent(x.title),message=encodeURIComponent(x.title+'\n'+url);
 return [
   ['LINE','https://line.me/R/share?text='+message],
   ['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encoded],
   ['Threads','https://www.threads.com/intent/post?text='+message],
   ['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encoded],
   ['X','https://twitter.com/intent/tweet?text='+title+'&url='+encoded],
   ['WhatsApp','https://wa.me/?text='+message]
 ];
}
function shareBar(x){
 const bar=document.createElement('div');
 bar.className='op-share';
 bar.setAttribute('role','group');bar.setAttribute('aria-label','分享這篇文章');
 bar.innerHTML='<span class="op-share-label">分享</span>'+
  shareLinks(x).map(([label,url])=>'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer" aria-label="分享到 '+label+'">'+label+'</a>').join('')+
  '<button class="op-copy" type="button">複製連結</button><span class="op-share-status" role="status"></span>';
 const status=bar.querySelector('.op-share-status'),copy=bar.querySelector('.op-copy'),url=articleHref(x);
 function manual(){
  const field=document.createElement('input');
  field.type='text';field.readOnly=true;field.value=url;field.setAttribute('aria-label','文章連結');
  status.replaceChildren('請複製下方連結',field);field.focus();field.select();
 }
 copy.onclick=async()=>{
   let ok=false;
   try{await navigator.clipboard.writeText(url);ok=true}catch{
     const input=document.createElement('textarea');input.value=url;
     input.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
     bar.append(input);input.focus();input.select();
     try{ok=document.execCommand('copy')}catch{}
     input.remove();copy.focus({preventScroll:true});
   }
   if(ok){status.textContent='已複製文章連結';setTimeout(()=>{if(!status.querySelector('input'))status.textContent=''},3000)}
   else manual();
 };
 if(navigator.share){
   const other=document.createElement('button');other.type='button';other.textContent='更多';
   other.onclick=async()=>{try{await navigator.share({title:x.title+'｜世安哥的 職場政治學',text:x.title,url})}catch(e){if(e.name!=='AbortError')manual()}};
   copy.before(other);
 }
 return bar;
}
function topPosts(){
 return vis('posts').map((x,i)=>({x,i,n:totalReads(x)}))
   .sort((a,b)=>b.n-a.n||(b.x.date||'').localeCompare(a.x.date||'')||a.i-b.i).slice(0,10);
}
function updateTop(){
 const list=document.getElementById('hotArticles');
 if(!list)return;
 const items=topPosts();
 if(list.children.length===items.length&&items.every(({x},i)=>list.children[i].dataset.key===x.readId)){
   items.forEach(({n},i)=>list.children[i].querySelector('.op-views').textContent=n.toLocaleString('zh-TW')+' 次');
   return;
 }
 const nodes=items.map(({x,i,n},j)=>{
   const item=document.createElement('li');item.dataset.key=x.readId;
   const link=document.createElement('a');link.href=articleHref(x);link.className='op-hot-link';
   link.innerHTML='<span class="op-place">'+num(j+1)+'</span><span class="op-hot-title">'+E(x.title)+'</span><span class="op-views">'+n.toLocaleString('zh-TW')+' 次</span>';
   link.onclick=event=>{
     if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.button!==0)return;
     event.preventDefault();detail('posts',i);
   };
   const share=document.createElement('button');share.type='button';share.className='op-hot-share';share.title='分享或複製連結';
   share.setAttribute('aria-label','分享或複製連結｜'+x.title);
   share.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 10 16 5.8M8 14l8 4.2"/><circle cx="5.5" cy="12" r="3"/><circle cx="18.5" cy="4.5" r="3"/><circle cx="18.5" cy="19.5" r="3"/></svg>';
   share.onclick=()=>{
     const sheet=document.getElementById('opShareSheet');
     sheet.querySelector('h3').textContent=x.title;
     sheet.querySelector('.op-share-body').replaceChildren(shareBar(x));
     sheet.showModal();
   };
   item.append(link,share);
   return item;
 });
 list.replaceChildren(...nodes);
}
function initTop(){
 if(page!=='posts')return;
 const top=document.createElement('section');
 top.className='op-popular';top.setAttribute('aria-labelledby','opHotTitle');
 top.innerHTML='<div class="op-hot-heading"><h2 id="opHotTitle">熱門文章排行榜</h2><span>累積閱讀前 10 名</span><button type="button" aria-controls="hotArticles" aria-expanded="true">收合榜單</button></div><ol id="hotArticles"></ol>';
 document.querySelector('.insight-filters').before(top);
 const toggle=top.querySelector('button'),list=top.querySelector('ol');
 const setOpen=open=>{list.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'收合榜單':'展開榜單'};
 toggle.onclick=()=>setOpen(list.hidden);
 if(new URLSearchParams(location.search).get('topic'))setOpen(false);
 const dialog=document.createElement('dialog');dialog.id='opShareSheet';dialog.setAttribute('aria-labelledby','opShareTitle');
 dialog.innerHTML='<div class="dhead"><span>分享文章</span><button type="button" aria-label="關閉分享">×</button></div><div class="op-share-pad"><h3 id="opShareTitle"></h3><div class="op-share-body"></div></div>';
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 document.body.append(dialog);updateTop();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)getReads()});
 setInterval(()=>{if(!document.hidden)getReads()},60000);
}
function initArticleRoutes(){
 if(page==='read'||page==='recommendations')window.OPReading={opVersion,shareBar,readFull,stats,getReads,recordReading};
 if(page!=='posts')return;
 const search=new URLSearchParams(location.search);
 if(search.has('article'))location.replace('read.html?'+search.toString()+location.hash);
}
function readFull(x,area){
 const toolbar=document.createElement('div');
 toolbar.className='typebar';
 toolbar.innerHTML='<span>閱讀設定</span><button type="button" aria-label="縮小文字">小</button><button type="button" aria-label="放大文字">大</button><button type="button" aria-pressed="false">粗體</button>';
 const article=document.createElement('article');
 article.className='full-story';
 article.textContent='正在載入全文…';
 const link=area.querySelector('.cta');
 area.insertBefore(toolbar,link);
 area.insertBefore(article,link);
 let scale=1,bold=false;
 try{scale=Math.max(0,Math.min(4,Number(localStorage.getItem('insightSize')||1)||0));bold=localStorage.getItem('insightBold')==='1'}catch{}
 const [small,big,strong]=toolbar.querySelectorAll('button');
 function apply(){
   article.style.fontSize=[16,18,21,24,28][scale]+'px';
   article.classList.toggle('is-bold',bold);
   small.disabled=scale===0;big.disabled=scale===4;strong.setAttribute('aria-pressed',String(bold));
 }
 function set(n,weight){
   scale=n;bold=weight;apply();
   try{localStorage.setItem('insightSize',String(scale));localStorage.setItem('insightBold',bold?'1':'0')}catch{}
 }
 small.onclick=()=>set(scale-1,bold);
 big.onclick=()=>set(scale+1,bold);
 strong.onclick=()=>set(scale,!bold);
 apply();

 const source=x.story?fetch('assets/insight-text/'+x.story+'.json').then(r=>{if(!r.ok)throw Error();return r.json()}):
   Promise.resolve({html:x.bodyHtml||paras((x.body||'')+(x.truncated?'…':''))});
 source.then(data=>{
   if(!article.isConnected)return;
   const template=document.createElement('template');
   template.innerHTML=data.html;
   for(const el of template.content.querySelectorAll('*')){
     if(!/^(P|DIV|H2|H3|B|STRONG|U|S|I|EM|BLOCKQUOTE|UL|OL|LI|HR|BR|TABLE|TBODY|THEAD|TR|TH|TD|PRE|CODE|SUP|SUB|FONT|A|IMG)$/.test(el.tagName)){el.remove();continue}
     for(const {name,value} of Array.from(el.attributes)){
       if(el.tagName==='IMG'&&((name==='src'&&/^(?:data:image\/(?:jpeg|webp);base64,|assets\/insight-photos\/[a-f0-9]+\.(?:jpg|webp)$)/.test(value))||name==='alt'))continue;
       if(el.tagName==='A'&&name==='href'&&/^https?:\/\//i.test(value))continue;
       if(el.tagName==='FONT'&&name==='size'&&/^[1-7]$/.test(value))continue;
       el.removeAttribute(name);
     }
     if(el.tagName==='A'){el.target='_blank';el.rel='noopener noreferrer'}
     if(el.tagName==='IMG')el.loading='lazy';
   }
   article.replaceChildren(template.content);recordReading(x,article);addArticleReading(toolbar,article,x,data.html);
   if(x.photo&&!Array.from(article.querySelectorAll('img')).some(el=>el.getAttribute('src')===x.photo)){
     const img=document.createElement('img');img.src=x.photo;img.alt=x.title;article.prepend(img);
   }
 }).catch(()=>{article.textContent='全文暫時無法載入，請稍後再試。'});
}

// Only known episode routes generate frame URLs. Preserve the original link separately.
function mediaURL(value){
 try{
  const u=new URL(value);
  if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)return u;
 }catch{}
}
function episode(x){
 for(const link of [x.replay,x.link,x.alt]){
  const u=mediaURL(link);
  if(!u)continue;
  const host=u.hostname.replace(/^(www|m)\./,''),path=u.pathname;
  const video=host==='youtu.be'?path.slice(1):['youtube.com','youtube-nocookie.com'].includes(host)?
    (path==='/watch'?u.searchParams.get('v'):path.match(/^\/(?:live|embed|shorts)\/([^/]+)/)?.[1]):'';
  if(video&&/^[\w-]{11}$/.test(video))return {type:'youtube',src:'https://www.youtube.com/embed/'+video,id:video};
  const show=path.match(/\/(id\d+)\/?$/)?.[1],id=u.searchParams.get('i');
  if(['podcasts.apple.com','embed.podcasts.apple.com'].includes(host)&&show&&/^\d+$/.test(id))
   return {type:'apple',src:'https://embed.podcasts.apple.com/tw/podcast/'+show+'?i='+id+'&theme=light'};
  if(host==='open.spotify.com'&&/^\/episode\/[a-zA-Z0-9]+$/.test(path))return {type:'spotify',src:'https://open.spotify.com/embed'+path};
  if(/\.(mp3|m4a|ogg|wav|mp4|webm)$/i.test(path))return {type:/\.(mp4|webm)$/i.test(path)?'video':'audio',src:u.href};
 }
}
function embeddedSource(link){
 const u=mediaURL(link);
 if(!u)return '';
 const h=u.hostname,p=u.pathname;
 if(['www.threads.com','www.threads.net','threads.com','threads.net'].includes(h)&&/^\/@[\w.]+\/post\/[\w-]+\/?$/.test(p))
  return 'https://www.threads.com'+p.replace(/\/$/,'')+'/embed';
 const id=p.match(/-activity-(\d+)-/)?.[1];
 if(id&&/(^|\.)linkedin\.com$/.test(h))return 'https://www.linkedin.com/embed/feed/update/urn:li:activity:'+id;
 const routes={'www.gvm.com.tw':/^\/article\/\d+$/,'www.ctee.com.tw':/^\/news\/[\d-]+$/,'www.managertoday.com.tw':/^\/books\/view\/\d+$/,'blog.104.com.tw':/^\/[\w-]+\/?$/};
 return routes[h]?.test(p)?u.origin+p:'';
}
function siteText(x){
 if(x.licensedText)return '<details class="mx-text"><summary>展開全文</summary>'+paras(x.licensedText)+'</details>';
 const author=({'https://www.gvm.com.tw/article/135159':'黃冠華','https://www.ctee.com.tw/news/20261001700015-431002':'盛治仁'})[x.link];
 const item=author&&window.V1_CONTENT?.recommendations?.find(r=>r.name===author);
 if(!item?.bodyHtml)return '';
 const doc=document.createElement('template');
 doc.innerHTML=item.bodyHtml;
 const paragraphs=$$('p,h2,h3',doc.content).map(n=>n.textContent).filter(Boolean);
 return paragraphs.length?'<details class="mx-text"><summary>展開'+E(author)+'的本站推薦序全文</summary><h3>'+E(item.title)+'</h3>'+paras(paragraphs.join('\n'))+'</details>':'';
}
function mediaFrame(src,title,cls){
 return '<iframe class="mx-frame '+cls+'" title="'+E(title)+'" loading="lazy" src="'+E(src)+'" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
}
// The official iframe remains usable even if an extension blocks the optional controller.
const ytControllers=new Map();
let ytLoading=false;
function watchVideos(){
 for(const [frame,record] of ytControllers){
  if(!frame.isConnected){
   clearTimeout(record.timer);
   ytControllers.delete(frame);
   record.api?.destroy?.();
  }
 }
 const frames=$$('iframe.mx-youtube').filter(f=>!ytControllers.has(f));
 if(!frames.length||!/^https?:$/.test(location.protocol)||location.pathname.startsWith('/preview/'))return;
 if(!window.YT?.Player){
  if(!ytLoading){
   ytLoading=true;
   const script=document.createElement('script');
   const previous=window.onYouTubeIframeAPIReady;
   window.onYouTubeIframeAPIReady=()=>{previous?.();watchVideos()};
   script.src='https://www.youtube.com/iframe_api';
   script.async=true;
   script.onerror=()=>{ytLoading=false;window.onYouTubeIframeAPIReady=previous;script.remove()};
   document.head.append(script);
  }
  return;
 }
 for(const frame of frames){
  const box=frame.closest('.mx-player'),status=$('.mx-cue',box);
  const rec={ready:false,timer:0,waiting:false};
  ytControllers.set(frame,rec);
  function message(text){
   clearTimeout(rec.timer);
   rec.waiting=false;
   status.textContent=text;
  }
  rec.api=new YT.Player(frame,{events:{
   onReady(){rec.ready=true},
   onStateChange({data}){
    if(!frame.isConnected)return;
    if(data===3){
     if(rec.waiting)return;
     message('影片載入中…');
     rec.waiting=true;
     rec.timer=setTimeout(()=>{
      if(frame.isConnected&&rec.waiting)message('影片仍在緩衝。您可以重新載入播放器，或先閱讀本站導讀。');
     },12000);
    }else if(data===1){
     message('');
     stopListening();
     for(const other of ytControllers.values()){
      if(other!==rec&&other.ready&&[1,3].includes(other.api.getPlayerState()))other.api.pauseVideo();
     }
    }else if(data===0||data===2)message('');
   },
   onAutoplayBlocked(){message('請按影片上的播放鍵。')},
   onError({data}){
    const reason={2:'影片識別碼有誤',5:'瀏覽器無法播放這段影片',100:'影片已移除或設為私人',101:'影片擁有者未開放嵌入',150:'影片擁有者未開放嵌入',153:'YouTube 無法確認播放頁面來源'};
    message((reason[data]||'暫時無法載入影片')+'（YouTube '+data+'）。下方仍可閱讀導讀。');
   }
  }});
 }
}
function reloadVideo(box,start){
 const old=$('.mx-youtube',box),url=new URL(old.src);
 const record=ytControllers.get(old);
 if(start==null){
  const seconds=record?.ready?Math.floor(record.api.getCurrentTime()):0;
  if(seconds>0)start=seconds;
  else if($('[data-seek][aria-pressed="true"]',box))start=$('[data-seek][aria-pressed="true"]',box).dataset.seek;
 }
 if(start!=null)url.searchParams.set('start',String(start));
 const frame=old.cloneNode(false);
 frame.removeAttribute('id');
 frame.src=url.href;
 old.replaceWith(frame);
 watchVideos();
 return frame;
}
function playerBlock(x,play){
 if(!play)return '';
 const {type,src,id}=play;
 if(type==='audio'||type==='video')return '<'+type+' class="mx-native" controls playsinline preload="none" src="'+E(src)+'"></'+type+'>';
 const times=id==='TlR6baziBr8'?'<div class="mx-times">'+[[424,'07:04','銷量與利潤'],[794,'13:14','從幫忙到接手'],[1049,'17:29','平台專屬組合']].map(([s,t,name])=>'<button type="button" data-seek="'+s+'"><b>'+t+'</b> '+name+'</button>').join('')+'</div>':'';
 if(type==='youtube'){
  const url=new URL(src);
  url.searchParams.set('playsinline','1');
  url.searchParams.set('hl','zh-TW');
  url.searchParams.set('rel','0');
  if(/^https?:$/.test(location.protocol)&&!location.pathname.startsWith('/preview/')){
   url.searchParams.set('enablejsapi','1');
   url.searchParams.set('origin',location.origin);
  }
  return '<div class="mx-player"><iframe class="mx-frame mx-youtube" title="'+E(x.title)+'｜YouTube 影片播放器" src="'+E(url.href)+'" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen></iframe>'+times+'<div class="mx-recovery"><div class="mx-cue" role="status"></div><button type="button" data-reload-video>重新載入播放器</button></div></div>';
 }
 return '<div class="mx-player">'+mediaFrame(src,x.title+'｜節目播放器','mx-'+type)+times+'</div>';
}
const mediaLabels={news:'新聞與雜誌',radio:'廣播',podcast:'Podcast',video:'影音',social:'社群',reading:'書評與閱讀平台'};
function mediaCard(x,i,dialog=false){
 const kind=mediaKind(x),play=episode(x),src=embeddedSource(x.link),full=siteText(x);
 const stamp=[pressDate(x),x.duration].filter(Boolean).map(E).join('　·　');
 const head='<div class="mx-stamp"><span>'+mediaLabels[kind]+'</span>'+E(x.tag)+(stamp?'　'+stamp:'')+'</div>';
 const author='<div class="mx-source">'+E(x.source)+'</div>';
 const title='<h2>'+(dialog?E(x.title):'<button type="button" data-detail="media/'+i+'">'+E(x.title)+'</button>')+'</h2>';
 const clip=!play&&readingClip(x.link,x.body);
 const listen=!play&&(clip||window.speechSynthesis&&window.SpeechSynthesisUtterance)?'<button type="button" class="mx-speak" '+(clip?'data-voice="'+clip+'" title="世安哥 AI 男聲・原速朗讀" ':'')+'aria-pressed="false">朗讀導讀</button><small role="status"></small>':'';
 const guide='<div class="mx-guide"><div class="mx-caption">本站導讀'+listen+'</div><div class="mx-body">'+paras(x.body).replace(/<p>【([^<>]+)】<\/p>/g,'<strong>$1</strong>')+'</div></div>';
 const original=src&&!full?'<details class="mx-original"><summary>'+(kind==='social'?'展開原貼文':'站內閱讀原文')+'</summary><div data-original="'+E(src)+'"></div></details>':'';
 const notes=x.scope?'<details class="mx-note"><summary>導讀說明</summary>'+lines(x.scope)+'</details>':'';
 const links=out(x.link,x.link==='https://www.pbs.gov.tw/live/hls.html'?'原始網址 · 警廣直播（非本集）':'原始網址')+out(x.alt,'備用網址')+out(x.articleA,'延伸閱讀 1')+out(x.articleB,'延伸閱讀 2');
 const foot=notes+'<div class="mx-links">'+links+'</div>';
 const player=playerBlock(x,play),body=guide+full+original+foot;
 let layout;
 if(kind==='radio'){
  layout='<div class="mx-station">'+head+author+'<span class="mx-wave" aria-hidden="true"></span><b>'+(play?'節目回放':'播出紀錄 · 暫無回放')+'</b></div><div>'+title+player+body+'</div>';
 }else if(kind==='podcast'){
  layout='<div>'+head+author+title+player+'</div><div>'+body+'</div>';
 }else if(kind==='video'){
  layout='<div class="mx-screen">'+head+author+title+player+'</div><div>'+body+'</div>';
 }else if(kind==='social'){
  layout='<div class="mx-account"><span aria-hidden="true">'+E(Array.from(x.source)[0])+'</span><div>'+author+head+'</div></div><div>'+title+player+body+'</div>';
 }else if(kind==='reading'){
  layout='<div class="mx-spine">'+head+author+title+'</div><div>'+player+body+'</div>';
 }else{
  layout='<div class="mx-column">'+head+author+title+'</div><div>'+player+body+'</div>';
 }
 return '<article class="mx-item mx-'+kind+'">'+layout+'</article>';
}
function mediaDialog(x,i){
 return '<div class="dhead"><span>媒體推介　／　'+mediaLabels[mediaKind(x)]+'</span><button id="close" aria-label="關閉">×</button></div><div class="dtext">'+mediaCard(x,i,true)+'</div>';
}
// Match both the source and the exact published copy. Edits use device speech.
const voiceKeys=new Set([
 "vu2vcb-1bw9frb",
 "cenhl-1doo7t",
 "767u0m-s7rhfi",
 "1oblcsh-v42ce7",
 "1kwo44l-q5i4bx",
 "1j4uz55-puyv5b",
 "1p490rs-z2bewo",
 "11ea4p9-wsojrt",
 "aqwn7q-t7up2g",
 "192c82d-1bes4mx",
 "60sr46-1i4it4s",
 "1mvpxyl-d82ghj",
 "1rv0nwy-bzg712",
 "1dcn1fw-arugz2",
 "1gwfa1r-ec4fwr",
 "1l7pskg-ok0vxm",
 "1mnnoa8-1iyhgiu",
 "t1jllc-jt3j5m",
 "fgahb-1m29t6t",
 "10bx2wy-oode2m",
 "uow8o0-14oqe2c",
 "ogd90m-op1gn6",
 "1r35rx7-28405h",
 "9wrjdo-y7fvcg",
 "5fs443-xj7qcv",
 "1j2jokp-ffmj65",
 "a5urfl-incnq9",
 "1edrd1l-to6mmh",
 "1u5u7va-1xd9w7u",
 "3d9g1g-ryezr0",
 "j8w8hz-5oy4q1",
 "eunn8k-l49kna",
 "erzhso-pdm9pc",
 "70n6ab-dpg08x",
 "r56lwj-l23ejl",
 "dax2cl-1qeehrt",
 "17sth2q-h1fev2",
 "1fkc17q-h47r3o",
 "splmup-vte4wt",
 "tpmo51-6ozepn",
 "1yxzovr-yglg6l",
 "vwngja-27tzem",
 "mx6dn8-bb7iq0",
 "d45gnn-1q28hs1",
 "1ysx592-1wcpxpq",
 "eowy4q-ain7om",
 "13enxq8-46mnhu",
 "1xkmabj-uzhcer",
 "16qut47-gxs1kh",
 "8kuxjn-485zrx",
 "17svnn0-1s7nq9w",
 "171ibf5-1dc0jrn",
 "15p091y-18wvtpw",
 "mvt4kg-nuxb3m",
 "lcn82n-19660k3",
 "1al5szx-ed2xoz",
 "1tpt6ua-w444am",
 "vnh35j-1vai3m5",
 "1u72k2v-kuu0zl"
]);
function voiceKey(s){
 let a=2166136261,b=5381;
 for(let i=0;i<s.length;i++){
  a=Math.imul(a^s.charCodeAt(i),16777619);
  b=Math.imul(b,33)^s.charCodeAt(i);
 }
 return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
function readingClip(id,body){
 if(id==null||!body)return '';
 const key=voiceKey(id+'\n'+body);
 return voiceKeys.has(key)?key:'';
}
let speaking;
function stopListening(){
 if(!speaking)return;
 const {button,label,audio,status}=speaking;
 speaking=null;
 button.textContent=label;
 button.setAttribute('aria-pressed','false');
 status.textContent='';
 if(audio){
  audio.onended=audio.onerror=null;
  audio.pause();
 }else window.speechSynthesis?.cancel();
}
function toggleReading(button,content,status){
 const was=speaking?.button===button;
 stopListening();
 if(was)return;
 const voice=window.speechSynthesis;
 const parts=content.innerText.trim().split(/\n+/u).flatMap(p=>p.trim().match(/.{1,70}(?:[。，！？；：、!?]|$)|.{1,70}/gu)||[]);
 if(!parts.length)return;
 const session={button,status,label:button.textContent};
 speaking=session;
 button.textContent='停止朗讀';
 button.setAttribute('aria-pressed','true');
 status.textContent='';
 const fail=()=>{
  if(speaking!==session)return;
  stopListening();
  status.textContent='目前無法朗讀，請確認裝置已安裝中文語音。';
 };
 let index=0;
 const next=()=>{
  if(speaking!==session)return;
  if(index===parts.length||!button.isConnected){stopListening();return}
  try{
   const local=voice.getVoices().filter(v=>/^zh([-_]|$)/i.test(v.lang));
   const preferred=local.find(v=>/TW|Hant/i.test(v.lang))||local[0];
   const line=new SpeechSynthesisUtterance(parts[index++]);
   line.lang='zh-TW';
   line.rate=1;
   if(preferred)line.voice=preferred;
   line.onend=next;
   line.onerror=fail;
   voice.speak(line);
  }catch{fail()}
 };
 const clip=button.dataset?.voice;
 if(!clip){next();return}
 const fallback=()=>{
  if(speaking!==session||session.fallback)return;
  session.fallback=true;
  if(session.audio){
   session.audio.onended=session.audio.onerror=null;
   session.audio.pause();
   session.audio=null;
  }
  if(!voice||!window.SpeechSynthesisUtterance){fail();return}
  status.textContent='音檔暫時無法播放，改用裝置朗讀。';
  next();
 };
 try{
  const root=location.pathname.startsWith('/preview/')?'https://officepolitics.com.tw/':'';
  const audio=session.audio=new Audio(root+'assets/voice/'+clip+'.mp3');
  audio.playbackRate=1;
  audio.onended=()=>{if(speaking===session)stopListening()};
  audio.onerror=fallback;
  status.textContent='世安哥 AI 男聲・原速';
  audio.play().catch(fallback);
 }catch{fallback()}
}
function addArticleReading(toolbar,article,x,html){
 const clip=readingClip(x.readId,x.story?html:x.bodyHtml||x.body);
 if((!clip&&(!window.speechSynthesis||!window.SpeechSynthesisUtterance))||!article.textContent.trim())return;
 const button=document.createElement('button'),status=document.createElement('small');
 button.type='button';
 button.className='read-speak';
 button.textContent=x.editorial||x.truncated?'朗讀摘要':'朗讀全文';
 if(clip)button.dataset.voice=clip;
 button.title=clip?'世安哥 AI 男聲・原速朗讀':'原速朗讀';
 button.setAttribute('aria-pressed','false');
 status.className='read-speech-status';
 status.setAttribute('role','status');
 button.onclick=()=>toggleReading(button,article,status);
 toolbar.append(button,status);
}
if(page==='read'||page==='media'||page==='home')window.addEventListener('pagehide',stopListening);
if(page==='media'||page==='home'){
 const observer=new MutationObserver(watchVideos);
 for(const node of [modal,$('#found')])if(node)observer.observe(node,{childList:true});
 modal.addEventListener('close',()=>{
  if(!modal.open&&$('.mx-item',modal)){stopListening();modal.replaceChildren()}
 });
 document.addEventListener('toggle',event=>{
  const el=event.target;
  if(!el.matches?.('.mx-original'))return;
  const box=$('[data-original]',el);
  box.innerHTML=el.open?mediaFrame(box.dataset.original,$('h2',el.closest('.mx-item')).textContent+'｜原始內容','mx-page'):'';
 },true);
 document.addEventListener('click',event=>{
  const control=event.target.closest('[data-seek],[data-reload-video]');
  if(control){
   const box=control.closest('.mx-player'),frame=$('.mx-youtube',box);
   const rec=ytControllers.get(frame),status=$('.mx-cue',box);
   if(control.hasAttribute('data-reload-video')){
    status.textContent='已重新載入，請按影片播放鍵。';
    reloadVideo(box).focus();
   }else{
    const seconds=Number(control.dataset.seek);
    for(const b of $$('[data-seek]',box))b.setAttribute('aria-pressed',String(b===control));
    if(rec?.ready){
     if(!rec.waiting)status.textContent='已選擇 '+$('b',control).textContent;
     rec.api.seekTo(seconds,true);
     rec.api.playVideo();
    }else{
     reloadVideo(box,seconds);
     status.textContent='已選擇 '+$('b',control).textContent+'，請按影片播放鍵。';
    }
    $('.mx-youtube',box).scrollIntoView({block:'nearest'});
   }
   return;
  }
  const open=event.target.closest('#found [data-detail^="media/"]');
  if(open){
   const card=open.closest('.mx-item');
   const old=card&&$('.mx-player iframe',card);
   if(old){
    const rec=ytControllers.get(old);
    if(rec?.ready)rec.api.pauseVideo();
    else if(old.matches('.mx-youtube'))reloadVideo(old.parentElement);
    else old.src=old.src;
   }
   $('.mx-native',card||document)?.pause();
  }
  const btn=event.target.closest('.mx-speak');
  if(!btn)return;
  toggleReading(btn,$('.mx-body',btn.closest('.mx-guide')),btn.nextElementSibling);
 });
}

function detail(k,i){
 let x=vis(k)[i];if(!x)return;
 if(k==='posts'){
   const params=new URLSearchParams({article:x.readId});
   const topic=document.getElementById('postTopic')?.value;
   if(topic)params.set('topic',topic);
   location.assign('read.html?'+params);
   return;
 }
 if(k==='media')stopListening();
 modal.innerHTML=k==='media'?mediaDialog(x,Number(i)):'<div class="dhead"><span>'+E([tabs[k]||'活動',x.tag].filter(Boolean).join('　／　'))+'</span><button id="close" aria-label="關閉">×</button></div><div class="dtext">'+(x.label?'<span class="proof">'+E(x.label)+'</span>':'')+'<h2>'+E(x.title)+'</h2><p class="meta">'+[x.source,x.byline,x.series,x.sub,k==='media'?pressDate(x):x.date].filter(Boolean).map(E).join('　')+'</p>'+(k==='posts'&&x.photo&&!x.story?'<a class="insightFull" href="'+E(x.photo)+'" target="_blank" rel="noopener" aria-label="開啟完整配圖"><img src="'+E(x.photo)+'" alt="'+E(x.title)+'"></a>':'')+(k==='books'&&x.cover?'<img class="product-cover" src="'+E(x.cover)+'" alt="'+E(x.title)+' 封面" width="1672" height="941">':'')+(x.story?'':paras(x.body)).replace(/<p>【([^<>]+)】<\/p>/g,'<strong class="roleline">$1</strong>')+(k==='media'?pressNotes(x):safeURL(x.link)?out(x.link,k==='books'?(x.cover?'前往資點研習平台':'開啟電子書'):k==='events'?'前往報名':k==='posts'?'延伸閱讀':'查看原始來源','cta'):k==='books'||k==='events'?(k==='events'&&page==='plan'?out(D.plan.link,'年度計畫報名','cta'):go('plan','查看年度研習計畫　→','cta')):'')+'</div>';

 const subset=(page==='posts'||page==='media')&&k===page?$$('#found [data-detail]').map(el=>Number(el.dataset.detail.split('/')[1])):null;
 const track=subset&&subset.includes(Number(i))?subset:vis(k).map((_,idx)=>idx);
 const total=track.length,j=track.indexOf(Number(i));
 if(total>1) $('.dtext',modal).insertAdjacentHTML('beforeend','<div class="dfoot"><button data-detail="'+k+'/'+track[(j+total-1)%total]+'">← 上一則</button><small>'+num(j+1)+' / '+num(total)+'</small><button data-detail="'+k+'/'+track[(j+1)%total]+'">下一則 →</button></div>');
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('#close').onclick=()=>modal.close();
}
function findItems(){
 if(page==='media')stopListening();
 let q=$('#search').value.trim().toLowerCase(),tag=$('#postTopic')?.value ?? $('.pill.active')?.dataset.tag;
 const source=$('#outlet')?.value,year=$('#postYear')?.value,group=$('#postGroup')?.value;
 const html=vis(page).map((x,i)=>(page!=='media'||!mediaType.value||mediaKinds[i]===mediaType.value)&&(!source||outlet(x)===source)&&(!year||x.date?.startsWith(year))&&(!group||x.series===group)&&(!tag||x.tag===tag)?[x.title,x.byline,x.series,x.sub,x.body,x.licensedText,x.source,x.tag,x.date,x.scope,x.clock,x.tag==='廣播專訪'?'已播出':'',x.articleA?'人物誌 2026-11-04':'',x.articleB?'張敏敏 JW 智緯':'',x.link?.includes('TlR6baziBr8')?'折讓 運費 利潤 平台專屬組合':''].join(' ').toLowerCase().replace(/\s+/g,'').includes(q.replace(/\s+/g,''))?(page==='books'?card(x,i):row(page,x,i)):'':'').join('');
 if(page==='posts'){
 let info=$('#postCount');
 if(!info){info=document.createElement('div');info.id='postCount';info.className='presscount';info.setAttribute('role','status');$('#found').before(info)}
 info.textContent='顯示 '+(html.match(/data-detail=/g)||[]).length+' ／ '+vis('posts').length+' 篇　·　依原始上架日，由新到舊'
}
 if(page==='media'){
 let count=$('.presscount');
 if(!count){count=document.createElement('div');count.className='presscount';count.setAttribute('role','status');$('#found').before(count)}
 count.textContent='顯示 '+(html.match(/data-detail=/g)||[]).length+' ／ '+vis('media').length+' 則　·　推估日期另標「約」，未提供日期的節目列於最後。同集延伸閱讀合併列示。'
}
 $('#found').innerHTML=html?'<div class="'+(page==='books'?'shelf':'')+'">'+html+'</div>':'<p>目前沒有符合的內容。請改用其他關鍵字或類別。</p>'
}
const practiceChoices=[
 ['業務主管','先問哪位客戶願意試用','「有兩家感興趣，但只願意借我們半天。」','把導入拆成兩個階段。先請業務約出半天，讓客戶完成一項最在意的操作，確認下次會議能帶回什麼證據。','一位試用客戶、一個測試情境、一次回覆期限。'],
 ['研發主管','先問試作會擠掉哪個排程','「開發可以做，但已答應客戶的版本要晚兩週。」','如果只是驗證需求，先討論能不能用操作樣稿取代完整開發。若必須動到排程，請兩位產品負責人帶著交期和影響一起決定。','一個縮小版的試驗，或一項必須由上級決定的取捨。'],
 ['會議主持人','先問這次能決定到哪一步','「今天只審查需求，預算要到下個月才排。」','把「請支持這個產品」改寫成「請同意本週找兩家客戶做需求訪談，下週帶回結果」。確認誰負責邀約，誰能允許團隊投入時間。','一項當場可以答應的行動，及下次討論的日期。']
];
function answerCase(n){
 const [who,q,say,thought,take]=practiceChoices[n];
 $$('[data-choice]').forEach((el,i)=>el.setAttribute('aria-pressed',i===n?'true':'false'));
 $('#response').innerHTML='<article><small>'+who+'的回應</small><h3>'+say+'</h3><p>'+thought+'</p><strong>這十分鐘，爭取什麼？</strong><p>'+take+'</p></article>';
}
const D=window.OP_CATALOG;
const PICS={'gold-king-transparent.png':'assets/images/gold-king-transparent.png'};
 $('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
// Classify the original outlet before considering the replay platform or content tag.
function mediaKind(row){
 const source=row.source||'',tag=row.tag||'';
 let host='';
 try{host=new URL(row.link).hostname.toLowerCase()}catch{}
 if(/廣播|電台|電臺|警廣|\b(?:hit\s*fm|fm|radio)\b/i.test(source)||tag==='廣播專訪')return 'radio';
 if(/(^|\.)(threads\.(net|com)|facebook\.com|fb\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com|tiktok\.com)$/.test(host)||/Threads|Facebook|Instagram|LinkedIn|社群/i.test(source))return 'social';
 if(/podcast/i.test(source+' '+tag)||/(^|\.)(podcasts\.apple\.com|soundon\.fm|spotify\.com|firstory\.me|podcast\.kkbox\.com|podbean\.com|buzzsprout\.com)$/.test(host))return 'podcast';
 if(/(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/.test(host)||/YouTube|電視|影音|視頻/i.test(source+' '+tag))return 'video';
 if(/(^|\.)(pubu\.com\.tw|readmoo\.com|goodreads\.com|books\.com\.tw|kobo\.com|vocus\.cc|medium\.com|douban\.com|taaze\.tw|eslite\.com)$/.test(host)||/書評平台|閱讀平台|讀書會|讀冊|書店|說書|書城|讀墨|Pubu/i.test(source))return 'reading';
 if(/新聞|日報|時報|週刊|月刊|雜誌|遠見|聯合報|天下|104 職場力/.test(source))return 'news';
 if(tag==='社群評論')return 'social';
 if(/書評|讀書筆記|編輯導讀/.test(tag))return 'reading';
 return 'news';
}
const mediaType=$('#mediaType');
const mediaKinds=mediaType?vis('media').map(mediaKind):[];
if(mediaType){
 const rows=vis('media'),sources=$('#outlet'),pills=$$('.filters [data-tag]');
 const labels=Array.from(mediaType.options,option=>option.textContent);
 const updateType=()=>{
   const type=mediaType.value;
   const subset=rows.filter((_,i)=>!type||mediaKinds[i]===type);
   const tags=new Set(subset.map(x=>x.tag));
   const previous=sources.value;
   const counts=new Map();
   for(const row of subset)counts.set(outlet(row),(counts.get(outlet(row))||0)+1);
   sources.replaceChildren(new Option('所有媒體來源',''));
   for(const [name,n] of counts)if(name)sources.add(new Option(name+'（'+n+'）',name));
   if(counts.has(previous))sources.value=previous;
   for(const b of pills)b.disabled=!!b.dataset.tag&&!tags.has(b.dataset.tag);
   if(!pills.some(b=>!b.disabled&&b.classList.contains('active'))){
     for(const b of pills)b.classList.toggle('active',!b.dataset.tag);
   }
   for(const a of $$('#nav .media-menu a')){
     const current=(new URL(a.href).searchParams.get('type')||'')===type;
     a.classList.toggle('here',current);
     if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   }
   const label=labels[mediaType.selectedIndex];
   document.title='媒體推介'+(type?' · '+label:'')+'｜世安哥的 職場政治學';
   $('.intro h1').textContent=type?'媒體推介 · '+label:'媒體推介';
 };
 const readType=()=>{
   const t=new URLSearchParams(location.search).get('type');
   mediaType.value=Array.from(mediaType.options).some(o=>o.value===t)?t:'';
   updateType();
 };
 readType();
 mediaType.addEventListener('change',()=>{
   const url=new URL(location.href);
   if(mediaType.value)url.searchParams.set('type',mediaType.value);else url.searchParams.delete('type');
   history.pushState(null,'',url);
   updateType();
 });
 window.addEventListener('popstate',()=>{readType();findItems()});
}

 const topic=$('#postTopic');
 if(topic){
   const readTopic=()=>{
     const query=new URLSearchParams(location.search).get('topic');
     topic.value=Array.from(topic.options).some(o=>o.value===query)?query:'';
   };
   readTopic();
   topic.addEventListener('change',()=>{
     const target=new URL(location.href);
     if(topic.value)target.searchParams.set('topic',topic.value);
     else target.searchParams.delete('topic');
     history.replaceState(null,'',target);
   });
   window.addEventListener('popstate',()=>{readTopic();findItems()});
 }
 initTop();if(page==='posts'||page==='home')getReads();
 if($('#search')){$('#search').oninput=findItems;for(const el of $$('.filters select'))el.onchange=findItems;findItems()}
initArticleRoutes();
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const menu of document.querySelectorAll('.dropdown[open]')){menu.open=false;menu.querySelector('summary').focus()}});
document.addEventListener('click',e=>{
 let choice=e.target.closest('[data-choice]');if(choice){answerCase(Number(choice.dataset.choice));return}
 let t=e.target.closest('[data-detail],[data-tag]');
 for(const dropdown of document.querySelectorAll('.dropdown[open]'))if(!dropdown.contains(e.target))dropdown.open=false;
 if(!t)return;
 if(t.hasAttribute('data-tag')){$$('.pill').forEach(b=>b.classList.toggle('active',b===t));findItems();return}
 if(t.dataset.detail){detail(...t.dataset.detail.split('/'));return}
});
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};

if(page==='plan'&&new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'})>D.plan.deadline){
 const aside=$('.program aside');
 aside.innerHTML='<div class="label">年度研習費用</div><h2>NT$ '+E(D.plan.price)+'</h2>'+out(D.plan.link,'前往報名','cta');
}
})();

;(() => {
  const base = document.querySelector('.end .base');
  if (!base || base.querySelector('[data-visitors]')) return;
  const label = document.createElement('span');
  label.setAttribute('data-visitors', '');
  label.title = '自計數器上線起，同一瀏覽器只計一次';
  label.style.whiteSpace = 'nowrap';
  const number = document.createElement('strong');
  number.style.cssText = 'color:#ebcb91;font-variant-numeric:tabular-nums';
  number.textContent = '—';
  label.append('累積訪客 ', number, ' 人');
  base.insertBefore(label, base.lastElementChild);

  const key = 'op.visited.v1';
  async function update(register) {
    let method = 'GET';
    try {
      if (register && !localStorage.getItem(key)) {
        localStorage.setItem(key, '1');
        method = 'POST';
      }
    } catch {}
    try {
      const response = await fetch('https://office-politics-visits-27.lu0924p.chatgpt.site/', {
        method, cache:'no-store', credentials:'omit', referrerPolicy:'strict-origin', keepalive:true
      });
      if (!response.ok) {
        if (method === 'POST' && response.status === 403) localStorage.removeItem(key);
        throw new Error();
      }
      const {total} = await response.json();
      if (Number.isSafeInteger(total) && total >= 0) number.textContent = total.toLocaleString('zh-TW');
    } catch {
      if (method === 'POST') return update(false);
      label.title = '暫時無法讀取訪客數';
    }
  }
  function start() {
    if (document.visibilityState === 'hidden') return;
    document.removeEventListener('visibilitychange', start);
    const count = location.origin === 'https://officepolitics.com.tw' && window.top === window.self
      && !navigator.webdriver && !/bot|crawler|spider|headless|preview/i.test(navigator.userAgent);
    if (count && navigator.locks) navigator.locks.request(key, () => update(true)).catch(() => update(false));
    else update(count);
  }
  document.addEventListener('visibilitychange', start);
  start();
})();
