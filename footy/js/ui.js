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
  const ui = { attacking: true };
  const nine = (id) => {
    const n = S.nines[nk(id)];
    return Array.isArray(n) && n.length === 9 && new Set(n).size === 9 && n.every((i) => i >= 0 && i < 17) ? n : FL.DEFAULT9;
  };
  // C on mustard for the captain, K on black for the kicker; a faded one is picked but not in the nine
  ui.badge = (c, k) =>
    (c ? `<i class="ro c${c > 1 ? ' out' : ''}" title="Captain" role="img" aria-label="Captain">C</i>` : '') +
    (k ? `<i class="ro k${k > 1 ? ' out' : ''}" title="Kicker" role="img" aria-label="Kicker">K</i>` : '');
  // for one man: r is what FL.roles() gave, c and k the men picked by hand
  ui.marks = (p, r, c, k) => ui.badge(r.cap === p ? 1 : c === p ? 2 : 0, r.kick === p ? 1 : k === p ? 2 : 0);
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
  const jersey = (ui.jersey = (k) => {
    const t = k.t,
      j = k.j;
    return (
      `<svg class="j" aria-hidden="true" width="336" height="164" viewBox="0 0 336 164">` +
      `<path d="M0 164 L150 -4 L250 -4 L100 164 Z" fill="#fff" opacity=".16"/><g stroke="#111" stroke-width="5" stroke-linejoin="round">` +
      `<path d="M136 14 L104 26 L72 70 L100 92 L114 78 L112 172 L224 172 L222 78 L236 92 L264 70 L232 26 L200 14 Q168 34 136 14 Z" fill="${j}` +
      `"/>${k.hoops ? `<g fill="${t}"><path d="M114 56 L222 56 L222 78 L114 78 Z"/><path d="M113 104 L223 104 L223 126 L113 126 Z"/></g>` : `<path d="M113 56 L168 104 L223 56 L223 84 L168 132 L113 84 Z" fill="${t}"/>`}` +
      `<path d="M136 14 Q168 34 200 14 L194 10 Q168 24 142 10 Z M72 70 L100 92 L107 85 L80 60 Z M264 70 L236 92 L229 85 L256 60 Z" fill="${t}` +
      `"/></g></svg>`
    );
  });
  const arrow = (d) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="${d < 0 ? 'M15 3 L6 11 L15 19' : 'M7 3 L16 11 L7 19'}` +
    `" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const teams = () => {
    $('#ly').textContent = S.ly === 2027 ? 'Line-ups: 2027 season' : 'Line-ups: 2028 signings';
    for (const k of ['home', 'away']) {
      const t = T(S[k]),
        s = FL.teamStats(t, nine(t.id)),
        pc = (v) => Math.max(8, Math.min(100, (v - 68) * 4.5));
      $('#' + k).style.background = t.kit.t === '#FFFFFF' ? '#C9CDD6' : t.kit.t;
      $('#' + k).innerHTML =
        jersey(t.kit) +
        (`<button class="ar bx" style="left:10px" data-k="${k}" data-d="-1" aria-label="Previous team">${arrow(-1)}` +
          `</button><button class="ar bx" style="right:10px" data-k="${k}" data-d="1" aria-label="Next team">${arrow(1)}` +
          `</button><div class="o" aria-label="Overall ${s.ovr}">${s.ovr}` +
          `<small>OVR</small></div><div class="info"><div style="flex:1;min-width:0">` +
          `<div style="font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.city}</div><h2>${t.name}` +
          `</h2></div><div class="bars">${[
            ['ATT', s.att],
            ['DEF', s.def],
            ['SPD', s.spd]
          ]
            .map(([n, v]) => `<span>${n}</span><b><i style="width:${pc(v)}%"></i></b>`)
            .join('')}` +
          `</div></div>`);
      const h = $('#' + k + ' h2');
      for (let f = 22; f > 13 && h.scrollWidth > h.clientWidth; f--) h.style.fontSize = f + 'px';
    }
    $('#rec').textContent =
      `${S.opt.half.replace(' min', '')} min halves, ${S.opt.level.toLowerCase()} level. Record: ${S.rec.w} won, ${S.rec.l} lost, ${S.rec.d} drawn`;
  };
  const cycle = (k, d) => {
    const o = k === 'home' ? 'away' : 'home',
      n = FL.teams.length;
    let i = FL.teams.findIndex((t) => t.id === S[k]);
    do i = (i + d + n) % n;
    while (FL.teams[i].id === S[o] || (S.ly === 2027 && FL.teams[i].id === 'png'));
    S[k] = FL.teams[i].id;
    S.write();
    teams();
  };
  // ---- lineup
  const picked = (t) => {
      const q = (S.roles || {})[nk(t.id)] || {};
      return { c: t.squad[q.c], k: t.squad[q.k] };
    },
    rolesOf = (t, men) => {
      const q = picked(t);
      return FL.roles(men, q.c, q.k, (p) => p.ovr, (p) => p.a.kic);
    };
  const lineup = () => {
    const t = T(S[side]),
      n = nine(t.id),
      want = picked(t),
      R = rolesOf(
        t,
        n.map((i) => t.squad[i])
      ),
      row = (i, slot) => {
        const p = t.squad[i],
          o = slot ? FL.ovr(p.a, slot) : p.ovr;
        return (
          `<button class="pl bx${pickI === i ? ' on' : ''}" data-i="${i}"><b>${p.num}</b><span>${esc(p.name)}</span><u>${ui.marks(p, R, want.c, want.k)}</u>` +
          `<em${slot && slot !== p.pos ? ` class="oop" title="${FL.POS_NAME[p.pos]} by trade"` : ''}>${slot || p.pos}</em><b>${o}</b></button>`
        );
      };
    $('#lt').textContent = t.name.toUpperCase();
    const s = n.includes(pickI) ? t.squad[pickI] : null;
    $('#lh').innerHTML = s
      ? `<b>${esc(s.last)}</b>: swap him, or make him ${ui.roleBtns('data-ro', s === R.cap, s === R.kick)}`
      : `Tap a starter to swap him or to pick captain and kicker. Team rating <b>${FL.teamStats(t, n).ovr}</b>`;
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
  ui.roleBtns = (attr, c, k) =>
    `<span class="rob"><button class="bx${c ? ' on' : ''}" ${attr}="c" aria-pressed="${c}">${ui.badge(1)}Captain</button>` +
    `<button class="bx${k ? ' on' : ''}" ${attr}="k" aria-pressed="${k}">${ui.badge(0, 1)}Kicker</button></span>`;
  const role = (w) => {
    const id = nk(S[side]);
    S.roles = { ...S.roles, [id]: { ...(S.roles || {})[id], [w]: pickI } };
    S.write();
    lineup();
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
      ['Half length', 'half', ['2 min', '3 min', '4 min', '5 min']],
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
      ['Pass arrows', 'passHelp', ['Off', 'On']],
      ['Auto run', 'auto', ['Off', 'On']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Impact flashes', 'flash', ['Off', 'On']],
      ['Menu animation', 'anim', ['Off', 'On']]
    ],
    'Match day': [
      ['Rain', 'rain', ['Off', 'Sometimes', 'Always']],
      ['Try replay', 'replay', ['Off', 'On']]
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
    if (k === 'rain') m.wet = v === 'Always' || (v !== 'Off' && m.wet) ? 1 : 0;
    if (k === 'camera') view.camera(v);
    if (k === 'auto') m.autoRun = v !== 'Off';
    if (k === 'half') {
      const n = parseInt(v) * 60,
        q = n / m.halfLen;
      m.halfLen = n;
      if (!m.golden) m.clock *= q;
      for (const p of m.p) if (p.bin > 0) p.bin *= q;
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
            ['High', 'Side on, whole line'],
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
        ? '<button class="bx" id="full" style="height:48px;width:200px;font-size:19px">Full screen</button>'
        : '');
    document.querySelectorAll('[data-c]').forEach((c) => {
      const n = c.dataset.c,
        kits = [T(S.home).kit, T(S.away).kit].map(FL.kitRGB),
        g = prev[n + S.home + S.away] || (prev[n + S.home + S.away] = FL.ground(n, kits, 0.15)),
        x = c.getContext('2d'),
        C = FL.CAM[n],
        z = n === 'High' ? 0.5 : 1,
        ox = C.px(64, 0)[0] - 50 / z,
        oy = n === 'Close' ? 62 : 66;
      x.scale(z, z);
      x.drawImage(g, -ox, -oy);
      [
        [70, 13, 0],
        [66, 18, 0],
        [72, 17, 1],
        [79, 9, 1],
        [80, 14, 1],
        [79, 21, 1]
      ].forEach(([X, Y, t], i) => {
        const p = T(S[t ? 'away' : 'home']).squad[i],
          [sh, fr] = FL.playerSheet(kits[t], p.look),
          f = fr[i === 1 ? 'fend_b' : t ? 'def' : 'run0'],
          [a, b] = C.px(X, Y);
        x.save();
        x.translate(Math.round(a - ox), Math.round(b - oy));
        if (t) x.scale(-1, 1);
        x.drawImage(sh, ...f, -26, -57, 52, 60);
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
          roles: { cap: picked(t).c, kick: picked(t).k },
          bench: t.squad.filter((_, i) => !n.includes(i)).slice(0, 4)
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
    const run = ++runs,
      full = o !== shown && S.opt.anim !== 'Off',
      t0 = performance.now();
    if (view) {
      view.paused = true;
      view.m = null;
    }
    m = null;
    loading(o, kits);
    show('match');
    fit();
    await painted();
    if (!view) {
      view = new FL.View('cv');
      ui.view = view;
    }
    await view.ready;
    if (run !== runs) return;
    view.size(W / 390);
    const seed = Date.now() >>> 0,
      wet = S.opt.rain === 'Always' || (S.opt.rain === 'Sometimes' && FL.rng(seed + 77)() < 0.2);
    m = new FL.Match({
      wet,
      squads: [h.nine, a.nine],
      bench: [h.bench || [], a.bench || []],
      roles: [h.roles, a.roles],
      lock: o.lock,
      big: o.big,
      from: o.from,
      autoRun: S.opt.auto !== 'Off',
      halfLen: parseInt(S.opt.half) * 60,
      seed,
      difficulty: S.opt.level
    });
    m.homeT = o.at || 0;
    m.neutral = !!o.neutral;
    m.venue = groundOf(o);
    ui.m = m;
    FL.input.clear();
    bans = 0;
    $('#ban').classList.remove('on');
    $('#sub').classList.remove('on');
    $('#msg').classList.remove('on');
    const lum = (c) => {
        const [r, g, b] = FL.kitRGB({ ...h.kit, j: c }).j;
        return r * 0.3 + g * 0.59 + b * 0.11;
      },
      on = (bg, want) => (Math.abs(lum(bg) - lum(want)) > 95 ? want : lum(bg) > 120 ? '#14121C' : '#FFFFFF');
    [0, 1].forEach((t) => {
      const e = $('#n' + t),
        k = kits[t],
        sp = e.querySelector('span'),
        b = e.querySelector('b');
      const two = Math.hypot(...[0, 1, 2].map((i) => FL.kitRGB(k).j[i] - FL.kitRGB(k).t[i])) < 60 ? '#FFFFFF' : k.t;
      sp.style.background = k.j;
      sp.style.color = on(k.j, k.t);
      sp.textContent = FL.SHORT[[h, a][t].name] || [h, a][t].name.slice(0, 3).toUpperCase();
      e.setAttribute('aria-label', [h, a][t].name);
      b.style.background = two;
      b.style.color = on(two, k.j);
      e.querySelector('svg').innerHTML =
        `<path fill="${k.j}" d="M0 0h12v12H0z"/><path fill="${two}" d="${k.hoops ? 'M0 2h12v2H0zM0 6h12v2H0zM0 10h12v2H0z' : 'M0 0h12v1H0zM0 3h2v1h1v1h1v1h1v1h2V6h1V5h1V4h1V3h2v3h-1v1h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1V6H0z'}` +
        `"/>`;
    });
    m.names = [h.name, a.name];
    m.paint = /Origin/.test(o.label || '') ? 'STATE OF ORIGIN' : m.neutral ? 'GRAND FINAL' : m.names[m.homeT].toUpperCase();
    view.start(m, kits, S.opt);
    const go = () => {
      if (!S.seenHelp) help(true);
    };
    view.paused = true;
    shown = o;
    const M = m;
    if (full) await new Promise((ok) => setTimeout(ok, Math.max(0, 1300 - (performance.now() - t0))));
    await painted();
    if (run !== runs) return;
    if (full && !skip) intro(o, M, go);
    else {
      $('#intro').classList.remove('on', 'load');
      $('#intro').onclick = null;
      view.paused = $('#pause').classList.contains('on');
      FL.input.clear();
      go();
    }
  });
  // the ground on a card for a moment before kick-off; a tap skips it
  let shown = null,
    runs = 0,
    skip = false;
  const groundOf = (o) => o.venue || FL.GROUND_OF[(o.at ? o.away : o.home).id] || 'suncorp';
  const painted = () =>
    new Promise((ok) => {
      const t = setTimeout(ok, 250);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          clearTimeout(t);
          ok();
        })
      );
    });
  // while the match is being drawn: the ground from the air
  const loading = (o, kits) => {
    const e = $('#intro'),
      c = e.querySelector('canvas'),
      V = FL.venue(groundOf(o)),
      w = Math.round(W / 1.5),
      k = kits.map(FL.kitRGB);
    c.width = w;
    c.height = 260;
    c.className = '';
    c.getContext('2d').drawImage(FL.fromAir(w, 260, V, o.at ? [k[1], k[0]] : k), 0, 0);
    skip = false;
    e.onclick = () => {
      skip = true;
    };
    e.querySelector('small').textContent = o.label || 'Quick match';
    e.querySelector('b').textContent = V.name;
    e.querySelector('span').textContent = `${V.city}. ${o.home.name} v ${o.away.name}`;
    e.classList.add('on', 'load');
  };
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
    c.className = 'in';
    e.classList.remove('load');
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
    setTimeout(off, 2400);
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
    document.body.classList.toggle('low', t === 'TRY!' && m.ball.y < FL.FIELD.WID * 0.58);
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
      sc = () => `${N[0].toUpperCase()} ${M.score[0]}-${M.score[1]} ${N[1].toUpperCase()}`;
    switch (e.e) {
      case 'sub':
        msg(`${e.out.last.toUpperCase()} INJURED, ${e.on.last.toUpperCase()} ON`, 2.4);
        break;
      case 'conv':
      case 'whistle':
        if (bans > 0 && M.phase !== 'half' && !M.over) {
          bans = 0;
          $('#ban').classList.remove('on');
          $('#sub').classList.remove('on');
        }
        break;
      case 'try':
        $('#msg').classList.remove('on');
        banner('TRY!', `${e.p.d.num} ${e.p.d.last.toUpperCase()}  ${sc()}`, 2.4);
        break;
      case 'half':
        banner('HALF TIME', sc(), 3, 44);
        break;
      case 'golden':
        banner('GOLDEN POINT', 'NEXT SCORE WINS', 3, 40);
        break;
      case 'full':
        banner('FULL TIME', sc(), 2.6, 44);
        view.paused = false;
        setTimeout(() => m === M && end(), 2500);
        break;
      case 'convres':
        msg(e.ok ? 'CONVERSION GOOD' : 'NO GOOD');
        break;
      case 'fg':
        banner('FIELD GOAL!', `${e.p.d.num} ${e.p.d.last.toUpperCase()} +${e.pts}  ${sc()}`, 1.8, 40);
        break;
      case 'foul':
        if (e.off) banner('SIN BIN!', `HIGH TACKLE  ${e.p.d.num} ${e.p.d.last.toUpperCase()} OFF FOR 10 MIN`, 2.2, 44);
        else msg('HIGH TACKLE! PENALTY', 2);
        break;
      case 'back':
        msg(`${e.p.d.last.toUpperCase()} IS BACK ON`, 1.6);
        break;
      case 'under':
        msg(e.chase ? `CHASE IT, ${e.p.d.last.toUpperCase()}!` : `HIGH BALL! ${e.p.d.last.toUpperCase()} IS UNDER IT`, 1.6);
        break;
      case 'catchtry':
        if (!e.ok) msg('TOO EARLY!', 1.2);
        break;
      case 'catchend':
        if (e.ok) msg('GOOD CATCH!', 1.1);
        break;
      case 'msg':
        msg(e.text);
        break;
      case 'last':
        msg(e.t ? 'THEIR LAST TACKLE' : 'LAST TACKLE: TAP KICK', 1.4);
        break;
      case 'intercept':
        msg('INTERCEPT!');
        break;
      case 'break':
        msg('LINE BREAK!', 1);
        break;
      case 'bighit':
        msg('BIG HIT!', 0.9);
        break;
      case 'fire':
        msg(`${N[e.t].toUpperCase()} ON FIRE!`, 1.4);
        break;
      case 'regather':
        msg('REGATHERED!', 1);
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
  let gm = '',
    lastT = '';
  const goalHud = (M) => {
    const mine = M.poss === 0 && M.lock === undefined,
      s =
        (M.fgAim && M.fgAim.me) || (M.pAim && M.pAim.me)
          ? 'aim'
          : mine && M.fgSet
            ? M.phase === 'ptb'
              ? 'set'
              : 'wait'
            : mine && M.phase === 'ptb' && M.fgo
              ? 'offer'
              : '',
      g = M.pAim && M.pAim.me ? { punt: 1 } : M.fgSet || M.fgo,
      b = $('#fgb'),
      six = mine && M.phase === 'ptb' && M.pto && !M.fgSet ? '1' : '';
    if (six !== lastT) {
      // the last tackle: KICK sends the ball back to the kicker
      lastT = six;
      document.body.classList.toggle('last6', !!six);
      $('#b3').classList.toggle('now', !!six);
    }
    if (s !== gm) {
      gm = s;
      b.className =
        'px' +
        (s && s !== 'wait' ? ' on' : '') +
        (s === 'set' || s === 'aim' ? ' big' : '') +
        (s === 'aim' ? ' kick' : '') +
        (g && g.pts === 2 && s !== 'aim' ? ' two' : '');
      $('#fgx').classList.toggle('on', s === 'set');
      document.body.classList.toggle('offer', s === 'offer');
      document.body.classList.toggle('punt', !!(g && g.punt && s && s !== 'set'));
      document.body.classList.toggle('goal', s === 'set' || s === 'aim' || s === 'wait');
      if (g && s) {
        b.querySelector('span').textContent = s === 'offer' ? `${g.pts} PT` : s === 'set' ? 'PASS BACK' : 'KICK';
        b.querySelector('small').textContent =
          g.punt ? 'HIGH KICK' : s === 'offer' ? `GOAL FROM ${g.dist} M` : s === 'set' ? `${g.pts} PT FROM ${g.dist} M` : `${g.pts} PT`;
      }
      if (s === 'aim') msg(g.punt ? 'MOVE THE TARGET, KICK ON GREEN' : 'TAP BETWEEN THE POSTS', 3);
      if (s === 'set') msg(`${g.k.d.num} ${g.k.d.last.toUpperCase()} TO KICK`, 1.6);
    }
    if (s === 'offer' || s === 'set')
      b.querySelector('i').style.width = Math.max(0, Math.min(100, (M.timer / (s === 'set' ? 2.3 : 1.45)) * 100)) + '%';
    else if (s === 'aim') b.querySelector('i').style.width = Math.max(0, 100 - (M.fgAim || M.pAim).held * 33) + '%';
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
        tks: '#tk small',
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
    set(E.hf, 't', M.golden ? 'GOLDEN PT' : M.half === 1 ? '1ST HALF' : '2ND HALF');
    for (const t of [0, 1]) {
      const o = M.p.filter((p) => p.t === t && p.bin > 0).map((p) => p.bin),
        s = o.length ? Math.ceil(Math.min(...o)) : 0;
      set(E['x' + t], 't', s ? `${9 - o.length} MEN ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '');
      set(E['x' + t], 'display', s ? 'block' : 'none');
    }
    const po = `${M.poss}${M.tk}`;
    if (E.po !== po) {
      E.po = po;
      E.n0.classList.toggle('lead', M.poss === 0);
      E.n1.classList.toggle('lead', M.poss === 1);
      E.tk.classList.toggle('last', M.tk === 6);
      E.tkt.textContent = ['', '1ST', '2ND', '3RD', '4TH', '5TH', '6TH'][M.tk] || '';
      E.tks.textContent = M.tk === 6 ? 'LAST' : 'TACKLE';
    }
    const p = M.p[M.ctl];
    if (p) {
      set(E.nm, 't', `${p.d.num} ${p.d.last.toUpperCase().slice(0, 11)}${M.captain(0) === p ? ' (C)' : ''}`);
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
    set(E.b1, 't', att ? (ui.solo ? 'CALL' : 'PASS') : 'SWAP');
    set(E.b2, 't', 'PASS');
    set(E.b3, 't', 'KICK');
    set($('#b3'), 'visibility', att ? 'visible' : 'hidden');
    const cat = M.cat && M.phase === 'live' ? (M.cat.done ? 'done' : M.cat.left <= M.cat.win ? 'now' : 'wait') : '';
    if (E.cat !== cat) {
      E.cat = cat;
      document.body.classList.toggle('cat', !!cat);
      E.b4.classList.toggle('now', cat === 'now');
    }
    set(
      E.b4,
      't',
      cat
        ? 'CATCH'
        : att
          ? step
            ? 'STEP'
            : 'FEND'
          : M.phase === 'live' && M.ball.c && M.p[M.ctl] && M.behind(M.p[M.ctl], M.ball.c, 3.4)
            ? 'ANKLE TAP'
            : 'TACKLE'
    );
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
            ? 'TAP: DIRECTION'
            : 'TAP: POWER';
      if (mode === 'u1') E.cn.style.bottom = 50 + cv.off * 10 + '%';
    }
    if (mode === 'u1') E.cp.style.height = Math.round(cv.pow * 100) + '%';
  };
  // the scene first, then the numbers
  const end = () => {
    if (!m || cur !== 'match') return;
    const M = m,
      s = M.score,
      men = (t) => M.p.filter((p) => p.t === t).map((p) => p.d),
      dirt = (l, t) =>
        l.map((d, i) => {
          const p = M.p[t * 9 + i];
          return p.mudL ? { ...d, look: { ...d.look, mud: p.mudL, ms: p.id + 1, wet: M.wet } } : d;
        }),
      k = s[0] > s[1] ? 'win' : s[0] < s[1] ? 'loss' : 'draw',
      nm = [cfg.home.name, cfg.away.name];
    const def = {
        type: k,
        title: k === 'win' ? `${nm[0].toUpperCase()} WIN!` : k === 'loss' ? 'DEFEAT' : 'ALL SQUARE',
        sub: `${nm[0]} ${s[0]}, ${nm[1]} ${s[1]}`
      },
      my = men(0),
      best = M.p.filter((p) => p.t === 0).sort((a, b) => FL.points(b) - FL.points(a))[0],
      more = (cfg.scene && cfg.scene(s)) || {},
      front = more.prize || more.type ? M.captain(0) : best; // the captain lifts the trophy; after any other game it is the best man
    try {
      FL.scene.play(
        {
          ...def,
          ...more,
          venue: M.venue,
          us: { kit: view.kits[0], men: dirt(my, 0) },
          them: { kit: view.kits[1], men: dirt(men(1), 1) },
          capI: cfg.lock !== undefined ? cfg.lock : front ? front.i : 0,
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
      const ov = (q) => Math.round(FL.avg(q.nine, (d) => d.ovr) * 10) / 10;
      // the last 60 results with both ratings, to check the level against real matches
      S.log = [...(S.log || []), { v: '1.7', l: m.level, h: parseInt(S.opt.half), o: [ov(cfg.home), ov(cfg.away)], s: [a, b] }].slice(-60);
      S.write();
    }
    const h = cfg.home,
      w = cfg.away,
      st = m.stat,
      best = m.best(),
      tt = st[0].time + st[1].time || 1;
    $('#eh').textContent = { w: 'YOU WIN!', l: 'YOU LOSE', d: 'DRAW' }[r];
    $('#en').innerHTML = `<span class="big">${h.name}</span><b class="big">${a}-${b}</b><span class="big">${w.name}</span>`;
    const tr = (n, x, y) => `<tr><td>${x}</td><td>${n}</td><td>${y}</td></tr>`,
      sc = m.p.filter((p) => p.s.tr).map((p) => `${esc(p.d.last)}${p.s.tr > 1 ? ' ' + p.s.tr : ''}`);
    $('#stats').innerHTML =
      `<div><b>Player of the match</b><div class="big" style="font-size:21px;margin:3px 0">${esc(best.d.name)}` +
      `</div><div style="font-size:16px">${best.s.tr} ${best.s.tr === 1 ? 'try' : 'tries'}, ${Math.round(best.s.m)} m, ${best.s.lb}` +
      ` breaks, ${best.s.tk} tackles</div><div style="margin-top:9px;font-size:16px"><b>Tries:</b> ${sc.length ? sc.slice(0, 9).join(', ') : 'none'}` +
      `</div></div><table><tbody>${tr('Possession', Math.round((st[0].time / tt) * 100) + '%', Math.round((st[1].time / tt) * 100) + '%')}${tr('Metres', Math.round(st[0].metres), Math.round(st[1].metres))}` +
      `${tr('Line breaks', st[0].breaks, st[1].breaks)}${tr('Tackles', st[0].tackles, st[1].tackles)}${tr('Errors', st[0].errors, st[1].errors)}` +
      `</tbody></table>`;
    $('#eq').style.display = quick ? '' : 'none';
    $('#ec').style.display = quick ? 'none' : '';
    if (!quick) {
      const M = m;
      if (cfg.head) $('#eh').textContent = cfg.head(M.score) || $('#eh').textContent;
      ui.result = { score: M.score.slice(), who: [M.report(0), M.report(1)] };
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
        if (S.ly === 2027) for (const k of ['home', 'away']) if (S[k] === 'png') cycle(k, 1);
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
      } else if (d.ro) {
        snd();
        role(d.ro);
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
      if (S.roles) delete S.roles[nk(S[side])];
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
    $('#rep').addEventListener('click', () => view && view.endRep());
    const leave = () => {
      FL.scene.stop();
      if (view) view.endRep();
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
        ui.attacking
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
        ui.attacking || (m && m.cat)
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
  return ui;
})();
