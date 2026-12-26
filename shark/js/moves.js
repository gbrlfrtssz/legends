// The ways to attack and pass (foot, chest, head, shoulder, thigh, volley) and the small differences in each. Only the drawing changes: js/sim.js never reads this file.
// A "take" is one way to do a move. Its numbers are degrees added to the poses in art.js, before (P), at (H) and after (F) the ball.
// Side view order: [torso, near arm x2, far arm x2, kicking leg x2, other leg x2]. lead: when the wind up starts.
// cut: how long the contact is held. rate: how fast the body moves. lift: jump in pixels. ball: contact point in pixels.
(() => {
  const R = Math.random,
    Z = [0, 0, 0, 0, 0, 0, 0, 0, 0],
    T = (name, H, P, F, o = {}) => ({ name, H, P, F, lead: 1, cut: 0.52, rate: 1, lift: 0, ball: [0, 0], roll: 0, cr: 0, ...o });
  const TAKES = {
    shark: [
      T('classic', Z, Z, Z),
      T('upright, high leg', [12, 6, 8, -10, -8, 8, 4, -6, -18], [8, 0, 0, -6, 0, 10, 14, -4, -10], [10, 4, 0, -10, -8, 10, 14, -6, -8], {
        lift: 5,
        lead: 1.12,
        ball: [0, 1],
        roll: 5
      }),
      T('laid back', [-13, -12, -8, 14, 12, -7, -4, 14, 10], [-10, -8, 0, 8, 6, -6, -8, 10, 6], [-9, -6, -6, 8, 6, -8, -10, 10, 6], {
        lift: -3,
        lead: 0.95,
        cut: 0.44,
        ball: [-1, 0],
        roll: -6
      }),
      T('scissor', [3, 10, 16, -8, 0, -2, 0, -34, -34], [4, 14, 20, -6, 0, -26, -34, 34, -14], [4, 6, 10, -4, 0, -12, -16, -26, -26], {
        lift: 2,
        lead: 1.08,
        rate: 1.08,
        roll: 3
      }),
      T('late whip', [-3, -6, -14, 6, 4, -4, 8, 6, -14], [2, -10, -18, 4, 10, 8, -58, 2, -16], [6, 2, 8, -6, -10, -22, -44, 4, -6], {
        lead: 0.86,
        cut: 0.62,
        rate: 1.22,
        ball: [1, 0],
        roll: -2
      }),
      T('arms wide', [6, -40, -26, 24, 6, 2, -6, 2, 14], [2, -34, -28, 20, 10, 4, 8, -8, 12], [2, -26, -16, 14, 4, 4, 10, 2, 14], {
        lift: 1,
        cut: 0.42,
        ball: [0, -1],
        roll: 6
      })
    ],
    // first pass, on the chest
    chest: [
      T('classic', Z, Z, Z),
      T('low knees', [-2, 6, 4, -6, 0, 10, -14, 6, -14], [-2, 4, 8, -4, 4, 10, -12, 6, -12], [4, 4, 6, 0, 0, 8, -10, 4, -8], {
        lead: 1.15,
        cut: 0.44,
        ball: [0, 2],
        cr: -0.05
      }),
      T('tall chest', [7, -8, -10, 6, 4, -14, 6, -4, 20], [6, -4, -6, 4, 0, -10, 8, -2, 18], [-6, -6, -4, 6, 0, -8, 4, -2, 14], {
        lead: 0.9,
        cut: 0.6,
        ball: [0, -2],
        cr: 0.04
      }),
      T('step back', [4, 8, 6, 6, 6, 6, 6, -22, -4], [4, 6, 10, 6, 4, 2, 4, -20, 0], [-3, 4, 6, 4, 4, 4, 2, -14, 2], {
        ball: [-1, 0],
        roll: 3
      }),
      T('arms open', [-3, -30, -12, 28, 18, -2, 2, 0, 6], [0, -26, -16, 24, 14, 0, 2, 0, 4], [2, -20, -14, 16, 8, 0, 0, 0, 4], {
        rate: 0.9,
        cut: 0.56,
        ball: [0, 0],
        roll: -2
      }),
      T('shoulder turn', [-5, 36, 34, -18, -8, 4, -4, -8, 2], [-2, 20, 20, -8, -4, 2, -4, -6, 0], [6, 10, 14, -6, 0, 0, 0, -4, 0], {
        lead: 0.94,
        rate: 1.12,
        ball: [1, 1],
        roll: 5
      })
    ],
    // second pass, with the foot
    set: [
      T('classic', Z, Z, Z),
      T('high knee', [-3, 6, 4, -6, -4, 18, -20, 0, -2], [-2, 4, 6, -4, 0, 12, -10, 2, -2], [-2, 4, 2, -4, -4, 12, -14, 0, 0], {
        lead: 1.12,
        cut: 0.6,
        ball: [0, 1]
      }),
      T('long leg', [-7, -10, -6, 10, 8, -7, 6, 2, -2], [-3, -6, -8, 6, 6, -14, 8, 0, -4], [-6, -8, -6, 8, 6, -6, 4, 2, -2], {
        lead: 1.05,
        cut: 0.44,
        ball: [1, 0],
        roll: -3
      }),
      T('leaning in', [14, 14, 12, -14, -10, 4, -6, -10, -4], [10, 10, 10, -10, -6, 6, 6, -8, -6], [12, 10, 10, -12, -8, -6, -10, -8, -2], {
        rate: 1.12,
        ball: [0, 0],
        roll: 4
      }),
      T('soft knee', [2, -4, 8, 6, 4, 6, 2, 12, -20], [6, 0, 6, 4, 2, 2, -8, 10, -18], [2, -4, 6, 4, 4, 0, -4, 8, -12], {
        lead: 1.18,
        rate: 0.88,
        cut: 0.56,
        ball: [-1, 1],
        cr: -0.03
      }),
      T('quick flick', [-4, -26, -16, 22, 10, 0, 6, -4, 2], [2, -18, -12, 14, 8, 4, 26, 0, 0], [-2, -18, -10, 14, 8, -26, -46, -2, 0], {
        lead: 0.86,
        cut: 0.34,
        rate: 1.2,
        ball: [0, -1],
        roll: 2
      })
    ]
  };
  // the same two passes and attack on their rarer versions: thigh, header and bicycle kick
  const soft = (l, k, only) =>
    l.map((t) => ({ ...t, ...Object.fromEntries('HPF'.split('').map((q) => [q, t[q].map((v, i) => (only.includes(i) ? v * k : 0))])) }));
  TAKES.thigh = soft(TAKES.set, 0.7, [0, 1, 2, 3, 4, 7, 8]);
  TAKES.head = soft(TAKES.shark, 0.6, [0, 1, 2, 3, 4, 7, 8]);
  TAKES.bike = soft(TAKES.shark, 0.6, [1, 2, 3, 4, 7, 8]);
  // ---- other ways to do the same action. The first of each row is the original one.
  // new poses, side view: [torso, near arm x2, far arm x2, kicking leg x2, other leg x2], air
  const { S, SV, B, BV } = FV,
    pose = (k, spec, side, bk) => {
      S[k] = S[k + 'P'] = S[k + 'F'] = spec;
      B[k] = B[k + 'P'] = B[k + 'F'] = { an: spec.an };
      ['P', '', 'F'].forEach((q, i) => {
        const [v, air] = side[i],
          b = bk[i];
        SV[k + q] = [...v, 0, air || 0];
        BV[k + q] = [b.t || 0, ...b.A, ...b.L, b.cr || 1, ...(b.ls || [1, 1]), 1, 1, 1, 1, 0, b.air || 0, 1];
      });
    };
  // a pass with the forehead, feet on the sand
  pose(
    'nod',
    { hb: 1, an: 'h' },
    [[[-16, 34, 58, -12, 24, 36, -34, -8, -46]], [[9, -40, -22, 52, 66, 16, -8, -12, -26]], [[20, -34, -30, 40, 48, 12, -4, -16, -22]]],
    [
      { A: [40, 60, 40, 60], L: [20, -10, 20, -10], cr: 0.84 },
      { A: [58, 36, 58, 36], L: [12, -4, 12, -4], cr: 0.97 },
      { A: [48, 26, 48, 26], L: [10, -2, 10, -2], cr: 0.96 }
    ]
  );
  // a pass on the shoulder: the near arm hangs, the far one opens for balance
  pose(
    'sho',
    { chest: 1, an: 'c' },
    [[[10, 24, 40, 14, 44, 36, -30, -10, -46]], [[-4, 14, 4, 74, 116, 22, -12, -16, -30]], [[-14, -10, -8, 84, 128, 12, -4, -14, -18]]],
    [
      { t: -4, A: [34, 50, 14, 10], L: [20, -8, 20, -8], cr: 0.86 },
      { t: -9, A: [84, 118, 10, 4], L: [16, 0, 14, -2], cr: 0.95 },
      { t: -12, A: [92, 128, 18, 8], L: [12, 0, 10, 0], cr: 0.98 }
    ]
  );
  // a side volley: the body lies in the air and the leg comes across
  pose(
    'vol',
    { b: [5, -7], air: 1 },
    [
      [[-58, 16, -14, 44, 62, 48, -46, 34, -46], 1],
      [[-94, -24, -6, 64, 50, 126, 128, 66, -34], 1],
      [[-86, -34, -20, 72, 60, 84, 66, 104, 34], 1]
    ],
    [
      { t: -34, A: [70, 80, 60, 90], L: [0, -40, 60, 10], air: 1 },
      { t: -66, A: [80, 60, 64, 96], L: [-34, -80, 118, 122], air: 1 },
      { t: -62, A: [80, 60, 60, 90], L: [-10, -30, 86, 70], air: 1 }
    ]
  );
  TAKES.nod = soft(TAKES.chest, 0.6, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  TAKES.sho = soft(TAKES.chest, 0.5, [0, 3, 4, 5, 6, 7, 8]);
  TAKES.vol = soft(TAKES.shark, 0.5, [1, 2, 3, 4, 7, 8]);
  // dz: how much higher, in metres, the ball is drawn when this part of the body meets it. at: contact point, side and back view. w: how often
  const FORMS = {
    shark: [
      { k: 'shark', w: 2 },
      { k: 'head', w: 1 },
      { k: 'vol', w: 1 }
    ],
    chest: [
      { k: 'chest', w: 2 },
      { k: 'nod', w: 1, dz: 0.5 },
      {
        k: 'sho',
        w: 1,
        dz: 0.36,
        at: [
          [-5, -9],
          [8, -8]
        ]
      }
    ],
    set: [
      { k: 'set', w: 2 },
      { k: 'chest', w: 1, dz: 0.5 },
      { k: 'thigh', w: 1, dz: 0.2 }
    ]
  };
  // which joints lead and which follow: hips and torso first, then thigh, shin and hands
  const LAG = [1.12, 1, 0.84, 1, 0.84, 1.1, 0.86, 1, 0.9];
  const base = (k) => k.replace(/[PF]$/, ''),
    g = () => (R() + R() + R()) / 1.5 - 1;
  SL.Moves = {
    TAKES,
    FORMS,
    // the way a player does this action now: never the same new one twice in a row
    form(a, fam, view) {
      const f = (a.fm = a.fm || {});
      if (f.fam !== fam || f.n !== a.seq) {
        const l = FORMS[fam],
          was = (a.lf = a.lf || {}),
          ok = l.filter((q, i) => !i || was[fam] !== i);
        let r = R() * ok.reduce((t, q) => t + q.w, 0),
          i = 0;
        for (const q of ok)
          if ((r -= q.w) <= 0) {
            i = l.indexOf(q);
            break;
          }
        was[fam] = i;
        Object.assign(f, { fam, n: a.seq, i, q: l[i] });
      }
      return f;
    },
    LAG,
    base,
    // a new take for this player: never one of his last two, nor the last one anybody did
    pick(a, fam, view) {
      const n = TAKES[fam].length,
        old = (a.old = a.old || {}),
        o = (old[fam] = old[fam] || []),
        all = (view.lastTake = view.lastTake || {}),
        ok = [];
      for (let i = 0; i < n; i++) if (!o.includes(i) && all[fam] !== i) ok.push(i);
      const i = ok[(R() * ok.length) | 0];
      o.push(i);
      if (o.length > 2) o.shift();
      all[fam] = i;
      return { ...TAKES[fam][i], i, fam, j: Z.map(g), bx: g(), t: 1 + g() * 0.06 };
    },
    // the take a player is using now; seq changes each time the ball is his
    take(a, k, view) {
      const fam = base(k);
      if (!TAKES[fam]) return null;
      if (!a.tk || a.tk.fam !== fam || a.tkn !== a.seq) {
        a.tk = this.pick(a, fam, view);
        a.tkn = a.seq;
      }
      return a.tk;
    },
    // adds the take, a personal habit and a little noise to a pose
    apply(T, k, tk, p, side) {
      const st = /P$/.test(k) ? 'P' : /F$/.test(k) ? 'F' : 'H',
        d = tk[st],
        hb = Math.sin(p.d.num * 12.9 + p.d.cm) * 4,
        q = d.map((v, i) => v + tk.j[i] * (st === 'H' && (i === 5 || i === 6) ? 1.5 : 3) + (i > 0 && i < 5 ? hb * (i < 3 ? 1 : -1) : 0));
      if (side) for (let i = 0; i < 9; i++) T[i] += q[i];
      else {
        T[0] += tk.roll * (st === 'H' ? 1 : 0.6) + tk.j[0] * 1.5;
        T[1] -= q[1] * 0.5;
        T[2] -= q[2] * 0.4;
        T[3] += q[3] * 0.5;
        T[4] += q[4] * 0.4;
        T[5] += q[7] * 0.2;
        T[6] += q[8] * 0.15;
        T[7] += q[5] * 0.35;
        T[8] += q[6] * 0.35;
        T[9] += tk.cr;
      }
    }
  };
})();
