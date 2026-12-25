// The main menu: scales the scene to the screen, and moves the choice with a finger, a mouse or the arrow keys.
(() => {
const stage = document.getElementById('stage'), menu = document.getElementById('menu'), items = [...menu.querySelectorAll('.mi')];
const size = () => menu.style.setProperty('--ms', Math.min(1, stage.offsetWidth / 844)); size(); new ResizeObserver(size).observe(stage);
const pick = (b) => { items.forEach((i) => i.classList.toggle('sel', i === b)); move(items.indexOf(b)); };
const move = (n) => { let x = 204; items.forEach((b, i) => { const s = i === n ? 1.22 : .78, w = 180 * s; b.style.transform = `translate(${x + w / 2 - 90}px,${(i === n ? 194 : 200 + i * 3) - 128}px) rotate(${i === n ? -4 : (i - n) * 3}deg) scale(${s})`; x += w - 6; }); };
for (const b of items) { b.addEventListener('pointerenter', () => pick(b)); b.addEventListener('pointerdown', () => pick(b)); b.addEventListener('focus', () => pick(b)); }
addEventListener('keydown', (e) => {
  if (!menu.classList.contains('on') || !/^(Arrow(Up|Down|Left|Right)|Enter)$/.test(e.code)) return;
  const n = items.findIndex((i) => i.classList.contains('sel')); if (e.code === 'Enter') { if (!items.includes(document.activeElement)) { e.preventDefault(); items[n].click(); } return; }
  e.preventDefault(); const to = n + (/Up|Left/.test(e.code) ? -1 : 1); if (items[to]) items[to].focus();
});
move(0);
})();
