// Map historical essays and notes to the same article fields as new stories.
(() => {
  const data=window.V1_CONTENT;
  const revision='&v=essays1';
  const text=html=>{
    const t=document.createElement('template');
    t.innerHTML=html||'';
    return t.content.textContent;
  };
  const essays=data.recommendations.map((x,i)=>{
    const threadId=data.articleKeys.recommendations[i];
    const name=text(x.name),role=text(x.role),title=text(x.title),body=text(x.bodyHtml);
    const words=x.words??[...body.replace(/\s/gu,'')].length;
    return {...x,threadId,name,role,title,type:'essay',body,
      byline:[name,role].filter(Boolean).join('｜'),
      excerpt:x.summary||text(x.quote),readId:(x.legacyNote?'note-':'essay-')+threadId,
      words,minutes:Math.max(1,Math.ceil(words/300)),initialViews:0};
  });
  window.OPRecommendations={essay:essays};
  if(document.body.dataset.page!=='recommendations')return;
  document.addEventListener('DOMContentLoaded',()=>{
    const {stats,getReads}=window.OPReading;
    function article(x,i){
      const a=document.createElement('a');
      a.className='story recommendation-story';
      a.href='essay-'+encodeURIComponent(x.threadId)+'.html?v='+window.OPReading.opVersion(x.title,x.photo);
      const first=document.createElement(x.photo?'img':'span');
      if(x.photo){
        first.className='insightCover';first.src=x.photo;first.loading='lazy';first.alt='';
      }else{
        first.className='nn';first.textContent=String(i+1).padStart(2,'0');
      }
      const info=document.createElement('span');
      info.innerHTML='<small></small><strong></strong><span class="excerpt"></span>'+stats(x);
      info.querySelector('small').textContent=[x.date?.replaceAll('-','.'),x.byline,x.editorial?'編輯摘要':''].filter(Boolean).join('　·　');
      info.querySelector('strong').textContent=x.title;
      info.querySelector('.excerpt').textContent=x.excerpt||'';
      const mark=document.createElement('b');mark.textContent='↗';mark.setAttribute('aria-hidden','true');
      a.append(first,info,mark);
      return a;
    }
    function list(root,items,label){
      if(!items.length)return;
      const filters=document.createElement('div');
      filters.className='filters insight-filters';
      const results=document.createElement('div');
      const years=document.createElement('select');
      years.setAttribute('aria-label',label+'年份');
      years.add(new Option('全部年份',''));
      for(const year of new Set(items.map(x=>x.date?.slice(0,4)).filter(Boolean))){
        years.add(new Option(year,year));
      }
      if(years.options.length>1)filters.append(years);
      const search=document.createElement('input');
      search.type='search';search.placeholder='搜尋篇名、作者或關鍵字';search.setAttribute('aria-label','搜尋'+label);
      filters.append(search);root.append(filters,results);
      const render=()=>{
        const year=years.value;
        const q=search.value.trim().toLowerCase();
        const found=items.filter(x=>(!year||x.date?.startsWith(year))&&
          [x.title,x.byline,x.excerpt,x.body].join(' ').toLowerCase().includes(q));
        results.replaceChildren(...found.map(article));
        if(!found.length)results.textContent='目前沒有符合的文章。';
      };
      filters.oninput=render;filters.onchange=render;render();
    }
    list(document.querySelector('[data-recommendation-list]'),essays,'專文推薦');
    getReads();
  });
})();
