// Volleyball drawings on top of the Footy Legends pixel kit
(() => {
  const { Px, SKIN, HAIR, WHITE, OUT, dk, lt, canvas, css } = FL.px,
    HR = [...HAIR];
  HR[2] = [214, 160, 70];
  const BY = [255, 201, 23],
    BB = [20, 80, 163],
    BU = hx('#1F6FD6'),
    OR = hx('#EE8A35');
  function hx(s) {
    return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  }
  const K = (j, t, s, k) => ({ j: hx(j), t: hx(t), s: hx(s), k: hx(k) });
  const S = {
    // side view
    ready: {
      h: [26, 12],
      n: [23, 18],
      p: [19, 28],
      fa: [
        [28, 24],
        [34, 23]
      ],
      ba: [
        [26, 25],
        [32, 25]
      ],
      fl: [
        [26, 32],
        [25, 39]
      ],
      bl: [
        [17, 33],
        [12, 39]
      ]
    },
    ready1: {
      h: [26, 13],
      n: [23, 19],
      p: [19, 28],
      fa: [
        [28, 25],
        [34, 24]
      ],
      ba: [
        [26, 26],
        [32, 26]
      ],
      fl: [
        [26, 32],
        [25, 39]
      ],
      bl: [
        [17, 33],
        [12, 39]
      ]
    },
    idle: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [25, 21],
        [27, 27]
      ],
      ba: [
        [19, 21],
        [20, 27]
      ],
      fl: [
        [24, 32],
        [24, 39]
      ],
      bl: [
        [19, 32],
        [18, 39]
      ]
    },
    bump: {
      h: [26, 12],
      n: [22, 18],
      p: [16, 28],
      fa: [
        [29, 23],
        [38, 21]
      ],
      ba: [
        [28, 25],
        [38, 23]
      ],
      fl: [
        [25, 31],
        [25, 39]
      ],
      bl: [
        [14, 34],
        [8, 39]
      ]
    },
    set: {
      h: [21, 9],
      n: [21, 15],
      p: [20, 26],
      fa: [
        [29, 10],
        [26, 0]
      ],
      ba: [
        [26, 8],
        [21, -1]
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
    toss: {
      h: [22, 9],
      n: [21, 15],
      p: [20, 26],
      fa: [
        [13, 14],
        [11, 6]
      ],
      ba: [
        [28, 12],
        [33, 5]
      ],
      fl: [
        [25, 32],
        [26, 39]
      ],
      bl: [
        [17, 33],
        [13, 39]
      ]
    },
    load: {
      h: [20, 10],
      n: [20, 16],
      p: [23, 26],
      fa: [
        [11, 13],
        [7, 5]
      ],
      ba: [
        [28, 9],
        [34, 2]
      ],
      fl: [
        [20, 33],
        [11, 34]
      ],
      bl: [
        [17, 32],
        [8, 30]
      ]
    },
    spike: {
      h: [23, 10],
      n: [22, 16],
      p: [20, 26],
      fa: [
        [27, 7],
        [31, -4]
      ],
      ba: [
        [27, 22],
        [24, 27]
      ],
      fl: [
        [22, 33],
        [16, 39]
      ],
      bl: [
        [16, 33],
        [9, 36]
      ]
    },
    follow: {
      h: [26, 12],
      n: [23, 17],
      p: [18, 26],
      fa: [
        [32, 18],
        [33, 27]
      ],
      ba: [
        [17, 21],
        [13, 25]
      ],
      fl: [
        [25, 31],
        [23, 38]
      ],
      bl: [
        [17, 33],
        [11, 37]
      ]
    },
    block: {
      h: [22, 10],
      n: [21, 16],
      p: [20, 27],
      fa: [
        [26, 8],
        [29, -4]
      ],
      ba: [
        [23, 7],
        [25, -5]
      ],
      fl: [
        [21, 34],
        [18, 41]
      ],
      bl: [
        [18, 34],
        [14, 41]
      ]
    },
    crouch: {
      h: [25, 15],
      n: [22, 21],
      p: [17, 30],
      fa: [
        [16, 27],
        [9, 29]
      ],
      ba: [
        [14, 26],
        [8, 26]
      ],
      fl: [
        [26, 32],
        [23, 39]
      ],
      bl: [
        [19, 34],
        [15, 39]
      ]
    },
    dive: {
      h: [33, 32],
      n: [28, 33],
      p: [17, 32],
      fa: [
        [36, 36],
        [43, 35]
      ],
      ba: [
        [34, 37],
        [42, 37]
      ],
      fl: [
        [10, 29],
        [3, 25]
      ],
      bl: [
        [9, 34],
        [1, 34]
      ]
    },
    win: {
      h: [23, 9],
      n: [23, 15],
      p: [22, 26],
      fa: [
        [31, 11],
        [34, 1]
      ],
      ba: [
        [15, 11],
        [12, 1]
      ],
      fl: [
        [28, 32],
        [25, 38]
      ],
      bl: [
        [17, 32],
        [13, 37]
      ]
    },
    sad: {
      h: [25, 14],
      n: [22, 18],
      p: [20, 28],
      fa: [
        [27, 25],
        [25, 32]
      ],
      ba: [
        [17, 25],
        [20, 32]
      ],
      fl: [
        [25, 33],
        [25, 39]
      ],
      bl: [
        [17, 33],
        [16, 39]
      ]
    },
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
      ]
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
      ]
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
      ]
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
      ]
    }
  };
  const B = {
    // from behind or in front
    idle: {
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
    ready: {
      h: [19, 12],
      n: [19, 18],
      p: [19, 28],
      la: [
        [11, 24],
        [14, 27]
      ],
      ra: [
        [27, 24],
        [24, 27]
      ],
      ll: [
        [13, 33],
        [12, 39]
      ],
      rl: [
        [25, 33],
        [26, 39]
      ]
    },
    bump: {
      h: [19, 13],
      n: [19, 19],
      p: [19, 29],
      la: [
        [13, 25],
        [18, 30]
      ],
      ra: [
        [25, 25],
        [20, 30]
      ],
      ll: [
        [12, 33],
        [10, 39]
      ],
      rl: [
        [26, 33],
        [28, 39]
      ]
    },
    set: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [11, 9],
        [16, -1]
      ],
      ra: [
        [27, 9],
        [22, -1]
      ],
      ll: [
        [16, 32],
        [15, 39]
      ],
      rl: [
        [23, 32],
        [24, 39]
      ]
    },
    toss: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [13, 9],
        [13, 1]
      ],
      ra: [
        [28, 15],
        [29, 7]
      ],
      ll: [
        [16, 32],
        [15, 39]
      ],
      rl: [
        [23, 33],
        [25, 39]
      ]
    },
    load: {
      h: [18, 10],
      n: [19, 16],
      p: [19, 26],
      la: [
        [11, 10],
        [10, 0]
      ],
      ra: [
        [29, 14],
        [31, 5]
      ],
      ll: [
        [15, 32],
        [13, 36]
      ],
      rl: [
        [23, 32],
        [25, 35]
      ]
    },
    spike: {
      h: [17, 10],
      n: [18, 16],
      p: [19, 26],
      la: [
        [10, 20],
        [12, 26]
      ],
      ra: [
        [25, 7],
        [24, -5]
      ],
      ll: [
        [16, 33],
        [14, 39]
      ],
      rl: [
        [23, 32],
        [25, 37]
      ]
    },
    follow: {
      h: [18, 12],
      n: [18, 17],
      p: [19, 27],
      la: [
        [10, 20],
        [7, 24]
      ],
      ra: [
        [25, 22],
        [17, 26]
      ],
      ll: [
        [15, 33],
        [13, 39]
      ],
      rl: [
        [23, 33],
        [25, 38]
      ]
    },
    block: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [12, 7],
        [13, -5]
      ],
      ra: [
        [26, 7],
        [25, -5]
      ],
      ll: [
        [16, 34],
        [15, 41]
      ],
      rl: [
        [22, 34],
        [23, 41]
      ]
    },
    crouch: {
      h: [19, 16],
      n: [19, 21],
      p: [19, 30],
      la: [
        [11, 26],
        [8, 30]
      ],
      ra: [
        [27, 26],
        [30, 30]
      ],
      ll: [
        [13, 34],
        [14, 39]
      ],
      rl: [
        [25, 34],
        [24, 39]
      ]
    },
    dive: {
      h: [31, 31],
      n: [26, 32],
      p: [16, 33],
      la: [
        [31, 36],
        [37, 37]
      ],
      ra: [
        [32, 32],
        [38, 34]
      ],
      ll: [
        [9, 35],
        [2, 36]
      ],
      rl: [
        [10, 31],
        [3, 29]
      ]
    },
    win: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [10, 10],
        [7, 0]
      ],
      ra: [
        [28, 10],
        [31, 0]
      ],
      ll: [
        [14, 31],
        [14, 37]
      ],
      rl: [
        [24, 31],
        [24, 37]
      ]
    },
    sad: {
      h: [19, 14],
      n: [19, 18],
      p: [19, 28],
      la: [
        [11, 24],
        [14, 31]
      ],
      ra: [
        [27, 24],
        [24, 31]
      ],
      ll: [
        [15, 33],
        [14, 39]
      ],
      rl: [
        [23, 33],
        [24, 39]
      ]
    },
    run0: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 20],
        [14, 16]
      ],
      ra: [
        [27, 21],
        [28, 27]
      ],
      ll: [
        [16, 33],
        [17, 39]
      ],
      rl: [
        [23, 32],
        [24, 34]
      ]
    },
    run1: {
      h: [19, 8],
      n: [19, 14],
      p: [19, 25],
      la: [
        [11, 19],
        [11, 22]
      ],
      ra: [
        [27, 19],
        [27, 22]
      ],
      ll: [
        [16, 31],
        [16, 38]
      ],
      rl: [
        [22, 31],
        [23, 37]
      ]
    },
    run2: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 21],
        [10, 27]
      ],
      ra: [
        [27, 20],
        [24, 16]
      ],
      ll: [
        [15, 32],
        [14, 34]
      ],
      rl: [
        [22, 33],
        [21, 39]
      ]
    },
    run3: {
      h: [19, 8],
      n: [19, 14],
      p: [19, 25],
      la: [
        [11, 19],
        [11, 22]
      ],
      ra: [
        [27, 19],
        [27, 22]
      ],
      ll: [
        [16, 31],
        [15, 37]
      ],
      rl: [
        [22, 31],
        [22, 38]
      ]
    }
  };
  B.ready1 = { ...B.ready, h: [19, 13], n: [19, 19] };
  const FW = 60,
    FH = 68,
    OY = 22;
  const DG = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71122', '75757', '75717'];
  const off = (f, ox) => (a) => [a[0] + ox, 39 - (39 - a[1]) * f + OY];
  const side = (kit, l, pose) => {
    const im = new Px(FW, FH),
      q = S[pose],
      o = off(l.tall || 1, 8),
      sk = SKIN[l.skin],
      hr = HR[l.hair],
      { n, p } = q,
      b = l.bulk || 0;
    const arm = (k, s) => {
      const [e, h] = q[k],
        sh = [n[0] + (k === 'fa' ? 1 : -1), n[1] + 2],
        m = [(sh[0] + e[0]) / 2, (sh[1] + e[1]) / 2],
        c = s ? dk(sk, 0.8) : sk;
      im.line(o(sh), o(e), c, 3);
      im.line(o(e), o(h), c, 3);
      im.line(o(sh), o(m), s ? dk(kit.j, 0.75) : kit.j, 4);
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        d = (c) => (s ? dk(c, 0.75) : c),
        mid = [(kn[0] * 2 + f[0]) / 3, (kn[1] * 2 + f[1]) / 3];
      im.line(o(kn), o(f), d(sk), 3);
      im.line(o(mid), o(f), d(kit.k), 3);
      im.line(o(p), o(kn), d(sk), 4);
      im.line(o(p), o([(p[0] + kn[0]) / 2, (p[1] + kn[1]) / 2]), d(kit.s), 5);
      const [a, c] = o(kn);
      im.disc(a, c, 1.8, 2, s ? [60, 60, 70] : [34, 32, 44]);
      const [x, y] = o(f);
      im.rect(x - 1, y, x + 3, y + 2, s ? [190, 190, 190] : [245, 245, 245]);
    };
    arm('ba', 1);
    leg('bl', 1);
    leg('fl', 0);
    const N = o(n),
      Q = o(p);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      im.disc(N[0] + (Q[0] - N[0]) * t, N[1] + 1 + (Q[1] - N[1] - 1) * t, 4.6 - 1.1 * t + b, 2, kit.j);
    }
    im.line([N[0] * 0.55 + Q[0] * 0.45 + 1, N[1] * 0.55 + Q[1] * 0.45], [Q[0] + 2, Q[1] - 2], kit.t, 1.6);
    const [hx0, hy] = o(q.h).map(Math.round);
    im.rect(hx0 - 4, hy - 3, hx0 + 4, hy + 3, sk);
    im.rect(hx0 - 3, hy - 4, hx0 + 3, hy + 4, sk);
    im.rect(hx0 - 3, hy + 3, hx0 + 1, hy + 4, dk(sk, 0.85));
    im.rect(hx0 - 4, hy - 5, hx0 + 3, hy - 3, hr);
    im.rect(hx0 - 5, hy - 4, hx0 - 3, hy + 1, hr);
    im.rect(hx0 - 3, hy - 5, hx0 + 2, hy - 5, lt(hr));
    if (l.beard) im.rect(hx0 - 1, hy + 2, hx0 + 4, hy + 4, hr);
    if (l.f) {
      if (l.style === 1) im.disc(hx0 - 5, hy - 5, 2.2, 2.2, hr);
      else {
        im.line([hx0 - 5, hy - 3], [hx0 - 8, hy + 1], hr, 3);
        im.line([hx0 - 8, hy + 1], [hx0 - 8, hy + (l.style ? 5 : 7)], dk(hr, 0.88), 2);
      }
      im.rect(hx0 - 5, hy - 4, hx0 - 3, hy + 2, hr);
    }
    im.rect(hx0 + 1, hy - 1, hx0 + 2, hy, [255, 255, 255]);
    im.rect(hx0 + 2, hy - 1, hx0 + 2, hy, OUT);
    arm('fa', 0);
    return im.outline();
  };
  const back = (kit, l, pose, front) => {
    const im = new Px(FW, FH),
      q = B[pose],
      o = off(l.tall || 1, 11),
      sk = SKIN[l.skin],
      hr = HR[l.hair],
      { n, p } = q,
      b = l.bulk || 0;
    const arm = (k, s) => {
      const [e, h] = q[k],
        sh = [n[0] + s * (5 + b), n[1] + 2],
        m = [(sh[0] + e[0]) / 2, (sh[1] + e[1]) / 2];
      im.line(o(sh), o(e), sk, 3);
      im.line(o(e), o(h), sk, 3);
      im.line(o(sh), o(m), dk(kit.j, 0.88), 4);
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        hip = [p[0] + s * 3, p[1]],
        mid = [(kn[0] * 2 + f[0]) / 3, (kn[1] * 2 + f[1]) / 3];
      im.line(o(kn), o(f), sk, 3);
      im.line(o(mid), o(f), kit.k, 3);
      im.line(o(hip), o(kn), sk, 4);
      im.line(o(hip), o([(hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2]), kit.s, 5);
      const [a, c] = o(kn);
      im.disc(a, c, 1.8, 2, [34, 32, 44]);
      const [x, y] = o(f);
      im.rect(x - 2, y, x + 1, y + 1, [245, 245, 245]);
    };
    leg('ll', -1);
    leg('rl', 1);
    if (!front) {
      arm('la', -1);
      arm('ra', 1);
    }
    const N = o(n),
      Q = o(p);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      im.disc(N[0] + (Q[0] - N[0]) * t, N[1] + 1 + (Q[1] - N[1] - 1) * t, 5.8 - 1.5 * t + b, 2, kit.j);
    }
    const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
      s = String(l.num),
      nc = lum(kit.j) > 150 ? OUT : [255, 255, 255];
    if (pose !== 'dive') {
      let X = Math.round(N[0]) - (s.length > 1 ? 3 : 1);
      const Y = Math.round(N[1]) + (front ? 4 : 3);
      for (const ch of s) {
        [...DG[+ch]].forEach((r, j) => {
          for (let i = 0; i < 3; i++) if (+r & (4 >> i)) im.set(X + i, Y + j, nc);
        });
        X += 4;
      }
    }
    const [x, y] = o(q.h).map(Math.round);
    im.rect(x - 4, y - 3, x + 4, y + 3, sk);
    im.rect(x - 3, y - 4, x + 3, y + 4, sk);
    if (front) {
      im.rect(x - 4, y - 5, x + 4, y - 3, hr);
      im.rect(x - 4, y - 3, x - 4, y - 1, hr);
      im.rect(x + 4, y - 3, x + 4, y - 1, hr);
      if (l.beard) im.rect(x - 4, y + 2, x + 4, y + 4, hr);
      im.rect(x - 2, y - 1, x - 2, y, OUT);
      im.rect(x + 2, y - 1, x + 2, y, OUT);
      arm('la', -1);
      arm('ra', 1);
    }
    if (l.f && front) {
      im.rect(x - 5, y - 4, x - 4, y + 2, hr);
      im.rect(x + 4, y - 4, x + 5, y + 2, hr);
      if (l.style === 1) im.disc(x, y - 6, 2, 1.6, hr);
    }
    if (!front) {
      im.rect(x - 4, y - 5, x + 4, y + 1, hr);
      im.rect(x - 3, y + 1, x + 3, y + 2, hr);
      im.rect(x - 3, y - 5, x + 2, y - 5, lt(hr));
      if (l.f) {
        if (l.style === 1) im.disc(x, y - 5, 2.4, 2.2, lt(hr, 0.12));
        else {
          im.disc(x, y + 1, 1.8, 1.8, lt(hr, 0.12));
          im.rect(x - 1, y + 2, x + 1, y + (l.style ? 6 : 8), dk(hr, 0.85));
        }
      }
    }
    return im.outline();
  };
  const kr = (k) => ({ j: hx(k.j), t: hx(k.t), s: hx(k.s), k: hx(k.k || '#FFFFFF') });
  let cache = {};
  const balls = {},
    ballTex = (rot, r = 4) => {
      const k = rot + '.' + r;
      if (!balls[k]) {
        const w = r * 2 + 5,
          [c, x] = canvas(w, w),
          im = new Px(w, w),
          m = (w - 1) / 2;
        im.disc(m, m, r, r, BY);
        for (let i = 0; i < w * w; i++)
          if (im.d[i]) {
            const X = (i % w) - m,
              Y = ((i / w) | 0) - m,
              a = (Math.atan2(Y, X) + (rot * Math.PI) / 6 + Math.hypot(X, Y) * 0.12 + 20) % ((Math.PI * 2) / 3);
            if (a < 1) im.d[i] = BB;
            if (X + Y < -r) im.d[i] = lt(im.d[i], 0.45);
          }
        im.outline().blit(x, 0, 0);
        balls[k] = c;
      }
      return balls[k];
    };
  const spr = (v, id, kit, look, num, pose, front) => {
    const k = v + id + pose + (front ? 1 : 0);
    if (!cache[k]) {
      const [c, x] = canvas(FW, FH),
        l = { ...look, num };
      (v === 's' ? side(kit, l, pose) : back(kit, l, pose, front)).blit(x, 0, 0);
      cache[k] = c;
    }
    return cache[k];
  };
  const poly = (g, c, l) => {
    g.fillStyle = typeof c === 'string' ? c : css(c);
    g.beginPath();
    l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  const bline = (g, a, b, c, w) => {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    g.fillStyle = c;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(a[0] + ((b[0] - a[0]) * i) / n), Math.round(a[1] + ((b[1] - a[1]) * i) / n), w, w);
  };
  const oval = (g, x, y, rx, ry, c) => {
    g.fillStyle = c;
    for (let j = -Math.ceil(ry); j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)));
      if (w) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
    }
  };
  const ring = (g, x, y, rx, ry, c, w = 2) => {
    for (const [a, b] of [
      [w + 2, '#14121C'],
      [w, c]
    ]) {
      g.strokeStyle = b;
      g.lineWidth = a;
      g.beginPath();
      g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7);
      g.stroke();
    }
  };
  const tri = (g, x, y, c = '#FFD83A') => {
    x = Math.round(x);
    y = Math.round(y);
    for (const [r, q, d] of [
      [7, '#14121C', -2],
      [5, c, 0]
    ]) {
      g.fillStyle = q;
      for (let i = 0; i < r; i++) g.fillRect(x - (r - i), y + d + i, (r - i) * 2, 1);
    }
  };
  const star = (g, x, y, r) => {
    for (const [R, c] of [
      [r + 2, '#14121C'],
      [r, '#FFD83A'],
      [r * 0.55, '#fff']
    ]) {
      const l = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          q = i % 2 ? R * 0.5 : R;
        l.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      }
      poly(g, c, l);
    }
  };
  const post = (g, x, y, h) => {
    x = Math.round(x);
    y = Math.round(y);
    h = Math.round(h);
    g.fillStyle = '#14121C';
    g.fillRect(x - 3, y - h - 1, 7, h + 3);
    g.fillStyle = '#FFC917';
    g.fillRect(x - 2, y - h, 5, h + 1);
    g.fillStyle = '#C98E05';
    g.fillRect(x + 1, y - h, 2, h + 1);
  };
  const grain = (g, x0, y0, w, h) => {
    const r = FL.rng(4);
    g.fillStyle = 'rgba(90,30,0,.10)';
    for (let i = 0; i < 260; i++) g.fillRect((x0 + r() * w) | 0, y0 + ((r() * h) | 0), (4 + r() * 9) | 0, 1);
  };
  // Players, net and court share one scale: SZ pixels to a metre from the side, as in SL.tall. From behind, PM sets the size of the players and ZK brings the net to match
  const CX = -11,
    FO = 396,
    CH = 5.6,
    HZ = -12,
    H = 195,
    PM = 22.5,
    SZ = SL.PX,
    ZK = SZ / PM,
    PAD = 120,
    PH = H + 100; // PAD and PH: the hall is drawn larger than the screen, so the camera can move
  const REF = { kit: kr({ j: '#8CC4F0', t: '#14121C', s: '#1C2440', k: '#1C2440' }), look: { skin: 0, hair: 1, tall: SL.tall(1.85) } };
  SL.View = class {
    constructor(el) {
      this.c = document.createElement('canvas');
      this.c.height = H;
      el.appendChild(this.c);
      this.g = this.c.getContext('2d');
      this.w = 422;
      this.fx = [];
      this.fl = [];
      this.shk = 0;
      this.fan = [0, 0];
      this.trail = [];
    }
    size(w) {
      w = Math.round(w);
      if (w !== this.w || this.c.width !== w) {
        this.w = w;
        this.c.width = w;
        this.bg = null;
      }
    }
    start(m, kits, opt) {
      cache = {};
      this.m = m;
      this.opt = opt;
      this.kits = kits.map(kr);
      this.lib = this.kits.map((k) => ({
        j:
          k.t[0] + k.t[1] + k.t[2] === k.j[0] + k.j[1] + k.j[2]
            ? k.s
            : Math.abs(k.t[0] - k.j[0]) + Math.abs(k.t[1] - k.j[1]) + Math.abs(k.t[2] - k.j[2]) < 120
              ? [40, 40, 60]
              : k.t,
        t: k.j,
        s: k.s,
        k: k.k
      }));
      this.cam = opt.camera;
      this.bg = null;
      this.fx = [];
      this.trail = [];
      this.fan = [0.15, 0.1];
      this.goal = [[], []];
      this.tense = 0;
      this.hum = 0.25;
      this.oohed = -9;
      this.clk = 0;
      this.was = '';
      this.lcy = undefined;
      this.scene = null;
      this.bg = null;
      this.px = this.py = this.ax = this.ay = 0;
    }
    P(X, Y, Z = 0) {
      if (this.cam === 'Side') return [this.w / 2 + (X - 9) * cl(this.w / 22.5, 16, 19) + (4.5 - Y) * 5, 101 + Y * 8.4 - Z * SZ, 20];
      const s = FO / (X - CX);
      const wide = cl((this.w - 6) / 324, 1, 1.14);
      return [this.w / 2 + (Y - 4.5) * s * wide, HZ + (CH - Z * ZK) * s, s];
    }
    ground() {
      const w = this.w,
        sd = this.cam === 'Side',
        yb = sd ? 84 : 60,
        k = [this.kits[0], this.kits[1]],
        P = (x, y, z) => this.P(x, y, z);
      this.crowd = [0.08, 0.5, 0.96].map((u) => {
        const [c, g] = canvas(w + PAD * 2, 84);
        g.drawImage(FL.crowdTex(w + PAD * 2, 84, k, u), 0, 0);
        g.fillStyle = `rgba(12,14,34,${0.46 - u * 0.16})`;
        g.fillRect(0, 0, w + PAD * 2, 74);
        return c;
      });
      const [c, g] = canvas(w + PAD * 2, PH);
      g.translate(PAD, 0);
      g.fillStyle = css(BU);
      g.fillRect(-PAD, yb, w + PAD * 2, PH - yb);
      g.fillStyle = '#1450A3';
      g.fillRect(-PAD, yb, w + PAD * 2, 2);
      const q = (a, b) => [P(a, 0), P(b, 0), P(b, 9), P(a, 9)];
      poly(g, OR, q(0, 18));
      poly(g, '#F7A04F', q(6, 12));
      g.save();
      g.beginPath();
      q(0, 18).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.clip();
      grain(g, w / 2 - 250, yb, 500, H - yb);
      g.restore();
      for (const [a, b, t] of [
        [[0, 0], [18, 0], 2],
        [[0, 9], [18, 9], 2],
        [[0, 0], [0, 9], sd ? 2 : 3],
        [[18, 0], [18, 9], sd ? 2 : 1],
        [[6, 0], [6, 9], 2],
        [[12, 0], [12, 9], sd ? 2 : 1],
        [[9, 0], [9, 9], 2]
      ])
        bline(g, P(...a), P(...b), '#fff', t);
      if (sd) {
        const p = P(9, -0.8);
        post(g, p[0], p[1], SZ * (this.m.net + 0.07));
      }
      this.bg = c;
      this.yb = yb;
    }
    // the camera leaves the middle only when it must: whoever serves or has to reach the ball stays on screen, and clear of the stick and the buttons
    follow(dt) {
      const m = this.m,
        w = this.w,
        sd = this.cam === 'Side',
        L = document.body.classList.contains('left'),
        mine = L ? 70 : 62,
        other = L ? 62 : 70;
      let x = 0,
        y = 0;
      const keep = (X, Y, l, r, b) => {
        const [a, c] = this.P(X, Y);
        if (a < l) x = Math.min(x, a - l);
        if (a > w - r) x = Math.max(x, a - w + r);
        if (c > b) y = Math.max(y, c - b);
      };
      if (m.phase === 'serve' && m.server)
        keep(
          m.server.x,
          m.server.y,
          sd ? (m.server.t === 0 && !L ? 78 : 48) : 30,
          sd ? (L && m.server.t === 0 ? 50 : 62) : 30,
          sd ? 180 : 190
        );
      else if (m.phase === 'rally' && m.n && m.n.type === 'rec' && m.n.who) {
        const p = m.n.who,
          q = m.p.includes(p) ? p : null;
        if (q) {
          keep(q.x, q.y, mine, other, 182);
          if (m.fl) keep(cl(m.fl.x1, -3.2, 21.2), cl(m.fl.y1, -2, 11), mine - 14, other - 14, 186);
        }
      } else if (m.phase === 'point') {
        x = this.ax * 0.98;
        y = this.ay * 0.98;
      }
      x = cl(x, -PAD + 4, PAD - 4);
      y = cl(y, 0, PH - H - 4);
      const k = 1 - Math.exp(-dt * 7);
      this.ax += (x - this.ax) * k;
      this.ay += (y - this.ay) * k;
      this.px = Math.round(this.ax);
      this.py = Math.round(this.ay);
    }
    net(g) {
      const N = this.m.net,
        P = (x, y, z) => this.P(x, y, z);
      if (this.cam === 'Side') {
        const a = P(9, -0.4, N),
          b = P(9, 9.4, N),
          c = P(9, 9.4, N - 1),
          d = P(9, -0.4, N - 1);
        poly(g, 'rgba(240,240,255,.2)', [a, b, c, d]);
        for (let i = 0; i <= 20; i++) {
          const y = -0.4 + i * 0.49;
          bline(g, P(9, y, N - 1), P(9, y, N), 'rgba(20,18,28,.7)', 1);
        }
        for (let z = N - 1; z < N - 0.05; z += 0.25) bline(g, P(9, -0.4, z), P(9, 9.4, z), 'rgba(20,18,28,.7)', 1);
        bline(g, [a[0], a[1] - 1], [b[0], b[1] - 1], '#14121C', 5);
        bline(g, a, b, '#FFFFFF', 3);
        bline(g, d, c, '#FFFFFF', 1);
        for (const Y of [0, 9]) {
          const p = P(9, Y, N),
            x = p[0] | 0,
            y = p[1] | 0;
          g.fillStyle = '#fff';
          g.fillRect(x, y - 15, 2, 16);
          g.fillStyle = '#DC2338';
          for (let i = 0; i < 16; i += 6) g.fillRect(x, y - 15 + i, 2, 3);
        }
        return;
      }
      const a = P(9, -0.4, N),
        d = P(9, 9.4, N - 1),
        x0 = a[0] | 0,
        w = d[0] - a[0],
        y0 = a[1] | 0,
        h = d[1] - a[1];
      g.fillStyle = 'rgba(240,240,255,.12)';
      g.fillRect(x0, y0, w, h);
      g.fillStyle = 'rgba(20,18,28,.5)';
      for (let x = x0; x <= d[0]; x += 5) g.fillRect(x, y0, 1, h);
      for (let y = y0; y < d[1]; y += 5) g.fillRect(x0, y, w, 1);
      g.fillStyle = '#14121C';
      g.fillRect(x0, y0 - 1, w, 5);
      g.fillStyle = '#fff';
      g.fillRect(x0, y0, w, 3);
      g.fillRect(x0, d[1] | 0, w, 1);
      for (const Y of [-0.7, 9.7]) {
        const p = P(9, Y);
        post(g, p[0], p[1], p[2] * ZK * (N + 0.07));
      }
      for (const Y of [0, 9]) {
        const p = P(9, Y, N);
        for (let i = 0; i < 15; i += 3) {
          g.fillStyle = i % 2 ? '#fff' : '#DC2338';
          g.fillRect(p[0] | 0, (p[1] | 0) - i - 3, 2, 3);
        }
      }
    }
    burst(x, y, z, r, n = 8) {
      const [a, b, s] = this.P(x, y, z);
      this.fx.push({ k: 's', x: a, y: b, r: r * (this.cam === 'Side' ? 1 : s / 20), t: 0, d: 0.13 });
      for (let i = 0; i < n; i++) {
        const q = Math.random() * 6.3,
          v = 30 + Math.random() * 60;
        this.fx.push({
          k: 'd',
          x: a,
          y: b,
          vx: Math.cos(q) * v,
          vy: Math.sin(q) * v - 20,
          t: 0,
          d: 0.3 + Math.random() * 0.2,
          c: Math.random() < 0.5 ? '#FFD83A' : '#fff'
        });
      }
    }
    dust(x, y) {
      const [a, b] = this.P(x, y);
      for (let i = 0; i < 9; i++)
        this.fx.push({
          k: 'd',
          x: a + (Math.random() - 0.5) * 8,
          y: b,
          vx: (Math.random() - 0.5) * 60,
          vy: -10 - Math.random() * 24,
          t: 0,
          d: 0.4,
          c: i % 2 ? '#FFD9A8' : '#fff'
        });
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
          break;
        case 'whistle':
          S.play('whistle');
          break;
        case 'bump':
          S.play(e.hard ? 'tackle' : 'catch');
          this.felt(e);
          if (e.dive) this.dust(e.p.x, e.p.y);
          if (e.perf) this.burst(b.x, b.y, 0.95, 7, 5);
          break;
        case 'shank':
          S.play('drop');
          break;
        case 'set':
          S.play('pass');
          break;
        case 'tip':
        case 'soft':
          S.play('fend');
          break;
        case 'spike':
          S.play('bighit');
          this.burst(b.x, b.y, b.z, 8 + e.P * 5, e.perf ? 14 : 7);
          sh(e.perf ? 4 : 2);
          break;
        case 'touch':
          S.play('kick');
          this.burst(e.x, e.y, m.net + 0.35, 10, 10);
          sh(3);
          break;
        case 'net':
          S.play('whiff');
          break;
        case 'fire':
          S.play('fire');
          break;
        case 'time':
          if (e.ok) S.play('good');
          break;
        case 'sel':
        case 'call':
          S.play('ui');
          break;
        case 'point': {
          S.play('whistle');
          if (b.z < 0.4) this.dust(b.x, b.y);
          if (e.why === 'KILL!' || e.why === 'ACE!') sh(2);
          this.verdict(e);
          break;
        }
      }
    }
    // ---- what the stands feel. Home fans are most of the hall; people need a moment to react, and a moment to calm down
    felt(e) {
      // a hard ball kept alive: the longer the rally, the louder the "ooh"
      if (!e.hard) return;
      const n = this.m.rally;
      this.tense = Math.min(1, 0.12 + n * 0.11);
      const now = this.clk || 0;
      if (n >= 2 && (e.dive || n >= 4) && now - (this.oohed ?? -9) > 3.2) {
        this.oohed = now;
        FL.sound.fan('ooh', Math.min(0.75, 0.26 + n * 0.07), 0.12);
        this.rise(e.p.t, Math.min(0.5, 0.18 + n * 0.05), 0.2, 0.6);
      }
    }
    rise(t, v, wait = 0.3, hold = 1.6) {
      this.goal[t].push({ v, at: (this.clk || 0) + wait, to: (this.clk || 0) + wait + hold });
    }
    verdict(e) {
      const m = this.m,
        S = FL.sound,
        h = m.homeT || 0,
        home = e.w === h,
        p = m.pts,
        top = Math.max(...p),
        late = top >= m.goal - 3 && Math.abs(p[0] - p[1]) <= 2 ? 0.22 : 0,
        great =
          e.why === 'ACE!' || e.why === 'BLOCK!' ? 0.16 : e.why === 'KILL!' || e.why === 'TIP!' || e.why === 'OFF THE BLOCK' ? 0.08 : 0,
        gift = /NET|OUT/.test(e.why),
        x = Math.min(1, 0.26 + Math.min(0.42, e.rally * 0.075) + late + great + (m.fire[e.w] > 0 ? 0.08 : 0) - (gift ? 0.14 : 0));
      this.tense = 0;
      if (e.end) {
        const fin = m.fin;
        S.fan(home ? 'try' : 'groan', home ? (fin ? 1.2 : 0.95) : 0.8, 0.25);
        this.rise(e.w, home ? 1.1 : 0.7, 0.25, fin ? 9 : 4.5);
        return;
      }
      if (home) {
        S.fan('roar', gift ? x * 0.6 : 0.15 + x * 0.85, 0.3);
        this.rise(h, x, 0.28, 0.9 + x * 2.2);
      } else {
        if (x > 0.36) S.fan('groan', 0.1 + x * 0.6, 0.3);
        this.rise(e.w, x * 0.8, 0.35, 1 + x * 1.4);
      }
      if (x > 0.5) for (let i = 0; i < x * 9; i++) this.fl.push({ t: -0.3 - Math.random() * 2.2, u: Math.random(), v: Math.random() });
    }
    stands(dt) {
      // levels climb fast enough to feel alive and fade slowly; neighbours follow each other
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
      if (m.phase === 'rally' && this.was === 'serve') {
        this.tense = Math.max(this.tense || 0, 0.1);
      }
      this.was = m.phase;
      this.edge = (this.edge || 0) + ((this.tense || 0) - (this.edge || 0)) * (1 - Math.exp(-dt * 0.9));
      const hum = 0.2 + 0.05 * Math.sin(c * 0.37) + 0.04 * Math.sin(c * 0.83 + 2);
      FL.sound.crowd(hum + this.edge * 0.3 + this.fan[h] * 0.85 + this.fan[1 - h] * 0.3, 0.35);
    }
    seats(g, y, on = 1) {
      // the hall in blocks of a few seats, each with its own mood and rhythm, so nobody stands up in unison
      const f = Math.max(this.fan[this.m.homeT || 0], this.fan[1 - (this.m.homeT || 0)] * 0.7) * on,
        w = this.w,
        c = this.clk || 0;
      for (let x = 0, i = 0; x < w + PAD * 2; x += 14, i++) {
        const u = Math.abs(Math.sin(i * 12.9 + 4) * 43758.5) % 1,
          v = Math.abs(Math.sin(i * 7.7 + 1) * 9301.3) % 1,
          l = f * 1.25 - u * 0.75,
          q = (c * (1.3 + v * 0.9) + u * 7) % 1,
          k = Math.max(this.wave(x - PAD), l > 0.34 ? (q < 0.5 ? 2 : 1) : l > 0.06 ? (q < 0.42 ? 1 : 0) : 0);
        if (x - PAD + 14 > (this.px || 0) && x - PAD < w + (this.px || 0)) g.drawImage(this.crowd[k], x, 0, 14, 84, x - PAD, y, 14, 84);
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
      this.clk = (this.clk || 0) + dt;
      this.stands(dt);
      const f = Math.max(...this.fan);
      this.shk = Math.max(0, this.shk - dt * 14);
      const sx = Math.round((Math.random() - 0.5) * this.shk),
        sy = Math.round((Math.random() - 0.5) * this.shk),
        sd = this.cam === 'Side';
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#1C2440';
      g.fillRect(0, 0, w, H);
      this.follow(dt);
      const X0 = this.px,
        Y0 = this.py;
      if (this.zm) g.setTransform(this.zm.z, 0, 0, this.zm.z, -this.zm.x * this.zm.z, -this.zm.y * this.zm.z);
      else g.translate(sx - X0, sy - Y0);
      this.seats(g, sd ? 0 : -24);
      g.drawImage(this.bg, -PAD, 0);
      this.under(g, dt);
      if (this.opt.flash !== 'Off') {
        if (Math.random() < dt * (0.5 + f * 2)) this.fl.push({ t: 0, u: Math.random(), v: Math.random() });
        this.fl = this.fl.filter((q) => (q.t += dt) < 0.13);
        for (const q of this.fl)
          if (q.t > 0) {
            const x = (q.u * w + X0) | 0,
              y = (q.v * (sd ? 68 : 44)) | 0,
              r = q.t < 0.06 ? 3 : 2;
            g.fillStyle = 'rgba(255,255,255,.4)';
            g.fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1);
            g.fillStyle = '#fff';
            g.fillRect(x - r - 1, y, r * 2 + 3, 1);
            g.fillRect(x, y - r - 1, 1, r * 2 + 3);
          }
      } else this.fl = [];
      const b = m.b,
        n = m.n,
        P = (x, y, z) => this.P(x, y, z),
        S = [...m.p];
      for (const p of S) {
        const [x, y, s] = P(p.x, p.y),
          k = sd ? 1 : s / PM;
        oval(g, x, y, (10 - p.z * 3) * k, 3.2 * k, 'rgba(90,30,0,.35)');
      }
      if (b.live) {
        const [x, y, s] = P(b.x, b.y);
        oval(g, x, y, sd ? 4 : s * 0.18, sd ? 1.6 : s * 0.08 + 0.5, 'rgba(60,15,0,.5)');
      }
      const ral = m.phase === 'rally';
      if (ral && n && n.type === 'rec' && m.fl) {
        const me = m.mine(n.who),
          [x, y, s] = P(m.fl.x1, m.fl.y1),
          q = sd ? 20 : s,
          k = cl(m.left() / 0.7, 0, 1);
        if (n.t === 0 || n.src !== 'spike')
          ring(
            g,
            x,
            y,
            q * (0.55 + (me ? k * 0.9 : 0)),
            q * (0.55 + (me ? k * 0.9 : 0)) * 0.4,
            n.leave ? '#fff' : me ? '#FFD83A' : '#fff',
            me ? 2 : 1
          );
      }
      if (m.phase === 'serve' && m.mine(m.server) && !m.done0) {
        const i = m.inp || { mx: 0, my: 0 },
          [x, y] = m.W(1, cl(4.2 - i.mx * 2.6, 0.6, 8), cl(4.5 + i.my * 3.6, 0.5, 8.5)),
          [a, c, s] = P(x, y);
        ring(g, a, c, (sd ? 20 : s) * 0.8, (sd ? 20 : s) * 0.32, '#FFD83A');
      }
      if (ral && n && n.type === 'att' && m.mine(n.who)) {
        const i = m.inp;
        if (Math.abs(i.mx) > 0.25 || Math.abs(i.my) > 0.25) {
          const [x, y] = m.W(1, cl(3.6 - i.mx * 2.9, 0.5, 8), cl(4.5 - i.my * 4, 0.4, 8.6)),
            [a, c, s] = P(x, y);
          ring(g, a, c, (sd ? 20 : s) * 0.7, (sd ? 20 : s) * 0.28, '#FFD83A');
        }
      }
      const it = S.map((p) => ({ x: p.x, y: p.y, p }));
      it.push({ x: 9, y: sd ? 4.7 : 0, net: 1 });
      if (b.live) it.push({ x: b.x, y: b.y + 0.01, ball: 1 });
      if (sd) {
        it.push({ x: 9, y: 9.8, post: 1 });
        it.sort((a, c) => a.y - c.y);
      } else it.sort((a, c) => c.x - a.x);
      for (const o of it) {
        if (o.net) this.net(g);
        else if (o.post) {
          const p = P(9, 9.8);
          post(g, p[0], p[1], SZ * (this.m.net + 0.07));
        } else if (o.ball) this.ball(g, dt);
        else this.man(g, o.p);
      }
      this.marks(g);
      this.fx = this.fx.filter((q) => (q.t += dt) < q.d);
      for (const q of this.fx)
        if (q.k === 's') star(g, q.x, q.y, q.r * (1.15 - (q.t / q.d) * 0.4));
        else {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += 130 * dt;
          g.fillStyle = q.c;
          g.fillRect(q.x | 0, q.y | 0, 2, 2);
        }
      this.top(g, dt);
      if (this.bits.length) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        this.paper(g, dt);
      }
    }
    man(g, p) {
      const m = this.m,
        sd = this.cam === 'Side',
        lib = p.d.pos === 'L' && p.d === m.teams[p.t].six[6],
        kit = lib ? this.lib[p.t] : this.kits[p.t];
      let pose = p.pose;
      if (pose === 'run') pose = 'run' + (((this.clk * 11 + p.i) | 0) % 4);
      else if (pose === 'ready') pose = ((this.clk * 2.5 + p.i * 0.37) | 0) % 2 ? 'ready' : 'ready1';
      pose = this.act(p, pose);
      const lift = this.rep
          ? p.z
          : (pose === 'hug' ? Math.abs(Math.sin(this.clk * 8)) * 0.2 : /punch|slide|clap/.test(pose) ? 0 : p.z) *
            (1 + cl(SL.HT[m.w ? 'w' : 'm'].H - p.d.cm, -0.12, 0.25)),
        [x, y, s] = this.P(p.x, p.y, lift),
        id = p.t + '.' + p.d.num + '.';
      p.lp = pose;
      p.lz = lift;
      this.before(g, p, x, y, sd ? 1 : s / PM);
      if (sd) {
        const im = spr('s', id, kit, p.d.look, p.d.num, pose);
        g.save();
        g.translate(Math.round(x), Math.round(y));
        if (p.face < 0) g.scale(-1, 1);
        g.drawImage(im, -29, -63);
        g.restore();
        this.after(g, p, x, y, 1);
        return;
      }
      const k = s / PM;
      let fr = p.t === 1;
      if (/^run/.test(pose) || pose === 'dive') fr = p.face < 0;
      const im = spr('v', id, kit, p.d.look, p.d.num, pose, fr),
        dv = pose === 'dive' && p.diry < 0;
      if (dv) {
        g.save();
        g.translate(Math.round(x), 0);
        g.scale(-1, 1);
        g.drawImage(im, Math.round(-30 * k), Math.round(y - 63 * k), Math.round(60 * k), Math.round(68 * k));
        g.restore();
      } else g.drawImage(im, Math.round(x - 30 * k), Math.round(y - 63 * k), Math.round(60 * k), Math.round(68 * k));
      this.after(g, p, x, y, k);
    }
    ball(g) {
      const m = this.m,
        b = m.b,
        f = m.fl,
        sd = this.cam === 'Side';
      if (m.phase === 'rally' && f && f.fast)
        for (let i = 4; i > 0; i--) {
          const t = f.t - i * 0.022;
          if (t > 0) {
            const [x, y, s] = this.P(...m.at(t)),
              r = (4 - i * 0.6) * (sd ? 1 : s / 22);
            oval(g, x, y, r, r, `rgba(255,255,255,${0.6 - i * 0.12})`);
          }
        }
      const [x, y, s] = this.P(b.x, b.y, b.z),
        q = sd ? 1 : s / 23,
        w = Math.max(7, Math.round(13 * q));
      g.drawImage(ballTex((b.spin | 0) % 4), Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
    marks(g) {
      const m = this.m,
        sd = this.cam === 'Side',
        n = m.n,
        b = m.b,
        q = ((this.clk * 5) | 0) % 2,
        head = (p) => {
          const [x, y, s] = this.P(p.x, p.y, p.z),
            k = sd ? 1 : s / PM;
          return [x, y - (/load|spike|block|set|win/.test(p.pose) ? 45 : 30) * k * p.d.look.tall - 17 * k - q];
        };
      if (m.phase !== 'point' && m.ctl >= 0) {
        const p = m.p[m.ctl];
        if (p && !(p.j && p.j.att) && (m.lock === undefined || m.lockP() === p)) {
          const [x, y] = head(p);
          tri(g, x, Math.max(30 + this.py, y));
        }
      }
      if (m.phase === 'rally' && n && n.type === 'set' && m.mine(n.who))
        m.opts.forEach((o, i) => {
          const [x, y] = head(o.p);
          tri(g, x, Math.max(30 + this.py, y), m.pick === i ? '#5BD66B' : '#fff');
        });
      if (
        m.phase === 'rally' &&
        n &&
        this.opt.ring !== 'Off' &&
        ((n.type === 'att' && (m.mine(n.who) || m.hum)) || (n.type === 'set' && m.mine(n.who)))
      ) {
        const f = m.fl,
          [x, y] = this.P(f.x1, f.y1, f.z1),
          L = m.left() - (m.hum && n.type === 'att' && !m.mine(n.who) ? 0.3 : 0);
        if (L < 0.6 && L > -0.12 && m.pressT === null && !(m.hum && m.hum.j && !m.mine(n.who))) {
          ring(g, x, y, 8, 8, '#fff', 1);
          ring(g, x, y, 8 + Math.max(0, L) * 36, 8 + Math.max(0, L) * 36, L < 0.1 ? '#5BD66B' : '#FFD83A', 2);
        }
      }
      if (b.live && b.z > 4 && m.phase !== 'point') {
        const [x0, y] = this.P(b.x, b.y, b.z),
          x = cl(x0, this.px + 8, this.px + this.w - 8);
        if (y < 2 + this.py) {
          g.fillStyle = '#FFD83A';
          for (let i = 0; i < 5; i++) g.fillRect((x | 0) - i, 30 + this.py + i, i * 2 + 1, 1);
        }
      }
    }
  };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---- end of match: kind = win, loss, out, champ, silver or bronze; star = number of the player in the middle
  const GOLD = ['#8A5A00', '#E5A910', '#FFD83A', '#FFF3B0'],
    MED = { champ: '#FFD83A', silver: '#D5DAE6', bronze: '#D98B4A' };
  const trophy = (g, x, y, s) => {
    x = Math.round(x);
    y = Math.round(y);
    const q = (c, a, b, w, h) => {
      g.fillStyle = c;
      g.fillRect(x + a * s, y + b * s, w * s, h * s);
    };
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
    q(GOLD[0], -5, 0, 10, 0.5);
  };
  SL.View.prototype.play = function (kind, star, big) {
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.scene = { kind, star, big, t: 0, calm, bits: [], boom: 0.6 };
    this.fx = [];
    this.shk = 0;
    const S = FL.sound,
      good = /win|champ|bronze/.test(kind);
    S.play(good ? 'try' : 'bad');
    this.goal = [[], []];
    const h = this.m.homeT || 0;
    if (good) {
      this.rise(h, kind === 'champ' ? 1.2 : 0.95, 0, 99);
      if (kind !== 'champ') S.fan('roar', 0.7, 2.8);
      if (kind === 'champ')
        setTimeout(() => {
          if (this.scene) {
            S.play('try');
            S.fan('try', 1.25);
            this.again = setTimeout(() => {
              if (this.scene) S.fan('roar', 1);
            }, 4200);
          }
        }, 1700);
    } else {
      this.rise(1 - h, 0.5, 0.2, 99);
    }
  };
  SL.View.prototype.drawScene = function (dt) {
    if (!this.bg) this.ground();
    const s = this.scene,
      g = this.g,
      w = this.w,
      m = this.m,
      k = s.kind,
      mid = w / 2,
      amp = s.calm ? 0 : 1;
    s.t += dt;
    const t = s.t,
      happy = /win|champ|bronze/.test(k),
      pod = /champ|silver|bronze/.test(k),
      fl = 118;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    this.clk += dt;
    for (const T of [0, 1]) {
      let q = 0;
      for (const z of this.goal[T]) if (z.at <= this.clk) q = Math.max(q, z.v);
      this.fan[T] += (q - this.fan[T]) * (1 - Math.exp(-dt * (q > this.fan[T] ? 2.2 : 0.5)));
    }
    FL.sound.crowd(happy ? 0.85 : 0.35, 0.6);
    for (let y = 0; y < 2; y++) this.seats(g, y * 40 - 6, amp);
    g.fillStyle = happy ? 'rgba(12,14,34,.25)' : 'rgba(12,14,34,.6)';
    g.fillRect(0, 0, w, fl);
    g.fillStyle = '#14121C';
    g.fillRect(0, fl - 9, w, 9);
    for (let i = 0; i * 46 < w; i++) {
      g.fillStyle = ['#FFFFFF', '#E5A910', '#D8352A', '#1E56B0'][i & 3];
      g.fillRect(i * 46, fl - 8, 46, 7);
    }
    g.fillStyle = css(BU);
    g.fillRect(0, fl, w, H - fl);
    poly(g, OR, [
      [mid - 150, fl + 8],
      [mid + 150, fl + 8],
      [mid + 235, H],
      [mid - 235, H]
    ]);
    bline(g, [mid - 150, fl + 8], [mid + 150, fl + 8], '#fff', 2);
    bline(g, [mid - 150, fl + 8], [mid - 235, H], '#fff', 2);
    bline(g, [mid + 150, fl + 8], [mid + 235, H], '#fff', 2);
    if (!happy && k !== 'silver') {
      g.fillStyle = 'rgba(16,20,48,.38)';
      g.fillRect(0, fl, w, H - fl);
    }
    // two moving lights
    if (k === 'champ' || k === 'silver')
      for (const d of [-1, 1]) {
        const x = mid + d * 150 + Math.sin(t * 1.1 * amp + d) * 30,
          to = k === 'champ' ? mid : mid + 20;
        poly(g, 'rgba(255,244,190,.13)', [
          [x - 4, 0],
          [x + 4, 0],
          [to + 46, 150],
          [to - 46, 150]
        ]);
      }
    const man = (T, p, x, y, z, pose, med) => {
      const lib = p === m.teams[T].six[6],
        kit = lib ? this.lib[T] : this.kits[T],
        im = spr('v', T + '.' + p.num + '.', kit, p.look, p.num, pose, true);
      x = Math.round(x);
      y = Math.round(y);
      g.drawImage(im, x - 30 * z, y - 63 * z, 60 * z, 68 * z);
      if (med) {
        const q = z * (p.look.tall || 1),
          cy = y - Math.round(24 * q);
        g.fillStyle = '#D8352A';
        g.fillRect(x - 3 * z, cy - 3 * z, z, 4 * z);
        g.fillRect(x + 2 * z, cy - 3 * z, z, 4 * z);
        g.fillStyle = '#14121C';
        g.fillRect(x - 3 * z, cy, 6 * z, 5 * z);
        g.fillStyle = med;
        g.fillRect(x - 2 * z, cy + z * 0.5, 4 * z, 4 * z);
      }
    };
    const shade = (x, y, r) => oval(g, x, y, r, r * 0.3, 'rgba(60,20,0,.35)'),
      hop = (i, v = 7, h = 9) => amp * Math.abs(Math.sin(t * v + i * 1.3)) * h,
      order = (T) => {
        const six = m.teams[T].six,
          a = six.filter((_, i) => i !== 5),
          i = a.findIndex((p) => p.num === s.star);
        if (T === 0 && i < 0) {
          const z = six.find((p) => p.num === s.star);
          if (z) a[2] = z;
        }
        const j = a.findIndex((p) => p.num === s.star);
        if (T === 0 && j >= 0) [a[2], a[j]] = [a[j], a[2]];
        return a;
      },
      X = [-2, 2, 0, -1, 1, -3],
      in0 = cl(t / 0.7, 0, 1),
      run = 1 - in0 * in0 * (3 - 2 * in0);
    const block = (x, y, bw, h, n, col) => {
      g.fillStyle = '#14121C';
      g.fillRect(x - bw / 2 - 1, y - 1, bw + 2, h + 2);
      g.fillStyle = '#fff';
      g.fillRect(x - bw / 2, y, bw, h);
      g.fillStyle = col;
      g.fillRect(x - bw / 2, y, bw, 5);
      g.fillStyle = '#14121C';
      const D =
        n === 1 ? ['010', '110', '010', '010', '111'] : n === 2 ? ['110', '001', '010', '100', '111'] : ['110', '001', '010', '001', '110'];
      D.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c === '1') g.fillRect(Math.round(x) - 4 + i * 3, y + 9 + j * 3, 3, 3);
        })
      );
    };
    if (pod) {
      const mine = k === 'champ' ? 1 : k === 'silver' ? 2 : 3,
        up = 6; // my nation stands large on its own step; the others are smaller behind
      if (k === 'silver') {
        const y = 132;
        block(mid + 92, y, 150, 34, 1, MED.champ);
        const O = order(1);
        O.slice(0, 6).forEach((p, i) => man(1, p, mid + 92 + (i - 2.5) * 23, y + 1 - hop(i), 1, 'win', MED.champ));
        trophy(g, mid + 92, y - 52 - hop(0, 3, 4), 1.4);
        const y2 = 172;
        block(mid - 78, y2, 214, 40, 2, MED.silver);
        const A = order(0);
        A.forEach((p, i) => {
          const x = mid - 78 + X[i] * 31;
          man(0, p, x, y2 + 1 + amp * Math.sin(t * 1.6 + i) * 0.8, 1.5, i % 3 === 1 ? 'idle' : 'sad', MED.silver);
        });
      } else {
        const y = 170,
          rise = k === 'champ' ? cl((t - 0.9) / 0.8, 0, 1) : 0,
          A = order(0);
        block(mid, y, k === 'champ' ? 250 : 230, 44, mine, MED[k]);
        const O = [3, 4, 0, 1, 5, 2];
        for (const i of O) {
          const p = A[i];
          if (!p) continue;
          const c = i === 2,
            x = mid + (c ? 0 : X[i] * 36) + (X[i] < 0 ? -1 : 1) * run * 160 * (c ? 0 : 1),
            pose = run > 0.05 && !c ? 'run' + (((t * 11) | 0) % 4) : c && k === 'champ' ? (rise > 0.3 ? 'set' : 'idle') : 'win',
            h = run > 0.05 ? 0 : c && k === 'champ' ? hop(0, 5, rise >= 1 ? 5 : 0) : hop(i);
          man(0, p, x, y + 1 - h, c ? 2 : 1.6, pose, c && k === 'champ' && rise > 0.3 ? 0 : MED[k]);
        }
        if (k === 'champ') {
          const e = rise * rise * (3 - 2 * rise),
            ty = y - 44 - e * 46 - (rise >= 1 ? hop(0, 5, 5) : 0);
          if (rise >= 1 && amp)
            for (let i = 0; i < 12; i++) {
              const a = (i * Math.PI) / 6 + t * 0.7;
              poly(g, 'rgba(255,240,150,.28)', [
                [mid, ty - 14],
                [mid + Math.cos(a) * 62, ty - 14 + Math.sin(a) * 62],
                [mid + Math.cos(a + 0.16) * 62, ty - 14 + Math.sin(a + 0.16) * 62]
              ]);
            }
          trophy(g, mid, ty, 2);
        }
      }
    } else if (k === 'win') {
      const A = order(0);
      for (const i of [3, 4, 5, 0, 1, 2]) {
        const p = A[i];
        if (!p) continue;
        const c = i === 2,
          x = mid + X[i] * 37 + (X[i] < 0 ? -1 : 1) * run * 190,
          h = run > 0.05 ? 0 : hop(i, 7, 12),
          y = i > 2 && i < 5 ? 176 : 184;
        shade(x, y, 16 - h * 0.5);
        man(0, p, x, y - h, c ? 2 : 1.7, run > 0.05 ? 'run' + (((t * 11) | 0) % 4) : 'win');
      }
    } else {
      const O = order(1),
        A = order(0);
      O.forEach((p, i) => {
        const x = mid + 92 + (i - 2.5) * 20,
          h = hop(i, 7, 7);
        shade(x, 140, 8);
        man(1, p, x, 140 - h, 0.95, 'win');
      });
      [3, 4, 0, 1, 2, 5].forEach((i) => {
        const p = A[i];
        if (!p) return;
        const x = mid - 44 + X[i] * 42,
          y = i === 3 || i === 4 ? 176 : 186;
        shade(x, y, 16);
        man(0, p, x, y + amp * Math.sin(t * 1.4 + i) * 0.7, i === 2 ? 2 : 1.7, i === 1 || i === 3 ? 'crouch' : 'sad');
      });
    }
    // paper: a storm for the champions, a little for a normal win, theirs when we lose
    const K = this.kits[k === 'silver' || !happy ? 1 : 0],
      cols = [css(K.j), css(K.t), '#FFD83A', '#FFFFFF'],
      rate = { champ: 95, silver: 34, bronze: 40, win: 26, loss: 5, out: 7 }[k];
    if (amp && s.bits.length < 260)
      for (let n = rate * dt + (s.rem || 0); ; n--) {
        if (n < 1) {
          s.rem = n;
          break;
        }
        s.bits.push({
          x: k === 'silver' || !happy ? mid + 10 + Math.random() * (w / 2) : Math.random() * w,
          y: -4,
          v: 26 + Math.random() * 34,
          p: Math.random() * 6,
          c: cols[(Math.random() * 4) | 0]
        });
      }
    if (k === 'champ' && amp) {
      s.boom -= dt;
      if (s.boom < 0) {
        s.boom = 0.75 + Math.random() * 0.5;
        const x = 40 + Math.random() * (w - 80),
          y = 46 + Math.random() * 36,
          c = cols[(Math.random() * 4) | 0];
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * 6.28,
            v = 46 + Math.random() * 22;
          this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 0.9, c });
        }
        if (s.t < 7 && Math.random() < 0.6) FL.sound.play('kick');
      }
    }
    this.fx = this.fx.filter((q) => (q.t += dt) < q.d);
    for (const q of this.fx) {
      q.x += (q.vx || 0) * dt;
      q.y += (q.vy || 0) * dt;
      q.vy = (q.vy || 0) + 36 * dt;
      if (q.t < q.d * 0.7 || ((q.t * 20) | 0) % 2) {
        g.fillStyle = q.c || '#fff';
        g.fillRect(q.x | 0, q.y | 0, 2, 2);
      }
    }
    s.bits = s.bits.filter((b) => b.y < H + 4);
    for (const b of s.bits) {
      b.y += b.v * dt;
      const a = Math.sin(t * 5 + b.p);
      g.fillStyle = b.c;
      g.fillRect((b.x + Math.sin(t * 2 + b.p) * 6) | 0, b.y | 0, a > 0 ? 3 : 2, a > 0.4 || a < -0.4 ? 2 : 1);
    }
  };
  SL.K = { S, B, poly, bline, oval, post, spr, ballTex, canvas, css, kr, REF, cl, H, PH, PAD, PM, SZ, star }; // for js/show.js
  // pictures for the menus
  SL.portrait = (c, kit, look, num, pose = 'idle', front = true) => {
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.imageSmoothingEnabled = false;
    const im = back(kr(kit), { ...look, num }, pose, front),
      [t, g] = canvas(FW, FH);
    im.blit(g, 0, 0);
    x.drawImage(t, 0, 0, c.width, c.height);
  };
  SL.six = (c, kit, six) => {
    const g = c.getContext('2d'),
      K = kr(kit),
      L = { j: K.t, t: K.j, s: K.s, k: K.k };
    g.imageSmoothingEnabled = false;
    g.fillStyle = css(BU);
    g.fillRect(0, 0, 250, 146);
    const f = [
        [42, 34],
        [208, 34],
        [236, 140],
        [14, 140]
      ],
      m = (u) => [
        [42 - 28 * u, 34 + 106 * u],
        [208 + 28 * u, 34 + 106 * u]
      ];
    poly(g, OR, f);
    poly(g, '#F7A04F', [f[0], f[1], m(0.42)[1], m(0.42)[0]]);
    grain(g, 0, 60, 250, 80);
    for (const u of [0, 0.42, 1]) bline(g, ...m(u), '#fff', 2);
    bline(g, f[0], f[3], '#fff', 2);
    bline(g, f[1], f[2], '#fff', 2);
    g.fillStyle = 'rgba(20,18,28,.55)';
    for (let x = 36; x <= 214; x += 5) g.fillRect(x, 8, 1, 16);
    for (let y = 8; y < 25; y += 5) g.fillRect(36, y, 178, 1);
    g.fillStyle = '#14121C';
    g.fillRect(34, 4, 182, 5);
    g.fillStyle = '#fff';
    g.fillRect(34, 5, 182, 3);
    post(g, 33, 34, 31);
    post(g, 216, 34, 31);
    six.forEach(([p, x, y, lib]) => {
      oval(g, x, y, 12, 4, 'rgba(90,30,0,.35)');
      const [t, q] = canvas(FW, FH);
      back(lib ? L : K, { ...p.look, num: p.num }, 'ready', false).blit(q, 0, 0);
      g.drawImage(t, x - 30, y - 63);
    });
  };
  SL.camPic = (c, cam, kits, teams) => {
    const v = Object.create(SL.View.prototype);
    v.c = c;
    v.g = c.getContext('2d');
    v.w = 422;
    c.width = 422;
    c.height = H;
    v.fx = [];
    v.fl = [];
    v.shk = 0;
    v.fan = [0, 0];
    v.goal = [[], []];
    v.trail = [];
    const m = new SL.Match({ teams, seed: 5, sim: true });
    let i = 0;
    while (i++ < 4000 && !(m.phase === 'rally' && m.n.type === 'att' && m.n.t === 0 && m.left() < 0.12)) m.step(1 / 60, {});
    m.human = true;
    const keep = cache,
      o = FL.sound.crowd;
    v.start(m, kits, { camera: cam, shake: 'Off', flash: 'Off', ring: 'Off' });
    FL.sound.crowd = () => {};
    v.draw(0);
    FL.sound.crowd = o;
    cache = keep;
  };
})();
