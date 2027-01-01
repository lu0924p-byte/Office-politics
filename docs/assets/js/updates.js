// Runs only on the published site. The editor's preview is pinned to a draft.
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || location.hostname !== 'officepolitics.com.tw' || top !== self) return;
  const { page, release } = script.dataset;
  const address = new URL(location.href);
  const arrived = address.searchParams.get('_opv');
  if (arrived) {
    address.searchParams.delete('_opv');
    history.replaceState(history.state, '', address.href);
  }
  let pending = false, navigating = false, prompt, lastAttempt = 0;
  const active = () => document.visibilityState === 'visible' && navigator.onLine !== false;
  // Only the self-produced AV page has persistent, inline YouTube players.
  // Attach the official API to the existing embeds. Never replace their URLs,
  // pause, seek, or start playback in response to a publication.
  const players = new Map();
  const frames = page === 'av.html' ? [...document.querySelectorAll('iframe.av-youtube')] : [];
  function holdsVideo() {
    for (const [frame, rec] of players) {
      if (!frame.isConnected || !frame.hasAttribute('src')) continue;
      if (rec.hold || rec.startingUntil > Date.now() || (rec.uncertain && (rec.focused || document.activeElement === frame))) return true;
    }
    return false;
  }
  function trackYouTube() {
    for (const frame of frames) {
      const rec = { hold:false, uncertain:true, focused:false };
      players.set(frame, rec);
      // Filtering may unload a frame and later restore it.
      new MutationObserver(() => {
        if (!frame.hasAttribute('src')) {
          rec.hold = rec.focused = false;
          rec.uncertain = true;
        }
      }).observe(frame, { attributes:true, attributeFilter:['src'] });
    }
    // If the API is slow or blocked, keep a reader's interaction safe without
    // permanently blocking idle, lazy-loaded players elsewhere on the page.
    const rememberFocus = () => {
      const rec = players.get(document.activeElement);
      if (rec) {
        rec.focused = true;
        // Do not race the click-to-play transition while the iframe reports its first state.
        rec.startingUntil = Date.now() + 1500;
      }
    };
    window.addEventListener('blur', () => setTimeout(rememberFocus, 0));
    document.addEventListener('focusin', rememberFocus);
    function attach() {
      for (const [frame, rec] of players) {
        if (rec.player || !frame.isConnected) continue;
        function update(state) {
          if (!frame.isConnected || !frame.hasAttribute('src')) return;
          if (state === 1 || state === 2 || state === 3) {
            rec.hold = true;
            rec.uncertain = false;
          } else if (state === 0 || state === 5 || state === -1) {
            if (state === 0) rec.startingUntil = 0;
            const wasHeld = rec.hold;
            rec.hold = false;
            rec.uncertain = false;
            rec.focused = false;
            if (state === 0 || wasHeld || prompt) check(false, true);
          }
        }
        try {
          rec.player = new window.YT.Player(frame, { events:{
            onReady(event) { update(event.target.getPlayerState()); },
            onStateChange(event) { update(event.data); },
            onError() { rec.uncertain = true; }
          }});
        } catch { rec.uncertain = true; }
      }
    }
    if (window.YT?.Player) return attach();
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try { previous?.(); } finally { attach(); }
    };
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    api.async = true;
    document.head.append(api);
  }
  // All topic and year filters use the empty value for "all", even if listed last.
  const busy = () => document.querySelector('dialog[open],input:checked,[contenteditable="true"]:focus') ||
    [...document.querySelectorAll('video,audio')].some(el => !el.paused && !el.ended) ||
    [...document.querySelectorAll('textarea,input:not([type=hidden]):not([type=radio]):not([type=checkbox]),select')]
      .some(el => el.value !== (el.tagName === 'SELECT' ? '' : el.defaultValue)) ||
    [...document.querySelectorAll('[contenteditable="true"]')].some(el => el.textContent.trim()) ||
    (page === 'av.html' && document.querySelector('iframe:not(.av-youtube)')) ||
    (page === 'read.html' && scrollY > 100);
  function remind() {
    const waiting = holdsVideo();
    if (prompt && prompt.disabled === waiting) return;
    prompt?.remove();
    prompt = document.createElement('button');
    prompt.type = 'button';
    prompt.disabled = waiting;
    prompt.textContent = waiting ? '官網有更新，已保留播放進度' : '官網有更新，點此重新載入';
    prompt.style.cssText = 'position:fixed;z-index:99990;right:16px;bottom:24px;max-width:90vw;padding:12px 18px;border:1px solid #ffffff80;border-radius:24px;background:#173e34;color:white;box-shadow:0 4px 18px #0002;font:500 15px/1.5 system-ui;cursor:pointer';
    if (waiting) prompt.style.cursor = 'default';
    else prompt.onclick = () => check(true);
    document.body.append(prompt);
  }
  async function check(manual = false, released = false) {
    if (!active() || pending || navigating || (!manual && !released && Date.now() - lastAttempt < 1000)) return;
    pending = true;
    lastAttempt = Date.now();
    try {
      const options = { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout?.(8000) };
      const res = await fetch('/assets/release.json?check=' + Math.floor(Date.now()/5000), options);
      if (!res.ok) return;
      const target = (await res.json()).pages?.[page];
      if (!/^[0-9a-f]{20}$/.test(target)) return;
      if (target === release) {
        prompt?.remove(); prompt = null;
        return;
      }
      if (!active()) return;
      if (holdsVideo() || (!manual && (busy() || arrived === target))) return remind();
      const url = new URL(location.href);
      url.searchParams.set('_opv', target);
      // During Pages propagation the version file can arrive before the HTML.
      const source = new URL(url);
      if(page==='read.html')source.pathname='/read.html';
      const next = await fetch(source, options);
      if (!next.ok || !(await next.text()).includes('data-release="' + target + '"') || !active()) return;
      if (holdsVideo() || (!manual && busy())) return remind();
      if (manual && busy() && !confirm('重新載入會中斷播放或清除尚未送出的內容。確定更新？')) return;
      navigating = true;
      location.replace(url.href);
    } catch { /* Offline or mid-deploy: leave the current page usable and retry. */ }
    finally { pending = false; }
  }
  const wake = () => check();
  document.addEventListener('visibilitychange', wake);
  for (const event of ['focus','pageshow','online']) window.addEventListener(event, wake);
  if (frames.length) trackYouTube();
  setInterval(wake, 8000);
  wake();
})();
