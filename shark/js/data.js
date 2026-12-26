// Ten nations, five players each. Heights in cm: FIFA's 2026 World Cup squad lists, and public player profiles for the seven who were not in them. Skill numbers are made up for this game.
window.SL = window.SL || {};
window.FL = window.FL || {};
FL.rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
(() => {
  const ATTR = (SL.ATTR = ['shk', 'hed', 'rec', 'set', 'spd', 'srv']);
  SL.ATTRN = { shk: 'Shark', hed: 'Header', rec: 'Control', set: 'Pass', spd: 'Speed', srv: 'Serve' };
  SL.ovr = (a) => Math.round(a.shk * 0.24 + a.hed * 0.14 + a.rec * 0.24 + a.set * 0.16 + a.spd * 0.14 + a.srv * 0.08);
  // name, number, skin, hair, style, beard, cm, build, [shark, header, control, pass, speed, serve], extras
  const RAW = {
    es: [
      'Spain',
      'ESP',
      { j: '#D3202F', t: '#FFC917', s: '#1B2A6B' },
      [
        ['Yamal', 19, 3, 1, 'curltop', 0, 183, 0, [91, 72, 93, 92, 90, 86]],
        ['Rodri', 16, 0, 0, 'short', 1, 190, 0.4, [80, 88, 91, 94, 70, 84]],
        ['Pedri', 20, 1, 0, 'mop', 0, 174, -0.2, [80, 70, 95, 95, 82, 82]],
        ['Nico Williams', 17, 5, 1, 'twists', 0, 181, 0, [89, 74, 86, 83, 95, 80], { tip: 5 }],
        ['Olmo', 10, 0, 0, 'quiff', 1, 179, 0, [87, 76, 89, 88, 82, 85]]
      ]
    ],
    ar: [
      'Argentina',
      'ARG',
      { j: '#8FC8F0', t: '#FFFFFF', s: '#20202C', stripes: 1 },
      [
        ['Messi', 10, 0, 3, 'side', 2, 170, 0.2, [93, 70, 97, 97, 80, 95], { ink: 1, bc: 4 }],
        ['Lautaro', 22, 2, 1, 'short', 1, 175, 0.5, [90, 90, 82, 78, 83, 82], { ink: 2 }],
        ['J. Álvarez', 9, 1, 0, 'short', 0, 170, 0.1, [90, 82, 87, 84, 88, 86]],
        ['Enzo', 24, 1, 1, 'fade', 1, 178, 0.2, [81, 78, 88, 91, 78, 86], { ink: 3 }],
        ['Mac Allister', 20, 0, 4, 'side', 2, 176, 0.1, [80, 84, 89, 90, 78, 84]]
      ]
    ],
    fr: [
      'France',
      'FRA',
      { j: '#1E3A8A', t: '#D8232A', s: '#F4F4F0' },
      [
        ['Mbappé', 10, 4, 1, 'buzz', 0, 180, 0.3, [95, 80, 88, 82, 97, 88]],
        ['Dembélé', 7, 5, 1, 'fade', 0, 179, -0.2, [91, 72, 91, 89, 93, 86]],
        ['Olise', 11, 3, 1, 'curltop', 0, 184, -0.1, [89, 76, 92, 93, 85, 91]],
        ['Camavinga', 6, 5, 1, 'dreads', 0, 182, 0, [79, 78, 90, 86, 88, 76]],
        ['Saliba', 17, 5, 1, 'buzz', 3, 192, 0.4, [74, 93, 86, 80, 84, 72]]
      ]
    ],
    en: [
      'England',
      'ENG',
      { j: '#F6F6F2', t: '#D8232A', s: '#14305E' },
      [
        ['Kane', 9, 0, 2, 'side', 1, 190, 0.5, [92, 93, 86, 90, 70, 92], { bc: 2 }],
        ['Bellingham', 10, 3, 1, 'fade', 0, 183, 0.3, [88, 88, 90, 88, 85, 82]],
        ['Saka', 7, 5, 1, 'twists', 3, 178, 0.1, [89, 74, 89, 88, 90, 87]],
        ['Palmer', 20, 0, 3, 'fade', 0, 185, -0.2, [88, 72, 90, 91, 79, 92]],
        ['Rice', 4, 0, 3, 'quiff', 1, 185, 0.4, [82, 85, 87, 87, 83, 91]]
      ]
    ],
    pt: [
      'Portugal',
      'POR',
      { j: '#B8122B', t: '#FFC917', s: '#0B6B3A' },
      [
        ['Ronaldo', 7, 1, 1, 'quiff', 0, 185, 0.6, [93, 97, 83, 78, 80, 91]],
        ['B. Fernandes', 8, 1, 1, 'short', 2, 183, -0.1, [87, 78, 87, 93, 78, 92]],
        ['Bernardo', 10, 0, 1, 'mop', 2, 173, -0.2, [81, 70, 94, 92, 79, 82]],
        ['Vitinha', 23, 0, 0, 'side', 1, 170, -0.2, [82, 66, 94, 94, 82, 84]],
        ['Leão', 17, 4, 1, 'dreads', 3, 188, 0.3, [91, 82, 86, 80, 94, 82], { ink: 2 }]
      ]
    ],
    br: [
      'Brazil',
      'BRA',
      { j: '#FFD21F', t: '#12824A', s: '#1E4FB4' },
      [
        ['Neymar', 10, 2, 1, 'mohawk', 2, 175, 0, [96, 74, 96, 94, 82, 93], { ink: 3 }],
        ['Vini Jr', 7, 5, 1, 'fade', 0, 176, 0, [94, 74, 89, 85, 96, 84], { ink: 1 }],
        ['Raphinha', 11, 2, 1, 'side', 1, 176, -0.1, [92, 80, 87, 87, 92, 92], { ink: 1 }],
        ['Rodrygo', 21, 4, 1, 'curltop', 0, 174, -0.2, [88, 74, 91, 87, 90, 85]],
        ['Alisson', 1, 0, 0, 'slick', 2, 193, 0.6, [72, 90, 88, 84, 74, 88]]
      ]
    ],
    ma: [
      'Morocco',
      'MAR',
      { j: '#C1121F', t: '#0E8A4B', s: '#0E6B3B' },
      [
        ['Hakimi', 2, 2, 1, 'curltop', 3, 180, 0.1, [88, 80, 88, 86, 96, 89]],
        ['Brahim', 10, 1, 1, 'fade', 1, 170, 0, [88, 66, 91, 86, 88, 83]],
        ['Bono', 1, 1, 1, 'short', 2, 192, 0.3, [70, 90, 87, 81, 74, 85]],
        ['Ziyech', 7, 2, 1, 'slick', 2, 180, -0.2, [85, 68, 90, 93, 76, 94]],
        ['En-Nesyri', 19, 3, 1, 'buzz', 1, 189, 0.1, [83, 97, 76, 70, 84, 74]]
      ]
    ],
    be: [
      'Belgium',
      'BEL',
      { j: '#8E1526', t: '#FFC917', s: '#1A1A22' },
      [
        ['De Bruyne', 7, 0, 6, 'side', 0, 181, 0.2, [87, 74, 90, 97, 72, 95], { red: 1 }],
        ['Courtois', 1, 0, 0, 'quiff', 0, 199, 0.2, [70, 94, 89, 80, 70, 82]],
        ['Lukaku', 9, 5, 1, 'buzz', 2, 190, 1.1, [89, 94, 74, 74, 78, 80]],
        ['Doku', 11, 5, 1, 'twists', 0, 173, 0.4, [87, 62, 90, 82, 97, 78]],
        ['Tielemans', 8, 3, 1, 'fade', 2, 176, 0.1, [82, 74, 88, 90, 74, 88]]
      ]
    ],
    nl: [
      'Netherlands',
      'NED',
      { j: '#F58220', t: '#14121C', s: '#F4F4F0' },
      [
        ['Van Dijk', 4, 3, 1, 'bun', 2, 195, 0.8, [78, 97, 88, 88, 80, 84]],
        ['De Jong', 21, 0, 2, 'side', 0, 181, 0, [79, 74, 95, 94, 81, 78]],
        ['Gakpo', 11, 3, 1, 'curltop', 0, 193, 0.2, [90, 86, 86, 85, 88, 88]],
        ['Memphis', 10, 3, 1, 'band', 2, 178, 0.5, [91, 80, 88, 88, 80, 92], { ink: 3 }],
        ['X. Simons', 7, 2, 1, 'dreads', 0, 179, -0.2, [87, 68, 90, 89, 88, 86], { ink: 2 }]
      ]
    ],
    co: [
      'Colombia',
      'COL',
      { j: '#FFD21F', t: '#C81E2B', s: '#14305E' },
      [
        ['James', 10, 1, 1, 'quiff', 1, 181, 0.1, [88, 76, 90, 95, 68, 96], { ink: 2 }],
        ['L. Díaz', 7, 3, 1, 'curltop', 3, 179, -0.2, [92, 78, 88, 84, 94, 84]],
        ['Durán', 9, 5, 1, 'fade', 1, 185, 0.4, [89, 90, 76, 72, 85, 80]],
        ['D. Sánchez', 23, 5, 1, 'twists', 0, 188, 0.5, [70, 92, 80, 74, 82, 70]],
        ['R. Ríos', 6, 2, 1, 'fade', 3, 185, 0.3, [80, 80, 86, 84, 84, 80], { ink: 3 }]
      ]
    ]
  };
  SL.IDS = Object.keys(RAW);
  SL.NAT = {};
  SL.IDS.forEach((id, flag) => {
    const [name, code, kit, sq] = RAW[id];
    SL.NAT[id] = {
      id,
      flag,
      name,
      code,
      kit,
      squad: sq.map(([n, num, skin, hair, style, beard, cm, b, v, x]) => {
        const a = Object.fromEntries(ATTR.map((k, i) => [k, v[i]]));
        return { name: n, num, cm, a, ovr: SL.ovr(a), look: { num, skin, hair, style, beard, cm, b, ...(x || {}) } };
      })
    };
  });
  // the strongest pair, and the strength of a nation
  SL.best = (sq) =>
    sq
      .map((p, i) => [p.ovr, i])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 2)
      .map((x) => x[1]);
  SL.STR = {};
  for (const id of SL.IDS) {
    const s = SL.NAT[id].squad;
    SL.STR[id] = SL.best(s).reduce((t, i) => t + s[i].ovr, 0) / 2;
  }
  SL.BEACH = {
    rio: ['Rio de Janeiro', 'Day'],
    gold: ['Gold Coast', 'Sunset'],
    barca: ['Barcelona', 'Morning'],
    agadir: ['Agadir', 'Night']
  };
})();
