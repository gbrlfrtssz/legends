// Shared by the hub and every game: keeps the offline copy, and gives each game's menu a way back to the hub.
(() => {
  const base = new URL('.', document.currentScript.src).href, menu = document.getElementById('menu');
  if (menu) {
    const a = document.createElement('a'); a.href = base; a.setAttribute('aria-label', 'Back to the Legends Hub'); a.textContent = 'HUB';
    a.style.cssText = "position:absolute;right:16px;top:14px;z-index:5;padding:11px 14px;background:#fff;color:#111;border:3px solid #111;border-radius:8px;font:400 17px/1 'Bowlby One',Impact,sans-serif;text-decoration:none";
    menu.appendChild(a);
  }
  const note = document.getElementById('offline'), say = (t) => { if (note) note.textContent = t; };
  if (!('serviceWorker' in navigator)) { say('This browser cannot save the games offline'); return; }
  const sw = navigator.serviceWorker, had = !!sw.controller; if (had) say('Ready to play offline');
  sw.addEventListener('message', (e) => {
    const m = e.data || {};
    if (m.ready) say(had ? 'Updated. Ready to play offline' : 'Ready to play offline');
    else if (m.of) say(`${had ? 'Updating' : 'Saving the games'}: ${Math.round(m.n / m.of * 100)}%`);
  });
  sw.register(base + 'sw.js', { scope: base, updateViaCache: 'none' }).then((r) => { if (!had && r.active) say('Ready to play offline'); if (had && navigator.onLine) r.update().catch(() => {}); })
    .catch(() => { if (!had) say('Could not save the games. Open again with internet'); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
