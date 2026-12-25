// The main menu: scales the scene to the screen, and moves the choice with a finger, a mouse or the arrow keys.
(() => {
const stage = document.getElementById('stage'), menu = document.getElementById('menu'), items = [...menu.querySelectorAll('.mi')];
const size = () => menu.style.setProperty('--ms', Math.min(1, stage.offsetWidth / 844)); size(); new ResizeObserver(size).observe(stage);
const pick = (b) => { items.forEach((i) => i.classList.toggle('sel', i === b)); move(items.indexOf(b)); };
const move = (n) => { const [x, y] = [[534, 80], [762, 80], [534, 243], [762, 243]][n]; document.getElementById('mball').style.transform = `translate(${x}px,${y}px)`; document.getElementById('marc').setAttribute('d', `M298 300Q${(298 + x) / 2 - 40} ${n === 1 ? -70 : y - 60} ${x - 26} ${y - 8}`); };
for (const b of items) { b.addEventListener('pointerenter', () => pick(b)); b.addEventListener('pointerdown', () => pick(b)); b.addEventListener('focus', () => pick(b)); }
addEventListener('keydown', (e) => {
  if (!menu.classList.contains('on') || !/^(Arrow(Up|Down|Left|Right)|Enter)$/.test(e.code)) return;
  const n = items.findIndex((i) => i.classList.contains('sel')); if (e.code === 'Enter') { if (!items.includes(document.activeElement)) { e.preventDefault(); items[n].click(); } return; }
  e.preventDefault(); const to = n + ({ ArrowUp: -2, ArrowDown: 2, ArrowLeft: n % 2 ? -1 : 9, ArrowRight: n % 2 ? 9 : 1 })[e.code]; if (items[to]) items[to].focus();
});
move(0);
})();
