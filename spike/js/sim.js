// The match: rules, ball, players and the computer. No drawing here, so it also runs in tests.
(() => {
  const G = 9.8,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    D = Math.hypot,
    nm = (r) => cl(0.83 + (r - 90) * 0.0145, 0, 1.05);
  // Small steps: a set is a race to 15, so two points in a hundred already turn a match. Check changes with tests/level.js.
  // The level changes how both sides play, as in Footy Legends, not just one number.
  // skill: added to every rating of the other team. spd, mate: running speed of the other team and of your own team-mates. win: how wide your timing windows are.
  // read: how well they look for the open floor, the weak passer and the free hitter. two: chance that a second man joins their block. err: how often they waste a serve. help: how often your players save a ball by themselves.
  const LV = {
      Easy: { skill: -0.028, spd: 0.985, mate: 1.02, win: 1.15, read: 0.7, two: 0.65, err: 1.2, help: 1.12 },
      Normal: { skill: -0.02, spd: 1, mate: 1, win: 1, read: 1, two: 0.8, err: 1, help: 1 },
      Hard: { skill: -0.02, spd: 1.01, mate: 1, win: 0.94, read: 1.15, two: 0.9, err: 0.93, help: 0.93 }
    },
    EVEN = { skill: 0, spd: 1, mate: 1, win: 1, read: 0, two: 1, err: 1, help: 1 };
  // how hard the rival is to beat, in rating points for skill only: base for two equal sides, then a share of every point your side
  // is rated above it (over) or below it (under). Not when you play one man of the team. Ratings on screen stay the same
  const TOUGH = {
    Easy: { base: 4.5, over: .8, under: .55 },
    Normal: { base: 8.2, over: .8, under: .55 },
    Hard: { base: 8.8, over: .8, under: .55 }
  };
  SL.LV = LV;
  SL.Match = class {
    // teams: [{name, six:[7 players: S H M O H M L], str}], toPts, best, level, lock (index 0-6 of the only player you control), from {sets, pts}, auto (help with running)
    constructor(o) {
      this.o = o;
      this.r = FL.rng(o.seed || 1);
      this.w = !!o.women;
      this.net = this.w ? 2.24 : 2.43;
      this.hit = this.w ? 2.92 : 3.18;
      this.teams = o.teams;
      this.toPts = o.toPts || 15;
      this.best = o.best || 3;
      this.lock = o.lock;
      this.human = !o.sim;
      this.lv = this.human ? (LV[o.level] ?? LV.Normal) : EVEN;
      {
        const T = TOUGH[o.level] || TOUGH.Normal,
          ov = (t) => t.six.reduce((s, d, i) => s + SL.ovr(d.a, SL.SLOTS[i]), 0) / t.six.length,
          gap = ov(o.teams[0]) - ov(o.teams[1]);
        this.tough = this.human && this.lock === undefined ? cl(T.base + gap * (gap > 0 ? T.over : T.under), -8, 16) * 0.0145 : 0;
      }
      this.sets = o.from ? [...o.from.sets] : [0, 0];
      this.pts = o.from ? [...o.from.pts] : [0, 0];
      this.done = [];
      this.rot = [0, 0];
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
      this.pick = -1;
      this.stats = [{}, {}];
      this.tot = [0, 1].map(() => ({ kill: 0, blk: 0, ace: 0, err: 0, dig: 0 }));
      this.p = [];
      for (const t of [0, 1])
        for (let k = 0; k < 6; k++)
          this.p.push({
            i: t * 6 + k,
            t,
            k,
            slot: SL.SLOTS[k],
            d: o.teams[t].six[k],
            x: 0,
            y: 0,
            z: 0,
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
    zone(p) {
      return (((p.k - this.rot[p.t]) % 6) + 6) % 6;
    } // 0 = position 1, who serves; 1-3 front row
    front(p) {
      const z = this.zone(p);
      return z > 0 && z < 4;
    }
    W(t, u, v) {
      return t ? [18 - u, 9 - v] : [u, v];
    } // u metres from own back line, v from own left side
    U(t, x, y) {
      return t ? [18 - x, 9 - y] : [x, y];
    }
    team(t) {
      return this.p.slice(t * 6, t * 6 + 6);
    }
    sk(p, a) {
      const f = this.fire[p.t] > 0 ? 0.07 : 0,
        h = p.t === 1 ? this.lv.skill + (a === 'spd' ? 0 : this.tough) : 0;
      return nm(p.d.a[a]) + f + h - (100 - p.stam) * 0.0012;
    }
    st(d, t) {
      return (
        this.stats[t][d.num] ||
        (this.stats[t][d.num] = { d, pts: 0, kill: 0, att: 0, blk: 0, ace: 0, dig: 0, rec: 0, good: 0, ast: 0, err: 0 })
      );
    }
    mine(p) {
      return this.human && p && p.t === 0 && (this.lock === undefined || this.lockP() === p);
    }
    lockP() {
      if (this.lock === undefined) return null;
      const d = this.teams[0].six[this.lock];
      return this.p.find((p) => p.t === 0 && p.d === d) || null;
    }
    say(p, pose, t = 0.35) {
      p.pose = pose;
      p.pt = t;
    }
    go(p, u, v, delay = 0) {
      [p.tx, p.ty] = this.W(p.t, u, v);
      p.delay = delay;
    }
    spot(p, mode) {
      const f = this.front(p),
        s = p.slot;
      if (mode === 'rec') {
        if (s === 'H') return f ? [2.9, 1.7] : [2.5, 7.2];
        if (s === 'M') return f ? [7.3, 4] : [2.1, 4.5];
        if (s === 'S') return f ? [7.7, 6.4] : [5.4, 7.6];
        return f ? [6.2, 8.3] : [1.2, 8.3];
      }
      if (s === 'H') return f ? [7.7, 1.8] : [1.7, 4.6];
      if (s === 'M') return f ? [8, 4.5] : [3, 1.8];
      return f ? [7.8, 7.2] : [3.1, 7.4];
    }
    setup(jump) {
      const s = this.serving;
      this.phase = 'serve';
      this.tm = 0;
      this.sv = null;
      this.touch = [0, 0];
      this.last = null;
      this.n = null;
      this.fl = null;
      this.pick = -1;
      this.pressT = null;
      this.tipped = false;
      this.rally = 0;
      this.called = false;
      this.sup = false;
      for (const p of this.p) {
        const t = p.t,
          six = this.teams[t].six,
          z = this.zone(p),
          srv = t === s && z === 0;
        p.d = p.slot === 'M' && !this.front(p) && !srv ? six[6] : six[p.k]; // the libero comes in for the back-row middle
        const q = srv ? [-0.7, 6.6] : this.spot(p, t === s ? 'def' : 'rec');
        this.go(p, ...q);
        if (jump) {
          [p.x, p.y] = [p.tx, p.ty];
        }
        p.j = null;
        p.z = 0;
        p.pose = 'idle';
        p.pt = 0;
        p.stam = Math.min(100, p.stam + 2);
      }
      this.oops = null;
      this.bounce = 0;
      this.bt = 0;
      this.pend = null;
      this.charge = undefined;
      this.server = this.team(s).find((p) => this.zone(p) === 0);
      this.b.live = false;
      this.ctl =
        this.lock !== undefined
          ? this.lockP()
            ? this.lockP().i
            : -1
          : s === 0
            ? this.server.i
            : this.team(0).find((p) => p.slot === 'M' && !this.front(p)).i;
      this.ev('ready', { t: s });
    }
    // ball flight: from where it is to a point, in T seconds, under gravity
    fly(x, y, z, T, plan) {
      const b = this.b;
      this.fl = { x0: b.x, y0: b.y, z0: b.z, x1: x, y1: y, z1: z, T, t: 0, vz: (z - b.z + (G / 2) * T * T) / T, fast: plan.fast };
      b.live = true;
      this.n = plan;
      this.pressT = null;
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
      return x >= -0.05 && x <= 18.05 && y >= -0.05 && y <= 9.05;
    }
    jump(p, lead, h, dur = 0.66) {
      if (p.j) return;
      p.j = { t: -Math.max(0, lead), h: h * (0.9 + this.sk(p, 'spd') * 0.2), dur };
      p.stam = Math.max(0, p.stam - 1.6);
    }

    serveHit(p, pow, inp, over) {
      const t = p.t,
        me = this.mine(p),
        k = this.sk(p, 'srv');
      let q = pow,
        tu,
        tv,
        bad = '';
      if (me) {
        if (over) bad = 'out';
        tv = 4.5 - 0 + inp.my * 3.6;
        tu = 4.2 - inp.mx * 2.6;
        if (!inp.mx && !inp.my) {
          tv = this.rnd(1.5, 7.5);
          tu = this.rnd(2.2, 5);
        }
        if (!bad && this.r() < 0.015 + Math.max(0, pow - 0.93) * 2.2 * (1.2 - k)) bad = 'out';
        if (pow < 0.18) bad = 'net';
      } else {
        tv = this.rnd(0.9, 8.1);
        tu = this.rnd(1.2, 5.2);
        q = cl(this.rnd(0.45, 0.95) + k * 0.12, 0, 1);
        if (this.r() < this.lv.read * 0.4) {
          const w = this.team(1 - t)
            .filter((r) => !(this.front(r) && r.slot !== 'H') && r.slot !== 'S')
            .sort((a, c) => this.sk(a, 'rec') - this.sk(c, 'rec'))[0];
          if (w) {
            const [wu, wv] = this.U(1 - t, w.x, w.y);
            tv = cl(wv + this.rnd(-1, 1), 0.9, 8.1);
            tu = cl(wu + this.rnd(-1, 0.6), 1, 5.6);
          }
        }
        const e = (0.035 + q * q * 0.13 * (1.25 - k)) * this.lv.err;
        if (this.r() < e) bad = this.r() < 0.5 ? 'net' : 'out';
      }
      const o = 1 - t;
      this.last = { p, t, kind: 'serve' };
      this.st(p.d, t);
      this.say(p, 'spike', 0.16);
      this.ev('servehit', { p, q });
      [this.b.x, this.b.y] = this.W(t, -0.35, 6.6);
      this.b.z = this.hit - 0.25;
      if (bad === 'net') {
        const [x, y] = this.W(t, 8.85, tv);
        return this.fly(x, y, this.net - 0.3, 0.8, { type: 'net', t });
      }
      if (bad === 'out') {
        tu = -1.4 - this.r();
      }
      const [x, y] = this.W(o, tu, tv),
        T = 1.5 - q * 0.55;
      this.fly(x, y, 0.95, T, { type: 'rec', t: o, diff: 0.12 + q * (0.34 + k * 0.22), src: 'serve', fast: q > 0.75 });
      this.assign(o);
    }
    // who plays a ball coming down on side t
    assign(t, not) {
      const n = this.n,
        f = this.fl,
        out = !this.inC(f.x1, f.y1) && n.src !== 'touch',
        T = f.T,
        slow = n.src === 'spike' || n.src === 'stuff' ? 0.1 : 0;
      let best = null,
        bs = 1e9;
      for (const p of this.team(t)) {
        if (p === not) continue;
        const d = D(p.x - f.x1, p.y - f.y1),
          v = 4.1 + this.sk(p, 'spd') * 1.4,
          jump = p.j ? 0.35 : 0;
        let s =
          d / v +
          jump -
          (p.d.pos === 'L' ? 0.12 : 0) +
          (p.slot === 'S' && n.src !== 'spike' ? 0.3 : 0) +
          (n.src === 'serve' && this.front(p) && p.slot !== 'H' ? 0.8 : 0);
        if (s < bs) {
          bs = s;
          best = p;
        }
      }
      n.who = best;
      n.out = out;
      if (!best) return;
      if (out && !this.mine(best) && this.r() < 0.82) {
        n.leave = true;
        return;
      }
      if (out && this.mine(best)) n.leave = true;
      best.tx = cl(f.x1, -3, 21);
      best.ty = cl(f.y1, -2, 11);
      best.delay = slow * (1.2 - this.sk(best, 'rec') * 0.6);
      if (n.src === 'touch' || n.src === 'over' || n.src === 'serve') best.delay = 0;
      if (t === 0 && this.lock === undefined) this.ctl = best.i;
      if (n.src !== 'serve')
        for (const p of this.team(t))
          if (p !== best && !p.j && p.slot !== 'S') {
            const s = this.spot(p, 'def');
            this.go(p, ...s);
          }
    }
    receive() {
      const n = this.n,
        p = n.who,
        f = this.fl,
        t = n.t,
        b = this.b;
      if (n.leave && !(p && this.mine(p) && this.pressT !== null)) return this.floor();
      const d = p ? D(p.x - b.x, p.y - b.y) : 9,
        k = p ? this.sk(p, 'rec') : 0,
        me = this.mine(p),
        press = me && this.pressT !== null ? Math.abs(this.pressT) : null,
        auto = !me || this.o.auto !== false;
      let dive = false;
      if (!p || p.z > 0.45) return this.floor();
      const reach = 0.85 + k * 0.15;
      if (d > reach) {
        const far = 1.5 + k * 0.55 + (me && n.dive ? 0.45 : 0);
        if (d < far && (me ? n.dive || (auto && this.r() < (0.3 + k * 0.35) * this.lv.help) : this.r() < 0.35 + k * 0.5)) dive = true;
        else return this.floor();
      }
      let q = 0.36 + k * 0.6 - n.diff * 0.78 + this.rnd(-0.17, 0.17) - Math.max(0, d - 0.35) * 0.25 - (dive ? 0.13 : 0);
      let perf = false;
      if (press !== null) {
        if (press < 0.09 * this.lv.win) {
          q += 0.15;
          perf = true;
        } else if (press < 0.18 * this.lv.win) q += 0.06;
      }
      const s = this.st(p.d, t);
      if (n.src === 'serve') s.rec++;
      this.touch[t] = n.src === 'touch' && n.same ? 1 : 1;
      this.touch[1 - t] = 0;
      this.rally++;
      this.say(p, dive ? 'dive' : 'bump', dive ? 0.8 : 0.4);
      if (dive) {
        p.face = b.x >= p.x ? 1 : -1;
        p.down = 0.75;
      }
      if (q < 0.06) {
        const a = this.r() * 6.3;
        this.b.z = 0.95;
        this.last = { ...this.last, shank: p };
        this.ev('shank', { p });
        return this.fly(b.x + Math.cos(a) * this.rnd(3, 5), b.y + Math.sin(a) * this.rnd(3.5, 5), 0.1, 1, { type: 'floor', t });
      }
      if (n.src === 'spike' || n.src === 'stuff' || n.src === 'tip') {
        s.dig++;
        this.tot[t].dig++;
      }
      if (q > 0.6) s.good++;
      this.ev('bump', { p, q, perf, dive, src: n.src, hard: n.diff > 0.5 });
      if (perf) this.heatUp(t, 3);
      if (q < 0.15 && this.r() < 0.55) {
        const [x, y] = this.W(1 - t, this.rnd(3, 7.5), this.rnd(1.5, 7.5));
        this.last = { p, t, kind: 'over' };
        this.fly(x, y, 0.95, 1.35, { type: 'rec', t: 1 - t, diff: 0.02, src: 'over' });
        return this.assign(1 - t);
      }
      const e = (1 - cl(q, 0, 1)) * 3.1,
        a = this.r() * 6.3,
        [x, y] = this.W(t, cl(8.05 + Math.cos(a) * e * 0.8 - e * 0.45, 2, 8.4), cl(5.5 + Math.sin(a) * e, 0.5, 8.5)),
        T = 1.12 + (n.diff > 0.4 ? 0.12 : 0);
      let sp = this.team(t).find((r) => r.slot === 'S');
      if (sp === p)
        sp = this.team(t)
          .filter((r) => r !== p)
          .sort(
            (r, s2) =>
              (r.d.pos === 'L' ? 0 : r.slot === 'O' ? 0.2 : 0.5) +
              D(r.x - x, r.y - y) * 0.3 -
              ((s2.d.pos === 'L' ? 0 : s2.slot === 'O' ? 0.2 : 0.5) + D(s2.x - x, s2.y - y) * 0.3)
          )[0];
      this.fly(x, y, 2.25, T, { type: 'set', t, q, who: sp });
      sp.tx = x;
      sp.ty = y;
      sp.delay = 0;
      this.pick = -1;
      this.tipped = false;
      this.opts = this.options(t, q, sp, p, x, y);
      for (const r of this.team(t))
        if (r !== sp && r !== p) {
          const o = this.opts.find((z) => z.p === r);
          if (o) this.go(r, o.u - 2.7, o.v + (o.kind === 'left' ? -0.2 : 0));
        }
      this.sup = false;
      this.defend(1 - t);
      if (t === 0) {
        if (this.lock === undefined) this.ctl = sp.i;
        else if (this.called) this.pick = this.opts.findIndex((o) => o.p === this.lockP());
      }
    }
    options(t, q, sp, rec, x, y) {
      const o = [],
        far = D(...this.U(t, x, y).map((v, i) => v - [8, 5.5][i]));
      for (const p of this.team(t)) {
        if (p === sp) continue;
        const f = this.front(p);
        if (p.slot === 'H' && f) o.push({ p, kind: 'left', u: 8.3, v: 1.3, T: 1.12, h: 0 });
        if (p.slot === 'M' && f && q > 0.5 && far < 1.8 && p !== rec) o.push({ p, kind: 'quick', u: 8.35, v: 4.1, T: 0.56, h: -0.08 });
        if (p.slot === 'O')
          o.push(f ? { p, kind: 'right', u: 8.3, v: 7.8, T: 1.05, h: 0 } : { p, kind: 'right', u: 6.2, v: 7.7, T: 1.12, h: 0 });
        if (p.slot === 'H' && !f && q > 0.4 && p.d.pos !== 'L') o.push({ p, kind: 'pipe', u: 6.2, v: 4.6, T: 0.95, h: 0 });
      }
      if (!o.length) {
        const p = this.team(t).find((r) => r !== sp && r !== rec) || rec;
        o.push({ p, kind: 'left', u: 7.6, v: 2, T: 1.15, h: 0 });
      }
      return o;
    }
    defend(t) {
      for (const p of this.team(t)) if (!(p.down > 0)) this.go(p, ...this.spot(p, 'def'), 0.1);
    }
    setBall() {
      const n = this.n,
        p = n.who,
        t = n.t,
        b = this.b,
        d = D(p.x - b.x, p.y - b.y),
        k = this.sk(p, 'set'),
        me = this.mine(p),
        press = me && this.pressT !== null ? Math.abs(this.pressT) : null;
      if (d > 2.4 || (p.down > 0 && d > 1.2)) return this.floor();
      this.touch[t] = 2;
      if ((me && this.tipped) || (!me && this.front(p) && p.slot === 'S' && n.q > 0.6 && this.r() < 0.05)) {
        this.say(p, 'set', 0.4);
        const [x, y] = this.W(1 - t, this.rnd(5.6, 7.4), this.rnd(1.5, 7.5));
        this.last = { p, t, kind: 'spike', tip: true };
        this.st(p.d, t).att++;
        this.b.z = 2.7;
        this.fly(x, y, 0.95, 0.82, { type: 'rec', t: 1 - t, diff: 0.34, src: 'tip' });
        this.assign(1 - t);
        return this.ev('tip', { p });
      }
      let q = 0.34 + k * 0.42 + n.q * 0.26 - Math.max(0, d - 0.5) * 0.2 + this.rnd(-0.1, 0.1),
        perf = false;
      if (press !== null && press < 0.1 * this.lv.win) {
        q += 0.16;
        perf = true;
        this.heatUp(t, 2);
      }
      const O = this.opts;
      let o = me && this.pick >= 0 ? O[this.pick] : null;
      if (!o) {
        const w = O.map((z) => {
          let s = 0.5 + this.sk(z.p, 'atk') * 1.6 + (z.kind === 'quick' ? 0.15 : z.kind === 'pipe' ? -0.35 : 0.1);
          if (this.called && t === 0 && z.p === this.lockP()) s += 0.9;
          if (t === 1 && this.lv.read)
            s +=
              this.lv.read *
              0.13 *
              Math.min(
                3,
                Math.min(
                  9,
                  ...this.team(0)
                    .filter((r) => this.front(r) && !(r.down > 0))
                    .map((r) => Math.abs(r.y - (9 - z.v)))
                )
              );
          return Math.exp(s * 2) * (this.r() * 0.8 + 0.2);
        });
        o = O[w.indexOf(Math.max(...w))];
      }
      this.say(p, 'set', 0.45);
      p.face = t ? -1 : 1;
      this.setter = p;
      const h = o.p,
        off = (1 - cl(q, 0, 1)) * 0.75,
        [x, y] = this.W(t, cl(o.u - this.r() * off * 0.7, 4, 8.5), o.v + this.rnd(-off, off)),
        T = o.T + (1 - cl(q, 0, 1)) * 0.1;
      this.b.z = 2.25;
      this.fly(x, y, this.hit + o.h, T, { type: 'att', t, who: h, q: cl(q, 0, 1), kind: o.kind });
      this.ev('set', { p, h, perf, kind: o.kind });
      const [u, v] = this.U(t, x, y);
      this.go(h, u - 0.38, v, 0);
      h.vmax = 6.4;
      this.jump(h, T - 0.33, 0.92);
      h.j.att = true;
      if (t === 0 && this.lock === undefined) this.ctl = h.i;
      // the block across the net
      const ot = 1 - t,
        nv = 9 - v,
        B = this.team(ot)
          .filter((r) => this.front(r) && !(r.down > 0))
          .sort((a, c) => Math.abs(this.U(ot, a.x, a.y)[1] - nv) - Math.abs(this.U(ot, c.x, c.y)[1] - nv)),
        use = B.slice(0, T > 0.8 && (ot === 0 || this.r() < this.lv.two) ? 2 : 1);
      this.blk = use;
      this.hum = null;
      use.forEach((r, i) => {
        this.go(r, 8.35, cl(nv + (i ? (this.U(ot, r.x, r.y)[1] > nv ? 0.75 : -0.75) : 0), 0.4, 8.6), 0.08 + (1 - this.sk(r, 'blk')) * 0.12);
        const mine = this.mine(r) && (this.lock !== undefined || i === 0);
        if (mine) {
          this.hum = r;
          if (this.lock === undefined) this.ctl = r.i;
        } else {
          r.err = this.rnd(-1, 1) * (0.2 - this.sk(r, 'blk') * 0.13);
          this.jump(r, T - 0.3 + r.err, 0.78);
          r.j.blk = true;
        }
      });
      for (const r of this.team(ot)) if (!use.includes(r) && this.front(r) && !(r.down > 0)) this.go(r, 5.6, this.U(ot, r.x, r.y)[1], 0.1);
      for (const r of this.team(t))
        if (r !== h && r !== p && !(r.down > 0)) {
          const s = this.spot(r, 'def');
          this.go(r, Math.min(6.4, s[0] + 1), s[1] + (v - s[1]) * 0.25, 0.2);
        }
    }
    attack(late) {
      const n = this.n,
        p = n.who,
        t = n.t,
        o = 1 - t,
        b = this.b,
        me = this.mine(p),
        k = this.sk(p, 'atk'),
        s = this.st(p.d, t);
      this.touch[t] = 3;
      if (D(p.x - b.x, p.y - b.y) > 1.7) return this.floor();
      let tq,
        tip = false,
        soft = false;
      if (me) {
        if (this.pressT === null) {
          soft = true;
          tq = 0.1;
        } else {
          tq = cl(1.12 - Math.abs(this.pressT) / (0.25 * this.lv.win), 0.05, 1);
          tip = this.tipped;
        }
      } else {
        tq = cl(0.42 + k * 0.42 + this.rnd(-0.24, 0.24), 0, 1);
        tip = this.r() < 0.07;
      }
      const inp = this.inp || { mx: 0, my: 0 },
        P = cl(
          0.12 + k * 0.42 + tq * 0.36 + n.q * 0.2 - (n.kind === 'pipe' ? 0.04 : 0) + (me && this.lock !== undefined ? 0.08 : 0),
          0,
          1.1
        ),
        [, v] = this.U(t, b.x, b.y);
      s.att++;
      if (this.setter) this.ast = this.setter;
      p.vmax = 0;
      let tu, tv;
      const free = () => {
        let bs = -1,
          g = null;
        const rd = t === 1 ? this.lv.read : 1,
          N = 3 + Math.round(k * 5 * Math.max(0.4, rd));
        for (let i = 0; i < N; i++) {
          const a = [this.rnd(1, 6.8), this.rnd(0.7, 8.3)],
            [X, Y] = this.W(o, ...a),
            m =
              Math.min(
                ...this.team(o)
                  .filter((r) => !this.blk || !this.blk.includes(r))
                  .map((r) => D(r.x - X, r.y - Y))
              ) +
              this.r() * 0.8 +
              (t === 1 && this.lv.read && this.blk
                ? this.lv.read *
                  0.55 *
                  Math.min(1.6, Math.min(9, ...this.blk.map((r) => Math.abs(r.y - (b.y + (Y - b.y) * ((9 - b.x) / (X - b.x || 1)))))))
                : 0);
          if (m > bs) {
            bs = m;
            g = a;
          }
        }
        return g;
      };
      if (me && !soft && (Math.abs(inp.mx) > 0.25 || Math.abs(inp.my) > 0.25)) {
        tu = 3.6 - inp.mx * 2.9;
        tv = 4.5 - inp.my * 4;
        if (t === 0) {
          const e = (1 - tq) * 0.9;
          tu += this.rnd(-e, e);
          tv += this.rnd(-e, e);
        }
      } else [tu, tv] = free();
      this.say(p, soft || tip ? 'follow' : 'spike', 0.17);
      this.last = { p, t, kind: 'spike', ast: this.setter };
      if (tip || soft) {
        if (tip) {
          tu = this.rnd(5.9, 7.3);
          if (me && Math.abs(inp.my) > 0.25) tv = 4.5 - inp.my * 3.6;
          else tv = this.rnd(1, 8);
        }
        const [x, y] = this.W(o, cl(tu, 1, 7.4), cl(tv, 0.5, 8.5));
        this.fly(x, y, 0.95, soft ? 1.15 : 0.86, { type: 'rec', t: o, diff: soft ? 0.06 : 0.3, src: soft ? 'over' : 'tip' });
        this.assign(o);
        return this.ev(soft ? 'soft' : 'tip', { p });
      }
      this.ev('spike', { p, tq, P, me, perf: me && tq > 0.82 });
      if (me && tq > 0.82) this.heatUp(0, 5);
      const er = 0.025 + (1 - tq) * (me ? 0.2 : 0.13) + (1 - n.q) * 0.07;
      if (this.r() < er) {
        if (this.r() < 0.45) {
          const [x, y] = this.W(t, 8.85, v);
          return this.fly(x, y, this.net - 0.25, 0.16, { type: 'net', t });
        }
        if (this.r() < 0.5) tu = -0.5 - this.r() * 1.2;
        else tv = tv > 4.5 ? 9.4 + this.r() : -0.4 - this.r();
      }
      const [x, y] = this.W(o, tu, tv),
        yn = b.y + (y - b.y) * ((9 - b.x) / (x - b.x || 1));
      let bp = 0,
        bb = null;
      for (const r of this.blk || [])
        if (r.j && r.j.t > 0) {
          const jq = cl(1 - Math.abs(r.j.t / r.j.dur - 0.5) * 2.1, 0, 1),
            lat = Math.abs(r.y - yn);
          if (lat < 0.85 && jq > 0.15) {
            const z = (0.16 + this.sk(r, 'blk') * 0.38 + jq * 0.3 - P * 0.42 + (r.pf ? 0.06 : 0)) * (1.12 - lat * 0.75);
            if (z > bp) {
              bp = z;
              bb = r;
            }
          }
        }
      bp = cl(bp * (bb && this.blk.filter((r) => r.j && r.j.t > 0).length > 1 ? 1.12 : 1), 0, 0.62);
      const roll = this.r();
      if (bb && roll < bp) {
        const [nx, ny] = [9 + (t ? 0.2 : -0.2), yn];
        this.ev('touch', { p: bb, x: 9, y: yn });
        this.st(bb.d, o);
        b.x = nx;
        b.y = ny;
        b.z = this.net + 0.35;
        if (roll < bp * 0.52) {
          this.last = { p: bb, t: o, kind: 'block', from: p };
          const [X, Y] = this.W(t, this.rnd(6.2, 7.9), cl(v + this.rnd(-1.2, 1.2), 0.3, 8.7));
          this.ev('stuff', { p: bb });
          this.fly(X, Y, 0.95, 0.42, { type: 'rec', t, diff: 0.72, src: 'stuff', fast: true });
          return this.assign(t);
        }
        if (roll < bp * 0.86) {
          const [X, Y] = this.W(o, this.rnd(1.6, 5.5), this.rnd(1.2, 7.8));
          this.fly(X, Y, 0.95, 1.15, { type: 'rec', t: o, diff: 0.14, src: 'touch', same: true });
          return this.assign(o);
        }
        const [X] = this.W(o, this.rnd(3, 7), 0);
        this.last.tool = bb;
        return this.fly(X, yn > 4.5 ? 11.4 : -2.4, 0.1, 0.8, { type: 'floor', t: o, tool: true });
      }
      const T = cl(D(x - b.x, y - b.y) / (10.5 + P * 7.5), 0.42, 1);
      this.fly(x, y, 0.95, T, { type: 'rec', t: o, diff: 0.3 + P * 0.6, src: 'spike', fast: true });
      this.assign(o);
    }
    floor() {
      const n = this.n,
        f = this.fl,
        L = this.last || {},
        x = f.x1,
        y = f.y1;
      let w, why;
      const inn = this.inC(x, y);
      if (n.type === 'net') {
        w = 1 - n.t;
        why = L.kind === 'serve' ? 'SERVE IN THE NET' : 'INTO THE NET';
      } else if (n.tool) {
        w = L.t;
        why = 'OFF THE BLOCK';
      } else if (n.type === 'rec') {
        if (inn) {
          w = 1 - n.t;
          why = L.kind === 'serve' ? 'ACE!' : L.kind === 'block' ? 'BLOCK!' : L.tip ? 'TIP!' : L.kind === 'spike' ? 'KILL!' : 'POINT';
        } else {
          w = n.t;
          why = 'OUT!';
        }
      } else {
        w = 1 - n.t;
        why =
          L.kind === 'serve' ? 'ACE!' : L.kind === 'spike' && L.t === w ? 'KILL!' : L.kind === 'block' && L.t === w ? 'BLOCK!' : 'POINT';
      }
      if (n.type !== 'net') this.b.z = 0.11;
      this.point(w, why);
    }
    heatUp(t, v) {
      if (this.fire[t] > 0) return;
      this.heat[t] = cl(this.heat[t] + v, 0, 100);
      if (this.heat[t] >= 100) {
        this.heat[t] = 0;
        this.fire[t] = 4;
        this.ev('fire', { t });
      }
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
        if (L.kind === 'serve') {
          s.ace++;
          this.tot[w].ace++;
        } else if (L.kind === 'block') {
          s.blk++;
          this.tot[w].blk++;
        } else if (L.kind === 'spike') {
          s.kill++;
          this.tot[w].kill++;
          if (L.ast && L.ast !== p) this.st(L.ast.d, w).ast++;
        }
      } else if (p) {
        s.err++;
        this.tot[1 - w].err++;
      }
      this.pts[w]++;
      this.streak[w]++;
      this.streak[1 - w] = 0;
      for (const t of [0, 1]) if (this.fire[t] > 0) this.fire[t]--;
      this.heatUp(w, 10 + this.streak[w] * 5);
      this.heat[1 - w] *= 0.72;
      this.phase = 'point';
      this.tm = 0;
      this.won = w;
      this.why = why;
      const side = w !== this.serving;
      if (side) {
        this.serving = w;
        this.rot[w] = (this.rot[w] + 1) % 6;
      }
      if (this.fl) {
        const f = this.fl;
        this.roll = { vx: ((f.x1 - f.x0) / f.T) * 0.35, vy: ((f.y1 - f.y0) / f.T) * 0.35, vz: f.fast ? 3.2 : 1.6 };
        if (this.n && this.n.type === 'net') this.roll = { vx: (this.n.t ? 1 : -1) * 0.7, vy: 0, vz: 0 };
      }
      for (const q of this.p) {
        q.j = null;
        if (q.t === w) {
          this.go(q, 5.2 + (q.i % 3) * 0.75, 3.4 + (q.i % 6) * 0.55, 0.15 + this.r() * 0.3);
          q.pose = 'win';
          q.pt = 9;
        } else {
          q.tx = q.x;
          q.ty = q.y;
          if (!(q.down > 0)) {
            q.pose = 'sad';
            q.pt = 9;
          }
        }
      }
      // the winners meet around whoever scored; whoever made the mistake gets a pat on the back
      {
        const hero = who || this.team(w)[(this.pts[0] * 3 + this.pts[1]) % 6];
        let i = 0;
        for (const q of this.team(w)) {
          if (q === hero) this.go(q, 5.6, 4.5, q.delay);
          else {
            const a = (i++ * Math.PI * 2) / 5 + 0.3;
            this.go(q, 5.6 + Math.cos(a) * 0.85, 4.5 + Math.sin(a) * 1.05, q.delay);
          }
        }
        this.oops = null;
        if (p && !good && !(p.down > 0)) {
          const mate = this.team(1 - w)
            .filter((q) => q !== p && !(q.down > 0))
            .sort((a, b) => D(a.x - p.x, a.y - p.y) - D(b.x - p.x, b.y - p.y))[0];
          if (mate) {
            this.oops = { p, mate };
            const s = mate.x < p.x ? -1 : 1;
            mate.tx = p.x + s * 0.7;
            mate.ty = p.y + 0.1;
            mate.delay = 0.3;
            mate.pose = 'ready';
            mate.pt = 0;
          }
        }
      }
      const last = this.sets[0] + this.sets[1] === this.best - 1,
        goal = last && this.best > 1 ? Math.min(15, this.toPts) : this.toPts,
        [a, b] = this.pts;
      this.goal = goal;
      const end = Math.max(a, b) >= goal && Math.abs(a - b) >= 2;
      this.ev('point', { w, why, who, rally: this.rally, end, ball: L.kind });
      if (end) {
        this.sets[w]++;
        this.done.push([a, b]);
        this.fin = this.sets[w] > this.best / 2;
        this.setEnd = true;
      }
    }
    target() {
      const last = this.sets[0] + this.sets[1] === this.best - 1;
      return last && this.best > 1 ? Math.min(15, this.toPts) : this.toPts;
    }
    // ---- one step. inp: mx up the court, my to the right as your team sees it; a = big button pressed, hold/up for the serve, dive, tip, set
    step(dt, inp = {}) {
      if (this.over) return;
      inp = { mx: 0, my: 0, ...inp };
      this.inp = inp;
      this.t += dt;
      this.tm += dt;
      const b = this.b;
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
            this.roll.vz *= -0.5;
            this.roll.vx *= 0.8;
            this.roll.vy *= 0.8;
          }
          b.spin += dt * 6;
        }
        if (this.tm > (this.setEnd ? 3 : 1.7) || (this.tm > 0.7 && inp.a && !this.setEnd)) {
          if (this.setEnd) {
            this.setEnd = false;
            if (this.fin) {
              this.over = true;
              this.ev('full');
              return;
            }
            this.pts = [0, 0];
            this.rot = [0, 0];
            this.first = 1 - this.first;
            this.serving = this.first;
            this.heat = [0, 0];
            this.fire = [0, 0];
            for (const p of this.p) p.stam = Math.min(100, p.stam + 25);
            this.ev('newset');
            this.setup(true);
          } else this.setup();
        }
      }
      this.run(dt, inp);
    }
    serve(dt, inp) {
      const p = this.server,
        me = this.mine(p),
        b = this.b,
        [hx, hy] = this.W(p.t, -0.35, 6.6);
      if (!this.sv) {
        b.x = p.x + p.face * 0.35;
        b.y = p.y;
        b.z = p.z + 1.15;
        b.live = true;
        if (!(p.sp > 0.4) && this.charge === undefined && this.bt < 2) {
          const o = Math.floor(this.bt / 0.5 + 0.5);
          this.bt += dt;
          this.bounce = 1;
          b.z = 0.13 + 1.02 * Math.abs(Math.cos((this.bt * Math.PI) / 0.5));
          b.spin += dt * 5;
          if (Math.floor(this.bt / 0.5 + 0.5) !== o) this.ev('dribble');
        } else this.bounce = 0;
        // nobody serves before he stands behind the line and looks at the net: a serve let go too early waits for him
        const there = D(p.tx - p.x, p.ty - p.y) < 0.1 || !this.human || this.tm > 6;
        if (me) {
          if (this.charge === undefined && inp.a && !this.pend) this.charge = 0;
          if (this.charge !== undefined) {
            this.charge += dt / 0.95;
            if (!inp.hold || this.charge > 1.12) {
              this.pend = { pow: this.charge, t: 0, over: this.charge > 1.02 };
              this.charge = undefined;
            }
          } else if (this.tm > 9 && !this.pend) this.pend = { pow: 0.55, t: 0 };
          if (this.pend && there) {
            this.sv = this.pend;
            this.pend = null;
          }
        } else if (there && this.tm > (this.human ? 1.05 : 0.1) && (!this.human || this.bt > 0.45)) this.sv = { pow: 0.7, t: 0 };
        if (this.sv) {
          p.face = p.t ? -1 : 1;
          this.ev('whistle');
          this.say(p, 'toss', 0.5);
          this.svi = { mx: inp.mx, my: inp.my };
        }
        return;
      }
      const s = this.sv;
      s.t += dt;
      const T = 0.55,
        u = s.t / T;
      b.x = hx - p.face * 0.1;
      b.y = hy;
      b.z = 1.5 + (this.hit - 1.75) * u + 2.4 * u * (1 - u) * 1.6;
      b.spin += dt * 4;
      if (Math.abs(inp.mx) + Math.abs(inp.my) > 0.3) this.svi = { mx: inp.mx, my: inp.my };
      if (s.t > T - 0.3 && !p.j) {
        this.jump(p, 0, 0.42, 0.6);
        p.pose = 'load';
        p.pt = 0.3;
      }
      if (u >= 1) {
        this.phase = 'rally';
        this.serveHit(p, s.pow, this.svi, s.over);
        this.sv = null;
        this.go(p, ...this.spot(p, 'def'), 0.35);
      }
    }
    play(dt, inp) {
      const f = this.fl,
        n = this.n,
        b = this.b;
      f.t += dt;
      const T = f.T,
        late = n.type === 'att' && this.mine(n.who) ? 0.1 : 0;
      [b.x, b.y, b.z] = this.at(Math.min(f.t, T + late));
      b.spin += dt * (f.fast ? 16 : 7);
      const L = T - f.t,
        mw = this.mine(n.who);
      if (n.type === 'set' && n.t === 0) {
        const cs = this.opts;
        if (mw && (Math.abs(inp.mx) > 0.45 || Math.abs(inp.my) > 0.45)) {
          const want =
            Math.abs(inp.my) > Math.abs(inp.mx) * 0.8
              ? inp.my < 0
                ? ['left']
                : ['right']
              : inp.mx > 0
                ? ['quick', 'pipe']
                : ['pipe', 'quick'];
          for (const w of want) {
            const i = cs.findIndex((o) => o.kind === w);
            if (i >= 0) {
              this.pick = i;
              break;
            }
          }
        }
        if (mw && inp.set) this.pick = (this.pick + 1) % cs.length;
        if (mw && inp.tip) {
          this.tipped = true;
          this.ev('sel');
        }
      }
      if (this.lock !== undefined && inp.set && !this.called && this.touch[1] < 3) {
        this.called = true;
        this.ev('call', { p: this.lockP() });
      }
      if (mw && (inp.a || inp.tip) && n.type !== 'set' && this.pressT === null && L < (n.type === 'att' ? 0.5 : 0.32)) {
        this.pressT = L;
        if (inp.tip) this.tipped = true;
        if (n.type === 'att') {
          const e = Math.abs(L);
          const g = e < 0.09 * this.lv.win;
          this.ev('time', { v: g ? 'PERFECT' : L > 0 ? 'EARLY' : 'LATE', ok: g });
        }
      }
      if (mw && inp.a && n.type === 'set' && this.pressT === null && L < 0.3) this.pressT = L;
      if (mw && inp.dive && n.type === 'rec' && !n.dive && L < 0.7) {
        n.dive = true;
        n.who.vmax = 7.2;
      }
      const h = this.hum;
      if (h && n.type === 'att' && inp.a && !h.j) {
        this.jump(h, 0, 0.82);
        h.j.blk = true;
        const e = Math.abs(L - 0.3);
        h.pf = e < 0.09 * this.lv.win;
        this.ev('time', { v: h.pf ? 'GREAT JUMP' : L > 0.3 ? 'EARLY' : 'LATE', ok: h.pf });
      }
      if (h && n.type === 'att' && !h.j && this.o.auto !== false && L < 0.16) {
        this.jump(h, 0, 0.7);
        h.j.blk = true;
      }
      if (f.t < T) return;
      if (n.type === 'att' && mw && this.pressT === null && f.t < T + late) return;
      switch (n.type) {
        case 'rec':
          return this.receive();
        case 'set':
          return this.setBall();
        case 'att':
          return this.attack();
        case 'net':
          this.ev('net', {});
          return this.floor();
        default:
          return this.floor();
      }
    }
    run(dt, inp) {
      const n = this.n,
        c = this.ctl >= 0 ? this.p[this.ctl] : null,
        mv = Math.hypot(inp.mx, inp.my);
      for (const p of this.p) {
        if (p.down > 0) {
          p.down -= dt;
          if (p.down <= 0) {
            p.vmax = 0;
            p.pose = 'ready';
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
            if (j.blk || j.att) {
              p.pt = 0.12;
              p.pose = 'crouch';
              p.vmax = 0;
            }
          } else if (j.t > 0) {
            const u = j.t / j.dur;
            p.z = j.h * 4 * u * (1 - u);
            if (j.blk) p.pose = 'block';
            else if (j.att && p.pt <= 0) p.pose = u < 0.55 ? 'load' : 'follow';
            p.pt = Math.max(p.pt, 0.02);
          } else if (j.t > -0.1) {
            p.pose = 'crouch';
            p.pt = 0.05;
          }
        }
        const air = p.z > 0.05,
          busy = p.down > 0;
        let v = p.vmax || 4.1 + this.sk(p, 'spd') * 1.4;
        if (this.phase !== 'rally')
          v = this.phase === 'serve' && p === this.server ? (this.charge !== undefined || this.pend ? 7.5 : 6) : 3.6;
        else if (this.human) v *= p.t ? this.lv.spd : p === c ? 1 : this.lv.mate;
        let mx = 0,
          my = 0;
        const steer =
          p === c &&
          this.human &&
          this.phase === 'rally' &&
          mv > 0.2 &&
          !busy &&
          ((n && n.type === 'rec' && n.who === p) ||
            (this.hum === p && n && n.type === 'att') ||
            (this.lock !== undefined && !(n && n.who === p)));
        if (steer) {
          mx = (inp.mx / Math.max(1, mv)) * v * dt;
          my = (inp.my / Math.max(1, mv)) * v * dt;
          if (this.hum === p) mx *= 0.15;
          if (n.who === p && this.o.auto !== false) {
            const dx = p.tx - p.x,
              dy = p.ty - p.y,
              l = D(dx, dy) || 1;
            mx = mx * 0.6 + (dx / l) * Math.min(l, v * dt) * 0.5;
            my = my * 0.6 + (dy / l) * Math.min(l, v * dt) * 0.5;
          }
        } else if (p.delay > 0) p.delay -= dt;
        else if (!busy) {
          const dx = p.tx - p.x,
            dy = p.ty - p.y,
            l = D(dx, dy),
            hold = p === c && this.human && this.o.auto === false && n && n.type === 'rec' && n.who === p;
          if (l > 0.04 && !hold) {
            const s = Math.min(l, v * dt);
            mx = (dx / l) * s;
            my = (dy / l) * s;
          }
        }
        if (busy && p.pose === 'dive') {
          mx = p.face * dt * Math.max(0, p.down - 0.45) * 5;
          my = 0;
        }
        if (air && !p.j?.att) {
          mx *= 0.25;
          my *= 0.25;
        }
        p.x += mx;
        p.y = cl(p.y + my, -2.5, 11.5);
        if (p.t === 0) p.x = Math.min(p.x, 8.75);
        else p.x = Math.max(p.x, 9.25);
        p.x = cl(p.x, -3.2, 21.2);
        p.sp = D(mx, my) / dt;
        p.dirx = mx;
        p.diry = my;
        if (p.pose === 'win' && this.phase === 'point') {
          if (p.sp < 0.5 && !p.j) p.z = Math.abs(Math.sin(this.t * 7 + p.i)) * 0.3;
          else p.z = 0;
        } else if (!p.j && p.z) p.z = 0;
        if (p.pt <= 0 && !busy) {
          p.pose = p.sp > 1.1 ? 'run' : this.phase === 'serve' && p === this.server ? 'idle' : 'ready';
          if (p.pose === 'run') {
            if (Math.abs(p.dirx) > Math.abs(p.diry) * 0.4) p.face = p.dirx > 0 ? 1 : -1;
          } else p.face = p.t ? -1 : 1;
        }
      }
    }
    hint() {
      // what the big button does right now
      if (this.phase === 'serve') return this.mine(this.server) && !this.sv && !this.pend ? 'serve' : '';
      if (this.phase !== 'rally') return '';
      const n = this.n;
      if (!n) return '';
      if (this.mine(n.who)) return n.type === 'rec' ? 'bump' : n.type === 'set' ? 'set' : n.type === 'att' ? 'spike' : '';
      if (n.type === 'att' && n.t === 1 && this.hum) return 'block';
      return '';
    }
    rating(s) {
      return cl(5.6 + s.kill * 0.21 + s.blk * 0.36 + s.ace * 0.4 + s.dig * 0.13 + s.good * 0.07 + s.ast * 0.09 - s.err * 0.32, 3, 10);
    }
    report(t) {
      return Object.values(this.stats[t]).map((s) => ({
        num: s.d.num,
        name: s.d.name,
        pos: s.d.pos,
        ...s,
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
  // a whole match between two computers
  SL.simMatch = (A, B, o = {}) => {
    const m = new SL.Match({ ...o, teams: [A, B], sim: true });
    let i = 0;
    while (!m.over && i++ < 400000) {
      m.step(1 / 30, {});
      m.events.length = 0;
    }
    return m;
  };
  // fast result for matches nobody watches: rally by rally from the two ratings
  SL.quick = (a, b, r, toPts = 25, best = 5) => {
    const p = 0.5 + (a - b) * 0.0085,
      sets = [0, 0],
      done = [];
    const day = (r() - 0.5) * 0.05;
    while (Math.max(...sets) <= best / 2) {
      const last = sets[0] + sets[1] === best - 1,
        g = last && best > 1 ? 15 : toPts,
        s = [0, 0];
      while (!(Math.max(...s) >= g && Math.abs(s[0] - s[1]) >= 2)) s[r() < p + day ? 0 : 1]++;
      sets[s[0] > s[1] ? 0 : 1]++;
      done.push(s);
    }
    return { sets, done };
  };
})();
