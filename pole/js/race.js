// The race: 22 cars, tyres, battery, weather, pit stops, start and result. No drawing here.
(() => {
  const DS = PL.DS,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    LV = { Rookie: 0.865, Easy: 0.93, Normal: 0.957, Hard: 0.966, Legend: 0.977 };
  // how hard rivals fight: later braking in a battle, quicker moves, closer following
  const AG = (PL.AG = { Rookie: 0, Easy: 0.5, Normal: 0.8, Hard: 1, Legend: 1.15 }),
    LATE = (PL.LATE = { fight: 0.022, first: 0.02 });
  // what else changes with the level: band = how much rivals wait for you or catch up, defend = how hard they cover the inside, react = start reaction
  const BO = { Rookie: 0, Easy: 0.4, Normal: 0.8, Hard: 1, Legend: 1.15 },
    LX = {
      Rookie: { band: 0.025, defend: 0, react: 1.9 },
      Easy: { band: 0.012, defend: 0, react: 1.4 },
      Normal: { band: 0.003, defend: 0.3, react: 1 },
      Hard: { band: 0, defend: 0.55, react: 0.75 },
      Legend: { band: 0, defend: 0.8, react: 0.5 }
    };
  // o: {track, laps, weather, level, grid: [{t, d, ovr, car, name, code, me, tyre}], help, seed, quali, wing}
  PL.LV = LV;
  const GAP = 0.0021; // lap time lost for each point of rating
  // the car counts far more than the driver, as in the real thing
  PL.rate = (car, ovr) => car * 0.72 + ovr * 0.28;
  // what your own car gives you: the best car (96) has no penalty, the worst loses grip, top speed and pull. Career skills win some of it back
  PL.mine = (car, sk = {}) => ({
    pace: (car - 96) * 0.12 + (sk.pace || 0) * 0.4,
    grip: (car - 96) * 0.0019 + (sk.grip || 0) * 0.006,
    pull: 1 + (car - 96) * 0.0025 + (sk.pace || 0) * 0.006,
    save: (sk.tyres || 0) * 0.06
  });
  // help levels: g = how much of the grip it dares to use, p = how hard it brakes for you, s = how much of the outward pull it holds
  const HELP = (PL.HELP = { Off: { g: 1, p: 0 }, Low: { g: 1.18, p: 0.3 }, Medium: { g: 1.04, p: 0.6 }, High: { g: 0.9, p: 1 } }),
    SH = { Off: 0, Low: 0.35, High: 0.7 };

  PL.Race = class {
    constructor(o) {
      Object.assign(this, o);
      this.tr = PL.track(o.track);
      this.R = PL.rng(o.seed || 1);
      this.L = this.tr.L;
      this.events = [];
      this.t = 0;
      this.clock = 0;
      this.phase = o.quali ? 'race' : 'grid';
      this.lights = 0;
      this.lt = 0;
      this.outAt = 5 * 0.75 + 0.9 + this.R() * 1.6;
      this.wet = o.weather === 'Rain' ? 1 : 0;
      const f = o.laps * this.tr.lap;
      this.rain = this.wet;
      this.turn = o.weather === 'Mixed' ? [f * (0.2 + this.R() * 0.3)] : [];
      if (o.weather === 'Mixed' && this.R() < 0.35) {
        this.wet = this.rain = 1;
      }
      this.scale = o.laps < 5 ? 1 : Math.max(1, 8 / o.laps); // short races wear tyres faster, so strategy still counts
      this.cars = o.grid.map((g, i) => {
        const c = {
          ...g,
          i,
          s: o.quali ? this.L - 420 : this.L - 14 - i * 8.5,
          x: o.quali ? 0 : i % 2 ? -0.42 : 0.42,
          v: o.quali ? 55 : 0,
          lap: 0,
          tyre: g.tyre || this.pickT(),
          wear: 0,
          batt: 0.7,
          boost: 0,
          over: 0,
          cool: 0,
          best: 0,
          last: 0,
          lapT: 0,
          pit: 0,
          stops: 0,
          fin: 0,
          pen: 0,
          off: 0,
          form: (this.R() - 0.5) * 0.012,
          side: 0,
          off0: (this.R() - 0.5) * 0.16,
          react: (0.18 + this.R() * 0.3) * LX[o.level].react,
          hit: 0
        };
        c.prog = c.s - this.L;
        if (c.me) this.me = c;
        return c;
      });
      this.order = this.cars.slice();
      this.held = false;
      this.revs = 0;
      this.zone = 0;
      this.rev = 0;
      this.jump = 0;
      this.pitReq = '';
      this.stop = null;
      this.fast = { t: 1e9 };
      this.setup?.();
    }
    pickT() {
      return this.wet > 0.5 ? 'W' : 'SMMHS'[(this.R() * 5) | 0];
    }
    ev(e, p) {
      this.events.push({ e, ...p });
    }
    grip(c) {
      const T = PL.TYRES[c.tyre],
        w = c.wear;
      return (
        T.g *
          (1 - T.wet * this.wet) *
          (1 - 0.09 * Math.min(1, w) ** 2 - (w > 1 ? Math.min(0.22, (w - 1) * 0.7) : 0)) *
          (this.wet > 0.3 && !/[IW]/.test(c.tyre) ? 0.97 : 1) *
          (c.me ? 1 + (c.grip || 0) : 1) -
        0.045 * (c.dmg || 0)
      );
    }
    seg(s) {
      return Math.floor((((s % this.L) + this.L) % this.L) / DS) % this.tr.n;
    }
    step(dt, inp) {
      this.t += dt;
      const me = this.me;
      for (const c of this.cars) {
        c.ps = c.s;
        c.px = c.x;
      }
      if (this.phase === 'grid') return this.grid0(dt, inp);
      this.clock += dt;
      if (this.turn.length && this.clock > this.turn[0]) {
        this.turn.shift();
        this.rain = this.rain ? 0 : 1;
        this.ev('rain', { on: this.rain });
      }
      this.wet += cl(this.rain - this.wet, -dt / 14, dt / 9);
      if (this.stop) this.pitStep(dt, inp);
      this.incidents(dt);
      this.order.sort((a, b) => (a.fin && b.fin ? a.fin + a.pen - b.fin - b.pen : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog));
      this.order.forEach((c, i) => {
        c.pos = i + 1;
        c.ahead = this.order[i - 1];
      });
      for (const c of this.cars) {
        if (c.gone) continue;
        if (c.pit > 0) {
          c.pit -= dt;
          c.lapT += dt;
          if (c.pit <= 0) {
            c.pit = 0;
            c.v = 26;
            c.x = 0.8;
          }
          continue;
        }
        if (c === this.stop?.c) continue;
        c.spin ? this.driveSpin(c, dt) : c.me && !c.fin ? this.drive(c, dt, inp) : this.ai(c, dt);
        if (this.sc) this.hold(c, dt);
        this.move(c, dt);
      }
      this.contact();
      if (!this.quali && !me.fin && me.pos !== this.pp) {
        if (this.pp && this.clock > 3)
          this.ev('pos', { up: me.pos < this.pp, pos: me.pos, who: me.pos < this.pp ? this.order[me.pos] : this.order[me.pos - 2] });
        this.pp = me.pos;
      }
    }
    grid0(dt, inp) {
      this.lt += dt;
      const n = Math.min(5, Math.floor(this.lt / 0.75));
      if (n > this.lights) {
        this.lights = n;
        this.ev('light', { n });
      }
      this.throttle(dt, inp.hold);
      if (this.lt < this.outAt) return;
      this.lights = 0;
      this.phase = 'race';
      const me = this.me;
      {
        const f = this.revs,
          d = f < 0.55 ? 0.55 - f : f > 0.75 ? f - 0.75 : 0;
        me.launch = Math.max(0, 1.4 - d * 3.2);
        me.react = 0.12 + d * 0.8;
        this.ev('start', { d, hi: f > 0.75 });
      }
      this.ev('go');
    }
    // one stop: stand still, four taps
    pitStep(dt, inp) {
      const S = this.stop,
        c = S.c;
      c.lapT += dt;
      S.t += dt;
      if (S.ph === 'in') {
        if (S.t > 1.5 + (c.dmg > 0.3 ? 1.7 : 0)) {
          if (c.dmg) {
            c.dmg = 0;
            S.wing = 1;
          }
          S.ph = 'work';
          S.t = 0;
        }
        return;
      }
      if (S.ph === 'work') {
        S.time += dt;
        S.needle = 0.5 - 0.5 * Math.cos((S.time + S.off) * 4.4);
        if (S.wait > 0) {
          S.wait -= dt;
          if (S.wait <= 0 && S.done > 3) {
            S.ph = 'out';
            S.t = 0;
            c.tyre = S.next;
            c.wear = 0;
            c.stops++;
            this.ev('fresh', { time: S.time });
          }
          return;
        }
        if (inp.tap || S.time > 9) {
          const d = Math.abs(S.needle - 0.5),
            q = d < 0.075 ? 0 : d < 0.2 ? 1 : 2;
          S.wait = [0.12, 0.4, 0.95][q];
          S.marks[S.done] = q;
          S.done++;
          this.ev('wheel', { q });
        }
        return;
      }
      if (S.t > 1.1) {
        this.stop = null;
        c.v = 26;
        c.x = 0.8;
        c.pit = 0;
        this.ev('out');
      }
    }
    enterPit(c) {
      if (c.me) {
        this.stop = { c, t: 0, ph: 'in', time: 0, done: 0, marks: [], wait: 0, off: this.R() * 2, needle: 0, next: this.pitReq };
        this.pitReq = '';
        this.ev('pit');
      } else {
        c.pit = 5 + this.R() * 1.4 + (c.dmg > 0.3 ? 2 : 0);
        c.dmg = 0;
        c.stops++;
        c.tyre =
          this.wet > 0.6
            ? 'W'
            : this.wet > 0.22
              ? 'I'
              : (this.laps - c.lap) / this.scale < 0
                ? 'S'
                : (this.laps - c.lap) * this.scale > 6
                  ? 'H'
                  : (this.laps - c.lap) * this.scale > 4
                    ? 'M'
                    : 'S';
        c.wear = 0;
      }
    }
    drive(c, dt, inp) {
      const tr = this.tr,
        i = this.seg(c.s),
        k = tr.k[i],
        G = this.grip(c) * (c.dirt > 0 ? 0.86 : 1),
        wing = [-0.03, 0, 0.035][this.wing ?? 1],
        A = PL.A * (G + wing) ** 2,
        sp = Math.min(1, c.v / 20);
      if (this.stopOK === undefined) this.stopOK = 1;
      {
        const s = c.steer || 0,
          q = (Math.abs(inp.steer) > Math.abs(s) && inp.steer * s >= 0 ? 4.6 : 9) * dt;
        c.steer = s + cl(inp.steer - s, -q, q);
      } // builds up gently, lets go quickly
      if (c.react > 0) {
        c.react -= dt;
        return;
      }
      const rat = (c.v * c.v * Math.abs(k)) / A,
        dir = Math.sign(k); // rat 1 = the limit of grip
      let top = PL.VM + [3.2, 0, -2.4][this.wing ?? 1] + (c.pace || 0) - 2.4 * (c.dmg || 0),
        a = 1;
      const ah = this.near(c);
      c.slip = ah && ah.d < 26 && Math.abs(ah.c.x - c.x) < 0.26 && c.v > 40;
      if (c.slip) top += 3.5;
      c.can =
        !c.over && c.cool <= 0 && !this.sc && c.ahead && !c.ahead.pit && !c.ahead.gone && c.ahead.prog - c.prog < 70 && this.clock > 6;
      if (inp.over && c.can) {
        c.over = 3.5;
        c.cool = 20;
        this.ev('over');
      }
      c.cool -= dt;
      c.boost = inp.boost && c.batt > 0.02 && !c.over ? 1 : 0;
      if (c.over > 0) {
        c.over = Math.max(0, c.over - dt);
        top += 6.5;
        a = 1.45;
      } else if (c.boost) {
        top += 5;
        a = 1.35;
        c.batt = Math.max(0, c.batt - dt / 5.5);
      }
      {
        c.warn = 0;
        const A3 = A * 0.96;
        for (let j = 1; j < 30; j++) {
          const kk = Math.abs(tr.k[(i + j) % tr.n]);
          if (kk > 0.008 && c.v * c.v > A3 / kk + 2 * PL.BR * 0.9 * Math.max(0, j * DS - c.v * 0.24)) {
            c.warn = 1;
            break;
          }
        }
      } // time to brake, with a quarter of a second to react
      c.press = inp.brake ? Math.min(1, Math.max(0.2, c.press || 0) + dt * 1.45) : Math.max(0, (c.press || 0) - dt * 6);
      let brk = c.press;
      /* a tap is a light touch, holding builds to full in about half a second */ const H = HELP[this.help] || HELP.Off;
      let need = 0;
      if (H.p) {
        const A2 = A * H.g;
        for (let j = 1; j < 28; j++) {
          const kk = Math.abs(tr.k[(i + j) % tr.n]);
          if (kk < 0.008) continue;
          const d = Math.max(3, (j - 0.6) * DS - (c.s % DS));
          need = Math.max(need, (c.v * c.v - A2 / kk) / (2 * d) / PL.BR);
        }
        if (c.v * c.v * Math.abs(k) > A2) need = Math.max(need, 0.35);
        need = need > 0.55 ? Math.min(1, need * 1.1) * H.p : 0;
      }
      c.aid = (c.aid || 0) + cl(need - (c.aid || 0), -5 * dt, 7 * dt);
      brk = Math.max(brk, c.aid > 0.04 ? c.aid : 0);
      c.brk = brk;
      const grass = Math.abs(c.x) > 1.1;
      if (brk > 0.06) {
        c.v -= PL.BR * brk * (0.55 + 0.45 * Math.min(1, G)) * dt;
        c.batt = Math.min(1, c.batt + dt * 0.16 * brk);
      } else if (c.stun > 0) c.stun -= dt;
      else
        c.v +=
          (c.v < top
            ? PL.acc(c.v, top) * a * (c.pull || 1) * (c.launch !== undefined && this.clock < 3.2 ? 0.72 + c.launch * 0.42 : 1)
            : -9) * dt;
      c.batt = Math.min(1, c.batt + dt * 0.012);
      c.dirt = grass ? 1.2 : Math.max(0, (c.dirt || 0) - dt);
      if (grass) {
        if (c.v > 30) c.v -= 38 * dt;
        c.off += dt;
        if (c.off > 0.15 && !c.wasOff) {
          c.wasOff = 1;
          this.ev('grass');
        }
      } else {
        c.off = 0;
        c.wasOff = 0;
      }
      c.slide = Math.max(0, rat - 1);
      if (c.slide > 0) {
        c.v -= Math.min(11, c.slide * 22) * dt;
        c.wear += Math.min(1, c.slide) * dt * 0.05;
      }
      const push = -dir * (rat * 0.5 + Math.min(3.8, c.slide * 1.8 + Math.max(0, c.slide - 0.3) * 7)) * sp,
        turn = c.steer * 1.12 * sp * (grass ? 0.75 : 1) * (0.8 + 0.2 * Math.min(1.1, G));
      c.vx = push * (1 - (SH[this.steerHelp] || 0)) + turn;
      c.x += c.vx * dt;
      c.v = Math.max(c.v, this.clock > 2 ? 4 : 0);
      if (!this.quali && !this.pitReq && inp.pit) {
        /* handled by request() */
      }
    }
    request() {
      const o = ['', ...(this.wet > 0.2 || this.rain ? ['I', 'W', 'S', 'M', 'H'] : ['S', 'M', 'H'])];
      this.pitReq = o[(o.indexOf(this.pitReq) + 1) % o.length];
      return this.pitReq;
    }
    // the start: hold and the bar climbs, let go and it falls. The car leaves by itself when the lights go out, and the distance to the green box decides how well
    throttle(dt, on) {
      this.held = on;
      this.rv = cl((this.rv || 0) + ((on ? 0.62 : -0.62) - (this.rv || 0)) * Math.min(1, dt * 9), -0.62, 0.62);
      const f = (this.revs = cl(this.revs + this.rv * dt, 0, 1));
      if (f === 0 || f === 1) this.rv = 0;
      const z = f < 0.55 ? 0 : f <= 0.75 ? 1 : 2;
      if (z === 1 && this.zone !== 1) this.ev('green');
      this.zone = z;
    }
    near(c) {
      let b = null;
      for (const o of this.cars)
        if (o !== c && !o.pit && !o.gone && o !== this.stop?.c) {
          let d = (o.s - c.s) % this.L;
          if (d < -this.L / 2) d += this.L;
          if (d > this.L / 2) d -= this.L;
          if (d > 0 && d < 40 && (!b || d < b.d)) b = { c: o, d };
        }
      return b;
    }
    // which side to attack: the one with room, then the inside of the next corner
    gap(c, o) {
      let l = 0,
        r = 0;
      for (const q of this.cars)
        if (q !== c && q !== o && !q.pit && !q.gone) {
          let d = q.s - c.s;
          if (d < -this.L / 2) d += this.L;
          if (d > -5 && d < 18) {
            if (Math.abs(q.x - (o.x - 0.47)) < 0.34) l++;
            if (Math.abs(q.x - (o.x + 0.47)) < 0.34) r++;
          }
        }
      if (o.x < -0.4) l += 9;
      if (o.x > 0.4) r += 9;
      if (l !== r) return l < r ? -1 : 1;
      const a = this.tr.line[(this.seg(c.s) + 14) % this.tr.n];
      return Math.abs(a - o.x) > 0.1 ? Math.sign(a - o.x) : o.x > 0 ? -1 : 1;
    }
    ai(c, dt) {
      if (c.react > 0 && !c.fin) {
        c.react -= dt;
        return;
      }
      const tr = this.tr,
        i = this.seg(c.s),
        me = this.me,
        G = this.grip(c),
        ovr = PL.rate(c.car, c.ovr);
      let f = LV[this.level] - (97 - ovr) * GAP + c.form;
      if (c.me) f = 0.9;
      if (!me.fin && !c.fin && !this.quali) f += cl((me.prog - c.prog) / 500, -1, 1) * LX[this.level].band;
      const pr = tr.pr[i],
        corner = 1.22 - (0.3 * pr) / PL.VM,
        fg = f * (1 - (1.03 - G) * corner * (this.wet > 0.4 ? 0.62 : 1));
      let tv = pr * fg,
        tx = tr.line[(i + 2) % tr.n] + c.off0;
      if (this.clock < 5 && !this.quali) tx = c.x * 0.9 + tx * 0.1;
      const ag = AG[this.level],
        nr = this.sc ? null : this.near(c),
        race = !c.fin && !this.quali && this.clock > 3;
      let batt = 0;
      if (race && ag) {
        const bk = this.order[c.pos];
        batt = (nr && nr.d < 26) || (bk && c.prog - bk.prog < 14) ? 1 : 0;
        tv *= 1 + ag * (batt * LATE.fight + (c.lap < 2 ? LATE.first : 0)) * (c.nerve ||= 0.6 + this.R() * 0.8);
      }
      if (this.yellow && !this.sc) {
        const d = this.gapTo(this.yellow.c, c);
        if (d > 0 && d < 130) tv *= 0.93;
      }
      if (nr && nr.d < 30 && !c.fin) {
        const o = nr.c,
          dx = o.x - c.x;
        if (nr.d < 26 && Math.abs(dx) < 0.26 && c.v > 40) tv *= 1.022;
        if (Math.abs(o.x - tx) < 0.42 && (c.v > o.v - 2 || nr.d < 12)) {
          if (!c.side) c.side = ag ? this.gap(c, o) : o.x > 0 ? -1 : 1;
          tx = cl(o.x + c.side * 0.47, -0.86, 0.86);
          if (Math.abs(tx - o.x) < 0.38) tx = cl(o.x - c.side * 0.47, -0.86, 0.86);
        }
        if (nr.d < 11 - 3 * ag && Math.abs(dx) < 0.35) tv = Math.min(tv, o.v - (nr.d < 8.5 - 1.8 * ag ? 3 - 1.5 * ag : 0));
      } else c.side = 0;
      // rivals use their battery too: on straights, to attack or to keep someone behind
      if (!c.fin && pr > 70 && this.clock > 6) {
        const bh = this.order[c.pos],
          fight = (nr && nr.d < 40) || (bh && c.prog - bh.prog < 30);
        if (fight && c.batt > 0.05) {
          tv += 3.6 * BO[this.level];
          c.batt = Math.max(0, c.batt - dt / 6);
          c.boost = 1;
        } else c.boost = 0;
      } else c.boost = 0;
      if (c.brk) c.batt = Math.min(1, c.batt + dt * 0.14);
      if (!c.fin && !me.fin && !this.quali && LX[this.level].defend && this.clock > 6) {
        let d = (c.s - me.s) % this.L;
        if (d < 0) d += this.L;
        if (d > 5 && d < 24 && me.v > c.v - 1 && pr > 34) tx = cl(tx + (me.x - tx) * LX[this.level].defend, -0.8, 0.8);
      }
      if (c.fin) tv = Math.min(tv, 48);
      c.v += cl(tv - c.v, -50 * dt, (PL.acc(c.v, PL.VM + 10) * 1.1 + 1) * dt);
      c.v = Math.max(3, c.v);
      const m = (0.85 + 0.3 * ag * batt) * Math.min(1, c.v / 22) * dt;
      const w = cl((tx - c.x) * 3, -1, 1);
      c.steer = w;
      c.x += w * m;
      c.slide = 0;
      c.brk = tv < c.v - 1 ? 1 : 0;
    }
    move(c, dt) {
      const w = this.tr.wall - 0.19,
        L = this.L,
        a = c.s;
      if (Math.abs(c.x) > w) {
        c.x = Math.sign(c.x) * w;
        if (c.me && !c.fin && c.hit <= 0) {
          const q = Math.abs(c.vx || 0),
            big = q > 1.1 && c.v > 30,
            h = q > 0.25;
          if (big) {
            c.v = 13;
            c.stun = 0.7;
            c.wear += 0.05;
          } else c.v *= h ? 0.72 : 0.93;
          c.vx = 0;
          c.hit = 0.7;
          this.ev('wall', { h, big });
          if (big) this.damage?.(c, 0.7);
        }
      }
      if (c.me && !c.fin && Math.abs(c.x) >= w - 0.02) c.v = Math.max(8, c.v - 24 * dt);
      c.hit -= dt;
      const ds = c.v * dt;
      c.s += ds;
      c.prog += ds;
      c.lapT += dt;
      c.wear +=
        (ds / L / PL.TYRES[c.tyre].life) *
        this.scale *
        (c.me ? 1 - (c.save || 0) : 1) *
        (/[IW]/.test(c.tyre) ? 1 + (1 - this.wet) * 1.4 : 1);
      if (!c.fin && !c.spin && c.lap > 0 && !this.quali && a < L - 45 && c.s >= L - 45 && c.lap < this.laps) {
        if (c.me ? this.pitReq : this.wantPit(c)) this.enterPit(c);
      }
      if (c.s < L) this.split?.(c);
      else if (c.lap > 0) this.sector?.(c, 2, c.lapT - (c.sT || 0));
      if (c.s >= L) {
        c.s -= L;
        c.lap++;
        c.sT = 0;
        c.sq = 0;
        if (c.lap > 1) {
          c.last = c.lapT;
          if (!c.best || c.lapT < c.best) c.best = c.lapT;
          if (c.lapT < this.fast.t && !c.fin) {
            this.fast = { t: c.lapT, c };
            if (c.me && c.lap > 2) this.ev('fast');
          }
          if (c.me && !c.fin) this.ev('lap', { t: c.lapT, n: c.lap });
        }
        c.lapT = 0;
        if (c.lap > this.laps && !c.fin) {
          c.fin = this.clock;
          if (c.me) {
            this.phase = 'done';
            this.ev('fin');
          }
        } else if (c.me && c.lap === this.laps && this.laps > 1) this.ev('final');
      }
    }
    wantPit(c) {
      const left = this.laps - c.lap;
      if (left < 1) return false;
      const wetT = /[IW]/.test(c.tyre);
      if (c.dmg > 0.3) return true;
      if (this.sc && c.wear > 0.45 && left > 1) return this.iR() < 0.6;
      if (this.wet > 0.45 && !wetT) return this.R() < 0.75;
      if (this.wet < 0.15 && !this.rain && wetT) return this.R() < 0.75;
      const need = (left / PL.TYRES[c.tyre].life) * this.scale;
      return c.wear > 0.72 && c.wear + need > 1.12;
    }
    contact() {
      const me = this.me,
        A = this.cars;
      for (let i = 0; i < A.length; i++)
        for (let j = i + 1; j < A.length; j++) {
          const a = A[i],
            b = A[j];
          if (a.pit || b.pit || a.gone || b.gone || a.spin || b.spin || a === this.stop?.c || b === this.stop?.c) continue;
          let d = a.s - b.s;
          if (d > this.L / 2) d -= this.L;
          else if (d < -this.L / 2) d += this.L;
          const dx = a.x - b.x;
          if (Math.abs(d) > 5.4 || Math.abs(dx) > 0.34) continue;
          const side = 5.4 - Math.abs(d) > (0.34 - Math.abs(dx)) * 9,
            s = dx === 0 ? 1 : Math.sign(dx),
            pl = a.me || b.me;
          if (side) {
            const p = (0.34 - Math.abs(dx)) * 0.09;
            a.x += s * p * (a.me ? 0.6 : 1);
            b.x -= s * p * (b.me ? 0.6 : 1);
            if (pl) me.v -= 0.04;
          } else {
            const f = d > 0 ? a : b,
              r = d > 0 ? b : a,
              gap = 5.4 - Math.abs(d);
            if (r.v - f.v > (r.me ? 13 : 9) && this.crash) {
              const q = r.v - f.v;
              this.damage(r, cl((q - 4) / 18, 0.2, 0.8));
              if (q > 17 && !f.me && this.iR() < 0.14 * this.crash) this.lose(f, 'spin');
            }
            if (r.v > f.v) {
              const m = (r.v - f.v) * 0.3;
              r.v -= m;
              f.v += m * 0.5;
            }
            if (gap > 0.6) {
              r.v -= gap * 0.12;
              f.v += gap * 0.05;
            }
          }
          if (pl && me.hit <= 0 && !me.fin && this.clock > 1) {
            me.hit = 0.6;
            this.ev('touch', { side });
          }
        }
    }
    // cars still running when you finish keep their pace to the flag
    result() {
      const T = this.laps * this.L;
      return this.cars
        .map((c) => ({
          c,
          t: c.fin
            ? c.fin + c.pen
            : this.clock +
              Math.max(0.1, (T - c.prog) / (T / Math.max(20, this.laps * this.tr.lap)) / 1.04) +
              (c.pit || 0) +
              c.pen +
              (c.out && !c.fin ? 9000 : 0),
          out: c.out && !c.fin
        }))
        .sort((a, b) => a.t - b.t);
    }
  };
  // a quick result without driving: used for simulated races and qualifying
  PL.simTime = (track, d, R, wet = 0, lv = 'Normal') => {
    const tr = PL.track(track),
      ovr = PL.rate(d.car, d.ovr);
    return (tr.lap / (LV[lv] + 0.012 - (97 - ovr) * GAP + (R() - 0.5) * 0.016)) * (1 + wet * 0.16);
  };
})();
