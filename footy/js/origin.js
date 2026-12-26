// State of Origin: pick a side and play the three games, each at its own ground. The series is kept in FL.save.
FL.originMode = (() => {
  const $ = (s) => document.querySelector(s),
    L = FL.league,
    ui = FL.ui,
    D = FL.save,
    esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const GAMES = FL.ORIGIN_GAMES,
    O = FL.ORIGIN,
    other = (s) => (s === 'Q' ? 'N' : 'Q'),
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  let pool = null,
    view = 'hub',
    pick = '';
  const S = () => D.oser,
    fresh = (st) => {
      D.oser = { st, g: [], nine: null, pts: {} };
      D.write();
    };
  // everyone who can be picked: the real players of all clubs with their state, plus the Chiefs' new men
  const men = (st) => {
    if (!pool) {
      pool = L.create(0, 2027).ps.filter((p) => p.gen === undefined);
      let id = 9000;
      for (const d of FL.PNG ? FL.teams[FL.teams.length - 1].squad : [])
        if (d.ex && !pool.some((p) => p.n === d.name))
          pool.push({
            i: id++,
            n: d.name,
            num: d.num,
            p: d.pos,
            g: 27,
            st: d.ex.slice(-1),
            a: FL.ATTR.map((k) => d.a[k]),
            k: d.look,
            f: 0,
            t: '',
            c: 18
          });
      for (const p of pool) p.f = 0;
    }
    return pool.filter((p) => p.st === st);
  };
  const best = (st) => L.nine(null, 0, men(st)),
    squad = (st) => {
      const n = best(st),
        l = men(st)
          .filter((p) => !n.includes(p))
          .sort((a, b) => L.ovr(b) - L.ovr(a));
      return [...n, ...l.slice(0, 9)];
    };
  const mine = () => {
    const s = S(),
      q = squad(s.st),
      n = (s.nine || []).map((x) => q.find((p) => p.n === x));
    return n.length === 9 && n.every(Boolean) && new Set(n).size === 9 ? n : best(s.st);
  };
  // captain and kicker of the side being played, kept by name like the nine
  const roles = (n) => {
    const s = S(),
      by = (x) => men(s.st).find((p) => p.n === x);
    return { ...FL.roles(n, by(s.c), by(s.k), L.ovr, (p) => p.a[5]), c: by(s.c), k: by(s.k) };
  };
  const NO = [1, 2, 3, 6, 7, 5, 8, 9, 13],
    cards = (n) => n.map((p, i) => ({ ...L.card(p, NO[i]), num: NO[i] })),
    bench = (st, n) =>
      squad(st)
        .filter((p) => !n.includes(p))
        .slice(0, 4)
        .map((p, i) => ({ ...L.card(p, 14 + i), num: 14 + i }));
  const wins = (s = S()) =>
      s.g.reduce(
        (a, g) => {
          a[g.q > g.n ? 'Q' : 'N']++;
          return a;
        },
        { Q: 0, N: 0 }
      ),
    over = () => S() && S().g.length === 3;
  const count = (who) => {
    const s = S();
    for (const r of who)
      for (const [ref, x] of Object.entries(r)) {
        const p = pool.find((q) => q.i === +ref);
        if (p) {
          const o = (s.pts[p.n] = s.pts[p.n] || { v: 0, tr: 0, m: 0, tk: 0 });
          o.v += L.pts(x);
          o.tr += x.tr;
          o.m += Math.round(x.m);
          o.tk += x.tk;
        }
      }
  };
  const record = (a, b, who) => {
    const s = S(),
      q = s.st === 'Q';
    s.g.push({ q: q ? a : b, n: q ? b : a });
    count(who);
    if (s.g.length === 3) {
      D.owon = D.owon || { Q: 0, N: 0 };
      const w = wins();
      D.owon[w.Q > w.N ? 'Q' : 'N']++;
    }
    D.write();
  };
  // the scene after a game: the shield comes out when the series is decided
  const scene = (won) => {
    const s = S(),
      w = wins(),
      a = w[s.st],
      b = w[other(s.st)],
      x = a + (won ? 1 : 0),
      y = b + (won ? 0 : 1),
      N = O[s.st].name;
    if (Math.max(a, b) > 1 || Math.max(x, y) < 2) return { sub: `Series: ${N} ${x}, ${O[other(s.st)].name} ${y}` };
    return won
      ? { type: 'champ', prize: 'shield', title: `${N.toUpperCase()} WIN ORIGIN!`, sub: `Series won ${x}-${y}` }
      : { type: 'runner', prize: 'shield', title: 'SERIES LOST', sub: `${O[other(s.st)].name} win Origin ${y}-${x}` };
  };
  const sides = () => {
    const s = S(),
      a = mine(),
      t = other(s.st),
      b = best(t),
      one = (st, n) => ({ id: 'origin' + st, name: O[st].name, kit: O[st].kit, nine: cards(n), bench: bench(st, n) });
    const me = one(s.st, a),
      R = roles(a),
      of = (p) => p && [...me.nine, ...me.bench].find((d) => d.ref === p.i);
    me.roles = { cap: of(R.c), kick: of(R.k) };
    return [me, one(t, b), a, b];
  };
  const play = () => {
    const s = S(),
      [v, h] = GAMES[s.g.length],
      [home, away] = sides();
    ui.start({
      home,
      away,
      venue: v,
      neutral: !h,
      at: h && h !== s.st ? 1 : 0,
      big: true,
      label: `State of Origin, game ${s.g.length + 1}`,
      scene: (r) => scene(r[0] > r[1]),
      onQuit: () => open(),
      onEnd: (r) => {
        record(r.score[0], r.score[1], r.who);
        open();
      }
    });
  };
  const sim = () => {
    const s = S(),
      [v, h] = GAMES[s.g.length],
      [home, away, a, b] = sides(),
      r = L.sim({ seed: Date.now() & 0x7fffffff, kk: roles(a).kick.i }, a, b, true);
    if (r.sc[0] === r.sc[1]) r.sc[Math.random() < 0.5 ? 0 : 1]++;
    const x = scene(r.sc[0] > r.sc[1]);
    record(r.sc[0], r.sc[1], [r.who]);
    draw();
    if (x.type)
      FL.scene.play(
        {
          ...x,
          venue: v,
          us: { kit: FL.kitRGB(home.kit), men: home.nine },
          them: { kit: FL.kitRGB(away.kit), men: away.nine },
          captain: home.nine[a.indexOf(roles(a).cap)],
          home: !h || h === s.st
        },
        () => draw()
      );
  };
  const btn = (a, t, c = 'bx', x = '') => `<button class="${c}" data-oa="${a}" ${x}>${t}</button>`;
  const draw = () => {
    const s = S(),
      box = $('#ob'),
      rate = (n) => Math.round(L.rating(n));
    $('#ot').textContent = 'STATE OF ORIGIN';
    $('#os').innerHTML = '';
    if (!s) {
      const w = D.owon || { Q: 0, N: 0 };
      box.innerHTML =
        `<div class="osides">${['Q', 'N'].map((k) => `<button class="opick bx" data-oa="side" data-v="${k}" style="background:${O[k].kit.j};color:${k === 'Q' ? '#fff' : '#111'}` + `"><div class="shirt">${ui.jersey(O[k].kit)}</div><b>${O[k].name.toUpperCase()}</b><span>${O[k].city}. Rating ${rate(best(k))}` + `. Series won: ${w[k]}</span></button>`).join('')}` +
        `</div><p class="ohint">Pick your side. Three games, best of three takes the shield.</p>`;
      return;
    }
    if (view === 'men') {
      const q = squad(s.st),
        n = mine(),
        R = roles(n),
        s1 = n.find((p) => p.n === pick),
        row = (p, slot) =>
          `<button class="pl bx${pick === p.n ? ' on' : ''}" data-oa="man" data-v="${esc(p.n)}"><b>${slot ? NO[n.indexOf(p)] : ''}</b><span>${esc(p.n)}` +
          `</span><u>${ui.marks(p, R, R.c, R.k)}</u><em${slot && slot !== p.p ? ' class="oop"' : ''}>${slot || p.p}</em><b>${slot ? L.fit(p, slot) : L.ovr(p)}</b></button>`;
      $('#ot').textContent = `${O[s.st].name.toUpperCase()} LINE-UP`;
      $('#os').textContent = `Rating ${rate(n)}`;
      box.innerHTML =
        `<p class="otip">${s1 ? `<b>${esc(L.last(s1))}</b>: swap him, or make him ${ui.roleBtns('data-oa="role" data-v', s1 === R.cap, s1 === R.kick)}` : 'Tap a starter to swap him or to pick captain and kicker.'}</p><div class="ocols"><div>${n
          .slice(0, 5)
          .map((p, i) => row(p, FL.SLOTS[i]))
          .join('')}` +
        `</div><div>${n
          .slice(5)
          .map((p, i) => row(p, FL.SLOTS[i + 5]))
          .join('')}<div class="oacts">${btn('auto', 'Best line-up')}${btn('hub', 'Done', 'cta')}` +
        `</div></div><div>${q
          .filter((p) => !n.includes(p))
          .map((p) => row(p))
          .join('')}</div></div>`;
      return;
    }
    const w = wins(),
      done = over(),
      t = other(s.st),
      won = w[s.st] > w[t];
    $('#os').innerHTML = `${O[s.st].name} <b>${w[s.st]}</b> - <b>${w[t]}</b> ${O[t].name}`;
    let foot;
    if (done) {
      const [n, x] = Object.entries(s.pts).sort((a, b) => b[1].v - a[1].v)[0] || ['', null];
      foot =
        `<p><b class="osay">${won ? 'You win the shield!' : `${O[t].name} win the series`}</b><br>${x ? `Player of the series: ${esc(n)}, ${x.tr} ${x.tr === 1 ? 'try' : 'tries'}, ${x.m} m, ${x.tk} tackles` : ''}` +
        `</p><div>${btn('new', 'NEW SERIES', 'cta')}</div>`;
    } else
      foot =
        `<p>Rating: ${O[s.st].name} ${rate(mine())}, ${O[t].name} ${rate(best(t))}${Math.max(w.Q, w.N) > 1 ? '<br>The series is decided, but the last game is still on.' : ''}` +
        `</p><div>${btn('men', 'Line-up')}${btn('sim', 'Simulate')}${btn('play', `PLAY GAME ${s.g.length + 1}`, 'cta')}</div>`;
    box.innerHTML =
      `<div class="ogames">${GAMES.map(([v, h], i) => {
        const V = FL.venue(v),
          g = s.g[i],
          a = g && (s.st === 'Q' ? [g.q, g.n] : [g.n, g.q]);
        return (
          `<div class="og${i === s.g.length ? ' now' : ''}${g ? ' past' : ''}"><canvas width="376" height="174" data-ven="${v}` +
          `"></canvas><div><small>GAME ${i + 1}</small><b>${V.name}</b><span>${V.city}${h ? `, ${O[h].name} at home` : ', neutral ground'}` +
          `</span></div>${g ? `<em class="${a[0] > a[1] ? 'w' : 'l'}">${a[0] > a[1] ? 'WON' : 'LOST'} ${a[0]}-${a[1]}</em>` : ''}</div>`
        );
      }).join('')}` + `</div><div class="ofoot">${foot}</div>`;
    box.querySelectorAll('canvas').forEach((c, i) => {
      const h = GAMES[i][1],
        k = [O.Q.kit, O.N.kit].map(FL.kitRGB);
      c.getContext('2d').drawImage(FL.postcard(376, 174, FL.venue(c.dataset.ven), h === 'N' ? [k[1], k[0]] : k), 0, 0);
    });
  };
  const open = () => {
    view = 'hub';
    pick = '';
    men('Q');
    ui.show('origin');
    draw();
  };
  const act = (a, v, b) => {
    const s = S();
    switch (a) {
      case 'side':
        fresh(v);
        return draw();
      case 'play':
        return play();
      case 'sim':
        return sim();
      case 'men':
        view = 'men';
        return draw();
      case 'hub':
        view = 'hub';
        pick = '';
        return draw();
      case 'new':
        D.oser = null;
        D.write();
        return draw();
      case 'role':
        s[v] = pick;
        D.write();
        return draw();
      case 'auto':
        s.nine = null;
        D.write();
        pick = '';
        return draw();
      case 'man': {
        const n = mine().map((p) => p.n),
          i = n.indexOf(pick),
          j = n.indexOf(v);
        if (!pick || pick === v) pick = pick === v ? '' : v;
        else if (i < 0 && j < 0) pick = v;
        else {
          if (i >= 0 && j >= 0) [n[i], n[j]] = [n[j], n[i]];
          else if (i >= 0) n[i] = v;
          else n[j] = pick;
          s.nine = n;
          pick = '';
          D.write();
        }
        return draw();
      }
      case 'back':
        if (S() && view === 'men') {
          view = 'hub';
          pick = '';
          return draw();
        }
        return ui.show('menu');
    }
  };
  $('#origin').addEventListener('click', (e) => {
    const b = e.target.closest('[data-oa]');
    if (!b) return;
    e.stopPropagation();
    snd();
    act(b.dataset.oa, b.dataset.v, b);
  });
  return {
    open,
    act,
    get S() {
      return S();
    }
  };
})();
