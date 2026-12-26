// Shared by the Hub and every game: keeps the offline copy, and gives each game's menu a way back to the Hub.
(() => {
  const base = new URL('.', document.currentScript.src).href;

  // The HUB button, styled in css/buttons.css. It shows once that file is in.
  const menu = document.getElementById('menu');
  if (menu) {
    const back = document.createElement('a');
    back.className = 'hub-back';
    back.href = base;
    back.textContent = 'HUB';
    back.setAttribute('aria-label', 'Back to the Legends Hub');
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = base + 'css/buttons.css';
    css.onload = () => menu.appendChild(back);
    document.head.appendChild(css);
  }

  // The status line, only on the Hub
  const note = document.getElementById('offline');
  const say = (text) => {
    if (note) note.textContent = text;
  };
  if (!('serviceWorker' in navigator)) {
    say('This browser cannot save the games offline');
    return;
  }

  // sw.js does the download and reports here
  const sw = navigator.serviceWorker;
  const had = !!sw.controller;
  if (had) say('Ready to play offline');
  sw.addEventListener('message', (e) => {
    const m = e.data || {};
    if (m.ready) say(had ? 'Updated. Ready to play offline' : 'Ready to play offline');
    else if (m.of) say(`${had ? 'Updating' : 'Saving the games'}: ${Math.round((m.n / m.of) * 100)}%`);
  });
  sw.register(base + 'sw.js', { scope: base, updateViaCache: 'none' })
    .then((r) => {
      if (!had && r.active) say('Ready to play offline');
      if (had && navigator.onLine) r.update().catch(() => {});
    })
    .catch(() => {
      if (!had) say('Could not save the games. Open again with internet');
    });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
