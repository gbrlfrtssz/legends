// State of Origin: pick a state and play a short carnival. It is kept in FL.save.
FL.originMode = (() => {
  const $ = (s) => document.querySelector(s),
    L = FL.league,
    ui = FL.ui,
    D = FL.save,
    esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // the three real fixtures as one carnival: every state meets the other two, and the top two play for the shield
  const O = FL.ORIGIN,
    ST = ['V', 'W', 'S'],
    HOME = { V: 'mcg', W: 'optus', S: 'adel' },
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    };
  let pool = null,
    view = 'hub',
    pick = '';
  const S = () => D.oser,
    fresh = (st) => {
      const [a, b] = ST.filter((x) => x !== st);
      D.oser = {
        v: 1,
        st,
        g: [],
        ops: [a, b],
        tab: { V: [0, 0, 0], W: [0, 0, 0], S: [0, 0, 0] },
        nine: null,
        pts: {},
        fin: null,
        champ: ''
      };
      D.write();
    };
  const men = (st) => {
    if (!pool) {
      pool = L.create(0, 2027).ps.filter((p) => p.gen === undefined);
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
    },
    nine = (st) => (st === S().st ? mine() : best(st));
  const cards = (n) => n.map((p) => L.card(p)),
    bench = (st, n) =>
      squad(st)
        .filter((p) => !n.includes(p))
        .slice(0, 5)
        .map((p) => L.card(p)),
    one = (st) => {
      const n = nine(st);
      return { id: 'origin' + st, name: O[st].name, kit: O[st].kit, nine: cards(n), bench: bench(st, n) };
    };
  const count = (who) => {
    const s = S();
    for (const r of who)
      for (const [ref, x] of Object.entries(r)) {
        const p = pool.find((q) => q.i === +ref);
        if (p) {
          const o = (s.pts[p.n] = s.pts[p.n] || { v: 0, gl: 0, di: 0, mk: 0 });
          o.v += FL.points(x);
          o.gl += x.gl;
          o.di += x.di;
          o.mk += x.mk;
        }
      }
  };
  const order = () =>
    ST.slice().sort((a, b) => {
      const t = S().tab,
        p = (x) => (t[x][2] ? t[x][1] / t[x][2] : 1);
      return t[b][0] - t[a][0] || p(b) - p(a);
    });
  const add = (a, b, x, y) => {
      const t = S().tab;
      t[a][1] += x;
      t[a][2] += y;
      t[b][1] += y;
      t[b][2] += x;
      t[x > y ? a : b][0]++;
    },
    quick = (a, b) => {
      const r = L.sim({ seed: Math.floor(Math.random() * 0x7fffffff) }, nine(a), nine(b), true);
      if (r.sc[0] === r.sc[1]) {
        r.gb[0][1]++;
        r.sc[0]++;
      }
      count([r.who]);
      return r;
    };
  // the three rounds from the user's side: [opponent, ground, home state]
  const fixture = () => {
    const s = S(),
      f = s.fin;
    return [
      [s.ops[0], HOME[s.st], s.st],
      [s.ops[1], HOME[s.ops[1]], s.ops[1]],
      f ? [f.includes(s.st) ? f.find((x) => x !== s.st) : '', 'mcg', f.includes('V') ? 'V' : ''] : null
    ];
  };
  const record = (x, y, who) => {
    const s = S(),
      k = s.g.length,
      [op] = fixture()[k];
    count(who);
    s.g.push({ op, x, y });
    if (k < 2) add(s.st, op, x, y);
    if (k === 0) {
      const r = quick(s.ops[0], s.ops[1]);
      add(s.ops[0], s.ops[1], ...r.sc);
      s.other = r.sc;
    }
    if (k === 1) {
      s.fin = order().slice(0, 2);
      if (!s.fin.includes(s.st)) {
        const r = quick(...s.fin);
        s.champ = s.fin[r.sc[0] > r.sc[1] ? 0 : 1];
        s.fsc = r.sc;
      }
    }
    if (k === 2) s.champ = x > y ? s.st : op;
    if (s.champ) {
      D.owon = D.owon || {};
      D.owon[s.champ] = (D.owon[s.champ] || 0) + 1;
    }
    D.write();
  };
  const scene = (won) => {
    const s = S();
    if (s.g.length < 2) return { sub: `Origin round ${s.g.length + 1} of 2 before the final` };
    return won
      ? { type: 'champ', prize: 'shield', title: `${O[s.st].name.toUpperCase()} WIN!`, sub: 'State of Origin champions' }
      : { type: 'runner', prize: 'shield', title: 'SO CLOSE', sub: `${O[fixture()[2][0]].name} take the shield` };
  };
  const play = () => {
    const s = S(),
      k = s.g.length,
      [op, v, h] = fixture()[k];
    ui.start({
      home: one(s.st),
      away: one(op),
      venue: v,
      neutral: !h,
      at: h && h !== s.st ? 1 : 0,
      big: true,
      label: k === 2 ? 'State of Origin final' : `State of Origin, round ${k + 1}`,
      scene: (r) => (k === 1 ? null : scene(r[0] > r[1])),
      onQuit: () => open(),
      onEnd: (r) => {
        record(r.score[0], r.score[1], r.who);
        open();
      }
    });
  };
  const sim = () => {
    const s = S(),
      k = s.g.length,
      [op, v, h] = fixture()[k],
      A = one(s.st),
      B = one(op),
      r = quick(s.st, op),
      x = scene(r.sc[0] > r.sc[1]);
    const w = r.who;
    record(r.sc[0], r.sc[1], []);
    draw();
    if (k === 2)
      FL.scene.play(
        {
          ...x,
          venue: v,
          us: { kit: FL.kitRGB(A.kit), men: A.nine },
          them: { kit: FL.kitRGB(B.kit), men: B.nine },
          captain: A.nine[4],
          home: h === s.st
        },
        () => draw()
      );
  };
  const btn = (a, t, c = 'bx', x = '') => `<button class="${c}" data-oa="${a}" ${x}>${t}</button>`;
  const draw = () => {
    if (D.oser && D.oser.v !== 1) D.oser = null;
    const s = S(),
      box = $('#ob'),
      rate = (n) => Math.round(L.rating(n));
    $('#ot').textContent = 'STATE OF ORIGIN';
    $('#os').innerHTML = '';
    if (!s) {
      const w = D.owon || {};
      box.innerHTML =
        `<div class="osides three">${ST.map((k) => `<button class="opick bx" data-oa="side" data-v="${k}" style="background:${{ V: '#C9CDD6', W: '#3B3B44', S: '#0B2B55' }[k]};color:${k === 'V' ? '#111' : '#fff'}` + `"><div class="shirt">${ui.jersey(O[k].kit)}</div><b>${O[k].name.toUpperCase()}</b><span>Rating ${rate(best(k))}. Shields: ${w[k] || 0}` + `</span></button>`).join('')}` +
        `</div><p class="ohint">Pick your state. Two rounds, then the top two play for the shield.</p>`;
      return;
    }
    if (view === 'men') {
      const q = squad(s.st),
        n = mine(),
        row = (p, slot) =>
          `<button class="pl bx${pick === p.n ? ' on' : ''}" data-oa="man" data-v="${esc(p.n)}"><b>${p.num}</b><span>${esc(p.n)}</span><em>${slot || p.p}` +
          `</em><b>${slot ? L.fit(p, slot) : L.ovr(p)}</b></button>`;
      $('#ot').textContent = `${O[s.st].name.toUpperCase()} LINE-UP`;
      $('#ot').style.fontSize = '24px';
      $('#os').textContent = `Rating ${rate(n)}`;
      box.innerHTML =
        `<p class="otip">Tap a starter, then somebody on the bench to swap.</p><div class="ocols"><div>${n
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
    $('#ot').style.fontSize = '';
    $('#os').innerHTML = order()
      .map((k) => `${O[k].short} <b>${s.tab[k][0]}</b>`)
      .join(' &nbsp; ');
    const fx = fixture(),
      done = !!s.champ,
      k = s.g.length;
    let foot;
    if (done) {
      const [n, x] = Object.entries(s.pts).sort((a, b) => b[1].v - a[1].v)[0] || ['', null];
      foot =
        `<p><b class="osay">${s.champ === s.st ? 'You win the shield!' : `${O[s.champ].name} win the shield`}</b><br>${x ? `Best player: ${esc(n)}, ${x.di} disposals, ${x.gl} goals, ${x.mk} marks` : ''}` +
        `</p><div>${btn('new', 'NEW CARNIVAL', 'cta')}</div>`;
    } else
      foot =
        `<p>Rating: ${O[s.st].name} ${rate(mine())}, ${O[fx[k][0]].name} ${rate(best(fx[k][0]))}${s.other ? `<br>${O[s.ops[0]].name} ${s.other[0]}, ${O[s.ops[1]].name} ${s.other[1]}` : ''}` +
        `</p><div>${btn('men', 'Line-up')}${btn('sim', 'Simulate')}${btn('play', k === 2 ? 'PLAY FINAL' : `PLAY ROUND ${k + 1}`, 'cta')}` +
        `</div>`;
    box.innerHTML =
      `<div class="ogames">${[0, 1, 2]
        .map((i) => {
          const f = fx[i],
            V = FL.venue(f ? f[1] : 'mcg'),
            g = s.g[i],
            out = i === 2 && s.fin && !s.fin.includes(s.st);
          return (
            `<div class="og${i === k && !done ? ' now' : ''}${g || out ? ' past' : ''}"><canvas width="376" height="174" data-ven="${V.id}` +
            `"></canvas><div><small>${i === 2 ? 'FINAL' : `ROUND ${i + 1}`}</small><b>${out ? `${O[s.fin[0]].short} ${s.fsc[0]}-${s.fsc[1]} ${O[s.fin[1]].short}` : f && f[0] ? `v ${O[f[0]].name}` : 'Top two teams'}` +
            `</b><span>${V.name}, ${V.city}</span></div>${g ? `<em class="${g.x > g.y ? 'w' : 'l'}">${g.x > g.y ? 'WON' : 'LOST'} ${g.x}-${g.y}</em>` : out ? '<em class="l">MISSED OUT</em>' : ''}` +
            `</div>`
          );
        })
        .join('')}` + `</div><div class="ofoot">${foot}</div>`;
    box.querySelectorAll('canvas').forEach((c, i) => {
      const f = fx[i],
        kk = [O[s.st].kit, O[f && f[0] ? f[0] : s.ops[0]].kit].map(FL.kitRGB);
      c.getContext('2d').drawImage(FL.postcard(376, 174, FL.venue(c.dataset.ven), f && f[2] !== s.st ? [kk[1], kk[0]] : kk), 0, 0);
    });
  };
  const open = () => {
    view = 'hub';
    pick = '';
    men('V');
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
