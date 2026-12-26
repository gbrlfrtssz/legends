// Competitions: the Beach Cup (two groups of five, semis, final) and the opens of the career (eight pairs, straight knockout). Plain data, so it saves as it is.
(() => {
  const DAYS = [
      [
        [1, 4],
        [2, 3]
      ],
      [
        [0, 4],
        [1, 2]
      ],
      [
        [0, 3],
        [4, 2]
      ],
      [
        [0, 2],
        [3, 1]
      ],
      [
        [0, 1],
        [3, 4]
      ]
    ],
    RN = { 4: 'Quarter-final', 2: 'Semi-final', 1: 'Final' };
  const mix = (a, r) => {
      const b = [...a];
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    },
    win = (m) => (m.s[0] > m.s[1] ? m.a : m.b),
    lose = (m) => (m.s[0] > m.s[1] ? m.b : m.a);
  const C = (SL.comp = {
    RN,
    base: (name, me) => ({
      name,
      me,
      pools: [],
      res: [],
      day: 0,
      stage: 'pool',
      ko: [],
      sc: {},
      champ: null,
      seed: (Math.random() * 1e9) | 0
    }),
    cup(me, name = 'Beach Cup') {
      const S = C.base(name, me),
        ids = [...SL.IDS].sort((a, b) => SL.STR[b] - SL.STR[a]);
      S.pools = [[], []];
      for (let i = 0; i < 10; i += 2) mix(ids.slice(i, i + 2), Math.random).forEach((id, k) => S.pools[k].push(id));
      S.pools = S.pools.map((p) => mix(p, Math.random));
      if (S.pools[1].includes(me)) S.pools.reverse();
      C.skip(S);
      return S;
    },
    open(me, name) {
      const S = C.base(name, me),
        o = mix(
          SL.IDS.filter((x) => x !== me),
          Math.random
        ).slice(0, 7),
        l = mix([me, ...o], Math.random);
      S.stage = 'ko';
      S.ko = [[0, 2, 4, 6].map((i) => ({ a: l[i], b: l[i + 1] }))];
      return S;
    },
    table(S, k) {
      const t = S.pools[k].map((id) => ({ id, w: 0, l: 0, pts: 0, sw: 0, sl: 0, d: 0 })),
        g = (id) => t.find((x) => x.id === id);
      for (const r of S.res)
        if (r.k === k) {
          const a = g(r.a),
            b = g(r.b),
            [x, y] = r.s;
          a.sw += x;
          a.sl += y;
          b.sw += y;
          b.sl += x;
          for (const [m, n] of r.d) {
            a.d += m - n;
            b.d += n - m;
          }
          const w = x > y ? a : b,
            l = x > y ? b : a;
          w.w++;
          l.l++;
          w.pts += Math.min(x, y) ? 2 : 3;
          l.pts += Math.min(x, y) ? 1 : 0;
        }
      return t.sort((a, b) => b.pts - a.pts || b.w - a.w || b.sw - b.sl - (a.sw - a.sl) || b.d - a.d);
    },
    day(S) {
      return DAYS[S.day].map(([i, j]) => [0, 1].map((k) => [k, S.pools[k][i], S.pools[k][j]])).flat();
    },
    // days when I rest are played by the others
    skip(S) {
      while (S.stage === 'pool' && !C.day(S).some(([, a, b]) => a === S.me || b === S.me)) C.play(S, null);
    },
    next(S) {
      if (S.champ) return null;
      if (S.stage === 'pool') {
        const m = C.day(S).find(([, a, b]) => a === S.me || b === S.me);
        if (!m) return null;
        const n = S.res.filter((r) => r.a === S.me || r.b === S.me).length;
        return { opp: m[1] === S.me ? m[2] : m[1], label: `Group ${'AB'[m[0]]}, match ${n + 1} of 4` };
      }
      const R = S.ko[S.ko.length - 1],
        m = R.find((x) => (x.a === S.me || x.b === S.me) && !x.s),
        n = R.filter((x) => !x.bronze).length;
      return m
        ? {
            opp: m.a === S.me ? m.b : m.a,
            label: m.bronze ? 'Bronze match' : RN[n],
            ko: true,
            bronze: !!m.bronze,
            final: !m.bronze && n === 1
          }
        : null;
    },
    score(S, id, l) {
      for (const [n, p] of l) {
        const k = id + '|' + n;
        S.sc[k] = (S.sc[k] || 0) + p;
      }
    },
    auto(S, a, b, r) {
      const dr = S.drift || {},
        q = SL.quick(SL.STR[a] + (dr[a] || 0), SL.STR[b] + (dr[b] || 0), r);
      [a, b].forEach((id, t) => {
        const n = q.done.reduce((s, d) => s + d[t], 0) * 0.78,
          sq = SL.NAT[id].squad,
          [i, j] = SL.best(sq),
          w = [i, j].map((x) => (sq[x].a.shk / 85) ** 4 * (0.6 + r() * 0.8));
        C.score(
          S,
          id,
          [i, j].map((x, y) => [sq[x].name, Math.round((n * w[y]) / (w[0] + w[1]))])
        );
      });
      return { s: q.sets, d: q.done };
    },
    // one round. mine = {s:[me, opp], d:[[me, opp]]} from my side, or null when I only watch
    play(S, mine, list) {
      const r = FL.rng(S.seed + S.res.length * 13 + S.ko.length * 997),
        flip = (x) => ({ s: [x.s[1], x.s[0]], d: x.d.map(([a, b]) => [b, a]) }),
        res = (a, b) => (mine && (a === S.me || b === S.me) ? (a === S.me ? mine : flip(mine)) : C.auto(S, a, b, r));
      if (mine && list) for (const [id, l] of list) C.score(S, id, l);
      if (S.stage === 'pool') {
        for (const [k, a, b] of C.day(S)) S.res.push({ k, day: S.day, a, b, ...res(a, b) });
        if (++S.day === 5) {
          const [A, B] = [0, 1].map((k) => C.table(S, k));
          S.stage = 'ko';
          S.ko = [
            [
              { a: A[0].id, b: B[1].id },
              { a: B[0].id, b: A[1].id }
            ]
          ];
        } else if (mine) C.skip(S);
        return;
      }
      const R = S.ko[S.ko.length - 1],
        main = R.filter((m) => !m.bronze);
      for (const m of R) if (!m.s) Object.assign(m, res(m.a, m.b));
      if (main.length === 1) {
        const z = R.find((m) => m.bronze);
        S.champ = win(main[0]);
        S.second = lose(main[0]);
        S.third = win(z);
        S.fourth = lose(z);
        return;
      }
      const N = [];
      for (let i = 0; i < main.length; i += 2) N.push({ a: win(main[i]), b: win(main[i + 1]) });
      if (main.length === 2) N.push({ a: lose(main[0]), b: lose(main[1]), bronze: 1 });
      S.ko.push(N);
    },
    finish(S) {
      let i = 0;
      while (!S.champ && i++ < 12) C.play(S, null);
    },
    place(S) {
      const m = S.me;
      if (S.champ === m) return 'Champions';
      if (S.second === m) return 'Silver medal';
      if (S.third === m) return 'Bronze medal';
      if (S.fourth === m) return 'Fourth place';
      return S.ko.length && S.ko[0].length === 4 ? 'Out in the quarter-finals' : 'Out in the groups';
    },
    top: (S, n = 16) =>
      Object.entries(S.sc)
        .map(([k, v]) => {
          const i = k.indexOf('|');
          return { id: k.slice(0, i), name: k.slice(i + 1), v };
        })
        .filter((x) => x.v)
        .sort((a, b) => b.v - a.v)
        .slice(0, n)
  });
})();
