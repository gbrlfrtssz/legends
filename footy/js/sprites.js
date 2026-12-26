// Pixel art, all drawn in code: players, ball, crowd, grounds.
window.FL = window.FL || {};
(() => {
  const OUT = [20, 18, 28],
    WHITE = [250, 248, 240];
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
    punch: {
      h: [24, 8],
      n: [23, 14],
      p: [21, 26],
      fa: [
        [31, 12],
        [33, 4]
      ],
      ba: [
        [17, 20],
        [20, 25]
      ],
      fl: [
        [28, 29],
        [27, 37]
      ],
      bl: [
        [17, 32],
        [12, 38]
      ],
      ball: [21, 24]
    },
    punch2: {
      h: [23, 10],
      n: [22, 16],
      p: [21, 27],
      fa: [
        [28, 20],
        [33, 16]
      ],
      ba: [
        [17, 21],
        [20, 25]
      ],
      fl: [
        [26, 33],
        [26, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ],
      ball: [21, 24]
    },
    kneel: {
      h: [21, 17],
      n: [21, 23],
      p: [20, 33],
      fa: [
        [29, 20],
        [36, 15]
      ],
      ba: [
        [13, 20],
        [7, 15]
      ],
      fl: [
        [28, 38],
        [18, 40]
      ],
      bl: [
        [24, 38],
        [14, 40]
      ],
      ball: [38, 13]
    },
    point: {
      h: [22, 8],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [28, 9],
        [31, 0]
      ],
      ba: [
        [18, 20],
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
      ball: [22, 23]
    },
    flex: {
      h: [23, 9],
      n: [23, 15],
      p: [22, 26],
      fa: [
        [32, 15],
        [30, 8]
      ],
      ba: [
        [14, 15],
        [16, 8]
      ],
      fl: [
        [28, 33],
        [29, 39]
      ],
      bl: [
        [17, 33],
        [15, 39]
      ]
    },
    flex2: {
      h: [23, 10],
      n: [23, 16],
      p: [22, 27],
      fa: [
        [32, 18],
        [28, 23]
      ],
      ba: [
        [14, 18],
        [18, 23]
      ],
      fl: [
        [28, 33],
        [29, 39]
      ],
      bl: [
        [17, 33],
        [15, 39]
      ]
    },
    hug: {
      h: [27, 9],
      n: [25, 15],
      p: [21, 26],
      fa: [
        [32, 16],
        [38, 14]
      ],
      ba: [
        [31, 20],
        [37, 20]
      ],
      fl: [
        [26, 32],
        [27, 39]
      ],
      bl: [
        [17, 33],
        [13, 39]
      ]
    },
    head: {
      h: [22, 10],
      n: [22, 16],
      p: [21, 27],
      fa: [
        [31, 13],
        [25, 6]
      ],
      ba: [
        [14, 13],
        [18, 6]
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
    knees: {
      h: [30, 18],
      n: [27, 21],
      p: [18, 25],
      fa: [
        [29, 27],
        [27, 32]
      ],
      ba: [
        [25, 27],
        [21, 32]
      ],
      fl: [
        [26, 32],
        [24, 39]
      ],
      bl: [
        [17, 32],
        [14, 39]
      ]
    },
    knees2: {
      h: [30, 19],
      n: [27, 22],
      p: [18, 25],
      fa: [
        [29, 28],
        [27, 32]
      ],
      ba: [
        [25, 28],
        [21, 32]
      ],
      fl: [
        [26, 32],
        [24, 39]
      ],
      bl: [
        [17, 32],
        [14, 39]
      ]
    },
    help: {
      h: [29, 13],
      n: [26, 18],
      p: [19, 27],
      fa: [
        [32, 25],
        [38, 30]
      ],
      ba: [
        [24, 24],
        [24, 30]
      ],
      fl: [
        [27, 32],
        [27, 39]
      ],
      bl: [
        [16, 33],
        [12, 39]
      ]
    },
    over: {
      h: [31, 11],
      n: [27, 15],
      p: [19, 25],
      fa: [
        [34, 14],
        [41, 17]
      ],
      ba: [
        [33, 18],
        [40, 21]
      ],
      fl: [
        [23, 32],
        [17, 38]
      ],
      bl: [
        [13, 32],
        [6, 36]
      ]
    },
    haul0: {
      h: [30, 12],
      n: [27, 18],
      p: [20, 28],
      fa: [
        [33, 22],
        [36, 18]
      ],
      ba: [
        [22, 23],
        [25, 27]
      ],
      fl: [
        [28, 32],
        [30, 39]
      ],
      bl: [
        [14, 34],
        [6, 38]
      ],
      ball: [30, 22]
    },
    haul1: {
      h: [30, 13],
      n: [27, 19],
      p: [20, 28],
      fa: [
        [32, 24],
        [34, 20]
      ],
      ba: [
        [22, 24],
        [25, 27]
      ],
      fl: [
        [24, 34],
        [20, 39]
      ],
      bl: [
        [17, 33],
        [10, 38]
      ],
      ball: [30, 23]
    },
    trip: {
      h: [33, 20],
      n: [29, 23],
      p: [20, 27],
      fa: [
        [34, 28],
        [40, 31]
      ],
      ba: [
        [28, 29],
        [33, 33]
      ],
      fl: [
        [17, 32],
        [9, 34]
      ],
      bl: [
        [13, 28],
        [5, 27]
      ],
      ball: [33, 27]
    },
    award: {
      h: [24, 10],
      n: [23, 16],
      p: [21, 27],
      fa: [
        [30, 21],
        [36, 26]
      ],
      ba: [
        [17, 21],
        [20, 25]
      ],
      fl: [
        [26, 33],
        [27, 39]
      ],
      bl: [
        [17, 33],
        [14, 39]
      ]
    },
    sit: {
      h: [23, 17],
      n: [22, 23],
      p: [20, 33],
      fa: [
        [27, 28],
        [30, 31]
      ],
      ba: [
        [24, 29],
        [28, 32]
      ],
      fl: [
        [31, 33],
        [32, 40]
      ],
      bl: [
        [29, 34],
        [29, 41]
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
  // real height: the whole body grows or shrinks from the boots. At this size 5 cm is a single pixel, so the difference to the average (185 cm) is doubled to make it visible
  FL.tallK = (look) => 1 + Math.max(-0.17, Math.min(0.21, (((look.cm || 185) - 185) / 185) * 2));
  const tall = (look, cx, dx) => {
    const k = FL.tallK(look);
    return (a) => [Math.round(cx + (a[0] - cx) * (1 + (k - 1) * 0.5)) + dx, Math.round(39 - (39 - a[1]) * k) + 15];
  };
  // where the front hand is in a drawing, measured from the boots
  FL.handOf = (pose, look) => {
    const [x, y] = tall(look, 22, 2)(P[pose].fa[1]);
    return [x - 26, y - 57];
  };
  const drawPlayer = (kit, look, pose, ball) => {
    const im = new Px(52, 60),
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
      im.line(o(sh), o(e), s ? dk(kit.j, 0.75) : kit.j, 4 + wd);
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
      im.disc(x, y, 4, 2.6, WHITE);
      for (const d of [-2, 2]) im.rect(x + d, y - 1, x + d, y + 1, [214, 60, 50]);
    };
    arm('ba', 1);
    leg('bl', 1);
    leg('fl', 0);
    for (let i = 0; i < 12; i++) {
      const t = i / 11,
        [x, y] = [0, 1].map((j) => o(n)[j] + j + (o(p)[j] - o(n)[j] - j) * t);
      im.disc(x, y, 5 - 1.4 * t + b, 2, kit.hoops && i % 6 > 2 ? kit.t : kit.j);
    }
    if (!kit.hoops) {
      const [mx, my] = o([n[0] * 0.6 + p[0] * 0.4, n[1] * 0.6 + p[1] * 0.4]),
        r = 4 + b;
      im.line([mx - r, my - 1], [mx, my + 2], kit.t, 1.6);
      im.line([mx, my + 2], [mx + r, my - 1], kit.t, 1.6);
    }
    if (look.mud) {
      const r = FL.rng(look.ms * 97),
        c = look.wet ? [84, 58, 34] : [120, 86, 50];
      for (let i = 0; i < look.mud * 5; i++) {
        const w = r(),
          t = r(),
          a = r() - 0.5,
          z = 1 + r() * 1.3,
          [A, B, s] = w < 0.5 ? [n, p, 8 + b * 2] : w < 0.75 ? [p, q.fl[0], 4] : w < 0.9 ? [q.fl[0], q.fl[1], 2] : [q.bl[0], q.bl[1], 2],
          [x, y] = o([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
        im.disc(x + a * s, y + 1, z, z * 0.7, c);
      }
    }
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
    return im.outline();
  };
  const FR = [];
  for (const k of Object.keys(P)) {
    FR.push([k, false]);
    if (P[k].ball) FR.push([k + '_b', true]);
  }
  FL.kitRGB = (k) => ({ j: hex(k.j), t: hex(k.t), s: hex(k.s), k: hex(k.k), hoops: k.hoops });
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  FL.playerSheet = (kit, look) => {
    const [c, x] = canvas(52 * 10, 60 * Math.ceil(FR.length / 10)),
      fr = {};
    FR.forEach(([n, b], i) => {
      const X = (i % 10) * 52,
        Y = Math.floor(i / 10) * 60;
      drawPlayer(kit, look, n.replace('_b', ''), b).blit(x, X, Y);
      fr[n] = [X, Y, 52, 60];
    });
    return [c, fr];
  };
  FL.px = { boards: (...a) => boards(...a), tall, Px, SKIN, HAIR, WHITE, OUT, dk, lt, mix, canvas, css };
  FL.ballTex = () => {
    const [c, x] = canvas(15, 11),
      im = new Px(15, 11);
    im.disc(7, 5, 5, 3, WHITE);
    im.rect(4, 3, 4, 7, [214, 60, 50]);
    im.rect(10, 3, 10, 7, [214, 60, 50]);
    im.outline().blit(x, 0, 0);
    return c;
  };
  // ---- grounds
  const CAM = {
    Close: { px: (x, y) => [(x + 16) * 9.9 + 40 - y * 5.4 * 0.28, 70 + y * 5.4], w: 1330, h: 368, top: 58, z: 6, view: 292, S: 1 },
    High: { px: (x, y) => [(x + 16) * 16.4 + 30, 72 + y * 7.8], w: 2220, h: 500, top: 54, z: 7.5, view: 390, S: 2 }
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
  const NUM = {
    0: ['111', '101', '101', '101', '111'],
    1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'],
    3: ['111', '001', '111', '001', '111'],
    4: ['101', '101', '111', '001', '001'],
    5: ['111', '100', '111', '001', '111']
  };
  const num = (x, s, X, Y, S) => {
    x.save();
    x.translate(X, Y);
    x.scale(S, S);
    X = Y = 0;
    x.fillStyle = LINE;
    for (const ch of s) {
      NUM[ch].forEach((row, j) =>
        [...row].forEach((v, i) => {
          if (v === '1') x.fillRect(X + i * 2 - (j >> 1), Y + j * 2, 2, 2);
        })
      );
      X += 8;
    }
    x.restore();
  };
  // words painted in the in-goals, laid flat on the grass and read from behind the posts
  const paint = (x, C, words, col) => {
    if (!words) return;
    const w = Math.ceil(C.w),
      [c, g] = canvas(w, C.h),
      W = FL.FIELD.WID;
    g.font = "100px 'Bowlby One',Impact,sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    const len = g.measureText(words).width,
      s = Math.min(5.4 / 74, (W - 9) / len),
      [ox, oy] = C.px(0, 0),
      [ax, ay] = C.px(1, 0),
      [bx, by] = C.px(0, 1),
      ux = [ax - ox, ay - oy],
      uy = [bx - ox, by - oy];
    for (const [X, d] of [
      [-4, 1],
      [104, -1]
    ]) {
      const [px, py] = C.px(X, W / 2);
      g.setTransform(uy[0] * s * d, uy[1] * s * d, -ux[0] * s * d, -ux[1] * s * d, px, py);
      g.fillText(words, 0, 4);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const im = g.getImageData(0, 0, w, C.h),
      D = im.data,
      r = FL.rng(4);
    for (let i = 0; i < D.length; i += 4) {
      if (D[i + 3] > 120 && r() > 0.07) {
        D[i] = col[0];
        D[i + 1] = col[1];
        D[i + 2] = col[2];
        D[i + 3] = 165;
      } else D[i + 3] = 0;
    }
    g.putImageData(im, 0, 0);
    x.drawImage(c, 0, 0);
  };
  FL.ground = (name, kits, up, V = FL.venue('suncorp'), words) => {
    const C = CAM[name],
      [c, x] = canvas(C.w, C.h),
      cols = [kits[0].j, kits[0].j, kits[0].t, kits[1].j, kits[1].t, [255, 255, 255], [217, 221, 234]],
      r = FL.rng(3),
      near = name === 'Close',
      S = C.S,
      W = FL.FIELD ? FL.FIELD.WID : 46;
    FL.standArt(x, r, C.w, near ? 46 : 36, cols, 6 * S, up, V, V.bank || V.tiers === 1 ? 0.36 : 0.22, S * 0.8);
    x.save();
    x.scale(S, S);
    boards(x, near ? 46 : 18, near ? 11 : 8, C.w / S);
    x.restore();
    const y0 = C.top,
      H = C.h - y0;
    x.fillStyle = V.grass[0];
    x.fillRect(0, y0, C.w, H);
    const P2 = (X, Y) => C.px(X, Y),
      yA = (y0 - C.px(0, 0)[1]) / (C.px(0, 1)[1] - C.px(0, 0)[1]),
      yB = 60;
    const quad = (a, b, col, ya = yA, yb = yB) => {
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
    };
    const mw = V.mow === 5 ? 5 : 10;
    for (let i = -4; i < 120 / mw; i++) if (i % 2) quad(i * mw, i * mw + mw, V.grass[1]);
    if (V.mow === 'x') for (let i = 0; i < 6; i += 2) quad(-30, 140, 'rgba(255,255,255,.07)', i * 7.7, i * 7.7 + 7.7);
    quad(-8, 0, 'rgba(20,70,110,.28)', 0, W);
    quad(100, 108, 'rgba(20,70,110,.28)', 0, W);
    for (let i = 0; i < 1600 * S; i++) {
      x.fillStyle = 'rgba(20,80,30,.28)';
      x.fillRect(Math.floor(r() * C.w), Math.floor(y0 + r() * H), S, 2 * S);
    }
    paint(x, C, words, [240, 248, 238]);
    const seg = (X0, Y0, X1, Y1, w) => {
      w *= S;
      const [a, b] = P2(X0, Y0),
        [e, f] = P2(X1, Y1),
        n = Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b)));
      x.fillStyle = LINE;
      for (let i = 0; i <= n; i++) x.fillRect(Math.round(a + ((e - a) * i) / n), Math.round(b + ((f - b) * i) / n), w, Y0 === Y1 ? w : 1);
    };
    seg(-8, 0, 108, 0, 2);
    seg(-8, W, 108, W, 2);
    seg(-8, 0, -8, W, 2);
    seg(108, 0, 108, W, 2);
    for (let i = 0; i <= 10; i++) {
      const w = i % 10 ? 1 : 3;
      seg(i * 10, 0, i * 10, W, w);
      for (const y of [8, 16, 30, 38]) if (i % 10) seg(i * 10 - 0.6, y, i * 10 + 0.6, y, 1);
    }
    for (let i = 1; i < 10; i++) {
      const s = String((i > 5 ? 10 - i : i) * 10);
      for (const y of [2.2, W - 4.5]) {
        const [a, b] = P2(i * 10 + 0.6, y);
        num(x, s, Math.round(a), Math.round(b), S);
      }
    }
    const yb = Math.round(P2(0, W)[1]) + 12 * S;
    x.fillStyle = '#14121C';
    x.fillRect(0, yb, C.w, C.h - yb);
    x.fillStyle = '#2B3560';
    x.fillRect(0, yb + S, C.w, 5 * S);
    FL.bank(
      x,
      r,
      yb + 7 * S,
      C.h + 12,
      C.w,
      cols.map((q) => dk(q, 0.6)),
      6 * S,
      up,
      { ...V, tiers: 1 },
      0.6
    );
    x.save();
    x.beginPath();
    x.rect(0, y0, C.w, yb - y0);
    x.clip();
    FL.lightOn(x, C.w, C.h, V);
    x.restore();
    return c;
  };
  FL.postsTex = (name) => {
    const near = name === 'Close',
      w = near ? 40 : 44,
      h = near ? 112 : 46,
      [c, x] = canvas(w, h),
      post = (X, Y, l) => {
        x.fillStyle = css(OUT);
        x.fillRect(X - 1, Y - l, 4, l);
        x.fillStyle = '#fff';
        x.fillRect(X, Y - l + 1, 2, l - 1);
        x.fillStyle = css(OUT);
        x.fillRect(X - 3, Y - 18, 8, 18);
        x.fillStyle = '#E5A910';
        x.fillRect(X - 2, Y - 17, 6, 16);
      };
    if (near) {
      const bar = (o, W, col) => {
        x.fillStyle = col;
        for (let i = 0; i <= 8; i++) x.fillRect(29 - i, Math.round(42 + (i * 30) / 8) + o, 2, W);
      };
      post(29, 82, 81);
      bar(-1, 5, css(OUT));
      bar(0, 3, '#fff');
      post(21, 112, 86);
    } else {
      for (const Y of [20, 40]) {
        x.fillStyle = css(OUT);
        x.fillRect(2, Y - 3, 7, 7);
        x.fillStyle = '#E5A910';
        x.fillRect(3, Y - 2, 5, 5);
        for (let i = 0; i < 34; i++) {
          x.fillStyle = css(OUT);
          x.fillRect(5 + i, Y - Math.round(i * 0.4) - 1, 1, 4);
          x.fillStyle = '#fff';
          x.fillRect(5 + i, Y - Math.round(i * 0.4), 1, 2);
        }
      }
      x.fillStyle = css(OUT);
      x.fillRect(4, 20, 4, 20);
      x.fillStyle = '#fff';
      x.fillRect(5, 20, 2, 20);
    }
    return c;
  };
  FL.kickView = (w, kits, V = FL.venue('suncorp')) => {
    const [c, x] = canvas(w, 195),
      r = FL.rng(9);
    FL.standArt(x, r, w, 84, FL.crowdCols(kits), 7, 0.25, V, V.bank || V.tiers === 1 ? 0.5 : 0.36);
    boards(x, 78, 10, w);
    for (let i = 0; i < 9; i++) {
      const a = 89 + (i / 9) ** 1.7 * 106,
        b = 89 + ((i + 1) / 9) ** 1.7 * 106;
      x.fillStyle = V.grass[i % 2];
      x.fillRect(0, Math.floor(a), w, Math.ceil(b - a) + 1);
    }
    x.fillStyle = LINE;
    x.fillRect(0, 100, w, 2);
    x.fillRect(0, 126, w, 2);
    const m = w / 2;
    for (const s of [-1, 1])
      for (let y = 89; y < 195; y++) x.fillRect(Math.round(m + s * w * (0.36 + ((y - 89) / 106) * 0.17)), y, y > 140 ? 3 : 2, 1);
    for (const s of [-1, 1]) {
      const X = Math.round(m + s * 28);
      x.fillStyle = css(OUT);
      x.fillRect(X - 2, 4, 5, 98);
      x.fillStyle = '#fff';
      x.fillRect(X - 1, 5, 3, 96);
      x.fillStyle = css(OUT);
      x.fillRect(X - 5, 78, 11, 24);
      x.fillStyle = '#E5A910';
      x.fillRect(X - 4, 79, 9, 22);
    }
    x.fillStyle = css(OUT);
    x.fillRect(m - 28, 56, 57, 5);
    x.fillStyle = '#fff';
    x.fillRect(m - 27, 57, 55, 3);
    return c;
  };
})();
