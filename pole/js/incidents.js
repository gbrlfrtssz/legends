// What goes wrong in a race: contact damage, spins, engine failures, yellow flags and the safety car. Also sector times.
(() => {
  const R = PL.Race.prototype,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    HURT = { Rookie: 0.4, Easy: 0.7 };
  R.setup = function () {
    this.crash = this.quali ? 0 : ({ Off: 0, Some: 1, Many: 2 }[this.crash] ?? 0);
    this.iR = PL.rng((this.seed || 1) * 7 + 99);
    this.yellow = null;
    this.sc = null;
    this.sb = [1e9, 1e9, 1e9];
    this.plan = [];
    if (!this.crash) return;
    const n = Math.floor((this.iR() * 1.5 * this.crash * this.laps) / 5 + 0.3),
      T = this.laps * this.tr.lap;
    for (let i = 0; i < n; i++) this.plan.push(T * (0.08 + 0.8 * this.iR()));
    this.plan.sort((a, b) => a - b);
  };
  R.running = function (c) {
    return !c.gone && !c.spin && !c.pit && !c.fin && c !== this.stop?.c;
  };
  R.gapTo = function (a, b) {
    let d = (a.s - b.s) % this.L;
    if (d > this.L / 2) d -= this.L;
    if (d < -this.L / 2) d += this.L;
    return d;
  };
  // a front wing goes in a hard hit from behind or into the wall. It costs grip and top speed until the next stop
  R.damage = function (c, q) {
    if (!this.crash || this.clock < 1 || (c.safe || 0) > this.clock) return;
    c.safe = this.clock + 1.2;
    const was = c.dmg || 0;
    c.dmg = Math.min(1, was + q * (c.me ? HURT[this.level] || 1 : 1));
    this.ev('bits', { c, n: 6 + q * 14 });
    if (c.me) this.ev('dmg', { q: c.dmg, first: was < 0.3 && c.dmg >= 0.3 });
  };
  R.lose = function (c, kind) {
    if (!this.running(c) || c.me) return false;
    c.spin = { t: 0, a: 0, kind, side: c.x >= 0 ? 1 : -1 };
    c.boost = 0;
    this.yellow = { c, t: 13 };
    this.ev('spin', { c, kind });
    const lead = this.order.find((x) => this.running(x));
    if (!this.sc && lead && this.laps - lead.lap >= 2 && this.iR() < 0.3 + 0.06 * this.crash) this.scAt = this.clock + 2.4;
    return true;
  };
  R.driveSpin = function (c, dt) {
    const S = c.spin,
      w = this.tr.wall - 0.24;
    S.t += dt;
    c.steer = 0;
    c.brk = 0;
    if (S.kind === 'spin') {
      c.v -= 27 * dt;
      S.a = Math.min(S.t * 6.5, 7.2);
      c.x += (S.side * w - c.x) * Math.min(1, dt * 1.5);
    } else {
      c.v -= 13 * dt;
      c.x += (S.side * w - c.x) * Math.min(1, dt * 0.8);
    }
    if (c.v < 0.6) {
      c.v = 0;
      c.gone = 1;
      c.out = 1;
      c.goneAt = this.clock;
    }
  };
  R.incidents = function (dt) {
    if (this.phase !== 'race') return;
    for (const c of this.cars) if (c.gone && !c.hide && this.clock - c.goneAt > 16) c.hide = 1;
    if (!this.crash) return;
    if (this.plan.length && this.clock > this.plan[0] && !this.sc) {
      this.plan.shift();
      const A = this.cars.filter((c) => this.running(c) && !c.me && Math.abs(this.gapTo(c, this.me)) > 25);
      if (A.length) this.lose(A[Math.floor(this.iR() * A.length)], this.iR() < 0.4 ? 'engine' : 'spin');
    }
    if (this.yellow && !this.sc && !this.scAt && (this.yellow.t -= dt) <= 0) {
      this.yellow = null;
      this.ev('clear');
    }
    if (this.scAt && this.clock > this.scAt) {
      this.scAt = 0;
      const l = this.order.find((c) => this.running(c));
      if (l && this.laps - l.lap >= 1) {
        this.sc = { s: (l.s + 95) % this.L, prog: l.prog + 95, v: 34, t: 0, ph: 'out', steer: 0 };
        this.ev('sc');
      }
    }
    const S = this.sc;
    if (!S) return;
    const i = this.seg(S.s),
      l = this.order.find((c) => this.running(c));
    S.ps = S.s;
    S.t += dt;
    const want = S.ph === 'in' ? 74 : Math.min(33, this.tr.pr[i] * 0.55);
    S.v += cl(want - S.v, -30 * dt, 16 * dt);
    S.s = (S.s + S.v * dt) % this.L;
    S.prog += S.v * dt;
    S.x = this.tr.line[i] * 0.6;
    if (!l) {
      this.sc = null;
      return;
    }
    if (S.prog < l.prog + 10) {
      S.prog = l.prog + 10;
      S.s = (l.s + 10) % this.L;
    }
    if (S.ph === 'out') {
      const run = this.cars.filter((c) => this.running(c)),
        last = Math.min(...run.map((c) => c.prog));
      if (S.t > 9 && (l.prog - last < run.length * 15 || S.t > 22)) {
        S.ph = 'in';
        S.t = 0;
        this.ev('scin');
      }
    } else if (S.t > 3.6) {
      this.sc = null;
      this.yellow = null;
      this.ev('clear', { sc: 1 });
    }
  };
  // behind the safety car: nobody passes, everybody closes up
  R.hold = function (c, dt) {
    if (c.fin || c.spin) return;
    const S = this.sc,
      i = this.seg(c.s),
      q = this.near(c),
      l = this.order.find((x) => this.running(x));
    let m = Math.min(54, this.tr.pr[i] * 0.8);
    if (q) m = Math.min(m, q.c.v + (q.d - 9.5) * 0.9);
    if (c === l) m = Math.min(m, S.ph === 'in' ? 36 : S.v + (S.prog - c.prog - 14) * 0.8);
    m = Math.max(6, m);
    if (c.v > m) c.v = Math.max(m, c.v - 42 * dt);
    c.over = 0;
  };
  R.sector = function (c, i, t) {
    const S = c.sbest || (c.sbest = [1e9, 1e9, 1e9]),
      k = t < this.sb[i] - 1e-6 ? 2 : t < S[i] ? 1 : 0;
    S[i] = Math.min(S[i], t);
    this.sb[i] = Math.min(this.sb[i], t);
    if (c.me && !c.fin) this.ev('sector', { i, t, k, d: t - this.sb[i] });
  };
  R.split = function (c) {
    if (c.lap < 1) return;
    const q = Math.min(2, Math.floor((c.s / this.L) * 3));
    if (q > (c.sq || 0)) {
      this.sector(c, c.sq || 0, c.lapT - (c.sT || 0));
      c.sT = c.lapT;
      c.sq = q;
    }
  };
})();
