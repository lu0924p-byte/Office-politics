(() => {
  for(const group of ['recommendations','endorsers']){
    const data=window.V1_CONTENT;
    data[group].forEach((item,i)=>item.threadId=data.articleKeys[group][i]);
  }
  const {recommendations, endorsers} = window.V1_CONTENT;
  const list = document.querySelector('[data-recommendation-list]');
  const people = document.querySelector('[data-endorser-list]');
  for (const [i, x] of recommendations.entries()) {
    const a = document.createElement('a');
    a.className = 'essay-link';
    a.href = 'read.html?essay=' + encodeURIComponent(x.threadId);
    a.innerHTML = '<span class="detail-no"></span><span class="detail-title"><strong></strong><span></span></span><span class="read-label">閱讀全文</span>';
    a.firstChild.textContent = String(i + 1).padStart(2, '0');
    a.querySelector('strong').innerHTML = x.title;
    a.querySelector('.detail-title span').innerHTML = x.name + '｜' + x.role;
    list.append(a);
  }
  for (const x of endorsers) {
    const card = document.createElement('article');
    card.className = 'endorser-entry';
    const head = document.createElement('div');
    head.className = 'endorser-heading';
    const name = document.createElement('strong');
    name.textContent = x.name;
    const role = document.createElement('span');
    role.textContent = x.role;
    head.append(name);
    if (x.shortNote) {
      const link = document.createElement('a');
      link.textContent = '推薦短語';
      link.className = 'phrase-link';
      link.href = 'read.html?note=' + encodeURIComponent(x.threadId);
      link.setAttribute('aria-label', '閱讀' + x.name + '的推薦短語');
      head.append(link);
    }
    card.append(head, role);
    people.append(card);
  }
})();
