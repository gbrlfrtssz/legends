// The match: futevolei rules, ball, four players and the computer. No drawing here, so it also runs in tests.
// Court 16 x 8 m, net at x = 8. A side has three touches, never two in a row by the same player, and no hands.
(() => {
  const G = 9.8,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    D = Math.hypot,
    nm = (r) => cl(0.8 + (r - 90) * (r < 70 ? 0.012 : 0.0075), 0, 1);
  // Each level is a set of dials, like in Footy Legends. Only matches with a person in them use it.
  // skill: how clean the rivals' touches are. spd, mate: running speed of the rivals and of your partner. react: how long the rivals take to move (lower is quicker).
  // read: how well they find the open sand. trick: how often they drop it or attack on the second touch. dive: how often they throw themselves at a ball. srv: how hard they serve. win: how wide your timing window is.
  const DIFF = {
      Easy: { skill: -0.09, spd: 0.96, mate: 1.03, react: 1.3, read: 0.7, trick: 0.6, dive: 0.75, srv: -0.08, win: 1.2 },
      Normal: { skill: -0.015, spd: 1.01, mate: 1, react: 1, read: 1.15, trick: 1.1, dive: 1, srv: 0, win: 1 },
      Hard: { skill: 0.01, spd: 1.03, mate: 0.99, react: 0.88, read: 1.4, trick: 1.5, dive: 1.1, srv: 0.04, win: 0.93 }
    },
    EVEN = { skill: 0, spd: 1, mate: 1, react: 1, read: 1, trick: 1, dive: 1, srv: 0, win: 1 };
  SL.Match = class {
    // teams: [{name, two:[player, player]}], toPts, best, level, lock (0 or 1: the only player you control), from {sets, pts}, auto (help with running)
    constructor(o) {
      this.o = o;
      this.r = FL.rng(o.seed || 1);
      this.net = 2.2;
      this.teams = o.teams;
      this.toPts = o.toPts || 7;
      this.best = o.best || 3;
      this.lock = o.lock;
      this.human = !o.sim;
      this.df = this.human ? DIFF[o.level] || DIFF.Normal : EVEN;
      this.sets = o.from ? [...o.from.sets] : [0, 0];
      this.pts = o.from ? [...o.from.pts] : [0, 0];
      this.done = [];
      this.srvN = [0, 0];
      this.heat = [0, 0];
      this.fire = [0, 0];
      this.streak = [0, 0];
      this.serving = o.first ?? (this.r() < 0.5 ? 0 : 1);
      this.first = this.serving;
      this.events = [];
      this.t = 0;
      this.over = false;
      this.ctl = -1;
      this.touch = [0, 0];
      this.stats = [{}, {}];
      this.tot = [0, 1].map(() => ({ shark: 0, head: 0, drop: 0, ace: 0, err: 0, dig: 0 }));
      this.p = [];
      for (const t of [0, 1])
        for (const k of [0, 1])
          this.p.push({
            i: t * 2 + k,
            t,
            k,
            d: o.teams[t].two[k],
            x: 0,
            y: 0,
            z: 0,
            vx: 0,
            vy: 0,
            tx: 0,
            ty: 0,
            face: t ? -1 : 1,
            pose: 'ready',
            pt: 0,
            j: null,
            delay: 0,
            stam: 100
          });
      this.b = { x: 0, y: 0, z: 0, live: false, spin: 0 };
      this.setup(true);
    }
    ev(e, q = {}) {
      this.events.push({ e, ...q });
    }
    rnd(a, b) {
      return a + (b - a) * this.r();
    }
    W(t, u, v) {
      return t ? [16 - u, 8 - v] : [u, v];
    } // u metres from own back line, v from own left side
    U(t, x, y) {
      return t ? [16 - x, 8 - y] : [x, y];
    }
    team(t) {
      return this.p.slice(t * 2, t * 2 + 2);
    }
    mate(p) {
      return this.p[p.i ^ 1];
    }
    sk(p, a) {
      const f = this.fire[p.t] > 0 ? 0.07 : 0,
        h = p.t === 1 ? this.df.skill : 0;
      return nm(p.d.a[a]) + f + h - (100 - p.stam) * 0.0014;
    }
    st(d, t) {
      return (
        this.stats[t][d.num] ||
        (this.stats[t][d.num] = { d, pts: 0, shark: 0, head: 0, drop: 0, att: 0, ace: 0, dig: 0, good: 0, ast: 0, err: 0 })
      );
    }
    mine(p) {
      return this.human && !!p && p.t === 0 && (this.lock === undefined || this.lock === p.k);
    }
    say(p, pose, t = 0.35, an) {
      p.pose = pose;
      p.pt = p.pt0 = t;
      p.an = an ? { x: this.b.x, y: this.b.y, z: this.b.z } : null;
    } // an: where foot, chest or head meets the ball
    go(p, u, v, delay = 0) {
      [p.tx, p.ty] = this.W(p.t, u, v);
      p.delay = delay;
    }
    home(p) {
      return [2.9, p.k ? 5.9 : 2.1];
    }
    setup(jump) {
      const s = this.serving;
      this.phase = 'serve';
      this.tm = 0;
      this.sv = null;
      this.charge = undefined;
      this.touch = [0, 0];
      this.last = null;
      this.n = null;
      this.fl = null;
      this.pressT = null;
      this.kind = null;
      this.rally = 0;
      this.server = this.p[s * 2 + (this.srvN[s] % 2)];
      for (const p of this.p) {
        this.go(p, ...(p === this.server ? [-1.2, 3.85] : this.home(p)));
        if (p.t === s && p !== this.server) p.tx = this.W(s, 4.6, 0)[0];
        if (jump) {
          p.x = p.tx;
          p.y = p.ty;
          p.vx = p.vy = 0;
        }
        p.j = null;
        p.z = 0;
        p.pose = 'idle';
        p.pt = 0;
        p.down = 0;
        p.vmax = 0;
        p.cele = null;
        p.slide = 0;
        p.stam = Math.min(100, p.stam + 3);
      }
      this.b.live = false;
      this.ctl = this.lock !== undefined ? this.lock : s === 0 ? this.server.i : 0;
      this.ev('ready', { t: s });
    }
    // ball flight from where it is to a point in T seconds, under gravity. A ball that must cross the net gets the time it needs to clear it
    fly(x, y, z, T, plan) {
      const b = this.b;
      if (plan.type === 'rec' && (b.x - 8) * (x - 8) < 0) {
        const u = (8 - b.x) / (x - b.x);
        for (let i = 0; i < 60; i++) {
          const vz = (z - b.z + (G / 2) * T * T) / T,
            t = u * T;
          if (b.z + vz * t - (G / 2) * t * t > this.net + 0.16) break;
          T += 0.03;
        }
      }
      this.fl = { x0: b.x, y0: b.y, z0: b.z, x1: x, y1: y, z1: z, T, t: 0, vz: (z - b.z + (G / 2) * T * T) / T, fast: plan.fast };
      b.live = true;
      this.n = plan;
      this.pressT = null;
      this.kind = null;
    }
    at(t) {
      const f = this.fl,
        u = t / f.T;
      return [f.x0 + (f.x1 - f.x0) * u, f.y0 + (f.y1 - f.y0) * u, f.z0 + f.vz * t - (G / 2) * t * t];
    }
    left() {
      return this.fl ? this.fl.T - this.fl.t : 9;
    }
    inC(x, y) {
      return x >= -0.1 && x <= 16.1 && y >= -0.1 && y <= 8.1;
    }
    jump(p, h, dur = 0.7) {
      if (p.j) return;
      p.j = { t: 0, h: h * (0.92 + this.sk(p, 'spd') * 0.12), dur };
      p.stam = Math.max(0, p.stam - 2.2);
    }
    // where your stick points on the other side: right on the stick is always right on the screen
    aim(inp, deep = 3.9) {
      return [cl(deep - inp.mx * 3, 0.5, 7.2), cl(4 - inp.my * 3.5, 0.4, 7.6)];
    }

    serveHit(p, pow, inp, over) {
      const t = p.t,
        o = 1 - t,
        k = this.sk(p, 'srv'),
        b = this.b;
      let q = cl(pow, 0, 1),
        tu,
        tv,
        bad = '';
      if (this.mine(p)) {
        if (over) bad = 'out';
        if (pow < 0.2) bad = 'net';
        if (Math.abs(inp.mx) + Math.abs(inp.my) > 0.3) {
          [tu, tv] = this.aim(inp, 3.4);
          const e = 0.25 + (1 - k) * 0.8;
          tu += this.rnd(-e, e);
          tv += this.rnd(-e, e);
        } else {
          tv = this.rnd(1.2, 6.8);
          tu = this.rnd(1.6, 4.4);
        }
        if (!bad && this.r() < 0.012 + Math.max(0, pow - 0.93) * 2 * (1.2 - k)) bad = 'out';
      } else {
        tv = this.rnd(0.7, 7.3);
        tu = this.rnd(0.9, 4.6);
        q = cl(this.rnd(0.4, 0.92) + k * 0.1 + (t ? this.df.srv : 0), 0, 1);
        if (this.r() < 0.035 + q * q * 0.11 * (1.25 - k)) bad = this.r() < 0.4 ? 'net' : 'out';
      }
      this.last = { p, t, kind: 'serve' };
      this.st(p.d, t);
      [b.x, b.y] = this.W(t, -0.25, 4);
      b.z = 0.45;
      this.say(p, 'serve', 0.4, 1);
      this.ev('servehit', { p, q });
      if (bad === 'net') {
        const [x, y] = this.W(t, 7.93, cl(tv, 1, 7));
        return this.fly(x, y, this.net - 0.45, 0.95, { type: 'net', t });
      }
      if (bad === 'out') tu = -1.1 - this.r();
      const [x, y] = this.W(o, tu, tv);
      this.fly(x, y, 1.25, 1.62 - q * 0.5, { type: 'rec', t: o, diff: 0.08 + q * (0.26 + k * 0.16), src: 'serve', fast: q > 0.75 });
      this.assign(o);
    }
    // who plays a ball coming down on side t
    assign(t, react = 0) {
      const n = this.n,
        f = this.fl,
        out = !this.inC(f.x1, f.y1);
      let best = null,
        bs = 1e9;
      for (const p of this.team(t)) {
        const d = D(p.x - f.x1, p.y - f.y1),
          s = d / this.v(p) + (p.j ? 0.3 : 0) + (p.down > 0 ? p.down + 0.2 : 0) - this.sk(p, 'rec') * 0.12;
        if (s < bs) {
          bs = s;
          best = p;
        }
      }
      n.who = best;
      n.out = out;
      if (out && (!this.mine(best) ? this.r() < 0.8 : true)) n.leave = true;
      if (n.leave && !this.mine(best)) return;
      best.tx = cl(f.x1 - (t ? -1 : 1) * 0.25, -3, 19);
      best.ty = cl(f.y1, -2, 10);
      best.delay = react * (t ? this.df.react : 1) * (1.3 - this.sk(best, 'rec') * 0.7);
      best.vmax = 0;
      if (t === 0 && this.lock === undefined) this.ctl = best.i;
      const m = this.mate(best);
      this.go(m, 5.6, this.U(t, m.x, m.y)[1] * 0.5 + 2, 0.25);
    }
    v(p) {
      return p.vmax || (4.1 + this.sk(p, 'spd') * 1.55) * (p.t ? this.df.spd : p.i === this.ctl ? 1 : this.df.mate);
    }
    receive() {
      const n = this.n,
        p = n.who,
        t = n.t,
        b = this.b,
        me = this.mine(p);
      if (n.leave && !(me && this.pressT !== null)) return this.floor();
      const d = D(p.x + (t ? -0.25 : 0.25) - b.x, p.y - b.y),
        k = this.sk(p, 'rec'),
        press = me && this.pressT !== null ? Math.abs(this.pressT) / this.df.win : null,
        auto = !me || this.o.auto !== false;
      let dive = false,
        perf = false;
      if (p.z > 0.4 || p.down > 0) return this.floor();
      if (d > 0.85 + k * 0.2) {
        const far = 1.54 + k * 0.58 + (me && n.dive ? 0.5 : 0);
        if (d < far && (me ? n.dive || (auto && this.r() < 0.35 + k * 0.35) : this.r() < (0.4 + k * 0.5) * (t ? this.df.dive : 1)))
          dive = true;
        else return this.floor();
      }
      let q = 0.42 + k * 0.56 - n.diff * 0.72 + this.rnd(-0.15, 0.15) - Math.max(0, d - 0.4) * 0.2 - (dive ? 0.12 : 0);
      if (press !== null) {
        if (press < 0.09) {
          q += 0.16;
          perf = true;
        } else if (press < 0.18) q += 0.07;
      }
      const s = this.st(p.d, t);
      this.touch[t] = 1;
      this.touch[1 - t] = 0;
      this.rally++;
      if (dive) {
        p.face = b.x >= p.x ? 1 : -1;
        b.z = 0.42;
      }
      this.say(p, dive ? 'dive' : b.z > 1.1 ? 'chest' : 'thigh', dive ? 0.75 : 0.42, 1);
      if (dive) p.down = 0.7;
      if (q < 0.05) {
        const a = this.r() * 6.3;
        this.ev('shank', { p });
        this.last = { ...this.last, shank: p };
        return this.fly(b.x + Math.cos(a) * this.rnd(2.5, 4.5), b.y + Math.sin(a) * this.rnd(3, 4.5), 0.1, 0.95, { type: 'floor', t });
      }
      if (n.src !== 'serve' && n.src !== 'over') {
        s.dig++;
        this.tot[t].dig++;
      }
      if (q > 0.6) s.good++;
      this.ev('bump', { p, q, perf, dive, src: n.src, hard: n.diff > 0.45 });
      if (perf) this.heatUp(t, 4);
      if (q < 0.14 && this.r() < 0.5) return this.over_(p, 'over');
      const e = (1 - cl(q, 0, 1)) * 2.7,
        a = this.r() * 6.3,
        m = this.mate(p),
        side = p.k ? 5 : 3,
        [x, y] = this.W(t, cl(6.1 + Math.cos(a) * e * 0.8 - e * 0.4, 1.5, 7.2), cl(side + Math.sin(a) * e, 0.4, 7.6));
      this.fly(x, y, 0.8, 1.32 + (n.diff > 0.4 ? 0.1 : 0), { type: 'set', t, q, who: m, rec: p });
      m.tx = x - (t ? -0.55 : 0.55);
      m.ty = y;
      m.delay = 0;
      m.vmax = this.v(m) * 1.16;
      this.defend(1 - t);
      if (t === 0 && this.lock === undefined) this.ctl = m.i;
    }
    over_(p, src) {
      const o = 1 - p.t,
        [x, y] = this.W(o, this.rnd(2.4, 6.2), this.rnd(1.2, 6.8));
      this.last = { p, t: p.t, kind: 'over' };
      this.fly(x, y, 1.25, 1.35, { type: 'rec', t: o, diff: 0.02, src });
      this.assign(o);
    }
    defend(t) {
      for (const p of this.team(t)) if (!(p.down > 0)) this.go(p, ...this.home(p), 0.1);
    }
    setBall() {
      const n = this.n,
        p = n.who,
        t = n.t,
        b = this.b,
        d = D(p.x + (t ? -0.55 : 0.55) - b.x, p.y - b.y),
        k = this.sk(p, 'set'),
        me = this.mine(p),
        press = me && this.pressT !== null ? Math.abs(this.pressT) / this.df.win : null;
      if (d > 1.9 || (p.down > 0 && d > 0.8)) return this.floor();
      this.touch[t] = 2;
      if (p.vmax) p.vmax = 0;
      const u0 = this.U(t, b.x, b.y)[0];
      if (
        (me && this.kind && this.kind !== 'shark') ||
        (!me && this.human !== undefined && n.q > 0.5 && u0 > 5 && this.r() < 0.07 * (t ? this.df.trick : 1))
      ) {
        this.say(p, 'set', 0.4, 1);
        this.st(p.d, t).att++;
        return this.strike(p, me ? this.kind : 'drop', { tq: press !== null ? cl(1.1 - press / 0.25, 0.2, 1) : 0.5, q: n.q, second: true });
      } // attacks on the second touch
      let q = 0.38 + k * 0.42 + n.q * 0.24 - Math.max(0, d - 0.5) * 0.2 + this.rnd(-0.1, 0.1),
        perf = false;
      if (press !== null && press < 0.1) {
        q += 0.16;
        perf = true;
        this.heatUp(t, 3);
      }
      q = cl(q, 0, 1);
      this.say(p, 'set', 0.42, 1);
      this.setter = p;
      const h = this.mate(p),
        inp = this.inp || {},
        [, hv] = this.U(t, h.x, h.y);
      let v = cl(hv * 0.55 + 1.8, 1.2, 6.8);
      if (me && Math.abs(inp.my) > 0.3) v = cl(4 + inp.my * 2.9, 0.9, 7.1);
      else if (!me) v = cl(v + this.rnd(-1.4, 1.4), 1, 7);
      const off = (1 - q) * 1.1,
        u = cl(7.3 - this.r() * off * 1.4, 4.6, 7.45),
        [x, y] = this.W(t, u, cl(v + this.rnd(-off, off), 0.5, 7.5)),
        dist = D(h.x - x, h.y - y),
        T = Math.max(1.12, dist / (this.v(h) * 1.15) + 0.12);
      this.fly(x, y, 2.5, T, { type: 'att', t, who: h, q });
      this.ev('set', { p, h, perf });
      const w = this.U(t, x, y);
      this.go(h, w[0] - 0.62, w[1], 0);
      h.vmax = Math.max(6.6, (dist / T) * 1.36);
      h.down = 0;
      h.runup = true;
      if (t === 0 && this.lock === undefined) this.ctl = h.i;
      if (!this.mine(h)) {
        const s = this.sk(h, 'shk'),
          g = this.sk(h, 'hed'),
          c = this.r();
        const dr = 0.1 * (t ? this.df.trick : 1);
        this.plan = c < dr ? 'drop' : c < dr + (1 - dr) * cl(0.46 + (s - g) * 3.2 + (q - 0.55) * 0.8, 0.08, 0.95) ? 'shark' : 'head';
      }
      // the other side reads the play: one goes a little short, the other stays deep behind the ball
      const D2 = this.team(1 - t),
        dv = 8 - w[1],
        near = D2.reduce((a, c) => (Math.abs(this.U(1 - t, a.x, a.y)[1] - dv) < Math.abs(this.U(1 - t, c.x, c.y)[1] - dv) ? a : c));
      for (const r of D2)
        if (!(r.down > 0)) {
          const hm = this.home(r);
          r === near
            ? this.go(r, 3.4 + this.rnd(-0.5, 0.7), hm[1] * 0.7 + dv * 0.3, 0.15)
            : this.go(r, 2.6 + this.rnd(-0.5, 0.5), hm[1], 0.15);
        }
      this.go(p, 4.4, this.U(t, p.x, p.y)[1] * 0.6 + 1.6, 0.3);
      if (1 - t === 0 && this.lock === undefined) this.ctl = near.i;
    }
    attack() {
      const n = this.n,
        p = n.who,
        me = this.mine(p);
      p.runup = false;
      p.vmax = 0;
      if (D(p.x - this.b.x, p.y - this.b.y) > 1.9) return this.floor();
      this.touch[n.t] = 3;
      this.st(p.d, n.t).att++;
      let kind = me ? this.kind || 'soft' : this.plan,
        tq = me
          ? this.pressT === null
            ? 0.1
            : cl(1.12 - Math.abs(this.pressT) / this.df.win / 0.25, 0.05, 1)
          : cl(0.42 + this.sk(p, kind === 'head' ? 'hed' : 'shk') * 0.42 + this.rnd(-0.24, 0.24), 0, 1);
      if (
        kind === 'shark' &&
        (this.fire[p.t] > 0 || (n.q < 0.32 && this.sk(p, 'shk') > 0.82)) &&
        this.r() < (this.fire[p.t] > 0 ? 0.75 : 0.35)
      )
        kind = 'bike';
      this.say(p, kind === 'bike' ? 'bike' : kind === 'shark' ? 'shark' : kind === 'head' || kind === 'soft' ? 'head' : 'shark', 0.36, 1);
      this.strike(p, kind, { tq, q: n.q });
    }
    strike(p, kind, { tq, q, second }) {
      const t = p.t,
        o = 1 - t,
        b = this.b,
        me = this.mine(p),
        foot = kind === 'shark' || kind === 'bike',
        k = this.sk(p, kind === 'head' ? 'hed' : 'shk'),
        inp = this.inp || { mx: 0, my: 0 },
        stick = me && (Math.abs(inp.mx) > 0.25 || Math.abs(inp.my) > 0.25);
      this.last = { p, t, kind, ast: second ? null : this.setter };
      if (kind === 'soft') {
        this.ev('soft', { p });
        return this.over_(p, 'over');
      }
      const rd = t ? this.df.read : 1,
        hole = (a, c, N) => {
          let bs = -1,
            g;
          N = Math.max(1, Math.round(N * rd));
          for (let i = 0; i < N; i++) {
            const w = [this.rnd(a, c), this.rnd(0.5, 7.5)],
              [X, Y] = this.W(o, ...w),
              m = Math.min(...this.team(o).map((r) => D(r.x - X, r.y - Y))) + (this.r() * 0.9) / rd;
            if (m > bs) {
              bs = m;
              g = w;
            }
          }
          return g;
        };
      if (kind === 'drop') {
        let [tu, tv] = hole(6.1, 7.2, 3);
        if (stick && Math.abs(inp.my) > 0.25) tv = cl(4 - inp.my * 3.3, 0.5, 7.5);
        const e = (1 - tq) * 1.1;
        const [x, y] = this.W(o, cl(tu + this.rnd(-e, e * 0.3), 4, 7.5), cl(tv + this.rnd(-e, e), 0.3, 7.7));
        if (this.r() < 0.03 + (1 - tq) * 0.1) return this.netted(p);
        this.fly(x, y, 0.5, 0.8, { type: 'rec', t: o, diff: 0.3, src: 'drop' });
        this.assign(o, second ? 0.42 : 0.34);
        return this.ev('drop', { p });
      }
      const P = cl(
        0.1 +
          k * 0.42 +
          tq * 0.38 +
          q * 0.16 +
          (kind === 'bike' ? 0.14 : foot ? 0.06 : -0.12) -
          (second ? 0.16 : 0) +
          (me && this.lock !== undefined ? 0.05 : 0),
        0,
        1.15
      );
      let [tu, tv] = hole(0.8, 6.2, 2 + Math.round(k * 4));
      if (stick) {
        [tu, tv] = this.aim(inp);
        const e = (1 - tq) * 0.9;
        tu += this.rnd(-e, e);
        tv += this.rnd(-e, e);
      }
      this.ev('spike', { p, tq, P, me, kind, perf: me && tq > 0.82 });
      if (me && tq > 0.82) this.heatUp(0, 7);
      const er = (foot ? 0.03 : 0.015) + (1 - tq) * (foot ? 0.16 : 0.09) + (1 - q) * (foot ? 0.08 : 0.04) + (second ? 0.04 : 0);
      if (this.r() < er) {
        if (this.r() < 0.45) return this.netted(p);
        if (this.r() < 0.5) tu = -0.5 - this.r() * 1.2;
        else tv = tv > 4 ? 8.5 + this.r() : -0.5 - this.r();
      }
      const [x, y] = this.W(o, tu, tv),
        T = cl(D(x - b.x, y - b.y) / (9 + P * 7.4), 0.36, 1.05);
      this.fly(x, y, 0.55, T, { type: 'rec', t: o, diff: 0.24 + P * 0.62, src: 'spike', fast: P > 0.45 });
      this.assign(o, 0.24 + (second ? 0.1 : 0));
    }
    netted(p) {
      const [x] = this.W(p.t, 7.93, 0);
      this.fly(x, this.b.y, this.net - 0.35, 0.2, { type: 'net', t: p.t });
    }
    floor() {
      const n = this.n,
        f = this.fl,
        L = this.last || {},
        W = { serve: 'ACE!', shark: 'SHARK ATTACK!', bike: 'BICYCLE KICK!', head: 'HEADER!', drop: 'DROP SHOT!' };
      let w, why;
      if (n.type === 'net') {
        w = 1 - n.t;
        why = L.kind === 'serve' ? 'SERVE IN THE NET' : 'INTO THE NET';
      } else if (n.type === 'rec' && !this.inC(f.x1, f.y1)) {
        w = n.t;
        why = 'OUT!';
      } else {
        w = 1 - n.t;
        why = (L.t === w && W[L.kind]) || 'POINT';
      }
      const net = n.type === 'net';
      if (!net) this.b.z = 0.11;
      this.point(w, why);
      if (net) this.roll = { vx: (n.t ? 1 : -1) * 0.7, vy: 0, vz: 0 };
    }
    heatUp(t, v) {
      if (this.fire[t] > 0) return;
      this.heat[t] = cl(this.heat[t] + v, 0, 100);
      if (this.heat[t] >= 100) {
        this.heat[t] = 0;
        this.fire[t] = 3;
        this.ev('fire', { t });
      }
    }
    target() {
      return this.toPts;
    }
    point(w, why) {
      const L = this.last || {},
        p = L.p,
        good = L.t === w,
        s = p && this.st(p.d, L.t);
      let who = null;
      if (good && p) {
        who = p;
        s.pts++;
        const k = L.kind === 'bike' ? 'shark' : L.kind === 'serve' ? 'ace' : L.kind;
        if (k in s) {
          s[k]++;
          this.tot[w][k]++;
        }
        if (L.ast && L.ast !== p) this.st(L.ast.d, w).ast++;
      } else if (p) {
        s.err++;
        this.tot[1 - w].err++;
      }
      this.pts[w]++;
      this.streak[w]++;
      this.streak[1 - w] = 0;
      for (const t of [0, 1]) if (this.fire[t] > 0) this.fire[t]--;
      this.heatUp(w, 14 + this.streak[w] * 7);
      this.heat[1 - w] *= 0.75;
      this.phase = 'point';
      this.tm = 0;
      if (w !== this.serving) {
        this.serving = w;
        this.srvN[w]++;
      }
      if (this.fl) {
        const f = this.fl;
        this.roll = { vx: ((f.x1 - f.x0) / f.T) * 0.25, vy: ((f.y1 - f.y0) / f.T) * 0.25, vz: f.fast ? 2.2 : 1.1 };
      }
      // how the pair celebrates: hands, a hug, a slide on the knees, a dance, or a fist and a point
      const star = who || this.p[w * 2 + (this.r() < 0.5 ? 1 : 0)],
        big = who && (this.rally > 4 || /shark|bike|serve/.test(L.kind)),
        c = this.r(),
        kind = c < 0.27 ? 'five' : c < 0.45 ? 'hug' : big && c < 0.68 ? 'knees' : c < 0.84 ? 'dance' : 'pump',
        cu = cl(this.U(w, (this.p[w * 2].x + this.p[w * 2 + 1].x) / 2, 0)[0], 2.2, 5.6),
        cv = cl(this.U(w, 0, (this.p[w * 2].y + this.p[w * 2 + 1].y) / 2)[1], 2, 6),
        gap = kind === 'five' ? 0.42 : kind === 'hug' ? 0.24 : kind === 'dance' ? 0.7 : 1;
      for (const q of this.p) {
        q.runup = false;
        q.vmax = 0;
        if (q.t === w) {
          const lead = q === star,
            sg = q.k ? 1 : -1;
          if (kind === 'knees')
            lead
              ? this.go(q, cu - 1.4, this.W(w, 0, 8)[1] > 4 ? 6.6 : 1.4, 0.05)
              : this.go(q, cu - 0.3, this.W(w, 0, 8)[1] > 4 ? 5.4 : 2.6, 0.35);
          else this.go(q, cu + sg * gap, cv + sg * 0.22, 0.1 + this.r() * 0.2);
          q.cele = { kind: kind === 'knees' && !lead ? 'pump' : kind, lead, t: 0, at: 0 };
          if (!(q.down > 0) && !q.j) q.pt = 0;
        } else {
          q.tx = q.x;
          q.ty = q.y;
          q.cele = { kind: this.r() < 0.45 ? 'hands' : 'sad', t: 0, at: 0, lose: 1 };
        }
      }
      const [a, b] = this.pts,
        end = Math.max(a, b) >= this.toPts && Math.abs(a - b) >= 2;
      this.ev('point', { w, why, who, rally: this.rally, end, kind: L.kind });
      if (end) {
        this.sets[w]++;
        this.done.push([a, b]);
        this.fin = this.sets[w] > this.best / 2;
        this.setEnd = true;
      }
    }
    // ---- one step. inp: mx towards the net, my to the right as your team sees it; a = big button, set, head, drop, dive; hold = big button down
    step(dt, inp = {}) {
      if (this.over) return;
      inp = { mx: 0, my: 0, ...inp };
      this.inp = inp;
      this.t += dt;
      this.tm += dt;
      const b = this.b;
      if (inp.set) inp.a = 1;
      if (this.phase === 'serve') this.serve(dt, inp);
      else if (this.phase === 'rally') this.play(dt, inp);
      else {
        if (this.roll && b.live) {
          b.x += this.roll.vx * dt;
          b.y += this.roll.vy * dt;
          b.z += this.roll.vz * dt;
          this.roll.vz -= G * dt;
          if (b.z < 0.11) {
            b.z = 0.11;
            this.roll.vz *= -0.32;
            this.roll.vx *= 0.5;
            this.roll.vy *= 0.5;
          }
          b.spin += dt * 4;
        } // sand kills the bounce
        if (this.tm > (this.setEnd ? 3.4 : 2.5) || (this.tm > 0.7 && (inp.a || inp.head || inp.drop) && !this.setEnd)) {
          if (this.setEnd) {
            this.setEnd = false;
            if (this.fin) {
              this.over = true;
              this.ev('full');
              return;
            }
            this.pts = [0, 0];
            this.first = 1 - this.first;
            this.serving = this.first;
            this.heat = [0, 0];
            this.fire = [0, 0];
            for (const p of this.p) p.stam = Math.min(100, p.stam + 30);
            this.ev('newset');
            this.setup(true);
          } else this.setup();
        }
      }
      this.run(dt, inp);
    }
    serve(dt, inp) {
      const p = this.server,
        b = this.b,
        me = this.mine(p);
      [b.x, b.y] = this.W(p.t, -0.25, 4);
      b.z = 0.28;
      b.live = true;
      b.spin = 0; // the ball waits on a little mound of sand
      if (!this.sv) {
        if (me) {
          if (this.charge === undefined && (inp.a || inp.hold)) this.charge = 0;
          if (this.charge !== undefined) {
            this.charge += dt / 0.95;
            if (!inp.hold || this.charge > 1.12) {
              this.sv = { pow: this.charge, t: 0, over: this.charge > 1.02 };
              this.charge = undefined;
            }
          } else if (this.tm > 9) this.sv = { pow: 0.55, t: 0 };
        } else if (this.tm > (this.human ? 1.15 : 0.1)) this.sv = { pow: 0.7, t: 0 };
        if (this.sv) {
          this.ev('whistle');
          this.svi = { mx: inp.mx, my: inp.my };
        }
        return;
      }
      // he only kicks from behind the ball, facing the net: gets to his mark first, then steps into it
      if (!this.sv.go) {
        this.sv.w = (this.sv.w || 0) + dt;
        if ((D(p.x - p.tx, p.y - p.ty) < 0.16 && p.sp < 1.2) || this.sv.w > 2.4) {
          this.sv.go = true;
          this.go(p, -0.66, 3.9);
        } else return;
      }
      this.sv.t += dt;
      if (Math.abs(inp.mx) + Math.abs(inp.my) > 0.3) this.svi = { mx: inp.mx, my: inp.my };
      if (this.sv.t > 0.26) {
        p.face = p.t ? -1 : 1;
        const s = this.sv;
        this.phase = 'rally';
        this.sv = null;
        this.serveHit(p, s.pow, this.svi, s.over);
        this.go(p, ...this.home(p), 0.4);
      }
    }
    play(dt, inp) {
      const f = this.fl,
        n = this.n,
        b = this.b,
        mw = this.mine(n.who),
        late = n.type === 'att' && mw ? 0.1 : 0;
      f.t += dt;
      [b.x, b.y, b.z] = this.at(Math.min(f.t, f.T + late));
      b.spin += dt * (f.fast ? 14 : 6);
      const L = f.T - f.t,
        act = inp.head ? 'head' : inp.drop ? 'drop' : inp.a ? 'shark' : null;
      if (mw && act && this.pressT === null && L < (n.type === 'att' ? 0.5 : n.type === 'set' ? 0.45 : 0.32)) {
        this.pressT = L;
        this.kind = act;
        if (n.type === 'att' || (n.type === 'set' && act !== 'shark')) {
          const e = Math.abs(L);
          this.ev('time', { v: e < 0.09 * this.df.win ? 'PERFECT' : L > 0 ? 'EARLY' : 'LATE', ok: e < 0.09 * this.df.win });
        }
      }
      if (mw && inp.dive && n.type === 'rec' && !n.dive && L < 0.7) {
        n.dive = true;
        n.who.vmax = 7.4;
      }
      if (n.type === 'att' && n.who.runup && L < 0.34) this.jump(n.who, 0.62, 0.74);
      if (f.t < f.T || (n.type === 'att' && mw && this.pressT === null && f.t < f.T + late)) return;
      switch (n.type) {
        case 'rec':
          return this.receive();
        case 'set':
          return this.setBall();
        case 'att':
          return this.attack();
        case 'net':
          this.ev('net');
          return this.floor();
        default:
          return this.floor();
      }
    }
    run(dt, inp) {
      const n = this.n,
        c = this.ctl >= 0 ? this.p[this.ctl] : null,
        mv = D(inp.mx, inp.my);
      for (const p of this.p) {
        if (p.down > 0) {
          p.down -= dt;
          if (p.down <= 0) {
            p.vmax = 0;
            p.pt = 0;
          }
        }
        if (p.pt > 0) p.pt -= dt;
        if (p.j) {
          const j = p.j;
          j.t += dt;
          if (j.t > j.dur) {
            p.j = null;
            p.z = 0;
            p.pt = 0;
            p.an = null;
          } else {
            const u = j.t / j.dur;
            p.z = j.h * 4 * u * (1 - u);
            if (p.pt <= 0) p.pose = u < 0.12 || u > 0.92 ? 'load' : 'jump';
          }
        }
        const busy = p.down > 0,
          C = this.phase === 'point' ? p.cele : null,
          v = this.phase === 'rally' ? this.v(p) : C && !C.lose ? 4.8 : this.phase === 'serve' && p === this.server ? 6.2 : 3.1;
        let wx = 0,
          wy = 0;
        const free =
            p === c &&
            this.human &&
            this.phase === 'rally' &&
            mv > 0.2 &&
            !busy &&
            n &&
            !p.runup &&
            ((n.type === 'rec' && n.who === p) || (n.t === 1 && n.type !== 'rec') || (this.lock !== undefined && n.who !== p)),
          dx = p.tx - p.x,
          dy = p.ty - p.y,
          l = D(dx, dy) || 1e-6;
        const go = Math.min(v, Math.sqrt(2 * 24 * l), l / dt); // brakes in time to stop on the spot
        if (free) {
          wx = (inp.mx / Math.max(1, mv)) * v;
          wy = (inp.my / Math.max(1, mv)) * v;
          if (n.who === p && this.o.auto !== false) {
            wx = wx * 0.45 + (dx / l) * go * 0.65;
            wy = wy * 0.45 + (dy / l) * go * 0.65;
          }
        } else if (p.delay > 0) p.delay -= dt;
        else if (!busy && !(p.slide > 0) && !(C && C.at > 0)) {
          const hold = p === c && this.human && this.o.auto === false && n && n.type === 'rec' && n.who === p;
          if (l > 0.03 && !hold) {
            wx = (dx / l) * go;
            wy = (dy / l) * go;
          }
        }
        // nobody starts or stops at once: sand gives a little under the feet
        if (busy) {
          const s = Math.max(0, p.down - 0.3) * 6;
          p.vx = p.face * s;
          p.vy *= 0.8;
        } else if (p.slide > 0) {
          p.slide -= dt;
          const f = Math.exp(-dt * 3.4);
          p.vx *= f;
          p.vy *= f;
        } else {
          const ex = wx - p.vx,
            ey = wy - p.vy,
            e = D(ex, ey),
            a = (p.z > 0.05 && !p.runup ? 6 : p.runup || p.vmax ? 60 : D(wx, wy) < D(p.vx, p.vy) ? 38 : 27) * dt,
            q = e > a ? a / e : 1;
          p.vx += ex * q;
          p.vy += ey * q;
        }
        const x0 = p.x,
          y0 = p.y;
        p.x += p.vx * dt;
        p.y = cl(p.y + p.vy * dt, -2, 10);
        p.x = p.t ? cl(p.x, 8.3, 19) : cl(p.x, -3, 7.7);
        p.sp = D(p.x - x0, p.y - y0) / dt;
        if (!p.j) p.z = 0;
        // short moves are side steps with the eyes on the ball, long ones are a sprint
        p.mvt = p.sp > 1 ? (p.mvt || 0) + dt : 0;
        if (p.sp < 0.7) p.sprint = false;
        else if (p.runup || this.phase !== 'rally' || (free && n.who !== p ? p.mvt > 0.4 : l > 2.1)) p.sprint = true;
        if (this.phase === 'serve' && p === this.server && l < 1) p.sprint = false;
        if (C && !busy && !p.j) {
          C.t += dt;
          if (!C.at && ((l < 0.12 && C.t > 0.3) || C.t > 1.15) && !(C.kind === 'knees')) C.at = 1e-6;
          if (C.kind === 'knees' && !C.at && (l < 0.9 || C.t > 0.75)) {
            C.at = 1e-6;
            p.slide = 1.1;
            this.ev('slide', { p });
          }
          if (C.at) C.at += dt;
        }
        if (p.pt <= 0 && !busy && !p.j) {
          p.an = null;
          const cel = C && C.at > 0;
          p.pose = cel ? C.kind : p.sp > 1.1 ? 'run' : this.phase === 'serve' || C ? 'idle' : 'ready';
          const m = this.mate(p);
          p.face =
            cel && /five|hug/.test(C.kind)
              ? m.x > p.x
                ? 1
                : -1
              : cel && C.kind === 'knees'
                ? p.vx < 0
                  ? -1
                  : 1
                : p.sprint && p.sp > 0.9 && Math.abs(p.vx) > Math.abs(p.vy) * 0.4
                  ? p.vx > 0
                    ? 1
                    : -1
                  : p.sprint && p.sp > 0.9
                    ? p.face
                    : p.t
                      ? -1
                      : 1;
        }
      }
    }
    hint() {
      if (this.phase === 'serve') return this.mine(this.server) && !this.sv ? 'serve' : '';
      if (this.phase !== 'rally' || !this.n || !this.mine(this.n.who)) return '';
      return this.n.type;
    } // rec, set, att or nothing
    rating(s) {
      return cl(5.7 + (s.shark + s.head + s.drop) * 0.3 + s.ace * 0.5 + s.dig * 0.18 + s.good * 0.07 + s.ast * 0.16 - s.err * 0.34, 3, 10);
    }
    report(t) {
      return Object.values(this.stats[t]).map((s) => ({
        ...s,
        num: s.d.num,
        name: s.d.name,
        d: undefined,
        rt: Math.round(this.rating(s) * 10) / 10
      }));
    }
    mvp() {
      const w = this.sets[0] > this.sets[1] ? 0 : 1,
        l = this.report(w).sort((a, b) => b.rt - a.rt || b.pts - a.pts);
      return { ...l[0], t: w };
    }
  };
  SL.simMatch = (A, B, o = {}) => {
    const m = new SL.Match({ ...o, teams: [A, B], sim: true });
    let i = 0;
    while (!m.over && i++ < 400000) {
      m.step(1 / 60, {});
      if (o.log) o.log(m);
      m.events.length = 0;
    }
    return m;
  };
  // fast result for matches nobody watches
  SL.quick = (a, b, r, to = 7, best = 3) => {
    const p = 0.5 + (a - b) * 0.016 + (r() - 0.5) * 0.06,
      sets = [0, 0],
      done = [];
    while (Math.max(...sets) <= best / 2) {
      const s = [0, 0];
      while (!(Math.max(...s) >= to && Math.abs(s[0] - s[1]) >= 2)) s[r() < p ? 0 : 1]++;
      sets[s[0] > s[1] ? 0 : 1]++;
      done.push(s);
    }
    return { sets, done };
  };
})();
