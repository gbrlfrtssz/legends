// Players seen from the front and the back, for the scenes after a match.
(() => {
  const { tall, Px, SKIN, HAIR, WHITE, SHERRIN, OUT, dk, lt, mix, canvas } = FL.px;
  // ---- players seen from the back or the front. l = left on screen, r = right on screen
  const V = {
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
    },
    def: {
      h: [19, 12],
      n: [19, 18],
      p: [19, 28],
      la: [
        [10, 21],
        [5, 19]
      ],
      ra: [
        [28, 21],
        [33, 19]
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
    fend: {
      h: [18, 10],
      n: [18, 16],
      p: [19, 27],
      la: [
        [10, 16],
        [4, 12]
      ],
      ra: [
        [26, 21],
        [26, 25]
      ],
      ll: [
        [16, 33],
        [17, 39]
      ],
      rl: [
        [23, 32],
        [25, 35]
      ]
    },
    step: {
      h: [14, 11],
      n: [15, 17],
      p: [19, 27],
      la: [
        [8, 21],
        [6, 26]
      ],
      ra: [
        [23, 20],
        [28, 17]
      ],
      ll: [
        [14, 32],
        [10, 37]
      ],
      rl: [
        [24, 33],
        [31, 39]
      ]
    },
    kick0: {
      h: [18, 10],
      n: [18, 16],
      p: [19, 27],
      la: [
        [10, 16],
        [5, 12]
      ],
      ra: [
        [26, 20],
        [31, 23]
      ],
      ll: [
        [16, 33],
        [16, 39]
      ],
      rl: [
        [24, 32],
        [27, 32]
      ]
    },
    kick: {
      h: [18, 9],
      n: [18, 15],
      p: [19, 26],
      la: [
        [10, 15],
        [5, 11]
      ],
      ra: [
        [26, 18],
        [32, 20]
      ],
      ll: [
        [17, 32],
        [17, 39]
      ],
      rl: [
        [23, 25],
        [25, 19]
      ]
    },
    up: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 13],
        [11, 5]
      ],
      ra: [
        [27, 13],
        [27, 5]
      ],
      ll: [
        [16, 33],
        [15, 39]
      ],
      rl: [
        [22, 33],
        [23, 39]
      ]
    },
    crouch: {
      h: [19, 18],
      n: [19, 22],
      p: [19, 30],
      la: [
        [12, 28],
        [15, 36]
      ],
      ra: [
        [26, 28],
        [23, 36]
      ],
      ll: [
        [13, 34],
        [13, 39]
      ],
      rl: [
        [25, 34],
        [25, 39]
      ]
    },
    passL: {
      h: [18, 10],
      n: [18, 16],
      p: [20, 27],
      la: [
        [10, 19],
        [3, 16]
      ],
      ra: [
        [21, 22],
        [10, 21]
      ],
      ll: [
        [15, 33],
        [12, 39]
      ],
      rl: [
        [24, 33],
        [26, 39]
      ]
    },
    flat: {
      h: [19, 26],
      n: [19, 29],
      p: [19, 34],
      la: [
        [11, 27],
        [7, 24]
      ],
      ra: [
        [27, 27],
        [31, 25]
      ],
      ll: [
        [16, 37],
        [13, 40]
      ],
      rl: [
        [22, 37],
        [26, 40]
      ]
    },
    fly: {
      h: [19, 22],
      n: [19, 24],
      p: [19, 29],
      la: [
        [11, 17],
        [7, 11]
      ],
      ra: [
        [27, 17],
        [31, 11]
      ],
      ll: [
        [13, 31],
        [7, 29]
      ],
      rl: [
        [25, 31],
        [31, 29]
      ]
    },
    fall: {
      h: [17, 15],
      n: [18, 20],
      p: [20, 29],
      la: [
        [10, 25],
        [8, 32]
      ],
      ra: [
        [27, 24],
        [31, 29]
      ],
      ll: [
        [15, 34],
        [11, 38]
      ],
      rl: [
        [25, 34],
        [28, 39]
      ]
    },
    catch: {
      h: [19, 10],
      n: [19, 16],
      p: [19, 27],
      la: [
        [11, 20],
        [15, 25]
      ],
      ra: [
        [27, 20],
        [23, 25]
      ],
      ll: [
        [15, 33],
        [14, 39]
      ],
      rl: [
        [23, 33],
        [24, 39]
      ],
      ball: [19, 23]
    },
    sad: {
      h: [19, 13],
      n: [19, 17],
      p: [19, 27],
      la: [
        [10, 22],
        [14, 27]
      ],
      ra: [
        [28, 22],
        [24, 27]
      ],
      ll: [
        [16, 33],
        [15, 39]
      ],
      rl: [
        [22, 33],
        [23, 39]
      ]
    },
    proneF: {
      h: [19, 34],
      n: [19, 30],
      p: [19, 23],
      la: [
        [13, 35],
        [13, 41]
      ],
      ra: [
        [25, 35],
        [25, 41]
      ],
      ll: [
        [16, 19],
        [14, 15]
      ],
      rl: [
        [22, 19],
        [24, 15]
      ],
      ball: [19, 41]
    },
    flatF: {
      h: [19, 36],
      n: [19, 32],
      p: [19, 26],
      la: [
        [11, 34],
        [7, 38]
      ],
      ra: [
        [27, 34],
        [31, 37]
      ],
      ll: [
        [16, 22],
        [13, 18]
      ],
      rl: [
        [22, 22],
        [26, 18]
      ],
      ball: [27, 33]
    },
    fallF: {
      h: [18, 25],
      n: [18, 25],
      p: [20, 29],
      la: [
        [10, 30],
        [8, 37]
      ],
      ra: [
        [26, 30],
        [29, 36]
      ],
      ll: [
        [15, 33],
        [13, 38]
      ],
      rl: [
        [25, 33],
        [28, 38]
      ],
      ball: [26, 32]
    },
    prone: {
      h: [19, 21],
      n: [19, 25],
      p: [19, 32],
      la: [
        [13, 21],
        [13, 15]
      ],
      ra: [
        [25, 21],
        [25, 15]
      ],
      ll: [
        [16, 36],
        [14, 39]
      ],
      rl: [
        [22, 36],
        [24, 39]
      ],
      ball: [19, 13]
    }
  };
  V.flat.ball = [27, 30];
  V.up.ball = [27, 3];
  const mir = (q) => {
    const f = (a) => [38 - a[0], a[1]];
    return { h: f(q.h), n: f(q.n), p: f(q.p), la: q.ra.map(f), ra: q.la.map(f), ll: q.rl.map(f), rl: q.ll.map(f) };
  };
  V.passR = mir(V.passL);
  V.stepL = mir(V.step);
  V.kickL = mir(V.kick);
  V.kick0L = mir(V.kick0); // drawn both ways, so shirt numbers never come out backwards
  const RR = [0, 1, 2, 3].map((i) => V['run' + i]);
  for (let i = 0; i < 8; i++) V['run' + i] = i % 2 ? mix(RR[i >> 1], RR[((i >> 1) + 1) % 4], 0.5) : RR[i >> 1];
  const DG = ['757', '262', '71747', '71717', '55711', '74717', '74757', '71122', '75757', '75717'];
  DG[0] = '75557';
  DG[1] = '26227';
  const drawV = (kit, look, pose, front, ball, num) => {
    const o = tall(look, 19, 1),
      im = new Px(40, FL.SHEET.H),
      q = V[pose],
      b = look.bulk,
      wd = Math.min(b, 1),
      sk = SKIN[look.skin],
      hr = HAIR[look.hair],
      { n, p } = q,
      st = look.style;
    const arm = (k, s) => {
      const [e, h] = q[k],
        sh = [n[0] + s * (5 + b), n[1] + 2];
      im.line(o(e), o(h), sk, 3);
      im.line(o(sh), o(e), sk, 3.4 + wd * 0.6);
      im.disc(...o(sh), 1.6, 1.8, kit.p === 'yoke' ? kit.t : dk(kit.j, 0.92));
    };
    const leg = (k, s) => {
      const [kn, f] = q[k],
        hip = [p[0] + s * 3, p[1]],
        lift = f[1] < 36;
      im.line(o(kn), o(f), lift ? dk(kit.k, 0.8) : kit.k, 3 + wd);
      im.line(o(hip), o(kn), sk, 4 + wd);
      im.line(o(hip), o([(hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2]), kit.s, 5 + wd);
      const [x, y] = o(f);
      im.rect(x - 2, y, x + 1, y + (lift ? 2 : 1), lift ? [150, 150, 155] : [245, 245, 245]);
    };
    const bl = () => {
      const [x, y] = o(q.ball || [n[0] + 9, n[1] + 11]);
      im.disc(x, y, 3.2, 4.6, SHERRIN);
      im.rect(x - 2, y - 2, x - 2, y + 1, lt(SHERRIN, 0.45));
      im.rect(x, y - 2, x, y + 2, WHITE);
    };
    if (ball && !front) bl();
    leg('ll', -1);
    leg('rl', 1);
    if (!front) {
      arm('la', -1);
      arm('ra', 1);
    }
    const [N, Q] = [o(n), o(p)],
      P0 = kit.p,
      mid = (t) => [N[0] + (Q[0] - N[0]) * t, N[1] + 1 + (Q[1] - N[1] - 1) * t],
      R0 = 4.6 + b,
      pt = (t, w) => {
        const m = mid(t);
        return [m[0] + w * (1 - 0.22 * t), m[1]];
      };
    for (let i = 0; i < 12; i++) {
      const [x, y] = mid(i / 11);
      im.disc(
        x,
        y,
        6.2 - (1.6 * i) / 11 + b,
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
    if (P0 === 'stripe') for (const w of [-R0, 0, R0]) im.line(pt(0.02, w), pt(1, w), kit.t, 1.6);
    if (P0 === 'panel') {
      im.line(pt(0.02, 0), pt(1, 0), kit.t, 3);
      im.line(pt(0.02, R0), pt(1, R0), kit.u, 2.4);
    }
    if (P0 === 'sash') im.line(pt(0, front ? R0 : -R0), pt(1, front ? -R0 : R0), kit.t, 2.6);
    if (front && (P0 === 'v' || P0 === 'chev')) {
      const a = P0 === 'v' ? 0.02 : 0.25,
        z = P0 === 'v' ? 0.6 : 0.62;
      im.line(pt(a, -R0 - 1), pt(z, 0), kit.t, 1.8);
      im.line(pt(z, 0), pt(a, R0 + 1), kit.t, 1.8);
      if (kit.u !== kit.t) {
        im.line(pt(a + 0.22, -R0), pt(z + 0.2, 0), kit.u, 1);
        im.line(pt(z + 0.2, 0), pt(a + 0.22, R0), kit.u, 1);
      }
    }
    if (front && P0 === 'plain') im.rect(...pt(0.35, -1), pt(0.35, 1)[0], pt(0.35, 0)[1] + 2, kit.t);
    const [cx, cy] = o([n[0], n[1] + 3]);
    if (!front) {
      const t = String(num),
        lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
        busy = !['v', 'plain', 'chev'].includes(P0),
        c = lum(kit.j) > 150 ? OUT : [255, 255, 255];
      let X = Math.round(cx) - (t.length > 1 ? 3 : 1);
      if (busy) im.rect(X - 1, Math.round(cy) - 2, X + (t.length > 1 ? 7 : 3), Math.round(cy) + 5, kit.j);
      for (const ch of t) {
        [...DG[+ch]].forEach((row, j) => {
          for (let i = 0; i < 3; i++) if (+row & (4 >> i)) im.set(X + i, Math.round(cy) - 1 + j, c);
        });
        X += 4;
      }
    }
    const [hx, hy] = o(q.h);
    im.rect(hx - 4, hy - 3, hx + 4, hy + 3, sk);
    im.rect(hx - 3, hy - 4, hx + 3, hy + 4, sk);
    if (front) {
      if (st !== 'bald') {
        im.rect(hx - 4, hy - 5, hx + 4, hy - 3, hr);
        im.rect(hx - 4, hy - 3, hx - 4, hy - 1, hr);
        im.rect(hx + 4, hy - 3, hx + 4, hy - 1, hr);
      }
      if (st === 'curly') {
        im.disc(hx, hy - 4, 5.4, 2.4, hr);
        im.rect(hx - 5, hy - 4, hx - 4, hy, hr);
        im.rect(hx + 4, hy - 4, hx + 5, hy, hr);
        for (const i of [-3, 0, 3]) im.set(hx + i, hy - 5, lt(hr, 0.16));
      }
      if (st === 'beard' || look.beard) {
        im.rect(hx - 4, hy + 2, hx + 4, hy + 4, hr);
        im.rect(hx - 1, hy + 2, hx + 1, hy + 2, dk(sk, 0.7));
      }
      im.rect(hx - 2, hy - 1, hx - 2, hy, OUT);
      im.rect(hx + 2, hy - 1, hx + 2, hy, OUT);
    } else if (st !== 'bald') {
      im.rect(hx - 4, hy - 5, hx + 4, hy + 1, hr);
      im.rect(hx - 3, hy + 1, hx + 3, hy + 2, hr);
      im.rect(hx - 3, hy - 5, hx + 2, hy - 5, lt(hr));
      if (st === 'mullet') im.rect(hx - 3, hy + 1, hx + 3, hy + 6, dk(hr, 0.85));
      if (st === 'bun') im.disc(hx, hy - 4, 2, 2, lt(hr, 0.12));
      if (st === 'curly') {
        im.disc(hx, hy - 2, 5.6, 4.2, hr);
        for (const [i, j] of [
          [-3, -4],
          [0, -5],
          [3, -3],
          [-4, -1],
          [1, -1],
          [3, 1],
          [-2, 1]
        ])
          im.set(hx + i, hy + j, lt(hr, 0.16));
      }
    }
    if (st === 'gear') {
      im.rect(hx - 4, hy - 6, hx + 4, front ? hy - 3 : hy + 1, kit.t);
      im.rect(hx - 5, hy - 4, hx - 4, hy + 2, kit.t);
      im.rect(hx + 4, hy - 4, hx + 5, hy + 2, kit.t);
    }
    if (front) {
      if (ball) bl();
      arm('la', -1);
      arm('ra', 1);
    }
    return im.outline();
  };
  const FR = [];
  for (const k of Object.keys(V)) for (const f of ['b', 'f']) for (const h of ['', '_b']) FR.push([k, f, h]);
  const sheet = (kit, d) => {
    const [c, x] = canvas(40 * 12, FL.SHEET.H * Math.ceil(FR.length / 12)),
      fr = {};
    FR.forEach(([k, f, h], i) => {
      const X = (i % 12) * 40,
        Y = Math.floor(i / 12) * FL.SHEET.H;
      drawV(kit, d.look, k, f === 'f', !!h, d.num || 1).blit(x, X, Y);
      fr[f + k + h] = [X, Y, 40, FL.SHEET.H];
    });
    return [c, fr];
  };
  FL.behindSheet = sheet;
})();
