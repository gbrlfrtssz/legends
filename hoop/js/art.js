// The court, the players and the show, on top of the Footy Legends pixel kit
(() => {
  const { Px, SKIN, HAIR, OUT, dk, lt, canvas, css } = FL.px,
    HR = [...HAIR],
    hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  HR[2] = [205, 150, 70];
  const SK = [SKIN[0], SKIN[1], hx('#7E4C2F'), hx('#573321')],
    { L, W: WD, HX, RIM } = HL.COURT,
    INK = '#14121C',
    OR = '#F0641E';
  const kr = (k) => ({ j: hx(k.j), t: hx(k.t), s: hx(k.s), k: hx(k.k || '#FFFFFF') }),
    rgba = (h, a) => `rgba(${hx(h).join()},${a})`,
    dh = (h, f) => css(dk(hx(h), f));
  // joints on the side view: h head, n neck, p pelvis, fa/ba arms [elbow, hand], fl/bl legs [knee, foot]
  const S = {
    idle: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [25, 21],
        [27, 26]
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
    dribble: {
      h: [26, 11],
      n: [23, 17],
      p: [19, 27],
      fa: [
        [29, 23],
        [32, 27]
      ],
      ba: [
        [18, 23],
        [23, 27]
      ],
      fl: [
        [26, 32],
        [26, 39]
      ],
      bl: [
        [16, 33],
        [12, 39]
      ]
    },
    guard: {
      h: [25, 12],
      n: [22, 18],
      p: [18, 28],
      fa: [
        [29, 18],
        [35, 13]
      ],
      ba: [
        [26, 25],
        [33, 28]
      ],
      fl: [
        [26, 32],
        [27, 39]
      ],
      bl: [
        [15, 33],
        [10, 39]
      ]
    },
    gather: {
      h: [25, 14],
      n: [22, 20],
      p: [18, 29],
      fa: [
        [28, 26],
        [31, 23]
      ],
      ba: [
        [26, 27],
        [30, 25]
      ],
      fl: [
        [26, 32],
        [23, 39]
      ],
      bl: [
        [17, 34],
        [14, 39]
      ]
    },
    shoot: {
      h: [22, 9],
      n: [21, 15],
      p: [20, 26],
      fa: [
        [29, 10],
        [27, 1]
      ],
      ba: [
        [26, 9],
        [22, 2]
      ],
      fl: [
        [23, 33],
        [21, 40]
      ],
      bl: [
        [18, 33],
        [16, 40]
      ]
    },
    follow: {
      h: [22, 9],
      n: [21, 15],
      p: [20, 26],
      fa: [
        [28, 7],
        [33, 0]
      ],
      ba: [
        [26, 12],
        [27, 4]
      ],
      fl: [
        [23, 33],
        [21, 40]
      ],
      bl: [
        [18, 33],
        [16, 40]
      ]
    },
    pass: {
      h: [25, 10],
      n: [22, 16],
      p: [19, 26],
      fa: [
        [31, 18],
        [39, 17]
      ],
      ba: [
        [29, 20],
        [38, 19]
      ],
      fl: [
        [28, 31],
        [31, 39]
      ],
      bl: [
        [15, 33],
        [9, 39]
      ]
    },
    layup: {
      h: [24, 8],
      n: [22, 14],
      p: [19, 24],
      fa: [
        [29, 8],
        [32, -2]
      ],
      ba: [
        [19, 19],
        [24, 23]
      ],
      fl: [
        [27, 26],
        [23, 33]
      ],
      bl: [
        [16, 31],
        [11, 38]
      ]
    },
    dunk0: {
      h: [24, 9],
      n: [22, 15],
      p: [18, 25],
      fa: [
        [27, 6],
        [31, -4]
      ],
      ba: [
        [15, 19],
        [11, 14]
      ],
      fl: [
        [27, 25],
        [22, 31]
      ],
      bl: [
        [13, 30],
        [6, 35]
      ]
    },
    dunk1: {
      h: [23, 9],
      n: [22, 15],
      p: [18, 25],
      fa: [
        [28, 7],
        [31, -3]
      ],
      ba: [
        [25, 6],
        [27, -4]
      ],
      fl: [
        [25, 27],
        [18, 33]
      ],
      bl: [
        [21, 30],
        [13, 35]
      ]
    },
    dunk2: {
      h: [25, 10],
      n: [22, 16],
      p: [19, 26],
      fa: [
        [17, 8],
        [11, 1]
      ],
      ba: [
        [29, 12],
        [34, 7]
      ],
      fl: [
        [28, 26],
        [24, 33]
      ],
      bl: [
        [13, 31],
        [5, 33]
      ]
    },
    hang: {
      h: [20, 10],
      n: [21, 15],
      p: [19, 26],
      fa: [
        [27, 7],
        [31, -4]
      ],
      ba: [
        [25, 6],
        [28, -4]
      ],
      fl: [
        [26, 30],
        [30, 36]
      ],
      bl: [
        [23, 31],
        [26, 38]
      ]
    },
    block: {
      h: [23, 10],
      n: [21, 16],
      p: [19, 27],
      fa: [
        [28, 7],
        [33, -3]
      ],
      ba: [
        [17, 20],
        [13, 15]
      ],
      fl: [
        [22, 34],
        [18, 41]
      ],
      bl: [
        [16, 33],
        [11, 39]
      ]
    },
    reb: {
      h: [22, 9],
      n: [21, 16],
      p: [20, 27],
      fa: [
        [27, 8],
        [27, -3]
      ],
      ba: [
        [23, 7],
        [23, -4]
      ],
      fl: [
        [22, 34],
        [19, 41]
      ],
      bl: [
        [17, 33],
        [13, 40]
      ]
    },
    steal: {
      h: [30, 15],
      n: [26, 20],
      p: [18, 28],
      fa: [
        [34, 23],
        [42, 24]
      ],
      ba: [
        [22, 27],
        [17, 31]
      ],
      fl: [
        [29, 32],
        [33, 39]
      ],
      bl: [
        [12, 33],
        [5, 38]
      ]
    },
    shove: {
      h: [27, 11],
      n: [24, 17],
      p: [18, 27],
      fa: [
        [32, 18],
        [41, 16]
      ],
      ba: [
        [31, 20],
        [40, 20]
      ],
      fl: [
        [29, 31],
        [31, 39]
      ],
      bl: [
        [12, 33],
        [6, 39]
      ]
    },
    cross: {
      h: [27, 13],
      n: [23, 19],
      p: [18, 28],
      fa: [
        [24, 27],
        [28, 33]
      ],
      ba: [
        [28, 24],
        [34, 28]
      ],
      fl: [
        [28, 32],
        [33, 39]
      ],
      bl: [
        [13, 33],
        [8, 39]
      ]
    },
    slip: {
      h: [16, 13],
      n: [18, 19],
      p: [21, 29],
      fa: [
        [26, 16],
        [33, 13]
      ],
      ba: [
        [12, 22],
        [7, 17]
      ],
      fl: [
        [29, 31],
        [36, 36]
      ],
      bl: [
        [19, 35],
        [15, 39]
      ]
    },
    fall: {
      h: [8, 30],
      n: [13, 32],
      p: [23, 36],
      fa: [
        [17, 27],
        [23, 24]
      ],
      ba: [
        [10, 37],
        [5, 39]
      ],
      fl: [
        [31, 30],
        [38, 35]
      ],
      bl: [
        [32, 37],
        [40, 39]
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
    flex: {
      h: [23, 9],
      n: [22, 15],
      p: [21, 26],
      fa: [
        [31, 17],
        [29, 9]
      ],
      ba: [
        [13, 17],
        [15, 9]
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
  for (const [o, k, d] of [
    [S, 'guard', 2],
    [S, 'dribble', 1]
  ]) {
    const q = o[k];
    q.h[1] -= d;
    q.n[1] -= d;
    q.p[1] -= d - 1;
    for (const a of ['fa', 'ba']) for (const j of q[a]) j[1] -= d - 1;
  } // upright enough for the height to show
  for (let i = 0; i < 4; i++)
    S['drib' + i] = {
      ...S['run' + i],
      fa: [
        [30, 21],
        [34, 26]
      ]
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
    dribble: {
      h: [19, 11],
      n: [19, 17],
      p: [19, 27],
      la: [
        [11, 22],
        [13, 27]
      ],
      ra: [
        [27, 23],
        [30, 28]
      ],
      ll: [
        [14, 33],
        [12, 39]
      ],
      rl: [
        [24, 33],
        [26, 39]
      ]
    },
    guard: {
      h: [19, 12],
      n: [19, 18],
      p: [19, 28],
      la: [
        [9, 20],
        [3, 14]
      ],
      ra: [
        [29, 20],
        [35, 14]
      ],
      ll: [
        [12, 33],
        [9, 39]
      ],
      rl: [
        [26, 33],
        [29, 39]
      ]
    },
    gather: {
      h: [19, 15],
      n: [19, 20],
      p: [19, 29],
      la: [
        [12, 26],
        [18, 28]
      ],
      ra: [
        [26, 26],
        [21, 28]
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
    shoot: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [12, 10],
        [17, 2]
      ],
      ra: [
        [26, 9],
        [22, 0]
      ],
      ll: [
        [16, 33],
        [16, 40]
      ],
      rl: [
        [22, 33],
        [22, 40]
      ]
    },
    follow: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [12, 13],
        [14, 5]
      ],
      ra: [
        [25, 7],
        [23, -3]
      ],
      ll: [
        [16, 33],
        [16, 40]
      ],
      rl: [
        [22, 33],
        [22, 40]
      ]
    },
    pass: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 19],
        [14, 14]
      ],
      ra: [
        [27, 19],
        [24, 14]
      ],
      ll: [
        [15, 33],
        [13, 39]
      ],
      rl: [
        [24, 33],
        [27, 39]
      ]
    },
    layup: {
      h: [18, 8],
      n: [19, 14],
      p: [19, 25],
      la: [
        [11, 19],
        [14, 23]
      ],
      ra: [
        [26, 7],
        [25, -3]
      ],
      ll: [
        [15, 32],
        [14, 38]
      ],
      rl: [
        [25, 28],
        [23, 34]
      ]
    },
    hang: {
      h: [19, 11],
      n: [19, 16],
      p: [19, 27],
      la: [
        [12, 7],
        [13, -4]
      ],
      ra: [
        [26, 7],
        [25, -4]
      ],
      ll: [
        [13, 32],
        [9, 37]
      ],
      rl: [
        [25, 32],
        [28, 37]
      ]
    },
    block: {
      h: [18, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 19],
        [7, 14]
      ],
      ra: [
        [26, 6],
        [27, -5]
      ],
      ll: [
        [16, 34],
        [15, 41]
      ],
      rl: [
        [22, 34],
        [24, 41]
      ]
    },
    reb: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [12, 7],
        [15, -4]
      ],
      ra: [
        [26, 7],
        [23, -4]
      ],
      ll: [
        [16, 34],
        [14, 41]
      ],
      rl: [
        [22, 34],
        [24, 41]
      ]
    },
    steal: {
      h: [23, 15],
      n: [22, 20],
      p: [18, 28],
      la: [
        [13, 25],
        [9, 29]
      ],
      ra: [
        [31, 23],
        [38, 23]
      ],
      ll: [
        [11, 33],
        [6, 39]
      ],
      rl: [
        [26, 33],
        [30, 39]
      ]
    },
    slip: {
      h: [15, 13],
      n: [17, 19],
      p: [20, 29],
      la: [
        [9, 22],
        [4, 17]
      ],
      ra: [
        [26, 17],
        [33, 13]
      ],
      ll: [
        [14, 35],
        [10, 39]
      ],
      rl: [
        [28, 32],
        [34, 37]
      ]
    },
    fall: {
      h: [8, 31],
      n: [13, 32],
      p: [23, 35],
      la: [
        [10, 37],
        [5, 39]
      ],
      ra: [
        [17, 27],
        [22, 23]
      ],
      ll: [
        [31, 37],
        [39, 39]
      ],
      rl: [
        [31, 31],
        [38, 34]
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
    flex: {
      h: [19, 9],
      n: [19, 15],
      p: [19, 26],
      la: [
        [9, 17],
        [11, 8]
      ],
      ra: [
        [29, 17],
        [27, 8]
      ],
      ll: [
        [14, 32],
        [12, 39]
      ],
      rl: [
        [24, 32],
        [26, 39]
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
  {
    const q = B.guard;
    q.h[1] -= 2;
    q.n[1] -= 2;
    q.p[1] -= 1;
    for (const a of ['la', 'ra']) for (const j of q[a]) j[1] -= 1;
  }
  Object.assign(B, {
    cross: B.dribble,
    shove: B.pass,
    dunk0: {
      ...B.layup,
      ra: [
        [27, 6],
        [28, -5]
      ]
    },
    dunk1: B.hang,
    dunk2: {
      ...B.layup,
      ra: [
        [29, 9],
        [33, 0]
      ],
      ll: [
        [12, 31],
        [7, 35]
      ]
    }
  });
  for (let i = 0; i < 4; i++)
    B['drib' + i] = {
      ...B['run' + i],
      ra: [
        [27, 22],
        [30, 27]
      ]
    };
  // celebrations, tired legs, new dunks, a fadeaway, dribble moves, the bench
  Object.assign(S, {
    three: {
      ...S.idle,
      fa: [
        [30, 15],
        [32, 7]
      ]
    },
    cold: {
      ...S.idle,
      h: [23, 10],
      fa: [
        [29, 21],
        [20, 18]
      ],
      ba: [
        [15, 22],
        [26, 20]
      ]
    },
    chest: {
      ...S.idle,
      fa: [
        [30, 20],
        [23, 19]
      ]
    },
    chest1: {
      ...S.idle,
      h: [22, 8],
      fa: [
        [31, 17],
        [29, 12]
      ]
    },
    point: {
      ...S.idle,
      fa: [
        [30, 13],
        [37, 7]
      ]
    },
    sleep: {
      ...S.idle,
      h: [24, 11],
      fa: [
        [30, 18],
        [26, 14]
      ],
      ba: [
        [27, 20],
        [24, 15]
      ]
    },
    five: {
      ...S.idle,
      fa: [
        [30, 9],
        [36, 1]
      ]
    },
    tired: {
      h: [28, 17],
      n: [25, 20],
      p: [18, 27],
      fa: [
        [29, 26],
        [26, 32]
      ],
      ba: [
        [23, 27],
        [19, 32]
      ],
      fl: S.idle.fl,
      bl: S.idle.bl
    },
    dive: {
      h: [35, 28],
      n: [30, 30],
      p: [19, 33],
      fa: [
        [36, 32],
        [43, 32]
      ],
      ba: [
        [34, 35],
        [41, 35]
      ],
      fl: [
        [12, 33],
        [5, 31]
      ],
      bl: [
        [12, 36],
        [4, 37]
      ]
    },
    wm0: {
      ...S.dunk0,
      fa: [
        [31, 19],
        [34, 24]
      ]
    },
    wm1: {
      ...S.dunk0,
      fa: [
        [14, 21],
        [9, 25]
      ],
      ba: [
        [28, 18],
        [32, 14]
      ]
    },
    wm2: {
      ...S.dunk0,
      fa: [
        [14, 11],
        [8, 5]
      ],
      ba: [
        [28, 16],
        [33, 11]
      ]
    },
    btl: {
      ...S.dunk0,
      h: [25, 11],
      fa: [
        [27, 25],
        [25, 33]
      ],
      ba: [
        [15, 22],
        [20, 30]
      ],
      fl: [
        [31, 24],
        [33, 32]
      ],
      bl: [
        [14, 31],
        [6, 33]
      ]
    },
    fade: {
      h: [18, 10],
      n: [18, 16],
      p: [20, 27],
      fa: [
        [26, 10],
        [24, 1]
      ],
      ba: [
        [23, 10],
        [20, 2]
      ],
      fl: [
        [27, 31],
        [32, 36]
      ],
      bl: [
        [20, 34],
        [18, 41]
      ]
    },
    btb: {
      ...S.cross,
      fa: [
        [19, 25],
        [12, 30]
      ],
      ba: [
        [14, 25],
        [8, 29]
      ]
    },
    spin: {
      ...S.dribble,
      fa: [
        [26, 24],
        [29, 29]
      ]
    },
    sit: {
      ...S.idle,
      p: [19, 30],
      h: [21, 14],
      n: [20, 20],
      fl: [
        [28, 31],
        [28, 39]
      ],
      bl: [
        [26, 31],
        [25, 39]
      ]
    },
    snap: {
      ...S.gather,
      fa: [
        [29, 18],
        [29, 14]
      ],
      ba: [
        [29, 20],
        [28, 15]
      ]
    }
  });
  S.tired1 = { ...S.tired, h: [28, 18], n: [25, 21] };
  Object.assign(B, {
    three: {
      ...B.idle,
      ra: [
        [28, 14],
        [29, 5]
      ]
    },
    cold: {
      ...B.idle,
      la: [
        [11, 21],
        [23, 20]
      ],
      ra: [
        [27, 22],
        [15, 19]
      ]
    },
    chest: {
      ...B.idle,
      ra: [
        [28, 21],
        [20, 20]
      ]
    },
    chest1: {
      ...B.idle,
      ra: [
        [29, 17],
        [26, 12]
      ]
    },
    point: {
      ...B.idle,
      ra: [
        [29, 9],
        [31, 0]
      ]
    },
    sleep: {
      ...B.idle,
      h: [20, 11],
      la: [
        [12, 19],
        [17, 15]
      ],
      ra: [
        [27, 19],
        [22, 15]
      ]
    },
    five: {
      ...B.idle,
      ra: [
        [28, 8],
        [31, 0]
      ]
    },
    tired: {
      ...B.gather,
      h: [19, 17],
      n: [19, 20],
      p: [19, 28],
      la: [
        [11, 26],
        [14, 33]
      ],
      ra: [
        [27, 26],
        [24, 33]
      ]
    },
    dive: B.fall,
    wm0: {
      ...B.layup,
      ra: [
        [29, 19],
        [31, 24]
      ]
    },
    wm1: {
      ...B.layup,
      ra: [
        [30, 18],
        [35, 21]
      ]
    },
    wm2: {
      ...B.layup,
      ra: [
        [30, 10],
        [33, 3]
      ]
    },
    btl: {
      ...B.layup,
      ra: [
        [24, 26],
        [19, 33]
      ],
      ll: [
        [12, 29],
        [7, 33]
      ],
      rl: [
        [28, 28],
        [30, 34]
      ]
    },
    fade: B.shoot,
    btb: B.dribble,
    spin: B.dribble,
    sit: {
      ...B.idle,
      h: [19, 14],
      n: [19, 20],
      p: [19, 30],
      la: [
        [12, 25],
        [13, 30]
      ],
      ra: [
        [26, 25],
        [25, 30]
      ],
      ll: [
        [14, 31],
        [13, 39]
      ],
      rl: [
        [24, 31],
        [25, 39]
      ]
    },
    snap: B.gather
  });
  B.tired1 = { ...B.tired, h: [19, 18] };
  for (const k of ['three', 'cold', 'chest', 'flex', 'point', 'sleep'])
    for (let i = 0; i < 4; i++) {
      const mv = (a) => a.map(([x, y]) => [x + 2, y]);
      S[k + '@' + i] = { ...S['run' + i], fa: mv(S[k].fa), ba: mv(S[k].ba) };
      B[k + '@' + i] = { ...B['run' + i], la: B[k].la, ra: B[k].ra };
    }
  const FW = 60,
    FH = 72,
    OY = 24,
    DG = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71122', '75757', '75717'];
  // a sprite stands exactly in proportion to the real height: 199 cm is 37 pixels from sole to crown, and only the limbs and the body stretch
  const PX = 37 / 199,
    tallOf = (l) => ((l.cm || 199) * PX - 7) / 30;
  const off = (f, ox) => (a) => [a[0] + ox, 39 - (39 - a[1]) * f + OY],
    lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const hairTop = (im, x, y, st, hr, front) => {
    if (st === 'b') return;
    if (st === 'a') {
      im.disc(x, y - 4, 6, 4, hr);
      if (!front) im.disc(x - 3, y - 1, 3, 4, hr);
      return;
    }
    im.rect(x - 4, y - 5, x + 3, y - 3, hr);
    im.rect(x - 3, y - 5, x + 2, y - 5, lt(hr, 0.18));
  };
  const side = (kit, l, pose) => {
    const im = new Px(FW, FH),
      q = S[pose] || S.idle,
      o = off(tallOf(l), 8),
      sk = SK[l.skin],
      hr = HR[l.hair],
      { n, p } = q,
      b = l.bulk || 0;
    const arm = (k, s) => {
      const [e, h] = q[k],
        sh = [n[0] + (k === 'fa' ? 1 : -1), n[1] + 2],
        c = s ? dk(sk, 0.8) : sk;
      im.line(o(sh), o(e), c, 3.2 + b * 0.6);
      im.line(o(e), o(h), l.sleeve && !s ? kit.t : c, 3);
      if (l.sleeve && !s) im.disc(...o(h), 1, 1, c);
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        d = (c) => (s ? dk(c, 0.75) : c);
      im.line(o(kn), o(f), d(sk), 3 + b * 0.5);
      im.line(o([(kn[0] + f[0] * 2) / 3, (kn[1] + f[1] * 2) / 3]), o(f), d(kit.k), 3);
      im.line(o(p), o(kn), d(kit.s), 5.4 + b * 0.5);
      im.line(o([kn[0] - 1.5, kn[1] - 1]), o([kn[0] + 1.5, kn[1] - 1]), d(kit.t), 1.4);
      const [x, y] = o(f);
      im.rect(x - 2, y, x + 3, y + 2, s ? dk(l.shoe, 0.75) : l.shoe);
      im.rect(x - 2, y + 2, x + 3, y + 2, s ? [180, 180, 180] : [250, 250, 250]);
    };
    arm('ba', 1);
    leg('bl', 1);
    leg('fl', 0);
    const N = o(n),
      Q = o(p);
    im.disc(N[0], N[1], 2.4, 2, sk);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      im.disc(N[0] + (Q[0] - N[0]) * t, N[1] + 2 + (Q[1] - N[1] - 2) * t, 4.2 - 0.6 * t + b * 1.15, 2, kit.j);
    }
    im.line([N[0] - 1, N[1] + 3], [Q[0] - 1, Q[1]], kit.t, 1.5);
    const [x, y] = o(q.h).map(Math.round);
    if (l.style === 'd') {
      im.line([x - 4, y - 2], [x - 6, y + 5], hr, 2.4);
      im.line([x - 2, y - 2], [x - 4, y + 6], dk(hr, 0.8), 2);
    }
    if (l.style === 'l') im.line([x - 4, y - 3], [x - 5, y + 5], hr, 3);
    im.rect(x - 4, y - 3, x + 4, y + 3, sk);
    im.rect(x - 3, y - 4, x + 3, y + 4, sk);
    im.rect(x - 3, y + 3, x + 1, y + 4, dk(sk, 0.85));
    if (l.style !== 'b') {
      hairTop(im, x, y, l.style, hr);
      im.rect(x - 5, y - 4, x - 3, y + (l.style === 's' ? 0 : 1), hr);
    }
    if (l.beard) {
      im.rect(x - 1, y + 2, x + 4, y + 4, hr);
      im.rect(x - 2, y + 1, x - 1, y + 3, hr);
    }
    if (l.band) im.rect(x - 5, y - 3, x + 4, y - 2, kit.t);
    im.rect(x + 1, y - 1, x + 2, y, [255, 255, 255]);
    im.rect(x + 2, y - 1, x + 2, y, OUT);
    arm('fa', 0);
    if (/^three/.test(pose)) {
      const [X, Y] = o(q.fa[1]);
      for (const i of [-2, 0, 2]) im.line([X + i * 0.6, Y - 1], [X + i, Y - 4], sk, 1);
    }
    return im.outline();
  };
  const back = (kit, l, pose, front) => {
    const im = new Px(FW, FH),
      q = B[pose] || B.idle,
      o = off(tallOf(l), 11),
      sk = SK[l.skin],
      hr = HR[l.hair],
      { n, p } = q,
      b = l.bulk || 0;
    const arm = (k, s) => {
      let [e, h] = q[k];
      e = [e[0] + s * b * 1.3, e[1]];
      h = [h[0] + s * b * 1.3, h[1]];
      const sh = [n[0] + s * (5 + b * 1.3), n[1] + 2];
      im.line(o(sh), o(e), sk, 3.2 + b * 0.8);
      im.line(o(e), o(h), l.sleeve && s > 0 ? kit.t : sk, 3);
      if (l.sleeve && s > 0) im.disc(...o(h), 1, 1, sk);
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        hip = [p[0] + s * 3, p[1]];
      im.line(o(kn), o(f), sk, 3 + b * 0.5);
      im.line(o([(kn[0] + f[0] * 2) / 3, (kn[1] + f[1] * 2) / 3]), o(f), kit.k, 3);
      im.line(o(hip), o(kn), kit.s, 5.6 + b * 0.5);
      im.line(o([kn[0] - 1.5, kn[1] - 1]), o([kn[0] + 1.5, kn[1] - 1]), kit.t, 1.4);
      const [x, y] = o(f);
      im.rect(x - 2, y - 1, x + 1, y + 1, l.shoe);
      im.rect(x - 2, y + 1, x + 1, y + 1, [250, 250, 250]);
    };
    leg('ll', -1);
    leg('rl', 1);
    if (!front) {
      arm('la', -1);
      arm('ra', 1);
    }
    const N = o(n),
      Q = o(p);
    im.disc(N[0], N[1], 2.6, 2, sk);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      im.disc(N[0] + (Q[0] - N[0]) * t, N[1] + 2 + (Q[1] - N[1] - 2) * t, 5.5 - 0.9 * t + b * 1.35, 2, kit.j);
    }
    for (const s of [-1, 1]) im.line([N[0] + s * (5 + b), N[1] + 5], [Q[0] + s * (4.4 + b), Q[1]], kit.t, 1.2);
    const nc = lum(kit.j) > 150 ? (lum(kit.t) < 130 ? kit.t : OUT) : lum(kit.t) > 170 ? kit.t : [255, 255, 255],
      s = String(l.num);
    if (pose !== 'fall') {
      let X = Math.round(N[0]) - (s.length > 1 ? 3 : 1);
      const Y = Math.round(N[1]) + 4;
      for (const ch of s) {
        [...DG[+ch]].forEach((r, j) => {
          for (let i = 0; i < 3; i++) if (+r & (4 >> i)) im.set(X + i, Y + j, nc);
        });
        X += 4;
      }
    }
    const [x, y] = o(q.h).map(Math.round);
    if (l.style === 'l') im.rect(x - 5, y - 3, x + 5, y + 5, hr);
    if (l.style === 'd') for (const i of [-5, -3, 3, 5]) im.line([x + i, y - 2], [x + i, y + 5], hr, 1.6);
    if (l.style === 'a') im.disc(x, y - 3, 6.4, 5, hr);
    im.rect(x - 4, y - 3, x + 4, y + 3, sk);
    im.rect(x - 3, y - 4, x + 3, y + 4, sk);
    if (front) {
      if (l.style !== 'b') {
        im.rect(x - 4, y - 5, x + 4, y - 3, hr);
        im.rect(x - 4, y - 3, x - 4, y - 1, hr);
        im.rect(x + 4, y - 3, x + 4, y - 1, hr);
      }
      if (l.beard) {
        im.rect(x - 4, y + 2, x + 4, y + 4, hr);
        im.rect(x - 1, y + 2, x + 1, y + 2, dk(sk, 0.7));
      }
      im.rect(x - 2, y - 1, x - 2, y, OUT);
      im.rect(x + 2, y - 1, x + 2, y, OUT);
      if (l.band) im.rect(x - 4, y - 3, x + 4, y - 2, kit.t);
      arm('la', -1);
      arm('ra', 1);
    } else {
      if (l.style !== 'b') {
        im.rect(x - 4, y - 5, x + 4, y + 1, hr);
        im.rect(x - 3, y + 1, x + 3, y + 2, hr);
        im.rect(x - 3, y - 5, x + 2, y - 5, lt(hr, 0.18));
        if (l.style === 'd') for (const i of [-3, 0, 3]) im.rect(x + i, y, x + i, y + 6, dk(hr, 0.85));
        if (l.style === 'l') im.rect(x - 4, y, x + 4, y + 5, hr);
      }
      if (l.band) im.rect(x - 4, y - 3, x + 4, y - 2, kit.t);
    }
    return im.outline();
  };
  const SHOE = [
    [240, 240, 240],
    [30, 28, 38],
    [216, 53, 42],
    [40, 90, 200]
  ];
  let cache = {};
  const lk = (p, kit) => ({ ...p.look, cm: p.cm, num: p.num, shoe: p.shoe || (p.shoe = SHOE[HL.hash(p.name) % 4]) });
  const spr = (v, id, kit, p, pose, front) => {
    const k = v + id + pose + (front ? 1 : 0);
    if (!cache[k]) {
      const [c, x] = canvas(FW, FH);
      (v === 's' ? side(kit, lk(p), pose) : back(kit, lk(p), pose, front)).blit(x, 0, 0);
      cache[k] = c;
    }
    return cache[k];
  };
  const balls = {},
    ballTex = (rot, r, hot) => {
      const k = rot + '.' + r + (hot || '');
      if (!balls[k]) {
        const w = r * 2 + 5,
          [c, x] = canvas(w, w),
          im = new Px(w, w),
          m = (w - 1) / 2,
          a = (rot * Math.PI) / 4,
          C = hot ? [255, 120, 20] : [226, 104, 34];
        im.disc(m, m, r, r, C);
        for (let i = 0; i < w * w; i++)
          if (im.d[i]) {
            const X = (i % w) - m,
              Y = ((i / w) | 0) - m,
              u = X * Math.cos(a) + Y * Math.sin(a),
              v = -X * Math.sin(a) + Y * Math.cos(a);
            if (Math.abs(u) < 0.5 || (r > 3 && Math.abs(v) < 0.5)) im.d[i] = dk(C, 0.42);
            else if (X + Y < -r * 0.8) im.d[i] = lt(im.d[i], hot ? 0.7 : 0.35);
          }
        im.outline().blit(x, 0, 0);
        balls[k] = c;
      }
      return balls[k];
    };
  const poly = (g, c, l) => {
    g.fillStyle = typeof c === 'string' ? c : css(c);
    g.beginPath();
    l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  const bline = (g, a, b, c, w) => {
    const n = Math.min(900, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))) || 1;
    g.fillStyle = c;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n),
        y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
      if (y > -20 && y < 330) g.fillRect(x, y, w, w);
    }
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
      [w + 2, INK],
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
      [7, INK, -2],
      [5, c, 0]
    ]) {
      g.fillStyle = q;
      for (let i = 0; i < r; i++) g.fillRect(x - (r - i), y + d + i, (r - i) * 2, 1);
    }
  };
  const star = (g, x, y, r) => {
    for (const [R, c] of [
      [r + 2, INK],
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
  // H is the height of the closing scenes, HH of the game itself: the same sprites on a taller picture leave more court around them
  const H = 195,
    HH = 240,
    WB = 104,
    XS = 22,
    SZ = 19,
    DY = 7.3,
    Y0 = 117,
    SH = 3.2,
    PAD = 160,
    WW = L * XS + PAD * 2,
    FO = 380,
    CX = 1.14,
    CH = 6.75,
    HZ = 5,
    BACK = 12.6;
  // ---- the floor of an arena, in any projection
  const floor = (g, V, P, det) => {
    const q = (a, b, c, d) => [P(a, c), P(b, c), P(b, d), P(a, d)],
      wood = V.wood;
    poly(g, V.apron, q(-4, L + 4, -1.9, WD + 6));
    poly(g, wood, q(0, L, 0, WD));
    const lin = 'rgba(80,35,5,.13)',
      w = det ? 1 : 1;
    if (V.pat === 'parquet') {
      const s = det ? 1.5 : 2.5;
      for (let i = 0; i * s < L; i++)
        for (let j = 0; j * s < WD; j++)
          if ((i + j) % 2) poly(g, 'rgba(120,60,15,.17)', q(i * s, Math.min(L, i * s + s), j * s, Math.min(WD, j * s + s)));
    } else if (V.pat === 'herring') {
      for (let j = 0; j < WD; j += 1)
        for (let i = (j % 2) * 1; i < L; i += 2)
          poly(g, 'rgba(70,55,40,.15)', [
            P(i, j),
            P(Math.min(L, i + 1), j),
            P(Math.min(L, i + 2), Math.min(WD, j + 1)),
            P(Math.min(L, i + 1), Math.min(WD, j + 1))
          ]);
    } else if (det) {
      const r = FL.rng(4);
      g.fillStyle = lin;
      for (let j = 0; j < WD; j += 0.5)
        for (let i = r() * 3; i < L; i += 1.5 + r() * 3) {
          const [x, y] = P(i, j);
          g.fillRect(x | 0, y | 0, (10 + r() * 24) | 0, 1);
        }
    } else for (let j = 1.5; j < WD; j += 1.5) bline(g, P(0, j), P(L, j), 'rgba(80,35,5,.09)', w);
    const arc = (t, r, a0, a1, n = 26) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const a = a0 + ((a1 - a0) * i) / n;
          return [t ? 1.6 + Math.cos(a) * r : L - 1.6 - Math.cos(a) * r, 7.5 + Math.sin(a) * r];
        }),
      A3 = Math.asin((7.5 - 0.95) / 7.05);
    for (const t of [0, 1]) {
      const X = (u) => (t ? u : L - u),
        three = [[X(0), 0.95], ...arc(t, 7.05, -A3, A3), [X(0), WD - 0.95]];
      if (V.arc)
        poly(
          g,
          V.arc,
          three.map((a) => P(...a))
        );
      poly(g, V.key, [P(X(0), 5.05), P(X(5.8), 5.05), P(X(5.8), 9.95), P(X(0), 9.95)]);
      const line = (pts, wd = 1) => {
        for (let i = 1; i < pts.length; i++) bline(g, P(...pts[i - 1]), P(...pts[i]), '#fff', wd);
      };
      line(three);
      line([
        [X(0), 5.05],
        [X(5.8), 5.05],
        [X(5.8), 9.95],
        [X(0), 9.95]
      ]);
      line(arc(t, 1.8, -Math.PI / 2, Math.PI / 2, 14).map(([x, y]) => [t ? x - 1.6 + 5.8 : x + 1.6 - 5.8, y]));
      line(arc(t, 1.25, -Math.PI / 2, Math.PI / 2, 10));
    }
    const mid = Array.from({ length: 29 }, (_, i) => [L / 2 + Math.cos((i / 28) * 6.283) * 1.85, 7.5 + Math.sin((i / 28) * 6.283) * 1.85]);
    poly(
      g,
      V.key,
      mid.map((a) => P(...a))
    );
    for (let i = 1; i < 29; i++) bline(g, P(...mid[i - 1]), P(...mid[i]), '#fff', 1);
    for (const [a, b] of [
      [
        [L / 2, 0],
        [L / 2, WD]
      ],
      [
        [0, 0],
        [L, 0]
      ],
      [
        [0, WD],
        [L, WD]
      ],
      [
        [0, 0],
        [0, WD]
      ],
      [
        [L, 0],
        [L, WD]
      ]
    ])
      bline(g, P(...a), P(...b), '#fff', det ? 2 : 1);
  };
  HL.View = class {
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
    }
    size(w) {
      this.bw = w || this.bw || 422;
      const h = this.scene ? H : HH;
      w = Math.round((this.bw * h) / H);
      if (w !== this.w || this.c.width !== w || this.c.height !== h) {
        this.w = w;
        this.c.width = w;
        this.c.height = h;
      }
    }
    start(m, kits, opt, venue) {
      cache = {};
      this.m = m;
      this.opt = opt;
      this.kits = kits.map(kr);
      this.vid = venue;
      this.V = HL.VENUE[venue];
      this.cam = opt.camera;
      this.bg = null;
      this.fx = [];
      this.fl = [];
      this.fan = [0.15, 0.1];
      this.goal = [[], []];
      this.tense = 0;
      this.clk = 0;
      this.scene = null;
      if (this.size && this.c.parentNode) this.size();
      this.cx = L / 2;
      this.A = 0;
      this.cu = 14 - BACK;
      this.cv = 7.5;
      this.wipe = 0;
      this.net = [0, 0];
      this.bend = [0, 0];
      this.mas = { x: 14, s: 'idle', t: 0 };
      this.half = 0;
      this.trail = [];
      this.shot = null;
      this.setup();
    }
    get sd() {
      return this.cam !== 'Hoop' || this.half > 0;
    }
    P(X, Y, Z = 0) {
      if (this.sd) return [PAD + X * XS + (7.5 - Y) * SH, Y0 + Y * DY - Z * SZ, SZ];
      const u = this.A ? L - X : X,
        v = this.A ? WD - Y : Y,
        s = FO / Math.max(1.5, u - this.cu);
      return [this.w / 2 + (v - this.cv) * s * CX, HZ + (CH - Z) * s, s];
    }
    build() {
      const hk = this.kits[this.m.homeT || 0],
        V = this.V,
        k = this.big
          ? [
              { j: hk.j, t: hk.j },
              { j: hk.j, t: [255, 255, 255] }
            ]
          : this.kits;
      this.crowd = [0.08, 0.5, 0.96].map((u) => {
        const [c, g] = canvas(WW, 84);
        g.drawImage(FL.crowdTex(WW, 84, k, u), 0, 0);
        g.fillStyle = `rgba(8,9,24,${Math.min(0.8, V.dark + 0.22 - u * 0.16)})`;
        g.fillRect(0, 0, WW, 74);
        return c;
      });
      const [c, g] = canvas(WW, HH),
        cam = this.cam,
        hf = this.half;
      this.cam = 'Side';
      this.half = 0;
      g.fillStyle = dh(V.apron, 0.72);
      g.fillRect(0, WB, WW, HH - WB);
      floor(g, V, (x, y) => this.P(x, y), true);
      for (let i = 0; i < 9; i++)
        for (const y of [2.5, 9.5]) {
          const q = this.P(1.5 + i * 3.1, y);
          for (const f of [1, 0.7, 0.4]) oval(g, q[0], q[1], 20 * f, 11 * f, 'rgba(255,255,245,.045)');
        }
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(0, WB, WW, 2);
      g.save();
      g.fillStyle = lum(hx(V.key)) > 150 ? INK : '#fff';
      g.font = '700 13px Silkscreen, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const p = this.P(14, 7.5);
      const ink = g.fillStyle;
      g.fillStyle = V.key;
      g.fillRect(Math.round(p[0]) - 19, Math.round(p[1]) - 6, 38, 12);
      g.fillStyle = ink;
      g.fillText(this.vid, p[0], p[1] + 1);
      g.restore();
      this.cam = cam;
      this.half = hf;
      this.bg = c;
    }
    // ---- the hall: seats, banners, lights
    seats(g, ox, y, w, on = 1) {
      const h = this.m.homeT || 0,
        f = Math.max(this.fan[h], this.fan[1 - h] * 0.7) * on,
        c = this.clk;
      for (let i = Math.max(0, Math.floor(ox / 14)); i * 14 < ox + w && i * 14 < WW; i++) {
        const u = Math.abs(Math.sin(i * 12.9 + 4) * 43758.5) % 1,
          v = Math.abs(Math.sin(i * 7.7 + 1) * 9301.3) % 1,
          l = f * 1.25 - u * 0.75,
          q = (c * (1.3 + v * 0.9) + u * 7) % 1,
          k = l > 0.34 ? (q < 0.5 ? 2 : 1) : l > 0.06 ? (q < 0.42 ? 1 : 0) : 0;
        g.drawImage(this.crowd[k], i * 14, 0, 14, 84, i * 14 - ox, y, 14, 84);
      }
    }
    banners(g, ox, w, o = 0) {
      const V = this.V;
      if (!V.ban) return;
      const bw = V.ban > 9 ? 13 : 17,
        tot = V.ban * (bw + 4),
        x0 = WW / 2 - tot / 2 - ox * 0.82 - (WW / 2 - w / 2) * 0.18;
      for (let i = 0; i < V.ban; i++) {
        const x = Math.round(x0 + i * (bw + 4));
        if (x < -bw || x > w) continue;
        g.fillStyle = INK;
        g.fillRect(x - 1, 27 + o, bw + 2, 21);
        g.fillStyle = V.bc;
        g.fillRect(x, 28 + o, bw, 19);
        g.fillStyle = V.key;
        g.fillRect(x, 28 + o, bw, 3);
        g.fillRect(x + 3, 34 + o, bw - 6, 2);
        g.fillRect(x + 4, 38 + o, bw - 8, 5);
      }
    }
    burst(x, y, z, r, n = 8, c) {
      const [a, b, s] = this.P(x, y, z),
        k = this.sd ? 1 : s / 20;
      this.fx.push({ k: 's', x: a, y: b, r: r * k, t: 0, d: 0.15 });
      for (let i = 0; i < n; i++) {
        const q = Math.random() * 6.3,
          v = 30 + Math.random() * 70;
        this.fx.push({
          k: 'd',
          x: a,
          y: b,
          vx: Math.cos(q) * v,
          vy: Math.sin(q) * v - 20,
          t: 0,
          d: 0.3 + Math.random() * 0.25,
          c: c || (Math.random() < 0.5 ? '#FFD83A' : '#fff')
        });
      }
    }
    dust(x, y, n = 8) {
      const [a, b] = this.P(x, y);
      for (let i = 0; i < n; i++)
        this.fx.push({
          k: 'd',
          x: a + (Math.random() - 0.5) * 8,
          y: b,
          vx: (Math.random() - 0.5) * 60,
          vy: -8 - Math.random() * 20,
          t: 0,
          d: 0.35,
          c: i % 2 ? '#FFE0B0' : '#fff'
        });
    }
    word(x, y, z, t, c = '#fff') {
      const [a, b] = this.P(x, y, z);
      this.fx.push({ k: 'w', x: a, y: b, t: 0, d: 1, s: t, c });
    }
    react(e) {
      const m = this.m,
        SN = FL.sound,
        sh = (v) => {
          this.shk = Math.max(this.shk, v * ({ Off: 0, Low: 0.5, Full: 1 }[this.opt.shake] ?? 1));
        },
        b = m.b,
        h = m.homeT || 0;
      switch (e.e) {
        case 'bounce':
          SN.play('bounce');
          break;
        case 'pass':
          SN.play('pass');
          break;
        case 'catch':
          SN.play('catch');
          break;
        case 'gather':
        case 'fly':
          SN.play('squeak');
          break;
        case 'reach':
          SN.play('whiff');
          break;
        case 'leap':
          SN.play('step');
          break;
        case 'shot':
          SN.play('step');
          if (e.p && !e.lay) {
            this.shot = { p: e.p, c: e.c || 0, t: 0 };
            if (e.c < 0.15 && e.p.t === 0) this.word(e.p.x, e.p.y, 2.9, 'OPEN', '#5BD66B');
          }
          if (e.leg) {
            sh(3);
            this.burst(e.p.x, e.p.y, 2, 16, 20, '#FFD83A');
          }
          break;
        case 'legend':
          SN.play('fire');
          break;
        case 'swish':
          SN.play('swish');
          break;
        case 'rim':
          SN.play('rim');
          this.bend[b.x > L / 2 ? 0 : 1] = 0.25;
          if (e.hard) {
            sh(5);
            this.bend[b.x > L / 2 ? 0 : 1] = 0.6;
          }
          break;
        case 'board':
          SN.play('rim');
          break;
        case 'make': {
          const p = e.p;
          this.net[e.t] = 1;
          this.word(HX[e.t], 7.5, 3.9, '+' + e.val, e.val > 2 ? '#FFD83A' : '#fff');
          if (/dunk|oop/.test(e.kind)) {
            SN.play('dunk');
            sh(7);
            this.bend[e.t] = 1;
            this.burst(HX[e.t], 7.5, 3, 15, 18);
            this.mascot(e.t === h ? 'flip' : 'sad');
          } else this.mascot(e.t === h ? (e.val > 2 ? 'spin' : 'dance') : null);
          this.verdict(e);
          void p;
          break;
        }
        case 'steal':
          SN.play('beat');
          this.burst(e.p.x, e.p.y, 1.1, 7, 6);
          if (e.p.t === h) this.crowdUp(h, 0.55);
          break;
        case 'block':
          SN.play('bighit');
          sh(5);
          this.burst(b.x, b.y, 2.8, 14, 14);
          this.word(b.x, b.y, 3.3, 'BLOCK!', '#FF8A1F');
          SN.fan(e.p.t === h ? 'roar' : 'groan', 0.8, 0.1);
          this.crowdUp(e.p.t, 0.8);
          if (e.p.t === h) this.mascot('clap');
          break;
        case 'shove':
          SN.play('tackle');
          sh(4);
          this.burst(e.on.x, e.on.y, 1.3, 11, 10);
          break;
        case 'cross':
          if (e.q) {
            SN.play('squeak');
            this.dust(e.q.x, e.q.y, 10);
            if (e.hard) {
              this.word(e.q.x, e.q.y, 2.4, 'ANKLES!', '#FFD83A');
              SN.fan('ooh', 0.7, 0.1);
              sh(2);
            }
          }
          break;
        case 'reb':
          SN.play('catch');
          if (m.mine(e.p) || e.off) this.word(e.p.x, e.p.y, 2.7, e.off ? 'OFF. REB' : 'REBOUND');
          break;
        case 'buzzer':
          SN.play('siren');
          this.crowdUp(h, 0.7);
          if (e.half && !e.fin) {
            this.half = 7.3;
            this.mas = { x: 5, s: 'show', t: 0 };
            SN.fan('roar', 0.8, 0.8);
          }
          break;
        case 'fire':
          SN.play('fire');
          this.crowdUp(e.p.t, 0.8);
          break;
        case 'ready':
          SN.play('good');
          break;
        case 'time':
          if (e.ok) SN.play('good');
          break;
        case 'viol':
        case 'out':
          SN.play('whistle');
          break;
        case 'tip':
          SN.play('whistle');
          break;
        case 'sel':
        case 'call':
          SN.play('ui');
          break;
        case 'newq':
          this.half = 0;
          if (this.mas.s === 'show') this.mas = { x: 14, s: 'idle', t: 0 };
          break;
      }
    }
    mascot(s) {
      if (this.half > 0 || !s) return;
      this.mas.s = s;
      this.mas.t = 0;
    }
    crowdUp(t, v, wait = 0.1, hold = 1.6) {
      this.goal[t].push({ v, at: this.clk + wait, to: this.clk + wait + hold });
    }
    verdict(e) {
      const m = this.m,
        SN = FL.sound,
        h = m.homeT || 0,
        home = e.t === h,
        late = m.q >= 4 && m.clock < 40 && Math.abs(m.pts[0] - m.pts[1]) < 6 ? 0.3 : 0,
        x = Math.min(
          1.15,
          0.22 + (/dunk/.test(e.kind) ? 0.4 : e.kind === 'oop' ? 0.6 : e.val > 2 ? 0.32 : 0.06) + late + (e.p.hot > 0 ? 0.15 : 0)
        );
      if (home) {
        if (x > 0.35) SN.fan('roar', x, 0.12);
        this.crowdUp(h, x, 0.1, 0.8 + x * 2);
        if (x > 0.5) for (let i = 0; i < x * 9; i++) this.fl.push({ t: -Math.random() * 2, u: Math.random(), v: Math.random() });
      } else {
        if (x > 0.5) SN.fan('groan', x * 0.7, 0.15);
        this.crowdUp(e.t, x * 0.6);
      }
    }
    stands(dt) {
      const m = this.m,
        c = this.clk;
      for (const t of [0, 1]) {
        this.goal[t] = this.goal[t].filter((q) => q.to > c);
        let g = 0;
        for (const q of this.goal[t]) if (q.at <= c) g = Math.max(g, q.v);
        const f = this.fan[t];
        this.fan[t] = f + (g - f) * (1 - Math.exp(-dt * (g > f ? 4 : 0.6)));
      }
      const h = m.homeT || 0,
        close = m.phase === 'live' && m.q >= 4 && m.clock < 45 && Math.abs(m.pts[0] - m.pts[1]) < 6 ? 0.35 : 0;
      this.tense += (close + (m.b.st === 'shot' ? 0.15 : 0) - this.tense) * (1 - Math.exp(-dt * 1.4));
      FL.sound.crowd(
        0.22 + 0.05 * Math.sin(c * 0.37) + this.tense * 0.5 + this.fan[h] * 0.8 + this.fan[1 - h] * 0.3 + (this.half > 0 ? 0.3 : 0),
        0.35
      );
    }
    follow(dt) {
      const m = this.m,
        b = m.b,
        w = this.w;
      if (this.sd) {
        let x = b.x;
        const o = m.off;
        if (this.half > 0) x = 19 + (this.mas.t < 1.2 ? -3 : 3);
        else if (m.phase === 'live' && o >= 0 && b.st !== 'shot') x += o ? -1.8 : 1.8;
        const k = 1 - Math.exp(-dt * 4.2);
        this.cx += (x - this.cx) * k;
        const half = w / 2,
          c = cl(PAD + this.cx * XS, half + 26, WW - half - 26);
        this.ox = Math.round(c - half);
        return;
      }
      const o = m.off < 0 ? 0 : m.off;
      if (o !== this.A && (m.phase === 'live' || (m.phase === 'dead' && m.tm > 0.7))) {
        this.A = o;
        this.wipe = 0.28;
        this.cu = (o ? L - b.x : b.x) - BACK - 1;
        this.cv = 7.5;
      }
      const u = this.A ? L - b.x : b.x,
        v = this.A ? WD - b.y : b.y,
        tu = Math.min(u - BACK, 6.6),
        k = 1 - Math.exp(-dt * 4.5);
      this.cu += (tu - this.cu) * k;
      this.cv += (7.5 + (v - 7.5) * 0.5 - this.cv) * k;
      this.ox = 0;
    }
    effects(g, dt) {
      this.fx = this.fx.filter((q) => (q.t += dt) < q.d);
      for (const q of this.fx)
        if (q.k === 's') star(g, q.x, q.y, q.r * (1.15 - (q.t / q.d) * 0.4));
        else if (q.k === 'w') {
          const y = q.y - q.t * 16;
          g.font = '10px "Press Start 2P", monospace';
          g.textAlign = 'center';
          g.fillStyle = INK;
          for (const [i, j] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
            [1, 1]
          ])
            g.fillText(q.s, Math.round(q.x) + i, Math.round(y) + j);
          g.fillStyle = q.c;
          g.fillText(q.s, Math.round(q.x), Math.round(y));
        } else {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += (q.g ?? 130) * dt;
          g.fillStyle = q.c;
          g.fillRect(q.x | 0, q.y | 0, q.z || 2, q.z || 2);
        }
    }
    flame(x, y, k = 1) {
      if (Math.random() < 0.55)
        this.fx.push({
          k: 'd',
          x: x + (Math.random() - 0.5) * 14 * k,
          y,
          vx: (Math.random() - 0.5) * 14,
          vy: -26 - Math.random() * 30,
          g: -20,
          t: 0,
          d: 0.3 + Math.random() * 0.25,
          z: Math.random() < 0.5 ? 3 : 2,
          c: ['#FFD83A', '#FF8A1F', '#E8402A'][(Math.random() * 3) | 0]
        });
    }
    under(g) {
      const m = this.m,
        me = m.me(),
        sd = this.sd;
      if (me) {
        const [x, y, s] = this.P(me.x, me.y),
          k = sd ? 1 : s / SZ;
        g.strokeStyle = INK;
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(x, y, 12 * k, 4.2 * k, 0, 0, 7);
        g.stroke();
        g.strokeStyle = m.legend[0] ? (((this.clk * 8) | 0) % 2 ? '#fff' : '#FFD83A') : '#FFD83A';
        g.lineWidth = 2;
        g.stroke();
      }
      const q = this.shot;
      if (q) {
        q.t += 1 / 60;
        if (q.t > 0.9) this.shot = null;
        else {
          const [x, y, s] = this.P(q.p.x, q.p.y),
            k = sd ? 1 : s / SZ,
            c = q.c;
          g.strokeStyle = c < 0.3 ? '#fff' : c < 0.65 ? '#FF8A1F' : '#E8231E';
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(x, y, 15 * k, 5.4 * k, 0, Math.PI * (0.5 - 0.12 - c * 0.75), Math.PI * (0.5 + 0.12 + c * 0.75));
          g.stroke();
        }
      }
    }
    marks(g) {
      const m = this.m,
        sd = this.sd,
        q = ((this.clk * 5) | 0) % 2,
        me = m.me(),
        top = (p) => {
          const [x, y, s] = this.P(p.x, p.y, p.z),
            k = sd ? 1 : s / SZ;
          return [x, y - ((/shoot|follow|dunk|layup|hang|block|reb/.test(p.pose) ? 60 : 46) * k * (p.d.cm || 199)) / 199 - q];
        };
      if (m.phase === 'break' || !me) return;
      if (me) {
        const [x, y] = top(me);
        tri(g, cl(x, this.ox + 8, this.ox + this.w - 8), Math.max(37, y));
      }
      if (m.pick && m.b.own === me && !me.act) {
        const [x, y] = top(m.pick);
        tri(g, cl(x, this.ox + 8, this.ox + this.w - 8), Math.max(37, y), m.far ? '#FFD83A' : '#5BD66B');
      }
      if (me && me.act && me.act.k === 'shot' && !me.act.tap && this.opt.ring !== 'Off') {
        const [x, y, s] = this.P(me.x, me.y, me.z),
          k = sd ? 1 : s / SZ,
          X = Math.round(x + 16 * k),
          h = 52,
          Y = Math.round(Math.max(38, y - 52 * k)),
          T0 = 0.16,
          T1 = 0.76,
          at = (t) => Math.round(h * (1 - cl((t - T0) / (T1 - T0), 0, 1))),
          v = m.win(me);
        this.gw = this.gs === me.act ? this.gw + (v - this.gw) * 0.25 : v;
        this.gs = me.act;
        const a = at(HL.TOP + this.gw),
          b = Math.max(a + 1, at(HL.TOP - this.gw)),
          n = at(me.act.t),
          inn = Math.abs(me.act.t - HL.TOP) <= this.gw;
        g.fillStyle = INK;
        g.fillRect(X - 2, Y - 2, 12, h + 4);
        g.fillStyle = '#4A4860';
        g.fillRect(X, Y, 8, h);
        g.fillStyle = 'rgba(255,255,255,.28)';
        g.fillRect(X, Y + n, 8, h - n);
        g.fillStyle = inn ? '#B6FFC0' : '#3FD35A';
        g.fillRect(X, Y + a, 8, b - a);
        g.fillStyle = INK;
        g.fillRect(X - 3, Y + n - 2, 14, 4);
        g.fillStyle = inn ? '#fff' : '#FFD83A';
        g.fillRect(X - 2, Y + n - 1, 12, 2);
      }
    }
    // ---- the mascot on the far sideline, and the half-time show
    drawMascot(g, dt) {
      if (this.half > 0) return;
      const q = this.mas,
        c = this.clk,
        sd = this.sd,
        near = this.m.b.x;
      let x = q.x,
        y = -1.15,
        pose = ((c * 3) | 0) % 2 ? 'a' : 'b',
        z = 0,
        rot = 0,
        sx = 1;
      if (sd) q.x += cl(cl(near, 6, 22) + 2.5 - q.x, -1.6 * dt, 1.6 * dt);
      if (q.s === 'dance') {
        pose = ((c * 5) | 0) % 2 ? 'l' : 'r';
        if (q.t > 2.2) q.s = 'idle';
      } else if (q.s === 'clap') {
        pose = ((c * 8) | 0) % 2 ? 'clap' : 'up';
        if (q.t > 1.6) q.s = 'idle';
      } else if (q.s === 'sad') {
        pose = 'sad';
        if (q.t > 2) q.s = 'idle';
      } else if (q.s === 'spin') {
        pose = 'up';
        sx = Math.cos(q.t * 12);
        if (q.t > 1.4) q.s = 'dance';
      } else if (q.s === 'flip') {
        const u = (q.t % 0.8) / 0.8;
        pose = 'up';
        z = Math.sin(u * Math.PI) * 1.3;
        rot = -u * 6.283;
        if (q.t > 1.6) {
          q.s = 'dance';
          q.t = 0;
        }
      } else if (this.fan[this.m.homeT || 0] > 0.5) pose = ((c * 6) | 0) % 2 ? 'up' : 'clap';
      if (!sd) {
        const [X, Y, s] = this.P(this.A ? 1 : L - 1, this.A ? WD + 1.7 : -1.7);
        this.putMascot(g, X, Y, pose, z * s, rot, sx, (s / SZ) * 0.8);
        return;
      }
      const [X, Y] = this.P(x, y);
      this.putMascot(g, X, Y, pose, z * SZ, rot, sx, 0.72);
    }
    putMascot(g, x, y, pose, z, rot, sx, k) {
      const im = HL.mascot(this.vid, pose);
      oval(g, x, y, 11 * k, 3 * k, 'rgba(20,8,0,.35)');
      g.save();
      g.translate(Math.round(x), Math.round(y - z - 30 * k));
      if (rot) g.rotate(Math.round(rot / 0.3927) * 0.3927);
      g.scale(k * (Math.abs(sx) < 0.15 ? 0.15 : sx), k);
      g.drawImage(im, -HL.MW / 2, -31);
      g.restore();
    }
    showNow(g, dt) {
      const q = this.mas,
        run = q.t % 3.5,
        P = (x, y, z) => this.P(x, y, z),
        tx = 23.6;
      if (q.t < 0.05) FL.sound.play('good');
      const [a, b] = P(tx, 7.5);
      g.fillStyle = INK;
      g.fillRect(a - 17, b - 9, 34, 4);
      g.fillStyle = '#2B6FE0';
      g.fillRect(a - 15, b - 8, 30, 2);
      for (const d of [-14, 0, 12]) {
        g.fillStyle = INK;
        g.fillRect(a + d, b - 5, 3, 6);
      }
      let x,
        z = 0,
        rot = 0,
        pose = 'a',
        s = 1;
      const jump = 1.3;
      if (run < 1.1) {
        x = 13 + ((tx - 13) * run) / 1.1;
        pose = ((q.t * 9) | 0) % 2 ? 'l' : 'r';
        z = Math.abs(Math.sin(run * 14)) * 0.12;
      } else if (run < 1.1 + jump) {
        const u = (run - 1.1) / jump;
        x = tx + (HX[0] - 0.7 - tx) * u;
        z = 0.5 + Math.sin(u * 2.35) * 2.5 - u * 0.6;
        rot = u < 0.72 ? (u / 0.72) * 6.283 * (q.t > 3.5 ? 2 : 1) : 0;
        pose = 'ball';
        if (u > 0.8 && !q.hit) {
          q.hit = 1;
          this.net[0] = 1;
          this.bend[0] = 1;
          this.shk = 7;
          this.burst(HX[0], 7.5, 3, 17, 24);
          FL.sound.play('dunk');
          FL.sound.fan('roar', 1, 0.05);
          this.crowdUp(this.m.homeT || 0, 1.1, 0, 2);
          this.word(HX[0] - 1, 7.5, 4.1, q.t > 3.5 ? 'DOUBLE FLIP!' : 'SLAM!', '#FFD83A');
        }
      } else {
        q.hit = 0;
        const u = run - 2.4;
        x = HX[0] - 0.7 - u;
        z = Math.max(0, 2.2 - u * 7);
        if (z <= 0) {
          pose = ((q.t * 7) | 0) % 2 ? 'up' : 'clap';
          s = 1;
        } else pose = 'up';
      }
      const [X, Y] = P(x, 7.5);
      this.putMascot(g, X, Y, pose, z * SZ, rot, s, 0.95);
      if (pose === 'ball') {
        const [bx, by] = P(x, 7.5, z + 2.1);
        const im = ballTex(1, 3);
        if (!rot) g.drawImage(im, bx - 5, by - 5);
      }
      if (Math.random() < 0.5) {
        const cs = [css(this.kits[0].j), css(this.kits[0].t), '#FFD83A', '#fff'];
        this.fx.push({
          k: 'd',
          x: this.ox + Math.random() * this.w,
          y: 0,
          vx: (Math.random() - 0.5) * 20,
          vy: 40 + Math.random() * 30,
          g: 0,
          t: 0,
          d: 3.4,
          c: cs[(Math.random() * 4) | 0]
        });
      }
      void dt;
    }
  };
  // ---- end of the game: kind = win, loss, out or champ; star = shirt number of the player in the middle
  const GOLD = ['#8A5A00', '#E5A910', '#FFD83A', '#FFF3B0'],
    trophy = (g, x, y, s) => {
      x = Math.round(x);
      y = Math.round(y);
      oval(g, x, y - 21 * s, 6 * s, 6 * s, INK);
      oval(g, x, y - 21 * s, 5 * s, 5 * s, GOLD[2]);
      g.fillStyle = GOLD[1];
      g.fillRect(x - 0.5 * s, y - 26 * s, s, 10 * s);
      g.fillRect(x - 5 * s, y - 21.5 * s, 10 * s, s);
      const q = (c, a, b, w, h) => {
        g.fillStyle = c;
        g.fillRect(x + a * s, y + b * s, w * s, h * s);
      };
      q(INK, -4, -16, 8, 14);
      q(GOLD[2], -3, -15, 6, 12);
      q(GOLD[3], -3, -15, 2, 12);
      q(INK, -7, -4, 14, 6);
      q(GOLD[1], -6, -3, 12, 4);
    };
  HL.View.prototype.play = function (kind, num) {
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.half = 0;
    this.scene = { kind, star: num, t: 0, calm, bits: [], boom: 0.6 };
    this.size();
    this.fx = [];
    this.shk = 0;
    const SN = FL.sound,
      good = /win|champ/.test(kind),
      h = this.m.homeT || 0;
    SN.play(good ? 'try' : 'bad');
    this.goal = [[], []];
    if (good) {
      this.crowdUp(h, kind === 'champ' ? 1.2 : 0.95, 0, 99);
      if (kind !== 'champ') SN.fan('roar', 0.8, 1.2);
      else
        setTimeout(() => {
          if (this.scene) {
            SN.play('champ');
            SN.fan('try', 1.25);
          }
        }, 1500);
    } else this.crowdUp(1 - h, 0.5, 0.2, 99);
  };
  HL.View.prototype.drawScene = function (dt) {
    if (!this.bg) this.build();
    const s = this.scene,
      g = this.g,
      w = this.w,
      m = this.m,
      k = s.kind,
      mid = w / 2,
      amp = s.calm ? 0 : 1,
      fl = 118,
      V = this.V;
    s.t += dt;
    const t = s.t,
      happy = /win|champ/.test(k);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    this.clk += dt;
    for (const T of [0, 1]) {
      let q = 0;
      for (const z of this.goal[T]) if (z.at <= this.clk) q = Math.max(q, z.v);
      this.fan[T] += (q - this.fan[T]) * (1 - Math.exp(-dt * (q > this.fan[T] ? 2.2 : 0.5)));
    }
    FL.sound.crowd(happy ? 0.85 : 0.35, 0.6);
    for (let y = 0; y < 2; y++) this.seats(g, 120, y * 40 - 6, w, amp);
    g.fillStyle = happy ? 'rgba(12,14,34,.25)' : 'rgba(12,14,34,.6)';
    g.fillRect(0, 0, w, fl);
    if (V.ban) {
      this.banners(g, WW / 2 - w / 2, w);
    }
    g.fillStyle = V.apron;
    g.fillRect(0, fl, w, H - fl);
    poly(g, V.wood, [
      [mid - 150, fl + 8],
      [mid + 150, fl + 8],
      [mid + 235, H],
      [mid - 235, H]
    ]);
    poly(g, V.key, [
      [mid - 60, fl + 8],
      [mid + 60, fl + 8],
      [mid + 94, H],
      [mid - 94, H]
    ]);
    bline(g, [mid - 150, fl + 8], [mid + 150, fl + 8], '#fff', 2);
    bline(g, [mid - 150, fl + 8], [mid - 235, H], '#fff', 2);
    bline(g, [mid + 150, fl + 8], [mid + 235, H], '#fff', 2);
    g.fillStyle = INK;
    g.fillRect(0, fl - 2, w, 2);
    if (!happy) {
      g.fillStyle = 'rgba(16,20,48,.38)';
      g.fillRect(0, fl, w, H - fl);
    }
    if (k === 'champ')
      for (const d of [-1, 1]) {
        const x = mid + d * 150 + Math.sin(t * 1.1 * amp + d) * 30;
        poly(g, 'rgba(255,244,190,.15)', [
          [x - 4, 0],
          [x + 4, 0],
          [mid + 46, 150],
          [mid - 46, 150]
        ]);
      }
    const man = (T, p, x, y, z, pose) => {
        const im = spr('v', T + '.' + p.num + '.', this.kits[T], p, pose, true);
        g.drawImage(im, Math.round(x) - 30 * z, Math.round(y) - 65 * z, FW * z, FH * z);
      },
      shade = (x, y, r) => oval(g, x, y, r, r * 0.3, 'rgba(40,15,0,.35)'),
      hop = (i, v = 7, h = 9) => amp * Math.abs(Math.sin(t * v + i * 1.3)) * h,
      five = (T) => {
        const a = [...m.teams[T].five],
          j = a.findIndex((p) => p.num === s.star);
        if (T === 0 && j >= 0) [a[2], a[j]] = [a[j], a[2]];
        return a;
      },
      X = [-2, -1, 0, 1, 2],
      in0 = cl(t / 0.7, 0, 1),
      run = 1 - in0 * in0 * (3 - 2 * in0),
      A = five(0);
    if (k === 'champ') {
      const y = 170,
        rise = cl((t - 0.9) / 0.8, 0, 1),
        e = rise * rise * (3 - 2 * rise);
      g.fillStyle = INK;
      g.fillRect(mid - 131, y - 1, 262, 50);
      g.fillStyle = '#fff';
      g.fillRect(mid - 130, y, 260, 48);
      g.fillStyle = '#FFD83A';
      g.fillRect(mid - 130, y, 260, 5);
      for (const i of [0, 4, 1, 3, 2]) {
        const c = i === 2,
          x = mid + X[i] * 46 + Math.sign(X[i]) * run * 160,
          pose = run > 0.05 && !c ? 'run' + (((t * 11) | 0) % 4) : c ? (rise > 0.3 ? 'reb' : 'idle') : 'win';
        man(0, A[i], x, y + 1 - (run > 0.05 ? 0 : c ? (rise >= 1 ? hop(0, 5, 5) : 0) : hop(i)), c ? 1.9 : 1.6, pose);
      }
      const ty = y - 62 - e * 32 - (rise >= 1 ? hop(0, 5, 5) : 0);
      if (rise >= 1 && amp)
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6 + t * 0.7;
          poly(g, 'rgba(255,240,150,.28)', [
            [mid, ty - 14],
            [mid + Math.cos(a) * 62, ty - 14 + Math.sin(a) * 62],
            [mid + Math.cos(a + 0.16) * 62, ty - 14 + Math.sin(a + 0.16) * 62]
          ]);
        }
      if (rise > 0.2) trophy(g, mid, ty, 1.3);
    } else if (k === 'win') {
      for (const i of [0, 4, 1, 3, 2]) {
        const c = i === 2,
          x = mid + X[i] * 50 + Math.sign(X[i]) * run * 190,
          h = run > 0.05 ? 0 : hop(i, 7, 12),
          y = 185 - Math.abs(X[i]) * 3;
        shade(x, y, 16 - h * 0.5);
        man(
          0,
          A[i],
          x,
          y - h,
          c ? 1.9 : 1.65,
          run > 0.05 ? 'run' + (((t * 11) | 0) % 4) : i % 2 ? 'win' : c ? (((t * 2) | 0) % 2 ? 'flex' : 'win') : 'win'
        );
      }
    } else {
      const O = five(1);
      O.forEach((p, i) => {
        const x = mid + 92 + (i - 2) * 24,
          h = hop(i, 7, 7);
        shade(x, 142, 8);
        man(1, p, x, 142 - h, 0.95, 'win');
      });
      for (const i of [0, 4, 1, 3, 2]) {
        const x = mid - 44 + X[i] * 46,
          y = 185 - Math.abs(X[i]) * 3;
        shade(x, y, 16);
        man(0, A[i], x, y + amp * Math.sin(t * 1.4 + i) * 0.7, i === 2 ? 1.9 : 1.65, i === 1 ? 'gather' : 'sad');
      }
    }
    const hm = (m.homeT || 0) === 0,
      glad = happy === hm,
      u = (t % 1.1) / 1.1;
    this.putMascot(
      g,
      w - 52,
      182,
      glad ? (u < 0.6 ? 'up' : ((t * 6) | 0) % 2 ? 'l' : 'r') : 'sad',
      glad && u < 0.6 ? Math.sin((u / 0.6) * Math.PI) * 30 * amp : 0,
      glad && amp && k === 'champ' && u < 0.6 ? (-u / 0.6) * 6.283 : 0,
      1,
      1.25
    );
    const K = this.kits[happy ? 0 : 1],
      cols = [css(K.j), css(K.t), '#FFD83A', '#FFFFFF'],
      rate = { champ: 95, win: 30, loss: 5, out: 7 }[k];
    if (amp && s.bits.length < 260)
      for (let n = rate * dt + (s.rem || 0); ; n--) {
        if (n < 1) {
          s.rem = n;
          break;
        }
        s.bits.push({ x: Math.random() * w, y: -4, v: 26 + Math.random() * 34, p: Math.random() * 6, c: cols[(Math.random() * 4) | 0] });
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
          this.fx.push({ k: 'd', g: 36, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 0.9, c });
        }
      }
    }
    this.effects(g, dt);
    s.bits = s.bits.filter((b) => b.y < H + 4);
    for (const b of s.bits) {
      b.y += b.v * dt;
      const a = Math.sin(t * 5 + b.p);
      g.fillStyle = b.c;
      g.fillRect((b.x + Math.sin(t * 2 + b.p) * 6) | 0, b.y | 0, a > 0 ? 3 : 2, Math.abs(a) > 0.4 ? 2 : 1);
    }
  };
  // ---- pictures for the menus
  HL.gfx = {
    poly,
    oval,
    bline,
    ring,
    star,
    tri,
    spr,
    ballTex,
    floor,
    canvas,
    css,
    dk,
    lt,
    hx,
    dh,
    lum,
    kr,
    cl,
    H,
    HH,
    WB,
    XS,
    SZ,
    DY,
    WW,
    INK,
    OR,
    back,
    lk
  };
  HL.portrait = (c, kit, p, pose = 'idle') => {
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.imageSmoothingEnabled = false;
    const [t, g] = canvas(FW, FH);
    back(kr(kit), lk(p), pose, true).blit(g, 0, 0);
    x.drawImage(t, 7, 16, 45, 48, 0, 0, c.width, c.height);
  };
  HL.raw = (c, kit, p, pose = 'idle', sd) =>
    (sd ? side(kr(kit), lk(p), pose) : back(kr(kit), lk(p), pose, true)).blit(c.getContext('2d'), 0, 0);
  HL.five = (c, id, list) => {
    const g = c.getContext('2d'),
      V = HL.VENUE[id],
      K = kr(HL.TEAMS[id].kit);
    g.imageSmoothingEnabled = false;
    g.fillStyle = V.apron;
    g.fillRect(0, 0, 250, 146);
    const f = [
      [34, 22],
      [216, 22],
      [242, 142],
      [8, 142]
    ];
    poly(g, V.wood, f);
    poly(g, V.key, [
      [98, 22],
      [152, 22],
      [160, 72],
      [90, 72]
    ]);
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(48, 22);
    g.quadraticCurveTo(50, 104, 125, 106);
    g.quadraticCurveTo(200, 104, 202, 22);
    g.moveTo(98, 22);
    g.lineTo(90, 72);
    g.lineTo(160, 72);
    g.lineTo(152, 22);
    g.stroke();
    bline(g, f[0], f[1], '#fff', 2);
    bline(g, f[0], f[3], '#fff', 2);
    bline(g, f[1], f[2], '#fff', 2);
    g.fillStyle = INK;
    g.fillRect(108, 0, 34, 17);
    g.fillStyle = '#E8F0FF';
    g.fillRect(110, 0, 30, 15);
    g.strokeStyle = OR;
    g.beginPath();
    g.ellipse(125, 18, 8, 3, 0, 0, 7);
    g.stroke();
    list.forEach(([p, x, y]) => {
      oval(g, x, y, 12, 4, 'rgba(60,20,0,.35)');
      const [t, q] = canvas(FW, FH);
      back(K, lk(p), 'dribble', true).blit(q, 0, 0);
      g.drawImage(t, x - 30, y - 65);
    });
  };
  HL.drawMascot = (c, id, pose = 'a') => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.imageSmoothingEnabled = false;
    g.drawImage(HL.mascot(id, pose), 0, 0, c.width, c.height);
  };
  HL.camPic = (c, cam, kits, teams) => {
    const v = Object.create(HL.View.prototype);
    v.c = c;
    v.g = c.getContext('2d');
    v.w = 519;
    c.width = 519;
    c.height = HH;
    v.shk = 0;
    const m = new HL.Match({ teams, seed: 8, sim: true });
    let i = 0;
    while (
      i++ < 6000 &&
      !(m.phase === 'live' && m.off === 0 && m.b.own && m.b.own.act && m.b.own.act.k === 'shot' && m.b.own.act.t > 0.3 && m.t > 14)
    )
      m.step(1 / 60, {});
    m.events.length = 0;
    const keep = cache,
      o = FL.sound.crowd;
    v.start(m, kits, { camera: cam, shake: 'Off', flash: 'Off', ring: 'Off' }, teams[0].id);
    v.cx = m.b.x;
    v.cu = 6.4;
    FL.sound.crowd = () => {};
    v.draw(0.001);
    FL.sound.crowd = o;
    cache = keep;
  };
})();
