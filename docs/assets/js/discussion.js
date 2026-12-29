window.mountDiscussion = (root, thread) => {
  const live = location.origin === 'https://officepolitics.com.tw';
  const endpoint = 'https://office-politics-visits-27.lu0924p.chatgpt.site/comments/' + encodeURIComponent(thread);
  root.innerHTML = `
    <div class="disc-top"><h2>讀者留言</h2><span class="hint" data-total></span></div>
    <p>讀完這篇文章，哪個觀點讓你想起自己的職場經驗？</p>
    <form>
      <label for="disc-name">暱稱</label>
      <input id="disc-name" name="nickname" required maxlength="24" autocomplete="off" placeholder="公開顯示的名字">
      <div class="disc-label"><label for="disc-message">留言內容</label><output for="disc-message" aria-live="off">0 / 600</output></div>
      <textarea id="disc-message" name="message" required maxlength="600" placeholder="分享你的觀點，或提出不同的看法。" aria-describedby="disc-note"></textarea>
      <p class="hint" id="disc-note"></p>
      <div class="disc-action"><span class="feedback" role="status"></span><button type="submit"></button></div>
    </form>
    <div class="messages" aria-live="polite"></div>`;
  const $ = s => root.querySelector(s);
  const form = $('form'), name = $('#disc-name'), message = $('textarea');
  const feedback = $('.feedback'), submit = $('button'), list = $('.messages');
  const count = $('[data-total]');
  const preview = !live;
  const normal = '送出留言';
  const resetLabel = () => submit.textContent = preview ? '預覽留言' : normal;
  resetLabel();
  $('#disc-note').textContent = preview
    ? '預覽模式，留言只在本頁顯示，不會送出或儲存。'
    : '送出後，本站會儲存暱稱、留言、文章識別碼與時間。暱稱、留言和時間會立即公開。請勿填寫個資或可辨識他人的細節。';
  const item = row => {
    const card = document.createElement('article');
    card.className = 'comment';
    const author = document.createElement('strong'), date = document.createElement('time'), text = document.createElement('p');
    author.textContent = row.nickname;
    date.dateTime = row.at;
    date.textContent = new Date(row.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'short'});
    text.textContent = row.message;
    card.append(author,date,text);
    for(const reply of row.replies||[]){
      const box=document.createElement('div'), badge=document.createElement('span');
      const name=document.createElement('strong'), time=document.createElement('time'), body=document.createElement('p');
      box.className='op-response';
      badge.textContent=reply.signature==='author'?'作者回覆':'官方回覆';
      name.textContent=reply.name;
      time.dateTime=reply.at;
      time.textContent=new Date(reply.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'short'});
      body.textContent=reply.message;
      box.append(badge,name,time,body);
      card.append(box);
    }
    return card;
  };
  const options = {credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'};
  async function load() {
    if(preview) return;
    try {
      list.textContent = '正在讀取留言…';
      const response = await fetch(endpoint,{...options,signal:AbortSignal.timeout(12000)});
      if(!response.ok) throw Error();
      const {comments} = await response.json();
      list.replaceChildren(...comments.map(item));
      count.textContent = comments.length + ' 則留言';
      if(!comments.length) list.textContent = '目前還沒有公開留言。';
    } catch {
      count.textContent = '';
      const retry = document.createElement('button');
      retry.type='button';retry.textContent='重新讀取';retry.onclick=load;
      list.replaceChildren('留言暫時無法載入。 ',retry);
    }
  }
  message.oninput = () => $('output').textContent = message.value.length + ' / 600';
  const show = (msg,error=false) => {feedback.textContent=msg;feedback.classList.toggle('error',error)};
  form.onsubmit = async event => {
    event.preventDefault();
    if(submit.disabled) return;
    const nickname=name.value.trim(),body=message.value.trim();
    if(!nickname||!body){show('請填寫暱稱和留言內容。',true);(!nickname?name:message).focus();return}
    if(preview){
      list.replaceChildren(item({nickname,message:body,at:new Date().toISOString()}));
      show('這是預覽，尚未送出。');return;
    }
    submit.disabled=name.disabled=message.disabled=true;submit.textContent='送出中…';show('');
    try {
      const response=await fetch(endpoint,{...options,method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({nickname,message:body}),signal:AbortSignal.timeout(15000)});
      const result=await response.json();
      if(!response.ok||!result.accepted) {
        show(result.error||'暫時無法送出，請稍後重試。',true);return;
      }
      form.reset();message.oninput();show('留言已公開。');await load();
    } catch {
      show('暫時無法確認送出結果，已保留文字，請稍後再試。',true);
    } finally {
      submit.disabled=name.disabled=message.disabled=false;resetLabel();
    }
  };
  load();
};
