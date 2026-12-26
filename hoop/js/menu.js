// The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
// and plays the chosen option out before its screen opens: choose, confirm, cover, then the new screen is uncovered.
(() => {
  const stage = document.getElementById('stage'),
    menu = document.getElementById('menu'),
    items = [...menu.querySelectorAll('.mi')];
  const calm = matchMedia('(prefers-reduced-motion:reduce)'),
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const CHOOSE = 540,
    CONFIRM = 390,
    COVER = 440,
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
  cover.innerHTML = '<i></i><i></i><i></i>';
  stage.append(cover);
  const move = (n) => {
    let x = 204;
    items.forEach((b, i) => {
      const s = i === n ? 1.22 : 0.78,
        w = 180 * s;
      b.style.transform = `translate(${x + w / 2 - 90}px,${(i === n ? 194 : 200 + i * 3) - 128}px) rotate(${i === n ? -4 : (i - n) * 3}deg) scale(${s})`;
      b.style.opacity = '';
      x += w - 6;
    });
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
      items.forEach((i) => {
        if (i === b) i.style.transform = 'translate(332px,67px) rotate(0deg) scale(1.42)';
        else {
          i.style.transform += ' translateY(150px)';
          i.style.opacity = 0;
        }
      });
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
      move(items.indexOf(b));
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
    const to = n + (/Up|Left/.test(e.code) ? -1 : 1);
    if (items[to]) items[to].focus();
  });
  move(0);
})();
