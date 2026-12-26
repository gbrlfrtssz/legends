// Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light.
// seats: colours of the empty seats. tiers: 1 to 3. roof: flat, mast, saddle, wave, bubble, arch, leaf or none. back: city, hills, sea, rock, trees or none.
// bank: true for a grass hill instead of seats. mow: metres per stripe, x = squares. light: night, dusk or day.
window.FL = window.FL || {};
FL.VENUES = {
  suncorp: [
    'Suncorp Stadium',
    'Brisbane',
    {
      seats: ['#7A2036', '#2F4C8C', '#8C8F9C'],
      tiers: 3,
      roof: 'mast',
      back: 'none',
      mow: 5,
      light: 'night',
      grass: ['#38984A', '#45AD55']
    }
  ],
  gio: [
    'GIO Stadium',
    'Canberra',
    { seats: ['#3B5BA8', '#6FAF3C'], tiers: 1, roof: 'flat', back: 'hills', mow: 10, light: 'dusk', grass: ['#4A9C46', '#58AD50'] }
  ],
  accor: [
    'Accor Stadium',
    'Sydney',
    {
      seats: ['#39466E', '#5A6788', '#2B3560'],
      tiers: 3,
      roof: 'saddle',
      back: 'none',
      mow: 10,
      light: 'night',
      grass: ['#3A9A48', '#49B056']
    }
  ],
  shark: [
    'Ocean Protect Stadium',
    'Cronulla',
    {
      seats: ['#2F8FC4', '#FFFFFF'],
      tiers: 1,
      roof: 'none',
      back: 'trees',
      bank: true,
      mow: 5,
      light: 'day',
      grass: ['#46A64C', '#55B85A']
    }
  ],
  kayo: [
    'Kayo Stadium',
    'Redcliffe',
    { seats: ['#C22A30', '#E9E4DC'], tiers: 1, roof: 'flat', back: 'sea', palms: true, mow: 5, light: 'day', grass: ['#45A74C', '#56BA5B'] }
  ],
  cbus: [
    'Cbus Super Stadium',
    'Gold Coast',
    {
      seats: ['#2E8FC9', '#1F5E9C', '#F2C230'],
      tiers: 1,
      roof: 'flat',
      back: 'hills',
      palms: true,
      mow: 5,
      light: 'dusk',
      grass: ['#3FA34A', '#4BB457']
    }
  ],
  brook: [
    '4 Pines Park',
    'Brookvale',
    {
      seats: ['#6B1535', '#E9E4DC'],
      tiers: 1,
      roof: 'none',
      back: 'trees',
      bank: true,
      mow: 10,
      light: 'day',
      grass: ['#47A34B', '#54B357']
    }
  ],
  aami: [
    'AAMI Park',
    'Melbourne',
    {
      seats: ['#6C7384', '#4B5166', '#8E96A8'],
      tiers: 2,
      roof: 'bubble',
      back: 'city',
      mow: 5,
      light: 'night',
      grass: ['#35964A', '#43AB57']
    }
  ],
  jones: [
    'McDonald Jones Stadium',
    'Newcastle',
    { seats: ['#1F56A8', '#C9303A'], tiers: 2, roof: 'arch', back: 'trees', mow: 10, light: 'dusk', grass: ['#429F4A', '#51B156'] }
  ],
  smart: [
    'Go Media Stadium',
    'Auckland',
    { seats: ['#2B4C9B', '#3E8F57'], tiers: 1, roof: 'flat', back: 'hills', mow: 'x', light: 'dusk', grass: ['#3B9A45', '#48AC50'] }
  ],
  qcb: [
    'Queensland Country Bank Stadium',
    'Townsville',
    {
      seats: ['#3C5A8E', '#8FA0B8', '#5E7FA8'],
      tiers: 2,
      roof: 'leaf',
      back: 'rock',
      palms: true,
      mow: 5,
      light: 'dusk',
      grass: ['#3CA047', '#4DB656']
    }
  ],
  comm: [
    'CommBank Stadium',
    'Parramatta',
    {
      seats: ['#3A3F4E', '#B8323A', '#565D70'],
      tiers: 2,
      roof: 'flat',
      back: 'city',
      mow: 5,
      light: 'night',
      grass: ['#38994A', '#46AE56']
    }
  ],
  penrith: [
    'HelloWorld Stadium',
    'Penrith',
    {
      seats: ['#2A2A30', '#D7447A', '#5A5A66'],
      tiers: 2,
      roof: 'flat',
      back: 'hills',
      mow: 10,
      light: 'dusk',
      grass: ['#3D9D49', '#4CB056']
    }
  ],
  hbf: [
    'HBF Park',
    'Perth',
    { seats: ['#2F6FB5', '#E3E6EA'], tiers: 1, roof: 'flat', back: 'city', mow: 5, light: 'day', grass: ['#48A84E', '#57BA5C'] }
  ],
  win: [
    'WIN Stadium',
    'Wollongong',
    { seats: ['#C62B33', '#EDEAE4'], tiers: 1, roof: 'arch', back: 'sea', mow: 10, light: 'day', grass: ['#45A44C', '#54B65A'] }
  ],
  allianz: [
    'Allianz Stadium',
    'Sydney',
    {
      seats: ['#2F4B7C', '#6F8FB0', '#A9743A'],
      tiers: 3,
      roof: 'wave',
      back: 'city',
      mow: 'x',
      light: 'night',
      grass: ['#37984A', '#44AC56']
    }
  ],
  camp: [
    'Campbelltown Stadium',
    'Campbelltown',
    {
      seats: ['#E07A22', '#2A2A30'],
      tiers: 1,
      roof: 'none',
      back: 'trees',
      bank: true,
      mow: 5,
      light: 'dusk',
      grass: ['#4B9F48', '#59B054']
    }
  ],
  santos: [
    'Santos National Football Stadium',
    'Port Moresby',
    {
      seats: ['#D32F2F', '#F0B400', '#23232A'],
      tiers: 1,
      roof: 'flat',
      back: 'hills',
      palms: true,
      mow: 5,
      light: 'day',
      grass: ['#43A846', '#53BC55']
    }
  ],
  eden: [
    'Eden Park',
    'Auckland',
    {
      seats: ['#3D4458', '#59617A', '#2C3246'],
      tiers: 3,
      roof: 'flat',
      back: 'city',
      mow: 'x',
      light: 'night',
      grass: ['#2F9346', '#3EA853']
    }
  ]
};
FL.GROUND_OF = {
  bro: 'suncorp',
  can: 'gio',
  bul: 'accor',
  sha: 'shark',
  dol: 'kayo',
  tit: 'cbus',
  man: 'brook',
  sto: 'aami',
  kni: 'jones',
  war: 'smart',
  cow: 'qcb',
  eel: 'comm',
  pan: 'penrith',
  per: 'hbf',
  rab: 'accor',
  dra: 'win',
  roo: 'allianz',
  tig: 'camp',
  png: 'santos'
};
// Origin: ground and home side of each game. The 2027 series opens in Brisbane and goes to Auckland; game three had no ground yet, so Sydney stands in.
FL.ORIGIN_GAMES = [
  ['suncorp', 'Q'],
  ['eden', ''],
  ['accor', 'N']
];
FL.venue = (id) => {
  const [name, city, o] = FL.VENUES[id] || FL.VENUES.suncorp;
  return { id: FL.VENUES[id] ? id : 'suncorp', name, city, ...o };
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
  FL.crowdTex = (w, h, kits, up, V = FL.venue('suncorp'), top = 0.34) => {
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
    const L = '#F2FFF0';
    box(x, L, 0, hz + 8, w, 1);
    box(x, L, 0, hz + (h - hz) * 0.32, w, 2);
    box(x, L, 0, hz + (h - hz) * 0.7, w, 2);
    for (const s of [-1, 1]) for (let y = hz + 2; y < h; y++) box(x, L, m + s * w * (0.27 + ((y - hz) / (h - hz)) * 0.3), y, 2, 1);
    for (const s of [-1, 1]) {
      box(x, '#14121C', m + s * 19 - 2, hz - 60, 5, 70);
      box(x, '#fff', m + s * 19 - 1, hz - 59, 3, 68);
      box(x, '#14121C', m + s * 19 - 4, hz - 8, 9, 18);
      box(x, '#E5A910', m + s * 19 - 3, hz - 7, 7, 16);
    }
    box(x, '#14121C', m - 19, hz - 26, 39, 5);
    box(x, '#fff', m - 18, hz - 25, 37, 3);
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
  // the same ground from the air: the bowl with its seats and roof, the pitch inside, and the neighbourhood around it
  FL.fromAir = (w, h, V, kits) => {
    const [c, x] = canvas(w, h),
      r = FL.rng(FL.hash(V.id) + 5),
      sky = R(h * 0.17),
      night = V.light === 'night',
      tone = night ? 0.42 : V.light === 'dusk' ? 0.74 : 1,
      T = (q, k = 1) => shade(q, tone * k),
      cx = w / 2,
      cy = h * 0.5,
      A = Math.min(w * 0.39, 232),
      B = h * 0.335,
      wall = 26,
      low = V.tiers === 1;
    view(x, w, 0, sky, V, 0.8);
    box(x, T(V.back === 'city' ? '#7E8794' : V.back === 'rock' ? '#A98A5E' : '#6FA957'), 0, sky, w, h - sky);
    for (let i = 0; i < 500; i++) box(x, T(V.back === 'city' ? '#747D8A' : '#639C4D'), r() * w, sky + r() * (h - sky), 5, 1);
    // streets, then houses or towers, trees and parked cars
    for (const Y of [0.27, 0.9]) {
      const y = h * Y;
      box(x, T('#4B4F5C'), 0, y, w, 9);
      for (let X = 0; X < w; X += 14) box(x, T('#E8E2B0'), X, y + 4, 6, 1);
      for (let X = r() * 30; X < w; X += 16 + r() * 34) {
        box(
          x,
          T(['#D8352A', '#FFFFFF', '#3B7DD8', '#F2B51D', '#2A2A30'][Math.floor(r() * 5)], night ? 1.4 : 1),
          X,
          y + (r() < 0.5 ? 1 : 6),
          6,
          2
        );
        if (night) box(x, '#FFF2B8', X + 6, y + 2, 2, 1);
      }
    }
    const items = [];
    for (let i = 0; i < 300; i++) items.push([r() * w, sky + 6 + r() * (h - sky), r()]);
    items.sort((a, b) => a[1] - b[1]);
    for (const [X, Y, q] of items) {
      if (
        Math.abs((X - cx) / (A + 26)) ** 3 + Math.abs((Y - cy - 8) / (B + 34)) ** 3 < 1 ||
        Math.abs(Y - h * 0.27 - 5) < 11 ||
        Math.abs(Y - h * 0.9 - 5) < 11
      )
        continue;
      const k = 0.55 + (Y / h) * 0.75;
      if (q < (V.back === 'city' ? 0.5 : 0.22)) {
        const W = (12 + r() * 12) * k,
          H = (V.back === 'city' ? 14 + r() * 26 : 6 + r() * 4) * k,
          col = V.back === 'city' ? ['#A7B3C4', '#8C98AE', '#C2B8A6'][Math.floor(r() * 3)] : '#E9E0CF';
        box(x, T(col, 0.72), X, Y - H, W, H);
        box(
          x,
          T(V.back === 'city' ? col : ['#B5533C', '#8A8F9C', '#7A4A36'][Math.floor(r() * 3)], 1.05),
          X - 1,
          Y - H - 5 * k,
          W + 2,
          5 * k
        );
        for (let a = X + 2; a < X + W - 2; a += 4)
          for (let b = Y - H + 2; b < Y - 2; b += 5) if (r() < 0.55) box(x, night ? '#FFD98A' : T('#5B6C86'), a, b, 2, 2);
      } else {
        const s = (7 + r() * 6) * k;
        box(x, T('#24502A'), X - s * 0.5, Y - s * 0.3, s * 1.1, s * 0.4);
        for (let j = 0; j < s; j++) {
          const g = Math.sin(((j + 1) / (s + 1)) * Math.PI) * s * 0.55;
          box(x, T(j < s * 0.45 ? '#4E9A48' : '#36783A'), X - g, Y - s + j, g * 2, 1);
        }
      }
    }
    if (V.back === 'sea') {
      for (let y = sky; y < h * 0.25; y++) box(x, T('#2F7FB8', 1.05 - (y - sky) / 200), 0, y, w, 1);
      for (let i = 0; i < 90; i++) box(x, T('#9BD0EA'), r() * w, sky + r() * h * 0.07, 7, 1);
      box(x, T('#EBD9A6'), 0, h * 0.25, w, 4);
    }
    // the bowl, one pixel at a time: how far each point is from the middle says what is there
    const im = x.getImageData(0, 0, w, h),
      D = im.data,
      rgb = (q, k = 1) => (q[0] === '#' ? [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16) * k) : q),
      dim = night ? 0.8 : V.light === 'dusk' ? 0.92 : 1,
      put = (X, Y, q, k = 1) => {
        const i = (Y * w + X) * 4;
        D[i] = Math.min(255, q[0] * k);
        D[i + 1] = Math.min(255, q[1] * k);
        D[i + 2] = Math.min(255, q[2] * k);
      };
    const far = (u, v) => (Math.abs(u) ** 3 + Math.abs(v) ** 3) ** (1 / 3),
      seats = V.seats.map((q) => rgb(q, dim * 0.9)),
      cols = FL.crowdCols(kits),
      g1 = rgb(V.grass[0]),
      g2 = rgb(V.grass[1]),
      bank = [rgb('#5BAE52', dim), rgb('#4E9E49', dim)],
      ro = { wave: ['#C89A62', '#E2BE88'], bubble: ['#CBD6EA', '#F4F7FC'], leaf: ['#CFC6AE', '#EFE9D8'], arch: ['#D5DBE6', '#FFFFFF'] }[
        V.roof
      ] || ['#CBD2DF', '#EEF1F6'],
      r1 = rgb(ro[0], night ? 0.72 : dim),
      r2 = rgb(ro[1], night ? 0.72 : dim),
      front = V.roof === 'none' ? 0.97 : low ? 0.84 : 0.8,
      edge = 0.52;
    for (let Y = Math.floor(cy - B); Y < Math.min(h, cy + B + wall + 6); Y++)
      for (let X = Math.floor(cx - A - 1); X <= cx + A; X++) {
        if (X < 0 || X >= w) continue;
        const u = (X - cx) / A;
        let v = (Y - cy) / B,
          d = far(u, v);
        if (d > 1) {
          const e = far(u, (Y - cy - wall) / B);
          if (e <= 1 && Y > cy) {
            const y = Y - cy - B * (1 - Math.min(1, Math.abs(u)) ** 3) ** (1 / 3),
              bay = Math.floor((X - cx) / 9 + 99) % 2;
            put(
              X,
              Y,
              y < 3
                ? [250, 250, 250]
                : y > 9 && y < 14 && bay
                  ? night
                    ? [255, 217, 138]
                    : [70, 90, 120]
                  : y > 18 && (X + 900) % 27 < 9
                    ? [28, 30, 44]
                    : seats[0],
              y < 3 ? tone + 0.2 : y > 9 && y < 14 && bay ? 1 : 0.6 + bay * 0.12
            );
          } else if (far(u / 1.03, (Y - cy - wall - 5) / B) <= 1 && Y > cy) {
            const i = (Y * w + X) * 4;
            D[i] *= 0.55;
            D[i + 1] *= 0.55;
            D[i + 2] *= 0.6;
          }
          continue;
        }
        v = (Y - cy - 9 * (1 - d)) / B;
        d = far(u, v);
        if (d < edge) {
          const px = u / 0.455,
            py = v / 0.4,
            on = Math.abs(px) <= 1 && Math.abs(py) <= 1,
            s = Math.floor((px + 1) * (V.mow === 5 ? 10 : 6)) % 2;
          put(X, Y, s ? g1 : g2, on ? 1.04 : 0.9);
          if (on && Math.abs(px) > 0.88) put(X, Y, rgb(night ? '#2F7FA0' : '#3C8FB0'), 0.9);
          if (d > edge - 0.022)
            put(
              X,
              Y,
              [
                [255, 255, 255],
                [229, 169, 16],
                [216, 53, 42],
                [30, 86, 176]
              ][Math.floor((X + 400) / 16) % 4]
            );
        } else if (d < front || (Y > cy && V.roof !== 'none' && d < front + 0.03)) {
          const row = Math.floor((d - edge) / 0.028),
            gap = (V.tiers === 3 && (row === 4 || row === 7)) || (V.tiers === 2 && row === 5),
            ang = Math.floor(Math.atan2(v, u) * 22);
          if (gap) {
            put(X, Y, night ? [255, 216, 58] : [225, 229, 238], 0.85);
            continue;
          }
          const q = r(),
            base = V.bank && Math.abs(v) > 0.25 ? bank[row % 2] : seats[(row + ((ang % 3) + 3)) % seats.length];
          if (ang % 7 === 0) put(X, Y, base, 0.6);
          else
            put(
              X,
              Y,
              q < 0.55 ? cols[Math.floor(r() * cols.length)] : q < 0.66 ? [226, 176, 136] : base,
              (Y < cy ? 0.95 : 0.78) * (night ? 0.9 : 1)
            );
        } else if (V.roof === 'none') put(X, Y, [92, 98, 120], tone + 0.15);
        else {
          const t = (d - front) / (1 - front),
            ang = Math.atan2(v, u),
            rib = Math.floor(ang * (V.roof === 'bubble' ? 9 : V.roof === 'leaf' ? 14 : 18)) % 2,
            lit = Y < cy ? 1 : 0.88;
          put(
            X,
            Y,
            t < 0.07
              ? [30, 32, 48]
              : V.roof === 'wave'
                ? Math.sin(ang * 14 + t * 5) > 0
                  ? r2
                  : r1
                : V.roof === 'bubble'
                  ? (t - 0.5) ** 2 + (((((ang * 9) % 1) + 1) % 1) - 0.5) ** 2 < 0.2
                    ? r2
                    : r1
                  : rib
                    ? r1
                    : r2,
            lit
          );
          if (t > 0.07 && t < 0.16 && Math.floor(ang * 26) % 2 === 0) put(X, Y, night ? [255, 246, 208] : [255, 255, 255]);
        }
      }
    x.putImageData(im, 0, 0);
    const at = (px, py) => [cx + px * 0.455 * A, cy + 4.5 + py * 0.4 * B],
      L = '#F2FFF0';
    const [x0, y0] = at(-1, -1),
      [x1, y1] = at(1, 1);
    box(x, L, x0, y0, x1 - x0, 1);
    box(x, L, x0, y1, x1 - x0, 1);
    for (const q of [-1, -0.88, -0.44, 0, 0.44, 0.88, 1]) box(x, L, at(q, 0)[0], y0, q === 0 || Math.abs(q) === 0.88 ? 2 : 1, y1 - y0 + 1);
    for (const q of [-0.88, 0.88]) {
      const [X, Y] = at(q, 0);
      for (const k of [-4, 4]) {
        box(x, '#fff', X, Y + k - 11, 1, 12);
        box(x, '#E5A910', X, Y + k - 2, 1, 3);
      }
      box(x, '#fff', X, Y - 8, 1, 8);
    }
    for (let i = 0; i < 18; i++) {
      const X = at((i < 9 ? -0.08 : 0.1) + (r() - 0.5) * 0.3, 0)[0],
        Y = at(0, (i % 9) / 4.6 - 0.87)[1];
      box(x, css(kits[i < 9 ? 0 : 1].j), X, Y - 2, 2, 2);
      box(x, '#E2B088', X, Y - 3, 2, 1);
    }
    if (V.roof === 'mast')
      for (const s of [-0.62, -0.2, 0.2, 0.62]) {
        const X = cx + s * A,
          Y = cy - B * 0.96;
        box(x, '#fff', X, Y - 24, 2, 28);
        for (let i = 1; i < 14; i++) {
          box(x, '#C9CFDC', X - i * 1.7, Y - 24 + i * 2, 1, 1);
          box(x, '#C9CFDC', X + i * 1.7 + 1, Y - 24 + i * 2, 1, 1);
        }
      }
    if (V.roof === 'arch')
      for (let i = -60; i <= 60; i++) {
        const s = i / 60;
        box(x, i % 10 ? '#fff' : '#9AA3B8', cx + s * A * 0.86, cy - B * 0.86 - 26 * (1 - s * s), 3, 2);
      }
    if (V.roof === 'none' || low)
      for (const [s, q] of [
        [-0.86, -0.78],
        [0.86, -0.78],
        [-0.9, 0.7],
        [0.9, 0.7]
      ]) {
        const X = cx + s * A,
          Y = cy + q * B;
        box(x, '#4A5068', X, Y - 34, 2, 40);
        box(x, '#2A3048', X - 7, Y - 42, 16, 9);
        for (let i = 0; i < 8; i++)
          box(x, night || V.light === 'dusk' ? '#FFF6D0' : '#fff', X - 6 + (i % 4) * 4, Y - 41 + (i >> 2) * 4, 3, 3);
      }
    if (V.light !== 'day') {
      const g = x.createRadialGradient(cx, cy, 10, cx, cy, A * 1.15);
      g.addColorStop(0, night ? 'rgba(255,250,215,.26)' : 'rgba(255,190,110,.2)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    }
    return c;
  };
})();
