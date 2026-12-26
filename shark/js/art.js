// Players, drawn in code. Real proportions: one metre is 36 pixels for players, net and court.
(() => {
  const { Px, OUT, dk, lt, canvas, css, pack } = FL.px,
    hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    PM = 36,
    rad = Math.PI / 180;
  const SK = ['#F3C09A', '#DFA377', '#C48A5C', '#A06B47', '#845335', '#5E3A26'].map(hx),
    HR = ['#3E2819', '#1A161C', '#C99A55', '#6E4629', '#9A5530', '#D9B25C', '#D98F4E'].map(hx),
    BW = [250, 248, 240];
  const FW = 112,
    FH = 112,
    GX = 56,
    GY = 100;
  const DG = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71122', '75757', '75717'],
    lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  // angles in degrees: 0 hangs down, + goes forward (side) or outwards (front). [upper, lower]
  const S = {
    idle: { t: 2, A: [12, 22], a: [-10, 2], L: [4, 0], l: [-4, -6] },
    ready: { t: 26, A: [40, 78], a: [-22, 30], L: [38, -14], l: [-6, -42], hd: -14 },
    serve: { t: -16, A: [-52, -30], a: [56, 74], L: [76, 68], l: [-3, -6], hd: 10, b: [5, -4] },
    chest: { t: -24, A: [-50, -78], a: [52, 92], L: [30, -12], l: [-2, -34], hd: -4, chest: 1 },
    thigh: { t: -6, A: [-46, -60], a: [58, 86], L: [82, -8], l: [-2, -6], hd: 8, thigh: 1 },
    set: { t: -10, A: [-48, -70], a: [60, 88], L: [50, 66], l: [-2, -8], hd: 14, b: [4, -6] },
    head: { t: 20, A: [-64, -40], a: [74, 40], L: [-6, -74], l: [-30, -88], hd: 8, air: 1, hb: 1 },
    shark: { t: -64, A: [-20, -54], a: [96, 128], L: [150, 158], l: [24, -28], hd: 16, air: 1, b: [6, -9] },
    bike: { t: -122, A: [-30, -40], a: [20, 10], L: [186, 200], l: [118, 64], hd: 20, air: 1, b: [-6, -9] },
    dive: { t: 88, A: [104, 128], a: [60, 84], L: [-92, -112], l: [-80, -92], hd: -26, b: null, hb: 2 },
    win: { t: -4, A: [160, 170], a: [-58, -96], L: [16, 2], l: [-12, -10] },
    ready1: { t: 29, A: [42, 80], a: [-24, 32], L: [44, -18], l: [-6, -46], hd: -16 },
    load: { t: 34, A: [-52, -76], a: [-40, -62], L: [62, -34], l: [28, -54], hd: -14 },
    jump: { t: -10, A: [84, 112], a: [-62, -44], L: [62, -24], l: [-4, -58], hd: 4, air: 1 },
    sad: { t: 20, A: [14, 22], a: [2, 14], L: [5, 0], l: [-5, -6], hd: -22 },
    // before and after the ball: wind up (P) and follow through (F)
    servP: { t: 16, A: [34, 56], a: [-44, -12], L: [-36, -98], l: [14, 4] },
    serveF: { t: -20, A: [-60, -40], a: [72, 98], L: [106, 98], l: [-5, -12] },
    setP: { t: 10, A: [-20, -4], a: [36, 62], L: [-14, -64], l: [9, -2] },
    setF: { t: -14, A: [-56, -82], a: [66, 94], L: [74, 88], l: [-4, -13] },
    chestP: { t: -6, A: [-16, -30], a: [28, 56], L: [28, -18], l: [-8, -46] },
    chestF: { t: 10, A: [14, 36], a: [8, 44], L: [26, -12], l: [-6, -32] },
    thighP: { t: 9, A: [-8, 14], a: [20, 52], L: [18, -34], l: [-3, -9] },
    thighF: { t: 2, A: [-22, -20], a: [32, 54], L: [42, -20], l: [-2, -8] },
    sharkP: { t: -30, A: [14, 4], a: [62, 92], L: [92, 40], l: [8, -52], air: 1 },
    sharkF: { t: -40, A: [-42, -62], a: [92, 122], L: [90, 58], l: [14, -34], air: 1 },
    headP: { t: -22, A: [124, 152], a: [-70, -48], L: [-18, -82], l: [-36, -94], air: 1 },
    headF: { t: 46, A: [-82, -62], a: [48, 18], L: [16, -42], l: [-8, -58], air: 1 },
    bikeP: { t: -86, A: [-8, -28], a: [40, 52], L: [112, 64], l: [152, 102], air: 1 },
    bikeF: { t: -126, A: [-34, -52], a: [10, 0], L: [128, 88], l: [172, 152], air: 1 },
    land: { t: 32, A: [42, 64], a: [-42, -20], L: [56, -40], l: [24, -58] },
    getup: { t: 58, A: [18, 0], a: [30, 8], L: [74, -28], l: [-26, -88] },
    brush: { t: 32, A: [28, -24], a: [18, -34], L: [10, -2], l: [-4, -10] },
    tired: { t: 46, A: [24, 10], a: [16, 4], L: [18, -8], l: [6, -16] },
    five: { t: -3, A: [128, 164], a: [-14, 14], L: [12, 0], l: [-10, -10] },
    hug: { t: 10, A: [78, 104], a: [70, 112], L: [10, 0], l: [-8, -10] },
    knees: { t: -20, A: [-64, -84], a: [150, 166], L: [14, -86], l: [4, -88] },
    hands: { t: -5, A: [126, 216], a: [118, 208], L: [5, 0], l: [-5, -6] },
    pump: { t: 4, A: [84, 172], a: [-24, 24], L: [18, 0], l: [-10, -14] }
  };
  // front and back, + is to the player's right side on screen: [left upper, left lower, right upper, right lower]
  const B = {
    idle: { A: [12, 6, 12, 6], L: [5, 3, 5, 3] },
    arms: { A: [20, -82, 20, -78], L: [8, 4, 8, 4], cross: 1 },
    hips: { A: [44, -38, 44, -38], L: [9, 4, 9, 4] },
    win: { A: [150, 168, 150, 168], L: [12, 5, 12, 5] },
    flex: { A: [84, 172, 84, 172], L: [12, 5, 12, 5] },
    point: { A: [14, 6, 160, 172], L: [8, 4, 8, 4] },
    run0: { A: [16, -34, 14, 10], L: [5, 0, 6, 2], ls: [1, 0.5], lt: [1, 0.92], as: [0.6, 1] },
    run1: { A: [14, -6, 14, -6], L: [5, 2, 5, 2], ls: [1, 0.92] },
    run2: { A: [14, 10, 16, -34], L: [6, 2, 5, 0], ls: [0.5, 1], lt: [0.92, 1], as: [1, 0.6] },
    run3: { A: [14, -6, 14, -6], L: [5, 2, 5, 2], ls: [0.92, 1] },
    ready1: { A: [50, 100, 50, 100], L: [26, -8, 26, -8], cr: 0.8 },
    load: { A: [34, 20, 34, 20], L: [30, -16, 30, -16], cr: 0.66 },
    jump: { A: [92, 126, 92, 126], L: [10, -4, 14, -6], ls: [0.55, 0.8], air: 1 },
    sad: { A: [8, -6, 8, -6], L: [5, 3, 5, 3], hd: 3 },
    serve: { A: [56, 70, 50, 78], L: [3, 2, 34, 48] },
    chest: { A: [82, 70, 82, 70], L: [16, 2, 16, 2], cr: 0.93, an: 'c' },
    thigh: { A: [58, 40, 58, 40], L: [3, 2, 38, -34], ls: [1, 0.9], an: 't' },
    bike: { t: -74, A: [70, 96, 64, 110], L: [-52, -18, 150, 170], air: 1 },
    dive: { t: 80, A: [96, 84, 76, 92], L: [86, 92, -78, -88], an: 'h', nn: 1 },
    ready: { A: [48, 96, 48, 96], L: [24, -6, 24, -6], cr: 0.86 },
    set: { A: [62, 84, 70, 96], L: [5, 3, 28, 58] },
    shark: { t: -34, A: [58, 40, 60, 96], L: [-2, -14, 142, 166], air: 1 },
    head: { t: 4, A: [66, 40, 70, 44], L: [8, -6, 8, -10], air: 1, an: 'h' },
    servP: { A: [44, 54, 38, 50], L: [4, 2, 8, -6], ls: [1, 0.45] },
    serveF: { A: [60, 76, 54, 84], L: [3, 2, 52, 72] },
    setP: { A: [46, 60, 46, 66], L: [5, 3, 8, -4], ls: [1, 0.55] },
    setF: { A: [64, 88, 72, 100], L: [5, 3, 44, 80] },
    chestP: { A: [58, 64, 58, 64], L: [18, 0, 18, 0], cr: 0.9, an: 'c' },
    chestF: { A: [40, 30, 40, 30], L: [14, 2, 14, 2], cr: 0.96, an: 'c' },
    thighP: { A: [44, 50, 44, 50], L: [6, 2, 12, -8], ls: [1, 0.7], an: 't' },
    thighF: { A: [46, 34, 46, 34], L: [4, 2, 20, -14], an: 't' },
    sharkP: { t: -14, A: [62, 66, 72, 102], L: [4, -10, 80, 98], air: 1 },
    sharkF: { t: -20, A: [64, 50, 66, 90], L: [2, -10, 88, 58], air: 1 },
    headP: { A: [122, 152, 122, 152], L: [10, -8, 10, -8], ls: [0.6, 0.6], air: 1, an: 'h' },
    headF: { A: [74, 30, 74, 30], L: [10, -6, 10, -6], ls: [0.8, 0.8], tk: 0.88, air: 1, an: 'h' },
    bikeP: { t: -50, A: [70, 90, 66, 104], L: [-20, -6, 110, 130], air: 1 },
    bikeF: { t: -70, A: [70, 96, 64, 110], L: [-40, -10, 110, 90], air: 1 },
    land: { A: [46, 30, 46, 30], L: [34, -20, 34, -20], cr: 0.62 },
    getup: { A: [30, 0, 30, 0], L: [42, -30, 42, -30], cr: 0.5, tk: 0.8 },
    brush: { A: [22, -26, 22, -26], L: [6, 3, 6, 3], tk: 0.88 },
    tired: { A: [28, -18, 28, -18], L: [11, 0, 11, 0], cr: 0.95, tk: 0.72 },
    five: { A: [12, 6, 140, 170], L: [8, 3, 8, 3] },
    hug: { A: [78, 30, 78, 30], L: [8, 3, 8, 3] },
    knees: { A: [146, 166, 146, 166], L: [12, 0, 12, 0], ls: [0.16, 0.16] },
    hands: { A: [126, -152, 126, -152], L: [7, 3, 7, 3] },
    pump: { A: [34, 150, 60, 172], L: [12, 5, 12, 5] }
  };
  // a pose as a row of numbers
  const SV = {},
    BV = {},
    nz = (v, d) => (v === undefined ? d : v);
  for (const k in S) {
    const q = S[k];
    SV[k] = [q.t, ...q.A, ...q.a, ...q.L, ...q.l, q.hd || 0, q.air || 0];
  }
  for (const k in B) {
    const q = B[k];
    BV[k] = [
      q.t || 0,
      ...q.A,
      ...q.L,
      nz(q.cr, 1),
      ...(q.ls || [1, 1]),
      ...(q.lt || [1, 1]),
      ...(q.as || [1, 1]),
      q.hd || 0,
      q.air || 0,
      nz(q.tk, 1)
    ];
  }
  // ---- walking and running, from the ground covered: ph turns once every two steps, s is 0 standing to 1 sprinting
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    PI = Math.PI;
  const step = (p, s) => {
    const th = 6 + 16 * s + (17 + 16 * s) * Math.sin(p),
      fx = 7 + 9 * s + (26 + 62 * s) * Math.max(0, Math.cos(p + 0.45));
    return [th, th - fx];
  };
  const gaitS = (ph, s, lean = 0) => {
    const [a, b] = step(ph, s),
      [c, d] = step(ph + PI, s),
      w = Math.sin(ph),
      u = 15 + 38 * s,
      e = 18 + 64 * s;
    return [
      4 + 9 * s + lean,
      4 - u * w,
      4 - u * w + e + 10 * s * Math.max(0, -w),
      4 + u * w,
      4 + u * w + e + 10 * s * Math.max(0, w),
      a,
      b,
      c,
      d,
      0,
      0.5 * s * w * w
    ];
  };
  // quick side steps, low, always facing the ball
  const shufS = (ph, s, lean = 0) => {
    const o = Math.sin(ph),
      k = 0.5 + 0.5 * s,
      u = Math.max(0, Math.cos(ph)),
      v = Math.max(0, -Math.cos(ph));
    return [
      22 + lean,
      38 + 6 * o,
      76 + 6 * o,
      -20 + 8 * o,
      30 + 8 * o,
      24 + 15 * o * k,
      -12 - 10 * u * k,
      -8 - 15 * o * k,
      -36 - 16 * v * k,
      0,
      0
    ];
  };
  const gaitB = (ph, s) => {
    const w = Math.sin(ph),
      k = 0.35 + 0.65 * s,
      f = Math.max(0, Math.cos(ph + 0.45)),
      h = Math.max(0, Math.cos(ph + PI + 0.45));
    return [
      2.2 * w * k,
      15 + 4 * w,
      2 - 34 * Math.max(0, w) * s,
      15 - 4 * w,
      2 - 34 * Math.max(0, -w) * s,
      5,
      1,
      5,
      1,
      1,
      1 - 0.62 * h * k,
      1 - 0.62 * f * k,
      1 - 0.1 * h,
      1 - 0.1 * f,
      1 - 0.42 * Math.max(0, w) * k,
      1 - 0.42 * Math.max(0, -w) * k,
      0,
      0,
      1 - 0.04 * s
    ];
  };
  const shufB = (ph, s) => {
    const o = Math.sin(ph),
      k = 0.5 + 0.5 * s,
      u = Math.max(0, Math.cos(ph)),
      v = Math.max(0, -Math.cos(ph));
    return [
      3 * Math.cos(ph) * k,
      48,
      94,
      48,
      94,
      20 + 12 * o * k,
      -4,
      20 - 12 * o * k,
      -4,
      0.87 + 0.04 * u,
      1 - 0.22 * u * k,
      1 - 0.22 * v * k,
      1,
      1,
      1,
      1,
      0,
      0,
      0.96
    ];
  };
  // a few steps of samba
  const dance = (t, sd) => {
    const w = Math.sin(t * 10),
      v = Math.cos(t * 10),
      z = Math.sin(t * 5);
    return sd
      ? [
          4 + 5 * z,
          60 + 34 * w,
          120 + 30 * w,
          60 - 34 * w,
          120 - 30 * w,
          16 + 22 * Math.max(0, w),
          -6 - 34 * Math.max(0, v),
          6 + 22 * Math.max(0, -w),
          -10 - 34 * Math.max(0, -v),
          0,
          0
        ]
      : [
          7 * z,
          66 + 26 * w,
          120 + 24 * w,
          66 - 26 * w,
          120 - 24 * w,
          8 + 10 * Math.max(0, w),
          -2,
          8 + 10 * Math.max(0, -w),
          -2,
          0.95,
          1 - 0.3 * Math.max(0, v),
          1 - 0.3 * Math.max(0, -v),
          1,
          1,
          1,
          1,
          0,
          0,
          1
        ];
  };
  const LK = (p) => ({ num: p[1], skin: p[2], hair: p[3], style: p[4], beard: p[5], cm: p[6], b: p[7] || 0, ...(p[8] || {}) });
  const K = (k) => ({ j: hx(k.j), t: hx(k.t), s: hx(k.s), stripes: k.stripes });
  const limb = (im, a, b, w0, w1, c, o = {}) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4)),
      C = [c, dk(c, 0.84), lt(c, 0.1)],
      P = C.map(pack),
      I = o.ink ? C.map((q) => pack(dk(q, 0.62))) : P;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        cx = a[0] + (b[0] - a[0]) * t,
        cy = a[1] + (b[1] - a[1]) * t,
        bul = o.calf ? Math.max(0, 1 - Math.abs(t - 0.3) / 0.3) * 0.5 : 0,
        r = (w0 + (w1 - w0) * t) / 2 + bul,
        R = (r + 0.2) ** 2;
      for (let y = Math.round(cy - r); y <= cy + r; y++)
        for (let x = Math.round(cx - r); x <= cx + r; x++) {
          if ((x - cx) ** 2 + (y - cy) ** 2 > R) continue;
          const q = x - cx > r * 0.35 ? 1 : x - cx < -r * 0.55 ? 2 : 0;
          im.set(x, y, (o.ink && (x * 7 + y * 5) % 4 < 2 ? I : P)[q]);
        }
    }
  };
  const TALL = /quiff|mop|curltop|twists|mohawk|dreads|side|slick/;
  const HX = (im, x, y, l, v, e = {}) => {
    const hs = Math.round(cl(e.hs || 0, -1.6, 1.6));
    const sk = SK[l.skin],
      hr = HR[l.hair],
      bc = HR[l.bc ?? l.hair],
      hi = lt(hr, 0.2),
      sd = dk(sk, 0.84),
      br = dk(hr, 0.95),
      st = l.style,
      s = v === 's',
      f = v === 'f',
      b = v === 'b',
      r = (a, c, d, e, q) => im.rect(x + a, y + c, x + d, y + e, q),
      p = (a, c, q) => im.set(x + a, y + c, q);
    if (st === 'dreads') {
      if (s) {
        r(-6, -2, -4, 1, hr);
        r(-6 + hs, 2, -4 + hs, 5, hr);
        r(-5, 0, -5, 1, hi);
        r(-5 + hs, 2, -5 + hs, 5, hi);
      } else {
        r(-5, -1, -5, 2, hr);
        r(5, -1, 5, 2, hr);
        r(-5 + hs, 3, -5 + hs, 5, hr);
        r(5 + hs, 3, 5 + hs, 5, hr);
      }
    }
    if (st === 'bun') s ? im.disc(x - 6 + Math.min(0, hs), y - 4, 1.6, 1.6, hr) : im.disc(x + hs, y - 7, 1.8, 1.4, hr);
    // skull and jaw
    r(-4, -4, 4, 2, sk);
    r(-3, 3, 3, 3, sk);
    r(s ? -1 : -2, 4, s ? 3 : 2, 4, sk);
    r(-3, -5, 3, -5, sk);
    if (s) {
      r(-4, 3, -3, 3, null);
      r(-4, 2, -4, 2, sd);
      p(5, 1, sk);
      p(5, 0, sk);
    } else {
      r(3, -2, 4, 2, sd);
      r(2, 3, 3, 3, sd);
    }
    const low = /fade|buzz|mohawk|band|curltop|twists/.test(st),
      shv = [0, 1, 2].map((i) => sk[i] * 0.45 + hr[i] * 0.55);
    if (b) {
      r(-4, -5, 4, low ? -2 : 1, hr);
      r(-3, -6, 3, -6, hr);
      if (low) r(-4, -1, 4, 1, shv);
      else r(-3, 2, 3, 2, hr);
      p(-5, -1, sk);
      p(5, -1, sk);
      r(-2, -6, 0, -6, hi);
    } else if (f) {
      r(-4, -5, 4, -4, hr);
      r(-3, -6, 3, -6, hr);
      const c = low ? shv : hr;
      r(-4, -3, -4, -2, c);
      r(4, -3, 4, -2, c);
      r(-5, -1, -5, 1, sd);
      r(5, -1, 5, 1, sd);
    } else {
      r(-4, -5, 3, -4, hr);
      r(-3, -6, 3, -6, hr);
      const c = low ? shv : hr;
      r(-4, -3, -2, low ? 0 : 1, c);
      r(-1, -1, -1, 1, sd);
      r(0, -2, 0, 0, low ? shv : hr);
      p(-1, -3, c);
    }
    if (st === 'buzz') {
      r(-3, -6, 3, -6, shv);
      r(-4, -5, b ? 4 : f ? 4 : 3, b ? -1 : -4, shv);
      if (!b) r(f ? -3 : 0, -4, 3, -4, sk);
    }
    if (st === 'short') r(-2, -6, 1, -6, hi);
    if (st === 'side') {
      r(-3, -7, 3, -6, hr);
      r(-2, -7, 2, -7, hi);
      if (f) {
        r(-3, -4, 1, -4, hr);
        p(3, -4, sk);
        p(-3, -3, hr);
      }
      if (s) r(1, -4, 4, -4, hr);
    }
    if (st === 'slick') {
      r(-3, -7, 2, -6, hr);
      r(-2, -7, 0, -7, hi);
      if (!b) {
        f ? (r(-4, -4, -4, 0, hr), r(4, -4, 4, 0, hr), r(-2, -4, 2, -4, sk)) : (r(-5, -4, -3, 2, hr), r(1, -4, 3, -4, sk));
      } else r(-4, 1, 4, 3, hr);
    }
    if (st === 'quiff') {
      r(-3, -7, 3, -6, hr);
      r(s ? 0 : -1, -8, 3, -7, hr);
      r(s ? 1 : 0, -8, 2, -8, hi);
      if (s) p(4, -7, hr);
    }
    if (st === 'mop') {
      r(-4, -7, 4, -5, hr);
      r(-3, -7, 0, -7, hi);
      if (!b) {
        r(-3, -4, 4, -3, hr);
        p(-1, -3, sk);
        p(2, -3, sk);
        if (f) {
          r(-4, -3, -4, 0, hr);
          r(4, -3, 4, 0, hr);
        }
      }
    }
    if (st === 'curltop') {
      r(-4, -7, 4, -5, hr);
      r(-3, -8, 3, -8, hr);
      for (const [a, c] of [
        [-5, -6],
        [5, -6],
        [-2, -9],
        [1, -9]
      ])
        p(a, c, hr);
      for (const [a, c] of [
        [-3, -7],
        [-1, -8],
        [1, -7],
        [3, -8],
        [-2, -5],
        [2, -5]
      ])
        p(a, c, hi);
    }
    if (st === 'twists') {
      const tp = l.tip !== undefined ? HR[l.tip] : hi;
      r(-4, -6, 4, -5, hr);
      for (const a of [-4, -2, 0, 2, 4]) {
        r(a, -8, a, -6, hr);
        p(a, l.tip !== undefined ? -8 : -7, tp);
        if (l.tip !== undefined) p(a, -7, tp);
      }
    }
    if (st === 'mohawk') {
      if (s) {
        r(-4, -8, 3, -6, hr);
        r(-3, -8, 1, -8, hi);
      } else {
        r(-2, -8, 2, -5, hr);
        r(-1, -8, 0, -8, hi);
        r(-4, -5, -3, -4, shv);
        r(3, -5, 4, -4, shv);
        p(-3, -6, shv);
        p(3, -6, shv);
      }
    }
    if (st === 'dreads') {
      r(-4, -7, 4, -5, hr);
      for (const a of [-3, 0, 3]) r(a, -7, a, -5, hi);
      if (b) {
        r(-4, 0, 4, 6, hr);
        for (const a of [-3, 0, 3]) r(a, -3, a, 6, hi);
      }
    }
    if (st === 'bun') r(-2, -6, 1, -6, hi);
    if (st === 'band') {
      r(-4, -5, s ? 3 : 4, -5, shv);
      r(-3, -6, 3, -6, shv);
      r(-4, -4, s ? 4 : 4, -3, [250, 250, 250]);
      if (s) r(-4, -3, -4, -3, [215, 215, 215]);
    }
    if (hs && TALL.test(st)) im.slide(y - 10, y - 7, x - 7, x + 7, hs);
    if (b) return;
    x += f ? cl(Math.round(e.gx || 0), -1, 1) : 0;
    y += cl(Math.round(e.gy || 0), -1, 1);
    if (l.beard === 1) {
      const c = [0, 1, 2].map((i) => sk[i] * 0.66 + bc[i] * 0.34);
      f
        ? (r(-3, 3, 3, 3, c), r(-2, 4, 2, 4, c), p(-4, 2, c), p(4, 2, c), r(-1, 2, 1, 2, c))
        : (r(-2, 3, 3, 3, c), r(-1, 4, 3, 4, c), p(-2, 2, c), r(2, 2, 4, 2, c));
    }
    if (l.beard === 2) {
      f
        ? (r(-4, 1, -4, 2, bc), r(4, 1, 4, 2, bc), r(-3, 3, 3, 4, bc), r(-2, 5, 2, 5, bc), r(-3, 2, 3, 2, bc))
        : (r(-2, 1, -1, 4, bc), r(-1, 3, 4, 4, bc), r(0, 5, 3, 5, bc), r(1, 2, 4, 2, bc));
    }
    if (l.beard === 3) {
      f ? (r(-1, 2, 1, 2, bc), r(-1, 4, 1, 4, bc)) : (r(3, 2, 4, 2, bc), r(2, 4, 4, 4, bc));
    }
    if (f) {
      for (const q of [-1, 1]) {
        r(q * 2 - (q < 0 ? 1 : 0), -1, q * 2 + (q > 0 ? 1 : 0), -1, [255, 255, 255]);
        p(q * 2, -1, OUT);
        r(q * 2 - (q < 0 ? 1 : 0), -2, q * 2 + (q > 0 ? 1 : 0), -2, br);
      }
      p(0, 0, sd);
      p(0, 1, dk(sk, 0.72));
      r(-1, 3, 1, 3, l.beard === 2 ? [176, 96, 86] : dk(sk, 0.6));
      if (l.red) {
        p(-3, 1, [236, 150, 120]);
        p(3, 1, [236, 150, 120]);
      }
    } else {
      r(2, -1, 3, -1, [255, 255, 255]);
      p(3, -1, OUT);
      r(1, -2, 4, -2, br);
      p(4, 1, sd);
      r(3, 3, 4, 3, l.beard === 2 ? [176, 96, 86] : dk(sk, 0.6));
      if (l.red) p(2, 1, [236, 150, 120]);
    }
  };
  const vec = (a, l) => [Math.sin(a * rad) * l, Math.cos(a * rad) * l],
    add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  // share of body height
  // leg + torso + neck = .819 of h; head and feet add 12.5 px, so the sum is the true height
  const dim = (l) => {
    const H = ((l.cm / 100) * PM - 12.5) / 0.819;
    return { H, sh: H * 0.247, th: H * 0.252, to: H * 0.285, nk: H * 0.035, ua: H * 0.165, fa: H * 0.175, hw: H * 0.112 + l.b * 0.9 };
  };
  const foot = (im, k, f, c) => {
    const [x, y] = f,
      dx = f[0] - k[0],
      dy = f[1] - k[1];
    if (dy > Math.abs(dx) * 0.7) im.rect(x - 1, y - 1, x + 4, y + 1, c);
    else if (dy < 0) {
      im.rect(x - 1, y - 5, x + 1, y, c);
    } else im.rect(x - 1, y - 4, x + 1, y + 1, c);
  };
  const sideV = (im, kit, l, z, spec = {}, e = {}) => {
    im.clear();
    const q = { t: z[0], A: [z[1], z[2]], a: [z[3], z[4]], L: [z[5], z[6]], l: [z[7], z[8]] },
      air = z[10],
      d = dim(l),
      sk = SK[l.skin],
      hp = [0, 0],
      up = vec(180 - q.t, d.to),
      n = add(hp, up),
      J = {},
      m = d.H / 65,
      lie = cl((Math.abs(q.t) - 60) / 26, 0, 1);
    for (const [k, g] of [
      ['L', 1],
      ['l', 1],
      ['A', 0],
      ['a', 0]
    ]) {
      const o = g ? hp : add(n, vec(-q.t, 2 * m)),
        E = add(o, vec(q[k][0], g ? d.th : d.ua)),
        h = add(E, vec(q[k][1], g ? d.sh : d.fa));
      J[k] = [o, E, h];
    }
    // on the ground the lowest foot or knee touches the sand; in the air the hips lead and the legs may tuck
    const gr = Math.max(J.L[2][1], J.l[2][1], J.L[1][1], J.l[1][1], lie ? n[1] + 18 * lie : -99),
      low = gr + ((d.sh + d.th) * 0.97 - gr) * air * (q.t < -100 ? 0 : 1) + 2,
      hx0 = add(n, vec(180 - q.t * 0.7, d.nk + 5)),
      dx = GX - (q.t > 60 ? (n[0] / 2) * lie : 0),
      T = (a) => [a[0] + dx, a[1] + GY - low];
    const w = 1 + l.b * 0.12,
      arm = (k, s) => {
        const [o, e, h] = J[k].map(T),
          c = s ? dk(sk, 0.78) : sk,
          ik = l.ink && (l.ink === 3 || (s ? l.ink === 2 : l.ink === 1));
        limb(im, o, e, 4.6 * w * m, 3.8 * m, c, { ink: ik });
        limb(im, e, h, 3.8 * m, 2.8 * m, c, { ink: ik });
        im.disc(h[0], h[1], 1.7 * m, 1.7 * m, c);
        const mid = [o[0] * 0.35 + e[0] * 0.65, o[1] * 0.35 + e[1] * 0.65];
        limb(im, o, mid, 6.2 * w * m, 5.4 * w * m, s ? dk(kit.j, 0.72) : kit.j);
        const z = [o[0] * 0.28 + e[0] * 0.72, o[1] * 0.28 + e[1] * 0.72];
        limb(im, mid, z, 5.2 * w * m, 5.2 * w * m, s ? dk(kit.t, 0.72) : kit.t);
      };
    const leg = (k, s) => {
      const [o, e, h] = J[k].map(T),
        g = (c) => (s ? dk(c, 0.76) : c);
      limb(im, e, h, 5 * w * m, 3 * m, g(sk), { calf: 1 });
      limb(im, o, e, 7.4 * w * m, 5.2 * w * m, g(sk));
      foot(im, e, h, g(sk));
      const mid = [o[0] * 0.3 + e[0] * 0.7, o[1] * 0.3 + e[1] * 0.7];
      limb(im, o, mid, 8.4 * w * m, 7.8 * w * m, g(kit.s));
    };
    arm('a', 1);
    leg('l', 1);
    leg('L', 0);
    const kc = kk(kit);
    const N0 = T(n),
      P0 = T(hp),
      ax = [P0[0] - N0[0], P0[1] - N0[1]],
      L = Math.hypot(...ax),
      u = [ax[0] / L, ax[1] / L],
      v = [u[1], -u[0]];
    for (let i = 0; i <= L * 2; i++) {
      const t = i / (L * 2),
        hw0 = (t < 0.15 ? 3.4 + t * 8 : 4.7 - t * 0.9) * m * w,
        fl = t > 0.55 ? (t - 0.55) * 2.2 * (e.sw || 0) : 0,
        hw = hw0 + Math.max(0, -fl);
      for (let j = -Math.round((hw0 + Math.max(0, fl)) * 2); j <= hw * 2; j++) {
        const z = j / 2,
          X = N0[0] + u[0] * (t * L) + v[0] * z,
          Y = N0[1] + u[1] * (t * L) + v[1] * z;
        const st = kit.stripes && Math.abs(((z + 20) % 4) - 2) < 1;
        im.set(Math.round(X), Math.round(Y), t < 0.05 ? kc.t[0] : (st ? kc.t : kc.j)[z < -hw0 * 0.35 ? 1 : z > hw0 * 0.6 ? 2 : 0]);
      }
    }
    const H0 = T(hx0);
    limb(im, T(n), H0, 4, 4, dk(sk, 0.86));
    const a = Math.round(H0[0]),
      c = Math.round(H0[1]);
    if (q.t < -80) {
      const t = HB.clear();
      HX(t, 15, 15, l, 's');
      t.d.forEach((z, i) => {
        if (z) {
          const p = (i % 30) - 15,
            o = ((i / 30) | 0) - 15;
          im.set(a + o, c - p, z);
        }
      });
    } else HX(im, a, c, l, 's', e);
    arm('A', 0);
    im.outline();
    const F = T(J.L[2]),
      Kn = T(J.L[1]),
      p = spec;
    im.foot = F;
    im.ball = p.b
      ? [F[0] + p.b[0], F[1] + p.b[1]]
      : p.chest
        ? [N0[0] + 9, N0[1] + 1]
        : p.thigh
          ? [Kn[0] + 1, Kn[1] - 9]
          : p.hb === 2
            ? [a + 11, c - 1]
            : p.hb
              ? [a + 10, c - 6]
              : null;
    return im;
  };
  const HB = new Px(30, 30),
    kk = (kit) =>
      kit.kc ||
      (kit.kc = { j: [kit.j, dk(kit.j, 0.82), lt(kit.j, 0.12)].map(pack), t: [kit.t, dk(kit.t, 0.82), lt(kit.t, 0.12)].map(pack) });
  const side = (kit, l, pose) => sideV(new Px(FW, FH), kit, l, SV[pose], S[pose]);
  const backV = (im, kit, l, z, front, spec = {}, e = {}) => {
    im.clear();
    const q = {
        t: z[0],
        A: z.slice(1, 5),
        L: z.slice(5, 9),
        cr: z[9],
        ls: z.slice(10, 12),
        lt: z.slice(12, 14),
        as: z.slice(14, 16),
        hd: z[16],
        cross: spec.cross,
        an: spec.an
      },
      air = z[17],
      d = { ...dim(l) };
    d.to *= z[18];
    const sk = SK[l.skin],
      m = d.H / 65,
      w = 1 + l.b * 0.12,
      tl = q.t,
      cr = q.cr,
      lie = cl((Math.abs(tl) - 50) / 24, 0, 1),
      n = [Math.sin(tl * rad) * d.to, -Math.cos(tl * rad) * d.to],
      J = {},
      hs = d.H * 0.042;
    [
      [-1, 0],
      [1, 2]
    ].forEach(([s, i]) => {
      const o = [s * hs, 0],
        e = [o[0] + s * Math.sin(q.L[i] * rad) * d.th, Math.cos(q.L[i] * rad) * d.th * cr * (q.lt ? q.lt[i / 2] : 1)],
        sl = d.sh * (q.ls ? q.ls[i / 2] : 1),
        h = [e[0] + s * Math.sin(q.L[i + 1] * rad) * sl, e[1] + Math.cos(q.L[i + 1] * rad) * sl * cr];
      J['L' + s] = [o, e, h];
      const p = [n[0] + s * Math.cos(tl * rad) * (d.hw - 1.6), n[1] + s * Math.sin(tl * rad) * (d.hw - 1.6) + 2.4 * m],
        g = [p[0] + s * Math.sin(q.A[i] * rad) * d.ua, p[1] + Math.cos(q.A[i] * rad) * d.ua],
        fl = d.fa * (q.as ? q.as[i / 2] : 1),
        k = [g[0] + s * Math.sin(q.A[i + 1] * rad) * fl, g[1] + Math.cos(q.A[i + 1] * rad) * fl];
      J['A' + s] = [p, g, k];
    });
    const gr = Math.max(J['L-1'][2][1], J.L1[2][1], lie ? n[1] + 7 * lie : -99),
      low = gr + ((d.sh + d.th) * 0.97 - gr) * air + 2,
      T = (a) => [a[0] + GX, a[1] + GY - low];
    const arm = (s) => {
      const [o, e, h] = J['A' + s].map(T),
        ik = l.ink && (l.ink === 3 || (l.ink === 1 ? s < 0 : s > 0));
      limb(im, o, e, 4.6 * w * m, 3.8 * m, sk, { ink: ik });
      limb(im, e, h, 3.8 * m, 2.8 * m, sk, { ink: ik });
      im.disc(h[0], h[1], 1.6 * m, 1.6 * m, sk);
      const mid = [o[0] * 0.35 + e[0] * 0.65, o[1] * 0.35 + e[1] * 0.65];
      limb(im, o, mid, 6 * w * m, 5.2 * w * m, dk(kit.j, 0.92));
      const z = [o[0] * 0.25 + e[0] * 0.75, o[1] * 0.25 + e[1] * 0.75];
      limb(im, mid, z, 5 * w * m, 5 * w * m, kit.t);
    };
    const leg = (s) => {
      const [o, e, h] = J['L' + s].map(T);
      limb(im, e, h, 5 * w * m, 3 * m, sk, { calf: 1 });
      limb(im, o, e, 7 * w * m, 5 * w * m, sk);
      if (h[1] > e[1]) im.rect(h[0] - 2 + (s > 0 ? 0 : -1), h[1] - 1, h[0] + 2 + (s > 0 ? 1 : 0), h[1] + 1, sk);
      else im.rect(h[0] - 1, h[1] - 4, h[0] + 1, h[1] + 1, sk);
      if (!front && h[1] < e[1]) im.rect(h[0] - 1, h[1] - 4, h[0] + 1, h[1] + 1, lt(sk, 0.18));
      const mid = [o[0] * 0.32 + e[0] * 0.68, o[1] * 0.32 + e[1] * 0.68];
      limb(im, o, mid, 8 * w * m, 7.8 * w * m, kit.s);
      const y0 = o[1],
        xx = s * 3.2 * w * m;
      for (let i = 1; i < 9; i++) {
        const t = i / 9;
        im.set(Math.round(o[0] + (mid[0] - o[0]) * t + xx), Math.round(o[1] + (mid[1] - o[1]) * t), kit.t);
      }
    };
    const kc = kk(kit);
    leg(-1);
    leg(1);
    if (!front || !q.cross) {
      arm(-1);
      arm(1);
    }
    const N0 = T(n),
      P0 = T([0, 0]),
      L = d.to + 2,
      u = [(P0[0] - N0[0]) / d.to, (P0[1] - N0[1]) / d.to],
      v = [u[1], -u[0]];
    for (let i = 0; i <= L * 2; i++) {
      const t = i / (L * 2),
        hw = t < 0.12 ? d.hw * (0.55 + t * 3.7) : d.hw - (t - 0.12) * d.hw * 0.36,
        fl = t > 0.6 ? (t - 0.6) * 2.2 * (e.sw || 0) : 0;
      for (let j = -Math.round((hw + Math.max(0, -fl)) * 2); j <= (hw + Math.max(0, fl)) * 2; j++) {
        const z = j / 2,
          X = Math.round(N0[0] + u[0] * t * L + v[0] * z),
          Y = Math.round(N0[1] + u[1] * t * L + v[1] * z);
        const st = kit.stripes && (((z + 22) % 5) + 5) % 5 < 2;
        im.set(X, Y, (st ? kc.t : kc.j)[z > hw * 0.55 ? 1 : z < -hw * 0.72 ? 2 : 0]);
      }
    }
    const lk = kit.stripes || lum(kit.j) > 135,
      nc = lk ? OUT : [255, 255, 255],
      s = String(l.num),
      st = (X, Y, k) => {
        for (const ch of s) {
          [...DG[+ch]].forEach((r, j) => {
            for (let i = 0; i < 3; i++)
              if (+r & (4 >> i))
                for (let a = 0; a < k[0]; a++) for (let b = 0; b < k[1]; b++) im.set(X + i * k[0] + a, Y + j * k[1] + b, nc);
          });
          X += 3 * k[0] + 1;
        }
      };
    if ((!q.cross || !front) && Math.abs(tl) < 60) {
      if (front) st(Math.round(N0[0] + u[0] * 8) - (s.length > 1 ? 3 : 1), Math.round(N0[1] + 7 * m), [1, 1]);
      else {
        const one = s.length < 2;
        st(Math.round(N0[0] + u[0] * 8) - (one ? 3 : 3), Math.round(N0[1] + 4 * m), one ? [2, 2] : [1, 2]);
      }
    }
    const h = [n[0] + Math.sin(tl * rad) * (d.nk + 5), n[1] * Math.cos(0) - (d.nk + 4.2) * Math.abs(Math.cos(tl * rad)) + (q.hd || 0)],
      H0 = T(h).map(Math.round);
    limb(im, [N0[0], N0[1] + 1], [H0[0], H0[1] + 3], 4.4 + l.b * 0.5, 4.4, dk(sk, 0.84));
    if (front) im.rect(N0[0] - 2, N0[1], N0[0] + 2, N0[1], kit.t);
    HX(im, H0[0], H0[1], l, front ? 'f' : 'b', e);
    if (front && q.cross) {
      const y = N0[1] + 9 * m,
        x = N0[0],
        ik = l.ink;
      arm(-1);
      arm(1);
      limb(im, [x - 7 * m, y + 3], [x + 5 * m, y + 1], 3.6, 3, sk, { ink: ik === 1 || ik === 3 });
      limb(im, [x + 7 * m, y + 3], [x - 4 * m, y + 4], 3.4, 3, dk(sk, 0.92), { ink: ik > 1 });
    }
    im.outline();
    {
      const F = T(J.L1[2]),
        Kn = T(J.L1[1]);
      im.foot = F;
      im.ball =
        q.an === 'c'
          ? [N0[0], N0[1] + 3]
          : q.an === 't'
            ? [Kn[0], Kn[1] - 7]
            : q.an === 'h'
              ? lie > 0.5
                ? [H0[0] + 9, H0[1] + 2]
                : [H0[0] + 1, H0[1] - 10]
              : [F[0] + 3, F[1] - 6];
    }
    return im;
  };
  const back = (kit, l, pose, front) => backV(new Px(FW, FH), kit, l, BV[pose], front, B[pose]);
  const ball = (g, x, y, r, rot = 0) => {
    const w = Math.ceil(r) * 2 + 5,
      [c, t] = canvas(w, w),
      im = new Px(w, w),
      m = (w - 1) / 2;
    im.disc(m, m, r, r, BW);
    for (let i = 0; i < w * w; i++)
      if (im.d[i]) {
        const X = (i % w) - m,
          Y = ((i / w) | 0) - m,
          a = Math.atan2(Y, X) + rot,
          d = Math.hypot(X, Y) / r,
          k = ((a % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
        if (d < 0.36 || (d > 0.78 && k < 0.62)) im.d[i] = pack([16, 120, 190]);
        else if (X + Y > r * 0.75) im.d[i] = pack([215, 210, 205]);
      }
    im.outline().blit(t, 0, 0);
    g.drawImage(c, Math.round(x - w / 2), Math.round(y - w / 2));
  };
  const tex = (im) => {
    const [c, x] = canvas(im.w, im.h);
    im.blit(x, 0, 0);
    return c;
  };
  window.FV = {
    Px,
    SV,
    BV,
    sideV,
    backV,
    gaitS,
    gaitB,
    shufS,
    shufB,
    dance,
    mix,
    HX,
    limb,
    S,
    B,
    LK,
    K,
    side,
    back,
    ball,
    tex,
    FW,
    FH,
    GX,
    GY,
    PM,
    hx,
    canvas,
    css,
    dk,
    lt,
    put(g, im, x, y, flip, k = 1) {
      const t = tex(im);
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (flip) g.scale(-1, 1);
      g.drawImage(t, Math.round(-GX * k), Math.round(-GY * k), Math.round(FW * k), Math.round(FH * k));
      g.restore();
    }
  };
})();
