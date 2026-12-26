// Draws a match with Phaser. Both cameras show the same match; only the projection and sprites change.
window.FL = window.FL || {};
const PACE = 0.86; // match speed: 1 is the original pace, lower is calmer
FL.View = class {
  constructor(parent) {
    this.W = 422;
    this.H = 195;
    this.asp = 844 / 390;
    this.m = null;
    this.fxl = [];
    this.paused = true;
    const self = this;
    this.ready = new Promise((ok) => {
      this.game = new Phaser.Game({
        type: Phaser.AUTO,
        width: this.W,
        height: this.H,
        parent,
        pixelArt: true,
        banner: false,
        backgroundColor: '#1C2440',
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false, gamepad: false },
        scale: { mode: Phaser.Scale.NONE },
        scene: {
          create() {
            self.s = this;
            self.create();
            ok();
          },
          update(t, d) {
            self.update(Math.min(d, 60) / 1000);
          }
        }
      });
    });
  }
  // asp = width / height of the stage. Each camera has its own height in art pixels: more pixels, smaller players.
  size(asp) {
    this.asp = asp;
    this.res(this.H, true);
  }
  res(h, force) {
    if (h === this.H && !force) return;
    const w = Math.round((this.asp * h) / 2) * 2;
    if (w === this.W && h === this.H) return;
    const k = Math.round((this.asp * 195) / 2) * 2;
    this.W = w;
    this.H = h;
    if (this.game.isBooted) {
      this.game.scale.resize(w, h);
      if (this.m && this.kw !== k) this.kickBg();
    }
  }
  create() {
    const s = this.s;
    s.textures.addCanvas('ball', FL.ballTex());
    this.bg = [0, 1, 2, 3].map(() => s.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(-1000));
    this.sh = s.add.graphics().setDepth(-900);
    this.posts = [0, 1].flatMap((e) =>
      [-1, 1].flatMap((q) =>
        [1, 0].map((tall) => {
          const im = s.add.image(0, 0, '__DEFAULT');
          Object.assign(im, { e, q, tall });
          return im;
        })
      )
    );
    this.um = [0, 1, 2].map(() => s.add.image(0, 0, '__DEFAULT').setVisible(false));
    this.pl = Array.from({ length: 18 }, () => s.add.image(0, 0, '__DEFAULT').setVisible(false));
    this.ballI = s.add.image(0, 0, 'ball').setVisible(false);
    this.g = s.add.graphics().setDepth(5000);
    this.makeJets();
    this.kb = s.add.image(0, 0, '__DEFAULT').setOrigin(0).setScrollFactor(0).setDepth(6000).setVisible(false);
    this.kk = s.add.image(0, 0, '__DEFAULT').setScrollFactor(0).setDepth(6001).setVisible(false);
    this.kbB = s.add.image(0, 0, 'ball').setScrollFactor(0).setDepth(6003).setVisible(false);
    this.kg = s.add.graphics().setScrollFactor(0).setDepth(6002);
  }
  tex(k, c, fr) {
    const T = this.s.textures;
    if (T.exists(k)) T.remove(k);
    const t = T.addCanvas(k, c);
    if (fr) for (const [n, r] of Object.entries(fr)) t.add(n, 0, ...r);
  }
  start(m, kits, opt) {
    this.m = m;
    this.opt = opt;
    this.kits = kits.map(FL.kitRGB);
    this.acc = 0;
    this.fxl = [];
    this.paused = false;
    this.cx = null;
    this.hot = 0;
    this.vs = [];
    this.fan = [0, 0];
    this.want = [0, 0];
    this.todo = [];
    this.hold = 0;
    this.rise = null;
    this.lev = 0;
    this.clk = 0;
    this.fl = [];
    this.snap = 6;
    this.free = 0;
    [...this.bg, ...this.posts, ...this.pl, this.kb, this.kk].forEach((o) => o.setTexture('__DEFAULT'));
    m.p.forEach((p) => {
      this.tex('c' + p.id, ...FL.playerSheet(this.kits[p.t], p.d.look));
    });
    this.umpires();
    this.kickBg();
    this.camera(opt.camera);
  }
  // two goal umpires in white and a field umpire in lime
  umpires() {
    const L = { skin: 0, hair: 0, style: 'short', bulk: 0, cm: 180 },
      k = (j, s, c) => ({ j, t: j, u: j, s, k: c, p: 'x' });
    this.um.forEach((u) => u.setTexture('__DEFAULT'));
    this.tex('u0', ...FL.playerSheet(k([245, 245, 245], [30, 28, 40], [30, 28, 40]), L));
    this.tex('u1', ...FL.playerSheet(k([190, 235, 70], [30, 28, 40], [190, 235, 70]), { ...L, skin: 4, hair: 1 }));
    this.um.forEach((u, i) =>
      u
        .setTexture(i === 2 ? 'u1' : 'u0')
        .setOrigin(0.5, FL.SHEET.ORG)
        .setVisible(true)
    );
    this.up = { x: 65, y: 30, d: 0 };
    this.flag = 0;
  }
  kickBg() {
    this.kw = Math.round((this.asp * 195) / 2) * 2;
    this.kb.setTexture('__DEFAULT');
    this.tex('kick', FL.kickView(this.kw, this.homeKits(), this.V()));
    this.kb.setTexture('kick');
  }
  camera(n) {
    this.cam = n;
    const C = (this.C = FL.CAM[n]);
    this.near = n === 'Close';
    this.bg.forEach((b) => b.setTexture('__DEFAULT'));
    this.posts.forEach((b) => b.setTexture('__DEFAULT'));
    this.bg.forEach((_, i) => {
      this.tex('bg' + i, FL.ground(n, this.homeKits(), [0.07, 0.32, 0.62, 0.92][i], this.V()));
      this.bg[i].setTexture('bg' + i);
    });
    {
      const pad = this.homeKits()[0];
      for (const t of [0, 1]) this.tex('post' + t, FL.postTex(t, pad.j));
    }
    this.posts.forEach((p) => {
      const F = FL.FIELD,
        [x, y] = C.px(p.e ? F.LEN : 0, F.MID + p.q * (p.tall ? F.POST : F.OUTER));
      p.setTexture('post' + (p.tall ? 1 : 0))
        .setPosition(Math.round(x), Math.round(y) + 2)
        .setOrigin(0.5, 1)
        .setDepth(y);
    });
    this.pl.forEach((s, i) => {
      s.setTexture('c' + i)
        .setOrigin(0.5, FL.SHEET.ORG)
        .setVisible(true);
    });
    this.cx = null;
  }
  V() {
    return FL.venue(this.m.venue);
  }
  frame(p) {
    const m = this.m,
      B = m.ball,
      own = B.c === p,
      b = own && !(p.bnc > 0) ? '_b' : '',
      sp = Math.hypot(p.vx, p.vy),
      v = this.vs[p.id] || (this.vs[p.id] = { st: '', t: 0, up: 9 }),
      beat = Math.floor(this.clk * 2 + p.id * 0.37) % 2;
    if (v.st !== p.st) {
      v.up = p.st === 'up' && ['down', 'fly', 'hold', 'miss'].includes(v.st) ? 0 : 9;
      v.st = p.st;
      v.t = 0;
    }
    switch (p.st) {
      case 'down':
        return (v.t < 0.16 ? 'fall' : 'down') + b;
      case 'fly':
        return p.tm > 0.95 ? 'fly' : p.tm < 0.15 ? 'rise' : 'down' + b;
      case 'spec':
        return v.t < 0.16 ? 'reach' : 'cheer_b';
      case 'under':
        return 'def';
      case 'held':
        return Math.floor(this.clk * 9) % 2 ? 'catch_b' : 'step_b';
      case 'hold':
        return p.tm > 0.18 ? 'wrap' : 'rise';
      case 'miss':
        return p.kn ? (p.tm < 0.2 ? 'rise' : 'down') : p.tm < 0.22 ? 'rise' : v.t < 0.3 ? 'hit' : 'lie';
    }
    if (v.up < 0.12 && !b) return 'rise';
    if (p.jump > 0.05) return 'reach';
    if (m.phase === 'try' && m.scorer) {
      if (p.t !== m.scorer.t && sp < 1.2) return 'sad';
      if (p.t === m.scorer.t && sp < 1.5) return (this.clk * 3 + p.id * 0.4) % 1 < 0.5 ? 'cheer' : 'win';
    }
    if (p.animT > 0) {
      if (p.anim === 'kick') return p.animT > 0.2 ? 'kick' : 'kick2';
      if (p.anim === 'pass') return p.animT > 0.14 ? 'pass' : 'pass2';
      return p.anim + (p.anim === 'catch' ? b : '');
    }
    if (p.fend > 0) return b ? 'fend_b' : 'fend';
    if (p.step > 0) return b ? 'step_b' : 'step';
    if (
      m.phase === 'live' &&
      B.mode === 'air' &&
      !B.bounced &&
      B.vz < 0 &&
      B.z > 0.8 &&
      B.z < 6 &&
      Math.hypot(p.x - B.lx, p.y - B.ly) < 2.4
    )
      return 'reach';
    if (m.mk && m.mk.p === p && sp < 1) return m.fgAim ? 'kick0' : 'idle_b';
    if (m.mk && p.t !== m.mk.p.t && sp < 1.4 && Math.hypot(p.x - B.x, p.y - B.y) < 7.5) return beat ? 'win' : 'cheer';
    if (sp > 1) {
      let n = Math.floor(p.dist * (sp > 6 ? 1.7 : 2.3)) % 8;
      if (p.back) n = 7 - n;
      return (sp > 6 && !p.back ? 'run' : 'jog') + n + b;
    }
    return p.t !== m.poss && m.phase === 'live' ? (beat ? 'def' : 'def1') : (beat ? 'idle' : 'idle1') + b;
  }
  addFx(k, x, y, o = {}) {
    if (this.fxl.length < 90) this.fxl.push({ k, x, y, t: 0, d: 0.4, vx: 0, vy: 0, ...o });
  }
  events() {
    const m = this.m,
      C = this.C,
      sk = { Off: 0, Low: 0.5, Full: 1 }[this.opt.shake],
      shake = (d, i) => sk && this.s.cameras.main.shake(d, i * sk);
    for (const e of m.events) {
      if (e.p) {
        var [x, y] = C.px(e.p.x, e.p.y);
      }
      const dust = (n) => {
        for (let i = 0; i < n; i++)
          this.addFx('dust', x + (Math.random() - 0.5) * 18, y, {
            vx: (Math.random() - 0.5) * 40,
            vy: -Math.random() * 14,
            r: 1.5 + Math.random() * 2.5,
            d: 0.3 + Math.random() * 0.35
          });
      };
      if (e.e === 'sub') {
        this.tex('c' + e.p.id, ...FL.playerSheet(this.kits[e.p.t], e.p.d.look));
        this.pl[e.p.id].setTexture('c' + e.p.id);
      }
      if (e.e === 'tackle') {
        dust(5);
        shake(90, 0.004);
      }
      if (e.e === 'bighit') {
        dust(10);
        if (this.opt.flash === 'On') this.addFx('star', x, y - 20, { d: 0.4, r: 17 });
        shake(260, 0.014);
        this.hot = 1;
      }
      if (e.e === 'beat') {
        dust(4);
        if (this.opt.flash === 'On') this.addFx('star', x + e.p.face * 14, y - 22, { d: 0.28, r: 11 });
      }
      if (e.e === 'step' || e.e === 'fend') dust(2);
      if (e.e === 'break') this.hot = 1.4;
      if (e.e === 'drop') dust(3);
      if (e.e === 'mark') {
        dust(3);
        if (e.contested && this.opt.flash === 'On') this.addFx('star', x, y - 40, { d: 0.35, r: 13 });
      }
      if (e.e === 'speccy') {
        dust(8);
        if (this.opt.flash === 'On') this.addFx('star', x, y - 62, { d: 0.6, r: 26 });
        shake(240, 0.008);
        this.hot = 2;
      }
      if (e.e === 'spoil' && this.opt.flash === 'On') this.addFx('star', x, y - 38, { d: 0.3, r: 11 });
      if (e.e === 'htb') shake(140, 0.006);
      if (e.e === 'fumble' || e.e === 'bounce') dust(2);
      if (e.e === 'behind') {
        this.flag = 1.6;
        this.flagN = 1;
        this.flagE = e.t ? 0 : 1;
      }
      if (e.e === 'try') {
        this.flag = 2.6;
        this.flagN = 2;
        this.flagE = e.t ? 0 : 1;
        const [gx, gy] = C.px(e.t ? 0 : FL.FIELD.LEN, FL.FIELD.MID);
        if (m.neutral || e.t === (m.homeT || 0)) this.fireJets(e.t ? 0 : 1, [this.kits[e.t].t, this.kits[e.t].j]);
        this.hot = 5;
        shake(300, 0.008);
        const cols = [this.kits[e.t].j, this.kits[e.t].t, [255, 255, 255], [229, 169, 16]];
        for (let i = 0; i < 60; i++)
          this.addFx('conf', gx + (Math.random() - 0.5) * 260, gy - 90 - Math.random() * 110, {
            vx: (Math.random() - 0.5) * 20,
            vy: 45 + Math.random() * 40,
            d: 2 + Math.random(),
            c: cols[i % 4]
          });
      }
      this.react(e);
      FL.ui.event(e, m);
      const snd = {
        msg: 0,
        centre: 0,
        ruck: 0,
        tapout: 'catch',
        mark: e.contested ? 'good' : 'catch',
        speccy: 'fire',
        spoil: 'fend',
        fumble: 'drop',
        away: 0,
        playon: 0,
        htb: 'bighit',
        post: 'post',
        shot: 0,
        behind: 'bad',
        tackle: 'tackle',
        half: 0,
        fire: 'fire',
        convres: e.ok ? 'good' : 'bad',
        fg: 'good',
        intercept: 'fire',
        regather: 'beat',
        foul: 'whistle',
        back: 0,
        under: 0,
        catchtry: e.ok ? 'beat' : 'whiff',
        catchend: 0
      }[e.e];
      FL.sound.play(snd === undefined ? e.e : snd);
    }
    m.events.length = 0;
  }
  update(dt) {
    const m = this.m;
    if (!m) return;
    if (!this.paused) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= 1 / 60 && n++ < 5) {
        m.step(PACE / 60, FL.input.read());
        this.acc -= 1 / 60;
      }
      if (n >= 5) this.acc = 0;
    }
    this.events();
    this.draw(this.paused ? 0 : dt);
    FL.ui.hud(m, this);
  }
  draw(dt) {
    const m = this.m,
      C = this.C,
      F = FL.FIELD,
      b = m.ball,
      cam = this.s.cameras.main,
      g = this.g,
      sh = this.sh;
    g.clear();
    sh.clear();
    this.hot = Math.max(0, this.hot - dt);
    this.clk = (this.clk || 0) + dt;
    this.res(m.phase === 'conv' ? 195 : C.view);
    this.fans(dt);
    const lev = this.mood(dt);
    this.bg.forEach((q, i) => q.setVisible(i === lev));
    m.p.forEach((p, i) => {
      let [x, y] = C.px(p.x, p.y);
      x = Math.round(x);
      y = Math.round(y);
      const s = this.pl[i],
        f = this.frame(p),
        v = this.vs[i];
      v.t += dt;
      v.up += dt;
      let lift =
        p.st === 'fly'
          ? Math.max(0, p.tm - 0.92) * 25
          : p.st === 'spec'
            ? Math.min(1, v.t / 0.16) * Math.min(1, p.tm / 0.22) * 27
            : p.jump > 0.05
              ? p.jump * 17
              : (f === 'cheer' || f === 'win') && m.phase === 'try'
                ? Math.round(Math.abs(Math.sin(this.clk * 9 + i)) * 7)
                : f === 'reach'
                  ? 5
                  : 0;
      if (p.skid > 0 && dt && Math.random() < 0.5)
        this.addFx('dust', x - Math.sign(p.vx) * 4 + (Math.random() - 0.5) * 8, y, {
          vx: Math.sign(p.vx) * 14,
          vy: -6,
          r: 1 + Math.random() * 2,
          d: 0.25
        });
      s.setFrame(f)
        .setPosition(x, y - Math.round(lift))
        .setFlipX((p.st === 'miss' && p.kn ? -p.face : p.face) < 0)
        .setDepth(y + (p.st === 'spec' ? 3 : 0));
      sh.fillStyle(0x001400, 0.35)
        .fillRect(x - 10, y - 2, 20, 4)
        .fillRect(x - 7, y - 3, 14, 6);
      if (m.fire[p.t] > 0 && b.c === p && m.phase === 'live' && Math.random() < 0.5)
        this.addFx('dust', x - p.face * 6, y - 8 - Math.random() * 16, {
          vx: -p.face * 30,
          vy: -10,
          r: 2 + Math.random() * 2,
          d: 0.3,
          c: Math.random() < 0.5 ? 0xff8a1f : 0xffd83a
        });
    });
    this.drawUmps(dt);
    const [bx, by] = C.px(b.x, b.y),
      carry = b.c && b.c.bnc > 0,
      loose = !b.c || carry;
    this.ballI.setVisible(loose && m.phase !== 'half');
    if (loose) {
      const z = carry ? Math.abs(Math.cos(((0.34 - b.c.bnc) / 0.34) * Math.PI)) * 2.4 : b.z * C.z,
        X = carry ? bx + b.c.face * 12 : bx;
      this.ballI
        .setPosition(Math.round(X), Math.round(by - 4 - z * (carry ? 6 : 1)))
        .setDepth(by + z + 1)
        .setAngle(b.mode === 'air' || carry ? Math.floor(this.clk * 14) * 45 : 0)
        .setScale(1);
      sh.fillStyle(0x001400, 0.4).fillRect(X - 4, by - 1, 8, 3);
    }
    if (b.mode === 'air' && !b.bounced && !m.cat && m.phase === 'live' && b.kind === 'kick') {
      const [x, y] = C.px(b.lx, b.ly),
        r = 6 + (Math.floor(this.clk * 8) % 2) * 3;
      sh.fillStyle(0xffffff, 0.9);
      for (const [i, j, w, h] of [
        [-r, -4, 5, 2],
        [-r, -4, 2, 3],
        [r - 5, -4, 5, 2],
        [r - 2, -4, 2, 3],
        [-r, 3, 5, 2],
        [-r, 2, 2, 3],
        [r - 5, 3, 5, 2],
        [r - 2, 2, 2, 3]
      ])
        sh.fillRect(x + i, y + j, w, h);
    }
    this.drawJets(dt);
    // camera
    const me = m.p[m.ctl],
      lead = m.phase === 'live' ? (m.poss ? -1 : 1) * this.W * 0.13 : 0,
      zt = m.phase === 'spec' ? 1.7 : m.phase === 'try' ? 1.3 : 1;
    let tx = bx + lead,
      ty = by - 26;
    if (b.mode === 'air' && !b.bounced && b.lx !== undefined && b.kind !== 'tap') {
      const [lx, ly] = C.px(Math.max(0, Math.min(F.LEN, b.lx)), b.ly);
      tx = bx + (lx - bx) * 0.62;
      ty = by + (ly - by) * 0.62 - 26 - b.z * C.z * 0.25;
    }
    if (m.phase === 'try') {
      const [gx, gy] = C.px(b.x > 65 ? F.LEN : 0, F.MID);
      tx = gx + (b.x > 65 ? -1 : 1) * this.W * 0.16;
      ty = gy - 34;
      if (m.scorer) {
        const [sx, sy] = C.px(m.scorer.x, m.scorer.y),
          k = Math.min(1, Math.max(0, 2.3 - m.timer) / 0.8) * 0.92;
        tx += (sx - tx) * k;
        ty += (sy + this.H * 0.06 - ty) * k;
      }
    }
    if (m.phase === 'spec') ty = by - 26;
    if (m.fgAim) {
      const [gx, gy] = C.px(F.LEN, F.MID);
      tx = Math.max((bx + gx) / 2 + 10, gx - this.W * 0.42);
      ty = (by + gy) / 2 - 34;
    }
    if (m.aim) {
      const p = me,
        [ax, ay] = C.px(p.x + m.aim.dx, p.y + m.aim.dy);
      tx = bx + (ax - bx) * 0.62;
      ty = (by + ay) / 2 - 26;
    }
    if (this.cx === null) {
      this.cx = tx;
      this.cy = ty;
      this.zz = 1;
    }
    const k = 1 - Math.exp(-dt * (b.mode === 'air' || m.fgAim ? 5 : 3.6));
    this.cx += (tx - this.cx) * k;
    this.cy += (ty - this.cy) * k;
    this.zz += (zt - this.zz) * (1 - Math.exp(-dt * 6));
    if (Math.abs(this.zz - 1) < 0.01) this.zz = 1;
    const hw = this.W / 2 / this.zz,
      hh = this.H / 2 / this.zz;
    cam.setZoom(this.zz);
    const gap = this.zz > 1 ? 9 : 0;
    cam.centerOn(Math.round(Math.max(hw + gap, Math.min(C.w - hw - gap, this.cx))), Math.round(Math.max(hh, Math.min(C.h - hh, this.cy))));
    const L = cam.scrollX,
      T = cam.scrollY;
    for (const q of this.fl) this.flash(sh, L + q.u * this.W, T < 40 ? 3 + q.v * (this.near ? 40 : 30) : T + 6 + q.v * 20, q.t);
    // markers
    if (m.human && ['live', 'ruck', 'stop'].includes(m.phase)) {
      const p = me;
      if (p) {
        const [x, y] = C.px(p.x, p.y),
          h = 51 + ((p.d.look.cm || 186) - 186) * 0.2 + (p.jump || 0) * 17,
          q = Math.floor(this.clk * 5) % 2,
          e = this.near ? 0 : 3;
        this.tri(x, y - h - q - e, 6 + e, 1, 0x14121c);
        this.tri(x, y - h - q - e, 4 + e, 1, 0xffd83a);
        sh.lineStyle(1, 0xffd83a, 1).strokeEllipse(x, y, 26, 9);
        if (m.phase === 'live' && b.c === p && !m.fgAim && this.opt.passHelp === 'On') {
          const w = this.near ? 1 : 4,
            R = L + this.W,
            B = T + this.H;
          for (const [s, lg] of [
            [-1, 0],
            [1, 0],
            [-1, 1],
            [1, 1]
          ]) {
            const t = lg ? m.longMate(p, s) : m.mates(p, s);
            if (!t || (lg && t === m.mates(p, s))) continue;
            const [a, c0] = C.px(t.x, t.y),
              c = c0 - h + 4;
            this.tri(a, c - w, 6 + w, s, 0x14121c);
            this.tri(a, c - w + (s < 0 ? 0 : 1), 4 + w, s, lg ? 0xffd83a : 0xffffff);
          }
          const t = m.aim ? null : m.target(p);
          if (t) {
            let [a, c] = C.px(t.x, t.y);
            const X = Math.max(L + 16, Math.min(R - 16, a)),
              Y = Math.max(T + 74, Math.min(B - 24, c));
            if (X !== a || Y !== c) {
              g.fillStyle(0x14121c)
                .fillRect(X - 11, Y - 11, 22, 22)
                .fillStyle(0x2f7de1)
                .fillRect(X - 9, Y - 9, 18, 18)
                .fillStyle(0xffffff)
                .fillRect(X - 5, Y - 5, 3, 10)
                .fillRect(X - 2, Y - 1, 3, 3)
                .fillRect(X, Y - 4, 3, 3)
                .fillRect(X, Y + 2, 3, 3)
                .fillRect(X + 2, Y - 5, 3, 2)
                .fillRect(X + 2, Y + 4, 3, 2);
            } else {
              const z = (Math.floor(this.clk * 4) % 2) * 2;
              sh.lineStyle(5, 0x14121c, 1)
                .strokeEllipse(a, c, 32 + z, 12 + z / 2)
                .lineStyle(3, 0x2f7de1, 1)
                .strokeEllipse(a, c, 32 + z, 12 + z / 2);
              this.tri(a, c - h - 2, 8 + w, 1, 0x14121c);
              this.tri(a, c - h - 1, 6 + w, 1, 0x58a6ff);
            }
          }
        }
      }
      if (m.phase === 'live' && b.c && b.c.t === 1) {
        const [x, y] = C.px(b.c.x, b.c.y);
        this.tri(x, y - 50, 5, 1, 0x14121c);
        this.tri(x, y - 50, 3, 1, 0xd8352a);
      }
    }
    if (m.mk) {
      const [x, y] = C.px(m.mk.p.x, m.mk.p.y);
      sh.lineStyle(4, 0x14121c, 1).strokeEllipse(x, y, 40, 15).lineStyle(2, 0xffffff, 1).strokeEllipse(x, y, 40, 15);
    }
    if (m.fgAim) {
      const f = m.fgAim,
        p = f.p,
        off = Math.abs(f.a) < f.win ? (f.a / f.win) * (F.POST - 0.5) : Math.sign(f.a) * (F.POST + 0.5 + (Math.abs(f.a) - f.win) * 14),
        ok = Math.abs(f.a) < f.win,
        D = F.LEN + 2 - p.x,
        big = this.near ? 2 : 3,
        T1 = m.flight(D),
        h1 = 10 * T1;
      for (let i = 1; i < 15; i++) {
        const u = i / 15,
          t = u * T1 * 0.86,
          z = h1 * t - 10 * t * t,
          [x, y] = C.px(p.x + D * u, p.y + (F.MID + off - p.y) * u),
          X = Math.round(x),
          Y = Math.round(y - 5 - z * C.z);
        g.fillStyle(0x14121c)
          .fillRect(X - 1 - big, Y - 1 - big, 2 + big * 2, 2 + big * 2)
          .fillStyle(ok ? 0xffd83a : 0xffffff)
          .fillRect(X - big, Y - big, big * 2, big * 2);
      }
      const [x, y] = C.px(F.LEN, F.MID + off);
      this.tri(x, y - 34, 12, 1, 0x14121c);
      this.tri(x, y - 33, 9, 1, ok ? 0xffd83a : 0xffffff);
      sh.fillStyle(ok ? 0xffd83a : 0xffffff, 0.8);
      const [ax, ay] = C.px(F.LEN, F.MID - F.POST),
        [cx, cy] = C.px(F.LEN, F.MID + F.POST);
      for (let i = 0; i <= 8; i++) sh.fillRect(ax + ((cx - ax) * i) / 8 - 2, ay + ((cy - ay) * i) / 8 - 1, 5, 3);
    }
    // a ring closes on the spot where the ball comes down. Inside the green band it is time to press
    if (m.cat && m.phase === 'live' && b.mode === 'air' && !b.bounced)
      this.ringOn(
        b.lx,
        b.ly,
        m.cat.win * (m.cat.def ? 1.45 : 1),
        m.cat.left,
        m.cat.done,
        m.cat.ok,
        m.cat.def ? m.cat.win : Math.max(0.07, m.cat.win * 0.25)
      );
    if (m.rk && m.rk.me) this.ringOn(m.rk.x, m.rk.y, m.rk.win, m.rk.left, m.rk.done, m.rk.ok);
    if (m.aim) {
      const p = me,
        a = m.aim,
        { T: T2, h } = m.arc(p, a),
        n = 15,
        big = this.near ? 2 : 3;
      for (let i = 1; i < n; i++) {
        const u = i / n,
          t = u * T2,
          z = h * t - 10 * t * t,
          [x, y] = C.px(p.x + a.dx * u, p.y + a.dy * u),
          Y = Math.round(y - 5 - z * C.z),
          X = Math.round(x);
        if ((i + Math.floor(this.clk * 10)) % 4 === 0) sh.fillStyle(0x001400, 0.3).fillRect(X - 2, Math.round(y) - 1, 4, 2);
        g.fillStyle(0x14121c)
          .fillRect(X - 1 - big, Y - 1 - big, 2 + big * 2, 2 + big * 2)
          .fillStyle((i - Math.floor(this.clk * 12)) % 4 ? 0xffffff : 0xffd83a)
          .fillRect(X - big, Y - big, big * 2, big * 2);
      }
      const [x, y] = C.px(p.x + a.dx, p.y + a.dy),
        r = (this.near ? 14 : 19) + (Math.floor(this.clk * 6) % 2);
      for (const [w, c] of [
        [6, 0x14121c],
        [3, 0xffd83a]
      ])
        sh.lineStyle(w, c, 1).strokeEllipse(x, y, r * 2, r);
      g.fillStyle(0x14121c)
        .fillRect(x - 4, y - 3, 8, 6)
        .fillStyle(0xffd83a)
        .fillRect(x - 3, y - 2, 6, 4);
    }
    this.drawFx(dt);
    this.conv();
  }
  // win: the green band in seconds. sweet: a gold heart for a perfect mark
  ringOn(wx, wy, win, left, done, ok, sweet = 0) {
    const sh = this.sh,
      [X, Y] = this.C.px(wx, wy),
      x = Math.round(X),
      y = Math.round(Y),
      k = this.near ? 0.9 : 1.15,
      in0 = 11 * k,
      per = 84 * k,
      ell = (r) => [x, y, Math.round(r * 2), Math.round(r * 0.95)],
      band = in0 + win * per,
      now = left <= win,
      R = in0 + Math.max(0, Math.min(1.5, left)) * per,
      good = done ? ok : now;
    sh.fillStyle(0x14121c, 0.35)
      .fillEllipse(...ell(band + 3))
      .fillStyle(done && !ok ? 0xd8352a : 0x36c95a, good ? 0.95 : 0.7)
      .fillEllipse(...ell(band));
    if (sweet) sh.fillStyle(0xffd83a, 0.95).fillEllipse(...ell(in0 + sweet * per));
    sh.fillStyle(0x14121c, 0.55)
      .fillEllipse(...ell(in0))
      .fillStyle(0xffffff)
      .fillRect(x - 5, y - 1, 11, 2)
      .fillRect(x - 1, y - 4, 2, 8);
    if (!done)
      for (const [w, c] of [
        [7, 0x14121c],
        [3, now ? 0xffffff : 0xffd83a]
      ])
        sh.lineStyle(w, c, 1).strokeEllipse(...ell(R));
  }
  drawUmps(dt) {
    const m = this.m,
      C = this.C,
      F = FL.FIELD,
      b = m.ball,
      u = this.up;
    if (this.flag > 0) this.flag -= dt;
    this.um.forEach((s, i) => {
      s.setVisible(m.phase !== 'half');
      if (i < 2) {
        const [x, y] = C.px(i ? F.LEN + 2.2 : -2.2, F.MID - (this.flag > 0 ? 0 : 0.8)),
          on = this.flag > 0 && this.flagE === i,
          wave = Math.floor(this.clk * 7) % 2;
        s.setFrame(on ? (this.flagN === 2 ? (wave ? 'win' : 'cheer') : 'signal') : 'idle')
          .setPosition(Math.round(x), Math.round(y))
          .setFlipX(!!i)
          .setDepth(y);
        if (on)
          for (let q = 0; q < this.flagN; q++) {
            const dx = this.flagN === 2 ? (q ? 12 : -12) : i ? -7 : 7,
              X = Math.round(x) + dx,
              Y = Math.round(y) - 50;
            this.g
              .fillStyle(0x14121c)
              .fillRect(X - 1, Y, 3, 16)
              .fillRect(X + (wave ? 0 : -11), Y - 1, 13, 10)
              .fillStyle(0xffffff)
              .fillRect(X + (wave ? 1 : -10), Y, 11, 8);
          }
        return;
      }
      const wx = Math.max(6, Math.min(F.LEN - 6, b.x + (b.x > 65 ? -7 : 7))),
        wy = b.y + (b.y > F.MID ? -9 : 9),
        dx = wx - u.x,
        dy = wy - u.y,
        l = Math.hypot(dx, dy),
        v = Math.min(l > 2 ? 8.2 : 0, l * 2);
      if (l) {
        u.x += (dx / l) * v * dt;
        u.y += (dy / l) * v * dt;
        u.d += v * dt;
      }
      const [x, y] = C.px(u.x, u.y);
      s.setFrame(m.phase === 'stop' || m.phase === 'ruck' ? 'signal' : v > 1 ? 'jog' + (Math.floor(u.d * 2) % 8) : 'idle')
        .setPosition(Math.round(x), Math.round(y))
        .setFlipX(b.x < u.x)
        .setDepth(y);
      this.sh.fillStyle(0x001400, 0.3).fillRect(x - 9, y - 2, 18, 4);
    });
  }
  drawFx(dt) {
    const g = this.g;
    this.fxl = this.fxl.filter((f) => (f.t += dt) < f.d);
    for (const f of this.fxl) {
      const u = f.t / f.d;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const X = Math.round(f.x),
        Y = Math.round(f.y);
      if (f.k === 'dust') {
        const r = Math.max(1, Math.round(f.r * (1 - u * 0.6)));
        g.fillStyle(f.c || 0xd6eec4, 1)
          .fillRect(X - r, Y - r + 1, r * 2, r * 2 - 2)
          .fillRect(X - r + 1, Y - r, r * 2 - 2, r * 2);
      } else if (f.k === 'conf') {
        g.fillStyle(Phaser.Display.Color.GetColor(...f.c)).fillRect(X, Y, Math.floor(f.t * 9) % 2 ? 2 : 1, 3);
      } else {
        const R = f.r * (0.6 + Math.min(1, u * 4) * 0.4),
          pts = (q) =>
            Array.from(
              { length: 16 },
              (_, i) =>
                new Phaser.Geom.Point(
                  X + Math.cos((i * Math.PI) / 8) * R * q * (i % 2 ? 0.4 : 1),
                  Y + Math.sin((i * Math.PI) / 8) * R * q * (i % 2 ? 0.4 : 1)
                )
            );
        g.fillStyle(0x14121c)
          .fillPoints(pts(1.15), true)
          .fillStyle(0xffffff)
          .fillPoints(pts(1), true)
          .fillStyle(0xffd83a)
          .fillPoints(pts(0.55), true);
      }
    }
  }
  tri(x, y, r, d, c) {
    x = Math.round(x);
    y = Math.round(y);
    this.g.fillStyle(c);
    for (let i = 0; i < r; i++) this.g.fillRect(x - r + i + (d > 0 ? 0 : 0), d > 0 ? y + i : y + r - i, (r - i) * 2, 1);
  }
  conv() {
    const m = this.m,
      c = m.cv,
      on = m.phase === 'conv' && c;
    this.kb.setVisible(!!on);
    this.kk.setVisible(!!on);
    this.kbB.setVisible(!!on);
    this.kg.clear();
    if (!on) return;
    this.s.cameras.main.setZoom(1);
    this.zz = 1;
    const mid = this.W / 2,
      S = Math.max(-1, Math.min(1, c.side)),
      X0 = Math.round(mid + S * this.W * 0.36),
      Y0 = 168,
      g = this.kg;
    this.kk
      .setTexture('c' + c.k.id)
      .setFrame(
        c.stage < 2
          ? Math.floor(this.clk * 2) % 2
            ? 'idle'
            : 'idle1'
          : c.stage > 2
            ? c.ok
              ? 'win'
              : 'sad'
            : c.ct < 0.3
              ? 'run' + (Math.floor(c.ct * 20) % 8)
              : c.ct < 0.42
                ? 'kick0'
                : c.ct < 0.65
                  ? 'kick'
                  : c.ct < 0.95
                    ? 'kick2'
                    : 'idle'
      )
      .setPosition(
        Math.round(
          X0 +
            (S > 0.3 ? 1 : -1) * (44 - (c.stage >= 2 ? 26 * Math.min(1, c.ct / 0.42) * (c.stage > 2 ? 0 : 1) + (c.stage > 2 ? 26 : 0) : 0))
        ),
        176
      )
      .setFlipX(S > 0.3)
      .setOrigin(0.5, FL.SHEET.ORG)
      .setScale(1.6);
    const at = (v) => (Math.abs(v) < c.win ? (v / c.win) * 23 : Math.sign(v) * (34 + ((Math.abs(v) - c.win) / 0.34) * 46)),
      A = at(c.aim),
      u = c.stage < 2 ? 0 : c.stage === 2 ? Math.max(0, Math.min(1, (c.ct - 0.42) / 1.5)) : 1,
      end = c.short ? 84 : 34,
      off = u ? A + (at(c.res) - A) * u * u : 0,
      line = (v, q) => X0 + (mid + v - X0) * q; // starts on the line you set, then bends with the wind
    for (const q of [-1, 1]) {
      const px = Math.round(mid + q * 28),
        l = 4 + Math.round(Math.abs(c.wind) * 14),
        w = Math.sign(c.wind) || 1;
      for (const o of [1, 0])
        for (let i = 0; i < l; i++) {
          const y =
              14 +
              Math.round(Math.sin(this.clk * (5 + Math.abs(c.wind) * 9) - i * 0.55) * (i / l) * 2) +
              Math.round((1 - Math.abs(c.wind)) * i * 0.7),
            X = px + w * (i + 2);
          if (o) g.fillStyle(0x14121c).fillRect(X - 1, y - 1, 3, 9);
          else g.fillStyle(i % 6 < 3 ? 0xd8352a : 0xffffff).fillRect(X, y, 1, 7);
        }
    }
    this.kbB
      .setPosition(
        Math.round(line(off, u)),
        Math.round(Y0 + (end - Y0) * (c.short ? (Math.sin(u * 2.1) / Math.sin(2.1)) * u ** 0.2 : 1 - (1 - u) ** 1.9))
      )
      .setScale(2.2 - 1.6 * u)
      .setAngle(u > 0 && u < 1 ? c.ct * 700 : 90)
      .setAlpha(c.stage > 2 && !c.short ? Math.max(0, 1 - c.ct * 2) : 1);
    for (const f of this.fl) this.flash(g, f.u * this.W, 4 + f.v * 68, f.t);
    if (c.user && c.stage < 2)
      for (let i = 1; i <= 10; i++) {
        const q = i / 10,
          x = Math.round(line(A, q)),
          y = Math.round(Y0 - 6 - (Y0 - 62) * q);
        g.fillStyle(0x14121c)
          .fillRect(x - 2, y - 2, 5, 5)
          .fillStyle(c.stage ? 0xffd83a : 0xffffff)
          .fillRect(x - 1, y - 1, 3, 3);
      }
  }
};
