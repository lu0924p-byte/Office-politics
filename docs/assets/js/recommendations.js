// Map historical essays and notes to the same article fields as new stories.
(() => {
  const data=window.V1_CONTENT;
  const revision='&v=recnav1';
  const text=html=>{
    const t=document.createElement('template');
    t.innerHTML=html||'';
    return t.content.textContent;
  };
  const rows=(group,note)=>data[group].map((x,i)=>{
    const threadId=data.articleKeys[group][i];
    const summary=note&&x.shortNoteTitle==='LinkedIn 社群心得・編輯摘要';
    const name=note?x.name:text(x.name),role=note?x.role:text(x.role);
    const title=note?(!summary&&x.shortNoteTitle||name+'的聯名推薦'):text(x.title);
    const body=note?x.shortNote:text(x.bodyHtml);
    const words=x.words??[...(body||'').replace(/\s/gu,'')].length;
    const type=note?'note':'essay';
    return {...x,threadId,name,role,title,type,body,editorial:summary,
      byline:[name,role].filter(Boolean).join('｜'),
      excerpt:x.summary||(note?body?.slice(0,130):text(x.quote)),
      readId:type+'-'+threadId,words,minutes:Math.max(1,Math.ceil(words/300)),initialViews:0};
  });
  const essays=rows('recommendations',false),people=rows('endorsers',true);
  window.OPRecommendations={essay:essays,note:people.filter(x=>x.shortNote)};
  const params=new URLSearchParams(location.search);
  const listing=document.body.dataset.page==='recommendations';
  const type=listing?params.get('type'):params.has('essay')?'essay':params.has('note')?'note':null;
  if(type==='essay'||type==='note'){
    const menu=document.querySelector('#nav .rec-menu');
    const selected=menu?.querySelector('a[href$="type='+type+'"]');
    if(selected){
      menu.querySelector('summary').classList.add('here');
      selected.classList.add('here');
      selected.setAttribute('aria-current','page');
    }
    if(listing){
      document.querySelector('section[aria-labelledby="articles-title"]').hidden=type==='note';
      document.querySelector('#endorsers').hidden=type==='essay';
      if(type==='note'){
        document.title='聯名推薦｜世安哥的 職場政治學';
        document.querySelector('.page-hero .eyebrow').textContent='聯名推薦　ENDORSEMENTS';
      }
    }
  }
  if(!listing)return;
  document.addEventListener('DOMContentLoaded',()=>{
    const {stats,getReads}=window.OPReading;
    function article(x,i){
      const a=document.createElement('a');
      a.className='story recommendation-story';
      a.href='read.html?'+x.type+'='+encodeURIComponent(x.threadId)+revision;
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
    const directory=document.querySelector('[data-endorser-list]');
    const notes=document.createElement('div');
    notes.className='recommendation-notes';
    directory.before(notes);
    list(notes,window.OPRecommendations.note,'聯名推薦');
    for(const x of people){
      const card=document.createElement('article');
      card.className='endorser-entry';
      const head=document.createElement('div');head.className='endorser-heading';
      const name=document.createElement('strong');name.textContent=x.name;
      const role=document.createElement('span');role.textContent=x.role;
      head.append(name);
      if(x.shortNote){
        const link=document.createElement('a');
        link.textContent=x.editorial||x.truncated?'閱讀摘要':'閱讀全文';
        link.className='phrase-link';
        link.href='read.html?note='+encodeURIComponent(x.threadId)+revision;
        link.setAttribute('aria-label',link.textContent+'，'+x.name+'的聯名推薦');
        head.append(link);
      }
      card.append(head,role);directory.append(card);
    }
    getReads();
  });
})();
