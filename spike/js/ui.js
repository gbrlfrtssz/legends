// Screens, controls, HUD and the game loop.
(() => {
  const $ = (s) => document.querySelector(s),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DEF = {
    opt: {
      camera: 'Behind',
      to: '15',
      best: '3',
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
      replay: 'On',
      intro: 'On'
    },
    g: 'm',
    home: 'br',
    away: 'pl',
    lines: {},
    rec: { w: 0, l: 0 },
    help: false
  };
  const S = FL.settings.load(DEF);
  const MINP = 5,
    MAXP = 15;
  S.opt.to = String(Math.max(MINP, Math.min(MAXP, Math.round(+S.opt.to) || MAXP))); // points a set needs; older saves could hold 25
  const write = () => FL.settings.save(S),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  const flag = (id) => {
    const i = SL.NAT[id].flag;
    return `<span class="fl" style="background-position:${((i % 8) / 7) * 100}% ${((i >> 3) / 4) * 100}%"></span>`;
  };
  let cur = 'menu',
    tab = 'Match',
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
  const ui = (SL.ui = { S, flag, esc, write, snd });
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
      document.body.classList.remove('rep');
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
  const line = (ui.line = (id, g) => {
    const t = SL.team(id, g),
      l = S.lines[g + id];
    return Array.isArray(l) && l.length === 7 && new Set(l).size === 7 && l.every((i) => t.squad[i]) ? l : SL.best(t.squad);
  });
  ui.side = (id, g, sq, l) => {
    const t = SL.team(id, g),
      s = sq || t.squad,
      n = l || line(id, g);
    return { id, name: t.name, kit: t.kit, six: n.map((i) => s[i]), bench: s.filter((_, i) => !n.includes(i)) };
  };
  // ---- team select
  const jersey = (k) =>
    `<svg class="j" aria-hidden="true" width="336" height="164" viewBox="0 0 336 164">` +
    `<path d="M0 164 L150 -4 L250 -4 L100 164 Z" fill="#fff" opacity=".16"/><g stroke="#111" stroke-width="5" stroke-linejoin="round">` +
    `<path d="M136 14 L104 26 L72 70 L100 92 L114 78 L112 172 L224 172 L222 78 L236 92 L264 70 L232 26 L200 14 Q168 34 136 14 Z" fill="${k.j}` +
    `"/><path d="M113 56 L168 104 L223 56 L223 84 L168 132 L113 84 Z" fill="${k.t}` +
    `"/><path d="M136 14 Q168 34 200 14 L194 10 Q168 24 142 10 Z M72 70 L100 92 L107 85 L80 60 Z M264 70 L236 92 L229 85 L256 60 Z" fill="${k.t}` +
    `"/></g></svg>`;
  const arrow = (d) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="${d < 0 ? 'M15 3 L6 11 L15 19' : 'M7 3 L16 11 L7 19'}` +
    `" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const order = () => SL.POOLS[S.g].flat(),
    seg = (ui.seg = (k, v, cur2, names) =>
      v.map((x, i) => `<button class="${cur2 === x ? 'on' : ''}" data-${k}="${x}">${names ? names[i] : x}</button>`).join(''));
  const teams = () => {
    const L = order();
    if (!L.includes(S.home)) S.home = 'br';
    if (!L.includes(S.away) || S.away === S.home) S.away = S.g === 'm' ? 'pl' : 'it';
    $('#gen').innerHTML = seg('gen', ['m', 'w'], S.g, ['Men', 'Women']);
    for (const k of ['home', 'away']) {
      const id = S[k],
        t = SL.team(id, S.g),
        r = SL.rate(t.squad, line(id, S.g)),
        pc = (v) => Math.max(8, Math.min(100, (v - 55) * 2.4)),
        po = SL.POOLS[S.g].findIndex((p) => p.includes(id));
      $('#' + k).style.background = t.kit.t === '#FFFFFF' ? '#C9CDD6' : t.kit.t;
      $('#' + k).innerHTML =
        jersey(t.kit) +
        (`<button class="ar bx" style="left:10px" data-k="${k}" data-d="-1" aria-label="Previous team">${arrow(-1)}` +
          `</button><button class="ar bx" style="right:10px" data-k="${k}" data-d="1" aria-label="Next team">${arrow(1)}` +
          `</button><div class="o" aria-label="Overall ${r.ovr}">${r.ovr}` +
          `<small>OVR</small></div><div class="info"><div style="flex:1;min-width:0"><div class="nt">${flag(id)}<span>Pool ${'ABCDEFGH'[po]}` +
          `</span></div><h2>${t.name}</h2></div><div class="bars">${[
            ['ATT', r.att],
            ['BLK', r.blk],
            ['REC', r.rec]
          ]
            .map(([n, v]) => `<span>${n}</span><b><i style="width:${pc(v)}%"></i></b>`)
            .join('')}` +
          `</div></div>`);
      const h = $('#' + k + ' h2');
      for (let f = 22; f > 12 && h.scrollWidth > h.clientWidth; f--) h.style.fontSize = f + 'px';
    }
    $('#rec').innerHTML = `${rules()}, ${S.opt.level.toLowerCase()} level<br>Your record: ${S.rec.w} won, ${S.rec.l} lost`;
  };
  const rules = () => (S.opt.best === '1' ? `One set to ${S.opt.to}` : `Best of ${S.opt.best} to ${S.opt.to}`);
  const cycle = (k, d) => {
    const L = order(),
      o = k === 'home' ? 'away' : 'home';
    let i = L.indexOf(S[k]);
    do i = (i + d + 32) % 32;
    while (L[i] === S[o]);
    S[k] = L[i];
    write();
    teams();
  };
  // ---- line-up: o = {id, g, squad, get, set, back}
  ui.lineup = (o) => {
    lu = o;
    pickI = -1;
    drawLu();
    show('lineup');
  };
  const SPOT = [[198, 126], [188, 68], [125, 68], [62, 68], [52, 126], [-1], [125, 126]];
  const drawLu = () => {
    const t = SL.team(lu.id, lu.g),
      sq = lu.squad || t.squad,
      n = lu.get(),
      out = sq.map((_, i) => i).filter((i) => !n.includes(i));
    out.unshift(n[5]);
    $('#lt').innerHTML = esc(t.name.toUpperCase());
    $('#lh').textContent = `Team ${SL.rate(sq, n).ovr}`;
    $('#court').innerHTML =
      `<canvas width="250" height="146"></canvas>` +
      SPOT.map(([x, y], s) =>
        x < 0
          ? ''
          : `<button data-lu="${s}" class="${pickI === n[s] ? 'on' : ''}" style="left:${x * 2 - 66}px;top:${y * 2 - 82}px"><span>${sq[n[s]].num}` +
            ` ${esc(sq[n[s]].name)} <small>${sq[n[s]].cm.toFixed(2)}</small></span></button>`
      ).join('');
    SL.six($('#court canvas'), t.kit, SPOT.map(([x, y], s) => (x < 0 ? null : [sq[n[s]], x, y, s === 6])).filter(Boolean));
    $('#bench').innerHTML =
      `<h2>${pickI < 0 ? 'TAP TWO TO SWAP' : 'SWAP WITH'}</h2>` +
      out
        .slice(0, 9)
        .map(
          (i) =>
            `<button class="pl bx${pickI === i ? ' on' : ''}" data-lb="${i}"><b>${sq[i].num}</b><span>${esc(sq[i].name)}</span><em>${i === n[5] ? '2nd middle' : SL.POSN[sq[i].pos]}` +
            ` ${sq[i].cm.toFixed(2)} m</em><b>${sq[i].ovr}</b></button>`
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
    Match: [
      ['Points per set', 'to', null],
      ['Best of', 'best', ['1', '3', '5']],
      ['Level', 'level', ['Easy', 'Normal', 'Hard']]
    ],
    Sound: [
      ['Music', 'music', ['Off', 'Low', 'High']],
      ['Crowd', 'crowd', ['Off', 'Low', 'High']],
      ['Hits and whistle', 'hits', ['Off', 'Low', 'High']]
    ],
    Controls: [
      ['Buttons on the', 'side', ['Left', 'Right']],
      ['Button size', 'size', ['Normal', 'Large']],
      ['Auto run', 'auto', ['Off', 'On']],
      ['Timing circle', 'ring', ['Off', 'On']],
      ['Game speed', 'speed', ['Normal', 'Fast']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Camera flashes', 'flash', ['Off', 'On']],
      ['Replays', 'replay', ['Off', 'On']],
      ['Team entrance', 'intro', ['Off', 'On']],
      ['Menu animation', 'anim', ['Off', 'On']]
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
  // The same screen opens over a paused match, without the level. There, 'sets to' and 'best of' change the match being played.
  let ing = false;
  const inPlay = (k) => (k === 'to' ? String(m.toPts) : k === 'best' ? String(m.best) : S.opt[k]);
  const fits = (k, x) =>
    !ing ||
    x === inPlay(k) ||
    (k === 'to' ? !m.fin && Math.max(...m.pts) < +x : k === 'best' ? !m.fin && Math.max(...m.sets) <= x / 2 : true); // a score already past the new target cannot be undone
  const settings = (ui.settings = (on) => {
    ing = on;
    $('#opts').classList.toggle('ing', on);
    $('#opts').classList.toggle('on', on);
    $('#opts .ttl').textContent = on ? 'SETTINGS' : 'OPTIONS';
    if (on) opts();
    else if (view && m) view.draw(0);
  });
  const live = (k, v) => {
    if (k === 'to') m.toPts = +v;
    if (k === 'best') m.best = +v;
    if (k === 'auto') m.o.auto = v !== 'Off';
    if (k === 'camera') view.cam = v;
    FL.sound.hush(true);
  };
  const steps = (k) => {
    const n = +(ing ? inPlay(k) : S.opt[k]),
      b = (x, t, l) =>
        `<button style="height:40px" data-o="${k}" data-v="${x}" aria-label="${l}"${x < MINP || x > MAXP || !fits(k, x) ? ' disabled' : ''}>${t}</button>`;
    return b(n - 1, '\u2212', 'Fewer points') + `<output class="num">${n}</output>` + b(n + 1, '+', 'More points');
  };
  const opts = () => {
    const o = S.opt;
    $('#tabs').innerHTML = Object.keys(ROWS)
      .map((n) => `<button class="bx${n === tab ? ' on' : ''}" data-tab="${n}">${n}</button>`)
      .join('');
    $('#pane').innerHTML =
      (tab === 'Match'
        ? `<div class="cams">${[
            ['Behind', 'Aim down the court'],
            ['Side', 'Like on TV']
          ]
            .map(
              ([n, d]) =>
                `<button class="cam${o.camera === n ? ' on' : ''}" data-o="camera" data-v="${n}"><canvas data-c="${n}` +
                `" style="height:62px"></canvas><span><b>${n} camera</b>${d}</span></button>`
            )
            .join('')}` + `</div>`
        : '') +
      ROWS[tab]
        .filter((r) => !ing || r[1] !== 'level')
        .map(
          ([l, k, v]) =>
            `<div class="row" style="min-height:44px"><span>${l}</span><span class="seg">${!v ? steps(k) : v.map((x) => `<button class="${(ing ? inPlay(k) : o[k]) === x ? 'on' : ''}"${fits(k, x) ? '' : ' disabled'} style="height:40px" data-o="${k}` + `" data-v="${x}">${x}</button>`).join('')}` +
            `</span></div>`
        )
        .join('') +
      (tab === 'Saves'
        ? `<p style="margin:0;font-size:19px;line-height:1.35">Settings,` +
          ` line-ups and your record stay in this browser. Your World Cup and career save by themselves after every match${{ on: ', here and in your own Claude storage', off: '. Only in this browser right now', error: '. The last copy to Claude storage failed, so it is only in this browser', wait: '' }[FL.store.st.cloud] || ''}` +
          `.</p><button class="bx" data-wipe="1" style="height:48px;width:260px;font-size:19px">Reset record and line-ups</button>`
        : '');
    if (tab === 'Match') {
      const T = [ui.side(S.home, S.g), ui.side(S.away, S.g)];
      document.querySelectorAll('[data-c]').forEach((c) => SL.camPic(c, c.dataset.c, kitsFor(T[0].kit, T[1].kit), T));
    }
  };
  // ---- match. cfg: {home, away, women, toPts, best, lock, from, homeT, onEnd(result), onQuit, head}
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])),
    lum = (h) => {
      const [r, g, b] = rgb(h);
      return r * 0.3 + g * 0.59 + b * 0.11;
    };
  const kitsFor = (a, b) => {
    if (dist(a.j, b.j) > 110) return [a, b];
    const alt = [b.t, b.s, '#FFFFFF', '#23233A'].find((c) => dist(c, a.j) > 150) || '#FFFFFF';
    return [a, { ...b, j: alt, t: b.j, s: dist(alt, b.s) < 60 ? b.j : b.s }];
  };
  const start = (ui.start = (o) => {
    FL.sound.hush(false);
    unscene();
    cfg = o;
    const kits = kitsFor(o.home.kit, o.away.kit);
    show('match');
    if (!view) view = ui.view = new SL.View($('#cv'));
    fit();
    m = ui.m = new SL.Match({
      teams: [o.home, o.away],
      women: o.women,
      toPts: o.toPts || +S.opt.to,
      best: o.best || +S.opt.best,
      level: S.opt.level,
      lock: o.lock,
      from: o.from,
      auto: S.opt.auto !== 'Off',
      seed: Date.now() >>> 0
    });
    m.homeT = o.homeT || 0;
    view.start(m, kits, S.opt);
    paused = false;
    slow = 0;
    clear();
    bans = msgT = 0;
    for (const q of ['#ban', '#sub', '#msg', '#pause']) $(q).classList.remove('on');
    [0, 1].forEach((t) => {
      const e = $('#n' + t),
        n = [o.home, o.away][t].name.toUpperCase();
      e.style.background = kits[t].j;
      e.style.color = lum(kits[t].j) > 120 ? '#14121C' : '#fff';
      const s = e.querySelector('span');
      s.textContent = n;
      s.style.fontSize = n.length > 9 ? '8px' : n.length > 7 ? '9px' : '';
    });
    if (S.opt.intro !== 'Off' && !o.from && !o.again) {
      view.open();
      $('#skip span').textContent = 'SKIP';
      document.body.classList.add('scene');
    }
    if (!S.help) help(true);
  });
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
    b.style.fontSize = (t.length > 14 ? 30 : t.length > 9 ? 38 : size) + 'px';
    b.classList.add('on');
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
    const N = [cfg.home.name, cfg.away.name].map((x) => x.toUpperCase());
    switch (e.e) {
      case 'point':
        if (e.end)
          banner(
            m.fin ? 'MATCH POINT WON' : `SET ${m.done.length}`,
            `${N[e.w]} ${m.done[m.done.length - 1][e.w]}-${m.done[m.done.length - 1][1 - e.w]}`,
            2.9
          );
        else {
          const big = /KILL|ACE|BLOCK!|TIP/.test(e.why);
          if (big && e.who) banner(e.why, `${e.who.d.num} ${e.who.d.name.toUpperCase()}`, 1.5);
          else msg(`${e.why}  ${N[e.w]}`, 0, 1.6);
        }
        break;
      case 'time':
        msg(e.v, e.ok, 0.7);
        break;
      case 'fire':
        msg(`${N[e.t]} ON FIRE!`, 1, 1.4);
        break;
      case 'spike':
        if (e.perf) slow = 0.07;
        break;
      case 'touch':
        if (!(m.last && m.last.tool)) msg('TOUCH!', 0, 0.6);
        break;
      case 'call':
        msg('CALLED FOR THE SET', 1, 0.8);
        break;
      case 'ready': {
        const g = m.target(),
          p = m.pts,
          last = Math.max(m.sets[0], m.sets[1]);
        for (const t of [0, 1])
          if (p[t] >= g - 1 && p[t] > p[1 - t]) msg((m.sets[t] + 1 > m.best / 2 ? 'MATCH POINT ' : 'SET POINT ') + N[t], 0, 1.3);
        void last;
        break;
      }
      case 'newset':
        msg(`SET ${m.sets[0] + m.sets[1] + 1}`, 1, 1.4);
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
  // Player Career: when the ball is with a team-mate, the big button asks for the set
  const callable = () =>
    m.lock !== undefined && !!m.lockP() && m.phase === 'rally' && !m.called && !m.hint() && !m.mine(m.n && m.n.who) && m.touch[1] < 3;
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
        b4: '#b4',
        bs: '#b4 small',
        bt: '#b4 span',
        bi: '#b4 i'
      }))
        E[k] = $(q);
    set(E.s0, 't', m.pts[0]);
    set(E.s1, 't', m.pts[1]);
    E.s0.classList.toggle('sv', m.serving === 0);
    E.s1.classList.toggle('sv', m.serving === 1);
    set(E.clk, 't', 'SET ' + Math.min(m.best, m.sets[0] + m.sets[1] + (m.setEnd ? 0 : 1)));
    set(E.hf, 't', `${m.sets[0]} - ${m.sets[1]}`);
    const tc = Math.max(m.touch[0], m.touch[1]);
    document.querySelectorAll('#tk i').forEach((i, k) => i.classList.toggle('on', k < tc && m.phase === 'rally'));
    const h = m.hint(),
      p = m.lock !== undefined ? m.lockP() : m.p[m.ctl],
      lp = m.lock !== undefined && !p;
    if (p) {
      set(E.nm, 't', `${p.d.num} ${p.d.name.toUpperCase().slice(0, 11)}`);
      set(E.st, 'width', Math.round(Math.max(4, Math.min(100, (p.stam - 65) / 0.35))) + '%');
    }
    if (lp) set(E.nm, 't', 'RESTING');
    const f = m.fire[0] > 0;
    set(E.fi, 'width', Math.round(f ? m.fire[0] * 25 : m.heat[0]) + '%');
    set(E.fr, 't', f ? 'ON FIRE' : 'HEAT');
    const call = callable();
    set(
      E.bt,
      't',
      call
        ? 'CALL'
        : { serve: 'SERVE', bump: 'BUMP', set: 'SET', spike: 'SPIKE', block: 'BLOCK' }[h] || (m.phase === 'point' ? 'NEXT' : 'READY')
    );
    set(E.bs, 't', { bump: 'HOLD: DIVE', set: 'HOLD: NEXT' }[h] || '');
    E.b4.classList.toggle('no', !h && !call && m.phase !== 'point');
    E.b4.classList.toggle('chg', h === 'serve');
    set(E.bi, 'height', h === 'serve' && m.charge !== undefined ? Math.min(100, m.charge * 92) + '%' : '0%');
    const n = m.n,
      L = m.left();
    E.b4.classList.toggle('go', (h === 'spike' && L < 0.1) || (h === 'block' && L < 0.4 && L > 0.2) || (h === 'bump' && L < 0.1));
    E.b2.classList.toggle('gone', !(h === 'spike' || h === 'set'));
  };
  // the closing scene, then the result. A tap goes on after half a second
  let sceneT = 0;
  const finale = () => {
    if (!m || view.scene) return;
    const win = m.sets[0] > m.sets[1],
      o = (cfg.scene && cfg.scene(win)) || { kind: win ? 'win' : 'loss', title: win ? 'YOU WIN!' : 'YOU LOSE' },
      d = cfg.home,
      best = m.report(0).sort((a, b) => b.pts - a.pts)[0],
      star = cfg.lock !== undefined ? d.six[cfg.lock].num : best ? best.num : d.six[1].num;
    clear();
    $('#skip span').textContent = 'CONTINUE';
    document.body.classList.add('scene');
    document.body.classList.toggle('lost', !/win|champ|bronze/.test(o.kind));
    banner(o.title, o.sub || `${m.sets.join('-')} v ${cfg.away.name.toUpperCase()}`, 99);
    view.play(o.kind, star);
    sceneT = { champ: 9, silver: 7, bronze: 6, win: 4.5 }[o.kind] || 4.5;
  };
  const unscene = () => {
    document.body.classList.remove('scene', 'lost', 'rep');
    if (view) {
      view.scene = view.intro = null;
      if (view.stopRep) view.stopRep();
    }
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    bans = 0;
  };
  const end = () => {
    if (!m || cur !== 'match') return;
    unscene();
    const [a, b] = m.sets,
      win = a > b,
      quick = !cfg.onEnd,
      best = m.mvp(),
      T = m.tot,
      st = (n, x, y) => `<tr><td>${x}</td><td>${n}</td><td>${y}</td></tr>`;
    if (quick) {
      S.rec[win ? 'w' : 'l']++;
      const ov = (q) => Math.round((q.six.reduce((s, d, i) => s + SL.ovr(d.a, SL.SLOTS[i]), 0) / q.six.length) * 10) / 10;
      // the last 60 results with both ratings, to check the level against real matches
      S.log = [...(S.log || []), { v: '1.1', l: S.opt.level, h: m.toPts, o: [ov(cfg.home), ov(cfg.away)], s: [a, b] }].slice(-60);
      write();
    }
    $('#eh').textContent = (cfg.head && cfg.head(win)) || (win ? 'YOU WIN!' : 'YOU LOSE');
    $('#en').innerHTML =
      `<span class="big">${esc(cfg.home.name)}</span>${flag(cfg.home.id)}<b class="big">${a}-${b}</b>${flag(cfg.away.id)}` +
      `<span class="big">${esc(cfg.away.name)}</span>`;
    const top = [0, 1].map((t) =>
      m
        .report(t)
        .sort((x, y) => y.pts - x.pts)
        .slice(0, 3)
        .map((p) => `${esc(p.name)} ${p.pts}`)
        .join(', ')
    );
    $('#stats').innerHTML =
      `<div><b>Player of the match</b><div class="big" style="font-size:21px;margin:2px 0">${esc(best.name)}` +
      `</div><div style="font-size:16px">${best.pts} points: ${best.kill} kills, ${best.blk} blocks, ${best.ace} aces. ${best.dig}` +
      ` digs</div><div style="margin-top:6px;font-size:15px;line-height:1.3"><b>Sets:</b> ${m.done.map((d) => d.join('-')).join(', ')}` +
      `<br><b>Top scorers:</b> ${top.join(' / ')}</div></div><table><tbody>${st('Kills', T[0].kill, T[1].kill)}${st('Blocks', T[0].blk, T[1].blk)}` +
      `${st('Aces', T[0].ace, T[1].ace)}${st('Digs', T[0].dig, T[1].dig)}${st('Errors by rival', T[0].err, T[1].err)}</tbody></table>`;
    $('#eq').style.display = quick ? '' : 'none';
    $('#ec').style.display = quick ? 'none' : '';
    ui.result = { s: [...m.sets], d: m.done.map((d) => [...d]), rep: [m.report(0), m.report(1)], mvp: best };
    view.m = null;
    m = ui.m = null;
    show('end');
  };
  const quickGo = () => start({ home: ui.side(S.home, S.g), away: ui.side(S.away, S.g), women: S.g === 'w' });
  // ---- input
  const st = { mx: 0, my: 0 },
    ed = {},
    keys = {};
  let hold = false;
  const clear = (ui.clear = () => {
    st.mx = st.my = 0;
    hold = false;
    for (const k in ed) delete ed[k];
    for (const k in keys) delete keys[k];
  });
  ui.press = (k) => {
    ed[k] = 1;
  };
  ui.hold = (v) => {
    hold = v;
    press = null;
    if (!v) return;
    ed.a = 1;
    if (m && callable()) ed.set = 1;
    press = m && { n: m.n, t: 0 };
  };
  // one button, two actions: a tap acts at once; held, it dives for a far ball, or walks through the hitters on the second touch
  const HOLD = 0.22,
    held = (dt) => {
      if (!hold || !press || press.n !== m.n) return;
      press.t += dt;
      const h = m.hint();
      if (press.t < HOLD) return;
      if (h === 'bump') ed.dive = 1;
      else if (h === 'set') {
        ed.set = 1;
        press.t = HOLD - 0.38;
      }
    };
  let press = null;
  ui.stick = st;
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
    return { ...(S.opt.camera === 'Side' ? { mx: x, my: y } : { mx: -y, my: x }), hold, ...ed };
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
    if (e.code === 'KeyJ') ed.dive = 1;
    if (e.code === 'KeyK') ed.tip = 1;
    if (e.code === 'KeyI') ed.set = 1;
  });
  addEventListener('keyup', (e) => {
    delete keys[e.code];
    if (e.code === 'Space' || e.code === 'KeyL') hold = false;
  });
  addEventListener('blur', clear);
  // ---- loop
  let last = 0,
    acc = 0;
  const STEP = 1 / 60;
  const opened = () => {
    view.intro = null;
    view.led = null;
    document.body.classList.remove('scene');
    clear();
    hud();
  };
  ui.tick = (dt) => {
    if (!m || cur !== 'match' || paused) return;
    if (view.intro) {
      if (!view.drawOpen(dt) || ((ed.a || keys.Enter) && view.intro.t > 0.4)) opened();
      else delete ed.a;
      return;
    }
    if (view.rep) {
      if (!view.playRep(dt) || (ed.a && view.rep.a > 0.3)) {
        view.stopRep();
        document.body.classList.remove('rep');
        clear();
      } else delete ed.a;
      return;
    }
    if (view.rq && m.phase === 'point' && m.tm >= view.rq && !view.scene) {
      if (view.startRep()) {
        document.body.classList.add('rep');
        clear();
        return;
      }
    }
    if (view.scene) {
      view.draw(dt);
      if ((sceneT -= dt) <= 0 || ((ed.a || keys.Enter) && view.scene.t > 0.5)) end();
      else delete ed.a;
      return;
    }
    if (slow > 0) {
      slow -= dt;
      view.draw(dt * 0.2);
      return;
    }
    acc += dt * (S.opt.speed === 'Fast' ? 1.2 : 1);
    let n = 0;
    while (acc >= STEP && n++ < 5) {
      acc -= STEP;
      held(STEP);
      const i = read();
      for (const k in ed) delete ed[k];
      m.step(STEP, i);
      for (const e of m.events) {
        view.react(e);
        event(e);
      }
      m.events.length = 0;
    }
    if (bans > 0 && (bans -= dt) <= 0) {
      $('#ban').classList.remove('on');
      $('#sub').classList.remove('on');
    }
    if (msgT > 0 && (msgT -= dt) <= 0) $('#msg').classList.remove('on');
    view.draw(dt);
    hud();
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
        SL.modes.open(d.mode);
      } else if (d.gen) {
        snd();
        S.g = d.gen;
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
        SL.modes.tap(d, b);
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
      const id = S.home,
        g = S.g;
      ui.lineup({
        id,
        g,
        get: () => line(id, g),
        set: (n) => {
          S.lines[g + id] = n;
          write();
        },
        reset: () => {
          delete S.lines[g + id];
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
      if (view && view.rep) {
        ed.a = 1;
        return;
      }
      if (view && view.intro) {
        if (view.intro.t > 0.3) opened();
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
      (() => start({ ...cfg, again: 1 }))();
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
        k = l > 42 ? 42 / l : 1;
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
    pad('#b2', () => {
      ed.tip = 1;
    });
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
