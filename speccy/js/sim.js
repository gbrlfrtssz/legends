// Match engine: Australian rules, movement and AI. No drawing here, so it also runs without a screen (see tests/).
// Ground in metres: an oval 130 long (goal lines at x 0 and 130) and 80 wide. Team 0 always attacks to the right.
window.FL = window.FL || {};
(() => {
  const LEN = 130,
    WID = 80,
    MID = 40,
    G = 20,
    RX = 68,
    POST = 3.2,
    OUTER = 9.6,
    REAL = 1.2; // REAL: ground metres to the metres shown on screen
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, t) => a + (b - a) * t,
    hyp = Math.hypot;
  // spd, mate: running speed of the other side and of your own men. skill: how often they step, fend and go for a tackle. air: their rucks and marks.
  // gap: metres a defender leaves his man. two: seconds before a second man joins the tackle. read: how well their ball carrier picks his run, his kick and his moment to shoot. tac: their tackling
  const DIFF = {
    Easy: { wind: 0.6, spd: 1.012, mate: 1, skill: 1, air: 1.05, gap: 2.4, two: 1.4, read: 0.8, tac: -0.03 },
    Normal: { wind: 1, spd: 1.059, mate: 0.98, skill: 1.5, air: 1.43, gap: 1.7, two: 0.65, read: 1.35, tac: 0.04 },
    Hard: { wind: 1.25, spd: 1.074, mate: 0.97, skill: 1.75, air: 1.62, gap: 1.4, two: 0.4, read: 1.6, tac: 0.07 }
  };
  // Player Career: eight of the nine men play by themselves, so the other side is a little kinder there
  const SOLO = {
    Easy: { spd: 0.98, mate: 1.01, air: 0.8 },
    Normal: { spd: 1.008, mate: 1, air: 0.95, tac: 0.02 },
    Hard: { spd: 1.02, mate: 1.01, air: 1.08, tac: 0.03, gap: 1.6 }
  };
  // how hard the other side is to beat, in rating points for skill only (never speed, strength or stamina): base for two equal sides, then a share of
  // every point your side is rated above it (over) or below it (under). Player Career keeps the plain level
  const TOUGH = {
    Easy: { base: 5, over: 1.5, under: 1.1 },
    Normal: { base: 9.5, over: 1.5, under: 1.1 },
    Hard: { base: 4.3, over: 1.5, under: 1.1 }
  };
  const BODY = { spd: 1, acc: 1, str: 1, sta: 1 };
  // slots: 0 KD 1 GD 2 GD 3 RK 4 MID 5 MID 6 GF 7 GF 8 KF. Everybody has a direct opponent: three back, three in the middle, three forward
  const OPP = [8, 6, 7, 3, 4, 5, 1, 2, 0];
  // where each man sits around the ball when his side has it: metres ahead, metres across, share of the width kept from the middle
  const SHAPE = [
    [-30, 0, 0.2],
    [-17, -17, 0.5],
    [-17, 17, 0.5],
    [-5, 9, 0.9],
    [7, -9, 0.95],
    [-1, 11, 0.95],
    [25, -16, 0.5],
    [27, 16, 0.5],
    [33, 0, 0.5]
  ];
  const CELEB = ['plane', 'slide', 'flex', 'pump', 'jump', 'plane', 'slide']; // every man has his own way to celebrate a goal
  const half = (x) => 40 * Math.sqrt(Math.max(0.02, 1 - ((x - LEN / 2) / RX) ** 2)); // half width of the oval at x
  const inY = (x, y, m = 2) => {
    const h = half(cl(x, 0, LEN)) - m;
    return cl(y, MID - h, MID + h);
  };
  const out = (x, y) => Math.abs(y - MID) > half(cl(x, 0, LEN));

  class Match {
    constructor({
      squads,
      halfLen = 120,
      seed = 1,
      difficulty = 'Normal',
      human = true,
      bench = [[], []],
      lock,
      big = false,
      from,
      autoRun = true,
      wet = false
    }) {
      this.r = FL.rng(seed);
      this.diff = lock === undefined ? DIFF[difficulty] : { ...DIFF[difficulty], ...SOLO[difficulty] };
      this.level = difficulty;
      this.human = human;
      this.bench = bench.map((b) => b.slice());
      this.lock = lock;
      this.autoRun = autoRun;
      this.big = big;
      this.wet = wet;
      this.mel = null; // wet: rain makes the ball greasy for everybody
      this.halfLen = halfLen;
      this.clock = halfLen;
      this.half = 1;
      this.golden = false;
      this.score = [0, 0];
      this.gb = [
        [0, 0],
        [0, 0]
      ];
      this.poss = 0;
      this.events = [];
      this.mom = [0, 0];
      this.fire = [0, 0];
      this.t = 0;
      this.slow = 0;
      this.phase = 'pre';
      this.off = [];
      this.timer = 0;
      this.next = null;
      this.over = false;
      this.ctl = -1;
      this.mk = null;
      this.siren = false;
      this.stat = [0, 1].map(() => ({ disp: 0, marks: 0, tackles: 0, hitouts: 0, in50: 0, frees: 0, errors: 0, time: 0 }));
      {
        const T = TOUGH[difficulty],
          avg = (l) => l.reduce((a, d) => a + d.ovr, 0) / l.length,
          gap = avg(squads[0]) - avg(squads[1]);
        this.tough = human && lock === undefined ? cl(T.base + gap * (gap > 0 ? T.over : T.under), -6, 24) : 0;
      }
      this.p = [];
      squads.forEach((nine, t) =>
        nine.forEach((d, i) =>
          this.p.push({
            id: t * 9 + i,
            t,
            i,
            d,
            x: 65,
            y: 40,
            vx: 0,
            vy: 0,
            tx: 65,
            ty: 40,
            sf: 1,
            face: t ? -1 : 1,
            st: 'up',
            tm: 0,
            cd: 0,
            fend: 0,
            step: 0,
            sdir: 0,
            slowT: 0,
            stam: 100,
            form: cl(d.form0 || 0, -4, 4),
            dist: 0,
            ai: 0,
            ld: 0,
            lx: 0,
            ly: 0,
            s: zero()
          })
        )
      );
      this.ball = { x: 65, y: 40, z: 0, vx: 0, vy: 0, vz: 0, c: null, mode: 'dead' };
      if (from) {
        this.half = 3;
        this.gb = from.map((q) => q.slice());
        this.tally();
      } // coming off the bench: second half only
      this.centre(true);
    }
    // ---- helpers
    dir(t) {
      return t ? -1 : 1;
    }
    fx(t, x) {
      return t ? LEN - x : x;
    } // metres from the goal team t defends
    wx(t, f) {
      return t ? LEN - f : f;
    }
    team(t) {
      return this.p.slice(t * 9, t * 9 + 9);
    }
    ev(e, o = {}) {
      this.events.push({ e, ...o });
    }
    tally() {
      this.score = this.gb.map(([g, b]) => g * 6 + b);
    }
    tight() {
      return this.big || this.golden || (this.half === 4 && this.clock < 40 && Math.abs(this.score[0] - this.score[1]) <= 12);
    }
    att(p, k) {
      const tr = p.d.trait;
      return (
        (p.d.a[k] + (p.t === 1 && !BODY[k] ? this.tough : 0)) * (1 + p.form * 0.006) +
        (this.fire[p.t] > 0 ? 5 : 0) +
        (tr && this.tight() ? (tr === 'clutch' ? 4 : tr === 'nervy' ? -3 : 0) : 0)
      );
    }
    near(t, x, y, f = () => true) {
      let b = null,
        bd = 1e9;
      for (const p of this.team(t))
        if (f(p)) {
          const d = hyp(p.x - x, p.y - y);
          if (d < bd) {
            bd = d;
            b = p;
          }
        }
      return b;
    }
    room(p) {
      let m = 40;
      for (const q of this.team(1 - p.t)) if (q.st === 'up') m = Math.min(m, hyp(q.x - p.x, q.y - p.y));
      return m;
    } // metres to the closest opponent
    goalDist(p) {
      return hyp(LEN - this.fx(p.t, p.x), p.y - MID);
    }
    angle(p) {
      return Math.min(1, Math.atan2(Math.abs(p.y - MID), Math.max(0.5, LEN - this.fx(p.t, p.x))) / 1.45);
    } // 0 straight in front, 1 on the boundary
    form(p, v) {
      if (v > 0 && p.d.trait === 'streak') v *= 1.6;
      if (v < 0 && this.team(p.t).some((q) => q !== p && q.d.trait === 'leader')) v *= 0.6;
      p.form = cl(p.form + v, -10, 10);
    }
    boost(t, v) {
      if (this.fire[t] > 0) return;
      this.mom[t] = cl(this.mom[t] + v, 0, 100);
      if (this.mom[t] >= 100) {
        this.mom[t] = 0;
        this.fire[t] = 10;
        this.ev('fire', { t });
      }
    }
    wait(phase, s, fn) {
      this.phase = phase;
      this.timer = s;
      this.next = fn;
    }
    speed(p) {
      let v = 5.8 + (this.att(p, 'spd') - 55) * 0.07;
      v *= 0.86 + (0.14 * p.stam) / 100;
      const c = this.ball.c === p;
      if (p.slowT > 0) v *= 0.55;
      if (this.fire[p.t] > 0) v *= 1.05;
      v *= c ? 1.22 : 1.2;
      if (this.human) v *= p.t ? this.diff.spd : p.id === this.ctl ? 1.03 : this.diff.mate;
      return v;
    }
    take(id) {
      this.ctl = this.lock ?? id;
    } // Player Career locks control to one man
    mine(p) {
      return this.human && !!p && p.t === 0 && (this.lock === undefined || this.lock === p.id);
    }
    give(p) {
      const b = this.ball,
        prev = this.poss;
      b.c = p;
      b.mode = 'held';
      b.z = 0;
      b.vx = b.vy = b.vz = 0;
      this.poss = p.t;
      p.ai = 0;
      p.got = this.t;
      p.gx = p.x;
      p.gy = p.y;
      p.beat = 0;
      p.tricks = 0;
      p.bo = 0;
      p.prior = 0;
      p.think = 0.25 + this.r() * 0.35;
      this.aim = null;
      this.aimUsed = 0;
      this.fgAim = null;
      this.cat = null;
      this.mk = null;
      if (this.fx(p.t, p.x) > LEN - 46 && this.in50 !== p.t) {
        this.in50 = p.t;
        this.stat[p.t].in50++;
      }
      if (p.t === 0) this.take(p.id);
      else if (prev !== p.t || this.ctl < 0) this.pick();
    }
    pick(skip) {
      if (this.lock !== undefined) {
        this.ctl = this.lock;
        return;
      }
      const b = this.ball,
        q = this.near(0, b.x + (this.poss ? -1 : 0), b.y, (p) => p.st === 'up' && p.id !== skip);
      if (q) this.take(q.id);
    }
    dead() {
      this.ball.c = null;
      this.ball.mode = 'dead';
      this.mk = null;
      this.fgAim = null;
      this.aim = null;
      this.cat = null;
      this.wrap = null;
    }
    // ---- stoppages
    centre(first) {
      this.dead();
      this.in50 = -1;
      Object.assign(this.ball, { x: LEN / 2, y: MID, z: 0 });
      const spot = [
        [17, 40],
        [27, 25],
        [27, 55],
        [64, 40],
        [58, 31],
        [57, 50],
        [99, 25],
        [99, 55],
        [109, 40]
      ];
      for (const p of this.p) {
        const [f, y] = spot[p.i];
        p.x = this.wx(p.t, f);
        p.y = p.t ? WID - y : y;
        if (p.i < 3) {
          const o = spot[OPP[p.i]];
          p.x = this.wx(1 - p.t, o[0] + 2.5);
          p.y = p.t ? o[1] : WID - o[1];
        }
        p.st = 'up';
        p.vx = p.vy = 0;
        p.tx = p.x;
        p.ty = p.y;
        p.tm = 0;
        p.face = this.dir(p.t);
        p.animT = 0;
      }
      this.take(3);
      this.ev('centre');
      this.wait('stop', first ? 1.5 : 1.2, () => this.ruck(LEN / 2, MID));
    }
    ballUp(x, y, why) {
      // ball-up or boundary throw-in: the two rucks go at it where the play stopped
      if (this.ended()) return;
      x = cl(x, 5, LEN - 5);
      y = inY(x, y, 7);
      this.dead();
      Object.assign(this.ball, { x, y, z: 0 });
      this.ev('msg', { text: why });
      this.ev('whistle');
      this.set = { x, y };
      if (this.lock === undefined) this.take(3);
      this.wait('stop', 1.25, () => this.ruck(x, y));
    }
    ruck(x, y) {
      if (this.ended()) return;
      const R = [this.p[3], this.p[12]];
      this.phase = 'ruck';
      this.timer = 0;
      this.next = null;
      Object.assign(this.ball, { x, y, z: 0.5, mode: 'toss', c: null });
      this.set = null;
      R.forEach((p, t) => {
        p.st = 'up';
        p.vx = p.vy = 0;
        if (hyp(p.x - x, p.y - y) > 5) {
          p.x = x - this.dir(t) * 3;
          p.y = y;
        }
      });
      const me = this.mine(R[0]);
      if (me) this.take(3);
      this.rk = {
        x,
        y,
        R,
        t: 0,
        T: 1.5,
        me,
        win:
          cl(0.3 + (this.att(R[0], 'str') - this.att(R[1], 'str')) * 0.004, 0.17, 0.42) * { Easy: 1.3, Normal: 1, Hard: 0.8 }[this.level],
        done: 0,
        ok: false,
        left: 1.5
      };
      this.ev('ruck', { me });
    }
    ruckStep(dt, inp) {
      const k = this.rk,
        b = this.ball;
      k.t += dt;
      k.left = k.T - k.t;
      const u = k.t / k.T;
      b.z = 0.5 + Math.sin(Math.min(1, u * 0.86) * Math.PI) * 7.2;
      b.x = k.x;
      b.y = k.y;
      k.R.forEach((p, t) => {
        p.tx = k.x - this.dir(t) * 0.9;
        p.ty = k.y + (t ? 0.5 : -0.5);
        p.sf = 0.75;
        p.jump = u > 0.72 ? Math.sin(((u - 0.72) / 0.5) * Math.PI) : 0;
      });
      if (k.me && !k.done && (inp.special || inp.tap || inp.hit) && k.left < 1.1) {
        k.done = 1;
        k.ok = k.left <= k.win;
        k.dx = inp.mx || 0;
        k.dy = inp.my || 0;
        this.ev('catchtry', { ok: k.ok });
      }
      if (u < 1) return;
      const s = k.R.map(
        (p) => this.att(p, 'str') * 0.35 + this.att(p, 'mrk') * 0.35 + ((p.d.look.cm || 200) - 200) * 0.5 + p.stam * 0.04 + this.r() * 26
      );
      if (k.me) s[0] += k.ok ? 19 : k.done ? -10 : -5;
      if (this.human) s[1] += (this.diff.air - 1) * 12;
      const w = s[0] > s[1] ? 0 : 1,
        p = k.R[w],
        d = this.dir(w);
      this.stat[w].hitouts++;
      p.s.ho++;
      this.boost(w, 5);
      this.rk = null;
      for (const q of k.R) {
        q.jump = 0;
        q.cd = 0.7;
        q.anim = 'reach';
        q.animT = 0.3;
      }
      this.poss = w;
      let gx = b.x + d * 5,
        gy = b.y + (this.r() < 0.5 ? -5 : 5);
      if (w === 0 && k.me && hyp(k.dx, k.dy) > 0.3) {
        const l = hyp(k.dx, k.dy);
        gx = b.x + (k.dx / l) * 7;
        gy = b.y + (k.dy / l) * 7;
      } else {
        const m = this.near(w, b.x + d * 2, b.y, (q) => q.i !== 3 && q.st === 'up' && hyp(q.x - b.x, q.y - b.y) < 13);
        if (m) {
          gx = lerp(b.x, m.x + m.vx * 0.5, 0.85) + (this.r() - 0.5) * 4;
          gy = lerp(b.y, m.y + m.vy * 0.5, 0.85) + (this.r() - 0.5) * 4;
        }
      }
      const T = 0.62;
      Object.assign(b, {
        mode: 'air',
        kind: 'tap',
        kt: w,
        by: p,
        at: this.t,
        bounced: 0,
        z: 3,
        vx: (gx - b.x) / T,
        vy: (gy - b.y) / T,
        vz: (G * T) / 2 - 3 / T
      });
      this.phase = 'live';
      this.liveT = 0;
      this.ev('tapout', { p, me: k.me && w === 0 });
      if (this.lock === undefined) {
        const m = this.near(0, gx, gy, (q) => q.st === 'up' && q.i !== 3);
        if (m) this.take(m.id);
      }
    }
    // a man alone with the ball that nobody may tackle: after a mark, a free kick or a kick-in
    hold(p, kind) {
      this.mel = null;
      this.give(p);
      this.phase = 'live';
      this.timer = 0;
      this.next = null;
      this.liveT = 9;
      p.st = 'up';
      p.vx *= 0.2;
      p.vy *= 0.2;
      this.mk = { p, kind, t: 0, max: kind === 'kickin' ? 5 : 5.5, go: 0.8 + this.r() * 0.8, push: 0 };
      for (const q of this.p) if (q !== p) q.cd = Math.max(q.cd, 0.4);
    }
    free(t, x, y, why, who, extra) {
      // free kick to team t
      this.stat[t].frees++;
      const adv = extra ? 42 : 0;
      x = this.wx(t, cl(this.fx(t, x) + adv, 3, LEN - 5));
      y = inY(x, y, 3);
      this.dead();
      Object.assign(this.ball, { x, y, z: 0 });
      this.poss = t;
      this.ev('msg', { text: why, t, free: 1 });
      this.ev('whistle');
      const p = who || this.near(t, x, y);
      if (p.t === 0) this.take(p.id);
      this.fk = { p, x, y };
      if (/HIGH|HOLDING/.test(why)) {
        const f = (q) => q !== p && q.st === 'up' && q.i !== 3,
          a = this.near(0, x, y, f),
          c = this.near(1, x, y, f);
        this.mel = a && c && hyp(a.x - c.x, a.y - c.y) < 16 ? [a, c] : null;
      }
      this.wait('stop', extra ? 1.7 : this.mel ? 1.55 : 1.1, () => {
        this.fk = null;
        p.x = x;
        p.y = y;
        if (this.siren && !this.canShoot(p)) return this.ended(true);
        this.hold(p, 'free');
      });
    }
    kickIn(t) {
      this.dead();
      this.in50 = -1;
      const x = this.wx(t, 4),
        p = this.team(t)
          .slice(0, 3)
          .sort((a, b) => b.d.a.kic - a.d.a.kic)[0];
      Object.assign(this.ball, { x, y: MID, z: 0 });
      this.poss = t;
      if (this.ended()) return;
      this.fk = { p, x, y: MID };
      if (t === 0) this.take(p.id);
      this.wait('stop', 1.5, () => {
        this.fk = null;
        p.x = x;
        p.y = MID;
        this.hold(p, 'kickin');
      });
    }
    // ---- the clock. A mark or a free kick in range before the siren still gets its shot
    ended(force) {
      if (!(this.clock <= 0) && !force) return false;
      if (this.phase === 'over') return true;
      this.dead();
      this.siren = false;
      this.set = this.fk = this.rk = null;
      const level = this.score[0] === this.score[1];
      if (this.half < 4 || (level && this.big)) {
        const extra = this.half >= 4;
        this.ev(extra ? 'golden' : 'half', { q: this.half });
        this.wait('half', extra ? 3 : this.half === 2 ? 3.4 : 2.7, () => {
          if (extra) {
            this.golden = true;
            this.clock = Math.min(60, this.halfLen);
          } else {
            this.half++;
            this.clock = this.halfLen;
          }
          for (const p of this.p) p.stam = Math.min(100, p.stam + (this.half === 3 ? 60 : 35));
          this.centre();
        });
        return true;
      }
      this.phase = 'over';
      this.over = true;
      this.next = null;
      this.timer = 0;
      this.ev('full');
      return true;
    }
    // ---- disposals
    mates(p, side) {
      // handball option above (-1) or below (+1): close, free and preferably in front
      const f = this.fx(p.t, p.x);
      let b = null,
        bs = 1e9;
      for (const q of this.team(p.t)) {
        if (q === p || q.st !== 'up') continue;
        const dy = (q.y - p.y) * side,
          dx = this.fx(p.t, q.x) - f,
          d = hyp(dx, dy);
        if (dy < 0.8 || d > 21 || Math.abs(dx) > 15) continue;
        const s = d - dx * 0.35 - Math.min(6, this.room(q)) * 1.3;
        if (s < bs) {
          bs = s;
          b = q;
        }
      }
      return b;
    }
    longMate(p, side) {
      const n = this.mates(p, side);
      let b = null,
        bs = 1e9;
      for (const q of this.team(p.t)) {
        if (q === p || q === n || q.st !== 'up') continue;
        const dy = (q.y - p.y) * side,
          d = hyp(q.x - p.x, dy);
        if (dy < 0.8 || d > 27) continue;
        const s = Math.abs(d - 18) - Math.min(8, this.room(q));
        if (s < bs) {
          bs = s;
          b = q;
        }
      }
      return b || n;
    }
    disposal(p) {
      p.s.di++;
      this.stat[p.t].disp++;
      this.last = p;
    }
    pass(p, side, long, to) {
      const q = to || (long ? this.longMate(p, side) : this.mates(p, side));
      if (!q) return false;
      const b = this.ball,
        d = hyp(q.x - p.x, q.y - p.y);
      this.disposal(p);
      this.mk = null;
      this.fgAim = null;
      b.c = null;
      b.mode = 'pass';
      b.from = p;
      b.to = q;
      b.sx = p.x;
      b.sy = p.y;
      b.pt = 0;
      b.pd = 0.1 + d / 27;
      b.long = d > 14;
      b.tried = {};
      p.anim = 'pass';
      p.animT = 0.28;
      this.ev('pass');
      if (p.t === 0) this.take(q.id);
      return true;
    }
    range(p) {
      return 30 + this.att(p, 'kic') * 0.2;
    } // about 46 to 50 metres of ground, 55 to 60 on the scale players know
    // the man to kick to: somebody ahead who is free, or a tall in a good spot. Kept for a moment so the arrow does not jump about
    target(p) {
      const f = this.fx(p.t, p.x),
        R = this.range(p) - 2,
        val = (q) => {
          const dx = this.fx(p.t, q.x) - f,
            d = hyp(q.x - p.x, q.y - p.y);
          if (q === p || q.st !== 'up' || d < 12 || d > R) return -99;
          return (
            Math.min(11, this.room(q)) * 1.7 +
            dx * 0.36 -
            Math.abs(d - 26) * 0.12 +
            (this.att(q, 'mrk') - 75) * 0.07 -
            (dx < 2 ? 6 : 0) -
            (q.hot > 0 ? 7 : 0)
          );
        };
      if (p.tgT > this.t && p.tg && val(p.tg) > -50) return p.tg;
      let b = null,
        bs = -40;
      for (const q of this.team(p.t)) {
        const s = val(q) + (q === p.tg ? 4 : 0);
        if (s > bs) {
          bs = s;
          b = q;
        }
      }
      p.tg = b;
      p.tgv = bs;
      p.tgT = this.t + 0.3;
      return b;
    }
    flight(d) {
      return 0.62 + d / 27;
    }
    arc(p, a) {
      const T = this.flight(hyp(a.dx, a.dy));
      return { T, h: (G * T) / 2 };
    }
    // kick to a point on the ground. to = the team-mate it is meant for
    kickTo(p, gx, gy, to, shot) {
      const b = this.ball,
        k = this.att(p, 'kic'),
        hurry = !this.mk && this.room(p) < 2.6 ? 1.7 : 1,
        d0 = hyp(gx - p.x, gy - p.y),
        e = () => (shot ? 0 : (this.r() - 0.5) * (112 - k) * 0.0066 * d0 * hurry * (this.wet ? 1.12 : 1));
      gx += e();
      gy += e();
      const T = this.flight(hyp(gx - p.x, gy - p.y));
      this.disposal(p);
      this.mk = null;
      this.fgAim = null;
      this.aim = null;
      if (to) to.hot = 14;
      Object.assign(b, {
        c: null,
        mode: 'air',
        kind: shot ? 'shot' : 'kick',
        x: p.x,
        y: p.y,
        z: 0.5,
        kt: p.t,
        by: p,
        to,
        kx: p.x,
        ky: p.y,
        len: d0,
        bounced: 0,
        at: this.t,
        vx: (gx - p.x) / T,
        vy: (gy - p.y) / T,
        vz: (G * T) / 2 - 0.5 / T,
        touched: 0,
        tested: 0
      });
      p.anim = 'kick';
      p.animT = 0.4;
      p.face = Math.sign(b.vx) || p.face;
      this.landing();
      this.ev('kick', { big: d0 > 24 ? 1 : 0 });
      if (p.t === 0) this.take(p.id);
      if (!shot || d0 > LEN) this.contest();
      else if (shot && !b.over) this.contest();
    }
    passKick(p) {
      const q = this.target(p);
      if (!q) {
        const f = this.fx(p.t, p.x),
          R = this.range(p) * 0.9;
        return this.kickTo(p, this.wx(p.t, Math.min(LEN - 3, f + R)), inY(p.x, lerp(p.y, MID, 0.5)), null);
      }
      const T = this.flight(hyp(q.x - p.x, q.y - p.y)),
        gx = cl(q.x + q.vx * T * 0.55, 2, LEN - 2);
      this.kickTo(p, gx, inY(gx, q.y + q.vy * T * 0.55), q);
    }
    landing() {
      const b = this.ball,
        T = (b.vz + Math.sqrt(b.vz * b.vz + 2 * G * b.z)) / G;
      b.lx = b.x + b.vx * T;
      b.ly = b.y + b.vy * T;
      b.lt = T;
    }
    // ---- marking contests. The closest man of each side runs under the ball by himself; the player only has to time MARK (or SPOIL)
    contest() {
      const b = this.ball;
      this.cat = null;
      if (b.len < 10) return;
      const x = b.lx,
        y = b.ly,
        up = (q) => q.st === 'up' && q !== b.by,
        A = b.to && b.to.st === 'up' ? b.to : this.near(b.kt, x, y, up),
        B = this.near(1 - b.kt, x, y, up);
      b.men = b.kt ? [B, A] : [A, B];
      const me = b.men[0];
      if (!this.human) return;
      if (this.lock !== undefined && (!me || me.id !== this.lock)) return;
      if (!me || hyp(me.x - x, me.y - y) > 9 * b.lt + 3) return;
      const foe = b.men[1],
        pack = foe && hyp(foe.x - x, foe.y - y) < 8 * b.lt;
      this.cat = {
        p: me,
        foe,
        pack,
        def: b.kt === 1,
        win: cl(
          (0.36 + (this.att(me, 'mrk') - 80) * 0.004 + (pack ? 0 : 0.12)) * { Easy: 1.3, Normal: 1, Hard: 0.82 }[this.level],
          0.2,
          0.6
        ),
        left: 9,
        done: 0,
        ok: false,
        best: false
      };
      this.take(me.id);
      this.ev('under', { p: me, def: this.cat.def, pack });
    }
    tryCatch(spoil) {
      const q = this.cat;
      if (q.done || q.left > 1.1) return;
      q.done = 1;
      q.spoil = !!spoil;
      const w = q.win * (spoil ? 1.45 : 1);
      q.ok = q.left <= w;
      q.best = !spoil && q.left <= Math.max(0.07, w * 0.25);
      this.ev('catchtry', { ok: q.ok });
    }
    drop() {
      // the ball arrives: who takes it?
      const b = this.ball,
        q = this.cat,
        at = (t) => {
          const l = this.team(t).filter((p) => p.st === 'up' && p !== b.by && hyp(p.x - b.x, p.y - b.y) < 2.7);
          if (!l.length) return null;
          const m = b.men && b.men[t];
          return l.includes(m) ? m : l.sort((p, r) => hyp(p.x - b.x, p.y - b.y) - hyp(r.x - b.x, r.y - b.y))[0];
        },
        A = at(b.kt),
        B = at(1 - b.kt);
      this.cat = null;
      b.tested = 1;
      if (!A && !B) return;
      const val = (p) => {
          if (!p) return -99;
          let v =
            this.att(p, 'mrk') * 0.42 +
            this.att(p, 'str') * 0.14 +
            ((p.d.look.cm || 188) - 188) * 0.35 +
            this.r() * 24 -
            hyp(p.x - b.x, p.y - b.y) * 3 +
            (p === b.to ? 2 : 0);
          if (q && q.p === p) v += q.done && !q.spoil ? (q.best ? 25 : q.ok ? 13 : -9) : q.spoil ? -40 : 1;
          else if (this.human && p.t === 1) v += (this.diff.air - 1) * 22;
          return v;
        },
        a = val(A),
        c = val(B);
      if (q && q.spoil && q.ok && q.foe && A) {
        this.boost(0, 7);
        this.form(q.p, 0.5);
        this.ev('spoil', { p: q.p });
        return this.spill(b.x, b.y);
      }
      if (!A || !B) {
        const p = A || B,
          u = q && q.p === p ? (q.ok && !q.spoil ? 1 : q.done ? 0.45 : 0.82) : 0.9 + (this.att(p, 'mrk') - 80) * 0.005;
        if (this.r() < u - (this.wet ? 0.07 : 0)) return this.mark(p, false);
        p.s.er++;
        this.stat[p.t].errors++;
        this.ev('drop', { p });
        return this.spill(b.x, b.y);
      }
      const W = a > c ? A : B,
        X = W === A ? B : A,
        gap = Math.abs(a - c),
        clean = (q && q.p === W && q.ok ? 2 : 9) + (this.wet ? 3 : 0);
      if (gap > clean) {
        const sp = q && q.p === W ? q.best : gap > 22 && this.r() < 0.4;
        return this.mark(W, true, sp ? X : null);
      }
      this.ev('spoil', { p: W === A ? B : W });
      this.spill(b.x, b.y);
    }
    mark(p, contested, over) {
      const b = this.ball;
      p.s.mk++;
      this.stat[p.t].marks++;
      this.form(p, contested ? 1.5 : 0.4);
      this.boost(p.t, over ? 26 : contested ? 12 : 4);
      const short = b.len < 12;
      p.x = lerp(p.x, b.x, 0.6);
      p.y = inY(p.x, lerp(p.y, b.y, 0.6), 0.5);
      const kt = b.kt;
      if (over) {
        this.ev('speccy', { p, o: over });
        this.slow = 1.1;
        p.st = 'spec';
        p.tm = 0.95;
        over.st = 'under';
        over.tm = 0.95;
        over.x = p.x + this.dir(p.t) * 0.5;
        over.y = p.y + 0.2;
        over.vx = over.vy = p.vx = p.vy = 0;
        b.c = p;
        b.mode = 'held';
        this.poss = p.t;
        if (p.t === 0) this.take(p.id);
        this.wait('spec', 0.95, () => {
          over.st = 'miss';
          over.tm = 0.7;
          over.kn = 1;
          this.afterMark(p);
        });
        return;
      }
      this.ev('mark', { p, contested, int: p.t !== kt });
      if (short && !this.siren) {
        this.give(p);
        this.phase = 'live';
        return;
      }
      this.afterMark(p);
    }
    afterMark(p) {
      p.st = 'up';
      if (this.siren && !this.canShoot(p)) return this.ended(true);
      this.hold(p, 'mark');
      p.anim = 'catch';
      p.animT = 0.3;
    }
    spill(x, y, v = 5) {
      const b = this.ball;
      this.mk = null;
      this.cat = null;
      b.c = null;
      Object.assign(b, {
        mode: 'air',
        kind: 'loose',
        bounced: 1,
        tested: 1,
        len: 0,
        x,
        y,
        z: 1.6,
        vx: (this.r() - 0.5) * 2 * v,
        vy: (this.r() - 0.5) * 2 * v,
        vz: 3.5,
        at: this.t
      });
      this.phase = 'live';
      this.timer = 0;
      this.next = null;
      if (this.siren) return this.ended(true);
      if (this.lock === undefined && this.human) this.pick();
    }
    // ---- shots. Set shot: its own view, direction then power. On the run: stop the arrow between the posts
    canShoot(p) {
      const f = this.fx(p.t, p.x);
      return this.goalDist(p) < this.range(p) && f > LEN / 2;
    }
    chance(p, set) {
      const d = this.goalDist(p),
        press = this.room(p) < 2.4 && !set;
      return cl(
        1 - Math.max(0, d - 9) / 52 - this.angle(p) * 0.55 + (this.att(p, 'kic') - 82) / 120 - (press ? 0.17 : 0) - (set ? 0 : 0.07),
        0.07,
        0.97
      );
    }
    goalAim(dt, inp) {
      const p = this.ball.c,
        me = this.phase === 'live' && this.mine(p) && p.st === 'up' && (this.lock === undefined || this.lock === p.id);
      if (!me) {
        this.fgAim = null;
        this.shot = null;
        return;
      }
      this.shot = this.canShoot(p) ? { dist: Math.round(this.goalDist(p) * REAL), set: !!this.mk && this.mk.kind !== 'kickin' } : null;
      if (!this.fgAim) {
        if (inp.fg && this.shot) {
          if (this.shot.set) return this.setShot(p);
          const c = this.chance(p);
          this.fgAim = { p, t: this.r() * 2, a: 0, win: cl(c * 0.54, 0.11, 0.5), sp: 3.1 + this.goalDist(p) * 0.035, held: 0 };
        }
        return;
      }
      const f = this.fgAim;
      f.t += dt;
      f.held += dt;
      f.a = Math.sin(f.t * f.sp);
      if (inp.cancel) {
        this.fgAim = null;
        return;
      }
      if ((f.held > 0.12 && (inp.fg || inp.special || inp.tap || inp.kick)) || f.held > 2.4) this.snap(p, f.a, f.win);
    }
    // a = where the arrow was, win = half the goal mouth on that scale
    snap(p, a, win) {
      const m = Math.abs(a),
        s = Math.sign(a) || 1,
        off = m < win ? (a / win) * (POST - 0.5) : s * (POST + 0.12 + (m - win) * 14);
      const d = this.dir(p.t),
        gx = this.wx(p.t, LEN + 5),
        far = this.goalDist(p) + 1;
      const k = (gx - p.x) / (this.wx(p.t, LEN) - p.x);
      this.ev('shot', { p });
      this.ball.over = 1;
      this.kickTo(p, gx, p.y + (MID + off - p.y) * k, null, 1);
      this.ball.over = 0;
    }
    aiSnap(p) {
      const c = this.chance(p) * (this.human && p.t ? 0.9 + 0.1 * this.diff.read : 1),
        w = 0.4,
        a =
          this.r() < c ? (this.r() - 0.5) * 2 * w * 0.9 : (this.r() < 0.5 ? -1 : 1) * (w + 0.05 + this.r() * (this.r() < 0.8 ? 0.36 : 0.7));
      this.snap(p, a, w);
    }
    setShot(p) {
      const d = this.goalDist(p),
        an = this.angle(p),
        kic = this.att(p, 'kic'),
        user = this.mine(p);
      this.mk = null;
      this.fgAim = null;
      this.shot = null;
      this.cat = null;
      this.disposal(p);
      this.cv = {
        t: p.t,
        k: p,
        d,
        off: an,
        side: ((p.y - MID) / Math.max(4, d)) * (p.t ? -1 : 1),
        win: cl(0.41 - Math.max(0, d - 12) * 0.0048 - an * 0.17 + (kic - 82) / 230, 0.1, 0.5),
        need: cl(0.34 + d * 0.0098, 0.4, 0.88),
        stage: 0,
        aim: 0,
        pow: 0,
        ct: 0,
        wind: cl((this.r() * 2 - 1) * (this.human ? this.diff.wind : 1), -1, 1),
        user
      };
      p.vx = p.vy = 0;
      this.phase = 'conv';
      this.timer = 0;
      this.next = null;
      this.ev('conv', { t: p.t, p });
      if (!user) {
        const c = this.cv,
          ok = this.r() < this.chance(p, 1),
          s = this.r() < 0.5 ? -1 : 1;
        c.pow = Math.min(1, c.need + 0.1);
        c.short = !ok && this.r() < 0.12;
        c.res = ok ? (this.r() - 0.5) * 1.7 * c.win : s * (c.win + 0.04 + this.r() * (this.r() < 0.85 ? 0.28 : 0.6));
        c.aim = c.res - this.drift(c);
        c.stage = -1;
      }
    }
    drift(c) {
      return c.wind * (0.46 - 0.16 * c.pow) * (0.45 + c.d / 75);
    } // wind moves a long kick more; a hard kick drifts a little less
    convStep(dt, inp) {
      const c = this.cv;
      c.ct += dt;
      if (c.stage === 2 && !c.hit && c.ct > 0.42) {
        c.hit = 1;
        this.ev('kick', { big: 1 });
      }
      if (c.stage === -1 && c.ct > 0.8) {
        c.stage = 2;
        c.ct = 0;
      } else if (c.stage === 0) {
        c.aim = Math.sin(c.ct * (2.1 + c.off * 0.9 + c.d * 0.012));
        if (inp.tap || c.ct > 10) {
          c.stage = 1;
          c.ct = 0;
        }
      } else if (c.stage === 1) {
        const u = (c.ct * 0.95) % 2;
        c.pow = u < 1 ? u : 2 - u;
        if (inp.tap || c.ct > 10) {
          c.stage = 2;
          c.ct = 0;
          c.short = c.pow < c.need;
          c.res = c.aim + this.drift(c);
        }
      } else if (c.stage === 2 && c.ct > 1.92) {
        c.stage = 3;
        c.ct = 0;
        const m = Math.abs(c.res);
        c.kind = c.short ? 'short' : m < c.win ? 'goal' : m < c.win + 0.34 ? 'behind' : 'out';
        c.ok = c.kind === 'goal';
        if (c.kind === 'behind' && m < c.win + 0.035) this.ev('post', { conv: Math.sign(c.res) });
        this.ev('convres', { ok: c.ok, kind: c.kind, t: c.t });
      } else if (c.stage === 3 && c.ct > (c.ok ? 0.5 : 1)) {
        this.cv = null;
        const k = c.k,
          o = 1 - c.t;
        if (c.kind === 'goal') return this.goal(c.t, k);
        if (c.kind === 'behind') return this.behind(c.t, k);
        if (this.siren) return this.ended(true);
        if (c.kind === 'out') return this.free(o, this.wx(o, 4), MID + Math.sign(c.res) * 14, 'OUT ON THE FULL');
        const b = this.ball,
          gx = this.wx(c.t, LEN - 5);
        Object.assign(b, { x: gx, y: MID + (this.r() - 0.5) * 8 });
        for (const p of [this.near(o, gx, MID), this.near(c.t, gx, MID, (q) => q !== k)]) {
          p.x = lerp(p.x, b.x, 0.8);
          p.y = lerp(p.y, b.y, 0.8);
        }
        this.spill(b.x, b.y, 4);
      }
    }
    goal(t, p) {
      const b = this.ball;
      this.dead();
      this.gb[t][0]++;
      this.tally();
      this.in50 = -1;
      this.poss = t;
      if (p) {
        p.s.gl++;
        this.form(p, 3);
        if (p.t === 0) this.take(p.id);
      }
      this.boost(t, 30);
      this.scorer = p || this.near(t, b.x, b.y);
      this.celeb = CELEB[FL.hash ? FL.hash(this.scorer.d.name) % CELEB.length : 0];
      this.slow = 0.5;
      Object.assign(b, { x: this.wx(t, LEN + 3), y: MID, z: 0 });
      this.ev('try', { t, p: this.scorer });
      this.wait('try', 2.8, () => {
        if (!this.ended(this.siren)) this.centre();
      });
    }
    behind(t, p, rushed) {
      this.dead();
      this.gb[t][1]++;
      this.tally();
      if (p && !rushed) p.s.bh++;
      this.ev('behind', { t, p, rushed });
      if (this.ended(this.siren)) return;
      this.phase = 'stop';
      this.kickIn(1 - t);
    }
    // ---- contact
    special(p, my) {
      if (p.cd > 0 || p.st !== 'up') return;
      p.cd = 1.25;
      p.tricks = (p.tricks || 0) + 1; // the same man cannot fool everybody: each move in one run works less well and costs breath
      p.prior = Math.max(p.prior, 1.1);
      if (Math.abs(my) > 0.55) {
        p.step = 0.26;
        p.sdir = Math.sign(my);
        p.stam -= 4;
        this.ev('step', { p });
      } else {
        p.fend = 0.5;
        p.stam -= 4;
        this.ev('fend', { p });
      }
    }
    tackle(d, c, kind) {
      // kind: wrap | dive | hit
      d.cd = kind === 'wrap' ? 0.4 : 0.85;
      const T = this.att(d, 'tac') * 0.65 + this.att(d, 'str') * 0.35,
        C = this.att(c, 'str') * 0.45 + this.att(c, 'agi') * 0.55;
      let p = { wrap: 0.5, dive: 0.6, hit: 0.47 }[kind] + ((T - C) / 100) * 0.75;
      if (kind === 'wrap' && this.human && d.id === this.ctl) p -= 0.1;
      const help = this.team(d.t).filter((q) => q !== d && q.st === 'up' && hyp(q.x - c.x, q.y - c.y) < 2.6).length;
      p *= 0.84 + (0.16 * d.stam) / 100;
      if (this.human && d.t === 1) p += this.diff.tac;
      if (c.beat) p += 0.08 * c.beat;
      const tired = 1 + 0.45 * Math.max(0, (c.tricks || 1) - 1);
      if (c.fend > 0) p *= Math.min(0.95, (0.42 - (this.att(c, 'str') - 80) / 160) * tired);
      if (c.step > 0) p *= Math.min(0.95, (0.26 - (this.att(c, 'agi') - 80) / 240) * tired);
      if (help) p = Math.max(p + 0.22, c.fend > 0 || c.step > 0 ? 0.6 : 0.82);
      if (this.r() < cl(p, 0.06, 0.96)) return this.made(d, c, kind === 'hit');
      d.st = 'miss';
      d.tm = kind === 'wrap' ? 1.1 : 1.4;
      d.vx = c.vx * 0.25;
      d.vy = (d.y - c.y) * 2;
      d.kn = c.fend > 0 ? 1 : 0;
      c.beat++;
      c.slowT = c.fend > 0 || c.step > 0 ? 0.05 : 0.15;
      this.form(c, 1);
      this.form(d, -1);
      this.boost(c.t, 9);
      this.ev('beat', { p: c, d, fend: c.fend > 0 });
    }
    // he has him: a moment to get the ball out, or it is holding the ball, a spill or a ball-up
    made(d, c, big) {
      if (this.phase !== 'live') return;
      const b = this.ball;
      d.s.tk++;
      this.stat[d.t].tackles++;
      d.stam -= 2;
      c.stam -= big ? 5 : 2;
      this.form(d, big ? 1.5 : 0.3);
      this.boost(d.t, big ? 15 : 4);
      this.fgAim = null;
      this.aim = null;
      const prior = c.prior > 1.3;
      this.tackler = d;
      d.st = 'hold';
      d.tm = big ? 0.6 : 0.8;
      c.vy = 0;
      this.ev(big ? 'bighit' : 'tackle', { p: c, d });
      if (big) {
        c.st = 'fly';
        c.tm = 1.3;
        c.vx = -this.dir(c.t) * 7;
        this.slow = 0.4;
        if (this.r() < this.foulRisk(d)) {
          this.stat[d.t].errors++;
          this.form(d, -2);
          const far = this.r() < 0.4;
          this.ev('foul', { p: d, c, far, t: c.t });
          b.c = null;
          b.mode = 'dead';
          return this.wait('fall', 0.8, () => {
            if (this.r() < 0.1) this.sub(c);
            this.free(c.t, c.x, c.y, far ? 'HIGH, AND 50 METRES!' : 'HIGH CONTACT', c, far);
          });
        }
        if (this.bench[c.t].length && c.id !== this.lock && this.r() < 0.025) c.hurt = 1;
        c.s.er++;
        b.c = null;
        const x = c.x,
          y = c.y;
        if (c.hurt)
          return this.wait('fall', 1, () => {
            this.sub(c);
            this.ballUp(x, y, 'BALL UP');
          });
        return this.spill(x + this.dir(c.t) * -1.5, y, 7);
      }
      c.st = 'held';
      c.tm = 2;
      c.vx = this.dir(c.t) * 1.6;
      this.wrap = { c, d, prior, t: 0, max: this.mine(c) ? 0.75 : 0.5, tried: 0, ai: 0.15 + this.r() * 0.3 };
      this.phase = 'live';
    }
    wrapStep(dt, inp) {
      const w = this.wrap,
        c = w.c,
        b = this.ball;
      if (b.c !== c || c.st !== 'held') {
        this.wrap = null;
        return;
      }
      w.t += dt;
      w.d.tm = Math.max(w.d.tm, 0.3);
      const lead = this.mine(c),
        go = lead ? (inp.up ? -1 : inp.down ? 1 : inp.kick ? 2 : 0) : w.t > w.ai && !w.tried ? (this.r() < 0.5 ? -1 : 1) : 0;
      if (go && !w.tried) {
        w.tried = 1;
        let odds = (w.prior ? 0.36 : 0.8) + (this.att(c, 'han') + this.att(c, 'str') - 165) / 260;
        if (!lead) odds *= 0.62;
        if (this.r() < odds) {
          const s = go === 2 ? -1 : go;
          this.wrap = null;
          c.st = 'up';
          if (go === 2) {
            c.st = 'miss';
            c.tm = 0.5;
            return this.kickTo(c, this.wx(c.t, this.fx(c.t, c.x) + 16), inY(c.x, c.y + (this.r() - 0.5) * 16), null);
          }
          if (this.mates(c, s) || this.mates(c, -s)) {
            this.pass(c, this.mates(c, s) ? s : -s);
            c.st = 'miss';
            c.tm = 0.45;
            this.ev('away', { p: c });
            return;
          }
          c.st = 'miss';
          c.tm = 0.5;
          return this.spill(c.x, c.y, 6);
        }
      }
      if (w.t < w.max) return;
      const { d, prior } = w,
        x = c.x,
        y = c.y;
      this.wrap = null;
      c.st = 'down';
      c.tm = 0.9;
      if (prior) {
        this.form(c, -1);
        c.s.er++;
        this.stat[c.t].errors++;
        this.boost(d.t, 14);
        this.ev('htb', { p: d, c });
        this.poss = d.t;
        return this.free(d.t, x, y, 'HOLDING THE BALL!', d);
      }
      if (this.r() < 0.45) return this.spill(x, y, 6);
      this.ballUp(x, y, 'BALL UP');
    }
    foulRisk(d) {
      return cl(0.24 + (80 - this.att(d, 'tac')) / 220 + (100 - d.stam) / 500, 0.12, 0.4);
    }
    sub(p) {
      const b = this.bench[p.t],
        pos = FL.SLOTS[p.i];
      b.sort((x, y) => FL.ovr(y.a, pos) - FL.ovr(x.a, pos));
      const n = b.shift(),
        out = p.d;
      p.hurt = 0;
      if (!n || p.id === this.lock) return;
      this.off.push({ t: p.t, d: out, s: { ...p.s } });
      p.d = n;
      p.s = zero();
      p.stam = 100;
      p.form = 0;
      p.st = 'up';
      this.ev('sub', { p, out, on: n });
    }
    report(t) {
      const o = {};
      for (const [d, x] of [...this.off.filter((q) => q.t === t).map((q) => [q.d, q.s]), ...this.team(t).map((p) => [p.d, p.s])])
        if (d.ref) o[d.ref] = { ...x };
      return o;
    }
    // ---- main step
    step(dt, inp = {}) {
      if (this.over) return;
      this.t += dt;
      if (this.cat && (this.phase !== 'live' || this.ball.mode !== 'air')) this.cat = null;
      if (this.human) {
        this.aiming(dt, inp);
        this.goalAim(dt, inp);
      }
      if (this.phase === 'conv') return this.convStep(dt, inp);
      if (this.slow > 0) {
        this.slow -= dt;
        dt *= 0.4;
      } else if (this.fgAim) dt *= 0.22;
      else if (this.aim && this.aim.t < 2.2) dt *= 0.2;
      else if (this.wrap && this.mine(this.wrap.c)) dt *= 0.6;
      if (['live', 'ruck', 'spec'].includes(this.phase) && this.clock > 0) {
        this.clock = Math.max(0, this.clock - dt * (this.mk ? 0.5 : 1));
        this.stat[this.poss].time += dt;
        if (this.clock === 0) this.bell();
        if (this.over || this.phase === 'half') return;
      }
      for (const t of [0, 1]) if (this.fire[t] > 0) this.fire[t] -= dt;
      for (const p of this.p) {
        for (const k of ['cd', 'fend', 'step', 'slowT', 'animT', 'callT', 'ld', 'hot']) if (p[k] > 0) p[k] -= dt;
        if (p.st !== 'up') {
          p.tm -= dt;
          if (p.tm <= 0) p.st = 'up';
        }
      }
      if (this.siren && this.phase === 'live') {
        const b = this.ball;
        if ((b.c && !this.mk) || b.mode === 'pass' || (b.mode === 'air' && (b.bounced || b.kind === 'tap'))) return this.ended(true);
      }
      if (this.phase === 'ruck') this.ruckStep(dt, inp);
      if (this.wrap) this.wrapStep(dt, inp);
      this.think(dt);
      if (this.human) this.user(dt, inp);
      if (this.phase === 'conv') return;
      this.markStep(dt);
      this.move(dt);
      this.ballStep(dt);
      if (this.phase === 'live') this.contact();
      if (this.timer > 0) {
        this.timer -= dt;
        if (this.timer <= 0) {
          const f = this.next;
          this.next = null;
          f && f();
        }
      }
    }
    bell() {
      // the siren: a kick in the air finishes, a mark in range gets its shot
      this.ev('siren');
      const b = this.ball,
        p = b.c;
      if (this.phase === 'spec' || (this.phase === 'live' && b.mode === 'air' && (b.kind === 'kick' || b.kind === 'shot') && !b.bounced)) {
        this.siren = true;
        return;
      }
      if (this.mk && this.canShoot(p)) {
        this.siren = true;
        this.ev('msg', { text: 'AFTER THE SIREN!', t: p.t });
        return this.setShot(p);
      }
      this.ended(true);
    }
    markStep(dt) {
      const k = this.mk;
      if (!k || this.phase !== 'live') return;
      const p = k.p;
      if (this.ball.c !== p) {
        this.mk = null;
        return;
      }
      if (this.siren && this.canShoot(p)) {
        this.ev('msg', { text: 'AFTER THE SIREN!', t: p.t });
        return this.setShot(p);
      }
      if (this.fgAim) return;
      k.t += dt;
      if (k.t > k.max) return this.playOn();
      if (this.mine(p)) return;
      if (k.t < k.go) return;
      const d = this.goalDist(p);
      if (k.kind !== 'kickin' && this.canShoot(p) && (d < 34 || this.chance(p, 1) > 0.5 || this.r() < 0.5)) return this.setShot(p);
      const q = this.target(p);
      if (q && (p.tgv > 6 || k.t > k.go + 1.3)) return this.passKick(p);
      if (k.t > k.go + 0.5 && this.room(p) > 6 && this.r() < dt * 0.8) return this.playOn();
      if (k.t > k.go + 1.9) this.passKick(p);
    }
    playOn() {
      const p = this.mk && this.mk.p;
      this.mk = null;
      if (!p) return;
      p.got = this.t;
      p.prior = 0;
      p.gx = p.x;
      p.gy = p.y;
      this.liveT = 0;
      p.free = 0.35;
      this.ev('playon', { p });
    }
    move(dt) {
      for (const p of this.p) {
        if (p.free > 0) p.free -= dt;
        if (p.st === 'up') {
          let vx = 0,
            vy = 0;
          if (p.stick) {
            const v = this.speed(p);
            vx = p.stick[0] * v;
            vy = p.stick[1] * v;
          } else {
            const dx = p.tx - p.x,
              dy = p.ty - p.y,
              d = hyp(dx, dy),
              v = this.speed(p) * p.sf;
            if (d > 0.15) {
              const s = Math.min(v, d * 6);
              vx = (dx / d) * s;
              vy = (dy / d) * s;
            }
          }
          if (p.step > 0) vy = p.sdir * 13;
          const a = 1 - Math.exp(-dt * (4.6 + this.att(p, 'acc') * 0.085));
          let ax = (vx - p.vx) * a,
            ay = (vy - p.vy) * a;
          const top = (p.step > 0 ? 160 : (p.id === this.ctl ? 44 : 30) + this.att(p, 'acc') * 0.16) * dt,
            g = hyp(ax, ay);
          if (g > top) {
            ax *= top / g;
            ay *= top / g;
          }
          p.skid = hyp(vx - p.vx, vy - p.vy) > 9 && hyp(p.vx, p.vy) > 5 ? 0.1 : 0;
          p.vx += ax;
          p.vy += ay;
          const look = this.ball.x - p.x,
            sp = hyp(p.vx, p.vy);
          p.back = 0;
          if (p.vx > 1.2) p.face = 1;
          else if (p.vx < -1.2) p.face = -1;
          else if (p !== this.ball.c && Math.abs(look) > 1.5) p.face = Math.sign(look);
          else if (p === this.ball.c) p.face = this.dir(p.t);
          if (p !== this.ball.c && this.phase === 'live' && sp < 4.5 && Math.abs(look) > 3 && p.vx * look < 0) {
            p.face = Math.sign(look);
            p.back = 1;
          }
          p.stam = cl(p.stam + (sp > 6 ? -0.95 * (1.5 - this.att(p, 'sta') / 140) : 2.4) * dt, 30, 100);
        } else {
          const f = Math.exp(-dt * 4);
          p.vx *= f;
          p.vy *= f;
        }
        p.stick = null;
        p.x = cl(p.x + p.vx * dt, -5, LEN + 5);
        p.y += p.vy * dt;
        if (p !== this.ball.c) {
          const h = half(cl(p.x, 0, LEN)) + 1.5;
          p.y = cl(p.y, MID - h, MID + h);
        }
        p.dist += hyp(p.vx, p.vy) * dt;
      }
      for (let i = 0; i < 18; i++)
        for (let j = i + 1; j < 18; j++) {
          const a = this.p[i],
            b = this.p[j];
          if (a.st !== 'up' || b.st !== 'up' || (a.t !== b.t && (a === this.ball.c || b === this.ball.c))) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            d = hyp(dx, dy),
            R = a.t === b.t ? 2.6 : 1.1;
          if (d < R && d > 0.01) {
            const s = (R - d) * 0.5 * Math.min(1, dt * 9);
            a.x -= (dx / d) * s;
            b.x += (dx / d) * s;
            a.y -= (dy / d) * s;
            b.y += (dy / d) * s;
          }
        }
    }
    ballStep(dt) {
      const b = this.ball;
      if (b.c) {
        const p = b.c;
        b.x = p.x + p.face * 0.5;
        b.y = p.y;
        b.z = 0;
        if (this.phase !== 'live' || this.mk) return;
        const f = this.fx(p.t, p.x);
        if (p.st === 'up') p.prior += dt;
        const sp = hyp(p.vx, p.vy);
        p.bo += sp * dt;
        if (p.bo > 10.5 && p.st === 'up' && !this.fgAim) {
          p.bo = 0;
          p.bnc = 0.34;
          this.ev('bounce', { p });
          if (this.r() < (102 - this.att(p, 'han')) / 700) {
            p.s.er++;
            this.ev('drop', { p });
            return this.spill(p.x + this.dir(p.t) * 2, p.y, 4);
          }
        }
        if (p.bnc > 0) p.bnc -= dt;
        if (f >= LEN) {
          const o = Math.abs(p.y - MID);
          if (o < POST) {
            p.x = this.wx(p.t, LEN + 1);
            return this.goal(p.t, p);
          }
          if (o < OUTER) return this.behind(p.t, p);
        }
        if (f <= 0 && Math.abs(p.y - MID) < OUTER) return this.behind(1 - p.t, null, 1);
        if (out(p.x, p.y) || f < 0 || f > LEN) {
          this.stat[p.t].errors++;
          return this.ballUp(p.x, p.y, 'THROW-IN');
        }
        return;
      }
      if (b.mode === 'pass') {
        b.pt += dt;
        const u = Math.min(1, b.pt / b.pd),
          q = b.to;
        b.x = lerp(b.sx, q.x + q.face * 0.3, u);
        b.y = lerp(b.sy, q.y, u);
        b.z = 1 + Math.sin(u * Math.PI) * (b.long ? 1.6 : 0.6);
        if (this.phase === 'live' && u > 0.2 && u < 0.92)
          for (const d of this.team(1 - q.t))
            if (d.st === 'up' && !b.tried[d.id] && hyp(d.x - b.x, d.y - b.y) < 1) {
              b.tried[d.id] = 1;
              if (this.r() < 0.13 + (this.att(d, 'awa') - 75) / 220) {
                b.from.s.er++;
                this.stat[b.from.t].errors++;
                this.give(d);
                this.form(d, 2);
                this.boost(d.t, 18);
                this.ev('intercept', { p: d });
                return;
              }
            }
        if (u >= 1) {
          const near = this.room(q) < 2;
          if (
            q.st !== 'up' ||
            this.r() < 0.012 + (100 - this.att(q, 'han')) / 900 + (near ? 0.06 : 0) + (b.long ? 0.03 : 0) + (this.wet ? 0.02 : 0)
          ) {
            q.s.er++;
            this.stat[q.t].errors++;
            this.ev('drop', { p: q });
            return this.spill(q.x, q.y, 4);
          }
          this.give(q);
          this.liveT = 0;
          q.anim = 'catch';
          q.animT = 0.14;
          this.ev('catch');
        }
        return;
      }
      if (b.mode !== 'air') return;
      const x0 = b.x,
        y0 = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vz -= G * dt;
      b.z += b.vz * dt;
      if (b.lt) b.lt -= dt;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -3) {
          b.vz *= this.wet ? -0.3 : -0.42;
          b.vx = b.vx * 0.5 + (this.r() - 0.5) * 3;
          b.vy = b.vy * 0.5 + (this.r() - 0.5) * 5;
        } else {
          b.vz = 0;
          const f = Math.exp(-dt * 1.6);
          b.vx *= f;
          b.vy *= f;
        }
        b.bounced++;
      }
      if (this.phase !== 'live') return;
      // across a goal line: goal, behind or out
      if (b.x > LEN || b.x < 0) {
        const t = b.x > LEN ? 0 : 1,
          gl = t ? 0 : LEN,
          u = (gl - x0) / (b.x - x0 || 1),
          y = y0 + (b.y - y0) * u,
          o = Math.abs(y - MID),
          kicked = (b.kind === 'kick' || b.kind === 'shot') && b.kt === t && !b.touched,
          by = b.by;
        if (o < POST && kicked) return this.goal(t, by);
        if (o < OUTER) {
          if (kicked && Math.abs(o - POST) < 0.45) this.ev('post', { x: gl, y });
          return this.behind(t, kicked ? by : null, !kicked);
        }
      }
      if (out(b.x, b.y) || b.x > LEN || b.x < 0) {
        const f = this.fx(b.kt, b.x),
          kicked = b.kind === 'kick' || b.kind === 'shot';
        if (kicked && !b.bounced && !b.touched) {
          this.stat[b.kt].errors++;
          if (this.siren) return this.ended(true);
          return this.free(1 - b.kt, cl(b.x, 4, LEN - 4), b.y, 'OUT ON THE FULL');
        }
        if (this.siren) return this.ended(true);
        if (kicked && !b.touched && f > 42 && f < LEN - 42) return this.free(1 - b.kt, b.x, b.y, 'LAST TOUCH: FREE KICK');
        return this.ballUp(b.x, b.y, 'THROW-IN');
      }
      const q = this.cat;
      if (q && !b.bounced) q.left = (b.vz + Math.sqrt(Math.max(0, b.vz * b.vz + 2 * G * (b.z - 2)))) / G;
      if (b.kind === 'kick' && b.len >= 10 && !b.tested && !b.bounced && b.vz < 0 && b.z < 2.2) {
        this.drop();
        if (this.ball.c || this.phase !== 'live' || b.kind === 'loose') return;
      }
      if (this.siren && b.bounced) return this.ended(true);
      if (b.z < 1.9 && !(q && !b.bounced))
        for (const p of this.p
          .slice()
          .sort((m, n) => hyp(m.x - b.x, m.y - b.y) - hyp(n.x - b.x, n.y - b.y))
          .slice(0, 4)) {
          if (p.st !== 'up' || p.cd > 0.3 || (p === b.by && this.t - b.at < 0.8) || this.t - b.at < 0.28) continue;
          if (hyp(p.x - b.x, p.y - b.y) > 1.3) continue;
          const press = this.room(p) < 1.8;
          if (this.r() < 0.05 + (100 - this.att(p, 'han')) / 500 + (press ? 0.12 : 0) + (this.wet ? 0.05 : 0)) {
            p.cd = 0.55;
            b.touched = 1;
            b.vx += (this.r() - 0.5) * 6;
            b.vy += (this.r() - 0.5) * 6;
            b.vz = 2.5;
            b.at = this.t;
            b.bounced = Math.max(1, b.bounced);
            this.ev('fumble', { p });
            return;
          }
          this.give(p);
          this.liveT = 0;
          p.free = 0.3;
          p.anim = b.kind === 'tap' ? 'catch' : 'scoop';
          p.animT = 0.2;
          this.ev('catch');
          if (b.kt !== undefined && b.kt !== p.t) this.boost(p.t, 4);
          return;
        }
    }
    contact() {
      const c = this.ball.c;
      if (!c || c.st !== 'up' || this.mk || c.free > 0) return;
      for (const d of this.team(1 - c.t)) {
        if (d.st !== 'up' || d.cd > 0) continue;
        if (hyp(d.x - c.x, d.y - c.y) < 1.2) {
          this.evade(c);
          this.tackle(d, c, d.id !== this.ctl && this.r() < 0.13 ? 'hit' : 'wrap');
          if (this.phase !== 'live' || this.wrap || this.ball.c !== c) return;
        }
      }
    }
    evade(c) {
      if (this.mine(c) || c.cd > 0) return;
      const late = this.human && c.t === 1 && this.fx(1, c.x) > 84 ? this.diff.read * 0.1 : 0;
      if (this.r() < 0.34 * (this.human ? this.diff.skill : 1) + late)
        this.special(c, this.att(c, 'str') > this.att(c, 'agi') ? 0 : c.y > MID ? -1 : 1);
    }
    // ---- the person playing
    aiming(dt, inp) {
      // hold KICK: the stick moves a target and time slows down, for a limited time per run
      const p = this.p[this.ctl];
      if (!inp.aim || this.phase !== 'live' || !p || this.ball.c !== p || p.st !== 'up' || this.fgAim) {
        if (!inp.kick) this.aim = null;
        return;
      }
      const R = this.range(p);
      if (!this.aim) {
        const q = this.target(p);
        this.aim = q ? { dx: q.x - p.x, dy: q.y - p.y, t: this.aimUsed || 0 } : { dx: 24, dy: 0, t: this.aimUsed || 0 };
      }
      const a = this.aim;
      a.t += dt;
      this.aimUsed = a.t;
      a.dx += (inp.mx || 0) * 38 * dt;
      a.dy += (inp.my || 0) * 34 * dt;
      const l = hyp(a.dx, a.dy);
      if (l > R) {
        a.dx *= R / l;
        a.dy *= R / l;
      }
      a.dx = cl(a.dx, 1 - p.x, LEN - 1 - p.x);
      a.dy = inY(p.x + a.dx, p.y + a.dy, 1) - p.y;
    }
    user(dt, i) {
      const p = this.p[this.ctl];
      if (!p) return;
      const live = this.phase === 'live',
        b = this.ball,
        c = b.c;
      if (this.cat && live && b.mode === 'air') {
        if (i.special || i.hit || i.tap) this.tryCatch();
        else if (i.sw || i.up) this.tryCatch(this.cat.def);
        return;
      }
      const m = hyp(i.mx || 0, i.my || 0),
        k = this.mk;
      if (live && p.st === 'up' && !(b.mode === 'pass' && b.to === p)) {
        if (k && k.p === p) {
          p.stick = [0, 0];
          if (m > 0.6 && !this.aim && !this.fgAim && !i.aim) {
            if ((k.push += dt) > 0.22) this.playOn();
          } else k.push = 0;
        } else if (this.aim || this.fgAim) p.stick = [0.35, 0];
        else if (this.autoRun && c === p && (i.mx || 0) > -0.4) {
          const go = Math.max(0, i.mx || 0),
            top = 0.9 + 0.2 * go,
            y = (i.my || 0) * 0.9,
            x = Math.max(0.3, Math.sqrt(Math.max(0, 1 - y * y)));
          p.stick = [x * top, y * top];
          if (go > 0.5) p.stam = Math.max(30, p.stam - 1.8 * dt);
          const nx = p.x + p.stick[0] * 5;
          if (!i.my && out(cl(nx, 0, LEN), p.y + (p.y > MID ? 4 : -4))) p.stick[1] += p.y > MID ? -0.55 : 0.55;
        } // runs by himself and bends in along the boundary
        else if (m > 0.12) {
          const q = Math.min(1, m) / m;
          p.stick = [(i.mx || 0) * q, (i.my || 0) * q];
        } else if (c === p) p.stick = [0, 0];
      }
      if (live && c === p && p.st === 'up') {
        if (this.fgAim) return;
        if (i.up) this.pass(p, -1, i.up === 2);
        else if (i.down) this.pass(p, 1, i.down === 2);
        else if (i.kick > 0) {
          const a = this.aim;
          if (a) this.kickTo(p, p.x + a.dx, p.y + a.dy, null);
          else this.passKick(p);
        } else if (i.special) {
          if (k) this.playOn();
          else this.special(p, i.my || 0);
        }
      } else if (live && this.poss === 1 && c) {
        if (i.sw) {
          this.pick(p.id);
          return;
        }
        const d = hyp(c.x - p.x, c.y - p.y);
        if (p.st === 'up' && p.cd <= 0 && !this.mk && !this.wrap && (i.special || i.hit)) {
          const kind = i.hit ? 'hit' : 'dive',
            reach = i.hit ? 2.2 : 2.9;
          if (d < reach) {
            p.x = lerp(p.x, c.x, 0.6);
            p.y = lerp(p.y, c.y, 0.6);
            this.evade(c);
            this.tackle(p, c, kind);
          } else {
            p.st = 'miss';
            p.tm = 0.6;
            p.vx = ((c.x - p.x) / d) * 9;
            p.vy = ((c.y - p.y) / d) * 9;
            p.cd = 0.9;
            this.ev('whiff');
          }
        }
        if (this.t - (this.swT || 0) > 0.5 && (d > 13 || p.st === 'miss')) {
          this.swT = this.t;
          this.pick(p.st === 'miss' ? p.id : undefined);
        }
      } else if (live && !c && b.mode === 'air' && b.bounced) {
        if (i.sw || (this.t - (this.swT || 0) > 0.6 && hyp(b.x - p.x, b.y - p.y) > 9)) {
          this.swT = this.t;
          this.pick(i.sw ? p.id : undefined);
        }
      }
      if (this.lock !== undefined && this.poss === 0 && c !== p && (i.up || i.down || i.sw || i.special)) {
        p.callT = 1.8;
        this.ev('call');
      }
    }
    // ---- everybody else. Side with the ball spreads around it; the other side stands goal-side of its men, and the closest man goes at the ball
    think(dt) {
      const b = this.ball,
        A = this.poss,
        D = 1 - A,
        d = this.dir(A);
      if (this.phase === 'ruck') {
        for (const p of this.p) if (p.i !== 3) this.around(p, this.rk.x, this.rk.y);
        return;
      }
      if (this.phase === 'stop') {
        if (this.set) {
          for (const p of this.p) {
            if (p.i === 3) {
              p.tx = this.set.x - this.dir(p.t) * 1.8;
              p.ty = this.set.y;
              p.sf = 1.7;
            } else this.around(p, this.set.x, this.set.y);
          }
          return;
        }
        if (this.fk) {
          this.shape(A, D, this.fk.x, this.fk.y, this.fk.p, dt);
          this.fk.p.tx = this.fk.x;
          this.fk.p.ty = this.fk.y;
          this.fk.p.sf = 1.9;
          if (this.mel) {
            const [a, c] = this.mel,
              X = (a.x + c.x) / 2,
              Y = (a.y + c.y) / 2,
              l = a.x <= c.x ? 1 : -1;
            a.tx = X - l * 0.9;
            c.tx = X + l * 0.9;
            a.ty = c.ty = Y;
            a.sf = c.sf = 1.3;
          }
          return;
        }
        for (const p of this.p) {
          p.tx = p.x;
          p.ty = p.y;
        }
        return;
      }
      if (this.phase === 'try') {
        for (const p of this.p) {
          p.tx = p.x;
          p.ty = p.y;
        }
        {
          const s = this.scorer,
            u = 2.8 - this.timer,
            run = this.celeb === 'plane' ? 1.9 : this.celeb === 'slide' ? 0.75 : 0;
          if (u < run && s.st === 'up') {
            s.tx = this.wx(s.t, 116);
            s.ty = MID - 15;
            s.sf = 1.1;
          }
        }
        for (const p of this.team(this.scorer.t))
          if (p !== this.scorer && hyp(p.x - this.scorer.x, p.y - this.scorer.y) < 45) {
            p.sf = 0.95;
            p.tx = this.scorer.x - (p.i % 3) * 1.6 + 1;
            p.ty = this.scorer.y + ((p.i % 4) - 1.5) * 1.8;
          }
        return;
      }
      if (this.phase !== 'live') {
        for (const p of this.p) {
          p.tx = p.x;
          p.ty = p.y;
        }
        return;
      }
      this.liveT = (this.liveT || 0) + dt;
      if (b.mode === 'air') {
        const early = !b.bounced && b.lt > 0,
          gx = cl(early ? b.lx : b.x + b.vx * 0.3, 0, LEN),
          gy = early ? b.ly : b.y + b.vy * 0.3;
        this.shape(b.kt ?? A, 1 - (b.kt ?? A), gx, gy, null, dt);
        for (const t of [0, 1]) {
          const s = this.team(t)
            .filter((p) => p.st === 'up' && !(p === b.by && early))
            .sort((p, q) => hyp(p.x - gx, p.y - gy) - hyp(q.x - gx, q.y - gy));
          const m = early && b.men && b.men[t] && b.men[t].st === 'up' ? b.men[t] : s[0];
          if (m && b.kind !== 'shot') {
            const need = hyp(m.x - gx, m.y - gy);
            m.tx = gx;
            m.ty = gy;
            m.sf = early && b.lt > 0.1 ? cl((need / b.lt / this.speed(m)) * 1.1, 0.3, 1.15) : 1.05;
          }
          s.filter((p) => p !== m)
            .slice(0, 1)
            .forEach((p, k) => {
              if (hyp(p.x - gx, p.y - gy) < 16) {
                p.tx = gx - this.dir(t) * (early ? 4 : 1);
                p.ty = gy + (early ? (t ? 3 : -3) : 0);
                p.sf = 1;
              }
            });
        }
        if (b.kind === 'shot')
          for (const p of this.p) {
            p.sf = 0.5;
          }
        return;
      }
      const c = b.c || (b.mode === 'pass' ? b.to : null);
      if (!c) return;
      this.shape(A, D, c.x, c.y, c, dt);
      if (c.st === 'held') return;
      if (this.mk) {
        c.tx = c.x;
        c.ty = c.y;
        const q = this.near(D, c.x, c.y, (p) => p.st === 'up');
        if (q) {
          const far = 5.5,
            gx = this.wx(A, LEN) - c.x,
            gy = MID - c.y,
            l = hyp(gx, gy) || 1;
          q.tx = c.x + (gx / l) * far;
          q.ty = c.y + (gy / l) * far;
          q.sf = 1;
        }
        return;
      }
      if (!this.mine(c) && b.c === c) this.carrier(c, dt);
      else {
        c.tx = c.x + d * 5;
        c.ty = c.y;
        if (b.mode === 'pass') {
          c.sf = 0.75;
        }
      }
      const cf = this.fx(A, c.x),
        chase = this.team(D)
          .filter((p) => p.st === 'up')
          .map((p) => {
            const g = this.fx(A, p.x) - cf;
            return [p, hyp(p.x - c.x, p.y - c.y) + (g < -0.5 ? 4 : 0)];
          })
          .sort((x, y) => x[1] - y[1])
          .map((x) => x[0]);
      chase.slice(0, 2).forEach((p, k) => {
        const g = this.fx(A, p.x) - cf,
          dist = hyp(p.x - c.x, p.y - c.y);
        if (k && dist > (this.human && D === 1 ? (this.liveT > this.diff.two ? 13 : 5) : 7.5)) return;
        const l = cl(dist / 13, 0, 0.8);
        p.tx = c.x + c.vx * l + (g > 0 ? 0 : d * 0.6);
        p.ty = c.y + c.vy * l;
        p.sf = this.liveT < 0.35 ? 0.5 : 0.97;
        if (c.free > 0 || this.wrap || p.cd > 0 || dist > 2.5 || dist < 1.2 || g < -0.6 || (p.id === this.ctl && p.t === 0)) return;
        if (this.r() < dt * 0.8 * (this.human && p.t ? this.diff.skill : 0.9)) {
          this.evade(c);
          this.tackle(p, c, this.r() < 0.4 ? 'hit' : 'dive');
        }
      });
    }
    around(p, x, y) {
      // set-up at a stoppage: mids close in, the others keep their shape
      const s = this.dir(p.t),
        f = this.fx(p.t, x);
      if (p.i === 4 || p.i === 5) {
        p.tx = x + s * (p.i === 4 ? -3 : -6.5);
        p.ty = y + (p.i === 4 ? -6 : 6) * (p.t ? -1 : 1);
      } else {
        const [dx, dy, w] = SHAPE[p.i];
        if (p.i > 5) {
          p.tx = this.wx(p.t, cl(f + dx, 70, LEN - 7));
          p.ty = inY(p.tx, lerp(MID, y, w) + dy, 5);
        } else {
          const o = this.p[(1 - p.t) * 9 + OPP[p.i]],
            [ox, oy, ow] = SHAPE[OPP[p.i]],
            q = this.wx(o.t, cl(this.fx(o.t, x) + ox, 70, LEN - 7));
          p.tx = q + this.dir(o.t) * 2.4;
          p.ty = inY(q, lerp(MID, y, ow) + oy, 5);
        }
      }
      p.sf = 1.15;
    }
    shape(A, D, x, y, skip, dt) {
      const f = this.fx(A, x);
      for (const p of this.team(A)) {
        if (p === skip) continue;
        const [dx, dy, w] = SHAPE[p.i],
          fwd = p.i > 5;
        let px = f + dx,
          py = lerp(MID, y, w) + dy;
        if (p.ld <= 0) {
          p.ld = 1.3 + this.r() * 1.5;
          p.lx = (this.r() - 0.5) * (fwd ? 20 : 8);
          p.ly = (this.r() - 0.5) * (fwd ? 24 : 10);
          p.burst = this.r() < 0.6;
        } // leads: a new spot every couple of seconds
        px += p.lx;
        py += p.ly;
        px = cl(px, 5, LEN - 7);
        if (fwd) px = Math.max(px, 64);
        if (p.i < 3) px = Math.min(px, 82);
        p.tx = this.wx(A, px);
        p.ty = inY(p.tx, py, 4);
        p.sf = p.burst ? 1.02 : 0.82;
        if (this.lock === p.id && this.mine(p)) continue;
      }
      for (const p of this.team(D)) {
        const o = this.p[A * 9 + OPP[p.i]],
          g = this.dir(A),
          lag = 0.06;
        let px = o.x - o.vx * lag,
          py = o.y - o.vy * lag;
        const fw = this.fx(A, px);
        p.tx = px + g * Math.min(fw > LEN - 14 ? 1.2 : 9, this.human && D === 1 ? this.diff.gap : 2.1);
        p.ty = inY(p.tx, lerp(py, y, 0.07), 2);
        p.sf = o === skip ? 1 : 1.02;
        if (o === skip) {
          p.tx = x + g * 5;
          p.ty = lerp(y, MID, 0.2);
        }
      }
    }
    carrier(p, dt) {
      // the computer with the ball
      const A = p.t,
        d = this.dir(A),
        f = this.fx(A, p.x),
        foes = this.team(1 - A).filter((q) => q.st === 'up'),
        held = this.t - p.got,
        sk = this.human && A === 1 ? this.diff.skill : 1,
        brain = this.human && A === 1 ? this.diff.read : 1,
        dist = this.goalDist(p);
      let front = 99,
        close = 99;
      for (const q of foes) {
        const l = hyp(q.x - p.x, q.y - p.y);
        close = Math.min(close, l);
        if (this.fx(A, q.x) - f > -1) front = Math.min(front, l);
      }
      const h = this.lock !== undefined && A === 0 ? this.p[this.lock] : null;
      if (h && h !== p && h.callT > 0 && h.st === 'up' && held > 0.2) {
        const l = hyp(h.x - p.x, h.y - p.y);
        if (l < 21) {
          h.callT = 0;
          if (this.pass(p, 1, false, h)) return;
        } else if (l < this.range(p)) {
          h.callT = 0;
          p.tg = h;
          p.tgT = this.t + 1;
          return this.passKick(p);
        }
      }
      if (held > p.think) {
        if (this.canShoot(p)) {
          const c = this.chance(p),
            tg = this.target(p);
          if ((dist < 17 && c > 0.5) || (close < 4.5 && c > 0.34) || (c > 0.62 && front > 6 && dist < 30) || (this.clock < 3 && c > 0.1))
            return this.aiSnap(p);
          if (tg && p.tgv > 21 && this.fx(A, tg.x) > f + 6 && this.r() < dt * 3) return this.passKick(p);
        }
        const q = this.target(p),
          good = q ? p.tgv : -99;
        if (
          q &&
          ((good > 18.5 - brain * 1.5 && this.r() < dt * 3.4 * brain) ||
            (close < 5 && good > 7 && this.r() < dt * 6 * sk) ||
            (p.prior > 1.9 && good > 0 && this.r() < dt * 5))
        )
          return this.passKick(p);
        if (close < 4.4 && this.r() < dt * (3 + this.att(p, 'pas') / 30) * sk) {
          const o = [-1, 1]
            .map((s) => {
              const m = this.mates(p, s);
              return [s, m ? this.room(m) : -1];
            })
            .sort((a, c) => c[1] - a[1])[0];
          if (o[1] > 3.4 - brain * 0.6) {
            this.pass(p, o[0]);
            return;
          }
        }
        if (close < 3 && p.prior > 2.2 && this.r() < dt * 6) return this.passKick(p);
      }
      if (p.ai <= 0) {
        p.ai = 0.16;
        let best = -99,
          ang = 0;
        const goal = Math.atan2(MID - p.y, LEN - f),
          pull = f > 70 ? 0.8 : 0.25;
        for (const a of [-1.5, -1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05, 1.5]) {
          const nx = p.x + d * Math.cos(a) * 5,
            ny = p.y + Math.sin(a) * 5;
          if (out(cl(nx, 0, LEN), ny + Math.sign(ny - MID) * 2) || (this.fx(A, nx) > LEN + 2 && Math.abs(ny - MID) > POST)) continue;
          let s = Math.cos(a) * 2.8 - Math.abs(a - goal) * pull + this.r() * 0.6;
          for (const e of foes) {
            const dd = hyp(e.x + e.vx * 0.25 - nx, e.y + e.vy * 0.25 - ny);
            if (dd < 6) s -= (6 - dd) * 0.7 * brain;
          }
          if (s > best) {
            best = s;
            ang = a;
          }
        }
        p.ang = ang;
      }
      p.ai -= dt;
      p.sf = 1;
      p.tx = p.x + d * Math.cos(p.ang || 0) * 6;
      p.ty = p.y + Math.sin(p.ang || 0) * 6;
    }
    best() {
      return this.p.slice().sort((a, b) => FL.points(b.s) - FL.points(a.s))[0];
    }
  }
  const zero = () => ({ gl: 0, bh: 0, di: 0, mk: 0, tk: 0, ho: 0, er: 0 });
  // fantasy-style points: used for best on ground, form and the season's best player
  FL.points = (s) => s.gl * 8 + s.bh + s.di * 2.6 + s.mk * 2.6 + s.tk * 3 + s.ho * 1.3 - s.er * 1.5;
  FL.zero = zero;
  FL.gbp = ([g, b]) => `${g}.${b} (${g * 6 + b})`;
  FL.Match = Match;
  FL.FIELD = { LEN, WID, GOAL: 0, MID, POST, OUTER, RX, half, REAL };
})();
