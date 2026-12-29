// The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing. No screen code.
// Every club, the user's included, goes through the same legal(), clubSays() and playerSays() checks.
window.FL = window.FL || {};
FL.league = (() => {
  const L = {},
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    POS = ['KD', 'GD', 'RK', 'MID', 'GF', 'KF'];
  const MAXP = { KD: 4, GD: 5, RK: 3, MID: 7, GF: 5, KF: 4 },
    NEED = { KD: 1, GD: 2, RK: 1, MID: 2, GF: 2, KF: 1 };
  const NEAR = {
    KD: ['GD', 'KF', 'RK'],
    GD: ['MID', 'KD', 'GF'],
    RK: ['KF', 'KD'],
    MID: ['GD', 'GF'],
    GF: ['MID', 'GD', 'KF'],
    KF: ['KD', 'RK', 'GF']
  }; // who can fill in where
  L.MIN = 15;
  L.MAX = 20;
  L.CAP = 9000;
  L.MID = [8, 9, 10];
  L.PRE = 3;
  L.LIMIT = MAXP;
  const rnd = (S) => {
    S.seed = (S.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (S, a) => a[Math.floor(rnd(S) * a.length)],
    shuffle = (S, a) => {
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rnd(S) * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
  L.attrs = (p) => Object.fromEntries(FL.ATTR.map((k, i) => [k, p.a[i]]));
  L.ovr = (p, slot) => FL.ovr(L.attrs(p), slot || p.p);
  L.fit = (p, slot) => {
    const o = L.ovr(p);
    return p.p === slot
      ? o
      : Math.min(o, L.ovr(p, slot)) - (slot === 'RK' ? 22 : (NEAR[slot] || []).includes(p.p) ? (slot[0] === 'K' ? 10 : 7) : 15);
  };
  L.P = (S, id) => S.ps.find((p) => p.i === id);
  // clubs in the competition this year: 18, and the Chiefs from 2028
  L.clubs = (S) => FL.teams.map((_, i) => i).filter((i) => i < 18 || S.chiefs);
  L.rounds = (S) => S.fx.length;
  L.club = (c) => FL.teams[c];
  L.name = (c) => (c < 0 ? 'Free agent' : FL.teams[c].name);
  L.squad = (S, c) => S.ps.filter((p) => p.c === c);
  L.capUsed = (S, c) => S.ps.reduce((s, p) => s + (p.c === c ? p.s : 0), 0);
  const last = (p) => p.n.split(' ').slice(1).join(' ') || p.n;
  // ---- salaries in thousands of dollars
  L.value = (p) => {
    const o = L.ovr(p),
      age = p.g <= 22 ? 1 + (p.pot - o) * 0.018 : p.g >= 33 ? 0.72 : p.g >= 31 ? 0.86 : 1,
      pos = { MID: 1.08, KF: 1.08, RK: 1.02, KD: 1, GF: 0.96 }[p.p] || 0.95;
    return Math.max(80, Math.round((118 * Math.exp((o - 70) * 0.083) * age * pos) / 10) * 10);
  };
  // ---- best nine for the slots, judged by rating in that slot plus form
  L.nine = (S, c, src) => {
    const l = (src || L.squad(S, c)).slice(),
      out = Array(9).fill(null),
      order = [3, 8, 0, 4, 5, 1, 2, 6, 7];
    for (const s of order) {
      let b = null,
        bv = -1;
      for (const p of l) {
        if (out.includes(p)) continue;
        const v = L.fit(p, FL.SLOTS[s]) + p.f * 0.4 + (p.boost || 0);
        if (v > bv) {
          bv = v;
          b = p;
        }
      }
      out[s] = b;
    }
    const val = (p, s) => (p ? L.fit(p, FL.SLOTS[s]) + p.f * 0.4 + (p.boost || 0) : -99);
    for (let go = true, g = 0; go && g < 6; g++) {
      go = false;
      for (let i = 0; i < 9; i++)
        for (let j = i + 1; j < 9; j++)
          if (val(out[j], i) + val(out[i], j) > val(out[i], i) + val(out[j], j) + 0.01) {
            [out[i], out[j]] = [out[j], out[i]];
            go = true;
          }
      for (let i = 0; i < 9; i++)
        for (const p of l)
          if (!out.includes(p) && val(p, i) > val(out[i], i) + 0.01) {
            out[i] = p;
            go = true;
          }
    }
    return out;
  };
  L.myNine = (S) => {
    const q = L.squad(S, S.me),
      n = (S.nine || []).map((i) => q.find((p) => p.i === i));
    if (n.length === 9 && n.every(Boolean) && new Set(n).size === 9) return n;
    const a = L.nine(S, S.me);
    S.nine = a.map((p) => p.i);
    return a;
  };
  L.rating = (n) => Math.round((n.reduce((s, p, k) => s + L.fit(p, FL.SLOTS[k]), 0) / 9) * 10) / 10;
  L.card = (p, num) => ({
    ref: p.i,
    name: p.n,
    last: last(p),
    num: num || p.num || 20,
    pos: p.p,
    a: L.attrs(p),
    ovr: L.ovr(p),
    look: (p.gen === undefined && FL.realLook && (FL.realLook[p.n + ' ' + p.p] || FL.realLook[p.n])) || p.k,
    trait: p.t,
    form0: p.f
  });
  L.bench = (S, c, nine) =>
    L.squad(S, c)
      .filter((p) => !nine.includes(p))
      .sort((a, b) => L.ovr(b) - L.ovr(a))
      .slice(0, 4);
  // ---- new game
  const news = (S, t, k = '') => {
    S.news.unshift({ t, k, w: L.when(S) });
    if (S.news.length > 60) S.news.length = 60;
  };
  L.news = news;
  L.when = (S) =>
    S.phase === 'pre' ? `Pre-season ${S.year}` : S.phase === 'finals' ? 'Finals' : S.phase === 'end' ? `End of ${S.year}` : `Round ${S.r}`;
  L.create = (me, seed) => {
    const S = {
      v: 1,
      seed: seed | 0,
      year: 2027,
      me,
      phase: 'pre',
      pw: L.PRE,
      r: 1,
      nid: 1,
      ps: [],
      news: [],
      inbox: [],
      no: {},
      fx: [],
      tab: [],
      hist: [],
      origin: null,
      nine: null
    };
    FL.teams.slice(0, 18).forEach((t, c) => {
      t.squad.forEach((d) => {
        const g = d.age,
          o = d.ovr,
          r = rnd(S);
        S.ps.push({
          i: S.nid++,
          n: d.name,
          num: d.num,
          p: d.pos,
          g,
          st: d.st,
          a: FL.ATTR.map((k) => d.a[k]),
          pot: Math.min(98, (o + (g <= 21 ? 5 + r * 7 : g <= 24 ? 2 + r * 5 : g <= 27 ? r * 2.4 : 0)) | 0),
          k: d.look,
          c,
          s: 0,
          y: 1 + Math.floor(rnd(S) * 4),
          f: 0,
          m: 65 + Math.floor(rnd(S) * 20),
          t: trait(S),
          tot: zero()
        });
      });
    });
    for (const p of S.ps) p.s = Math.round((L.value(p) * (0.88 + rnd(S) * 0.2)) / 10) * 10;
    FL.teams.slice(0, 18).forEach((_, c) => {
      const u = L.capUsed(S, c);
      if (u > L.CAP * 0.975) for (const p of L.squad(S, c)) p.s = Math.max(80, Math.floor((p.s * L.CAP * 0.975) / u / 10) * 10);
    });
    for (let i = 0; i < 26; i++) S.ps.push(gen(S, POS[i % 6], 20 + Math.floor(rnd(S) * 11), 71 + rnd(S) * 8));
    season(S);
    news(S, `Welcome to ${FL.teams[me].name}. The pre-season market is open for ${L.PRE} weeks.`, 'club');
    L.sync(S);
    return S;
  };
  const zero = () => ({ g: 0, gl: 0, bh: 0, di: 0, mk: 0, tk: 0, ho: 0, pt: 0 }),
    trait = (S) => {
      const r = rnd(S);
      return r < 0.1 ? 'clutch' : r < 0.19 ? 'nervy' : r < 0.31 ? 'streak' : r < 0.4 ? 'leader' : '';
    };
  const gen = (S, pos, age, ovr) => {
    let n;
    do n = pick(S, FL.NAMES.first) + ' ' + pick(S, FL.NAMES.last);
    while (S.ps.some((p) => p.n === n));
    const d = FL.makePlayer(n + S.nid, Math.round(ovr), pos, 20),
      o = d.ovr;
    return {
      i: S.nid++,
      n,
      num: 20,
      p: pos,
      g: age,
      st: rnd(S) < 0.5 ? 'V' : rnd(S) < 0.36 ? 'W' : rnd(S) < 0.5 ? 'S' : 'x',
      a: FL.ATTR.map((k) => d.a[k]),
      pot: Math.min(97, Math.round(o + (age <= 20 ? 10 + rnd(S) * 16 : age <= 23 ? 3 + rnd(S) * 8 : rnd(S) * 2))),
      k: d.look,
      c: -1,
      s: 0,
      y: 0,
      f: 0,
      m: 60,
      t: trait(S),
      tot: zero(),
      gen: 1
    };
  };
  L.gen = gen;
  const season = (S) => {
    const o = shuffle(S, L.clubs(S));
    if (o.length % 2) o.push(-1);
    const n = o.length; // -1 is the week off when the number of clubs is odd
    S.fx = [];
    for (let r = 0; r < n - 1; r++) {
      const l = [];
      for (let i = 0; i < n / 2; i++) {
        const a = o[i],
          b = o[n - 1 - i];
        if (a >= 0 && b >= 0) l.push((r + i) % 2 ? [a, b] : [b, a]);
      }
      S.fx.push(l.map(([h, a]) => ({ h, a })));
      o.splice(1, 0, o.pop());
    }
    S.tab = L.clubs(S).map((c) => ({ c, w: 0, d: 0, l: 0, f: 0, a: 0 }));
    S.phase = 'pre';
    S.pw = L.PRE;
    S.r = 1;
    S.origin = { res: null };
    S.fin = null;
    S.no = {};
    S.inbox = [];
    for (const p of S.ps) {
      p.tot = zero();
      p.f = 0;
    }
  };
  L.points = (x) => x.w * 4 + x.d * 2;
  L.pct = (x) => (x.a ? (x.f / x.a) * 100 : x.f ? 200 : 100);
  L.ladder = (S) => S.tab.slice().sort((x, y) => L.points(y) - L.points(x) || L.pct(y) - L.pct(x) || y.f - x.f);
  L.windowOpen = (S) => S.phase === 'pre' || (S.phase === 'season' && L.MID.includes(S.r));
  // ---- quick result for matches nobody plays
  const pois = (S, l) => {
    let k = 0,
      p = Math.exp(-l),
      s = p,
      u = rnd(S);
    while (u > s && k < 32) {
      k++;
      p *= l / k;
      s += p;
    }
    return k;
  };
  const zs = () => ({ gl: 0, bh: 0, di: 0, mk: 0, tk: 0, ho: 0, er: 0 }),
    BASE = {
      KD: [7, 3, 2, 0],
      GD: [13, 3.4, 2, 0],
      RK: [10, 2, 4.4, 17],
      MID: [17, 2.2, 4.2, 0],
      GF: [9, 3.6, 2, 0],
      KF: [11, 6.5, 1.6, 0]
    };
  L.sim = (S, A, B, big) => {
    const st = (n) =>
        L.rating(n) + n.reduce((s, p) => s + p.f * 0.05 + (big ? (p.t === 'clutch' ? 0.35 : p.t === 'nervy' ? -0.35 : 0) : 0), 0),
      a = st(A),
      b = st(B),
      day = (rnd(S) - 0.5) * 3.4,
      gb = [a - b + 0.7 + day, b - a - 0.7 - day].map((d) => [pois(S, 10.2 * Math.exp(d / 15)), pois(S, 8.2 * Math.exp(d / 34))]),
      sc = gb.map(([g, x]) => g * 6 + x),
      who = {};
    [A, B].forEach((n, t) => {
      const W = n.map((p, k) => [0.05, 0.25, 0.25, 0.5, 1.5, 1.5, 2.6, 2.6, 5][k] * Math.max(4, L.ovr(p) - 62)),
        tot = W.reduce((x, y) => x + y);
      for (const p of n) who[p.i] = zs();
      for (const [k, q] of [
        ['gl', gb[t][0]],
        ['bh', gb[t][1]]
      ])
        for (let i = 0; i < q; i++) {
          let u = rnd(S) * tot,
            j = 0;
          while ((u -= W[j]) > 0 && j < 8) j++;
          who[n[j].i][k]++;
        }
      n.forEach((p, k) => {
        const q = BASE[FL.SLOTS[k]],
          e = 1 + (L.ovr(p) - 84) * 0.022,
          w = who[p.i];
        w.di = Math.round(q[0] * e * (0.65 + rnd(S) * 0.7));
        w.mk = Math.round(q[1] * e * (0.4 + rnd(S) * 1.2));
        w.tk = Math.round(q[2] * e * (0.3 + rnd(S) * 1.4));
        w.ho = Math.round(q[3] * e * (0.6 + rnd(S) * 0.8));
        w.er = rnd(S) < 0.5 ? 1 : 0;
      });
    });
    return { sc, gb, who };
  };
  L.pts = (s) => FL.points(s) / 5.5; // about 9 for an ordinary game
  const credit = (S, ids, who, won) => {
    for (const id of ids) {
      const p = L.P(S, id),
        s = who[id];
      if (!p || !s) continue;
      const v = L.pts(s);
      p.tot.g++;
      for (const k of ['gl', 'bh', 'di', 'mk', 'tk', 'ho']) p.tot[k] += s[k] || 0;
      p.tot.pt += v;
      p.f = cl(p.f * 0.7 + (v - 9) * (p.t === 'streak' ? 0.24 : 0.17) + (won ? 0.4 : -0.4), -5, 5);
    }
  };
  L.credit = credit;
  const table = (S, h, a, sc) => {
    const H = S.tab[h],
      A = S.tab[a];
    H.f += sc[0];
    H.a += sc[1];
    A.f += sc[1];
    A.a += sc[0];
    if (sc[0] > sc[1]) {
      H.w++;
      A.l++;
    } else if (sc[0] < sc[1]) {
      A.w++;
      H.l++;
    } else {
      H.d++;
      A.d++;
    }
  };
  // ---- who plays next for the user: { h, a, label } or null
  L.next = (S, c = S.me) => {
    if (S.phase === 'season') {
      const g = S.fx[S.r - 1].find((x) => x.h === c || x.a === c);
      if (!g) return { bye: true, label: `Round ${S.r}` };
      return { ...g, label: `Round ${S.r}` };
    }
    if (S.phase === 'finals') {
      const g = S.fin.g.find((x) => x.h === c || x.a === c);
      return g ? { ...g, label: g.l, big: true } : null;
    }
    return null;
  };
  const NM = {
    1: ['Wildcard final', 'Wildcard final'],
    2: ['Qualifying final', 'Qualifying final', 'Elimination final', 'Elimination final'],
    3: ['Semi-final', 'Semi-final'],
    4: ['Preliminary final', 'Preliminary final'],
    5: ['Grand Final']
  };
  const setFinals = (S, w, g) => {
    S.fin.w = w;
    S.fin.g = g.map(([h, a], i) => ({ h, a, l: NM[w][i] }));
  };
  // result for the user's match: { sc: [home, away], who } from L.sim or the played match
  L.play = (S, mine) => {
    const games = S.phase === 'finals' ? S.fin.g : S.fx[S.r - 1],
      fin = S.phase === 'finals';
    for (const g of games) {
      const my = g.h === S.me || g.a === S.me,
        A = my && g.h === S.me ? L.lineup(S, g.h) : L.nine(S, g.h),
        B = my && g.a === S.me ? L.lineup(S, g.a) : L.nine(S, g.a);
      let R = my && mine ? mine : L.sim(S, A, B, fin);
      if (fin && R.sc[0] === R.sc[1]) {
        const t = rnd(S) < 0.5 ? 0 : 1,
          gb = (R.gb || R.sc.map((x) => [0, x])).map((x) => x.slice());
        gb[t][1]++;
        R = { gb, sc: gb.map(([g, x]) => g * 6 + x), who: R.who };
      }
      g.sc = R.sc;
      g.gb = R.gb;
      const ids = Object.keys(R.who).map(Number),
        hw = R.sc[0] > R.sc[1];
      credit(
        S,
        ids.filter((i) => (L.P(S, i) || {}).c === g.h),
        R.who,
        hw
      );
      credit(
        S,
        ids.filter((i) => (L.P(S, i) || {}).c === g.a),
        R.who,
        !hw
      );
      if (!fin) table(S, g.h, g.a, R.sc);
      g.who = my ? R.who : undefined;
      for (const c of [g.h, g.a]) {
        const ids9 = new Set((g.h === c ? A : B).map((p) => p.i));
        for (const p of L.squad(S, c)) {
          const star = L.ovr(p) >= 84;
          p.m = cl(p.m + (ids9.has(p.i) ? 1.2 : star ? -3 : -0.5) + (p.s < L.value(p) * 0.72 ? -0.8 : 0.2), 5, 99);
        }
      }
    }
    const res = games.map((g) => ({ h: g.h, a: g.a, sc: g.sc, gb: g.gb, l: g.l }));
    S.lastRes = { l: fin ? S.fin.g[0].l : `Round ${S.r}`, g: res };
    S.no = {};
    if (fin) finalsNext(S);
    else {
      if (L.windowOpen(S)) market(S);
      else quiet(S);
      step(S);
    }
  };
  L.lineup = (S, c) => (S.hero ? L.nine(S, c) : c === S.me ? L.myNine(S) : L.nine(S, c));
  const step = (S) => {
    if (S.r >= L.rounds(S)) {
      const t = L.ladder(S).map((x) => x.c);
      S.phase = 'finals';
      S.fin = { w: 1, g: [], seeds: t.slice(0, 10), out: [] };
      S.minor = t[0];
      setFinals(S, 1, [
        [t[6], t[9]],
        [t[7], t[8]]
      ]);
      news(
        S,
        `${L.name(t[0])} are minor premiers. The finals start with the wildcard round: 7th to 10th play for the last two spots.`,
        'finals'
      );
      return;
    }
    S.r++;
    if (S.r === L.MID[0]) news(S, 'The mid-season market opens for three rounds.', 'market');
    if (S.r === L.MID[2] + 1) news(S, 'The market is closed until next pre-season.', 'market');
    if (S.r === 12) {
      const e = L.squad(S, S.me)
        .filter((p) => p.y <= 1 && L.ovr(p) >= 78)
        .sort((a, b) => L.ovr(b) - L.ovr(a))
        .slice(0, 3);
      if (e.length && !S.hero) news(S, `Contracts end this season for ${e.map(last).join(', ')}. Renew them in Squad.`, 'club');
    }
  };
  const vote = (p) =>
    p.tot.pt * ({ MID: 1.02, RK: 0.8, KF: 0.62, GF: 1, GD: 1.05, KD: 1.1 }[p.p] || 0.95) + Math.max(0, L.ovr(p) - 82) * p.tot.g * 0.8;
  L.vote = vote;
  // player leaderboards for the season so far. club: only that club
  L.BOARDS = {
    best: ['Brownlow', 'Votes', (p) => vote(p) / 13],
    gl: ['Goals', 'Goals', (p) => p.tot.gl],
    di: ['Disposals', 'Disposals', (p) => p.tot.di],
    mk: ['Marks', 'Marks', (p) => p.tot.mk],
    tk: ['Tackles', 'Tackles', (p) => p.tot.tk],
    ho: ['Hit-outs', 'Hit-outs', (p) => p.tot.ho]
  };
  L.board = (S, k, club = -1) => {
    const f = L.BOARDS[k][2];
    return S.ps
      .filter((p) => p.c >= 0 && p.tot.g && (club < 0 || p.c === club))
      .map((p) => ({ p, v: Math.round(f(p)) }))
      .sort((a, b) => b.v - a.v || a.p.tot.g - b.p.tot.g || L.ovr(b.p) - L.ovr(a.p));
  };
  const finalsNext = (S) => {
    const W = (g) => (g.sc[0] > g.sc[1] ? g.h : g.a),
      X = (g) => (g.sc[0] > g.sc[1] ? g.a : g.h),
      g = S.fin.g,
      w = S.fin.w;
    if (w === 1) {
      const t = S.fin.seeds,
        l = [W(g[0]), W(g[1])].sort((a, b) => t.indexOf(a) - t.indexOf(b));
      setFinals(S, 2, [
        [t[0], t[3]],
        [t[1], t[2]],
        [t[4], l[1]],
        [t[5], l[0]]
      ]);
    } else if (w === 2) {
      S.fin.q = [W(g[0]), W(g[1])];
      setFinals(S, 3, [
        [X(g[0]), W(g[2])],
        [X(g[1]), W(g[3])]
      ]);
    } else if (w === 3)
      setFinals(S, 4, [
        [S.fin.q[0], W(g[1])],
        [S.fin.q[1], W(g[0])]
      ]);
    else if (w === 4) setFinals(S, 5, [[W(g[0]), W(g[1])]]);
    else {
      const c = W(g[0]);
      S.prem = c;
      S.phase = 'end';
      const best = S.ps.filter((p) => p.c >= 0).sort((a, b) => vote(b) - vote(a))[0],
        gk = S.ps.slice().sort((a, b) => b.tot.gl - a.tot.gl)[0];
      S.award = {
        best: best.i,
        bestN: best.n,
        bestC: best.c,
        gk: gk.n,
        gkN: gk.tot.gl,
        org: S.origin.res ? FL.ORIGIN[S.origin.res].name : 'Not played'
      };
      const pos = L.ladder(S).findIndex((x) => x.c === S.me) + 1;
      S.hist.push({ y: S.year, prem: c, pos, best: best.n, org: S.award.org });
      news(S, `${L.name(c)} win the ${S.year} Grand Final, ${g[0].sc[0]}-${g[0].sc[1]}!`, 'finals');
      return;
    }
    if (S.fin.w < 5 || g.length) news(S, `Next: ${S.fin.g.map((x) => `${L.name(x.h)} v ${L.name(x.a)}`).join(', ')}.`, 'finals');
  };
  // ---- State of Origin: one match each February, before round 1. Sides picked on rating, form, position and state
  L.originOf = (S) => FL.ORIGIN_YEARS[(S.year - 2027) % 3]; // [home state, away state, ground]
  L.originNine = (S, st) =>
    L.nine(
      S,
      0,
      S.ps.filter((p) => p.st === st && p.c >= 0 && L.ovr(p) > 72)
    );
  L.origin = (S, res) => {
    const [h, a] = L.originOf(S),
      A = L.originNine(S, h),
      B = L.originNine(S, a),
      R = res || L.sim(S, A, B, true);
    if (R.sc[0] === R.sc[1]) R.sc[rnd(S) < 0.5 ? 0 : 1]++;
    const w = R.sc[0] > R.sc[1] ? h : a;
    S.origin = { res: w, sc: R.sc, h, a };
    for (const p of [...A, ...B]) {
      p.f = cl(p.f + 0.5, -5, 5);
      p.m = cl(p.m + 3, 5, 99);
    }
    news(
      S,
      `State of Origin: ${FL.ORIGIN[w].name} beat ${FL.ORIGIN[w === h ? a : h].name}, ${Math.max(...R.sc)} to ${Math.min(...R.sc)}.`,
      'origin'
    );
    S.phase = 'season';
    S.r = 1;
    news(S, 'Round 1 is here.', 'club');
    return R;
  };
  // ---- the transfer rules
  const group = (p) => p.p;
  L.starCount = (S, c, pos) => L.squad(S, c).filter((p) => p.p === pos && L.ovr(p) >= 88).length;
  // moves the clubs have already signed off for 2028: nobody else can take these players before then
  L.sync = (S) => {
    if (S.year !== 2027 || S.sync === 2 || !FL.MOVES28) return;
    S.sync = 2;
    const id = (x) => FL.teams.findIndex((t) => t.id === x),
      l = [];
    for (const [n, a, b] of FL.MOVES28) {
      const p = S.ps.find((x) => x.n === n && x.gen === undefined);
      if (p && p.go === undefined && p.c === id(a)) {
        p.go = id(b);
        p.y = 1;
        l.push(p);
      }
    }
    for (const p of l) news(S, `${p.n} will leave ${L.name(p.c)} for ${L.name(p.go)} in 2028.`, 'move');
  };
  const confirmed = (S) => {
    for (const p of S.ps.filter((x) => x.go !== undefined)) {
      const c = p.go,
        from = p.c;
      delete p.go;
      if (from === c) continue;
      const same = () =>
          L.squad(S, c)
            .filter((x) => x.p === p.p && x.i !== S.hero)
            .sort((a, b) => L.ovr(a) - L.ovr(b)),
        drop = (x) => {
          x.c = -1;
          x.s = 0;
          x.y = 0;
          if (c === S.me) news(S, `${last(x)} makes way for ${last(p)}.`, 'club');
        };
      while (same().length >= MAXP[p.p]) drop(same()[0]);
      if (L.squad(S, c).length >= L.MAX)
        drop(
          L.squad(S, c)
            .filter((x) => x.i !== S.hero)
            .sort((a, b) => L.importance(S, a) - L.importance(S, b))[0]
        );
      move(S, p, c, Math.min(L.value(p), 1300), 3);
      news(S, `${p.n} (${L.ovr(p)}) arrives at ${L.name(c)} from ${L.name(from)}.`, 'move');
    }
  };
  // the 19th club arrives with its young signings, then may sign one good player from each club, as a new club does
  const chiefs = (S) => {
    const c = FL.teams.length - 1;
    news(S, 'The Tasmania Devils join the competition. There are 19 clubs, so every team has one week off.', 'club');
    const add = (d, y) =>
      S.ps.push({
        i: S.nid++,
        n: d.name,
        num: d.num,
        p: d.pos,
        g: d.age + S.year - 2027,
        st: d.st,
        a: FL.ATTR.map((k) => d.a[k]),
        pot: Math.min(98, d.ovr + (d.age < 20 ? 14 : 2)),
        k: d.look,
        c,
        s: 0,
        y,
        f: 0,
        m: 75,
        t: trait(S),
        tot: zero(),
        ...(d.made ? { gen: 1 } : {})
      });
    for (const d of FL.teams[c].squad) if (!d.made && !S.ps.some((p) => p.n === d.name)) add(d, 4);
    for (const from of shuffle(
      S,
      L.clubs(S).filter((x) => x !== c)
    )) {
      if (L.squad(S, c).length >= 16) break;
      const q = L.squad(S, from).filter(
        (p) =>
          p.i !== S.hero &&
          L.ovr(p) >= 78 &&
          L.ovr(p) <= 86 &&
          p.g <= 30 &&
          (from !== S.me || p.y <= 1) &&
          L.squad(S, c).filter((x) => x.p === p.p).length < MAXP[p.p] - 1
      );
      if (!q.length) continue;
      const p = pick(S, q);
      move(S, p, c, L.value(p), 3);
      if (L.ovr(p) >= 83 || from === S.me) news(S, `${p.n} (${L.ovr(p)}) leaves ${L.name(from)} for the Devils.`, 'move');
    }
    for (const p of L.squad(S, c)) p.s = L.value(p);
  };
  const chiefsCap = (S) => {
    const c = FL.teams.length - 1,
      u = L.capUsed(S, c);
    if (u > L.CAP * 0.97) for (const p of L.squad(S, c)) p.s = Math.max(80, Math.floor((p.s * L.CAP * 0.97) / u / 10) * 10);
  };
  L.legal = (S, c, p, sal, out) => {
    if (p.go !== undefined) return `Signed with ${L.name(p.go)} for 2028`;
    const q = L.squad(S, c).filter((x) => x !== out),
      used = q.reduce((s, x) => s + (x === p ? 0 : x.s), 0);
    if (used + sal > L.CAP) return 'Over the salary cap';
    if (p.c === c) return '';
    if (q.length >= L.MAX) return `Squad is full (${L.MAX})`;
    if (q.filter((x) => x.p === p.p).length >= MAXP[p.p]) return `Enough players at ${FL.POS_NAME[p.p].toLowerCase()} already`;
    if (L.ovr(p) >= 88 && q.filter((x) => x.p === p.p && L.ovr(x) >= 88).length >= 2)
      return `Two stars at ${FL.POS_NAME[p.p].toLowerCase()} is the limit`;
    return '';
  };
  L.importance = (S, p) => {
    if (p.c < 0) return 0;
    const o = L.ovr(p),
      r = L.squad(S, p.c)
        .filter((x) => x !== p && x.p === p.p)
        .map((x) => L.ovr(x))
        .sort((a, b) => b - a),
      nx = r[0] ?? 64,
      first = o >= nx;
    return cl((first ? 0.3 : 0.05) + (o - nx) * 0.035 + (o - 80) * 0.025 + (r.length < NEED[p.p] ? 0.3 : 0), 0, 1);
  };
  L.clubSays = (S, p, sal) =>
    p.c < 0
      ? 1
      : cl(
          0.95 -
            L.importance(S, p) * 0.85 -
            (p.y - 1) * 0.07 +
            (p.y <= 1 ? 0.15 : 0) +
            (sal / L.value(p) - 1) * 0.45 +
            (p.m < 40 ? 0.3 : 0) -
            (L.squad(S, p.c).length <= L.MIN ? 0.4 : 0),
          0.01,
          0.97
        );
  const rep = (S, c) => {
    if (c < 0) return 74;
    const t = L.ladder(S).findIndex((x) => x.c === c),
      g = S.tab[c].w + S.tab[c].l;
    return L.rating(L.nine(S, c)) + (g > 4 ? (9 - t) * 0.25 : 0);
  };
  // what 1, 2, 3 or 4 years do to his answer. The young want to talk again soon, the others want to be safe
  const TERM = { young: [0.06, 0.06, -0.08, -0.22], prime: [-0.2, -0.04, 0.06, 0.08], old: [-0.25, -0.05, 0.08, 0.16] };
  L.term = (p, yrs) => TERM[p.g <= 23 ? 'young' : p.g < 30 ? 'prime' : 'old'][cl(yrs, 1, 4) - 1];
  L.wish = (p) => `He wants ${p.g <= 23 ? '1 or 2 years' : p.g < 30 ? '3 or 4 years' : 'a long deal'}.`;
  // the deal he already has: easy to leave in its last year, harder with years to go
  const tied = (p, c) => (p.c < 0 || p.c === c ? 0 : p.y <= 1 ? 0.05 : (p.y - 1) * -0.04);
  // the years a computer club offers: a guess that leans to what he wants
  const years = (S, p) => {
    const a = 1 + Math.floor(rnd(S) * 4),
      b = 1 + Math.floor(rnd(S) * 4);
    return L.term(p, a) >= L.term(p, b) ? a : b;
  };
  L.playerSays = (S, p, c, sal, yrs) => {
    const o = L.ovr(p),
      v = L.value(p),
      stay = p.c === c,
      top = L.squad(S, c)
        .filter((x) => x !== p && x.p === p.p)
        .map((x) => L.ovr(x))
        .sort((a, b) => b - a),
      starts = top.length < (NEED[p.p] || 1) || o >= top[(NEED[p.p] || 1) - 1];
    return cl(
      0.42 +
        (sal / v - 1) * 1.7 +
        (starts ? 0.14 : -0.24) +
        (rep(S, c) - rep(S, p.c)) * 0.03 +
        L.term(p, yrs) +
        tied(p, c) +
        (stay ? 0.16 + (p.m - 60) * 0.006 : p.c < 0 ? 0.22 : (50 - p.m) * 0.006 - 0.06),
      0.02,
      0.97
    );
  };
  const move = (S, p, c, sal, yrs) => {
    const from = p.c;
    p.c = c;
    p.s = sal;
    p.y = yrs;
    p.m = Math.max(p.m, 68);
    p.num = freeNum(S, c, p);
    return from;
  };
  const freeNum = (S, c, p) => {
    const u = new Set(
      L.squad(S, c)
        .filter((x) => x !== p)
        .map((x) => x.num)
    );
    if (!u.has(p.num)) return p.num;
    let n = 18;
    while (u.has(n)) n++;
    return n;
  };
  // one bid: both the club and the player answer. The same call serves the user and the computer
  L.bid = (S, p, c, sal, yrs) => {
    const bad = L.legal(S, c, p, sal);
    if (bad) return { ok: false, why: bad };
    const renew = p.c === c;
    if (!renew && rnd(S) > L.clubSays(S, p, sal)) return { ok: false, why: `${L.name(p.c)} will not let him go`, no: 1 };
    if (rnd(S) > L.playerSays(S, p, c, sal, yrs)) {
      const no = renew ? 'He wants more to stay' : 'He turned you down';
      return { ok: false, why: L.term(p, yrs) > -0.08 ? no : `He said no: he wants a ${p.g <= 23 ? 'shorter' : 'longer'} deal`, no: 1 };
    }
    const from = move(S, p, c, sal, yrs);
    if (!renew) {
      news(
        S,
        `${last(p)} (${L.ovr(p)}) signs with ${L.name(c)}${from >= 0 ? ' from ' + L.name(from) : ''} for ${yrs} year${yrs > 1 ? 's' : ''}.`,
        'move'
      );
      if (from >= 0 && from !== S.me) replace(S, from, p.p);
    }
    return { ok: true, from };
  };
  L.release = (S, p) => {
    if (L.squad(S, p.c).length <= L.MIN) return `You need at least ${L.MIN} players`;
    const c = p.c;
    p.c = -1;
    p.s = 0;
    p.y = 0;
    news(S, `${L.name(c)} release ${last(p)}.`, 'move');
    return '';
  };
  const best = (S, c, pos) =>
    Math.max(
      60,
      ...L.squad(S, c)
        .filter((p) => p.p === pos)
        .map((p) => L.ovr(p))
    );
  const need = (S, c) =>
    POS.map((pos) => {
      const avg = L.clubs(S).reduce((s, k) => s + best(S, k, pos), 0) / L.clubs(S).length,
        n = L.squad(S, c).filter((p) => p.p === pos).length;
      return [pos, avg - best(S, c, pos) + (n < NEED[pos] ? 30 : 0) - (n >= MAXP[pos] - 1 ? 20 : 0)];
    }).sort((a, b) => b[1] - a[1]);
  L.need = need;
  const replace = (S, c, pos) => {
    const q = L.squad(S, c).filter((p) => p.p === pos),
      low = q.length < Math.max(1, NEED[pos]);
    if (!low && rnd(S) < 0.5) {
      news(S, `${L.name(c)} are looking for a new ${FL.POS_NAME[pos].toLowerCase()}.`, 'rumour');
      return;
    }
    const f = S.ps.filter((p) => p.c < 0 && p.p === pos).sort((a, b) => L.ovr(b) - L.ovr(a));
    for (const p of f.slice(0, 3)) {
      const s = L.value(p);
      if (!L.legal(S, c, p, s)) {
        move(S, p, c, s, 2);
        news(S, `${L.name(c)} replace him with ${last(p)} (${L.ovr(p)}).`, 'move');
        return;
      }
    }
  };
  const quiet = (S) => {
    if (rnd(S) < 0.45) {
      const p = pick(
        S,
        S.ps.filter((x) => x.c >= 0 && x.c !== S.me && L.ovr(x) >= 83)
      );
      const c = pick(
        S,
        L.clubs(S).filter((i) => i !== p.c)
      );
      news(
        S,
        pick(S, [
          `${L.name(c)} are watching ${last(p)}.`,
          `${last(p)} has not agreed a new deal with ${L.name(p.c)}.`,
          `${L.name(p.c)} want to keep ${last(p)} long term.`
        ]),
        'rumour'
      );
    }
  };
  // ---- one week of business for the computer clubs, then offers for the user's players
  const market = (S) => {
    for (const c of shuffle(S, L.clubs(S))) {
      if (c === S.me && !S.hero) continue;
      if (rnd(S) > 0.8) continue;
      const n = need(S, c)[rnd(S) < 0.7 ? 0 : 1];
      if (n[1] < 1) continue;
      const cur = best(S, c, n[0]);
      const l = S.ps
        .filter(
          (p) =>
            p.c !== c &&
            p.p === n[0] &&
            !(p.i === S.hero) &&
            !(p.c === S.me && !S.hero) &&
            L.ovr(p) >= cur + 1 &&
            !L.legal(S, c, p, L.value(p))
        )
        .sort((a, b) => L.ovr(b) - L.ovr(a));
      for (const p of l.filter(() => rnd(S) < 0.6).slice(0, 4)) {
        const sal = Math.round((L.value(p) * (1.02 + rnd(S) * 0.3)) / 10) * 10;
        if (L.bid(S, p, c, sal, years(S, p)).ok) break;
        if (rnd(S) < 0.2) news(S, `${L.name(c)} missed out on ${last(p)}.`, 'rumour');
      }
    }
    fill(S);
    if (!S.hero) {
      S.inbox = S.inbox.filter((o) => o.w > 0 && L.P(S, o.p) && L.P(S, o.p).c === S.me);
      S.inbox.forEach((o) => o.w--);
      if (rnd(S) < 0.6 && S.inbox.length < 3) {
        const mine = L.squad(S, S.me).filter((p) => !S.inbox.some((o) => o.p === p.i)),
          p = pick(S, mine),
          o = L.offers(S, p)[0];
        if (o) {
          S.inbox.push({ ...o, p: p.i, w: 1 });
          news(S, `${L.name(o.c)} made an offer for ${last(p)}.`, 'market');
        }
      }
      if (rnd(S) < 0.6 && S.inbox.length < 3)
        for (const p of shuffle(
          S,
          L.squad(S, S.me).filter((x) => !S.inbox.some((o) => o.p === x.i))
        ).slice(0, 5)) {
          const o = L.wants(S, p);
          if (!o) continue;
          S.inbox.push({ ...o, p: p.i, w: 1 });
          news(S, `${L.name(o.c)} want to sign ${last(p)}.`, 'market');
          break;
        }
    }
  };
  // clubs that would take one of your players, each with a player to send back or cap space only
  L.offers = (S, p) => {
    if (p.go !== undefined) return [];
    const v = L.value(p),
      o = L.ovr(p);
    return shuffle(
      S,
      L.clubs(S).filter((c) => c !== p.c)
    )
      .map((c) => {
        if (o < best(S, c, p.p) - 3) return null;
        const mine = L.capUsed(S, S.me),
          spare = L.squad(S, c)
            .filter((x) => x.go === undefined)
            .filter((x) => !L.nine(S, c).includes(x) || L.ovr(x) < o - 3)
            .filter((x) => {
              const r = L.value(x) / v;
              return (
                r > 0.3 &&
                r < 0.95 &&
                mine - p.s + x.s <= L.CAP &&
                L.capUsed(S, c) - x.s + v <= L.CAP &&
                L.squad(S, S.me).filter((y) => y !== p && y.p === x.p).length < MAXP[x.p] &&
                !(x.p === p.p ? 0 : L.squad(S, c).filter((y) => y.p === p.p).length >= MAXP[p.p])
              );
            })
            .sort((a, b) => L.value(b) - L.value(a))[0];
        if (spare) return { c, back: spare.i };
        return L.legal(S, c, p, v) ? null : { c, back: 0 };
      })
      .filter(Boolean)
      .slice(0, 3);
  };
  // a club that wants to sign one of your players outright. He has already said yes, so the answer is up to the user
  L.wants = (S, p) => {
    if (p.go !== undefined) return null;
    const o = L.ovr(p);
    for (const c of shuffle(
      S,
      L.clubs(S).filter((x) => x !== p.c)
    )) {
      if (o < best(S, c, p.p) - 3) continue;
      const s = Math.round((L.value(p) * (1.02 + rnd(S) * 0.3)) / 10) * 10,
        y = years(S, p);
      if (!L.legal(S, c, p, s) && rnd(S) < L.playerSays(S, p, c, s, y)) return { c, back: 0, s, y };
    }
    return null;
  };
  // back: the player who comes the other way, 0 for none. deal: the salary and years when the club signs him outright
  L.trade = (S, p, c, back, deal) => {
    const x = back ? L.P(S, back) : null;
    if (x && x.c !== c) return 'That offer is gone';
    if (!x && L.squad(S, S.me).length <= L.MIN) return `You need at least ${L.MIN} players`;
    const bad = deal && L.legal(S, c, p, deal.s);
    if (bad) return `${L.name(c)} pulled out: ${bad[0].toLowerCase()}${bad.slice(1)}`;
    const me = p.c,
      v = L.value(p);
    p.c = c;
    p.s = deal ? deal.s : v;
    p.y = deal ? deal.y : 2;
    p.num = freeNum(S, c, p);
    p.m = 70;
    if (x) {
      x.c = me;
      x.num = freeNum(S, me, x);
      x.m = Math.max(x.m, 62);
      x.y = Math.max(1, x.y);
    }
    S.inbox = S.inbox.filter((o) => o.p !== p.i && (!back || o.back !== back));
    news(
      S,
      x
        ? `${last(p)} goes to ${L.name(c)}, ${last(x)} comes back.`
        : deal
          ? `${last(p)} signs with ${L.name(c)} for ${deal.y} year${deal.y > 1 ? 's' : ''}.`
          : `${last(p)} leaves for ${L.name(c)}.`,
      'move'
    );
    return '';
  };
  const fill = (S) => {
    L.clubs(S).forEach((c) => {
      if (c === S.me && !S.hero && L.squad(S, c).length >= L.MIN) return;
      for (let k = 0; k < 24; k++) {
        const q = L.squad(S, c),
          miss = POS.find((pos) => q.filter((p) => p.p === pos).length < Math.max(1, NEED[pos]));
        if (!miss && q.length >= L.MIN + (c === S.me && !S.hero ? 0 : 1)) return;
        const pos = miss || need(S, c)[0][0],
          room = L.CAP - L.capUsed(S, c);
        let p = S.ps.filter((x) => x.c < 0 && x.p === pos && L.value(x) <= room).sort((a, b) => L.ovr(b) - L.ovr(a))[0];
        if (!p) {
          p = gen(S, pos, 19 + Math.floor(rnd(S) * 3), 67 + rnd(S) * 5);
          S.ps.push(p);
        }
        if (q.length >= L.MAX) return;
        move(S, p, c, Math.min(L.value(p), Math.max(80, room)), 2);
      }
    });
  };
  L.week = (S) => {
    market(S);
    S.no = {};
    S.pw--;
    if (S.pw <= 0) {
      S.phase = 'origin';
      S.r = 1;
      const [h, a] = L.originOf(S);
      news(S, `The market is closed. State of Origin is next: ${FL.ORIGIN[h].name} v ${FL.ORIGIN[a].name}.`, 'origin');
    }
  };
  // ---- end of the year: grow, age, retire, expire, new juniors
  L.endYear = (S) => {
    const gone = [],
      up = [];
    S.year++;
    const join = S.year >= 2028 && !S.chiefs;
    if (join) S.chiefs = 1;
    for (const p of S.ps) {
      const o = L.ovr(p),
        av = p.tot.g ? p.tot.pt / p.tot.g : 0,
        f = p.tot.g >= 5 ? cl((av - 9) / 12, -0.5, 1) : -0.2;
      p.g++;
      let d =
        p.g <= 21
          ? 1.6 + rnd(S) * 4
          : p.g <= 24
            ? 0.9 + rnd(S) * 3
            : p.g <= 28
              ? rnd(S) * 2 - 0.4
              : p.g <= 30
                ? rnd(S) * 1.6 - 0.8
                : p.g <= 32
                  ? -rnd(S) * 2
                  : -0.8 - rnd(S) * 2.6;
      if (d > 0) d *= cl((p.pot - o) / 7, 0, 1.3);
      d += f * (p.g <= 30 ? 0.9 : 0.5);
      if (d > 0 && o + d > p.pot) d = Math.max(0, p.pot - o);
      if (p.i === S.hero && d > 0) d = 0;
      p.a = p.a.map((v, i) => cl(Math.round(v + d + (rnd(S) - 0.5) * 1.2 - (p.g >= 31 && i < 2 ? 0.8 : 0)), 30, 99));
      p.y--;
      if (L.ovr(p) - o >= 3 && p.c === S.me) up.push(`${last(p)} +${L.ovr(p) - o}`);
    }
    S.ps = S.ps.filter((p) => {
      const q =
        p.i !== S.hero &&
        p.go === undefined &&
        ((p.g >= 33 && rnd(S) < 0.22 + (p.g - 33) * 0.17) ||
          (p.g >= 30 && L.ovr(p) < 71 && rnd(S) < 0.5) ||
          (p.c < 0 && L.ovr(p) < 70 && p.g > 23));
      if (q && (L.ovr(p) >= 83 || p.c === S.me)) gone.push(p);
      return !q;
    });
    season(S);
    for (const p of gone) news(S, `${p.n} retires at ${p.g}.`, 'club');
    if (up.length && !S.hero) news(S, `Players on the rise: ${up.slice(0, 5).join(', ')}.`, 'club');
    if (join) chiefs(S);
    confirmed(S);
    if (join) chiefsCap(S);
    for (const p of S.ps.filter((x) => x.c >= 0 && x.y <= 0)) {
      const c = p.c;
      if (p.i === S.hero) {
        p.y = 0;
        continue;
      }
      if (c === S.me && !S.hero) {
        p.c = -1;
        p.s = 0;
        news(S, `${last(p)} is out of contract and leaves the club.`, 'club');
        continue;
      }
      const v = L.value(p);
      if (!L.legal(S, c, p, v) && rnd(S) < 0.45 + L.importance(S, p) * 0.5) {
        p.s = v;
        p.y = 1 + Math.floor(rnd(S) * 4);
      } else {
        p.c = -1;
        p.s = 0;
        if (L.ovr(p) >= 85) news(S, `${last(p)} (${L.ovr(p)}) leaves ${L.name(c)} and is a free agent.`, 'move');
      }
    }
    for (let i = 0; i < 20; i++) S.ps.push(gen(S, POS[i % 6], 18 + Math.floor(rnd(S) * 3), 67 + rnd(S) * 10));
    const fa = S.ps.filter((p) => p.c < 0).sort((a, b) => L.ovr(b) - L.ovr(a));
    if (fa.length > 70) {
      const cut = new Set(fa.slice(70).map((p) => p.i));
      S.ps = S.ps.filter((p) => !cut.has(p.i));
    }
    fill(S);
    for (const c of L.clubs(S)) {
      let guard = 0;
      while (L.capUsed(S, c) > L.CAP && guard++ < 20) {
        const q = L.squad(S, c)
          .filter((p) => p.i !== S.hero)
          .sort((a, b) => L.importance(S, a) - L.importance(S, b))[0];
        q.c = -1;
        q.s = 0;
      }
    }
    news(S, `The ${S.year} pre-season market is open.`, 'market');
    const j = S.ps.filter((p) => p.c < 0 && p.g <= 20).sort((a, b) => b.pot - a.pot)[0];
    if (j) news(S, `Scouts like ${j.n}, a ${j.g}-year-old ${FL.POS_NAME[j.p].toLowerCase()} without a club.`, 'rumour');
    if (join) {
      const now = L.when(S),
        hot = S.news.filter(
          (x) => x.w === now && (x.t.startsWith('The Tasmania Devils join') || x.t.includes(`arrives at ${L.name(S.me)} `))
        );
      S.news = [...hot, ...S.news.filter((x) => !hot.includes(x))];
    } // the big news first
  };
  // ---- Player Career
  L.COST = (v) => (v < 75 ? 4 : v < 85 ? 7 : v < 92 ? 12 : 20);
  L.makeHero = (S, o) => {
    const p = gen(S, o.pos, 18, 75);
    Object.assign(p, {
      n: o.name,
      st: o.st,
      k: { cm: FL.HEIGHT[o.pos], ...o.look },
      c: S.me,
      s: 150,
      y: 2,
      pot: 99,
      t: o.trait || '',
      num: freeNum(S, S.me, { num: 20 }),
      gen: 0
    });
    for (const q of L.squad(S, S.me)
      .filter((x) => x.p === o.pos)
      .slice(MAXP[o.pos] - 1))
      q.c = -1;
    S.ps.push(p);
    S.hero = p.i;
    S.trust = 0;
    S.xp = 0;
    S.hof = [];
    S.car = { g: 0, gl: 0, clubs: [S.me], org: 0, prem: 0 };
    return p;
  };
  L.hero = (S) => L.P(S, S.hero);
  L.role = (S) => {
    const h = L.hero(S);
    h.boost = S.trust;
    const n = L.nine(S, S.me),
      k = n.indexOf(h);
    if (k >= 0) return { start: true, k, nine: n };
    const slot = FL.SLOTS.map((s, i) => [s, i])
        .filter(([s]) => s === h.p)
        .pop()[1],
      b = n.slice();
    b[slot] = h;
    return { start: false, k: slot, nine: b, over: n[slot] };
  };
  L.heroDone = (S, s, won, played) => {
    const h = L.hero(S),
      v = s ? L.pts(s) : 0,
      xp = Math.round((9 + Math.max(0, v)) * (won ? 1.1 : 1) * (played ? 1 : 0.6));
    S.xp += xp;
    S.trust = cl(S.trust + (v > 14 ? 1.1 : v > 7 ? 0.4 : -0.5), -2, 6);
    S.car.g++;
    if (s) S.car.gl += s.gl;
    return { xp, v };
  };
  L.heroOffers = (S) => {
    const h = L.hero(S),
      v = L.value(h),
      o = L.ovr(h),
      l = shuffle(
        S,
        L.clubs(S).filter((c) => c !== S.me)
      )
        .filter((c) => o >= best(S, c, h.p) - 9 && !L.legal(S, c, h, v))
        .slice(0, 3)
        .map((c) => ({ c, s: Math.round((v * (0.95 + rnd(S) * 0.35)) / 10) * 10, y: 1 + Math.floor(rnd(S) * 3) }));
    if (h.y <= 1 || S.phase === 'pre') {
      const room = L.CAP - L.capUsed(S, S.me) + h.s;
      l.unshift({ c: S.me, s: Math.max(80, Math.min(room, Math.round((v * (0.95 + S.trust * 0.02)) / 10) * 10)), y: 2 });
    }
    S.hof = l;
    return l;
  };
  L.heroSign = (S, i) => {
    const o = S.hof[i],
      h = L.hero(S),
      bad = L.legal(S, o.c, h, o.s);
    if (bad) return bad;
    const from = h.c;
    move(S, h, o.c, o.s, o.y);
    h.y = o.y;
    if (from !== o.c) {
      S.me = o.c;
      S.trust = 1;
      S.car.clubs.push(o.c);
      news(S, `You sign with ${L.name(o.c)} for ${o.y} year${o.y > 1 ? 's' : ''}.`, 'club');
    } else news(S, `You stay at ${L.name(o.c)} for ${o.y} more year${o.y > 1 ? 's' : ''}.`, 'club');
    S.hof = [];
    return '';
  };
  L.word = (v) => (v >= 0.8 ? 'Very likely' : v >= 0.55 ? 'Likely' : v >= 0.3 ? 'Maybe' : v >= 0.12 ? 'Unlikely' : 'Very unlikely');
  L.last = last;
  L.rnd = rnd;
  L.POS = POS;
  return L;
})();
