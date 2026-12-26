// Everything that moves around the cars: smoke, sparks, spray, tyre marks, flags, marshals, fireworks, clouds, lightning, the safety car.
(() => {
  const V = PL.View.prototype,
    { INK, make, poly, disc, dk } = PL.art,
    H = 195,
    FX = 200,
    HW = PL.HW,
    DS = PL.DS,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    sn = (v) => Math.round(v * 2) / 2;
  const PUFF = new Map(),
    puff = (c, s) => {
      const k = c + s;
      let p = PUFF.get(k);
      if (!p) {
        p = make(s, s);
        const g = p.getContext('2d'),
          m = s / 2;
        disc(g, m, m, m, m, c);
        disc(g, m - s * 0.12, m - s * 0.14, m * 0.6, m * 0.55, PL.art.lt(c, 0.3));
        PUFF.set(k, p);
      }
      return p;
    },
    PS = [4, 8, 14, 24],
    pick = (w) => PS[w < 6 ? 0 : w < 11 ? 1 : w < 20 ? 2 : 3];
  const SPK = ['#FFF3B0', '#FFC23A', '#FF7A1A'],
    MAR = { a: '#FF7A1A', b: '#FF7A1A', c: '#FFFFFF', h: '#FFFFFF', key: 'marshal' };
  // s, x: place on the track. vs, vx, vh: speed along, across, up. z: size in picture dots one car length away. T: life
  V.add = function (o) {
    const p = this.parts;
    if (p.length > (this.low ? 90 : 230)) p.shift();
    p.push({ h: 0, vs: 0, vx: 0, vh: 0, g: 0, l: 0, T: 0.6, z: 8, gr: 0, a: 0.6, ...o });
  };
  V.mark = function (c, m, dt) {
    const M = this.marks,
      L = c.v * dt;
    for (const q of [-1, 1]) {
      const k = c.i * 4 + q,
        o = this.mk[k];
      if (o && this.t - o.t < 0.12 && o.len < 9) {
        o.len += L;
        o.x1 = c.rx + q * 0.135;
        o.t = this.t;
      } else {
        const n = (this.mk[k] = { s: c.rs + (m || 0), len: L, x0: c.rx + q * 0.135, x1: c.rx + q * 0.135, t: this.t });
        M.push(n);
        if (M.length > 150) M.shift();
      }
    }
  };
  V.bits = function (c, n) {
    const R = this.R,
      K = [c.t.a, c.t.b, '#23222E'];
    for (let i = 0; i < n; i++)
      this.add({
        k: 'bit',
        s: c.rs + 1 + R() * 2,
        x: c.rx + (R() - 0.5) * 0.3,
        h: 6 + R() * 10,
        vs: c.v * (0.6 + R() * 0.5),
        vx: (R() - 0.5) * 1.6,
        vh: 40 + R() * 90,
        g: 230,
        T: 0.9 + R() * 0.5,
        z: 3 + R() * 6,
        c: K[i % 3],
        a: 1
      });
    for (let i = 0; i < 10; i++) this.spark(c);
  };
  V.spark = function (c, m = 0) {
    const R = this.R;
    this.add({
      k: 'spark',
      s: c.rs + m,
      x: c.rx + (R() - 0.5) * 0.18,
      h: 2,
      vs: c.v * (0.62 + R() * 0.2),
      vx: (R() - 0.5) * 0.9,
      vh: 20 + R() * 85,
      g: 230,
      T: 0.25 + R() * 0.25,
      z: 2.4,
      c: SPK[(R() * 3) | 0],
      a: 1
    });
  };
  V.fxStep = function (dt) {
    dt = Math.min(dt, 0.05);
    const r = this.r,
      R = this.R,
      L = r.tr.L,
      P = this.parts,
      G = this.G,
      at = this.eye ? this.eye.s : r.me.rs,
      ab = this.cam === 'Above',
      m = ab ? -2.4 : -0.1,
      hit = (rate) => R() < rate * dt * (this.low ? 0.5 : 1);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.l += dt;
      if (p.l > p.T) {
        P.splice(i, 1);
        continue;
      }
      p.s += p.vs * dt;
      p.x += p.vx * dt;
      p.h += p.vh * dt;
      p.vh -= p.g * dt;
      if (p.h < 0) {
        p.h = 0;
        p.vh *= -0.35;
        p.vs *= 0.7;
      }
      p.z += p.gr * dt;
    }
    for (const c of r.cars) {
      if (c.pit > 0 || c.hide || c === r.stop?.c) continue;
      let d = (c.rs - at) % L;
      if (d < -L / 2) d += L;
      if (d > L / 2) d -= L;
      if (d < -8 || d > 95) continue;
      const v = c.v,
        on = Math.abs(c.rx) < 1.05,
        lx = (R() < 0.5 ? -1 : 1) * 0.135;
      if (c.spin?.kind === 'engine') {
        if (hit(c.gone ? 14 : 46))
          this.add({
            k: 'puff',
            s: c.rs + m,
            x: c.rx,
            h: 12,
            vs: v * 0.5,
            vh: 26,
            vx: (R() - 0.5) * 0.2,
            z: 12,
            gr: 26,
            T: 1.1,
            c: R() < 0.5 ? '#3A3846' : '#5A5868',
            a: 0.7
          });
      }
      if (c.gone) continue;
      const lock = c.me ? c.brk > 0.72 && c.press > 0.55 && v > 26 : c.brk && v > 52 && (c.i * 7 + ((c.rs / 60) | 0)) % 5 === 0,
        go = r.clock < 1.7 && !r.quali && v > 0.4 && v < 30 && r.phase === 'race',
        sl = c.slide > 0.06 && v > 12,
        sp = c.spin && v > 4;
      if (r.wet < 0.35 && on && (lock || go || sl || sp)) {
        if (hit(sp ? 70 : c.me && go && this.wheelspin ? 80 : go ? 26 : 42))
          this.add({
            k: 'puff',
            s: c.rs + m,
            x: c.rx + lx,
            h: 2,
            vs: v * 0.35,
            vh: 16,
            vx: (R() - 0.5) * 0.25,
            z: 9,
            gr: 30,
            T: 0.65,
            c: '#E4E4EC',
            a: 0.62
          });
        this.mark(c, m, dt);
      }
      if (on && r.wet < 0.3 && v > 70 && !c.spk && hit(this.night ? 0.55 : 0.32)) c.spk = 0.22;
      if (c.spk > 0) {
        c.spk -= dt;
        for (let i = 0; i < 2; i++) this.spark(c, m);
        if (c.spk <= 0) c.spk = 0;
      }
      if (c.dmg > 0.3 && v > 25 && hit(16)) this.spark(c, 1);
      if (r.wet > 0.15 && v > 15 && hit((c.me ? 16 : 34) * r.wet))
        this.add({
          k: 'puff',
          s: c.rs + m,
          x: c.rx + lx * 1.2,
          h: 3,
          vs: v * 0.5,
          vh: 26,
          vx: (R() - 0.5) * 0.35,
          z: 11,
          gr: 34,
          T: 0.7,
          c: '#C4D2E2',
          a: 0.4
        });
      if (!on && v > 8 && hit(48)) {
        const d2 = R() < 0.55;
        this.add(
          d2
            ? {
                k: 'puff',
                s: c.rs + m,
                x: c.rx + lx,
                h: 2,
                vs: v * 0.4,
                vh: 20,
                vx: (R() - 0.5) * 0.4,
                z: 10,
                gr: 30,
                T: 0.7,
                c: r.tr.T.street ? '#B4B6C4' : '#C2A878',
                a: 0.55
              }
            : {
                k: 'bit',
                s: c.rs + m,
                x: c.rx + lx,
                h: 4,
                vs: v * 0.6,
                vx: (R() - 0.5) * 0.8,
                vh: 50 + R() * 60,
                g: 230,
                T: 0.7,
                z: 3.5,
                c: r.tr.T.street ? '#8E90A0' : R() < 0.6 ? dk(G[1], 0.25) : '#7A5A38',
                a: 1
              }
        );
      }
    }
  };
  V.dot = function (p, x, y, k, z1) {
    const g = this.g,
      q = 1 - p.l / p.T,
      w = p.z * k;
    if (p.k === 'puff') {
      if (w < 1.5) return;
      g.globalAlpha = p.a * Math.min(1, q * 1.6);
      const im = puff(p.c, pick(w));
      g.drawImage(im, sn(x - w / 2), sn(y - w / 2), sn(w), sn(w));
      g.globalAlpha = 1;
    } else if (p.k === 'spark') {
      g.fillStyle = p.c;
      const s = Math.max(0.5, sn(w));
      g.fillRect(sn(x), sn(y), s, s);
      g.fillRect(sn(x - p.vx * 2 * k), sn(y + p.vh * 0.02 * k), s * 0.5, s);
    } else {
      const f = Math.abs(Math.sin(p.l * 14 + p.z));
      g.fillStyle = p.c;
      g.fillRect(sn(x - w / 2), sn(y - (w * f) / 2), Math.max(0.5, sn(w)), Math.max(0.5, sn(w * f)));
    }
    void z1;
  };
  // behind camera: one particle at distance d
  V.partB = function (p, d, P, fr, cx, mid) {
    const j = cl(Math.floor((d + fr) / DS), 0, P.length - 2),
      q = this.pt(j, cl((d + fr) / DS - j, 0, 1), this.pq || (this.pq = {})),
      y = q.y - p.h / q.z;
    if (y > (j > this.js + 1 ? P[j].clip : H) + 6) return;
    this.dot(p, mid + (FX * (q.o + p.x - cx)) / q.z, y, 1 / q.z);
  };
  // on the road, before cars: cloud shadows and tyre marks
  V.ground = function (P, base, fr, cx, mid) {
    const g = this.g,
      r = this.r,
      L = r.tr.L,
      NS = P.length - 1;
    if (!this.night && r.wet < 0.3)
      for (let j = this.js; j < NS; j++) {
        const p = P[j];
        if (!(p.y1 > p.y2)) continue;
        const s = p.i * DS;
        let a = 0;
        for (let i = 0; i < 4; i++) {
          let d = Math.abs(((((s - (i * L) / 4 - this.t * 7) % L) + L) % L) - 60);
          if (d < 52) a = Math.max(a, Math.min(1, (52 - d) / 15));
        }
        if (a > 0) {
          g.fillStyle = `rgba(24,28,60,${(0.17 * a).toFixed(3)})`;
          g.fillRect(0, p.y2 / 2, this.W, (p.y1 - p.y2) / 2);
        }
      }
    const A = {},
      B = {};
    for (const m of this.marks) {
      let d = (m.s - base) % L;
      if (d < 0) d += L;
      if (d > L / 2) d -= L;
      const e = d + m.len;
      if (e < 3.6 || d > 110) continue;
      const d0 = Math.max(3.5, d),
        j = Math.floor((d0 + fr) / DS),
        j1 = Math.min(NS - 1, Math.floor((e + fr) / DS));
      if (j >= NS || !(P[j].y1 > P[j].y2)) continue;
      this.pt(j, (d0 + fr) / DS - j, A);
      this.pt(j1, cl((e + fr) / DS - j1, 0, 1), B);
      if (A.y - B.y < 0.4) continue;
      const xa = mid + (FX * (A.o + m.x0 - cx)) / A.z,
        xb = mid + (FX * (B.o + m.x1 - cx)) / B.z,
        w = 7;
      g.globalAlpha = 0.55 * cl(1 - (this.t - m.t) / 45, 0, 1);
      g.fillStyle = '#26242E';
      g.beginPath();
      g.moveTo(xa - w / A.z, A.y);
      g.lineTo(xa + w / A.z, A.y);
      g.lineTo(xb + w / B.z, B.y);
      g.lineTo(xb - w / B.z, B.y);
      g.fill();
    }
    g.globalAlpha = 1;
  };
  // the sky: storm, lightning, fireworks, light beams, a TV helicopter
  V.sky = function (dt) {
    const g = this.g,
      r = this.r,
      W = this.W,
      t = this.t,
      done = r.phase === 'done',
      wet = r.wet;
    if (this.night) {
      g.globalAlpha = 0.09;
      for (const [x, k, c] of [
        [W * 0.22, 0.5, '#9FD8FF'],
        [W * 0.8, 0.37, '#FF9FE0']
      ]) {
        const a = Math.sin(t * k + x) * 60;
        poly(
          g,
          [
            [x - 2, 78],
            [x + 2, 78],
            [x + a + 26, 0],
            [x + a - 26, 0]
          ],
          c
        );
      }
      g.globalAlpha = 1;
      if (wet < 0.4) this.fireworks(t, r.phase === 'grid' || r.clock < 5 || done ? 5 : r.me.lap === r.laps ? 3 : 1, 34);
    } else if (done && r.me.pos <= 3) this.fireworks(t, 4, 34);
    if (!this.night && wet < 0.5) {
      const q = (t % 34) / 9;
      if (q < 1) {
        const x = sn(-34 + q * (W + 68)),
          y = sn(24 + Math.sin(t * 1.7) * 3);
        g.fillStyle = INK;
        g.fillRect(x - 11, y - 5, 22, 1);
        g.fillRect(x - 1, y - 5, 2, 3);
        g.fillRect(x - 17, y, 12, 2);
        g.fillRect(x - 18, y - 4, 2, 7);
        g.fillStyle = '#E22C2E';
        g.fillRect(x - 6, y - 2, 13, 7);
        g.fillStyle = '#BEE6FA';
        g.fillRect(x + 3, y - 1, 4, 3);
        g.fillStyle = INK;
        g.fillRect(x - 5, y + 7, 12, 1);
        if (((t * 24) | 0) & 1) {
          g.fillStyle = 'rgba(255,255,255,.7)';
          g.fillRect(x - 14, y - 5, 28, 1);
        }
      }
    }
    if (wet > 0.04) {
      g.fillStyle = `rgba(52,62,88,${(0.62 * wet).toFixed(3)})`;
      g.fillRect(0, 0, W, 90);
      g.globalAlpha = Math.min(1, wet * 1.2);
      for (let i = 0; i < 6; i++) {
        const x = sn(((i * 97 + t * (5 + (i % 3) * 2)) % (W + 140)) - 100),
          y = 2 + (i % 3) * 9;
        g.fillStyle = i % 2 ? '#3E485E' : '#4A556C';
        g.fillRect(x, y, 96, 9);
        g.fillRect(x + 14, y - 5, 62, 18);
      }
      g.globalAlpha = 1;
      if (wet > 0.7) {
        this.nx = this.nx || t + 4 + this.R() * 8;
        if (t > this.nx) {
          this.nx = t + 7 + this.R() * 11;
          this.bolt = { t, x: 30 + this.R() * (W - 60), k: (this.R() * 99) | 0 };
          this.onThunder?.();
        }
        const b = this.bolt;
        if (b && t - b.t < 0.28) {
          const q = t - b.t;
          if (q < 0.07 || (q > 0.12 && q < 0.17)) {
            g.fillStyle = 'rgba(235,240,255,.5)';
            g.fillRect(0, 0, W, 90);
          }
          const R = PL.rng(b.k);
          let x = b.x;
          g.fillStyle = '#FFFFFF';
          for (let y = 8; y < 78; y += 6) {
            const n = x + (R() - 0.5) * 14;
            g.fillRect(sn(Math.min(x, n)), y, Math.max(1.5, Math.abs(n - x)), 1.5);
            g.fillRect(sn(n), y, 1.5, 6);
            x = n;
          }
        }
      }
    }
  };
  const FLAGS = { yellow: ['#FFD83A'], green: ['#3CC85A'], chq: 0 };
  V.flag = function (x, y, w, h, kind) {
    const g = this.g,
      t = this.t,
      n = Math.max(3, Math.min(16, Math.round(w))),
      q = w / n;
    g.fillStyle = INK;
    g.fillRect(sn(x - w * 0.06), sn(y - h * 0.1), Math.max(0.5, w * 0.07), h * 1.9);
    for (let i = 0; i < n; i++) {
      const o = Math.sin(t * 11 - (i / n) * 5) * h * 0.13 * (0.3 + i / n);
      if (kind === 'chq')
        for (let k = 0; k < 4; k++) {
          g.fillStyle = (Math.floor((i / n) * 6) + k) & 1 ? INK : '#FFFFFF';
          g.fillRect(sn(x + i * q), sn(y + o + (k * h) / 4), q + 0.5, h / 4 + 0.5);
        }
      else {
        g.fillStyle = FLAGS[kind][0];
        g.fillRect(sn(x + i * q), sn(y + o), q + 0.5, h);
      }
    }
  };
  // people beside the track. Drawn from the side() loop of the behind camera
  V.folk = function (j, cx, mid, clip) {
    const P = this.P,
      a = P[j],
      r = this.r,
      tr = r.tr,
      i = a.i,
      n = tr.n,
      z = Math.max(3.3, a.d) / 7,
      g = this.g;
    if (z > 14) return;
    const q0 = this.pt(j, 0, this.fq || (this.fq = {})),
      at = (x) => mid + (FX * (q0.o + x - cx)) / z,
      man = (kit, pose, x, up, flip, s = 42) => {
        const im = PL.art.person(kit, pose, flip),
          h = s / z,
          w = (h * im.width) / im.height,
          y = q0.y - up / z;
        if (h < 3) return;
        g.drawImage(im, sn(x - w / 2), sn(y - h), w, h);
        return y - h;
      },
      last = r.me.lap >= r.laps || r.phase === 'done',
      D = tr.post[i];
    if (q0.y - 60 / z > clip) return;
    if (D) {
      const x = at(D * (tr.wall + 0.16)),
        Y = r.yellow;
      let f = '';
      if (Y) {
        const d = r.gapTo(Y.c, { s: i * DS });
        if (r.sc || (d > -20 && d < 170)) f = 'yellow';
      } else if (this.greenT > this.t) f = 'green';
      const top = man(MAR, f ? 2 : 1 + (i & 1) * 4, x, 14, D > 0 ? 1 : 0);
      if (f && top) this.flag(x + (D > 0 ? -34 : 6) / z, top - 18 / z, 28 / z, 18 / z, f);
    }
    if (last && !r.quali) {
      const k = n - i;
      if (k > 0 && k < 9) {
        const jump = r.phase === 'done' ? Math.abs(Math.sin(this.t * 7 + k * 1.9)) * 12 : Math.abs(Math.sin(this.t * 3 + k)) * 3;
        man({ ...r.me.t, h: undefined, key: undefined }, k % 2 ? 3 : 2, at(-tr.wall - 0.1), 16 + jump, 0, 46);
        if (k % 3 === 0) man({ ...r.me.t, h: undefined, key: undefined }, 2, at(-tr.wall - 0.24), 16 + jump * 0.6, 0, 46);
      }
      if (i === 0) {
        const x = at(-tr.wall + 0.06),
          y = q0.y - 150 / z;
        man(MAR, 3, x, 118, 0, 44);
        this.flag(x + 8 / z, y - 26 / z, 58 / z, 38 / z, 'chq');
      }
    }
  };
  // a road car with orange lights, seen from behind
  V.scB = function (x, y, z, clip) {
    const g = this.g,
      k = 74 / z / 100,
      r = (a, b, c, d, f) => {
        const X = sn(x + a * k),
          Y = sn(y - d * k),
          w = sn((c - a) * k),
          h = Math.min(sn((d - b) * k), clip - Y);
        if (w > 0 && h > 0) {
          g.fillStyle = f;
          g.fillRect(X, Y, w, h);
        }
      },
      on = ((this.t * 6) | 0) & 1;
    g.fillStyle = 'rgba(20,18,28,.45)';
    g.fillRect(sn(x - 48 * k), sn(y - 1), 96 * k, 2);
    r(-48, 0, -28, 20, INK);
    r(28, 0, 48, 20, INK);
    r(-50, 10, 50, 44, INK);
    r(-48, 12, 48, 42, '#C9CED8');
    r(-48, 30, 48, 34, '#9AA2B2');
    r(-36, 40, 36, 66, INK);
    r(-33, 42, 33, 63, '#C9CED8');
    r(-28, 44, 28, 60, '#2C3850');
    r(-46, 24, -30, 32, '#FF3C3C');
    r(30, 24, 46, 32, '#FF3C3C');
    r(-14, 14, 14, 24, '#FFFFFF');
    r(-26, 66, 26, 76, INK);
    r(-24, 67, -2, 75, on ? '#FFB01E' : '#7A4A10');
    r(2, 67, 24, 75, on ? '#7A4A10' : '#FFB01E');
    if (z < 5) {
      g.fillStyle = INK;
      g.font = `${Math.max(4, Math.round(9 * k * 1.4))}px Silkscreen,monospace`;
    }
  };
  V.scA = function (x, y, h, pm) {
    const g = this.g,
      L = Math.max(7, 5 * pm),
      w = L * 0.44,
      on = ((this.t * 6) | 0) & 1;
    g.save();
    g.translate(sn(x), sn(y));
    g.rotate(h);
    g.fillStyle = INK;
    g.fillRect(-L / 2 - 0.5, -w / 2 - 0.5, L + 1, w + 1);
    g.fillStyle = '#C9CED8';
    g.fillRect(-L / 2, -w / 2, L, w);
    g.fillStyle = '#2C3850';
    g.fillRect(-L * 0.22, -w * 0.38, L * 0.42, w * 0.76);
    g.fillStyle = on ? '#FFB01E' : '#FF6A00';
    g.fillRect(-L * 0.06, -w * 0.4, L * 0.1, w * 0.4);
    g.fillStyle = on ? '#FF6A00' : '#FFB01E';
    g.fillRect(-L * 0.06, 0, L * 0.1, w * 0.4);
    g.restore();
  };
  // air pulled off the car in front while you sit behind it
  V.wind = function (mid) {
    const g = this.g;
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 12; i++) {
      const q = (this.t * 2.6 + i * 0.37) % 1,
        s = i & 1 ? 1 : -1,
        x = mid + s * (16 + q * q * 62 + (i % 3) * 5),
        y = 92 + q * 74 + (i % 4) * 4;
      g.fillRect(sn(x), sn(y), 1 + q * 1.5, 3 + q * 9);
    }
  };
  // race winner: donuts in front of the stand
  V.winner = function (dt, o) {
    const g = this.g,
      W = this.W,
      t = (this.t += dt),
      m = W / 2,
      A = PL.art,
      n = this.night,
      S = n ? ['#100E2C', '#1A1442', '#301C5C'] : ['#54B4F0', '#80CEF6', '#B0E4FA'];
    for (let y = 0; y < 70; y++) {
      g.fillStyle = S[Math.min(2, (y / 22) | 0)];
      g.fillRect(0, y, W, 1);
    }
    this.fireworks(t, 6, 34);
    this.crowd(44, 50, t, n);
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 94, W, 14);
    g.fillStyle = '#E22C2E';
    for (let x = 0; x < W; x += 40) g.fillRect(x, 94, 20, 14);
    g.fillStyle = INK;
    g.fillRect(0, 93, W, 1);
    g.fillRect(0, 108, W, 1);
    g.fillStyle = n ? '#3A3A4C' : '#626270';
    g.fillRect(0, 109, W, 90);
    const a = (t * 300) % 360,
      w = (a * Math.PI) / 180,
      cx = m + Math.sin(t * 0.5) * 14,
      cy = 152;
    g.strokeStyle = '#2A2834';
    g.lineWidth = 2.5;
    for (const q of [30, 37]) {
      g.beginPath();
      g.ellipse(m, cy, q + 3, (q + 3) * 0.45, 0, 0, 6.3);
      g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const b = w - i * 0.15,
        q = i / 46;
      g.globalAlpha = 0.8 * (1 - q);
      disc(
        g,
        cx + Math.cos(b) * (38 + q * 26),
        cy + Math.sin(b) * (17 + q * 9) - q * 26,
        3 + q * 13,
        2.5 + q * 9,
        i % 2 ? '#F0F0F6' : '#CFCFDA'
      );
    }
    g.globalAlpha = 1;
    const im = A.top(60, (Math.round(((a + 118) % 360) / 5) * 5) % 360, o.t, 'S');
    g.drawImage(im, sn(cx + Math.cos(w) * 20 - im.width / 2), sn(cy + Math.sin(w) * 9 - im.height * 0.34), im.width, im.height * 0.68);
    const mate = { ...o.t, h: undefined, key: undefined };
    for (const [i, x] of [-178, -150, -122, 122, 150, 178].entries()) {
      const j = Math.abs(Math.sin(t * 6 + i * 1.4)) * 7;
      g.fillStyle = 'rgba(20,18,28,.4)';
      g.fillRect(sn(m + x - 8), 150, 16, 3);
      this.man(mate, i % 2 ? 3 : 2, m + x, 152 - j, 1, x > 0 ? 1 : 0);
    }
    this.confetti(t, 60, ['#FFD83A', '#FFFFFF', o.t.a, o.t.c]);
  };
})();
