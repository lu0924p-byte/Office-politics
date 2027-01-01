// Included on read.html only. Keep URLs tied to records even after reordering.
(() => {
  const {shareBar,readFull,stats,getReads}=window.OPReading;
  const query=new URLSearchParams(location.search);
  const route=location.pathname.match(/\/(article|essay)-([a-zA-Z0-9_-]{1,96})\.html$/);
  if(route){
    for(const k of ['note','essay','article'])query.delete(k);
    query.set(route[1],route[2]);
  }
  const root=document.getElementById('main-content');
  const type=query.has('essay')?'essay':query.has('note')?'note':'article';
  const isPost=type==='article', isNote=type==='note';
  const label=isPost?'跨界洞見':'專文推薦';
  const group=isPost?window.OP_CATALOG.posts.filter(x=>!x.hide):
    window.OPRecommendations.essay;
  const id=x=>isPost?x.readId:x.threadId;
  const address=x=>'read.html?'+(isPost?'article':'essay')+'='+encodeURIComponent(id(x));
  const row=group.find(x=>id(x)&&id(x)===query.get(type)&&(!isNote||x.legacyNote));
  const topic=query.get('topic');
  const back=isPost?'posts.html'+(topic?'?topic='+encodeURIComponent(topic):''):'recommendations.html';
  const link=(href,text)=>{const a=document.createElement('a');a.href=href;a.textContent=text;return a};
  const heading=root.querySelector('h1');
  const category=root.querySelector('.read-kicker');
  category.prepend(link(back,'返回'+label));
  if(!row){
    heading.textContent='這篇文章目前無法開啟';
    document.title=heading.textContent+'｜世安哥的 職場政治學';
    category.lastElementChild.remove();
    root.querySelector('#reading').replaceChildren();
    return;
  }
  const title=row.title;
  const by=[row.byline,isPost?row.series:'',row.editorial?'編輯摘要':'',row.date];
  document.title=title+'｜'+label+'｜世安哥的 職場政治學';
  heading.textContent=title;
  const path=(isPost?'article-':'essay-')+encodeURIComponent(id(row))+'.html';
  const direct='https://officepolitics.com.tw/'+path;
  const permalink=direct+'?v='+window.OPReading.opVersion(title,row.photo);
  const canonical=document.querySelector('link[rel="canonical"]')||document.createElement('link');
  canonical.rel='canonical';canonical.href=direct;document.head.append(canonical);
  if(location.origin==='https://officepolitics.com.tw'){
    const current=new URL(permalink);
    if(topic)current.searchParams.set('topic',topic);
    if(query.has('_opv'))current.searchParams.set('_opv',query.get('_opv'));
    current.hash=location.hash;
    history.replaceState(history.state,'',current);
  }
  const desc=document.querySelector('meta[name=description]');
  desc.content=(row.excerpt||row.body||title).slice(0,150);
  const credit=root.querySelector('.read-by');
  credit.textContent=by.filter(Boolean).join(' ｜ ');
  credit.insertAdjacentHTML('afterend',stats(row));getReads();
  const area=root.querySelector('.read-body');
  const discussion=document.getElementById('discussion');
  const revision=isPost?'':'&v=articles5';
  const sharing={...row,title,permalink};
  credit.parentElement.append(shareBar(sharing));
  readFull(row,area);
  const external=row.link;
  if(/^https?:\/\//i.test(external||'')){
    const a=link(external,row.legacyNote?'原始連結｜閱讀原文':'延伸閱讀');
    if(row.legacyNote){
      const host=new URL(external).hostname.replace(/^www\./,'');
      const source=host==='vocus.cc'?'方格子':host;
      a.textContent='原始連結｜'+source;
      a.setAttribute('aria-label','另開新分頁閱讀'+row.name+'的原文（'+source+'）');
      a.style.cssText='display:inline-block;margin:1.25em 0 .25em;font-weight:700;overflow-wrap:anywhere';
    }
    a.target='_blank';a.rel='noopener noreferrer';a.className='read-source';area.append(a);
  }
  area.append(shareBar(sharing));
  const trail=root.querySelector('.read-next');
  const subset=isPost&&topic&&row.tag===topic?group.filter(x=>x.tag===topic):group;
  const i=subset.indexOf(row);
  const nav=x=>address(x)+revision+(isPost&&topic?'&topic='+encodeURIComponent(topic):'');
  if(i>0)trail.append(link(nav(subset[i-1]),'上一篇'));
  trail.append(link(back,'返回'+label));
  if(i+1<subset.length)trail.append(link(nav(subset[i+1]),'下一篇'));
  window.mountDiscussion(discussion,isPost?'article-'+id(row):row.readId);
})();
