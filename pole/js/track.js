// Turns a circuit outline into a race track: 5 m segments with position, heading, bend, hill, racing line and a speed guide.
window.PL = window.PL || {};
(() => {
  const DS = 5,
    A = (PL.A = 78),
    VM = (PL.VM = 88),
    BR = (PL.BR = 46),
    cache = {};
  PL.DS = DS;
  PL.HW = 9; // half of the road width in metres
  PL.rng = (s) => () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const resample = (P, d) => {
    const n = P.length,
      L = [0];
    for (let i = 0; i < n; i++) {
      const a = P[i],
        b = P[(i + 1) % n];
      L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const T = L[n],
      m = Math.round(T / d),
      o = [];
    let j = 0;
    for (let i = 0; i < m; i++) {
      const s = (i * T) / m;
      while (L[j + 1] < s) j++;
      const a = P[j],
        b = P[(j + 1) % n],
        t = (s - L[j]) / (L[j + 1] - L[j] || 1);
      o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return o;
  };
  const blur = (V, r, k) => {
    const n = V.length;
    for (let q = 0; q < k; q++) {
      const W = V.slice();
      for (let i = 0; i < n; i++) {
        let s = 0;
        for (let j = -r; j <= r; j++) s += W[(i + j + n) % n];
        V[i] = s / (2 * r + 1);
      }
    }
    return V;
  };
  PL.track = (id) => {
    if (cache[id]) return cache[id];
    const T = PL.TRACKS[id],
      R = PL.rng(id * 977 + 5);
    let P = T.p.split(' ').map((q) => q.split(',').map(Number)),
      len = 0;
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length];
      len += Math.hypot(b[0] - a[0], b[1] - a[1]);
    });
    const want = Math.max(2050, Math.min(3300, len * 0.56)),
      sc = want / len;
    P = resample(
      P.map(([x, y]) => [x * sc, y * sc]),
      2.5
    );
    const X = blur(
        P.map((p) => p[0]),
        3,
        3
      ),
      Y = blur(
        P.map((p) => p[1]),
        3,
        3
      );
    P = resample(
      X.map((x, i) => [x, Y[i]]),
      DS
    );
    let n = P.length;
    const bend = (Q) => {
      const h = Q.map((a, i) => {
        const b = Q[(i + 1) % n];
        return Math.atan2(b[1] - a[1], b[0] - a[0]);
      });
      return [
        h,
        blur(
          h.map((v, i) => {
            let d = v - h[(i - 1 + n) % n];
            d = Math.atan2(Math.sin(d), Math.cos(d));
            return d / DS;
          }),
          1,
          1
        )
      ];
    };
    let [h, k] = bend(P),
      z = 0;
    const ok = (i) => {
      for (let j = -34; j < 14; j++) if (Math.abs(k[(i + j + n * 2) % n]) > 0.006) return false;
      return true;
    };
    for (let d = 0; d < n / 2; d++) {
      if (ok(d)) {
        z = d;
        break;
      }
      if (ok(n - d)) {
        z = n - d;
        break;
      }
    } // the start line sits on a straight
    P = [...P.slice(z), ...P.slice(0, z)];
    [h, k] = bend(P);
    const kv = k.map((v) => 0.021 * Math.tanh(v / 0.021)),
      ln = blur(
        k.map((v) => Math.max(-1, Math.min(1, v / 0.02)) * 0.8),
        3,
        2
      ),
      out = blur(ln.slice(), 9, 2),
      line = ln.map((v, i) => Math.max(-0.72, Math.min(0.72, v * 1.5 - out[i] * 0.75)));
    const f1 = 1 + ((R() * 2) | 0),
      p1 = R() * 6,
      f2 = 3 + ((R() * 3) | 0),
      p2 = R() * 6,
      e = P.map((_, i) => T.hills * (Math.sin((i / n) * 6.283 * f1 + p1) + 0.32 * Math.sin((i / n) * 6.283 * f2 + p2)));
    const vc = k.map((v) => Math.min(VM, Math.sqrt(A / Math.max(1e-4, Math.abs(v))))),
      pr = vc.slice();
    for (let q = 0; q < 2; q++) {
      for (let i = n * 2 - 1; i >= 0; i--) {
        const a = pr[(i + 1) % n];
        pr[i % n] = Math.min(pr[i % n], Math.sqrt(a * a + 2 * BR * 0.8 * DS));
      }
      for (let i = 0; i < n * 2; i++) {
        const a = pr[i % n],
          j = (i + 1) % n;
        pr[j] = Math.min(pr[j], Math.sqrt(a * a + 2 * PL.acc(a) * DS));
      }
    }
    // places: stands, trees, boards, walls
    const wall = T.street ? 1.3 : 1.5,
      stL = new Uint8Array(n),
      stR = new Uint8Array(n),
      obj = Array.from({ length: n }, () => []);
    const stand = (S, a, b) => {
      for (let i = a; i < b; i++) S[(i + n) % n] = 1;
    };
    stand(stR, -30, 26);
    stand(stL, -14, 10);
    const tight = [];
    for (let i = 0; i < n; i++) {
      const v = Math.abs(k[i]);
      if (
        v > 0.02 &&
        v >= Math.abs(k[(i + 1) % n]) &&
        v > Math.abs(k[(i - 1 + n) % n]) &&
        (!tight.length || i - tight[tight.length - 1] > 22)
      )
        tight.push(i);
    }
    for (const i of tight) {
      if (R() < 0.55) stand(k[i] > 0 ? stL : stR, i - 9, i + 5);
      let b = i;
      while (vc[(b - 1 + n) % n] < 70 && i - b < 16) b--;
      if (pr[(b - 24 + n) % n] > 58)
        for (const [q, m] of [
          [10, 1],
          [18, 2],
          [26, 3]
        ])
          obj[(b - q + n) % n].push({ t: 'b' + m, x: k[i] > 0 ? -1.24 : 1.24 });
    }
    const night = T.sky === 'night';
    for (let i = 0; i < n; i++) {
      if (i % 9 === 0 && night) obj[i].push({ t: 'lamp', x: -wall - 0.08 }, { t: 'lamp', x: wall + 0.08 });
      if (T.street) {
        if (i % 6 === 0 && R() < 0.5 && !stL[i] && T.back !== 'neon') obj[i].push({ t: 'tree', x: -wall - 0.25 - R() * 0.2, r: 0.8 });
        continue;
      }
      const dn = { forest: 0.9, trees: 0.55, hills: 0.4, alps: 0.6, palms: 0.4, dunes: 0.06, city: 0.4 }[T.back] || 0.3;
      for (const s of [-1, 1])
        if (!(s < 0 ? stL : stR)[i] && R() < dn * 0.55)
          obj[i].push({
            t: T.back === 'palms' || T.ground === 'sand' ? 'palm' : T.back === 'forest' || T.back === 'alps' ? 'pine' : 'tree',
            x: s * (wall + 0.5 + R() * 2.6),
            r: 0.8 + R() * 0.7
          });
    }
    // marshal posts: outside of the slow corners and along the straights
    const post = new Int8Array(n);
    let lp = -99;
    for (let i = 6; i < n - 12; i++)
      if (i - lp > 30 && !(k[i] > 0 ? stL : stR)[i] && (tight.includes(i) || i - lp > 60)) {
        post[i] = k[i] > 0 ? -1 : 1;
        lp = i;
      }
    return (cache[id] = {
      post,
      id,
      T,
      n,
      L: n * DS,
      x: P.map((p) => p[0]),
      y: P.map((p) => p[1]),
      h,
      k,
      kv,
      e,
      line,
      vc,
      pr,
      wall,
      stL,
      stR,
      obj,
      tight,
      lap: pr.reduce((s, v) => s + DS / v, 0)
    });
  };
  PL.acc = (v, top = VM + 4) => Math.max(0, 21 * (1 - v / top) * (v < 30 ? 0.75 + v / 120 : 1));
})();
