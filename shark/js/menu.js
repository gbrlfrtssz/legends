// The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
// and plays the chosen option out before its screen opens: choose, confirm, cover, then the new screen is uncovered.
(() => {
  const stage = document.getElementById('stage'),
    menu = document.getElementById('menu'),
    items = [...menu.querySelectorAll('.mi')];
  const calm = matchMedia('(prefers-reduced-motion:reduce)'),
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const CHOOSE = 500,
    CONFIRM = 330,
    COVER = 480,
    UNCOVER = 560; // milliseconds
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
  cover.innerHTML =
    '<svg width="1060" height="600" viewBox="-20 0 1060 600">' +
    '<path d="M-20 40Q30 0 80 40T180 40T280 40T380 40T480 40T580 40T680 40T780 40T880 40T980 40T1080 40V560Q1030 600 980 560T880 ' +
    '560T780 560T680 560T580 560T480 560T380 560T280 560T180 560T80 560T-20 560Z" fill="#fff" stroke="#111" stroke-width="5"/>' +
    '<path d="M-20 40Q30 0 80 40T180 40T280 40T380 40T480 40T580 40T680 40T780 40T880 40T980 40T1080 40V560Q1030 600 980 560T880 ' +
    '560T780 560T680 560T580 560T480 560T380 560T280 560T180 560T80 560T-20 560Z" transform="translate(30 22)" fill="#18AFCB"/>' +
    '<path d="M-20 40Q30 0 80 40T180 40T280 40T380 40T480 40T580 40T680 40T780 40T880 40T980 40T1080 40V560Q1030 600 980 560T880 ' +
    '560T780 560T680 560T580 560T480 560T380 560T280 560T180 560T80 560T-20 560Z" transform="translate(-10 70)" fill="#0E8FB3"/></svg>';
  stage.append(cover);
  const move = () => {};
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
    const to = n + (/Up|Left/.test(e.code) ? -1 : 1);
    if (items[to]) items[to].focus();
  });
  move(0);
})();
