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
  // All topic and year filters use the empty value for "all", even if listed last.
  const busy = () => document.querySelector('dialog[open],input:checked,[contenteditable="true"]:focus') ||
    [...document.querySelectorAll('video,audio')].some(el => !el.paused && !el.ended) ||
    [...document.querySelectorAll('textarea,input:not([type=hidden]):not([type=radio]):not([type=checkbox]),select')]
      .some(el => el.value !== (el.tagName === 'SELECT' ? '' : el.defaultValue)) ||
    [...document.querySelectorAll('[contenteditable="true"]')].some(el => el.textContent.trim()) ||
    (page === 'av.html' && document.querySelector('iframe')) ||
    (page === 'read.html' && scrollY > 100);
  function remind() {
    if (prompt) return;
    prompt = document.createElement('button');
    prompt.type = 'button';
    prompt.textContent = '官網有更新，點此重新載入';
    prompt.style.cssText = 'position:fixed;z-index:99990;right:16px;bottom:24px;max-width:90vw;padding:12px 18px;border:1px solid #ffffff80;border-radius:24px;background:#173e34;color:white;box-shadow:0 4px 18px #0002;font:500 15px/1.5 system-ui;cursor:pointer';
    prompt.onclick = () => check(true);
    document.body.append(prompt);
  }
  async function check(manual = false) {
    if (!active() || pending || navigating || (!manual && Date.now() - lastAttempt < 1000)) return;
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
      if (!manual && (busy() || arrived === target)) return remind();
      const url = new URL(location.href);
      url.searchParams.set('_opv', target);
      // During Pages propagation the version file can arrive before the HTML.
      const next = await fetch(url, options);
      if (!next.ok || !(await next.text()).includes('data-release="' + target + '"') || !active()) return;
      if (!manual && (busy() || !active())) return remind();
      if (manual && busy() && !confirm('重新載入會中斷播放或清除尚未送出的內容。確定更新？')) return;
      navigating = true;
      location.replace(url.href);
    } catch { /* Offline or mid-deploy: leave the current page usable and retry. */ }
    finally { pending = false; }
  }
  const wake = () => check();
  document.addEventListener('visibilitychange', wake);
  for (const event of ['focus','pageshow','online']) window.addEventListener(event, wake);
  setInterval(wake, 8000);
  wake();
})();
