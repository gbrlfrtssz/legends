// Screens, controls, HUD and the game loop.
(() => {
  const $ = (s) => document.querySelector(s),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEF = {
    opt: {
      camera: 'Behind',
      level: 'Normal',
      help: 'Low',
      shelp: 'Low',
      grid: 'Team pace',
      steer: 'Buttons',
      side: 'Right',
      size: 'Normal',
      speed: 'Normal',
      shake: 'Full',
      anim: 'On',
      crash: 'Some',
      tv: 'On',
      radio: 'On',
      fx: 'High',
      music: 'Low',
      engine: 'High',
      hits: 'High'
    },
    team: 7,
    d: 1,
    track: 20,
    laps: 5,
    weather: 'Dry',
    wing: 1,
    tyre: 'M',
    rec: { n: 0, w: 0, p: 0 },
    laprec: {},
    seen: false,
    v: 0
  };
  const S = FL.settings.load(DEF, (s) => {
    if (s.opt.help === 'On') s.opt.help = 'Low';
    if (!s.v) {
      s.v = 2;
      s.opt.shelp = 'Low';
    }
  });
  const write = () => FL.settings.save(S),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  let cur = 'menu',
    tab = 'Race',
    r = null,
    view = null,
    cfg = null,
    paused = false,
    W = 844,
    sc = 1,
    bans = 0,
    msgT = 0,
    scene = null,
    endT = 0;
  const ui = (PL.ui = { S, esc, write, snd });
  const fmt = (ui.fmt = (t) => {
    const m = Math.floor(t / 60),
      s = (t - m * 60).toFixed(3);
    return m ? `${m}:${s.padStart(6, '0')}` : s;
  });
  const fit = () => {
    const vw = innerWidth,
      vh = innerHeight,
      rot = matchMedia('(pointer:coarse)').matches && vh > vw,
      w = rot ? vh : vw,
      h = rot ? vw : vh;
    sc = Math.min(h / 390, w / 700);
    W = Math.min(980, w / sc);
    const st = $('#stage');
    st.style.width = W + 'px';
    const ox = (w - W * sc) / 2,
      oy = (h - 390 * sc) / 2;
    st.style.transform = rot ? `translate(${vw - oy}px,${ox}px) rotate(90deg) scale(${sc})` : `translate(${ox}px,${oy}px) scale(${sc})`;
    ui.map = (x, y) => (rot ? [(y - ox) / sc, (vw - oy - x) / sc] : [(x - ox) / sc, (y - oy) / sc]);
    if (view) {
      view.size(W / 2);
    }
  };
  const show = (ui.show = (n) => {
    cur = n;
    document.querySelectorAll('.scr').forEach((e) => e.classList.toggle('on', e.id === n));
    FL.sound.music(n !== 'race');
    if (n !== 'race') {
      FL.sound.crowd(0);
      FL.sound.engine({ on: false });
    }
    if (n === 'teams') teams();
    if (n === 'setup') setup();
    if (n === 'opts') opts();
  });
  const toast = (ui.toast = (t) => {
    const e = $('#toast');
    e.textContent = t;
    e.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => e.classList.remove('on'), 2200);
  });
  const arrow = (d) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="${d < 0 ? 'M15 3 L6 11 L15 19' : 'M7 3 L16 11 L7 19'}` +
    `" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const helmet = (ui.helmet = (a, b, c, s = 74) =>
    `<svg aria-hidden="true" width="${s}" height="${s}` +
    `" viewBox="0 0 80 80"><g stroke="#111" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M10 46 C6 18 24 6 42 6 C62 6 74 22 74 42 L74 58 Q72 72 56 72 L26 72 Q12 66 10 46 Z" fill="${a}` +
    `"/><path d="M34 7 L50 7 L52 30 L36 30 Z" fill="${b}"/><path d="M11 54 Q30 62 74 58 Q72 72 56 72 L26 72 Q14 66 11 54 Z" fill="${b}` +
    `"/><path d="M36 30 L72 30 Q76 40 74 48 L40 48 Q30 46 30 38 Q30 30 36 30 Z" fill="#23222E"/>` +
    `<path d="M44 35 L54 35" stroke="#8C9AC0"/><circle cx="28" cy="39" r="5" fill="${c}"/></g></svg>`);
  const trackSvg = (ui.trackSvg = (i, k = 'big') => {
    const T = PL.TRACKS[i];
    return k === 'big'
      ? `<svg aria-hidden="true" viewBox="-8 -8 116 80"><path d="${T.d}` +
          `" fill="none" stroke="#111" stroke-width="8.5" stroke-linejoin="round"/><path d="${T.d}` +
          `" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/></svg>`
      : `<svg aria-hidden="true" viewBox="-4 -4 108 72"><path d="${T.d}" fill="none" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>`;
  });
  const carPic = (ui.carPic = (cv, t, w = 207) => {
    const im = PL.art.side(w, t, 'S');
    cv.width = im.width;
    cv.height = im.height;
    cv.getContext('2d').drawImage(im, 0, 0);
  });
  // ---- quick race screens
  const teams = () => {
    const t = PL.TEAMS[S.team],
      pc = (v) => cl((v - 66) * 3.1, 8, 100);
    $('#tm').innerHTML =
      `<section class="car" aria-label="Your team" style="background:${t.bg}` +
      `"><div class="sh"></div><div class="rd"></div><canvas></canvas><button class="ar bx" style="left:10px" data-tm="-1" aria-label="Previous team">${arrow(-1)}` +
      `</button><button class="ar bx" style="right:10px" data-tm="1" aria-label="Next team">${arrow(1)}` +
      `</button><div class="inf"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:700">Team ${t.i + 1}` +
      ` of 11</div><h2>${t.n}</h2></div><div class="bars">${[
        ['SPEED', t.car],
        ['GRIP', t.car - 2 + (t.i % 4)],
        ['TYRES', t.car - 3 + ((t.i * 3) % 7)]
      ]
        .map(([n, v]) => `<span>${n}</span><b><i style="width:${pc(v)}%"></i></b>`)
        .join('')}` +
      `</div></div></section>` +
      t.d
        .map(
          (d, i) =>
            `<button class="drv bx${S.d === i ? ' on' : ''}" style="top:${72 + i * 122}px" data-dr="${i}">${helmet(t.a, t.b, t.c)}<span><b>${d.last}` +
            `</b>${d.first}, ${d.nat}</span></button>`
        )
        .join('') +
      (`<div class="low"><p>2027 grid, 22 drivers.<br>${S.rec.n ? `${S.rec.n} races, ${S.rec.w} wins, ${S.rec.p} podiums` : 'Ratings are my estimates'}` +
        `</p><button class="cta" data-go="setup">NEXT</button><span class="sp"></span></div>`);
    carPic($('#tm canvas'), t);
    fitText('#tm h2', 26);
    document.querySelectorAll('.drv b').forEach((e) => {
      for (let f = 22; f > 13 && e.scrollWidth > e.parentNode.clientWidth; f--) e.style.fontSize = f + 'px';
    });
  };
  const fitText = (q, f) => {
    const h = $(q);
    for (; f > 12 && h.scrollWidth > h.clientWidth; f--) h.style.fontSize = f + 'px';
  };
  const tyreIc = (ui.tyreIc = (c, s = 78) =>
    `<svg aria-hidden="true" width="${s}" height="${s}` +
    `" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="#23222E" stroke="#111" stroke-width="5"/>` +
    `<circle cx="40" cy="40" r="26" fill="none" stroke="${c}" stroke-width="7" stroke-dasharray="66 16" transform="rotate(12 40 40)"/>` +
    `<circle cx="40" cy="40" r="15" fill="#8C8AA0" stroke="#111" stroke-width="4"/><circle cx="40" cy="40" r="4" fill="#111"/></svg>`);
  const lapsLife = (k, laps) => Math.max(1, Math.round(PL.TYRES[k].life / (laps < 5 ? 1 : Math.max(1, 8 / laps))));
  const setTy = (w) => (w === 'Rain' ? ['I', 'W', 'H'] : ['S', 'M', 'H']);
  ui.tyres = (laps, w, on) => {
    const T = setTy(w);
    if (!T.includes(on)) on = T[1];
    return (
      `<div class="tyr">${T.map((k) => `<button class="bx${on === k ? ' on' : ''}" data-ty="${k}">${tyreIc(PL.TYRES[k].c)}<b>${PL.TYRES[k].n}</b>${{ S: 'Fast', M: 'Steady', H: 'Slow', I: 'Light rain', W: 'Heavy rain' }[k]}` + `, ${lapsLife(k, laps)} lap${lapsLife(k, laps) > 1 ? 's' : ''}</button>`).join('')}` +
      `</div>`
    );
  };
  ui.choose = (t, k, v, now, names) =>
    `<div><p>${t}</p><div>${v.map((x, i) => `<button class="bx${String(now) === String(x) ? ' on' : ''}" data-${k}="${x}">${names ? names[i] : x}</button>`).join('')}` +
    `</div></div>`;
  const setup = () => {
    const T = PL.TRACKS[S.track],
      q = setTy(S.weather);
    if (!q.includes(S.tyre)) S.tyre = q[1];
    $('#su').innerHTML =
      ui.tyres(S.laps, S.weather, S.tyre) +
      (`<button class="trk" data-pick="1" aria-label="Change track">${trackSvg(S.track)}<span><b>${esc(T.name.toUpperCase())}</b>${esc(T.city)}` +
        `<br>${T.km.toFixed(1)} km a lap<br><u>Change track</u></span></button><div class="sg3">${ui.choose('Laps', 'lp', [3, 5, 10], S.laps)}` +
        `${ui.choose('Weather', 'we', ['Dry', 'Mixed', 'Rain'], S.weather)}${ui.choose('Wing', 'wg', [0, 1, 2], S.wing, ['Speed', 'Even', 'Grip'])}` +
        `</div><div class="low"><span class="sp" style="justify-content:flex-start"><button class="bx" data-lv="1">Level: ${S.opt.level}` +
        `</button></span><button class="cta" id="go">LIGHTS OUT</button><span class="sp" style="font-size:16px;font-weight:700;text-align:right">${S.laprec[S.track] ? 'Your best lap<br>' + fmt(S.laprec[S.track]) : ''}` +
        `</span></div>`);
  };
  const pick = () => {
    $('#pk').innerHTML =
      `<div class="gr" style="left:28px;right:28px;top:76px">${PL.TRACKS.map((t, i) => `<button class="bx${i === S.track ? ' on' : ''}" data-tr="${i}" aria-label="${esc(t.name)}">${trackSvg(i, 's')}<span>${esc(t.city)}</span></button>`).join('')}` +
      `</div>`;
    show('pick');
  };
  // ---- options
  const LEVELS = (ui.LEVELS = ['Rookie', 'Easy', 'Normal', 'Hard', 'Legend']),
    nextLevel = () => {
      S.opt.level = LEVELS[(LEVELS.indexOf(S.opt.level) + 1) % 5];
      write();
    };
  ui.nextLevel = nextLevel;
  const ROWS = {
    Race: [
      ['Level', 'level', LEVELS],
      ['You start', 'grid', ['Team pace', 'First', 'Last']],
      ['Crashes and safety car', 'crash', ['Off', 'Some', 'Many']]
    ],
    Assists: [
      ['Brake help', 'help', ['Off', 'Low', 'Medium', 'High']],
      ['Steering help', 'shelp', ['Off', 'Low', 'High']]
    ],
    Controls: [
      ['Steering', 'steer', ['Buttons', 'Slide']],
      ['Pedals on the', 'side', ['Left', 'Right']],
      ['Button size', 'size', ['Normal', 'Large']]
    ],
    Sound: [
      ['Music', 'music', ['Off', 'Low', 'High']],
      ['Engine', 'engine', ['Off', 'Low', 'High']],
      ['Effects', 'hits', ['Off', 'Low', 'High']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Track effects', 'fx', ['Low', 'High']],
      ['Opening shot and replay', 'tv', ['Off', 'On']],
      ['Team radio', 'radio', ['Off', 'On']],
      ['Menu animation', 'anim', ['Off', 'On']]
    ],
    Saves: []
  };
  const apply = () => {
    const o = S.opt,
      b = document.body.classList;
    b.toggle('left', o.side === 'Left');
    b.toggle('still', o.anim === 'Off');
    b.toggle('slide', o.steer === 'Slide');
    b.toggle('lg', o.size === 'Large');
    $('#pads').classList.toggle('lg', o.size === 'Large');
    FL.sound.levels({ ...o, crowd: o.hits });
  };
  const demoRace = (cam) => {
    const g = field().slice(0, 9),
      k = g.findIndex((x) => x.t.i === S.team);
    if (k < 0) g[5] = entry(S.team, S.d);
    const R = new PL.Race({
      track: S.track,
      laps: 5,
      weather: 'Dry',
      level: 'Normal',
      grid: g.map((x, i) => ({ ...x, me: i === 5 })),
      help: true,
      seed: 4
    });
    R.phase = 'race';
    R.clock = 20;
    R.cars.forEach((c, i) => {
      c.s = 300 - i * 13;
      c.prog = 300 - i * 13;
      c.v = 40;
      c.react = 0;
      c.x = [0.3, -0.3, 0.1, -0.5, 0.4, 0, 0.5, -0.2, 0.2][i];
    });
    void cam;
    return R;
  };
  // opened from the pause menu, the same options act on the race that is waiting
  const tvOpt = () => {
    PL.tv.on = S.opt.tv === 'On';
    PL.tv.radio = S.opt.radio === 'On';
    if (view) view.low = S.opt.fx === 'Low';
    if (!PL.tv.radio) $('#radio').classList.remove('on');
  };
  let inGame = false;
  const backToRace = () => {
      inGame = false;
      show('race');
      $('#pcam').textContent = 'Camera: ' + S.opt.camera;
      if (view && r) {
        view.draw(0, {});
        hud(0);
      }
    },
    live = () => {
      if (!inGame || !r) return;
      r.help = S.opt.help;
      r.steerHelp = S.opt.shelp;
      tvOpt();
      if (view.cam !== S.opt.camera) {
        view.cam = S.opt.camera;
        view.hd = undefined;
      }
    };
  const opts = () => {
    const o = S.opt;
    $('#ot').textContent = inGame ? 'SETTINGS' : 'OPTIONS';
    $('#tabs').innerHTML = Object.keys(ROWS)
      .map((n) => `<button class="bx${n === tab ? ' on' : ''}" data-tab="${n}">${n}</button>`)
      .join('');
    $('#pane').innerHTML =
      (tab === 'Race'
        ? `<div class="cams">${[
            ['Behind', 'Follow your car'],
            ['Above', 'Helicopter, sees far ahead']
          ]
            .map(
              ([n, d]) =>
                `<button class="cam${o.camera === n ? ' on' : ''}" data-o="camera" data-v="${n}"><canvas data-c="${n}"></canvas><span><b>${n}` +
                ` camera</b>${d}</span></button>`
            )
            .join('')}` + `</div>`
        : '') +
      ROWS[tab]
        .filter(([, k]) => !(inGame && k === 'level'))
        .map(
          ([l, k, v]) =>
            `<div class="row" style="min-height:44px"><span>${l}${inGame && (k === 'grid' || k === 'crash') ? ' <small style="font-size:16px;font-weight:600">(next race)</small>' : ''}` +
            `</span><span class="seg">${v.map((x) => `<button class="${o[k] === x ? 'on' : ''}" style="height:40px" data-o="${k}" data-v="${x}">${x}</button>`).join('')}` +
            `</span></div>`
        )
        .join('') +
      (tab === 'Race'
        ? ''
        : tab === 'Assists'
          ? `<p style="margin:0;font-size:18px;line-height:1.35"><b>Brake help ${o.help.toLowerCase()}:</b> ${{ Off: 'you do all the braking.', Low: 'only a light touch when you arrive far too fast.', Medium: 'slows you for the corner, but not enough on its own.', High: 'brakes for every corner. Safe, but slower.' }[o.help]}` +
            `<br><b>Steering help ${o.shelp.toLowerCase()}:</b> ${{ Off: 'you hold the car in the bend yourself.', Low: 'holds a third of the outward pull.', High: 'holds most of the outward pull.' }[o.shelp]}` +
            `</p>${inGame ? '' : '<p style="margin:0;font-size:16px">You can also change this in the pause menu, under Settings.</p>'}`
          : tab === 'Saves'
            ? `<p style="margin:0;font-size:19px;line-height:1.35">Settings and best laps stay in this browser. Your championship and career ` +
              `save by themselves after every race${{ on: ', here and in your own Claude storage', off: '. Only in this browser right now', error: '. The last copy to Claude storage failed, so it is only in this browser', wait: '' }[FL.store.st.cloud] || ''}` +
              `.</p><button class="bx" data-wipe="1" style="height:48px;width:280px;font-size:19px">Reset record and best laps</button>`
            : '');
    if (tab === 'Race')
      document.querySelectorAll('[data-c]').forEach((c) => {
        const v = new PL.View(document.createElement('div'));
        v.size(300);
        v.start(demoRace(), c.dataset.c);
        v.draw(0.016, {});
        c.width = 300;
        c.height = 74;
        c.getContext('2d').drawImage(v.c, 0, c.dataset.c === 'Behind' ? -84 : -70, 300, 195);
      });
  };
  // ---- grid helpers
  const entry = (ui.entry = (ti, di) => {
    const t = PL.TEAMS[ti],
      d = t.d[di];
    return { t, d: di, ovr: d.ovr, car: t.car, code: d.code, name: d.last };
  });
  const field = (ui.field = () =>
    PL.TEAMS.flatMap((t) => [entry(t.i, 0), entry(t.i, 1)]).sort((a, b) => PL.rate(b.car, b.ovr) - PL.rate(a.car, a.ovr)));
  ui.boostMe = (g, sk) => ({ ...g, me: true, ...PL.mine(g.car, sk) });
  const quick = () => {
    let g = field()
        .map((x) => ({ ...x, q: PL.rate(x.car, x.ovr) + Math.random() * 7 }))
        .sort((a, b) => b.q - a.q),
      k = g.findIndex((x) => x.t.i === S.team && x.d === S.d),
      me = g.splice(k, 1)[0],
      p = { First: 0, Last: 21 }[S.opt.grid] ?? k;
    g.splice(p, 0, { ...ui.boostMe(me), tyre: S.tyre });
    start({ track: S.track, laps: S.laps, weather: S.weather, wing: S.wing, grid: g, title: PL.TRACKS[S.track].name });
  };
  // ---- race. cfg: {track, laps, weather, wing, grid, title, quali, onEnd(result), onQuit, head}
  const start = (ui.start = (o) => {
    cfg = o;
    show('race');
    if (!view) view = ui.view = new PL.View($('#cv'));
    fit();
    view.size(W / 2);
    r = ui.r = new PL.Race({
      track: o.track,
      laps: o.laps,
      weather: o.weather,
      level: S.opt.level,
      wing: o.wing,
      grid: o.grid.map((g) => ({ ...g })),
      help: S.opt.help,
      steerHelp: S.opt.shelp,
      quali: o.quali,
      crash: S.opt.crash,
      seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0
    });
    view.start(r, S.opt.camera);
    tvOpt();
    PL.tv.reset(r, view);
    paused = false;
    scene = null;
    plan = [];
    intro = !o.quali && PL.tv.on ? 0.001 : 0;
    document.body.classList.toggle('intro', !!intro);
    endT = 0;
    clear();
    bans = msgT = 0;
    document.body.classList.remove('scene', 'pit');
    for (const q of ['#ban', '#sub', '#msg', '#pause']) $(q).classList.remove('on');
    $('#prest').style.display = o.onEnd ? 'none' : '';
    const T = PL.TRACKS[o.track],
      big = r.cars.length > 1;
    $('#mm').innerHTML =
      `<path d="${T.d}" fill="none" stroke="#14121C" stroke-width="9" stroke-linejoin="round"/><path d="${T.d}` +
      `" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>` +
      r.cars
        .map((c) => `<circle r="${c.me ? 5 : 3}" fill="${c.me ? '#FFD83A' : c.t.a}" stroke="#14121C" stroke-width="1.4"/>`)
        .sort()
        .join('');
    mapInit(o.track);
    dots();
    $('#tow').style.display = big ? '' : 'none';
    $('#b2').style.visibility = $('#b4').style.visibility = big ? '' : 'hidden';
    document.body.classList.toggle('grid', r.phase === 'grid');
    FL.sound.crowd(0.1);
    if (o.quali) msg('QUALIFYING: ONE FAST LAP', 1, 2.6);
    if (intro) banner(PL.TRACKS[o.track].city.toUpperCase(), `${r.cars.length} CARS, ${r.laps} LAPS`, 99);
    if (!S.seen) help(true);
  });
  let intro = 0,
    plan = [],
    mapP = null;
  const introEnd = () => {
    intro = 0;
    view.eye = null;
    view.cxs = undefined;
    view.hd = undefined;
    document.body.classList.remove('intro');
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    bans = 0;
    clear();
  };
  const mapInit = (id) => {
    const p = $('#mm path'),
      L = p.getTotalLength(),
      tr = PL.track(id),
      pts = [];
    for (let i = 0; i <= 160; i++) {
      const q = p.getPointAtLength((L * i) / 160);
      pts.push([q.x, q.y]);
    }
    // match the drawn outline to the race track: same bounding box, so a simple scale works
    const T = PL.TRACKS[id],
      raw = T.p.split(' ').map((q) => q.split(',').map(Number)),
      b = (A, k) => [Math.min(...A.map((q) => q[k])), Math.max(...A.map((q) => q[k]))];
    const [x0, x1] = b(raw, 0),
      [y0, y1] = b(raw, 1),
      turn = y1 - y0 > 1.15 * (x1 - x0),
      X = raw.map(([x, y]) => (turn ? [-y, x] : [x, y])),
      [a0, a1] = b(X, 0),
      [c0, c1] = b(X, 1),
      [m0, m1] = b(pts, 0),
      [n0, n1] = b(pts, 1);
    let len = 0;
    raw.forEach((q, i) => {
      const w = raw[(i + 1) % raw.length];
      len += Math.hypot(w[0] - q[0], w[1] - q[1]);
    });
    const k = Math.max(2050, Math.min(3300, len * 0.56)) / len;
    mapP = (s) => {
      const i = Math.floor((((s % tr.L) + tr.L) % tr.L) / 5) % tr.n;
      let x = tr.x[i] / k,
        y = tr.y[i] / k;
      if (turn) [x, y] = [-y, x];
      return [m0 + ((x - a0) / (a1 - a0)) * (m1 - m0), n0 + ((y - c0) / (c1 - c0)) * (n1 - n0)];
    };
  };
  const help = (on) => {
    $('#help').classList.toggle('on', on);
    if (on) paused = true;
    else {
      S.seen = true;
      write();
      paused = $('#pause').classList.contains('on');
    }
    clear();
  };
  const pause = (ui.pause = (on = !$('#pause').classList.contains('on')) => {
    if (cur !== 'race' || !r || scene || endT || intro || $('#help').classList.contains('on')) return;
    $('#pause').classList.toggle('on', on);
    $('#pcam').textContent = 'Camera: ' + S.opt.camera;
    paused = on;
    clear();
    if (on) {
      FL.sound.crowd(0);
      FL.sound.engine({ on: false });
    }
  });
  const banner = (t, s, d = 1.7) => {
    const b = $('#ban');
    b.classList.remove('on');
    void b.offsetWidth;
    b.textContent = t;
    b.style.fontSize = (t.length > 14 ? 30 : t.length > 9 ? 38 : 50) + 'px';
    b.classList.add('on');
    $('#sub').textContent = s || '';
    $('#sub').classList.toggle('on', !!s);
    bans = d;
    $('#msg').classList.remove('on');
  };
  const msg = (t, ok, d = 1.1) => {
    const e = $('#msg');
    e.classList.remove('on');
    void e.offsetWidth;
    e.textContent = t;
    e.className = 'px on' + (ok === 1 ? ' ok' : ok === -1 ? ' no' : '');
    msgT = d;
  };
  const P = (n) => FL.sound.play(n),
    shakeK = () => ({ Off: 0, Low: 0.5, Full: 1 })[S.opt.shake];
  const event = (e) => {
    const me = r.me;
    PL.tv.event(e);
    switch (e.e) {
      case 'light':
        P('lamp');
        break;
      case 'go':
        P('go');
        FL.sound.fan('roar', 0.8);
        break;
      case 'green':
        P('lamp');
        break;
      case 'start':
        msg(
          !e.d
            ? 'PERFECT START'
            : e.d < 0.1
              ? 'GOOD START'
              : e.d < 0.25
                ? e.hi
                  ? 'WHEELSPIN'
                  : 'SLOW START'
                : e.hi
                  ? 'BIG WHEELSPIN'
                  : 'TERRIBLE START',
          e.d < 0.1 ? 1 : -1,
          1.6
        );
        document.body.classList.remove('grid');
        P(e.d < 0.1 ? 'good' : 'bad');
        break;
      case 'pos':
        if (r.clock - (r.saidPos || 0) < 1.4 && e.pos !== 1) break;
        r.saidPos = r.clock;
        if (e.up) {
          msg(e.who.out || e.who.spin ? `P${e.pos}  ${e.who.code} IS OUT` : `P${e.pos}  PASSED ${e.who.code}`, 1);
          P('good');
          if (e.pos === 1) {
            banner('INTO THE LEAD!', '', 1.5);
            FL.sound.fan('roar', 1);
          }
        } else msg(`P${e.pos}  ${e.who.code} GOT BY`, -1);
        break;
      case 'wall':
        P('wall');
        view.bump(e.h ? 1 : 0.4);
        if (e.big) msg('CRASH! BRAKE EARLIER', -1, 1.4);
        break;
      case 'touch':
        P('touch');
        view.bump(e.side ? 0.12 : 0.25);
        break;
      case 'grass':
        msg('OFF THE TRACK', -1, 0.8);
        view.bump(0.3);
        break;
      case 'over':
        msg('OVERTAKE MODE', 1, 0.8);
        P('over');
        break;
      case 'lap': {
        const best = S.laprec[cfg.track],
          nb = !best || e.t < best;
        if (nb) {
          S.laprec[cfg.track] = e.t;
          write();
        }
        if (r.phase !== 'done') msg(`LAP ${fmt(e.t)}${nb && best ? '  BEST EVER' : ''}`, nb ? 1 : 0, 1.8);
        break;
      }
      case 'final':
        setTimeout(() => r && r.phase === 'race' && msg('FINAL LAP', 0, 1.6), 1900);
        break;
      case 'fast':
        setTimeout(() => r && r.phase === 'race' && msg('FASTEST LAP', 1, 1.2), 900);
        break;
      case 'rain':
        msg(e.on ? 'RAIN IS COMING' : 'THE RAIN STOPS', 0, 2.4);
        break;
      case 'pit':
        document.body.classList.add('pit');
        clear();
        break;
      case 'wheel':
        P('gun');
        break;
      case 'fresh':
        P(e.time < 3 ? 'fire' : 'good');
        break;
      case 'out':
        document.body.classList.remove('pit');
        msg(`BACK OUT  P${me.pos}`, 0, 1.4);
        break;
      case 'fin':
        finish();
        break;
    }
  };
  const finish = () => {
    const R = r.result(),
      p = R.findIndex((x) => x.c.me) + 1;
    ui.res = { R, p, best: r.me.best, fast: r.fast, stops: r.me.stops, pen: r.me.pen };
    document.body.classList.remove('pit');
    document.body.classList.add('scene');
    if (cfg.quali) {
      banner(fmt(r.me.best), 'QUALIFYING LAP', 99);
      P('good');
      endT = 3;
      return;
    }
    banner(p === 1 ? 'YOU WIN!' : `P${p}`, `CHEQUERED FLAG  ${PL.TRACKS[cfg.track].name.toUpperCase()}`, 99);
    FL.sound.fan('roar', p < 4 ? 1.3 : 0.6);
    P(p < 11 ? 'try' : 'good');
    endT = 4.2;
    plan = [...(PL.tv.clip() ? ['rep'] : []), ...(p === 1 ? ['win'] : []), p <= 3 ? 'pod' : p <= 10 ? 'points' : 'loss'];
  };
  // after the flag: the replay, donuts for a winner, then the podium or a closing scene
  const next = () => {
    if (scene && scene.rep) PL.tv.stop();
    if (cfg.quali || !plan.length) return end();
    const k = plan.shift(),
      p = ui.res.p,
      t = r.me.t;
    view.t = 0;
    scene = { k };
    if (k === 'rep') {
      scene.rep = 1;
      $('#ban').classList.remove('on');
      $('#sub').classList.remove('on');
      endT = 14;
      PL.tv.play();
      P('radio');
      return;
    }
    if (k === 'win') {
      scene.film = { kind: 'win', t };
      endT = 5;
      banner('DONUT TIME!', PL.TRACKS[cfg.track].city.toUpperCase(), 99);
      FL.sound.fan('roar', 1.3);
      P('skid');
      return;
    }
    if (k === 'pod') {
      scene.P = ui.res.R.slice(0, 3).map((x) => ({ t: x.c.t, name: x.c.name }));
      endT = 7;
      banner(['WINNER!', 'SECOND!', 'THIRD!'][p - 1], scene.P.map((x, i) => `${i + 1} ${x.name}`).join('  '), 99);
      FL.sound.fan('roar', 1.3);
      P('try');
      return;
    }
    scene.film = { kind: k, t };
    endT = 4.6;
    banner(k === 'points' ? 'IN THE POINTS!' : 'NO POINTS', `YOU FINISH P${p}`, 99);
    P(k === 'points' ? 'good' : 'bad');
    FL.sound.fan(k === 'points' ? 'roar' : 'groan', 0.8);
  };
  const rows = (ui.rows = (R, from, to) =>
    R.slice(from, to)
      .map(
        (x, i) =>
          `<tr class="${x.c.me ? 'me' : ''}"><td>${from + i + 1}</td><td><s style="background:${x.c.t.a}"></s>${esc(x.c.name)}</td><td>${x.out ? 'OUT' : from + i ? '+' + (x.t - R[0].t).toFixed(1) : fmt(x.t)}` +
          `</td></tr>`
      )
      .join(''));
  // a film on its own, used when the season is decided: {kind: 'champ' | 'lost', t, c, title, sub}
  let film = null;
  ui.film = (o, done) => {
    if (!view) view = ui.view = new PL.View($('#cv'));
    show('race');
    fit();
    view.size(W / 2);
    view.c.style.transform = '';
    view.tf = '';
    view.t = 0;
    film = { o, done, left: o.kind === 'champ' ? 11 : 7.5, n: 0 };
    paused = false;
    document.body.classList.remove('grid', 'pit');
    document.body.classList.add('scene');
    for (const q of ['#msg', '#pause', '#help']) $(q).classList.remove('on');
    banner(o.title, o.sub, 99);
    FL.sound.fan(o.kind === 'champ' ? 'roar' : 'groan', 1.3);
    P(o.kind === 'champ' ? 'try' : 'bad');
  };
  const filmEnd = () => {
    const f = film;
    film = null;
    document.body.classList.remove('scene');
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    FL.sound.crowd(0);
    f.done();
  };
  const end = () => {
    const q = ui.res,
      R = q.R,
      me = r.me,
      done = r;
    document.body.classList.remove('scene', 'pit', 'grid');
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    endT = 0;
    scene = null;
    FL.sound.engine({ on: false });
    if (cfg.quali) {
      const f = cfg;
      r = ui.r = null;
      f.onEnd(q);
      return;
    }
    if (!cfg.onEnd) {
      S.rec.n++;
      if (q.p === 1) S.rec.w++;
      if (q.p <= 3) S.rec.p++;
      write();
    }
    $('#eh').textContent = q.p === 1 ? 'YOU WIN!' : `YOU FINISH P${q.p}`;
    $('#ep').textContent = (cfg.head && cfg.head(q)) || `${PL.TRACKS[cfg.track].name}, ${cfg.laps} laps`;
    const li = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`,
      near = q.p > 10 ? rows(R, q.p - 1, q.p) : rows(R, 9, 10);
    $('#stats').innerHTML =
      `<table class="tt"><tbody>${rows(R, 0, 9)}${near}</tbody></table><div class="rt"><ul>${li('Started', 'P' + (done.cars.indexOf(me) + 1))}` +
      `${li('Your best lap', fmt(q.best))}${li('Fastest lap', `${esc(q.fast.c.code)} ${fmt(q.fast.t)}`)}${li('Pit stops', q.stops)}${q.pen ? li('Jump start', '+5s') : ''}` +
      `${li('Tyres at the end', PL.TYRES[me.tyre].n + ' ' + Math.max(0, Math.round((1 - me.wear) * 100)) + '%')}</ul></div>`;
    $('#eq').style.display = cfg.onEnd ? 'none' : '';
    $('#ec').style.display = cfg.onEnd ? '' : 'none';
    r = ui.r = null;
    show('end');
  };
  // ---- HUD
  const E = {},
    set = (e, k, v) => {
      if (e['_' + k] !== v) {
        e['_' + k] = v;
        k === 't' ? (e.textContent = v) : (e.style[k] = v);
      }
    };
  let hudT = 0;
  const dots = () => {
    const me = r.me,
      C = document.querySelectorAll('#mm circle');
    let j = 0;
    for (const c of [...r.cars.filter((x) => !x.me), me]) {
      const [x, y] = mapP(c.s),
        e = C[j++];
      {
        e.setAttribute('cx', x.toFixed(1));
        e.setAttribute('cy', y.toFixed(1));
        const f = c.me ? '#FFD83A' : c.t.a,
          q = c.me ? 5 : 3;
        if (e._f !== f) {
          e._f = f;
          e.setAttribute('fill', f);
          e.setAttribute('r', q);
        }
        e.style.display = c.pit || c.gone ? 'none' : '';
      }
    }
  };
  const hud = (dt) => {
    if (!E.hp)
      for (const [k, q] of Object.entries({
        hp: '#hp',
        hl: '#hl',
        hg: '#hg',
        spd: '#spd',
        tyl: '#tyl',
        tyb: '#tyb',
        bab: '#bab',
        b1: '#b1',
        b2: '#b2',
        b3: '#b3',
        b4: '#b4',
        b4s: '#b4 span',
        rv: '#revs u b',
        rt: '#revs span',
        pt: '#pt span',
        pn: '#pn u b'
      }))
        E[k] = $(q);
    const me = r.me,
      g = r.phase === 'grid' || me.react > 5;
    document.body.classList.toggle('grid', g);
    if (g) {
      const z = r.zone;
      set(E.b4s, 't', z === 2 ? 'LET GO' : 'HOLD');
      E.b4.classList.add('hold');
      if (E.z !== z) {
        E.z = z;
        for (const q of [E.b4, E.rv]) {
          q.classList.toggle('g', z === 1);
          q.classList.toggle('h', z === 2);
        }
      }
      set(
        E.rt,
        't',
        z === 1
          ? 'GREEN! KEEP IT IN THE BOX'
          : z === 2
            ? 'TOO MUCH! LET GO A LITTLE'
            : r.held
              ? 'KEEP HOLDING UNTIL IT IS GREEN'
              : 'HOLD THE YELLOW BUTTON'
      );
      set(E.rv, 'width', ((r.revs || 0) * 100).toFixed(1) + '%');
      set(E.hp, 't', 'P' + (r.cars.indexOf(me) + 1));
      set(E.hl, 't', r.laps + ' LAPS');
      set(E.hg, 't', me.code);
      return;
    }
    if (E.b4.classList.contains('hold')) {
      E.b4.classList.remove('hold', 'g', 'h');
      E.z = -1;
      E.b4s.innerHTML = 'OVER<br>TAKE';
      delete E.b4s._t;
    }
    if (r.stop) {
      const s = r.stop;
      set(E.pt, 't', s.time.toFixed(1) + 's');
      set(E.pn, 'left', (s.needle * 100).toFixed(1) + '%');
      document.querySelectorAll('#pw i').forEach((e, i) => {
        e.className = s.marks[i] !== undefined ? 'q' + s.marks[i] : i === s.done && s.ph === 'work' ? 'now' : '';
      });
      return;
    }
    set(E.spd, 't', Math.round(me.v * 3.6) + ' KM/H');
    set(E.bab, 'width', Math.round(me.batt * 100) + '%');
    const w = Math.max(0, 1 - me.wear);
    set(E.tyb, 'width', Math.round(w * 100) + '%');
    set(E.tyb, 'background', w > 0.45 ? '#5BD66B' : w > 0.2 ? '#FFD83A' : '#FF5A3C');
    set(E.tyl, 't', PL.TYRES[me.tyre].sh);
    set(E.tyl, 'color', PL.TYRES[me.tyre].c === '#2878FF' ? '#7FB0FF' : PL.TYRES[me.tyre].c);
    E.b3.classList.toggle('no', me.batt < 0.05);
    E.b4.classList.toggle('no', !me.can && !me.over);
    E.b4.classList.toggle('go', !!me.can || me.over > 0);
    E.b1.classList.toggle('warn', !!me.warn && !(me.press > 0.3));
    {
      const p = Math.round(me.press * 20) * 5 || 0;
      if (E.bp !== p) {
        E.bp = p;
        E.b1.style.backgroundImage = p ? `linear-gradient(0deg,#FFD83A ${p}%,transparent ${p}%)` : '';
        E.b1.style.color = p > 45 ? '#14121C' : '';
      }
    }
    set(E.b2, 't', r.pitReq ? 'PIT ' + PL.TYRES[r.pitReq].sh : 'PIT');
    E.b2.classList.toggle('on', !!r.pitReq || ((me.wear > 0.85 || me.dmg > 0.3) && ((hudT * 3) & 1) === 1));
    E.b2.classList.toggle('no', me.lap >= r.laps);
    if ((hudT += dt) < 0) return;
    if (Math.floor(hudT * 8) === E.q) return;
    E.q = Math.floor(hudT * 8);
    dots();
    if (cfg.quali) {
      set(E.hp, 't', 'Q');
      set(E.hl, 't', me.lap ? fmt(me.lapT).slice(0, -2) : 'GET READY');
      set(E.hg, 't', 'LAP');
    } else {
      set(E.hp, 't', 'P' + me.pos);
      set(E.hl, 't', `LAP ${cl(me.lap, 1, r.laps)}/${r.laps}`);
      const a = me.ahead,
        b = r.order[me.pos];
      set(
        E.hg,
        't',
        a
          ? '+' + Math.min(99, (a.prog - me.prog) / Math.max(20, me.v)).toFixed(1) + 's'
          : b
            ? '-' + Math.min(99, (me.prog - b.prog) / Math.max(20, b.v)).toFixed(1) + 's'
            : ''
      );
      let k = cl(me.pos - 3, 0, r.order.length - 5);
      $('#tow').innerHTML = r.order
        .slice(k, k + 5)
        .map(
          (c, i) =>
            `<li class="${c.me ? 'me' : c.gone ? 'out' : ''}"><b>${k + i + 1}</b><i style="background:${c.t.a}"></i>${esc(c.code)}</li>`
        )
        .join('');
    }
  };
  // ---- input
  const keys = {},
    ed = {},
    dn = {};
  let sx = 0;
  const clear = (ui.clear = () => {
    sx = 0;
    for (const o of [keys, ed, dn]) for (const k in o) delete o[k];
    document.querySelectorAll('.pb.dn').forEach((b) => b.classList.remove('dn'));
  });
  ui.dn = dn;
  ui.ed = ed;
  const read = () => {
    let s = sx;
    if (keys.ArrowLeft || keys.KeyA || dn.l) s--;
    if (keys.ArrowRight || keys.KeyD || dn.r) s++;
    return {
      steer: cl(s, -1, 1),
      brake: !!(keys.ArrowDown || keys.KeyS || dn.brake),
      boost: !!(keys.Space || keys.ArrowUp || keys.KeyW || dn.boost),
      hold: !!(dn.over || keys.Space || keys.KeyE || keys.ArrowUp),
      over: !!ed.over,
      tap: !!ed.tap
    };
  };
  addEventListener('keydown', (e) => {
    if (intro && cur === 'race' && /Enter|Space|Key[EDSA]|Arrow/.test(e.code)) {
      e.preventDefault();
      introEnd();
      return;
    }
    if (inGame && cur === 'opts' && e.code === 'Escape') {
      if (!e.repeat) backToRace();
      return;
    }
    if (cur !== 'race') return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) pause();
      return;
    }
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = 1;
    if (e.code === 'KeyE' || e.code === 'ShiftLeft') ed.over = 1;
    if (e.code === 'Space' || e.code === 'KeyE') ed.tap = 1;
    if (e.code === 'KeyQ') pitTap();
    if (e.code === 'Enter' && document.body.classList.contains('scene')) $('#skip').click();
  });
  addEventListener('keyup', (e) => {
    delete keys[e.code];
  });
  addEventListener('blur', () => clear());
  const pitTap = () => {
    if (!r || paused || cfg.quali || r.stop || r.phase !== 'race' || r.me.lap >= r.laps) return;
    const k = r.request();
    msg(k ? `PIT THIS LAP: ${PL.TYRES[k].n}` : 'STAY OUT', 0, 1.2);
    P('ui');
  };
  // ---- loop
  let last = 0,
    acc = 0;
  const STEP = 1 / 60;
  ui.tick = (dt) => {
    if (film) {
      film.left -= dt;
      view.movie(dt, film.o);
      const n = Math.floor(view.t / 1.1);
      if (n !== film.n) {
        film.n = n;
        if (film.o.kind === 'champ') {
          P(n % 3 === 1 ? 'try' : 'boom');
          if (n % 3 === 0) FL.sound.fan('roar', 1.2);
        } else if (n % 2) P('boomfar');
      }
      if (film.left <= 0) filmEnd();
      return;
    }
    if (!r || cur !== 'race' || paused) return;
    if (intro) {
      intro += dt;
      if (!PL.tv.intro(intro)) introEnd();
      else {
        if (intro > 3.1 && intro - dt <= 3.1) {
          const m = r.me;
          banner('P' + (r.cars.indexOf(m) + 1), `${m.name}, ${m.t.n}`, 99);
        }
        view.draw(dt, {});
        FL.sound.engine({ on: true, v: 0, revs: 0.06, gas: 0.1, boost: false, slide: 0, kerb: false, dirt: false, wet: r.wet, riv: [] });
        return;
      }
    }
    if (scene) {
      if (scene.rep) {
        if (!PL.tv.show(dt)) return next();
        view.draw(dt, { shake: 0 });
      } else if (scene.film) view.movie(dt, scene.film);
      else {
        view.podium(dt, scene.P, ui.res.p);
        const n = Math.floor(view.t / 1.2);
        if (n !== scene.n) {
          scene.n = n;
          if (ui.res.p === 1 && n) P('boom');
        }
      }
      if (scene.k === 'win') {
        const n = Math.floor(view.t / 0.9);
        if (n !== scene.n) {
          scene.n = n;
          P(n % 2 ? 'boomfar' : 'skid');
        }
      }
      if ((endT -= dt) <= 0) next();
      return;
    }
    acc += dt;
    let n = 0;
    while (acc >= STEP && n++ < 5) {
      acc -= STEP;
      const i = read();
      r.step(STEP, i);
      PL.tv.rec();
      for (const k in ed) delete ed[k];
      const E2 = r.events.splice(0);
      for (const e of E2) event(e);
      if (!r) return;
    }
    if (n >= 5) acc = 0;
    if (endT > 0 && (endT -= dt) <= 0) {
      endT = 0.001;
      next();
      if (!r) return;
    }
    if (bans > 0 && (bans -= dt) <= 0) {
      $('#ban').classList.remove('on');
      $('#sub').classList.remove('on');
    }
    if (msgT > 0 && (msgT -= dt) <= 0) $('#msg').classList.remove('on');
    if (scene) return;
    view.draw(dt, { shake: shakeK(), a: Math.min(1, acc / STEP) });
    hud(dt);
    PL.tv.tick(dt);
    const me = r.me;
    sound(me);
  };
  const sound = (me) => {
    const g = r.phase === 'grid' || me.react > 5,
      L = r.tr.L,
      near = [];
    for (const c of r.cars)
      if (!c.me && !c.pit && !c.gone) {
        let d = (c.s - me.s) % L;
        if (d > L / 2) d -= L;
        if (d < -L / 2) d += L;
        if (Math.abs(d) < 70) near.push({ d, x: c.x - me.x, v: g ? 18 : c.v });
      }
    near.sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
    const x = Math.abs(me.x),
      i = r.seg(me.s),
      pit = r.stop;
    FL.sound.engine({
      on: true,
      v: pit ? 14 : me.v,
      revs: g ? r.revs || 0.08 : pit && pit.ph === 'work' ? 0.12 : undefined,
      gas: g ? (r.revs ? 0.8 : 0.15) : pit ? 0.3 : me.brk > 0.1 ? 0 : 1,
      boost: !!(me.boost || me.over),
      slide: pit ? 0 : Math.max(me.slide || 0, me.brk > 0.85 && me.v > 45 ? 0.05 : 0),
      kerb: x > 0.97 && x < 1.13 && me.v > 8,
      dirt: x >= 1.13 && me.v > 5,
      wet: r.wet,
      riv: pit ? [] : near.slice(0, 3)
    });
    if (Math.floor(hudT * 4) !== sound.q) {
      sound.q = Math.floor(hudT * 4);
      FL.sound.crowd(r.tr.stL[i] || r.tr.stR[i] ? 0.35 : 0.03);
    }
  };
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (!ui.manual) ui.tick(dt);
    requestAnimationFrame(loop);
  };
  ui.init = () => {
    fit();
    addEventListener('resize', fit);
    apply();
    show('menu');
    requestAnimationFrame(loop);
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause(true);
    });
    document.addEventListener(
      'pointerdown',
      () => {
        FL.sound.start();
        if (cur !== 'race') FL.sound.music(true);
      },
      { once: true }
    );
    $('#stage').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (b.closest('#comp') && !d.go) {
        snd();
        PL.modes.tap(d, b);
        return;
      }
      if (d.go) {
        snd();
        if (inGame && cur === 'opts') backToRace();
        else show(d.go);
      } else if (d.mode) {
        snd();
        PL.modes.open(d.mode);
      } else if (d.tm) {
        snd();
        S.team = (S.team + +d.tm + 11) % 11;
        write();
        teams();
      } else if (d.dr) {
        snd();
        S.d = +d.dr;
        write();
        teams();
      } else if (d.ty) {
        snd();
        S.tyre = d.ty;
        write();
        setup();
      } else if (d.lp) {
        snd();
        S.laps = +d.lp;
        write();
        setup();
      } else if (d.we) {
        snd();
        S.weather = d.we;
        write();
        setup();
      } else if (d.wg) {
        snd();
        S.wing = +d.wg;
        write();
        setup();
      } else if (d.lv) {
        snd();
        nextLevel();
        setup();
      } else if (d.pick) {
        snd();
        pick();
      } else if (d.tr) {
        snd();
        S.track = +d.tr;
        write();
        show('setup');
      } else if (d.tab) {
        snd();
        tab = d.tab;
        opts();
      } else if (d.o) {
        S.opt[d.o] = d.v;
        write();
        apply();
        live();
        snd();
        if (d.o === 'music') FL.sound.music(true);
        opts();
      } else if (d.wipe) {
        snd();
        S.rec = { n: 0, w: 0, p: 0 };
        S.laprec = {};
        write();
        toast('Record and best laps reset');
      } else if (b.id === 'go' || b.id === 'again') {
        snd();
        quick();
      }
    });
    const on = (q, f) => $(q).addEventListener('click', f);
    on('#pkb', () => {
      snd();
      show('setup');
    });
    on('#econt', () => {
      snd();
      cfg.onEnd(ui.res);
    });
    on('#skip', () => {
      if (film) {
        if (view.t > 0.7) filmEnd();
        return;
      }
      if (endT < (scene ? (scene.rep ? 13.2 : scene.film ? 4 : 6.4) : 2.4) && endT > 0) next();
    });
    on('#pz', () => pause(true));
    on('#pres', () => pause(false));
    on('#phelp', () => help(true));
    on('#hgo', () => {
      snd();
      help(false);
    });
    on('#pcam', () => {
      S.opt.camera = S.opt.camera === 'Above' ? 'Behind' : 'Above';
      write();
      view.cam = S.opt.camera;
      view.hd = undefined;
      $('#pcam').textContent = 'Camera: ' + S.opt.camera;
      view.draw(0, {});
    });
    on('#pset', () => {
      snd();
      inGame = true;
      show('opts');
    });
    const ask = (v) => {
      $('#pause').classList.toggle('ask', v);
      if (v) $('#rno').focus();
    };
    on('#prest', () => ask(true));
    on('#rno', () => ask(false));
    on('#ryes', () => {
      ask(false);
      (() => start(cfg))();
    });
    addEventListener(
      'keydown',
      (e) => {
        if ($('#pause').classList.contains('ask') && (e.code === 'Escape' || e.code === 'KeyP')) {
          e.stopImmediatePropagation();
          if (!e.repeat) ask(false);
        }
      },
      true
    );
    on('#pquit', () => {
      const c = cfg;
      $('#pause').classList.remove('on');
      document.body.classList.remove('pit', 'grid', 'intro');
      r = ui.r = null;
      if (c.onQuit) c.onQuit();
      else show('menu');
    });
    const pad = (q, k, edge) => {
      const b = $(q);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (paused) return;
        b.classList.add('dn');
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          /* fine */
        }
        dn[k] = 1;
        if (edge) ed[edge] = 1;
      });
      const u = () => {
        b.classList.remove('dn');
        delete dn[k];
      };
      b.addEventListener('pointerup', u);
      b.addEventListener('pointercancel', u);
    };
    pad('#b1', 'brake');
    pad('#b3', 'boost');
    pad('#b4', 'over', 'over');
    pad('#ptap', 'tap', 'tap');
    $('#b2').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pitTap();
    });
    $('#race').addEventListener('pointerdown', () => {
      if (intro && !paused && !$('#help').classList.contains('on')) introEnd();
    });
    // steering: slide a thumb from one arrow to the other without lifting it
    const st = $('#str'),
      stm = (e) => {
        const [x] = ui.map(e.clientX, e.clientY),
          half = 81 * (S.opt.size === 'Large' ? 1.14 : 1),
          left = x < (S.opt.side === 'Left' ? W - 14 - half : 14 + half);
        dn.l = left ? 1 : 0;
        dn.r = left ? 0 : 1;
        $('#sl').classList.toggle('dn', left);
        $('#sr').classList.toggle('dn', !left);
      };
    let sid = null;
    st.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (paused) return;
      sid = e.pointerId;
      try {
        st.setPointerCapture(sid);
      } catch {
        /* fine */
      }
      stm(e);
    });
    st.addEventListener('pointermove', (e) => {
      if (e.pointerId === sid) stm(e);
    });
    const su = (e) => {
      if (e.pointerId !== sid) return;
      sid = null;
      delete dn.l;
      delete dn.r;
      $('#sl').classList.remove('dn');
      $('#sr').classList.remove('dn');
    };
    st.addEventListener('pointerup', su);
    st.addEventListener('pointercancel', su);
    const z = $('#zone');
    let id = null,
      bx = 0;
    z.addEventListener('pointerdown', (e) => {
      if (id !== null) return;
      id = e.pointerId;
      try {
        z.setPointerCapture(id);
      } catch {
        /* fine */
      }
      bx = ui.map(e.clientX, e.clientY)[0];
    });
    z.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) sx = cl((ui.map(e.clientX, e.clientY)[0] - bx) / 46, -1, 1);
    });
    const zu = (e) => {
      if (e.pointerId === id) {
        id = null;
        sx = 0;
      }
    };
    z.addEventListener('pointerup', zu);
    z.addEventListener('pointercancel', zu);
  };
})();
