// Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light.
// seats: colours of the empty seats. tiers: 1 to 3. roof: flat, mast, saddle, wave, bubble, arch, leaf or none. back: city, hills, sea, rock, trees or none.
// bank: true for a grass hill instead of seats. mow: metres per stripe, x = squares. light: night, dusk or day.
window.FL = window.FL || {};
FL.VENUES = {
  mcg: [
    'MCG',
    'Melbourne',
    {
      seats: ['#3E5C94', '#8E98AE', '#5E6E90'],
      tiers: 3,
      roof: 'flat',
      back: 'none',
      mow: 10,
      light: 'dusk',
      grass: ['#3E9A48', '#4DAF56']
    }
  ],
  marvel: [
    'Marvel Stadium',
    'Melbourne',
    {
      seats: ['#2B3A66', '#5A6A92', '#C9CEDA'],
      tiers: 3,
      roof: 'arch',
      back: 'none',
      mow: 5,
      light: 'night',
      grass: ['#38974A', '#46AC57']
    }
  ],
  adel: [
    'Adelaide Oval',
    'Adelaide',
    {
      seats: ['#5C6B8E', '#A33A44', '#E9E4DC'],
      tiers: 2,
      roof: 'wave',
      back: 'trees',
      mow: 'x',
      light: 'dusk',
      grass: ['#419F4A', '#50B257']
    }
  ],
  gabba: [
    'The Gabba',
    'Brisbane',
    {
      seats: ['#7A2036', '#2F4C8C', '#E0A83A', '#4E8E62'],
      tiers: 2,
      roof: 'flat',
      back: 'none',
      mow: 5,
      light: 'night',
      grass: ['#39994A', '#48AE56']
    }
  ],
  gmhba: [
    'GMHBA Stadium',
    'Geelong',
    { seats: ['#1E3A6E', '#E3E6EA'], tiers: 2, roof: 'flat', back: 'sea', mow: 10, light: 'dusk', grass: ['#40A048', '#50B457'] }
  ],
  people: [
    'People First Stadium',
    'Gold Coast',
    {
      seats: ['#C8202F', '#F0B800'],
      tiers: 2,
      roof: 'saddle',
      back: 'sea',
      palms: true,
      mow: 5,
      light: 'dusk',
      grass: ['#3FA34A', '#4BB457']
    }
  ],
  optus: [
    'Optus Stadium',
    'Perth',
    {
      seats: ['#3B3F4E', '#B9824A', '#6A6F80'],
      tiers: 3,
      roof: 'mast',
      back: 'city',
      mow: 10,
      light: 'night',
      grass: ['#36964A', '#45AB56']
    }
  ],
  scg: [
    'SCG',
    'Sydney',
    {
      seats: ['#2E6B4A', '#E9E4DC', '#7F9A86'],
      tiers: 2,
      roof: 'leaf',
      back: 'city',
      mow: 'x',
      light: 'night',
      grass: ['#37984A', '#45AC56']
    }
  ],
  engie: [
    'ENGIE Stadium',
    'Sydney',
    { seats: ['#E4701E', '#4A4F5C'], tiers: 1, roof: 'flat', back: 'trees', mow: 10, light: 'day', grass: ['#47A54C', '#56B85A'] }
  ],
  ninja: [
    'Ninja Stadium',
    'Hobart',
    {
      seats: ['#1C5A3C', '#C9CEDA'],
      tiers: 1,
      roof: 'none',
      back: 'hills',
      bank: true,
      mow: 5,
      light: 'day',
      grass: ['#46A34B', '#54B658']
    }
  ]
};
FL.GROUND_OF = {
  ade: 'adel',
  bri: 'gabba',
  car: 'mcg',
  col: 'mcg',
  ess: 'marvel',
  fre: 'optus',
  gee: 'gmhba',
  gcs: 'people',
  gws: 'engie',
  haw: 'mcg',
  mel: 'mcg',
  nth: 'marvel',
  por: 'adel',
  ric: 'mcg',
  stk: 'marvel',
  syd: 'scg',
  wce: 'optus',
  wbd: 'marvel',
  tas: 'ninja'
};
FL.venue = (id) => {
  const [name, city, o] = FL.VENUES[id] || FL.VENUES.mcg;
  return { id: FL.VENUES[id] ? id : 'mcg', name, city, ...o };
};
(() => {
  const SKY = { night: ['#0B1026', '#141B3C', '#1E2750'], dusk: ['#3B3F7A', '#B0628A', '#F2A25C'], day: ['#4FA3E0', '#79BDEB', '#B5DDF3'] };
  const { canvas, SKIN, css, dk } = FL.px,
    R = Math.round,
    box = (x, c, a, b, w, h) => {
      x.fillStyle = c;
      x.fillRect(R(a), R(b), Math.max(1, R(w)), Math.max(1, R(h)));
    };
  const shade = (h, k) => {
    const n = parseInt(h.slice(1), 16);
    return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => R(Math.min(255, v * k)))})`;
  };
  FL.skyOf = (V) => SKY[V.light][0];
  // everything above the seats: sky, then the view, then trees
  const view = (x, w, y0, y1, V, u) => {
    const S = SKY[V.light],
      h = y1 - y0,
      r = FL.rng(FL.hash(V.id)),
      night = V.light === 'night',
      far = (c) => (night ? shade(c, 0.4) : V.light === 'dusk' ? shade(c, 0.72) : c);
    for (let i = 0; i < 3; i++) box(x, S[i], 0, y0 + (h * i) / 3, w, h / 3 + 1);
    if (night) for (let i = 0; i < w / 14; i++) box(x, '#C9D4FF', r() * w, y0 + r() * h * 0.5, 1, 1);
    if (V.light === 'day')
      for (let i = 0; i < w / 130; i++) {
        const X = r() * w,
          Y = y0 + 2 + r() * h * 0.35;
        box(x, '#fff', X, Y, 18 * u, 3 * u);
        box(x, '#fff', X + 5 * u, Y - 2 * u, 9 * u, 2 * u);
      }
    const ridge = (c, a, b, step) => {
      x.fillStyle = far(c);
      let p = r() * 9;
      for (let X = 0; X < w; X += 2) {
        const Y = y1 - h * (a + b * (Math.sin(X / step + p) + Math.sin((X / step) * 2.3 + p * 2) * 0.4));
        x.fillRect(X, R(Y), 2, y1 - R(Y));
      }
    };
    if (V.back === 'hills') {
      ridge('#5C78A0', 0.5, 0.13, 62 * u);
      ridge('#4C8A58', 0.3, 0.1, 38 * u);
    }
    if (V.back === 'rock') {
      ridge('#B5694A', 0.52, 0.2, 80 * u);
      ridge('#8C5238', 0.34, 0.12, 34 * u);
      ridge('#4C8A4C', 0.16, 0.06, 22 * u);
    }
    if (V.back === 'sea') {
      box(x, far('#2F7FB8'), 0, y1 - h * 0.42, w, h * 0.42);
      for (let i = 0; i < w / 12; i++) box(x, far('#9BD0EA'), r() * w, y1 - h * 0.4 + r() * h * 0.34, 6 * u, 1);
    }
    if (V.back === 'city')
      for (let X = -4; X < w; X += (9 + r() * 12) * u) {
        const H = h * (0.25 + r() * 0.55),
          W = (8 + r() * 9) * u;
        box(x, night ? '#232B4E' : V.light === 'dusk' ? '#5C4B78' : '#8FA6BE', X, y1 - H, W, H);
        for (let a = X + 2; a < X + W - 1; a += 3 * u)
          for (let b = y1 - H + 2; b < y1; b += 4 * u) if (r() < 0.45) box(x, night ? '#FFD98A' : '#DCE8F2', a, b, u, u);
      }
    if (V.back === 'trees')
      for (let X = -6; X < w; X += (7 + r() * 8) * u) {
        const s = (9 + r() * 9) * u;
        x.fillStyle = far(r() < 0.5 ? '#3E7D3C' : '#2F6B36');
        for (let j = 0; j < s; j += 2) {
          const q = Math.sin(((j + 2) / (s + 3)) * 3) * s * 0.5;
          x.fillRect(R(X - q), R(y1 - s + j), R(q * 2), 2);
        }
      }
    if (V.palms)
      for (let X = 24 * u; X < w; X += (70 + r() * 60) * u) {
        const H = Math.min(h - 3, (16 + r() * 8) * u),
          c = far('#2F7A3A');
        box(x, far('#7A5A3A'), X, y1 - H, 1.5 * u, H);
        for (const [a, b] of [
          [-7, 0],
          [-5, -3],
          [0, -4],
          [3, -3],
          [5, 0],
          [-6, 3],
          [5, 3]
        ])
          box(x, c, X + a * u, y1 - H + b * u, 4 * u, 1.5 * u);
      }
  };
  // the roof: its lower edge sits at y1
  const roof = (x, w, y0, y1, V, u) => {
    const h = y1 - y0,
      W = '#E8ECF2',
      D = '#9AA3B8',
      L = V.light === 'night' ? '#FFF6D0' : '#FFFFFF',
      K = '#14121C',
      lights = (n, y) => {
        for (let X = n / 2; X < w; X += n) {
          box(x, L, X, y, 5 * u, 1.5 * u);
        }
      };
    if (V.roof === 'none') {
      for (let X = w * 0.08; X < w; X += w * 0.28) {
        box(x, '#5A6078', X, y0 + 2, 2 * u, h);
        box(x, '#3A4058', X - 7 * u, y0 + 1, 16 * u, 6 * u);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(x, L, X + (i * 4 - 6) * u, y0 + 2 + j * 3 * u, 2.4 * u, 1.6 * u);
      }
      return;
    }
    if (V.roof === 'saddle') {
      for (let X = 0; X < w; X += 2) {
        const q = Math.sin((X / w) * Math.PI),
          Y = y1 - 3 * u - h * 0.72 * q;
        box(x, X % 24 < 2 ? D : W, X, Y, 2, (4 + 5 * q) * u);
        box(x, K, X, Y - 1, 2, 1);
      }
      box(x, D, 0, y1 - 2 * u, w, 2 * u);
      lights(26 * u, y1 - 1);
      return;
    }
    if (V.roof === 'wave') {
      for (let X = 0; X < w; X += 2) {
        const Y = y1 - h * (0.42 + 0.24 * Math.sin(X / (34 * u)));
        box(x, '#B98A54', X, Y, 2, y1 - Y);
        box(x, '#E2BE88', X, Y, 2, 2 * u);
        if (X % 16 < 2) box(x, '#8E6538', X, Y + 2 * u, 1, y1 - Y);
      }
      lights(30 * u, y1 - 1);
      return;
    }
    if (V.roof === 'bubble') {
      const d = 34 * u;
      for (let X = -d / 3; X < w; X += d * 0.82) {
        for (let j = 0; j < d / 2; j += 1) {
          const q = Math.sqrt(Math.max(0, (d / 2) ** 2 - (d / 2 - j) ** 2)),
            Y = y1 - (d / 2) * 0.9 + j * 0.9;
          if (Y < y0) continue;
          box(x, j < 2 ? '#FFFFFF' : '#CBD6EA', X + d / 2 - q, Y, q * 2, 1);
        }
        for (let a = -2; a < 3; a++)
          for (let j = 4; j < d / 2; j += 6 * u) {
            const Y = y1 - (d / 2) * 0.9 + j * 0.9;
            if (Y > y0) box(x, '#8FA2C6', X + d / 2 + (a + (R(j) & 1) * 0.5) * 6 * u, Y, 1, 5 * u);
          }
      }
      box(x, '#7D8CB0', 0, y1 - 2 * u, w, 2 * u);
      lights(28 * u, y1 - 1);
      return;
    }
    if (V.roof === 'arch') {
      for (let X = 0; X < w; X += 2) {
        const Y = y1 - h * (0.25 + 0.55 * Math.sin((X / w) * Math.PI) ** 0.7);
        box(x, W, X, y1 - 5 * u, 2, 4 * u);
        box(x, '#FFFFFF', X, Y, 2, 2 * u);
        if (X % 30 < 2) box(x, D, X, Y + 2 * u, 1, y1 - 5 * u - Y);
      }
      lights(30 * u, y1 - 1);
      return;
    }
    if (V.roof === 'leaf') {
      for (let X = -10; X < w; X += 13 * u)
        for (let j = 0; j < 9 * u; j++) box(x, R(X / 13 / u) & 1 ? '#E9E3D2' : '#CFC6AE', X + j * 0.8, y1 - 10 * u + j, 12 * u, 1);
      box(x, '#A79C80', 0, y1 - 1.5 * u, w, 1.5 * u);
      lights(30 * u, y1 - 1);
      return;
    }
    box(x, K, 0, y1 - 8 * u, w, 1);
    box(x, W, 0, y1 - 7 * u, w, 5 * u);
    box(x, D, 0, y1 - 2 * u, w, 2 * u);
    for (let X = 0; X < w; X += 18 * u) box(x, D, X, y1 - 7 * u, 1, 5 * u);
    lights(24 * u, y1 - 1);
    if (V.roof === 'mast')
      for (let X = 30 * u; X < w; X += 74 * u) {
        box(x, '#FFFFFF', X, y0 + 1, 2 * u, h - 6 * u);
        for (let i = 1; i < 12; i++) {
          const Y = y0 + 1 + ((h - 8 * u) * i) / 12;
          box(x, '#C9CFDC', X - i * 2.4 * u, Y, 2, 1);
          box(x, '#C9CFDC', X + i * 2.4 * u, Y, 2, 1);
        }
      }
  };
  // people and seats between y0 and y1. up = share of people standing
  FL.bank = (x, r, y0, y1, w, cols, sz, up, V, dim = 1) => {
    const k = sz / 6,
      st = V.seats.map((c) => shade(c, (V.light === 'night' ? 0.62 : 0.85) * dim)),
      rows = Math.ceil((y1 - y0) / sz),
      brk = V.bank ? [] : V.tiers === 3 ? [Math.floor(rows / 3), Math.floor((rows * 2) / 3)] : V.tiers === 2 ? [Math.floor(rows / 2)] : [];
    if (V.bank) {
      const g = ['#5BAE52', '#4E9E49'].map((c) => shade(c, (V.light === 'dusk' ? 0.8 : 1) * dim));
      for (let y = y0, j = 0; y < y1; y += sz, j++) box(x, g[j % 2], 0, y, w, sz + 1);
    } else box(x, shade('#1C2440', dim), 0, y0, w, y1 - y0);
    for (let y = y0, j = 0; y < y1; y += sz, j++) {
      if (brk.includes(j)) {
        box(x, shade('#0F1428', 1), 0, y, w, sz);
        box(x, shade('#E8ECF2', 0.8 * dim), 0, y, w, k);
        box(x, V.light === 'night' ? '#FFD83A' : '#C9CFDC', 0, y + 2 * k, w, k);
        continue;
      }
      const seat = st[(j * 3 + 1) % st.length];
      for (let i = -3 * k + (j % 2) * 3 * k; i < w; i += sz) {
        const q = r(),
          c = cols[Math.floor(r() * cols.length)],
          s = SKIN[Math.floor(r() * 4)],
          u = r() < up ? -1 : 0,
          gone = q < (V.bank ? 0.3 : 0.13);
        if (!V.bank) box(x, r() < 0.3 ? st[Math.floor(r() * st.length)] : seat, i + k, y + 2 * k, 4 * k, 3 * k);
        else if (gone && q < 0.05) box(x, shade(['#D8352A', '#F2B51D', '#3B7DD8'][j % 3], dim), i, y + 3 * k, 6 * k, 2 * k);
        if (gone) continue;
        x.fillStyle = css(c);
        x.fillRect(i + k, y + 2 * k + u, 4 * k, 3 * k);
        x.fillStyle = css(dim < 1 ? dk(s, dim) : s);
        x.fillRect(i + 2 * k, y + u, 2 * k, 2 * k);
        if (u) {
          x.fillRect(i, y - k, k, 2 * k);
          x.fillRect(i + 5 * k, y - k, k, 2 * k);
        }
      }
    }
  };
  // one whole end of a ground: sky, view, roof, seats. top = share of the height kept for the sky and roof
  FL.standArt = (x, r, w, h, cols, sz, up, V, top, u = 1) => {
    const y = R(h * top);
    view(x, w, 0, y + (V.bank ? 2 : 0), V, u);
    if (y > 5) roof(x, w, 0, y, V, u);
    FL.bank(x, r, y, h, w, cols, sz, up, V);
  };
  FL.crowdCols = (k) => [k[0].j, k[0].j, k[0].t, k[1].j, k[1].t, [255, 255, 255]];
  FL.crowdTex = (w, h, kits, up, V = FL.venue('mcg'), top = 0.34) => {
    const [c, x] = canvas(w, h);
    FL.standArt(x, FL.rng(5), w, h - 9, FL.crowdCols(kits), 7, up, V, top);
    FL.px.boards(x, h - 10, 9, w);
    return c;
  };
  // soft light over the grass
  FL.lightOn = (x, w, h, V) => {
    if (V.light === 'day') return;
    x.fillStyle = V.light === 'night' ? 'rgba(10,14,60,.13)' : 'rgba(255,140,60,.10)';
    x.fillRect(0, 0, w, h);
  };
  // the postcard before kick-off
  FL.postcard = (w, h, V, kits) => {
    const [c, x] = canvas(w, h),
      hz = R(h * 0.56),
      cols = FL.crowdCols(kits),
      r = FL.rng(8);
    FL.standArt(x, r, w, hz, cols, 5, 0.3, V, V.bank || V.tiers === 1 ? 0.56 : 0.42, 1.5);
    const [g1, g2] = V.grass,
      m = w / 2,
      n = V.mow === 5 ? 12 : 7;
    for (let i = 0; i < n; i++) {
      const a = hz + (i / n) ** 1.7 * (h - hz),
        b = hz + ((i + 1) / n) ** 1.7 * (h - hz);
      box(x, i % 2 ? g1 : g2, 0, a, w, b - a + 1);
    }
    if (V.mow === 'x')
      for (let k = -6; k < 6; k += 2) {
        x.fillStyle = 'rgba(255,255,255,.08)';
        x.beginPath();
        x.moveTo(m + k * w * 0.055, hz);
        x.lineTo(m + (k + 1) * w * 0.055, hz);
        x.lineTo(m + (k + 1) * w * 0.15, h);
        x.lineTo(m + k * w * 0.15, h);
        x.fill();
      }
    FL.px.boards(x, hz - 5, 7, w);
    const L = '#F2FFF0',
      bow = (Y, k, q) => {
        x.fillStyle = L;
        for (let X = 0; X < w; X += 2) {
          const u = (X - m) / m;
          x.fillRect(X, R(Y + u * u * k), 2, q);
        }
      };
    bow(hz + 9, -5, 1);
    bow(hz + (h - hz) * 0.48, -34, 2);
    x.fillStyle = L;
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) x.fillRect(R(m + s * (15 + i * 0.7)), hz + 9 + i, 2, 1);
    x.fillRect(m - 21, hz + 18, 43, 1);
    x.beginPath();
    x.ellipse(m, h * 0.93, w * 0.1, h * 0.05, 0, 0, 7);
    x.lineWidth = 2;
    x.strokeStyle = L;
    x.stroke();
    for (const [d, H] of [
      [46, 42],
      [15, 72]
    ])
      for (const s of [-1, 1]) {
        const X = R(m + s * d);
        box(x, '#14121C', X - 2, hz + 10 - H, 5, H);
        box(x, '#fff', X - 1, hz + 11 - H, 3, H - 2);
        box(x, '#14121C', X - 4, hz - 7, 9, 18);
        box(x, css(kits[0].j), X - 3, hz - 6, 7, 16);
      }
    // sides of the bowl, coming towards you
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const a = (i + 1) / 9,
          X = s < 0 ? 0 : w,
          d = w * 0.2 * (1 - i / 10);
        x.fillStyle = V.bank ? shade('#4E9E49', 0.7 + i * 0.03) : shade(V.seats[i % V.seats.length], 0.55);
        x.beginPath();
        x.moveTo(X, h * (0.3 + a * 0.62));
        x.lineTo(X - s * d, hz - 4);
        x.lineTo(X - s * d * 0.9, hz + 3);
        x.lineTo(X, h * (0.36 + a * 0.62));
        x.fill();
      }
    if (V.light === 'night')
      for (const s of [0.16, 0.84]) {
        const g = x.createRadialGradient(w * s, 12, 2, w * s, 12, 70);
        g.addColorStop(0, 'rgba(255,246,208,.5)');
        g.addColorStop(1, 'rgba(255,246,208,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }
    FL.lightOn(x, w, h, V);
    return c;
  };
})();
