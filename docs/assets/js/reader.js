// Included on read.html only. Keep URLs tied to records even after reordering.
(() => {
  for(const group of ['recommendations','endorsers']){
    const data=window.V1_CONTENT;
    data[group].forEach((item,i)=>item.threadId=data.articleKeys[group][i]);
  }
  const {shareBar,readFull,stats,getReads,recordReading}=window.OPReading;
  const query=new URLSearchParams(location.search);
  const root=document.getElementById('main-content');
  const type=query.has('essay')?'essay':query.has('note')?'note':'article';
  const isPost=type==='article', isNote=type==='note';
  const label=isPost?'跨界洞見':isNote?'聯名推薦':'專文推薦';
  const group=isPost?window.OP_CATALOG.posts.filter(x=>!x.hide):
    isNote?window.V1_CONTENT.endorsers.filter(x=>x.shortNote):window.V1_CONTENT.recommendations;
  const id=x=>isPost?x.readId:x.threadId;
  const address=x=>'read.html?'+type+'='+encodeURIComponent(id(x));
  const row=group.find(x=>id(x)&&id(x)===query.get(type));
  const topic=query.get('topic');
  const back=isPost?'posts.html'+(topic?'?topic='+encodeURIComponent(topic):''):'recommendations.html#'+(isNote?'endorsers':'articles-title');
  const link=(href,text)=>{const a=document.createElement('a');a.href=href;a.textContent=text;return a};
  const heading=root.querySelector('h1');
  const category=root.querySelector('.read-kicker');
  category.prepend(link(back,'返回'+label));
  if(!row){
    document.title=heading.textContent='這篇文章目前無法開啟';
    category.lastElementChild.remove();
    root.querySelector('#reading').replaceChildren();
    return;
  }
  const decode=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};
  const title=isNote?row.name+'的推薦短語':isPost?row.title:decode(row.title);
  const by=isPost?[row.byline,row.series,row.date]:isNote?[row.name,row.role,row.shortNoteTitle]:[decode(row.name),decode(row.role)];
  document.title=title+'｜'+label+'｜職場政治學';
  heading.textContent=title;
  const url='https://officepolitics.com.tw/'+address(row);
  const canonical=document.createElement('link');canonical.rel='canonical';canonical.href=url;document.head.append(canonical);
  const desc=document.querySelector('meta[name=description]');
  desc.content=(row.shortNote||row.quote||row.body||title).slice(0,150);
  const credit=root.querySelector('.read-by');
  credit.textContent=by.filter(Boolean).join(' ｜ ');
  if(isPost){credit.insertAdjacentHTML('afterend',stats(row));getReads()}
  const area=root.querySelector('.read-body');
  const discussion=document.getElementById('discussion');
  if(row.quote){
    const quote=document.createElement('blockquote');quote.className='detail-pull';
    quote.textContent=decode(row.quote);area.append(quote);
  }
  const sharing={...row,title,permalink:url};
  if(isPost)credit.parentElement.append(shareBar(sharing));
  if(isPost&&row.story){
    readFull(row,area);
  }else{
    const body=document.createElement('article');body.className='full-story';
    if(isNote)body.textContent=row.shortNote+(row.truncated?'…':'');
    else if(isPost)body.textContent=row.body;
    else body.innerHTML=row.bodyHtml;
    area.append(body);
    if(isPost)recordReading(row,body);
  }
  const external=isNote?row.shortNoteLink:isPost?row.link:null;
  if(/^https?:\/\//i.test(external||'')){
    const a=link(external,isNote?'閱讀原文':'延伸閱讀');
    a.target='_blank';a.rel='noopener noreferrer';a.className='read-source';area.append(a);
  }
  area.append(shareBar(sharing));
  const trail=root.querySelector('.read-next');
  const subset=isPost&&topic&&row.tag===topic?group.filter(x=>x.tag===topic):group;
  const i=subset.indexOf(row);
  const nav=x=>address(x)+(isPost&&topic?'&topic='+encodeURIComponent(topic):'');
  if(i>0)trail.append(link(nav(subset[i-1]),'上一篇'));
  trail.append(link(back,'返回'+label));
  if(i+1<subset.length)trail.append(link(nav(subset[i+1]),'下一篇'));
  window.mountDiscussion(discussion,type+'-'+id(row));
})();
