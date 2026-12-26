// Draws the race. Camera "Behind" follows your car, camera "Above" looks down on the real track shape.
(() => {
  const { INK, mix, dk, lt, make, poly, disc, rgb } = PL.art,
    DS = PL.DS,
    H = 195,
    HW = PL.HW,
    FX = 200,
    D0 = 7,
    Q = 2,
    NEAR = 3.3,
    sn = (v) => Math.round(v * Q) / Q,
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const SKY = {
    day: ['#54B4F0', '#80CEF6', '#B0E4FA'],
    haze: ['#8CB4CE', '#A8C8DA', '#C8DEE6'],
    dusk: ['#5A3C8C', '#D0607C', '#FFB070'],
    night: ['#100E2C', '#1A1442', '#301C5C']
  };
  const GND = { grass: ['#4AA84A', '#3E9642'], dry: ['#8CB04A', '#7EA244'], sand: ['#DEC07A', '#D2B26C'], pave: ['#9A9CAA', '#8E90A0'] };
  const u32 = (h) => {
    const [r, g, b] = rgb(h);
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  };
  const P0 = {},
    P1 = {},
    SZ = [];
  for (let w = 3; w <= 150; w += w < 24 ? 1 : w < 60 ? 2 : 4) SZ.push(w);
  const fitW = (w) => {
    let b = SZ[0];
    for (const v of SZ) {
      if (v > w + 0.5) break;
      b = v;
    }
    return b;
  };
  const SC = [3.6, 1.15]; // map tiles: pixels per metre close by and far away
  const mips = (im) =>
    im.mip ||
    (im.mip = [
      im,
      ...[2, 4, 8, 16].map((d) => {
        const c = make(im.width / d, 64),
          g = c.getContext('2d');
        g.drawImage(im, 0, 0, c.width, 64);
        if (d > 4) {
          const s = make(c.width, 16),
            q = s.getContext('2d');
          q.drawImage(c, 0, 0, c.width, 16);
          g.drawImage(s, 0, 0, c.width, 64);
        }
        return c;
      })
    ]);
  PL.View = class {
    constructor(el) {
      this.c = make(422, H);
      this.g = this.c.getContext('2d');
      el.appendChild(this.c);
      this.R = PL.rng(9);
      this.W = 422;
    }
    size(w) {
      w = Math.round(w);
      if (w === this.W && this.road) return;
      this.W = w;
      const c = this.c;
      c.width = w * Q;
      c.height = H * Q;
      this.g.setTransform(Q, 0, 0, Q, 0, 0);
      this.g.imageSmoothingEnabled = false;
      this.rc = make(w * Q, H * Q);
      this.rg = this.rc.getContext('2d');
      this.road = this.rg.createImageData(w * Q, H * Q);
      this.px = new Uint32Array(this.road.data.buffer);
    }
    // where every car is between two steps of the simulation, so motion is smooth at any screen rate
    pose(a) {
      const L = this.r.tr.L;
      for (const c of this.r.cars) {
        let d = c.s - (c.ps ?? c.s);
        if (d < -L / 2) d += L;
        const j = Math.abs(d) > 12;
        c.rs = j ? c.s : ((c.ps ?? c.s) + d * a + L) % L;
        c.rx = j ? c.x : (c.px ?? c.x) + (c.x - (c.px ?? c.x)) * a;
      }
    }
    start(race, cam) {
      this.r = race;
      this.cam = cam;
      const T = race.tr.T,
        n = T.sky === 'night',
        wetk = 0;
      void wetk;
      this.pan = 0;
      this.shake = 0;
      this.parts = [];
      this.tiles = [new Map(), new Map()];
      this.hd = undefined;
      this.cxs = undefined;
      this.warm = null;
      this.c.style.transform = '';
      this.t = 0;
      this.night = n;
      this.jolt = 0;
      this.marks = [];
      this.mk = {};
      this.eye = null;
      this.cheer = 0;
      this.greenT = 0;
      this.nx = 0;
      this.bolt = null;
      this.wheelspin = 0;
      this.rep = 0;
      const f = (c) => (n ? dk(c, 0.55) : T.sky === 'dusk' ? mix(c, '#7A3C6C', 0.28) : c),
        G = GND[T.ground].map(f),
        rd = f('#626270'),
        rd2 = f('#5A5A68');
      this.p = {
        g: G.map(u32),
        r: [rd, rd2].map(u32),
        rl: [dk(rd, 0.15), dk(rd2, 0.15)].map(u32),
        k: [u32(n ? '#D42A34' : '#E22C2E'), u32('#FAFAFA')],
        w: u32('#F5F5F5'),
        ink: u32(INK)
      };
      this.G = G;
      this.lv = Array.from({ length: 9 }, (_, i) => {
        const f = i / 8,
          m = (a, b) => {
            const c = mix(a, b, 0.5);
            return [u32(mix(a, c, f)), u32(mix(b, c, f))];
          };
        return {
          g: m(G[0], G[1]),
          r: m(rd, rd2),
          rl: m(dk(rd, 0.15 * (1 - f)), dk(rd2, 0.15 * (1 - f))),
          k: m(n ? '#D42A34' : '#E22C2E', '#FAFAFA')
        };
      });
      this.wl = [
        ['#FAFAFA', n ? '#C81E3C' : '#E22C2E'],
        ['#FAFAFA', '#1E50BE']
      ].map(([a, b]) =>
        Array.from({ length: 9 }, (_, i) => {
          const c = mix(a, b, 0.5);
          return [a, b].map((q) => {
            const v = mix(q, c, i / 8);
            return [v, dk(v, 0.25)];
          });
        })
      );
      this.rdc = rd;
      this.back = this.panorama(T, n);
      this.fc = u32(mix(G[0], SKY[T.sky][2], 0.18));
    }
    panorama(T, n) {
      const w = 900,
        c = make(w, 100),
        g = c.getContext('2d'),
        S = SKY[T.sky],
        R = PL.rng(T.name.length * 71 + 3),
        sky = (y) => S[cl(Math.floor((y - 6) / 26), 0, 2)];
      for (let y = 0; y < 100; y++) {
        g.fillStyle = sky(y);
        g.fillRect(0, y, w, 1);
      }
      if (n)
        for (let i = 0; i < 90; i++) {
          g.fillStyle = i % 4 ? '#8C86C0' : '#FFFFFF';
          g.fillRect((R() * w) | 0, (R() * 50) | 0, 1, 1);
        }
      else {
        disc(g, 330, 24, 13, 13, T.sky === 'dusk' ? '#FFE08C' : '#FFE260');
        if (T.sky !== 'dusk')
          for (let i = 0; i < 9; i++) {
            const x = (i * 100 + R() * 50) | 0,
              y = (12 + R() * 34) | 0,
              l = (26 + R() * 24) | 0;
            g.fillStyle = '#FFFFFF';
            g.fillRect(x, y, l, 5);
            g.fillRect((x + l * 0.2) | 0, y - 4, (l * 0.5) | 0, 5);
          }
      }
      const hill = (a, b, col, f) => {
          g.fillStyle = col;
          for (let x = 0; x < w; x++) {
            const q = (x / w) * 6.283,
              y = a + b * (Math.sin(q * f) * 0.5 + Math.sin(q * (f * 2 + 1) + 1) * 0.3 + Math.sin(q * (f * 5) + 2) * 0.2);
            g.fillRect(x, Math.round(y), 1, 100);
          }
        },
        ts = (x) => (T.sky === 'dusk' ? mix(x, '#7A3C6C', 0.35) : n ? dk(x, 0.55) : x);
      const city = (lo, hi, col, win) => {
        let x = 0;
        while (x < w) {
          const q = (6 + R() * 11) | 0,
            h = (lo + R() * (hi - lo)) | 0;
          g.fillStyle = R() < 0.5 ? col : dk(col, 0.12);
          g.fillRect(x, 78 - h, q, h + 22);
          if (win)
            for (let y = 78 - h + 2; y < 78; y += 3)
              for (let i = x + 1; i < x + q - 1; i += 3)
                if (R() < 0.5) {
                  g.fillStyle = win[(R() * win.length) | 0];
                  g.fillRect(i, y, 1, 1);
                }
          x += q + ((R() * 4) | 0);
        }
      };
      const B = T.back,
        W3 = ['#FFD85A', '#78DCFF', '#FF78BE'],
        gr = ts(GND[T.ground][1]);
      if (B === 'city') {
        city(6, 30, n ? '#2C2658' : T.sky === 'dusk' ? '#6A3C7C' : '#8CB2D2', n ? W3 : T.sky === 'dusk' ? ['#FFD85A'] : 0);
        if (!n) hill(72, 6, ts('#3A8C48'), 2);
      } else if (B === 'neon') {
        city(14, 58, '#2A1850', ['#FF4AB4', '#46E0FF', '#FFE04A', '#FFFFFF']);
      } else if (B === 'hills') {
        hill(58, 14, ts('#6CA088'), 2);
        hill(69, 9, ts('#4C9050'), 3);
      } else if (B === 'alps') {
        hill(42, 28, ts('#8CA4C0'), 3);
        hill(64, 14, ts('#2E7850'), 2);
      } else if (B === 'dunes') {
        hill(66, 9, ts('#D8B878'), 2);
        hill(72, 5, ts('#C4A062'), 4);
      } else if (B === 'sea') {
        hill(56, 20, ts('#8C9CB4'), 1);
        city(4, 16, ts('#F0DCC0'), 0);
        g.fillStyle = ts('#2E8CC8');
        g.fillRect(0, 70, w, 30);
        g.fillStyle = '#FFFFFF';
        for (let i = 0; i < 26; i++)
          poly(
            g,
            [
              [i * 35 + 4, 76],
              [i * 35 + 9, 64],
              [i * 35 + 11, 76]
            ],
            '#FFFFFF'
          );
      } else if (B === 'palms') {
        city(5, 26, '#A0C8DC', 0);
        hill(73, 4, ts('#4C9C5C'), 5);
      } else {
        hill(62, 12, ts('#4C8C64'), 2);
      }
      if (B === 'forest' || B === 'trees' || B === 'alps')
        for (let x = 0; x < w; x += 7) disc(g, x + 3, 73 + R() * 3, 5, 6, ts(R() < 0.5 ? '#26704A' : '#2E8052'));
      g.fillStyle = gr;
      g.fillRect(0, 77, w, 23);
      return c;
    }
    bump(n) {
      this.shake = Math.max(this.shake, n);
    }
    draw(dt, o = {}) {
      const r = this.r;
      if (!r) return;
      this.t += dt;
      this.pose(o.a ?? 1);
      this.prep(r.phase === 'grid' ? 5 : 1.2);
      if (r.stop && r.stop.ph) this.pit(dt);
      else {
        this.fxStep(dt);
        this.cheer = Math.max(0, this.cheer - dt * 0.45);
        if (this.cam === 'Above') this.above(dt);
        else this.behind(dt);
      }
      if (0) void 0;
      this.shake = Math.max(0, this.shake - dt * 3);
      const k = this.shake * (o.shake || 0),
        T =
          k > 0.02
            ? `translate(${(Math.sin(this.t * 71) * 5 * k).toFixed(1)}px,${(Math.sin(this.t * 93 + 1) * 4 * k).toFixed(1)}px) scale(${(1 + 0.02 * k).toFixed(3)})`
            : '';
      if (T !== this.tf) {
        this.tf = T;
        this.c.style.transform = T;
      }
      if (r.wet > 0.05) this.rain(r.wet);
    }
    // draws car pictures and map tiles ahead of time, a few milliseconds per frame, so nothing stalls mid race
    prep(ms) {
      if (!this.warm) {
        const J = [],
          r = this.r,
          seen = new Set();
        for (const c of r.cars)
          for (const q of [c.tyre]) {
            const k = c.t.i + q + (c.me ? 'm' : '');
            if (seen.has(k)) continue;
            seen.add(k);
            for (const w of SZ) J.push(() => PL.art.rear(w, c.t, w < 22 ? 'M' : q, 0));
          }
        for (const s of [-1, -0.5, 0.5, 1]) for (const w of [64, 66, 68, 70, 72]) J.push(() => PL.art.rear(fitW(w), r.me.t, r.me.tyre, s));
        const TT = new Set(
          r.tr.obj
            .flat()
            .map((o) => o.t)
            .filter((t) => /tree|pine|palm/.test(t))
        );
        for (const t of TT) for (const w of SZ) J.push(() => PL.art.tree(t, w, this.night ? 1 : 0));
        J.push(
          () => mips(PL.art.stand(this.night)),
          () => mips(PL.art.house(this.night ? (r.tr.T.back === 'neon' ? 'neon' : 'night') : 'day'))
        );
        const tr = r.tr,
          keys = [new Set(), new Set()];
        for (let i = 0; i < tr.n; i += 2) {
          const q = (r.seg(r.me.s) + i) % tr.n;
          for (const l of [1, 0]) {
            const Z = 96 / SC[l],
              R = l ? 1 : 1;
            const a = Math.floor(tr.x[q] / Z),
              b = Math.floor(tr.y[q] / Z);
            for (let x = -R; x <= R; x++)
              for (let y = -R; y <= R; y++) {
                const k = (a + x + 500) * 1000 + b + y + 500;
                if (!keys[l].has(k)) {
                  keys[l].add(k);
                  J.push(() => this.tileAt(l, a + x, b + y));
                }
              }
          }
        }
        this.warm = J;
        this.wi = 0;
      }
      const t = performance.now();
      while (this.wi < this.warm.length && performance.now() - t < ms) this.warm[this.wi++]();
    }
    rain(w) {
      const g = this.g,
        n = Math.round((this.W / 2.6) * w);
      g.fillStyle = `rgba(40,54,84,${0.2 * w})`;
      g.fillRect(0, 0, this.W, H);
      g.fillStyle = '#BED0E4';
      const ab = this.cam === 'Above' && !this.r.stop;
      for (let i = 0; i < n; i++) {
        const x = (this.R() * this.W) | 0,
          y = (this.R() * H) | 0;
        if (ab) g.fillRect(x, y, 1, 1 + (i % 2));
        else {
          g.fillRect(x, y, 1, 3);
          g.fillRect(x - 1, y + 3, 1, 3);
        }
      }
    }
    // ---- behind the car
    behind(dt) {
      const r = this.r,
        tr = r.tr,
        me = this.eye || r.me,
        CH = me.h || 100,
        g = this.g,
        W = this.W,
        mid = W / 2,
        hor = 78,
        n = tr.n,
        L = tr.L,
        base = (((me.rs - D0) % L) + L) % L,
        i0 = Math.floor(base / DS) % n,
        fr = base - i0 * DS,
        NS = 92;
      if (this.cxs === undefined) this.cxs = me.rx;
      this.cxs += (me.rx - this.cxs) * (1 - Math.exp(-dt * 16));
      const cx = this.cxs * 0.9,
        e0 = tr.e[i0] + ((tr.e[(i0 + 1) % n] - tr.e[i0]) * fr) / DS;
      this.pan += tr.kv[r.seg(me.rs)] * me.v * dt * 260;
      const bw = this.back.width,
        bx = ((sn(this.pan) % bw) + bw) % bw;
      for (let x = -bx; x < W; x += bw) g.drawImage(this.back, x, hor - 78);
      this.sky(dt);
      // the bend is measured from the exact camera position, not from the start of a 5 m piece
      const P = this.P || (this.P = []);
      let th = tr.kv[i0] * (DS - fr),
        off = (tr.kv[i0] * (DS - fr) ** 2) / 2;
      for (let j = 0; j <= NS; j++) {
        const i = (i0 + j) % n,
          o = P[j] || (P[j] = {});
        if (j === 0) o.o = (tr.kv[i] * fr * fr) / 2 / HW;
        else {
          if (j > 1) {
            const k = tr.kv[(i0 + j - 1) % n];
            off += th * DS + (k * DS * DS) / 2;
            th += k * DS;
          }
          o.o = off / HW;
        }
        o.i = i;
        o.d = j * DS - fr;
        o.e = tr.e[i];
      }
      const pt = (j, t, out) => {
        const a = P[j],
          b = P[j + 1],
          d = a.d + DS * t;
        out.z = d / D0;
        out.o = a.o + (b.o - a.o) * t - ((tr.kv[a.i] * DS * DS) / 2 / HW) * t * (1 - t);
        out.y = hor + (CH - ((a.e + (b.e - a.e) * t - e0) / HW) * FX) / out.z;
        return out;
      };
      this.pt = pt;
      let js = 0;
      while (P[js + 1].d <= NEAR + 0.02) js++;
      this.js = js;
      const px = this.px,
        w2 = W * Q,
        h2 = H * Q,
        pal = this.p,
        A = {},
        B = {};
      px.fill(0);
      let max = h2;
      for (let j = js; j < NS; j++) {
        const t0 = j === js ? Math.max(0, (NEAR - P[j].d) / DS) : 0;
        pt(j, t0, A);
        pt(j, 1, B);
        P[j].t0 = t0;
        P[j].clip = max / Q;
        const y1 = Math.min(max, Math.ceil(A.y * Q)),
          y2 = Math.max(0, Math.ceil(B.y * Q));
        P[j].y1 = y1;
        P[j].y2 = y2;
        if (y2 >= y1) continue;
        const i = P[j].i,
          lv = this.lv[cl(Math.round((A.z - 4) / 2.6), 0, 8)],
          gb = lv.g[(i >> 2) & 1],
          rd = lv.r[(i >> 2) & 1],
          rl = lv.rl[(i >> 2) & 1],
          kb = lv.k[i & 1],
          fin = i === 0,
          a = P[j],
          b = P[j + 1],
          kq = (tr.kv[i] * DS * DS) / 2 / HW,
          l0 = tr.line[i],
          l1 = tr.line[(i + 1) % n],
          gridOn = i >= n - 40 && (r.phase === 'grid' || r.clock < 14),
          hy = B.y - A.y || -1;
        for (let y = y2; y < y1; y++) {
          const v = cl(((y + 0.5) / Q - A.y) / hy, 0, 1),
            iz = (1 - v) / A.z + v / B.z,
            z = 1 / iz,
            t = cl((z * D0 - a.d) / DS, 0, 1),
            x = (mid + (FX * (a.o + (b.o - a.o) * t - kq * t * (1 - t) - cx)) / z) * Q,
            w = (FX / z) * Q,
            o = y * w2,
            L0 = cl(Math.round(x - w * 1.13), 0, w2),
            L1 = cl(Math.round(x - w), 0, w2),
            L2 = cl(Math.round(x - w * 0.965), 0, w2),
            R2 = cl(Math.round(x + w * 0.965), 0, w2),
            R1 = cl(Math.round(x + w), 0, w2),
            R0 = cl(Math.round(x + w * 1.13), 0, w2);
          px.fill(gb, o, o + w2);
          px.fill(kb, o + L0, o + R0);
          px.fill(pal.w, o + L1, o + R1);
          px.fill(rd, o + L2, o + R2);
          if (fin) {
            const cq = Math.max(1, w / 8),
              v2 = t < 0.5 ? 0 : 1;
            for (let q = L2; q < R2; q++) px[o + q] = (Math.floor((q - x) / cq) + v2) & 1 ? pal.ink : pal.w;
          } else {
            const l = x + w * (l0 + (l1 - l0) * t),
              h = w * 0.24;
            px.fill(rl, o + cl(Math.round(l - h), L2, R2), o + cl(Math.round(l + h), L2, R2));
          }
          if (gridOn) {
            const s = ((n - i) * DS - DS * t - 9) / 8.5,
              si = Math.floor(s);
            if (si >= 0 && si < 22 && s - si < 0.1) {
              const lx = x + w * (si % 2 ? -0.42 : 0.42);
              px.fill(pal.w, o + cl(Math.round(lx - w * 0.2), 0, w2), o + cl(Math.round(lx + w * 0.2), 0, w2));
            }
          }
        }
        max = y2;
      }
      P[NS].clip = max / Q;
      this.rg.putImageData(this.road, 0, 0);
      g.drawImage(this.rc, 0, 0, W, H);
      this.ground(P, base, fr, cx, mid);
      const CR = [];
      for (const c of [...r.cars, ...(r.sc && !this.rep ? [r.sc] : []), ...this.parts]) {
        if (c.pit > 0 || c.hide || c === r.stop?.c) continue;
        let d = ((c.rs ?? c.s) - base) % L;
        if (d < 0) d += L;
        if (d > L - 40) d -= L;
        if (d > 3.9 && d < NS * DS - 8) CR.push({ c, d });
      }
      CR.sort((a, b) => b.d - a.d);
      let ci = 0;
      for (let j = NS - 1; j >= js; j--) {
        this.sides(j, cx, mid);
        while (ci < CR.length && CR[ci].d >= P[j].d) {
          const q = CR[ci++];
          if (q.c.k) this.partB(q.c, q.d, P, fr, cx, mid);
          else if (q.c === r.sc) {
            const j2 = cl(Math.floor((q.d + fr) / DS), 0, NS - 1),
              u = this.pt(j2, cl((q.d + fr) / DS - j2, 0, 1), this.cq || (this.cq = {}));
            if (u.z < 24) this.scB(mid + (FX * (u.o + r.sc.x - cx)) / u.z, u.y, u.z, j2 > js + 1 ? P[j2].clip : H);
          } else this.carB(q, P, fr, cx, mid);
        }
      }
      if (!this.eye && !this.rep && (r.phase === 'grid' || (r.clock < 0.6 && !r.quali))) this.gantry(mid, cx);
      else if (me.v > 66 && (me.boost || me.over) && !this.rep) {
        g.fillStyle = '#FFFFFF';
        for (let i = 0; i < 14; i++) {
          const a = i * 2.4 + 1,
            q = 90 + ((this.t * 260 + i * 53) % 130),
            x = mid + Math.cos(a) * q * 1.5,
            y = 90 + Math.sin(a) * q * 0.7;
          g.fillRect(sn(x), sn(y), 1 + Math.abs(Math.cos(a) * 9), 0.5);
        }
      }
      if (me.slip && me.v > 50 && !this.rep) this.wind(mid);
    }
    carB({ c, d }, P, fr, cx, mid) {
      const j = cl(Math.floor((d + fr) / DS), 0, P.length - 2),
        q = this.pt(j, cl((d + fr) / DS - j, 0, 1), this.cq || (this.cq = {})),
        z = q.z,
        x = mid + (FX * (q.o + c.rx - cx)) / z,
        y = q.y,
        w = 68 / z,
        g = this.g;
      if (w < 3 || x < -90 || x > this.W + 90) return;
      const sa = c.spin && c.spin.kind === 'spin' ? Math.sin(c.spin.a) : c.gone ? 0.8 : 0,
        sd = Math.abs(sa) > 0.55,
        f = sd ? Math.max(12, Math.round((w * 1.7) / 8) * 8) : fitW(w),
        im = sd
          ? PL.art.side(f, c.t, c.tyre)
          : PL.art.rear(f, c.t, f < 22 ? 'M' : c.tyre, c.me ? Math.round(cl(c.steer || 0, -1, 1) * 2) / 2 : 0),
        k = (sd ? w * 1.7 : w) / f,
        iw = im.width * k,
        ih = im.height * k,
        jit = Math.abs(c.rx) > 1.02 && c.v > 10 ? (Math.sin(this.t * 90) > 0 ? 0.5 : 0) : 0,
        top = sn(y - ih + 1) - jit,
        clip = j > this.js + 1 ? P[j].clip : H,
        h = Math.min(ih, clip - top);
      if (h <= 0) return;
      g.fillStyle = 'rgba(20,18,28,.45)';
      if (top + h >= y - 2) g.fillRect(sn(x - w / 2 - 1), sn(y - 1), sn(w + 2), Math.max(0.5, 3 / z));
      g.drawImage(im, 0, 0, im.width, (im.height * h) / ih, sn(x - iw / 2), top, sn(iw), h);
      if (c.v > 15) {
        const R = this.R,
          wet = this.r.wet;
        if (wet > 0.15 && z < 9) {
          for (let i = 0, m = (26 * wet) / Math.sqrt(z); i < m; i++) {
            g.fillStyle = i % 3 ? '#CEDAE8' : '#A8B8CE';
            const s = Math.max(0.5, (1 + R() * 2.4) / z);
            g.fillRect(x + (R() - 0.5) * w * 1.5, y - R() * R() * w * 0.55, s, s);
          }
        }
        if (c.slide > 0.05 && z < 6) {
          g.fillStyle = '#D4D4DE';
          for (let i = 0; i < 8; i++) g.fillRect(x + (i % 2 ? 1 : -1) * w * (0.36 + R() * 0.12), y - (R() * 7) / z, 2, 1.5);
        }
        if (Math.abs(c.rx) > 1.1 && z < 6) {
          g.fillStyle = this.G[1];
          for (let i = 0; i < 7; i++) g.fillRect(x + (R() - 0.5) * w, y - (R() * 12) / z, 1.5, 1.5);
        }
      }
      if ((c.over || c.boost) && z < 9) {
        const s = w * 0.055,
          F = c.over ? ['#FF7A1A', '#FFD83A', '#FFF6C8'] : ['#1F6FD6', '#46C6F2', '#E4FAFF'],
          l = w * (0.13 + this.R() * 0.1);
        for (let i = 0; i < 3; i++) {
          const q = 1 - i * 0.28;
          g.fillStyle = F[i];
          g.fillRect(sn(x - s * q), sn(y - w * 0.2 - s), sn(s * 2 * q), Math.max(1, l * q));
        }
      }
      if (c.me && c.fin && !this.rep) {
        const q = Math.sin(this.t * 9) * w * 0.05,
          kit = c.t.b === '#FFFFFF' ? c.t.a : c.t.b;
        g.fillStyle = INK;
        g.fillRect(sn(x + w * 0.1 + q * 0.4), sn(y - w * 0.78), sn(w * 0.09), sn(w * 0.3));
        g.fillStyle = kit;
        g.fillRect(sn(x + w * 0.115 + q * 0.4), sn(y - w * 0.72), sn(w * 0.06), sn(w * 0.24));
        g.fillStyle = INK;
        g.fillRect(sn(x + w * 0.085 + q), sn(y - w * 0.87), sn(w * 0.12), sn(w * 0.13));
        g.fillStyle = '#FFFFFF';
        g.fillRect(sn(x + w * 0.1 + q), sn(y - w * 0.855), sn(w * 0.09), sn(w * 0.1));
      }
    }
    // columns of an upright wall between two points on the track: f(x, top, bottom, part of the segment, pixels wide)
    quad(j, la, h0, h1, cx, mid, f) {
      const W = this.W,
        a = P0,
        b = P1,
        near = j - this.js,
        parts = near < 3 ? 5 : near < 8 ? 2 : 1,
        s = this.P[j].t0 || 0;
      for (let q = 0; q < parts; q++) {
        const ta = s + ((1 - s) * q) / parts,
          tb = s + ((1 - s) * (q + 1)) / parts;
        this.pt(j, ta, a);
        this.pt(j, tb, b);
        const xa = mid + (FX * (a.o + la - cx)) / a.z,
          xb = mid + (FX * (b.o + la - cx)) / b.z,
          l = Math.min(xa, xb),
          r = Math.max(xa, xb);
        if (r < 0 || l > W) continue;
        const ya0 = a.y - h0 / a.z,
          yb0 = b.y - h0 / b.z,
          ya1 = a.y - h1 / a.z,
          yb1 = b.y - h1 / b.z,
          wd = (r - l) * parts;
        for (let x = Math.max(0, Math.floor(l)); x < Math.min(W, Math.ceil(r)); x++) {
          const t = r - l < 0.5 ? 0 : cl((x + 0.5 - xa) / (xb - xa), 0, 1),
            zu = t / b.z / (t / b.z + (1 - t) / a.z || 1);
          f(x, sn(ya1 + (yb1 - ya1) * t), sn(ya0 + (yb0 - ya0) * t), ta + (tb - ta) * zu, wd);
        }
      }
    }
    sides(j, cx, mid) {
      const P = this.P,
        a = P[j],
        tr = this.r.tr,
        g = this.g,
        i = a.i,
        T = tr.T,
        n = this.night,
        clip = cl(a.clip ?? H, 0, H),
        z = Math.max(NEAR, a.d) / D0,
        lvl = cl(Math.round((z - 4) / 2.6), 0, 8),
        col = (im, u, x, t, bt, den, up = 0) => {
          const h = Math.min(bt, clip) - t;
          if (h <= 0) return;
          const M = mips(im),
            m = M[den < 1.5 ? 0 : den < 3 ? 1 : den < 6 ? 2 : den < 12 ? 3 : 4];
          g.drawImage(m, Math.floor((u / im.width) * m.width) % m.width, 0, 1, (64 * h) / Math.max(0.5, bt - t), x, t, 1, h);
          if (up > 0.15 && bt - t > 8) {
            const q = (bt - t) / 64,
              y = t + 13 * q,
              e = Math.min(28 * q, clip - y);
            if (e > 0) g.drawImage(m, Math.floor((u / im.width) * m.width) % m.width, 13 + 5 * up, 1, e / q, x, y, 1, e);
          }
        };
      for (const s of [-1, 1]) {
        const st = (s < 0 ? tr.stL : tr.stR)[i],
          w = s * tr.wall;
        if (st)
          this.quad(j, w + s * 0.16, 0, T.street ? 175 : 150, cx, mid, (x, t, bt, u, wd) =>
            col(
              PL.art.stand(n),
              (i % 8) * 32 + u * 31.9,
              x,
              t,
              bt,
              32 / Math.max(1, wd),
              this.cheer > 0 ? Math.min(1, this.cheer) * Math.abs(Math.sin(this.t * 9 + ((i * 6 + u * 6) | 0) * 2.1)) : 0
            )
          );
        else if (T.street)
          this.quad(j, w + s * 0.7, 0, 330, cx, mid, (x, t, bt, u, wd) =>
            col(
              PL.art.house(n ? (T.back === 'neon' ? 'neon' : 'night') : 'day'),
              ((i % 64) * 20 + u * 19.9) % 256,
              x,
              t,
              bt,
              20 / Math.max(1, wd)
            )
          );
        const [c, d] = this.wl[s < 0 ? 0 : 1][lvl][(i >> 1) & 1];
        this.quad(j, w, 0, 26, cx, mid, (x, t, bt) => {
          bt = Math.min(bt, clip);
          const h = bt - t;
          if (h <= 0) return;
          const k = h > 8 ? 2 : 1;
          g.fillStyle = INK;
          g.fillRect(x, t - 1, 1, k);
          g.fillStyle = c;
          g.fillRect(x, t - 1 + k, 1, h - k + 1);
          if (h > 3) {
            g.fillStyle = d;
            const q = sn(h * 0.25);
            g.fillRect(x, bt - q, 1, q);
          }
        });
      }
      if (a.d < NEAR + 0.3) return;
      if (tr.post[i] || i > tr.n - 10 || !i) this.folk(j, cx, mid, clip);
      const q0 = this.pt(j, 0, P0),
        y = q0.y;
      if (i === 0) {
        const x0 = mid + (FX * (q0.o - tr.wall - cx)) / z,
          x1 = mid + (FX * (q0.o + tr.wall - cx)) / z,
          h = 190 / z,
          k = Math.max(1, 26 / z),
          q = Math.max(0.5, 5 / z);
        g.fillStyle = INK;
        g.fillRect(sn(x0 - q), sn(y - h), sn(q * 2), h);
        g.fillRect(sn(x1 - q), sn(y - h), sn(q * 2), h);
        g.fillRect(sn(x0), sn(y - h), x1 - x0, k);
        const m = Math.max(1, k / 3);
        for (let x = x0, v = 0; x < x1; x += m, v++)
          for (let q2 = 0; q2 < 2; q2++) {
            g.fillStyle = (v + q2) & 1 ? '#FFFFFF' : INK;
            g.fillRect(sn(x), sn(y - h + m * (q2 + 0.5)), m, m);
          }
      }
      if (y <= clip + 2)
        for (const o of tr.obj[i]) {
          const x = mid + (FX * (q0.o + o.x - cx)) / z;
          if (x < -90 || x > this.W + 90) continue;
          if (o.t === 'lamp') {
            const h = 230 / z,
              q = Math.max(0.5, 12 / z);
            g.fillStyle = INK;
            g.fillRect(sn(x), sn(y - h), Math.max(0.5, 3 / z), h);
            g.fillStyle = '#FFFAD6';
            g.fillRect(sn(x - q), sn(y - h - q * 0.6), q * 2, Math.max(0.5, q * 0.8));
          } else if (o.t[0] === 'b') {
            const w = 30 / z,
              h = 40 / z,
              yy = y - 20 / z;
            if (w < 2) continue;
            g.fillStyle = INK;
            g.fillRect(sn(x - w / 2 - 1), sn(yy - h - 1), w + 2, h + 2);
            g.fillRect(sn(x), sn(yy), Math.max(0.5, 2 / z), 20 / z);
            g.fillStyle = '#FAFAFA';
            g.fillRect(sn(x - w / 2), sn(yy - h), w, h);
            g.fillStyle = '#E22C2E';
            for (let q = 0; q < +o.t[1]; q++)
              g.fillRect(sn(x - w / 2 + w * (0.1 + q * 0.3)), sn(yy - h * 0.9), Math.max(0.5, w * 0.17), h * 0.8);
          } else {
            const s = (76 * o.r) / z;
            if (s < 2) continue;
            const f = fitW(Math.min(150, s)),
              im = PL.art.tree(o.t, f, n ? 1 : 0),
              k = s / f;
            g.drawImage(im, sn(x - (im.width * k) / 2), sn(y - im.height * k + 1), sn(im.width * k), sn(im.height * k));
          }
        }
    }
    gantry(mid, cx) {
      const g = this.g,
        r = this.r,
        x0 = Math.round(mid - cx * 20);
      g.fillStyle = INK;
      g.fillRect(x0 - 119, 34, 4, 60);
      g.fillRect(x0 + 115, 34, 4, 60);
      g.fillStyle = '#242232';
      g.fillRect(x0 - 123, 30, 246, 10);
      g.fillStyle = '#5C5A74';
      g.fillRect(x0 - 123, 30, 246, 1);
      for (let i = 0; i < 5; i++) {
        const x = x0 - 80 + i * 36,
          on = i < r.lights;
        g.fillStyle = INK;
        g.fillRect(x - 1, 40, 18, 35);
        g.fillStyle = '#1C1A24';
        g.fillRect(x, 41, 16, 33);
        for (const y of [49, 66]) {
          disc(g, x + 8, y, 7, 7, on ? '#96101A' : '#34161E');
          if (on) {
            disc(g, x + 8, y, 6, 6, '#FF242C');
            g.fillStyle = '#FFBEB4';
            g.fillRect(x + 5, y - 4, 4, 2);
          }
        }
      }
    }
    // ---- helicopter: high over the car, turning with the road, looking far ahead
    above(dt) {
      const r = this.r,
        tr = r.tr,
        me = this.eye || r.me,
        g = this.g,
        W = this.W,
        n = tr.n,
        w2 = W * Q,
        h2 = H * Q,
        px = this.px,
        at = (s, x) => {
          const q = (((s % tr.L) + tr.L) % tr.L) / DS,
            a = Math.floor(q) % n,
            b = (a + 1) % n,
            t = q - Math.floor(q);
          let dh = tr.h[b] - tr.h[a];
          dh = Math.atan2(Math.sin(dh), Math.cos(dh));
          const h = tr.h[a] + dh * (t - 0.5);
          return [tr.x[a] + (tr.x[b] - tr.x[a]) * t - Math.sin(h) * x * HW, tr.y[a] + (tr.y[b] - tr.y[a]) * t + Math.cos(h) * x * HW, h];
        };
      const m = at(me.rs, me.rx * 0.85),
        ah = at(me.rs + 16 + me.v * 0.3, 0);
      let hd = Math.atan2(ah[1] - m[1], ah[0] - m[0]);
      const lim = this.hd === undefined ? 999 : 3;
      if (this.hd === undefined) this.hd = hd;
      let dh = hd - this.hd;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      this.hd += dh * (1 - Math.exp(-dt * 4.5));
      hd = this.hd;
      const CHT = 34,
        BK = 19,
        PIT = 0.69,
        F = 150,
        cp = Math.cos(PIT),
        sp = Math.sin(PIT),
        fx = Math.cos(hd),
        fy = Math.sin(hd),
        rx = -fy,
        ry = fx,
        ox = m[0] - fx * BK,
        oy = m[1] - fy * BK,
        T0 = this.tiles[0],
        T1 = this.tiles[1],
        gc = this.p.g[0];
      let made = 0;
      for (let y = 0; y < h2; y++) {
        const v = ((y + 0.5) / Q - H / 2) / F,
          dn = sp + v * cp,
          fw = cp - v * sp;
        if (dn <= 0.02) {
          px.fill(gc, y * w2, y * w2 + w2);
          continue;
        }
        const k = CHT / dn,
          dist = fw * k,
          st = k / F / Q,
          l = st * SC[0] * Q > 2.4 ? 1 : 0,
          S = SC[l],
          Tm = l ? T1 : T0,
          X0 = (ox + fx * dist - (rx * st * w2) / 2) * S,
          Y0 = (oy + fy * dist - (ry * st * w2) / 2) * S,
          dx = rx * st * S,
          dy = ry * st * S;
        let X = X0,
          Y = Y0,
          la = 1e9,
          lb = 1e9,
          tl = null,
          o = y * w2;
        for (let x = 0; x < w2; x++, X += dx, Y += dy) {
          const ix = Math.floor(X),
            iy = Math.floor(Y),
            a = Math.floor(ix / 96),
            b = Math.floor(iy / 96);
          if (a !== la || b !== lb) {
            la = a;
            lb = b;
            tl = Tm.get((a + 500) * 1000 + b + 500);
            if (!tl) {
              if (made < lim) {
                made++;
                tl = this.tileAt(l, a, b);
              }
            }
          }
          px[o + x] = tl ? tl[(iy - b * 96) * 96 + ix - a * 96] : gc;
        }
      }
      this.rg.putImageData(this.road, 0, 0);
      g.drawImage(this.rc, 0, 0, W, H);
      const pj = (X, Y) => {
        const f = X * fx + Y * fy,
          s = X * rx + Y * ry,
          z = f * cp + CHT * sp;
        return z < 8 ? null : [W / 2 + (F * s) / z, H / 2 + (F * (CHT * cp - f * sp)) / z, F / z, f];
      };
      if (!this.night && r.wet < 0.3)
        for (let i = 0; i < 4; i++) {
          const p = at((i * tr.L) / 4 + this.t * 7, 0),
            q = pj(p[0] - ox, p[1] - oy);
          if (q && q[3] > -30 && q[3] < 220)
            for (const [a, b, s] of [
              [0, 0, 1],
              [16, 9, 0.7],
              [-15, 6, 0.75]
            ])
              disc(g, q[0] + a * q[2], q[1] + b * q[2] * 0.5, 24 * s * q[2], 15 * s * q[2], 'rgba(24,28,60,.12)');
        }
      for (const k of this.marks) {
        const a = at(k.s, k.x0),
          b = at(k.s + k.len, k.x1),
          A = pj(a[0] - ox, a[1] - oy),
          B = pj(b[0] - ox, b[1] - oy);
        if (!A || !B || A[3] < -8 || A[3] > 160) continue;
        g.globalAlpha = 0.5;
        g.strokeStyle = '#26242E';
        g.lineWidth = Math.max(0.5, 0.34 * A[2]);
        g.beginPath();
        g.moveTo(A[0], A[1]);
        g.lineTo(B[0], B[1]);
        g.stroke();
        g.globalAlpha = 1;
      }
      const D = [];
      for (const p of this.parts) {
        const w = at(p.s, p.x),
          q = pj(w[0] - ox, w[1] - oy);
        if (q && q[3] > -10 && q[3] < 200) D.push([p, q[0], q[1] - (p.h / 22) * q[2], 0, q[2], q[3] - 0.5]);
      }
      if (r.sc && !this.rep) {
        const w = at(r.sc.s, r.sc.x || 0),
          q = pj(w[0] - ox, w[1] - oy);
        if (q) D.push([r.sc, q[0], q[1], w[2] - hd - Math.PI / 2, q[2], q[3]]);
      }
      for (const c of r.cars) {
        if (c.pit > 0 || c.hide || c === r.stop?.c) continue;
        const p = at(c.rs, c.rx),
          X = p[0] - ox,
          Y = p[1] - oy,
          f = X * fx + Y * fy,
          s = X * rx + Y * ry,
          z = f * cp + CHT * sp;
        if (z < 8 || f < -4 || f > 330) continue;
        const x = W / 2 + (F * s) / z,
          y = H / 2 + (F * (CHT * cp - f * sp)) / z;
        if (x < -40 || x > W + 40 || y < -20 || y > H + 40) continue;
        D.push([c, x, y, p[2] - hd, F / z, f]);
      }
      for (let i = 0; i < n; i++)
        if (tr.obj[i].length)
          for (const o of tr.obj[i]) {
            if (!/tree|pine|palm/.test(o.t)) continue;
            const h = tr.h[i],
              q = o.x * HW + Math.sign(o.x) * 1.2,
              X = tr.x[i] - Math.sin(h) * q - ox,
              Y = tr.y[i] + Math.cos(h) * q - oy,
              f = X * fx + Y * fy;
            if (f < 6 || f > 300) continue;
            const s = X * rx + Y * ry,
              z = f * cp + CHT * sp,
              x = W / 2 + (F * s) / z;
            if (x < -30 || x > W + 30) continue;
            if (o.ok === undefined) {
              o.ok = 1;
              for (let j = 0; j < n && o.ok; j += 2)
                if (Math.abs(j - i) > 6 && Math.hypot(tr.x[j] - X - ox, tr.y[j] - Y - oy) < 13.5) o.ok = 0;
            }
            if (o.ok) D.push([o, x, H / 2 + (F * (CHT * cp - f * sp)) / z, 0, F / z, f]);
          }
      D.sort((a, b) => b[5] - a[5]);
      for (const [c, x, y, h, pm, f] of D) {
        if (c.k) {
          this.dot(c, x, y, pm / 14);
          continue;
        }
        if (c === r.sc) {
          this.scA(x, y, h, pm);
          continue;
        }
        if (c.r && c.x !== undefined && !c.t.a) {
          const s = 5 * c.r * pm;
          if (s < 2) continue;
          const b = fitW(s),
            im = PL.art.tree(c.t, b, this.night ? 1 : 0),
            k = s / b;
          g.drawImage(im, sn(x - (im.width * k) / 2), sn(y - im.height * k * 0.82), sn(im.width * k), sn(im.height * k * 0.85));
          continue;
        }
        const L = Math.max(6.5, 6.2 * pm),
          sz = L > 22 ? 36 : L > 13 ? 20 : 11,
          a =
            (((Math.round(
              ((h * 180) / Math.PI - 90 + (c.spin ? (c.spin.a || 0) * 57 : c.me ? (c.steer || 0) * 9 : (c.steer || 0) * 5)) / 5
            ) *
              5) %
              360) +
              360) %
            360,
          im = PL.art.top(sz, a, c.t, c.tyre),
          k = L / sz,
          q = cl(CHT / Math.hypot(CHT, f), 0.62, 0.9),
          iw = im.width * k,
          ih = im.height * k * q;
        disc(g, x + 1, y + 1.5, L * 0.32, L * 0.36 * q, 'rgba(20,18,28,.35)');
        g.drawImage(im, sn(x - iw / 2), sn(y - ih / 2), sn(iw), sn(ih));
        const R = this.R,
          by = y + L * 0.42 * q;
        if (r.wet > 0.15 && c.v > 15)
          for (let i = 0; i < 8 * r.wet; i++) {
            g.fillStyle = i % 2 ? '#CEDAE8' : '#A8B8CE';
            g.fillRect(x + (R() - 0.5) * L * 0.5, by + R() * L * 0.4, L > 20 ? 1.5 : 1, 1);
          }
        if (c.slide > 0.05 || (Math.abs(c.rx) > 1.1 && c.v > 10))
          for (let i = 0; i < 5; i++) {
            g.fillStyle = Math.abs(c.rx) > 1.1 ? this.G[1] : '#D4D4DE';
            g.fillRect(x + (R() - 0.5) * L * 0.5, by + R() * 6, 1.5, 1.5);
          }
        if (c.me) {
          const u = sn(x),
            v = sn(y - ih / 2 - 9 + Math.sin(this.t * 6));
          poly(
            g,
            [
              [u - 5, v - 1],
              [u + 5, v - 1],
              [u, v + 7]
            ],
            INK
          );
          poly(
            g,
            [
              [u - 3, v],
              [u + 3, v],
              [u, v + 5]
            ],
            '#FFD83A'
          );
          if (c.over || c.boost) {
            g.fillStyle = c.over ? '#FFD83A' : '#46C6F2';
            g.fillRect(sn(x - 1), sn(by), 2, 2 + R() * 4);
          }
        }
      }
      if (r.phase === 'grid' && !this.eye) this.gantry(W / 2, 0);
      if (r.me.lap >= r.laps && !r.quali) {
        const p = at(0, -tr.wall),
          q = pj(p[0] - ox, p[1] - oy);
        if (q && q[3] > -5) this.flag(q[0], q[1] - 5 * q[2], 5 * q[2], 3.4 * q[2], 'chq');
      }
      if (r.yellow || this.greenT > this.t)
        for (let i = 0; i < tr.n; i++)
          if (tr.post[i]) {
            const p = at(i * DS, tr.post[i] * (tr.wall + 0.1)),
              q = pj(p[0] - ox, p[1] - oy);
            if (q && q[3] > -5 && q[3] < 180) this.flag(q[0], q[1] - 3.5 * q[2], 3.6 * q[2], 2.4 * q[2], r.yellow ? 'yellow' : 'green');
          }
    }
    tileAt(l, a, b) {
      const k = (a + 500) * 1000 + b + 500,
        M = this.tiles[l];
      let t = M.get(k);
      if (!t) M.set(k, (t = this.tile(a * 96, b * 96, 96, SC[l])));
      return t;
    }
    tile(X, Y, Z, S) {
      const tr = this.r.tr,
        T = tr.T,
        n = tr.n,
        c = make(Z, Z),
        g = c.getContext('2d', { willReadFrequently: true }),
        I = g.createImageData(Z, Z),
        px = new Uint32Array(I.data.buffer),
        p = this.p,
        C = [],
        mx = (X + Z / 2) / S,
        my = (Y + Z / 2) / S;
      for (let i = 0; i < n; i++) if (Math.hypot(tr.x[i] - mx, tr.y[i] - my) < 68 / S + 24) C.push(i);
      const nt = this.night,
        u = (h) => u32(nt ? dk(h, 0.45) : h),
        grav = [u('#DEC482'), u('#D0B470')],
        pv = [u('#A8AABA'), u('#9C9EAE')],
        bar = [
          [u32('#FAFAFA'), u32('#E22C2E')],
          [u32('#FAFAFA'), u32('#1E50BE')]
        ],
        K = ['#FFD228', '#289650', '#F0F0F5', '#DC3232', '#3C78DC', '#FF8228'].map(u),
        st = [u('#7A7A8C'), u('#565468')],
        hs = (
          T.back === 'neon' ? ['#4A1C62', '#142C58', '#5A1A44'] : nt ? ['#2C2658', '#3A2C6E', '#20304E'] : ['#E8D2A8', '#D8A888', '#C8CCD8']
        ).map(u32),
        wa = tr.wall * HW;
      for (let y = 0; y < Z; y++)
        for (let x = 0; x < Z; x++) {
          const wx = (X + x) / S,
            wy = (Y + y) / S;
          let bd = 1e9,
            bl = 0,
            bi = -1,
            bt = 0;
          for (let q = 0; q < C.length; q++) {
            const i = C[q],
              j = (i + 1) % n,
              ax = tr.x[i],
              ay = tr.y[i],
              ex = tr.x[j] - ax,
              ey = tr.y[j] - ay,
              L = ex * ex + ey * ey,
              t = cl(((wx - ax) * ex + (wy - ay) * ey) / L, 0, 1),
              dx = wx - ax - ex * t,
              dy = wy - ay - ey * t,
              d = dx * dx + dy * dy;
            if (d < bd) {
              bd = d;
              bi = i;
              bt = t;
              bl = ex * dy - ey * dx;
            }
          }
          const d = Math.sqrt(bd),
            band = Math.floor((wx * 3.6 + wy * 7.9) / 26) & 1;
          let v = T.street ? pv[(Math.floor(wx / 4.5) + Math.floor(wy / 4.5)) & 1] : p.g[band];
          if (bi >= 0) {
            const l = bl > 0 ? d : -d,
              s = l > 0 ? 1 : 0,
              k = tr.k[bi];
            if (d < 8.7) {
              v = p.r[0];
              if (Math.abs(l - tr.line[bi] * HW) < 1.8) v = p.rl[0];
              if (bi === 0 && bt < 0.5) v = ((((l + 9) * 0.9) | 0) + ((bt * 4) | 0)) & 1 ? p.ink : p.w;
              const q = (n - bi - bt) * DS - 9,
                gi = Math.floor(q / 8.5);
              if (gi >= 0 && gi < 22 && q / 8.5 - gi < 0.09 && Math.abs(l - (gi % 2 ? -3.78 : 3.78)) < 1.8) v = p.w;
            } else if (d < 9.1) v = p.w;
            else if (d < 10.1 && Math.abs(k) > 0.005) v = p.k[(((bi + bt) * 2.2) | 0) & 1];
            else if (d < wa) {
              if (!T.street && Math.abs(k) > 0.012 && k > 0 !== l > 0 && d > 10.4) v = grav[((X + x) * 7 + (Y + y) * 13) % 11 ? 0 : 1];
            } else if (d < wa + 0.75) v = bar[s][(bi >> 1) & 1];
            else if (d < wa + 1.1) v = p.ink;
            else {
              const sn = (s ? tr.stR : tr.stL)[bi];
              if (sn && d < wa + 9) {
                const row = ((d - wa) * 1.3) | 0;
                v = row & 1 ? st[1] : (((bi + bt) * 9) | 0) % 3 ? K[((bi * 9 + ((bt * 9) | 0)) * 7 + row * 13) % 6] : st[0];
              } else if (sn && d < wa + 9.5) v = p.ink;
              else if (T.street && d > wa + 3 && d < wa + 14) {
                const b = Math.floor(bi / 4);
                v = d < wa + 3.5 || (bi % 4 === 0 && bt < 0.1) ? p.ink : ((d * 2) | 0) % 5 === 0 && ((bt * 6) | 0) % 2 ? p.w : hs[b % 3];
              }
            }
          }
          px[y * Z + x] = v;
        }
      g.putImageData(I, 0, 0);
      if (!T.street)
        for (const i of C)
          for (const o of tr.obj[i])
            if (/tree|pine|palm/.test(o.t)) {
              const h = tr.h[i],
                ex = Math.sign(o.x) * 1.2,
                x = (tr.x[i] - Math.sin(h) * (o.x * HW + ex)) * S - X,
                y = (tr.y[i] + Math.cos(h) * (o.x * HW + ex)) * S - Y,
                r = 1.7 * S * o.r;
              if (x < -14 || y < -14 || x > Z + 14 || y > Z + 14) continue;
              let ok = true;
              for (let q = 0; q < n && ok; q += 2)
                if (Math.abs(q - i) > 6 && Math.hypot(tr.x[q] * S - X - x, tr.y[q] * S - Y - y) < 13.5 * S) ok = false;
              if (!ok) continue;
              const G = nt ? '#123A28' : o.t === 'pine' ? '#20624A' : '#26783E';
              disc(g, x, y, r, r, dk(this.G[1], 0.3));
            }
      return new Uint32Array(g.getImageData(0, 0, Z, Z).data.buffer);
    }
    // ---- pit stop
    pit() {
      const r = this.r,
        S = r.stop,
        g = this.g,
        W = this.W,
        t = r.me.t,
        A = PL.art,
        ox = Math.round((W - 422) / 2),
        up = -18;
      g.fillStyle = '#707082';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#282634';
      g.fillRect(0, 0, W, 20 + up);
      const teams = [PL.TEAMS[(t.i + 10) % 11], t, t, PL.TEAMS[(t.i + 1) % 11]];
      for (let i = -1; i < 5; i++) {
        const x = ox - 60 + i * 142,
          k = teams[cl(i, 0, 3)];
        g.fillStyle = INK;
        g.fillRect(x, 18 + up, 137, 95);
        g.fillStyle = '#E8EBF2';
        g.fillRect(x + 3, 18 + up, 131, 95);
        g.fillStyle = k.b;
        g.fillRect(x + 3, 18 + up, 131, 17);
        g.fillStyle = k.c;
        g.fillRect(x + 3, 31 + up, 131, 4);
        g.fillStyle = '#3A3A4A';
        g.fillRect(x + 12, 42 + up, 113, 71);
        for (const q of [18, 92]) {
          g.fillStyle = k.a;
          g.fillRect(x + q, 66 + up, 27, 39);
          g.fillStyle = INK;
          for (let y = 70; y < 102; y += 7) g.fillRect(x + q + 3, y + up, 20, 1);
        }
        for (let j = 0; j < 4; j++) A.wheel(g, x + 54 + j * 9, 100 - (j % 2) * 6 + up, 8, PL.TYRES['SMHS'[j]].c);
      }
      g.fillStyle = '#54546A';
      g.fillRect(0, 112 + up, W, 2);
      g.fillStyle = '#7A7A8A';
      g.fillRect(ox + 60, 122 + up, 307, 69);
      g.strokeStyle = '#FFC917';
      g.strokeRect(ox + 60.5, 122.5 + up, 306, 68);
      const ease = (v) => 1 - (1 - v) ** 3,
        dx = S.ph === 'in' ? -330 * (1 - ease(Math.min(1, S.t / 1.2))) : S.ph === 'out' ? 480 * Math.max(0, S.t - 0.15) ** 2 * 1.4 : 0,
        w = S.ph === 'work',
        put = (im, x, y) => g.drawImage(im, Math.round(ox + x), Math.round(y - im.height + up)),
        T = S.next,
        on = w && S.done < 4 ? (S.done < 2 ? [1, 0] : [0, 1]) : [1, 1];
      put(A.person(t, 2, 0), 58, 140);
      put(A.person(t, 1, 1, T), 130, 136);
      put(A.person(t, 1, 0, T), 252, 136);
      put(A.person(t, 2, 1), 338, 140);
      g.fillStyle = 'rgba(20,18,28,.4)';
      g.fillRect(Math.round(ox + 102 + dx), 166 + up, 224, 4);
      put(A.side(230, t, S.ph === 'out' || S.done > 1 ? T : r.me.tyre, on), 96 + dx, 168 - (w ? 3 : 0));
      if (w) {
        put(A.person(t, 0, 1), 158, 178);
        put(A.person(t, 0, 0), 238, 178);
        if (S.wait <= 0) {
          g.fillStyle = '#FFE85A';
          for (let i = 0; i < 5; i++) g.fillRect((ox + (S.done < 2 ? 268 : 146) + this.R() * 14) | 0, (146 + up + this.R() * 18) | 0, 2, 2);
        }
      } else {
        put(A.person(t, 2, 0), 150, 186);
        put(A.person(t, 2, 1), 250, 186);
      }
      put(A.person(t, 1, 0, T), 80, 184);
      put(A.person(t, 2, 1), 346, 176);
    }
    // ---- podium after the race. P: three {t, name}, me: your finishing place
    podium(dt, P, me) {
      const g = this.g,
        W = this.W,
        t = (this.t += dt),
        A = PL.art,
        m = Math.round(W / 2);
      const st = A.stand(false);
      g.fillStyle = '#1C1A2C';
      g.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 256) {
        g.drawImage(st, 0, 13, 256, 42, x, 0, 256, 62);
        g.drawImage(st, 0, 13, 256, 42, x, 58, 256, 62);
      }
      g.fillStyle = '#2C2A44';
      g.fillRect(0, 118, W, 77);
      g.fillStyle = '#FFC917';
      g.fillRect(0, 118, W, 3);
      [
        [1, m - 74, 132],
        [0, m, 122],
        [2, m + 74, 138]
      ].forEach(([i, x, y]) => {
        const p = P[i],
          q = p.t;
        g.fillStyle = INK;
        g.fillRect(x - 36, y - 1, 72, 70);
        g.fillStyle = '#FFFFFF';
        g.fillRect(x - 35, y, 70, 68);
        g.fillStyle = q.a;
        g.fillRect(x - 35, y, 70, 9);
        g.fillStyle = INK;
        const D = [
          [
            [2, 0, 2, 10],
            [1, 1, 1, 1],
            [1, 9, 4, 1]
          ],
          [
            [0, 0, 5, 2],
            [4, 0, 2, 5],
            [0, 4, 6, 2],
            [0, 5, 2, 5],
            [0, 9, 6, 2]
          ],
          [
            [0, 0, 6, 2],
            [4, 0, 2, 11],
            [1, 4, 5, 2],
            [0, 9, 6, 2]
          ]
        ][i];
        for (const [a, b, c, d] of D) g.fillRect(x - 6 + a * 2, y + 12 + b * 2, c * 2, d * 2);
        const im = A.person(q, 3, 0),
          j = Math.abs(Math.sin(t * 5 + i * 1.3)) * 4,
          s = 2;
        g.drawImage(im, x - im.width, Math.round(y - im.height * s + 4 - j), im.width * s, im.height * s);
        if (i === 0) {
          const ty = Math.round(y - 70 - j);
          g.fillStyle = INK;
          g.fillRect(x - 9, ty - 15, 18, 13);
          g.fillRect(x - 4, ty - 3, 8, 5);
          g.fillStyle = '#FFD83A';
          g.fillRect(x - 7, ty - 13, 14, 9);
          g.fillRect(x - 2, ty - 5, 4, 5);
        }
        if (me === i + 1) {
          g.fillStyle = '#FFD83A';
          const v = y - 82 - (i ? 0 : 18) + ((t * 4) & 1);
          poly(
            g,
            [
              [x - 5, v],
              [x + 6, v],
              [x + 0.5, v + 7]
            ],
            '#FFD83A'
          );
        }
      });
      if (me === 1) this.fireworks(t, 5, 40);
      for (const [x, y, d] of [
        [m - 60, 74, 1],
        [m + 60, 80, -1]
      ]) {
        g.fillStyle = INK;
        g.fillRect(x - d * 4 - 4, y - 4, 8, 16);
        g.fillStyle = '#1E7A46';
        g.fillRect(x - d * 4 - 3, y + 1, 6, 10);
        g.fillRect(x - d * 4 - 1, y - 3, 3, 5);
        g.fillStyle = '#FFD83A';
        g.fillRect(x - d * 4 - 3, y + 4, 6, 3);
        if (t > 0.8)
          for (let i = 0; i < 84; i++) {
            const q = (t * 1.5 + i / 84) % 1,
              sp = 0.8 + (i % 7) * 0.07;
            g.fillStyle = i % 3 ? '#FFF6D0' : '#FFFFFF';
            g.fillRect(sn(x + d * q * 74 * sp), sn(y - q * 66 * sp + q * q * 92 + (i % 5) * 1.6), i % 4 ? 1.5 : 2.5, i % 4 ? 1.5 : 2.5);
          }
      }
      this.confetti(t, 90, ['#FFD83A', '#E22C2E', '#46C6F2', '#5BD66B', '#FFFFFF', '#FF77BC']);
    }
    // ---- closing scenes. o: {kind, t (your team), c (champion's team)}
    fireworks(t, n, top = 70) {
      const g = this.g,
        F = ['#FFD83A', '#E22C2E', '#46C6F2', '#5BD66B', '#FFFFFF', '#FF77BC'];
      for (let i = 0; i < n; i++) {
        const T = 1.7,
          p = (t + i * 0.53) % T,
          cyc = Math.floor((t + i * 0.53) / T),
          rx = PL.rng(i * 91 + cyc * 17),
          x = 20 + rx() * (this.W - 40),
          y = 14 + rx() * top,
          c = F[(i + cyc) % 6];
        if (p < 0.45) {
          g.fillStyle = '#FFE9A6';
          g.fillRect(sn(x), sn(y + (0.45 - p) * 260), 1, 4);
        } else {
          const q = (p - 0.45) / 1.25,
            R = 26 * (1 - (1 - q) ** 3);
          for (let k = 0; k < 26; k++) {
            const a = k * 0.483,
              m = R * (k % 2 ? 1 : 0.6),
              z = q > 0.7 && k % 3 ? 0 : q > 0.5 ? 1 : 1.5;
            if (!z) continue;
            g.fillStyle = k % 5 ? c : '#FFFFFF';
            g.fillRect(sn(x + Math.cos(a) * m), sn(y + Math.sin(a) * m + q * q * 12), z, z);
          }
        }
      }
    }
    nightSky(t) {
      const g = this.g,
        W = this.W;
      for (let y = 0; y < 130; y += 1) {
        g.fillStyle = y < 40 ? '#100E2C' : y < 80 ? '#1A1442' : '#301C5C';
        g.fillRect(0, y, W, 1);
      }
      for (let i = 0; i < 60; i++) {
        g.fillStyle = (t * 2 + i) % 7 < 1 ? '#FFFFFF' : '#6C66A0';
        g.fillRect((i * 83) % W, (i * 37) % 80, 0.5, 0.5);
      }
    }
    crowd(y, h, t, night) {
      const g = this.g,
        st = PL.art.stand(night),
        W = this.W;
      for (let x = 0; x < W; x += 128)
        for (let k = 0; k < 4; k++) {
          const j = Math.abs(Math.sin(t * 6 + k * 1.7 + x)) * 1.5;
          g.drawImage(st, 0, 14 + k * 10, 256, 10, x, sn(y + (k * h) / 4 - j), 128, h / 4 + 1.5);
        }
    }
    man(t, pose, x, y, s = 1, flip = 0) {
      const im = PL.art.person(t, pose, flip);
      this.g.drawImage(im, sn(x - (im.width * s) / 2), sn(y - im.height * s), im.width * s, im.height * s);
    }
    movie(dt, o) {
      if (o.kind === 'win') return this.winner(dt, o);
      const g = this.g,
        W = this.W,
        t = (this.t += dt),
        m = W / 2,
        A = PL.art,
        k = o.kind,
        sh = (x, y, w) => {
          g.fillStyle = 'rgba(20,18,28,.4)';
          g.fillRect(sn(x - w / 2), sn(y - 1.5), w, 3);
        },
        out = (tm) => ({ ...tm, h: '#23222E', key: 'out' + tm.i }),
        car = (tm, L, x, y) => {
          sh(x, y, L * 0.94);
          const im = A.side(L, tm, 'S');
          g.drawImage(im, sn(x - im.width / 2), sn(y - im.height));
        };
      if (k === 'champ') {
        this.nightSky(t);
        this.fireworks(t, 7, 60);
        this.crowd(92, 34, t, true);
        g.fillStyle = INK;
        g.fillRect(0, 90, W, 2);
        g.fillStyle = '#46465A';
        g.fillRect(0, 126, W, 70);
        g.fillStyle = '#FAFAFA';
        for (let x = 0; x < W; x += 12) {
          g.fillRect(x, 126, 6, 2);
          g.fillRect(x + 6, 128, 6, 2);
        }
        const spin = t < 4.6,
          mate = { ...o.t, h: undefined, key: undefined };
        if (spin) {
          const cx = m,
            cy = 150,
            a = (t * 260) % 360,
            w = (a * Math.PI) / 180;
          g.strokeStyle = '#2C2A36';
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(cx, cy, 34, 15, 0, 0, 6.3);
          g.stroke();
          for (let i = 0; i < 34; i++) {
            const b = w - i * 0.16,
              q = i / 34;
            g.globalAlpha = 0.75 * (1 - q);
            disc(
              g,
              cx + Math.cos(b) * (36 + q * 16),
              cy + Math.sin(b) * (16 + q * 6) - q * 16,
              3 + q * 8,
              2.5 + q * 6,
              i % 2 ? '#E4E4EC' : '#C8C8D4'
            );
          }
          g.globalAlpha = 1;
          const im = A.top(56, (Math.round(((a + 118) % 360) / 5) * 5) % 360, o.t, 'S');
          g.drawImage(
            im,
            sn(cx + Math.cos(w) * 20 - im.width / 2),
            sn(cy + Math.sin(w) * 9 - im.height * 0.34),
            im.width,
            im.height * 0.68
          );
        } else car(out(o.t), 190, m + 112, 176);
        for (const [i, x] of (spin ? [-160, -128, 128, 160] : [-160, -128, -96, 14]).entries()) {
          const j = Math.abs(Math.sin(t * 6 + i * 1.4)) * 6;
          sh(m + x, 162, 16);
          this.man(mate, i % 2 ? 3 : 2, m + x, 163 - j, 1, x > 0 ? 1 : 0);
        }
        if (!spin) {
          const jm = Math.abs(Math.sin(t * 5)) * 7,
            u = m - 42,
            cy = 177 - jm - 80;
          g.fillStyle = '#FFD83A';
          for (let i = 0; i < 12; i++) {
            const b = i * 0.524 + t,
              q = 27 + Math.sin(t * 6 + i) * 4;
            g.fillRect(sn(u + Math.cos(b) * q), sn(cy - 6 + Math.sin(b) * q), 1.5, 1.5);
          }
          sh(u, 176, 40);
          this.man(o.t, 3, u, 177 - jm, 2);
          this.cup(u, cy, 1.5);
        }
        this.confetti(t, 110, ['#FFD83A', '#FFFFFF', o.t.a, o.t.c]);
        return;
      }
      if (k === 'lost') {
        this.nightSky(t);
        this.fireworks(t, 4, 40);
        this.crowd(74, 22, t, true);
        g.fillStyle = '#34324A';
        g.fillRect(0, 96, W, 100);
        g.fillStyle = INK;
        g.fillRect(0, 95, W, 1.5);
        const px = m + 96;
        g.fillStyle = 'rgba(255,240,190,.16)';
        poly(
          g,
          [
            [px - 8, 40],
            [px + 8, 40],
            [px + 46, 128],
            [px - 46, 128]
          ],
          'rgba(255,240,190,.14)'
        );
        g.fillStyle = '#FFFFFF';
        g.fillRect(px - 20, 108, 40, 20);
        g.fillStyle = o.c.a;
        g.fillRect(px - 20, 108, 40, 4);
        const j = Math.abs(Math.sin(t * 5)) * 3;
        this.man(o.c, 3, px, 109 - j);
        this.cup(px, 76 - j, 0.8);
        for (const [i, x] of [-38, 36, 52].entries())
          this.man({ ...o.c, h: undefined, key: undefined }, 2, px + x, 129 - Math.abs(Math.sin(t * 6 + i)) * 3, 1, i ? 1 : 0);
        for (let i = 0; i < 24; i++) {
          g.fillStyle = ['#FFD83A', '#FFFFFF', o.c.a][i % 3];
          g.fillRect(sn(px - 60 + ((i * 47 + Math.sin(t + i) * 6) % 120)), sn(50 + ((i * 29 + t * 22) % 76)), 1, 1.5);
        }
        g.fillStyle = 'rgba(16,14,34,.45)';
        g.fillRect(0, 128, W, 68);
        car(out(o.t), 176, m - 74, 168);
        sh(m + 40, 176, 34);
        this.man(o.t, 5, m + 40, 177 + Math.sin(t * 1.6) * 0.5, 2);
        return;
      }
      if (k === 'points') {
        for (let y = 0; y < 90; y++) {
          g.fillStyle = y < 30 ? '#54B4F0' : y < 60 ? '#80CEF6' : '#B0E4FA';
          g.fillRect(0, y, W, 1);
        }
        this.crowd(48, 46, t, false);
        g.fillStyle = '#FFFFFF';
        g.fillRect(0, 94, W, 18);
        g.fillStyle = '#1E50BE';
        for (let x = 0; x < W; x += 44) g.fillRect(x, 94, 22, 18);
        g.fillStyle = INK;
        g.fillRect(0, 93, W, 1);
        g.fillStyle = '#6A6A7A';
        g.fillRect(0, 112, W, 84);
        const x = m - 40 - 380 * (1 - Math.min(1, t / 1.3)) ** 3;
        car(t > 1.4 ? out(o.t) : o.t, 190, x, 170);
        for (const [i, q] of [92, 122, 152].entries()) {
          const j = Math.abs(Math.sin(t * 5 + i * 1.2)) * 4;
          sh(m + q, 172, 16);
          this.man({ ...o.t, h: undefined, key: undefined }, 2, m + q, 173 - j, 1, 1);
        }
        if (t > 1.4) {
          const j = Math.abs(Math.sin(t * 4)) * 3;
          this.man(o.t, 2, x + 14, 134 - j);
        }
        return;
      }
      // no points: rain, a parked car and a driver sitting on a tyre
      for (let y = 0; y < 96; y++) {
        g.fillStyle = y < 34 ? '#42506A' : y < 66 ? '#566480' : '#6E7C90';
        g.fillRect(0, y, W, 1);
      }
      for (let i = 0; i < 5; i++) {
        const x = ((i * 130 + t * 6) % (W + 120)) - 60;
        g.fillStyle = '#3A4660';
        g.fillRect(sn(x), 6 + (i % 2) * 12, 90, 11);
        g.fillRect(sn(x + 14), 12 + (i % 2) * 12, 60, 12);
      }
      const st = A.stand(true);
      g.globalAlpha = 0.4;
      for (let x = 0; x < W; x += 128) g.drawImage(st, 0, 0, 256, 64, x, 52, 128, 44);
      g.globalAlpha = 1;
      g.fillStyle = '#50566A';
      g.fillRect(0, 94, W, 102);
      g.fillStyle = INK;
      g.fillRect(0, 93, W, 1.5);
      g.fillStyle = '#6A728A';
      for (let i = 0; i < 12; i++) g.fillRect((i * 71) % W, 120 + ((i * 23) % 70), 26, 0.5);
      car(out(o.t), 200, m + 44, 166);
      if (t % 1.6 < 1.1)
        for (let i = 0; i < 9; i++) {
          const q = (t * 0.5 + i * 0.11) % 1;
          g.globalAlpha = 0.5 * (1 - q);
          disc(g, m - 20 + q * 18, 138 - q * 44, 3 + q * 8, 3 + q * 6, '#C4C8D4');
        }
      g.globalAlpha = 1;
      sh(m - 104, 186, 44);
      A.wheel(g, m - 104, 174, 12, PL.TYRES.S.c);
      this.man(o.t, 4, m - 100, 172 + (Math.sin(t * 2) > 0.3 ? 0.5 : 0), 1.5);
      this.rain(0.8);
    }
    cup(x, y, s) {
      const g = this.g,
        r = (a, b, c, d, f) => {
          g.fillStyle = f;
          g.fillRect(sn(x + a * s), sn(y + b * s), c * s, d * s);
        };
      r(-11, -17, 22, 13, INK);
      r(-5, -5, 10, 9, INK);
      r(-9, 1, 18, 5, INK);
      r(-8, -16, 16, 10, '#FFD83A');
      r(-10, -14, 2, 5, '#FFD83A');
      r(8, -14, 2, 5, '#FFD83A');
      r(-6, -15, 3, 7, '#FFF3B8');
      r(-3, -6, 6, 7, '#E0A800');
      r(-8, 2, 16, 3, '#FFD83A');
    }
    confetti(t, n, F) {
      const g = this.g;
      for (let i = 0; i < n; i++) {
        g.fillStyle = F[i % F.length];
        g.fillRect(sn((i * 97 + Math.sin(t * 2 + i) * 9 + this.W) % this.W), sn((i * 53 + t * (34 + (i % 5) * 9)) % H), 1.5, 1.5 + (i % 2));
      }
    }
  };
})();
