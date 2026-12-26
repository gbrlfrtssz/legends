// SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py.
// The look of the touch buttons: small shapes with an icon, inside a larger invisible touch area.
// The game still writes the button's words and states; this file reads the words and picks the icon and colour.
// A name shows for the first seconds that its button is on the screen in a match.
(() => {
  const C = LEGENDS.pads; // js/game.js of each game
  const K = '#14121C',
    L = (c, w = 5) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const ICON = {
    up: (c) => `<path d="M0 14V-13M-11 -2L0 -13L11 -2" ${L(c)}/>`,
    dn: (c) => `<path d="M0 -14V13M-11 2L0 13L11 2" ${L(c)}/>`,
    rt: (c) => `<path d="M-14 0H13M2 -11L13 0L2 11" ${L(c)}/>`,
    boot: (c) => `<path d="M-15 -15H-2Q-1 -5 4 0L15 4Q19 7 18 12H-15Z" fill="${c}"/><path d="M-13 17H-7M-1 17H5M11 17H15" ${L(c)}/>`,
    palm: (c) =>
      `<path d="M-9 16Q-17 5 -18 -2Q-17 -7 -12 -3L-9 1V-13Q-6 -18 -3 -13V-4V-16Q0 -21 3 -16V-4L4 -14Q8 -18 10 -13L9 -2L11 -8Q15 -11 16 ` +
      `-6L12 9Q10 16 6 17Z" fill="${c}"/>`,
    fist: (c, b) =>
      `<path d="M-15 -8Q-15 -14 -9 -13Q-6 -17 -1 -14Q4 -17 7 -13Q14 -14 14 -7V5Q12 15 2 15H-6Q-15 13 -15 3Z" fill="${c}` +
      `"/><path d="M-7 -11V-2M0 -12V-2M7 -11V-2M-14 3H2" ${L(b, 2.5)}/>`,
    bolt: (c) => `<path d="M5 -19L-13 4H-2L-6 19L13 -5H2Z" fill="${c}"/>`,
    swap: (c) => `<path d="M-14 -6H12M5 -13L12 -6L5 1M14 8H-12M-5 1L-12 8L-5 15" ${L(c)}/>`,
    smash: (c) => `<circle cx="7" cy="8" r="9" fill="${c}"/><path d="M-16 -16L-6 -6M-4 -18L1 -10M-18 -4L-10 1" ${L(c)}/>`,
    serve: (c) => `<circle cx="5" cy="-7" r="9" fill="${c}"/><path d="M-15 16L-6 7M-2 17L1 10M-17 4L-11 1" ${L(c)}/>`,
    tip: (c) => `<circle cx="11" cy="11" r="6" fill="${c}"/><path d="M-15 10Q-10 -14 8 -4" ${L(c)} stroke-dasharray="1 9"/>`,
    set: (c) => `<circle cy="-10" r="8" fill="${c}"/><path d="M-13 6Q-10 14 -4 15M13 6Q10 14 4 15" ${L(c)}/>`,
    bump: (c) => `<circle cy="-9" r="8" fill="${c}"/><path d="M-16 8H16M-9 15H9" ${L(c)}/>`,
    head: (c) => `<circle cx="-1" cy="8" r="10" fill="${c}"/><circle cx="8" cy="-12" r="6.5" ${L(c, 4)}/>`,
    drop: (c) => `<circle cx="-8" cy="-9" r="7" fill="${c}"/><path d="M2 -10Q12 -8 11 12M4 6L11 13L18 6" ${L(c)}/>`,
    fin: (c) => `<path d="M-15 10Q-10 -12 13 -18Q6 0 15 10Z" fill="${c}"/><path d="M-18 17q5 -5 9 0t9 0t9 0t9 0" ${L(c, 4)}/>`,
    wrench: (c) => `<path d="M-13 14L3 -2" ${L(c, 8)}/><path d="M15 -9A10 10 0 1 1 7 -16L5 -9L9 -5Z" fill="${c}"/>`,
    disc: (c) => `<circle r="15" ${L(c)}/><circle r="5" fill="${c}"/>`,
    chev: (c) => `<path d="M-13 0L0 -13L13 0M-13 13L0 0L13 13" ${L(c)}/>`,
    next: (c) => `<path d="M-13 -12L-1 0L-13 12M1 -12L13 0L1 12" ${L(c)}/>`,
    dots: (c) => `<path d="M-12 0h.1M0 0h.1M12 0h.1" ${L(c, 7)}/>`,
    steal: (c) => `<circle cx="9" cy="-9" r="8" fill="${c}"/><path d="M-16 14Q-14 -2 -2 2M-9 15Q-6 6 4 9" ${L(c)}/>`,
    call: (c, b) => `<path d="M-16 -13H16V7H1L-7 16V7H-16Z" fill="${c}" ${L(c, 3)}/><path d="M0 -9V-3M0 2.500h.1" ${L(b, 4)}/>`,
    hoop: (c) => `<circle cy="-10" r="8" fill="${c}"/><path d="M-14 3H14M-9 5L-5 16M9 5L5 16M0 5V16" ${L(c, 4)}/>`,
    step: (c) => `<path d="M-13 14L-3 4L-10 -4L8 -14M-1 -14H9V-4" ${L(c)}/>`,
    left: (c) => `<path d="M6 -14L-8 0L6 14" ${L(c, 7)}/>`,
    right: (c) => `<path d="M-6 -14L8 0L-6 14" ${L(c, 7)}/>`
  };
  const WORD = {
    PASS: 'dn',
    HAND: 'dn',
    KICK: 'boot',
    FEND: 'palm',
    STEP: 'step',
    TACKLE: 'fist',
    'ANKLE TAP': 'fist',
    CATCH: 'set',
    MARK: 'set',
    TAP: 'fist',
    GO: 'rt',
    SWAP: 'swap',
    SWITCH: 'swap',
    CALL: 'call',
    SPOIL: 'fist',
    TIP: 'tip',
    SPIKE: 'smash',
    SERVE: 'serve',
    BUMP: 'bump',
    SET: 'set',
    BLOCK: 'palm',
    NEXT: 'next',
    READY: 'dots',
    TURBO: 'bolt',
    STEAL: 'steal',
    SHOVE: 'palm',
    SHOOT: 'hoop',
    SCORE: 'hoop',
    JUMP: 'chev',
    SHARK: 'fin',
    BIKE: 'smash',
    TRAP: 'bump',
    HEAD: 'head',
    DROP: 'drop',
    BRAKE: 'disc',
    PIT: 'wrench',
    BOOST: 'bolt',
    OVERTAKE: 'chev',
    HOLD: 'chev',
    'LET GO': 'dn'
  };
  const f1 = (n) => n.toFixed(1),
    shape = {
      hex: (r) =>
        `<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => f1(r * 1.08 * Math.cos((i * Math.PI) / 3)) + ',' + f1(r * 1.08 * Math.sin((i * Math.PI) / 3))).join(' ')}` +
        `"`,
      oval: (r) => `<ellipse rx="${f1(r * 1.12)}" ry="${f1(r * 0.95)}"`,
      round: (r) => `<circle r="${r}"`,
      slant: (r) => `<path d="M${f1(-r * 0.8)} ${f1(-r * 0.88)}H${f1(r * 1.2)}L${f1(r * 0.8)} ${f1(r * 0.88)}H${f1(-r * 1.2)}Z"`
    }[C.shape];
  const cache = {},
    skin = (r, fill, icon, main) =>
      (cache[[r, fill, icon, main]] ??= (() => {
        const s = Math.round(r * 1.2 + 6),
          ink =
            ['#fff', '#FFC917', '#E5A910', '#18AFCB', '#5BD66B', '#36C95A', '#F07A28', '#9A6BF0'].includes(fill) &&
            !(main && fill === C.main && C.ink)
              ? K
              : (main && fill === C.main && C.ink) || '#fff',
          o = `stroke="${K}" stroke-width="3.5" stroke-linejoin="round"`;
        const extra = C.shine
          ? `<path d="M${f1(-r * 0.62)} ${f1(-r * 0.3)}Q${f1(-r * 0.45)} ${f1(-r * 0.66)} ${f1(-r * 0.08)} ${f1(-r * 0.72)}" ${L('#fff', 3.5)} opacity=".8"/>`
          : C.seam
            ? `<path d="M${f1(-r * 0.7)} ${f1(-r * 0.7)}Q${f1(-r * 0.15)} 0 ${f1(-r * 0.7)} ${f1(r * 0.7)}M${f1(r * 0.7)} ${f1(-r * 0.7)}Q${f1(r * 0.15)}` +
              ` 0 ${f1(r * 0.7)} ${f1(r * 0.7)}" ${L(K, 2.5)} opacity=".22"/>`
            : '';
        const k = main ? 0.84 : 0.7;
        return {
          ink,
          url:
            `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-s} ${-s} ${2 * s} ${2 * s}"><g transform="translate(2.5 4)" opacity=".42">${shape(r)}` + ` fill="${K}"/></g>${shape(r)} fill="${fill}" ${o}/>${extra}<g transform="translate(0 ${main ? -7 : 0}) scale(${k})">${ICON[icon](ink, fill)}` + `</g></svg>`)}` +
            `")`
        };
      })());
  const pads = document.getElementById('pads'),
    all = [...document.querySelectorAll('#pads .pb,#str .pb')],
    seen = {},
    put = (e, k, v) => {
      if (e._p?.[k] !== v) {
        (e._p ??= {})[k] = v;
        e.style.setProperty(k, v);
      }
    };
  const word = (b) => {
    const s = b.querySelector('span');
    return (
      s
        ? s.textContent
        : [...b.childNodes]
            .filter((n) => n.nodeType === 3)
            .map((n) => n.data)
            .join('')
    ).trim();
  };
  const isMain = (b) => b.id === 'b4' || (b.id === 'b1' && document.body.classList.contains('solo'));
  const paint = (b) => {
    if (b.id === 'sl' || b.id === 'sr') {
      put(b, '--skin', skin(25, '#fff', b.id === 'sl' ? 'left' : 'right').url);
      return;
    }
    const w = word(b),
      main = isMain(b),
      key = w.startsWith('PIT') ? 'PIT' : w,
      c = b.classList;
    let icon = WORD[key] || 'dots';
    if (icon === 'dn' && b.id === 'b1') icon = 'up';
    const fill =
      c.contains('now') || c.contains('g')
        ? '#36C95A'
        : c.contains('h')
          ? '#E22B33'
          : key === 'SPOIL' || key === 'BRAKE'
            ? '#E22B33'
            : main
              ? C.main
              : c.contains('on')
                ? '#FFC917'
                : C.tint.includes(b.id)
                  ? C.accent
                  : '#fff';
    const s = skin(main ? C.R : C.r, fill, icon, main);
    put(b, '--skin', s.url);
    put(b, '--ink', s.ink);
    b.classList.toggle('mn', main);
    b.classList.toggle('lgw', main && w.length > 5);
    b.classList.toggle('lgx', main && w.length > 7);
    b.classList.toggle('nm', !main && ((seen[w] || 0) < 5 || (key === 'PIT' && w.length > 3)));
    const bar = b.querySelector('i'),
      hold = /([\d.]+)%/.exec(bar ? bar.style.height || bar.style.width : b.style.backgroundImage || '');
    put(b, '--p', hold ? Math.min(100, +hold[1]) + '%' : '0%');
  };
  const lazy = new Set();
  let due = 0;
  const later = (b) => {
    lazy.add(b);
    if (!due)
      due = requestAnimationFrame(() => {
        due = 0;
        for (const x of lazy) paint(x);
        lazy.clear();
      });
  };
  new MutationObserver((l) => {
    for (const m of l) {
      const e = m.target.nodeType === 1 ? m.target : m.target.parentElement,
        b = e && e.closest('.pb');
      if (b) later(b);
    }
  }).observe(pads, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
  new MutationObserver(() => {
    const s = document.body.classList.contains('solo');
    if (s !== pads._s) {
      pads._s = s;
      all.forEach(later);
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  all.forEach(paint);

  // Names: count the seconds each word has been on the screen in this match.
  const game = document.getElementById('match') || document.getElementById('race'),
    busy = () => ['pause', 'help', 'intro'].some((i) => document.getElementById(i)?.classList.contains('on'));
  let was = false;
  setInterval(() => {
    const on = game.classList.contains('on');
    if (on && !was) for (const k of Object.keys(seen)) delete seen[k];
    if (on !== was) {
      was = on;
      all.forEach(later);
    }
    if (!on || busy()) return;
    for (const b of pads.children) {
      const w = word(b);
      if ((seen[w] || 0) >= 5 || !b.offsetParent) continue;
      const s = getComputedStyle(b);
      if (s.visibility !== 'visible' || s.opacity < 0.5) continue;
      seen[w] = (seen[w] || 0) + 0.5;
      if (seen[w] >= 5) later(b);
    }
  }, 500);

  // The stick: the same movement, drawn smaller.
  const stick = document.getElementById('stk'),
    knob = document.getElementById('knob');
  if (stick && knob) {
    stick.querySelector('path').outerHTML =
      `<circle cx="15.5" cy="15.5" r="15" fill="${K}` +
      `" opacity=".3"/><circle cx="15.5" cy="15.5" r="15" fill="none" stroke="#fff" stroke-width="1.1" opacity=".75"/>`;
    knob.innerHTML =
      `<g transform="translate(15.5 15.5)">${shape(6.6)} fill="${C.main}" stroke="${K}` +
      `" stroke-width="1.6"/></g><circle id="kf" cx="15.5" cy="15.5" r="1.7" fill="#fff"/>`;
  }
})();
