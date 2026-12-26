// The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
// and plays the chosen option out before its screen opens: choose, confirm, cover, then the new screen is uncovered.
(() => {
  const stage = document.getElementById('stage'),
    menu = document.getElementById('menu'),
    items = [...menu.querySelectorAll('.mi')];
  const calm = matchMedia('(prefers-reduced-motion:reduce)'),
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const CHOOSE = 610,
    CONFIRM = 430,
    COVER = 420,
    UNCOVER = 520; // milliseconds
  let scale = 1,
    since = -1e4,
    busy = false,
    open = false,
    mx = -1,
    my = -1;
  const size = () => {
    scale = Math.min(1, stage.offsetWidth / 844);
    menu.style.setProperty('--ms', scale);
  };
  size();
  new ResizeObserver(size).observe(stage);
  const cover = document.createElement('div');
  cover.id = 'mwipe';
  cover.setAttribute('aria-hidden', 'true');
  cover.innerHTML = '<i></i>';
  stage.append(cover);
  const ball = document.getElementById('mball'),
    arc = document.getElementById('marc');
  let fly;
  const move = (n) => {
    const [x, y] = [
        [534, 80],
        [762, 80],
        [534, 243],
        [762, 243]
      ][n],
      m = new DOMMatrix(getComputedStyle(ball).transform),
      x0 = m.e || 298,
      y0 = m.f || 300,
      k = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        up = Math.sin(t * Math.PI) * 58;
      k.push({ transform: `translate(${x0 + (x - x0) * t}px,${y0 + (y - y0) * t - up}px)` });
    }
    if (fly) fly.cancel();
    ball.style.transform = `translate(${x}px,${y}px)`;
    if (!calm.matches) fly = ball.animate(k, { duration: 620, easing: 'cubic-bezier(.45,.05,.4,1)' });
    arc.setAttribute('d', `M298 300Q${(298 + x) / 2 - 40} ${n === 1 ? -70 : y - 60} ${x - 26} ${y - 8}`);
    cover.style.setProperty('--x', `${stage.offsetWidth / 2 + (x - 422) * scale}px`);
    cover.style.setProperty('--y', `${195 + (y - 195) * scale}px`);
  };
  const pick = (b) => {
    if (busy || b.classList.contains('sel')) return;
    items.forEach((i) => i.classList.toggle('sel', i === b));
    since = performance.now();
    move(items.indexOf(b));
  };
  const launch = async (b) => {
    pick(b);
    busy = true;
    menu.classList.add('going');
    try {
      FL.sound.start();
      FL.sound.play('ui');
    } catch {
      /* fine */
    }
    try {
      await wait(CHOOSE - (performance.now() - since));
      b.classList.add('go');
      await wait(CONFIRM);
      cover.className = 'in';
      await wait(COVER);
      open = true;
      b.click();
      open = false;
      cover.className = 'out';
      await wait(UNCOVER);
    } finally {
      open = busy = false;
      cover.className = '';
      b.classList.remove('go');
      menu.classList.remove('going');
    }
  };
  menu.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('.mi');
      if (!b || open || calm.matches) return;
      e.preventDefault();
      e.stopPropagation();
      if (!busy) launch(b);
    },
    true
  );
  for (const b of items) {
    b.addEventListener('pointermove', (e) => {
      if (e.clientX === mx && e.clientY === my) return;
      mx = e.clientX;
      my = e.clientY;
      pick(b);
    }); // only when the pointer itself moves
    b.addEventListener('pointerdown', () => pick(b));
    b.addEventListener('focus', () => pick(b));
  }
  addEventListener('keydown', (e) => {
    if (!menu.classList.contains('on') || !/^(Arrow(Up|Down|Left|Right)|Enter)$/.test(e.code)) return;
    if (busy) {
      e.preventDefault();
      return;
    }
    const n = items.findIndex((i) => i.classList.contains('sel'));
    if (e.code === 'Enter') {
      if (!items.includes(document.activeElement)) {
        e.preventDefault();
        items[n].click();
      }
      return;
    }
    e.preventDefault();
    const to = n + { ArrowUp: -2, ArrowDown: 2, ArrowLeft: n % 2 ? -1 : 9, ArrowRight: n % 2 ? 9 : 1 }[e.code];
    if (items[to]) items[to].focus();
  });
  move(0);
})();
