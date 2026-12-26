// Life on the beach: how players move from pose to pose, sand, footprints, net, ball, sea, palms, birds and people.
(() => {
  const { Px, SV, BV, S, B, sideV, backV, gaitS, gaitB, shufS, shufB, dance, mix, canvas, css, hx, dk, lt, GX, GY, FW, FH, PM } = FV,
    { rect, line, disc, palm } = FV.u,
    TH = FV.TH,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    R = Math.random,
    PI = Math.PI,
    V = SL.View.prototype,
    CON = /^(serve|chest|thigh|set|shark|bike|head)$/,
    ease = (k, dt) => 1 - Math.exp(-k * dt);
  const fresh = () => {
    const im = new Px(FW, FH),
      [c, g] = canvas(FW, FH);
    return {
      im,
      c,
      g,
      v: null,
      face: 0,
      ph: R() * 6,
      ox: 0,
      oy: 0,
      gas: 0,
      was: '',
      lz: 0,
      sw: 0,
      hs: 0,
      lean: 0,
      kind: '',
      hold: 0,
      foot: 0,
      sq: 0,
      brush: 0,
      tr: []
    };
  };
  Object.assign(V, {
    awake() {
      this.A = this.m.p.map(fresh);
      this.prints = [];
      this.pits = [];
      this.nw = null;
      this.bsq = null;
      this.bo = null;
      this.zm = 1;
      this.zoom = 1;
      this.arc = [];
      this.vend = { x: -6, on: false, wait: 9 + R() * 10, a: fresh() };
      this.gulls = [0, 1, 2].map((i) => ({ x: R() * 700, y: 10 + i * 9 + R() * 6, v: 9 + R() * 8, p: R() * 6 }));
      this.boat = R();
      this.sand = [];
    },
    // the take in use, or null when the variations are off (options: moves)
    mv(a, k) {
      return this.opt.moves === 'Off' ? null : SL.Moves.take(a, this.fk(a, k), this);
    },
    // an action (attack, first pass, second pass) becomes the way it is done this time: foot, chest, head, shoulder...
    fk(a, k) {
      const b = k.replace(/[PF]$/, '');
      if (this.opt.moves === 'Off' || !SL.Moves.FORMS[b]) return k;
      return SL.Moves.form(a, b, this).q.k + k.slice(b.length);
    },
    // the ball is drawn a little higher when a head, shoulder or chest meets it. The real ball does not change
    lob(dt) {
      const m = this.m,
        n = m.n,
        o = this.bo || (this.bo = { n: null, to: 0, up: 0, out: 0 });
      if (n !== o.n) {
        o.out = m.phase === 'rally' && o.n && n ? o.up : 0;
        o.n = n;
        o.up = 0;
        o.fam =
          !n || this.opt.moves === 'Off' ? null : n.type === 'set' ? 'set' : n.type === 'rec' && m.fl && m.fl.z1 > 1.1 ? 'chest' : null;
      }
      let to = 0;
      if (o.fam && n.who && !n.leave && m.phase === 'rally') {
        const p = n.who,
          a = this.A[p.i],
          f = SL.Moves.form(a, o.fam, this),
          L = m.left();
        // out of reach: he will have to stretch, so he keeps to the original way
        if (f.i && L < 0.4 && (n.dive || Math.hypot(p.x - m.fl.x1, p.y - m.fl.y1) > 0.8 + L * 5))
          Object.assign(f, { i: 0, q: SL.Moves.FORMS[o.fam][0] });
        to = f.q.dz || 0;
      }
      o.up += (to - o.up) * ease(12, dt);
    },
    // what the scoreboard calls a winning attack: the one that was drawn
    why(e) {
      const s = e.who && e.kind === 'shark' && this.A[e.who.i].shot;
      return s === 'head' ? 'HEADER!' : s === 'vol' ? 'VOLLEY!' : e.why;
    },
    lobAt(t) {
      const o = this.bo,
        f = this.m.fl;
      if (!o || !f || this.m.phase !== 'rally') return 0;
      const u = cl(t / f.T, 0, 1);
      return o.up * u * u + o.out * (1 - u) * (1 - u);
    },
    // which pose a player is heading for, and how fast he gets there
    want(p, a) {
      const m = this.m,
        n = m.n,
        ps = p.pose,
        c = this.clk,
        L = m.left(),
        ral = m.phase === 'rally',
        C = m.phase === 'point' ? p.cele : null;
      if (p.pt > 0 && CON.test(ps)) {
        const t = this.mv(a, ps);
        return p.pt < p.pt0 * (t ? t.cut : 0.52) ? [ps + 'F', 15 * (t ? t.rate : 1)] : [ps, 34];
      }
      if (p.down > 0) return p.down > 0.26 ? ['dive', 26] : ['getup', 14];
      if (p.j) {
        const fire = m.fire[p.t] > 0,
          k = ral && n && n.who === p && n.type === 'att' ? (m.mine(p) ? (m.pressT !== null ? m.kind : null) : m.plan) : null,
          q = k === 'shark' ? (fire ? 'bike' : 'shark') : k === 'drop' ? 'shark' : 'head';
        const t = k && this.mv(a, q),
          e = t ? t.lead * t.t : 1;
        if (ral && n && n.type === 'att' && n.who === p && k && L < 0.3 * e)
          return L < 0.11 * e ? [q, 24] : [q + 'P', 16 * (t ? t.rate : 1)];
        return p.j.t < 0.07 ? ['load', 26] : ['jump', 13];
      }
      if (a.sq > 0) return ['land', 26];
      if (ral && n && n.who === p && p.sp < 4.6) {
        const w = n.type === 'rec' ? (m.fl.z1 > 1.1 ? 'chest' : 'thigh') : 'set',
          t = n.type === 'att' ? null : this.mv(a, w),
          e = t ? t.lead * t.t : 1,
          v = t ? t.rate : 1;
        if (n.type === 'rec' && !n.leave && L < 0.34 * e) return [w + (L < 0.09 ? '' : 'P'), L < 0.09 ? 24 : 12 * v];
        if (n.type === 'set' && L < 0.36 * e) return [L < 0.1 ? 'set' : 'setP', L < 0.1 ? 22 : 13 * v];
        if (n.type === 'att' && p.runup && L < 0.42) return ['load', 14];
      }
      if (m.phase === 'serve' && m.server === p && m.sv && m.sv.go) return ['servP', 16];
      if (C && C.at > 0) {
        if (C.kind === 'dance') return ['dance', 14];
        if (C.kind === 'five') return [C.at < 0.34 ? 'five' : C.at < 0.5 ? 'pump' : 'win', C.at < 0.5 ? 17 : 9];
        return [C.kind === 'pump' ? (C.at % 0.8 < 0.4 ? 'pump' : 'point') : C.kind, 11];
      }
      if (p.sp > 0.55) return ['go', 18];
      if (a.brush > 0 && !(ral && n && n.who === p)) return ['brush', 10];
      if (!ral && a.gas > 0.55 && m.server !== p) return ['tired', 5];
      return [ral ? 'ready' : 'idle', 9];
    },
    // one step of every body
    bodies(dt) {
      const m = this.m,
        sd = this.cam === 'Side',
        b = m.b,
        big = this.opt.anim !== 'Off';
      m.p.forEach((p, i) => {
        const a = this.A[i];
        if (m.n === a.n) return;
        a.n = m.n;
        if (m.n && m.n.who === p) a.seq = (a.seq || 0) + 1;
      });
      const up0 = this.bo ? this.bo.up : 0;
      this.lob(dt);
      this.fr = (this.fr || 0) + 1;
      for (const p of m.p) {
        const a = this.A[p.i],
          vx = p.vx,
          vy = p.vy,
          sp = p.sp || 0;
        // sprints across the picture show the player from the side, sprints away or towards us from behind or in front
        const run = p.sprint && sp > 1.4 && !p.j && !(p.pt > 0) && !(p.down > 0),
          across = sd ? Math.abs(vx) * 2.1 > Math.abs(vy) : Math.abs(vy) > Math.abs(vx) * 0.9;
        let kind = run
            ? across
              ? 'S'
              : 'B'
            : p.pose === 'knees' || p.pose === 'dance' || p.pose === 'five' || p.pose === 'hug'
              ? 'S'
              : sd
                ? 'S'
                : 'B',
          face =
            kind === 'S'
              ? sd
                ? p.face
                : run
                  ? vy > 0
                    ? 1
                    : -1
                  : p.pose === 'five' || p.pose === 'hug'
                    ? m.mate(p).y > p.y
                      ? 1
                      : -1
                    : 1
              : 1;
        if (!sd && kind === 'S' && !run && /dance|knees/.test(p.pose)) kind = 'B';
        a.hold -= dt;
        if (kind !== a.kind) {
          if (a.hold > 0 && a.kind && !CON.test(p.pose)) kind = a.kind;
          else {
            const o = a.kind;
            a.kind = kind;
            a.hold = 0.3;
            a.v = null;
            if (o) a.face = (kind === 'S' ? face : 1) * 0.35;
          }
        }
        const front = kind === 'B' ? (run ? (sd ? vy > 0 : vx < 0) : p.t === 1) : false,
          side = kind === 'S';
        a.front = front;
        // ground covered drives the legs, so feet do not slide
        const back = side && !p.sprint && (sd ? vx * p.face < -0.4 : false),
          sNorm = cl(sp / 5.4, 0, 1.1);
        a.ph += (back ? -1 : 1) * dt * sp * (p.sprint ? (PI * 2) / (1.15 + 0.95 * sNorm) : (PI * 2) / 0.95);
        const acc = side ? (sd ? vx : vy) * face : 0;
        a.lean += (cl(((acc - (a.pv || 0)) / Math.max(dt, 0.004)) * 0.55, -16, 16) - a.lean) * ease(9, dt);
        a.pv = acc;
        a.gas = cl(a.gas + (sp * 0.012 - 0.022) * dt * (sp > 2 ? 2.2 : 1) + (p.j && p.j.t < dt ? 0.07 : 0), 0, 1);
        // landings, starts, stops, foot strikes
        if (a.was === 'air' && !p.j) {
          a.sq = 0.15;
          this.puff(p.x, p.y, 12, 1.1);
          this.print(p, 0, 1);
          this.print(p, 1, 1);
        }
        a.was = p.j ? 'air' : '';
        if (p.j && p.j.t <= dt * 1.5) this.puff(p.x, p.y, 8, 0.8);
        a.sq -= dt;
        a.brush -= dt;
        if (p.down > 0) {
          if (!a.dv) {
            a.dv = 1;
            a.dx = p.x;
            this.puff(p.x + p.face * 0.5, p.y, 20, 1.4);
          }
          if (R() < dt * 40) this.puff(p.x + p.face * 0.4, p.y, 2, 0.8);
        } else if (a.dv) {
          a.dv = 0;
          a.brush = 1.5;
          this.pits.push({ x: (p.x + a.dx) / 2, y: p.y, w: 1.5, h: 0.3, t: 0 });
        }
        if (p.slide > 0 && R() < dt * 70) this.puff(p.x, p.y, 3, 0.9);
        if (p.slide > 0 && R() < dt * 30) this.pits.push({ x: p.x, y: p.y, w: 0.35, h: 0.16, t: 0 });
        if (a.brush > 0 && sp < 0.5 && !p.j && R() < dt * 16) this.grain(p, 0.55 + R() * 0.5);
        if (sp > 0.8 && !p.j && !(p.down > 0) && !(p.slide > 0)) {
          const st = Math.floor(a.ph / PI);
          if (st !== a.foot) {
            a.foot = st;
            this.print(p, st & 1);
            if (sp > 2.6 || p.sprint) this.kick(p, cl(sp / 5, 0.4, 1.2));
          }
        }
        const dsp = (sp - (a.psp || 0)) / Math.max(dt, 0.004);
        if (Math.abs(dsp) > 22 && sp > 1.6 && !p.j && R() < 0.5) this.kick(p, 1);
        a.psp = sp;
        let [k, rate] = this.want(p, a),
          T;
        const act = k.replace(/[PF]$/, '');
        k = this.fk(a, k);
        const tk = this.opt.moves === 'Off' ? null : SL.Moves.take(a, k, this),
          fo = tk && SL.Moves.FORMS[act] ? a.fm.q : null;
        const W = side ? SV : BV;
        if (k === 'go') {
          const s = p.sprint ? sNorm : cl(sp / 4, 0, 1);
          T =
            p.sprint || m.phase !== 'rally'
              ? side
                ? gaitS(a.ph, Math.min(1, s), a.lean)
                : gaitB(a.ph, Math.min(1, s))
              : side
                ? shufS(a.ph, s, a.lean * 0.6)
                : shufB(a.ph, s);
        } else if (k === 'dance') T = dance(this.clk + p.k * 0.12, side);
        else {
          if (!W[k]) k = k.replace(/[PF]$/, '');
          T = (W[k] || W.idle).slice();
          const br = Math.sin(this.clk * (k === 'tired' ? 7 : 2.6) + p.i * 1.7);
          if (/idle|ready|tired|sad|hands/.test(k)) {
            const g = k === 'tired' ? 3.2 : k === 'ready' ? 2 : 1.3;
            if (side) {
              T[0] += br * g;
              T[1] += br * g;
              T[3] -= br * g;
              if (k === 'ready') {
                const w = Math.sin(this.clk * 5 + p.i) * 3;
                T[5] += w;
                T[6] -= w;
                T[7] -= w;
                T[8] -= w;
              }
            } else {
              T[1] += br * g;
              T[3] += br * g;
              T[9] *= 1 + br * 0.006 * g;
              T[18] *= 1 + br * 0.008 * g;
            }
          }
          if (tk) SL.Moves.apply(T, k, tk, p, side);
          if (k === 'brush') {
            const w = Math.sin(this.clk * 22) * 13;
            side ? ((T[2] += w), (T[4] -= w)) : ((T[2] += w), (T[4] -= w));
          }
          if (k === 'win' || k === 'knees') {
            const w = Math.sin(this.clk * 12 + p.i) * 9;
            side ? ((T[1] += w), (T[2] += w), (T[4] += w)) : ((T[2] += w), (T[4] += w));
          }
        }
        a.k = k;
        if (!a.v || a.v.length !== T.length) a.v = T.slice();
        const hit = p.pt > 0 && p.pt0 - p.pt < dt * 1.5 && CON.test(p.pose);
        if (hit && p.pose === 'shark') a.shot = fo ? fo.k : 'shark';
        // hips lead and hands follow, so the body unwinds instead of moving as one piece
        if (tk && side && !hit) a.v = a.v.map((v, i) => v + (T[i] - v) * ease(rate * (SL.Moves.LAG[i] || 1), dt));
        else a.v = mix(a.v, T, hit ? 0.8 : ease(rate, dt));
        // a jump a little higher or lower, only in the drawing
        a.up = p.j && tk ? (a.up || 0) + (tk.lift - (a.up || 0)) * ease(14, dt) : (a.up || 0) * (1 - ease(12, dt));
        a.lift = p.j ? a.up * 4 * (p.j.t / p.j.dur) * (1 - p.j.t / p.j.dur) : 0;
        const df = (side ? face : 1) - a.face;
        if (!a.face) a.face = (side ? face : 1) * 0.1;
        else a.face = cl(a.face + Math.sign(df) * Math.min(Math.abs(df), dt * 20), -1, 1);
        // cloth and hair arrive late
        const pull = side
          ? cl(-acc * 0.95, -4, 4) + (p.j ? cl(p.z * 2, 0, 2) : 0)
          : Math.sin(a.ph) * sNorm * 2.2 + cl(-(sd ? 0 : vy) * 0.5, -2, 2);
        a.swv = (a.swv || 0) + ((pull - a.sw) * 150 - (a.swv || 0) * 13) * dt;
        a.sw = cl(a.sw + a.swv * dt, -5, 5);
        a.hs += (cl(pull * 0.42 + Math.sin(this.clk * 2.1 + p.i) * 0.35 * (big ? 1 : 0), -1.6, 1.6) - a.hs) * ease(10, dt);
        // eyes on the ball
        const [ex, ey] = this.P(p.x, p.y, p.d.cm / 100 + (p.z || 0)),
          bl = b.live ? this.P(b.x, b.y, b.z) : [ex + 60 * face, ey],
          dx = bl[0] - ex,
          dy = bl[1] - ey;
        a.gx = !b.live ? 0 : cl(dx / 40, -1, 1);
        a.gy = !b.live ? 0 : dy < -Math.abs(dx) * 0.3 - 6 ? -1 : dy > Math.abs(dx) * 0.35 + 14 ? 1 : 0;
        const l = a.look || (a.look = { ...p.d.look, num: p.d.num }),
          e = { sw: side ? a.sw : a.sw * 0.8, hs: side ? a.hs : a.hs, gx: a.gx, gy: a.gy },
          base = CON.test(k.replace(/[PF]$/, '')) || /^(nod|sho|vol)/.test(k) || k === 'dive' ? k.replace(/[PF]$/, '') : '';
        side ? sideV(a.im, this.kits[p.t], l, a.v, S[base] || {}, e) : backV(a.im, this.kits[p.t], l, a.v, front, B[base] || {}, e);
        if (fo && fo.at && a.im.ball) a.im.ball = a.im.ball.map((v, i) => v + fo.at[side ? 0 : 1][i]);
        if (tk && a.im.ball) a.im.ball = [a.im.ball[0] + tk.ball[0] + tk.bx * 0.8, a.im.ball[1] + tk.ball[1]];
        a.im.blit(a.g, 0, 0);
        // slide the body so that the foot, chest or head really meets the ball
        let w = 0,
          q = null;
        if (p.an && p.pt > 0) {
          if (a.an0 !== p.an) {
            a.an0 = p.an;
            a.anz = fo && fo.dz ? up0 : 0;
          }
          q = { ...p.an, z: p.an.z + a.anz };
          w = cl((p.pt / p.pt0) * 1.7, 0, 1);
        } else if (m.phase === 'rally' && m.n && m.n.who === p && m.fl && m.left() < 0.2 && base) {
          const f = m.fl;
          q = { x: f.x1, y: f.y1, z: f.z1 + (fo && fo.dz ? this.bo.up : 0) };
          w = 1 - m.left() / 0.2;
        }
        let wx = 0,
          wy = 0;
        if (q && a.im.ball) {
          const [X, Y, s] = this.P(p.x, p.y, p.z),
            c = this.P(q.x, q.y, q.z),
            z = s / PM;
          wx = cl(c[0] - (a.im.ball[0] - GX) * z * Math.sign(a.face || 1) - X, -30, 30) * w;
          wy = cl(c[1] - (a.im.ball[1] - GY) * z - Y, -26, 26) * w;
        }
        const kq = ease(q ? 26 : 9, dt);
        const mv = dt * 600;
        a.ox += cl((wx - a.ox) * kq, -mv, mv);
        a.oy += cl((wy - a.oy) * kq, -mv, mv);
        a.dy = a.oy - (a.lift || 0) * (1 - w);
        if (/^(shark|bike|vol)/.test(k) && a.im.foot) {
          const [X, Y, s] = this.P(p.x, p.y, p.z),
            z = s / PM;
          this.arc.push({
            x: X + a.ox + (a.im.foot[0] - GX) * z * Math.sign(a.face),
            y: Y + a.dy + (a.im.foot[1] - GY) * z,
            t: 0,
            f: m.fire[p.t] > 0 || /bike/.test(k),
            i: p.i
          });
        }
      }
      this.arc = this.arc.filter((q) => (q.t += dt) < 0.2);
    },
    man(g, p) {
      const a = this.A[p.i],
        [x, y, s] = this.P(p.x, p.y, p.z),
        k = s / PM,
        f = a.face || 1,
        w = Math.sign(f) * (0.62 + 0.38 * Math.abs(f));
      g.save();
      g.translate(Math.round(x + a.ox), Math.round(y + (a.dy || 0)));
      g.scale(w, 1);
      if (k === 1) g.drawImage(a.c, -GX, -GY);
      else g.drawImage(a.c, Math.round(-GX * k), Math.round(-GY * k), Math.round(FW * k), Math.round(FH * k));
      g.restore();
    },
    swoosh(g) {
      for (let i = 1; i < this.arc.length; i++) {
        const a = this.arc[i - 1],
          b = this.arc[i];
        if (a.i !== b.i || Math.hypot(a.x - b.x, a.y - b.y) > 40) continue;
        const o = 1 - b.t / 0.2,
          w = Math.max(1, Math.round(5 * o));
        line(g, [a.x, a.y], [b.x, b.y], b.f ? `rgba(255,${(120 + 110 * o) | 0},40,${0.75 * o})` : `rgba(255,255,255,${0.7 * o})`, w);
      }
    },
    // ---- sand
    puff(x, y, n, v = 1) {
      const t = TH[this.th],
        [a, b, s] = this.P(x, y),
        z = s / PM,
        c = this.sc || (this.sc = [t.sand2, css(lt(hx(t.sand), 0.45)), css(dk(hx(t.sand2), 0.86))]);
      for (let i = 0; i < n; i++)
        this.fx.push({
          k: 'd',
          x: a + (R() - 0.5) * 16 * z,
          y: b + (R() - 0.5) * 3,
          vx: (R() - 0.5) * 95 * v * z,
          vy: (-24 - R() * 62 * v) * z,
          t: 0,
          d: 0.32 + R() * 0.28,
          c: c[i % 3],
          z: R() < 0.4 ? 2 : 1,
          g: 210,
          fl: b + 2 + R() * 3
        });
    },
    kick(p, v) {
      const t = TH[this.th],
        [a, b, s] = this.P(p.x, p.y),
        z = s / PM,
        sd = this.cam === 'Side',
        d = sd ? -Math.sign(p.vx) * Math.min(1, Math.abs(p.vx) / 3) : -Math.sign(p.vy) * Math.min(1, Math.abs(p.vy) / 3),
        c = [t.sand2, css(lt(hx(t.sand), 0.45))];
      for (let i = 0; i < 3 + v * 5; i++)
        this.fx.push({
          k: 'd',
          x: a + d * 4 + (R() - 0.5) * 5,
          y: b - 1,
          vx: (d * (24 + R() * 58) + (R() - 0.5) * 22) * v * z,
          vy: (-22 - R() * 52) * v * z,
          t: 0,
          d: 0.26 + R() * 0.24,
          c: c[i & 1],
          z: R() < 0.35 ? 2 : 1,
          g: 220,
          fl: b + 1 + R() * 3
        });
    },
    grain(p, h) {
      const t = TH[this.th],
        [a, b, s] = this.P(p.x, p.y, h);
      this.fx.push({
        k: 'd',
        x: a + (R() - 0.5) * 12,
        y: b,
        vx: (R() - 0.5) * 14,
        vy: 4,
        t: 0,
        d: 0.5,
        c: t.sand2,
        z: 1,
        g: 150,
        fl: this.P(p.x, p.y)[1] + 1
      });
    },
    print(p, f, deep) {
      const a = Math.atan2(p.vy, p.vx),
        o = (f ? 1 : -1) * 0.11;
      this.prints.push({ x: p.x - Math.sin(a) * o, y: p.y + Math.cos(a) * o * 1.6, t: 0, h: Math.abs(p.vx) > Math.abs(p.vy), deep });
      if (this.prints.length > 260) this.prints.shift();
    },
    ground2(g, dt) {
      const t = TH[this.th],
        D = this.night ? '40,18,24' : this.th === 'gold' ? '96,42,34' : '120,72,24';
      this.prints = this.prints.filter((q) => (q.t += dt) < 16);
      for (const q of this.prints) {
        const [x, y, s] = this.P(q.x, q.y),
          z = s / PM,
          o = Math.min(1, (16 - q.t) / 7) * (q.deep ? 0.5 : 0.36),
          w = Math.max(2, Math.round((q.h ? 5 : 3) * z)),
          h = Math.max(1, Math.round((q.h ? 2 : 3) * z));
        g.fillStyle = `rgba(${D},${o})`;
        g.fillRect(Math.round(x - w / 2), Math.round(y), w, h);
        g.fillStyle = `rgba(255,244,214,${o * 0.55})`;
        g.fillRect(Math.round(x - w / 2), Math.round(y) + h, w, 1);
      }
      this.pits = this.pits.filter((q) => (q.t += dt) < 20).slice(-90);
      for (const q of this.pits) {
        const [x, y, s] = this.P(q.x, q.y),
          o = Math.min(1, (20 - q.t) / 8);
        if (this.cam !== 'Side' && q.w > 1) {
          disc(g, x, y, 0.24 * s, 0.34 * s, `rgba(${D},${0.32 * o})`);
          continue;
        }
        disc(g, x, y + 1, q.w * s * 0.5, q.h * s * 0.5, `rgba(${D},${0.3 * o})`);
        disc(g, x, y + 2 + q.h * s * 0.35, q.w * s * 0.42, Math.max(1, q.h * s * 0.2), `rgba(255,244,214,${0.4 * o})`);
      }
    },
    // ---- net and ball
    shakeNet(y, z, v) {
      this.nw = { y, z, v, t: 0 };
    },
    sag(y, z) {
      const q = this.nw;
      if (!q) return 0;
      return q.v * Math.exp(-((y - q.y) ** 2) / 2.4) * Math.cos(q.t * 19) * Math.exp(-q.t * 3.2) * (1 - 0.75 * cl((z - 1.3) / 0.9, 0, 1));
    },
    net(g) {
      const N = 2.2,
        P = (y, z) => {
          const d = this.sag(y, z);
          return this.cam === 'Side'
            ? this.P(8 + d, y, z)
            : (() => {
                const q = this.P(8, y, z);
                return [q[0], q[1] + d * 9];
              })();
        },
        sd = this.cam === 'Side',
        Y0 = sd ? -0.7 : -0.4,
        Y1 = sd ? 8.7 : 8.4,
        dy = sd ? 0.4 : 0.31,
        dz = sd ? 0.15 : 0.22;
      if (!this.nw) {
        const k = this.cam + this.w;
        if (!this.nc || this.nc.k !== k) {
          const [c, q] = canvas(this.w + 40, 260);
          q.translate(20, 0);
          this.nc = c;
          c.k = k;
          this.netDraw(q, P, Y0, Y1, dy, dz, N, 1);
        }
        g.drawImage(this.nc, -20, 0);
      } else this.netDraw(g, P, Y0, Y1, dy, dz, N, 8);
      if (!sd)
        for (const Y of [-0.5, 8.5]) {
          const p = this.P(8, Y);
          FV.post(g, p[0], p[1], p[2] * N + 4, 6);
        }
    },
    netDraw(g, P, Y0, Y1, dy, dz, N, n) {
      const ln = (z, c, w, ox = 0, oy = 0) => {
          for (let i = 0; i < n; i++) {
            const a = P(Y0 + ((Y1 - Y0) * i) / n, z),
              b = P(Y0 + ((Y1 - Y0) * (i + 1)) / n, z);
            line(g, [a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy], c, w);
          }
        },
        sd = this.cam === 'Side';
      if (n === 1) FV.u.poly(g, sd ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.1)', [P(Y0, N), P(Y1, N), P(Y1, N - 0.9), P(Y0, N - 0.9)]);
      const c = sd ? 'rgba(20,18,28,.7)' : 'rgba(20,18,28,.45)';
      for (let y = Y0; y <= Y1; y += dy) {
        const m = n > 1 ? P(y, N - 0.45) : null,
          a = P(y, N - 0.9),
          b = P(y, N);
        m ? (line(g, a, m, c, 1), line(g, m, b, c, 1)) : line(g, a, b, c, 1);
      }
      for (let z = N - 0.9; z < N; z += dz) ln(z, c, 1);
      ln(N, '#14121C', sd ? 7 : 6, -1, -1);
      ln(N, '#FFC917', sd ? 5 : 4);
      ln(N - 0.9, '#FFC917', 2);
    },
    ball(g) {
      const m = this.m,
        b = m.b,
        f = m.fl,
        sd = this.cam === 'Side',
        L = m.last || {},
        lob = f ? this.lobAt(f.t) : 0,
        [x, y, s] = this.P(b.x, b.y, b.z + lob),
        r = sd ? 5 : Math.max(3, Math.round(s * 0.145)),
        fire = L.kind === 'bike' || (L.p && m.fire[L.p.t] > 0);
      let ang = 0,
        st = 0;
      if (m.phase === 'rally' && f && f.fast) {
        const n = /shark|bike/.test(L.kind) ? 9 : 5;
        for (let i = n; i > 0; i--) {
          const t = f.t - i * 0.014;
          if (t > 0) {
            const [bx, by, bz] = m.at(t),
              [X, Y, z] = this.P(bx, by, bz + this.lobAt(t)),
              q = ((5.4 - i * (5 / n)) * z) / PM;
            disc(
              g,
              X,
              Y,
              Math.max(1, q),
              Math.max(1, q),
              fire
                ? `rgba(255,${200 - i * 14},40,${0.75 - i * 0.07})`
                : L.kind === 'shark'
                  ? `rgba(${190 - i * 10},240,255,${0.75 - i * 0.07})`
                  : `rgba(255,255,255,${0.6 - i * 0.1})`
            );
          }
        }
        if (fire && R() < 0.7)
          this.fx.push({
            k: 'd',
            x,
            y,
            vx: (R() - 0.5) * 30,
            vy: -R() * 20,
            t: 0,
            d: 0.3,
            c: R() < 0.5 ? '#FF8A1F' : '#FFD83A',
            z: 2,
            g: -20
          });
        const p0 = this.P(...m.at(Math.max(0, f.t - 0.03)));
        ang = Math.atan2(y - p0[1], x - p0[0]);
        st = cl(Math.hypot(y - p0[1], x - p0[0]) / 26, 0, 0.34);
      }
      const t = FV.ballTex(r, ((b.spin * 2) | 0) % 4);
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (this.bsq) {
        const q = this.bsq.t / 0.11;
        g.rotate(this.bsq.a);
        g.scale(1 - 0.42 * q, 1 + 0.34 * q);
      } else if (st > 0.08) {
        g.rotate(ang);
        g.scale(1 + st, 1 - st * 0.5);
        g.rotate(-ang);
      }
      g.drawImage(t, -Math.round(t.width / 2), -Math.round(t.height / 2));
      g.restore();
    },
    squash(a = 0) {
      this.bsq = { t: 0.11, a };
    },
    tickFx(dt) {
      if (this.nw && (this.nw.t += dt) > 1.5) this.nw = null;
      if (this.bsq && (this.bsq.t -= dt) <= 0) this.bsq = null;
      const L = this.m.last || {};
      if (this.m.phase === 'point' && this.m.b.live) {
        const b = this.m.b;
        if (!this.bz && b.z <= 0.12) {
          this.pits.push({ x: b.x, y: b.y, w: 0.42, h: 0.17, t: 0 });
          this.puff(b.x, b.y, 7, 0.7);
        }
        this.bz = b.z <= 0.12;
      } else this.bz = false;
    },
    // ---- the beach itself
    scenery() {
      const sd = this.cam === 'Side',
        w = this.w,
        dkp = this.th === 'gold' || this.night,
        l = sd
          ? [
              [130 + 18, 50],
              [130 + w - 34, 50],
              [40, 50],
              [w + 200, 50]
            ]
          : [
              [156, 44],
              [206, 32],
              [130 + w - 78, 36],
              [130 + w - 38, 46],
              [60, 40],
              [190 + w, 42]
            ];
      this.trees = l.map(([x, h], i) => ({ x, h, i }));
      this.tt = {};
      for (const { h } of this.trees)
        if (!this.tt[h])
          this.tt[h] = [-2, -1, 0, 1, 2].map((q) => {
            const [c, g] = canvas(72, h + 34);
            palm(g, 30, h + 30, h, 1.3, dkp, q);
            return c;
          });
      this.flg = this.kits.map((k) =>
        [0, 1, 2, 3].map((f) => {
          const [c, g] = canvas(16, 20);
          rect(g, '#14121C', 0, 0, 1, 20);
          for (let x = 0; x < 13; x++) {
            const y = 2 + Math.round(Math.sin(x * 0.55 - (f * PI) / 2) * 1.4 * (x / 12));
            rect(g, '#14121C', x + 1, y - 1, 1, 10);
            rect(g, css(k.j), x + 1, y, 1, 8);
            rect(g, css(k.t), x + 1, y + 3, 1, 2);
          }
          return c;
        })
      );
    },
    alive(g, X0) {
      const sd = this.cam === 'Side',
        c = this.clk,
        still = this.opt.anim === 'Off' ? 0 : 1,
        w = this.w,
        hz = sd ? 56 : 50,
        sh = sd ? 18 : 14,
        th = this.th,
        foam = th === 'agadir' ? '#7C8CD0' : th === 'gold' ? '#FFDDB0' : '#E6FAFC',
        o = Math.round(X0 * 0.5);
      g.save();
      g.translate(o, 0);
      for (let i = 0; i < 34; i++) {
        const r = (i * 37) % sh,
          u = Math.abs(Math.sin(i * 91.7) * 1e4) % 1,
          x = ((((u * (w + 260) + c * still * (3 + r * 0.7) * (i % 2 ? 1 : -0.6)) % (w + 260)) + w + 260) % (w + 260)) - 130,
          q = Math.sin(c * 1.7 * still + i * 1.9);
        if (q > -0.1) rect(g, foam, x, hz + 1 + r, 3 + q * (4 + r * 0.5), 1);
      }
      // a slow swell rolls in towards the stands
      for (let i = 0; i < 2; i++) {
        const q = (c * still * 0.13 + i * 0.5) % 1,
          y = hz + 2 + q * (sh - 3);
        g.fillStyle = foam;
        for (let x = -130; x < w + 130; x += 7) {
          const k = Math.sin(x * 0.045 + i * 2 + c * 0.6 * still);
          if (k > 0.1) g.fillRect(x | 0, (y + k) | 0, 7, q > 0.6 ? 2 : 1);
        }
      }
      const bx = ((this.boat * (w + 300) + c * still * 4) % (w + 300)) - 150,
        by = hz + 4 + Math.round(Math.sin(c * 1.3 * still));
      if (th === 'gold' || th === 'rio') {
        rect(g, '#14121C', bx - 9, by, 20, 4);
        rect(g, '#fff', bx - 8, by, 18, 2);
        rect(g, '#E8483A', bx - 7, by + 2, 16, 1);
        rect(g, '#14121C', bx, by - 15, 1, 15);
        for (let i = 0; i < 13; i++) {
          rect(g, '#fff', bx + 2, by - 14 + i, i * 0.62, 1);
          rect(g, '#FFC917', bx - 1 - i * 0.42, by - 14 + i, i * 0.42, 1);
        }
      } else {
        rect(g, '#14121C', bx - 13, by - 1, 28, 5);
        rect(g, th === 'agadir' ? '#39406E' : '#E8483A', bx - 12, by - 1, 26, 3);
        rect(g, '#14121C', bx + 3, by - 8, 9, 7);
        rect(g, '#fff', bx + 4, by - 7, 7, 6);
        rect(g, '#FFD83A', bx + 5, by - 5, 2, 2);
        rect(g, '#FFD83A', bx + 8, by - 5, 2, 2);
      }
      for (const q of this.gulls) {
        const x = ((q.x + c * still * q.v) % (w + 320)) - 160,
          y = q.y + Math.sin(c * 0.9 + q.p) * 3,
          f = still ? Math.sin(c * 9 + q.p * 3) * (Math.sin(c * 0.7 + q.p) > -0.2 ? 1 : 0.15) : 0.4,
          k = this.night ? '#AEB6E8' : '#fff';
        for (let i = 1; i <= 5; i++) {
          const h = y - (i < 3 ? i * f * 1.2 : (3 - (i - 3) * 0.6) * f * 1.2);
          rect(g, i > 3 ? '#4A4860' : k, x - i, h, 1, 1);
          rect(g, i > 3 ? '#4A4860' : k, x + i, h, 1, 1);
        }
        rect(g, k, x, y, 2, 1);
      }
      for (const t of this.trees) {
        const q = Math.sin(c * 1.1 * still + t.i * 1.7) + 0.5 * Math.sin(c * 2.7 * still + t.i),
          k = cl(Math.round(q * 1.5), -2, 2) + 2,
          s = this.tt[t.h][k];
        g.drawImage(s, t.x - 130 - 30, (sd ? 84 : 74) - t.h - 30);
      }
      g.restore();
      const n = Math.floor((w + 260) / 62),
        y0 = this.cy - 12;
      for (let i = 0; i < n; i++) {
        const x = -118 + i * 62 + ((i * 23) % 17),
          up = Math.max(this.fan[i % 2] || 0, 0.15);
        if (x < X0 - 16 || x > X0 + w) continue;
        g.drawImage(
          this.flg[i % 2][Math.floor(c * still * (5 + up * 6) + i * 1.3) & 3],
          x,
          y0 + ((i * 11) % (sd ? 22 : 4)) - Math.round(up * 3 * Math.abs(Math.sin(c * 6 + i)))
        );
      }
    },
    // sunshade and cooler in the far corners, and the man selling ice cream walks past now and then
    corner(g, X, left) {
      const [x, y, s] = this.P(X, -1.15),
        z = s / PM,
        c = [
          ['#E8483A', '#fff'],
          ['#18AFCB', '#FFC917']
        ][left ? 0 : 1],
        q = (a, b, w, h, k) => rect(g, k, x + a * z, y + b * z, Math.max(1, w * z), Math.max(1, h * z)),
        t = Math.sin(this.clk * 1.4 + X) * 0.8;
      disc(g, x + 3 * z, y, 24 * z, 4 * z, TH[this.th].sh);
      q(-1, -66, 3, 66, '#14121C');
      q(0, -65, 1, 65, '#fff');
      for (let i = 0; i < 13; i++) {
        const w = 27 * Math.sqrt(1 - ((12 - i) / 13) ** 2);
        q(-w - 1 + t, -74 + i, w * 2 + 3, 1, '#14121C');
        for (let k = -3; k < 4; k++) {
          const a = Math.max(-w, k * 8 - 4),
            b = Math.min(w, k * 8 + 4);
          if (b > a) q(a + t, -74 + i, b - a, 1, c[(k + 8) & 1]);
        }
      }
      q(-27 + t, -61, 55, 1, '#14121C');
      q(12, -10, 15, 10, '#14121C');
      q(13, -9, 13, 8, '#fff');
      q(13, -9, 13, 3, c[0]);
      q(-24, -4, 17, 4, '#14121C');
      q(-23, -3, 15, 2, c[1]);
    },
    vendor(dt) {
      const v = this.vend,
        m = this.m;
      if (!v.on) {
        if ((v.wait -= dt) < 0) {
          v.on = true;
          v.d = R() < 0.5 ? 1 : -1;
          v.x = v.d > 0 ? -5.5 : 21.5;
        }
        return;
      }
      v.x += v.d * 1.05 * dt;
      v.a.ph += (dt * 1.05 * PI * 2) / 1.15;
      if (v.x < -6 || v.x > 22) {
        v.on = false;
        v.wait = 22 + R() * 20;
      }
    },
    vendDraw(g) {
      const v = this.vend,
        sd = this.cam === 'Side',
        k = this.vk || (this.vk = FV.K({ j: '#FFFFFF', t: '#18AFCB', s: '#E8483A' })),
        z0 = gaitS(v.a.ph, 0.12);
      z0[3] = 18;
      z0[4] = 44;
      sideV(v.a.im, k, { cm: 174, skin: 3, hair: 1, style: 'short', beard: 1, b: 0.3 }, z0, {}, {});
      const im = v.a.im,
        hy = GY - 62;
      im.rect(GX - 6, hy - 3, GX + 3, hy + 1, '#0' ? [255, 255, 255] : 0);
      im.rect(GX + 3, hy + 1, GX + 8, hy + 1, [232, 72, 58]);
      im.rect(GX - 7, GY - 40, GX + 9, GY - 29, [250, 248, 240]);
      im.rect(GX - 7, GY - 40, GX + 9, GY - 38, [24, 175, 203]);
      im.rect(GX - 4, GY - 35, GX + 6, GY - 32, [255, 201, 23]);
      im.outline();
      im.blit(v.a.g, 0, 0);
      const [x, y, s] = sd ? this.P(v.x, -1.05) : this.P(17.6, v.x * 0.75 - 2),
        q = s / PM;
      disc(g, x, y + 1, 14 * q, 4 * q, TH[this.th].sh);
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.scale(v.d, 1);
      g.drawImage(v.a.c, -GX * q, -GY * q, FW * q, FH * q);
      g.restore();
    },
    // drama: the camera leans in while time slows down
    lens(g, dt) {
      this.zm += (this.zoom - this.zm) * ease(this.zoom > this.zm ? 7 : 4, dt);
      if (this.zm < 1.01) {
        this.zf = null;
        return;
      }
      const b = this.m.b,
        q = this.m.phase === 'point' && this.star ? this.P(this.star.x, this.star.y, 1.1) : this.P(b.x, b.y, b.z),
        f = this.zf || (this.zf = [q[0] - this.px, q[1] - this.py]),
        k = ease(6, dt);
      f[0] += (q[0] - this.px - f[0]) * k;
      f[1] += (q[1] - this.py - f[1]) * k;
      g.setTransform(this.zm, 0, 0, this.zm, -cl(f[0], 0, this.w) * (this.zm - 1), -cl(f[1], 30, 250) * (this.zm - 1));
    }
  });
})();
