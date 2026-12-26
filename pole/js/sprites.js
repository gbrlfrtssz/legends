// Pixel art drawn by code at the size needed, then kept. No image files.
(() => {
  const INK = '#14121C',
    TY = '#22212A',
    TY2 = '#3E3C4A',
    TY3 = '#5C5A6A';
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    hex = (a) =>
      '#' +
      a
        .map((v) =>
          Math.round(Math.max(0, Math.min(255, v)))
            .toString(16)
            .padStart(2, '0')
        )
        .join(''),
    mix = (a, b, t) => {
      const A = rgb(a),
        B = rgb(b);
      return hex(A.map((v, i) => v + (B[i] - v) * t));
    },
    dk = (c, t = 0.35) => mix(c, INK, t),
    lt = (c, t = 0.35) => mix(c, '#FFFFFF', t);
  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    return c;
  };
  const poly = (g, P, col) => {
    g.fillStyle = col;
    let a = 1e9,
      b = -1e9;
    for (const p of P) {
      a = Math.min(a, p[1]);
      b = Math.max(b, p[1]);
    }
    for (let y = Math.floor(a); y <= Math.ceil(b); y++) {
      const X = [],
        q = y + 0.5;
      for (let i = 0; i < P.length; i++) {
        const [x0, y0] = P[i],
          [x1, y1] = P[(i + 1) % P.length];
        if (y0 <= q !== y1 <= q) X.push(x0 + ((q - y0) / (y1 - y0)) * (x1 - x0));
      }
      X.sort((m, n) => m - n);
      for (let i = 0; i + 1 < X.length; i += 2) {
        const l = Math.round(X[i]),
          r = Math.round(X[i + 1]);
        if (r > l) g.fillRect(l, y, r - l, 1);
      }
    }
  };
  const disc = (g, cx, cy, rx, ry, col) => {
    g.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const d = (y + 0.5 - cy) / ry;
      if (Math.abs(d) >= 1) continue;
      const w = rx * Math.sqrt(1 - d * d),
        l = Math.round(cx - w),
        r = Math.round(cx + w);
      if (r > l) g.fillRect(l, y, r - l, 1);
    }
  };
  const outline = (c) => {
    const s = make(c.width, c.height),
      sg = s.getContext('2d');
    sg.drawImage(c, 0, 0);
    sg.globalCompositeOperation = 'source-in';
    sg.fillStyle = INK;
    sg.fillRect(0, 0, c.width, c.height);
    const o = make(c.width + 2, c.height + 2),
      g = o.getContext('2d');
    for (const [x, y] of [
      [0, 1],
      [2, 1],
      [1, 0],
      [1, 2]
    ])
      g.drawImage(s, x, y);
    g.drawImage(c, 1, 1);
    return o;
  };
  const C = new Map(),
    keep = (k, f) => {
      let v = C.get(k);
      if (!v) {
        if (C.size > 9000) C.clear();
        C.set(k, (v = f()));
      }
      return v;
    };
  const col = (t) => ({ A: t.a, B: t.b, C: t.c }),
    tid = (t) => t.key || t.a + t.b + t.c;
  const rear = (s, t, tyre, st) =>
    keep(`r${s}${tid(t)}${tyre}${st}`, () => {
      const { A, B, C: H } = col(t),
        k = s / 100,
        hh = Math.floor(66 * k) + 3,
        ww = s + 4,
        cx = ww / 2,
        c = make(ww, hh),
        g = c.getContext('2d'),
        X = (x) => cx + x * k,
        Y = (y) => hh - 1 - y * k,
        r = (x0, y0, x1, y1, f) => {
          const a = Math.round(X(x0)),
            b = Math.round(Y(y1)),
            e = Math.round(X(x1)),
            d = Math.round(Y(y0));
          if (e > a && d > b) {
            g.fillStyle = f;
            g.fillRect(a, b, e - a, d - b);
          }
        },
        p = (P, f) =>
          poly(
            g,
            P.map(([x, y]) => [X(x), Y(y)]),
            f
          ),
        q = st * 3.4,
        T = PL.TYRES[tyre].c;
      r(-43 + q, 24, 43 + q, 27, B);
      for (const m of [-1, 1]) {
        const a = Math.min(m * 31, m * 44) + q;
        r(a, 22, a + 13, 42, TY);
        r(a, 38, a + 13, 42, TY2);
        const b = Math.min(m * 16, m * 31);
        r(b, 31, b + 15, 33, INK);
      }
      p(
        [
          [-30, 10],
          [-27, 31],
          [-15, 38],
          [15, 38],
          [27, 31],
          [30, 10]
        ],
        A
      );
      p(
        [
          [-30, 10],
          [-28, 22],
          [-20, 14],
          [-18, 10]
        ],
        dk(A)
      );
      p(
        [
          [30, 10],
          [28, 22],
          [20, 14],
          [18, 10]
        ],
        dk(A)
      );
      p(
        [
          [-27, 31],
          [-15, 38],
          [-9, 38],
          [-17, 28]
        ],
        lt(A, 0.45)
      );
      r(-35, 35, -25, 40, A);
      r(25, 35, 35, 40, A);
      r(-34, 36, -27, 39, '#96BEDC');
      r(27, 36, 34, 39, '#96BEDC');
      p(
        [
          [-10, 36],
          [-9, 50],
          [9, 50],
          [10, 36]
        ],
        dk(A, 0.5)
      );
      disc(g, X(0), Y(54), 8 * k, 9 * k, t.h || H);
      r(-8, 52, 8, 55, lt(t.h || H, 0.6));
      p(
        [
          [-7, 20],
          [-6, 48],
          [6, 48],
          [7, 20]
        ],
        A
      );
      p(
        [
          [1, 20],
          [1, 48],
          [6, 48],
          [7, 20]
        ],
        dk(A, 0.22)
      );
      r(-4, 43, 4, 47, INK);
      r(-1, 24, 1, 42, B);
      p(
        [
          [-31, 4],
          [-27, 13],
          [27, 13],
          [31, 4]
        ],
        '#282630'
      );
      for (const x of [-20, -10, 10, 20]) r(x - 1, 4, x + 1, 12, '#545262');
      r(-8, 8, 8, 24, '#302E3A');
      r(-4, 14, 4, 20, '#FF3C3C');
      r(-2, 16, 2, 18, '#FFBEAA');
      for (const m of [-1, 1]) {
        const a = Math.min(m * 29, m * 50),
          b = a + 21;
        r(a, 0, b, 35, TY);
        r(a + 1, 31, b - 1, 35, TY3);
        r(a, 26, b, 31, TY2);
        r(a + 6, 2, a + 8, 26, '#1A1921');
        r(b - 8, 2, b - 6, 26, '#1A1921');
        const e = Math.min(m * 48, m * 50);
        r(e, 4, e + 2, 30, T);
      }
      r(-31, 27, -28, 47, B);
      r(28, 27, 31, 47, B);
      r(-28, 36, 28, 39, B === '#FFFFFF' ? '#BEC3D2' : dk(B, 0.2));
      r(-31, 41, 31, 48, B);
      r(-31, 46, 31, 48, lt(B, 0.35));
      r(-13, 41, 13, 46, H);
      return outline(c);
    });
  const top = (L, a, t, tyre) =>
    keep(`t${L}${a}${tid(t)}${tyre}`, () => {
      const { A, B, C: H } = col(t),
        k = L / 110,
        R = Math.ceil(L * 0.62) + 3,
        c = make(2 * R, 2 * R),
        g = c.getContext('2d'),
        w = (a * Math.PI) / 180,
        ca = Math.cos(w),
        sa = Math.sin(w),
        P = (x, y) => [R + (x * ca - y * sa) * k, R + (x * sa + y * ca) * k],
        p = (Q, f) =>
          poly(
            g,
            Q.map((q) => P(...q)),
            f
          ),
        r = (x0, y0, x1, y1, f) =>
          p(
            [
              [x0, y0],
              [x1, y0],
              [x1, y1],
              [x0, y1]
            ],
            f
          ),
        T = PL.TYRES[tyre].c;
      for (const s of [-1, 1]) {
        r(30, s * 4, 33, s * 16, INK);
        r(-40, s * 4, -37, s * 16, INK);
      }
      p(
        [
          [-34, -14],
          [8, -17],
          [16, -12],
          [16, 12],
          [8, 17],
          [-34, 14]
        ],
        '#2C2A36'
      );
      p(
        [
          [-46, -3],
          [-30, -7],
          [-12, -14],
          [4, -14],
          [12, -7],
          [30, -5],
          [54, -3],
          [56, 0],
          [54, 3],
          [30, 5],
          [12, 7],
          [4, 14],
          [-12, 14],
          [-30, 7],
          [-46, 3]
        ],
        A
      );
      p(
        [
          [-12, 14],
          [4, 14],
          [12, 7],
          [12, 4],
          [-30, 4],
          [-30, 7]
        ],
        dk(A, 0.25)
      );
      p(
        [
          [-46, -2],
          [-6, -3],
          [-6, 3],
          [-46, 2]
        ],
        B
      );
      p(
        [
          [24, -2],
          [52, -2],
          [52, 2],
          [24, 2]
        ],
        B
      );
      p(
        [
          [-6, -6],
          [14, -5],
          [18, 0],
          [14, 5],
          [-6, 6]
        ],
        INK
      );
      const h = P(2, 0);
      disc(g, h[0], h[1], 5.6 * k, 5.6 * k, t.h || H);
      r(46, -20, 54, 20, B);
      r(51, -20, 55, 20, A);
      r(-55, -17, -46, 17, B);
      r(-50, -17, -46, 17, A);
      r(-56, -18, -44, -16, INK);
      r(-56, 16, -44, 18, INK);
      for (const s of [-1, 1])
        for (const [x, l, m, y] of [
          [32, 9, 5, 19],
          [-37, 10, 6.2, 18.5]
        ]) {
          r(x - l, s * y - m, x + l, s * y + m, TY);
          r(x - l * 0.7, s * (y + m * 0.4), x + l * 0.7, s * (y + m * 0.95), T);
        }
      return outline(c);
    });
  const wheel = (g, x, y, r, c) => {
    disc(g, x, y, r, r, TY);
    disc(g, x, y, r * 0.78, r * 0.78, c);
    disc(g, x, y, r * 0.6, r * 0.6, TY);
    disc(g, x, y, r * 0.48, r * 0.48, '#606070');
    if (r > 5) disc(g, x, y, r * 0.18, r * 0.18, '#E6E6EE');
  };
  const side = (L, t, tyre, on = [1, 1]) =>
    keep(`s${L}${tid(t)}${tyre}${on}`, () => {
      const { A, B, C: H } = col(t),
        k = L / 220,
        c = make(L + 4, Math.floor(50 * k) + 3),
        g = c.getContext('2d'),
        hh = c.height,
        P = (x, y) => [2 + x * k, hh - 1 - y * k],
        p = (Q, f) =>
          poly(
            g,
            Q.map((q) => P(...q)),
            f
          );
      p(
        [
          [30, 4],
          [180, 4],
          [184, 8],
          [30, 8]
        ],
        '#2C2A36'
      );
      p(
        [
          [14, 14],
          [18, 22],
          [56, 36],
          [84, 46],
          [94, 46],
          [98, 33],
          [128, 32],
          [160, 27],
          [198, 17],
          [216, 12],
          [216, 8],
          [184, 8],
          [30, 8],
          [16, 10]
        ],
        A
      );
      p(
        [
          [40, 8],
          [150, 8],
          [150, 11],
          [118, 17],
          [60, 17],
          [40, 12]
        ],
        dk(A, 0.3)
      );
      p(
        [
          [56, 22],
          [112, 27],
          [122, 22],
          [112, 16],
          [62, 14]
        ],
        B
      );
      p(
        [
          [18, 20],
          [56, 36],
          [80, 44],
          [70, 35],
          [30, 21]
        ],
        B
      );
      p(
        [
          [86, 46],
          [94, 46],
          [96, 39],
          [88, 39]
        ],
        INK
      );
      p(
        [
          [134, 31],
          [160, 26],
          [198, 16],
          [198, 13],
          [150, 22]
        ],
        B
      );
      p(
        [
          [98, 31],
          [104, 28],
          [130, 29],
          [126, 33]
        ],
        INK
      );
      const h = P(109, 36);
      disc(g, h[0], h[1], 7.6 * k, 7.6 * k, t.h || H);
      p(
        [
          [110, 39],
          [117, 38],
          [116, 33],
          [110, 34]
        ],
        INK
      );
      p(
        [
          [95, 43],
          [114, 46],
          [131, 32],
          [127, 31],
          [112, 42],
          [96, 39]
        ],
        INK
      );
      p(
        [
          [2, 24],
          [24, 24],
          [24, 46],
          [2, 46]
        ],
        B
      );
      p(
        [
          [2, 39],
          [26, 39],
          [26, 46],
          [2, 46]
        ],
        A
      );
      p(
        [
          [12, 14],
          [17, 14],
          [17, 24],
          [12, 24]
        ],
        INK
      );
      p(
        [
          [192, 4],
          [221, 4],
          [221, 7],
          [192, 9]
        ],
        INK
      );
      p(
        [
          [208, 5],
          [221, 5],
          [219, 15],
          [211, 15]
        ],
        B
      );
      [36, 172].forEach((x, i) => {
        const q = P(x, 17.5);
        if (on[i]) wheel(g, q[0], q[1], 17.5 * k, PL.TYRES[tyre].c);
        else disc(g, q[0], q[1], 6 * k, 6 * k, '#9696A6');
      });
      return outline(c);
    });
  // team member: 0 crouches with the wheel gun, 1 holds a wheel, 2 arm up
  const person = (t, pose, flip, tyre = 'S') =>
    keep(`p${tid(t)}${pose}${flip}${tyre}`, () => {
      const { A, B, C: H } = col(t),
        c = make(26, 34),
        g = c.getContext('2d'),
        S = B === '#FFFFFF' ? A : B,
        hd = t.h || (H === '#FFFFFF' ? A : H),
        S2 = lt(S, 0.22),
        r = (a, b, x, y, f) => {
          g.fillStyle = f;
          g.fillRect(a, b, x - a + 1, y - b + 1);
        };
      if (flip) {
        g.translate(26, 0);
        g.scale(-1, 1);
      }
      if (!pose) {
        r(6, 20, 14, 26, S);
        r(4, 24, 9, 31, S);
        r(3, 30, 9, 32, INK);
        r(12, 25, 18, 28, S);
        r(16, 27, 19, 32, S);
        r(15, 31, 20, 32, INK);
        r(6, 11, 15, 21, S);
        r(6, 11, 7, 21, S2);
        r(6, 14, 15, 15, A);
        r(13, 14, 21, 17, S);
        r(20, 13, 25, 17, '#464654');
        r(20, 16, 22, 20, '#464654');
        r(7, 2, 15, 10, hd);
        r(12, 5, 16, 8, INK);
        r(7, 2, 15, 3, lt(hd, 0.5));
      } else if (pose === 4) {
        r(6, 22, 12, 27, S);
        r(12, 22, 17, 25, S);
        r(15, 25, 18, 31, S);
        r(15, 31, 21, 32, INK);
        r(6, 13, 13, 23, S);
        r(6, 13, 7, 23, S2);
        r(6, 17, 13, 18, A);
        r(12, 15, 16, 20, S);
        r(9, 6, 17, 14, hd);
        r(14, 11, 18, 13, INK);
        r(9, 6, 17, 7, lt(hd, 0.5));
      } else {
        r(8, 22, 11, 31, S);
        r(14, 22, 17, 31, S);
        r(7, 31, 12, 32, INK);
        r(14, 31, 19, 32, INK);
        r(7, 11, 17, 23, S);
        r(7, 11, 8, 23, S2);
        r(7, 15, 17, 16, A);
        if (pose === 1) {
          r(8, 1, 16, 10, hd);
          r(13, 4, 17, 7, INK);
          r(8, 1, 16, 2, lt(hd, 0.5));
          wheel(g, 17, 20, 7.5, PL.TYRES[tyre].c);
        } else if (pose === 5) {
          r(8, 1, 16, 10, hd);
          r(13, 4, 17, 7, INK);
          r(8, 1, 16, 2, lt(hd, 0.5));
          r(4, 12, 6, 17, S);
          r(5, 17, 7, 19, S);
          r(18, 12, 20, 17, S);
          r(17, 17, 19, 19, S);
        } else {
          r(16, 3, 19, 14, S);
          r(16, 0, 19, 3, '#F0F0F5');
          r(8, 1, 15, 10, hd);
          r(12, 4, 15, 7, INK);
          if (pose === 3) {
            r(4, 3, 7, 14, S);
            r(4, 0, 7, 3, '#F0F0F5');
          }
        }
      }
      return outline(c);
    });
  const tree = (kind, s, night) =>
    keep(`f${kind}${s}${night}`, () => {
      const c = make(s + 2, Math.ceil(s * 1.5) + 2),
        g = c.getContext('2d'),
        h = c.height,
        w = s,
        m = (w + 2) / 2,
        f = night ? 0.5 : 0,
        G = dk(kind === 'pine' ? '#20624A' : '#26783E', f),
        G2 = lt(G, 0.2),
        tr = dk('#5C3C2A', f);
      g.fillStyle = tr;
      g.fillRect(Math.round(m - w * 0.07), Math.round(h * 0.5), Math.max(1, Math.round(w * 0.14)), Math.ceil(h * 0.5));
      if (kind === 'pine') {
        for (let i = 0; i < 3; i++) {
          const y = h * (0.02 + i * 0.22),
            b = y + h * 0.36,
            q = w * (0.24 + i * 0.12);
          poly(
            g,
            [
              [m, y],
              [m + q, b],
              [m - q, b]
            ],
            i % 2 ? G2 : G
          );
        }
      } else if (kind === 'palm') {
        for (const [dx, dy] of [
          [-0.5, 0.1],
          [0.5, 0.1],
          [-0.38, -0.12],
          [0.38, -0.12],
          [-0.3, 0.26],
          [0.3, 0.26]
        ])
          poly(
            g,
            [
              [m, h * 0.18],
              [m + dx * w * 0.5, h * 0.12 + dy * h * 0.2],
              [m + dx * w, h * 0.22 + dy * h * 0.55],
              [m + dx * w * 0.4, h * 0.24 + dy * h * 0.3]
            ],
            dy < 0 ? G2 : G
          );
        g.fillStyle = tr;
        g.fillRect(Math.round(m - w * 0.05), Math.round(h * 0.2), Math.max(1, Math.round(w * 0.1)), Math.ceil(h * 0.8));
      } else {
        disc(g, m, h * 0.34, w * 0.46, h * 0.32, G);
        disc(g, m - w * 0.12, h * 0.25, w * 0.2, h * 0.13, G2);
      }
      return outline(c);
    });
  // textures, one column of a wall is one column of the picture
  const noise = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const stand = (night) =>
    keep('stand' + night, () => {
      const c = make(256, 64),
        g = c.getContext('2d'),
        K = ['#FFD228', '#289650', '#F0F0F5', '#DC3232', '#3C78DC', '#FF8228', '#785032'];
      for (let x = 0; x < 256; x++)
        for (let y = 0; y < 64; y++) {
          let f;
          if (y < 5) f = night ? '#783CDC' : '#DE2C32';
          else if (y < 7) f = INK;
          else if (y < 13) f = '#282638';
          else if (y > 55) f = (x >> 4) % 2 ? '#EBEEF5' : '#1E50BE';
          else if (x % 64 < 6) f = '#606074';
          else {
            const n = noise(x >> 1, (y >> 1) + 9);
            f = n > 0.34 ? K[Math.floor(n * 97) % 7] : (y >> 2) % 2 ? '#504E62' : '#3E3C50';
            if (night) f = dk(f, 0.32);
          }
          g.fillStyle = f;
          g.fillRect(x, y, 1, 1);
        }
      return c;
    });
  const house = (kind) =>
    keep('house' + kind, () => {
      const c = make(256, 64),
        g = c.getContext('2d'),
        N = kind === 'night',
        pal = N
          ? ['#2C2658', '#3A2C6E', '#20304E', '#442A5C']
          : kind === 'neon'
            ? ['#241A50', '#4A1C62', '#142C58', '#5A1A44']
            : ['#E8D2A8', '#F0E6D2', '#D8A888', '#C8CCD8'],
        win = N
          ? ['#FFD85A', '#78DCFF', '#2A2444']
          : kind === 'neon'
            ? ['#FF4AB4', '#46E0FF', '#FFE04A']
            : ['#6C8CB0', '#58749A', '#8CB0D0'];
      for (let b = 0; b < 8; b++) {
        const h = 8 + Math.floor(noise(b, 3) * 24);
        g.fillStyle = pal[b % 4];
        g.fillRect(b * 32, h, 32, 64 - h);
        g.fillStyle = INK;
        g.fillRect(b * 32, h, 32, 2);
        g.fillRect(b * 32, h, 1, 64);
        for (let y = h + 6; y < 58; y += 8)
          for (let x = 4; x < 28; x += 8) {
            g.fillStyle = win[Math.floor(noise(b * 9 + x, y) * 3)];
            g.fillRect(b * 32 + x, y, 4, 4);
          }
      }
      return c;
    });
  PL.art = { INK, mix, dk, lt, make, poly, disc, rear, top, side, person, wheel, tree, stand, house, rgb, clear: () => C.clear() };
})();
