// The 30 arenas: name | wood | key | apron | inside the arc | pattern | title banners | how dark the stands are | banner colour
// Patterns: plain, parquet, herring. Then the club's mascot: these are made up for this game, one per city.
(() => {
  const V = `ATL:State Farm Arena|#E3B67C|#C8202B|#C8202B||plain|1|.25|#FFFFFF|fruit:#F6A35C:Big Peach
BOS:TD Garden|#D9A05F|#0B7A3E|#0B7A3E||parquet|18|.2|#FFFFFF|lobster:#D8402F:Clawson
BKN:Barclays Center|#C9B79C|#8C7F6E|#24242B||herring|0|.5|#FFFFFF|bird:#8D93A5:Stoop
CHA:Spectrum Center|#E2B981|#10808F|#2A1B78||plain|0|.25|#FFFFFF|fox:#E58A3A:Queenie
CHI:United Center|#E0AE70|#C41230|#C41230||plain|6|.15|#FFFFFF|cloud:#DDE6F2:Windy
CLE:Rocket Arena|#DCAA6E|#6F0A32|#6F0A32||plain|1|.35|#FDBB30|robot:#B9C2CF:Volt
DET:Little Caesars Arena|#DEB078|#1D48C4|#17327E||plain|3|.3|#FFFFFF|robot:#C9853C:Torque
IND:Gainbridge Fieldhouse|#D8A263|#12326E|#12326E||plain|0|.15|#FFFFFF|helmet:#FDBB30:Turbo
MIA:Kaseya Center|#C99A63|#A8123A|#17141A||plain|3|.35|#FFFFFF|gator:#4FA64B:Gato
MIL:Fiserv Forum|#E6C08A|#EBDDBF|#0B5A2C|#D9AE74|plain|2|.25|#EEE1C6|cheese:#FFC83A:Cheddar
NYK:Madison Square Garden|#D19C5F|#1668BE|#1668BE||plain|3|.6|#F58426|cat:#F0913A:Bodega
ORL:Kia Center|#DDB17B|#1080CC|#15151C||parquet|0|.3|#FFFFFF|fruit:#FF9A2E:Citrus
PHI:Xfinity Mobile Arena|#E0B074|#1B4FA8|#1B4FA8||plain|3|.25|#FFFFFF|rabbit:#C9A07A:Hopper
TOR:Scotiabank Arena|#DDAF77|#B8102F|#1B1A20||plain|1|.35|#FFFFFF|raccoon:#8E949F:Bandit
WAS:Capital One Arena|#E1B57F|#14306B|#14306B||plain|1|.25|#FFFFFF|fruit:#F48FB1:Blossom
DAL:American Airlines Center|#DBA96C|#0A5EB0|#0C2C5C||plain|1|.25|#FFFFFF|star:#FFD23A:Lone Star
DEN:Ball Arena|#E2BB88|#1C3F7A|#A8713C|#B98148|plain|1|.25|#FEC524|yeti:#F2F6FF:Summit
GSW:Chase Center|#DFB47C|#1D48A0|#1D48A0||plain|7|.3|#FFC72C|seal:#7E8CA3:Pier
HOU:Toyota Center|#D9A667|#C41230|#8E0E26||plain|2|.25|#FFFFFF|helmet:#F4F6FA:Apollo
LAC:Intuit Dome|#E6C396|#23479A|#12275A||plain|0|.35|#FFFFFF|shark:#6C8FB8:Fin
LAL:Crypto.com Arena|#E8B45E|#5A2A8C|#5A2A8C||plain|17|.62|#FDB927|cat:#2B2536:Hollywood
MEM:FedExForum|#DAAA70|#4E6FAE|#17204E||plain|0|.3|#FFFFFF|bird:#3F6FC4:Blue Note
MIN:Target Center|#E3BC87|#12305A|#12305A||plain|0|.3|#FFFFFF|moose:#8A5A34:Lakes
NOP:Smoothie King Center|#DDAE74|#12264E|#12264E||plain|0|.3|#FFFFFF|gator:#6C9A3E:Bayou
OKC:Paycom Center|#E8C594|#0F86D0|#0F7CC2||plain|1|.15|#FFFFFF|cloud:#9FB0C6:Twister
PHX:Mortgage Matchup Center|#DFB47C|#F0752A|#3B2391||plain|0|.25|#FFFFFF|cactus:#4C9A56:Prickles
POR:Moda Center|#DCAE76|#C9303A|#19181E||plain|1|.25|#FFFFFF|beaver:#9A6236:Chip
SAC:Golden 1 Center|#DDB37D|#5F3190|#4A2478||plain|1|.25|#FFFFFF|fox:#D9A53A:Nugget
SAS:Frost Bank Center|#E0B57E|#9BA3AB|#1A1A20||plain|5|.25|#C4CED4|fruit:#D8332B:Chili
UTA:Delta Center|#E1B680|#4A2C91|#33206B||plain|0|.15|#FFFFFF|rabbit:#D8C6A4:Jack`;
  HL.VENUE = {};
  for (const l of V.split('\n')) {
    const id = l.slice(0, 3),
      [n, wood, key, apron, arc, pat, ban, dark, bc, m] = l.slice(4).split('|'),
      [type, col, name] = m.split(':');
    HL.VENUE[id] = { name: n, wood, key, apron, arc: arc || null, pat, ban: +ban, dark: +dark, bc, mascot: { type, col, name } };
  }
  // ---- mascots
  const { Px, OUT, dk, lt, canvas } = FL.px,
    hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    WH = [250, 248, 240],
    BK = [20, 18, 28],
    YE = [255, 201, 23],
    PK = [244, 150, 160];
  const MW = 56,
    MH = 64,
    ARM = {
      a: [
        [13, 38],
        [12, 46],
        [43, 38],
        [44, 46]
      ],
      b: [
        [13, 39],
        [15, 47],
        [43, 39],
        [41, 47]
      ],
      up: [
        [12, 28],
        [9, 18],
        [44, 28],
        [47, 18]
      ],
      l: [
        [12, 28],
        [6, 20],
        [43, 39],
        [47, 45]
      ],
      r: [
        [13, 39],
        [9, 45],
        [44, 28],
        [50, 20]
      ],
      clap: [
        [16, 38],
        [26, 36],
        [40, 38],
        [30, 36]
      ],
      sad: [
        [17, 34],
        [20, 24],
        [39, 34],
        [36, 24]
      ],
      ball: [
        [20, 26],
        [23, 12],
        [36, 26],
        [33, 12]
      ]
    };
  const HEAD = {
    fruit(i, c) {
      i.disc(28, 19, 12, 11, c);
      i.disc(23, 14, 4, 3, lt(c, 0.3));
      i.line([28, 9], [30, 4], [110, 70, 40], 2);
      i.disc(35, 5, 5, 2, [70, 160, 70]);
    },
    lobster(i, c) {
      i.line([22, 10], [14, 1], c, 1.6);
      i.line([34, 10], [42, 1], c, 1.6);
      i.disc(28, 19, 11, 10, c);
      i.line([22, 12], [21, 7], c, 2);
      i.line([34, 12], [35, 7], c, 2);
      i.disc(24, 14, 3, 2, lt(c, 0.3));
    },
    bird(i, c) {
      i.disc(28, 18, 11, 11, c);
      i.line([28, 8], [24, 2], dk(c), 3);
      i.line([29, 8], [30, 1], dk(c), 3);
      i.disc(28, 23, 6, 3.4, YE);
      i.rect(23, 23, 33, 23, dk(YE, 0.7));
    },
    fox(i, c) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 9; k++) i.rect(28 + s * 8 - (k >> 1), 2 + k, 28 + s * 8 + (k >> 1), 2 + k, c);
        i.rect(28 + s * 8 - 1, 7, 28 + s * 8 + 1, 10, PK);
      }
      i.disc(28, 19, 11, 10, c);
      i.disc(28, 25, 7, 4, WH);
      i.disc(28, 23, 1.6, 1.2, BK);
    },
    cloud(i, c) {
      for (const [x, y, r] of [
        [18, 20, 7],
        [38, 20, 7],
        [23, 12, 7],
        [33, 12, 8],
        [28, 20, 10]
      ])
        i.disc(x, y, r, r, c);
      i.disc(24, 9, 4, 2, WH);
    },
    robot(i, c) {
      i.line([28, 9], [28, 3], dk(c), 1.6);
      i.disc(28, 3, 2, 2, [230, 50, 50]);
      i.rect(17, 9, 39, 29, c);
      i.rect(17, 9, 39, 11, lt(c, 0.35));
      i.rect(20, 14, 36, 21, BK);
      i.rect(14, 16, 16, 22, dk(c));
      i.rect(40, 16, 42, 22, dk(c));
    },
    helmet(i, c) {
      i.disc(28, 18, 13, 12, c);
      i.rect(27, 6, 30, 11, [216, 53, 42]);
      i.disc(28, 20, 10, 6, [40, 60, 110]);
      i.disc(23, 18, 3, 2, [130, 170, 230]);
    },
    gator(i, c) {
      i.disc(28, 16, 11, 9, c);
      i.disc(21, 9, 4, 4, c);
      i.disc(35, 9, 4, 4, c);
      i.disc(28, 25, 12, 5, c);
      i.disc(28, 27, 9, 2, lt(c, 0.4));
      for (let x = 19; x < 38; x += 4) i.rect(x, 27, x + 1, 28, WH);
      i.set(25, 22, BK);
      i.set(31, 22, BK);
    },
    cheese(i, c) {
      for (let y = 0; y < 22; y++) i.rect(28 - 4 - y * 0.45, 7 + y, 28 + 6 + y * 0.35, 7 + y, c);
      i.disc(33, 12, 2, 2, dk(c, 0.8));
      i.disc(20, 25, 2, 1.6, dk(c, 0.8));
      i.disc(35, 24, 2.4, 2, dk(c, 0.8));
    },
    cat(i, c) {
      for (const s of [-1, 1]) for (let k = 0; k < 8; k++) i.rect(28 + s * 8 - (k >> 1), 3 + k, 28 + s * 8 + (k >> 1), 3 + k, c);
      i.disc(28, 19, 11, 10, c);
      i.disc(28, 24, 6, 3, lt(c, 0.55));
      i.disc(28, 22, 1.4, 1, PK);
      for (const y of [23, 26]) {
        i.rect(14, y, 19, y, WH);
        i.rect(37, y, 42, y, WH);
      }
    },
    rabbit(i, c) {
      for (const s of [-1, 1]) {
        i.line([28 + s * 6, 12], [28 + s * 8, -1], c, 5);
        i.line([28 + s * 6, 10], [28 + s * 8, 1], PK, 1.6);
      }
      i.disc(28, 20, 10, 10, c);
      i.disc(28, 25, 5, 3, WH);
      i.rect(27, 26, 29, 29, WH);
      i.disc(28, 23, 1.4, 1, PK);
    },
    raccoon(i, c) {
      i.disc(19, 8, 4, 4, c);
      i.disc(37, 8, 4, 4, c);
      i.disc(28, 19, 11, 10, c);
      i.disc(22, 18, 5, 3, BK);
      i.disc(34, 18, 5, 3, BK);
      i.disc(28, 25, 5, 3, WH);
      i.disc(28, 23, 1.5, 1.1, BK);
    },
    star(i, c) {
      for (let a = 0; a < 5; a++) {
        const q = a * 1.2566 - 1.571;
        i.line([28, 18], [28 + Math.cos(q) * 13, 18 + Math.sin(q) * 13], c, 7);
      }
      i.disc(28, 18, 8, 8, c);
      i.disc(25, 12, 2, 2, lt(c, 0.6));
    },
    yeti(i, c) {
      i.disc(28, 18, 13, 12, c);
      for (let x = 16; x < 41; x += 4) i.line([x, 26], [x, 32], c, 3);
      i.disc(28, 19, 8, 7, [130, 180, 225]);
      i.rect(25, 24, 26, 26, WH);
      i.rect(30, 24, 31, 26, WH);
    },
    seal(i, c) {
      i.disc(28, 18, 11, 11, c);
      i.disc(28, 23, 7, 4, lt(c, 0.45));
      i.disc(28, 21, 2, 1.4, BK);
      for (const y of [23, 25]) {
        i.rect(15, y, 20, y, WH);
        i.rect(36, y, 41, y, WH);
      }
    },
    shark(i, c) {
      i.line([28, 9], [32, 0], c, 5);
      i.disc(28, 18, 11, 11, c);
      i.disc(28, 24, 8, 4, WH);
      i.rect(22, 24, 34, 24, BK);
      for (let x = 22; x < 34; x += 3) i.rect(x, 25, x + 1, 26, WH);
    },
    moose(i, c) {
      for (const s of [-1, 1]) {
        i.line([28 + s * 7, 10], [28 + s * 16, 6], [214, 180, 130], 3);
        i.line([28 + s * 16, 6], [28 + s * 18, -1], [214, 180, 130], 3);
        i.line([28 + s * 12, 7], [28 + s * 12, 1], [214, 180, 130], 2);
      }
      i.disc(28, 16, 9, 9, c);
      i.disc(28, 25, 8, 5, lt(c, 0.25));
      i.rect(24, 24, 25, 25, BK);
      i.rect(31, 24, 32, 25, BK);
    },
    cactus(i, c) {
      i.rect(19, 6, 37, 30, c);
      i.disc(28, 6, 9, 5, c);
      for (const x of [22, 28, 34]) i.rect(x, 4, x, 29, dk(c, 0.8));
      i.disc(34, 1, 3, 2.4, [240, 90, 140]);
      i.disc(28, 26, 3, 1, dk(c, 0.6));
    },
    beaver(i, c) {
      i.disc(19, 10, 3.4, 3.4, c);
      i.disc(37, 10, 3.4, 3.4, c);
      i.disc(28, 19, 11, 10, c);
      i.disc(28, 24, 7, 4, lt(c, 0.35));
      i.disc(28, 22, 2, 1.4, BK);
      i.rect(26, 26, 30, 30, WH);
      i.rect(28, 26, 28, 30, [190, 190, 190]);
    }
  };
  const mas = {};
  // one drawing of a mascot. pose: a b (idle), up, l, r (dance), clap, sad, ball
  HL.mascot = (id, pose = 'a') => {
    const k = id + pose;
    if (mas[k]) return mas[k];
    const v = HL.VENUE[id].mascot,
      t = HL.TEAMS[id].kit,
      i = new Px(MW, MH),
      c = hx(v.col),
      j = hx(t.j),
      tr = hx(t.t),
      s = hx(t.s),
      A = ARM[pose],
      dy = pose === 'b' ? 1 : 0;
    for (const q of [-1, 1]) {
      i.line([28 + q * 5, 50], [28 + q * (pose === 'up' ? 8 : 6), 58], c, 5);
      i.rect(28 + q * 7 - 4 + (q > 0 ? 1 : 0), 58, 28 + q * 7 + 3 + (q > 0 ? 1 : 0), 61, WH);
    }
    i.disc(28, 41 + dy, 10, 11, j);
    i.rect(19, 48, 37, 52, s);
    i.line([19, 48], [37, 48], tr, 1.4);
    i.rect(27, 38 + dy, 29, 43 + dy, tr);
    i.line([22, 34 + dy], [28, 37 + dy], tr, 1.4);
    i.line([34, 34 + dy], [28, 37 + dy], tr, 1.4);
    for (const q of [0, 2]) {
      i.line([q ? 37 : 19, 34 + dy], A[q], c, 5);
      i.line(A[q], A[q + 1], c, 5);
      i.disc(A[q + 1][0], A[q + 1][1], 3.4, 3.4, v.type === 'lobster' ? c : WH);
      if (v.type === 'lobster') {
        i.disc(A[q + 1][0], A[q + 1][1] - 3, 4.4, 4, c);
        i.rect(A[q + 1][0], A[q + 1][1] - 8, A[q + 1][0], A[q + 1][1] - 4, BK);
      }
    }
    const im = new Px(MW, MH);
    HEAD[v.type](im, c);
    const ey =
        v.type === 'robot'
          ? 17
          : v.type === 'helmet'
            ? 20
            : v.type === 'gator'
              ? 10
              : v.type === 'moose'
                ? 14
                : v.type === 'yeti'
                  ? 18
                  : 17,
      ex = v.type === 'gator' ? 7 : v.type === 'moose' || v.type === 'yeti' ? 4 : 5;
    if (v.name === 'Hollywood') {
      im.rect(20, 15, 36, 16, [216, 53, 42]);
      im.disc(23, 18, 4, 2.6, [60, 20, 40]);
      im.disc(33, 18, 4, 2.6, [60, 20, 40]);
    } else
      for (const q of [-1, 1]) {
        if (v.type === 'robot') im.rect(28 + q * 4 - 1, ey - 1, 28 + q * 4 + 1, ey + 1, [90, 240, 200]);
        else {
          im.disc(28 + q * ex, ey, 2.6, 3, WH);
          im.rect(28 + q * ex, ey, 28 + q * ex + 1, ey + (pose === 'sad' ? 2 : 1), BK);
        }
      }
    if (v.name === 'Jack')
      for (const q of [-1, 1]) {
        im.line([28 + q * 3, 11], [28 + q * 3, 3], [150, 110, 70], 1.6);
      }
    if (/fruit|cloud|star|cheese|lobster|helmet|robot|cactus/.test(v.type)) {
      const y = v.type === 'star' ? 21 : 24;
      im.rect(25, y, 31, y, BK);
      if (pose !== 'sad') {
        im.set(24, y - 1, BK);
        im.set(32, y - 1, BK);
      } else {
        im.set(24, y + 1, BK);
        im.set(32, y + 1, BK);
      }
    }
    im.d.forEach((q, n) => {
      if (q) {
        const y = ((n / MW) | 0) + dy;
        if (y < MH) i.d[y * MW + (n % MW)] = q;
      }
    });
    i.outline();
    const [cv, g] = canvas(MW, MH);
    i.blit(g, 0, 0);
    return (mas[k] = cv);
  };
  HL.MW = MW;
  HL.MH = MH;
})();
