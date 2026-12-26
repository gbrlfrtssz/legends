// The season and the playoffs. Used by Season and by Player Career. State is plain data, so it saves as it is.
(() => {
  const ROUND = ['First round', 'Conference semi-finals', 'Conference finals', 'NBA Finals'];
  const C = (HL.comp = {
    ROUND,
    str: (S, id) => HL.STR[id] + ((S.drift || {})[id] || 0),
    // len: games in the regular season (0 = straight to the playoffs), mins per quarter, bo: best of
    make(o) {
      const S = {
        v: 1,
        me: o.me,
        len: o.len,
        mins: o.mins,
        bo: o.bo || 3,
        yr: o.yr || 2027,
        day: 0,
        rounds: [],
        tab: {},
        res: [],
        sc: {},
        stage: 'reg',
        po: [],
        champ: null,
        out: false,
        seed: (Math.random() * 1e9) | 0,
        drift: o.drift || {}
      };
      for (const id of HL.IDS) S.tab[id] = { w: 0, l: 0, f: 0, a: 0, h: '' };
      const r = FL.rng(S.seed),
        ids = [...HL.IDS];
      for (let i = 29; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      for (let d = 0; d < (S.len || 29); d++) {
        const R = [];
        for (let i = 0; i < 15; i++) {
          const a = ids[i],
            b = ids[29 - i];
          R.push((d + i) % 2 ? [a, b] : [b, a]);
        }
        S.rounds.push(R);
        ids.splice(1, 0, ids.pop());
      }
      if (!S.len) {
        while (S.stage === 'reg') C.play(S, null, null, true);
      }
      return S;
    },
    table: (S, conf) =>
      HL.IDS.filter((id) => HL.TEAMS[id].conf === conf)
        .map((id) => ({ id, ...S.tab[id] }))
        .sort((a, b) => b.w / Math.max(1, b.w + b.l) - a.w / Math.max(1, a.w + a.l) || b.f - b.a - (a.f - a.a)),
    next(S) {
      if (S.champ) return null;
      if (S.stage === 'reg') {
        const g = S.rounds[S.day].find((x) => x.includes(S.me));
        return { opp: g[0] === S.me ? g[1] : g[0], home: g[0] === S.me, label: `Game ${S.day + 1} of ${S.len}` };
      }
      const R = S.po[S.po.length - 1],
        m = R.find((x) => x.a === S.me || x.b === S.me);
      if (!m || m.done) return null;
      const n = m.g.length,
        need = (S.bo + 1) / 2,
        mine = m.a === S.me ? [m.w[0], m.w[1]] : [m.w[1], m.w[0]];
      return {
        opp: m.a === S.me ? m.b : m.a,
        home: (n % 2 === 0) === (m.a === S.me),
        po: true,
        rd: S.po.length - 1,
        ser: mine,
        label: `${ROUND[S.po.length - 1]}, game ${n + 1}`,
        clinch: mine[0] === need - 1,
        last: mine[1] === need - 1,
        final: S.po.length === 4
      };
    },
    add(S, id, l) {
      for (const [n, p] of l) {
        const k = id + '|' + n,
          x = S.sc[k] || (S.sc[k] = [0, 0]);
        x[0] += p;
        x[1]++;
      }
    },
    auto(S, a, b, r) {
      const s = HL.quick(C.str(S, a) + 0.8, C.str(S, b), r, S.mins);
      [a, b].forEach((id, t) => {
        const q = HL.team(id).squad,
          w = q.map((p, i) => Math.max(1, p.ovr - 62) ** 1.7 * (i < 5 ? 1.3 : 0.55) * (0.5 + r())),
          W = w.reduce((x, y) => x + y, 0);
        C.add(
          S,
          id,
          q.map((p, i) => [p.name, Math.round((s[t] * w[i]) / W)])
        );
      });
      return s;
    },
    put(S, a, b, s) {
      const A = S.tab[a],
        B = S.tab[b];
      A.f += s[0];
      A.a += s[1];
      B.f += s[1];
      B.a += s[0];
      const w = s[0] > s[1];
      A[w ? 'w' : 'l']++;
      B[w ? 'l' : 'w']++;
      A.h = (A.h + (w ? 'W' : 'L')).slice(-5);
      B.h = (B.h + (w ? 'L' : 'W')).slice(-5);
    },
    // plays a day: mine = [me, opp] points, or null when I only watch; list = [[id, [[name, pts]]]]
    play(S, mine, list, quiet) {
      const r = FL.rng(S.seed + S.day * 131 + S.po.length * 977 + S.res.length * 7 + (Date.now() % 1000));
      if (mine && list) for (const [id, l] of list) C.add(S, id, l);
      const one = (a, b) => {
        const me = mine && (a === S.me || b === S.me),
          s = me ? (a === S.me ? [...mine] : [mine[1], mine[0]]) : C.auto(S, a, b, r);
        if ((a === S.me || b === S.me) && !quiet)
          S.res.push({ opp: a === S.me ? b : a, s: a === S.me ? s : [s[1], s[0]], home: a === S.me, po: S.stage === 'po' });
        return s;
      };
      if (S.stage === 'reg') {
        for (const [a, b] of S.rounds[S.day]) C.put(S, a, b, one(a, b));
        S.day++;
        if (S.day >= S.rounds.length) C.seed(S);
        return;
      }
      const R = S.po[S.po.length - 1],
        need = (S.bo + 1) / 2,
        game = (m) => {
          const h = m.g.length % 2 === 0,
            s = one(h ? m.a : m.b, h ? m.b : m.a),
            t = h ? s : [s[1], s[0]];
          m.g.push(t);
          m.w[t[0] > t[1] ? 0 : 1]++;
          if (Math.max(...m.w) >= need) m.done = true;
        };
      for (const m of R) if (!m.done) game(m);
      const my = R.find((m) => m.a === S.me || m.b === S.me);
      mine = null;
      if (!my || my.done) {
        for (const m of R) while (!m.done) game(m);
        C.adv(S);
      }
    },
    seed(S) {
      const T = {};
      for (const c of ['E', 'W']) {
        T[c] = C.table(S, c)
          .slice(0, 8)
          .map((x) => x.id);
        if (!S.len && HL.TEAMS[S.me].conf === c && !T[c].includes(S.me)) T[c][7] = S.me;
      }
      S.seeds = T;
      S.stage = 'po';
      const mk = (a, b) => ({ a, b, w: [0, 0], g: [] });
      S.po = [
        ['E', 'W'].flatMap((c) =>
          [
            [0, 7],
            [3, 4],
            [2, 5],
            [1, 6]
          ].map(([i, j]) => mk(T[c][i], T[c][j]))
        )
      ];
      S.out = !C.next(S);
      if (!S.len) S.res = [];
    },
    adv(S) {
      const R = S.po[S.po.length - 1],
        w = R.map((m) => (m.w[0] > m.w[1] ? m.a : m.b));
      if (R.length === 1) {
        S.champ = w[0];
        S.second = w[0] === R[0].a ? R[0].b : R[0].a;
        S.out = true;
        return;
      }
      const rk = (id) => (S.seeds.E.indexOf(id) + 1 || 99) + (S.seeds.W.indexOf(id) + 1 || 99),
        N = [];
      for (let i = 0; i < w.length; i += 2) {
        let [a, b] = [w[i], w[i + 1]];
        if (rk(b) < rk(a)) [a, b] = [b, a];
        N.push({ a, b, w: [0, 0], g: [] });
      }
      S.po.push(N);
      S.out = !C.next(S);
    },
    finish(S) {
      let i = 0;
      while (!S.champ && i++ < 90) C.play(S, null);
    },
    place(S) {
      if (S.champ === S.me) return 'NBA champions';
      if (S.second === S.me) return 'Lost the NBA Finals';
      for (let i = S.po.length - 1; i >= 0; i--) {
        const m = S.po[i].find((x) => x.a === S.me || x.b === S.me);
        if (m && m.done && (m.w[0] > m.w[1] ? m.b : m.a) === S.me) return 'Out in the ' + ROUND[i].toLowerCase();
      }
      return S.stage === 'po' ? 'Missed the playoffs' : '';
    },
    top: (S, n = 16) => {
      const mx = Math.max(1, ...Object.values(S.sc).map((x) => x[1]));
      return Object.entries(S.sc)
        .filter(([, x]) => x[1] >= mx * 0.4)
        .map(([k, x]) => {
          const i = k.indexOf('|');
          return { id: k.slice(0, i), name: k.slice(i + 1), v: x[0] / x[1], g: x[1] };
        })
        .sort((a, b) => b.v - a.v)
        .slice(0, n);
    }
  });
})();
