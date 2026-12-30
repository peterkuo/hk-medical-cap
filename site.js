'use strict';

// Only the product knows whether reloading is safe. Otherwise use the next launch.
function canApplyUpdate() {
  try {
    return globalThis.webAppCanReload?.() === true;
  } catch {
    return false;
  }
}

const fromWebApps = (typeof window !== 'undefined' && window.__fromWebApps === true) ||
  (typeof location !== 'undefined' && new URLSearchParams(location.search).get('from') === 'webApps');
if (fromWebApps && typeof window !== 'undefined' && typeof history !== 'undefined' && history.replaceState) {
  window.__fromWebApps = true;
  const cleanUrl = new URL(location.href);
  if (cleanUrl.searchParams.get('from') === 'webApps') {
    cleanUrl.searchParams.delete('from');
    history.replaceState(history.state, '', cleanUrl.href);
  }
}
const installedMode = !fromWebApps && (navigator.standalone === true ||
  matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', { updateViaCache: 'none' })
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    if (!status) return;
    status.dataset.text = key;
    const lang = document.documentElement.lang;
    const dict = (typeof messages !== 'undefined' && (messages[lang] || messages['zh-HK'] || messages.en)) || {};
    status.textContent = dict[key] || key;
  }

  if (!workers.controller) {
    workers.ready.then(reg => {
      if (!reg.active) return;
      const msg = installedMode ? 'prime-installed' : 'prime-browser';
      if (typeof MessageChannel === 'function') {
        const ch = new MessageChannel();
        ch.port1.onmessage = event => {
          ch.port1.close();
          if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('webapp-cache-ready', { detail: Boolean(event.data) }));
          }
        };
        reg.active.postMessage(msg, [ch.port2]);
      } else {
        reg.active.postMessage(msg);
      }
    }).catch(() => {});
  }
  const hint = document.querySelector('[data-text="browserUpdates"]');
  if (installedMode && hint) {
    hint.dataset.text = 'updates';
    const lang = document.documentElement.lang;
    const dict = (typeof messages !== 'undefined' && (messages[lang] || messages['zh-HK'] || messages.en)) || {};
    hint.textContent = dict.updates || '';
  }
  if (button) {
    button.hidden = !installedMode;
    button.onclick = async () => {
      if (button.disabled) return;
      button.disabled = true;
      report('checking');
      const channel = new MessageChannel();
      let timer;
      try {
        const version = await new Promise((resolve, reject) => {
          timer = setTimeout(reject, 30000);
          channel.port1.onmessage = event => resolve(event.data);
          workers.ready.then(reg => {
            reg.active.postMessage('check-and-update', [channel.port2]);
          }).catch(reject);
        });
        if (!Number.isInteger(version)) throw Error('Update unavailable');
        if (version <= Number(RELEASE.slice(1))) report('latest');
        else {
          report('updated');
          if (document.visibilityState === 'visible' && document.querySelector('dialog')?.open &&
              canApplyUpdate()) location.reload();
        }
      } catch {
        report('updateFailed');
      } finally {
        clearTimeout(timer);
        channel.port1.close();
        button.disabled = false;
      }
    };
  }
}

// Count public page visits only. Keep URL parameters and application data private.
(() => {
  const path = '/hk-medical-cap/';
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      window.top !== window.self || !navigator.onLine) return;

  function countVisit() {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = 'https://taione.goatcounter.com/count?p=' + encodeURIComponent(path) + '&rnd=' + Math.random();
  }
  if (document.visibilityState === 'visible') countVisit();
  else document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') countVisit();
  }, { once: true });
})();
