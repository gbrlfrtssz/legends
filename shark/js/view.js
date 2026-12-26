// Beaches, cameras, crowd and closing scenes.
(() => {
  const { side, back, ball, put, tex, LK, K, canvas, css, hx, dk, lt } = FV,
    R = (s) => {
      let a = s;
      return () => (a = (a * 16807) % 2147483647) / 2147483647;
    };
  const poly = (g, c, l) => {
    g.fillStyle = c;
    g.beginPath();
    l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
  };
  const rect = (g, c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const line = (g, a, b, c, w) => {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    g.fillStyle = c;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(a[0] + ((b[0] - a[0]) * i) / n), Math.round(a[1] + ((b[1] - a[1]) * i) / n), w, w);
  };
  const disc = (g, x, y, rx, ry, c) => {
    g.fillStyle = c;
    for (let j = -Math.ceil(ry); j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)));
      if (w) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
    }
  };
  const star = (g, x, y, r) => {
    for (const [q, c] of [
      [r + 2, '#14121C'],
      [r, '#FFD83A'],
      [r * 0.55, '#fff']
    ]) {
      const l = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          d = i % 2 ? q * 0.5 : q;
        l.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      poly(g, c, l);
    }
  };
  const TH = {
    rio: {
      sky: ['#4FB4EC', '#6CC4F1', '#8FD5F5', '#B6E6F7'],
      sea: ['#1C8FC0', '#2AA5CF', '#4CC0DA'],
      sand: '#F2CE86',
      sand2: '#E7BC6C',
      foot: 'rgba(150,95,35,.22)',
      sh: 'rgba(110,65,20,.38)'
    },
    gold: {
      sky: ['#5B3A86', '#A44A86', '#E8696E', '#FF9A5A', '#FFC76A'],
      sea: ['#6A4A8E', '#A05C8A', '#E08A76'],
      sand: '#E9B277',
      sand2: '#D79A62',
      foot: 'rgba(110,50,40,.24)',
      sh: 'rgba(80,30,40,.42)'
    },
    barca: {
      sky: ['#7CC8F2', '#9AD6F6', '#BDE6F8', '#E2F4F6'],
      sea: ['#1678A8', '#1F8DBC', '#3AA8CE'],
      sand: '#EBD3A0',
      sand2: '#DDBF84',
      foot: 'rgba(130,90,40,.2)',
      sh: 'rgba(100,65,25,.36)'
    },
    agadir: {
      sky: ['#0E1238', '#171C4C', '#232A62', '#343A78'],
      sea: ['#141C4A', '#1C2860', '#2A3C7C'],
      sand: '#D9AE72',
      sand2: '#C4965A',
      foot: 'rgba(70,35,30,.28)',
      sh: 'rgba(40,18,30,.45)'
    }
  };
  const palm = (g, x, y, h, s = 1, dark, sw = 0) => {
    const t = dark ? '#2A1C38' : '#8A5A2E',
      l = dark ? '#1E1A3C' : '#1F8A48',
      l2 = dark ? '#2C2652' : '#36AE5E';
    for (let i = 0; i < h; i++) {
      const X = x + Math.sin((i / h) * 1.5) * 5 * s + sw * (i / h) ** 2 * 1.6;
      rect(g, '#14121C', X - 1, y - i, 4 * s + 1, 1);
      rect(g, i % 4 ? t : dk0(t), X, y - i, 3 * s - 1, 1);
    }
    const tx = x + 5 * s + 1 + sw * 1.6,
      ty = y - h;
    for (const [a, b] of [
      [-15, 3],
      [-12, -6],
      [-3, -10],
      [8, -8],
      [15, -1],
      [13, 8],
      [-10, 10]
    ])
      for (let i = 0; i <= 14; i++) {
        const t2 = i / 14,
          X = tx + a * s * t2 + sw * t2 * t2 * 2.4,
          Y = ty + b * s * t2 + sw * (a > 0 ? -1 : 1) * t2 * 1.2 - Math.sin(t2 * Math.PI) * 4 * s;
        rect(g, i % 3 ? l : l2, X, Y, 3, 2 + (1 - Math.abs(t2 - 0.5)) * 3);
      }
    disc(g, tx + 1, ty + 2, 2, 2, '#6B3F1C');
  };
  const dk0 = (c) => css(dk(hx(c), 0.8));
  FV.sky = (g, w, th, H, sea) => {
    const t = TH[th],
      r = R(7),
      n = t.sky.length;
    t.sky.forEach((c, i) => {
      const a = (H * i) / n;
      rect(g, c, 0, a, w, H / n + 1);
      if (i) for (let x = 0; x < w; x += 4) rect(g, c, x + (i % 2) * 2, a - 2, 2, 2);
    });
    if (th === 'rio' || th === 'barca') {
      disc(g, w * 0.82, H * 0.24, 9, 9, '#FFF3B0');
      disc(g, w * 0.82, H * 0.24, 7, 7, '#FFE15A');
      for (const [x, y, s] of [
        [0.12, 0.25, 1],
        [0.46, 0.14, 0.8],
        [0.66, 0.42, 0.7]
      ])
        for (const [a, b, q] of [
          [0, 0, 9],
          [9, 1, 7],
          [-9, 2, 6],
          [3, -4, 6]
        ])
          disc(g, w * x + a * s, H * y + b * s, q * s, q * s * 0.6, '#fff');
    }
    if (th === 'gold') {
      disc(g, w * 0.3, H - 6, 19, 19, '#FFE08A');
      disc(g, w * 0.3, H - 6, 16, 16, '#FFF0B0');
      for (let i = 0; i < 5; i++) rect(g, '#D9688A', w * (0.05 + i * 0.21), H * (0.25 + (i % 3) * 0.13), 46, 2);
    }
    if (th === 'agadir') {
      for (let i = 0; i < 70; i++) rect(g, r() < 0.3 ? '#FFE9A8' : '#C8CEF4', r() * w, r() * H * 0.8, 1, 1);
      disc(g, w * 0.78, H * 0.3, 9, 9, '#F4EFD2');
      disc(g, w * 0.78 + 4, H * 0.3 - 2, 8, 8, t.sky[1]);
    }
    // what stands on the horizon
    if (th === 'rio') {
      const m = (c, l) =>
        poly(
          g,
          c,
          l.map(([x, y]) => [w * x, H - y])
        );
      m('#5B9E9C', [
        [0, 0],
        [0, 16],
        [0.08, 24],
        [0.15, 14],
        [0.24, 26],
        [0.31, 12],
        [0.4, 0]
      ]);
      const X = w * 0.6;
      for (let y = 0; y < 44; y++) {
        const u = y / 44,
          hw = 15 * Math.sqrt(Math.max(0, 1 - (u * 0.99) ** 2)) + 6 * (1 - u) ** 2;
        rect(g, '#3E7F6A', X - hw, H - y, hw * 2, 1);
        rect(g, '#56A07E', X - hw, H - y, hw * 0.7, 1);
      }
      m('#3E7F6A', [
        [0.66, 0],
        [0.7, 17],
        [0.76, 20],
        [0.82, 9],
        [0.9, 0]
      ]);
      m('#56A07E', [
        [0.68, 0],
        [0.71, 14],
        [0.75, 16],
        [0.76, 0]
      ]);
      line(g, [X + 4, H - 42], [w * 0.74, H - 20], '#22324A', 1);
    }
    if (th === 'gold' || th === 'barca' || th === 'agadir') {
      const dark = th === 'gold' ? '#3A2458' : th === 'agadir' ? '#0B0E2C' : '#B49A86',
        win = th === 'barca' ? '#DCEAF0' : '#FFD36A',
        r2 = R(th === 'gold' ? 31 : th === 'barca' ? 17 : 23);
      const k = th === 'gold' ? 1 : th === 'barca' ? 0.45 : 0.3;
      for (let x = w * (th === 'gold' ? 0.44 : 0); x < w;) {
        const bw = (7 + r2() * 9) | 0,
          h = ((14 + r2() * 34) * k * (th === 'gold' ? 1 + 0.5 * Math.sin((x / w) * 9) : 1) + 5) | 0;
        rect(g, dark, x, H - h, bw, h);
        if (th === 'barca') rect(g, r2() < 0.5 ? '#C9775A' : '#E3C9A8', x + 1, H - h + 1, bw - 2, h);
        for (let yy = H - h + 2; yy < H - 2; yy += 3)
          for (let xx = x + 2; xx < x + bw - 2; xx += 3) if (r2() < 0.45) rect(g, win, xx, yy, 1, 1);
        x += bw + ((r2() * 3) | 0);
      }
      if (th === 'gold') {
        const X = w * 0.62;
        rect(g, dark, X, H - 62, 11, 62);
        rect(g, dark, X + 4, H - 76, 2, 14);
        rect(g, '#FFD36A', X + 2, H - 58, 7, 1);
        for (let y = 54; y > 2; y -= 4) rect(g, '#FFD36A', X + 3 + (y % 3), H - y, 2, 1);
      }
      if (th === 'barca') {
        poly(g, '#8FB6CC', [
          [w * 0.2, H],
          [w * 0.2, H - 40],
          [w * 0.235, H - 34],
          [w * 0.26, H - 20],
          [w * 0.27, H]
        ]);
        poly(g, '#B9D6E4', [
          [w * 0.2, H],
          [w * 0.2, H - 40],
          [w * 0.215, H - 36],
          [w * 0.215, H]
        ]);
      }
      if (th === 'agadir') {
        poly(g, '#0B0E2C', [
          [0, H],
          [w * 0.1, H - 20],
          [w * 0.24, H - 27],
          [w * 0.4, H - 14],
          [w * 0.5, H]
        ]);
        for (let i = 0; i < 9; i++) rect(g, '#FFD36A', w * (0.17 + i * 0.014), H - 19 - (i % 2), 2, 1);
        const X = w * 0.66;
        rect(g, '#0B0E2C', X, H - 36, 7, 36);
        rect(g, '#0B0E2C', X + 2, H - 42, 3, 8);
        rect(g, '#FFD36A', X + 3, H - 30, 1, 3);
        rect(g, '#FFD36A', X + 3, H - 20, 1, 3);
      }
    }
    // sea
    t.sea.forEach((c, i) => rect(g, c, 0, H + (sea * i) / 3, w, sea / 3 + 1));
    for (let i = 0; i < w / 5; i++)
      rect(g, th === 'agadir' ? '#5A6CB0' : th === 'gold' ? '#FFD0A0' : '#BDECF4', r() * w, H + 1 + r() * (sea - 2), 3 + r() * 7, 1);
    if (th === 'gold') for (let i = 0; i < sea; i += 2) rect(g, '#FFE6A8', w * 0.3 - 9 + i * 0.3 + (i % 4), H + i, 18 - i * 0.4, 1);
  };
  FV.crowd = (g, w, y, rows, kits, up = 0.35, night) => {
    const r = R(11),
      cols = [kits[0].j, kits[0].j, kits[0].t, kits[1].j, kits[1].t, [255, 255, 255], [255, 140, 90], [90, 200, 210]],
      sk = ['#F3BE94', '#C98A5B', '#94603F', '#6B4029'];
    const h = rows * 7;
    rect(g, '#14121C', 0, y - 3, w, h + 3);
    rect(g, '#3A4470', 0, y - 2, w, h + 2);
    for (let j = 0; j < rows; j++) {
      rect(g, '#2A3258', 0, y + j * 7 + 6, w, 1);
      for (let i = -4 + (j % 2) * 4; i < w; i += 8) {
        if (r() < 0.06) continue;
        const c = cols[(r() * cols.length) | 0],
          s = sk[(r() * 4) | 0],
          u = r() < up,
          X = i + ((r() * 2) | 0),
          Y = y + j * 7 - (u ? 1 : 0);
        rect(g, css(night ? dk(c, 0.75) : c), X + 1, Y + 2, 5, 4);
        rect(g, s, X + 2, Y - 1, 3, 3);
        rect(g, ['#2A1A12', '#17141C', '#C98A2E', '#fff', '#D8352A'][(r() * 5) | 0], X + 2, Y - 2, 3, 1);
        if (u) {
          rect(g, s, X, Y - 2, 1, 3);
          rect(g, s, X + 6, Y - 2, 1, 3);
        }
      }
    }
  };
  FV.boards = (g, w, y, h) => {
    rect(g, '#14121C', 0, y - 1, w, h + 2);
    const T = ['SHARK', 'BEACH CUP', 'LEGENDS', 'FUTEVÔLEI'],
      cs = ['#FFC917', '#14A3B8', '#FFFFFF', '#E8483A'];
    g.textBaseline = 'middle';
    g.font = `700 ${h - 1}px Silkscreen`;
    for (let i = 0; i * 86 < w; i++) {
      rect(g, cs[i % 4], i * 86, y, 85, h);
      g.fillStyle = i % 2 ? '#14121C' : '#14121C';
      g.textAlign = 'center';
      g.fillText(T[i % 4], i * 86 + 43, y + h / 2 + 0.5);
    }
  };
  FV.sand = (g, w, y, H, th) => {
    const t = TH[th],
      r = R(3);
    rect(g, t.sand, 0, y, w, H - y);
    for (let i = 0; i < (w * (H - y)) / 70; i++) {
      const Y = y + r() * (H - y),
        k = (Y - y) / (H - y);
      rect(g, r() < 0.6 ? t.sand2 : css(lt(hx(t.sand), 0.35)), r() * w, Y, 2 + k * 6 * r(), 1);
    }
    for (let i = 0; i < w / 6; i++) {
      const Y = y + 3 + r() * (H - y),
        k = 0.5 + (Y - y) / (H - y);
      rect(g, t.foot, r() * w, Y, 4 * k, 2 * k);
    }
  };
  FV.TH = TH;
  FV.u = { poly, rect, line, disc, star, palm, R };
  const post = (FV.post = (g, x, y, h, w = 5) => {
    rect(g, '#14121C', x - w / 2 - 1, y - h - 1, w + 2, h + 3);
    rect(g, '#E8483A', x - w / 2, y - h, w, h + 1);
    rect(g, '#fff', x - w / 2, y - h * 0.75, w, h * 0.2);
    rect(g, '#fff', x - w / 2, y - h * 0.35, w, h * 0.2);
    rect(g, 'rgba(0,0,0,.18)', x + w / 2 - 1.5, y - h, 1.5, h);
  });
  const ob = ['#E8483A', '#1E4FB4'];
  const ringer = (g, x, y, rx, ry, c) => {
    for (const [a, b] of [
      [4, '#14121C'],
      [2, c]
    ]) {
      g.strokeStyle = b;
      g.lineWidth = a;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.stroke();
    }
  };
  const lights = (g, w, H) => {
    for (const x of [90, w - 90]) {
      rect(g, '#14121C', x - 1, 6, 3, 50);
      rect(g, '#14121C', x - 13, 2, 27, 9);
      for (let i = 0; i < 4; i++) rect(g, '#FFF6C8', x - 11 + i * 6, 4, 4, 5);
      g.fillStyle = 'rgba(255,246,200,.10)';
      g.beginPath();
      g.moveTo(x - 12, 8);
      g.lineTo(x + 12, 8);
      g.lineTo(x + (x < 200 ? 230 : 80), H);
      g.lineTo(x - (x < 200 ? 80 : 230), H);
      g.fill();
    }
  };

  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    H = 260,
    PM = 36,
    PAD = 130,
    PV = 110,
    N = 2.2,
    GX = FV.GX,
    GY = FV.GY;
  const tri = (g, x, y, c = '#FFD83A') => {
    x = Math.round(x);
    y = Math.round(y);
    for (const [r, q, d] of [
      [8, '#14121C', -2],
      [6, c, 0]
    ])
      for (let i = 0; i < r; i++) rect(g, q, x - (r - i), y + d + i, (r - i) * 2, 1);
  };
  const balls = {},
    ballTex = (FV.ballTex = (r, rot) => {
      const k = r + '.' + rot;
      if (!balls[k]) {
        const w = r * 2 + 7,
          [c, g] = canvas(w, w);
        ball(g, w / 2, w / 2, r, (rot * Math.PI) / 10);
        balls[k] = c;
      }
      return balls[k];
    });
  // everything on screen shares one scale: 36 pixels are one metre for players, ball, net and court
  SL.View = class {
    constructor(el) {
      this.c = document.createElement('canvas');
      this.c.height = H;
      el.appendChild(this.c);
      this.g = this.c.getContext('2d');
      this.w = 563;
      this.fx = [];
      this.fl = [];
      this.shk = 0;
      this.fan = [0, 0];
    }
    size(w) {
      w = Math.round(w);
      if (w !== this.w || this.c.width !== w) {
        this.w = w;
        this.c.width = w;
        this.bg = null;
      }
    }
    start(m, kits, opt, beach) {
      this.cache = {};
      this.m = m;
      this.opt = opt;
      this.kits = kits.map(K);
      this.th = beach;
      this.night = beach === 'agadir';
      this.cam = opt.camera;
      this.bg = null;
      this.fx = [];
      this.fl = [];
      this.fan = [0.15, 0.1];
      this.goal = [[], []];
      this.tense = 0;
      this.edge = 0;
      this.oohed = -9;
      this.clk = 0;
      this.was = '';
      this.scene = null;
      this.px = this.py = this.ax = this.ay = 0;
      this.shk = 0;
      this.sc = null;
      this.star = null;
      this.awake();
    }
    P(X, Y, Z = 0) {
      const w = this.w;
      if (this.cam === 'Side') return [w / 2 + (X - 8) * cl((w - 36) / 16.7, 28, 33) + (4 - Y) * 5, 150 + Y * 11.4 - Z * PM, PM];
      const s = 675 / (X + 16);
      return [w / 2 + (Y - 4) * s * 1.36, -118 + (10.2 - Z) * s, s];
    }
    ground() {
      const w = this.w,
        W = w + PAD * 2,
        sd = this.cam === 'Side',
        th = this.th,
        t = TH[th],
        dkp = th === 'gold' || this.night,
        P = (x, y) => this.P(x, y);
      {
        const [c, g] = canvas(W, 130);
        if (sd) {
          FV.sky(g, W, th, 56, 18);
        } else {
          FV.sky(g, W, th, 50, 14);
        }
        this.back = c;
      }
      this.scenery();
      this.nc = null;
      this.cy = sd ? 74 : 64;
      this.ch = sd ? 46 : 14;
      this.crowd = [0.06, 0.5, 0.96].map((u) => {
        const [c, g] = canvas(W, this.ch + 16);
        FV.crowd(g, W, 14, sd ? 6 : 1, this.kits, u, this.night);
        return c;
      });
      const [c, g] = canvas(W, H + PV);
      g.translate(PAD, 0);
      const by = sd ? 117 : 73,
        bh = sd ? 11 : 10,
        sy = by + bh + 1;
      g.save();
      g.translate(-PAD, 0);
      FV.boards(g, W, by, bh);
      FV.sand(g, W, sy, H + PV, th);
      if (this.night) lights(g, W, H + PV);
      g.restore();
      for (const [a, b] of [
        [
          [0, 0],
          [16, 0]
        ],
        [
          [0, 8],
          [16, 8]
        ],
        [
          [0, 0],
          [0, 8]
        ],
        [
          [16, 0],
          [16, 8]
        ]
      ]) {
        const A = P(...a),
          D = P(...b);
        line(g, [A[0], A[1] + 2], [D[0], D[1] + 2], t.sh, 2);
        line(g, A, D, ob[1], 2);
      }
      for (const x of [-0.25, 16.25]) {
        const p = P(x, 4);
        disc(g, p[0], p[1] + 1, 9, 3, t.sand2);
        disc(g, p[0], p[1] - 1, 6, 3, css(lt(hx(t.sand), 0.3)));
      }
      this.bg = c;
    }
    // the camera only moves when it must: whoever serves or has to reach the ball stays on screen, clear of the stick and the buttons
    follow(dt) {
      const m = this.m,
        w = this.w,
        sd = this.cam === 'Side',
        L = document.body.classList.contains('left');
      let x = 0,
        y = 0;
      const keep = (X, Y, l, r, b) => {
        const [a, c] = this.P(X, Y);
        if (a < l) x = Math.min(x, a - l);
        if (a > w - r) x = Math.max(x, a - w + r);
        if (c > b) y = Math.max(y, c - b);
      };
      if (m.phase === 'serve' && m.server)
        keep(m.server.x, m.server.y, sd && !m.server.t && !L ? 92 : 34, sd && m.server.t ? 40 : 34, sd ? 246 : 271);
      else if (m.phase === 'rally' && m.n && m.n.type === 'rec' && m.n.who && !m.n.who.t) {
        const p = m.n.who;
        keep(p.x, p.y, L ? 100 : 86, L ? 86 : 100, sd ? 240 : 212);
        if (m.fl) keep(cl(m.fl.x1, -3, 19), cl(m.fl.y1, -1.5, 9.5), 70, 70, sd ? 242 : 222);
      } else if (m.phase === 'point') {
        x = this.ax * 0.98;
        y = this.ay * 0.98;
      }
      x = cl(x, -PAD + 4, PAD - 4);
      y = cl(y, 0, PV - 4);
      const k = 1 - Math.exp(-dt * 7);
      this.ax += (x - this.ax) * k;
      this.ay += (y - this.ay) * k;
      this.px = Math.round(this.ax);
      this.py = Math.round(this.ay);
    }
    burst(x, y, z, r, n = 8) {
      const [a, b, s] = this.P(x, y, z);
      this.fx.push({ k: 's', x: a, y: b, r: (r * s) / PM, t: 0, d: 0.15 });
      for (let i = 0; i < n; i++) {
        const q = Math.random() * 6.3,
          v = 40 + Math.random() * 80;
        this.fx.push({
          k: 'd',
          x: a,
          y: b,
          vx: Math.cos(q) * v,
          vy: Math.sin(q) * v - 26,
          t: 0,
          d: 0.3 + Math.random() * 0.2,
          c: Math.random() < 0.5 ? '#FFD83A' : '#fff'
        });
      }
    }
    dust(x, y, n = 12, v = 1) {
      this.puff(x, y, n, v);
    }
    react(e) {
      const m = this.m,
        S = FL.sound,
        sh = (v) => {
          this.shk = Math.max(this.shk, v * ({ Off: 0, Low: 0.5, Full: 1 }[this.opt.shake] ?? 1));
        },
        b = m.b;
      switch (e.e) {
        case 'servehit':
          S.play('kick');
          this.squash();
          this.dust(b.x, b.y, 8, 0.7);
          break;
        case 'whistle':
          S.play('whistle');
          break;
        case 'bump':
          S.play(e.hard ? 'tackle' : 'catch');
          this.squash(e.hard ? 0.4 : 1.2);
          this.felt(e);
          if (e.dive) this.dust(e.p.x, e.p.y, 16);
          if (e.perf) this.burst(b.x, b.y, b.z, 9, 5);
          break;
        case 'shank':
          S.play('drop');
          this.dust(b.x, b.y, 8);
          break;
        case 'set':
          S.play('pass');
          this.squash(1.4);
          break;
        case 'drop':
        case 'soft':
          S.play('fend');
          break;
        case 'spike':
          S.play(e.kind === 'head' ? 'kick' : 'bighit');
          this.burst(b.x, b.y, b.z, (e.kind === 'head' ? 9 : 12) + e.P * 6, e.perf ? 16 : 8);
          this.squash(0.3);
          sh(e.kind === 'bike' ? 6 : e.perf ? 5 : e.kind === 'head' ? 1 : 3);
          break;
        case 'slide':
          S.play('whiff');
          this.puff(e.p.x, e.p.y, 18, 1.3);
          break;
        case 'net':
          S.play('whiff');
          this.shakeNet(b.y, b.z, b.x < 8 ? 0.42 : -0.42);
          this.squash();
          break;
        case 'fire':
          S.play('fire');
          break;
        case 'time':
          if (e.ok) S.play('good');
          break;
        case 'point':
          S.play('whistle');
          this.star = e.who || m.p[e.w * 2];
          if (b.z < 0.5) this.dust(b.x, b.y, 18, 1.3);
          if (e.who && /shark|bike/.test(e.kind)) sh(3);
          this.verdict(e);
          break;
      }
    }
    // ---- what the crowd feels: people need a moment to react, and a moment to calm down
    felt(e) {
      if (!e.hard && !e.dive) return;
      const n = this.m.rally,
        now = this.clk;
      this.tense = Math.min(1, 0.12 + n * 0.13);
      if (n >= 2 && (e.dive || n >= 4) && now - this.oohed > 3.2) {
        this.oohed = now;
        FL.sound.fan('ooh', Math.min(0.75, 0.28 + n * 0.08), 0.12);
        this.rise(e.p.t, Math.min(0.5, 0.2 + n * 0.05), 0.2, 0.6);
      }
    }
    rise(t, v, wait = 0.3, hold = 1.6) {
      this.goal[t].push({ v, at: this.clk + wait, to: this.clk + wait + hold });
    }
    verdict(e) {
      const m = this.m,
        S = FL.sound,
        h = m.homeT || 0,
        home = e.w === h,
        p = m.pts,
        top = Math.max(...p),
        late = top >= m.target() - 2 && Math.abs(p[0] - p[1]) <= 2 ? 0.22 : 0,
        great = /bike/.test(e.kind) && e.who ? 0.3 : e.who && /shark|serve/.test(e.kind) ? 0.14 : e.who ? 0.08 : 0,
        gift = /NET|OUT/.test(e.why),
        x = Math.min(1, 0.28 + Math.min(0.42, e.rally * 0.09) + late + great + (m.fire[e.w] > 0 ? 0.08 : 0) - (gift ? 0.14 : 0));
      this.tense = 0;
      if (e.end) {
        S.fan(home ? 'try' : 'groan', home ? (m.fin ? 1.2 : 0.95) : 0.8, 0.25);
        this.rise(e.w, home ? 1.1 : 0.7, 0.25, m.fin ? 9 : 4.5);
        return;
      }
      if (home) {
        S.fan('roar', gift ? x * 0.6 : 0.15 + x * 0.85, 0.3);
        this.rise(h, x, 0.28, 0.9 + x * 2.2);
      } else {
        if (x > 0.36) S.fan('groan', 0.1 + x * 0.6, 0.3);
        this.rise(e.w, x * 0.8, 0.35, 1 + x * 1.4);
      }
      if (x > 0.5) for (let i = 0; i < x * 8; i++) this.fl.push({ t: -0.3 - Math.random() * 2.2, u: Math.random(), v: Math.random() });
    }
    stands(dt) {
      const m = this.m,
        c = this.clk;
      for (const t of [0, 1]) {
        this.goal[t] = this.goal[t].filter((q) => q.to > c);
        let g = 0;
        for (const q of this.goal[t]) if (q.at <= c) g = Math.max(g, q.v);
        const f = this.fan[t];
        this.fan[t] = f + (g - f) * (1 - Math.exp(-dt * (g > f ? 3 : 0.4)));
      }
      const h = m.homeT || 0,
        sv = m.phase === 'serve',
        big = sv && m.pts.some((p, t) => p >= m.target() - 1 && p > m.pts[1 - t]);
      if (sv && this.was !== 'serve') {
        this.tense = big ? 0.5 : 0;
        if (big && m.serving === h) FL.sound.fan('build', 0.5, 0.4);
      }
      this.was = m.phase;
      this.edge += (this.tense - this.edge) * (1 - Math.exp(-dt * 0.9));
      FL.sound.crowd(
        0.2 + 0.05 * Math.sin(c * 0.37) + 0.04 * Math.sin(c * 0.83 + 2) + this.edge * 0.3 + this.fan[h] * 0.85 + this.fan[1 - h] * 0.3,
        0.35
      );
    }
    seats(g, y, on = 1) {
      const h = this.m.homeT || 0,
        f = Math.max(this.fan[h], this.fan[1 - h] * 0.7) * on,
        w = this.w,
        c = this.clk,
        B = 16,
        h2 = this.ch + 16;
      for (let x = 0, i = 0; x < w + PAD * 2; x += B, i++) {
        if (x - PAD + B < this.px || x - PAD > w + this.px) continue;
        const u = Math.abs(Math.sin(i * 12.9 + 4) * 43758.5) % 1,
          v = Math.abs(Math.sin(i * 7.7 + 1) * 9301.3) % 1,
          l = f * 1.25 - u * 0.75,
          q = (c * (1.3 + v * 0.9) + u * 7) % 1,
          k = l > 0.34 ? (q < 0.5 ? 2 : 1) : l > 0.06 ? (q < 0.42 ? 1 : 0) : 0;
        g.drawImage(this.crowd[k], x, 0, B, h2, x - PAD, y - 14, B, h2);
      }
    }
    marks(g) {
      const m = this.m,
        n = m.n,
        sd = this.cam === 'Side',
        q = ((this.clk * 5) | 0) % 2;
      if (m.phase !== 'point' && m.ctl >= 0) {
        const p = m.p[m.ctl],
          [x, y, s] = this.P(p.x, p.y, p.z);
        tri(g, x, Math.max(34 + this.py, y - (((p.d.cm / 100) * PM + (p.z > 0.1 || /win|five|pump/.test(p.pose) ? 26 : 13)) * s) / PM - q));
      }
      if (
        m.phase === 'rally' &&
        n &&
        this.opt.ring !== 'Off' &&
        (n.type === 'att' || n.type === 'set') &&
        m.mine(n.who) &&
        m.pressT === null
      ) {
        const f = m.fl,
          [x, y] = this.P(f.x1, f.y1, f.z1 + (this.bo ? this.bo.up : 0)),
          L = m.left();
        if (L < 0.65 && L > -0.12) {
          ringer(g, x, y, 9, 9, '#fff');
          const r = 9 + Math.max(0, L) * 46;
          ringer(g, x, y, r, r, L < 0.1 * m.df.win ? '#5BD66B' : '#FFD83A');
        }
      }
      if (m.b.live && m.phase === 'rally') {
        const [x0, y] = this.P(m.b.x, m.b.y, m.b.z);
        if (y < this.py - 2) {
          const x = cl(x0, this.px + 8, this.px + this.w - 8) | 0;
          for (let i = 0; i < 6; i++) rect(g, '#FFD83A', x - i, 38 + this.py + i, i * 2 + 1, 1);
        }
      }
    }
    draw(dt) {
      const m = this.m,
        g = this.g,
        w = this.w;
      if (!m) return;
      if (this.scene) return this.drawScene(dt);
      if (!this.bg || this.bgc !== this.cam) {
        this.bgc = this.cam;
        this.ground();
      }
      this.clk += dt;
      this.stands(dt);
      this.bodies(dt);
      this.tickFx(dt);
      this.vendor(dt);
      const f = Math.max(...this.fan),
        sd = this.cam === 'Side',
        t = TH[this.th],
        P = (x, y, z) => this.P(x, y, z);
      this.shk = Math.max(0, this.shk - dt * 14);
      const sx = Math.round((Math.random() - 0.5) * this.shk),
        sy = Math.round((Math.random() - 0.5) * this.shk);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      rect(g, t.sky[0], 0, 0, w, H);
      this.follow(dt);
      const X0 = this.px,
        Y0 = this.py;
      this.lens(g, dt);
      g.translate(sx - X0, sy - Y0);
      g.drawImage(this.back, -PAD + Math.round(X0 * 0.5), 0);
      this.alive(g, X0);
      this.seats(g, this.cy);
      g.drawImage(this.bg, -PAD, 0);
      this.ground2(g, dt);
      if (sd) {
        this.corner(g, -0.1, 1);
        this.corner(g, 15.5, 0);
      }
      if (this.opt.flash !== 'Off') {
        if (Math.random() < dt * (0.4 + f * 2)) this.fl.push({ t: 0, u: Math.random(), v: Math.random() });
        this.fl = this.fl.filter((q) => (q.t += dt) < 0.13);
        for (const q of this.fl)
          if (q.t > 0) {
            const x = (q.u * w + X0) | 0,
              y = (this.cy + q.v * (this.ch - 8)) | 0,
              r = q.t < 0.06 ? 2 : 1;
            rect(g, 'rgba(255,255,255,.4)', x - r, y - r, r * 2 + 1, r * 2 + 1);
            rect(g, '#fff', x - r - 1, y, r * 2 + 3, 1);
            rect(g, '#fff', x, y - r - 1, 1, r * 2 + 3);
          }
      }
      const b = m.b,
        n = m.n;
      for (const p of m.p) {
        const [x, y, s] = P(p.x, p.y),
          k = (s / PM) * (1 - Math.min(0.35, p.z * 0.4));
        disc(g, x, y + 1, 15 * k, 4.4 * k, t.sh);
      }
      if (b.live) {
        const [x, y, s] = P(b.x, b.y);
        disc(g, x, y, s * 0.16, s * 0.055 + 0.6, t.sh);
      }
      if (m.phase === 'rally' && n && n.type === 'rec' && m.fl) {
        const me = m.mine(n.who),
          [x, y, s] = P(m.fl.x1, m.fl.y1),
          k = cl(m.left() / 0.7, 0, 1),
          r = s * (0.36 + (me ? k * 0.5 : 0));
        ringer(g, x, y, r, r * 0.34, n.leave ? '#fff' : me ? '#FFD83A' : '#fff');
      }
      if ((m.phase === 'serve' && m.mine(m.server)) || (m.phase === 'rally' && n && n.type === 'att' && m.mine(n.who))) {
        const i = m.inp || { mx: 0, my: 0 };
        if (Math.abs(i.mx) > 0.25 || Math.abs(i.my) > 0.25) {
          const [x, y] = m.W(1, ...m.aim(i, m.phase === 'serve' ? 3.4 : 3.9)),
            [a, c, s] = P(x, y);
          ringer(g, a, c, s * 0.6, s * 0.2, '#FFD83A');
        }
      }
      const it = m.p.map((p) => ({ y: p.y, x: p.x, d: () => this.man(g, p) }));
      if (this.vend.on) it.push({ y: -1.05, x: 17.6, d: () => this.vendDraw(g) });
      if (sd) {
        const a = P(8, -0.7),
          c = P(8, 8.7);
        it.push(
          { y: -0.7, d: () => post(g, a[0], a[1], PM * N + 4, 6) },
          { y: 4.1, d: () => this.net(g) },
          { y: 8.7, d: () => post(g, c[0], c[1], PM * N + 4, 6) }
        );
        if (b.live) it.push({ y: b.y + 0.3, d: () => this.ball(g) });
        it.sort((a, c) => a.y - c.y);
      } else {
        it.push({ x: 8, d: () => this.net(g) });
        if (b.live) it.push({ x: b.x - 0.3, d: () => this.ball(g) });
        it.sort((a, c) => c.x - a.x);
      }
      for (const o of it) o.d();
      this.swoosh(g);
      this.marks(g);
      this.fx = this.fx.filter((q) => (q.t += dt) < q.d);
      for (const q of this.fx)
        if (q.k === 's') star(g, q.x, q.y, q.r * (1.15 - (q.t / q.d) * 0.4));
        else {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += (q.g ?? 170) * dt;
          if (q.fl && q.y > q.fl) {
            q.y = q.fl;
            q.vx *= 0.6;
            q.vy = 0;
          }
          rect(g, q.c, q.x, q.y, q.z || 2, q.z || 2);
        }
    }
  };
  // ---- closing scenes: win, loss, out, champ, silver or bronze
  const GOLD = ['#8A5A00', '#E5A910', '#FFD83A', '#FFF3B0'],
    MED = { champ: '#FFD83A', silver: '#D5DAE6', bronze: '#D98B4A' };
  const trophy = (g, x, y, s) => {
    x = Math.round(x);
    y = Math.round(y);
    const q = (c, a, b, w, h) => rect(g, c, x + a * s, y + b * s, w * s, h * s);
    q('#14121C', -7, -17, 14, 10);
    q('#14121C', -9, -16, 18, 6);
    q('#14121C', -3, -8, 6, 6);
    q('#14121C', -6, -3, 12, 4);
    q(GOLD[1], -8, -15, 2, 4);
    q(GOLD[1], 6, -15, 2, 4);
    q(GOLD[2], -6, -16, 12, 7);
    q(GOLD[2], -4, -9, 8, 2);
    q(GOLD[1], 3, -16, 3, 7);
    q(GOLD[3], -4, -15, 2, 5);
    q(GOLD[1], -2, -7, 4, 4);
    q(GOLD[2], -5, -2, 10, 2);
  };
  Object.assign(SL.View.prototype, {
    play(kind) {
      const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
      this.scene = { kind, t: 0, calm, bits: [], boom: 0.5 };
      this.fx = [];
      this.shk = 0;
      this.cam = 'Side';
      this.jobs = null;
      this.bg = null;
      this.ground();
      this.bgc = '';
      const S = FL.sound,
        good = /win|champ|bronze/.test(kind),
        h = this.m.homeT || 0;
      S.play(good ? 'try' : 'bad');
      this.goal = [[], []];
      if (good) {
        this.rise(h, kind === 'champ' ? 1.2 : 0.95, 0, 99);
        S.fan('roar', 0.8, 2.6);
        if (kind === 'champ')
          setTimeout(() => {
            if (this.scene) {
              S.play('champ');
              S.fan('try', 1.25);
            }
          }, 1500);
      } else this.rise(1 - h, 0.5, 0.2, 99);
    },
    drawScene(dt) {
      const s = this.scene,
        g = this.g,
        w = this.w,
        m = this.m,
        k = s.kind,
        mid = w / 2,
        t = TH[this.th],
        happy = /win|champ|bronze/.test(k),
        A = s.calm ? 0 : 1;
      s.t += dt;
      this.clk += dt;
      for (const T of [0, 1]) {
        let q = 0;
        for (const z of this.goal[T]) if (z.at <= this.clk) q = Math.max(q, z.v);
        this.fan[T] += (q - this.fan[T]) * (1 - Math.exp(-dt * (q > this.fan[T] ? 2.2 : 0.5)));
      }
      FL.sound.crowd(happy ? 0.85 : 0.35, 0.6);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      this.px = 0;
      const off = 40;
      rect(g, t.sky[0], 0, 0, w, H);
      g.drawImage(this.back, -PAD, off);
      g.save();
      g.translate(0, off);
      this.alive(g, 0);
      g.restore();
      this.seats(g, this.cy + off, A);
      {
        const y = 117 + off;
        g.drawImage(this.bg, PAD, 117, w, 12, 0, y, w, 12);
        FV.sandTex =
          FV.sandTex && FV.sandTex.k === this.th + w
            ? FV.sandTex
            : (() => {
                const [c, q] = canvas(w, 140);
                FV.sand(q, w, 0, 140, this.th);
                c.k = this.th + w;
                return c;
              })();
        g.drawImage(FV.sandTex, 0, y + 12);
      }
      if (!happy) rect(g, 'rgba(16,20,48,.45)', 0, 0, w, H);
      const man = (T, i, x, y, z, pose, med) => {
        const im = this.act(T, i, pose, s.t * A);
        x = Math.round(x);
        y = Math.round(y);
        disc(g, x, y + 2, 17 * z, 4.5 * z, t.sh);
        const hop = /win|point/.test(pose)
          ? A * Math.abs(Math.sin(s.t * 6.5 + i * 1.3 + T)) * 9 * z
          : pose === 'sad'
            ? A * Math.sin(s.t * 1.6 + i) * 0.8
            : 0;
        g.drawImage(im, x - GX * z, Math.round(y - hop) - GY * z, FV.FW * z, FV.FH * z);
        if (med) {
          const cy = Math.round(y - hop - 34 * z);
          rect(g, '#D8352A', x - 4 * z, cy - 5 * z, z, 6 * z);
          rect(g, '#D8352A', x + 3 * z, cy - 5 * z, z, 6 * z);
          rect(g, '#14121C', x - 3 * z, cy, 6 * z, 6 * z);
          rect(g, med, x - 2 * z, cy + z, 4 * z, 4 * z);
        }
        return hop;
      };
      if (k === 'champ' || k === 'bronze' || k === 'silver') {
        const bx = (x, y, W, h, n, c) => {
            rect(g, '#14121C', x - W / 2 - 1, y - 1, W + 2, h + 2);
            rect(g, '#fff', x - W / 2, y, W, h);
            rect(g, c, x - W / 2, y, W, 7);
            g.font = '400 14px "Press Start 2P"';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillStyle = '#14121C';
            g.fillText(n, x, y + h / 2 + 5);
          },
          y = 214;
        if (k === 'silver') {
          bx(mid + 140, 176, 130, 70, '1', MED.champ);
          man(1, 0, mid + 112, 177, 1, 'win', MED.champ);
          man(1, 1, mid + 168, 177, 1, 'win', MED.champ);
          trophy(g, mid + 140, 140, 1.6);
          bx(mid - 70, y, 230, 60, '2', MED.silver);
          man(0, 0, mid - 120, y + 1, 2, 'sad', MED.silver);
          man(0, 1, mid - 20, y + 1, 2, 'idle', MED.silver);
        } else {
          bx(mid, y, 250, 60, k === 'champ' ? '1' : '3', MED[k]);
          if (k === 'champ') {
            const h = man(0, 0, mid - 58, y + 1, 2, 'win'),
              q = cl((s.t - 0.6) / 0.8, 0, 1);
            man(0, 1, mid + 58, y + 1, 2, 'win', MED.champ);
            for (let i = 0; i < 12 && A; i++) {
              const a = (i * Math.PI) / 6 + s.t * 0.7;
              poly(g, 'rgba(255,240,150,.25)', [
                [mid, 100],
                [mid + Math.cos(a) * 70, 100 + Math.sin(a) * 70],
                [mid + Math.cos(a + 0.16) * 70, 100 + Math.sin(a + 0.16) * 70]
              ]);
            }
            trophy(g, mid, 150 - q * 22 - h * 0.3, 3);
          } else {
            man(0, 0, mid - 58, y + 1, 2, 'win', MED.bronze);
            man(0, 1, mid + 58, y + 1, 2, 'point', MED.bronze);
          }
        }
      } else if (k === 'win') {
        man(1, 0, mid - 200, 206, 1, 'sad');
        man(1, 1, mid + 200, 204, 1, 'sad');
        man(0, 0, mid - 62, 250, 2, 'win');
        man(0, 1, mid + 62, 250, 2, 'flex');
      } else {
        man(1, 0, mid - 190, 200, 1, 'win');
        man(1, 1, mid + 190, 200, 1, 'win');
        man(0, 0, mid - 60, 250, 2, 'sad');
        man(0, 1, mid + 60, 250, 2, 'sad');
      }
      if (happy && A) {
        if (s.bits.length < (k === 'champ' ? 150 : 70) && Math.random() < 0.9)
          for (let i = 0; i < 3; i++)
            s.bits.push({
              x: Math.random() * w,
              y: -6,
              vx: (Math.random() - 0.5) * 26,
              vy: 34 + Math.random() * 46,
              c: ['#FFD83A', '#E8483A', '#18AFCB', '#fff', '#5BD66B', css(this.kits[0].j)][(Math.random() * 6) | 0],
              p: Math.random() * 6
            });
        s.bits = s.bits.filter((q) => q.y < H);
        for (const q of s.bits) {
          q.x += q.vx * dt + Math.sin(s.t * 4 + q.p) * 0.4;
          q.y += q.vy * dt;
          rect(g, q.c, q.x, q.y, Math.sin(s.t * 7 + q.p) > 0 ? 3 : 2, Math.sin(s.t * 7 + q.p) > 0 ? 2 : 3);
        }
        if ((s.boom -= dt) < 0) {
          s.boom = k === 'champ' ? 0.5 : 0.95;
          const x = mid + (Math.random() - 0.5) * w * 0.8,
            y = 46 + Math.random() * 40,
            c = ['#FFD83A', '#fff', '#FF8A5C', '#7BE0F0'][(Math.random() * 4) | 0];
          FL.sound.play('firework');
          for (let i = 0; i < 22; i++) {
            const a = (i * Math.PI) / 11;
            this.fx.push({ x, y, vx: Math.cos(a) * (40 + (i % 3) * 22), vy: Math.sin(a) * (40 + (i % 3) * 22), t: 0, d: 0.9, c });
          }
        }
        this.fx = this.fx.filter((q) => (q.t += dt) < q.d);
        for (const q of this.fx) {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += 40 * dt;
          rect(g, q.c, q.x, q.y, 2, 2);
        }
      }
    },
    // dancing, waving or heavy breathing, instead of a still picture that hops
    act(T, i, pose, t) {
      const d = this.m.teams[T].two[i],
        k = T * 2 + i,
        a = (this.sA || (this.sA = {}))[k] || (this.sA[k] = { im: new FV.Px(FV.FW, FV.FH), c: null });
      if (!a.c) [a.c, a.g] = canvas(FV.FW, FV.FH);
      if (a.d !== d) {
        a.d = d;
        a.l = { ...d.look, num: d.num };
      }
      const u = t + i * 0.4 + T,
        w = Math.sin(u * 9),
        b = Math.sin(u * 2.6),
        q = pose === 'flex' && t % 4 > 2 ? FV.dance(u, false) : (FV.BV[pose] || FV.BV.idle).slice();
      if (pose === 'win') {
        q[1] += 6 * w;
        q[2] += 12 * w;
        q[3] -= 6 * w;
        q[4] += 12 * w;
        q[0] += 3 * Math.sin(u * 4.5);
      } else if (pose === 'point') {
        q[4] += 10 * w;
      } else {
        q[18] *= 1 + 0.012 * b;
        q[1] += 2 * b;
        q[3] += 2 * b;
      }
      if (pose === 'sad' && i === 1) {
        FV.BV.hands.slice(1, 5).forEach((v, n) => (q[n + 1] = v + (n % 2 ? 0 : 2 * b)));
      }
      FV.backV(
        a.im,
        this.kits[T],
        a.l,
        q,
        true,
        {},
        { sw: w * 1.4, hs: pose === 'win' ? w * 1.2 : b * 0.6, gx: pose === 'sad' ? 0 : Math.sin(u * 0.8), gy: pose === 'sad' ? 1 : 0 }
      );
      a.im.blit(a.g, 0, 0);
      return a.c;
    }
  });
  // ---- small pictures for the menus
  const pc = {};
  SL.portrait = (c, kit, look, pose = 'idle') => {
    const k = JSON.stringify([kit, look, pose]),
      g = c.getContext('2d');
    if (!pc[k]) pc[k] = tex(back(K(kit), look, pose, true));
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(pc[k], Math.round(c.width / 2) - GX, c.height - GY - 5);
  };
  SL.beachPic = (c, th) => {
    c.width = 189;
    c.height = 71;
    c.getContext('2d').drawImage(FV.beach(th), 0, 0);
  };
  SL.camPic = (c, cam, teams, th) => {
    const m = new SL.Match({ teams, sim: true, seed: 4 }),
      v = new SL.View({ appendChild() {} });
    v.size(480);
    v.start(
      m,
      teams.map((t) => t.kit),
      { camera: cam, flash: 'Off', ring: 'Off' },
      th
    );
    const at = [
      [3, 2.3],
      [2.6, 5.8],
      [11.2, 2.4],
      [13, 5.7]
    ];
    m.p.forEach((p, i) => {
      [p.x, p.y] = at[i];
      p.pose = 'ready';
    });
    m.phase = 'rally';
    m.ctl = -1;
    m.b.x = 6;
    m.b.y = 4.6;
    m.b.z = 3;
    m.b.live = true;
    const S = FL.sound.crowd;
    FL.sound.crowd = () => {};
    v.draw(0);
    FL.sound.crowd = S;
    c.width = 480;
    c.height = 110;
    c.getContext('2d').drawImage(v.c, 0, cam === 'Side' ? 95 : 62, 480, 150, 0, -10, 480, 150);
  };
  FV.beach = (th) => {
    const [c, g] = canvas(189, 71);
    FV.sky(g, 189, th, 40, 8);
    const d = th === 'gold' || th === 'agadir';
    palm(g, 8, 56, 36, 1.1, d);
    palm(g, 172, 55, 30, 1, d);
    FV.sand(g, 189, 48, 71, th);
    for (const [a, b] of [
      [
        [40, 52],
        [152, 52]
      ],
      [
        [14, 67],
        [176, 67]
      ],
      [
        [40, 52],
        [14, 67]
      ],
      [
        [152, 52],
        [176, 67]
      ]
    ])
      line(g, a, b, ob[1], 1);
    post(g, 97, 52, 20, 3);
    poly(g, 'rgba(255,255,255,.45)', [
      [97, 33],
      [95, 45],
      [95, 55],
      [97, 41]
    ]);
    line(g, [97, 32], [95, 44], '#14121C', 3);
    line(g, [97, 33], [95, 45], '#FFC917', 2);
    post(g, 95, 67, 23, 3);
    return c;
  };
})();
