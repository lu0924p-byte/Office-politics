(() => {
  const content = window.V1_CONTENT;
  const list = document.querySelector('[data-recommendation-list]');
  if (list && content?.recommendations) {
    list.innerHTML = content.recommendations.map((item, index) => `
      <details class="editorial-details recommendation-detail">
        <summary>
          <span class="detail-no">${String(index + 1).padStart(2, '0')}</span>
          <span class="detail-title">
            <strong>${item.title}</strong>
            ${index === 4
              ? `<span class="recommendation-credit recommendation-credit--stack">${item.name}｜<span>${item.role}</span></span>`
              : `<span class="recommendation-credit">${item.name}｜${item.role}</span>`}
          </span>
          <span class="detail-icon" aria-hidden="true"></span>
        </summary>
        <div class="detail-body">
          <blockquote class="detail-pull">${item.quote}</blockquote>
          <div class="prose">${item.bodyHtml}</div>
        </div>
      </details>`).join('');
  }

  const endorsers = document.querySelector('[data-endorser-list]');
  if (endorsers && content?.endorsers) {
    const attachWritings = function attachPhrase(card,person){
  const line=document.createElement('div');
  line.className='endorser-heading';
  const name=card.querySelector('strong');
  const button=document.createElement('button');
  button.type='button';
  button.textContent='推薦短語';
  button.disabled=!person.shortNote;
  button.setAttribute('aria-label',person.name+'的推薦短語'+(button.disabled?'（尚未刊登）':''));
  line.append(name,button);
  card.prepend(line);
  if(button.disabled){button.title='尚未刊登';return}
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click',()=>{
    const dialog=document.getElementById('modal');
    dialog.innerHTML='<div class="dhead"><span>聯名推薦　／　推薦短語</span><button type="button" aria-label="關閉">×</button></div><div class="dtext endorser-reading"><h2 id="writing-title"></h2><div class="meta"></div><p></p></div>';
    dialog.querySelector('h2').textContent=person.shortNoteTitle||person.name+'的推薦短語';
    dialog.querySelector('.meta').textContent=person.name+'｜'+person.role.replace(/\n/g,' ');
    dialog.querySelector('p').textContent=person.shortNote+(person.truncated?'…':'');
    if(person.shortNoteLink&&/^https?:\/\//i.test(person.shortNoteLink)){
      const link=document.createElement('a');
      link.href=person.shortNoteLink;
      link.textContent='閱讀原文 ↗';
      link.target='_blank';
      link.rel='noopener noreferrer';
      dialog.querySelector('.dtext').append(link);
    }
    dialog.setAttribute('aria-labelledby','writing-title');
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.showModal();
    dialog.scrollTop=0;
  });
};
    for(const item of content.endorsers){
      const card=document.createElement('article');
      card.className='endorser-entry';
      const name=document.createElement('strong'),role=document.createElement('span');
      name.textContent=item.name;
      role.textContent=item.role;
      card.append(name,role);
      attachWritings(card,item);
      endorsers.append(card);
    }
  }
})();
