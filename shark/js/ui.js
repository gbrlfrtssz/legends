// Screens, controls, scoreboard and the game loop.
(() => {
  const $ = (s) => document.querySelector(s),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DEF = {
    opt: {
      camera: 'Side',
      to: '7',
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
      slowmo: 'On'
    },
    home: { id: 'br', duo: [0, 1] },
    away: { id: 'ar', duo: [0, 2] },
    beach: 'rio',
    rec: { w: 0, l: 0 },
    help: false
  };
  const S = FL.settings.load(DEF);
  const write = () => FL.settings.save(S),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    },
    flag = (id) => `<span class="fl" style="background-position:${(SL.NAT[id].flag / 9) * 100}% 0"></span>`;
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
    slow = 0,
    who = 'home',
    dk = null,
    bk = null;
  const ui = (SL.ui = { S, flag, esc, write, snd });
  const fit = () => {
    const vw = innerWidth,
      vh = innerHeight;
    rot = matchMedia('(pointer:coarse)').matches && vh > vw;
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
    if (view) view.size(W / 1.5);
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
  ui.side = (id, duo, sq) => {
    const t = SL.NAT[id],
      s = sq || t.squad;
    return { id, name: t.name, code: t.code, kit: t.kit, two: (duo || SL.best(s)).map((i) => s[i]) };
  };
  // ---- choose a pair. o = {title, get, set, ids (null = the nation is fixed), next, label, back, random}
  ui.duo = (o) => {
    dk = o;
    drawDuo();
    show('duo');
  };
  const drawDuo = () => {
    const { id, duo } = dk.get(),
      t = SL.NAT[id],
      sq = dk.squad || t.squad;
    $('#dt').textContent = dk.title;
    $('#dn').innerHTML = flag(id) + `<b class="big">${t.name.toUpperCase()}</b>`;
    $('#dgo').textContent = dk.label;
    $('#drnd').style.display = dk.random ? '' : 'none';
    $('#dnat').innerHTML = dk.fixed
      ? ''
      : SL.IDS.map(
          (x) => `<button class="bx${x === id ? ' on' : ''}" data-dn="${x}" aria-label="${SL.NAT[x].name}">${flag(x)}</button>`
        ).join('');
    $('#dnat').style.display = dk.fixed ? 'none' : '';
    $('#dsq').classList.toggle('tall', !!dk.fixed);
    $('#dsq').innerHTML = sq
      .map(
        (p, i) =>
          `<button class="pc${duo.includes(i) ? ' on' : ''}" data-dp="${i}" aria-pressed="${duo.includes(i)}` +
          `"><canvas width="70" height="92"></canvas><em>${p.ovr}</em><small>${(p.cm / 100).toFixed(2)} m</small><span><i>${p.num}</i>${esc(p.name)}` +
          `</span></button>`
      )
      .join('');
    document
      .querySelectorAll('#dsq canvas')
      .forEach((c, i) => SL.portrait(c, t.kit, { ...sq[i].look, num: sq[i].num }, duo.includes(i) ? 'arms' : 'idle'));
    const a = duo.map((i) => sq[i]),
      v = (k) => Math.round((a[0].a[k] + a[1].a[k]) / 2);
    $('#dinf').innerHTML =
      `<b>${a.map((p) => esc(p.name)).join(' + ')}</b><br>Shark ${v('shk')} &nbsp;Header ${v('hed')} &nbsp;Control ${v('rec')}` +
      ` &nbsp;Pass ${v('set')} &nbsp;Speed ${v('spd')}`;
  };
  const quickDuo = () => {
    who = 'home';
    ui.duo({
      title: 'PICK YOUR DUO',
      get: () => S.home,
      set: (v) => {
        S.home = v;
        write();
      },
      label: 'PICK RIVAL',
      next: () => {
        if (S.away.id === S.home.id) S.away = { id: S.home.id === 'ar' ? 'br' : 'ar', duo: [0, S.home.id === 'ar' ? 1 : 2] };
        rival();
      },
      back: () => show('menu')
    });
  };
  const rival = () => {
    who = 'away';
    ui.duo({
      title: 'PICK YOUR RIVAL',
      get: () => S.away,
      set: (v) => {
        S.away = v;
        write();
      },
      random: true,
      label: 'PICK BEACH',
      next: beaches,
      back: quickDuo
    });
  };
  const beaches = () => {
    bk = rival;
    $('#bgrid').innerHTML = Object.entries(SL.BEACH)
      .map(
        ([k, [n, d]]) =>
          `<button class="bcard${S.beach === k ? ' on' : ''}" data-b="${k}"><canvas data-bp="${k}"></canvas><span><b class="big">${n.toUpperCase()}` +
          `</b>${d}</span></button>`
      )
      .join('');
    document.querySelectorAll('[data-bp]').forEach((c) => SL.beachPic(c, c.dataset.bp));
    show('beach');
  };
  const seg = (ui.seg = (k, v, c, names) =>
    v.map((x, i) => `<button class="${c === x ? 'on' : ''}" data-${k}="${x}">${names ? names[i] : x}</button>`).join(''));
  // ---- options. The same screen opens over a paused match; there 'points' and 'best of' change the match being played
  const ROWS = {
    Match: [
      ['Points per set', 'to', ['7', '11', '15', '18']],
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
      ['Game speed', 'speed', ['Slow', 'Normal', 'Fast']]
    ],
    Visual: [
      ['Screen shake', 'shake', ['Off', 'Low', 'Full']],
      ['Camera flashes', 'flash', ['Off', 'On']],
      ['Wind, sea and menu', 'anim', ['Off', 'On']],
      ['Slow motion', 'slowmo', ['Off', 'On']]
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
  let ing = false;
  const now = (k) => (ing && k === 'to' ? String(m.toPts) : ing && k === 'best' ? String(m.best) : S.opt[k]),
    fits = (k, x) =>
      !ing ||
      x === now(k) ||
      (k === 'to' ? !m.setEnd && Math.max(...m.pts) < +x : k === 'best' ? !m.fin && Math.max(...m.sets) <= x / 2 : true);
  const settings = (on) => {
    ing = on;
    $('#opts').classList.toggle('ing', on);
    $('#opts').classList.toggle('on', on);
    $('#opts .ttl').textContent = on ? 'SETTINGS' : 'OPTIONS';
    if (on) opts();
    else if (view && m) view.draw(0);
  };
  const live = (k, v) => {
    if (k === 'to') m.toPts = +v;
    if (k === 'best') m.best = +v;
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
      (tab === 'Match'
        ? `<div class="cams">${[
            ['Side', 'Like on TV'],
            ['Behind', 'Aim down the court']
          ]
            .map(
              ([n, d]) =>
                `<button class="cam${o.camera === n ? ' on' : ''}" data-o="camera" data-v="${n}"><canvas data-c="${n}"></canvas><span><b>${n}` +
                ` camera</b>${d}</span></button>`
            )
            .join('')}` + `</div>`
        : '') +
      ROWS[tab]
        .filter((r) => !ing || r[1] !== 'level')
        .map(
          ([l, k, v]) =>
            `<div class="row"><span>${l}</span><span class="seg">${v.map((x) => `<button class="${now(k) === x ? 'on' : ''}"${fits(k, x) ? '' : ' disabled'} data-o="${k}" data-v="${x}">${x}</button>`).join('')}` +
            `</span></div>`
        )
        .join('') +
      (tab === 'Saves'
        ? `<p style="margin:0;font-size:19px;line-height:1.35">Settings and your record stay in this browser. Your Beach Cup and career save ` +
          `by themselves after every match${{ on: ', here and in your own Claude storage', off: '. Only in this browser right now', error: '. The last copy to Claude storage failed, so it is only in this browser' }[FL.store.st.cloud] || ''}` +
          `.</p><p style="margin:0;font-size:19px">Your record: ${S.rec.w} won, ${S.rec.l}` +
          ` lost</p><button class="bx" data-wipe="1" style="height:48px;width:200px;font-size:19px">Reset record</button>`
        : '');
    if (tab === 'Match') {
      const T = [ui.side(S.home.id, S.home.duo), ui.side(S.away.id, S.away.duo)];
      T[1] = { ...T[1], kit: kits(T[0].kit, T[1].kit)[1] };
      document.querySelectorAll('[data-c]').forEach((c) => SL.camPic(c, c.dataset.c, T, S.beach));
    }
  };
  // ---- match. cfg: {home, away, beach, toPts, best, lock, from, head(win), scene(win), onEnd(result), onQuit}
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])),
    lum = (h) => {
      const [r, g, b] = rgb(h);
      return r * 0.3 + g * 0.59 + b * 0.11;
    };
  const kits = (a, b) => {
    if (dist(a.j, b.j) > 105) return [a, b];
    const alt = ['#F6F6F2', '#23233A', '#18AFCB'].sort((x, y) => dist(y, a.j) - dist(x, a.j))[0];
    return [a, { j: alt, t: b.j, s: dist(alt, b.s) < 60 ? b.j : b.s }];
  };
  const start = (ui.start = (o) => {
    FL.sound.hush(false);
    unscene();
    cfg = o;
    const K = kits(o.home.kit, o.away.kit);
    show('match');
    if (!view) view = ui.view = new SL.View($('#cv'));
    fit();
    m = ui.m = new SL.Match({
      teams: [o.home, o.away],
      toPts: o.toPts || +S.opt.to,
      best: o.best || +S.opt.best,
      level: S.opt.level,
      lock: o.lock,
      from: o.from,
      auto: S.opt.auto !== 'Off',
      seed: Date.now() >>> 0
    });
    m.homeT = o.homeT || 0;
    view.start(m, K, S.opt, o.beach || S.beach);
    paused = false;
    slow = slo = 0;
    clear();
    bans = msgT = 0;
    for (const q of ['#ban', '#sub', '#msg', '#pause']) $(q).classList.remove('on');
    [0, 1].forEach((t) => {
      const e = $('#n' + t);
      e.style.background = K[t].j;
      e.style.color = lum(K[t].j) > 120 ? '#14121C' : '#fff';
      e.querySelector('span').textContent = [o.home, o.away][t].code;
    });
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
      FL.sound.hush(paused);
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
  const banner = (t, s, d = 1.7) => {
    const b = $('#ban');
    b.classList.remove('on');
    void b.offsetWidth;
    b.textContent = t;
    b.style.fontSize = (t.length > 14 ? 30 : t.length > 11 ? 38 : t.length > 8 ? 46 : 54) + 'px';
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
  const near = (t) => m.pts[t] >= m.target() - 1 && m.pts[t] > m.pts[1 - t],
    calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  // a set or a match about to be decided gets a slower, closer look
  const drama = (t) => {
    if (S.opt.slowmo !== 'Off' && !calm()) slo = t;
  };
  const event = (e) => {
    const N = [cfg.home.name, cfg.away.name].map((x) => x.toUpperCase());
    switch (e.e) {
      case 'point':
        if (e.end) drama(1.5);
        if (e.end)
          banner(
            m.fin ? 'GAME OVER' : `SET ${m.done.length}`,
            `${N[e.w]} ${m.done[m.done.length - 1][e.w]}-${m.done[m.done.length - 1][1 - e.w]}`,
            2.9
          );
        else if (e.who) banner(view.why(e), `${e.who.d.num} ${e.who.d.name.toUpperCase()}`, 1.5);
        else msg(`${e.why}  ${N[e.w]}`, 0, 1.6);
        break;
      case 'time':
        msg(e.v, e.ok, 0.7);
        break;
      case 'fire':
        msg(e.t ? `${N[1]} HAVE GINGA` : 'GINGA! BIKE READY', !e.t, 1.5);
        break;
      case 'spike':
        if (e.perf || e.kind === 'bike') slow = 0.09;
        if (near(e.p.t)) drama(0.5);
        break;
      case 'ready': {
        const g = m.target(),
          p = m.pts;
        for (const t of [0, 1])
          if (p[t] >= g - 1 && p[t] > p[1 - t]) msg((m.sets[t] + 1 > m.best / 2 ? 'MATCH POINT ' : 'SET POINT ') + N[t], 0, 1.3);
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
        b1: '#b1',
        b2: '#b2',
        b3: '#b3',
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
    const tc = Math.max(...m.touch);
    document.querySelectorAll('#tk i').forEach((i, k) => i.classList.toggle('on', k < tc && m.phase === 'rally'));
    document.body.classList.toggle('low', view.cam !== 'Side' && m.phase === 'serve' && m.serving === 0);
    const h = m.hint(),
      p = m.p[m.ctl],
      f = m.fire[0] > 0,
      L = m.left(),
      pt = m.phase === 'point';
    if (p) {
      set(E.nm, 't', `${p.d.num} ${p.d.name.toUpperCase().slice(0, 13)}`);
      set(E.st, 'width', Math.round(p.stam) + '%');
    }
    set(E.fi, 'width', Math.round(f ? m.fire[0] * 33.4 : m.heat[0]) + '%');
    set(E.fr, 't', f ? 'GINGA!' : 'GINGA');
    set(E.bt, 't', { serve: 'SERVE', rec: 'TRAP', set: 'SET', att: f ? 'BIKE' : 'SHARK' }[h] || (pt ? 'NEXT' : 'SHARK'));
    set(E.bs, 't', h === 'rec' ? 'HOLD: DIVE' : h === 'serve' ? 'HOLD' : '');
    E.b4.classList.toggle('no', !h && !pt);
    E.b4.classList.toggle('chg', h === 'serve');
    set(E.bi, 'height', h === 'serve' && m.charge !== undefined ? Math.min(100, m.charge * 92) + '%' : '0%');
    E.b4.classList.toggle('go', !!h && h !== 'serve' && L < 0.1);
    set(E.b1, 't', h === 'rec' ? 'TRAP' : 'SET');
    E.b1.classList.toggle('no', h !== 'rec' && h !== 'set');
    for (const b of [E.b2, E.b3]) b.classList.toggle('no', h !== 'att' && h !== 'set');
  };
  // the closing scene, then the result. A tap goes on after half a second
  let sceneT = 0,
    slo = 0;
  const finale = () => {
    if (!m || view.scene) return;
    const win = m.sets[0] > m.sets[1],
      o = (cfg.scene && cfg.scene(win)) || { kind: win ? 'win' : 'loss', title: win ? 'YOU WIN!' : 'YOU LOSE' };
    clear();
    document.body.classList.add('scene');
    document.body.classList.toggle('lost', !/win|champ|bronze/.test(o.kind));
    banner(o.title, o.sub || `${m.sets.join('-')} v ${cfg.away.name.toUpperCase()}`, 99);
    view.play(o.kind);
    sceneT = { champ: 9, silver: 7, bronze: 6, win: 5 }[o.kind] || 4.5;
  };
  const unscene = () => {
    document.body.classList.remove('scene', 'lost');
    if (view) view.scene = null;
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
      tr = (n, x, y) => `<tr><td>${x}</td><td>${n}</td><td>${y}</td></tr>`;
    if (quick) {
      S.rec[win ? 'w' : 'l']++;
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
        .map((p) => `${esc(p.name)} ${p.pts}`)
        .join(', ')
    );
    $('#stats').innerHTML =
      `<div><b>Player of the match</b><div class="big" style="font-size:21px;margin:2px 0">${esc(best.name)}` +
      `</div><div style="font-size:16px">${[
        ['pts', 'point'],
        ['shark', 'shark'],
        ['head', 'header'],
        ['drop', 'drop'],
        ['ace', 'ace'],
        ['dig', 'save']
      ]
        .map(([k, n]) => `${best[k]} ${n}${best[k] === 1 ? '' : 's'}`)
        .join(', ')}` +
      `</div><div style="margin-top:6px;font-size:15px;line-height:1.3"><b>Sets:</b> ${m.done.map((d) => d.join('-')).join(', ')}` +
      `<br><b>Points:</b> ${top.join(' / ')}</div></div><table><tbody>${tr('Shark attacks', T[0].shark, T[1].shark)}${tr('Headers', T[0].head, T[1].head)}` +
      `${tr('Drop shots', T[0].drop, T[1].drop)}${tr('Aces', T[0].ace, T[1].ace)}${tr('Saves', T[0].dig, T[1].dig)}${tr('Rival errors', T[0].err, T[1].err)}` +
      `</tbody></table>`;
    $('#eq').style.display = quick ? '' : 'none';
    $('#ec').style.display = quick ? 'none' : '';
    ui.result = { s: [...m.sets], d: m.done.map((d) => [...d]), rep: [m.report(0), m.report(1)], mvp: best };
    view.m = null;
    m = ui.m = null;
    show('end');
  };
  const quickGo = () => start({ home: ui.side(S.home.id, S.home.duo), away: ui.side(S.away.id, S.away.duo), beach: S.beach });
  // ---- input
  const st = { mx: 0, my: 0 },
    ed = {},
    keys = {};
  let hold = false,
    press = null;
  const HOLD = 0.2,
    clear = (ui.clear = () => {
      st.mx = st.my = 0;
      hold = false;
      press = null;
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
    press = m && { n: m.n, t: 0 };
  };
  ui.stick = st;
  // a tap acts at once; held, the same button dives for a far ball
  const held = (dt) => {
    if (!hold || !press || press.n !== m.n) return;
    press.t += dt;
    if (press.t >= HOLD && m.hint() === 'rec') ed.dive = 1;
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
    return { ...(view.cam === 'Side' ? { mx: x, my: y } : { mx: -y, my: x }), hold, ...ed };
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
    if (e.code === 'KeyJ') ed.drop = 1;
    if (e.code === 'KeyK') ed.head = 1;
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
  ui.tick = (dt) => {
    if (!m || cur !== 'match' || paused) return;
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
    const rs = slo > 0;
    if (rs) slo -= dt;
    view.zoom = rs ? 1.34 : 1;
    if (rs) dt *= 0.3;
    const ST = rs ? STEP * 0.3 : STEP;
    acc += dt * ({ Slow: 0.8, Fast: 1.2 }[S.opt.speed] || 1);
    let n = 0;
    while (acc >= ST && n++ < 5) {
      acc -= ST;
      held(ST);
      const i = read();
      for (const k in ed) delete ed[k];
      m.step(ST, i);
      for (const e of m.events) {
        view.react(e);
        event(e);
      }
      m.events.length = 0;
    }
    if (view.scene) return;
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
    if (document.fonts)
      document.fonts
        .load('700 10px Silkscreen')
        .then(() => {
          if (view) view.bg = null;
        })
        .catch(() => {});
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
        if (d.go === 'quick') quickDuo();
        else show(d.go);
      } else if (d.mode) {
        snd();
        SL.modes.open(d.mode);
      } else if (d.dn) {
        snd();
        dk.set({ id: d.dn, duo: SL.best(SL.NAT[d.dn].squad).sort() });
        drawDuo();
      } else if (d.dp !== undefined) {
        snd();
        const v = dk.get(),
          i = +d.dp;
        if (!v.duo.includes(i)) {
          const du = dk.keep !== undefined ? [dk.keep, i] : [v.duo[1], i];
          dk.set({ ...v, duo: du });
          drawDuo();
        }
      } else if (d.b) {
        snd();
        S.beach = d.b;
        write();
        quickGo();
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
        write();
        opts();
        toast('Record reset');
      } else if (b.closest('#comp')) {
        snd();
        SL.modes.tap(d, b);
      }
    });
    const on = (q, f) => $(q).addEventListener('click', f);
    on('#dgo', () => {
      snd();
      dk.next();
    });
    on('#dback', () => {
      snd();
      dk.back();
    });
    on('#bback', () => {
      snd();
      bk();
    });
    on('#drnd', () => {
      snd();
      const l = SL.IDS.filter((x) => x !== S.home.id),
        id = l[(Math.random() * l.length) | 0],
        a = (Math.random() * 5) | 0,
        b = (a + 1 + ((Math.random() * 4) | 0)) % 5;
      dk.set({ id, duo: [a, b] });
      drawDuo();
    });
    on('#again', () => {
      snd();
      quickGo();
    });
    on('#econt', () => {
      snd();
      cfg.onEnd(ui.result);
    });
    on('#skip', () => {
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
    pad('#b1', () => {
      ed.set = 1;
    });
    pad('#b2', () => {
      ed.head = 1;
    });
    pad('#b3', () => {
      ed.drop = 1;
    });
    pad(
      '#b4',
      () => ui.hold(true),
      () => {
        hold = false;
      }
    );
  };
})();
