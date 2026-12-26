// The small things around a match: marks on the grass, mud, shadows, rain, celebrations, officials, benches, the big screen and the replay.
// Only drawing. The engine knows about two of them: m.wet (a slightly slippery ball) and the kind of tackle (p.tl).
(() => {
  const P = FL.View.prototype,
    R = Math.round,
    { canvas } = FL.px,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    rnd = (a, b) => a + Math.random() * (b - a);
  const RTW = 2220,
    RTH = 500;
  // ---- stamps: worn grass, heel marks, a long slide, puddles
  const blob = (w, h, n, cols, seed) => {
    const [c, x] = canvas(w, h),
      r = FL.rng(seed);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283,
        q = r() ** 0.7,
        X = w / 2 + Math.cos(a) * q * (w / 2 - 2),
        Y = h / 2 + Math.sin(a) * q * (h / 2 - 1);
      x.fillStyle = cols[Math.floor(r() * cols.length)];
      x.fillRect(R(X), R(Y), 1 + Math.floor(r() * 3), 1);
    }
    return c;
  };
  const DIRT = ['#7A5530', '#6A4828', '#8C6840', '#5B7A34'],
    MUD = ['#5A3D22', '#4A321C', '#6B4B2B', '#3F5A2A'];
  const puddle = (s) => {
    const w = 54 + s * 16,
      h = 15 + s * 3,
      [c, x] = canvas(w, h),
      r = FL.rng(70 + s);
    for (let j = 0; j < h; j++) {
      const q = ((Math.sqrt(1 - ((j + 0.5 - h / 2) / (h / 2)) ** 2) * w) / 2) * (0.86 + 0.14 * Math.sin(j * 1.7 + s));
      x.fillStyle = j < 2 || j > h - 3 ? 'rgba(40,66,60,.5)' : 'rgba(120,160,190,.5)';
      x.fillRect(R(w / 2 - q), j, R(q * 2), 1);
    }
    x.fillStyle = 'rgba(225,238,255,.65)';
    for (let i = 0; i < 5; i++) x.fillRect(R(w * 0.2 + r() * w * 0.5), R(h * 0.25 + r() * h * 0.45), 5 + R(r() * 9), 1);
    return c;
  };
  const box = (x, c, a, b, w, h) => {
    x.fillStyle = c;
    x.fillRect(a, b, w, h);
  };
  // ---- people around the field
  const PINK = { j: '#FF6FA8', t: '#14121C', s: '#14121C', k: '#14121C' },
    offLook = (i) => ({ skin: [0, 2, 4][i], hair: [0, 1, 3][i], style: 'short', beard: i === 0 ? 1 : 0, bulk: 0, cm: [180, 176, 183][i] });
  const camera = () => {
    const [c, x] = canvas(36, 44);
    const K = '#14121C';
    box(x, K, 8, 16, 14, 22);
    box(x, '#2E9A48', 9, 17, 12, 13);
    box(x, '#3A3A48', 9, 30, 12, 7);
    box(x, K, 9, 6, 11, 11);
    box(x, '#E0A676', 10, 7, 9, 9);
    box(x, '#23345E', 10, 7, 9, 4);
    box(x, K, 8, 37, 6, 5);
    box(x, K, 16, 37, 6, 5);
    box(x, K, 17, 7, 18, 12);
    box(x, '#4A4F62', 18, 8, 13, 10);
    box(x, '#8A93B5', 19, 9, 6, 2);
    box(x, '#9FD0F5', 32, 10, 2, 6);
    box(x, '#D8352A', 20, 15, 2, 2);
    box(x, K, 24, 19, 2, 23);
    box(x, K, 19, 40, 13, 2);
    return c;
  };
  const bench = (kit, men) => {
    const [c, x] = canvas(134, 50);
    box(x, '#14121C', 0, 36, 134, 7);
    box(x, '#8A93B5', 1, 37, 132, 4);
    box(x, '#14121C', 6, 43, 4, 6);
    box(x, '#14121C', 124, 43, 4, 6);
    men.slice(0, 4).forEach((d, i) => {
      const [s, f] = FL.playerSheet(kit, { ...d.look, cm: 185 });
      x.drawImage(s, ...f.sit, 2 + i * 27, -10, 52, 60);
    });
    return c;
  };
  // ---- set up
  P.makeDetail = function () {
    const s = this.s,
      T = s.textures;
    for (let i = 0; i < 4; i++) {
      T.addCanvas('scuff' + i, blob(34, 13, 95, DIRT, i + 1));
      T.addCanvas('mudd' + i, blob(38, 15, 170, MUD, i + 9));
      T.addCanvas('heel' + i, blob(13, 6, 20, DIRT, i + 20));
      T.addCanvas('slide' + i, blob(74, 12, 190, DIRT, i + 40));
      if (i < 3) T.addCanvas('pud' + i, puddle(i));
    }
    T.addCanvas('cman', camera());
    this.rt = s.add.renderTexture(0, 0, RTW, RTH).setOrigin(0).setDepth(-950);
    this.shd = Array.from({ length: 21 }, () => s.add.image(0, 0, '__DEFAULT').setVisible(false).setDepth(-890));
    this.rg = s.add.graphics().setScrollFactor(0).setDepth(6005);
    this.offI = [0, 1, 2].map((i) => {
      this.tex('off' + i, ...FL.playerSheet(FL.kitRGB(PINK), offLook(i)));
      return s.add
        .image(0, 0, 'off' + i)
        .setOrigin(0.5, 57 / 60)
        .setVisible(false);
    });
    this.sideI = Array.from({ length: 8 }, () => s.add.image(0, 0, '__DEFAULT').setVisible(false));
    const [c, x] = canvas(100, 40);
    this.scrC = c;
    this.scrX = x;
    this.scrT = T.addCanvas('scr', c);
    this.scrI = [0, 1, 2].map(() => s.add.image(0, 0, 'scr').setOrigin(0.5, 0).setDepth(-940).setVisible(false));
  };
  P.startDetail = function () {
    const m = this.m;
    this.marks = [];
    this.regen = [];
    this.cele = null;
    this.lastPh = '';
    this.scrK = '';
    this.scrFx = 0;
    this.buf = [];
    this.rep = null;
    this.tryT = -9;
    this.refS = { f: '', t: 0 };
    m.p.forEach((p) => {
      p.mud = 0;
      p.mudL = 0;
    });
    const r = FL.rng(FL.hash(m.venue) + 3);
    if (m.wet) for (let i = 0; i < 16; i++) this.marks.push({ k: 'pud' + (i % 3), x: 2 + r() * 96, y: 2 + r() * 42, a: 0.75 });
    this.offs = [
      { x: 47, y: 14 },
      { x: 50, y: -1.3 },
      { x: 50, y: 47.2 }
    ].map((o) => ({ ...o, vx: 0, vy: 0, d: 0, face: 1, flag: 0 }));
    [0, 1].forEach((t) => {
      const l = (m.bench[t].length ? m.bench[t] : m.p.slice(t * 9, t * 9 + 4).map((p) => p.d)).slice();
      while (l.length < 4) l.push(m.p[t * 9 + l.length].d);
      this.tex('bench' + t, bench(this.kits[t], l));
    });
    const kid = { skin: 4, hair: 2, style: 'short', beard: 0, bulk: 0, cm: 150 };
    this.tex('kid', ...FL.playerSheet(this.homeKits()[0], kid));
  };
  P.camDetail = function () {
    const C = this.C;
    this.rt.clear();
    for (const k of this.marks) this.press(k);
    const S = [
      ['bench0', 35, -1.7],
      ['bench1', 65, -1.7],
      ['cman', 12, -1.7],
      ['cman', 88, -1.7],
      ['cman', -10.6, 14],
      ['cman', 110.6, 33],
      ['kid', 24, 47.4],
      ['kid', 76, 47.4]
    ];
    S.forEach(([k, X, Y], i) => {
      const [x, y] = C.px(X, Y),
        I = this.sideI[i];
      I.setTexture(k);
      if (k === 'kid') I.setFrame('sit');
      I.setOrigin(0.5, k === 'kid' ? 57 / 60 : k === 'cman' ? 42 / 44 : 1)
        .setPosition(R(x), R(y))
        .setDepth((i > 1 && i < 4) || i < 2 ? -20 : y)
        .setFlipX(i === 3 || i === 5 || i === 7)
        .setVisible(true);
    });
    this.scrI.forEach((I, i) => I.setPosition(R(C.px([20, 50, 80][i], 0)[0]), this.near ? 4 : -4).setVisible(true));
  };
  P.press = function (k) {
    const [x, y] = this.C.px(k.x, k.y),
      f = this.s.textures.getFrame(k.k);
    this.rt.draw(k.k, R(x - f.width / 2), R(y - f.height / 2), k.a);
  };
  P.mark = function (kind, x, y, a = 0.7) {
    if (this.marks.length > 90) return;
    const k = { k: kind + Math.floor(Math.random() * 4), x: cl(x, -10, 110), y: cl(y, 0.4, 45.6), a };
    this.marks.push(k);
    this.press(k);
  };
  P.dirty = function (p, v) {
    p.mud = Math.min(3.9, (p.mud || 0) + v * (this.m.wet ? 1.8 : 1));
    const l = Math.floor(p.mud);
    if (l > p.mudL) {
      p.mudL = l;
      if (!this.regen.includes(p)) this.regen.push(p);
    }
  };
  // ---- what happened
  P.detailEvent = function (e) {
    const m = this.m,
      w = m.wet ? 'mudd' : 'scuff',
      near = (x, y) => this.m.team(e.t ?? 0);
    switch (e.e) {
      case 'late':
      case 'tackle':
        if (Math.random() < 0.28) this.mark(w, e.p.x + m.dir(e.p.t), e.p.y, 0.55);
        this.dirty(e.p, 0.34);
        this.dirty(e.d, 0.26);
        break;
      case 'bighit':
        if (Math.random() < 0.6) this.mark(w, e.p.x, e.p.y, 0.65);
        this.dirty(e.p, 0.6);
        this.dirty(e.d, 0.3);
        break;
      case 'beat':
        this.dirty(e.d, 0.3);
        break;
      case 'try': {
        this.lastGoal = 'TRY!';
        this.mark('slide', e.p.x - m.dir(e.t), e.p.y, 0.85);
        this.dirty(e.p, 0.9);
        this.tryT = this.clk;
        this.scrFx = 5;
        this.sig('award', 3);
        this.cele = null;
        break;
      }
      case 'drop':
        this.mood1(e.p, 'head', 1.6);
        break;
      case 'foul':
        this.sig(e.off ? 'win' : 'signal', 2.2);
        if (e.off) this.mood1(e.p, 'head', 1.2);
        break;
      case 'fg':
        this.lastGoal = 'GOAL';
        this.scrFx = 2.5;
        this.sig('win', 2);
        break;
      case 'convres':
        if (!e.ok) for (const p of m.team(e.t)) if (p.i % 3 === 0) this.mood1(p, 'head', 1.4);
        break;
      case 'msg':
        if (/TOUCH|FULL|40\/20/.test(e.text)) {
          const o = this.offs[m.ball.y < 23 ? 1 : 2];
          o.flag = 1.6;
        } else if (/KNOCK|FORWARD|LOST|HANDOVER/.test(e.text)) this.sig('fend', 1.2);
        break;
      case 'conv':
        if (this.opt.replay === 'On' && !m.over) this.startRep();
        break;
    }
  };
  P.sig = function (f, t) {
    this.refS = { f, t };
  };
  P.mood1 = function (p, f, t) {
    const v = this.vs[p.id];
    if (v) {
      v.re = f;
      v.reT = t;
    }
  };
  // ---- how a try is celebrated. Every man has his own way, always the same one
  const WAYS = ['leap', 'punch', 'kneel', 'point', 'flex', 'toss'];
  FL.wayOf = (d) => WAYS[FL.hash('way' + d.name) % WAYS.length];
  P.pose = function (p, v) {
    const m = this.m,
      T = m.timer,
      sp = Math.hypot(p.vx, p.vy);
    if (m.phase === 'try' && m.scorer) {
      const s = m.scorer,
        on = T < 2.3;
      if (p === s) {
        if (!on) return 'dive_b';
        if (T > 2.12) return 'rise';
        const w = FL.wayOf(p.d),
          a = (this.clk * 3) % 1 < 0.5;
        if (w === 'toss') {
          if (!this.cele) {
            this.cele = 1;
            const [x, y] = this.C.px(p.x, p.y);
            this.addFx('ball', x + p.face * 8, y - 42, { vy: -150, g: 190, vx: p.face * 6, d: 1.7 });
          }
          return a ? 'win' : 'cheer';
        }
        return { leap: 'cheer_b', punch: a ? 'punch_b' : 'punch2_b', kneel: 'kneel_b', point: 'point_b', flex: a ? 'flex' : 'flex2' }[w];
      }
      if (p.t !== s.t) return sp < 1.2 ? ['sad', 'knees', 'head', 'sad'][p.i % 4] : '';
      if (sp > 1.5) return '';
      if (Math.hypot(p.x - s.x, p.y - s.y) < 3.4) {
        p.face = s.x >= p.x ? 1 : -1;
        if (p.i % 3 !== 2) return 'hug';
      }
      const a = (this.clk * 2.6 + p.id * 0.4) % 1 < 0.5;
      return [a ? 'cheer' : 'win', a ? 'punch' : 'punch2', 'win'][p.i % 3];
    }
    if (p.st === 'hold' && p.tl) {
      if (p.tl === 'tap') return v.t < 0.34 ? 'dive' : p.tm > 0.2 ? 'lie' : 'rise';
      if (p.tl === 'ankle') return v.t < 0.5 ? 'lie' : '';
      if (p.tl === 'over') return v.t < 0.32 ? 'over' : '';
      if (p.tl === 'drag') return v.t < 0.55 ? 'lie' : '';
    }
    if (p.st === 'down' && p.tl && m.phase === 'fall') {
      if (p.tl === 'tap' && v.t < 0.36) return 'trip' + (m.ball.c === p ? '_b' : '');
      if (p.tl === 'drag' && v.t < 0.5) return 'haul' + (Math.floor(v.t * 9) % 2) + (m.ball.c === p ? '_b' : '');
      if (p.tl === 'ankle' && v.t < 0.3) return 'trip' + (m.ball.c === p ? '_b' : '');
    }
    if (v.reT > 0 && p.st === 'up' && sp < 2.5) return v.re;
    if (p.st === 'up' && sp < 1 && !p.bin && p !== m.ball.c) {
      if (m.phase === 'stop' || m.phase === 'ptb') {
        const q = m.p.find(
          (o) => o.t === p.t && o !== p && (o.st === 'down' || (o.st === 'miss' && o.tm < 0.6)) && Math.hypot(o.x - p.x, o.y - p.y) < 3.4
        );
        if (q) {
          p.face = q.x >= p.x ? 1 : -1;
          return 'help';
        }
      }
      if (p.stam < 50 && ['stop', 'ptb', 'kickoff'].includes(m.phase) && p.id !== m.ko && p !== m.dh && p !== m.marker)
        return Math.floor(this.clk * 2 + p.id) % 2 ? 'knees' : 'knees2';
    }
    return '';
  };
  // ---- every frame
  P.shadowOf = function (i, I, x, y) {
    const s = this.shd[i],
      L = this.light;
    if (L === 'night' || !I.visible) {
      s.setVisible(false);
      if (I.visible)
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1]
        ])
          this.sh
            .fillStyle(0x001400, 0.17)
            .fillRect(R(x + (a > 0 ? 4 : -13)), R(y + b * 3 - 1), 9, 3)
            .fillRect(R(x + (a > 0 ? 11 : -21)), R(y + b * 5 - 1), 10, 2);
      return;
    }
    s.setTexture(I.texture.key, I.frame.name)
      .setTintFill(0x001400)
      .setOrigin(0.5, 57 / 60)
      .setFlipX(I.flipX)
      .setPosition(x, y - 1)
      .setVisible(true);
    if (L === 'dusk') s.setScale(1, -0.95).setRotation(-0.62).setAlpha(0.24);
    else s.setScale(1, -0.36).setRotation(-0.2).setAlpha(0.24);
  };
  P.drawDetail = function (dt) {
    const m = this.m,
      C = this.C,
      b = m.ball,
      sh = this.sh;
    if (this.lastPh !== m.phase) {
      if (m.phase === 'ptb') {
        if (Math.random() < 0.25) this.mark('heel', b.x, b.y, 0.6);
      }
      this.lastPh = m.phase;
    }
    for (const v of this.vs) if (v && v.reT > 0) v.reT -= dt;
    if (this.regen.length && m.phase !== 'live') {
      const p = this.regen.shift();
      this.tex('c' + p.id, ...FL.playerSheet(this.kits[p.t], { ...p.d.look, mud: p.mudL, ms: p.id + 1, wet: m.wet }));
      this.pl[p.id].setTexture('c' + p.id);
    }
    // the three officials: the referee stays a few metres from the ball, the touch judges follow it along the line
    const d = m.dir(m.poss),
      tr = m.phase === 'try' && m.scorer,
      half = m.phase === 'kickoff',
      want = [
        tr
          ? [m.scorer.x - d * 4.5, m.scorer.y + (m.scorer.y > 23 ? -4 : 4)]
          : half
            ? [50 + d * 4, 10]
            : [cl(b.x + d * 5.5, -4, 104), cl(b.y + (b.y > 23 ? -8 : 8), 3, 43)],
        [cl(b.x + d * 3, 0, 100), -1.3],
        [cl(b.x - d * 2, 0, 100), 47.2]
      ];
    if (this.refS.t > 0) this.refS.t -= dt;
    this.offs.forEach((o, i) => {
      const I = this.offI[i],
        dx = want[i][0] - o.x,
        dy = want[i][1] - o.y,
        l = Math.hypot(dx, dy),
        v = o.go ? Math.min(i ? 8.6 : 7.4, l * 2.2) : 0;
      o.go = l > (o.go ? 0.4 : 2.2);
      const k = 1 - Math.exp(-dt * 6);
      o.vx += (l ? (dx / l) * v - o.vx : 0) * k;
      o.vy += (l ? (dy / l) * v - o.vy : 0) * k;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      const s = Math.hypot(o.vx, o.vy);
      o.d += s * dt;
      if (o.flag > 0) o.flag -= dt;
      if (s > 1.4 && Math.abs(o.vx) > 0.6) o.face = Math.sign(o.vx);
      else if (Math.abs(b.x - o.x) > 1) o.face = Math.sign(b.x - o.x);
      const up = i === 0 && this.refS.t > 0 && s < 4,
        f = up
          ? this.refS.f
          : i && o.flag > 0
            ? 'signal'
            : s > 1.2
              ? (s > 6 ? 'run' : 'jog') + (Math.floor(o.d * 2) % 8)
              : Math.floor(this.clk * 2 + i) % 2
                ? 'idle'
                : 'idle1';
      const [x, y] = C.px(o.x, o.y),
        X = R(x),
        Y = R(y);
      I.setFrame(f)
        .setPosition(X, Y)
        .setFlipX(o.face < 0)
        .setDepth(i === 1 ? -10 : y)
        .setVisible(m.phase !== 'conv');
      if (I.visible) {
        sh.fillStyle(0x001400, 0.35).fillRect(X - 9, Y - 2, 18, 4);
        this.shadowOf(18 + i, I, X, Y);
      } else this.shd[18 + i].setVisible(false);
      if (i && I.visible) {
        const hi = o.flag > 0 && f === 'signal',
          [hx, hy] = FL.handOf(f, offLook(i)),
          F = o.face < 0 ? -1 : 1,
          bx = (x0, y0, w, h, c) => this.g.fillStyle(c).fillRect(F > 0 ? X + x0 : X - x0 - w, Y + y0, w, h); // the stick starts inside the fist, up on a call and down on the run
        const t = hi ? hy - 13 : hy - 1,
          c = hi ? hy - 14 : hy + 6;
        bx(hx - 1, t, 2, 15, 0x14121c);
        bx(hx, c, 11, 9, 0x14121c);
        bx(hx + 1, c + 1, 9, 7, 0xffd83a);
        bx(hx + 5, c + 1, 5, 4, 0xd8352a);
      }
    });
    this.bigScreen(dt);
    this.rain(dt);
    if (dt) this.record();
  };
  P.bigScreen = function (dt) {
    const m = this.m;
    if (this.scrFx > 0) this.scrFx -= dt;
    const fx = this.scrFx > 0 ? 1 + (Math.floor(this.clk * 4) % 2) : 0,
      key = fx + '|' + m.score.join() + '|' + m.half;
    if (key === this.scrK) return;
    this.scrK = key;
    const x = this.scrX,
      K = this.kits,
      css = FL.px.css,
      lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    box(x, '#14121C', 0, 0, 100, 40);
    box(x, '#5A6078', 1, 1, 98, 38);
    box(x, '#0B0A12', 3, 3, 94, 34);
    x.textBaseline = 'middle';
    x.font = "8px 'Press Start 2P',monospace";
    if (fx) {
      const big = m.scorer ? K[m.scorer.t] : K[0];
      box(x, fx === 1 ? css(big.j) : '#FFD83A', 3, 3, 94, 34);
      x.fillStyle = fx === 1 ? (lum(big.j) > 120 ? '#14121C' : '#fff') : '#14121C';
      x.font = "20px 'Press Start 2P',monospace";
      x.textAlign = 'center';
      x.fillText(this.lastGoal || 'TRY!', 51, 21);
    } else
      [0, 1].forEach((t) => {
        box(x, css(K[t].j), 4, 4 + t * 17, 60, 15);
        x.fillStyle = lum(K[t].j) > 120 ? '#14121C' : '#fff';
        x.textAlign = 'left';
        x.fillText((m.names ? m.names[t] : '').toUpperCase().replace(/^SEA /, '').slice(0, 6), 8, 12 + t * 17);
        x.fillStyle = '#FFD83A';
        x.textAlign = 'right';
        x.fillText(String(m.score[t]), 93, 12 + t * 17);
      });
    this.scrT.refresh();
  };
  P.rain = function (dt) {
    const g = this.rg,
      m = this.m;
    g.clear();
    if (!m.wet) return;
    const W = this.W,
      H = this.H,
      k = H / 195,
      t = this.clk,
      z = this.zz || 1,
      w = W / z,
      h = H / z,
      x0 = (W - w) / 2,
      y0 = (H - h) / 2;
    g.fillStyle(0x0c1440, 0.2).fillRect(x0 - 4, y0 - 4, w + 8, h + 8);
    for (let i = 0; i < 95; i++) {
      const s = 1 + (i % 3) * 0.35,
        x = x0 + ((((i * 97.3 - t * 70 * s * k) % w) + w) % w),
        y = y0 + ((i * 53.7 + t * 330 * s * k) % h),
        l = R(4 * s * k);
      g.fillStyle(0xc9daff, 0.22 + (i % 3) * 0.14)
        .fillRect(R(x), R(y), 1, l)
        .fillRect(R(x) - 1, R(y) + l, 1, l);
    }
    if (m.phase !== 'conv') {
      const cam = this.s.cameras.main.worldView,
        q = Math.floor(t * 9);
      for (let i = 0; i < 26; i++) {
        const r = FL.rng(q * 31 + i),
          x = cam.x + r() * cam.width,
          y = Math.max(this.C.top + 6, cam.y + r() * cam.height);
        this.sh
          .fillStyle(0xdce8ff, 0.55)
          .fillRect(R(x) - 2, R(y), 5, 1)
          .fillRect(R(x), R(y) - 2, 1, 2);
      }
      if (dt)
        for (const p of m.p)
          if (Math.hypot(p.vx, p.vy) > 4 && Math.random() < dt * 9) {
            const [x, y] = this.C.px(p.x, p.y);
            this.addFx('dust', x - Math.sign(p.vx) * 6, y, { vx: -p.vx * 2, vy: -26, r: 1.4, d: 0.22, c: 0xcfe0f5 });
          }
    }
  };
  // ---- the replay: the last seconds are kept as plain numbers and played back slowly after a try
  const N = 18,
    F = 5;
  P.record = function () {
    const m = this.m;
    if (this.opt.replay !== 'On' || this.rep || !['live', 'fall', 'try', 'ptb'].includes(m.phase)) return;
    const o = new Array(N * F + 8),
      B = this.ballI;
    for (let i = 0; i < N; i++) {
      const s = this.pl[i],
        k = i * F;
      o[k] = s.x;
      o[k + 1] = s.y;
      o[k + 2] = s.frame.name;
      o[k + 3] = s.flipX;
      o[k + 4] = s.visible ? s.depth : -1;
    }
    const k = N * F;
    o[k] = this.clk;
    o[k + 1] = B.visible ? 1 : 0;
    o[k + 2] = B.x;
    o[k + 3] = B.y;
    o[k + 4] = B.depth;
    o[k + 5] = B.angle;
    const [bx, by] = this.C.px(m.ball.x, m.ball.y);
    o[k + 6] = bx;
    o[k + 7] = by;
    this.buf.push(o);
    if (this.buf.length > 420) this.buf.splice(0, 120);
  };
  P.startRep = function () {
    const k = N * F,
      a = this.buf.filter((o) => o[k] > this.tryT - 2.3 && o[k] < this.tryT + 0.55);
    this.buf = [];
    if (a.length < 30) return;
    this.rep = { a, t: a[0][k], cx: a[0][k + 6], cy: a[0][k + 7], cam: this.cam };
    document.body.classList.add('rep');
  };
  P.endRep = function () {
    if (!this.rep) return;
    this.rep = null;
    this.cx = null;
    document.body.classList.remove('rep');
    FL.input.clear();
  };
  P.playRep = function (dt) {
    const r = this.rep,
      k = N * F,
      i0 = FL.input.read();
    if (i0.tap || i0.special || r.cam !== this.cam) return this.endRep();
    const T = this.tryT;
    r.t += dt * (Math.abs(r.t - T) < 0.45 ? 0.3 : 0.62);
    const o = r.a.find((q) => q[k] >= r.t);
    if (!o) return this.endRep();
    this.clk += dt * 0.4;
    const g = this.g,
      sh = this.sh,
      cam = this.s.cameras.main,
      z = 1.85;
    g.clear();
    sh.clear();
    this.res(this.C.view);
    for (const I of [this.kb, this.kk, this.kbB, ...this.offI]) I.setVisible(false);
    this.kg.clear();
    for (const j of this.jets) {
      j.fire.setVisible(false);
      j.glow.setVisible(false);
    }
    for (let i = 0; i < N; i++) {
      const s = this.pl[i],
        q = i * F;
      s.setFrame(o[q + 2])
        .setPosition(o[q], o[q + 1])
        .setFlipX(o[q + 3])
        .setDepth(o[q + 4])
        .setVisible(true);
      sh.fillStyle(0x001400, 0.35).fillRect(o[q] - 10, o[q + 1] - 2, 20, 4);
      this.shadowOf(i, s, o[q], o[q + 1]);
    }
    this.shd.slice(18).forEach((s) => s.setVisible(false));
    this.ballI
      .setVisible(!!o[k + 1])
      .setPosition(o[k + 2], o[k + 3])
      .setDepth(o[k + 4])
      .setAngle(o[k + 5]);
    const e = 1 - Math.exp(-dt * 5);
    r.cx += (o[k + 6] - r.cx) * e;
    r.cy += (o[k + 7] - 24 - r.cy) * e;
    const hw = this.W / 2 / z,
      hh = this.H / 2 / z;
    this.zz = z;
    cam.setZoom(z);
    cam.centerOn(R(cl(r.cx, hw, this.C.w - hw)), R(cl(r.cy, hh, this.C.h - hh)));
    this.rain(dt);
    FL.sound.crowd(0.45, 0.4);
  };
})();
