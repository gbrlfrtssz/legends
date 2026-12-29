// Screens, controls, HUD and the game loop.
(() => {
  const $ = (s) => document.querySelector(s),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DEF = {
    opt: {
      camera: 'Side',
      mins: '2',
      level: 'Normal',
      music: 'Low',
      crowd: 'High',
      hits: 'High',
      side: 'Right',
      size: 'Normal',
      auto: 'On',
      ring: 'On',
      speed: 'Normal',
      shake: 'Full',
      flash: 'On',
      anim: 'On',
      rep: 'On',
      intro: 'On'
    },
    ven: 'h',
    home: 'NYK',
    away: 'SAS',
    lines: {},
    rec: { w: 0, l: 0 },
    help: false
  };
  const S = FL.settings.load(DEF);
  if (!S.cam2) {
    S.opt.camera = 'Side';
    S.cam2 = 1;
  } // once: the TV view became the standard one
  const write = () => FL.settings.save(S),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])),
    lum = (h) => {
      const [r, g, b] = rgb(h);
      return r * 0.3 + g * 0.59 + b * 0.11;
    };
  const flag = (id) => {
    const k = HL.TEAMS[id].kit;
    return `<span class="fl" style="background:${k.j};color:${lum(k.j) > 140 ? '#111' : '#fff'};box-shadow:inset 0 -3px 0 ${k.t}">${id}</span>`;
  };
  let cur = 'menu',
    tab = 'Game',
    m = null,
    view = null,
    cfg = null,
    paused = false,
    W = 844,
    rot = false,
    sc = 1,
    bans = 0,
    msgT = 0,
    pickI = -1,
    lu = null,
    slow = 0;
  const ui = (HL.ui = { S, flag, esc, write, snd });
  const fit = () => {
    const vw = innerWidth,
      vh = innerHeight,
      coarse = matchMedia('(pointer:coarse)').matches;
    rot = coarse && vh > vw;
    const w = rot ? vh : vw,
      h = rot ? vw : vh;
    sc = Math.min(h / 390, w / 700);
    W = Math.min(980, w / sc);
    const st = $('#stage');
    st.style.width = W + 'px';
    const ox = (w - W * sc) / 2,
      oy = (h - 390 * sc) / 2;
    st.style.transform = rot ? `translate(${vw - oy}px,${ox}px) rotate(90deg) scale(${sc})` : `translate(${ox}px,${oy}px) scale(${sc})`;
    ui.map = (x, y) => (rot ? [(y - ox) / sc, (vw - oy - x) / sc] : [(x - ox) / sc, (y - oy) / sc]);
    if (view) view.size(W / 2);
  };
  const show = (ui.show = (n) => {
    cur = n;
    document.querySelectorAll('.scr').forEach((e) => e.classList.toggle('on', e.id === n));
    FL.sound.music(n !== 'match');
    if (n !== 'match') {
      FL.sound.crowd(0);
      FL.sound.settle(n === 'end' ? 6 : 1);
    }
  });
  const toast = (ui.toast = (t) => {
    const e = $('#toast');
    e.textContent = t;
    e.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => e.classList.remove('on'), 2200);
  });
  const line = (ui.line = (id) => {
    const t = HL.team(id),
      l = S.lines[id];
    return Array.isArray(l) && l.length === 5 && new Set(l).size === 5 && l.every((i) => t.squad[i]) ? l : HL.best(t.squad);
  });
  ui.side = (id, sq, l) => {
    const t = HL.team(id),
      s = sq || t.squad,
      n = l || line(id);
    return { id, name: t.name, kit: t.kit, five: n.map((i) => s[i]) };
  };
  // ---- team select
  const jersey = (k) =>
    `<svg class="j" aria-hidden="true" width="336" height="164" viewBox="0 0 336 164">` +
    `<path d="M0 164 L150 -4 L250 -4 L100 164 Z" fill="#fff" opacity=".16"/><g stroke="#111" stroke-width="5" stroke-linejoin="round">` +
    `<path d="M128 6 L118 8 C120 40 112 60 98 70 L98 176 L238 176 L238 70 C224 60 216 40 218 8 L208 6 Q168 74 128 6 Z" fill="${k.j}` +
    `"/><path d="M128 6 Q168 74 208 6 L198 4 Q168 54 138 4 Z M118 8 C120 40 112 60 98 70 L98 82 C120 70 130 44 128 6 Z M218 8 C216 40 ` +
    `224 60 238 70 L238 82 C216 70 206 44 208 6 Z" fill="${k.t}` +
    `"/><path d="M98 100 L110 100 L110 176 L98 176 Z M226 100 L238 100 L238 176 L226 176 Z" fill="${k.t}"/></g></svg>`;
  const arrow = (d) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="${d < 0 ? 'M15 3 L6 11 L15 19' : 'M7 3 L16 11 L7 19'}` +
    `" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const order = () => HL.IDS,
    seg = (ui.seg = (k, v, cur2, names) =>
      v
        .map((x, i) => `<button class="${String(cur2) === String(x) ? 'on' : ''}" data-${k}="${x}">${names ? names[i] : x}</button>`)
        .join(''));
  const teams = () => {
    const L = order();
    if (!L.includes(S.home)) S.home = 'NYK';
    if (!L.includes(S.away) || S.away === S.home) S.away = S.home === 'SAS' ? 'NYK' : 'SAS';
    $('#ven').innerHTML = seg('ven', ['h', 'a'], S.ven, ['At home', 'Away']);
    for (const k of ['home', 'away']) {
      const id = S[k],
        t = HL.team(id),
        r = HL.rate(t.squad, line(id)),
        pc = (v) => Math.max(8, Math.min(100, (v - 60) * 2.7));
      $('#' + k).style.background = dist(t.kit.t, t.kit.j) < 90 || t.kit.t === '#FFFFFF' ? '#C9CDD6' : t.kit.t;
      $('#' + k).innerHTML =
        jersey(t.kit) +
        (`<canvas class="mc" width="56" height="64" title="${HL.VENUE[id].mascot.name}` +
          `"></canvas><button class="ar bx" style="left:10px" data-k="${k}" data-d="-1" aria-label="Previous team">${arrow(-1)}` +
          `</button><button class="ar bx" style="right:10px" data-k="${k}" data-d="1" aria-label="Next team">${arrow(1)}` +
          `</button><div class="o" aria-label="Overall ${r.ovr}">${r.ovr}` +
          `<small>OVR</small></div><div class="info"><div style="flex:1;min-width:0"><div class="nt">${flag(id)}<span>${t.conf === 'E' ? 'East' : 'West'}` +
          `</span></div><h2>${t.city} ${t.name}</h2></div><div class="bars">${[
            ['OFF', r.off],
            ['3PT', r.thr],
            ['DEF', r.def]
          ]
            .map(([n, v]) => `<span>${n}</span><b><i style="width:${pc(v)}%"></i></b>`)
            .join('')}` +
          `</div></div>`);
      HL.drawMascot($('#' + k + ' .mc'), id);
      const h = $('#' + k + ' h2');
      for (let f = 20; f > 12 && h.scrollHeight > 46; f--) h.style.fontSize = f + 'px';
    }
    $('#rec').innerHTML =
      `<b>${HL.VENUE[S.ven === 'a' ? S.away : S.home].name}</b><br>4 x ${S.opt.mins} min, ${S.opt.level.toLowerCase()} level. Won ${S.rec.w}` +
      `, lost ${S.rec.l}`;
  };
  const cycle = (k, d) => {
    const L = order(),
      o = k === 'home' ? 'away' : 'home';
    let i = L.indexOf(S[k]);
    do i = (i + d + 30) % 30;
    while (L[i] === S[o]);
    S[k] = L[i];
    write();
    teams();
  };
  // ---- line-up: o = {id, squad, get, set, back}
  ui.lineup = (o) => {
    lu = o;
    pickI = -1;
    drawLu();
    show('lineup');
  };
  const SPOT = [
    [125, 132],
    [201, 112],
    [49, 112],
    [78, 74],
    [156, 70]
  ];
  const drawLu = () => {
    const t = HL.team(lu.id),
      sq = lu.squad || t.squad,
      n = lu.get(),
      out = sq.map((_, i) => i).filter((i) => !n.includes(i));
    $('#lt').innerHTML = esc(t.name.toUpperCase());
    $('#lh').textContent = `Team ${HL.rate(sq, n).ovr}`;
    $('#court').innerHTML =
      `<canvas width="250" height="146"></canvas>` +
      SPOT.map(
        ([x, y], s) =>
          `<button data-lu="${s}" class="${pickI === n[s] ? 'on' : ''}" style="left:${x * 2 - 66}px;top:${y * 2 - 84}px"><span>${HL.POSS[s + 1]}` +
          ` ${esc(sq[n[s]].name)}</span></button>`
      ).join('');
    HL.five(
      $('#court canvas'),
      lu.id,
      [4, 3, 1, 2, 0].map((s) => [sq[n[s]], ...SPOT[s]])
    );
    $('#bench').innerHTML =
      `<h2>${pickI < 0 ? 'TAP TWO TO SWAP' : 'SWAP WITH'}</h2>` +
      [...n, ...out]
        .slice(0, 11)
        .map(
          (i) =>
            `<button class="pl bx${pickI === i ? ' on' : ''}" data-lb="${i}"><b>${sq[i].num}</b><span>${esc(sq[i].name)}</span><em>${HL.POSS[sq[i].pos]}` +
            `, ${(sq[i].cm / 100).toFixed(2)} m</em><b>${sq[i].ovr}</b></button>`
        )
        .join('');
  };
  const tapLu = (i) => {
    if (pickI < 0 || pickI === i) {
      pickI = pickI === i ? -1 : i;
      return drawLu();
    }
    const n = [...lu.get()],
      a = n.indexOf(pickI),
      b = n.indexOf(i);
    if (a < 0 && b < 0) {
      pickI = i;
      return drawLu();
    }
    if (a >= 0 && b >= 0) [n[a], n[b]] = [n[b], n[a]];
    else if (a >= 0) n[a] = i;
    else n[b] = pickI;
    pickI = -1;
    lu.set(n);
    drawLu();
  };
  // ---- options
  const ROWS = {
    Game: [
      ['Minutes a quarter', 'mins', ['1', '2', '3']],
      ['Level', 'level', ['Easy', 'Normal', 'Hard']]
    ],
    Sound: [
      ['Music', 'music', ['Off', 'Low', 'High']],
      ['Crowd', 'crowd', ['Off', 'Low', 'High']],
      ['Ball and whistle', 'hits', ['Off', 'Low', 'High']]
    ],
    Controls: [
      ['Buttons on the', 'side', ['Left', 'Right']],
      ['Button size', 'size', ['Normal', 'Large']],
      ['Help with running', 'auto', ['Off', 'On']],
      ['Shot meter', 'ring', ['Off', 'On']],
      ['Game speed', 'speed', ['Normal', 'Fast']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Camera flashes', 'flash', ['Off', 'On']],
      ['Menu animation', 'anim', ['Off', 'On']],
      ['Replays', 'rep', ['Off', 'On']],
      ['Team intro', 'intro', ['Off', 'On']]
    ],
    Saves: []
  };
  const apply = () => {
    const o = S.opt;
    document.body.classList.toggle('left', o.side === 'Left');
    document.body.classList.toggle('still', o.anim === 'Off');
    $('#pads').classList.toggle('lg', o.size === 'Large');
    FL.sound.levels(o);
  };
  // The same screen opens over a paused game, without the length and the level.
  let ing = false;
  const inPlay = (k) => S.opt[k],
    fits = () => true;
  const settings = (ui.settings = (on) => {
    ing = on;
    $('#opts').classList.toggle('ing', on);
    $('#opts').classList.toggle('on', on);
    $('#opts .ttl').textContent = on ? 'SETTINGS' : 'OPTIONS';
    if (on) opts();
    else if (view && m) view.draw(0);
  });
  const live = (k, v) => {
    if (k === 'auto') m.o.auto = v !== 'Off';
    if (k === 'camera') view.cam = v;
    FL.sound.hush(true);
  };
  const opts = () => {
    const o = S.opt;
    $('#tabs').innerHTML = Object.keys(ROWS)
      .map((n) => `<button class="bx${n === tab ? ' on' : ''}" data-tab="${n}">${n}</button>`)
      .join('');
    $('#pane').innerHTML =
      (tab === 'Game'
        ? `<div class="cams">${[
            ['Side', 'Like on TV'],
            ['Hoop', 'From behind the attack']
          ]
            .map(
              ([n, d]) =>
                `<button class="cam${o.camera === n ? ' on' : ''}" data-o="camera" data-v="${n}"><canvas data-c="${n}` +
                `" style="height:62px"></canvas><span><b>${n} camera</b>${d}</span></button>`
            )
            .join('')}` + `</div>`
        : '') +
      ROWS[tab]
        .filter((r) => !ing || !/level|mins/.test(r[1]))
        .map(
          ([l, k, v]) =>
            `<div class="row" style="min-height:44px"><span>${l}</span><span class="seg">${v.map((x) => `<button class="${(ing ? inPlay(k) : o[k]) === x ? 'on' : ''}"${fits(k, x) ? '' : ' disabled'} style="height:40px" data-o="${k}` + `" data-v="${x}">${x}</button>`).join('')}` +
            `</span></div>`
        )
        .join('') +
      (tab === 'Saves'
        ? `<p style="margin:0;font-size:19px;line-height:1.35">Settings,` +
          ` line-ups and your record stay in this browser. Your season and career save by themselves after every game${{ on: ', here and in your own Claude storage', off: '. Only in this browser right now', error: '. The last copy to Claude storage failed, so it is only in this browser', wait: '' }[FL.store.st.cloud] || ''}` +
          `.</p><button class="bx" data-wipe="1" style="height:48px;width:260px;font-size:19px">Reset record and line-ups</button>`
        : '');
    if (tab === 'Game') {
      const T = [ui.side(S.home), ui.side(S.away)];
      document.querySelectorAll('[data-c]').forEach((c) => HL.camPic(c, c.dataset.c, kitsFor(T[0].kit, T[1].kit), T));
    }
  };
  // ---- game. cfg: {home, away, venue, homeT, mins, lock, from, scene, onEnd(result), onQuit, head}
  const kitsFor = (a, b) => {
    if (dist(a.j, b.j) > 110) return [a, b];
    const alt = ['#FFFFFF', b.t, '#23233A'].find((c) => dist(c, a.j) > 170) || '#FFFFFF';
    return [a, { ...b, j: alt, s: alt, t: dist(b.j, alt) > 90 ? b.j : b.t }];
  };
  const start = (ui.start = (o) => {
    FL.sound.hush(false);
    unscene();
    cfg = o;
    const kits = kitsFor(o.home.kit, o.away.kit);
    show('match');
    if (!view) view = ui.view = new HL.View($('#cv'));
    fit();
    m = ui.m = new HL.Match({
      teams: [o.home, o.away],
      mins: o.mins || +S.opt.mins,
      level: S.opt.level,
      lock: o.lock,
      from: o.from,
      auto: S.opt.auto !== 'Off',
      seed: Date.now() >>> 0
    });
    m.homeT = o.homeT || 0;
    view.big = !!o.big;
    m.eye = (x, y) => view.P(x, y); // where a spot on the court is on the screen, for aiming the long pass
    view.start(m, kits, S.opt, o.venue || o.home.id);
    const who = o.homeT ? o.away.id : o.home.id;
    if (S.opt.intro !== 'Off' && (o.big || !seen.has(who))) {
      seen.add(who);
      view.startIntro();
    }
    mode();
    paused = false;
    late = null;
    slow = 0;
    clear();
    bans = msgT = 0;
    for (const q of ['#ban', '#sub', '#msg', '#pause']) $(q).classList.remove('on');
    [0, 1].forEach((t) => {
      const e = $('#n' + t);
      e.style.background = kits[t].j;
      e.style.color = lum(kits[t].j) > 135 ? '#14121C' : '#fff';
      e.querySelector('span').textContent = [o.home, o.away][t].id;
    });
    banner(HL.VENUE[o.venue || o.home.id].name.toUpperCase(), `${o.home.name.toUpperCase()} v ${o.away.name.toUpperCase()}`, 2.2);
    if (!S.help) help(true);
  });
  const seen = new Set(); // the walk-on shows once for each home team, and always in the playoffs
  const mode = () => {
    const c = document.body.classList;
    c.toggle('cine', !!(view.intro > 0 || view.rp || (view.cine && view.cine.k === 'clutch')));
    c.toggle('skp', !!(view.intro > 0 || view.rp));
  };
  const help = (on) => {
    FL.sound.hush(on);
    $('#help').classList.toggle('on', on);
    if (on) paused = true;
    else {
      S.help = true;
      write();
      paused = $('#pause').classList.contains('on');
    }
    clear();
  };
  const pause = (ui.pause = (on = !$('#pause').classList.contains('on')) => {
    if (cur !== 'match' || !m || m.over || $('#help').classList.contains('on')) return;
    $('#pause').classList.toggle('on', on);
    paused = on;
    clear();
    FL.sound.hush(on);
  });
  const banner = (t, s, d = 1.7, size = 52) => {
    const b = $('#ban');
    b.classList.remove('on');
    void b.offsetWidth;
    b.textContent = t;
    b.style.fontSize = Math.min(size, Math.floor((W * 0.9) / t.length)) + 'px';
    b.classList.add('on');
    const thin = !!m && m.phase !== 'break' && m.t > 1 && !view.scene;
    b.classList.toggle('thin', thin);
    $('#sub').classList.toggle('thin', thin);
    if (thin) b.style.fontSize = '26px';
    $('#sub').textContent = s || '';
    $('#sub').classList.toggle('on', !!s);
    bans = d;
    $('#msg').classList.remove('on');
  };
  const msg = (t, ok, d = 0.9) => {
    const e = $('#msg');
    e.classList.remove('on');
    void e.offsetWidth;
    e.textContent = t;
    e.classList.toggle('ok', !!ok);
    e.classList.add('on');
    msgT = d;
  };
  const event = (e) => {
    const N = [cfg.home.name, cfg.away.name].map((x) => x.toUpperCase()),
      nm = (p) => p.d.name.toUpperCase();
    switch (e.e) {
      case 'make':
        if (e.kind === 'oop') banner('ALLEY-OOP!', `${e.a ? nm(e.a) + ' TO ' : ''}${nm(e.p)}`, 1.3);
        else if (e.leg) banner('LEGEND SHOT!', `${nm(e.p)}  +${e.val}, ${N[1 - e.t]} -1`, 1.5);
        else if (e.kind === 'dunk') {
          slow = 0.1;
          const D = view.lastDunk,
            k = D && HL.dunkName(D.style);
          msg(k ? `${nm(e.p)}: ${k}!` : `${nm(e.p)} DUNK!`, e.t === 0, 1.1);
        } else if (e.kind === 'three') msg(`${nm(e.p)} FOR THREE!`, e.t === 0, 1.1);
        break;
      case 'time':
        msg(e.v, e.ok, 0.7);
        break;
      case 'fire':
        banner('ON FIRE!', nm(e.p), 1.4);
        break;
      case 'ready':
        msg(e.t ? `${N[1]}: LEGEND SHOT READY` : 'LEGEND SHOT READY!', !e.t, 1.5);
        break;
      case 'steal':
        msg(`${e.cut ? 'INTERCEPTED' : 'STEAL'}: ${nm(e.p)}`, e.p.t === 0, 1);
        break;
      case 'block':
        slow = 0.06;
        break;
      case 'viol':
        msg('SHOT CLOCK!', 0, 1.3);
        break;
      case 'out':
        msg(`OUT. ${N[e.t]} BALL`, 0, 1);
        break;
      case 'tip':
        msg(`${N[e.t]} BALL`, e.t === 0, 1);
        break;
      case 'call':
        msg('CALLING FOR THE BALL', 1, 0.8);
        break;
      case 'nobody':
        msg('NOBODY THERE', 0, 0.8);
        break;
      case 'shove':
        msg('SHOVE!', e.p.t === 0, 0.8);
        break;
      case 'buzzer': {
        const [a, b] = m.pts;
        if (e.gw) late = [e.quiet ? 0.95 : 0.25, () => banner('GAME WINNER!', `${nm(e.gw.p)}   ${a}-${b}`, 1.6)];
        else {
          const wait = (f) => (e.quiet ? (late = [0.8, f]) : f());
          if (e.fin) wait(() => banner('FINAL BUZZER', `${a}-${b}`, 1.9));
          else
            wait(() =>
              banner(
                e.half ? 'HALF-TIME SHOW' : a === b && e.q >= 4 ? 'OVERTIME!' : `END OF Q${e.q}`,
                e.half ? `${HL.VENUE[view.vid].mascot.name.toUpperCase()} TAKES THE FLOOR   ${a}-${b}` : `${N[0]} ${a}-${b} ${N[1]}`,
                e.half ? 1.7 : 1.9
              )
            );
        }
        break;
      }
      case 'newq':
        msg(e.q > 4 ? 'OVERTIME' : `QUARTER ${e.q}`, 1, 1.4);
        break;
      case 'full':
        finale();
        break;
    }
  };
  const E = {},
    set = (e, k, v) => {
      if (e['_' + k] !== v) {
        e['_' + k] = v;
        k === 't' ? (e.textContent = v) : (e.style[k] = v);
      }
    };
  const hud = () => {
    if (!E.s0)
      for (const [k, q] of Object.entries({
        s0: '#n0 b',
        s1: '#n1 b',
        clk: '#clk',
        hf: '#hf',
        nm: '#nm',
        st: '#sta',
        fi: '#fir',
        fr: '#onf',
        b2: '#b2',
        b3: '#b3',
        b4: '#b4',
        bs: '#b4 small',
        bt: '#b4 span'
      }))
        E[k] = $(q);
    set(E.s0, 't', m.pts[0]);
    set(E.s1, 't', m.pts[1]);
    const c = Math.max(0, m.clock);
    set(
      E.clk,
      't',
      c < 10 && m.phase !== 'break' ? c.toFixed(1) : `${Math.floor(Math.ceil(c) / 60)}:${String(Math.ceil(c) % 60).padStart(2, '0')}`
    );
    const q = m.q > 4 ? 'OT' : 'Q' + m.q,
      sc = Math.max(0, Math.ceil(m.shot)),
      kx = q + sc;
    if (E.k !== kx) {
      E.k = kx;
      E.hf.innerHTML = `${q} <b>${sc}</b>`;
      E.hf.classList.toggle('low', sc < 6);
    }
    $('#n0').classList.toggle('has', m.off === 0);
    $('#n1').classList.toggle('has', m.off === 1);
    const p = m.me(),
      h = m.hint(),
      h2 = m.hint2(),
      rd = m.legend[0];
    set(E.nm, 't', `${p.d.num} ${p.d.name.toUpperCase().slice(0, 13)}`);
    set(E.st, 'width', Math.round(p.stam) + '%');
    set(E.fi, 'width', rd ? '100%' : Math.round(m.heat[0]) + '%');
    set(E.fr, 't', p.hot > 0 ? 'FIRE' : rd ? 'READY' : '');
    $('#who').classList.toggle('rdy', rd);
    $('#hud').classList.toggle('brk', m.phase === 'break');
    set(
      E.bt,
      't',
      { jump: 'JUMP', shoot: 'SHOOT', finish: 'SCORE', rebound: 'JUMP', block: 'BLOCK', call: 'CALL' }[h] ||
        (m.phase === 'break' ? 'NEXT' : 'READY')
    );
    set(E.bs, 't', h === 'shoot' ? 'HOLD' : h === 'finish' ? 'TAP' : '');
    E.b4.classList.toggle('no', !h && m.phase !== 'break');
    E.b4.classList.toggle('lg2', rd && h === 'shoot');
    set(E.b2, 't', { pass: 'PASS', steal: ed.t3 || keys.ShiftLeft ? 'SHOVE' : 'STEAL', switch: 'SWITCH' }[h2] || 'PASS');
    E.b2.classList.toggle('no', !h2);
    E.b2.classList.toggle('now', passT > HOLD);
  };
  // the closing scene, then the result. A tap goes on after half a second
  let sceneT = 0;
  const finale = () => {
    if (!m || view.scene) return;
    const win = m.pts[0] > m.pts[1],
      o = (cfg.scene && cfg.scene(win)) || { kind: win ? 'win' : 'loss', title: win ? 'YOU WIN!' : 'YOU LOSE' },
      d = cfg.home,
      best = m.report(0).sort((a, b) => b.pts - a.pts)[0],
      star = cfg.lock !== undefined ? d.five[cfg.lock].num : best ? best.num : d.five[1].num;
    clear();
    document.body.classList.add('scene');
    document.body.classList.toggle('lost', !/win|champ/.test(o.kind));
    banner(o.title, o.sub || `${m.pts.join('-')} v ${cfg.away.name.toUpperCase()}`, 99);
    view.play(o.kind, star);
    sceneT = { champ: 9, win: 5 }[o.kind] || 4.5;
  };
  const unscene = () => {
    document.body.classList.remove('scene', 'lost', 'cine', 'skp');
    if (view) view.scene = null;
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    bans = 0;
  };
  const box = (t) => {
    const s = [cfg.home, cfg.away][t],
      R = m.report(t).sort((a, b) => b.pts - a.pts || b.rt - a.rt),
      sum = (k) => R.reduce((a, x) => a + x[k], 0);
    return (
      `<div><h3>${flag(s.id)}<span>FG ${sum('fgm')}/${sum('fga')} &nbsp; 3PT ${sum('tpm')}/${sum('tpa')}` +
      `</span></h3><table class="bx2"><tbody><tr><th></th><th>PTS</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>FG</th></tr>${R.map((p) => `<tr><td>${esc(p.name)}</td><td><b>${p.pts}</b></td><td>${p.reb}</td><td>${p.ast}</td><td>${p.stl}</td><td>${p.blk}</td><td>${p.fgm}` + `/${p.fga}</td></tr>`).join('')}` +
      `</tbody></table></div>`
    );
  };
  const end = () => {
    if (!m || cur !== 'match') return;
    unscene();
    const [a, b] = m.pts,
      win = a > b,
      quick = !cfg.onEnd,
      best = m.mvp();
    if (quick) {
      S.rec[win ? 'w' : 'l']++;
      const ov = (q) => Math.round((q.five.reduce((s, d) => s + d.ovr, 0) / q.five.length) * 10) / 10;
      // the last 60 results with both ratings, to check the level against real matches
      S.log = [...(S.log || []), { v: '1.1', l: m.level, h: m.mins, o: [ov(cfg.home), ov(cfg.away)], s: [a, b] }].slice(-60);
      write();
    }
    $('#eh').textContent = (cfg.head && cfg.head(win)) || (win ? 'YOU WIN!' : 'YOU LOSE');
    $('#en').innerHTML =
      `<span class="big">${esc(cfg.home.name)}</span>${flag(cfg.home.id)}<b class="big">${a}-${b}</b>${flag(cfg.away.id)}` +
      `<span class="big">${esc(cfg.away.name)}</span>`;
    $('#stats').innerHTML =
      box(0) +
      box(1) +
      (`<p style="grid-column:1/-1;margin:3px 0 0;font-size:15px"><b>Player of the game: ${esc(best.name)}</b>, ${best.pts} points, ${best.reb}` +
        ` rebounds, ${best.ast} assists. &nbsp; <b>Quarters:</b> ${m.qs.map((d) => d.join('-')).join(', ')}</p>`);
    $('#eq').style.display = quick ? '' : 'none';
    $('#ec').style.display = quick ? 'none' : '';
    ui.result = { s: [a, b], rep: [m.report(0), m.report(1)], mvp: best };
    view.m = null;
    m = ui.m = null;
    show('end');
  };
  const quickGo = () =>
    start({ home: ui.side(S.home), away: ui.side(S.away), venue: S.ven === 'a' ? S.away : S.home, homeT: S.ven === 'a' ? 1 : 0 });
  // ---- input
  const st = { mx: 0, my: 0 },
    ed = {},
    keys = {};
  let hold = false;
  // PASS: a tap is the normal pass, sent on release. Held longer than HOLD seconds it is the long one: the stick aims, letting go throws.
  // Without the ball the button acts at once (steal, switch, call).
  const HOLD = 0.22;
  let passT = 0;
  const mine = () => !!m && m.hint2() === 'pass';
  ui.passDown = () => {
    if (mine()) passT = 0.001;
    else ed.b = 1;
  };
  ui.passUp = () => {
    if (passT && mine()) ed[passT > HOLD ? 'long' : 'b'] = 1;
    passT = 0;
  };
  const clear = (ui.clear = () => {
    st.mx = st.my = 0;
    st.far = false;
    hold = false;
    passT = 0;
    ui.turbo && ui.turbo(false);
    for (const k in ed) delete ed[k];
    for (const k in keys) delete keys[k];
  });
  ui.press = (k) => {
    ed[k] = 1;
  };
  ui.hold = (v) => {
    hold = v;
    if (v) ed.a = 1;
  };
  ui.stick = st;
  let turbo = false;
  ui.turbo = (v) => {
    turbo = v;
  };
  const read = () => {
    let x = st.mx,
      y = st.my;
    if (keys.ArrowLeft || keys.KeyA) x--;
    if (keys.ArrowRight || keys.KeyD) x++;
    if (keys.ArrowUp || keys.KeyW) y--;
    if (keys.ArrowDown || keys.KeyS) y++;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    const d = view && !view.sd ? (view.A ? -1 : 1) : 0;
    return {
      ...(d ? { mx: -y * d, my: x * d } : { mx: x, my: y }),
      stick: [x, y], // as the thumb points on the screen
      aim: passT > HOLD && mine(),
      hold,
      turbo: turbo || !!st.far || !!keys.ShiftLeft || !!keys.ShiftRight,
      ...ed
    };
  };
  addEventListener('keydown', (e) => {
    if (cur !== 'match') return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (e.repeat) return;
      if (ing) settings(false);
      else pause();
      return;
    }
    if (ing) return;
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = 1;
    if (e.code === 'Space' || e.code === 'KeyL') ui.hold(true);
    if (e.code === 'KeyK' || e.code === 'KeyX') ui.passDown();
    if (e.code === 'KeyJ') ed.x = 1;
  });
  addEventListener('keyup', (e) => {
    delete keys[e.code];
    if (e.code === 'Space' || e.code === 'KeyL') hold = false;
    if (e.code === 'KeyK' || e.code === 'KeyX') ui.passUp();
  });
  addEventListener('blur', clear);
  // ---- loop
  let last = 0,
    acc = 0,
    late = null;
  const STEP = 1 / 60;
  ui.tick = (dt) => {
    if (!m || cur !== 'match' || paused) return;
    if (view.scene) {
      view.draw(dt);
      if ((sceneT -= dt) <= 0 || ((ed.a || keys.Enter) && view.scene.t > 0.5)) end();
      else delete ed.a;
      return;
    }
    const chip = () => {
        if (late && (late[0] -= dt) <= 0) {
          const f = late[1];
          late = null;
          f();
        }
        if (bans > 0 && (bans -= dt) <= 0) {
          $('#ban').classList.remove('on');
          $('#sub').classList.remove('on');
        }
        if (msgT > 0 && (msgT -= dt) <= 0) $('#msg').classList.remove('on');
      },
      tap = ed.a || keys.Enter;
    if (view.intro > 0) {
      chip();
      if (tap && view.iT > 0.3) view.introEnd();
      clear();
      view.draw(dt);
      mode();
      if (!view.intro) bans = Math.min(bans, 0.01);
      return;
    }
    if (view.rp) {
      chip();
      if (tap && view.rp.age > 0.35) view.replayEnd();
      else view.playReplay(dt);
      if (tap) clear();
      mode();
      return;
    }
    if (slow > 0) {
      slow -= dt;
      view.draw(dt * 0.2, dt);
      return;
    }
    if (passT) passT = mine() ? passT + dt : 0;
    const go = (d) => {
        const i = read();
        for (const k in ed) delete ed[k];
        m.step(d, i);
        view.snap(d);
        for (const e of m.events) {
          view.react(e);
          event(e);
        }
        m.events.length = 0;
      },
      k = view.rate();
    if (k < 1) {
      acc = 0;
      go(dt * k);
    } else {
      acc += dt * (S.opt.speed === 'Fast' ? 1.2 : 1);
      let n = 0;
      while (acc >= STEP && n++ < 5) {
        acc -= STEP;
        go(STEP);
        if (view.rate() < 1) break;
      }
    }
    chip();
    if (view.replayDue()) {
      clear();
      for (const q of ['#msg', '#ban', '#sub']) $(q).classList.remove('on');
      bans = 0;
    }
    view.draw(dt * k, dt);
    if (m) hud();
    mode();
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
        if (cur !== 'match') FL.sound.music(true);
      },
      { once: true }
    );
    $('#stage').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.go && ing) {
        snd();
        settings(false);
      } else if (d.go) {
        snd();
        if (d.go === 'opts') opts();
        show(d.go);
        if (d.go === 'teams') teams();
      } else if (d.mode) {
        snd();
        HL.modes.open(d.mode);
      } else if (d.ven) {
        snd();
        S.ven = d.ven;
        write();
        teams();
      } else if (d.k) {
        snd();
        cycle(d.k, +d.d);
      } else if (d.lu) {
        snd();
        tapLu(lu.get()[+d.lu]);
      } else if (d.lb) {
        snd();
        tapLu(+d.lb);
      } else if (d.tab) {
        snd();
        tab = d.tab;
        opts();
      } else if (d.o) {
        S.opt[d.o] = d.v;
        write();
        apply();
        snd();
        if (ing) live(d.o, d.v);
        else if (d.o === 'music') FL.sound.music(true);
        opts();
      } else if (d.wipe) {
        snd();
        S.rec = { w: 0, l: 0 };
        S.lines = {};
        write();
        toast('Record and line-ups reset');
      } else if (b.closest('#comp')) {
        snd();
        HL.modes.tap(d, b);
      }
    });
    const on = (q, f) => $(q).addEventListener('click', f);
    on('#go', () => {
      snd();
      quickGo();
    });
    on('#again', () => {
      snd();
      quickGo();
    });
    on('#econt', () => {
      snd();
      cfg.onEnd(ui.result);
    });
    on('#tolu', () => {
      snd();
      const id = S.home;
      ui.lineup({
        id,
        get: () => line(id),
        set: (n) => {
          S.lines[id] = n;
          write();
        },
        reset: () => {
          delete S.lines[id];
          write();
        },
        back: () => {
          teams();
          show('teams');
        }
      });
    });
    on('#luback', () => {
      snd();
      lu.back();
    });
    on('#lreset', () => {
      snd();
      lu.reset();
      pickI = -1;
      drawLu();
    });
    on('#skip', () => {
      if (view && !view.scene) {
        ed.a = 1;
        return;
      }
      if (view && view.scene && view.scene.t > 0.5) end();
    });
    on('#pz', () => pause(true));
    on('#pres', () => pause(false));
    on('#phelp', () => help(true));
    on('#hgo', () => {
      snd();
      help(false);
    });
    on('#pset', () => {
      snd();
      settings(true);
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
      FL.sound.hush(false);
      view.m = null;
      m = ui.m = null;
      if (c.onQuit) c.onQuit();
      else show('menu');
    });
    const z = $('#zone'),
      stk = $('#stk'),
      knob = $('#knob');
    let id = null,
      bx = 0,
      by = 0;
    const mv = (e) => {
      const [x, y] = ui.map(e.clientX, e.clientY),
        dx = x - bx,
        dy = y - by,
        l = Math.hypot(dx, dy),
        k = l > 42 ? 42 / l : 1,
        far = l > 56;
      if (far !== st.far) {
        st.far = far;
        $('#kf').setAttribute('fill', far ? '#FFD83A' : '#fff');
      }
      st.mx = (dx * k) / 42;
      st.my = (dy * k) / 42;
      knob.setAttribute('transform', `translate(${((dx * k) / 4).toFixed(1)} ${((dy * k) / 4).toFixed(1)})`);
    };
    z.addEventListener('pointerdown', (e) => {
      if (id !== null) return;
      id = e.pointerId;
      try {
        z.setPointerCapture(id);
      } catch {
        /* fine */
      }
      const [x, y] = ui.map(e.clientX, e.clientY);
      bx = Math.max(62, Math.min(W - 62, x));
      by = Math.max(130, Math.min(328, y));
      stk.style.left = bx - 62 + 'px';
      stk.style.right = 'auto';
      stk.style.top = by - 62 + 'px';
      mv(e);
    });
    z.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) mv(e);
    });
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      st.mx = st.my = 0;
      st.far = false;
      $('#kf').setAttribute('fill', '#fff');
      knob.setAttribute('transform', '');
      stk.style.left = stk.style.top = stk.style.right = '';
    };
    z.addEventListener('pointerup', up);
    z.addEventListener('pointercancel', up);
    const pad = (q, dn, u) => {
      const b = $(q);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.classList.add('dn');
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          /* fine */
        }
        dn();
      });
      const r = () => {
        if (b.classList.contains('dn')) {
          b.classList.remove('dn');
          if (u) u();
        }
      };
      b.addEventListener('pointerup', r);
      b.addEventListener('pointercancel', r);
    };
    pad(
      '#b2',
      () => ui.passDown(),
      () => ui.passUp()
    );
    pad(
      '#b3',
      () => ui.turbo(true),
      () => ui.turbo(false)
    );
    pad(
      '#b4',
      () => ui.hold(true),
      () => {
        hold = false;
      }
    );
  };
  // the version, small, in the corner of the menu
  $('#menu').insertAdjacentHTML('beforeend', '<small id="ver">v1.1</small>');
})();
