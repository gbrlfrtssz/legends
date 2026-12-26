// Pixel art, all drawn in code: players, ball, crowd, grounds.
window.FL = window.FL || {};
(() => {
  const OUT = [20, 18, 28],
    WHITE = [250, 248, 240],
    SHERRIN = [206, 44, 34];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    css = (c) => `rgb(${c.map(Math.round).join()})`;
  const dk = (c, f = 0.72) => c.map((v) => v * f),
    lt = (c, f = 0.25) => c.map((v) => v + (255 - v) * f);
  const SKIN = ['#F0B283', '#C98A5B', '#8F5A3A', '#6B4029', '#E0A676'].map(hex),
    HAIR = ['#3A2417', '#15131A', '#C98A2E', '#7A4322', '#B4481E'].map(hex);
  class Px {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.d = new Array(w * h).fill(null);
    }
    set(x, y, c) {
      x |= 0;
      y |= 0;
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    }
    rect(x0, y0, x1, y1, c) {
      for (let y = Math.round(y0); y <= y1; y++) for (let x = Math.round(x0); x <= x1; x++) this.set(x, y, c);
    }
    disc(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= cy + ry + 1; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++)
          if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) this.set(x, y, c);
    }
    line(a, b, c, w) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        this.disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (w - 1) / 2, (w - 1) / 2, c);
      }
    }
    outline() {
      const o = this.d.slice();
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++)
          if (!this.d[y * this.w + x])
            for (const [i, j] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ]) {
              const X = x + i,
                Y = y + j;
              if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && this.d[Y * this.w + X]) {
                o[y * this.w + x] = OUT;
                break;
              }
            }
      this.d = o;
      return this;
    }
    stain(cx, cy, r, c) {
      for (let y = Math.floor(cy - r); y <= cy + r + 1; y++)
        for (let x = Math.floor(cx - r); x <= cx + r + 1; x++)
          if (x >= 0 && y >= 0 && x < this.w && y < this.h && (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.4) {
            const i = y * this.w + x;
            if (this.d[i] && this.d[i] !== OUT) this.d[i] = c;
          }
    }
    blit(ctx, X, Y) {
      const im = ctx.createImageData(this.w, this.h);
      this.d.forEach((c, i) => {
        if (c) {
          im.data[i * 4] = c[0];
          im.data[i * 4 + 1] = c[1];
          im.data[i * 4 + 2] = c[2];
          im.data[i * 4 + 3] = 255;
        }
      });
      ctx.putImageData(im, X, Y);
    }
  }
  // joints: h head, n neck, p pelvis, fa/ba front/back arm [elbow, hand], fl/bl legs [knee, foot]
  const P = {
    run0: {
      h: [27, 9],
      n: [24, 15],
      p: [21, 26],
      fa: [
        [29, 20],
        [33, 17]
      ],
      ba: [
        [18, 19],
        [14, 23]
      ],
      fl: [
        [28, 28],
        [27, 36]
      ],
      bl: [
        [17, 32],
        [9, 33]
      ],
      ball: [31, 18]
    },
    run1: {
      h: [27, 8],
      n: [24, 14],
      p: [21, 25],
      fa: [
        [27, 20],
        [32, 19]
      ],
      ba: [
        [19, 19],
        [16, 16]
      ],
      fl: [
        [23, 32],
        [18, 39]
      ],
      bl: [
        [26, 29],
        [31, 34]
      ],
      ball: [30, 19]
    },
    run2: {
      h: [27, 9],
      n: [24, 15],
      p: [21, 26],
      fa: [
        [22, 21],
        [28, 21]
      ],
      ba: [
        [27, 20],
        [31, 16]
      ],
      fl: [
        [16, 32],
        [8, 33]
      ],
      bl: [
        [28, 28],
        [28, 36]
      ],
      ball: [28, 20]
    },
    run3: {
      h: [27, 8],
      n: [24, 14],
      p: [21, 25],
      fa: [
        [25, 20],
        [30, 20]
      ],
      ba: [
        [22, 20],
        [24, 15]
      ],
      fl: [
        [26, 29],
        [32, 34]
      ],
      bl: [
        [22, 32],
        [17, 39]
      ],
      ball: [29, 19]
    },
    idle: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [26, 20],
        [29, 23]
      ],
      ba: [
        [19, 20],
        [22, 24]
      ],
      fl: [
        [25, 32],
        [25, 39]
      ],
      bl: [
        [18, 32],
        [17, 39]
      ],
      ball: [28, 22]
    },
    def: {
      h: [26, 11],
      n: [23, 17],
      p: [20, 27],
      fa: [
        [29, 20],
        [35, 19]
      ],
      ba: [
        [28, 23],
        [34, 24]
      ],
      fl: [
        [27, 31],
        [26, 39]
      ],
      bl: [
        [17, 33],
        [12, 39]
      ]
    },
    fend: {
      h: [25, 9],
      n: [23, 15],
      p: [20, 26],
      fa: [
        [31, 16],
        [40, 14]
      ],
      ba: [
        [19, 21],
        [25, 24]
      ],
      fl: [
        [28, 29],
        [29, 38]
      ],
      bl: [
        [15, 31],
        [7, 35]
      ],
      ball: [23, 24]
    },
    pass: {
      h: [22, 9],
      n: [22, 15],
      p: [22, 26],
      fa: [
        [29, 20],
        [36, 18]
      ],
      ba: [
        [27, 23],
        [35, 22]
      ],
      fl: [
        [28, 32],
        [31, 39]
      ],
      bl: [
        [18, 33],
        [14, 39]
      ]
    },
    kick: {
      h: [19, 9],
      n: [20, 15],
      p: [21, 26],
      fa: [
        [13, 17],
        [8, 13]
      ],
      ba: [
        [27, 16],
        [32, 12]
      ],
      fl: [
        [30, 24],
        [39, 20]
      ],
      bl: [
        [19, 33],
        [17, 39]
      ]
    },
    step: {
      h: [19, 10],
      n: [20, 16],
      p: [23, 26],
      fa: [
        [26, 20],
        [23, 24]
      ],
      ba: [
        [14, 20],
        [10, 16]
      ],
      fl: [
        [31, 30],
        [37, 39]
      ],
      bl: [
        [19, 33],
        [23, 39]
      ],
      ball: [23, 22]
    },
    hit: {
      h: [33, 22],
      n: [28, 25],
      p: [18, 31],
      fa: [
        [35, 27],
        [41, 24]
      ],
      ba: [
        [34, 30],
        [41, 29]
      ],
      fl: [
        [12, 35],
        [4, 37]
      ],
      bl: [
        [12, 32],
        [3, 32]
      ]
    },
    fly: {
      h: [9, 22],
      n: [14, 23],
      p: [24, 20],
      fa: [
        [16, 16],
        [12, 10]
      ],
      ba: [
        [18, 29],
        [13, 34]
      ],
      fl: [
        [32, 16],
        [39, 11]
      ],
      bl: [
        [33, 23],
        [41, 23]
      ]
    },
    down: {
      h: [9, 35],
      n: [14, 35],
      p: [25, 35],
      fa: [
        [15, 31],
        [21, 31]
      ],
      ba: [
        [17, 38],
        [22, 38]
      ],
      fl: [
        [32, 32],
        [39, 37]
      ],
      bl: [
        [33, 37],
        [41, 38]
      ],
      ball: [21, 32]
    },
    dive: {
      h: [33, 32],
      n: [28, 33],
      p: [17, 32],
      fa: [
        [36, 37],
        [43, 38]
      ],
      ba: [
        [34, 37],
        [41, 38]
      ],
      fl: [
        [10, 29],
        [3, 25]
      ],
      bl: [
        [9, 34],
        [1, 34]
      ],
      ball: [45, 38]
    },
    win: {
      h: [23, 10],
      n: [23, 16],
      p: [23, 27],
      fa: [
        [31, 13],
        [33, 4]
      ],
      ba: [
        [15, 13],
        [13, 4]
      ],
      fl: [
        [28, 33],
        [28, 39]
      ],
      bl: [
        [18, 33],
        [17, 39]
      ]
    },
    signal: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [27, 10],
        [28, 2]
      ],
      ba: [
        [18, 21],
        [16, 27]
      ],
      fl: [
        [25, 32],
        [25, 39]
      ],
      bl: [
        [18, 32],
        [17, 39]
      ]
    },
    kick0: {
      h: [25, 10],
      n: [23, 16],
      p: [21, 26],
      fa: [
        [29, 13],
        [36, 11]
      ],
      ba: [
        [15, 18],
        [10, 15]
      ],
      fl: [
        [17, 32],
        [8, 30]
      ],
      bl: [
        [25, 32],
        [25, 39]
      ]
    },
    kick2: {
      h: [21, 9],
      n: [21, 15],
      p: [22, 25],
      fa: [
        [15, 20],
        [11, 25]
      ],
      ba: [
        [29, 18],
        [34, 16]
      ],
      fl: [
        [31, 28],
        [39, 31]
      ],
      bl: [
        [20, 32],
        [17, 38]
      ]
    },
    pass2: {
      h: [24, 9],
      n: [23, 15],
      p: [22, 26],
      fa: [
        [29, 17],
        [35, 13]
      ],
      ba: [
        [28, 20],
        [34, 17]
      ],
      fl: [
        [27, 32],
        [29, 39]
      ],
      bl: [
        [18, 33],
        [15, 39]
      ]
    },
    catch: {
      h: [23, 10],
      n: [22, 16],
      p: [21, 27],
      fa: [
        [28, 21],
        [31, 17]
      ],
      ba: [
        [25, 23],
        [30, 22]
      ],
      fl: [
        [27, 32],
        [28, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ],
      ball: [30, 19]
    },
    reach: {
      h: [22, 11],
      n: [22, 17],
      p: [21, 27],
      fa: [
        [28, 13],
        [30, 5]
      ],
      ba: [
        [23, 12],
        [26, 4]
      ],
      fl: [
        [27, 32],
        [28, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ]
    },
    fall: {
      h: [31, 16],
      n: [27, 21],
      p: [19, 28],
      fa: [
        [32, 26],
        [37, 30]
      ],
      ba: [
        [24, 28],
        [28, 32]
      ],
      fl: [
        [24, 34],
        [18, 39]
      ],
      bl: [
        [14, 34],
        [6, 36]
      ],
      ball: [30, 27]
    },
    wrap: {
      h: [30, 17],
      n: [27, 21],
      p: [18, 28],
      fa: [
        [34, 23],
        [40, 21]
      ],
      ba: [
        [33, 27],
        [39, 27]
      ],
      fl: [
        [22, 34],
        [17, 39]
      ],
      bl: [
        [12, 34],
        [5, 38]
      ]
    },
    lie: {
      h: [35, 31],
      n: [30, 32],
      p: [19, 34],
      fa: [
        [36, 34],
        [41, 32]
      ],
      ba: [
        [35, 37],
        [41, 37]
      ],
      fl: [
        [12, 36],
        [5, 38]
      ],
      bl: [
        [12, 33],
        [4, 34]
      ]
    },
    rise: {
      h: [29, 21],
      n: [26, 25],
      p: [18, 30],
      fa: [
        [28, 31],
        [29, 38]
      ],
      ba: [
        [24, 32],
        [24, 38]
      ],
      fl: [
        [26, 32],
        [23, 39]
      ],
      bl: [
        [13, 36],
        [7, 39]
      ]
    },
    scoop: {
      h: [31, 22],
      n: [27, 24],
      p: [18, 25],
      fa: [
        [31, 30],
        [34, 37]
      ],
      ba: [
        [28, 31],
        [31, 38]
      ],
      fl: [
        [25, 31],
        [25, 39]
      ],
      bl: [
        [15, 32],
        [11, 39]
      ]
    },
    cheer: {
      h: [23, 7],
      n: [23, 13],
      p: [22, 24],
      fa: [
        [30, 9],
        [33, 1]
      ],
      ba: [
        [16, 14],
        [18, 21]
      ],
      fl: [
        [28, 28],
        [24, 34]
      ],
      bl: [
        [18, 29],
        [14, 35]
      ],
      ball: [35, 3]
    },
    sad: {
      h: [25, 13],
      n: [22, 17],
      p: [21, 27],
      fa: [
        [27, 22],
        [23, 26]
      ],
      ba: [
        [16, 22],
        [19, 26]
      ],
      fl: [
        [25, 33],
        [25, 39]
      ],
      bl: [
        [18, 33],
        [17, 39]
      ]
    },
    plane0: {
      h: [28, 11],
      n: [25, 16],
      p: [21, 26],
      fa: [
        [31, 15],
        [38, 12]
      ],
      ba: [
        [18, 18],
        [10, 20]
      ],
      fl: [
        [28, 28],
        [27, 36]
      ],
      bl: [
        [17, 32],
        [9, 33]
      ]
    },
    plane1: {
      h: [28, 10],
      n: [25, 15],
      p: [21, 25],
      fa: [
        [31, 17],
        [38, 17]
      ],
      ba: [
        [18, 14],
        [10, 12]
      ],
      fl: [
        [16, 32],
        [8, 33]
      ],
      bl: [
        [28, 28],
        [28, 36]
      ]
    },
    knees: {
      h: [18, 16],
      n: [19, 21],
      p: [21, 31],
      fa: [
        [28, 17],
        [34, 10]
      ],
      ba: [
        [12, 18],
        [6, 12]
      ],
      fl: [
        [29, 37],
        [20, 39]
      ],
      bl: [
        [27, 37],
        [17, 39]
      ]
    },
    flex: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [31, 15],
        [29, 8]
      ],
      ba: [
        [13, 15],
        [15, 8]
      ],
      fl: [
        [27, 32],
        [28, 39]
      ],
      bl: [
        [17, 32],
        [14, 39]
      ]
    },
    pump: {
      h: [25, 10],
      n: [23, 16],
      p: [21, 26],
      fa: [
        [31, 17],
        [32, 9]
      ],
      ba: [
        [16, 21],
        [19, 25]
      ],
      fl: [
        [27, 32],
        [28, 39]
      ],
      bl: [
        [17, 33],
        [13, 39]
      ]
    },
    pump1: {
      h: [25, 12],
      n: [23, 18],
      p: [21, 27],
      fa: [
        [29, 23],
        [33, 20]
      ],
      ba: [
        [16, 23],
        [19, 27]
      ],
      fl: [
        [28, 33],
        [28, 39]
      ],
      bl: [
        [17, 34],
        [13, 39]
      ]
    },
    hug: {
      h: [27, 9],
      n: [24, 15],
      p: [21, 26],
      fa: [
        [31, 17],
        [37, 15]
      ],
      ba: [
        [30, 21],
        [36, 22]
      ],
      fl: [
        [26, 32],
        [27, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ]
    },
    tired: {
      h: [30, 17],
      n: [27, 20],
      p: [19, 26],
      fa: [
        [29, 26],
        [26, 31]
      ],
      ba: [
        [25, 26],
        [22, 31]
      ],
      fl: [
        [25, 32],
        [25, 39]
      ],
      bl: [
        [17, 32],
        [16, 39]
      ]
    },
    limp0: {
      h: [25, 11],
      n: [23, 17],
      p: [21, 27],
      fa: [
        [26, 23],
        [26, 29]
      ],
      ba: [
        [17, 21],
        [14, 25]
      ],
      fl: [
        [27, 32],
        [30, 38]
      ],
      bl: [
        [18, 33],
        [15, 39]
      ]
    },
    limp1: {
      h: [24, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [26, 22],
        [25, 28]
      ],
      ba: [
        [17, 20],
        [16, 25]
      ],
      fl: [
        [24, 32],
        [21, 39]
      ],
      bl: [
        [21, 32],
        [22, 39]
      ]
    },
    shove0: {
      h: [28, 11],
      n: [25, 17],
      p: [20, 27],
      fa: [
        [31, 18],
        [38, 16]
      ],
      ba: [
        [31, 21],
        [38, 20]
      ],
      fl: [
        [27, 32],
        [28, 39]
      ],
      bl: [
        [14, 33],
        [8, 39]
      ]
    },
    shove1: {
      h: [18, 11],
      n: [19, 17],
      p: [21, 27],
      fa: [
        [27, 16],
        [30, 21]
      ],
      ba: [
        [13, 21],
        [9, 16]
      ],
      fl: [
        [27, 33],
        [29, 39]
      ],
      bl: [
        [17, 33],
        [13, 39]
      ]
    },
    sit: {
      h: [22, 18],
      n: [21, 24],
      p: [20, 33],
      fa: [
        [25, 29],
        [29, 31]
      ],
      ba: [
        [21, 30],
        [26, 32]
      ],
      fl: [
        [29, 33],
        [30, 39]
      ],
      bl: [
        [27, 33],
        [27, 39]
      ]
    },
    ptb: {
      h: [30, 20],
      n: [26, 23],
      p: [17, 27],
      fa: [
        [28, 29],
        [27, 36]
      ],
      ba: [
        [25, 29],
        [23, 36]
      ],
      fl: [
        [24, 33],
        [21, 39]
      ],
      bl: [
        [14, 33],
        [11, 39]
      ]
    }
  };
  // in-between drawings: a stride of eight, a relaxed jog, breathing and a low shuffle
  const mix = (a, b, t) =>
    Object.fromEntries(
      Object.keys(a)
        .filter((k) => b[k])
        .map((k) => [
          k,
          Array.isArray(a[k][0]) ? a[k].map((q, i) => q.map((v, j) => v + (b[k][i][j] - v) * t)) : a[k].map((v, j) => v + (b[k][j] - v) * t)
        ])
    );
  {
    const R = [0, 1, 2, 3].map((i) => P['run' + i]);
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? mix(R[i >> 1], R[((i >> 1) + 1) % 4], 0.5) : R[i >> 1];
      P['run' + i] = r;
      P['jog' + i] = mix(r, P.idle, 0.42);
    }
    const dip = (q, d) => ({
      ...q,
      h: [q.h[0], q.h[1] + d],
      n: [q.n[0], q.n[1] + d],
      fa: q.fa.map((v) => [v[0], v[1] + d]),
      ba: q.ba.map((v) => [v[0], v[1] + d]),
      ...(q.ball ? { ball: [q.ball[0], q.ball[1] + d] } : {})
    });
    P.idle1 = dip(P.idle, 1);
    P.def1 = {
      ...dip(P.def, 1),
      fl: [
        [28, 32],
        [29, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ]
    };
  }
  // real height: the body grows or shrinks from the boots, true to scale against a 186 cm man. HEAD is the spare room above for the tallest
  const HEAD = 12,
    SH = 48 + HEAD,
    SCALE = 1;
  const tall = (look, cx, dx) => {
    const k = 1 + (((look.cm || 186) - 186) / 186) * SCALE;
    return (a) => [Math.round(cx + (a[0] - cx) * (1 + (k - 1) * 0.5)) + dx, Math.round(39 - (39 - a[1]) * k) + 3 + HEAD];
  };
  FL.SHEET = { H: SH, FOOT: 45 + HEAD, ORG: (45 + HEAD) / SH };
  const drawPlayer = (kit, look, pose, ball) => {
    const im = new Px(52, SH),
      q = P[pose],
      b = look.bulk,
      o = tall(look, 22, 2),
      sk = SKIN[look.skin],
      hr = HAIR[look.hair],
      { n, p } = q,
      wd = Math.min(b, 1);
    const arm = (k, s) => {
      const [e, h] = q[k],
        sh = [n[0] + (k === 'fa' ? 1 : -1), n[1] + 2];
      im.line(o(e), o(h), s ? dk(sk, 0.8) : sk, 3);
      im.line(o(sh), o(e), s ? dk(sk, 0.8) : sk, 3.4 + wd * 0.6);
      im.disc(...o(sh), 1.6 + wd * 0.4, 1.6, s ? dk(kit.j, 0.75) : kit.p === 'yoke' ? kit.t : kit.j);
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        f1 = (c) => (s ? dk(c, 0.75) : c),
        mid = [(p[0] + kn[0]) / 2, (p[1] + kn[1]) / 2];
      im.line(o(kn), o(f), f1(kit.k), 3 + wd);
      im.line(o(p), o(kn), f1(sk), 4 + wd);
      im.line(o(p), o(mid), f1(kit.s), 5 + wd);
      const [x, y] = o(f);
      im.rect(x - 1, y, x + 3, y + 2, s ? [190, 190, 190] : [245, 245, 245]);
    };
    const bl = () => {
      const [x, y] = o(q.ball);
      im.disc(x, y, 4, 2.6, SHERRIN);
      im.rect(x - 2, y - 1, x + 1, y - 1, lt(SHERRIN, 0.45));
      im.rect(x - 1, y + 1, x + 1, y + 1, WHITE);
    };
    arm('ba', 1);
    leg('bl', 1);
    leg('fl', 0);
    const [N, Q] = [o(n), o(p)],
      at = (t, w = 0) => {
        const dx = Q[0] - N[0],
          dy = Q[1] - N[1],
          l = Math.hypot(dx, dy) || 1;
        return [N[0] + dx * t - (dy / l) * w, N[1] + 1 + (dy - 1) * t + (dx / l) * w];
      },
      P0 = kit.p;
    for (let i = 0; i < 12; i++) {
      const [x, y] = at(i / 11);
      im.disc(
        x,
        y,
        5 - (1.4 * i) / 11 + b,
        2,
        P0 === 'hoops'
          ? i % 6 > 2
            ? kit.t
            : kit.j
          : P0 === 'yoke' && i < 4
            ? kit.t
            : P0 === 'yoke' && i === 4
              ? kit.u
              : P0 === 'band' && i > 4 && i < 8
                ? kit.t
                : P0 === 'band' && (i === 4 || i === 8)
                  ? kit.u
                  : kit.j
      );
    }
    const R0 = 3.4 + b;
    if (P0 === 'stripe') for (const w of [-R0 + 0.4, 0, R0 - 0.4]) im.line(at(0.05, w), at(1, w * 0.8), kit.t, 1.3);
    if (P0 === 'panel') {
      im.line(at(0.05, 0.4), at(1, 0.4), kit.t, 2.4);
      im.line(at(0.05, -R0), at(1, -R0 * 0.8), kit.u, 2.2);
    }
    if (P0 === 'sash') im.line(at(0.02, -R0 + 0.5), at(0.95, R0 - 0.5), kit.t, 2.4);
    if (P0 === 'v' || P0 === 'chev') {
      const m = at(P0 === 'v' ? 0.62 : 0.5),
        e = P0 === 'v' ? 0.05 : 0.22;
      im.line(at(e, R0 + 0.8), m, kit.t, 1.7);
      im.line(m, at(e, -R0 - 0.8), kit.t, 1.7);
      if (kit.u !== kit.t) {
        im.line(at(e + 0.24, R0 + 0.6), at(0.82), kit.u, 1);
        im.line(at(0.82), at(e + 0.24, -R0 - 0.6), kit.u, 1);
      }
    }
    if (P0 === 'plain') im.disc(...at(0.4, -1), 0.8, 0.8, kit.t);
    const [hx, hy] = o(q.h),
      st = look.style;
    if (st === 'mullet') im.rect(hx - 6, hy - 2, hx - 3, hy + 6, dk(hr, 0.8));
    if (st === 'bun') im.disc(hx - 5, hy - 4, 2, 2, hr);
    im.rect(hx - 4, hy - 3, hx + 4, hy + 3, sk);
    im.rect(hx - 3, hy - 4, hx + 3, hy + 4, sk);
    im.rect(hx - 3, hy + 3, hx + 1, hy + 4, dk(sk, 0.85));
    if (st !== 'bald') {
      im.rect(hx - 4, hy - 5, hx + 3, hy - 3, hr);
      im.rect(hx - 5, hy - 4, hx - 3, hy + 1, hr);
      im.rect(hx - 3, hy - 5, hx + 2, hy - 5, lt(hr));
    }
    if (st === 'gear') {
      im.rect(hx - 4, hy - 6, hx + 3, hy - 2, kit.t);
      im.rect(hx - 5, hy - 5, hx - 2, hy + 3, kit.t);
    }
    if (st === 'curly') {
      im.disc(hx - 1, hy - 4, 5, 2.6, hr);
      im.disc(hx - 4, hy - 1, 2.2, 3, hr);
      for (const [i, j] of [
        [-3, -6],
        [0, -6],
        [2, -5],
        [-5, -3],
        [-5, 0]
      ])
        im.set(hx + i, hy + j, lt(hr, 0.16));
    }
    if (st === 'beard' || look.beard) {
      im.rect(hx - 1, hy + 3, hx + 4, hy + 4, hr);
      im.rect(hx - 1, hy + 1, hx, hy + 3, hr);
      im.rect(hx + 3, hy + 1, hx + 4, hy + 1, hr);
    }
    im.rect(hx + 1, hy - 1, hx + 2, hy, [255, 255, 255]);
    im.rect(hx + 2, hy - 1, hx + 2, hy, OUT);
    if (ball && q.ball) bl();
    arm('fa', 0);
    im.outline();
    // dirt: grass stains on a dry night, mud in the rain. It sits on the same part of the body in every pose
    const L = look.mud | 0;
    if (L) {
      const C = look.wet ? [96, 66, 40] : [96, 104, 46],
        C2 = dk(C, 0.75),
        on = (a, r, c) => im.stain(a[0], a[1], r, c),
        mid = (k, t) => {
          const [kn, f] = q[k];
          return t < 1
            ? o([p[0] + (kn[0] - p[0]) * t, p[1] + (kn[1] - p[1]) * t])
            : o([kn[0] + (f[0] - kn[0]) * (t - 1), kn[1] + (f[1] - kn[1]) * (t - 1)]);
        };
      on(mid('fl', 0.5), 1.3, C);
      on(mid('fl', 1), 1.2, C2);
      on(at(0.72, -2.4), 1.2, C);
      if (L > 1) {
        on(mid('bl', 0.6), 1.6, C);
        on(at(0.3, 2.2), 1.3, C2);
        on(at(0.5, -0.6), 1.5, C);
        on(mid('fl', 1.5), 1.3, C);
      }
      if (L > 2) {
        on(at(0.85, 1.5), 2.2, C);
        on(at(0.16, -2.6), 1.8, C);
        on(mid('fl', 0.25), 2, C2);
        on(mid('bl', 1.4), 1.6, C);
        on([hx - 1, hy + 2], 0.8, C);
        on(o(q.fa[0]), 1.4, C);
      }
    }
    return im;
  };
  const FR = [];
  for (const k of Object.keys(P)) {
    FR.push([k, false]);
    if (P[k].ball) FR.push([k + '_b', true]);
  }
  FL.kitRGB = (k) => ({ j: hex(k.j), t: hex(k.t), u: hex(k.u || k.t), s: hex(k.s), k: hex(k.k), p: k.p || 'v' });
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  FL.playerSheet = (kit, look) => {
    const [c, x] = canvas(52 * 10, SH * Math.ceil(FR.length / 10)),
      fr = {};
    FR.forEach(([n, b], i) => {
      const X = (i % 10) * 52,
        Y = Math.floor(i / 10) * SH;
      drawPlayer(kit, look, n.replace('_b', ''), b).blit(x, X, Y);
      fr[n] = [X, Y, 52, SH];
    });
    return [c, fr];
  };
  // the same sheet, a few drawings at a time, for changes during a match
  FL.sheetJob = (kit, look) => {
    const [c, x] = canvas(52 * 10, SH * Math.ceil(FR.length / 10)),
      fr = {};
    let i = 0;
    return {
      c,
      fr,
      step: (k) => {
        for (; k > 0 && i < FR.length; k--, i++) {
          const [n, b] = FR[i],
            X = (i % 10) * 52,
            Y = Math.floor(i / 10) * SH;
          drawPlayer(kit, look, n.replace('_b', ''), b).blit(x, X, Y);
          fr[n] = [X, Y, 52, SH];
        }
        return i >= FR.length;
      }
    };
  };
  FL.poseTex = (kit, look, poses) => {
    const [c, x] = canvas(52 * poses.length, SH),
      fr = {};
    poses.forEach((n, i) => {
      drawPlayer(kit, look, n, false).blit(x, i * 52, 0);
      fr[n] = [i * 52, 0, 52, SH];
    });
    return [c, fr];
  };
  FL.px = { boards: (...a) => boards(...a), tall, Px, SKIN, HAIR, WHITE, SHERRIN, OUT, dk, lt, mix, canvas, css };
  FL.ballTex = () => {
    const [c, x] = canvas(15, 11),
      im = new Px(15, 11);
    im.disc(7, 5, 5, 3, SHERRIN);
    im.rect(4, 3, 9, 3, lt(SHERRIN, 0.45));
    im.rect(5, 5, 9, 5, WHITE);
    for (const i of [5, 7, 9]) im.set(i, 4, WHITE);
    im.outline().blit(x, 0, 0);
    return c;
  };
  // ---- grounds
  const CAM = {
    Close: { px: (x, y) => [(x + 15) * 9.4 + 116 - y * 5.2 * 0.28, 70 + y * 5.2], w: 1560, h: 560, top: 58, z: 5.6, view: 292, S: 1 },
    High: { px: (x, y) => [(x + 15) * 12.6 + 196 - y * 6.9 * 0.34, 74 + y * 6.9], w: 2226, h: 712, top: 56, z: 7, view: 390, S: 2 }
  };
  FL.CAM = CAM;
  const G1 = hex('#3FA34A'),
    G2 = hex('#4BB457'),
    LINE = '#E6F8E2';
  const crowd = (x, r, y0, y1, w, cols, sz, up) => {
    x.fillStyle = '#1C2440';
    x.fillRect(0, y0, w, y1 - y0);
    const k = sz / 6;
    for (let y = y0, j = 0; y < y1; y += sz, j++) {
      x.fillStyle = '#2B3560';
      x.fillRect(0, y + sz - 1, w, 1);
      for (let i = -3 * k + (j % 2) * 3 * k; i < w; i += sz) {
        const c = cols[Math.floor(r() * cols.length)],
          s = SKIN[Math.floor(r() * 4)],
          u = r() < up;
        const q = u ? -1 : 0;
        x.fillStyle = css(c);
        x.fillRect(i + k, y + 2 * k + q, 4 * k, 3 * k);
        x.fillStyle = css(s);
        x.fillRect(i + 2 * k, y + q, 2 * k, 2 * k);
        if (u) {
          x.fillRect(i, y - k, k, 2 * k);
          x.fillRect(i + 5 * k, y - k, k, 2 * k);
        }
      }
    }
  };
  const boards = (x, y, h, w) => {
    const cs = ['#FFFFFF', '#E5A910', '#D8352A', '#1E56B0'];
    for (let i = 0, X = -20; X < w; X += 58, i++) {
      x.fillStyle = cs[i % 4];
      x.fillRect(X, y, 58, h);
      const r = FL.rng(i + 1);
      x.fillStyle = i % 4 < 2 ? '#14121C' : '#fff';
      for (let a = X + 8; a < X + 46;) {
        const l = 3 + Math.floor(r() * 3);
        x.fillRect(a, y + 3, l, h - 6);
        a += l + 2;
      }
    }
    x.fillStyle = css(OUT);
    x.fillRect(0, y - 1, w, 1);
    x.fillRect(0, y + h, w, 1);
  };
  // the whole ground: a bowl of people with the oval cut out of it
  FL.ground = (name, kits, up, V = FL.venue('mcg')) => {
    const C = CAM[name],
      [c, x] = canvas(C.w, C.h),
      cols = FL.crowdCols(kits).concat([[217, 221, 234]]),
      r = FL.rng(3),
      near = name === 'Close',
      S = C.S,
      F = FL.FIELD,
      P2 = (X, Y) => C.px(X, Y),
      mx = F.LEN / 2;
    FL.standArt(x, r, C.w, C.top + 8, cols, 6 * S, up, V, V.bank || V.tiers === 1 ? 0.36 : 0.22, S * 0.8);
    FL.bank(
      x,
      r,
      C.top + 2,
      C.h + 12,
      C.w,
      cols.map((q) => dk(q, 0.82)),
      6 * S,
      up,
      { ...V, tiers: 1 },
      0.8
    );
    const ring = (k, n = 160) => {
      x.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2,
          [u, v] = P2(mx + Math.cos(a) * (F.RX + k), F.MID + Math.sin(a) * (F.MID + k));
        i ? x.lineTo(u, v) : x.moveTo(u, v);
      }
      x.closePath();
    };
    x.lineJoin = 'round';
    ring(6.4);
    x.fillStyle = css(OUT);
    x.fill();
    const cs = ['#FFFFFF', '#E5A910', '#D8352A', '#1E56B0'];
    for (let i = 0; i < 48; i++) {
      x.fillStyle = cs[i % 4];
      x.beginPath();
      const a0 = (i / 48) * Math.PI * 2,
        a1 = ((i + 0.94) / 48) * Math.PI * 2,
        L = [];
      for (const [k, A, B] of [
        [6, a0, a1],
        [4.9, a1, a0]
      ])
        for (let j = 0; j <= 4; j++) {
          const a = A + ((B - A) * j) / 4;
          L.push(P2(mx + Math.cos(a) * (F.RX + k), F.MID + Math.sin(a) * (F.MID + k)));
        }
      L.forEach(([u, v], j) => (j ? x.lineTo(u, v) : x.moveTo(u, v)));
      x.fill();
    }
    ring(4.7);
    x.fillStyle = V.grass[0];
    x.fill();
    x.save();
    ring(4.7);
    x.clip();
    const quad = (a, b, col, ya = -8, yb = 88) => {
        x.fillStyle = col;
        x.beginPath();
        [
          [a, ya],
          [b, ya],
          [b, yb],
          [a, yb]
        ].forEach(([X, Y], i) => {
          const [u, v] = P2(X, Y);
          i ? x.lineTo(u, v) : x.moveTo(u, v);
        });
        x.fill();
      },
      mw = V.mow === 5 ? 6.5 : 13;
    for (let i = -2; i < 170 / mw; i++) if (i % 2) quad(i * mw, i * mw + mw, V.grass[1]);
    if (V.mow === 'x') for (let i = 0; i < 12; i += 2) quad(-20, 150, 'rgba(255,255,255,.07)', i * 7, i * 7 + 7);
    for (let i = 0; i < 2600 * S; i++) {
      x.fillStyle = 'rgba(20,80,30,.28)';
      x.fillRect(Math.floor(r() * C.w), Math.floor(C.top + r() * (C.h - C.top)), S, 2 * S);
    }
    x.restore();
    const w = 1 * S,
      dot = (X, Y, q = w) => {
        const [a, b] = P2(X, Y);
        x.fillRect(Math.round(a - q / 2), Math.round(b - q / 2), q, q);
      },
      line = (X0, Y0, X1, Y1, q) => {
        const n = Math.ceil(Math.hypot(X1 - X0, Y1 - Y0) * 14);
        for (let i = 0; i <= n; i++) dot(X0 + ((X1 - X0) * i) / n, Y0 + ((Y1 - Y0) * i) / n, q);
      };
    x.fillStyle = LINE;
    for (let i = 0; i < 4200; i++) {
      const a = (i / 4200) * Math.PI * 2,
        X = mx + Math.cos(a) * F.RX;
      if (X >= 0 && X <= F.LEN) dot(X, F.MID + Math.sin(a) * F.MID, w * 1.6);
    }
    for (const s of [0, 1]) {
      const gx = s ? F.LEN : 0,
        d = s ? -1 : 1,
        h = F.half(gx);
      line(gx, F.MID - h, gx, F.MID + h, w * 1.6);
      line(gx, F.MID - F.POST, gx + d * 7.5, F.MID - F.POST);
      line(gx, F.MID + F.POST, gx + d * 7.5, F.MID + F.POST);
      line(gx + d * 7.5, F.MID - F.POST, gx + d * 7.5, F.MID + F.POST);
      for (let i = 0; i < 1800; i++) {
        const a = (i / 1800 - 0.5) * Math.PI,
          X = gx + d * Math.cos(a) * 42,
          Y = F.MID + Math.sin(a) * 42;
        if (Math.abs(Y - F.MID) < F.half(X)) dot(X, Y, w * 1.4);
      }
    }
    const sq = 19;
    line(mx - sq, F.MID - sq, mx + sq, F.MID - sq);
    line(mx - sq, F.MID + sq, mx + sq, F.MID + sq);
    line(mx - sq, F.MID - sq, mx - sq, F.MID + sq);
    line(mx + sq, F.MID - sq, mx + sq, F.MID + sq);
    for (const R of [1.9, 6]) for (let i = 0; i < 700; i++) dot(mx + Math.cos(i / 111.4) * R, F.MID + Math.sin(i / 111.4) * R);
    line(mx, F.MID - 6, mx, F.MID + 6);
    x.save();
    ring(4.7);
    x.clip();
    FL.lightOn(x, C.w, C.h, V);
    x.restore();
    return c;
  };
  // one post: tall for goal, short for behind, with padding in the home colour
  FL.postTex = (tall, pad = [216, 53, 42]) => {
    const h = tall ? 84 : 52,
      [c, x] = canvas(13, h),
      b = (q, X, Y, W, H) => {
        x.fillStyle = q;
        x.fillRect(X, Y, W, H);
      };
    b(css(OUT), 4, 0, 5, h);
    b('#fff', 5, 1, 3, h - 2);
    b('#C9CDD8', 7, 1, 1, h - 2);
    b(css(OUT), 1, h - 22, 11, 22);
    b(css(pad), 2, h - 21, 9, 20);
    b(css(lt(pad)), 2, h - 21, 2, 20);
    return c;
  };
  // behind the kicker, looking at goal: goal posts 28 either side of the middle, behind posts 84
  FL.kickView = (w, kits, V = FL.venue('mcg')) => {
    const [c, x] = canvas(w, 195),
      r = FL.rng(9),
      m = w / 2;
    FL.standArt(x, r, w, 84, FL.crowdCols(kits), 7, 0.25, V, V.bank || V.tiers === 1 ? 0.5 : 0.36);
    boards(x, 78, 10, w);
    for (let i = 0; i < 9; i++) {
      const a = 89 + (i / 9) ** 1.7 * 106,
        b = 89 + ((i + 1) / 9) ** 1.7 * 106;
      x.fillStyle = V.grass[i % 2];
      x.fillRect(0, Math.floor(a), w, Math.ceil(b - a) + 1);
    }
    x.fillStyle = LINE;
    for (let X = 0; X < w; X++) {
      const u = (X - m) / (w * 0.62);
      x.fillRect(X, Math.round(100 - u * u * 10), 1, 2);
      const q = (X - m) / (w * 0.47);
      if (Math.abs(q) < 1) x.fillRect(X, Math.round(100 + Math.sqrt(1 - q * q) * 62), 1, 2);
    }
    for (const s of [-1, 1]) for (let y = 100; y < 116; y++) x.fillRect(Math.round(m + s * (28 + (y - 100) * 0.5)), y, 2, 1);
    x.fillRect(m - 36, 115, 73, 2);
    return c;
  };
  FL.kickPost = (h, kits) => {
    const [c, x] = canvas(11, h),
      k = kits[0].t[0] + kits[0].t[1] + kits[0].t[2] > 700 ? kits[0].j : kits[0].t;
    for (const [q, X, Y, W, H] of [
      [css(OUT), 3, 0, 5, h],
      ['#fff', 4, 1, 3, h - 2],
      [css(OUT), 0, h - 24, 11, 24],
      [css(k), 1, h - 23, 9, 22]
    ]) {
      x.fillStyle = q;
      x.fillRect(X, Y, W, H);
    }
    return c;
  };
})();
