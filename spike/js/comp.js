// Competitions: pools, tables and knockouts. Used by the World Cup and by Player Career. State is plain data, so it saves as it is.
(() => {
  const DAYS = [
      [
        [0, 3],
        [1, 2]
      ],
      [
        [0, 2],
        [1, 3]
      ],
      [
        [0, 1],
        [2, 3]
      ]
    ],
    RN = { 8: 'Round of 16', 4: 'Quarter-final', 2: 'Semi-final', 1: 'Final' },
    L = 'ABCDEFGH';
  const C = (SL.comp = {
    RN,
    make: (o) => ({
      name: o.name,
      g: o.g,
      me: o.me,
      pools: o.pools,
      thirds: o.thirds || 0,
      res: [],
      day: 0,
      stage: 'pool',
      ko: [],
      sc: {},
      champ: null,
      out: false,
      seed: (Math.random() * 1e9) | 0,
      big: o.big || 0
    }),
    str: (S, id) => SL.STR[S.g][id] + ((S.drift || {})[id] || 0),
    pool: (S, id) => S.pools.findIndex((p) => p.includes(id)),
    table(S, k) {
      const t = S.pools[k].map((id) => ({ id, p: 0, w: 0, pts: 0, sw: 0, sl: 0, pw: 0, pl: 0 })),
        g = (id) => t.find((x) => x.id === id);
      for (const r of S.res)
        if (r.k === k) {
          const a = g(r.a),
            b = g(r.b),
            [x, y] = r.s,
            close = Math.abs(x - y) === 1 && Math.max(x, y) > 1;
          a.p++;
          b.p++;
          a.sw += x;
          a.sl += y;
          b.sw += y;
          b.sl += x;
          for (const [m, n] of r.d) {
            a.pw += m;
            a.pl += n;
            b.pw += n;
            b.pl += m;
          }
          const w = x > y ? a : b,
            l = x > y ? b : a;
          w.w++;
          w.pts += close ? 2 : 3;
          l.pts += close ? 1 : 0;
        }
      const q = (a, b) => a / Math.max(0.5, b);
      return t.sort((a, b) => b.w - a.w || b.pts - a.pts || q(b.sw, b.sl) - q(a.sw, a.sl) || q(b.pw, b.pl) - q(a.pw, a.pl));
    },
    next(S) {
      // my next match, or null
      if (S.champ) return null;
      if (S.stage === 'pool') {
        const k = C.pool(S, S.me),
          i = S.pools[k].indexOf(S.me),
          m = DAYS[S.day].find((d) => d.includes(i));
        return { opp: S.pools[k][m[0] === i ? m[1] : m[0]], label: `Pool ${L[k]}, match ${S.day + 1} of 3` };
      }
      const R = S.ko[S.ko.length - 1],
        m = R.find((x) => (x.a === S.me || x.b === S.me) && !x.s);
      return m
        ? {
            opp: m.a === S.me ? m.b : m.a,
            label: m.bronze ? 'Bronze match' : RN[R.filter((x) => !x.bronze).length],
            ko: true,
            bronze: !!m.bronze,
            final: !m.bronze && R.filter((x) => !x.bronze).length === 1
          }
        : null;
    },
    score(S, id, list) {
      for (const [n, p] of list) {
        const k = id + '|' + n;
        S.sc[k] = (S.sc[k] || 0) + p;
      }
    },
    auto(S, a, b, r) {
      const q = SL.quick(C.str(S, a), C.str(S, b), r, 25, 5);
      [a, b].forEach((id, t) => {
        const tot = q.done.reduce((s, d) => s + d[t], 0) * 0.66,
          sq = SL.team(id, S.g).squad,
          l = SL.best(sq)
            .slice(0, 6)
            .map((i) => sq[i]),
          w = l.map((p) => ({ O: 30, H: 21, M: 11, S: 3, L: 0 })[p.pos] * (p.ovr / 85) ** 3 * (0.6 + r() * 0.8)),
          W = w.reduce((x, y) => x + y, 0);
        C.score(
          S,
          id,
          l.map((p, i) => [p.name, Math.round((tot * w[i]) / W)])
        );
      });
      return { s: q.sets, d: q.done };
    },
    // plays a round: mine is {s:[me,opp], d:[[me,opp]]} from my point of view, or null when I only watch
    play(S, mine, list) {
      const r = FL.rng(S.seed + S.res.length * 13 + S.ko.length * 997 + (Date.now() % 1000)),
        flip = (x) => ({ s: [x.s[1], x.s[0]], d: x.d.map(([a, b]) => [b, a]) });
      if (mine && list) for (const [id, l] of list) C.score(S, id, l);
      if (S.stage === 'pool') {
        S.pools.forEach((P, k) =>
          DAYS[S.day].forEach(([i, j]) => {
            const a = P[i],
              b = P[j],
              q = mine && (a === S.me || b === S.me) ? (a === S.me ? mine : flip(mine)) : C.auto(S, a, b, r);
            S.res.push({ k, day: S.day, a, b, ...q });
          })
        );
        S.day++;
        if (S.day === 3) C.knock(S);
        return;
      }
      const R = S.ko[S.ko.length - 1];
      for (const m of R)
        if (!m.s) Object.assign(m, mine && (m.a === S.me || m.b === S.me) ? (m.a === S.me ? mine : flip(mine)) : C.auto(S, m.a, m.b, r));
      const w = (m) => (m.s[0] > m.s[1] ? m.a : m.b),
        l = (m) => (m.s[0] > m.s[1] ? m.b : m.a),
        main = R.filter((m) => !m.bronze);
      if (main.length === 1) {
        S.champ = w(main[0]);
        S.second = l(main[0]);
        const z = R.find((m) => m.bronze);
        S.third = z ? w(z) : null;
        S.fourth = z ? l(z) : null;
        S.out = true;
        return;
      }
      const N = [];
      for (let i = 0; i < main.length; i += 2) N.push({ a: w(main[i]), b: w(main[i + 1]) });
      if (main.length === 2) N.push({ a: l(main[0]), b: l(main[1]), bronze: 1 });
      S.ko.push(N);
      S.out = !C.next(S);
    },
    knock(S) {
      const T = S.pools.map((_, k) => C.table(S, k)),
        n = T.length,
        q = (k, i) => T[L.indexOf(k)][i].id;
      let P;
      if (n === 8)
        P = [
          ['A', 'H'],
          ['D', 'E'],
          ['E', 'D'],
          ['H', 'A'],
          ['B', 'G'],
          ['C', 'F'],
          ['F', 'C'],
          ['G', 'B']
        ].map(([a, b]) => [q(a, 0), q(b, 1)]);
      else if (n === 4)
        P = [
          ['A', 'B'],
          ['C', 'D'],
          ['B', 'A'],
          ['D', 'C']
        ].map(([a, b]) => [q(a, 0), q(b, 1)]);
      else if (n === 2)
        P = [
          [q('A', 0), q('B', 1)],
          [q('B', 0), q('A', 1)]
        ];
      else {
        const o = (i) => T.map((t) => t[i]).sort((a, b) => b.w - a.w || b.pts - a.pts || b.sw - b.sl - (a.sw - a.sl)),
          s = [...o(0), ...o(1), ...o(2).slice(0, 2)].map((x) => x.id);
        P = [
          [0, 7],
          [3, 4],
          [1, 6],
          [2, 5]
        ].map(([a, b]) => [s[a], s[b]]);
      }
      S.stage = 'ko';
      S.ko = [P.map(([a, b]) => ({ a, b }))];
      S.out = !C.next(S);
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
      for (const R of S.ko)
        if (R.some((x) => (x.a === m || x.b === m) && x.s && (x.s[0] > x.s[1] ? x.b : x.a) === m))
          return 'Out in the ' + RN[R.length].toLowerCase();
      return 'Out in the pools';
    },
    top: (S, n = 12) =>
      Object.entries(S.sc)
        .map(([k, v]) => {
          const i = k.indexOf('|');
          return { id: k.slice(0, i), name: k.slice(i + 1), v };
        })
        .sort((a, b) => b.v - a.v)
        .slice(0, n)
  });
})();
