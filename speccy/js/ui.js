// Screens, HUD and flow.
window.FL = window.FL || {};
FL.ui = (() => {
  const $ = (s) => document.querySelector(s),
    S = FL.save,
    T = (id) => {
      const t = FL.teams.find((x) => x.id === id);
      return S.ly === 2027 ? t : { ...t, squad: FL.squads28[id] };
    },
    nk = (id) => (S.ly === 2027 ? id : id + '28'),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nine = (id) => {
    const n = S.nines[nk(id)];
    return Array.isArray(n) && n.length === 9 && new Set(n).size === 9 && n.every((i) => i >= 0 && i < 17) ? n : FL.DEFAULT9;
  };
  let view,
    cur = 'menu',
    tab = 'Match',
    side = 'home',
    pickI = -1,
    m = null,
    bans = 0,
    msgT = 0,
    W = 844,
    rot = false,
    sc = 1;
  const ui = { attacking: true };
  // ---- fit the 390-high stage to any screen; a phone held upright gets a turned stage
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
    if (view) view.size(W / 390);
  };
  const show = (ui.show = (n) => {
    cur = n;
    document.querySelectorAll('.scr').forEach((e) => e.classList.toggle('on', e.id === n));
    document.body.classList.toggle('playing', n === 'match');
    FL.sound.music(n !== 'match');
    if (n !== 'match') FL.sound.crowd(0);
  });
  const toast = (ui.toast = (t) => {
    if (!t) return $('#toast').classList.remove('on');
    const e = $('#toast');
    e.textContent = t;
    e.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => e.classList.remove('on'), 2200);
  });
  // ---- team select
  // sleeveless jumpers in each club's pattern
  const jersey = (ui.jersey = (k) => {
    const t = k.t,
      j = k.j,
      u = k.u || t,
      P = k.p,
      body = 'M138 12 Q132 58 106 74 L110 172 L226 172 L230 74 Q204 58 198 12 Q168 46 138 12 Z',
      id = 'j' + (jersey.n = (jersey.n || 0) + 1),
      rc = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const art =
      {
        hoops: [0, 1, 2].map((i) => rc(100, 62 + i * 38, 140, 17, i % 2 && u !== t ? u : t)).join(''),
        stripe: [0, 1, 2, 3].map((i) => rc(116 + i * 29, 0, 14, 180, t)).join(''),
        sash: `<path d="M128 0 L160 0 L240 130 L240 176 Z" fill="${t}"/>`,
        yoke: rc(90, 0, 160, 66, t) + (u !== t ? rc(90, 66, 160, 9, u) : ''),
        band: rc(90, 84, 160, 36, t) + rc(90, 76, 160, 8, u) + rc(90, 120, 160, 8, u),
        panel: rc(149, 0, 38, 180, t) + rc(187, 0, 60, 180, u),
        v: `<path d="M118 20 L168 116 L218 20 L240 20 L240 44 L168 158 L96 44 L96 20 Z" fill="${t}"/>${u !== t ? `<path d="M96 62 L168 176 L240 62 L240 78 L168 192 L96 78 Z" fill="${u}"/>` : ''}`,
        chev: `<path d="M96 66 L168 116 L240 66 L240 92 L168 142 L96 92 Z" fill="${t}"/>${u !== t ? `<path d="M96 100 L168 150 L240 100 L240 112 L168 162 L96 112 Z" fill="${u}"/>` : `<path d="M96 104 L168 154 L240 104 L240 116 L168 166 L96 116 Z" fill="${t}"/>`}`,
        plain: `<path d="M168 82 l20 0 l0 9 l-12 0 q-8 0 -8 9 l0 4 q0 9 8 9 l12 0 l0 9 l-16 0 q-15 0 -15 -15 l0 -10 q0 -15 11 -15 Z" fill="${t}"/>`
      }[P] || '';
    return (
      `<svg class="j" aria-hidden="true" width="336" height="164" viewBox="0 0 336 164"><defs><clipPath id="${id}"><path d="${body}` +
      `"/></clipPath></defs><path d="M0 164 L150 -4 L250 -4 L100 164 Z" fill="#fff" opacity=".16"/><path d="${body}" fill="${j}` +
      `"/><g clip-path="url(#${id})">${art}</g><path d="${body}` +
      `" fill="none" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M138 12 Q168 46 198 12" fill="none" stroke="${P === 'plain' ? t : t === '#FFFFFF' && P !== 'v' ? j : t}` +
      `" stroke-width="7"/><path d="M134 10 Q168 54 202 10" fill="none" stroke="#111" stroke-width="3.5"/></svg>`
    );
  });
  const arrow = (d) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="${d < 0 ? 'M15 3 L6 11 L15 19' : 'M7 3 L16 11 L7 19'}` +
    `" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const teams = () => {
    $('#ly').textContent = S.ly === 2027 ? 'Season: 2027' : '2028: with Tasmania';
    for (const k of ['home', 'away']) {
      const t = T(S[k]),
        s = FL.teamStats(t, nine(t.id)),
        pc = (v) => Math.max(8, Math.min(100, (v - 70) * 4.2));
      $('#' + k).style.background = { '#FFFFFF': '#C9CDD6', '#15151A': '#8E93A3' }[t.kit.t] || t.kit.t;
      $('#' + k).innerHTML =
        jersey(t.kit) +
        (`<button class="ar bx" style="left:10px" data-k="${k}" data-d="-1" aria-label="Previous team">${arrow(-1)}` +
          `</button><button class="ar bx" style="right:10px" data-k="${k}" data-d="1" aria-label="Next team">${arrow(1)}` +
          `</button><div class="o" aria-label="Overall ${s.ovr}">${s.ovr}` +
          `<small>OVR</small></div><div class="info"><div style="flex:1;min-width:0">` +
          `<div style="font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.city}</div><h2>${t.name}` +
          `</h2></div><div class="bars">${[
            ['FWD', s.att],
            ['MID', s.mid],
            ['DEF', s.def]
          ]
            .map(([n, v]) => `<span>${n}</span><b><i style="width:${pc(v)}%"></i></b>`)
            .join('')}` +
          `</div></div>`);
      const h = $('#' + k + ' h2');
      for (let f = 22; f > 13 && h.scrollWidth > h.clientWidth; f--) h.style.fontSize = f + 'px';
    }
    $('#rec').textContent =
      `${S.opt.half.replace(' min', '')} min quarters, ${S.opt.level.toLowerCase()} level. Record: ${S.rec.w} won, ${S.rec.l} lost, ${S.rec.d} drawn`;
  };
  const cycle = (k, d) => {
    const o = k === 'home' ? 'away' : 'home',
      n = FL.teams.length;
    let i = FL.teams.findIndex((t) => t.id === S[k]);
    do i = (i + d + n) % n;
    while (FL.teams[i].id === S[o] || (S.ly === 2027 && FL.teams[i].id === 'tas'));
    S[k] = FL.teams[i].id;
    S.write();
    teams();
  };
  // ---- lineup
  const lineup = () => {
    const t = T(S[side]),
      n = nine(t.id),
      row = (i, slot) => {
        const p = t.squad[i],
          o = slot ? FL.ovr(p.a, slot) : p.ovr;
        return (
          `<button class="pl bx${pickI === i ? ' on' : ''}" data-i="${i}"><b>${p.num}</b><span>${esc(p.name)}</span><em>${slot || p.pos}` +
          `</em><b>${o}</b></button>`
        );
      };
    $('#lt').textContent = t.name.toUpperCase();
    $('#lh').innerHTML = `Tap a starter, then a bench player to swap. Team rating <b>${FL.teamStats(t, n).ovr}</b>`;
    const bench = t.squad.map((_, i) => i).filter((i) => !n.includes(i));
    $('#cols').innerHTML =
      `<div>${n
        .slice(0, 5)
        .map((i, k) => row(i, FL.SLOTS[k]))
        .join('')}</div><div>${n
        .slice(5)
        .map((i, k) => row(i, FL.SLOTS[k + 5]))
        .join('')}` + `</div><div><div style="font-weight:700;margin:-3px 0 3px">Bench</div>${bench.map((i) => row(i)).join('')}</div>`;
  };
  const swap = (i) => {
    const id = S[side],
      n = [...nine(id)];
    if (pickI < 0 || pickI === i) {
      pickI = pickI === i ? -1 : i;
      return lineup();
    }
    const a = n.indexOf(pickI),
      b = n.indexOf(i);
    if (a < 0 && b < 0) {
      pickI = i;
      return lineup();
    }
    if (a >= 0 && b >= 0) [n[a], n[b]] = [n[b], n[a]];
    else if (a >= 0) n[a] = i;
    else n[b] = pickI;
    pickI = -1;
    S.nines[nk(id)] = n;
    S.write();
    lineup();
  };
  // ---- options
  const ROWS = {
    Match: [
      ['Quarter length', 'half', ['1 min', '2 min', '3 min', '4 min']],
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
      ['Pass and kick arrows', 'passHelp', ['Off', 'On']],
      ['Auto run', 'auto', ['Off', 'On']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Impact flashes', 'flash', ['Off', 'On']],
      ['Rain (slippery ball)', 'rain', ['Off', 'Sometimes', 'Always']],
      ['Speccy replay', 'replay', ['Off', 'On']],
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
  // The same screen opens over a paused match. Everything there works at once, except the level, which is fixed at kick-off.
  let live = false;
  const inGame = (on) => {
    live = on;
    $('#opts').classList.toggle('over', on);
    if (on) {
      tab = 'Match';
      opts();
    }
  };
  const change = (k, v) => {
    const old = S.opt[k];
    S.opt[k] = v;
    S.write();
    apply();
    if (!live || !m || old === v) return;
    if (k === 'camera') view.camera(v);
    if (k === 'auto') m.autoRun = v !== 'Off';
    if (k === 'half') {
      const n = parseInt(v) * 60,
        q = n / m.halfLen;
      m.halfLen = n;
      if (!m.golden) m.clock *= q;
    } // the same share of the half is left
  };
  const opts = () => {
    $('#opt').textContent = live ? 'SETTINGS' : 'OPTIONS';
    $('#tabs').innerHTML = Object.keys(ROWS)
      .map((n) => `<button class="bx${n === tab ? ' on' : ''}" data-tab="${n}">${n}</button>`)
      .join('');
    const o = S.opt;
    $('#pane').innerHTML =
      (tab === 'Match'
        ? `<div class="cams">${[
            ['High', 'Side on, wide view'],
            ['Close', 'Side on, big hits']
          ]
            .map(
              ([n, d]) =>
                `<button class="cam${o.camera === n ? ' on' : ''}" data-o="camera" data-v="${n}"><canvas width="280" height="96" data-c="${n}` +
                `"></canvas><span><b>${n} camera</b>${d}</span></button>`
            )
            .join('')}` + `</div>`
        : '') +
      ROWS[tab]
        .filter((q) => !live || q[1] !== 'level')
        .map(
          ([l, k, v]) =>
            `<div class="row"><span>${l}</span><span class="seg">${v.map((x) => `<button class="${o[k] === x ? 'on' : ''}" data-o="${k}" data-v="${x}">${x}</button>`).join('')}` +
            `</span></div>`
        )
        .join('') +
      (tab === 'Saves'
        ? `<p style="margin:0;font-size:19px;line-height:1.35">Quick Match settings, line-ups and record stay in this browser. Record: ${S.rec.w}` +
          ` won, ${S.rec.l} lost, ${S.rec.d} drawn.<br>Careers save by themselves after every round${{ on: ', here and in your own Claude storage, so they open on your other devices too', off: '. Only in this browser right now', error: '. The last copy to Claude storage failed, so it is only in this browser', wait: '' }[FL.store.st.cloud]}` +
          `.</p><button class="bx" id="wipe" style="height:48px;width:260px;font-size:19px">Reset record and line-ups</button>`
        : '') +
      (tab === 'Visual' && document.fullscreenEnabled
        ? '<button class="bx" id="full" style="position:absolute;right:0;top:-62px;height:44px;width:160px;font-size:18px">Full screen</button>'
        : '');
    $('#pane').style.gap = tab === 'Visual' ? '7px' : '';
    document.querySelectorAll('[data-c]').forEach((c) => {
      const n = c.dataset.c,
        kits = [T(S.home).kit, T(S.away).kit].map(FL.kitRGB),
        g = prev[n + S.home + S.away] || (prev[n + S.home + S.away] = FL.ground(n, kits, 0.15)),
        x = c.getContext('2d'),
        C = FL.CAM[n],
        z = n === 'High' ? 0.5 : 1,
        ox = C.px(104, 24)[0] - 60 / z,
        oy = C.px(104, 24)[1] - 24 / z;
      x.scale(z, z);
      x.drawImage(g, -ox, -oy);
      [
        [108, 34, 0],
        [113, 30, 0],
        [116, 33, 1],
        [120, 39, 1],
        [106, 29, 1],
        [124, 31, 0]
      ].forEach(([X, Y, t], i) => {
        const p = T(S[t ? 'away' : 'home']).squad[i],
          [sh, fr] = FL.playerSheet(kits[t], p.look),
          f = fr[i === 1 ? 'fend_b' : i === 5 ? 'reach' : t ? 'def' : 'run0'],
          [a, b] = C.px(X, Y);
        x.save();
        x.translate(Math.round(a - ox), Math.round(b - oy));
        if (t) x.scale(-1, 1);
        x.drawImage(sh, ...f, -26, -FL.SHEET.FOOT, 52, FL.SHEET.H);
        x.restore();
      });
    });
  };
  const prev = {};
  // ---- match
  const kick = () => {
    const h = T(S.home),
      a = T(S.away),
      side = (t) => {
        const n = nine(t.id);
        return {
          id: t.id,
          name: t.name,
          kit: t.kit,
          nine: n.map((i) => t.squad[i]),
          bench: t.squad.filter((_, i) => !n.includes(i)).slice(0, 5)
        };
      };
    startMatch({ home: side(h), away: side(a) });
  };
  let cfg = null;
  const startMatch = (ui.start = async (o) => {
    cfg = o;
    const h = o.home,
      a = o.away,
      kits = [h.kit, a.kit];
    const dist = (x, y) => {
      const p = FL.kitRGB({ ...h.kit, j: x }).j,
        q = FL.kitRGB({ ...h.kit, j: y }).j;
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    };
    if (dist(h.kit.j, a.kit.j) < 95) {
      const alt = dist(h.kit.j, a.kit.t) > 150 ? a.kit.t : dist(h.kit.j, '#FFFFFF') > 150 ? '#FFFFFF' : '#1F1F1F';
      kits[1] = { ...a.kit, j: alt, t: a.kit.j };
    }
    show('match');
    fit();
    if (!view) {
      view = new FL.View('cv');
      ui.view = view;
    }
    await view.ready;
    view.size(W / 390);
    m = new FL.Match({
      squads: [h.nine, a.nine],
      bench: [h.bench || [], a.bench || []],
      lock: o.lock,
      big: o.big,
      from: o.from,
      autoRun: S.opt.auto !== 'Off',
      halfLen: parseInt(S.opt.half) * 60,
      seed: Date.now() >>> 0,
      difficulty: S.opt.level
    });
    m.homeT = o.at || 0;
    m.neutral = !!o.neutral;
    m.venue = o.venue || FL.GROUND_OF[(o.at ? a : h).id] || 'mcg';
    m.wet = m.venue !== 'marvel' && (S.opt.rain === 'Always' || (S.opt.rain === 'Sometimes' && Math.random() < 0.28));
    ui.m = m;
    FL.input.clear();
    bans = 0;
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    $('#msg').classList.remove('on');
    const lum = (c) => {
      const [r, g, b] = FL.kitRGB({ ...h.kit, j: c }).j;
      return r * 0.3 + g * 0.59 + b * 0.11;
    };
    [0, 1].forEach((t) => {
      const e = $('#n' + t);
      e.style.background = kits[t].j;
      e.style.color = lum(kits[t].j) > 135 ? '#14121C' : '#fff';
      const sp = e.querySelector('span');
      const st = Object.values(FL.ORIGIN).find((q) => q.name === [h, a][t].name);
      sp.textContent = st ? st.short : [h, a][t].name.toUpperCase();
      sp.style.fontSize = sp.textContent.length > 8 ? '9px' : '';
    });
    m.names = [h.name, a.name];
    view.start(m, kits, S.opt);
    const go = () => {
      if (!S.seenHelp) help(true);
    };
    if (o !== shown && S.opt.anim !== 'Off') intro(o, m, go);
    else go();
    shown = o;
  });
  // the ground on a card for a moment before kick-off; a tap skips it
  let shown = null;
  const intro = (o, M, go) => {
    const e = $('#intro'),
      c = e.querySelector('canvas'),
      V = FL.venue(M.venue),
      w = Math.round(W / 1.5);
    c.width = w;
    c.height = 260;
    c.getContext('2d').drawImage(FL.postcard(w, 260, V, view.homeKits()), 0, 0);
    e.querySelector('small').textContent = o.label || 'Quick match';
    e.querySelector('b').textContent = V.name;
    e.querySelector('span').textContent = `${V.city}. ${o.home.name} v ${o.away.name}${M.wet ? '. Raining' : ''}`;
    e.classList.add('on');
    view.paused = true;
    FL.sound.crowd(0.5);
    let done = false;
    const off = () => {
      if (done) return;
      done = true;
      e.classList.remove('on');
      e.onclick = null;
      if (m === M) {
        view.paused = $('#pause').classList.contains('on');
        FL.input.clear();
        go();
      }
    };
    e.onclick = off;
    setTimeout(off, 2800);
  };
  const help = (on) => {
    $('#help').classList.toggle('on', on);
    if (view) {
      view.paused = on;
    }
    FL.input.clear();
    if (!on) {
      S.seenHelp = true;
      S.write();
      if (cur === 'match' && $('#pause').classList.contains('on')) view.paused = true;
    }
  };
  ui.pause = (on = !$('#pause').classList.contains('on')) => {
    if (cur !== 'match' || !m || m.over || $('#help').classList.contains('on')) return;
    if (live) {
      if (!on) inGame(false);
      return;
    }
    $('#pause').classList.toggle('on', on);
    view.paused = on;
    FL.input.clear();
    if (on) FL.sound.crowd(0);
  };
  const banner = (t, s, d = 2.2, size = 58) => {
    const b = $('#ban');
    document.body.classList.toggle('low', t === 'GOAL!' || t === 'SPECCY!');
    b.classList.remove('on');
    void b.offsetWidth;
    b.textContent = t;
    b.style.fontSize = size + 'px';
    b.classList.add('on');
    $('#sub').textContent = s || '';
    $('#sub').classList.toggle('on', !!s);
    bans = d;
  };
  const msg = (t, d = 1.5) => {
    const e = $('#msg');
    e.classList.remove('on');
    void e.offsetWidth;
    e.textContent = t;
    e.classList.add('on');
    msgT = d;
  };
  ui.event = (e, M) => {
    const N = M.names,
      nm = (p) => `${p.d.num} ${p.d.last.toUpperCase()}`,
      sc = () => `${N[0].toUpperCase()} ${FL.gbp(M.gb[0])}  ${N[1].toUpperCase()} ${FL.gbp(M.gb[1])}`;
    switch (e.e) {
      case 'sub':
        msg(`${e.out.last.toUpperCase()} INJURED, ${e.on.last.toUpperCase()} ON`, 2.4);
        break;
      case 'conv':
        $('#msg').classList.remove('on');
      case 'centre':
        if (bans > 0 && M.phase !== 'half' && !M.over) {
          bans = 0;
          $('#ban').classList.remove('on');
          $('#sub').classList.remove('on');
        }
        break;
      case 'try':
        $('#msg').classList.remove('on');
        banner(
          'GOAL!',
          `${nm(e.p)}${e.p.s.gl > 1 ? `, HIS ${e.p.s.gl}${{ 2: 'ND', 3: 'RD' }[e.p.s.gl] || 'TH'}` : ''}  ${M.score[0]}-${M.score[1]}`,
          2.4
        );
        break;
      case 'behind':
        msg(e.rushed ? 'RUSHED BEHIND +1' : 'BEHIND +1', 1.5);
        break;
      case 'post':
        msg('HIT THE POST!', 1.4);
        break;
      case 'half':
        banner({ 1: 'QUARTER TIME', 2: 'HALF TIME', 3: 'THREE-QUARTER TIME' }[e.q] || 'TIME', sc(), 3, e.q === 3 ? 30 : 42);
        break;
      case 'golden':
        banner('EXTRA TIME', 'SCORES ARE LEVEL', 3, 42);
        break;
      case 'full':
        banner('FULL TIME', sc(), 2.6, 44);
        view.paused = false;
        setTimeout(() => m === M && end(), 2500);
        break;
      case 'convres':
        if (e.kind !== 'goal' && e.kind !== 'behind') msg(e.kind === 'short' ? 'IT FALLS SHORT!' : 'WAY OFF!');
        break;
      case 'ruck':
        if (e.me) msg('RUCK: AIM THE STICK, HIT TAP', 1.4);
        break;
      case 'tapout':
        if (e.me) msg('GOOD TAP!', 0.9);
        break;
      case 'foul':
        msg(e.far ? 'HIGH! 50 METRE PENALTY' : 'HIGH TACKLE! FREE KICK', 2);
        break;
      case 'htb':
        banner('HOLDING THE BALL!', `FREE KICK TO ${nm(e.p)}`, 1.15, 30);
        break;
      case 'under':
        msg(e.def ? 'MARK OR SPOIL!' : e.pack ? 'PACK MARK! TIME IT' : 'MARK IT!', 1.5);
        break;
      case 'catchtry':
        if (!e.ok) msg('TOO EARLY!', 1);
        break;
      case 'mark':
        if (e.contested) msg(e.int ? 'INTERCEPT MARK!' : 'CONTESTED MARK!', 1.2);
        else if (e.int) msg('INTERCEPTED!', 1);
        break;
      case 'speccy':
        banner('SPECCY!', '', 1.6, 54);
        msg(nm(e.p), 1.6);
        break;
      case 'spoil':
        msg('SPOILED!', 0.9);
        break;
      case 'msg':
        if (!/HOLDING|HIGH/.test(e.text)) msg(e.text);
        break;
      case 'intercept':
        msg('CUT OFF!');
        break;
      case 'bighit':
        msg('BIG BUMP!', 0.9);
        break;
      case 'fire':
        msg(`${N[e.t].toUpperCase()} ON FIRE!`, 1.4);
        break;
      case 'tackle':
        if (M.wrap && M.mine(e.p)) msg('CAUGHT! HANDBALL IT OUT', 1);
        break;
      case 'away':
        if (e.p.t === 0) msg('GOT IT AWAY!', 0.8);
        break;
    }
  };
  const set = (e, k, v) => {
    if (e['_' + k] !== v) {
      e['_' + k] = v;
      k === 't' ? (e.textContent = v) : (e.style[k] = v);
    }
  };
  let lastMode = '',
    lt = 0;
  const E = {};
  // three pixel chevrons, lit by strength, pointing where the ball will be pushed
  const windArt = (n, left) =>
    `<svg aria-hidden="true" viewBox="0 0 33 15" shape-rendering="crispEdges" style="${left ? 'transform:scaleX(-1)' : ''}">${[0, 1, 2]
      .map((i) => {
        const x = i * 10 + 1,
          on = i < n,
          px = (c, o) =>
            Array.from({ length: 11 }, (_, y) => {
              const k = 5 - Math.abs(5 - y);
              return `<rect x="${x + k - o}" y="${y + 2 - o}" width="${5 + o * 2}" height="${1 + o * 2}" fill="${c}"/>`;
            }).join('');
        return (
          `<g${on ? ` class="gust" style="animation-delay:${i * 0.15}s"` : ''}>${px('#000', 1)}${px(on ? '#FFD83A' : '#4A4860', 0)}${on ? Array.from({ length: 5 }, (_, y) => `<rect x="${x + y}" y="${y + 2}" width="2" height="1" fill="#FFF3B0"/>`).join('') : ''}` +
          `</g>`
        );
      })
      .join('')}` + `</svg>`;
  let gm = '';
  const goalHud = (M) => {
    const s = M.fgAim ? 'aim' : M.shot && M.phase === 'live' ? (M.shot.set ? 'set' : 'offer') : '',
      b = $('#fgb'),
      g = M.shot;
    if (s !== gm) {
      gm = s;
      b.className = 'px' + (s ? ' on ' + s : '');
      $('#fgx').classList.toggle('on', s === 'aim');
      document.body.classList.toggle('goal', s === 'aim');
      b.querySelector('span').textContent = s === 'aim' ? 'KICK' : s === 'set' ? 'SET SHOT' : 'SHOT';
      if (s === 'aim') msg('TAP BETWEEN THE POSTS', 2.2);
      if (s === 'set') msg('SET SHOT, KICK, OR GO', 1.8);
    }
    if (s && g) set(b.querySelector('small'), 't', `${g.dist} M`);
    set(
      b.querySelector('i'),
      'width',
      s === 'aim'
        ? Math.max(0, 100 - (M.fgAim.held / 2.4) * 100) + '%'
        : s === 'set' && M.mk
          ? Math.max(0, 100 - (M.mk.t / M.mk.max) * 100) + '%'
          : '0%'
    );
  };
  ui.hud = (M, V) => {
    const now = performance.now(),
      dt = Math.min(0.1, (now - lt) / 1000);
    lt = now;
    if (!V.paused) {
      if (bans > 0 && (bans -= dt) <= 0) {
        $('#ban').classList.remove('on');
        $('#sub').classList.remove('on');
      }
      if (msgT > 0 && (msgT -= dt) <= 0) $('#msg').classList.remove('on');
    }
    if (!E.s0)
      for (const [k, q] of Object.entries({
        s0: '#n0 b',
        s1: '#n1 b',
        n0: '#n0',
        n1: '#n1',
        x0: '#x0',
        x1: '#x1',
        clk: '#clk',
        hf: '#hf',
        tk: '#tk',
        tkt: '#tk span',
        nm: '#nm',
        st: '#sta',
        fi: '#fir',
        fr: '#onf',
        b1: '#b1',
        b2: '#b2',
        b3: '#b3 span',
        b4: '#b4',
        pw: '#b3 i',
        cv: '#cvt',
        cs: '#cvt span',
        cp: '#cvt u i',
        cn: '#cvt u b'
      }))
        E[k] = $(q);
    set(E.s0, 't', M.score[0]);
    set(E.s1, 't', M.score[1]);
    const c = Math.ceil(M.clock);
    set(E.clk, 't', `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`);
    set(E.hf, 't', M.golden ? 'EXTRA' : 'Q' + M.half);
    for (const t of [0, 1]) set(E['x' + t], 't', `${M.gb[t][0]}.${M.gb[t][1]}`);
    {
      const c = M.ball.c,
        k = M.mk,
        n = c && !k ? Math.min(6, Math.floor((c.prior / 1.3) * 6)) : k ? 6 - Math.floor((k.t / k.max) * 6) : 0,
        po = `${M.poss}${n}${k ? 'm' : c ? 'c' : ''}`;
      if (E.po !== po) {
        E.po = po;
        E.n0.classList.toggle('lead', M.poss === 0);
        E.n1.classList.toggle('lead', M.poss === 1);
        E.tk.classList.toggle('last', !k && n === 6);
        E.tkt.textContent = k ? 'MARK' : c && n === 6 ? 'GET RID!' : 'PRIOR';
        E.tk.querySelectorAll('i').forEach((i, q) => i.classList.toggle('on', q < n));
      }
    }
    const p = M.p[M.ctl];
    if (p) {
      set(E.nm, 't', `${p.d.num} ${p.d.last.toUpperCase().slice(0, 11)}`);
      set(E.st, 'width', Math.round(p.stam) + '%');
    }
    const f = M.fire[0] > 0;
    set(E.fi, 'width', Math.round(f ? M.fire[0] * 10 : M.mom[0]) + '%');
    set(E.fr, 't', f ? 'ON FIRE' : 'HEAT');
    const solo = M.lock !== undefined && M.poss === 0 && M.ball.c !== M.p[M.lock],
      att = (ui.attacking = M.poss === 0);
    if (E.solo !== solo || E.lock !== M.lock) {
      E.solo = ui.solo = solo;
      E.lock = M.lock;
      document.body.classList.toggle('solo', solo);
      document.body.classList.toggle('locked', M.lock !== undefined);
    }
    const my = FL.input.st.my,
      step = Math.abs(my) > 0.55 && att;
    set(E.b1, 't', M.cat && M.cat.def ? 'SPOIL' : att ? (ui.solo ? 'CALL' : 'HAND') : 'SWAP');
    set(E.b2, 't', 'HAND');
    set(E.b3, 't', 'KICK');
    set($('#b3'), 'visibility', att ? 'visible' : 'hidden');
    const Q = M.cat && M.phase === 'live' ? M.cat : M.rk && M.rk.me ? M.rk : null,
      cat = Q ? (Q.done ? 'done' : Q.left <= Q.win ? 'now' : 'wait') : '',
      spo = !!(M.cat && M.cat.def);
    if (E.spo !== spo) {
      E.spo = spo;
      document.body.classList.toggle('spoil', spo);
    }
    if (E.cat !== cat) {
      E.cat = cat;
      document.body.classList.toggle('cat', !!cat);
      E.b4.classList.toggle('now', cat === 'now');
    }
    set(E.b4, 't', cat ? (M.rk ? 'TAP' : 'MARK') : att ? (M.mk ? 'GO' : step ? 'STEP' : 'FEND') : 'TACKLE');
    if (E.att !== att) {
      E.att = att;
      document.body.classList.toggle('def', !att);
      E.b4.classList.toggle('sm', !att);
    }
    if (E.aim !== !!M.aim) {
      E.aim = !!M.aim;
      document.body.classList.toggle('aim', E.aim);
    }
    const big = ['try', 'half', 'over'].includes(M.phase);
    if (E.big !== big) {
      E.big = big;
      document.body.classList.toggle('show', big);
    }
    goalHud(M);
    const cv = M.phase === 'conv' ? M.cv : null,
      mode = cv ? (cv.user ? 'u' + cv.stage : 'c') : '';
    if (mode !== lastMode) {
      lastMode = mode;
      document.body.classList.toggle('conv', !!cv);
      document.body.classList.toggle('cright', !!cv && cv.side > 0.1);
      E.cv.classList.toggle('on', !!cv);
      E.cv.classList.toggle('pow', mode === 'u1');
      if (cv) {
        const k = Math.round(Math.abs(cv.wind) * 30),
          n = k < 2 ? 0 : k > 19 ? 3 : k > 9 ? 2 : 1;
        $('#wind').innerHTML = `WIND${windArt(n, cv.wind < 0)}${k < 2 ? 'CALM' : k + ' KM/H'}`;
      }
      E.cs.textContent = !cv
        ? ''
        : !cv.user || cv.stage > 1
          ? `${cv.k.d.num} ${cv.k.d.last.toUpperCase()} KICKING`
          : cv.stage === 0
            ? `TAP: DIRECTION (${Math.round(cv.d * FL.FIELD.REAL)} M)`
            : 'TAP: POWER';
      if (mode === 'u1') E.cn.style.bottom = Math.round(cv.need * 100) + '%';
    }
    if (mode === 'u1') E.cp.style.height = Math.round(cv.pow * 100) + '%';
  };
  // the scene first, then the numbers
  const end = () => {
    if (!m || cur !== 'match') return;
    const M = m,
      s = M.score,
      men = (t) => M.p.filter((p) => p.t === t).map((p) => p.d),
      k = s[0] > s[1] ? 'win' : s[0] < s[1] ? 'loss' : 'draw',
      nm = [cfg.home.name, cfg.away.name];
    const def = {
        type: k,
        title: k === 'win' ? `${nm[0].toUpperCase()} WIN!` : k === 'loss' ? 'DEFEAT' : 'ALL SQUARE',
        sub: `${nm[0]} ${FL.gbp(M.gb[0])}, ${nm[1]} ${FL.gbp(M.gb[1])}`
      },
      my = men(0),
      best = M.p.filter((p) => p.t === 0).sort((a, b) => FL.points(b.s) - FL.points(a.s))[0];
    try {
      FL.scene.play(
        {
          ...def,
          ...(cfg.scene ? cfg.scene(s) || {} : {}),
          venue: M.venue,
          us: { kit: view.kits[0], men: my },
          them: { kit: view.kits[1], men: men(1) },
          captain: cfg.lock !== undefined ? my[cfg.lock] : best && best.d,
          home: !M.homeT
        },
        () => m === M && result()
      );
    } catch (e) {
      FL.scene.stop();
      result();
    }
  };
  const result = () => {
    if (!m || cur !== 'match') return;
    const [a, b] = m.score,
      r = a > b ? 'w' : a < b ? 'l' : 'd',
      quick = !cfg.onEnd;
    if (quick) {
      S.rec[r]++;
      const ov = (q) => Math.round((q.nine.reduce((s, d) => s + d.ovr, 0) / q.nine.length) * 10) / 10;
      // the last 60 results with both ratings, to check the level against real matches
      S.log = [...(S.log || []), { v: '1.1', l: m.level, h: parseInt(S.opt.half), o: [ov(cfg.home), ov(cfg.away)], s: [a, b] }].slice(-60);
      S.write();
    }
    const h = cfg.home,
      w = cfg.away,
      st = m.stat,
      best = m.best(),
      tt = st[0].time + st[1].time || 1;
    $('#eh').textContent = { w: 'YOU WIN!', l: 'YOU LOSE', d: 'DRAW' }[r];
    $('#en').innerHTML =
      `<span class="big">${h.name}<small>${m.gb[0].join('.')}</small></span><b class="big">${a}-${b}</b><span class="big">${w.name}` +
      `<small>${m.gb[1].join('.')}</small></span>`;
    const tr = (n, x, y) => `<tr><td>${x}</td><td>${n}</td><td>${y}</td></tr>`,
      sc = m.p
        .filter((p) => p.s.gl)
        .sort((p, q) => q.s.gl - p.s.gl)
        .map((p) => `${esc(p.d.last)}${p.s.gl > 1 ? ' ' + p.s.gl : ''}`);
    $('#stats').innerHTML =
      `<div><b>Best on ground</b><div class="big" style="font-size:21px;margin:3px 0">${esc(best.d.name)}` +
      `</div><div style="font-size:16px">${best.s.di} disposals, ${best.s.gl} goal${best.s.gl === 1 ? '' : 's'}, ${best.s.mk} marks, ${best.s.tk}` +
      ` tackles</div><div style="margin-top:9px;font-size:16px"><b>Goals:</b> ${sc.length ? sc.slice(0, 9).join(', ') : 'none'}` +
      `</div></div><table><tbody>${tr('Possession', Math.round((st[0].time / tt) * 100) + '%', Math.round((st[1].time / tt) * 100) + '%')}${tr('Disposals', st[0].disp, st[1].disp)}` +
      `${tr('Marks', st[0].marks, st[1].marks)}${tr('Tackles', st[0].tackles, st[1].tackles)}${tr('Hit-outs', st[0].hitouts, st[1].hitouts)}` +
      `${tr('Inside 50s', st[0].in50, st[1].in50)}${tr('Free kicks', st[0].frees, st[1].frees)}</tbody></table>`;
    $('#eq').style.display = quick ? '' : 'none';
    $('#ec').style.display = quick ? 'none' : '';
    if (!quick) {
      const M = m;
      if (cfg.head) $('#eh').textContent = cfg.head(M.score) || $('#eh').textContent;
      ui.result = { gb: M.gb.map((q) => q.slice()), score: M.score.slice(), who: [M.report(0), M.report(1)] };
    }
    view.m = null;
    m = null;
    show('end');
  };
  // ---- wiring
  ui.init = () => {
    fit();
    addEventListener('resize', fit);
    apply();
    show('menu');
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ui.pause(true);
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
      if (live && d.go) {
        snd();
        inGame(false);
      } else if (d.ly) {
        snd();
        S.ly = S.ly === 2027 ? 2028 : 2027;
        if (S.ly === 2027) for (const k of ['home', 'away']) if (S[k] === 'tas') cycle(k, 1);
        S.write();
        teams();
      } else if (d.go) {
        snd();
        if (d.go === 'opts') opts();
        if (d.go === 'lineup') {
          pickI = -1;
          lineup();
        }
        show(d.go);
        if (d.go === 'teams') teams();
      } else if (d.origin) {
        snd();
        FL.originMode.open();
      } else if (d.career) {
        snd();
        FL.career.open(d.career);
      } else if (d.k) {
        snd();
        cycle(d.k, +d.d);
      } else if (d.i) {
        snd();
        swap(+d.i);
      } else if (d.tab) {
        snd();
        tab = d.tab;
        opts();
      } else if (d.o) {
        change(d.o, d.v);
        snd();
        if (d.o === 'music' && !live) FL.sound.music(true);
        opts();
      }
    });
    const on = (id, f) => $(id).addEventListener('click', f);
    on('#go', () => {
      snd();
      kick();
    });
    on('#again', () => {
      snd();
      kick();
    });
    on('#econt', () => {
      snd();
      const R = ui.result;
      ui.result = null;
      if (R) cfg.onEnd(R);
    });
    on('#lside', () => {
      snd();
      side = side === 'home' ? 'away' : 'home';
      pickI = -1;
      lineup();
    });
    on('#lreset', () => {
      snd();
      delete S.nines[nk(S[side])];
      S.write();
      pickI = -1;
      lineup();
    });
    on('#pz', () => ui.pause(true));
    on('#pres', () => ui.pause(false));
    on('#phelp', () => help(true));
    on('#hgo', () => {
      snd();
      help(false);
    });
    on('#pset', () => {
      snd();
      inGame(true);
    });
    const leave = () => {
      $('#pause').classList.remove('on');
      view.m = null;
      m = null;
      document.body.classList.remove('conv');
      lastMode = '';
      $('#cvt').classList.remove('on');
    };
    on('#pquit', () => {
      const c = cfg;
      leave();
      if (c && c.onQuit) c.onQuit();
      else show('menu');
    });
    const ask = (v) => {
      $('#pause').classList.toggle('ask', v);
      if (v) $('#rno').focus();
    };
    on('#prest', () => ask(true));
    on('#rno', () => ask(false));
    on('#ryes', () => {
      ask(false);
      (() => {
        leave();
        startMatch(cfg);
      })();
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
    $('#pane').addEventListener('click', (e) => {
      if (e.target.id === 'wipe') {
        S.reset();
        toast('Record and line-ups reset');
        opts();
      }
      if (e.target.id === 'full') {
        const d = document;
        d.fullscreenElement
          ? d.exitFullscreen()
          : d.documentElement.requestFullscreen().catch(() => toast('Full screen is not available here'));
      }
    });
    // stick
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
      FL.input.st.mx = (dx * k) / 42;
      FL.input.st.my = (dy * k) / 42;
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
      FL.input.st.mx = FL.input.st.my = 0;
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
          u && u();
        }
      };
      b.addEventListener('pointerup', r);
      b.addEventListener('pointercancel', r);
    };
    const I = FL.input;
    pad(
      '#b1',
      () =>
        m && m.cat && m.cat.def
          ? I.press('sw')
          : ui.attacking
            ? I.holdOn(
                'b1',
                () => I.press('up'),
                () => I.press('up', 2)
              )
            : I.press('sw'),
      () => I.holdOff('b1')
    );
    pad(
      '#b2',
      () =>
        I.holdOn(
          'b2',
          () => I.press('down'),
          () => I.press('down', 2)
        ),
      () => I.holdOff('b2')
    );
    pad('#b3', I.kickDown, I.kickUp);
    pad(
      '#b4',
      () =>
        ui.attacking || (m && (m.cat || m.rk))
          ? I.press('special')
          : I.holdOn(
              'b4',
              () => I.press('special'),
              () => I.press('hit')
            ),
      () => I.holdOff('b4')
    );
    pad('#fgb', () => I.press('fg'));
    pad('#fgx', () => I.press('cancel'));
    pad('#cvt', () => I.press('tap'));
  };
  // the version, small, in the corner of the menu
  $('#menu').insertAdjacentHTML('beforeend', '<small id="ver">v1.1</small>');
  return ui;
})();
