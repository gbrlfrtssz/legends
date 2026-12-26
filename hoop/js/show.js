// The live show around the game: net and rim that move, benches, referees, big screens, cameras, replays
(() => {
  const { poly, oval, bline, star, spr, ballTex, canvas, css, dh, H, HH, WB, XS, SZ, WW, INK, OR } = HL.gfx,
    { L, W: WD, HX, RIM } = HL.COURT,
    V = HL.View.prototype,
    cl = HL.gfx.cl,
    INT = '8px Silkscreen, monospace';
  const txt = (g, s, x, y, c, f = INT, al = 'center') => {
    g.font = f;
    g.textAlign = al;
    g.textBaseline = 'middle';
    g.fillStyle = c;
    g.fillText(s, Math.round(x), Math.round(y));
  };
  const REF = { j: [150, 154, 168], t: [28, 28, 36], s: [28, 28, 36], k: [28, 28, 36] },
    SUIT = [
      { j: [38, 42, 62], t: [230, 230, 236], s: [30, 33, 50], k: [30, 33, 50] },
      { j: [88, 84, 92], t: [230, 230, 236], s: [44, 42, 50], k: [44, 42, 50] }
    ],
    CAM = { j: [30, 30, 38], t: [90, 90, 104], s: [54, 58, 74], k: [30, 30, 38] };
  const person = (name, cm, skin, hair, style) => ({ num: '', name, cm, look: { skin, hair, style, bulk: 0 } }),
    DK = { 3: 'WINDMILL', 4: '360', 5: 'BETWEEN THE LEGS' };
  HL.dunkName = (s) => DK[s] || '';
  V.setup = function () {
    const m = this.m,
      net = () =>
        Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 7 }, (_, c) => {
            const a = (c - 3) / 3,
              u = r / 3,
              ry = 2.6 * Math.sqrt(1 - a * a);
            return { x: a * 7 * (1 - 0.45 * u), y: 10 * u + ry * (1 - u * 0.4), dx: 0, dy: 0, vx: 0, vy: 0, ry };
          })
        );
    this.N = [net(), net()];
    this.rm = [
      { a: 0, v: 0 },
      { a: 0, v: 0 }
    ];
    this.bd = [
      { a: 0, v: 0 },
      { a: 0, v: 0 }
    ];
    this.broke = [0, 0];
    this.whip = [0, 0];
    this.tang = [0, 0];
    this.zz = 1;
    this.zt = 1;
    this.foc = [L / 2, 7.5, 1.5];
    this.cine = null;
    this.lastCine = -30;
    this.rec = [];
    this.rt = 0;
    this.snapT = 0;
    this.rp = null;
    this.rpq = null;
    this.lastRp = -25;
    this.red = 0;
    this.led = null;
    this.conf = 0;
    this.bits = [];
    this.hush = 0;
    this.beat = 0;
    this.chant = 0;
    this.scr = { t: 9, p: null, buf: [], k: 0 };
    this.intro = 0;
    this.bup = [0, 0];
    this.sadB = [0, 0];
    this.lastDunk = null;
    for (const [i, k] of [
      [8, REF],
      [9, REF],
      [10, SUIT[0]],
      [11, SUIT[1]],
      [12, CAM]
    ])
      this.kits[i] = k;
    const mk = (t, d, x, y) => ({ t, d, x, y, z: 0, pose: 'idle', face: 1, vx: 0, vy: 0, sp: 0, i: 0, hot: 0, stam: 100, pt: 0, tw: 1 });
    this.refs = [mk(8, person('Ref one', 186, 1, 0, 's'), 14, -0.25), mk(9, person('Ref two', 183, 2, 0, 'b'), 20, 14.6)];
    this.coach = [mk(10, person('Coach one', 188, 0, 1, 's'), 9.9, -1.25), mk(11, person('Coach two', 185, 2, 0, 's'), 18, -1.25)];
    this.cams = [
      [-1.5, 2.6, 1],
      [-1.4, 11.8, 1],
      [L + 1.5, 2.6, -1],
      [L + 1.4, 11.8, -1]
    ].map(([x, y, f], i) => ({ ...mk(12, person('Photo ' + i, 178, i % 4, i % 3, 's'), x, y), face: f, pose: 'snap' }));
    this.res = [0, 1].map((t) => {
      const T = m.teams[t],
        five = new Set(T.five.map((p) => p.name));
      return ((HL.team(T.id) || T).squad || T.squad || []).filter((p) => !five.has(p.name)).slice(0, 5);
    });
    const h = m.homeT || 0,
      st = m.teams[h].five.slice().sort((a, b) => b.ovr - a.ovr)[0];
    this.words = [
      `#${st.num}`,
      'MVP!',
      m.teams[h].id,
      'LETS GO',
      'WOW',
      `${st.name.split(' ').pop().toUpperCase().slice(0, 9)}!`,
      'NO. 1',
      'HI TV'
    ];
  };
  // ---- springs: net, rim, backboard
  V.physics = function (dt) {
    const m = this.m,
      b = m.b;
    if (dt <= 0) return;
    for (const t of [0, 1]) {
      const N = this.N[t],
        R = this.rm[t],
        B = this.bd[t];
      if (this.net[t] > 0) {
        this.net[t] = 0;
        this.whip[t] = 0.13;
      }
      if (this.bend[t] > 0) {
        const k = this.bend[t];
        this.bend[t] = 0;
        B.v += k * 150;
        R.v += k * 9;
        if (k >= 1) {
          for (let r = 1; r < 4; r++) for (const n of N[r]) n.vy += (130 * r) / 3;
          if (Math.random() < 0.4) this.tang[t] = 0.9;
        }
      }
      if (this.whip[t] > 0 && (this.whip[t] -= dt) <= 0) {
        const s = (Math.random() - 0.5) * 60;
        for (let r = 1; r < 4; r++)
          N[r].forEach((n, c) => {
            n.vy -= (210 * r) / 3;
            n.vx += (s * r) / 3 + (c - 3) * 16;
          });
      }
      this.tang[t] = Math.max(0, this.tang[t] - dt);
      const hang = m.p.some((p) => p.pose === 'hang' && Math.abs(p.x - HX[t]) < 1.4),
        sg = t ? -1 : 1,
        lx = (b.x - HX[t]) * 22,
        ly = (RIM - b.z) * SZ,
        hit = (b.st === 'net' || b.st === 'dead') && Math.abs(lx) < 7 && Math.abs(b.y - 7.5) < 0.6 && ly > -3 && ly < 15,
        k = Math.ceil(dt / 0.009),
        h = dt / k;
      for (let q = 0; q < k; q++) {
        R.v += (-620 * (R.a - (hang ? 0.3 : 0)) - 8 * R.v) * h;
        R.a += R.v * h;
        B.v += (-1500 * B.a - 4.2 * B.v) * h;
        B.a += B.v * h;
        for (let r = 1; r < 4; r++)
          for (let c = 0; c < 7; c++) {
            const n = N[r][c],
              u = N[r - 1][c],
              l = N[r][c - 1] || n,
              e = N[r][c + 1] || n,
              tg = this.tang[t] > 0 && (c - 3) * sg < -0.5 ? ((-(n.y + 1) * r) / 3) * 0.95 : 0;
            n.vx += (-90 * n.dx + 260 * ((u.dx + l.dx + e.dx) / 3 - n.dx) - 4.6 * n.vx) * h;
            n.vy += (-130 * (n.dy - tg) + 260 * ((u.dy + l.dy + e.dy) / 3 - n.dy) - 5 * n.vy) * h;
            if (hit) {
              const X = n.x + n.dx - lx,
                Y = n.y + n.dy - ly,
                d = Math.hypot(X, Y) || 1;
              if (d < 5) {
                n.vx += (X / d) * (5 - d) * 90 * h * 8;
                n.vy += 420 * h;
              }
            }
            n.dx = cl(n.dx + n.vx * h, -9, 9);
            n.dy = cl(n.dy + n.vy * h, -14, 7);
          }
      }
    }
  };
  V.netDraw = function (g, t, k, front) {
    const N = this.N[t],
      at = (r, c) => {
        const n = N[r][c];
        return [(n.x + n.dx) * k, (n.y + n.dy - (front ? 0 : n.ry * 2 * (1 - (r / 3) * 0.55))) * k];
      };
    g.strokeStyle = front ? 'rgba(255,255,255,.95)' : 'rgba(214,222,240,.55)';
    g.lineWidth = this.zz > 1.5 ? 0.8 : 1;
    g.beginPath();
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 7; c++) {
        if (this.zz > 1.5 || k > 1.6) {
          if ((r + c) % 2) continue;
          for (const d of [-1, 1])
            if (N[r + 1][c + d]) {
              g.moveTo(...at(r, c));
              g.lineTo(...at(r + 1, c + d));
            }
        } else {
          g.moveTo(...at(r, c));
          g.lineTo(...at(r + 1, c));
          if (r) {
            if (c < 6) g.lineTo(...at(r + 1, c + 1));
          }
        }
      }
    for (let c = 0; c < 6; c++) {
      g.moveTo(...at(3, c));
      g.lineTo(...at(3, c + 1));
    }
    g.stroke();
  };
  const half = (g, rx, ry, f, zz) => {
    for (const [c, w] of [
      [INK, 4],
      [OR, 2]
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, f ? 0 : Math.PI, f ? Math.PI : Math.PI * 2);
      g.stroke();
    }
    void zz;
  };
  V.hoop = function (g, t, front) {
    const P = (x, y, z) => this.P(x, y, z),
      sg = t ? -1 : 1,
      X = HX[t],
      bx = X + sg * 0.42,
      wob = this.bd[t].a,
      A = cl(this.rm[t].a, -0.35, 0.5),
      c = P(X, 7.5, RIM),
      red = this.red > 0,
      brk = this.broke[t],
      sc = String(Math.max(0, Math.ceil(this.m.shot)));
    if (this.sd) {
      if (!front) {
        const f = P(X + sg * 2.9, 7.5, 0),
          a = P(X + sg * 2.6, 7.5, 3.1),
          b = P(bx, 7.5, 3.3);
        for (const [q, w] of [
          [INK, 9],
          ['#7C8498', 5]
        ]) {
          g.strokeStyle = q;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(f[0], f[1]);
          g.lineTo(a[0], a[1] + wob * 0.3);
          g.stroke();
        }
        bline(g, [a[0], a[1] - 1 + wob * 0.3], [b[0], b[1] - 1 + wob], INK, 4);
        bline(g, [a[0], a[1] + wob * 0.3], [b[0], b[1] + wob], '#B9BFCC', 2);
        const Q = (y0, y1, z0, z1, d) =>
          [P(bx, y0, z1), P(bx, y1, z1), P(bx, y1, z0), P(bx, y0, z0)].map(([x, y], i) => [
            x + (i === 0 || i === 3 ? d : -d) - wob * 0.25 * sg,
            y + wob
          ]);
        poly(g, INK, Q(6.35, 8.65, 2.72, 4.1, 1.6));
        if (brk) {
          const q = Q(6.6, 8.4, 2.88, 3.95, 0);
          poly(g, '#2A2C40', q);
          for (let i = 0; i < 4; i++) {
            const [x, y] = q[i],
              n = q[(i + 1) % 4],
              p = q[(i + 3) % 4];
            poly(g, 'rgba(235,244,255,.9)', [
              [x, y],
              [x + (n[0] - x) * 0.3, y + (n[1] - y) * 0.3],
              [x + (p[0] - x) * 0.28, y + (p[1] - y) * 0.28]
            ]);
          }
        } else poly(g, 'rgba(235,244,255,.92)', Q(6.6, 8.4, 2.88, 3.95, 0));
        if (red) {
          const q = Q(6.5, 8.5, 2.8, 4.02, 0);
          g.strokeStyle = '#FF2A1E';
          g.lineWidth = 2.5;
          g.beginPath();
          q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.stroke();
        }
        const s = P(bx, 7.5, 4.12),
          sx = Math.round(s[0]),
          sy = Math.round(s[1] + wob) - 9;
        g.fillStyle = INK;
        g.fillRect(sx - 8, sy - 5, 16, 11);
        txt(g, red ? '0' : sc, sx + 0.5, sy + 1, '#FF4A2E');
      }
      g.save();
      g.translate(c[0] + sg * 7, c[1] + wob);
      g.rotate(-sg * A);
      g.translate(-sg * 7, 0);
      if (!front) {
        g.fillStyle = INK;
        g.fillRect(sg > 0 ? 6 : -10, -2, 4, 5);
        half(g, 7, 2.6, 0);
        this.netDraw(g, t, 1, 0);
      } else {
        this.netDraw(g, t, 1, 1);
        half(g, 7, 2.6, 1);
      }
      g.restore();
      return;
    }
    const s = c[2],
      dst = (this.A ? L - X : X) - this.cu;
    if (dst < 2 || t !== this.A) return;
    if (!front) {
      const b = P(bx, 7.5, 0),
        S2 = b[2],
        cx = b[0],
        top = HZ0 + (6.75 - 3.95) * S2 + wob,
        bw = 0.92 * S2,
        bh = 1.08 * S2,
        pf = P(X + sg * 2.7, 7.5, 0);
      g.fillStyle = INK;
      g.fillRect(pf[0] - 5, top + 6, 10, pf[1] - top - 6);
      g.fillStyle = '#7C8498';
      g.fillRect(pf[0] - 3, top + 6, 6, pf[1] - top - 6);
      g.fillStyle = red ? '#FF2A1E' : INK;
      g.fillRect(cx - bw - 2, top - 2, bw * 2 + 4, bh + 4);
      g.fillStyle = brk ? '#2A2C40' : 'rgba(214,230,250,.94)';
      g.fillRect(cx - bw, top, bw * 2, bh);
      if (brk)
        for (const i of [-1, 1]) {
          poly(g, '#D6E6FA', [
            [cx + i * bw, top],
            [cx + i * bw * 0.5, top],
            [cx + i * bw, top + bh * 0.45]
          ]);
          poly(g, '#D6E6FA', [
            [cx + i * bw, top + bh],
            [cx + i * bw * 0.6, top + bh],
            [cx + i * bw, top + bh * 0.6]
          ]);
        }
      else {
        g.fillStyle = '#fff';
        g.fillRect(cx - bw, top, bw * 2, 2);
        g.strokeStyle = '#D8352A';
        g.lineWidth = 2;
        g.strokeRect(Math.round(cx - 0.3 * S2), Math.round(top + bh - 0.62 * S2), Math.round(0.6 * S2), Math.round(0.45 * S2));
      }
      g.fillStyle = INK;
      g.fillRect(cx - 10, top - 14, 20, 12);
      txt(g, red ? '0' : sc, cx + 0.5, top - 7, '#FF4A2E');
    }
    g.save();
    g.translate(c[0], c[1] + wob);
    const rx = 0.42 * s,
      ry = 0.13 * s * (1 + A * 1.6);
    if (!front) {
      half(g, rx, ry, 0);
      this.netDraw(g, t, rx / 7, 0);
    } else {
      this.netDraw(g, t, rx / 7, 1);
      half(g, rx, ry, 1);
    }
    g.restore();
  };
  const HZ0 = 5;
  // ---- players, referees, coaches
  V.sprOf = function (p) {
    const m = this.m,
      sd = this.sd,
      c = this.clk,
      kit = this.kits[p.t],
      id = p.t + '.' + p.d.num + (p.t > 7 ? p.d.name : '') + '.';
    let pose = p.pose,
      sx = p.face < 0 ? -1 : 1;
    const mv = p.sp > 1.1,
      f = ((c * (p.turbo ? 14 : 11) + p.i) | 0) % 4;
    if (pose === 'run') pose = (m.b.own === p ? 'drib' : 'run') + f;
    else if (HL.CEL.test(pose)) {
      if (mv && !(p.z > 0.3)) pose += '@' + f;
      else if (pose === 'chest' && ((c * 6) | 0) % 2) pose = 'chest1';
    } else if (pose === 'tired' && ((c * 2.4 + p.i * 0.4) | 0) % 2) pose = 'tired1';
    let q = p.tw ?? 1;
    if (pose === 'spin') q = Math.cos(cl((m.t - (p.sp0 || 0)) / 0.36, 0, 1) * 6.283);
    q = Math.sign(q || 1) * Math.max(0.3, Math.abs(q));
    if (sd) return { im: spr('s', id, kit, p.d, pose), sx: sx * q };
    const du = this.A ? -1 : 1,
      vx = p.vx * du,
      away = /dribble|drib|shoot|follow|gather|layup|dunk|hang|wm|btl|fade|btb|spin/.test(pose),
      fr = mv && /run|drib|@/.test(pose) ? vx < -0.3 : away ? q < 0 : p.t !== this.A;
    return { im: spr('v', id, kit, p.d, pose, fr), sx: Math.abs(q) };
  };
  V.man = function (g, p) {
    const sd = this.sd,
      [x, y, s] = this.P(p.x, p.y, p.z),
      k = sd ? 1 : s / SZ,
      z = this.zz,
      R = z > 1.02 ? (v) => Math.round(v * z) / z : Math.round;
    if (p.hot > 0) this.flame(x, y - 8 * k, k);
    else if (p.stam < 28 && p.t < 2 && Math.random() < 0.07)
      this.fx.push({
        k: 'd',
        x: x + (Math.random() - 0.5) * 8 * k,
        y: y - 38 * k,
        vx: (Math.random() - 0.5) * 26,
        vy: -8,
        g: 150,
        t: 0,
        d: 0.4,
        z: 1,
        c: '#BFE9FF'
      });
    const { im, sx } = this.sprOf(p);
    g.save();
    g.translate(R(x), R(y));
    if (sd) {
      if (sx !== 1) g.scale(sx, 1);
      g.drawImage(im, -29, -65);
    } else {
      const q = k * 1.02;
      g.scale(q * sx, q);
      g.drawImage(im, -30, -65, 60, 72);
    }
    g.restore();
  };
  V.mirror = function (g, p) {
    const [x, y, s] = this.P(p.x, p.y),
      k = this.sd ? 1 : s / SZ,
      { im, sx } = this.sprOf(p);
    g.save();
    g.translate(Math.round(x), Math.round(y + 2 + (p.z || 0) * SZ * 0.55 * k));
    g.scale(sx * k, -0.58 * k);
    g.drawImage(im, this.sd ? -29 : -30, -65);
    g.restore();
  };
  V.ball = function (g) {
    const m = this.m,
      b = m.b,
      f = m.fl,
      sd = this.sd,
      hot = (b.own && b.own.hot > 0) || (f && f.p && f.p.hot > 0),
      leg = m.lastShot && m.lastShot.leg && /shot|rim/.test(b.st),
      z = this.zz;
    if (f && (b.st === 'pass' || b.st === 'shot'))
      for (let i = 5; i > 0; i--) {
        const t = f.t - i * 0.022;
        if (t > 0) {
          const [x, y, s] = this.P(...m.at(f, t)),
            r = (3.4 - i * 0.45) * (sd ? 1 : s / SZ) * (leg ? 2 : 1);
          oval(
            g,
            x,
            y,
            r,
            r,
            leg ? `rgba(255,216,58,${0.8 - i * 0.12})` : hot ? `rgba(255,120,20,${0.8 - i * 0.12})` : `rgba(255,255,255,${0.42 - i * 0.07})`
          );
        }
      }
    const [x, y, s] = this.P(b.x, b.y, b.z),
      base = sd ? 3 : cl(Math.round((3 * s) / SZ), 2, 7),
      zm = z > 1.3,
      r = zm ? Math.round(base * z) : base,
      im = ballTex((b.spin | 0) % 4, r, hot || leg);
    if (hot || leg) this.flame(x, y, 0.5);
    if (zm) {
      const w = im.width / z;
      g.drawImage(im, x - w / 2, y - w / 2, w, w);
    } else g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
  };
  V.walk = function (r, x, y, v, dt) {
    const dx = x - r.x,
      dy = y - r.y,
      d = Math.hypot(dx, dy),
      s = Math.min(v, d * 3);
    r.sp = s;
    if (d > 0.05) {
      r.vx = (dx / d) * s;
      r.x += r.vx * dt;
      r.y += (dy / d) * s * dt;
    }
    if (s > 1.1) {
      r.pose = 'run';
      if (Math.abs(r.vx) > 0.3) r.face = r.vx > 0 ? 1 : -1;
    } else if (r.pt <= 0) {
      r.pose = 'idle';
      r.face = this.m.b.x > r.x ? 1 : -1;
    }
    if (r.pt > 0) {
      r.pt -= dt;
      if (s < 1.6) r.pose = r.sign;
    }
  };
  V.sign = function (r, s, d) {
    r.sign = s;
    r.pt = d;
  };
  V.crewStep = function (dt) {
    const m = this.m,
      b = m.b,
      o = m.off,
      [a, c] = this.refs;
    this.walk(a, cl(b.x + (o > 0 ? 3.5 : o === 0 ? -3.5 : 0), 3, 25), -0.3, 5.6, dt);
    const tx = o < 0 ? 17 : HX[o] > L / 2 ? L + 0.7 : -0.7,
      far = Math.abs(tx - c.x) > 2.5;
    this.walk(c, tx, far ? 14.7 : 12.7, 6.4, dt);
    this.coach.forEach((q, i) => {
      const x0 = i ? 18.2 : 9.8;
      this.walk(q, x0 + Math.sin(this.clk * 0.35 + i * 2) * 0.8, -1.25, 1.3, dt);
      if (q.pt <= 0 && Math.random() < dt * 0.14) this.sign(q, ['point', 'cold', 'cold'][(Math.random() * 3) | 0], 2);
    });
    for (const t of [0, 1]) {
      this.bup[t] = Math.max(0, this.bup[t] - dt);
      this.sadB[t] = Math.max(0, this.sadB[t] - dt);
    }
  };
  // ---- benches, scorer's table and its light board
  V.bench = function (g) {
    const c = this.clk,
      h = this.m.homeT || 0;
    for (const t of [0, 1]) {
      const x0 = t ? 19.3 : 3.1,
        up = this.bup[t],
        K = css(this.kits[t].j);
      this.res[t].forEach((d, i) => {
        const [x, y] = this.P(x0 + i * 1.2, -1.55);
        if (x < this.ox - 30 || x > this.ox + this.w + 30) return;
        g.fillStyle = INK;
        g.fillRect(Math.round(x) - 9, Math.round(y) - 22, 18, 22);
        g.fillStyle = K;
        g.fillRect(Math.round(x) - 8, Math.round(y) - 21, 16, 13);
        const u = up > 0 ? Math.max(0, Math.sin(c * 9 + i * 1.3)) * Math.min(1, up) * 6 : 0,
          pose = up > 0 ? ((i + ((c * 1.4) | 0)) % 3 ? 'win' : 'flex') : this.sadB[t] > 0 && i % 2 ? 'sad' : 'sit';
        g.drawImage(spr('v', t + '.' + d.num + '.', this.kits[t], d, pose, true), Math.round(x) - 30, Math.round(y - u) - 65);
      });
    }
    const [a, y] = this.P(11, -1.3),
      [b] = this.P(17, -1.3),
      w = Math.round(b - a),
      x = Math.round(a),
      Y = Math.round(y) - 15,
      F = this.led,
      on = F && F.t > 0,
      s = on ? F.s : `${HL.VENUE[this.vid].name.toUpperCase()}   *   ${this.m.teams[h].name.toUpperCase()}   *   `;
    g.fillStyle = INK;
    g.fillRect(x, Y, w, 16);
    g.fillStyle = '#1B1E33';
    g.fillRect(x + 2, Y + 2, w - 4, 11);
    g.save();
    g.beginPath();
    g.rect(x + 3, Y + 2, w - 6, 11);
    g.clip();
    if (on) {
      if (((c * 6) | 0) % 2 || F.t < 0.3) txt(g, s, x + w / 2, Y + 8, F.c || '#FFD83A');
    } else {
      g.font = INT;
      const tw = this.lw && this.ls === s ? this.lw : ((this.ls = s), (this.lw = Math.ceil(g.measureText(s).width))),
        o = (c * 22) % tw;
      for (let q = -o; q < w; q += tw) txt(g, s, x + 3 + q, Y + 8, '#FF9A3A', INT, 'left');
    }
    g.restore();
  };
  V.say = function (s, t = 1.8, c) {
    this.led = { s, t, c };
  };
  // ---- hall: cardboard signs and two hanging screens
  V.signs = function (g, ox, y, w) {
    const f = Math.max(...this.fan),
      df = this.chanting;
    for (let i = 0; i < 15; i++) {
      const u = Math.abs(Math.sin(i * 41.3 + 2) * 917.7) % 1,
        x = Math.round(30 + (i * (WW - 60)) / 14 + u * 26 - ox);
      if (x < -40 || x > w + 40) continue;
      const need = 0.1 + (i % 5) * 0.13;
      const up = cl((f - need) * 4 + (df ? 1 : 0), 0, 1);
      if (up <= 0) continue;
      const s = df && i % 2 ? 'DE-FENSE' : this.words[i % this.words.length],
        W = s.length * 6 + 8,
        Y = Math.round(y + 22 + (i % 3) * 15 + (1 - up) * 10 - Math.abs(Math.sin(this.clk * 5 + i)) * 3 * up);
      g.fillStyle = INK;
      g.fillRect((x - W / 2 - 1) | 0, Y - 6, W + 2, 13);
      g.fillStyle = ['#fff', '#FFE27A', '#fff'][i % 3];
      g.fillRect(((x - W / 2 - 1) | 0) + 1, Y - 5, W, 11);
      txt(g, s, x, Y + 1, i % 2 ? '#C22A20' : INK);
    }
  };
  V.screens = function (g, ox, w) {
    const m = this.m,
      q = this.scr,
      X = [250, WW - 250],
      c = this.clk;
    for (const x0 of X) {
      const x = Math.round(x0 - ox * 0.92 - (WW / 2 - w / 2) * 0.08),
        y = 34;
      if (x < -50 || x > w + 50) continue;
      g.fillStyle = INK;
      g.fillRect(x - 26, 0, 2, y);
      g.fillRect(x + 24, 0, 2, y);
      g.fillRect(x - 38, y - 3, 76, 48);
      g.fillStyle = '#4A5068';
      g.fillRect(x - 36, y - 1, 72, 44);
      g.fillStyle = '#10142C';
      g.fillRect(x - 34, y + 1, 68, 40);
      if (q.t < 2.1 && q.p) {
        const p = q.p;
        g.fillStyle = css(this.kits[p.t].j);
        g.fillRect(x - 34, y + 1, 30, 40);
        g.drawImage(spr('v', p.t + '.' + p.d.num + '.', this.kits[p.t], p.d, 'win', true), 14, 22, 32, 38, x - 34, y + 3, 32, 38);
        txt(g, String(q.pts), x + 16, y + 14, '#FFD83A', '700 16px Silkscreen, monospace');
        txt(g, 'PTS', x + 16, y + 28, '#fff');
      } else if (q.t < 4.8 && q.clip && q.clip.length) {
        const n = q.clip,
          i = Math.min(n.length - 1, (((q.t - 2.1) / 2.4) * n.length) | 0);
        g.drawImage(n[i][0], x - 34, y + 1, 68, 40);
        if (((c * 3) | 0) % 2) txt(g, 'REPLAY', x, y + 36, '#FFD83A');
      } else {
        for (const t of [0, 1]) {
          g.fillStyle = css(this.kits[t].j);
          g.fillRect(x - 34 + t * 34, y + 1, 34, 11);
          txt(g, m.teams[t].id, x - 17 + t * 34, y + 7, HL.gfx.lum(this.kits[t].j) > 150 ? INK : '#fff');
          txt(g, String(m.pts[t]), x - 17 + t * 34, y + 22, '#fff', '700 16px Silkscreen, monospace');
        }
        const s = Math.max(0, Math.ceil(m.clock));
        txt(g, `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`, x, y + 36, '#FF9A3A');
      }
    }
  };
  V.film = function (dt) {
    const q = this.scr;
    q.t += dt;
    if (this.rp || this.half > 0 || (q.k += dt) < 0.1) return;
    q.k = 0;
    const n = q.buf.length < 24 ? canvas(68, 40) : q.buf.shift(),
      x = n[1],
      W = 200;
    x.drawImage(this.c, cl((this.lastBX || this.w / 2) - W / 2, 0, this.w - W), 70, W, 118, 0, 0, 68, 40);
    q.buf.push(n);
  };
  // ---- what happens in the hall when something happens on the floor
  const react = V.react;
  V.react = function (e) {
    const m = this.m,
      SN = FL.sound,
      h = m.homeT || 0;
    if (e.e === 'buzzer' && e.quiet) {
      const p = SN.play;
      SN.play = () => {};
      react.call(this, e);
      SN.play = p;
    } else if (e.e === 'rim' && e.roll) SN.play('rim');
    else if (e.e !== 'dunk') react.call(this, e);
    switch (e.e) {
      case 'tick':
        SN.play('tick');
        this.rm[m.b.x > L / 2 ? 0 : 1].v += 1.1;
        break;
      case 'zero':
        SN.play('siren');
        this.red = 9;
        break;
      case 'viol':
        this.red = 1.2;
        this.sign(this.refs[0], 'three', 1.2);
        break;
      case 'out':
        this.sign(this.refs[0], 'point', 1);
        break;
      case 'dive':
        this.dust(e.p.x, e.p.y, 8);
        SN.play('drop');
        break;
      case 'five': {
        SN.play('clap');
        const [x, y, s] = this.P((e.p.x + e.q.x) / 2, (e.p.y + e.q.y) / 2, 2.1);
        this.fx.push({ k: 's', x, y, r: 6 * (this.sd ? 1 : s / 20), t: 0, d: 0.14 });
        break;
      }
      case 'shot':
        if (e.three) this.sign(this.refs[1], 'three', 1.1);
        break;
      case 'stepback':
        this.dust(e.p.x, e.p.y, 7);
        SN.play('squeak');
        break;
      case 'fly':
        if (e.big && !this.cine && this.rt - this.lastCine > 14 && this.opt.slow !== 'Off') {
          this.cine = { k: 'dunk', p: e.p, t: 0 };
          this.lastCine = this.rt;
          SN.play('whoosh');
        }
        break;
      case 'clutch':
        this.cine = { k: 'clutch', t: 0, h: e.p.t, p: e.p };
        this.rpq = null;
        break;
      case 'dunk':
        this.lastDunk = e;
        if (e.shat) {
          SN.play('glass');
          this.broke[e.p.t] = 1;
          const [x, y] = this.P(HX[e.p.t] + (e.p.t ? -0.4 : 0.4), 7.5, 3.4);
          for (let i = 0; i < 110; i++)
            this.fx.push({
              k: 'd',
              x: x + (Math.random() - 0.5) * 12,
              y: y + (Math.random() - 0.5) * 26,
              vx: (Math.random() - 0.5) * 170 + (e.p.t ? 50 : -50),
              vy: -20 - Math.random() * 90,
              g: 260,
              t: 0,
              d: 0.8 + Math.random() * 0.7,
              z: 2 + ((Math.random() * 3) | 0),
              c: ['#EAF4FF', '#8FD0FF', '#fff'][(Math.random() * 3) | 0]
            });
          this.say('CALL THE GLASS MAN!', 3);
        }
        break;
      case 'make': {
        const t = e.t,
          d = /dunk|oop/.test(e.kind),
          D = d && this.lastDunk,
          big = e.kind === 'oop' || (D && (D.big || D.shat)) || e.leg,
          hot = d || e.val > 2 || (m.q >= 4 && m.clock < 40);
        if (this.scr.p !== e.p || this.scr.t > 5) {
          this.scr = { ...this.scr, t: 0, p: e.p, pts: m.st(e.p).pts, clip: hot ? this.scr.buf : null, buf: hot ? [] : this.scr.buf };
        }
        if (hot) this.bup[t] = d ? 2.4 : 1.7;
        if (d) {
          this.sadB[1 - t] = 1.8;
          for (const q of this.cams)
            if (Math.abs(q.x - HX[t]) < 6) {
              const [x, y] = this.P(q.x, q.y, 1.3);
              this.fx.push({ k: 's', x, y, r: 9, t: -Math.random() * 0.1, d: 0.16 });
            }
        }
        this.say(
          d
            ? DK[D && D.style]
              ? DK[D.style] + '!'
              : 'SLAM DUNK!'
            : e.val > 2
              ? 'THREE!'
              : `${e.p.d.name.split(' ').pop().toUpperCase()} +${e.val}`,
          1.8,
          t === h ? '#FFD83A' : '#fff'
        );
        if (e.val > 2) this.sign(this.refs[1], 'win', 1);
        this.sign(this.coach[t], hot ? 'win' : 'point', 1.3);
        if (this.opt.rep !== 'Off' && big && this.rt - this.lastRp > 55 && !(this.cine && this.cine.k === 'clutch') && m.clock > 0)
          this.rpq = { at: this.rt + 0.72, from: this.rt - (d ? 1.15 : 1.5), hit: this.rt, to: this.rt + 0.5, t };
        if (m.clock <= 0) this.mk0 = this.rt;
        break;
      }
      case 'block':
        this.bup[e.p.t] = 1.5;
        this.say('REJECTED!');
        break;
      case 'steal':
        this.bup[e.p.t] = 0.9;
        break;
      case 'rim':
        if (e.clutch) {
          SN.fan(this.cine && this.cine.h === h ? 'groan' : 'roar', 1, 0.1);
        }
        break;
      case 'buzzer':
        this.red = e.fin ? 5 : 2.4;
        if (e.gw) {
          const t = e.gw.t;
          this.conf = 6;
          this.confT = t;
          for (let i = 0; i < 70; i++)
            this.bits.push({
              x: Math.random() * this.w,
              y: -Math.random() * 150,
              v: 60 + Math.random() * 50,
              p: Math.random() * 6,
              c: ['#FFD83A', '#fff', css(this.kits[t].j)][i % 3]
            });
          this.bup[t] = 6;
          this.sadB[1 - t] = 6;
          this.crowdUp(h, t === h ? 1.2 : 0.3, 0, 6);
          SN.fan(t === h ? 'try' : 'groan', 1.2, 0.1);
          this.say('GAME WINNER!', 6);
          if (t === h) this.mascot('flip');
          if (this.opt.rep !== 'Off')
            this.rpq = {
              at: this.rt + 2.7,
              from: (this.mk0 || this.rt) - 1.9,
              hit: this.mk0 || this.rt,
              to: (this.mk0 || this.rt) + 0.6,
              t,
              any: 1
            };
        }
        break;
      case 'newq':
        this.red = 0;
        this.broke = [0, 0];
        this.cine = null;
        break;
    }
  };
  // ---- cameras. rate = how fast time runs, view goes to `foc` when zt > 1
  V.rate = function () {
    const c = this.cine,
      m = this.m,
      b = m && m.b;
    if (!c) return 1;
    if (c.k === 'dunk') return c.end ? 0.75 : 0.5;
    if (c.end !== undefined) return 0.7;
    if (b.st === 'shot') return m.fl.t / m.fl.T < 0.4 ? 0.9 : 0.48;
    return 0.5;
  };
  V.direct = function (real) {
    const c = this.cine,
      m = this.m,
      b = m.b;
    let Z = 1;
    if (this.rp) {
      Z = 1.65;
      this.foc = [b.x + (HX[this.rp.t] - b.x) * 0.45, 7.5, cl(b.z, 1, 2.6)];
    } else if (c) {
      c.t += real;
      if (c.k === 'dunk') {
        Z = 1.42;
        this.foc = [c.p.x, c.p.y, c.p.z + 1.6];
        if (c.end === undefined && !(c.p.act && c.p.act.k === 'dunk')) c.end = 0.3;
        if (c.t > 4) c.end = 0;
      } else {
        this.foc = [HX[c.h], 7.5, RIM - 0.1];
        Z = b.st === 'shot' ? (m.fl.t / m.fl.T > 0.32 ? 2.7 : 1) : 2.7;
        if (c.end === undefined && !/shot|rim/.test(b.st)) c.end = 0.42;
      }
      if (c.end !== undefined && (c.end -= real) <= 0) {
        this.cine = null;
        Z = 1;
      }
    }
    this.zz += (Z - this.zz) * (1 - Math.exp(-real * (Z < this.zz ? 7 : 5.5)));
    if (Z === 1 && this.zz < 1.012) this.zz = 1;
    this.zt = Z;
    const tense = !!c && c.k === 'clutch' && c.end === undefined;
    this.hush += ((tense ? 1 : 0) - this.hush) * (1 - Math.exp(-real * 7));
    if (tense && c.t > 0.4 && (this.beat -= real) <= 0) {
      this.beat = 0.62;
      FL.sound.play('heart');
    }
  };
  V.lens = function () {
    const z = this.zz,
      w = this.w;
    if (z <= 1) return [1, 0, 0];
    const [X, Y] = this.P(...this.foc),
      px = X - (this.sd ? this.ox : 0),
      k = Math.min(1, (z - 1) / 0.4);
    return [z, cl(px * (1 - z) + (w / 2 - px) * k, w * (1 - z), 0), cl(Y * (1 - z) + (HH * 0.5 - Y) * k, HH * (1 - z), 0)];
  };
  const stands = V.stands;
  V.stands = function (dt) {
    if (this.hush > 0.15) {
      const s = FL.sound.crowd;
      FL.sound.crowd = () => {};
      stands.call(this, dt);
      FL.sound.crowd = s;
      s(0.05, 0.1);
    } else stands.call(this, dt);
    const m = this.m,
      h = m.homeT || 0,
      D = Math.abs(m.pts[0] - m.pts[1]);
    this.chanting = m.phase === 'live' && m.off === 1 - h && m.q >= 4 && m.clock < 60 && m.clock > 1 && D < 9 && !this.cine && !this.rp;
    if (this.chanting && (this.chant -= dt) <= 0) {
      this.chant = 1.75;
      FL.sound.play('chant');
      this.say('DE-FENSE!', 1.1, '#FF5A4A');
    }
    if (this.led) this.led.t -= dt;
    this.red = Math.max(0, this.red - dt);
  };
  // ---- one picture
  V.draw = function (dt, real = dt) {
    const m = this.m,
      g = this.g,
      w = this.w;
    if (!m) return;
    if (this.scene) return this.drawScene(dt);
    if (!this.bg) this.build();
    if (this.intro > 0) return this.drawIntro(real);
    this.clk += dt;
    if (this.half > 0) this.half = Math.max(0.001, this.half - dt);
    this.stands(dt);
    this.physics(dt);
    this.shk = Math.max(0, this.shk - dt * 14);
    this.crewStep(dt);
    this.follow(dt);
    this.direct(real);
    const sx = Math.round((Math.random() - 0.5) * this.shk),
      sy = Math.round((Math.random() - 0.5) * this.shk),
      sd = this.sd,
      [z, tx, ty] = this.lens(),
      show = this.half > 0,
      b = m.b;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#0E1024';
    g.fillRect(0, 0, w, HH);
    g.setTransform(z, 0, 0, z, tx, ty);
    let hy = 0;
    if (sd) {
      this.seats(g, this.ox + 7, WB - 154, w);
      this.seats(g, this.ox, WB - 84, w);
      this.signs(g, this.ox, WB - 84, w);
      this.banners(g, this.ox, w, 10);
      this.screens(g, this.ox, w);
      g.translate(sx - this.ox, sy);
      g.drawImage(this.bg, 0, 0);
    } else {
      hy = Math.round(this.P(this.A ? -2.6 : L + 2.6, 7.5)[1]);
      const o = WW / 2 - w / 2 + Math.round((this.cv - 7.5) * 8);
      this.seats(g, o + 7, hy - 154, w);
      this.seats(g, o, hy - 84, w);
      this.signs(g, o, hy - 84, w);
      this.banners(g, WW / 2 - w / 2, w, 10);
      g.translate(sx, sy);
      g.fillStyle = dh(this.V.apron, 0.72);
      g.fillRect(-9, hy, w + 18, HH - hy + 9);
      HL.gfx.floor(g, this.V, (x, y) => this.P(x, y), false);
    }
    if (this.opt.flash !== 'Off') {
      const f = Math.max(...this.fan) + (this.hush > 0.5 ? 0.5 : 0);
      if (Math.random() < dt * (0.6 + f * 3)) this.fl.push({ t: 0, u: Math.random(), v: Math.random() });
      this.fl = this.fl.filter((q) => (q.t += dt) < 0.13);
      for (const q of this.fl)
        if (q.t > 0) {
          const x = (q.u * w + (sd ? this.ox : 0)) | 0,
            y = ((sd ? WB - 84 : hy - 84) + q.v * 68) | 0,
            r = q.t < 0.06 ? 3 : 2;
          g.fillStyle = 'rgba(255,255,255,.4)';
          g.fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1);
          g.fillStyle = '#fff';
          g.fillRect(x - r - 1, y, r * 2 + 3, 1);
          g.fillRect(x, y - r - 1, 1, r * 2 + 3);
        }
    } else this.fl = [];
    if (this.hush > 0.02) {
      g.fillStyle = `rgba(6,7,18,${0.62 * this.hush})`;
      g.fillRect((sd ? this.ox : 0) - 9, -9, w + 18, (sd ? WB : hy) + 9);
      g.fillStyle = `rgba(6,7,18,${0.3 * this.hush})`;
      g.fillRect((sd ? this.ox : 0) - 9, sd ? WB : hy, w + 18, HH);
    }
    if (sd) this.bench(g);
    const cz = this.cine && this.cine.k === 'clutch' ? this.cine.h : -1,
      up = sd ? 60 : this.A ? 60 : -60;
    const near = (x) => sd || (this.A ? L - x : x) - this.cu > 2,
      it = [],
      P = show ? [] : m.p,
      crew = show ? [] : sd ? [...this.refs, ...this.coach, ...this.cams] : this.refs.filter((r) => near(r.x));
    g.globalAlpha = 0.15;
    for (const p of P) if (near(p.x)) this.mirror(g, p);
    if (sd) for (const p of this.refs) this.mirror(g, p);
    g.globalAlpha = 1;
    for (const p of [...P, ...crew])
      if (near(p.x)) {
        const [x, y, s] = this.P(p.x, p.y),
          k = sd ? 1 : s / SZ;
        oval(g, x, y, (10 - p.z * 3) * k, 3.1 * k, 'rgba(40,15,0,.34)');
        it.push({ x: p.x, y: p.y, p });
      }
    if (!show && near(b.x)) {
      const [x, y, s] = this.P(b.x, b.y),
        k = sd ? 1 : s / SZ;
      oval(g, x, y, 3.4 * k, 1.4 * k, 'rgba(30,10,0,.45)');
      const f = cz >= 0 && Math.abs(b.x - HX[cz]) < 2.2 && b.z > 1.2;
      it.push({ x: b.x + (f && !sd ? up : 0), y: b.y + 0.02 + (f && sd ? up : 0), ball: 1 });
      this.lastBX = x - (sd ? this.ox : 0);
    }
    if (!show && m.phase === 'live' && !this.rp && !(this.cine && this.cine.k === 'clutch')) this.under(g);
    for (const t of [0, 1]) {
      const q = t ? -1 : 1,
        X = HX[t] + (t === cz && !sd ? up : 0),
        Y = t === cz && sd ? up : 0;
      it.push({ x: X + q * (sd ? 0 : 0.32), y: 7.16 + Y, hoop: t }, { x: X - q * (sd ? 0 : 0.12), y: 7.62 + Y, hoop: t, fr: 1 });
    }
    it.push({ x: this.mas.x, y: -1.2, mas: 1 });
    if (sd) it.sort((a, c) => a.y - c.y);
    else it.sort((a, c) => (this.A ? a.x - c.x : c.x - a.x));
    this.mas.t += dt;
    for (const o of it) {
      if (o.p) this.man(g, o.p);
      else if (o.ball) this.ball(g);
      else if (o.mas) this.drawMascot(g, dt);
      else {
        this.hoop(g, o.hoop, o.fr);
        if (show && o.hoop === 0 && o.fr) this.showNow(g, dt);
      }
    }
    if (!show && !this.rp && !(this.cine && this.cine.k === 'clutch')) this.marks(g);
    this.effects(g, dt);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.rp && (this.conf > 0 || this.bits.length)) this.rain(g, dt);
    if (!this.rp && z < 1.05) this.film(dt);
    const bar = Math.round(cl(Math.max(this.hush, this.rp ? 1 : 0), 0, 1) * 16);
    if (bar) {
      g.fillStyle = '#08091A';
      g.fillRect(0, 0, w, bar);
      g.fillRect(0, HH - bar, w, bar);
    }
    if (this.wipe > 0) {
      this.wipe -= real;
      const x = ((1 - this.wipe / 0.28) * 2.2 - 1.1) * w;
      poly(g, '#FFC917', [
        [x, 0],
        [x + w * 0.8, 0],
        [x + w * 0.55, HH],
        [x - w * 0.25, HH]
      ]);
    }
  };
  V.rain = function (g, dt) {
    this.conf -= dt;
    const K = this.kits[this.confT || 0],
      C = [css(K.j), css(K.t), '#FFD83A', '#fff'];
    if (this.conf > 1)
      for (let i = 0; i < 3; i++)
        if (this.bits.length < 220)
          this.bits.push({
            x: Math.random() * this.w,
            y: -4,
            v: 34 + Math.random() * 40,
            p: Math.random() * 6,
            c: C[(Math.random() * 4) | 0]
          });
    this.bits = this.bits.filter((q) => (q.y += q.v * dt) < HH);
    for (const q of this.bits) {
      const a = Math.sin(this.clk * 5 + q.p);
      g.fillStyle = q.c;
      g.fillRect((q.x + Math.sin(this.clk * 2 + q.p) * 6) | 0, q.y | 0, a > 0 ? 3 : 2, Math.abs(a) > 0.4 ? 2 : 1);
    }
  };
  // ---- replay: the last seconds are kept, thirty pictures a second
  const KEYS = ['x', 'y', 'z', 'vx', 'sp', 'tw', 'pose', 'face', 'hot', 'stam', 'sp0', 'turbo'],
    NUM = 6;
  V.snap = function (dt) {
    this.rt += dt;
    if (this.rt - this.snapT < 0.032) return;
    this.snapT = this.rt;
    const m = this.m,
      b = m.b,
      q = this.rec.length > 170 ? this.rec.shift() : {};
    q.t = this.rt;
    q.mt = m.t;
    q.p = m.p.map((p) => KEYS.map((k) => p[k]));
    q.b = [b.x, b.y, b.z, b.spin, b.st];
    q.own = b.own ? b.own.i : -1;
    this.rec.push(q);
  };
  V.replayDue = function () {
    const q = this.rpq,
      m = this.m;
    if (!q || this.rt < q.at) return false;
    this.rpq = null;
    if (!q.any && m.phase !== 'dead') return false;
    const r = this.rec.filter((f) => f.t >= q.from && f.t <= q.to);
    if (r.length < 20) return false;
    this.rp = { t: q.t, r, u: r[0].t, hit: q.hit, done: 0, age: 0, keep: { A: this.A, cx: this.cx, cu: this.cu, cv: this.cv } };
    this.lastRp = this.rt;
    this.fx = [];
    this.wipe = 0.28;
    this.A = q.t;
    this.cx = HX[q.t] + (q.t ? 3 : -3);
    this.cine = null;
    FL.sound.play('whoosh');
    return true;
  };
  V.replayEnd = function () {
    const k = this.rp.keep;
    this.rp = null;
    Object.assign(this, k);
    this.zz = 1;
    this.wipe = 0.28;
    this.fx = [];
  };
  V.playReplay = function (dt) {
    const q = this.rp,
      m = this.m,
      r = q.r;
    q.age += dt;
    const sp = q.u > q.hit - 0.5 && q.u < q.hit + 0.25 ? 0.38 : 0.8;
    q.u += dt * sp;
    if (q.u >= q.hit && !q.done) {
      q.done = 1;
      this.net[q.t] = 1;
      FL.sound.play('swish');
      if (r.some((f) => f.p.some((p) => p[6] === 'hang'))) {
        this.bend[q.t] = 1;
        FL.sound.play('dunk');
      }
    }
    let i = r.findIndex((f) => f.t > q.u);
    if (i < 0) {
      this.replayEnd();
      return false;
    }
    i = Math.max(1, i);
    const a = r[i - 1],
      b = r[i],
      u = cl((q.u - a.t) / (b.t - a.t || 1), 0, 1),
      mix = (x, y) => x + (y - x) * u,
      mm = Object.create(m);
    mm.p = m.p.map((p, j) => {
      const o = Object.create(p);
      KEYS.forEach((k, n) => {
        o[k] = n < NUM ? mix(a.p[j][n] ?? 1, b.p[j][n] ?? 1) : a.p[j][n];
      });
      return o;
    });
    mm.b = Object.create(m.b);
    [mm.b.x, mm.b.y, mm.b.z, mm.b.spin] = [0, 1, 2, 3].map((n) => mix(a.b[n], b.b[n]));
    mm.b.st = a.b[4];
    mm.b.own = a.own < 0 ? null : mm.p[a.own];
    mm.fl = null;
    mm.lastShot = null;
    mm.phase = 'replay';
    mm.t = mix(a.mt, b.mt);
    this.m = mm;
    this.draw(dt * sp, dt);
    this.m = m;
    const g = this.g;
    g.fillStyle = INK;
    g.fillRect(8, HH - 34, 74, 15);
    g.fillStyle = '#E8231E';
    if (((q.age * 2.5) | 0) % 2 === 0) g.fillRect(13, HH - 29, 5, 5);
    txt(g, 'REPLAY', 50, HH - 26, '#fff', '700 9px Silkscreen, monospace');
    return true;
  };
  // ---- lights out: the home five walk in one by one
  V.startIntro = function () {
    this.intro = 5.6;
    this.iT = 0;
    this.iN = -1;
    this.bits = [];
  };
  V.drawIntro = function (dt) {
    const g = this.g,
      w = this.w,
      m = this.m,
      h = m.homeT || 0,
      cam = this.cam,
      F = m.teams[h].five,
      K = this.kits;
    this.iT += dt;
    this.intro -= dt;
    this.clk += dt;
    const t = this.iT,
      out = cl(this.intro / 0.5, 0, 1);
    this.cam = 'Side';
    const ox = (this.ox = Math.round(WW / 2 - w / 2));
    this.fan[h] += (0.8 - this.fan[h]) * dt;
    FL.sound.crowd(0.35 + t * 0.12, 0.4);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    this.seats(g, ox + 7, WB - 154, w);
    this.seats(g, ox, WB - 84, w);
    this.banners(g, ox, w, 10);
    g.translate(-ox, 0);
    g.drawImage(this.bg, 0, 0);
    this.bench(g);
    g.translate(ox, 0);
    g.fillStyle = `rgba(5,6,20,${0.8 * out})`;
    g.fillRect(0, 0, w, HH);
    for (let i = 0; i < 46; i++) {
      const u = Math.abs(Math.sin(i * 91.7) * 4731.3) % 1,
        v = Math.abs(Math.sin(i * 37.1) * 911.9) % 1;
      if (Math.sin(this.clk * 3 + i * 2) > 0.1) {
        g.fillStyle = `rgba(230,240,255,${0.85 * out})`;
        g.fillRect((u * w) | 0, (20 + v * 72) | 0, 2, 2);
      }
    }
    const col = K[h].j.map((x, i) => Math.round((x + 255) / 2)).join();
    for (const d of [-1, 1]) {
      const x = w / 2 + d * 150,
        a = w / 2 + Math.sin(t * 1.7 + d) * 170;
      poly(g, `rgba(${col},${0.16 * out})`, [
        [x - 3, 0],
        [x + 3, 0],
        [a + 40, 200],
        [a - 40, 200]
      ]);
    }
    const n = Math.min(5, Math.floor((t - 0.35) / 0.72) + 1);
    if (n - 1 > this.iN && n > 0) {
      this.iN = n - 1;
      FL.sound.play(n === 5 ? 'try' : 'step');
      FL.sound.fan('roar', 0.5 + n * 0.13, 0);
      if (n === 5) this.conf = 2;
      for (const d of [-1, 1])
        for (let i = 0; i < 14; i++)
          this.fx.push({
            k: 'd',
            x: w / 2 + d * 170 + (Math.random() - 0.5) * 8,
            y: 120,
            vx: (Math.random() - 0.5) * 30,
            vy: -90 - Math.random() * 90,
            g: 120,
            t: 0,
            d: 0.7,
            z: 3,
            c: ['#FFD83A', '#FF8A1F', '#fff'][i % 3]
          });
    }
    for (let i = 0; i < n; i++) {
      const a = cl((t - 0.35 - i * 0.72) / 0.4, 0, 1),
        x = w / 2 + (i - 2) * 58 - (1 - a) * 46,
        y = 196,
        last = (i === n - 1 && n < 5) || (n === 5 && t > 3.6);
      poly(g, `rgba(255,246,205,${(last ? 0.26 : 0.1) * out})`, [
        [w / 2 - 4, 0],
        [w / 2 + 4, 0],
        [x + 26, y],
        [x - 26, y]
      ]);
      oval(g, x, y, 24, 7, `rgba(255,246,205,${0.4 * out})`);
      const pose = a < 1 ? 'run' + (((t * 12) | 0) % 4) : ['three', 'flex', 'win', 'cold', 'point'][i],
        im = spr('v', h + '.' + F[i].num + '.', K[h], F[i], pose, true),
        z = 1.35;
      g.drawImage(im, Math.round(x - 30 * z), Math.round(y - 65 * z), Math.round(60 * z), Math.round(72 * z));
    }
    if (n > 0) {
      const p = F[n - 1],
        s = t > 3.9 ? m.teams[h].name.toUpperCase() : `${p.num}  ${p.name.toUpperCase()}`;
      g.font = '14px "Press Start 2P", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      for (const [i, j] of [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
        [2, 2],
        [-2, 2]
      ])
        g.fillText(s, ((w / 2) | 0) + i, 221 + j);
      g.fillStyle = '#FFD83A';
      g.fillText(s, (w / 2) | 0, 221);
    }
    this.effects(g, dt);
    if (this.conf > 0 || this.bits.length) {
      this.confT = h;
      this.rain(g, dt);
    }
    this.cam = cam;
    if (this.intro <= 0) this.introEnd();
  };
  V.introEnd = function () {
    this.intro = 0;
    this.fx = [];
    this.bits = [];
    this.conf = 0;
    this.wipe = 0.28;
    this.cx = L / 2;
    this.cu = 14 - 12.6;
  };
  void H;
  void star;
  void XS;
})();
