// Each post has a static head. Use the current reader UI and versioned scripts
// without duplicating every navigation change in hundreds of article files.
(async () => {
  const fallback = document.querySelector('main a').href;
  try {
    const url = new URL('read.html', location.href);
    url.searchParams.set('shell', new URLSearchParams(location.search).get('_opv') || Math.floor(Date.now()/30000));
    const res = await fetch(url, {cache:'no-store', redirect:'error'});
    if (!res.ok) throw Error();
    const doc = new DOMParser().parseFromString(await res.text(),'text/html');
    if (doc.body.dataset.page !== 'read' || !doc.querySelector('#reading')) throw Error();
    for (const style of doc.head.querySelectorAll('link[rel=stylesheet], style')) document.head.append(style);
    const scripts = [...doc.head.querySelectorAll('script[src]')];
    if (!scripts.some(s => s.getAttribute('src').startsWith('assets/js/reader.js?'))) throw Error();
    document.body.replaceWith(doc.body);
    await Promise.all(scripts.map(original => new Promise((resolve,reject) => {
      const script = document.createElement('script');
      const path = original.getAttribute('src');
      if (!/^assets\/js\/[a-z-]+\.js\?v=[a-zA-Z0-9_-]+$/.test(path)) return reject();
      script.async = false;
      script.onload = resolve;
      script.onerror = reject;
      Object.assign(script.dataset,original.dataset);
      script.src = path;
      document.head.append(script);
    })));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch {
    location.replace(fallback);
  }
})();
