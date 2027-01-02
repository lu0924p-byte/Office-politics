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
 const items=[...board.querySelectorAll('.qg-list li')].map(li=>[li.firstElementChild.textContent,li.lastElementChild.textContent,Number(li.dataset.deck)]);
 const reels=[...board.querySelectorAll('.qg-strip')];
 const arm=find('.qg-arm'),handle=arm.firstElementChild,play=find('.qg-play'),copy=find('.qg-copy');
 const result=find('#qg-result'),progress=find('.qg-tools b');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const random=n=>Math.floor(Math.random()*n);
 const icons=['gyoza','tea','steam','chili','fox','crown','cat','bomb'];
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
   if(busy||!items.length||modal.open)return;
   busy=true;
   clearTimeout(copyTimer);
   board.classList.remove('qg-fed');
   board.classList.add('qg-busy');
   play.textContent='餃子出爐中…';
   for(const el of [arm,play,copy])el.setAttribute('aria-disabled','true');
   try{
     const [text,source]=draw();
     const event=pickEvent();
     const finals=event?Array(3).fill(event[0]):[icons[1+random(7)],'gyoza',icons[1+random(7)]];
     say.textContent='虎爛哥開飯中…';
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
     award(event);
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
 const {tips,cases}={"tips":[["看懂局勢",[["會前五分鐘","開會前，誰已經拿著印好的結論？先問他還有哪些選項能談。"],["空白副本","同一封信，誰從收件人變成副本？問清楚他現在負責哪一段。"],["空椅子","關鍵人缺席，今天的決定還算數嗎？散會前約好誰去確認。"],["臨時加題","主管臨時把你的案子排到最後，先爭取今天能定案的一件事。"],["兩份簡報","同一筆預算出現兩個版本，先找記錄最後一次修改的人。"],["接電話的人","客戶跳過窗口打給誰？那條求救路線往往比組織圖更準。"],["代打主管","代理人能召集會議，也能核准費用嗎？送件前把兩件事分開問。"],["風向球","同事問你支不支持改組，先問這是討論還是要帶回去的表態。"],["預算斷點","大家都贊成卻沒人出錢，下一場會議請預算負責人到場。"],["最後一哩","決策者點頭之後，還有誰能讓案子停住？提早問他擔心什麼。"],["換座位","新主管換了例會座次，觀察誰開始接到第一個問題。"],["救火名單","把最近三次緊急狀況寫下來，圈出每次都有人去找的名字。"],["新官上任","先問新主管最想終止哪一項舊承諾，再推你擱了半年的提案。"],["會議翻譯","聽見「再評估」，追問下一次要看什麼資料、哪一天看。"],["借調風聲","聽到有人要借你的人，先找對方談期限與歸還條件。"],["報表失蹤","每週報表突然沒人要了，問問決策現在改看哪一組數字。"],["換個問法","把「誰不同意」換成「誰會多做一份工」，阻力就具體了。"],["棋盤之外","列出一位沒進會議室、卻要承擔結果的人，邀他看一次草案。"]]],["職涯主導權",[["接班人","教會別人獨立處理一件例行工作，才有空接住下一個機會。"],["升遷門票","問主管下一階職位最難的決定是什麼，試著替他準備一次。"],["離開劇本","把你這週做的事分成兩欄，看看哪些只對前一個職位有用。"],["隱形加班","連續兩週替人收尾，第三次前談清楚這項工作歸誰。"],["選擇成本","每次接新任務，順手說出你打算延後哪一件舊任務。"],["履歷盲點","拿掉公司名稱和職稱，你還能用哪一件成果證明自己的能力？"],["轉調窗口","想轉部門，先和原主管談交接計畫，降低他放人的代價。"],["導師地圖","找一位敢告訴你升遷卡在哪裡的人，約他聊二十分鐘。"],["獨門技術","試著把專長寫成一頁教學，再把你省下的時間拿去處理例外。"],["加薪伏筆","談薪前整理三個你改變了決策的例子，附上前後差異。"],["失敗履歷","挑一個失手的案子，寫下你現在會在哪個節點踩煞車。"],["談判備案","升職要等半年，今天可以先爭取哪一項決策權？"],["成果存摺","週五下班前，存下一則客戶肯定和它背後的工作紀錄。"],["外部行情","找三個理想職缺，看看哪項共同要求在目前工作練不到。"],["工作實驗","想當主管？先試帶兩週小專案，看看自己是否喜歡處理分歧。"],["時間股東","翻開行事曆，算算真正由你決定用途的時間還剩多少。"],["退場條件","接手問題專案前，談好什麼情況下可以停損。"],["第二條路","寫出兩個能運用相同專長的產業，選一個找人聊聊。"]]],["信任與授權",[["好人陷阱","同事都找你幫忙，重要任務卻輪不到你。主動承接一個有驗收標準的成果。"],["承諾刻度","把「我盡快」改成「週三中午前給第一版」，讓人知道怎麼配合。"],["壞消息","預估會晚三天，今天就帶著兩種補救方案去找主管。"],["放心交棒","向主管爭取獨立決策，先說清楚哪三種狀況會立刻回報。"],["關鍵一票","練習在團隊意見分裂時提出建議，並說出你願意承擔的代價。"],["交辦回聲","離開主管辦公室前，用一句話重述這次交付的成果。"],["信用額度","挑一件你已經答應卻還沒做的事，今天主動更新一次進度。"],["專業異議","先承認對方要解的問題，再用具體數字說明你為何不同意。"],["一頁摘要","主管只剩三分鐘，把需要他決定的事項移到第一行。"],["授權範圍","問清楚你能決定金額、時程和人選中的哪幾項。"],["幫忙有界","臨時請託撞上交期，明講你能幫的部分與最早完成時間。"],["工作留痕","把功勞和責任寫在同一份紀錄，散會後讓夥伴一起校對。"],["轉手之前","交接時附上一個常見例外，讓接手的人少打一通求救電話。"],["小額試辦","對方不肯全權交付，提議先用一個客戶驗證做法。"],["背書風險","有人請你掛名，先請他把你需要審過的內容送來。"],["會後信用","主管替你扛下一次風險，下一步是主動讓他知道處理結果。"],["改口成本","承諾需要改動時，先通知最依賴原本時程的人。"],["重要任務","試著問主管，哪個讓他睡不著的問題可以交給你試解一週？"]]],["讀懂沉默",[["會議靜音","全場沒人舉手時，請每人先寫下一個執行風險。"],["已讀不回","把三段長訊息縮成一個具體選項，再給對方合理的回覆時間。"],["新人的停頓","新人說「我不確定」，私下問問他看到哪些跟訓練不同的做法。"],["主管皺眉","別急著補十張投影片，停下來問他最想核對哪一項假設。"],["群組冷場","要大家認領工作時一片安靜，先公開每個人目前的負荷。"],["散會之後","留意散會後才開口的人，下一次提早請他看草案。"],["客戶沉默","報價後沒下文，問他內部還需要哪些資料才能比較。"],["被打斷的人","同事發言兩度中斷，主動把話題帶回他沒講完的那一段。"],["沉默的老手","平常愛挑毛病的人今天沒意見，確認他是否還負責執行。"],["笑而不答","聽到玩笑帶過承諾，另約時間把交期確認下來。"],["遲到的反對","有人最後一天才提出異議，回頭查他第一次拿到資料的日期。"],["匿名意見","收到尖銳留言，先把能驗證的事件和主觀評語分開。"],["點頭迷思","有人點頭，試著請他用自己的話說明接下來會做什麼。"],["遠端盲區","視訊會議結束前，留一分鐘讓不方便開麥的人打字。"],["沉默的代價","回想上次公開反對的人後來怎麼了，或許就懂今天的安靜。"],["空白問卷","問卷回收率低，先公開上次調查後真的改了哪件事。"],["表態順序","讓主管最後說，觀察年資最短的同事是否多講了兩句。"],["談判留白","提出條件後停三秒，別替對方先砍掉自己的要求。"]]],["職場潛規則",[["升遷名單","看看最近三位升遷者共同接過哪類案子。"],["晚走的人","大家都在等主管離開？試一次按時交付、準時下班，觀察真實反應。"],["例外通道","相同申請兩種結果，先查是哪個條件觸發了例外。"],["真正的考題","考核表寫團隊合作，獎金卻只看個人業績。把分工與分潤一起談。"],["請假文化","查一下休假時誰在接手。沒有代理人的制度，員工很難放心休息。"],["誰先知道","重要消息總在午餐傳開，替輪班同事爭取一份共同紀錄。"],["容錯範圍","有人說歡迎試錯，問他最近一次叫停實驗的標準。"],["看不見的家事","下次會議輪流做紀錄，看看誰因此多了發言時間。"],["獎勵訊號","主管公開稱讚誰、私下把資源給誰？兩份名單值得對照。"],["緊急標籤","每封信都寫急件，跟主管約定真正需要當天回覆的情況。"],["創新門檻","提案前先問清楚，試辦失敗的成本算在哪個部門。"],["報喜偏誤","週報連續全綠，要求補一行「本週最可能出錯的事」。"],["優先順序","預算縮水時最後保住的項目，往往最能說明公司在乎什麼。"],["隱形評審","績效面談前，先問哪些合作單位會提供回饋。"],["時間規矩","新公司說彈性上班，先了解團隊有哪些必須同步的時段。"],["潛台詞","聽見「照以前做」，請對方找出最近一次成功的範本。"],["新人的眼睛","問剛滿一個月的同事，哪條規定最難和現場對得起來。"],["改寫慣例","找一條大家都嫌麻煩的流程，提議停做兩週並追蹤影響。"]]],["聯盟與界線",[["選邊站","兩位主管意見相反，先把你支持的判準寫出來。"],["飯局邀請","只跟同一群人吃飯，容易只聽到同一個版本。今天換桌聊聊。"],["消息交換","別拿同事的私事換信任，試著分享一份有用的公開資料。"],["跨部門籌碼","請人支援之前，想好你能替他省下哪一份重工。"],["共同敵人","兩個部門互相抱怨，把共同流失的客戶列出來談。"],["人情帳","想回報同事，先問他下一個專案缺的是人、資訊或時間。"],["利益分配","聯合提案前，先談成果如何列入各自的績效。"],["代理發言","有人要你替整組表態，先確認同事同意你代表的範圍。"],["關係斷點","合作窗口要離職了，趁交接前多認識一位接手的人。"],["盟友的盲點","找一位平常與你意見不同的人，請他挑出提案最弱的一頁。"],["私交考驗","好朋友來請託插隊，讓他知道目前排程會影響哪些人。"],["共同署名","專案成功，記得寫出幕後同事解決的那個具體難題。"],["轉述風險","聽到「大家都這樣想」，先找一位受影響的人親自確認。"],["雙重主管","兩條指揮線同時催件，把衝突放上同一張排程表。"],["弱連結","聯絡一位半年沒合作的同事，交換各自正在解決的問題。"],["會前結盟","找一位可能反對你的人預演提案，看看哪些條件可以交換。"],["離開小圈圈","群組開始攻擊缺席者時，把話題帶回能查證的行為。"],["散場的藝術","合作結束前說清楚誰維護、誰收尾，替下一次合作留條路。"]]]],"cases":[["消失的署名","你熬了三週的提案，主管在董事會上隻字未提你的貢獻。",[["當場補充你負責的數據",0,"董事請你留下簡報。主管卻問，為什麼沒事先跟他說？","主動約主管對齊分工",4,"下次先談好誰報告哪一段。","直接接下董事的追問",0,"曝光增加了，也多了一條要維護的報告線。"],["會後私下問主管下次能否主講",1,"主管同意讓你試講，但資深同事也想上台。","邀同事合講",4,"舞台分成兩半，多了一位能證明你貢獻的人。","先爭取五分鐘試講",5,"先拿下一段可以量化的成果，下一次再談全場。"],["把各自貢獻寫進會議紀錄",2,"同事認領了你主導的分析，請你改署名。","拿版本紀錄核對",2,"紀錄解開誤會，也保留了彼此的面子。","先讓對方署名",3,"衝突暫時平息，下次分工最好在開工前寫清楚。"],["先等績效面談再決定",3,"面談時主管說，你缺少獨立帶案的經驗。","拿出交付紀錄談下一案",0,"你爭取到下一案的負責權，記得談好資源。","請主管定義獨立帶案",1,"你拿到明確標準，還差一次能證明的機會。"]]],["兩個老闆，一個下午","業務主管要你救客訴，直屬主管要你五點交報表。兩件都要三小時。",[["把兩人拉進同一場短會",4,"兩人都說自己的事比較急。","列出延誤的損失",2,"客戶違約成本讓順序清楚了。","先提一個拆工版本",5,"兩邊各退一步，記得把新時程發出來。"],["先救客戶，晚上補報表",0,"六點客戶才回覆，報表已經來不及。","主動說明延誤原因",0,"主管接受一次例外，要你補上預警機制。","借同事的模板先交摘要",4,"暫時補上缺口，別讓支援變成無限期義務。"],["請業務先說明客戶底線",2,"客戶只需要先知道何時能補貨。","直接回覆已確認的日期",5,"客戶願意等，報表也保住了。","請業務代為回覆",3,"守住單一窗口，記得確認訊息確實送到。"]]],["午餐的風聲","隔壁部門的好友問你，聽說公司要裁員，名單有誰？",[["把話題轉回公開消息",3,"好友說你換了部門就不夠朋友。","承認他的焦慮，陪他整理問題",4,"他終於說出真正擔心的是房貸。","重申資訊界線",0,"你守住保密承諾，關係需要一點時間。"],["先問他消息從哪裡來",1,"他說是看見大會議室連續借了三天。","列出其他可能原因",2,"大家發現還有年度預算會這個解釋。","建議向主管確認公開時程",5,"你把猜測導回能查證的管道。"],["陪他準備向主管提問",4,"好友想讓你代替整組同事出面。","請大家先確認提問內容",1,"你取得代表範圍，也避免替人表態。","改用匿名提問",3,"更多人願意問，但要另約回覆期限。"]]],["沉默的會議","總經理說週末全面上線，現場一片安靜。你知道測試還沒做完。",[["直接指出測試缺口",0,"總經理問你，延期的損失誰負責？","報告兩種成本",2,"公司願意用一天換完整驗收。","先上線一個區域",5,"試點保住進度，記得約定停機門檻。"],["請工程和客服一起列風險",4,"工程願意說，客服主管卻擔心挨罵。","由你整合匿名回饋",3,"問題浮上檯面，還要找到能接手的人。","邀他共同提出備案",4,"客服願意排班，工程補上回復機制。"],["問出不能延後的真正原因",1,"原來週末只需要向客戶展示。","改用展示環境",5,"展示照常，正式切換留到驗收後。","把展示和上線分開簽核",2,"兩個日期都有負責人，誤會到此為止。"]]],["升遷前的借將","主管答應讓你升遷，條件是再幫他帶半年新人。",[["談一個三個月的交接里程碑",5,"主管說要看新人是否能獨立。","訂一場交接驗收",2,"考題明確，交接終於有了終點。","找另一組同事一起帶",4,"交接風險降低，你也空出時間做新任務。"],["先接下來，保住信任",3,"半年後，第二位新人來報到。","要求確認升遷日期",0,"你把模糊承諾帶回正式流程。","改談加給和代理職稱",1,"多一種回報選項，仍要約定下次檢視。"],["先了解誰能批准升遷",2,"原來還缺事業群主管的認可。","請主管安排成果報告",1,"主管同意引介，你要先準備三個成果。","找跨部門夥伴提供回饋",4,"多方證詞補上了單一主管看不到的貢獻。"]]],["功勞怎麼分","行銷與業務聯合達標，獎金只能報一個主責團隊。",[["先拆解各組創造的價值",2,"兩邊的報表都把同一筆收入算進去了。","邀財務對帳",4,"先去除重複，再討論貢獻比例。","改看各階段轉換率",5,"曝光與成交各有證據，下一案要提早訂規則。"],["先爭取自己團隊掛名",0,"另一組表示下次不願支援。","交換下一案主導權",1,"短期成交，下一案要先確保大家都想接。","提議共同向上申請特例",4,"耗時多一些，卻留下可供後續參考的做法。"],["提議先拆成兩個成果獎",5,"人資回覆今年制度不能改。","保留佐證，列入年終評等",3,"先留下可追溯的認可，年終記得回看。","替下一季提制度修正案",0,"你把一次爭議轉成下一次可用的規則。"]]]]};
 const modal=document.getElementById('dk-modal'),sheet=modal.querySelector('.dk-sheet'),title=modal.querySelector('strong');
 const say=find('.dk-say'),reward=find('.dk-reward'),key='op.dumpling.2';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const button=(action,label,cl='')=>'<button type="button" class="'+cl+'" data-dk="'+action+'">'+esc(label)+'</button>';
 const pick=a=>a[random(a.length)];
 const nowTW=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
 const events=[
 ['gyoza','三餃開泰','今天加菜！黃金卡上桌。',3],
 ['chili','辦公室腥風血雨','職場鬼故事開講。',2],
 ['tea','主管請喝茶','別急著認錯，先問是哪一案。',1],
 ['crown','權力巔峰','恭喜，你現在連午餐都有人研究。',4],
 ['cat','虎王降臨','這張限定卡，主管也要排隊。',3],
 ['fox','老狐狸現身','別光看名片，看看誰拿得到預算。',1],
 ['bomb','政治地雷','踩到地雷，現在換你決定怎麼拆。',2]
 ];
 const jokes=['早上說再想想，下午就變成你負責。','你在等升遷，我在等下一籠。','工作可以分派，餃子我自己來。','簡報有三十頁，決定寫在電梯裡。','別人畫大餅，你餵真餃子。','開會之前，先問今天誰能拍板。','先吃再說，餓的時候容易答應加班。','叫你暢所欲言的人，坐在哪個位子？','會議可以延長，午休怎麼不行？','別說收到，問清楚哪一天要。'];
 const ranks=['職場菜鳥虎','辦公室小老虎','資深打工虎','部門主管虎','高階主管虎','職場政治高手','權力叢林之王'];
 const floors=[0,3,8,15,25,40,60];
 const rarity=['普通','進階','稀有','傳說','隱藏'];
 const styles=[
 ['權力猛虎','你第一個開口，大家就知道球在哪裡。留點空間，聽聽接球的人怎麼想。',[1,3,0,2,3]],
 ['政治狐狸','你聽得懂話裡的條件。偶爾明講自己的底線，夥伴更容易幫你。',[2,1,1,-1,3]],
 ['智慧貓頭鷹','你一眼看出數據少了哪一欄。決策前別忘了說出你推薦的選項。',[2,1,0,-2,1]],
 ['生存烏龜','你知道什麼時候該守界線。挑一次安全的機會，讓人知道你有主張。',[1,-1,1,-3,0]],
 ['聯盟灰狼','你擅長把對手拉到同一張桌子。開會前先想好誰有最後一票。',[1,1,3,0,2]],
 ['靈活猴子','你能在死胡同找到第三條路。轉彎前，先確認隊友跟得上。',[0,2,2,1,2]]
 ];
 const metrics=['主管信任','個人能見度','同事支持','政治風險','權力影響力'];
 const blank={xp:0,name:'虎爛哥',owned:[],points:0,seen:[],scores:[0,0,0,0,0,0],path:[],games:0,caseIdx:0,round:0,daily:null};
 let S={...blank},local=true;
 try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&['owned','seen','scores','path'].every(k=>Array.isArray(saved[k]))&&saved.scores.length===6)S={...blank,...saved};
 }catch{local=false}
 function save(){
   try{localStorage.setItem(key,JSON.stringify(S));local=true}catch{local=false}
   if(!local&&!find('.dk-warning'))find('.dk-links').insertAdjacentHTML('afterend','<small class="dk-warning">瀏覽器未開放儲存，進度僅保留到本頁關閉。</small>');
 }
 const cards=Array.from({length:108},(_,i)=>{
   const k=i%6,n=Math.floor(i/6),[theme,entries]=tips[k],[name,note]=entries[n];
   return {i,k,name,note,theme,tier:i<50?0:i<80?1:i<98?2:i<106?3:4,num:String(i+1).padStart(3,'0')};
 });
 const level=()=>floors.filter(n=>n<=S.xp).length-1;
 const outfits=[
 '<path d="M81 141V116Q81 102 99 107L108 140M319 141V116Q319 102 301 107L292 140" fill="#71ad9a"/>',
 '<path d="M171 147L200 165L229 147" stroke="#65c0b8"/><rect x="184" y="158" width="32" height="21" fill="#fff9e4" stroke-width="3"/><path d="M192 167h16" stroke="#31746a" stroke-width="3"/>',
 '<g transform="translate(60 90) scale(.87)"><use href="#qg-tea"/></g>',
 '<path fill="#fb7454" d="M176 143L200 152L225 143V165L200 155L176 165Z"/>',
 '<g stroke-width="4"><circle cx="158" cy="82" r="23" stroke="#72451c"/><circle cx="242" cy="82" r="23" stroke="#72451c"/><path d="M181 82Q200 70 219 82"/><path d="M142 71l8-6m76 6l8-6" stroke="#fff6bb"/></g>',
 '<path d="M286 159L261 105Q293 75 334 115Z" fill="#fbc878"/><path d="M286 158L280 97M286 158L304 100M286 158L319 106" stroke-width="3"/>',
 '<use href="#qg-crown" transform="translate(158 -39) scale(.84)"/>'
 ];
 function refresh(){
   const l=level(),next=floors[l+1];
   find('.dk-dress').innerHTML=outfits[l];
   find('.dk-level span').textContent=S.name+' · Lv.'+(l+1)+' '+ranks[l]+'　'+S.xp+(next?' / '+next:'')+' XP';
   find('.dk-level i').style.setProperty('--dk-progress',(next?100*(S.xp-floors[l])/(next-floors[l]):100)+'%');
   find('[data-dk="album"]').textContent='收藏冊 '+S.owned.length+' / 108';
   find('[data-dk="profile"]').textContent=S.games>=3?'我的動物人格':'動物人格 '+S.games+' / 3';
   find('.dk-links [data-dk="daily"]').textContent=S.daily?.date===nowTW()?'查看今日籤':'今日職場籤';
 }
 const show=(heading,body)=>{
   title.textContent=heading;
   sheet.innerHTML=body;
   if(!modal.open)modal.showModal();
   modal.scrollTop=0;
   modal.querySelector('button').focus({preventScroll:true});
 };
 function pet(){
   show('我的老虎','<h3>'+esc(S.name)+' · '+ranks[level()]+'</h3><p>餵一次加 1 XP，完成一次挑戰加 2 XP。點數只用來換卡，沒有金錢價值。</p><form class="dk-name"><label>幫老虎取名<input name="tiger" maxlength="8" required value="'+esc(S.name)+'"></label><button type="submit">儲存名字</button></form><div class="dk-ranks">'+ranks.map((r,i)=>'<div class="'+(level()===i?'dk-now':'')+'"><svg viewBox="48 -40 300 225" aria-hidden="true" stroke="#3c211b" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><use href="#dk-face"/><g fill="none" stroke="#402419" stroke-width="5">'+outfits[i]+'</g></svg><b>Lv.'+(i+1)+' '+r+'</b><small>'+(S.xp>=floors[i]?'已解鎖':floors[i]+' XP')+'</small></div>').join('')+'</div><p class="dk-fine">進度存在這台裝置的瀏覽器。清除網站資料後會重來。</p>');
 }
 find('.qg-head').id='dk-face';
 modal.addEventListener('submit',e=>{
   e.preventDefault();
   S.name=e.target.elements.tiger.value.trim().slice(0,8)||'虎爛哥';
   save();refresh();say.textContent=S.name+'報到！下一顆餃子呢？';modal.close();
 });
 const dailyTips=[
 ['中吉','宜觀察，忌急著表態','主管問大家有沒有意見，留三秒聽聽別人怎麼說。','找出一位沒有職稱卻能改變決策的人。'],
 ['大吉','宜爭取，忌只等通知','好位置偶爾會空出來，主管未必知道你想坐。','主動約一次職涯對談，帶一個想接的任務。'],
 ['平','宜留痕，忌靠記憶','今天的口頭承諾，明天可能只剩你記得。','把一項分工和交期寫成兩行寄給夥伴。'],
 ['小吉','宜借力，忌單打獨鬥','辦公室裡最遠的距離，有時只隔一張部門表。','邀一位跨部門同事聊十分鐘。'],
 ['上吉','宜分享，忌獨攬','功勞說得愈具體，下一次愈容易找到搭檔。','公開感謝一位幕後夥伴，說出他解了哪道難題。'],
 ['平','宜問清，忌盲接','一句「你看著辦」，可能附帶五個沒說出口的條件。','確認一項任務的預算上限和決定權。'],
 ['小吉','宜試辦，忌押全局','主管不敢批全年預算，也許敢批兩週。','把一個大提案縮成一個可逆的小測試。'],
 ['中吉','宜報信，忌拖到最後','小麻煩放到週五，會長成週末加班。','挑一件有延期風險的工作，今天先告知窗口。'],
 ['上吉','宜退一步，忌搶最後一句','會議上贏了最後一句，未必有人願意接下第一步。','請反對者提一個他願意支持的條件。'],
 ['中吉','宜劃界線，忌什麼都好','真正的急件，通常說得出晚一天會怎樣。','面對臨時插單，問清楚哪件工作能往後排。']
 ];
 function dealDay(){
   const date=nowTW();
   if(S.daily?.date===date)return false;
   const old=S.daily?.i;
   S.daily={date,i:pick(dailyTips.map((_,i)=>i).filter(i=>i!==old)),stars:[2+random(4),2+random(4),1+random(4)]};
   return true;
 }
 const dailyLines=()=>{
   const d=S.daily,[luck,advice,line,task]=dailyTips[d.i];
   return [d.date+'　今日職場籤',luck+' · '+advice,line,...d.stars.map((v,i)=>['政治敏感度','貴人運','背鍋風險'][i]+'　'+'★'.repeat(v)+'☆'.repeat(5-v)),'今日任務　'+task];
 };
 function daily(){
   if(S.daily?.date!==nowTW())return show('今日職場籤','<h3>餵一顆餃子，抽今天的籤。</h3><p>每天第一抽開籤，台灣時間午夜換日。</p>'+button('feed','餵老虎，抽今日籤'));
   const [date,advice,line,...rows]=dailyLines();
   show('今日職場籤','<div class="dk-paper"><small>'+date+'</small><h3>'+advice+'</h3><p>'+line+'</p><div class="dk-stars">'+rows.slice(0,3).join('<br>')+'</div><p>'+rows[3]+'</p></div><p class="dk-fine">每日一籤，供娛樂與反思。台灣時間午夜換日。</p>'+shareTools('daily'));
 }
 function pickEvent(){
   if(!S.seen.length)return events[0];
   if((S.round+1)%3!==0&&random(5)>0)return null;
   const unseen=events.filter(([key])=>!S.seen.includes(key));
   return pick(unseen.length?unseen:events);
 }
 function give(c){
   const repeat=S.owned.includes(c.i);
   if(repeat)S.points++;
   else S.owned.push(c.i);
   return repeat;
 }
 function award(event){
   const old=level(),day=dealDay();
   S.round++;S.xp++;
   if(event&&!S.seen.includes(event[0]))S.seen.push(event[0]);
   const deck=last[2]>=0?last[2]:random(6);
   const candidates=cards.filter(c=>c.k===deck&&c.tier<3);
   const special=event&&cards.filter(c=>c.tier===event[3]&&(event[0]==='cat'?c.i===105:event[0]==='gyoza'?c.i!==105:true));
   const matched=special?.filter(c=>c.k===deck);
   const bonus=special&&!matched.length?pick(special):null;
   const pool=matched?.length?matched:candidates;
   const fresh=pool.filter(c=>!S.owned.includes(c.i));
   const c=pick(fresh.length&&(event||random(5)!==0||S.round<8)?fresh:pool);
   const repeated=give(c),duplicateBonus=bonus&&give(bonus);
   save();refresh();
   const hour=Number(new Date().toLocaleString('en-GB',{hour:'2-digit',timeZone:'Asia/Taipei'}));
   say.textContent=level()>old?'升級啦！我現在是'+ranks[level()]+'！':S.round===10?'我都吃飽了，你還沒想通嗎？':S.round===3?'你是不是正在偷偷摸魚？':event?event[2]:(hour<6||hour>=23)?'都幾點了？你主管還沒下班？':pick(jokes);
   reward.innerHTML=(event?button('egg-'+event[0],event[1]+' · 看彩蛋','dk-gold'):'')+
     button('card-'+c.i,(repeated?'重複 +1 點':'新卡 '+rarity[c.tier])+' · '+c.name,'dk-t'+c.tier)+
     (bonus?button('card-'+bonus.i,(duplicateBonus?'加贈 +1 點':'加贈 '+rarity[bonus.tier])+' · '+bonus.name,'dk-t'+bonus.tier):'')+
     (day?button('daily','今日籤 · '+dailyTips[S.daily.i][0],'dk-gold'):'');
   board.classList.remove('dk-hit');
   if(event&&!reduce.matches){
     board.classList.add('dk-hit');
     const icon=find('.qg-slots svg');
     for(let j=0;j<7;j++){
       const star=icon.cloneNode(true);
       star.classList.add('dk-pop');star.setAttribute('aria-hidden','true');
       find('.qg-stage').append(star);
       const dx=(j-3)*45,dy=-(140+random(120));
       animate(star,[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.25},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate('+(j-3)*45+'deg)'}],850).then(()=>star.remove());
     }
   }
 }
 const eggContent=[
 ['黃金卡上桌','虎爛哥的黃金守則：接下一個新任務前，請主管選一件可以暫停的舊任務。'],
 ['消失的第七人','六個人參加會議，紀錄上卻寫著「全體七人同意」。第七個人是誰？隔天，休假中的你收到信，專案負責人那一欄寫著你的名字。'],
 ['向上管理的三杯茶','第一杯問成果：「您希望最後看到什麼？」第二杯談界線：「哪些事我能直接決定？」第三杯約時間：「週三帶第一版來，您方便嗎？」'],
 ['黑金密令','真正能讓會議延期的人，有時是那位負責排會議、知道所有人行程的助理。留心誰能調動別人的時間。'],
 ['虎王限定','連虎王都需要盟友。第 106 號限定卡「談判留白」已送入收藏冊。'],
 ['潛規則偵查','想知道誰有否決權？回頭找一個全員舉手贊成、最後卻沒有執行的案子。問問它停在哪一道程序。'],
 ['限時救火？先別急。','面對主管、同事和自己的三方利益，選兩次，看看你的決定會把故事帶到哪裡。']
 ];
 function egg(id){
   const i=events.findIndex(e=>e[0]===id);
   if(i<0||!S.seen.includes(id))return;
   const [name,text]=eggContent[i];
   show(events[i][1],'<div class="dk-paper"><svg class="dk-icon" viewBox="0 0 100 100"><use href="#qg-'+id+'"/></svg><h3>'+name+'</h3><p>'+text+'</p></div>'+button(i===6?'case':i===4?'card-105':'album',i===6?'挑戰政治地雷':i===4?'查看限定卡':'查看收藏冊'));
 }
 let filter='all';
 const costs=[2,3,4,6,8];
 function album(){
   const filtered=cards.filter(c=>filter==='all'||(filter==='owned'?S.owned.includes(c.i):filter==='missing'?!S.owned.includes(c.i):c.tier===Number(filter)));
   show('我的收藏冊 · '+S.owned.length+' / 108','<div class="dk-line"><b>餃子點數 '+S.points+' 點</b><select aria-label="篩選收藏卡">'+['all','owned','missing','0','1','2','3','4'].map((val,i)=>'<option value="'+val+'" '+(filter===val?'selected':'')+'>'+['全部卡片','已收藏','尚未收藏',...rarity][i]+'</option>').join('')+'</select></div><p class="dk-fine">重複卡換 1 點。點選未收藏的卡，用 2 至 8 點兌換。虎王限定卡需轉出三隻老虎。</p><b>三連彩蛋 · '+S.seen.length+' / 7</b><div class="dk-eggs">'+events.map(([id,label])=>'<button type="button" data-dk="egg-'+id+'" '+(S.seen.includes(id)?'':'disabled')+'><svg viewBox="0 0 100 100"><use href="#qg-'+id+'"/></svg>'+label+'</button>').join('')+'</div><div class="dk-grid">'+(filtered.map(c=>'<button type="button" class="dk-t'+c.tier+'" data-dk="card-'+c.i+'"><small>'+c.num+' · '+rarity[c.tier]+'</small><b>'+(S.owned.includes(c.i)?c.name:c.i===105?'虎王限定':'未收藏')+'</b></button>').join('')||'<p>目前沒有符合的卡片。</p>')+'</div>');
   sheet.querySelector('select').onchange=e=>{filter=e.target.value;album()};
 }
 function card(i){
   const c=cards[i],have=S.owned.includes(i),price=costs[c.tier];
   const ref=items.find(row=>row[2]===c.k);
   show('職場卡 · '+c.num+' / 108','<div class="dk-paper dk-t'+c.tier+'"><b>'+rarity[c.tier]+'卡　／　'+c.theme+'</b>'+
     (have?'<h3>'+c.name+'</h3>'+(ref?'<blockquote>「'+esc(ref[0])+'」</blockquote><small>《職場政治學》 '+esc(ref[1])+'</small>':'')+'<p><b>遊戲解讀</b><br>'+c.note+'</p>':'<h3>尚未收藏</h3><p>'+(i===105?'轉出三隻老虎即可獲得。':'兌換需要 '+price+' 點，目前有 '+S.points+' 點。')+'</p>')+'</div>'+
     (!have&&i!==105&&S.points>=price?button('redeem-'+i,'用 '+price+' 點兌換這張卡'):'')+button('album','回收藏冊','dk-plain'));
 }
 function challenge(){
   const i=S.caseIdx,[name,story,choices]=cases[i];
   show('職場生存挑戰 · 1 / 2','<h3>'+name+'</h3><p>'+story+'</p><div class="dk-answers">'+choices.map(([label],j)=>button('answer-'+j,String.fromCharCode(65+j)+'　'+label)).join('')+'</div><p class="dk-fine">兩次選擇決定結局。完成一局加 2 XP，完成三局解鎖動物人格。</p>');
 }
 function follow(j){
   const [name,,choices]=cases[S.caseIdx],row=choices[j];
   show('職場生存挑戰 · 2 / 2','<h3>'+name+'</h3><small>你選了「'+row[0]+'」</small><p>'+row[2]+'</p><div class="dk-answers">'+button('finish-'+j+'-3',row[3])+button('finish-'+j+'-6',row[6])+'</div>');
 }
 const sign=x=>x>0?'+'+x:String(x);
 function finish(j,k){
   const ix=S.caseIdx,row=cases[ix][2][j],a=row[1],b=row[k+1],old=level();
   S.scores[a]++;S.scores[b]++;
   S.path.push(a,b);S.path=S.path.slice(-12);
   S.games++;S.xp+=2;S.caseIdx=(ix+1)%cases.length;
   save();refresh();
   show('挑戰完成 · +2 XP','<h3>'+row[k]+'</h3><p>'+row[k+2]+'</p><div class="dk-metrics">'+metrics.map((key,i)=>'<span>'+key+' <b>'+sign(styles[a][2][i]+styles[b][2][i])+'</b></span>').join('')+'</div><p class="dk-fine">本局情境模擬，政治風險愈低愈好。'+(old!==level()?'恭喜升級為'+ranks[level()]+'！':'')+'</p>'+button('profile',S.games>=3?'看我的人格':'動物人格 '+S.games+' / 3')+button('retry-'+ix,'重選這一題','dk-plain')+button('case','下一個故事','dk-plain'));
 }
 const profileLines=()=>{
   const top=S.path.slice().reverse().find(i=>S.scores[i]===Math.max(...S.scores))??S.scores.indexOf(Math.max(...S.scores));
   const [animal,desc]=styles[top];
   return ['我的職場動物人格',animal+'型',desc,...metrics.map((label,i)=>{
     const sum=S.scores.reduce((sum,n,j)=>sum+n*styles[j][2][i],0);
     return label+'　'+Math.round(50+sum*15/(S.games*2))+' / 100';
   })];
 };
 function profile(){
   if(S.games<3)return show('動物人格 · '+S.games+' / 3','<h3>你是猛虎，還是老狐狸？</h3><p>再完成 '+(3-S.games)+' 局挑戰，依你的選擇解鎖六種動物人格之一。拉霸的手氣不會影響結果。</p>'+button('case','開始挑戰'));
   const [,name,desc,...lines]=profileLines();
   show('我的動物人格','<div class="dk-paper"><small>累計 '+S.games+' 局　／　'+S.games*2+' 次選擇</small><h3>'+name+'</h3><p>'+desc+'</p><div class="dk-metrics">'+lines.map(t=>'<span>'+t+'</span>').join('')+'</div></div><p class="dk-fine">依歷次選擇計算的趣味遊戲分數。政治風險愈低愈好。與本站正式量表分開，沒有心理測驗效力。</p>'+shareTools('profile')+button('case','繼續挑戰','dk-plain'));
 }
 const url='https://officepolitics.com.tw/#quotes';
 const shareTools=type=>button('poster-'+type,'製作分享圖卡')+button('link-'+type,'複製分享文字','dk-plain');
 const linesFor=type=>type==='daily'?dailyLines():profileLines();
 const shareText=type=>linesFor(type).join('\n')+'\n趣味遊戲 · 來玩《職場餃滑王》\n'+url;
 async function link(type,el){
   const text=shareText(type);
   try{await navigator.clipboard.writeText(text);el.textContent='已複製文字與連結'}
   catch{
     const box=document.createElement('textarea');
     box.value=text;box.readOnly=true;box.rows=6;box.setAttribute('aria-label','分享文字');
     el.replaceWith(box);box.select();
   }
 }
 async function poster(type){
   const [tag,headline,desc,...rows]=linesFor(type);
   const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
   const g=cv.getContext('2d');
   const paint=(s,x,y,size,col='#143f36',align='center')=>{
     g.fillStyle=col;g.font='bold '+size+'px system-ui, sans-serif';g.textAlign=align;
     g.fillText(s,x,y,930);
   };
   const wrap=(s,y,size,width)=>{
     let line='';
     g.font='bold '+size+'px system-ui, sans-serif';
     for(const ch of s){
       if(g.measureText(line+ch).width>width){paint(line,540,y,size);line='';y+=size*1.45}
       line+=ch;
     }
     paint(line,540,y,size);return y;
   };
   g.fillStyle='#113d34';g.fillRect(0,0,1080,1350);
   g.strokeStyle='#deb363';g.lineWidth=4;g.strokeRect(30,30,1020,1290);
   paint('《職場政治學》  ×  職場餃滑王',540,106,42,'#ffd682');
   g.fillStyle='#fff4d9';g.fillRect(72,359,936,764);
   try{
     const svg=find('.qg-tiger').cloneNode(true);
     svg.querySelectorAll('.qg-happy,.qg-mouth,.dk-dress').forEach(n=>n.remove());
     svg.setAttribute('width','600');svg.setAttribute('height','270');
     const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
     await img.decode();g.drawImage(img,240,132,600,270);
   }catch{paint('虎 爛 哥',540,269,62,'#fff4d9')}
   paint(tag,540,470,38,'#8b4929');
   paint(headline,540,576,headline.length>10?59:82);
   const y=wrap(desc,666,40,840);
   rows.forEach((s,i)=>wrap(s,y+90+i*58,36,830));
   paint('趣味遊戲  ·  來抽你的職場金句',540,1206,39,'#fff4d9');
   paint('officepolitics.com.tw/#quotes',540,1271,33,'#ffda8f');
   if(!modal.open)return;
   const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
   if(!modal.open||!blob)return;
   const data=cv.toDataURL('image/png'),href=URL.createObjectURL(blob);
   modal.addEventListener('close',()=>URL.revokeObjectURL(href),{once:true});
   show('分享圖卡','<img class="dk-poster" src="'+data+'" alt="'+esc(linesFor(type).join('，'))+'"><div class="dk-line"><a href="'+href+'" download="職場餃滑王-'+(type==='daily'?'今日籤':'動物人格')+'.png">下載 PNG</a>'+button('link-'+type,'複製分享文字','dk-plain')+'</div><p class="dk-fine" role="status">也可以長按或右鍵儲存圖片。分享至社群時貼上文字與遊戲連結。</p>');
   const bar=sheet.querySelector('.dk-line');
   if(window.ClipboardItem&&navigator.clipboard?.write){
     const imageCopy=document.createElement('button');imageCopy.type='button';imageCopy.textContent='複製圖片';
     imageCopy.onclick=async()=>{
       try{
         await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
         imageCopy.textContent='已複製圖片';
       }catch{
         sheet.querySelector('[role=status]').textContent='瀏覽器沒有開放圖片剪貼簿。請長按或右鍵儲存圖片。';
       }
     };
     bar.append(imageCopy);
   }
   if(navigator.canShare&&navigator.share){
     const file=new File([blob],'職場餃滑王.png',{type:'image/png'});
     const payload={files:[file],text:shareText(type)};
     if(!navigator.canShare(payload))return;
     const native=document.createElement('button');native.type='button';native.textContent='分享圖卡';
     native.onclick=()=>navigator.share(payload).catch(()=>{});
     bar.prepend(native);
   }
 }
 function action(e){
   const el=e.target.closest('button[data-dk]');
   if(!el||busy)return;
   const [what,x,y]=el.dataset.dk.split('-');
   switch(what){
     case 'close':modal.close();break;
     case 'pet':pet();break;
     case 'daily':daily();break;
     case 'feed':modal.close();spin().then(daily);break;
     case 'egg':egg(x);break;
     case 'album':album();break;
     case 'card':card(+x);break;
     case 'redeem':{
       const c=cards[+x],cost=costs[c.tier];
       if(c.i!==105&&!S.owned.includes(c.i)&&S.points>=cost){S.points-=cost;give(c);save();refresh()}
       card(c.i);break;
     }
     case 'retry':S.caseIdx=+x;challenge();break;
     case 'case':challenge();break;
     case 'answer':follow(+x);break;
     case 'finish':finish(+x,+y);break;
     case 'profile':profile();break;
     case 'poster':poster(x);break;
     case 'link':link(x,el);break;
   }
 }
 board.addEventListener('click',action);modal.addEventListener('click',action);
 say.textContent=S.round?S.name+'等你開飯！':'新人報到？先吃顆餃子壓壓驚。';
 refresh();
})();
