// Match engine: rules, movement and AI. No drawing here, so it also runs without a screen (see tests/).
// Field in metres: x 0..100 between try lines (in-goal 8 m each end), y 0..46. Team 0 always attacks to the right.
window.FL = window.FL || {};
(() => {
  const LEN = 100,
    WID = 46,
    K = WID / 40,
    GOAL = 8,
    MID = WID / 2,
    G = 20;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, t) => a + (b - a) * t;
  // spd, mate: running speed of the other team and of your own men. skill: how often they step, fend and go for a tackle.
  // line: how fast their defence comes up. two: seconds before a second man joins the tackle. read: how well their ball carrier looks for space.
  const DIFF = {
    Easy: {
      wind: 0.6,
      spd: 1.01,
      skill: 0.95,
      mate: 1.03,
      line: 0.78,
      slide: 4.5,
      up: 6.5,
      two: 0.4,
      three: 0.4,
      read: 0.7,
      tac: -0.02,
      own: 0.35,
      barge: 0.3
    },
    Normal: {
      wind: 1,
      spd: 1.07,
      skill: 1.65,
      mate: 0.99,
      line: 0.92,
      slide: 3.6,
      up: 6,
      two: 0.15,
      three: 0.2,
      read: 1.5,
      tac: 0.1,
      own: 0.58,
      barge: 0.9
    },
    Hard: {
      wind: 1.25,
      spd: 1.085,
      skill: 1.85,
      mate: 0.97,
      line: 0.97,
      slide: 3.4,
      up: 5.6,
      two: 0.1,
      three: 0.18,
      read: 1.7,
      tac: 0.14,
      own: 0.72,
      barge: 1
    }
  };
  // how the team without a level set defends: the person's own men. The higher the level, the more room the computer finds
  const OWNS = {
    Easy: { two: 0.3, three: 0.3, line: 0.95, slide: 3, up: 5.6 },
    Normal: { two: 0.45, three: 0.4, line: 0.9, slide: 3.8, up: 6.2 },
    Hard: { two: 0.48, three: 0.42, line: 0.89, slide: 4, up: 6.3 }
  };
  const GOALLINE = { hit: 0.04, trick: 0, line: 0.06, read: 0.5, pack: 0.1, slide: 1.2, barge: 0.42, start: 0.38 }; // on their own line men tackle harder, are fooled less and come up faster
  // how soon a defence reads a pass (share of its flight): the same rule for both teams
  const REACT = { Easy: 0.62, Normal: 0.5, Hard: 0.4 };
  // flight of a pass: base seconds, then metres a second (long: the long ball)
  const PASS = { base: 0.12, speed: 28, long: 31 };
  // a pass is knocked on once in a hundred and thrown forward once in two hundred, over a whole match.
  // Hands, passing, pressure, long balls and rain move it up and down in proportion.
  const FWD = 0.005,
    KNO = 0.01,
    FWD_K = 1.14,
    KNO_K = 1.12; // set from simulated matches, so that the averages come out right
  // how much of a tackle is left when the runner fends or steps: 1 would be a move that does nothing. gap: what ten points between
  // the runner (strength or agility) and the tackler (mostly tackling) are worth. fast: running flat out makes it harder to change
  // direction. own, other: evens out what the level already gives the computer (tac in DIFF), for your runners and for theirs. timed: a tackle the person playing times himself, from the front.
  const EVADE = { fend: 0.84, step: 0.78, gap: 0.09, fast: 0.02, timed: 0.06, min: 0.6, max: 0.96, slow: 0.24, down: 1.25, own: -0.12, other: { Easy: 0.08, Normal: -0.02, Hard: -0.05 } };
  // big men: under this speed rating every point costs less, so a prop is clearly slower but not out of the game in open space
  const BIG = { from: 74, keep: 0.72 };
  // contact: what ten kilos between the two men are worth in a tackle, and what ten points of agility are worth against a step
  const MASS = { tackle: 0.02, feet: 0.015 };
  // breath: seconds a man of 97 kg runs flat out before he slows (free), how much each 10 kg takes away from that (kg), how fast the
  // speed goes after it (fade, a share per second, more for the heavy) and the most he can lose (most). burn: stamina that costs.
  // rest: how fast he gets it back. A prop goes hard for a moment and then dies in open space; a light man keeps going.
  // the last man (the fullback after a line break): deep he holds in open play, metres; what he finds in the chase;
  // what a tackle of his gains one on one and the least chance it has
  // cut-off for the rest of the defence. near: closer than this a man goes straight at the runner. wide: how far from the middle of
  // the field counts as an edge. reach, deep: how near, across and in front, a man of the line has to be to leave his mark for the runner
  const CUT = { near: 7, speed: 0.99, wide: 9, reach: 16, deep: 14 };
  // the give-back on the edge: the winger returns the ball to the man who gave it to him. wide: how far from the middle counts as
  // the edge. in: the inside defender holds this far inside the first passer, near: only a man this close can guard him.
  // read: how much sooner the defence reads a ball going back where it came from. burst: seconds of extra speed for the man who takes
  // it back. shut: how much sooner the next defenders close on that man. ai: how often the computer plays it, a second, and most: how many times in one tackle count
  const BACK = {
    wide: 13,
    in: 0.6,
    up: 2.2,
    near: 15,
    read: 0.35,
    burst: 0,
    shut: 0.35,
    ai: { Easy: 2, Normal: 8, Hard: 11 },
    most: { Easy: 1, Normal: 2, Hard: 2 },
    close: 3.8
  };
  // the kick on the last tackle: the kicker stands back meters behind the ball. more: extra range, wide: how far the aim swings
  // from side to side in metres, win: how near the middle counts, long, ok: seconds the man has, and how often the computer hits it right
  const PUNT = { back: 8, more: 1.12, wide: 7, sp: 3.1, ok: 0.74, up: 1.38, hang: 0.32 };
  // two men under the same high ball. win: how much of the window to press CATCH is left. The rest is how often the kicking side
  // gets the ball back: ai (nobody presses), hit and miss (your man presses, chasing), held and lost (your man presses, receiving)
  const FIGHT = { near: 2.6, win: 0.62, ai: 0.17, hit: 0.42, miss: 0.04, held: 0.06, lost: 0.5, spill: 0.05, ko: 1.25, koDrop: 0.03 };
  // how the computer runs with the ball. look: how often he reads the space ahead properly, step: moves before the contact, a second
  const RUN = { Easy: { look: 0.15, step: 0.3 }, Normal: { look: 0.85, step: 2.2 }, Hard: { look: 1, step: 3 } };
  // how hard the computer's side is to beat, in rating points for skill only (never speed or size): base for two equal sides, then
  // gap for every point your side is rated above it (over) or below it (under). min, max: the limits
  const TOUGH = { Easy: { base: 2, over: 1, under: 0.8, max: 9 }, Normal: { base: 4, over: 2.1, under: 1.2, max: 18 }, Hard: { base: 7, over: 2.1, under: 1.2, max: 20 } };
  const SOLO_TOUGH = 6; // Player Career: eight of the nine men play by themselves, so the other side gets this much less
  const SKILL = { tac: 1, def: 1, awa: 1, han: 1, pas: 1, agi: 1 };
  const LAST = { hold: 25, speed: 1.08, tackle: 0.12, floor: 0.72 };
  const GAS = { free: 2.9, kg: 0.95, fade: 0.032, most: 0.17, burn: 3, rest: 1.6 };
  // one on one nothing is certain: the surest tackle still fails now and then, the worst one sometimes works.
  // after: a man who missed runs at this share of the runner's speed until that run is over
  const SOLO = { min: 0.14, max: 0.93, after: 0.88 };
  const LANE = [3, 9.8, 16.6, 23.4, 30.2, 37].map((y) => y * K);
  // slot order: 0 FB 1 W 2 C 3 FE 4 HB 5 W 6 PR 7 HK 8 LK. Lanes run from the right touchline to the left one, as the team
  // faces: 2 and 3 on the right with the halfback inside them, the middle men in the middle, the five-eighth and 5 on the left.
  const LANE_ORDER = [1, 2, 4, 6, 8, 3, 5],
    LINE = [1, 2, 4, 8, 7, 6, 3, 5]; // in defence the hooker stands in the middle too

  class Match {
    constructor({
      squads,
      halfLen = 120,
      seed = 1,
      difficulty = 'Normal',
      human = true,
      passHelp = true,
      bench = [[], []],
      lock,
      big = false,
      from,
      autoRun = true,
      wet = false,
      roles = []
    }) {
      this.r = FL.rng(seed);
      this.diff = DIFF[difficulty];
      this.level = difficulty;
      this.human = human;
      this.passHelp = passHelp;
      this.bench = bench.map((b) => b.slice());
      this.lock = lock;
      this.roles = [0, 1].map((t) => roles[t] || {}); // { cap, kick }: the men picked for the two jobs, on the field or on the bench
      this.autoRun = autoRun;
      this.wet = wet ? 1 : 0;
      this.big = big;
      this.halfLen = halfLen;
      this.clock = halfLen;
      this.half = 1;
      this.golden = false;
      this.score = [0, 0];
      this.tk = 1;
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
      this.last = null;
      this.stat = [0, 1].map(() => ({ tries: 0, conv: 0, metres: 0, tackles: 0, breaks: 0, errors: 0, fg: 0, time: 0 }));
      {
        const T = TOUGH[difficulty],
          avg = (l) => l.reduce((a, d) => a + d.ovr, 0) / l.length,
          gap = avg(squads[0]) - avg(squads[1]);
        this.tough = human ? cl(T.base + gap * (gap > 0 ? T.over : T.under), -5, T.max) - (lock === undefined ? 0 : SOLO_TOUGH) : 0;
      }
      this.p = [];
      squads.forEach((nine, t) =>
        nine.forEach((d, i) =>
          this.p.push({
            id: t * 9 + i,
            t,
            i,
            d,
            x: 50,
            y: 20,
            vx: 0,
            vy: 0,
            tx: 50,
            ty: 20,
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
            lane: 0,
            dist: 0,
            ai: 0,
            off: 0,
            s: { m: 0, tk: 0, lb: 0, tr: 0, er: 0, as: 0 }
          })
        )
      );
      this.ball = { x: 50, y: 20, z: 0, vx: 0, vy: 0, vz: 0, c: null, mode: 'dead' };
      if (from) {
        this.half = 2;
        this.score = from.slice();
        this.first = 0;
      } // coming off the bench: second half only
      this.kickoff(this.r() < 0.5 ? 0 : 1, true);
    }
    // ---- helpers
    dir(t) {
      return t ? -1 : 1;
    }
    fx(t, x) {
      return t ? LEN - x : x;
    } // metres gained toward the try line team t attacks
    wx(t, f) {
      return t ? LEN - f : f;
    }
    team(t) {
      return this.p.slice(t * 9, t * 9 + 9).filter((p) => !p.bin);
    } // men in the sin bin are not part of the play
    ev(e, o = {}) {
      this.events.push({ e, ...o });
    }
    att(p, k) {
      const tight = this.big || this.golden || (this.half === 2 && this.clock < 30 && Math.abs(this.score[0] - this.score[1]) <= 6),
        tr = p.d.trait;
      return (p.d.a[k] + this.body(p)[k] + (p.t === 1 && SKILL[k] ? this.tough : 0)) * (1 + p.form * 0.006) + (this.fire[p.t] > 0 ? 5 : 0) + (tight ? (tr === 'clutch' ? 4 : tr === 'nervy' ? -3 : 0) : 0);
    }
    // position and size, in rating points (FL.physique); worked out again when a substitute takes the place
    body(p) {
      if (p.bodyOf !== p.d) {
        p.bodyOf = p.d;
        p.body = FL.physique(p.d);
      }
      return p.body;
    }
    side(t, y) {
      return t ? y : WID - y;
    } // y counted from the right touchline of team t, or back again
    // who takes the shots at goal: the man picked for it, or the best boot while he cannot
    kicker(t, not = []) {
      const l = this.team(t).filter((p) => !not.includes(p)),
        k = this.roles[t].kick;
      return l.find((p) => p.d === k) || l.sort((a, b) => b.d.a.kic - a.d.a.kic)[0];
    }
    captain(t) {
      const l = this.p.filter((p) => p.t === t && !p.bin),
        c = this.roles[t].cap;
      return l.find((p) => p.d === c) || l.sort((a, b) => b.d.ovr - a.d.ovr)[0];
    }
    near(t, x, y, f = () => true) {
      let b = null,
        bd = 1e9;
      for (const p of this.team(t))
        if (f(p)) {
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < bd) {
            bd = d;
            b = p;
          }
        }
      return b;
    }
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
      const s = this.att(p, 'spd');
      let v = 5.6 + ((s < BIG.from ? BIG.from - (BIG.from - s) * BIG.keep : s) - 55) * 0.085;
      v *= (0.84 + (0.16 * p.stam) / 100) * (1 - this.puff(p));
      if (this.ball.c === p) v *= 1.02;
      if (p.slowT > 0) v *= 0.55;
      if (p.run > 0) v *= 1.06;
      if (this.fire[p.t] > 0) v *= 1.06;
      v *= 1.2;
      if (this.ball.c === p) v *= 1.06;
      if (this.human) v *= p.t ? this.diff.spd : p.id === this.ctl ? 1.02 : this.diff.mate;
      if (this.beaten(p)) v = Math.min(v, this.speed(this.ball.c) * SOLO.after);
      return v;
    }
    // he went for this runner and missed: for the rest of that run he only trails behind, somebody else has to make the tackle
    beaten(p) {
      const c = this.ball.c;
      return !!c && !!p.lost && p.lost.c === c && p.lost.got === c.got;
    }
    lose(d, c) {
      d.lost = { c, got: c.got };
    }
    heavy(p) {
      return (this.body(p).kg - 97) / 10;
    }
    // the share of his speed that a long run has cost him so far
    puff(p) {
      const h = this.heavy(p),
        free = Math.max(0.9, GAS.free - h * GAS.kg + (this.att(p, 'sta') - 82) * 0.03);
      return cl(((p.dash || 0) - free) * GAS.fade * cl(1 + h * 0.3, 0.4, 1.9), 0, GAS.most);
    }
    take(id) {
      this.ctl = this.lock ?? id;
    } // Player Career locks control to one man
    mine(p) {
      return this.human && p.t === 0 && (this.lock === undefined || this.lock === p.id);
    }
    give(p) {
      const b = this.ball,
        prev = this.poss;
      b.c = p;
      b.mode = 'held';
      b.z = 0;
      this.poss = p.t;
      p.ai = 0;
      p.got = this.t;
      p.gx = p.x;
      p.beat = 0;
      p.tricks = 0;
      p.lbk = 0;
      this.aim = null;
      this.aimUsed = 0;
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
    // ---- restarts
    kickoff(t, first) {
      const o = 1 - t,
        d = this.dir(t);
      this.tk = 1;
      this.poss = t;
      this.ball.c = null;
      this.ball.mode = 'dead';
      const kk = this.team(t)
        .slice()
        .sort((a, b) => b.d.a.kic - a.d.a.kic)[0];
      this.ko = kk.id;
      this.team(t).forEach((p) => {
        const i = p.i;
        p.x = this.wx(t, i === 0 ? 34 : 45 - (i % 2));
        p.y = i === 0 ? MID : this.side(t, (3 + LINE.indexOf(i) * 4.85) * K);
      });
      const spots = [
        [10, 20],
        [14, 5],
        [22, 11],
        [16, 25],
        [20, 17],
        [14, 35],
        [28, 14],
        [30, 21],
        [28, 29]
      ];
      this.team(o).forEach((p) => {
        const i = p.i;
        p.x = this.wx(o, spots[i][0]);
        p.y = this.side(o, spots[i][1] * K);
      });
      this.p.forEach((p) => {
        if (p.bin) return;
        p.st = 'up';
        p.vx = p.vy = 0;
        p.tx = p.x;
        p.ty = p.y;
        p.tm = 0;
        p.wind = 0;
        p.face = this.dir(p.t);
      });
      kk.x = kk.tx = this.wx(t, 40.5);
      kk.y = kk.ty = MID + 1.6; // the kicker walks back from the tee, then runs in
      Object.assign(this.ball, { x: 50, y: MID, z: 0 });
      this.pick();
      this.wait('kickoff', first ? 2.6 : 2, () => {
        kk.anim = 'kick';
        kk.animT = 0.42;
        kk.wind = 0;
        this.ev('kick', { big: 1 });
        const D = 32 + this.r() * 9,
          T = 2.2;
        Object.assign(this.ball, {
          mode: 'air',
          vx: (d * D) / T,
          vy: ((this.r() - 0.5) * 24) / T,
          vz: (G * T) / 2,
          z: 0.1,
          kt: t,
          kx: 50,
          by: null,
          bounced: 0,
          kind: '',
          punt: 0,
          fought: 0,
          ko: 1,
          up: this.tall(D, T)
        });
        this.team(t).forEach((p) => (p.off = 0));
        this.phase = 'live';
        this.landing();
        if (t === 1) this.underIt(kk);
      });
    }
    landing() {
      const b = this.ball,
        T = (b.vz + Math.sqrt(b.vz * b.vz + 2 * G * b.z)) / G;
      b.lx = cl(b.x + b.vx * T, -GOAL + 1, LEN + GOAL - 1);
      b.ly = cl(b.y + b.vy * T, -2, WID + 2);
      if (b.kt === 1) {
        const q = this.near(0, b.lx, b.ly, (p) => p.st === 'up');
        if (q) this.take(q.id);
      }
    }
    setup(t, x, y, p) {
      // play-the-ball at x,y for team t
      if (this.checkTime()) return;
      x = this.wx(t, cl(this.fx(t, x), 1.5, 98.8));
      y = cl(y, 2, WID - 2);
      p = p || this.near(t, x, y);
      this.poss = t;
      this.ball.c = null;
      this.ball.mode = 'ptb';
      Object.assign(this.ball, { x, y, z: 0 });
      this.pt = p;
      p.st = 'ptb';
      p.x = x;
      p.y = y;
      p.vx = p.vy = 0;
      p.tm = 9;
      const mates = this.team(t).filter((q) => q !== p),
        hk = mates.find((q) => q.i === 7);
      this.dh =
        hk && Math.hypot(hk.x - x, hk.y - y) < 16
          ? hk
          : mates
              .slice()
              .sort(
                (a, b) =>
                  Math.hypot(a.x - x, a.y - y) +
                  (a.i === 1 || a.i === 5 ? 6 : 0) -
                  Math.hypot(b.x - x, b.y - y) -
                  (b.i === 1 || b.i === 5 ? 6 : 0)
              )[0];
      const kk = this.kicker(t);
      if (kk === this.dh && kk !== p && this.inRange(t))
        this.dh = mates.filter((q) => q !== kk).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; // the kicker stands back for the shot
      this.passes = 0;
      this.backs = 0;
      this.setLanes(t, [p, this.dh]);
      this.setLanes(1 - t, []);
      if (t === 1) this.pick();
      this.fgSet = this.fgAim = this.pAim = null;
      this.fgo = this.goalOffer(t);
      this.pto = this.tk === 6 ? this.puntOffer(t) : null;
      if (this.fgo && !(this.human && t === 0 && this.lock === undefined) && this.wantGoal(t)) this.fgSet = this.fgo;
      if (!this.fgSet && this.pto && !(this.human && t === 0 && this.lock === undefined) && (this.fx(t, x) < 86 || this.r() < 0.45)) this.fgSet = this.pto;
      this.wait('ptb', this.fgSet ? 1.7 : (this.fgo || this.pto) && this.human && t === 0 && this.lock === undefined ? 1.45 : 0.95, () => {
        for (const q of this.p) if (q.st === 'ptb') q.st = 'up';
        this.dh.st = 'up';
        this.give(this.dh);
        this.phase = 'live';
        this.liveT = 0;
        if (this.fgSet) this.passBack();
      });
    }
    setLanes(t, skip) {
      const l = (t === this.poss ? LANE_ORDER.concat(7) : LINE).map((i) => this.p[t * 9 + i]).filter((p) => !p.bin && !skip.includes(p));
      const y0 = this.ball.y;
      if (t === this.poss) {
        const free = l.slice(0, 6),
          fb = this.p[t * 9];
        free.forEach((p, k) => {
          let y = this.side(t, LANE[Math.round((k * 5) / Math.max(1, free.length - 1))]);
          if (Math.abs(y - y0) < 3.6) y += y < y0 || y0 > WID - 6 ? -3 : 3;
          p.lane = cl(y, 2, WID - 2);
        });
        if (!skip.includes(fb)) fb.lane = cl(y0 + (y0 > MID ? -6 : 6), 4, WID - 4);
      } else {
        const s = l.slice().sort((a, b) => Math.hypot(a.x - this.ball.x, a.y - y0) - Math.hypot(b.x - this.ball.x, b.y - y0));
        this.marker = s.find((p) => p.i !== 1 && p.i !== 5) || s[0];
        l.filter((p) => p !== this.marker).forEach((p, k, a) => (p.lane = this.side(t, lerp(3.2, WID - 3.2, k / (a.length - 1)))));
      }
    }
    turnover(t, x, y, msg) {
      if (this.phase === 'over') return;
      this.ball.c = null;
      this.ball.mode = 'dead';
      this.poss = t;
      this.ev('msg', { text: msg, t });
      this.ev('whistle');
      this.wait('stop', 1.15, () => {
        this.tk = 1;
        this.setup(t, x, y);
      });
    }
    dropout(def) {
      this.ev('msg', { text: 'LINE DROP-OUT', t: 1 - def });
      this.boost(1 - def, 18);
      this.ball.c = null;
      this.ball.mode = 'dead';
      this.wait('stop', 1.3, () => {
        this.tk = 1;
        this.setup(1 - def, this.wx(1 - def, 62), MID - 10 + this.r() * 20);
      });
    }
    checkTime() {
      if (this.clock > 0) return false;
      this.ball.c = null;
      this.ball.mode = 'dead';
      this.ev('siren');
      if (this.half === 1) {
        this.ev('half');
        this.wait('half', 3.4, () => {
          this.half = 2;
          this.clock = this.halfLen;
          this.p.forEach((p) => (p.stam = Math.min(100, p.stam + 45)));
          this.kickoff(this.first === 0 ? 1 : 0);
        });
        this.first = this.first ?? 0;
        return true;
      }
      if (this.score[0] === this.score[1] && (!this.golden || this.big)) {
        this.golden = true;
        this.half = 3;
        this.clock = 120;
        this.ev('golden');
        this.wait('half', 3.2, () => this.kickoff(this.r() < 0.5 ? 0 : 1));
        return true;
      }
      this.finish();
      return true;
    }
    finish() {
      this.phase = 'over';
      this.over = true;
      this.next = null;
      this.timer = 0;
      this.ball.c = null;
      this.ev('full');
    }
    // ---- actions
    mates(p, side) {
      // pass option above (-1) or below (+1)
      const f = this.fx(p.t, p.x);
      let b = null,
        bs = 1e9;
      for (const q of this.team(p.t)) {
        if (q === p || q.st !== 'up') continue;
        const dy = (q.y - p.y) * side;
        if (dy < 1 || dy > 25) continue;
        if (this.fx(p.t, q.x) > f + 0.8) continue;
        const s = dy + Math.abs(f - this.fx(p.t, q.x)) * 0.35;
        if (s < bs) {
          bs = s;
          b = q;
        }
      }
      return b;
    }
    longMate(p, side) {
      // hold: skip the nearest option, look for someone about 20 m across
      const f = this.fx(p.t, p.x),
        l = this.team(p.t)
          .filter((q) => q !== p && q.st === 'up' && (q.y - p.y) * side >= 1 && (q.y - p.y) * side <= 34 && this.fx(p.t, q.x) <= f + 0.8)
          .sort((a, b) => (a.y - b.y) * side),
        n = this.mates(p, side),
        o = l.filter((q) => q !== n && (!n || (q.y - n.y) * side > 2));
      return o.sort((a, b) => Math.abs(Math.abs(a.y - p.y) - 20) - Math.abs(Math.abs(b.y - p.y) - 20))[0] || n;
    }
    // the support: a triangle with the ball at the front point, everybody else in two lines going back from it, never past the ball
    support(c, A, d, cf) {
      const l = this.team(A)
          .filter((q) => q !== c && q.st === 'up')
          .sort((p, q) => p.y - q.y),
        v = Math.max(0, c.vx * d),
        GAP = [6.8, 13, 19.5, 26, 32, 38],
        DEP = [2.2, 4, 5.9, 7.7, 9.5, 11.2];
      let up = 0;
      const trail = l.find((q) => q.i === 0),
        row = l.filter((q) => q !== trail),
        room = (y) => (y < 6.6 ? 0 : 1 + Math.floor((y - 6.6) / 6.3)),
        ru = room(c.y),
        rd = room(WID - c.y),
        k = row.length;
      up = row.filter((q) => q.y < c.y).length;
      up = cl(up, Math.max(0, k - rd), Math.min(k, ru));
      if (ru > 0 && up < 1) up = 1;
      if (rd > 0 && k - up < 1) up = k - 1;
      row.forEach((q, i) => {
        const s = i < up ? -1 : 1,
          j = Math.min(5, s < 0 ? up - 1 - i : i - up);
        this.join(q, c, d, cf, v, s * GAP[j], DEP[j]);
      });
      if (trail) this.join(trail, c, d, cf, v, (trail.y > c.y ? 1 : -1) * 2.2, 4.6);
    }
    join(q, c, d, cf, v, dy, dep) {
      // aims a little ahead of where he should be now, so he runs with the ball and not after it
      const f = this.fx(q.t, q.x),
        gap = cf - dep - f,
        want = gap < 0 ? v + gap * 4 : v + gap * 2.4,
        top = this.speed(q) * 1.17;
      q.ty = cl(c.y + dy, 1.5, WID - 1.5);
      const vy = cl((q.ty - q.y) * 2.2, -6.5, 6.5),
        vx = cl(want, -6, top),
        l = Math.hypot(vx, vy) || 1;
      q.tx = q.x + d * vx;
      q.ty = q.y + vy;
      q.sf = Math.min(1.17, l / this.speed(q));
      if (l < 0.6) {
        q.tx = q.x;
        q.ty = q.y;
      }
    }
    pass(p, side, long, to) {
      const q = to || (long ? this.longMate(p, side) : this.mates(p, side));
      if (!q) return false;
      const b = this.ball,
        d = Math.hypot(q.x - p.x, q.y - p.y);
      b.c = null;
      b.safe = false;
      b.mode = 'pass';
      b.from = p;
      b.to = q;
      b.sx = p.x;
      b.sy = p.y;
      b.pt = 0;
      b.pd = PASS.base + d / (long ? PASS.long : PASS.speed);
      b.long = long && d > 13;
      b.back = this.passes > 0 && q === p.asb;
      if (b.back && Math.abs(q.y - MID) < Math.abs(p.y - MID)) this.backs = (this.backs || 0) + 1;
      b.tried = {};
      const hot = this.team(1 - p.t).some((e) => e.st === 'up' && Math.hypot(e.x - p.x, e.y - p.y) < 2);
      b.fwd =
        this.r() <
        FWD *
          FWD_K *
          Math.max(0.1, 1 + (82 - this.att(p, 'pas')) / 45 + (hot ? 0.7 : 0) + (b.long ? 0.85 : 0) + this.wet * 0.6) *
          (this.passes ? 1 : 0.5);
      b.line = this.fx(p.t, p.x);
      this.passes++;
      p.anim = 'pass';
      p.animT = 0.28;
      this.ev('pass');
      if (p.t === 0) this.take(q.id);
      return true;
    }
    // open play has two kicks: a grubber along the ground, and a high ball that hangs while everybody runs under it
    // the height on screen is drawn taller than the flight time alone would give (up), so the ball soars without giving everybody time to get under it
    tall(D, T) {
      return ((17 + D * 0.19) * PUNT.up) / ((G * T * T) / 8);
    }
    hang(p, D) {
      return 1.55 + PUNT.hang + D / 36 + (this.att(p, 'kic') - 75) / 110;
    }
    kick(p, power, ay = 0, kind, len, aimed) {
      const b = this.ball,
        d = this.dir(p.t),
        k = this.att(p, 'kic');
      kind = kind || (power < 0.28 ? 'grub' : 'bomb');
      p.anim = 'kick';
      p.animT = 0.4;
      Object.assign(b, { c: null, mode: 'air', x: p.x + d, y: p.y, kt: p.t, kx: p.x, by: p, bounced: 0, ko: 0, kind, at: this.t, punt: 0, fought: 0 });
      const err = (this.r() - 0.5) * (100 - k) * 0.09;
      if (kind === 'grub') {
        const v = 17 + power * 14;
        b.vx = d * v;
        b.vy = ay * 9 + err;
        b.vz = 2;
        b.z = 0.2;
        b.bounced = 1;
        b.up = 1;
      } else {
        const D = len || (12 + power * 29) * (0.72 + k / 320),
          T = this.hang(p, D);
        b.vx = (d * D) / T;
        b.vy = (ay * 15) / T + err;
        b.vz = (G * T) / 2;
        b.z = 0.4;
        b.up = this.tall(D, T);
      }
      const f = this.fx(p.t, p.x);
      this.team(p.t).forEach((q) => (q.off = this.fx(p.t, q.x) > f + 1 ? 1.6 : 0));
      this.ev('kick', { big: power > 0.5 ? 1 : 0 });
      this.landing();
      if (p.t === 0) this.take(p.id);
      if (kind !== 'grub' && !aimed) this.underIt(p);
    }
    // hold KICK: the stick moves a landing target, letting go kicks there. Time slows while aiming, for a limited time per run.
    aimRange(p) {
      return 41 * (0.72 + this.att(p, 'kic') / 320);
    }
    aiming(dt, inp) {
      const p = this.p[this.ctl];
      if (!inp.aim || this.phase !== 'live' || !p || this.ball.c !== p || p.st !== 'up' || this.fgSet) {
        if (!inp.kick) this.aim = null;
        return;
      }
      const R = this.aimRange(p);
      if (!this.aim) this.aim = { dx: Math.min(24, R), dy: 0, t: this.aimUsed || 0 };
      const a = this.aim;
      a.t += dt;
      this.aimUsed = a.t;
      a.dx = cl(a.dx + (inp.mx || 0) * 36 * dt, 6, Math.min(R, LEN + GOAL - 1 - p.x));
      a.dy += (inp.my || 0) * 30 * dt;
      a.dy = cl(p.y + a.dy, 0.8, WID - 0.8) - p.y;
      a.grub = false;
    }
    arc(p, a) {
      const T = this.hang(p, a.dx);
      return { T, h: a.grub ? 0 : (G * T) / 2, up: this.tall(a.dx, T) };
    }
    kickTo(p, a) {
      const b = this.ball,
        k = this.att(p, 'kic'),
        { T, h, up } = this.arc(p, a),
        e = () => (this.r() - 0.5) * (100 - k) * 0.13;
      this.kick(p, 0.8, 0, 'bomb', 0, true);
      b.vx = (a.dx - 1 + e()) / T;
      b.vy = (a.dy + e()) / T;
      b.vz = h;
      b.up = up;
      this.landing();
      this.take(p.id);
      this.underIt(p);
    }
    // ---- catching a high ball. The man nearest to where it comes down runs under it by himself; the player only has to press CATCH in time.
    // win = seconds before it arrives that count as on time: shorter against a good kicker, longer with good hands
    underIt(k) {
      const b = this.ball;
      this.cat = null;
      if (!this.human || b.kind === 'grub' || b.lx === undefined) return;
      const chase = k.t === 0, // your own kick: the nearest man who is onside goes after it
        T = (b.vz + Math.sqrt(b.vz * b.vz + 2 * G * b.z)) / G,
        p = this.near(0, b.lx, b.ly, (q) => q.st === 'up' && (!chase || (q !== k && q.off <= 0)));
      if (!p || (chase && Math.hypot(p.x - b.lx, p.y - b.ly) > this.speed(p) * 1.2 * T + 1)) return;
      if ((this.lock !== undefined && p.id !== this.lock)) return;
      this.cat = {
        p,
        chase,
        fight: false,
        win: 0,
        base: cl(
          (0.42 - (this.att(k, 'kic') - 60) * 0.0042 + (this.att(p, 'han') - 80) * 0.0012) *
            { Easy: 1.3, Normal: 1, Hard: 0.82 }[this.level] *
            (this.wet ? 0.92 : 1) *
            (b.ko ? FIGHT.ko : 1),
          0.18,
          0.6
        ),
        left: 9,
        done: 0,
        ok: false
      };
      this.cat.win = this.cat.base;
      this.take(p.id);
      this.ev('under', { p, chase });
    }
    tryCatch() {
      const q = this.cat;
      if (q.done || q.left > 1.2) return;
      q.done = 1;
      q.ok = q.left <= q.win;
      this.ev('catchtry', { ok: q.ok });
    }
    // ---- field goal from a set position: 1 point, or 2 when the kick is taken from more than 40 m out
    inRange(t) {
      const b = this.ball,
        dist = Math.round(LEN - this.fx(t, b.x) + 9);
      return dist > 51 || dist < 14 || Math.abs(cl(b.y, 4, WID - 4) - MID) > 16 ? 0 : dist;
    }
    goalOffer(t) {
      const b = this.ball,
        k = this.kicker(t, [this.pt, this.dh]),
        y = cl(b.y, 4, WID - 4),
        dist = this.inRange(t);
      if (!k || !dist) return null;
      return { k, dist, pts: dist > 40 ? 2 : 1, x: b.x - this.dir(t) * 9, y: cl(y + (y > MID ? -3 : 3), 3, WID - 3) };
    }
    puntOffer(t) {
      const b = this.ball,
        k = this.kicker(t, [this.pt, this.dh]),
        y = cl(b.y, 5, WID - 5);
      return k ? { punt: 1, k, pts: 0, dist: 0, x: this.wx(t, Math.max(-5, this.fx(t, b.x) - PUNT.back)), y: cl(y + (y > MID ? -4 : 4), 3, WID - 3) } : null;
    }
    wantGoal(t) {
      const g = this.fgo,
        d = this.score[t] - this.score[1 - t],
        late = this.half === 2 && this.clock < 28;
      if (this.golden) return this.tk >= 3 && g.dist < 45;
      if (late && this.tk >= 4 && d <= 0 && d + g.pts >= 0) return true;
      return (
        (this.half === 1 && this.clock < 7 && g.dist < 42) || (late && this.tk >= 5 && d >= 0 && d <= 6 && d + g.pts > 6 && g.dist < 40)
      );
    }
    passBack() {
      const g = this.fgSet,
        p = this.dh,
        q = g.k,
        b = this.ball,
        d = Math.hypot(q.x - p.x, q.y - p.y);
      if (q.st !== 'up') {
        this.fgSet = null;
        return;
      }
      b.c = null;
      b.safe = false;
      b.mode = 'pass';
      b.from = p;
      b.to = q;
      b.sx = p.x;
      b.sy = p.y;
      b.pt = 0;
      b.pd = 0.12 + d / 30;
      b.tried = {};
      b.long = false;
      b.back = false;
      b.safe = true;
      b.fwd = false;
      this.passes++;
      p.anim = 'pass';
      p.animT = 0.28;
      this.ev('pass');
      if (p.t === 0) this.take(this.lock ?? q.id);
    }
    goalAim(dt, inp) {
      const g = this.fgSet,
        p = this.ball.c;
      if (!g || this.phase !== 'live') {
        this.fgAim = null;
        return;
      }
      if (p !== g.k) {
        if (p && p !== this.dh) {
          this.fgSet = this.fgAim = null;
        }
        return;
      }
      if (g.punt) return this.puntAim(dt, inp, p);
      const kic = this.att(p, 'kic'),
        me = this.human && p.t === 0 && (this.lock === undefined || this.lock === p.id);
      if (!this.fgAim)
        this.fgAim = {
          t: this.r() * 2,
          a: 0,
          me,
          win: cl(0.5 - (g.dist - 20) / 95 + (kic - 82) / 190, 0.13, 0.55),
          sp: 2.7 + g.dist * 0.045,
          need: 0.45 + this.r() * 0.4
        };
      const f = this.fgAim;
      f.t += dt;
      f.a = Math.sin(f.t * f.sp);
      f.held = (f.held || 0) + dt;
      if (me ? inp.fg || inp.special || inp.tap : f.held > f.need) {
        const ok = me ? Math.abs(f.a) < f.win : this.r() < cl(0.86 - (g.dist - 20) / 55 + (kic - 82) / 70, 0.08, 0.95);
        this.fgAim = null;
        this.fgSet = null;
        this.fieldGoal(p, { ok, pts: g.pts, a: f.a, win: f.win });
      }
    }
    // the aim swings from side to side over the target; the stick moves the target. A tap in the middle puts the ball right there
    puntAim(dt, inp, p) {
      const kic = this.att(p, 'kic'),
        f = this.fx(p.t, p.x),
        R = this.aimRange(p) * PUNT.more,
        me = this.mine(p);
      if (!this.pAim) {
        const far = me ? cl(95 - f, 14, R) : cl(88 + this.r() * 15 - f, 12, R),
          side = this.r() < 0.5 ? 6 + this.r() * 6 : WID - 6 - this.r() * 6;
        this.pAim = { me, t: this.r() * 2, a: 0, held: 0, dx: far, dy: me ? 0 : side - p.y, win: cl(0.4 + (kic - 82) / 130, 0.22, 0.55), need: 0.35 + this.r() * 0.35 };
      }
      const g = this.pAim;
      g.t += dt;
      g.held += dt;
      g.a = Math.sin(g.t * PUNT.sp);
      if (me) {
        g.dx = cl(g.dx + (inp.mx || 0) * 30 * dt, 10, Math.min(R, LEN + GOAL - 1 - f));
        g.dy = cl(p.y + g.dy + (inp.my || 0) * 34 * dt, 2, WID - 2) - p.y;
      }
      if (me ? inp.kick || inp.tap || inp.special || inp.fg || g.held > 3 : g.held > g.need) {
        const ok = me ? Math.abs(g.a) < g.win : this.r() < PUNT.ok + (kic - 82) / 120,
          miss = ok ? 0 : (me ? Math.sign(g.a) : this.r() < 0.5 ? -1 : 1) * (4 + this.r() * 5);
        this.pAim = this.fgSet = null;
        p.kt0 = this.t;
        this.punt(p, { dx: g.dx * (ok ? 1 : 0.86), dy: g.dy + miss }, ok);
      }
    }
    punt(p, a, ok) {
      const b = this.ball,
        d = this.dir(p.t),
        f = this.fx(p.t, p.x),
        T = this.hang(p, a.dx) * (ok ? 1.06 : 0.9);
      this.kick(p, 0.8, 0, 'bomb', 0, true);
      b.vx = (d * (a.dx - 1)) / T;
      b.vy = a.dy / T;
      b.vz = (G * T) / 2;
      b.up = this.tall(a.dx, T);
      b.punt = 1;
      this.team(p.t).forEach((q) => (q.off = this.fx(p.t, q.x) > f + PUNT.back + 2 ? 1.6 : 0)); // the line ran up from behind the ball: onside
      this.landing();
      this.underIt(p);
    }
    fieldGoalOK(p) {
      return !!p && this.fx(p.t, p.x) > 58 && this.fx(p.t, p.x) < 97 && Math.abs(p.y - MID) < 15;
    }
    fieldGoal(p, set) {
      const f = this.fx(p.t, p.x),
        d = Math.hypot(100 - f, (p.y - MID) * 1.3),
        press = this.team(1 - p.t).some((q) => q.st === 'up' && Math.hypot(q.x - p.x, q.y - p.y) < 3);
      const pts = set ? set.pts : d > 40 ? 2 : 1,
        ok = set ? set.ok : this.r() < cl(1.02 - d / 62 + (this.att(p, 'kic') - 78) / 90 - (press ? 0.25 : 0), 0.04, 0.95),
        b = this.ball,
        T = 1.35,
        tx = this.wx(p.t, 104),
        ty =
          MID +
          (set && !ok
            ? Math.sign(set.a) * (3.6 + (Math.abs(set.a) - set.win) * 7)
            : ok
              ? (this.r() - 0.5) * 3
              : (this.r() < 0.5 ? -1 : 1) * (5 + this.r() * 4));
      p.anim = 'kick';
      p.animT = 0.4;
      Object.assign(b, { c: null, mode: 'fg', x: p.x, y: p.y, z: 0.3, vx: (tx - p.x) / T, vy: (ty - p.y) / T, vz: (G * T) / 2 + 1.5 });
      this.ev('kick', { big: 1 });
      this.wait('fg', T, () => {
        if (ok) {
          this.score[p.t] += pts;
          this.stat[p.t].fg++;
          this.ev('fg', { t: p.t, p, pts });
          this.boost(p.t, 20);
          if (this.golden) return this.finish();
          this.wait('stop', 1.8, () => {
            if (!this.checkTime()) this.kickoff(1 - p.t);
          });
        } else {
          this.ev('msg', { text: 'MISSED', t: 1 - p.t });
          this.wait('stop', 1.2, () => {
            this.tk = 1;
            this.setup(1 - p.t, this.wx(1 - p.t, 20), MID);
          });
        }
      });
    }
    special(p, my) {
      if (p.cd > 0 || p.st !== 'up') return;
      p.cd = 1.3;
      p.tricks = (p.tricks || 0) + 1; // the same man cannot fool everybody: each move in one run works less well and costs breath
      if (Math.abs(my) > 0.55) {
        p.step = 0.26;
        p.sdir = Math.sign(my);
        p.stam -= 5;
        this.ev('step', { p });
      } else {
        p.fend = 0.5;
        p.stam -= 5;
        this.ev('fend', { p });
      }
    }
    // what a fend or a step leaves of the tackler's chance
    evade(d, c, kind) {
      const fend = c.fend > 0 && !(c.step > 0),
        run = fend ? this.att(c, 'str') : this.att(c, 'agi'),
        stop = fend
          ? this.att(d, 'tac') * 0.5 + this.att(d, 'def') * 0.2 + this.att(d, 'str') * 0.3
          : this.att(d, 'tac') * 0.6 + this.att(d, 'def') * 0.4,
        fast = cl(Math.hypot(c.vx, c.vy) - 8, 0, 4) * EVADE.fast,
        timed = this.human && d.id === this.ctl && kind !== 'wrap' && (d.x - c.x) * this.dir(c.t) > 0 ? EVADE.timed : 0,
        feet = fend ? 0 : cl((this.att(c, 'agi') - this.att(d, 'agi')) / 10, -2, 3) * MASS.feet, // heavy feet are easier to step around
        lvl = !this.human ? 0 : c.t === 0 ? EVADE.own : EVADE.other[this.level];
      return cl((fend ? EVADE.fend : EVADE.step) - ((run - stop) / 10) * EVADE.gap - feet + fast + timed + lvl, EVADE.min, EVADE.max);
    }
    tackle(d, c, kind) {
      // kind: wrap | dive | hit
      if (c !== this.ball.c) return this.late(d, c);
      d.cd = kind === 'wrap' ? 0.35 : 0.8;
      const T = this.att(d, 'tac') * 0.6 + this.att(d, 'def') * 0.2 + this.att(d, 'str') * 0.2,
        C = this.att(c, 'str') * 0.5 + this.att(c, 'agi') * 0.5;
      let p = { wrap: 0.87, dive: 0.81, hit: 0.6 }[kind] + ((T - C) / 100) * 0.75 + ((this.body(d).kg - this.body(c).kg) / 10) * MASS.tackle;
      const z = this.close(c.t, c.x);
      if (kind === 'wrap' && this.human && d.id === this.ctl) p -= 0.1 * (1 - z);
      p += GOALLINE.hit * z;
      const help = this.team(d.t).filter(
        (q) => q !== d && (q.st === 'up' || (q.st === 'miss' && q.tm > 0.5)) && Math.hypot(q.x - c.x, q.y - c.y) < 3.4 + z
      ).length;
      p *= 0.82 + (0.18 * d.stam) / 100;
      if (this.human && d.t === 1) p += this.diff.tac;
      if (c.beat) p += 0.08 * c.beat;
      if (d.last) p += LAST.tackle;
      p += (60 - c.stam) / 400;
      const tired = 1 + 0.25 * Math.max(0, (c.tricks || 1) - 1) + GOALLINE.trick * z;
      const trick = c.fend > 0 || c.step > 0;
      if (trick) p *= Math.min(0.98, this.evade(d, c, kind) * tired);
      if (!help) p = cl(p, SOLO.min, SOLO.max);
      if (!help && d.last) p = Math.max(p, LAST.floor);
      if (help === 1) p = Math.max(p + 0.3, 0.92 - (trick ? 0.08 : 0));
      else if (help > 1) p = 0.97; // one on one is a contest; two or three men nearly always bring him down
      const over =
        this.fx(c.t, c.x) > 96.8 &&
        this.r() <
          GOALLINE.barge * (this.human && c.t === 1 ? this.diff.barge : 1) +
            (this.att(c, 'str') - this.att(d, 'str')) / 200 +
            (c.step > 0 || c.fend > 0 ? 0.12 : 0) -
            Math.min(2, help) * 0.06; // a strong runner a step away can still crash over
      if (!over && this.r() < cl(p, 0.06, 0.97)) return this.made(d, c, kind === 'hit', kind);
      this.lose(d, c);
      d.st = 'miss';
      d.tm = trick ? EVADE.down : kind === 'wrap' ? 1.3 : 1.5;
      d.vx = c.vx * 0.25;
      d.vy = (d.y - c.y) * 2;
      d.kn = c.fend > 0 ? 1 : 0;
      c.beat++;
      c.slowT = trick ? EVADE.slow : 0.15; // he is past his man, but the contact costs him a moment
      this.form(c, 1);
      this.form(d, -1);
      this.boost(c.t, 9);
      this.ev('beat', { p: c, d, fend: c.fend > 0 });
    }
    // ankle tap: a chasing man who cannot catch the runner throws himself at his heels. It works or he is left on the grass
    behind(d, c, R) {
      const g = (c.x - d.x) * this.dir(c.t),
        l = Math.hypot(c.x - d.x, c.y - d.y);
      return g > 0.5 && l > 1.2 && l < R && Math.abs(c.y - d.y) < g * 1.2 + 0.4 && c.vx * this.dir(c.t) > 4;
    }
    tap(d, c, base) {
      if (c !== this.ball.c) return this.late(d, c);
      d.cd = 2.2;
      const p =
        base + (this.att(d, 'tac') - this.att(c, 'agi')) / 160 - (Math.hypot(c.x - d.x, c.y - d.y) - 1.8) * 0.12 - (c.step > 0 ? 0.25 : 0);
      if (this.r() < cl(p, 0.12, 0.88)) return this.made(d, c, false, 'tap');
      this.lose(d, c);
      d.st = 'miss';
      d.tm = 1.2;
      d.kn = 0;
      d.vx = this.dir(c.t) * 9;
      d.vy = (c.y - d.y) * 2;
      c.slowT = 0.12;
      this.ev('whiff');
    }
    // the ball was already gone: the pass stands, only these two go down and play goes on. Not a tackle, so nothing is counted
    late(d, c) {
      d.cd = 0.8;
      d.st = 'hold';
      d.tm = 0.6;
      c.st = 'down';
      c.tm = 0.8;
      c.fend = c.step = 0;
      c.vx = this.dir(c.t) * 2.4;
      c.vy = 0;
      d.tl = c.tl = '';
      this.ev('late', { p: c, d });
    }
    // a pass asked for before the tackle landed still goes out: the button acts on release, the contact may come first
    release(c) {
      const o = this.order;
      if (!o || c.id !== this.ctl || !this.mine(c) || !this.pass(c, o.side, o.long)) return false;
      this.order = null;
      this.sent = 1;
      return true;
    }
    made(d, c, big, kind) {
      const dr = this.dir(c.t),
        f = this.fx(c.t, c.x),
        b = this.ball;
      if (this.phase !== 'live') return;
      if (this.release(c)) return this.late(d, c);
      d.s.tk++;
      this.stat[d.t].tackles++;
      d.stam -= 2.5;
      c.stam -= big ? 6 : 3;
      this.form(d, big ? 1.5 : 0.3);
      this.boost(d.t, big ? 16 : 3);
      const m = this.fx(c.t, c.x) - this.fx(c.t, c.gx);
      if (m > 0) {
        c.s.m += m;
        this.stat[c.t].metres += m;
      }
      this.team(d.t)
        .filter((q) => q !== d && q.st === 'up' && Math.hypot(q.x - c.x, q.y - c.y) < 1.8)
        .slice(0, 1)
        .forEach((q) => {
          q.st = 'hold';
          q.tm = 0.7;
        });
      this.tackler = d;
      d.st = 'hold';
      d.tm = big ? 0.55 : 0.75;
      c.st = big ? 'fly' : 'down';
      c.tm = 3;
      c.vx = big ? -dr * 7 : dr * 2.4;
      c.vy = 0;
      this.style(d, c, big, kind);
      this.ev(big ? 'bighit' : 'tackle', { p: c, d });
      if (big) this.slow = 0.45;
      if (big && this.r() < this.foulRisk(d)) return this.foul(d, c);
      if (big && this.r() < 0.2 + (this.att(d, 'str') - this.att(c, 'han')) / 300) {
        this.error(c);
        b.c = null;
        b.mode = 'dead';
        return this.wait('fall', 0.7, () => this.turnover(d.t, c.x, c.y, 'BALL LOST'));
      }
      if (this.bench[c.t].length && c.id !== this.lock && this.r() < (big ? 0.035 : 0.005)) c.hurt = 1;
      this.wait('fall', big || c.tl === 'drag' ? 0.78 : 0.55, () => {
        if (c.hurt) this.sub(c);
        b.c = null;
        b.mode = 'dead';
        const x = c.x,
          y = c.y,
          fx = this.fx(c.t, x);
        if (fx < 0) return this.dropout(c.t);
        if (y <= 0.3 || y >= WID - 0.3) return this.turnover(d.t, x, cl(y, 5, WID - 5), 'INTO TOUCH');
        if (this.tk >= 6) return this.turnover(d.t, x, y, 'HANDOVER');
        this.tk++;
        if (this.tk === 5) this.early5 = this.r() < 0.45;
        if (this.tk === 6) this.ev('last', { t: c.t });
        this.setup(c.t, x, y, c);
      });
    }
    // how it looks: low at the ankles, over the top, or a strong runner who drags his man a couple of metres
    style(d, c, big, kind) {
      d.tl = c.tl = '';
      if (big) return;
      const dr = this.dir(c.t),
        f = this.fx(c.t, c.x);
      if (kind === 'tap') {
        d.tl = c.tl = 'tap';
        c.vx = dr * (f > 93 ? 2 : 6);
        d.x = c.x - dr * 1.9;
        d.y = lerp(d.y, c.y, 0.8);
        d.vx = dr * 5;
        d.face = dr;
        d.tm = 1;
        this.ev('msg', { text: 'ANKLE TAP!' });
        return;
      }
      const beh = (d.x - c.x) * dr < -0.3,
        pow = (this.att(c, 'str') - this.att(d, 'str')) / 90;
      const gang = this.team(d.t).some((q) => q !== d && (q.st === 'up' || q.st === 'hold') && Math.hypot(q.x - c.x, q.y - c.y) < 2.2);
      if (!gang && f < 95 && f > 2 && this.r() < (beh ? 0.5 : 0.16) + pow) {
        d.tl = c.tl = 'drag';
        c.vx = dr * 8;
        d.vx = dr * 7.6;
        d.x = c.x - dr * 1.1;
        d.y = c.y + 0.15;
        d.face = dr;
        d.tm = 1;
        c.s.m += 1.5;
      } else if (kind === 'dive' || this.r() < 0.22) d.tl = c.tl = 'ankle';
      else if (this.r() < 0.4) d.tl = 'over';
    }
    // a big hit that goes high: penalty, and often ten minutes off. Ten of eighty minutes becomes an eighth of this match
    foulRisk(d) {
      return cl(0.25 + (80 - this.att(d, 'tac')) / 220 + (100 - d.stam) / 500, 0.12, 0.4);
    }
    foul(d, c) {
      const off = this.team(d.t).length > 7 && this.r() < 0.65,
        b = this.ball,
        x = this.wx(c.t, Math.min(this.fx(c.t, c.x) + 10, 95)),
        y = c.y;
      this.stat[d.t].pens = (this.stat[d.t].pens || 0) + 1;
      this.error(d);
      this.form(d, -2);
      this.ev('foul', { p: d, c, off, t: c.t });
      this.wait('fall', off ? 2 : 1.5, () => {
        if (c.hurt) this.sub(c);
        b.c = null;
        b.mode = 'dead';
        if (off) {
          d.bin = (this.halfLen * 2) / 8;
          d.st = 'bin';
          d.fend = d.step = d.animT = 0;
          if (this.ctl === d.id && this.lock === undefined) this.pick();
        }
        this.tk = 1;
        this.setup(c.t, x, y, c);
      });
    }
    sub(p) {
      const b = this.bench[p.t],
        pos = FL.SLOTS[p.i];
      b.sort((x, y) => FL.ovr(y.a, pos) - FL.ovr(x.a, pos));
      const n = b.shift(),
        out = p.d;
      p.hurt = 0;
      if (!n) return;
      this.off.push({ t: p.t, d: out, s: { ...p.s } });
      p.d = n;
      p.s = { m: 0, tk: 0, lb: 0, tr: 0, er: 0, as: 0 };
      p.stam = 100;
      p.dash = 0;
      p.form = 0;
      this.ev('sub', { p, out, on: n });
    }
    // every man who played, for the career: { ref: stats }
    report(t) {
      const o = {};
      for (const [d, x] of [
        ...this.off.filter((q) => q.t === t).map((q) => [q.d, q.s]),
        ...this.p.filter((p) => p.t === t).map((p) => [p.d, p.s])
      ])
        if (d.ref) o[d.ref] = { tr: x.tr, m: x.m, tk: x.tk, lb: x.lb, er: x.er };
      return o;
    }
    error(p) {
      p.s.er++;
      this.stat[p.t].errors++;
      this.form(p, -2);
      this.boost(1 - p.t, 10);
    }
    tryScored(p) {
      const b = this.ball;
      if (this.phase !== 'live') return;
      const m = 100 - this.fx(p.t, p.gx);
      if (m > 0) {
        p.s.m += m;
        this.stat[p.t].metres += m;
      }
      this.score[p.t] += 4;
      this.stat[p.t].tries++;
      p.s.tr++;
      this.form(p, 3);
      this.boost(p.t, 30);
      this.scorer = p;
      p.st = 'dive';
      p.tm = 9;
      p.vx *= 0.5;
      p.vy *= 0.4;
      b.c = p;
      this.slow = 0.7;
      this.ev('try', { t: p.t, p });
      if (p.t === 0) this.take(p.id);
      const y = p.y;
      this.wait('try', 3.1, () => {
        b.c = null;
        b.mode = 'dead';
        if (this.golden) return this.finish();
        this.conversion(p.t, y);
      });
    }
    conversion(t, y) {
      const k = this.kicker(t),
        off = Math.abs(y - MID) / MID,
        kic = this.att(k, 'kic');
      this.cv = {
        t,
        y,
        k,
        off,
        side: ((y - MID) / MID) * (t ? -1 : 1),
        win: cl(0.34 - off * 0.15 + (kic - 82) / 260, 0.13, 0.42),
        stage: 0,
        aim: 0,
        pow: 0,
        ct: 0,
        wind: Math.max(-1, Math.min(1, (this.r() * 2 - 1) * (this.human ? this.diff.wind : 1))),
        user: this.mine(k)
      };
      this.phase = 'conv';
      this.timer = 0;
      this.next = null;
      this.ev('conv', { t });
      if (!this.cv.user) {
        const c = this.cv;
        c.ok = this.r() < cl(0.94 - off * 0.3 - Math.abs(c.wind) * 0.12 + (kic - 82) / 150, 0.3, 0.97);
        c.pow = 0.8;
        c.res = (this.r() - 0.5) * 0.2 + (c.ok ? 0 : this.r() < 0.5 ? -0.55 : 0.55);
        c.aim = c.res - this.drift(c);
        c.stage = -1;
      }
    }
    drift(c) {
      return c.wind * (0.5 - 0.16 * c.pow);
    } // how far the wind moves the ball; a harder kick drifts a little less
    convStep(dt, inp) {
      const c = this.cv;
      c.ct += dt;
      if (c.stage === 2 && !c.hit && c.ct > 0.42) {
        c.hit = 1;
        this.ev('kick', { big: 1 });
      } // he runs in first, then the boot
      if (c.stage === -1 && c.ct > 0.8) {
        c.stage = 2;
        c.ct = 0;
      } else if (c.stage === 0) {
        c.aim = Math.sin(c.ct * (2.3 + c.off * 0.9));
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
          const need = 0.5 + c.off * 0.1;
          c.short = c.pow < need;
          c.res = c.aim + this.drift(c);
          c.ok = Math.abs(c.res) < c.win && !c.short;
        }
      } else if (c.stage === 2 && c.ct > 1.92) {
        c.stage = 3;
        c.ct = 0;
        if (c.ok) {
          this.score[c.t] += 2;
          this.stat[c.t].conv++;
        }
        this.ev('convres', { ok: c.ok, t: c.t });
      } else if (c.stage === 3 && c.ct > 1.3) {
        this.cv = null;
        if (!this.checkTime()) this.kickoff(1 - c.t);
      }
    }
    // ---- main step
    step(dt, inp = {}) {
      if (this.over) return;
      this.t += dt;
      if (this.cat && (this.phase !== 'live' || this.ball.mode !== 'air')) this.cat = null;
      const side = inp.up ? -1 : inp.down ? 1 : inp.ready || 0;
      this.order = side ? { side, long: inp.up === 2 || inp.down === 2 } : null;
      if (this.human) this.aiming(dt, inp);
      this.goalAim(dt, inp);
      if ((this.fgAim && this.fgAim.me && this.fgAim.held < 3) || (this.pAim && this.pAim.me)) dt *= 0.5;
      if (this.slow > 0) {
        this.slow -= dt;
        dt *= 0.35;
      } else if (this.aim && this.aim.t < 2.2) dt *= 0.22;
      if (this.phase === 'conv') return this.convStep(dt, inp);
      if (['live', 'fall', 'ptb'].includes(this.phase) && this.clock > 0) {
        this.clock = Math.max(0, this.clock - dt);
        this.stat[this.poss].time += dt;
        for (const p of this.p)
          if (p.bin && (p.bin -= dt) <= 0) {
            p.bin = 0;
            p.st = 'up';
            p.cd = 0.5;
            p.lane = p.lane || MID;
            this.ev('back', { p });
          }
        if (this.clock === 0 && this.golden) {
          if (!this.big) return this.finish();
          this.clock = 60;
        }
      }
      for (const t of [0, 1]) if (this.fire[t] > 0) this.fire[t] -= dt;
      for (const p of this.p) {
        for (const k of ['cd', 'fend', 'step', 'slowT', 'off', 'animT', 'callT', 'run']) if (p[k] > 0) p[k] -= dt;
        if (p.st !== 'up' && p.st !== 'ptb' && !p.bin) {
          p.tm -= dt;
          if (p.tm <= 0) p.st = 'up';
        }
      }
      this.think(dt);
      if (this.human) this.user(dt, inp);
      this.move(dt);
      this.ballStep(dt);
      if (this.phase === 'live') this.contact();
      if (this.timer > 0) {
        this.timer -= dt;
        if (this.timer <= 0) {
          const wait =
            this.phase === 'ptb' &&
            this.dh &&
            Math.hypot(this.dh.x - this.ball.x, this.dh.y - this.ball.y) > 2 &&
            (this.ptbX = (this.ptbX || 0) + 1) < 60;
          if (wait) this.timer = 0.02;
          else {
            this.ptbX = 0;
            const f = this.next;
            this.next = null;
            f && f();
          }
        }
      }
    }
    move(dt) {
      for (const p of this.p) {
        if (p.bin) {
          const dx = 50 - this.dir(p.t) * 5 - p.x,
            dy = -3 - p.y,
            l = Math.hypot(dx, dy),
            v = Math.min(5.5, l * 3);
          p.vx = l ? (dx / l) * v : 0;
          p.vy = l ? (dy / l) * v : 0;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.dist += v * dt;
          if (Math.abs(p.vx) > 0.8) p.face = Math.sign(p.vx);
          continue;
        } // walks off and waits on the sideline
        if (p.st === 'up') {
          let vx = 0,
            vy = 0;
          if (p.stick) {
            vx = p.stick[0];
            vy = p.stick[1];
            const v = this.speed(p);
            vx *= v;
            vy *= v;
          } else {
            const dx = p.tx - p.x,
              dy = p.ty - p.y,
              d = Math.hypot(dx, dy),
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
            g = Math.hypot(ax, ay); // bodies have weight: speed builds up and turns take a moment
          if (g > top) {
            ax *= top / g;
            ay *= top / g;
          }
          p.skid = Math.hypot(vx - p.vx, vy - p.vy) > 9 && Math.hypot(p.vx, p.vy) > 5 ? 0.1 : 0;
          p.vx += ax;
          p.vy += ay;
          const D = this.dir(p.t),
            look = this.ball.x - p.x,
            away = p !== this.ball.c && Math.abs(p.vx) < 11 && (this.phase === 'ptb' || this.phase === 'fall' || (this.phase === 'live' && p.t !== this.poss));
          p.back = 0;
          if (away && p.t === this.poss && p.vx * D < -0.8) {
            p.face = D;
            p.back = 1;
          } else if (away && p.t !== this.poss && Math.abs(look) > 2 && p.vx * look < -0.8 && this.ball.mode !== 'air') {
            p.face = Math.sign(look);
            p.back = 1;
          } // drop back facing the play
          else if (p.vx > 1.2) p.face = 1;
          else if (p.vx < -1.2) p.face = -1;
          else if (p.t !== this.poss && this.phase === 'live' && Math.abs(look) > 1.5) p.face = Math.sign(look);
          else if (this.phase === 'ptb' || p === this.ball.c) p.face = D;
          const sp = Math.hypot(p.vx, p.vy);
          const flat = sp > 6.6;
          p.dash = flat ? (p.dash || 0) + dt : Math.max(0, (p.dash || 0) - dt * GAS.rest);
          const cost = 1.15 * (1.5 - this.att(p, 'sta') / 140) * cl(1 + this.heavy(p) * 0.2, 0.65, 1.5) + (this.puff(p) > 0 ? GAS.burn : 0);
          p.stam = cl(p.stam + (sp > 5 ? -cost : 2.6) * dt, 25, 100);
        } else {
          const f = Math.exp(-dt * 4);
          p.dash = Math.max(0, (p.dash || 0) - dt * GAS.rest);
          p.vx *= f;
          p.vy *= f;
        }
        p.stick = null;
        p.x = cl(p.x + p.vx * dt, -GOAL - 1, LEN + GOAL + 1);
        p.y = cl(p.y + p.vy * dt, -1.5, WID + 1.5);
        p.dist += Math.hypot(p.vx, p.vy) * dt;
      }
      for (let i = 0; i < 18; i++)
        for (let j = i + 1; j < 18; j++) {
          const a = this.p[i],
            b = this.p[j];
          if (a.st !== 'up' || b.st !== 'up' || a.t !== b.t) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          const R = a === this.ball.c || b === this.ball.c ? 1.8 : 3.2;
          if (d < R && d > 0.01) {
            const s = (R - d) * 0.5 * Math.min(1, dt * 10);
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
        b.x = b.c.x + b.c.face * 0.5;
        b.y = b.c.y;
        b.z = 0;
        if (this.phase === 'live') {
          const p = b.c,
            f = this.fx(p.t, p.x);
          if (f >= LEN + 0.3 && p.y > 0 && p.y < WID) return this.tryScored(p);
          if (p.y <= 0 || p.y >= WID) {
            this.error(p);
            return this.turnover(1 - p.t, p.x, cl(p.y, 5, WID - 5), 'INTO TOUCH');
          }
          if (f <= -GOAL) return this.dropout(p.t);
        }
        return;
      }
      if (b.mode === 'pass') {
        b.pt += dt;
        const u = Math.min(1, b.pt / b.pd),
          q = b.to;
        b.x = lerp(b.sx, q.x + q.face * 0.3, u);
        b.y = lerp(b.sy, q.y, u);
        b.z = 1 + Math.sin(u * Math.PI) * (b.long ? 1.7 : 0.7);
        if (this.phase === 'live' && !b.safe && u > 0.25 && u < 0.92)
          for (const d of this.team(1 - q.t))
            if (d.st === 'up' && !b.tried[d.id] && Math.hypot(d.x - b.x, d.y - b.y) < 0.95) {
              b.tried[d.id] = 1;
              if (this.r() < 0.1 + (this.att(d, 'awa') - 75) / 220) {
                this.error(b.from);
                d.asb = null;
                this.give(d);
                this.tk = 1;
                this.form(d, 2);
                this.boost(d.t, 22);
                this.ev('intercept', { p: d });
                return;
              }
            }
        if (u >= 1) {
          if (b.fwd) {
            this.error(b.from);
            return this.turnover(1 - q.t, b.sx, cl(b.sy, 3, WID - 3), 'FORWARD PASS');
          }
          if (q.st !== 'up') {
            this.error(q);
            return this.turnover(1 - q.t, q.x, q.y, 'KNOCK ON');
          }
          const near = this.team(1 - q.t).some((d) => d.st === 'up' && Math.hypot(d.x - q.x, d.y - q.y) < 2);
          if (
            !b.safe &&
            this.r() < KNO * KNO_K * Math.max(0.1, 1 + (82 - this.att(q, 'han')) / 43 + (near ? 0.85 : 0) + (b.long ? 0.7 : 0) + this.wet * 0.6)
          ) {
            this.error(q);
            this.ev('drop', { p: q });
            return this.turnover(1 - q.t, q.x, q.y, 'KNOCK ON');
          }
          q.asb = b.from;
          const g = q.x;
          this.give(q);
          if (b.back) q.backed = q.got;
          q.run = b.back ? BACK.burst : 0.8;
          q.gx = g;
          q.anim = 'catch';
          q.animT = 0.14;
          this.ev('catch');
        }
        return;
      }
      if (b.mode === 'fg') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vz -= G * dt;
        b.z = Math.max(0, b.z + b.vz * dt);
        return;
      }
      if (b.mode !== 'air') return;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vz -= G * dt;
      b.z += b.vz * dt;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -3) {
          b.vz *= -0.4;
          b.vx *= 0.55;
          b.vy = b.vy * 0.6 + (this.r() - 0.5) * 5;
        } else {
          b.vz = 0;
          const f = Math.exp(-dt * 1.3);
          b.vx *= f;
          b.vy *= f;
        }
        b.bounced++;
      }
      if (this.phase !== 'live') return;
      const t = b.kt,
        o = 1 - t,
        f = this.fx(t, b.x);
      if (b.y < 0 || b.y > WID) {
        const y = cl(b.y, 6, WID - 6);
        if (b.ko) return this.turnover(o, 50, MID, 'OUT ON THE FULL');
        if (b.bounced && this.fx(t, b.kx) <= 40 && f >= 80 && f < 100) {
          this.ev('4020', { t });
          this.boost(t, 30);
          return this.turnover(t, b.x, y, '40/20!');
        }
        if (f >= 100) return this.turnover(o, this.wx(o, 20), MID, '20M RESTART');
        return this.turnover(o, b.bounced ? b.x : b.kx, y, b.bounced ? 'INTO TOUCH' : 'OUT ON THE FULL');
      }
      if (f > LEN + GOAL) return this.turnover(o, this.wx(o, 20), MID, '20M RESTART');
      if (f < -GOAL) return this.dropout(t);
      const q = this.cat,
        rival = (t, r) => this.near(t, b.lx, b.ly, (p) => p.st === 'up' && !(t === b.kt && p.off > 0) && Math.hypot(p.x - b.lx, p.y - b.ly) < r);
      if (q && !q.done) {
        // another man is getting there too: less time to press
        q.fight = !b.ko && !!rival(1 - q.p.t, 5);
        q.win = q.base * (q.fight ? FIGHT.win : 1);
      }
      if (!b.ko && b.kind === 'bomb' && !b.bounced && !b.fought && b.vz < 0 && b.z < 1.75) {
        const C = rival(t, FIGHT.near),
          R = rival(o, FIGHT.near);
        if (C) {
          b.fought = 1;
          this.cat = null;
          const mine = q && (q.p === C || q.p === R) ? q : null,
            e = (this.att(C, 'han') * 0.5 + this.att(C, 'agi') * 0.5 - (R ? this.att(R, 'han') * 0.5 + this.att(R, 'awa') * 0.5 : 60)) / 130 + (R ? ((C.d.look.cm || 185) - (R.d.look.cm || 185)) / 200 : 0),
            base = !R ? (mine ? (mine.ok ? 0.97 : 0.25) : 0.75) : mine ? (mine.chase ? (mine.ok ? FIGHT.hit : FIGHT.miss) : mine.ok ? FIGHT.held : FIGHT.lost) : FIGHT.ai,
            won = this.r() < cl(base + (R && base > 0.1 ? cl(e, -0.12, 0.12) : 0), 0.02, 0.97);
          this.ev('fight', { t, won, p: won ? C : R || C });
          if (mine) this.ev('catchend', { ok: mine.p === C ? won : !won && mine.ok, p: mine.p });
          if (won) return this.claim(C);
          if (R) return (mine && !mine.chase && !mine.ok) || (!(mine && !mine.chase) && this.r() < FIGHT.spill) ? this.spill(R) : this.claim(R);
        }
      }
      if (this.cat && this.cat.chase && !b.bounced && b.z < 1.7 && b.vz < 0) this.cat = null;
      if (q && this.cat) {
        if (b.bounced || q.p.st !== 'up') this.cat = null;
        else {
          q.left = (b.vz + Math.sqrt(Math.max(0, b.vz * b.vz + 2 * G * (b.z - 1.5)))) / G;
          if (b.vz < 0 && b.z < 1.7 && Math.hypot(q.p.x - b.x, q.p.y - b.y) < 2.2) {
            this.cat = null;
            this.ev('catchend', { ok: q.ok, p: q.p });
            return q.ok ? this.claim(q.p) : this.spill(q.p);
          }
        }
      }
      if (
        b.z < 2.1 &&
        !(q && this.cat && Math.hypot(q.p.x - b.x, q.p.y - b.y) < 2.2) &&
        !((b.ko || b.kind === 'bomb') && b.vz > 0 && !b.bounced)
      )
        for (const p of this.p) {
          if (
            p.st !== 'up' ||
            (p === b.by && this.t - (b.by.kt0 || 0) < 0.7) ||
            (p.t === t && p.off > 0) ||
            (p.t !== t && b.by && this.t - b.at < 0.4)
          )
            continue;
          if (Math.hypot(p.x - b.x, p.y - b.y) < (b.bounced ? 1.25 : 1.45)) {
            const press = this.team(1 - p.t).some((q) => q.st === 'up' && Math.hypot(q.x - p.x, q.y - p.y) < 2.2);
            if (
              (b.ko ? p.t === 1 && this.human && this.r() < FIGHT.koDrop : true) &&
              (b.ko ||
              this.r() <
                0.015 +
                  (100 - this.att(p, 'han')) / 800 +
                  (press ? 0.04 : 0) +
                  this.wet * 0.01 +
                  (b.kind === 'bomb' && !b.bounced && b.by && p.t !== t ? Math.max(0, this.att(b.by, 'kic') - 60) / 380 : 0))
            )
              return this.spill(p);
            return this.claim(p);
          }
        }
    }
    spill(p) {
      this.error(p);
      this.ev('drop', { p });
      if (this.fx(p.t, p.x) < 0) return this.dropout(p.t);
      return this.turnover(1 - p.t, p.x, p.y, 'KNOCK ON');
    }
    claim(p) {
      const b = this.ball,
        t = b.kt,
        pf = this.fx(p.t, p.x);
      if (p.t !== t) {
        this.tk = 1;
        if (!b.bounced && pf < 0) return this.turnover(p.t, this.wx(p.t, 20), MID, '20M RESTART');
      } else {
        this.tk = 1;
        this.boost(t, 18);
        this.ev('regather', { p });
      }
      this.passes = 0;
      this.backs = 0;
      this.give(p);
      p.anim = 'catch';
      p.animT = 0.22;
      this.liveT = 1;
      this.setLanes(p.t, [p]);
      this.setLanes(1 - p.t, []);
      this.ev('catch');
      if (this.fx(p.t, p.x) >= LEN) this.tryScored(p);
    }
    close(t, x) {
      return cl((this.fx(t, x) - 80) / 15, 0, 1);
    } // how much the try line is under threat: nothing 20 metres out, everything from 5
    fresh(c) {
      const o = Math.max(GOALLINE.start, 1 - this.close(c.t, c.gx));
      return c === this.dh && this.passes === 0 && this.liveT < o && Math.abs(c.x - c.gx) < 5 * o;
    } // the man starting the play gets a moment before anyone may tackle him
    contact() {
      const c = this.ball.c;
      if (!c || c.st !== 'up' || this.phase !== 'live' || this.fresh(c)) return;
      const cf = this.fx(c.t, c.x);
      if (!c.lbk && cf - this.fx(c.t, c.gx) > 9 && cf < 97 && this.team(1 - c.t).filter((d) => this.fx(c.t, d.x) > cf).length <= 2) {
        c.lbk = 1;
        c.s.lb++;
        this.stat[c.t].breaks++;
        this.boost(c.t, 14);
        this.ev('break', { p: c });
      }
      for (const d of this.team(1 - c.t)) {
        if (d.st !== 'up' || d.cd > 0) continue;
        if (Math.hypot(d.x - c.x, d.y - c.y) < 1.2) {
          this.aiEvade(c);
          this.tackle(d, c, 'wrap');
          if (this.phase !== 'live') return;
        }
      }
    }
    aiEvade(c) {
      if (this.mine(c) || c !== this.ball.c) return;
      if (c.cd > 0) return;
      const s = this.human ? this.diff.skill : 1;
      const late = c.t === 1 && this.human && this.fx(1, c.x) > 84 ? this.diff.read * 0.16 : 0;
      if (this.r() < 0.42 * s + late) {
        const str = this.att(c, 'str') > this.att(c, 'agi');
        this.special(c, str ? 0 : c.y > MID ? -1 : 1);
      }
    }
    // ---- the person playing
    user(dt, i) {
      if (this.phase === 'ptb' && this.poss === 0 && this.lock === undefined) {
        if (!this.fgSet && this.pto && i.kick) {
          this.fgSet = this.pto;
          this.timer = 2.1;
          this.ev('getready');
        } else if (this.fgSet) {
          if (i.cancel) {
            this.fgSet = null;
            this.timer = Math.min(this.timer, 0.3);
          } else if (i.fg && this.timer < 2)
            this.timer = Math.min(this.timer, Math.hypot(this.fgSet.k.x - this.fgSet.x, this.fgSet.k.y - this.fgSet.y) < 2 ? 0.01 : 0.45);
        } else if (i.fg && this.fgo) {
          this.fgSet = this.fgo;
          this.timer = 2.3;
          this.ev('getready');
        }
      }
      const p = this.p[this.ctl];
      if (!p) return;
      if (this.cat && this.phase === 'live' && this.ball.mode === 'air') {
        if (i.special || i.hit || i.tap) this.tryCatch();
        return;
      }
      const live = this.phase === 'live',
        m = Math.hypot(i.mx || 0, i.my || 0);
      if (live && p.st === 'up' && !(this.ball.mode === 'pass' && this.ball.to === p)) {
        if (this.fgSet) p.stick = [0, 0];
        else if (this.aim) p.stick = [0.12, 0];
        else if (this.autoRun && this.ball.c === p && (i.mx || 0) > -0.4) {
          // runs by himself; up and down steer, pushing forward sprints
          const go = Math.max(0, i.mx || 0),
            top = 0.9 + 0.2 * go,
            y = (i.my || 0) * 0.85,
            x = Math.max(0.35, Math.sqrt(Math.max(0, 1 - y * y)));
          p.stick = [x * top, y * top];
          if (go > 0.5) p.stam = Math.max(25, p.stam - 2.4 * dt);
        } else if (m > 0.12) {
          const k = Math.min(1, m) / m;
          p.stick = [i.mx * k, i.my * k];
        } else if (this.ball.c === p) p.stick = [0, 0];
      }
      const c = this.ball.c;
      if (live && c === p) {
        if (this.fgSet && this.fgSet.k === p) p.stick = [0, 0];
        else if (i.up) this.pass(p, -1, i.up === 2);
        else if (i.down) this.pass(p, 1, i.down === 2);
        else if (i.kick > 0) {
          p.kt0 = this.t;
          if (this.aim) {
            const a = this.aim;
            this.aim = null;
            this.kickTo(p, a);
          } else this.kick(p, 0.16, i.my || 0);
        } else if (i.special) this.special(p, i.my || 0);
      } else if (live && this.poss === 1 && c) {
        if (i.sw) {
          this.pick(p.id);
          return;
        }
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        if (p.st === 'up' && p.cd <= 0 && (i.special || i.hit)) {
          if (this.behind(p, c, 3.4)) return this.tap(p, c, 0.7);
          const kind = i.hit ? 'hit' : 'dive',
            reach = i.hit ? 2 : 2.7;
          if (d < reach) {
            p.x = lerp(p.x, c.x, 0.6);
            p.y = lerp(p.y, c.y, 0.6);
            this.tackle(p, c, kind);
          } else {
            this.lose(p, c);
            p.st = 'miss';
            p.tm = 0.7;
            p.vx = ((c.x - p.x) / d) * 9;
            p.vy = ((c.y - p.y) / d) * 9;
            p.cd = 1;
            this.ev('whiff');
          }
        }
        if (this.t - (this.swT || 0) > 0.5 && (d > 11 || p.st === 'miss')) {
          this.swT = this.t;
          this.pick(p.st === 'miss' ? p.id : undefined);
        }
      } else if (i.sw && this.poss === 1) this.pick(p.id);
      if (this.lock !== undefined && this.poss === 0 && c !== p && (i.up || i.down || i.sw || i.special)) {
        p.callT = 1.6;
        this.ev('call');
      }
    }
    // ---- AI: everybody else
    think(dt) {
      const b = this.ball,
        A = this.poss,
        D = 1 - A,
        d = this.dir(A);
      if (this.phase === 'ptb' || this.phase === 'stop' || this.phase === 'fall') {
        const bf = this.fx(A, b.x),
          stop = this.phase === 'stop',
          down = this.phase === 'fall' ? b.c : null;
        if (down) this.support(down, A, d, this.fx(A, down.x)); // the shape stays as it was until the play-the-ball is set
        for (const p of this.team(A)) {
          if (p.st === 'ptb' || down) continue;
          p.sf = 1.45;
          if (this.fgSet && p === this.fgSet.k && !stop) {
            p.tx = this.fgSet.x;
            p.ty = this.fgSet.y;
            p.sf = 1.9;
            continue;
          }
          if (p === this.dh && !stop) {
            p.tx = b.x - d * 1.5;
            p.ty = b.y;
            p.sf = 1.9;
          } else {
            let dep = p.i === 0 && Math.abs(p.lane - b.y) < 8 ? 9 : 4.2 + Math.abs(p.lane - b.y) * 0.2;
            if (!stop) dep = Math.min(dep, Math.max(2.6, bf - this.fx(A, p.x) + 0.8)); // already behind the ball: he eases into his place, no run back
            p.tx = this.wx(A, Math.max(-6, bf - dep));
            p.ty = p.lane || p.y;
            if (this.phase === 'ptb' && this.timer < 0.42) {
              p.tx = this.wx(A, bf - Math.max(1, dep * 0.3));
              p.sf = 0.95;
            }
          }
        } // the line starts to run just before the ball is played
        for (const p of this.team(D)) {
          p.sf = 1.5;
          if (p === this.marker && !stop) {
            p.tx = b.x + d * 3.4;
            p.ty = b.y + (b.y > MID ? -1.6 : 1.6);
          } else if (p.i === 0) {
            const z = this.close(A, b.x);
            p.tx = this.wx(A, Math.min(bf + 24, 102 - z * 1.2));
            p.ty = lerp(MID, b.y, 0.6 + 0.25 * z);
          } else {
            p.tx = this.wx(A, Math.min(bf + 11, 100.3));
            p.ty = lerp(p.lane || p.y, b.y, GOALLINE.pack * this.close(A, b.x));
          }
        }
        return;
      }
      if (this.phase === 'kickoff') {
        const u = this.timer,
          t = this.p[this.ko].t;
        if (!this.koW && u < 1.15) {
          this.koW = 1;
          this.ev('whistle');
        }
        if (u > 1.15) this.koW = 0;
        for (const p of this.p) {
          p.tx = p.x;
          p.ty = p.y;
          p.wind = 0;
          if (p.id === this.ko) {
            if (u < 1.1) {
              p.tx = 50 - d * 0.7;
              p.ty = MID + 0.1;
              p.sf = cl(Math.hypot(p.tx - p.x, p.ty - p.y) / Math.max(0.06, u - 0.04) / this.speed(p), 0.2, 1.6);
              p.wind = u < 0.13 ? 1 : 0;
            }
          } else if (p.t === t && p.i !== 0 && u < 0.55) {
            p.tx = this.wx(t, 49.2);
            p.sf = 0.85;
          }
        }
        return;
      }
      if (this.phase !== 'live') {
        for (const p of this.p) {
          p.tx = p.x;
          p.ty = p.y;
        }
        if (this.phase === 'try') {
          for (const p of this.team(this.scorer.t))
            if (p !== this.scorer) {
              const a = p.i * 0.7 + 0.35,
                n = p.i % 3 !== 2;
              p.sf = 0.9;
              p.tx = this.scorer.x + Math.cos(a * 2) * (n ? 2.5 : 5);
              p.ty = cl(this.scorer.y + Math.sin(a * 2) * (n ? 2.6 : 5), 1, WID - 1);
            }
          const s = this.scorer;
          for (const p of this.team(1 - s.t))
            if (this.timer < 2.7) {
              p.sf = 0.3;
              p.tx = this.wx(s.t, 89 + (p.i % 3) * 3.5);
              p.ty = cl(p.y + (p.y > s.y ? 4 : -4), 2, WID - 2);
            }
        }
        return;
      }
      this.liveT = (this.liveT || 0) + dt;
      if (b.mode === 'air') {
        const T = Math.max(0.1, b.z > 0.1 ? (b.vz + Math.sqrt(Math.max(0, b.vz * b.vz + 2 * G * b.z))) / G : 0.35),
          gx = b.bounced && b.z < 0.6 ? b.x + b.vx * 0.35 : b.x + b.vx * T,
          gy = b.bounced && b.z < 0.6 ? b.y + b.vy * 0.35 : b.y + b.vy * T;
        for (const t of [0, 1]) {
          const s = this.team(t)
            .filter((p) => p.st === 'up' && p.off <= 0)
            .sort((p, q) => Math.hypot(p.x - gx, p.y - gy) - Math.hypot(q.x - gx, q.y - gy));
          const high = (b.ko || b.kind === 'bomb') && !b.bounced;
          s.forEach((p, k) => {
            p.sf = high && b.ko && t === b.kt ? 0.8 : high && !b.ko && t === b.kt ? 1.12 : 1;
            if (high && k) {
              const back = t === b.kt ? 7 + (k > 2 ? 2 : 0) : 5 + k * 1.4;
              p.sf = t === b.kt ? 0.78 : 0.8;
              p.tx = gx - this.dir(t) * back;
              p.ty = k === 1 ? lerp(p.lane || p.y, gy, 0.6) : p.lane || p.y;
            } else if (k < (t === b.kt ? 3 : 1)) {
              p.tx = gx - (t === b.kt && k ? this.dir(t) * 2 * k : 0);
              p.ty = gy + (k ? (k === 1 ? -3 : 3) : 0);
            } else {
              p.sf = 0.8;
              p.tx = gx - this.dir(t) * (6 + k * 1.5);
              p.ty = p.lane || p.y;
            }
          });
        }
        if (this.cat) {
          const p = this.cat.p;
          p.tx = gx;
          p.ty = gy;
          p.sf = 1.2;
        }
        return;
      }
      const c = b.c || (b.mode === 'pass' ? b.to : null);
      if (!c) return;
      const cf = this.fx(A, c.x);
      for (const p of this.team(A)) {
        if (p === c) {
          p.sf = 1;
          if (this.fgSet && this.fgSet.k === p) {
            p.tx = p.x;
            p.ty = p.y;
          } else if (!this.mine(p) && b.c === p) this.carrier(p, dt);
          else {
            p.tx = p.x + d * 6;
            p.ty = p.y;
            if (b.mode === 'pass') {
              const f = this.fx(A, p.x);
              p.sf = b.fwd ? 1.2 : f > b.line + 1.2 ? 0.75 : 1.1;
            }
          }
          continue;
        }
      }
      this.support(c, A, d, cf);
      this.defend(
        b.mode === 'pass' &&
          b.from.st === 'up' &&
          b.pt <
            b.pd *
              (this.human ? REACT[this.level] : REACT.Normal) *
              (b.back ? BACK.read : 1) *
              (1 - (this.human && D === 0 ? 0.85 : GOALLINE.read) * this.close(A, b.from ? b.from.x : c.x))
          ? b.from
          : c,
        A,
        D,
        d,
        dt
      );
    }
    // defenders answer to the man with the ball, and a pass takes them a moment to read
    defend(c, A, D, d, dt) {
      const b = this.ball,
        cf = this.fx(A, c.x);
      const chase = this.team(D)
        .filter((p) => p.st === 'up')
        .map((p) => {
          const goal = this.fx(A, p.x) - cf;
          return [p, Math.hypot(p.x - c.x, p.y - c.y) + (goal < -0.5 ? 5 : 0) + (p.i === 0 && goal > 6 ? 6 : 0)];
        })
        .sort((x, y) => x[1] - y[1])
        .map((x) => x[0]);
      const z = this.close(A, c.x),
        late = this.liveT < 0.3 * (1 - z),
        hold = this.fresh(c),
        kept = b.c ? this.t - c.got + (this.backs && c.backed === c.got ? BACK.shut : 0) : 0,
        Q0 = this.human && D === 1 ? this.diff : OWNS[this.human && this.lock === undefined ? this.level : 'Easy'],
        Q = z
          ? {
              ...Q0,
              two: Q0.two * (1 - 0.8 * z),
              three: Q0.three * (1 - 0.6 * z),
              up: lerp(Q0.up, 1, z),
              line: Q0.line + GOALLINE.line * z,
              slide: lerp(Q0.slide, GOALLINE.slide, z)
            }
          : Q0; // the longer one man keeps the ball, the more defenders close on him; a pass starts that again and leaves them inside
      const rest = chase.filter((p, k) => k > 0 && p.i !== 0).sort((p, q) => p.y - q.y),
        wide = this.team(A)
          .filter((q) => q !== c && q.st === 'up' && q.i !== 0)
          .sort((p, q) => p.y - q.y),
        mark = new Map(rest.map((p, k) => [p, wide[Math.min(wide.length - 1, Math.floor(((k + 0.5) / rest.length) * wide.length))]])); // the others each take a supporter, standing on his inside
      // a break: no team mate of the fullback is left between the runner and the line
      const man = b.mode === 'pass' && b.pt > 0.15 && b.to ? b.to : c;
      const mf = this.fx(A, man.x),
        broken = !this.team(D).some((q) => {
          const g = this.fx(A, q.x) - mf;
          return q.i !== 0 && q.st === 'up' && g > 0.5 && Math.abs(q.y - man.y) < 3 + g * 0.5;
        });
      // the man who gave the winger the ball stays marked: one inside defender does not go with the ball
      const from = b.c === c && this.passes > 0 && !c.beat ? c.asb : null,
        wall =
          from &&
          from.t === A &&
          from.st === 'up' &&
          Math.abs(c.y - MID) > BACK.wide &&
          Math.abs(from.y - MID) < Math.abs(c.y - MID)
            ? from
            : null,
        guard = wall
          ? chase
              .filter((p, k) => k > 0 && p.i !== 0 && this.fx(A, p.x) > cf - 1)
              .filter((p) => !(this.human && p.t === 0 && p.id === this.ctl))
              .map((p) => [p, Math.hypot(p.x - wall.x, p.y - wall.y)])
              .filter((x) => x[1] < BACK.near)
              .sort((x, y) => x[1] - y[1])[0]?.[0]
          : null;
      chase.forEach((p, k) => {
        const last = p.i === 0 && broken && !late && this.fx(A, p.x) > mf && !(this.human && p.t === 0 && p.id === this.ctl);
        p.last = last;
        if (last) {
          this.cutOff(p, man, A, d);
        }
        const g = this.fx(A, p.x) - cf,
          dist = Math.hypot(p.x - c.x, p.y - c.y);
        if (!last) p.sf = 1;
        if (last) {
          // target already set: straight to the meeting point
        } else if (late || (hold && p === this.marker && this.liveT < 0.75)) {
          p.tx = p.x;
          p.ty = p.y;
          return;
        } else if (p === guard && dist > 2) {
          p.tx = this.wx(A, Math.min(Math.max(cf, this.fx(A, wall.x)) + BACK.up, 100.5));
          p.ty = wall.y + Math.sign(MID - wall.y) * BACK.in;
          p.sf = 1;
        } else if (
          k < 1 ||
          g < 0 ||
          dist < 3.2 ||
          (k < 2 && kept > Q.two) ||
          (k < 3 && kept > Q.two + Q.three) ||
          (k < 4 && kept > Q.two + Q.three * 2)
        ) {
          if (g > 0 && dist >= CUT.near && b.c === man) this.cutOff(p, man, A, d, CUT.speed);
          else {
            const l = cl(dist / 13, 0, 0.9);
            p.tx = c.x + c.vx * l + (g > 0 ? 0 : d * 0.6);
            p.ty = c.y + c.vy * l;
            p.sf = (g < 0 ? 0.97 : 0.98) + GOALLINE.line * z;
          }
        } else if (p.i === 0) {
          p.tx = this.wx(A, Math.min(cf + (cf > 80 ? 7 : LAST.hold), 101));
          p.ty = cl(c.y + c.vy * 0.6, 2, WID - 2); // shades to where the runner is heading
          p.sf = 0.9;
        } else if (
          g > 0 && g < CUT.deep && b.c === man && c !== this.dh && Math.abs(c.y - MID) > CUT.wide && Math.abs(c.y - p.y) < CUT.reach
        ) {
          this.cutOff(p, man, A, d, CUT.speed);
        } else {
          const m = mark.get(p),
            ty = m ? m.y + Math.sign(c.y - m.y) * Q.slide : lerp(p.lane, c.y, 0.3);
          p.tx = this.wx(A, Math.min(cf + Q.up + Math.abs(ty - c.y) * 0.1, 100.5));
          p.ty = ty;
          p.sf = (this.tk === 6 ? 0.8 : 1) * Q.line;
        }
        if (hold || (!b.c && c !== b.from)) return; // nobody may take the receiver before he has the ball
        if (
          g < 0 &&
          p.cd <= 0 &&
          !(this.human && p.id === this.ctl && p.t === 0) &&
          this.behind(p, c, 2.8) &&
          this.r() < dt * (p.t === 1 && this.human ? 0.8 * this.diff.skill : 1)
        )
          return this.tap(p, c, 0.5);
        if (this.phase !== 'live') return;
        if (p.t === 1 && this.human && dist < 2.6 && dist > 1.2 && p.cd <= 0 && g > -0.5 && this.r() < dt * 0.7 * this.diff.skill) {
          this.aiEvade(c);
          this.tackle(p, c, this.r() < 0.5 ? 'hit' : 'dive');
        } else if (
          (!this.human || p.t === 0) &&
          dist < 2.4 &&
          dist > 1.2 &&
          p.cd <= 0 &&
          p.id !== this.ctl &&
          g > -0.5 &&
          this.r() < dt * 0.55
        ) {
          this.aiEvade(c);
          this.tackle(p, c, this.r() < 0.4 ? 'hit' : 'dive');
        }
      });
    }
    // the last man goes for the first spot on the runner's path that he can reach no later than the runner does
    cutOff(p, c, A, d, sf = LAST.speed) {
      const v = this.speed(p),
        dist = Math.hypot(c.x - p.x, c.y - p.y);
      let x = c.x,
        y = c.y;
      if (dist < 7) {
        // up close: where the runner will be in a moment
        const t = Math.min(0.25, dist / (v + 6));
        x += c.vx * t;
        y += c.vy * t;
      } else {
        const run = d * Math.max(d * c.vx, this.speed(c) * 0.95),
          side = c.vy * 0.9;
        for (let t = 0.1; t <= 5; t += 0.1) {
          x = c.x + run * t;
          y = cl(c.y + side * t, 0.8, WID - 0.8);
          if (Math.hypot(x - p.x, y - p.y) <= v * t + 1.2 || this.fx(A, x) >= LEN - 0.5) break;
        }
      }
      p.sf = sf;
      x = this.wx(A, Math.min(this.fx(A, x), LEN - 0.5));
      // he aims a little past the spot, so that he arrives at full speed
      const dx = x - p.x,
        dy = y - p.y,
        more = Math.max(Math.hypot(dx, dy), 3) / (Math.hypot(dx, dy) || 1);
      p.tx = p.x + dx * more;
      p.ty = p.y + dy * more;
    }
    carrier(p, dt) {
      const A = p.t,
        d = this.dir(A),
        f = this.fx(A, p.x),
        foes = this.team(1 - A).filter((q) => q.st === 'up'),
        held = this.t - p.got,
        lastT = this.tk === 6 || (this.tk === 5 && f < 60 && p.t === 1 && this.early5),
        isDH = p === this.dh && this.passes === 0;
      const front = foes.reduce((m, q) => {
        const g = this.fx(A, q.x) - f;
        return g > -0.5 ? Math.min(m, Math.hypot(q.x - p.x, q.y - p.y)) : m;
      }, 99);
      const brain = this.human ? this.diff.read : 1,
        smart = !this.human || A === 1;
      p.ai -= dt;
      const h = this.lock !== undefined && A === 0 ? this.p[this.lock] : null;
      if (h && h !== p && h.callT > 0 && h.st === 'up' && held > 0.12 && this.fx(A, h.x) <= f + 0.8 && Math.abs(h.y - p.y) < 30) {
        h.callT = 0;
        if (this.pass(p, Math.sign(h.y - p.y) || 1, false, h)) return;
      }
      if (isDH && held > 0.18 && held < 0.6) {
        if (this.r() < 0.12 && !lastT) {
          p.dhRun = 1;
        }
        if (!p.dhRun) {
          const want = lastT ? [4, 3] : [];
          let s = 0;
          for (const i of want) {
            const q = this.p[A * 9 + i];
            if (q !== p && q.st === 'up' && Math.abs(q.y - p.y) < 25) s = Math.sign(q.y - p.y);
          }
          if (!s && smart && this.r() < 0.45 + 0.3 * brain) {
            const sp = [-1, 1].map((k) => {
              let o = this.mates(p, k),
                v = -9;
              for (let j = 0; j < 2 && o; j++) {
                v = Math.max(v, foes.reduce((m, e) => Math.min(m, Math.hypot(e.x - o.x, e.y - o.y)), 20) + (j ? -1.5 : 0));
                o = this.mates(o, k);
              }
              return v;
            });
            s = sp[0] > sp[1] ? -1 : 1;
          } // the side with more room
          if (!s) s = this.r() < p.y / WID ? -1 : 1;
          if (this.pass(p, s) || this.pass(p, -s)) return;
        }
      }
      if (!isDH) p.dhRun = 0;
      const late =
        this.golden ||
        (this.half === 2 && this.clock < 25 && Math.abs(this.score[0] - this.score[1]) <= 1 && this.score[A] >= this.score[1 - A] - 0);
      if (late && this.tk >= 4 && f > 66 && p === this.kicker(A) && this.fieldGoalOK(p) && this.att(p, 'kic') > 72 && held > 0.25) return this.fieldGoal(p);
      if (lastT && held > 0.22 && (front < 8 || held > 0.6) && f < 97) {
        p.kt0 = this.t;
        if (f > 78 && this.r() < 0.35) return this.kick(p, 0.12 + this.r() * 0.12, (this.r() - 0.5) * 1.2, 'grub');
        if (f > 56) return this.kick(p, 0.5, (this.r() - 0.5) * 0.9, 'bomb', cl(92 + this.r() * 7 - f, 8, 38));
        return this.kick(p, 0.8 + this.r() * 0.2, p.y > MID ? -0.3 : 0.3);
      }
      // the give-back: he draws his man on the edge and returns the ball to the man inside him
      const w = p.asb;
      if (
        !isDH &&
        w &&
        w.t === A &&
        w.st === 'up' &&
        this.passes > 0 &&
        (this.backs || 0) < BACK.most[this.level] &&
        Math.abs(p.y - MID) > BACK.wide &&
        Math.abs(w.y - MID) < Math.abs(p.y - MID) &&
        this.fx(A, w.x) <= f + 0.8 &&
        front < BACK.close &&
        front > 1.4 &&
        f < 96 &&
        // with the line already broken he mostly keeps it
        this.r() < dt * BACK.ai[this.level] * (foes.filter((e) => this.fx(A, e.x) > f + 0.5).length < 3 ? 0.15 : 1)
      ) {
        const room = foes.reduce((m, e) => Math.min(m, Math.hypot(e.x - w.x, e.y - w.y)), 20);
        if (room > 2.4 && this.pass(p, Math.sign(w.y - p.y) || 1, false, w)) return;
      }
      if (!isDH && smart && this.passes < 2 && held > 0.2 && held < 0.7 && front > 2.5) {
        const side = [-1, 1].find((s) => {
          const out = (q) => (q.y - p.y) * s > 1;
          return this.team(A).filter((q) => q !== p && q.st === 'up' && out(q)).length > foes.filter(out).length;
        });
        if (side && this.r() < dt * 5 * brain && this.pass(p, side)) return;
      }
      if (
        !isDH &&
        front < (smart ? 4.6 + brain * 1.2 : 5.2) &&
        front > 1.5 &&
        this.passes < 3 &&
        this.r() < dt * (3.2 + this.att(p, 'pas') / 45) * (this.human && A === 1 ? this.diff.read : 1)
      ) {
        const opt = [-1, 1]
          .map((s) => {
            const q = this.mates(p, s);
            if (!q) return [s, -1];
            const sp = foes.reduce((m, e) => Math.min(m, Math.hypot(e.x - q.x, e.y - q.y)), 20);
            return [s, sp];
          })
          .sort((a, b) => b[1] - a[1])[0];
        if (opt[1] > front + (smart ? 1.7 - brain * 0.5 : 1.4)) {
          this.pass(p, opt[0]);
          return;
        }
      }
      if (p.ai <= 0) {
        p.ai = 0.16;
        let best = -99,
          ang = 0;
        const see = A === 1 && this.human && this.r() < RUN[this.level].look;
        for (const a of [-1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1]) {
          const nx = p.x + d * Math.cos(a) * 4.5,
            ny = p.y + Math.sin(a) * 4.5;
          if (ny < 1 || ny > WID - 1) continue;
          let s = Math.cos(a) * 3.2 + this.r() * 0.7;
          if (see) s = this.room(p, a, foes) + this.r() * 0.5;
          for (const e of see ? [] : foes) {
            const dd = Math.hypot(e.x + e.vx * 0.25 - nx, e.y + e.vy * 0.25 - ny);
            if (dd < 5) s -= (5 - dd) * 0.75 * (this.human && A === 1 ? this.diff.read : 1);
          }
          if (s > best) {
            best = s;
            ang = a;
          }
        }
        p.ang = ang;
      }
      // he moves before the contact, away from the man in front
      if (A === 1 && this.human && !isDH && front < 2.6 && front > 1.3 && p.cd <= 0 && (p.tricks || 0) < 2 && this.r() < dt * RUN[this.level].step) {
        const e = foes.reduce((m, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? q : m)),
          strong = this.att(p, 'str') > this.att(p, 'agi') + 4;
        this.special(p, strong ? 0 : (p.y < 3 ? 1 : p.y > WID - 3 ? -1 : Math.sign(p.y - e.y) || 1));
      }
      p.tx = p.x + d * Math.cos(p.ang || 0) * 6;
      p.ty = cl(p.y + Math.sin(p.ang || 0) * 6, 0.8, WID - 0.8);
      if (f > 92) p.ty = p.y;
    }
    // metres he can run at this angle before somebody gets to him
    room(p, a, foes) {
      const v = this.speed(p),
        vx = this.dir(p.t) * Math.cos(a) * v,
        vy = Math.sin(a) * v;
      let free = 2.2;
      for (const e of foes) {
        const ev = this.speed(e) * 0.95;
        for (let t = 0.1; t < free; t += 0.15) {
          const y = p.y + vy * t;
          if (y < 1 || y > WID - 1 || Math.hypot(p.x + vx * t - e.x - e.vx * 0.12, y - e.y - e.vy * 0.12) < ev * Math.max(0, t - 0.12) + 1.2) {
            free = t;
            break;
          }
        }
      }
      return free * Math.cos(a) * v;
    }
    best() {
      return this.p.slice().sort((a, b) => FL.points(b) - FL.points(a))[0];
    }
  }
  FL.points = (p) => p.s.tr * 14 + p.s.lb * 5 + p.s.tk * 1.4 + p.s.m * 0.12 - p.s.er * 4;
  FL.SWING = PUNT.wide;
  FL.Match = Match;
  FL.FIELD = { LEN, WID, GOAL, MID };
})();
