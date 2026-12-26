// Everything that makes the match feel alive: net, ball, moods, people around the court, big moments. Drawing only; js/sim.js decides the play.
(() => {
  const { S, B, poly, bline, oval, post, spr, ballTex, canvas, css, kr, REF, cl, H, PH, PAD, PM, SZ, star } = SL.K,
    V = SL.View.prototype,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FLG = new Image();
  FLG.src = 'img/flags.png';
  // ---- more poses
  const sl = {
      fl: [
        [24, 32],
        [24, 39]
      ],
      bl: [
        [19, 32],
        [18, 39]
      ]
    },
    si = {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      ba: [
        [19, 21],
        [20, 27]
      ],
      ...sl
    };
  Object.assign(S, {
    punch0: {
      ...si,
      fa: [
        [28, 20],
        [31, 13]
      ]
    },
    punch1: {
      ...si,
      fa: [
        [28, 10],
        [30, 1]
      ]
    },
    hug: {
      ...si,
      h: [25, 11],
      n: [23, 16],
      p: [20, 27],
      fa: [
        [29, 17],
        [36, 15]
      ],
      ba: [
        [28, 19],
        [35, 18]
      ]
    },
    pat: {
      ...si,
      fa: [
        [28, 17],
        [35, 18]
      ]
    },
    slide: {
      h: [19, 18],
      n: [20, 23],
      p: [22, 32],
      fa: [
        [27, 20],
        [31, 12]
      ],
      ba: [
        [13, 21],
        [8, 14]
      ],
      fl: [
        [30, 38],
        [22, 39]
      ],
      bl: [
        [28, 39],
        [18, 39]
      ]
    },
    ohno: {
      ...si,
      h: [24, 12],
      n: [22, 17],
      p: [21, 27],
      fa: [
        [29, 15],
        [26, 7]
      ],
      ba: [
        [17, 14],
        [21, 6]
      ]
    },
    drib0: {
      ...si,
      h: [25, 11],
      n: [23, 17],
      p: [20, 28],
      fa: [
        [28, 22],
        [31, 29]
      ],
      ba: [
        [18, 23],
        [18, 29]
      ]
    },
    drib1: {
      ...si,
      h: [25, 10],
      n: [23, 16],
      p: [20, 27],
      fa: [
        [28, 20],
        [32, 21]
      ],
      ba: [
        [18, 22],
        [18, 28]
      ]
    },
    tired: {
      h: [28, 15],
      n: [25, 19],
      p: [18, 27],
      fa: [
        [28, 25],
        [25, 32]
      ],
      ba: [
        [24, 26],
        [20, 32]
      ],
      fl: [
        [25, 32],
        [24, 39]
      ],
      bl: [
        [17, 32],
        [15, 39]
      ]
    },
    sit: {
      h: [21, 17],
      n: [20, 23],
      p: [18, 33],
      fa: [
        [24, 29],
        [28, 32]
      ],
      ba: [
        [20, 30],
        [26, 33]
      ],
      fl: [
        [28, 33],
        [28, 39]
      ],
      bl: [
        [26, 33],
        [25, 39]
      ]
    },
    clap0: {
      ...si,
      fa: [
        [27, 20],
        [32, 15]
      ],
      ba: [
        [25, 20],
        [32, 17]
      ]
    },
    clap1: {
      ...si,
      fa: [
        [29, 19],
        [34, 11]
      ],
      ba: [
        [24, 22],
        [31, 22]
      ]
    }
  });
  const bi = {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [12, 20],
        [12, 26]
      ],
      ra: [
        [26, 20],
        [26, 26]
      ],
      ll: [
        [16, 32],
        [15, 39]
      ],
      rl: [
        [22, 32],
        [23, 39]
      ]
    },
    arms = (la, ra) => ({ ...bi, ...(la ? { la } : {}), ...(ra ? { ra } : {}) });
  Object.assign(B, {
    punch0: arms(0, [
      [27, 20],
      [26, 13]
    ]),
    punch1: arms(0, [
      [28, 11],
      [28, 1]
    ]),
    hug: arms(
      [
        [10, 17],
        [6, 13]
      ],
      [
        [28, 17],
        [32, 13]
      ]
    ),
    pat: arms(0, [
      [28, 17],
      [34, 17]
    ]),
    ohno: {
      ...arms(
        [
          [10, 13],
          [15, 6]
        ],
        [
          [28, 13],
          [23, 6]
        ]
      ),
      h: [19, 12],
      n: [19, 17],
      p: [19, 27]
    },
    slide: {
      h: [19, 18],
      n: [19, 23],
      p: [19, 32],
      la: [
        [10, 20],
        [6, 13]
      ],
      ra: [
        [28, 20],
        [32, 13]
      ],
      ll: [
        [14, 38],
        [13, 39]
      ],
      rl: [
        [24, 38],
        [25, 39]
      ]
    },
    drib0: {
      ...arms(0, [
        [27, 22],
        [28, 30]
      ]),
      h: [19, 11],
      n: [19, 17],
      p: [19, 28]
    },
    drib1: {
      ...arms(0, [
        [28, 19],
        [30, 22]
      ]),
      h: [19, 10],
      n: [19, 16],
      p: [19, 27]
    },
    tired: {
      h: [19, 15],
      n: [19, 20],
      p: [19, 28],
      la: [
        [11, 25],
        [14, 32]
      ],
      ra: [
        [27, 25],
        [24, 32]
      ],
      ll: [
        [14, 33],
        [13, 39]
      ],
      rl: [
        [24, 33],
        [25, 39]
      ]
    },
    sit: {
      h: [19, 17],
      n: [19, 23],
      p: [19, 33],
      la: [
        [12, 29],
        [15, 33]
      ],
      ra: [
        [26, 29],
        [23, 33]
      ],
      ll: [
        [14, 34],
        [14, 39]
      ],
      rl: [
        [24, 34],
        [24, 39]
      ]
    },
    clap0: arms(
      [
        [12, 21],
        [18, 16]
      ],
      [
        [26, 21],
        [20, 16]
      ]
    ),
    clap1: arms(
      [
        [11, 20],
        [13, 13]
      ],
      [
        [27, 20],
        [25, 13]
      ]
    ),
    toL: arms([
      [10, 16],
      [2, 15]
    ]),
    toR: arms(0, [
      [28, 16],
      [36, 15]
    ]),
    near: arms(0, [
      [28, 20],
      [34, 27]
    ]),
    far: arms(0, [
      [28, 12],
      [34, 5]
    ]),
    whis: arms([
      [12, 17],
      [17, 12]
    ]),
    up: arms(0, [
      [27, 10],
      [27, 1]
    ]),
    dn: arms(0, [
      [28, 21],
      [32, 29]
    ])
  });
  // ---- tiny letters for the boards and the court
  const AB = {
    A: '757:55',
    B: '656:56',
    C: '344:43',
    D: '655:56',
    E: '746:47',
    F: '746:44',
    G: '345:53',
    H: '557:55',
    I: '722:27',
    J: '111:52',
    K: '556:55',
    L: '444:47',
    O: '755:57',
    P: '656:44',
    Q: '755:71',
    R: '656:55',
    S: '342:16',
    T: '722:22',
    U: '555:57',
    V: '555:52',
    X: '552:55',
    Y: '552:22',
    Z: '712:47',
    '!': '222:02',
    '-': '007:00',
    '.': '000:02',
    0: '755:57',
    1: '262:27',
    2: '717:47',
    3: '717:17',
    4: '557:11',
    5: '747:17',
    6: '747:57',
    7: '711:22',
    8: '757:57',
    9: '757:17'
  };
  const WD = {
    M: ['10001', '11011', '10101', '10001', '10001'],
    W: ['10101', '10101', '10101', '11111', '01010'],
    N: ['1001', '1101', '1011', '1001', '1001']
  };
  const rows = (c) =>
      WD[c] ||
      (AB[c]
        ? AB[c]
            .replace(':', '')
            .split('')
            .map((n) => (+n).toString(2).padStart(3, '0'))
        : null),
    plain = (s) =>
      String(s)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
  const tw = (s, z = 1) => [...s].reduce((a, c) => a + ((rows(c) || ['00'])[0].length + 1) * z, 0) - z;
  const text = (g, s, x, y, z, c, edge) => {
    x = Math.round(x);
    y = Math.round(y);
    const put = (dx, dy, col) => {
      g.fillStyle = col;
      let X = x + dx;
      for (const ch of s) {
        const r = rows(ch);
        if (!r) {
          X += 3 * z;
          continue;
        }
        r.forEach((l, j) => {
          for (let i = 0; i < l.length; i++) if (l[i] === '1') g.fillRect(X + i * z, y + dy + j * z, z, z);
        });
        X += (r[0].length + 1) * z;
      }
    };
    if (edge)
      for (const [a, b] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ])
        put(a, b, edge);
    put(0, 0, c);
  };
  SL.K.text = text;
  const flagAt = (g, id, x, y, w, h, t, wave = 1) => {
    const f = SL.NAT[id] && SL.NAT[id].flag;
    if (f === undefined || !FLG.width) return;
    const n = Math.max(6, Math.round(w / 2)),
      q = w / n;
    g.fillStyle = '#14121C';
    for (let i = 0; i < n; i++) {
      const d = Math.round(Math.sin(t * 6 - i * 0.55) * wave * Math.min(1, i / 4));
      g.fillRect(Math.round(x + i * q) - 1, Math.round(y) + d - 1, Math.ceil(q) + 2, h + 2);
    }
    for (let i = 0; i < n; i++) {
      const d = Math.round(Math.sin(t * 6 - i * 0.55) * wave * Math.min(1, i / 4));
      g.drawImage(
        FLG,
        (f % 8) * 72 + 4 + (i * 64) / n,
        (f >> 3) * 54 + 4,
        64 / n,
        46,
        Math.round(x + i * q),
        Math.round(y) + d,
        Math.ceil(q),
        h
      );
    }
  };
  const FIRE = ['#D8352A', '#FF7A1A', '#FFC917', '#FFF3B0'];

  // ---- state of the show, fresh for every match
  const start = V.start;
  V.start = function (m, kits, opt) {
    start.call(this, m, kits, opt);
    this.nw = null;
    this.spot = null;
    this.led = null;
    this.olaX = null;
    this.bits = [];
    this.dim = 0;
    this.pw = 0;
    this.sq = 0;
    this.tr = [];
    this.rec = [];
    this.rep = null;
    this.rq = 0;
    this.rlast = -99;
    this.call = null;
    this.refP = null;
    this.cel = null;
    this.intro = null;
    this.bx = null;
    this.dimC = null;
    this.wk = null;
    const r = FL.rng((m.teams[0].name || '').length * 31 + (m.teams[1].name || '').length || 7);
    this.staff = [0, 1].map((t) => ({
      kit: { ...this.kits[t], j: [35, 40, 58], s: [35, 40, 58], k: [20, 18, 28] },
      look: {
        skin: this.lookOf(t).skin,
        hair: r() < 0.5 ? 1 : 3,
        tall: SL.tall(m.w ? 1.74 : 1.83),
        bulk: 1,
        beard: !m.w && r() < 0.5,
        f: m.w,
        style: 1
      }
    }));
    this.jud = { ...REF.look, skin: 1, tall: SL.tall(1.72) };
  };
  V.lookOf = function (t) {
    return (this.m.teams[t].six[0] || {}).look || { skin: 0 };
  };
  // ---- net: a push that swings back and dies down
  V.shake = function (y, z, v, dir) {
    if (this.nw && this.nw.a * Math.exp(-this.nw.t * 3) > v) return;
    this.nw = { y, z, a: v, d: dir, t: 0 };
  };
  V.bend = function (y, z) {
    const n = this.nw;
    if (!n) return 0;
    const N = this.m.net,
      e = Math.exp(-n.t * 2.7) * Math.cos(n.t * 15),
      near = Math.exp(-(((y - n.y) / 1.5) ** 2)),
      tape = z > N - 0.1 ? 0.45 : 1;
    return n.d * n.a * e * (near * tape + 0.16);
  };
  V.net = function (g) {
    const N = this.m.net,
      sd = this.cam === 'Side',
      on = this.nw && this.nw.t < 1.9,
      P = (y, z) => {
        const p = this.P(9, y, z);
        if (!on) return p;
        const b = this.bend(y, z);
        return sd ? [p[0] + b, p[1] + Math.abs(b) * 0.18] : [p[0] + Math.sin(y * 3 + z * 9) * b * 0.3, p[1] - b * 0.55];
      },
      Y0 = -0.4,
      Y1 = 9.4,
      st = on ? 14 : 1,
      zs = [N - 1, N - 0.75, N - 0.5, N - 0.25, N];
    const edge = (z, w, c, o = 0) => {
      for (let i = 0; i < st; i++) {
        const a = P(Y0 + ((Y1 - Y0) * i) / st, z),
          b = P(Y0 + ((Y1 - Y0) * (i + 1)) / st, z);
        bline(g, [a[0], a[1] + o], [b[0], b[1] + o], c, w);
      }
    };
    if (sd) {
      const top = [],
        low = [];
      for (let i = 0; i <= st; i++) {
        const y = Y0 + ((Y1 - Y0) * i) / st;
        top.push(P(y, N));
        low.unshift(P(y, N - 1));
      }
      poly(g, 'rgba(240,240,255,.2)', [...top, ...low]);
      for (let i = 0; i <= 20; i++) {
        const y = Y0 + i * 0.49;
        if (on) for (let j = 0; j < 4; j++) bline(g, P(y, zs[j]), P(y, zs[j + 1]), 'rgba(20,18,28,.7)', 1);
        else bline(g, P(y, N - 1), P(y, N), 'rgba(20,18,28,.7)', 1);
      }
      for (const z of zs.slice(0, 4)) edge(z, 1, 'rgba(20,18,28,.7)');
      edge(N, 5, '#14121C', -1);
      edge(N, 3, '#FFFFFF');
      edge(N - 1, 1, '#FFFFFF');
    } else {
      const a = P(Y0, N),
        d = P(Y1, N - 1),
        x0 = a[0] | 0,
        w = d[0] - a[0],
        h = d[1] - a[1];
      const top = [],
        low = [],
        n = on ? 20 : 1;
      for (let i = 0; i <= n; i++) {
        const y = Y0 + ((Y1 - Y0) * i) / n;
        top.push(P(y, N));
        low.unshift(P(y, N - 1));
      }
      poly(g, 'rgba(240,240,255,.12)', [...top, ...low]);
      if (on) {
        const C = Math.round(w / 5);
        for (let i = 0; i <= C; i++) {
          const y = Y0 + ((Y1 - Y0) * i) / C;
          for (let j = 0; j < 4; j++) bline(g, P(y, zs[j]), P(y, zs[j + 1]), 'rgba(20,18,28,.5)', 1);
        }
        for (const z of zs.slice(0, 4)) edge(z, 1, 'rgba(20,18,28,.5)');
      } else {
        const y0 = a[1] | 0;
        g.fillStyle = 'rgba(20,18,28,.5)';
        for (let x = x0; x <= d[0]; x += 5) g.fillRect(x, y0, 1, h);
        for (let y = y0; y < d[1]; y += 5) g.fillRect(x0, y, w, 1);
      }
      edge(N, 5, '#14121C', -1);
      edge(N, 3, '#FFFFFF');
      edge(N - 1, 1, '#FFFFFF');
      for (const Y of [-0.7, 9.7]) {
        const p = this.P(9, Y);
        post(g, p[0], p[1], ((p[2] * SZ) / PM) * (N + 0.07));
      }
    }
    for (const Y of [0, 9]) {
      const p = P(Y, N),
        lean = on ? this.bend(Y, N) * 0.9 : 0;
      for (let i = 0; i < 15; i += 3) {
        g.fillStyle = (i / 3) % 2 ? '#fff' : '#DC2338';
        g.fillRect(Math.round(p[0] + (lean * i) / 15), (p[1] | 0) - i - 3, 2, 3);
      }
    }
  };
  // ---- ball: stretches when it is hit hard, flattens when it lands, and its tail tells how hard it was
  V.ball = function (g) {
    const m = this.m,
      b = m.b,
      f = m.fl,
      sd = this.cam === 'Side',
      hot = m.last && m.fire[m.last.t] > 0 && m.phase !== 'serve',
      [x, y, s] = this.P(b.x, b.y, b.z),
      q = sd ? 1 : s / 23,
      w = Math.max(7, Math.round(13 * q)),
      fast = f && f.fast && (m.phase === 'rally' || m.phase === 'replay');
    if (m.phase === 'rally' && fast) {
      const N = 3 + Math.round(this.pw * 5),
        col = hot
          ? null
          : this.pw > 0.82
            ? ['255,122,26', '255,201,23']
            : this.pw > 0.55
              ? ['255,201,23', '255,255,255']
              : ['255,255,255', '255,255,255'];
      for (let i = N; i > 0; i--) {
        const t = f.t - i * 0.018;
        if (t > 0) {
          const [X, Y, z] = this.P(...m.at(t)),
            r = Math.max(1, (4.6 - (i * 3.4) / N) * (sd ? 1 : z / 22));
          if (hot) {
            g.fillStyle = FIRE[i > N * 0.66 ? 0 : i > N * 0.33 ? 1 : 2];
            const j = (Math.random() - 0.5) * 3;
            g.fillRect(Math.round(X - r + j), Math.round(Y - r + j), Math.round(r * 2), Math.round(r * 2));
          } else oval(g, X, Y, r, r, `rgba(${col[i > N / 2 ? 0 : 1]},${0.62 - (i * 0.42) / N})`);
        }
      }
    } else if (hot && b.live && !calm) {
      for (let i = 0; i < 4; i++) {
        g.fillStyle = FIRE[i & 3];
        const a = Math.random() * 6.3;
        g.fillRect(
          Math.round(x + Math.cos(a) * w * 0.5) - 1,
          Math.round(y + Math.sin(a) * w * 0.4 - Math.random() * 4) - 1,
          3 - (i >> 1),
          3 - (i >> 1)
        );
      }
    }
    const tex = ballTex((b.spin | 0) % 4);
    let kx = 1,
      ky = 1,
      a = 0;
    if (this.sq > 0) {
      const u = this.sq / 0.12;
      if (this.sqk === 'floor') {
        kx = 1 + 0.4 * u;
        ky = 1 - 0.38 * u;
      } else {
        kx = 1 + 0.55 * u;
        ky = 1 - 0.3 * u;
        a = this.sqa || 0;
      }
    }
    if (kx === 1) return g.drawImage(tex, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    g.save();
    g.translate(Math.round(x), Math.round(y + (this.sqk === 'floor' ? (w * (1 - ky)) / 2 : 0)));
    if (a) g.rotate(a);
    g.scale(kx, ky);
    g.drawImage(tex, -w / 2, -w / 2, w, w);
    g.restore();
  };
  // ---- what each player is doing beyond the play itself
  const runs = (v, p) => 'run' + (((v.clk * 11 + p.i) | 0) % 4);
  V.act = function (p, pose) {
    const m = this.m,
      c = this.cel;
    if (this.rep) return pose;
    const move = p.sp > 0.5;
    if (m.phase === 'point') {
      if (pose === 'win' && c) {
        if (p === c.who)
          return c.kind === 'slide' ? 'slide' : c.kind === 'dive' && move ? 'dive' : ((this.clk * 6) | 0) % 2 ? 'punch1' : 'punch0';
        if (move) return runs(this, p);
        return c.kind === 'jump' ? 'win' : m.tm < 1.25 ? 'hug' : p.i % 2 ? 'win' : ((this.clk * 7) | 0) % 2 ? 'clap0' : 'clap1';
      }
      const o = m.oops;
      if (o && pose !== 'dive') {
        if (o.p === p) return m.tm < 1.35 ? 'ohno' : 'sad';
        if (o.mate === p) return move ? runs(this, p) : 'pat';
      }
    } else if (m.phase === 'serve') {
      if (p === m.server && !m.sv && !move && m.charge === undefined && m.bounce > 0) return m.b.z < 0.75 ? 'drib0' : 'drib1';
      if (p.stam < 82 && !m.sv && (pose === 'ready' || pose === 'ready1')) return 'tired';
    }
    return pose;
  };
  V.before = function (g, p, x, y, k) {
    // under the player: glow and flames for a team on fire
    if (!(this.m.fire[p.t] > 0) || this.rep) return;
    oval(g, x, y, 12 * k, 4 * k, 'rgba(255,140,20,.45)');
    if (calm) return;
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 5 * k,
        h = (4 + 5 * Math.abs(Math.sin(this.clk * 9 + i * 2 + p.i))) * k;
      for (let j = 0; j < 3; j++) {
        const w = Math.max(1, Math.round((4 - j) * k)),
          hh = Math.round(h * (1 - j * 0.28));
        g.fillStyle = FIRE[j];
        g.fillRect(Math.round(x + dx - w / 2), Math.round(y + 1 - hh), w, hh);
      }
    }
    if (Math.random() < 0.035)
      this.fx.push({
        k: 'd',
        x: x + (Math.random() - 0.5) * 14 * k,
        y: y - 8 * k,
        vx: (Math.random() - 0.5) * 12,
        vy: -34,
        t: 0,
        d: 0.5,
        c: FIRE[1 + ((Math.random() * 2) | 0)]
      });
  };
  V.after = function (g, p, x, y, k) {
    if (this.rep || p.stam > 84 || Math.random() > 0.05 || this.m.phase === 'point') return;
    this.fx.push({
      k: 'd',
      x: x + (Math.random() < 0.5 ? -5 : 5) * k,
      y: y - 32 * k * p.d.look.tall,
      vx: (Math.random() - 0.5) * 22,
      vy: -14,
      t: 0,
      d: 0.42,
      c: '#BFE6FF'
    });
  };
  // ---- people around the court
  V.person = function (g, X, Y, kit, look, pose, id, num = '', flip) {
    const sd = this.cam === 'Side',
      [x, y, s] = this.P(X, Y),
      k = sd ? 1 : s / PM;
    if (x < this.px - 30 || x > this.px + this.w + 30) return [x, y, k];
    oval(g, x, y, 9 * k, 3 * k, 'rgba(0,10,50,.3)');
    if (flip !== undefined) {
      const im = spr('s', id, kit, look, num, pose);
      g.save();
      g.translate(Math.round(x), 0);
      if (flip) g.scale(-1, 1);
      g.drawImage(im, Math.round(-29 * k), Math.round(y - 63 * k), Math.round(60 * k), Math.round(68 * k));
      g.restore();
    } else
      g.drawImage(
        spr('v', id, kit, look, num, pose, true),
        Math.round(x - 30 * k),
        Math.round(y - 63 * k),
        Math.round(60 * k),
        Math.round(68 * k)
      );
    return [x, y, k];
  };
  V.around = function (g) {
    const m = this.m,
      sd = this.cam === 'Side',
      c = this.clk,
      pt = m.phase === 'point',
      w = m.won,
      hop = (i) => (calm ? 0 : Math.abs(Math.sin(c * 8 + i * 1.7)) * 0.28);
    for (const t of sd ? [0, 1] : [1, 0]) {
      const bench = (m.teams[t].bench || []).slice(0, 4),
        joy = pt && w === t && m.tm > 0.25,
        X = (i) => (sd ? (t ? 12.6 + i * 1.15 : 1.9 + i * 1.15) : t ? 12 + i * 1.25 : 2.6 + i * 1.25),
        Y = sd ? -1.55 : t ? 11.3 : -2.35;
      if (bench.length) {
        const a = this.P(X(0) - 0.5, Y),
          b = this.P(X(bench.length - 1) + 0.5, Y),
          k = sd ? 1 : (a[2] + b[2]) / 2 / PM;
        if (sd) {
          g.fillStyle = '#14121C';
          g.fillRect(a[0] | 0, (a[1] - 9) | 0, (b[0] - a[0]) | 0, 6);
          g.fillStyle = '#E9ECF4';
          g.fillRect((a[0] | 0) + 1, (a[1] - 8) | 0, ((b[0] - a[0]) | 0) - 2, 3);
        } else {
          bline(g, [a[0], a[1] - 7 * k], [b[0], b[1] - 7 * k], '#14121C', 5);
          bline(g, [a[0] + 1, a[1] - 6 * k], [b[0] + 1, b[1] - 6 * k], '#E9ECF4', 3);
        }
      }
      const lst = bench.map((d, i) => [X(i), d, i]);
      if (!sd) lst.reverse();
      for (const [x, d, i] of lst) {
        const up = joy && (i + (m.pts[0] + m.pts[1])) % 4 !== 3;
        const pose = up ? 'win' : joy ? 'clap' + (((c * 7 + i) | 0) % 2) : 'sit',
          [px, py] = this.P(x, Y),
          h = up ? hop(i) * SZ : 0;
        void px;
        void py;
        g.save();
        g.translate(0, -Math.round(h));
        this.person(g, x, Y, this.kits[t], d.look, pose, t + '.' + d.num + '.', d.num, sd ? undefined : !!t);
        g.restore();
      }
      const S0 = this.staff[t],
        lead = joy,
        lost = pt && w !== t,
        talk = ((c * 0.5 + t * 0.5) | 0) % 3,
        cp = lead
          ? ((c * 6) | 0) % 2
            ? 'punch1'
            : 'punch0'
          : lost
            ? m.tm < 1.3
              ? 'ohno'
              : 'idle'
            : m.phase === 'serve'
              ? m.won === t && m.tm < 1.4
                ? 'clap' + (((c * 7) | 0) % 2)
                : 'idle'
              : talk === 0
                ? 'pat'
                : talk === 1
                  ? 'clap' + (((c * 5) | 0) % 2)
                  : 'idle';
      this.person(
        g,
        sd ? (t ? 11.35 : 6.7) : t ? 10.7 : 7.7,
        sd ? -1.35 : Y + (t ? -0.1 : 0.2),
        S0.kit,
        S0.look,
        cp,
        'co' + t,
        '',
        sd ? !!t : !!t
      );
    }
    // first referee on his stand, and two line judges with flags
    const r = this.refP,
      on = r && c < r.to,
      w0 = on && r.t === 0,
      pose = !on ? 'idle' : r.k === 'whis' ? 'whis' : sd ? (w0 ? 'toL' : 'toR') : w0 ? 'near' : 'far';
    {
      const [x, y, s] = this.P(9, sd ? -1.6 : -1.75),
        k = sd ? 1 : s / PM,
        q = (n) => Math.round(n * k),
        X = Math.round(x),
        Y = Math.round(y);
      g.fillStyle = '#14121C';
      g.fillRect(X - q(8), Y - q(24), q(16), Math.max(2, q(3)));
      g.fillRect(X - q(7), Y - q(24), 2, q(25));
      g.fillRect(X + q(5), Y - q(24), 2, q(25));
      g.drawImage(spr('v', 'ref', REF.kit, REF.look, '', pose, true), X - q(30), Y - q(87), q(60), q(68));
      if (sd) {
        const p = this.P(9, -0.8);
        post(g, p[0], p[1], SZ * (m.net + 0.07));
      }
    }
    const cs = this.call,
      show = cs && c < cs.to,
      spots = sd
        ? [
            [-1.3, -0.7],
            [19.3, -0.7]
          ]
        : [
            [19.6, -1.5],
            [19.6, 10.5]
          ];
    spots.forEach(([X, Y], i) => {
      const ps = show && cs.i === i ? (cs.out ? 'up' : 'dn') : 'idle',
        [x, y, k] = this.person(g, X, Y, REF.kit, this.jud, ps, 'lj', ''),
        f = this.jud.tall,
        hand = { idle: [26, 26], up: [27, 1], dn: [32, 29] }[ps],
        hx = x + (hand[0] - 19) * k,
        hy = y - (39 - hand[1]) * f * k - 2 * k,
        dir = ps === 'dn' || ps === 'idle' ? 1 : -1,
        wv = ps === 'up' ? Math.round(Math.sin(c * 14)) : 0;
      g.fillStyle = '#14121C';
      g.fillRect(Math.round(hx), Math.round(hy + (dir < 0 ? -9 * k : 0)), Math.max(1, Math.round(k)), Math.round(9 * k));
      g.fillStyle = '#E5312B';
      g.fillRect(Math.round(hx + k), Math.round(hy + (dir < 0 ? -9 * k : 3 * k)) + wv, Math.round(7 * k), Math.round(5 * k));
    });
  };
  // ---- hall: flags in the stands, boards that light up, the lights of a match point
  V.hall = function (g, dt) {
    const m = this.m,
      sd = this.cam === 'Side',
      w = this.w,
      c = this.clk,
      by = sd ? 74 : 50,
      h = m.homeT || 0;
    [
      [0.05, 0],
      [0.2, 1],
      [0.335, 0],
      [0.67, 0],
      [0.8, 1],
      [0.94, 0]
    ].forEach(([u, a], i) => {
      const t = a ? 1 - h : h,
        lv = Math.min(1, this.fan[t] * 1.2),
        id = m.teams[t].id;
      if (!id || !SL.NAT[id]) return;
      const x = Math.round(u * w) - 9,
        y =
          (sd ? 44 : 33) +
          (i % 2) * (sd ? 7 : 4) -
          Math.round(lv * (sd ? 9 : 4) + (lv > 0.3 && !calm ? Math.abs(Math.sin(c * 7 + i)) * 3 : 0));
      g.fillStyle = '#14121C';
      g.fillRect(x - 2, y - 2, 2, sd ? 20 : 16);
      flagAt(g, id, x, y, sd ? 20 : 17, sd ? 13 : 11, c + i, calm ? 0 : 0.6 + lv);
    });
    const L = this.led,
      mp = this.isMP(),
      txt = L && c < L.to ? L : mp ? { s: mp === 1 ? 'MATCH POINT' : 'SET POINT', c: '#FFD83A', at: 0 } : null;
    if (txt) {
      const blink = L === txt && c - L.at < 0.5 && ((c * 14) | 0) % 2;
      g.fillStyle = blink ? txt.c : '#0B0E1E';
      g.fillRect(-PAD, by, w + PAD * 2, 9);
      if (!blink) {
        g.fillStyle = 'rgba(255,255,255,.06)';
        for (let x = -PAD; x < w + PAD; x += 3) g.fillRect(x, by, 1, 9);
        const W = tw(txt.s) + 18,
          o = calm ? 0 : Math.floor(c * 34) % W;
        for (let x = -PAD - o; x < w + PAD; x += W) {
          text(g, txt.s, x, by + 2, 1, txt.c);
          g.fillStyle = '#fff';
          g.fillRect(x + W - 11, by + 4, 3, 2);
        }
      }
    }
    this.dim += ((mp === 1 && m.phase !== 'point' ? 1 : 0) - this.dim) * (1 - Math.exp(-dt * 2.4));
  };
  V.isMP = function () {
    const m = this.m;
    if (this.rep || m.phase === 'point' || !m.target) return 0;
    const g = m.target();
    for (const t of [0, 1]) if (m.pts[t] >= g - 1 && m.pts[t] > m.pts[1 - t]) return m.sets[t] + 1 > m.best / 2 ? 1 : 2;
    return 0;
  };
  V.lights = function (g) {
    if (this.dim < 0.03) return;
    if (!this.dimC || this.dimK !== this.cam + this.w) {
      this.dimK = this.cam + this.w;
      const [c, x] = canvas(this.w + PAD * 2, PH),
        sd = this.cam === 'Side',
        cx = PAD + this.w / 2,
        cy = sd ? 138 : 118;
      x.fillStyle = 'rgba(6,8,30,.62)';
      x.fillRect(0, 0, c.width, PH);
      x.globalCompositeOperation = 'destination-out';
      for (const [k, a] of [
        [1.12, 0.35],
        [1, 0.45],
        [0.88, 0.8]
      ]) {
        x.fillStyle = `rgba(0,0,0,${a})`;
        x.beginPath();
        x.ellipse(cx, cy, (sd ? 244 : 205) * k, (sd ? 58 : 84) * k, 0, 0, 7);
        x.fill();
      }
      this.dimC = c;
    }
    g.globalAlpha = this.dim;
    g.drawImage(this.dimC, -PAD, 0);
    g.globalAlpha = 1;
  };
  // where the ball came down
  V.landed = function (g) {
    const s = this.spot;
    if (!s) return;
    const a = this.clk - s.at;
    if (a > 1.7) {
      this.spot = null;
      return;
    }
    const [x, y, z] = this.P(s.x, s.y),
      k = this.cam === 'Side' ? 1 : z / PM;
    g.globalAlpha = cl((1.7 - a) * 1.6, 0, 1);
    oval(g, x, y, 7 * k, 2.6 * k, '#14121C');
    oval(g, x, y, 5 * k, 1.6 * k, s.out ? '#FF5A3C' : '#FFFFFF');
    g.globalAlpha = 1;
  };
  V.verdictTag = function (g) {
    const s = this.spot;
    if (!s || !s.close) return;
    const a = this.clk - s.at;
    if (a < 0.12 || a > 1.6) return;
    const [x, y] = this.P(s.x, s.y),
      t = s.out ? 'OUT' : 'IN',
      w = tw(t, 2),
      X = cl(Math.round(x - w / 2), this.px + 6, this.px + this.w - w - 6),
      Y = Math.round(y - 22 - Math.min(5, a * 30));
    g.fillStyle = '#14121C';
    g.fillRect(X - 4, Y - 4, w + 8, 18);
    text(g, t, X, Y, 2, s.out ? '#FF6A4C' : '#5BD66B');
  };
  V.paper = function (g, dt) {
    if (!this.bits.length || this.rep) return;
    this.bits = this.bits.filter((b) => b.y < H + 4);
    for (const b of this.bits) {
      b.y += b.v * dt;
      if (b.y < 0) continue;
      const a = Math.sin(this.clk * 5 + b.p);
      g.fillStyle = b.c;
      g.fillRect((b.x + Math.sin(this.clk * 2 + b.p) * 6) | 0, b.y | 0, a > 0 ? 3 : 2, a > 0.4 || a < -0.4 ? 2 : 1);
    }
  };
  // ---- reactions
  const react = V.react;
  V.react = function (e) {
    react.call(this, e);
    const m = this.m,
      b = m.b,
      c = this.clk || 0,
      N = m.net,
      led = (s, col, d = 2) => {
        this.led = { s: plain(s), c: col, at: c, to: c + d };
      };
    switch (e.e) {
      case 'servehit':
        this.pw = e.q * 0.8;
        this.stretch();
        break;
      case 'spike':
        this.pw = cl(e.P, 0, 1);
        this.lastP = { P: e.P, perf: e.perf };
        this.hitAt = this.rt || 0;
        this.stretch();
        break;
      case 'touch':
        this.shake(e.y, N, 3.2, e.p.t ? 1 : -1);
        break;
      case 'net':
        this.shake(b.y, Math.min(N - 0.15, b.z), this.pw > 0.5 ? 9 : 6.5, m.n && m.n.t ? -1 : 1);
        this.sq = 0.1;
        this.sqk = 'floor';
        break;
      case 'dribble':
        FL.sound.play('dribble');
        break;
      case 'whistle':
        this.refP = { k: 'whis', to: c + 0.55 };
        break;
      case 'ready':
        this.refP = { t: e.t, to: c + 1.1 };
        this.cel = null;
        this.rec = [];
        this.rq = 0;
        if (!calm && !this.olaX && (m.pts[0] + m.pts[1]) % 9 === 5) this.olaX = { x: -60, d: 1 };
        break;
      case 'fire':
        led(`${m.teams[e.t].name} on fire!`, '#FF7A1A', 3);
        break;
      case 'point': {
        this.refP = { t: e.w, to: c + 1.5 };
        const f = m.fl,
          n = m.n,
          L = m.last || {},
          kinds = ['hug', 'jump', 'hug', 'jump', 'hug'];
        this.cel = {
          w: e.w,
          who: e.who || m.team(e.w)[(m.pts[0] * 3 + m.pts[1]) % 6],
          kind: e.end ? 'slide' : kinds[(m.pts[0] * 2 + m.pts[1]) % 5]
        };
        if (n && n.type !== 'net' && f) {
          const x = f.x1,
            y = f.y1,
            out = !m.inC(x, y),
            d = Math.min(Math.abs(x), Math.abs(x - 18), Math.abs(y), Math.abs(y - 9));
          this.spot = { x, y, out, close: n.type === 'rec' && d < 0.75, at: c };
          this.sq = 0.12;
          this.sqk = 'floor';
          const sd = this.cam === 'Side';
          if (n.type === 'rec') this.call = { i: sd ? (x < 9 ? 0 : 1) : y < 4.5 ? 0 : 1, out, to: c + 1.6 };
        } else if (n && n.type === 'net') {
          this.sq = 0;
        }
        const col = css(this.kits[e.w].j),
          lit = this.kits[e.w].j.reduce((a, v) => a + v, 0) < 200 ? '#FFFFFF' : col;
        if (e.end) led(`${m.teams[e.w].name} ${m.fin ? 'win' : 'take the set'}!`, lit, 4);
        else if (/ACE|BLOCK!|KILL|TIP/.test(e.why)) led(e.why, lit, 1.9);
        else led(m.teams[e.w].name, lit, 1.5);
        if (e.end && !calm) {
          const k = this.kits[e.w],
            cs = [css(k.j), css(k.t), '#FFD83A', '#FFFFFF'];
          for (let i = 0; i < 130; i++)
            this.bits.push({
              x: Math.random() * this.w,
              y: -4 - Math.random() * 120,
              v: 42 + Math.random() * 44,
              p: Math.random() * 6,
              c: cs[i & 3]
            });
        }
        const mon = this.lastP && this.lastP.perf && this.lastP.P > 0.95 && e.why === 'KILL!' && L.p && L.p.t === 0 && c - this.rlast > 150;
        this.landAt = this.rt || 0;
        if (this.opt.replay !== 'Off' && (e.end || mon) && this.rec.length > 30) this.rq = e.end ? 1.05 : 0.6;
        this.lastP = null;
        break;
      }
      case 'newset':
        this.bits = [];
        break;
    }
  };
  V.stretch = function () {
    const f = this.m.fl;
    this.sq = 0.12;
    this.sqk = 'hit';
    if (f && this.m.n) {
      const a = this.P(f.x0, f.y0, f.z0),
        b = this.P(f.x1, f.y1, f.z1);
      this.sqa = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
  };
  // ---- the hooks js/art.js calls while it draws a frame
  V.under = function (g, dt) {
    this.sq = Math.max(0, this.sq - dt);
    if (this.nw && (this.nw.t += dt) > 2) this.nw = null;
    const m = this.m,
      b = m.b;
    if (this.olaX && (this.olaX.x += dt * 190) > this.w + PAD) this.olaX = null;
    if (b.live && m.phase === 'rally') {
      if (this.bx !== null && (this.bx - 9) * (b.x - 9) < 0 && b.z < m.net + 0.3 && b.z > m.net - 0.3)
        this.shake(b.y, m.net, 2.2, b.x > 9 ? 1 : -1);
      this.bx = b.x;
    } else this.bx = null;
    this.hall(g, dt);
    this.around(g);
    this.lights(g);
    this.landed(g);
  };
  // the new drawings are made one per frame ahead of time, so a phone never has to make ten of them at once
  V.warm = function () {
    if (this.wk !== this.cam) {
      this.wk = this.cam;
      this.wq = [];
      const sd = this.cam === 'Side',
        m = this.m;
      for (const pose of [
        'bump',
        'set',
        'spike',
        'load',
        'block',
        'follow',
        'crouch',
        'hug',
        'punch0',
        'punch1',
        'ohno',
        'pat',
        'sad',
        'clap0',
        'clap1',
        'win',
        'drib0',
        'drib1',
        'dive',
        'toss',
        'slide',
        'tired',
        'run0',
        'run1',
        'run2',
        'run3'
      ])
        for (const t of [0, 1])
          for (const d of m.teams[t].six)
            this.wq.push([
              sd ? 's' : 'v',
              t + '.' + d.num + '.',
              d === m.teams[t].six[6] ? this.lib[t] : this.kits[t],
              d.look,
              d.num,
              pose,
              sd ? undefined : t === 1
            ]);
      this.wq.reverse();
    }
    const a = this.wq.pop();
    if (a) spr(...a);
  };
  V.top = function (g, dt) {
    if (dt > 0) this.warm();
    this.verdictTag(g);
    if (!this.rep && dt > 0) this.keep(dt);
  };
  V.wave = function (x) {
    const o = this.olaX;
    if (!o) return 0;
    const d = Math.abs(x - o.x);
    return d < 24 ? 2 : d < 42 ? 1 : 0;
  };
  // ---- replay: the last seconds, slower and closer
  V.keep = function (dt) {
    const m = this.m;
    this.rt = (this.rt || 0) + dt;
    if (m.phase === 'serve' && !m.sv) return;
    const b = m.b,
      f = m.fl;
    this.rec.push({
      t: this.rt,
      b: { x: b.x, y: b.y, z: b.z, live: b.live, spin: b.spin },
      fast: !!(f && f.fast) && m.phase === 'rally',
      p: m.p.map((p) => ({
        x: p.x,
        y: p.y,
        z: p.lz || 0,
        pose: p.lp || 'ready',
        face: p.face,
        diry: p.diry,
        dirx: p.dirx,
        d: p.d,
        t: p.t,
        i: p.i,
        stam: 100,
        sp: 0
      }))
    });
    if (this.rec.length > 420) this.rec.splice(0, 120);
  };
  V.startRep = function () {
    const end = this.landAt + 0.35,
      from = this.landAt - 1.7,
      fr = this.rec.filter((q) => q.t >= from && q.t <= end);
    this.rq = 0;
    if (fr.length < 20) return false;
    this.rlast = this.clk;
    const b = fr[0].b,
      p = this.P(b.x, b.y, b.z);
    this.dim = 0;
    this.rep = { fr, t: fr[0].t, end: fr[fr.length - 1].t, i: 0, hit: this.hitAt, cx: p[0], cy: p[1], a: 0, spot: this.spot };
    this.spot = null;
    this.nw = null;
    this.fx = [];
    return true;
  };
  V.playRep = function (dt) {
    // false when it is over
    const r = this.rep,
      m = this.m;
    if (!r) return false;
    r.a += dt;
    r.t += dt * (Math.abs(r.t - r.hit) < 0.22 ? 0.22 : 0.55);
    while (r.i < r.fr.length - 1 && r.fr[r.i + 1].t <= r.t) r.i++;
    const q = r.fr[r.i],
      z = 1.45,
      w = this.w;
    if (r.t >= r.end) {
      this.stopRep();
      return false;
    }
    if (!r.done && r.t >= r.hit && r.hit > r.fr[0].t) {
      r.done = 1;
      this.burst(q.b.x, q.b.y, q.b.z, 12, 12);
      FL.sound.play('tackle');
    }
    if (!r.dn && r.t >= this.landAt) {
      r.dn = 1;
      if (r.spot) this.spot = { ...r.spot, at: this.clk };
      this.dust(q.b.x, q.b.y);
    }
    const [bx, by] = this.P(q.b.x, q.b.y, q.b.z),
      k = 1 - Math.exp(-dt * 5);
    r.cx += (bx - r.cx) * k;
    r.cy += (by - r.cy) * k;
    const real = this.m;
    this.zm = { z, x: cl(r.cx - w / z / 2, -PAD + 4, w + PAD - w / z - 4), y: cl(r.cy - (H / z) * 0.45, 0, H - H / z) };
    this.m = Object.assign(Object.create(real), {
      p: q.p,
      b: q.b,
      phase: 'replay',
      n: null,
      fl: q.fast ? { fast: true } : null,
      ctl: -1,
      server: null,
      hum: null,
      sv: null
    });
    try {
      this.draw(dt);
    } finally {
      this.m = real;
      this.zm = null;
    }
    void m;
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#14121C';
    g.fillRect(0, H - 12, w, 12);
    g.fillRect(8, H - 32, 78, 16);
    g.fillStyle = ((r.a * 2.4) | 0) % 2 ? '#E5312B' : '#7A1712';
    g.fillRect(13, H - 27, 6, 6);
    text(g, 'REPLAY', 25, H - 29, 2, '#FFFFFF');
    return true;
  };
  V.stopRep = function () {
    this.rep = null;
    this.zm = null;
    this.fx = [];
    this.spot = null;
  };
  // ---- the teams walk in
  V.open = function () {
    this.intro = { t: 0 };
    const n = this.m.teams.map((t) => plain(t.name));
    this.led = { s: `${n[0]} V ${n[1]}`, c: '#FFFFFF', at: -9, to: 1e9 };
    FL.sound.fan('roar', 0.7, 0.5);
    this.goal[this.m.homeT || 0].push({ v: 0.8, at: 0.2, to: 3.4 });
  };
  V.drawOpen = function (dt) {
    this.warm();
    this.warm();
    const s = this.intro,
      g = this.g,
      w = this.w,
      m = this.m,
      mid = w / 2,
      fl = 112;
    if (!this.bg) this.ground();
    s.t += dt;
    this.clk += dt;
    const t = s.t;
    this.stands(dt);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#0B0E1E';
    g.fillRect(0, 0, w, H);
    for (let y = 0; y < 2; y++) this.seats(g, y * 40 - 12);
    g.fillStyle = 'rgba(8,10,32,.55)';
    g.fillRect(0, 0, w, fl);
    g.fillStyle = '#0B0E1E';
    g.fillRect(0, fl - 9, w, 9);
    {
      const L = this.led,
        W = tw(L.s) + 18,
        o = calm ? 0 : Math.floor(t * 34) % W;
      for (let x = -o; x < w; x += W) text(g, L.s, x, fl - 7, 1, '#FFD83A');
    }
    g.fillStyle = css([24, 88, 176]);
    g.fillRect(0, fl, w, H - fl);
    poly(g, '#EE8A35', [
      [mid - 160, fl + 10],
      [mid + 160, fl + 10],
      [mid + 250, H],
      [mid - 250, H]
    ]);
    bline(g, [mid - 160, fl + 10], [mid + 160, fl + 10], '#fff', 2);
    bline(g, [mid - 160, fl + 10], [mid - 250, H], '#fff', 2);
    bline(g, [mid + 160, fl + 10], [mid + 250, H], '#fff', 2);
    g.fillStyle = 'rgba(8,10,40,.28)';
    g.fillRect(0, fl, w, H - fl);
    for (const d of [-1, 1]) {
      const x = mid + d * 130 + (calm ? 0 : Math.sin(t * 1.7 + d) * 26);
      poly(g, 'rgba(255,244,190,.14)', [
        [x - 4, 0],
        [x + 4, 0],
        [mid + d * 96 + 62, 186],
        [mid + d * 96 - 62, 186]
      ]);
    }
    const gap = Math.min(27, (mid - 34) / 6),
      z = 1.35;
    for (const T of [0, 1]) {
      const six = m.teams[T].six,
        d = T ? 1 : -1,
        o = [5, 4, 3, 6, 1, 2, 0].filter((i) => i !== 5),
        K = this.kits[T];
      const e = cl((t - 0.15 - T * 0.55) / 1.35, 0, 1),
        far = (1 - e) * (mid + 40);
      [...o].forEach((i, j) => {
        const p = six[i],
          q = o.length - 1 - j,
          x = mid + d * (26 + q * gap + far),
          y = 160 + (q % 2) * 7,
          lib = i === 6,
          go = e < 1,
          wave = !go && t > 2.1 + T * 0.25 && q % 3 === ((t * 1.6) | 0) % 3,
          pose = go ? 'run' + (((t * 11 + i) | 0) % 4) : wave ? 'win' : 'idle';
        oval(g, x, y, 12, 3.6, 'rgba(60,20,0,.4)');
        const im = go
          ? spr('s', T + '.' + p.num + '.', lib ? this.lib[T] : K, p.look, p.num, pose)
          : spr('v', T + '.' + p.num + '.', lib ? this.lib[T] : K, p.look, p.num, pose, true);
        g.save();
        g.translate(Math.round(x), Math.round(y));
        if (go && T) g.scale(-1, 1);
        g.drawImage(im, -30 * z, -63 * z, 60 * z, 68 * z);
        g.restore();
      });
      const u = cl((t - 0.2 - T * 0.55) / 0.5, 0, 1),
        fx = mid + d * Math.min(110, mid * 0.55),
        id = m.teams[T].id,
        nm = plain(m.teams[T].name),
        zz = tw(nm, 2) > mid - 36 ? 1 : 2;
      if (u > 0) {
        const fy = 12 - (1 - u) * 60;
        flagAt(g, id, fx - 28, fy, 56, 38, t + T, calm ? 0 : 1.4);
        text(g, nm, fx - tw(nm, zz) / 2, fy + 48, zz, '#FFFFFF', '#14121C');
      }
    }
    text(g, 'V', mid - 6, 24, 4, '#FFD83A', '#14121C');
    return t < 4;
  };
})();
