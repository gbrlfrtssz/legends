// The match: rules, ball, players and the computer. No drawing here, so it also runs in tests.
(() => {
  const G = 9.8,
    L = 28,
    WD = 15,
    RIM = 3.05,
    D = Math.hypot,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    nm = (r) => cl((r - 60) / 39, 0, 1.05);
  // The difficulty of Footy Legends, on a basketball court. Ratings stay the real ones on every level; what changes is how the rival plays.
  // spd: how fast they run. mate: your team-mates. gap: the room their defender leaves. lag: how late he follows a move. two: seconds before a second man comes to help.
  // read: how well they pick a shot, a pass and a moment. skill: dribble moves, jumps at your shot and reaches for the ball. tac: how much their marking hurts. hand: their touch. win: the size of your green.
  const DIFF = {
      Easy: { spd: 0.97, mate: 1.03, gap: 1.25, lag: 1.4, two: 0.5, read: 0.75, skill: 0.8, tac: 0.88, hand: -0.045, win: 1.3 },
      Normal: { spd: 1.045, mate: 0.99, gap: 0.92, lag: 0.85, two: 0.08, read: 1.25, skill: 1.45, tac: 1.06, hand: 0.015, win: 1 },
      Hard: { spd: 1.09, mate: 0.97, gap: 0.78, lag: 0.6, two: 0, read: 1.5, skill: 1.65, tac: 1.28, hand: 0.095, win: 0.8 }
    },
    FLAT = { spd: 1, mate: 1, gap: 1, lag: 1, two: 0, read: 1, skill: 1, tac: 1, hand: 0, win: 1 };
  // how hard the rival is to beat, in rating points for skill only: base for two equal sides, then a share of every point your side
  // is rated above it (over) or below it (under). Not when you play one man of the team. Ratings on screen stay the same
  const TOUGH = {
    Easy: { base: 0, over: 1, under: .4 },
    Normal: { base: 0, over: 1, under: .4 },
    Hard: { base: 0, over: 1, under: .4 }
  };
  const HX = [L - 1.6, 1.6]; // team 0 attacks to the right
  // the long pass (PASS held). cone: degrees off the stick; near, far: metres that suit it; max: its reach; v: metres per second
  const LONG = { cone: 58, near: 6, far: 15, max: 24, v: 17 };
  // your passes. EYE: share of the aim that follows the screen. LEAN: metres the stick can pull the receiver off the ball's path
  const EYE = 0.75,
    LEAN = 0.5;
  const TOP = 0.5; // seconds from pressing SHOOT to the top of the jump
  HL.COURT = { L, W: WD, HX, RIM };
  HL.TOP = TOP;
  // the frames of each dunk (u = 0 take-off .. 1 at the rim) and where the hand is in them, in sprite pixels
  HL.dunkPose = (st, u) =>
    st < 2
      ? 'dunk' + st
      : st === 2
        ? u < 0.72
          ? 'dunk2'
          : 'dunk0'
        : st === 3
          ? u < 0.34
            ? 'wm0'
            : u < 0.54
              ? 'wm1'
              : u < 0.76
                ? 'wm2'
                : 'dunk0'
          : st === 4
            ? 'dunk1'
            : u < 0.42
              ? 'wm0'
              : u < 0.68
                ? 'btl'
                : 'dunk0';
  const HAND = { dunk0: [31, -4], dunk1: [30, -4], dunk2: [11, 1], wm0: [34, 24], wm1: [9, 25], wm2: [8, 5], btl: [25, 33] };
  const CEL = (HL.CEL = /^(three|cold|chest|flex|point|sleep)$/);
  HL.Match = class {
    // teams: [{name, five:[5 players: PG SG SF PF C]}], mins per quarter, level, lock (index 0-4 of the only player you control), from {q, pts}, auto (help with running)
    constructor(o) {
      this.o = o;
      this.r = FL.rng(o.seed || 1);
      this.teams = o.teams;
      this.mins = o.mins || 2;
      this.lock = o.lock;
      this.human = !o.sim;
      this.level = DIFF[o.level] ? o.level : 'Normal';
      this.diff = this.human ? DIFF[this.level] : FLAT;
      {
        const T = TOUGH[this.level],
          ov = (t) => t.five.reduce((s, d) => s + d.ovr, 0) / t.five.length,
          gap = ov(o.teams[0]) - ov(o.teams[1]);
        this.tough = this.human && this.lock === undefined ? cl(T.base + gap * (gap > 0 ? T.over : T.under), -10, 16) / 39 : 0;
      }
      this.helpT = 0;
      this.q = o.from ? o.from.q : 1;
      this.pts = o.from ? [...o.from.pts] : [0, 0];
      this.qs = [[0, 0]];
      this.clock = this.mins * 60;
      this.shot = 24;
      this.t = 0;
      this.tm = 0;
      this.over = false;
      this.events = [];
      this.heat = [0, 0];
      this.legend = [false, false];
      this.run = [0, 0];
      this.stats = [{}, {}];
      this.off = -1;
      this.ctl = 0;
      this.pick = null;
      this.lastPass = null;
      this.sel = 0;
      this.p = [];
      for (const t of [0, 1])
        for (let k = 0; k < 5; k++)
          this.p.push({
            i: t * 5 + k,
            t,
            k,
            d: o.teams[t].five[k],
            sig: (HL.SIG || {})[o.teams[t].five[k].name],
            x: 0,
            y: 0,
            z: 0,
            vx: 0,
            vy: 0,
            tx: 0,
            ty: 0,
            face: t ? -1 : 1,
            pose: 'idle',
            pt: 0,
            j: null,
            stun: 0,
            act: null,
            stam: 100,
            hot: 0,
            str: 0,
            turbo: false,
            sx: 0,
            sy: 0,
            cut: 0,
            think: 0,
            tried: 0,
            row: 0
          });
      for (const p of this.p) this.st(p);
      this.b = { x: L / 2, y: WD / 2, z: 1, st: 'dead', own: null, spin: 0, vx: 0, vy: 0, vz: 0 };
      this.tip();
    }
    ev(e, q = {}) {
      this.events.push({ e, ...q });
    }
    rnd(a, b) {
      return a + (b - a) * this.r();
    }
    team(t) {
      return this.p.slice(t * 5, t * 5 + 5);
    }
    W(t, u, v) {
      return t ? [u, WD - v] : [L - u, v];
    } // u metres out from the baseline team t attacks, v from its left
    U(t, x, y) {
      return t ? [x, WD - y] : [L - x, y];
    }
    hd(p, t = p.t) {
      return D(p.x - HX[t], p.y - WD / 2);
    }
    st(p) {
      const s = this.stats[p.t];
      return s[p.d.num] || (s[p.d.num] = { d: p.d, pts: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0, dnk: 0 });
    }
    sk(p, a) {
      return nm(p.d.a[a]) + (p.t === 1 && a !== 'spd' && a !== 'dnk' ? this.tough : 0) + (p.hot > 0 ? 0.08 : 0) - (100 - p.stam) * 0.001;
    }
    lockP() {
      return this.lock === undefined ? null : this.p[this.lock];
    }
    me() {
      return this.human ? this.p[this.lock !== undefined ? this.lock : this.ctl] : null;
    }
    mine(p) {
      return !!p && this.human && !this.demo && p === this.me();
    } // demo: the computer plays for you
    say(p, pose, t = 0.35) {
      p.pose = pose;
      p.pt = t;
    }
    is3(t, x, y) {
      const [u, v] = this.U(t, x, y);
      return v < 0.95 || v > WD - 0.95 ? true : D(u - 1.6, v - 7.5) > 7.05;
    }
    near(t, x, y, f) {
      let b = null,
        m = 1e9;
      for (const p of this.team(t))
        if (!f || f(p)) {
          const d = D(p.x - x, p.y - y);
          if (d < m) {
            m = d;
            b = p;
          }
        }
      return b;
    }
    jump(p, h, dur = 0.62) {
      if (p.j) return;
      p.j = { t: 0, h, dur };
      p.stam = Math.max(0, p.stam - 2);
    }

    tip() {
      this.phase = 'tip';
      this.tm = 0;
      this.b.st = 'tip';
      this.b.own = null;
      Object.assign(this.b, { x: L / 2, y: WD / 2, z: 1.6 });
      this.tq = 0;
      for (const p of this.p) {
        const [u, v] = [
          [17.5, 7.5],
          [15.5, 12],
          [15.5, 3],
          [13.2, 10.6],
          [14.45, 7.5]
        ][p.k];
        [p.x, p.y] = this.W(p.t, p.t && p.k < 4 ? u - 0.3 : u, v);
        p.tx = p.x;
        p.ty = p.y;
        p.face = p.t ? -1 : 1;
        p.act = p.j = null;
        p.z = 0;
      }
      this.ctl = 4;
    }
    // the ball goes to a player who has it under control
    give(p, how) {
      const b = this.b,
        ch = p.t !== this.off;
      b.st = 'held';
      b.own = p;
      p.act = null;
      p.dead = false;
      this.fl = null;
      this.pick = null;
      p.think = this.rnd(0.25, 0.6);
      p.held = 0;
      if (ch) {
        this.off = p.t;
        this.shot = 24;
        this.lastPass = null;
        this.spin = 0;
        for (const q of this.p) {
          q.cut = 0;
          q.think = this.rnd(0.2, 0.5);
        }
      } else if (how === 'reb') this.shot = Math.max(this.shot, 14);
      if (this.human && this.lock === undefined) {
        if (p.t === 0) this.ctl = p.i;
        else if (ch || how === 'pass') {
          const g = this.near(0, p.x, p.y, (q) => !(q.stun > 0.3));
          this.ctl = (g || this.p[p.k]).i;
        }
      }
    }
    dead(t, x, y, wait = 1.15, why) {
      // team t puts it in play from x,y
      this.phase = 'dead';
      this.tm = 0;
      const b = this.b;
      b.own = null;
      if (b.st !== 'net') b.st = 'dead';
      this.fl = null;
      for (const p of this.p) p.act = null;
      const base = why === 'made',
        w = base ? this.team(t)[4] : this.near(t, x, y);
      this.inb = { t, x, y, wait, who: w, got: false };
      this.off = t;
      this.shot = 24;
      this.lastPass = null;
      this.spin = 0;
      this.pick = null;
      if (this.human && this.lock === undefined) this.ctl = t === 0 ? (w.k === 0 ? 1 : 0) : 0;
    }
    // ---- shooting
    contest(p, land) {
      let c = 0,
        who = null;
      const h = HX[p.t];
      for (const q of this.team(1 - p.t)) {
        if (q.stun > 0.15) continue;
        const d = D(q.x - p.x, q.y - p.y);
        if (d > 2.6) continue;
        const front = D(q.x - h, q.y - WD / 2) < D(p.x - h, p.y - WD / 2) + 0.2 ? 1 : 0.55,
          v =
            cl(1 - (d - 0.65) / 1.75, 0, 1) *
            front *
            (p.act && p.act.fade ? 0.8 : 1) *
            cl(0.62 + this.sk(q, 'def') * 0.38 + (q.d.cm - p.d.cm) * 0.008, 0.4, 1.25) *
            (q.z > 0.25 ? 1.3 : q.act && q.act.k === 'jump' ? 1.1 : 0.85);
        if (v > c) {
          c = v;
          who = q;
        }
      }
      return [cl(p.t ? c : c * this.diff.tac, 0, 1.2), who];
    }
    pct(p, c, x = p.x, y = p.y) {
      const d = D(x - HX[p.t], y - WD / 2),
        three = this.is3(p.t, x, y);
      let v;
      if (d < 2.4) v = 0.5 + this.sk(p, 'ins') * 0.27;
      else if (three) v = 0.3 + this.sk(p, 'thr') * 0.24 - Math.max(0, d - 7.8) * 0.07;
      else v = 0.37 + this.sk(p, 'mid') * 0.25 - Math.max(0, 4 - d) * 0.01;
      return cl(v - c * (d < 2.4 ? 0.3 : 0.27), 0.02, 0.95);
    }
    // half the width of the green, in seconds: skill from that spot, then distance, the marking and tired legs
    win(p) {
      const d = this.hd(p),
        three = this.is3(p.t, p.x, p.y),
        k = cl(this.sk(p, three ? 'thr' : 'mid'), 0, 1.1);
      let w = three ? 0.009 + 0.078 * k ** 1.7 : 0.018 + 0.064 * k ** 1.4;
      w *= three ? cl(1 - (d - 7.2) * 0.16, 0.25, 1) : cl(1.3 - (d - 2.5) * 0.085, 0.85, 1.3);
      w *= (1 - cl(this.contest(p)[0], 0, 1) * 0.5) * (0.72 + p.stam * 0.0028) * (p.t ? 1 : this.diff.win);
      if (p.hot > 0) w *= 1.25;
      if (this.legend[p.t]) w = Math.max(w, 0.07);
      return cl(w, 0.009, 0.105) * ((p.act && p.act.sp) || 1);
    }
    shoot(p, tap) {
      // starts a jump shot, a layup or a dunk, whichever the place calls for
      if (p.act || this.b.own !== p || p.stun > 0) return;
      const d = this.hd(p),
        toward = (p.vx * (HX[p.t] - p.x) + p.vy * (WD / 2 - p.y)) / (d || 1),
        dn = p.d.a.dnk;
      if (d < 2.1 || (d < 3.4 && toward > 1.2) || (d < 4.6 && toward > 3 && dn > 80)) {
        const [c] = this.contest(p),
          dk = dn > 66 && d > 0.5 && this.r() < cl((dn - 62) / 40 + (p.turbo ? 0.25 : 0) - c * 0.75, 0, 0.95);
        return this.finish(p, dk ? 'dunk' : 'layup');
      }
      const g = this.near(1 - p.t, p.x, p.y),
        gd = g ? D(g.x - p.x, g.y - p.y) : 9;
      p.act = {
        k: 'shot',
        t: 0,
        rel: null,
        tap: !!tap,
        sp: p.sig === 'quick' ? 1.2 : 1,
        fade: p.sig === 'fade' && gd < 2.1 && d > 2.4 && d < 7.3,
        back: p.sig === 'step' && gd < 1.8 && d > 3.4 && p.x > 1 && p.x < L - 1
      };
      if (p.act.back) this.ev('stepback', { p });
      this.say(p, 'gather', 0.3);
      p.face = HX[p.t] > p.x ? 1 : -1;
      this.ev('gather', { p });
    }
    finish(p, k, oop) {
      const d = this.hd(p),
        n = [HX[p.t] - p.x, WD / 2 - p.y],
        l = D(...n) || 1;
      p.act = {
        k,
        t: 0,
        dur: cl(0.42 + d * 0.075, 0.46, 0.78),
        x0: p.x,
        y0: p.y,
        x1: HX[p.t] - (n[0] / l) * 0.5,
        y1: WD / 2 - (n[1] / l) * 0.5,
        oop,
        style: Math.floor(this.r() * 3)
      };
      if (k === 'dunk' && p.d.a.dnk >= 84 && d > 1.1 && this.contest(p)[0] < 0.5 && this.r() < 0.3 + (p.d.a.dnk - 84) * 0.03) {
        p.act.style = 3 + Math.floor(this.r() * 3);
        p.act.dur += 0.12;
      }
      p.act.big = k === 'dunk' && (p.act.style > 2 || !!oop);
      p.face = n[0] > 0 ? 1 : -1;
      p.stam = Math.max(0, p.stam - 4);
      this.ev(k === 'dunk' ? 'fly' : 'gather', { p, big: p.act.big });
    }
    release(p, how) {
      // how: 'PERFECT' | 'GOOD' | 'EARLY' | 'LATE' | '' for the computer
      const b = this.b,
        d = this.hd(p),
        three = this.is3(p.t, p.x, p.y),
        [c, who] = this.contest(p),
        s = this.st(p);
      p.act = { k: 'after', t: 0 };
      this.say(p, 'follow', 0.4);
      let v =
        this.pct(p, c) +
        ({ PERFECT: 0.24, GOOD: -0.02, EARLY: -0.16, LATE: -0.18 }[how] ?? this.rnd(-0.03, 0.05) + (p.t ? this.diff.hand : 0));
      if (p.hot > 0) v += 0.1;
      const leg = this.legend[p.t];
      if (leg) v = Math.max(0.9, v);
      const best = this.sk(p, three ? 'thr' : 'mid');
      if (how === 'PERFECT' && d < 9.5) v = Math.max(v, 0.86 + best * 0.08 - c * 0.3);
      if (this.mine(p) && how && this.level === 'Easy') v += 0.06;
      b.x = p.x + p.face * 0.15;
      b.y = p.y;
      b.z = 2.35 + (p.d.cm - 199) * 0.011 + p.z * 0.9;
      this.lastShot = { p, t: p.t, three, d, c, how, leg };
      s.fga++;
      if (three) s.tpa++;
      if (who && !leg && this.blocked(p, who, 0.85)) return;
      if (leg) {
        this.legend[p.t] = false;
        this.ev('legend', { p });
      }
      this.ev('shot', { p, three, d, how, c, leg });
      if (this.shot < 0) this.shot = 0;
      this.fly(d, this.r() < cl(v, 0.02, 0.97), three ? 3 : 2);
    }
    blocked(p, q, k) {
      const d = D(q.x - p.x, q.y - p.y);
      if (!(q.z > 0.12) || d > 1.55) return false;
      const v =
        Math.max(0.02, 0.05 + this.sk(q, 'blk') * 0.4 + (q.d.cm - p.d.cm) * 0.005) *
        cl(1.25 - d * 0.55, 0, 1) *
        k *
        (this.mine(q) ? 1.25 : 1);
      if (this.r() > v) return false;
      this.st(q).blk++;
      if (!p.act || p.act.k !== 'after') {
        this.st(p).fga++;
        this.lastShot = { p, t: p.t, d: 1 };
      }
      this.ev('block', { p: q, on: p });
      this.heatUp(q.t, 16);
      this.loose(q.face * this.rnd(2, 5) + (this.r() - 0.5) * 2, this.rnd(-3.5, 3.5), this.rnd(1, 3), q);
      return true;
    }
    fly(d, good, val, lay) {
      const b = this.b,
        p = this.lastShot.p,
        a = this.r() * 6.3,
        off = good ? 0 : this.rnd(0.2, 0.3),
        x1 = HX[p.t] + Math.cos(a) * off,
        y1 = WD / 2 + Math.sin(a) * off,
        T = 0.62 + d * 0.062;
      b.st = 'shot';
      b.own = null;
      this.fl = {
        x0: b.x,
        y0: b.y,
        z0: b.z,
        x1,
        y1,
        z1: RIM + (good ? 0.02 : 0.1),
        T,
        t: 0,
        vz: (RIM - b.z + (G / 2) * T * T) / T,
        good,
        val,
        p
      };
      for (const q of this.p) q.jr = 0;
      if (!lay) this.arm();
    }
    // a shot that beats the clock to win the game: it will drop (or not) after the buzzer
    arm() {
      const f = this.fl,
        t = f.p.t,
        k = this.lastShot && this.lastShot.leg ? 1 : 0,
        me = this.pts[t],
        ot = this.pts[1 - t];
      if (this.q >= 4 && this.clock > 0 && this.clock < f.T && me <= ot && me + f.val + k > ot - k) {
        f.clutch = true;
        this.ev('clutch', { p: f.p, d: this.lastShot.d });
      }
    }
    arrive(f) {
      const b = this.b,
        lay = this.lastShot.d < 2.6,
        ch = f.clutch ? 0.7 : lay ? 0.14 : f.good ? 0.2 : 0.26;
      if (!f.rolled && this.r() < ch) {
        f.rolled = true;
        b.st = 'rim';
        b.roll = {
          t: 0,
          T: f.clutch ? this.rnd(0.6, 0.85) : this.rnd(0.4, 0.75),
          a: this.r() * 6.3,
          w: (this.r() < 0.5 ? -1 : 1) * this.rnd(0.8, 1.7),
          n: 0
        };
        this.ev('rim', { roll: true });
        return;
      }
      if (f.good) {
        this.ev('swish', { clean: !f.rolled && !lay });
        return this.score(f.p, f.val, f.val === 3 ? 'three' : lay ? 'layup' : 'jumper');
      }
      this.ev('rim', { miss: true, clutch: f.clutch });
      f.p.str = 0;
      this.shot = Math.max(this.shot, 14);
      const o = [b.x - HX[f.p.t], b.y - WD / 2],
        l = D(...o) || 1,
        s = (this.rnd(1.1, 2.4) + this.lastShot.d * 0.16) * (f.rolled ? 0.55 : 1),
        back = f.p.t ? 1 : -1,
        v = [(o[0] / l) * s + back * this.rnd(0.4, 1.6), (o[1] / l) * s * 1.3, this.rnd(2.4, 4.4) * (f.rolled ? 0.4 : 1)];
      if (this.clock <= 0) {
        this.period();
        Object.assign(b, { vx: v[0], vy: v[1], vz: v[2] });
        return;
      }
      this.loose(...v, f.p);
    }
    score(p, val, kind) {
      const was = this.pts[p.t] - this.pts[1 - p.t];
      const s = this.st(p),
        t = p.t,
        leg = this.lastShot && this.lastShot.p === p && this.lastShot.leg;
      if (leg) {
        val++;
        if (this.pts[1 - t] > 0) {
          this.pts[1 - t]--;
          this.qs[this.qs.length - 1][1 - t]--;
        }
      }
      if (++p.str >= 3 && !(p.hot > 0)) {
        p.hot = 25;
        p.str = 0;
        this.ev('fire', { p });
      }
      s.pts += val;
      s.fgm++;
      if (this.lastShot && this.lastShot.three) s.tpm++;
      if (kind === 'dunk' || kind === 'oop') s.dnk++;
      this.pts[t] += val;
      if (was <= 0 && this.pts[t] > this.pts[1 - t]) this.lead = { t, p, clock: this.clock, q: this.q };
      this.qs[this.qs.length - 1][t] += val;
      this.run[t] += val;
      this.run[1 - t] = 0;
      const a = this.lastPass && this.lastPass.to === p && this.t - this.lastPass.t < 2.8 ? this.lastPass.p : null;
      if (a) this.st(a).ast++;
      if (!leg) this.heatUp(t, kind === 'dunk' || kind === 'oop' ? 17 : val === 3 ? 13 : 8);
      this.ev('make', { p, t, val, kind, a, leg, d: this.lastShot ? this.lastShot.d : 0, c: this.lastShot ? this.lastShot.c : 0 });
      const b = this.b;
      b.st = 'net';
      b.own = null;
      b.x = HX[t];
      b.y = WD / 2;
      b.z = RIM - 0.1;
      b.vz = -2;
      b.vx = b.vy = 0;
      this.scored = t;
      if (!/dunk|oop/.test(kind) && !p.act && !(p.stun > 0) && this.r() < (val > 2 ? 0.7 : 0.3))
        this.say(
          p,
          val > 2
            ? p.d.name === 'Curry' && this.r() < 0.6
              ? 'sleep'
              : ['three', 'cold', 'point'][Math.floor(this.r() * 3)]
            : ['flex', 'chest', 'point'][Math.floor(this.r() * 3)],
          1.2
        );
      this.cel = { p, t: this.t };
      if (this.clock <= 0) return this.period();
      this.dead(1 - t, HX[t] + (t ? -2 : 2), WD / 2 + 1.6, 1.35, 'made');
    }
    heatUp(t, v) {
      if (this.legend[t]) return;
      this.heat[t] = cl(this.heat[t] + v, 0, 100);
      if (this.heat[t] >= 100) {
        this.heat[t] = 0;
        this.legend[t] = true;
        this.ev('ready', { t });
      }
    }
    loose(vx, vy, vz, last) {
      const b = this.b;
      b.st = 'loose';
      b.own = null;
      b.vx = vx;
      b.vy = vy;
      b.vz = vz;
      b.last = last;
      this.fl = null;
      this.lt = 0;
      for (const p of this.p) {
        p.jr = 0;
        if (p.act && p.act.k !== 'after') p.act = null;
      }
      if (this.human && this.lock === undefined) {
        const [x, y] = this.land();
        this.ctl = (this.near(0, x, y, (q) => !(q.stun > 0)) || this.p[4]).i;
      }
    }
    land() {
      const b = this.b,
        h = Math.max(0, b.z - 1.6),
        T = (b.vz + Math.sqrt(Math.max(0, b.vz * b.vz + 2 * G * h))) / G;
      return [b.x + b.vx * T, b.y + b.vy * T, T];
    }
    // ---- passing
    lane(p, x, y) {
      let c = 9;
      const dx = x - p.x,
        dy = y - p.y,
        l = D(dx, dy) || 1;
      for (const q of this.team(1 - p.t)) {
        const u = ((q.x - p.x) * dx + (q.y - p.y) * dy) / l;
        if (u < 0.6 || u > l - 0.3) continue;
        c = Math.min(c, Math.abs((q.x - p.x) * dy - (q.y - p.y) * dx) / l);
      }
      return c;
    }
    aim(p, mx, my) {
      const l = D(mx, my);
      let b = null,
        bs = -9;
      for (const q of this.team(p.t)) {
        if (q === p) continue;
        const dx = q.x - p.x,
          dy = q.y - p.y,
          d = D(dx, dy) || 1;
        let s =
          l > 0.3
            ? 3 - this.offLine(p, q, mx, my) / 15 - d * 0.02 - (this.lane(p, q.x, q.y) < 0.5 ? 0.5 : 0)
            : Math.min(2.5, this.lane(p, q.x, q.y)) * 0.5 + this.pct(q, this.contest(q)[0]) * (this.is3(q.t, q.x, q.y) ? 3 : 2);
        if (q.cut > 0) s += 0.3;
        if (s > bs) {
          bs = s;
          b = q;
        }
      }
      return b;
    }
    // degrees between the stick and a team-mate: the mean of what the court says and what the eye sees on the screen
    offLine(p, q, mx, my) {
      const off = (x, y, u, v) => (Math.acos(cl((x * u + y * v) / ((D(x, y) || 1) * (D(u, v) || 1)), -1, 1)) * 180) / Math.PI,
        a = off(q.x - p.x, q.y - p.y, mx, my);
      if (!this.eye) return a;
      const e0 = this.eye(p.x, p.y),
        [x, y] = this.eye(q.x, q.y),
        [sx, sy] = this.stick || [mx, my];
      return a * (1 - EYE) + off(x - e0[0], y - e0[1], sx, sy) * EYE;
    }
    // PASS held: the strong pass goes where the stick points. How far a team-mate is off that line is the mean of what the court
    // says and what the eye sees (this.eye, set by the screen: the side camera squashes the depth). Nobody more than CONE
    // away from the line counts, and nobody behind; among the rest the line comes first, then a good distance for a long ball.
    aimLong(p, mx, my) {
      const l = D(mx, my),
        eye = this.eye,
        e0 = eye && eye(p.x, p.y),
        off = (x, y, u, v) => (Math.acos(cl((x * u + y * v) / ((D(x, y) || 1) * (D(u, v) || 1)), -1, 1)) * 180) / Math.PI;
      if (l < 0.25) return null;
      let b = null,
        bs = -9;
      for (const q of this.team(p.t)) {
        if (q === p || q.stun > 0.4) continue;
        const dx = q.x - p.x,
          dy = q.y - p.y,
          d = D(dx, dy),
          a = off(dx, dy, mx, my);
        let e = a;
        if (eye) {
          const [x, y] = eye(q.x, q.y),
            [sx, sy] = this.stick || [mx, my];
          e = off(x - e0[0], y - e0[1], sx, sy);
        }
        const w = (a + e) / 2;
        if (w > LONG.cone || a >= 90 || e >= 90 || d > LONG.max) continue;
        const s =
          1 -
          w / 45 -
          Math.max(0, LONG.near - d) * 0.07 -
          Math.max(0, d - LONG.far) * 0.04 -
          (this.lane(p, q.x, q.y) < 0.5 ? 0.12 : 0) +
          (q.cut > 0 ? 0.08 : 0);
        if (s > bs) {
          bs = s;
          b = q;
        }
      }
      return b;
    }
    pass(p, q, inb, long) {
      if (!q || (p.act && p.act.k !== 'shot')) return;
      p.act = null;
      const b = this.b,
        d = D(q.x - p.x, q.y - p.y),
        V = long ? LONG.v : 13,
        T0 = d / V + 0.06;
      let x = q.x + q.vx * T0 * 0.75,
        y = q.y + q.vy * T0 * 0.75;
      x = cl(x, 0.4, L - 0.4);
      y = cl(y, 0.4, WD - 0.4);
      const T = D(x - p.x, y - p.y) / V + 0.06;
      const oop = q.cut > 0 && q.d.a.dnk > 76 && D(x - HX[p.t], y - WD / 2) < 3.4 && !inb;
      p.face = x > p.x ? 1 : -1;
      this.say(p, 'pass', 0.3);
      if (!inb) this.lastPass = { p, to: q, t: this.t };
      b.x = p.x + p.face * 0.3;
      b.y = p.y;
      b.z = 1.45;
      b.st = 'pass';
      b.own = null;
      this.fl = {
        x0: b.x,
        y0: b.y,
        z0: 1.45,
        x1: x,
        y1: y,
        z1: oop ? 3 : 1.35,
        T,
        t: 0,
        vz: ((oop ? 1.55 : -0.1) + (G / 2) * T * T) / T,
        from: p,
        to: q,
        tried: new Set(),
        inb,
        oop
      };
      q.tx = x;
      q.ty = y;
      q.think = 0.1;
      if (this.human && this.lock === undefined && p.t === 0) this.ctl = q.i;
      this.pick = null;
      this.ev('pass', { p, q, oop });
    }
    at(f, t) {
      const u = t / f.T;
      return [f.x0 + (f.x1 - f.x0) * u, f.y0 + (f.y1 - f.y0) * u, f.z0 + f.vz * t - (G / 2) * t * t];
    }
    // How open the ball is right now: after a catch, in the middle of a crossover, or low in the bounce. Reaching again and again makes it worse.
    open(p, o) {
      const h = HX[o.t],
        front = D(p.x - h, p.y - WD / 2) < D(o.x - h, o.y - WD / 2) + 0.1;
      let v = 0.012 + this.sk(p, 'def') * 0.07 - this.sk(o, 'hnd') * 0.055;
      if (o.held < 0.3) v += 0.05;
      if (o.cr > 0.55) v += 0.07;
      if (this.b.z < 0.45 && !o.act) v += 0.045;
      if (o.turbo && o.sp > 3.5) v += 0.02;
      if (o.act) v -= 0.04;
      return cl(v * (p.t ? this.diff.tac : 1) * (front ? 1 : 0.45) * 0.5 ** (p.rc || 0), 0.004, 0.2);
    }
    tire(p, v) {
      const n = Math.min(3, (p.rc || 0) + v);
      if (this.mine(p)) for (const q of this.team(p.t)) q.rc = Math.max(q.rc || 0, n);
      else p.rc = n;
    } // shared by your team, so changing player does not reset it
    steal(p) {
      // a reach at the ball
      if (p.stun > 0 || p.act || p.j) return;
      const o = this.b.own;
      this.say(p, 'steal', 0.32);
      this.ev('reach', { p });
      p.stam = Math.max(0, p.stam - 6);
      if (!o || o.t === p.t || D(o.x - p.x, o.y - p.y) > 1.45 || (o.act && o.act.k !== 'shot')) {
        p.stun = 0.6;
        this.tire(p, 0.6);
        return;
      }
      const v = this.open(p, o);
      this.tire(p, 1);
      if (this.r() < v) {
        this.st(p).stl++;
        this.st(o).to++;
        this.ev('steal', { p, on: o });
        this.heatUp(p.t, 14);
        o.act = null;
        o.stun = 0.45;
        this.give(p, 'steal');
      } else {
        const bad = this.r() < 0.3;
        p.stun = bad ? 1.05 : 0.7;
        if (bad) this.say(p, 'slip', 0.6);
      }
    }
    mom(p, q) {
      const d = p.lastD || [p.vx / 5, p.vy / 5];
      return cl((q.vx * d[0] + q.vy * d[1]) / 4, 0, 1);
    } // how hard the defender is already moving the wrong way
    shove(p) {
      const q = this.b.own;
      p.stam = Math.max(0, p.stam - 34);
      this.say(p, 'shove', 0.35);
      if (!q || q.t === p.t || D(q.x - p.x, q.y - p.y) > 1.6 || (q.act && q.act.k !== 'shot')) {
        p.stun = 0.8;
        this.tire(p, 1);
        this.ev('reach', { p });
        return;
      }
      this.ev('shove', { p, on: q });
      if (this.r() < cl(0.07 + (p.d.cm - q.d.cm) * 0.005 + this.sk(p, 'def') * 0.09, 0.03, 0.24) * 0.5 ** (p.rc || 0)) {
        this.st(p).stl++;
        this.st(q).to++;
        q.stun = 1.1;
        q.act = null;
        this.say(q, 'fall', 1.1);
        this.heatUp(p.t, 10);
        this.loose((q.x - p.x) * 2.2, (q.y - p.y) * 2.2, 2.6, q);
        this.shot = Math.max(this.shot, 1);
      } else {
        p.stun = 1.2;
        this.say(p, 'slip', 0.9);
      }
      this.tire(p, 1.8);
    }
    cross(p, nx, ny) {
      p.stam = Math.max(0, p.stam - 7);
      p.cr = 0.8;
      const q = this.near(1 - p.t, p.x, p.y),
        d = q ? D(q.x - p.x, q.y - p.y) : 9;
      const hn = p.d.a.hnd,
        z = this.r(),
        mv = hn > 82 && z < 0.28 ? 'spin' : z < 0.6 ? 'btb' : 'cross';
      this.say(p, mv, mv === 'spin' ? 0.36 : 0.24);
      p.sp0 = this.t;
      if (
        d < 1.9 &&
        !(q.stun > 0) &&
        this.r() < cl(0.16 + (this.sk(p, 'hnd') - this.sk(q, 'def')) * 0.5 + this.mom(p, q) * 0.3, 0.06, 0.8)
      ) {
        const hard = this.r() < 0.1 + this.mom(p, q) * 0.4;
        q.stun = hard ? 1 : 0.55;
        this.say(q, hard ? 'fall' : 'slip', hard ? 1 : 0.5);
        this.ev('cross', { p, q, hard });
        if (hard) this.heatUp(p.t, 9);
      } else this.ev('cross', { p });
    }

    // ---- one step. inp: mx to the right of the court, my towards the viewer; a = SHOOT / BLOCK pressed, hold while it is held; b = PASS / STEAL, turbo held
    step(dt, inp = {}) {
      if (this.over) return;
      inp = { mx: 0, my: 0, ...inp };
      this.inp = inp;
      this.t += dt;
      this.tm += dt;
      const b = this.b,
        live = this.phase === 'live';
      if (this.phase === 'tip') this.doTip(dt, inp);
      else if (this.phase === 'break') {
        if (this.gwin) this.party(dt);
        this.spill(dt);
        if (this.tm > this.wait || (this.tm > (this.gwin ? 2 : 1) && inp.a)) this.nextQ();
      } else {
        if (live) {
          this.clock -= dt;
          if (b.st === 'held' || b.st === 'pass') this.shot -= dt;
          for (const p of this.p)
            if (p.hot > 0) {
              p.hot -= dt;
              p.stam = 100;
              if (p.hot <= 0) this.ev('cool', { p });
            }
          if (this.clock <= 0 && !this.zr && /shot|rim/.test(b.st)) {
            this.zr = true;
            this.ev('zero');
          }
          if (this.clock <= 0 && b.st !== 'shot' && b.st !== 'rim' && !(b.own && b.own.act && /dunk|layup/.test(b.own.act.k)))
            return this.period();
          if (this.shot <= 0 && (b.st === 'held' || b.st === 'pass') && !(b.own && b.own.act)) {
            this.ev('viol', { t: this.off });
            if (b.own) this.st(b.own).to++;
            const t = 1 - this.off,
              x = cl(b.x, 1, L - 1),
              y = b.y > WD / 2 ? WD : 0;
            return this.dead(t, x, y, 1.3);
          }
        }
        if (this.phase === 'dead') this.doDead(dt);
        this.brain(dt, inp);
        this.move(dt, inp);
        this.ball(dt, inp);
        this.five();
      }
    }
    doTip(dt, inp) {
      const b = this.b,
        T = this.tm;
      if (inp.a && !this.tq && T > 0.8) {
        const e = Math.abs(T - 1.5);
        this.tq = e < 0.12 ? 0.3 : e < 0.25 ? 0.12 : -0.1;
        if (this.lock === undefined || this.lock === 4)
          this.ev('time', { v: e < 0.12 ? 'PERFECT' : T < 1.5 ? 'EARLY' : 'LATE', ok: e < 0.12 });
      }
      b.z = T < 0.9 ? 1.7 : 1.7 + 5.6 * (T - 0.9) - (G / 2) * (T - 0.9) ** 2;
      b.spin += dt * 6;
      const c = [this.p[4], this.p[9]];
      if (T > 1.3)
        for (const p of c) {
          if (!p.j) this.jump(p, 0.8, 0.7);
          p.pose = 'reb';
          p.pt = 0.1;
        }
      for (const p of c) this.air(p, dt);
      if (T > 1.55) {
        const a = 0.5 + (c[0].d.cm - c[1].d.cm) * 0.012 + (this.human ? this.tq : 0),
          w = this.r() < cl(a, 0.1, 0.9) ? 0 : 1;
        this.first = w;
        this.phase = 'live';
        this.off = w;
        b.x = c[w].x;
        b.y = c[w].y;
        b.z = 3;
        this.lastPass = null;
        this.shot = 24;
        const p = c[w],
          q = this.p[w * 5];
        this.fl = {
          x0: b.x,
          y0: b.y,
          z0: 3,
          x1: q.x,
          y1: q.y,
          z1: 1.3,
          T: 0.5,
          t: 0,
          vz: (-1.7 + (G / 2) * 0.25) / 0.5,
          from: p,
          to: q,
          tried: new Set(this.p),
          inb: true
        };
        b.st = 'pass';
        if (this.lock === undefined) this.ctl = w ? 0 : q.i;
        this.ev('tip', { t: w });
      }
    }
    period() {
      this.phase = 'break';
      this.tm = 0;
      this.b.st = 'dead';
      this.b.own = null;
      this.b.vx = this.b.vy = 0;
      this.clock = 0;
      for (const p of this.p) {
        p.act = null;
        p.j = null;
        p.z = 0;
        p.vx = p.vy = 0;
        p.stun = 0;
      }
      const [a, c] = this.pts;
      if (this.q >= 4 && a !== c) {
        this.fin = true;
        const l = this.lead,
          gw = l && l.q === this.q && l.clock < 2.5 && l.t === (a > c ? 0 : 1);
        this.gwin = gw ? l : null;
        this.wait = gw ? 5.2 : 2.2;
      } else this.wait = this.q === 2 ? 7.5 : 2.6;
      const w = a > c ? 0 : 1;
      for (const p of this.p) this.say(p, this.fin ? (p.t === w ? 'win' : 'sad') : 'idle', 99);
      this.ev('buzzer', { q: this.q, fin: this.fin, half: this.q === 2, quiet: this.zr, gw: this.gwin });
      this.zr = false;
    }
    spill(dt) {
      const b = this.b;
      if (b.st !== 'dead') return;
      b.vz = (b.vz || 0) - G * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      if (b.z < 0.12) {
        b.z = 0.12;
        b.vz *= -0.55;
        b.vx *= 0.8;
        b.vy *= 0.8;
      }
    }
    party(dt) {
      const s = this.gwin.p;
      this.p.forEach((p) => {
        if (p.t !== s.t) return;
        if (p === s) {
          p.pose = this.tm < 1 ? 'win' : 'flex';
          p.sp = 0;
          p.z = this.tm > 1 ? Math.abs(Math.sin(this.tm * 5)) * 0.25 : 0;
          return;
        }
        const a = p.k * 1.35,
          x = cl(s.x + Math.cos(a) * 0.95, 0.4, L - 0.4) - p.x,
          y = cl(s.y + Math.sin(a) * 0.7, 0.4, WD - 0.4) - p.y,
          l = D(x, y);
        if (l > 0.15) {
          const v = Math.min(6, l * 8);
          p.vx = (x / l) * v;
          p.x += p.vx * dt;
          p.y += (y / l) * v * dt;
          p.sp = v;
          p.pose = v > 1.2 ? 'run' : 'win';
          if (Math.abs(x) > 0.1) p.face = x > 0 ? 1 : -1;
          p.z = 0;
        } else {
          p.sp = 0;
          p.pose = 'win';
          p.z = Math.abs(Math.sin(this.tm * 7 + p.k)) * 0.35;
        }
      });
    }
    // hands meet when a team-mate comes past the scorer
    five() {
      const c = this.cel;
      if (!c) return;
      if (this.t - c.t > 3) {
        this.cel = null;
        return;
      }
      if (this.t - c.t < 0.5 || c.p.act || c.p.stun > 0 || c.p === this.b.own) return;
      const q = this.team(c.p.t).find((p) => p !== c.p && !p.act && !p.j && !(p.stun > 0) && D(p.x - c.p.x, p.y - c.p.y) < 1.5);
      if (!q) return;
      this.cel = null;
      const f = q.x > c.p.x ? 1 : -1;
      c.p.face = f;
      q.face = -f;
      this.say(c.p, 'five', 0.34);
      this.say(q, 'five', 0.34);
      this.ev('five', { p: c.p, q });
    }
    nextQ() {
      if (this.fin) {
        this.over = true;
        this.ev('full');
        return;
      }
      this.q++;
      this.goAt = 0;
      this.qs.push([0, 0]);
      this.clock = this.q > 4 ? 60 : this.mins * 60;
      for (const p of this.p) {
        p.stam = Math.min(100, p.stam + 45);
        p.pt = 0;
      }
      this.ev('newq', { q: this.q });
      if (this.q > 4) {
        this.clock = Math.min(60, this.mins * 60);
        return this.tip();
      }
      const t = this.first === undefined ? this.q % 2 : this.q === 4 ? this.first : 1 - this.first;
      for (const p of this.p) {
        const o = p.t === t,
          [u, v] = o ? [15 + (p.k % 3) * 1.6, 2.5 + p.k * 2.5] : [8 + (p.k % 2) * 2, 2.5 + p.k * 2.5];
        [p.x, p.y] = this.W(t, u, v);
      }
      Object.assign(this.b, { x: L / 2, y: WD, z: 0.2 });
      this.dead(t, L / 2 + (t ? 2 : -2), WD, 1.1);
    }
    doDead(dt) {
      const b = this.b,
        i = this.inb,
        w = i.who;
      if (b.st === 'net' || b.st === 'dead') {
        b.vz -= G * dt;
        b.z += b.vz * dt;
        if (b.z < 0.12) {
          b.z = 0.12;
          b.vz *= -0.5;
          b.vx *= 0.7;
          b.vy *= 0.7;
        }
      }
      w.tx = i.x;
      w.ty = i.y;
      if (!i.got && this.tm > i.wait * 0.62) {
        i.got = D(w.x - i.x, w.y - i.y) < 0.6;
        if (!i.got && this.tm > 3.2) {
          w.x = i.x;
          w.y = i.y;
          i.got = true;
        }
        if (i.got) {
          b.st = 'inb';
          b.z = 1.3;
        }
      }
      if (i.got) {
        b.x = w.x + w.face * 0.3;
        b.y = w.y;
        b.z = 1.35;
        w.face = i.x < L / 2 ? 1 : -1;
      }
      if (i.got && this.tm > i.wait) {
        const g = this.team(i.t).filter((p) => p !== w),
          q = g.sort((a, c) => a.k * 1.2 + D(a.x - w.x, a.y - w.y) * 0.35 - (c.k * 1.2 + D(c.x - w.x, c.y - w.y) * 0.35))[0];
        this.phase = 'live';
        this.off = i.t;
        this.pass(w, q, true);
        this.ev('inb', { p: w });
      }
    }
    // ---- what everybody wants to do
    brain(dt, inp) {
      const b = this.b,
        off = this.off,
        me = this.me(),
        h = b.own;
      if (off < 0) return;
      const O = this.team(off),
        Q = this.team(1 - off);
      this.spin = (this.spin || 0) + dt;
      const bu = this.U(off, b.x, b.y),
        setT = Math.floor((this.spin || 0) / 4.2);
      if (b.st === 'loose') {
        const [x, y, T] = this.land();
        for (const t of [0, 1]) {
          const S = this.team(t)
            .filter((p) => !(p.stun > 0))
            .sort((a, c) => D(a.x - x, a.y - y) - D(c.x - x, c.y - y));
          S.forEach((p, i) => {
            if (i < 3) {
              p.tx = x + (i ? (HX[off] - x) * 0.1 * i : 0);
              p.ty = y + (i ? (i === 1 ? 0.8 : -0.8) : 0);
              p.rush = true;
            } else if (t !== off) {
              [p.tx, p.ty] = this.W(off, 6 + p.k, 3 + p.k * 2.2);
            }
          });
          for (const p of S)
            if (
              !p.j &&
              !this.mine(p) &&
              !p.jr &&
              b.z > 2.3 &&
              b.vz < 1.5 &&
              D(p.x - b.x, p.y - b.y) < 1.15 &&
              this.r() < dt * (6 + this.sk(p, 'reb') * 8)
            ) {
              p.jr = 1;
              this.jump(p, 0.45 + this.sk(p, 'dnk') * 0.25, 0.6);
              this.say(p, 'reb', 0.5);
            }
        }
        void T;
        if (b.z < 0.7 && this.lt > 0.25)
          for (const p of this.p)
            if (!p.act && !p.j && !(p.stun > 0) && p.sp > 3.6 && !(p.dv > this.t)) {
              const d = D(p.x - b.x, p.y - b.y);
              if (d > 0.95 && d < 1.7 && this.r() < dt * 1.6) {
                p.dv = this.t + 2;
                this.say(p, 'dive', 0.55);
                p.vx = ((b.x - p.x) / d) * 7.5;
                p.vy = ((b.y - p.y) / d) * 7.5;
                p.j = { t: 0, h: 0.16, dur: 0.34 };
                this.ev('dive', { p });
              }
            }
        return;
      }
      // the attack: one on the ball, four who keep their distance, now and then a cut
      const spots = [
          [9.3, 7.5],
          [6.4, 12.7],
          [6.4, 2.3],
          [1.3, bu[1] > 7.5 ? 0.7 : 14.3],
          [2.5, bu[1] > 7.5 ? 4.9 : 10.1]
        ],
        rot = [0, 1, 2];
      for (let i = 0; i < setT % 3; i++) rot.push(rot.shift());
      for (const p of O) {
        if (p === h || (this.fl && this.fl.to === p) || (this.phase === 'dead' && p === this.inb.who)) continue;
        let s = p.k < 3 ? spots[rot[p.k]] : spots[p.k];
        if (this.phase === 'dead' && this.inb.y !== WD / 2 && p.k === 0) {
          const [u, v] = this.U(off, this.inb.x, this.inb.y);
          s = [cl(u - 3.4, 3, 24), cl(v + (v > 7.5 ? -3 : 3), 2, 13)];
        } else if (this.phase === 'dead' && this.tm < 0.3) continue;
        if (h && h.t === off && bu[0] < 13 && D(bu[0] - s[0], bu[1] - s[1]) < 2.6)
          s = [s[0] + (s[0] < 4 ? 3.5 : 2.2), cl(s[1] + (s[1] > bu[1] ? 2.6 : -2.6), 0.8, 14.2)];
        if (p.cut > 0) {
          p.cut -= dt;
          [p.tx, p.ty] = this.W(off, 1.9, 7.5 + (p.k % 2 ? 0.9 : -0.9));
          p.rush = true;
          if (this.hd(p) < 1.6) p.cut = 0;
          continue;
        }
        p.rush = bu[0] > 14;
        if (p.k > 0 && h && bu[0] < 11.5 && this.phase === 'live' && this.r() < dt * (0.03 + (p.k > 2 ? 0.02 : 0))) {
          p.cut = 1.7;
        }
        [p.tx, p.ty] = this.W(off, s[0], s[1]);
      }
      // the defence: man to man, with the big man helping at the rim
      const hoop = [HX[off], WD / 2];
      const df = off === 0 ? this.diff : FLAT;
      let help = null;
      if (h && this.phase === 'live' && this.hd(h, off) < 6.2) {
        const g = Q[h.k],
          gone = (D(g.x - hoop[0], g.y - hoop[1]) > this.hd(h, off) + 0.1 && D(g.x - h.x, g.y - h.y) > 0.9) || g.stun > 0.2;
        this.helpT = gone ? this.helpT + dt : 0;
        if (gone && this.helpT > df.two)
          help = Q.filter((q) => q !== g && !(q.stun > 0)).sort(
            (a, c) => D(a.x - hoop[0], a.y - hoop[1]) - D(c.x - hoop[0], c.y - hoop[1])
          )[0];
      }
      for (const q of Q) {
        const m = O[q.k],
          ball = h === m,
          k = 1 - Math.exp(-dt / (0.3 - this.sk(q, 'def') * 0.16) / df.lag);
        q.sx += (m.x - q.sx) * k;
        q.sy += (m.y - q.sy) * k;
        if (D(q.sx - m.x, q.sy - m.y) > 3) {
          q.sx = m.x;
          q.sy = m.y;
        }
        const mx = q.sx,
          my = q.sy,
          dh = D(mx - hoop[0], my - hoop[1]) || 1;
        let gap = ball ? (dh > 11 ? 3.4 : dh > 8.6 ? 1.7 : 1.05) : cl(D(mx - b.x, my - b.y) * 0.22, 1, 2.6);
        gap *= df.gap;
        if (q === help) {
          q.tx = h.x + (hoop[0] - h.x) * 0.45;
          q.ty = h.y + (hoop[1] - h.y) * 0.45;
          q.rush = true;
          continue;
        }
        gap = Math.min(gap, dh * 0.75);
        q.tx = mx + ((hoop[0] - mx) / dh) * gap;
        q.ty = my + ((hoop[1] - my) / dh) * gap;
        if (!ball && dh < 12) {
          q.tx += (b.x - q.tx) * 0.07;
          q.ty += (b.y - q.ty) * 0.07;
        }
        q.rush = D(q.x - q.tx, q.y - q.ty) > 1.6;
      }
      // reactions to a shot, and reaching for the ball
      if (h && h.act && (h.act.k === 'shot' || h.act.k === 'dunk' || h.act.k === 'layup')) {
        for (const q of Q)
          if (!this.mine(q) && !q.j && !(q.stun > 0) && !(h.act.seen || {})[q.i]) {
            const d = D(q.x - h.x, q.y - h.y),
              rim = h.act.k !== 'shot';
            if (d < (rim ? 1.9 : 1.9) && h.act.t > 0.16 + (1 - this.sk(q, 'def')) * 0.16) {
              (h.act.seen = h.act.seen || {})[q.i] = 1;
              if (this.r() < ((rim ? 0.45 : 0.5) + this.sk(q, 'blk') * 0.35) * (0.55 + df.skill * 0.45)) {
                this.jump(q, 0.5 + this.sk(q, 'dnk') * 0.22, 0.6);
                this.say(q, 'block', 0.5);
              }
            }
          }
      } else if (h && this.phase === 'live')
        for (const q of Q)
          if (
            !this.mine(q) &&
            !(q.stun > 0) &&
            D(q.x - h.x, q.y - h.y) < 1.25 &&
            this.r() < dt * (0.12 + this.sk(q, 'def') * 0.1) * df.skill * (b.z < 0.45 || h.held < 0.3 ? 1.6 : 0.7)
          )
            this.steal(q);
      // the ball handler, when the computer has him
      if (h && this.phase === 'live' && !h.act && !this.mine(h)) this.handler(h, dt);
      if (h) {
        h.held += dt;
        h.cr = Math.max(0, (h.cr || 0) - dt);
      }
      // you
      if (me && !this.demo && this.phase === 'live') {
        const press = inp.a,
          mv = D(inp.mx, inp.my);
        me.turbo = !!inp.turbo && me.stam > 6 && mv > 0.2;
        if (h === me) {
          // letting go of the stick and of PASS at the same moment still counts as aiming; no stick at all: the man with the best shot
          if (mv > 0.25) this.aimed = { x: inp.mx, y: inp.my, s: inp.stick, t: this.t };
          const g = (inp.aim || inp.long) && this.aimed && this.t - this.aimed.t < 0.2 ? this.aimed : null;
          this.stick = inp.aim || inp.long ? g && g.s : inp.stick;
          this.far = !!inp.aim;
          this.pick = inp.aim || inp.long ? (g ? this.aimLong(me, g.x, g.y) : this.aim(me, 0, 0)) : this.aim(me, inp.mx, inp.my);
          if (press) this.shoot(me);
          else if (inp.long) {
            if (this.pick) this.pass(me, this.pick, false, true);
            else this.ev('nobody');
          }
          else if (inp.b) this.pass(me, this.pick);
          else if (inp.x && !me.act && !(me.cr > 0)) this.cross(me);
          else if (me.turbo && mv > 0.5) {
            const a = [inp.mx / mv, inp.my / mv],
              o = me.lastD;
            if (o && a[0] * o[0] + a[1] * o[1] < -0.25 && !(me.cr > 0) && !me.act) this.cross(me);
            me.lastD = a;
          } else if (mv > 0.5) me.lastD = [inp.mx / mv, inp.my / mv];
        } else if (press && !me.j && !(me.stun > 0) && !me.act) {
          if (!(me.t === off && b.st === 'held')) {
            this.jump(me, 0.58 + this.sk(me, 'dnk') * 0.2, 0.62);
            this.say(me, b.st === 'loose' ? 'reb' : 'block', 0.55);
            this.ev('leap', { p: me });
          } else if (this.lock !== undefined) {
            this.call = 2.5;
            this.ev('call', { p: me });
          }
        } else if (inp.b) {
          if (off === 1 && h && D(h.x - me.x, h.y - me.y) < 1.9) {
            if (inp.turbo && me.stam > 40) this.shove(me);
            else this.steal(me);
          } else if (off === 0 && this.lock !== undefined && h) {
            this.call = 2.5;
            this.ev('call', { p: me });
          } else if (off === 1 && this.lock === undefined) {
            const L2 = this.team(0)
              .filter((p) => p !== me && !(p.stun > 0))
              .sort((a, c) => D(a.x - b.x, a.y - b.y) - D(c.x - b.x, c.y - b.y));
            this.ctl = L2[0].i;
            this.ev('sel');
          }
        }
        if (this.call > 0) {
          this.call -= dt;
          if (h && h.t === 0 && h !== me && !h.act && this.lane(h, me.x, me.y) > 0.5) {
            this.call = 0;
            this.pass(h, me);
          }
        }
      }
      if (this.human && this.lock === undefined && off === 1 && b.st === 'held' && this.phase === 'live') {
        const c = this.p[this.ctl];
        if (c.stun > 0.7) {
          const n = this.near(0, b.x, b.y, (q) => q !== c && !(q.stun > 0));
          if (n) this.ctl = n.i;
        }
      }
    }
    ev1(p, x = p.x, y = p.y) {
      return this.pct(p, this.contest(p)[0], x, y) * (this.is3(p.t, x, y) ? 3 : 2);
    }
    handler(p, dt) {
      const d = this.hd(p),
        [u, v] = this.U(p.t, p.x, p.y);
      p.think -= dt;
      p.turbo = p.stam > 35 && (u > 15 || p.go > 0);
      const df = this.pts[p.t] - this.pts[1 - p.t];
      if (this.q >= 4 && df <= 0 && df >= -3 && this.clock < 11 && this.shot > this.clock - 0.4 && u < 12.5) {
        // one last shot: let the clock run
        if (!this.goAt) this.goAt = this.rnd(0.75, 1.5);
        if (this.clock > this.goAt) {
          p.go = 0;
          p.turbo = false;
          [p.tx, p.ty] = this.W(p.t, df < -2 ? 9.1 : 7.1, 7.5 + Math.sin(this.clock * 0.9) * 2.2);
          return;
        }
        this.goAt = 0;
        return this.shoot(p);
      }
      if (p.go > 0) p.go -= dt;
      if (p.go > 0 || u > 11) {
        let [gx, gy] = p.go > 0 ? [HX[p.t], WD / 2] : this.W(p.t, 9.2, 7.5 + (p.lane || 0));
        if (p.go > 0) {
          const g = this.near(1 - p.t, p.x, p.y);
          if (g && D(g.x - p.x, g.y - p.y) < 1.7 && d > 2.2) {
            const nx = HX[p.t] - p.x,
              ny = WD / 2 - p.y,
              s = nx * (g.y - p.y) - ny * (g.x - p.x) > 0 ? 1 : -1;
            gx = p.x + nx * 0.5 + ny * 0.55 * s;
            gy = p.y + ny * 0.5 - nx * 0.55 * s;
          }
          if (d < 2.3 || (d < 4.2 && p.d.a.dnk > 84 && this.contest(p)[0] < 0.3)) {
            p.go = 0;
            return this.shoot(p);
          }
          if (d < 4.4 && this.contest(p)[0] > 0.8 && this.r() < dt * 3) {
            const q = this.aim(p, 0, 0);
            p.go = 0;
            if (this.lane(p, q.x, q.y) > 0.6) return this.pass(p, q);
            return this.shoot(p);
          }
        }
        p.tx = gx;
        p.ty = gy;
      }
      if (p.think > 0 || u > 11.5) return;
      const rd = p.t ? this.diff : FLAT;
      p.think = this.rnd(0.4, 0.85) / (0.5 + rd.read * 0.5);
      const s = this.shot,
        need = 1.03 - cl((15 - s) / 15, 0, 1) * 0.5 - (this.clock < 4 ? 0.7 : 0) + (p.t ? (this.diff.read - 1) * 0.3 : 0),
        ev = this.ev1(p);
      if (this.clock > 0 && this.clock < 1.1) return this.shoot(p);
      if (ev > need && d < 9 && (s < 19 || ev > 1.3)) return this.shoot(p);
      let b = null,
        bs = 0;
      for (const q of this.team(p.t)) {
        if (q === p) continue;
        const l = this.lane(p, q.x, q.y);
        if (l < 0.55 * Math.min(1.1, rd.read)) continue;
        const o =
          this.ev1(q) + (q.cut > 0 && this.hd(q) < 4 ? 0.1 : 0) + Math.min(0.12, l * 0.05) + (this.call > 0 && this.mine(q) ? 0.5 : 0);
        if (o > bs) {
          bs = o;
          b = q;
        }
      }
      const g = this.near(1 - p.t, p.x, p.y),
        gd = g ? D(g.x - p.x, g.y - p.y) : 9,
        drive = 0.07 + this.sk(p, 'hnd') * 0.22 + this.sk(p, 'ins') * 0.14 + (gd > 1.6 ? 0.15 : 0) - (p.d.pos === 5 ? 0.12 : 0);
      if (b && bs > ev + 0.1 && this.r() < 0.42 + this.sk(p, 'pas') * 0.25 + (bs > 1.2 ? 0.25 : 0) + (rd.read - 1) * 0.3)
        return this.pass(p, b);
      if (this.legend[p.t] && ev > 0.75 && this.r() < 0.5) return this.shoot(p);
      if (this.r() < drive * (0.6 + rd.skill * 0.4)) {
        p.go = 1.9;
        if (gd < 1.6 && this.r() < this.sk(p, 'hnd') * 0.55 * rd.skill) this.cross(p);
        return;
      }
      if (p.held > 3.4 && b && this.r() < 0.6) return this.pass(p, b);
      [p.tx, p.ty] = this.W(p.t, cl(u + this.rnd(-1.4, 1.2), 5, 9.6), cl(v + this.rnd(-2.2, 2.2), 2, 13));
    }
    // ---- legs
    air(p, dt) {
      if (p.j) {
        const j = p.j;
        j.t += dt;
        if (j.t >= j.dur) {
          p.j = null;
          p.z = 0;
        } else {
          const u = j.t / j.dur;
          p.z = j.h * 4 * u * (1 - u);
        }
      } else if (!(p.act && /dunk|layup/.test(p.act.k))) p.z = 0;
      if (p.pt > 0) p.pt -= dt;
    }
    move(dt, inp) {
      const b = this.b,
        me = this.me(),
        h = b.own;
      for (const p of this.p) {
        this.air(p, dt);
        if (p.stun > 0) p.stun -= dt;
        if (p.rc > 0) p.rc = Math.max(0, p.rc - dt * 0.22);
        const a = p.act;
        if (a) {
          a.t += dt * (a.sp || 1);
          this.acting(p, a, inp, dt);
          if (p.act && /dunk|layup/.test(p.act.k)) continue;
        }
        const hold = p.act && (p.act.k === 'shot' || p.act.k === 'after' || p.act.k === 'hang'),
          mv = D(inp.mx, inp.my),
          you = p === me && this.phase === 'live' && !this.demo;
        let v = 4.3 + this.sk(p, 'spd') * 1.7;
        if (p === h) v *= 0.93;
        if (!you) p.turbo = (p.rush && p.stam > 25) || (p === h && p.turbo);
        if (p.turbo) v *= 1.24;
        v *= p.t ? this.diff.spd : you ? 1.01 : this.diff.mate;
        let wx = 0,
          wy = 0;
        if (p.stun > 0 || (hold && p.act.k !== 'after')) v = 0;
        const due = you && b.st === 'pass' && this.fl && this.fl.to === p; // the ball is coming to you: meet it, the stick only leans
        if (you && mv > 0.15 && !due) {
          wx = (inp.mx / Math.max(1, mv)) * v;
          wy = (inp.my / Math.max(1, mv)) * v;
          if (this.o.auto !== false && b.st === 'loose') {
            const dx = p.tx - p.x,
              dy = p.ty - p.y,
              l = D(dx, dy) || 1;
            wx = wx * 0.7 + (dx / l) * Math.min(1, l) * v * 0.4;
            wy = wy * 0.7 + (dy / l) * Math.min(1, l) * v * 0.4;
          }
        } else if (!you || (this.o.auto !== false && p !== h) || (this.fl && this.fl.to === p)) {
          const dx = p.tx + (due ? inp.mx * LEAN : 0) - p.x,
            dy = p.ty + (due ? inp.my * LEAN : 0) - p.y,
            l = D(dx, dy);
          if (l > 0.12 && !(p === h && this.phase !== 'live')) {
            const s = Math.min(v, l * 5);
            wx = (dx / l) * s;
            wy = (dy / l) * s;
          }
        }
        const k = 1 - Math.exp(-dt * (p.j ? 1.2 : 9));
        p.vx += (wx - p.vx) * k;
        p.vy += (wy - p.vy) * k;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const free = this.phase === 'dead' && p === this.inb.who;
        if (!free) {
          p.x = cl(p.x, 0.15, L - 0.15);
          p.y = cl(p.y, 0.2, WD - 0.2);
        } else {
          p.x = cl(p.x, -0.6, L + 0.6);
          p.y = cl(p.y, -0.2, WD + 0.3);
        }
        p.sp = D(p.vx, p.vy);
        if (p.turbo && p.sp > 3) p.stam = Math.max(0, p.stam - dt * (you ? 9 : 5));
        else p.stam = Math.min(100, p.stam + dt * 5);
        if (p.pt > 0 && CEL.test(p.pose) && Math.abs(p.vx) > 0.8) p.face = p.vx > 0 ? 1 : -1;
        if (p.pt <= 0 && !p.act) {
          p.pose =
            p.sp > 1.1
              ? 'run'
              : p === h
                ? 'dribble'
                : p.t !== this.off && this.phase === 'live'
                  ? 'guard'
                  : this.phase === 'dead' && p.stam < 32
                    ? 'tired'
                    : 'idle';
          if (p.sp > 1.1 && !(p.t !== this.off && p.sp < 2.6)) {
            if (Math.abs(p.vx) > 0.5) p.face = p.vx > 0 ? 1 : -1;
          } else {
            const tx = p.t !== this.off ? b.x : p === h ? HX[p.t] : b.x;
            if (Math.abs(tx - p.x) > 0.3) p.face = tx > p.x ? 1 : -1;
          }
          if (p.pose === 'run' && p.t !== this.off && p.sp < 3 && this.phase === 'live' && b.st === 'held') p.pose = 'guard';
        }
      }
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 10; j++) {
          const a = this.p[i],
            c = this.p[j],
            dx = c.x - a.x,
            dy = c.y - a.y,
            d = D(dx, dy) || 0.01,
            R = a.t === c.t ? 0.55 : 0.72;
          if (d < R && a.z < 0.5 && c.z < 0.5 && !(a.stun > 0.6) && !(c.stun > 0.6)) {
            const s = ((R - d) / d) * 0.5,
              wa = a === h ? 1.25 : 0.9,
              wc = c === h ? 1.25 : 0.9;
            if (!(a.act && /dunk|layup/.test(a.act.k))) {
              a.x -= dx * s * wa;
              a.y -= dy * s * wa;
            }
            if (!(c.act && /dunk|layup/.test(c.act.k))) {
              c.x += dx * s * wc;
              c.y += dy * s * wc;
            }
          }
        }
    }
    acting(p, a, inp, dt) {
      const b = this.b,
        you = this.mine(p);
      if (a.k === 'shot') {
        if (!p.j && a.t > 0.13) this.jump(p, 0.52, 0.74);
        p.pose = a.t < 0.15 ? 'gather' : a.fade ? 'fade' : 'shoot';
        p.pt = 0.05;
        if (b.own !== p) {
          p.act = null;
          return;
        }
        if ((a.fade && a.t > 0.12) || (a.back && a.t < 0.17)) {
          const v = a.back ? 5.6 : 1.5,
            dx = p.x - HX[p.t],
            dy = p.y - WD / 2,
            l = D(dx, dy) || 1;
          p.x = cl(p.x + (dx / l) * v * dt, 0.3, L - 0.3);
          p.y = cl(p.y + (dy / l) * v * dt, 0.3, WD - 0.3);
        }
        if (you) {
          if (!inp.hold && a.rel === null) {
            a.rel = a.t;
            if (a.t < 0.2) a.tap = true;
          }
          if (a.tap && a.t >= 0.47) return this.release(p, 'GOOD');
          if ((a.rel !== null && !a.tap) || a.t > 0.74) {
            const e = Math.abs(a.t - TOP),
              w = this.win(p) + 0.004,
              v = e <= w ? 'PERFECT' : e < w + 0.055 ? 'GOOD' : a.t < TOP ? 'EARLY' : 'LATE';
            this.ev('time', { v, ok: v === 'PERFECT' });
            return this.release(p, v);
          }
        } else if (a.t > 0.47) return this.release(p, '');
      } else if (a.k === 'after') {
        if (a.t > 0.3 && !p.j) p.act = null;
      } else if (a.k === 'hang') {
        p.z = Math.max(0.95 - Math.max(0, a.t - 0.35) * 4, 0);
        p.pose = 'hang';
        p.pt = 0.05;
        if (a.t > 0.6) {
          p.act = null;
          p.z = 0;
          this.say(p, a.cel ? ['flex', 'chest', 'point'][Math.floor(this.r() * 3)] : 'idle', a.cel ? 1.1 : 0.1);
        } else p.z = Math.max(p.z, 0.01);
      } else {
        // on the way to the rim
        const u = cl(a.t / a.dur, 0, 1),
          dk = a.k === 'dunk';
        p.x = a.x0 + (a.x1 - a.x0) * u;
        p.y = a.y0 + (a.y1 - a.y0) * u;
        p.vx = (a.x1 - a.x0) / a.dur;
        p.vy = (a.y1 - a.y0) / a.dur;
        const top = dk ? 1.02 : 0.72;
        p.z = u < 0.18 ? 0 : top * Math.sin(((u - 0.18) / 0.82) * Math.PI * (dk ? 0.62 : 0.72));
        p.pose = u < 0.18 ? 'gather' : dk ? HL.dunkPose(a.style, u) : 'layup';
        p.tw = dk && a.style === 4 && u > 0.2 && u < 0.85 ? Math.cos(((u - 0.2) / 0.65) * 6.283) : 1;
        p.pt = 0.05;
        p.j = null;
        if (b.own !== p) {
          p.act = null;
          return;
        }
        if (u >= 1 || (!dk && u > 0.82)) {
          const [c, who] = this.contest(p),
            s = this.st(p);
          this.lastShot = { p, t: p.t, three: false, d: this.hd(p), c };
          for (const q of this.team(1 - p.t))
            if (this.blocked(p, q, dk ? 0.55 : 0.8)) {
              p.act = null;
              p.j = { t: 0.4, h: p.z || 0.3, dur: 0.6 };
              this.say(p, 'reb', 0.3);
              return;
            }
          void who;
          s.fga++;
          const v = dk
              ? cl(0.97 - c * 0.22, 0.6, 0.98)
              : cl(0.6 + this.sk(p, 'ins') * 0.28 - c * 0.33 + (p.hot > 0 ? 0.1 : 0) + (you ? 0.05 : 0), 0.1, 0.96),
            good = this.r() < v;
          if (dk) {
            b.x = HX[p.t];
            b.y = WD / 2;
            b.z = RIM + 0.1;
            if (good) {
              const hard = a.oop || c > 0.35 || a.style === 2;
              p.act = { k: 'hang', t: 0, cel: this.r() < 0.75 };
              const shat = !this.shat && p.d.a.dnk >= 88 && (a.big || c > 0.3) && this.r() < 0.05;
              if (shat) this.shat = true;
              p.tw = 1;
              this.ev('dunk', { p, hard, oop: a.oop, c, big: a.big, style: a.style, shat });
              this.score(p, 2, a.oop ? 'oop' : 'dunk');
              p.act = { k: 'hang', t: 0, cel: this.r() < 0.75 };
            } else {
              this.ev('rim', { hard: true });
              p.act = null;
              p.j = { t: 0.35, h: 0.9, dur: 0.7 };
              this.loose((p.t ? 1 : -1) * this.rnd(2, 5), this.rnd(-3, 3), this.rnd(3, 5), p);
            }
            return;
          }
          b.x = p.x;
          b.y = p.y;
          b.z = 2.75;
          p.act = null;
          p.j = { t: 0.38, h: 0.75, dur: 0.7 };
          this.say(p, 'follow', 0.3);
          this.ev('shot', { p, lay: true, d: 1 });
          this.fly(this.hd(p), good, 2, true);
          this.fl.T = 0.34;
          this.fl.vz = (this.fl.z1 - b.z + (G / 2) * 0.34 ** 2) / 0.34;
          this.arm();
        }
      }
    }
    // ---- the ball
    ball(dt) {
      const b = this.b,
        f = this.fl,
        h = b.own;
      b.spin += dt * (b.st === 'shot' ? 9 : b.st === 'held' ? 3 : 6);
      if (b.st === 'held' && h) {
        const a = h.act;
        if (a && a.k === 'shot') {
          b.x = h.x + h.face * 0.12;
          b.y = h.y;
          b.z = 1.2 + cl(a.t / 0.32, 0, 1) * (1.2 + (h.d.cm - 199) * 0.011) + h.z * 0.95;
        } else if (a) {
          const q = a.k === 'dunk' && a.t / a.dur > 0.18 && HAND[HL.dunkPose(a.style, a.t / a.dur)];
          if (q) {
            b.x = h.x + ((h.face * (q[0] - 21)) / 22) * (h.tw ?? 1);
            b.y = h.y + 0.01;
            b.z = h.z + (42 - q[1]) / 19 + (h.d.cm - 199) * 0.01;
          } else {
            b.x = h.x + h.face * 0.3;
            b.y = h.y;
            b.z = 1.3 + cl((a.t / a.dur) * 1.5, 0, 1) * 1.25 + h.z;
          }
        } else {
          this.bn = (this.bn || 0) + dt * (h.sp > 3 ? 2.5 : 2.1);
          const u = this.bn % 1;
          if (u < (this.bu || 0)) this.ev('bounce');
          this.bu = u;
          b.x = h.x + h.face * 0.42 + h.vx * 0.03;
          b.y = h.y + 0.22;
          b.z = 0.15 + Math.abs(Math.sin((u + 0.5) * Math.PI)) * 0.82;
        }
        return;
      }
      if (b.st === 'pass') {
        f.t += dt;
        const u = f.t / f.T;
        [b.x, b.y, b.z] = this.at(f, Math.min(f.t, f.T));
        if (!f.inb && u > 0.12 && u < 0.93)
          for (const q of this.team(1 - f.from.t))
            if (!f.tried.has(q) && !(q.stun > 0) && b.z < 2.5 + q.z && D(q.x - b.x, q.y - b.y) < 0.62) {
              f.tried.add(q);
              if (this.r() < 0.035 + this.sk(q, 'def') * 0.12) {
                this.st(q).stl++;
                this.st(f.from).to++;
                this.ev('steal', { p: q, on: f.from, cut: true });
                this.heatUp(q.t, 14);
                return this.give(q, 'steal');
              }
            }
        if (u >= 1) {
          const q = f.to,
            d = D(q.x - b.x, q.y - b.y);
          if (f.oop && d < 1.3 && !(q.stun > 0)) {
            b.st = 'held';
            b.own = q;
            this.fl = null;
            q.cut = 0;
            q.act = null;
            this.ctlTo(q);
            return this.finish(q, 'dunk', true);
          }
          if (d < 1.35) {
            this.give(q, 'pass');
            this.ev('catch', { p: q });
            return;
          }
          this.loose(((f.x1 - f.x0) / f.T) * 0.4, ((f.y1 - f.y0) / f.T) * 0.4, 1, f.from);
        }
        return;
      }
      if (b.st === 'shot') {
        f.t += dt;
        [b.x, b.y, b.z] = this.at(f, Math.min(f.t, f.T));
        if (f.t >= f.T) this.arrive(f);
        return;
      }
      if (b.st === 'rim') {
        const q = b.roll;
        q.t += dt;
        const u = Math.min(1, q.t / q.T),
          a = q.a + q.w * 6.283 * (u * 1.35 - u * u * 0.35),
          R = 0.25 * (1 - (f.good ? u * u * 0.5 : -u * u * 0.12));
        b.x = HX[f.p.t] + Math.cos(a) * R;
        b.y = WD / 2 + Math.sin(a) * R;
        b.z = RIM + 0.11 + Math.abs(Math.sin(u * 8)) * 0.07 * (1 - u);
        const n = Math.floor(u * 4);
        if (n > q.n) {
          q.n = n;
          this.ev('tick');
        }
        if (u >= 1) this.arrive(f);
        return;
      }
      if (b.st === 'loose') {
        this.lt += dt;
        b.vz -= G * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        if (b.z < 0.12) {
          b.z = 0.12;
          if (b.vz < -1) this.ev('bounce');
          b.vz *= -0.62;
          b.vx *= 0.82;
          b.vy *= 0.82;
        }
        const bx = HX[0] + 1.0,
          side = b.x > L / 2;
        if (b.z > 2.7 && b.z < 4 && Math.abs(b.y - WD / 2) < 0.95) {
          if (side && b.x > bx - 0.55 && b.vx > 0) {
            b.vx *= -0.6;
            this.ev('board');
          } else if (!side && b.x < L - bx + 0.55 && b.vx < 0) {
            b.vx *= -0.6;
            this.ev('board');
          }
        }
        if (b.x < -0.2 || b.x > L + 0.2 || b.y < -0.2 || b.y > WD + 0.2) {
          const t = b.last ? 1 - b.last.t : 1 - this.off;
          this.ev('out', { t });
          return this.dead(t, cl(b.x, 0, L), cl(b.y, 0, WD), 1.2);
        }
        if (this.lt > 0.14) {
          const C = this.p.filter(
            (p) => !(p.stun > 0) && D(p.x - b.x, p.y - b.y) < 0.85 && b.z < 2.55 + (p.d.cm - 200) * 0.0125 + p.z * 1.05
          );
          if (C.length) {
            const w = C.map(
                (p) =>
                  (0.35 +
                    this.sk(p, 'reb') +
                    (p.d.cm - 200) * 0.008 +
                    p.z * 0.9 +
                    (p.t !== this.lastShot?.t ? 0.35 : 0) +
                    (this.mine(p) ? 0.35 : 0)) *
                  (1.4 - D(p.x - b.x, p.y - b.y)) *
                  (0.5 + this.r())
              ),
              p = C[w.indexOf(Math.max(...w))],
              reb = b.last && this.lastShot && this.lt < 6;
            if (reb) {
              this.st(p).reb++;
              this.ev('reb', { p, off: p.t === this.lastShot.t });
            }
            this.lastPass = null;
            this.give(p, p.t === this.off ? 'reb' : 'dreb');
          }
        }
      }
    }
    ctlTo(q) {
      if (this.human && this.lock === undefined && q.t === 0) this.ctl = q.i;
    }
    hint() {
      const b = this.b,
        me = this.me();
      if (this.phase === 'tip') return 'jump';
      if (this.phase !== 'live' || !me) return '';
      if (b.own === me) return this.hd(me) < 3.2 ? 'finish' : 'shoot';
      if (this.fl && this.fl.to === me) return 'shoot';
      if (b.st === 'loose') return 'rebound';
      if (this.off === 0) return this.lock !== undefined ? 'call' : '';
      return 'block';
    }
    hint2() {
      const b = this.b,
        me = this.me();
      if (this.phase !== 'live' || !me) return '';
      if (b.own === me) return 'pass';
      if (this.off === 1) return b.own && D(b.own.x - me.x, b.own.y - me.y) < 1.9 ? 'steal' : this.lock === undefined ? 'switch' : '';
      return '';
    }
    rating(s) {
      return cl(5 + s.pts * 0.2 + s.reb * 0.22 + s.ast * 0.3 + s.stl * 0.5 + s.blk * 0.5 - s.to * 0.3 - (s.fga - s.fgm) * 0.16, 3, 10);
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
      const w = this.pts[0] > this.pts[1] ? 0 : 1,
        l = this.report(w).sort((a, b) => b.rt - a.rt || b.pts - a.pts);
      return { ...l[0], t: w };
    }
  };
  HL.simMatch = (A, B, o = {}) => {
    const m = new HL.Match({ ...o, teams: [A, B], sim: true });
    let i = 0;
    m.log = {};
    while (!m.over && i++ < 400000) {
      m.step(1 / 30, {});
      for (const e of m.events) m.log[e.e] = (m.log[e.e] || 0) + 1;
      m.events.length = 0;
    }
    return m;
  };
  // fast score for games nobody watches. base = points a team usually makes in a game of this length
  HL.quick = (a, b, r, mins = 2) => {
    const base = (HL.BASE || 15) * mins,
      sd = Math.sqrt(base) * 0.95,
      g = () => (r() + r() + r() + r() - 2) * 1.73;
    let x, y;
    do {
      const d = (a - b) * base * 0.011;
      x = Math.round(base + d / 2 + g() * sd);
      y = Math.round(base - d / 2 + g() * sd);
    } while (x === y || x < 4 || y < 4);
    return [x, y];
  };
  HL.BASE = 15.2;
})();
