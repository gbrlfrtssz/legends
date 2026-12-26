// Life around the match: marks on the grass, rain, long shadows, gulls, benches, runners, big flags, dirty kits, celebrations and the speccy replay.
// Nothing here changes the score. It listens to the same events as the rest of the view.
window.FL = window.FL || {};
(() => {
  const P = FL.View.prototype,
    F = FL.FIELD,
    { canvas, css, dk, lt } = FL.px,
    rgb = (c) => Phaser.Display.Color.GetColor(...c.map(Math.round)),
    rnd = (a, b) => a + Math.random() * (b - a),
    R = Math.round,
    $ = (q) => document.querySelector(q);
  const inside = (x, y, m = 2) => x > m && x < F.LEN - m && Math.abs(y - F.MID) < F.half(x) - m;
  // ---- pictures
  const DIRT = ['#6E4E2C', '#7F5C36', '#5A3F24'],
    GRASS = ['#2C7A38', '#6FC86A'];
  const scar = (w, h, seed, kind) => {
    const [c, x] = canvas(w, h),
      r = FL.rng(seed),
      dot = (q, X, Y, a = 1, b = 1) => {
        x.fillStyle = q;
        x.fillRect(R(X), R(Y), a, b);
      };
    if (kind === 'pud') {
      for (let j = 0; j < h; j++) {
        const q = ((Math.sqrt(Math.max(0, 1 - ((j - h / 2 + 0.5) / (h / 2)) ** 2)) * w) / 2) * (0.82 + 0.18 * Math.sin(j * 1.7 + seed));
        dot('rgba(40,74,96,.5)', w / 2 - q, j, R(q * 2), 1);
        if (q > 4) dot('rgba(150,190,214,.45)', w / 2 - q + 2, j, R(q * 0.7), 1);
      }
      for (let i = 0; i < 3; i++) dot('rgba(226,240,250,.8)', w * (0.25 + r() * 0.4), h * (0.25 + r() * 0.4), 4, 1);
      return c;
    }
    if (kind === 'wear') {
      for (let i = 0; i < w * h * 0.13; i++) {
        const a = r() * 6.28,
          q = Math.sqrt(r());
        dot(
          `rgba(${r() < 0.5 ? '128,104,58' : '104,120,62'},.75)`,
          w / 2 + (Math.cos(a) * q * w) / 2,
          h / 2 + (Math.sin(a) * q * h) / 2,
          2,
          1
        );
      }
      return c;
    }
    for (let i = 0; i < w * h * 0.34; i++) {
      const u = r(),
        v = (r() - 0.5) * (1 - Math.abs(u - 0.4) * 1.1);
      dot(DIRT[Math.floor(r() * 3)], 2 + u * (w - 6), h / 2 + v * (h - 4), 1 + R(r() * 2), 1);
    }
    for (let i = 0; i < 6; i++) dot(GRASS[i % 2], r() * w, r() * h, 1, 2);
    for (let i = 0; i < 3; i++) {
      dot('#235F2D', w - 4 - r() * 3, r() * (h - 3), 2, 2);
    }
    return c;
  };
  const KINDS = {
    scar0: [16, 7],
    scar1: [20, 8],
    scar2: [13, 6],
    big0: [30, 11],
    big1: [26, 12],
    wear0: [40, 16],
    wear1: [30, 13],
    pud0: [46, 13],
    pud1: [32, 10],
    pud2: [24, 8]
  };
  // the home side's name and guernsey, painted inside the centre square. Drawn on the slope of each camera
  const paint = (C, name, kit) => {
    const mx = F.LEN / 2,
      [a0, b0] = C.px(mx - 21, F.MID + 21),
      [a1, b1] = C.px(mx + 21, F.MID - 21),
      ox = Math.floor(Math.min(a0, a1)) - 4,
      oy = Math.floor(b1) - 2,
      [c, x] = canvas(Math.ceil(Math.abs(a1 - a0)) + 30, Math.ceil(b0 - b1) + 4);
    const cell = (X, Y, w, h, col) => {
      x.fillStyle = col;
      x.beginPath();
      [
        [X, Y],
        [X + w, Y],
        [X + w, Y + h],
        [X, Y + h]
      ].forEach(([p, q], i) => {
        const [u, v] = C.px(p, q);
        i ? x.lineTo(u - ox, v - oy) : x.moveTo(u - ox, v - oy);
      });
      x.fill();
    };
    const sum = (q) => q[0] + q[1] + q[2],
      main = sum(kit.j) < 640 && Math.abs(kit.j[1] - 165) + Math.abs(kit.j[0] - 65) > 90 ? kit.j : kit.t;
    if (name) {
      const [t, y] = canvas(name.length * 8, 8);
      y.font = "8px 'Press Start 2P'";
      y.textBaseline = 'top';
      y.fillStyle = '#fff';
      y.fillText(name, 0, 0);
      const d = y.getImageData(0, 0, t.width, 8).data,
        k = Math.min(0.5, 35 / t.width),
        x0 = mx - (t.width * k) / 2,
        on = (i, j) => i >= 0 && j >= 0 && i < t.width && j < 8 && d[(j * t.width + i) * 4 + 3] > 110;
      for (const [o, col] of [
        [0.34, 'rgba(240,250,240,.9)'],
        [0, css(main)]
      ])
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < t.width; i++)
            if (on(i, j)) cell(x0 + i * k - o, F.MID + 10 + j * 0.85 - o * 1.2, k + 0.04 + o * 2, 0.89 + o * 2.4, col);
    }
    const G = ['.X..X.', 'XX..XX', 'XXXXXX', '.XXXX.', '.XXXX.', '.XXXX.', '.XXXX.'],
      p = kit.p,
      tone = (i, j) =>
        p === 'stripe'
          ? i % 2
            ? kit.t
            : kit.j
          : p === 'hoops'
            ? j % 2
              ? kit.t
              : kit.j
            : p === 'yoke'
              ? j < 3
                ? kit.t
                : kit.j
              : p === 'sash'
                ? Math.abs(i - j + 0.5) < 1.2
                  ? kit.t
                  : kit.j
                : p === 'band'
                  ? j === 4
                    ? kit.t
                    : kit.j
                  : p === 'panel'
                    ? i > 1 && i < 4
                      ? kit.t
                      : kit.j
                    : j === 2 + Math.round(2.5 - Math.abs(i - 2.5))
                      ? kit.t
                      : kit.j;
    for (const o of [0.4, 0])
      G.forEach((l, j) =>
        [...l].forEach((ch, i) => {
          if (ch === 'X')
            cell(
              mx - 3.3 + i * 1.1 - o * 0.8,
              F.MID - 18.3 + j * 1.68 - o * 1.3,
              1.2 + o * 1.6,
              1.8 + o * 2.6,
              o ? 'rgba(240,250,240,.9)' : css(tone(i, j))
            );
        })
      );
    return [c, ox, oy];
  };
  const dugout = (col) => {
    const [c, x] = canvas(104, 40),
      b = (q, X, Y, w, h) => {
        x.fillStyle = q;
        x.fillRect(X, Y, w, h);
      };
    b('#14121C', 0, 0, 104, 40);
    b(css(col), 2, 2, 100, 7);
    b(css(lt(col, 0.35)), 2, 2, 100, 2);
    b('#2A3150', 2, 10, 100, 28);
    b('#3A4470', 2, 10, 100, 9);
    for (let i = 0; i < 5; i++) b('#59638F', 6 + i * 19, 12, 14, 2);
    b('#C9CFDC', 4, 29, 96, 3);
    b('#8089A6', 4, 32, 96, 2);
    return c;
  };
  const cooler = () => {
    const [c, x] = canvas(10, 8),
      b = (q, X, Y, w, h) => {
        x.fillStyle = q;
        x.fillRect(X, Y, w, h);
      };
    b('#14121C', 0, 1, 10, 7);
    b('#2F9BE0', 1, 3, 8, 4);
    for (const i of [1, 4, 7]) b('#fff', i, 1, 2, 3);
    return c;
  };

  const create = P.create;
  P.create = function () {
    create.call(this);
    const s = this.s;
    for (const [k, [w, h]] of Object.entries(KINDS))
      s.textures.addCanvas(
        'mk' + k,
        scar(w, h, FL.hash(k) % 999, k.slice(0, 4) === 'wear' ? 'wear' : k.slice(0, 3) === 'pud' ? 'pud' : '')
      );
    s.textures.addCanvas('cool', cooler());
    this.stamp = s.make.image({ key: '__DEFAULT', add: false });
    this.paint = s.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(-960).setAlpha(0.62);
    this.sil = Array.from({ length: 21 }, () =>
      Array.from({ length: 4 }, () => s.add.image(0, 0, '__DEFAULT').setTintFill(0x000a00).setDepth(-895).setVisible(false))
    );
    this.dug = [0, 1].map(() => s.add.image(0, 0, '__DEFAULT').setOrigin(0.5, 1).setVisible(false));
    this.men = [0, 1].map(() => Array.from({ length: 5 }, () => s.add.image(0, 0, '__DEFAULT').setVisible(false)));
    this.rn = [0, 1].map((i) => ({ i, im: s.add.image(0, 0, '__DEFAULT').setVisible(false), x: 60, y: -1.5, st: 'home', t: 0, d: 0 }));
    this.cool = s.add.image(0, 0, 'cool').setVisible(false);
    this.sb = s.add.image(0, 0, 'ball').setDepth(4000).setVisible(false);
    this.kp = [-84, 84, -28, 28].map((d) => {
      const im = s.add.image(0, 0, '__DEFAULT').setOrigin(0.5, 1).setScrollFactor(0).setDepth(6000.5).setVisible(false);
      im.d = d;
      return im;
    });
    document
      .querySelector('#stage')
      .insertAdjacentHTML('beforeend', '<div id="rep" class="px"><b>REPLAY</b><span>TAP TO SKIP</span></div>');
    document.querySelector('#stage').addEventListener(
      'pointerdown',
      (e) => {
        if (this.rep && this.rep.t > 0.25 && !e.target.closest('#pz')) {
          this.repEnd();
          e.stopPropagation();
        }
      },
      true
    );
  };
  const start = P.start;
  P.start = function (m, kits, opt) {
    this.repEnd();
    const all = [...this.sil.flat(), ...this.dug, ...this.men.flat(), ...this.rn.map((r) => r.im), ...this.kp, this.paint];
    all.forEach((o) => {
      o.setTexture('__DEFAULT');
      o.setVisible(false);
    });
    Object.assign(this, {
      marks: [],
      fresh: [],
      prints: [],
      pi: 0,
      mud: Array(18).fill(0),
      mudL: Array(18).fill(0),
      buf: [],
      bt: 0,
      repAt: -99,
      sway: null,
      trail: [],
      stand: null,
      gulls: [],
      puds: [],
      job: null,
      lb: null
    });
    const V = FL.venue(m.venue),
      r = FL.rng(FL.hash(m.venue) + 5);
    if (m.wet)
      for (let i = 0; i < 11; i++) {
        const x = 8 + r() * 114,
          y = F.MID + (r() - 0.5) * 2 * (F.half(x) - 8),
          k = 'pud' + Math.floor(r() * 3);
        this.puds.push([x, y, KINDS[k][0]]);
        this.marks.push([k, x, y, false]);
      }
    if (/^(mcg|gmhba|people|ninja|optus)$/.test(m.venue)) {
      const n = 7 + Math.floor(Math.random() * 5);
      this.flock = this.spot();
      for (let i = 0; i < n; i++)
        this.gulls.push({
          x: this.flock[0] + rnd(-6, 6),
          y: this.flock[1] + rnd(-4, 4),
          z: 0,
          st: 'sit',
          t: Math.random() * 9,
          f: Math.random() < 0.5 ? 1 : -1
        });
    }
    const K = kits.map(FL.kitRGB),
      s = this.s;
    this.wet = !!m.wet;
    FL.sound.rain(this.wet ? 1 : 0);
    [0, 1].forEach((t) => {
      this.tex('dug' + t, dugout(K[t].j));
      this.men[t].forEach((im, i) => {
        const d = (m.bench[t] || [])[i] || m.p[t * 9 + i].d,
          k = 'bn' + t + i;
        this.tex(k, ...FL.poseTex(K[t], d.look, ['sit', 'cheer', 'win']));
        im.setTexture(k);
      });
      this.dug[t].setTexture('dug' + t);
    });
    const L = { skin: 0, hair: 0, style: 'short', bulk: 0, cm: 178 },
      rk = (j, q) => ({ j, t: [255, 255, 255], u: j, s: q, k: [250, 250, 250], p: 'plain' });
    ['run0', 'jog0'].length;
    const poses = ['idle', 'signal', ...Array.from({ length: 8 }, (_, i) => 'jog' + i)];
    this.tex('rn0', ...FL.poseTex(rk([255, 92, 170], [30, 28, 40]), L, poses));
    this.tex('rn1', ...FL.poseTex(rk([70, 180, 240], [250, 250, 250]), { ...L, skin: 2, hair: 1, style: 'curly' }, poses));
    this.rn.forEach((q, i) => {
      q.im.setTexture('rn' + i);
      Object.assign(q, { x: 62 + i * 6, y: -1.4, st: 'home', t: 0 });
    });
    start.call(this, m, kits, opt);
  };
  P.spot = function () {
    for (let i = 0; i < 40; i++) {
      const x = rnd(12, 118),
        y = rnd(8, 72);
      if (inside(x, y, 9) && Math.hypot(x - this.m?.ball?.x || 0, y - (this.m?.ball?.y || 0)) > 26) return [x, y];
    }
    return [22, 24];
  };
  const kickBg = P.kickBg;
  P.kickBg = function () {
    kickBg.call(this);
    if (!this.kp) return;
    this.kp.forEach((p) => p.setTexture('__DEFAULT'));
    for (const h of [58, 94]) this.tex('kp' + h, FL.kickPost(h, this.homeKits()));
    this.kp.forEach((p) => p.setTexture('kp' + (Math.abs(p.d) > 50 ? 58 : 94)).setPosition(R(this.kw / 2 + p.d), 102));
  };
  const camera = P.camera;
  P.camera = function (n) {
    camera.call(this, n);
    const C = this.C,
      m = this.m,
      H = m.homeT || 0;
    if (this.rt) this.rt.destroy();
    this.rt = this.s.add.renderTexture(0, 0, C.w, C.h).setOrigin(0).setDepth(-950);
    this.fresh = this.marks.slice();
    this.paint.setTexture('__DEFAULT');
    const st = Object.values(FL.ORIGIN || {}).find((q) => q.name === m.names?.[H]),
      nm = m.neutral ? '' : (st ? st.short : m.names?.[H] || '').toUpperCase().slice(0, 12),
      [c, x, y] = paint(C, nm, this.homeKits()[0]);
    this.tex('paint', c);
    this.paint.setTexture('paint').setPosition(x, y).setVisible(!m.neutral);
    [0, 1].forEach((t) => {
      const X = 46 + t * 38,
        [a, b] = C.px(X, -1.7);
      this.dug[t]
        .setPosition(R(a), R(b) + 3)
        .setDepth(b - 1)
        .setVisible(true);
      this.men[t].forEach((im, i) => {
        im.setOrigin(0.5, FL.SHEET.ORG)
          .setPosition(R(a) - 38 + i * 19, R(b))
          .setDepth(b + 0.1)
          .setVisible(true);
      });
    });
    this.rn.forEach((r) => r.im.setOrigin(0.5, FL.SHEET.ORG).setVisible(true));
  };
  // ---- marks that stay for the whole match
  P.press = function () {
    const L = this.fresh;
    if (!L.length || !this.rt) return;
    this.fresh = [];
    this.rt.beginDraw();
    for (const [k, x, y, flip] of L) {
      const [a, b] = this.C.px(x, y);
      this.stamp
        .setTexture('mk' + k)
        .setFlipX(!!flip)
        .setPosition(R(a), R(b));
      this.rt.batchDraw(this.stamp);
    }
    this.rt.endDraw();
  }; // all the new marks of one picture together
  P.mark = function (k, x, y, flip) {
    if (!inside(x, y, -1)) return;
    const q = [k, x, y, flip];
    if (this.marks.length > 420) this.marks.splice(this.puds.length, 60);
    this.marks.push(q);
    this.fresh.push(q);
  };
  P.wearOut = function (n) {
    for (let i = 0; i < n; i++) {
      const s = i % 3;
      if (s === 2) this.mark('wear' + (i % 2), F.LEN / 2 + rnd(-5, 5), F.MID + rnd(-4, 4), i % 2);
      else this.mark('wear' + (i % 2), s ? F.LEN - rnd(1, 7) : rnd(1, 7), F.MID + rnd(-4, 4), i % 2);
    }
  };
  P.dirty = function (p, v) {
    this.mud[p.id] += v * (this.wet ? 1.9 : 1);
  };
  // one man at a time and a few drawings per picture, so the match never stutters. The new kit goes on while the play is stopped
  P.wash = function () {
    const J = this.job;
    if (J) {
      if (J.d !== this.m.p[J.id].d) {
        this.job = null;
        return;
      }
      if (!J.done) {
        J.done = J.j.step(4);
        return;
      }
      if (['live', 'conv', 'spec', 'ruck'].includes(this.m.phase)) return;
      const k = 'c' + J.id;
      this.pl[J.id].setTexture('__DEFAULT');
      this.sil[J.id].forEach((s) => s.setTexture('__DEFAULT'));
      this.kk.setTexture('__DEFAULT');
      this.tex(k, J.j.c, J.j.fr);
      this.pl[J.id].setTexture(k);
      this.mudL[J.id] = J.l;
      this.job = null;
      return;
    }
    for (const p of this.m.p) {
      const v = this.mud[p.id],
        l = v > 4.4 ? 3 : v > 2.2 ? 2 : v > 0.8 ? 1 : 0;
      if (l > this.mudL[p.id]) {
        this.job = { id: p.id, d: p.d, l, done: false, j: FL.sheetJob(this.kits[p.t], { ...p.d.look, mud: l, wet: this.wet }) };
        return;
      }
    }
  };
  const react = P.react;
  P.react = function (e) {
    react.call(this, e);
    const p = e.p,
      d = e.d,
      k = (n) => Math.floor(Math.random() * n);
    switch (e.e) {
      case 'sub':
        this.mud[p.id] = this.mudL[p.id] = 0;
        break;
      case 'tackle':
        this.dirty(p, 0.45);
        this.dirty(d, 0.35);
        this.mark('scar' + k(3), p.x + rnd(-1, 1), p.y + 0.3, p.t);
        break;
      case 'bighit':
        this.dirty(p, 0.9);
        this.dirty(d, 0.4);
        this.mark('big' + k(2), p.x - (p.t ? -2.6 : 2.6), p.y + 0.3, p.t);
        this.vs[p.id] && (this.vs[p.id].limp = 5.5);
        break;
      case 'beat':
        this.dirty(d, 0.5);
        this.mark('scar' + k(3), d.x, d.y + 0.3, k(2));
        break;
      case 'htb':
        this.dirty(e.c, 0.4);
        break;
      case 'foul':
        this.vs[e.c.id] && (this.vs[e.c.id].limp = 5);
        break;
      case 'speccy':
        this.dirty(e.o, 0.6);
        this.mark('scar' + k(3), e.o.x, e.o.y + 0.4, k(2));
        this.repAsk = { p: p.id, at: this.bt };
        break;
      case 'step':
        this.mark('scar2', p.x, p.y + 0.2, k(2));
        break;
      case 'half':
        this.wearOut(16);
        this.call(0);
        this.call(1);
        break;
      case 'ruck':
        if (Math.random() < 0.5) this.mark('wear1', this.m.ball.x + rnd(-1, 1), this.m.ball.y + rnd(-1, 1), k(2));
        break;
      case 'try':
        this.mark('wear1', this.m.wx(e.t, 126), F.MID + rnd(-3, 3), k(2));
        this.throwIn(e, 1);
        this.call(0);
        this.call(1);
        break;
      case 'behind':
        if (!e.rushed) this.throwIn(e, 0);
        if (Math.random() < 0.5) this.call(Math.random() < 0.5 ? 0 : 1);
        break;
      case 'post':
        this.sway = { t: 0, conv: e.conv || 0, x: e.x, y: e.y };
        break;
      case 'tapout':
        this.trail.length = 0;
        break;
      case 'full':
        FL.sound.rain(this.wet ? 0.6 : 0);
        break;
    }
  };
  // ---- the ball ends up in the crowd, and they fight for it
  P.throwIn = function (e, goal) {
    const b = this.lb;
    if (!b || (!b.cv && b.z < 0.4)) return;
    const s = e.t ? -1 : 1,
      y0 = b.cv ? F.MID + (goal ? 0 : Math.sign(b.cv) * 6) : b.y;
    this.stand = {
      t: 0,
      s,
      x0: e.t ? -1 : F.LEN + 1,
      y0,
      z0: Math.max(2.5, b.z),
      h: Array.from({ length: 5 }, (_, i) => [e.t ? -9.5 - rnd(0, 3) : F.LEN + 9.5 + rnd(0, 3), y0 + (i ? rnd(-4, 4) : 0)])
    };
  };
  P.drawStand = function (dt) {
    const q = this.stand;
    if (!q) return this.sb.setVisible(false);
    q.t += dt;
    const C = this.C,
      T = 0.75,
      H = 0.5;
    let a, b, z;
    if (q.t > T + H * 4 + 0.5 || this.m.phase === 'conv') {
      this.stand = null;
      return this.sb.setVisible(false);
    }
    const at = (n) => C.px(...q.h[Math.min(4, n)]);
    if (q.t < T) {
      const u = q.t / T,
        [x0, y0] = C.px(q.x0, q.y0),
        [x1, y1] = at(0);
      a = x0 + (x1 - x0) * u;
      b = y0 + (y1 - y0) * u;
      z = q.z0 * C.z * (1 - u) + Math.sin(u * Math.PI) * 26 + 10 * u;
    } else {
      const v = (q.t - T) / H,
        i = Math.min(4, Math.floor(v)),
        u = Math.min(1, v - i),
        [x0, y0] = at(i),
        [x1, y1] = at(i + 1);
      a = x0 + (x1 - x0) * u;
      b = y0 + (y1 - y0) * u;
      z = 10 + (i > 3 ? 0 : Math.sin(u * Math.PI) * 13);
      const cols = this.homeKits(),
        n = i > 3 ? 1 : 5;
      for (let j = 0; j < n; j++) {
        const X = R((i > 3 ? x0 : u < 0.5 ? x0 : x1) + (j - (n - 1) / 2) * 9),
          Y = R((u < 0.5 ? y0 : y1) + (j % 2) * 3 + 6),
          g = this.g,
          up = Math.floor(this.clk * 8 + j) % 2;
        g.fillStyle(0x14121c).fillRect(X - 4, Y - 9 - up, 9, 13);
        g.fillStyle(rgb(j % 2 ? cols[0].t : cols[0].j)).fillRect(X - 3, Y - 3 - up, 7, 7);
        g.fillStyle(0xf0b283)
          .fillRect(X - 2, Y - 8 - up, 5, 5)
          .fillRect(X - 5, Y - 13 - up, 2, 8)
          .fillRect(X + 4, Y - 13 - up, 2, 8);
      }
    }
    this.sb
      .setVisible(true)
      .setPosition(R(a), R(b - z))
      .setAngle(q.t < T + H * 4 ? Math.floor(q.t * 12) * 45 : 0);
  };
  // ---- pink runner with a message, blue one with the drinks
  P.call = function (i) {
    const r = this.rn[i];
    if (r.st !== 'home' || (this.near && Math.random() < 0.3)) return;
    const t = Math.random() < 0.5 ? 0 : 1,
      l = this.m
        .team(t)
        .filter((p) => p.st === 'up')
        .sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
    r.to = l[Math.floor(Math.random() * 3)];
    if (r.to) {
      r.st = 'in';
      r.t = 0;
    }
  };
  P.drawRunners = function (dt) {
    this.cool.setVisible(false);
    this.rn.forEach((r, i) => {
      r.t += dt;
      let tx = 62 + i * 6,
        ty = -1.4,
        v = 0;
      if (r.st === 'in') {
        tx = r.to.x + 1.6;
        ty = r.to.y + 0.6;
        if (r.t > 7) r.st = 'out';
      }
      if (r.st === 'talk') {
        if (r.t > 1.5) r.st = 'out';
      } else {
        const dx = tx - r.x,
          dy = ty - r.y,
          l = Math.hypot(dx, dy);
        if (l > 0.4) {
          v = Math.min(9.5, l * 4);
          r.x += (dx / l) * v * dt;
          r.y += (dy / l) * v * dt;
          r.d += v * dt;
          r.f = dx < 0;
        } else if (r.st === 'in') {
          r.st = 'talk';
          r.t = 0;
          if (i) r.to.stam = Math.min(100, r.to.stam + 4);
        } else if (r.st === 'out') r.st = 'home';
      }
      const [x, y] = this.C.px(r.x, r.y),
        Y = R(y);
      r.im
        .setFrame(v > 1 ? 'jog' + (Math.floor(r.d * 1.9) % 8) : r.st === 'talk' && !i ? 'signal' : 'idle')
        .setFlipX(!!r.f)
        .setPosition(R(x), Y)
        .setDepth(y);
      this.sh.fillStyle(0x001400, 0.35).fillRect(R(x) - 9, Y - 2, 18, 4);
      if (i)
        this.cool
          .setVisible(true)
          .setPosition(R(x) + (r.f ? -9 : 9), Y - 13)
          .setDepth(y + 0.1);
    });
  };
  P.drawBench = function () {
    const m = this.m,
      H = m.homeT || 0;
    for (const t of [0, 1]) {
      const up = (m.phase === 'try' && m.scorer && m.scorer.t === t) || this.fan[t] > 0.85;
      this.men[t].forEach((im, i) => {
        const n = up ? (Math.floor(this.clk * 4 + i * 0.7) % 2 ? 'cheer' : 'win') : 'sit';
        im.setFrame(n);
        im.y = R(this.C.px(46 + t * 38, -1.7)[1]) - (up ? R(Math.abs(Math.sin(this.clk * 8 + i)) * 4) : 0);
      });
    }
  };
  // ---- three big flags in the home colours behind each goal
  P.drawFlags = function () {
    const H = this.m.homeT || 0,
      k = this.homeKits()[0],
      hot = Math.min(1, this.fan[H] * 1.1),
      C = this.C,
      g = this.sh,
      near = this.near;
    if (this.m.neutral) return;
    const W = near ? 34 : 40,
      hh = near ? 20 : 24,
      wv = 3 + hot * 6;
    for (const e of [-1, 1])
      [27, 40, 53].forEach((y, i) => {
        const [a, b] = C.px(e < 0 ? -9.5 : F.LEN + 9.5, y),
          sw = Math.sin(this.clk * wv * 0.5 + i * 2) * (4 + hot * 12),
          X = R(a),
          Y = R(b),
          hY = 24 + hot * 20,
          tx = X + sw,
          ty = Y - hY;
        g.lineStyle(3, 0x14121c)
          .lineBetween(X, Y, tx, ty - 2)
          .lineStyle(1, 0xe8ecf2)
          .lineBetween(X, Y, tx, ty - 2);
        const d = Math.sin(this.clk * wv * 0.5 + i * 2 + 1.2) >= 0 ? 1 : -1,
          w = W * (0.45 + hot * 0.55);
        for (const o of [1, 0])
          for (let j = 0; j < w; j += 2) {
            const q = Math.sin(this.clk * wv - j * 0.22 + i) * (1 + (j / w) * 4) + (1 - hot) * j * 0.55,
              x = R(tx + d * j),
              y0 = R(ty + q);
            if (o) {
              g.fillStyle(0x14121c).fillRect(x - 1, y0 - 2, 4, hh + 4);
              continue;
            }
            const st = Math.floor((j / w) * 4) % 2;
            g.fillStyle(rgb(i === 1 ? (st ? k.t : k.j) : k.j)).fillRect(x, y0, 2, hh);
            if (i !== 1) g.fillStyle(rgb(k.t)).fillRect(x, y0 + R(hh / 3), 2, R(hh / 3));
            g.fillStyle(0x000000, 0.12).fillRect(x, y0, 2, Math.sin(this.clk * wv - j * 0.22 + i) > 0.3 ? hh : 0);
          }
      });
  };
  // ---- gulls
  P.drawGulls = function (dt) {
    const m = this.m,
      b = m.ball,
      L = this.gulls;
    if (!L.length) return;
    const g = this.g,
      sh = this.sh;
    if (!L.some((q) => q.st !== 'gone')) {
      this.away = (this.away || 0) + dt;
      if (this.away > 9) {
        this.away = 0;
        this.flock = this.spot();
        L.forEach((q) => {
          Object.assign(q, {
            st: 'land',
            gx: this.flock[0] + rnd(-6, 6),
            gy: this.flock[1] + rnd(-4, 4),
            t: Math.random(),
            z: 26 + rnd(0, 6)
          });
          q.x = q.gx - 34;
          q.y = q.gy;
          q.f = 1;
        });
      }
    }
    let scared = false;
    for (const q of L) {
      q.t += dt;
      if (q.st === 'gone') continue;
      if (q.st === 'sit') {
        if ((Math.hypot(b.x - q.x, b.y - q.y) < 8 && b.z < 4) || m.p.some((p) => Math.abs(p.x - q.x) < 4.5 && Math.abs(p.y - q.y) < 4.5)) {
          q.st = 'wait';
          q.w = Math.random() * 0.3;
          scared = true;
        } else if (Math.random() < dt * 0.4) {
          q.x += q.f * 0.5;
          if (Math.random() < 0.3) q.f *= -1;
        }
      }
      if (q.st === 'wait' && (q.w -= dt) < 0) {
        q.st = 'fly';
        q.vx = (q.x < b.x ? -1 : 1) * rnd(9, 15);
        q.vy = rnd(-4, 2);
        q.f = Math.sign(q.vx);
      }
      if (q.st === 'fly') {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += dt * rnd(8, 13);
        if (q.z > 42) q.st = 'gone';
      }
      if (q.st === 'land') {
        const u = Math.min(1, dt * 1.6);
        q.x += (q.gx - q.x) * u;
        q.y += (q.gy - q.y) * u;
        q.z += (0 - q.z) * u;
        if (q.z < 0.4) {
          q.z = 0;
          q.st = 'sit';
        }
      }
      const [x, y] = this.C.px(q.x, q.y),
        X = R(x),
        Y = R(y - q.z * this.C.z),
        f = q.f;
      if (q.st === 'sit' || q.st === 'wait') {
        const pk = Math.floor(q.t * 1.3) % 4 === 0 ? 2 : 0;
        sh.fillStyle(0x001400, 0.3)
          .fillRect(X - 4, Y, 8, 2)
          .fillStyle(0xe58a2b)
          .fillRect(X, Y - 2, 1, 2)
          .fillRect(X + 2 * f, Y - 2, 1, 2)
          .fillStyle(0xffffff)
          .fillRect(X - 3, Y - 5, 7, 3)
          .fillRect(X + (f > 0 ? 3 : -4), Y - 7 + pk, 3, 3)
          .fillStyle(0xaeb6c4)
          .fillRect(X - (f > 0 ? 4 : 1), Y - 5, 6, 2)
          .fillStyle(0xe8652b)
          .fillRect(X + (f > 0 ? 6 : -5), Y - 6 + pk, 1, 1);
      } else {
        const w = Math.floor(q.t * 9) % 2;
        sh.fillStyle(0x001400, 0.18).fillRect(X - 3, R(y), 7, 2);
        g.fillStyle(0xffffff)
          .fillRect(X - 3, Y - 1, 7, 2)
          .fillStyle(0xdde3ec);
        if (w)
          g.fillRect(X - 7, Y - 5, 3, 2)
            .fillRect(X - 5, Y - 3, 4, 2)
            .fillRect(X + 2, Y - 3, 4, 2)
            .fillRect(X + 5, Y - 5, 3, 2);
        else g.fillRect(X - 7, Y + 1, 5, 2).fillRect(X + 3, Y + 1, 5, 2);
        g.fillStyle(0x3a3a48)
          .fillRect(X - 8, Y - (w ? 5 : -1), 1, 2)
          .fillRect(X + 8, Y - (w ? 5 : -1), 1, 2);
      }
    }
    if (scared && !(this.sq > this.clk)) {
      this.sq = this.clk + 2;
      FL.sound.play('squawk');
    }
  };
  // ---- shadows made from the players' own outlines: one long one late in the day, four short ones under the lights
  P.shadows = function () {
    const l = this.V().light,
      S =
        this.wet && l !== 'night'
          ? []
          : l === 'night'
            ? [
                [-76, 0.72, 0.13],
                [76, 0.72, 0.13],
                [-112, 0.6, 0.1],
                [112, 0.6, 0.1]
              ]
            : l === 'dusk'
              ? [[70, 1.15, 0.27]]
              : [[52, 0.55, 0.24]];
    [...this.pl, ...this.um].forEach((p, i) =>
      this.sil[i].forEach((s, j) => {
        const q = S[j];
        if (!q || !p.visible || this.m.phase === 'conv') return s.setVisible(false);
        s.setTexture(p.texture.key, p.frame.name)
          .setVisible(true)
          .setOrigin(0.5, FL.SHEET.ORG)
          .setPosition(p.x, this.gy?.[i] ?? p.y)
          .setFlipX(p.flipX)
          .setAngle(q[0])
          .setScale(0.9, q[1])
          .setAlpha(q[2]);
      })
    );
  };
  // ---- rain
  P.rainOn = function (g, L, T, W, H) {
    g.fillStyle(0x0b1430, 0.2).fillRect(L - 4, T - 4, W + 8, H + 8);
    const k = H / 195;
    for (let i = 0, n = R(90 * Math.min(1.8, k * 1.1)); i < n; i++) {
      const s = 330 + (i % 5) * 60,
        y = ((((i * 0.754877) % 1) * (H + 20) + this.clk * s * k) % (H + 20)) - 10,
        x = (((((i * 0.618034) % 1) * W - this.clk * 70 * k - y * 0.2) % W) + W) % W;
      g.fillStyle(0xd6e6f8, i % 3 ? 0.5 : 0.8);
      const X = R(L + x),
        Y = R(T + y);
      {
        const l = R(4 * Math.min(1.6, k));
        g.fillRect(X, Y, 1, l).fillRect(X - 1, Y + l, 1, l);
      }
    }
    for (let i = 0; i < 12; i++) {
      const q = Math.floor(this.clk * 11 + i * 0.37),
        a = (Math.sin(q * 12.9 + i * 78.2) * 43758.5) % 1,
        b = (Math.sin(q * 39.3 + i * 11.1) * 23421.6) % 1,
        X = R(L + Math.abs(a) * W),
        Y = R(T + (0.22 + Math.abs(b) * 0.78) * H);
      g.fillStyle(0xe4f0fc, 0.5)
        .fillRect(X - 2, Y, 1, 1)
        .fillRect(X + 2, Y, 1, 1)
        .fillRect(X, Y - 1, 1, 1);
    }
  };
  P.drawPrints = function (dt) {
    if (!this.wet) return;
    const sh = this.sh,
      C = this.C;
    for (const p of this.m.p) {
      const sp = Math.hypot(p.vx, p.vy);
      if (p.st !== 'up' || sp < 3) continue;
      const n = Math.floor(p.dist / 1.1);
      if (p.pn !== n) {
        p.pn = n;
        const q = [p.x, p.y + (n % 2 ? 0.28 : -0.12), this.clk];
        this.prints.length < 220 ? this.prints.push(q) : ((this.prints[this.pi] = q), (this.pi = (this.pi + 1) % 220));
        if (Math.random() < 0.3 || this.puds.some(([x, y, w]) => Math.abs(p.x - x) < w / 15 && Math.abs(p.y - y) < 1)) {
          const [x, y] = C.px(p.x, p.y);
          for (let i = 0; i < 3; i++)
            this.addFx('dust', x + rnd(-6, 6), y, { vx: rnd(-22, 22), vy: rnd(-34, -12), r: 1 + Math.random(), d: 0.22, c: 0xcfe4f6 });
        }
      }
    }
    for (const [x, y, t] of this.prints) {
      const a = 1 - (this.clk - t) / 5;
      if (a <= 0) continue;
      const [u, v] = C.px(x, y);
      sh.fillStyle(0x123a1c, a * 0.5).fillRect(R(u) - 2, R(v), 4, 2);
    }
  };
  // ---- faces of a goal, tired legs, sore legs and a bit of push and shove
  const frame = P.frame;
  P.frame = function (p) {
    const m = this.m,
      sp = Math.hypot(p.vx, p.vy),
      v = this.vs[p.id],
      c = this.clk;
    if (p.st === 'up') {
      if (m.phase === 'try' && m.scorer) {
        const s = m.scorer,
          k = m.celeb,
          u = 2.8 - m.timer;
        if (p === s) {
          frame.call(this, p);
          if (k === 'plane') return sp > 1.5 ? 'plane' + (Math.floor(p.dist * 0.8) % 2) : 'flex';
          if (k === 'slide') return u < 0.75 ? 'run' + (Math.floor(p.dist * 1.7) % 8) : 'knees';
          if (k === 'flex') return 'flex';
          if (k === 'pump') return Math.floor(c * 7) % 2 ? 'pump' : 'pump1';
        } else if (p.t === s.t && sp < 1.6 && Math.hypot(p.x - s.x, p.y - s.y) < 3) {
          frame.call(this, p);
          p.face = Math.sign(s.x - p.x) || 1;
          return p.i % 3 ? 'hug' : Math.floor(c * 6 + p.i) % 2 ? 'cheer' : 'win';
        }
      }
      if (m.mel && m.phase === 'stop' && m.mel.includes(p)) {
        const o = m.mel[p === m.mel[0] ? 1 : 0];
        if (Math.hypot(o.x - p.x, o.y - p.y) < 2.4) {
          frame.call(this, p);
          p.face = Math.sign(o.x - p.x) || 1;
          return (Math.floor(c * 3.2) + p.t) % 2 ? 'shove0' : 'shove1';
        }
      }
      const f = frame.call(this, p);
      if (v && v.limp > 0 && /^(jog|run)\d/.test(f) && m.ball.c !== p) return Math.floor(p.dist * 1.1) % 2 ? 'limp0' : 'limp1';
      if (
        /^(idle1?|def1?)$/.test(f) &&
        p.stam < 52 &&
        m.phase !== 'ruck' &&
        m.ball.c !== p &&
        p !== m.p[m.ctl] &&
        Math.hypot(p.x - m.ball.x, p.y - m.ball.y) > 9
      )
        return 'tired';
      return f;
    }
    return frame.call(this, p);
  };
  // ---- one picture
  const draw = P.draw;
  P.draw = function (dt) {
    const m = this.m,
      b = m.ball;
    if (m.phase === 'live' || m.phase === 'conv')
      this.lb = { x: b.x, y: b.y, z: b.z, cv: m.phase === 'conv' && m.cv ? m.cv.res || 0.01 : 0 };
    if (dt) for (const v of Object.values(this.vs)) if (v.limp > 0) v.limp -= dt;
    draw.call(this, dt);
    this.gy = [...m.p.map((p) => R(this.C.px(p.x, p.y)[1])), ...this.um.map((u) => u.y)];
    const conv = m.phase === 'conv';
    this.kp.forEach((p) => p.setVisible(conv));
    if (!conv) this.press();
    if (dt) this.wash();
    if (['try', 'stop', 'half'].includes(m.phase) && this.stand) this.ballI.setVisible(false);
    if (this.sway) {
      const s = this.sway;
      s.t += dt;
      const a = Math.sin(s.t * 26) * Math.exp(-s.t * 2.6) * 5;
      if (s.conv) this.kp[s.conv < 0 ? 2 : 3].setAngle(a * 0.8);
      else {
        const p = this.posts
          .filter((q) => q.tall && (q.e ? F.LEN : 0) === s.x)
          .sort((q, r) => Math.abs(F.MID + q.q * F.POST - s.y) - Math.abs(F.MID + r.q * F.POST - s.y))[0];
        if (p) p.setAngle(a);
      }
      if (s.t > 2) {
        [...this.posts, ...this.kp].forEach((p) => p.setAngle(0));
        this.sway = null;
      }
    }
    const cam = this.s.cameras.main,
      L = cam.scrollX,
      T = cam.scrollY;
    if (conv) {
      this.shadows();
      if (this.wet) this.rainOn(this.kg, 0, 0, this.W, this.H);
      return;
    }
    this.shadows();
    this.drawBench();
    this.drawRunners(dt);
    this.drawFlags();
    this.drawGulls(dt);
    this.drawPrints(dt);
    this.drawStand(dt);
    // a tail behind long kicks
    const tr = this.trail;
    if (dt) {
      if (b.mode === 'air' && !b.bounced && (b.kind === 'shot' || (b.kind === 'kick' && b.len > 30)) && m.phase === 'live') {
        tr.push([this.ballI.x, this.ballI.y]);
        if (tr.length > 14) tr.shift();
      } else if (tr.length) tr.shift();
    }
    tr.forEach(([x, y], i) => {
      const u = i / tr.length,
        r = Math.max(1, R(u * 4));
      if (i < tr.length - 2)
        this.g.fillStyle(m.fire[b.kt] > 0 ? 0xff9e1b : 0xffffff, 0.1 + u * 0.45).fillRect(R(x - r / 2), R(y - r / 2), r, r);
    });
    if (this.wet) this.rainOn(this.g, L, T, this.W, this.H);
  };
  // ---- the speccy again, slowly
  P.keep = function (dt) {
    this.bt += dt;
    const o = (s) => [s.texture.key, s.frame.name, s.x, s.y, s.flipX, s.depth];
    this.buf.push({
      t: this.bt,
      a: [...this.pl, ...this.um].map(o),
      g: this.gy,
      b: [this.ballI.visible, this.ballI.x, this.ballI.y, this.ballI.angle, this.ballI.depth]
    });
    while (this.buf.length && this.buf[0].t < this.bt - 3) this.buf.shift();
  };
  P.repStart = function () {
    const q = this.repAsk;
    this.repAsk = null;
    const fr = this.buf.filter((f) => f.t > q.at - 0.95 && f.t < q.at + 0.85);
    if (fr.length < 12) return;
    this.repAt = this.clk;
    this.rep = { fr, p: q.p, t: 0, at: q.at, z: this.zz };
    document.body.classList.add('rep');
    for (const s of ['#ban', '#sub', '#msg']) $(s).classList.remove('on');
    FL.input.clear();
  };
  P.repEnd = function () {
    if (!this.rep) return;
    this.rep = null;
    this.buf = [];
    document.body.classList.remove('rep');
    FL.input.clear();
  };
  P.repStep = function (dt) {
    const r = this.rep,
      fr = r.fr;
    r.t += dt;
    const now = fr[0].t + r.t * 0.52,
      end = fr[fr.length - 1].t,
      i = Math.min(
        fr.length - 1,
        Math.max(
          0,
          fr.findIndex((f) => f.t >= now)
        )
      ),
      f = fr[now >= end ? fr.length - 1 : i],
      g = this.g,
      sh = this.sh,
      inp = FL.input.read();
    if (now > end + 0.18 || (r.t > 0.3 && (inp.tap || inp.special || inp.kick || inp.up || inp.down || inp.fg || inp.sw || inp.hit)))
      return this.repEnd();
    g.clear();
    sh.clear();
    this.clk += dt * 0.5;
    this.fans(dt);
    const lev = this.mood(dt);
    this.bg.forEach((q, k) => q.setVisible(k === lev));
    const men = [...this.pl, ...this.um];
    f.a.forEach(([k, n, x, y, fl, d], j) => {
      const s = men[j];
      s.setTexture('c' + j === k || j > 17 ? s.texture.key : s.texture.key, n)
        .setPosition(x, y)
        .setFlipX(fl)
        .setDepth(d);
      sh.fillStyle(0x001400, 0.35)
        .fillRect(x - 10, f.g[j] - 2, 20, 4)
        .fillRect(x - 7, f.g[j] - 3, 14, 6);
    });
    this.gy = f.g;
    this.shadows();
    this.drawBench();
    this.drawFlags();
    this.ballI.setVisible(f.b[0]).setPosition(f.b[1], f.b[2]).setAngle(f.b[3]).setDepth(f.b[4]);
    this.sb.setVisible(false);
    const cam = this.s.cameras.main,
      C = this.C,
      z = 2.2 * (this.near ? 0.85 : 1),
      s = f.a[r.p],
      hw = this.W / 2 / z,
      hh = this.H / 2 / z;
    this.fl.forEach(() => 0);
    cam.setZoom(z).centerOn(R(Math.max(hw + 9, Math.min(C.w - hw - 9, s[2]))), R(Math.max(hh, Math.min(C.h - hh, s[3] - 26))));
    if (this.wet) this.rainOn(g, cam.scrollX, cam.scrollY, this.W, this.H);
  };
  const update = P.update;
  P.update = function (dt) {
    const m = this.m;
    if (!m) {
      if (this.rep) this.repEnd();
      return;
    }
    if (this.wet && this.paused !== this.hush) {
      this.hush = this.paused;
      FL.sound.rain(this.paused ? 0 : 1);
    }
    if (this.rep) {
      if (!this.paused) this.repStep(dt);
      FL.ui.hud(m, this);
      return;
    }
    update.call(this, dt);
    if (this.m !== m || this.paused) return;
    this.keep(dt);
    if (this.repAsk && m.phase !== 'spec') {
      if (this.opt.replay === 'Off' || this.clk - this.repAt < 70 || !m.human || m.over) this.repAsk = null;
      else {
        this.repStart();
        if (this.rep) this.repStep(0);
      }
    }
  };
})();
