// Draws a match with Phaser. Both cameras show the same match; only the projection and sprites change.
window.FL = window.FL || {};
const lift = (z, up = 1) => z * (1 + (up - 1) * (1 - Math.exp(-z / 3))); // a high kick is drawn taller, and still meets the hands and the grass at the right moment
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
    this.posts = [0, 1].map(() => s.add.image(0, 0, '__DEFAULT'));
    this.pl = Array.from({ length: 18 }, () => s.add.image(0, 0, '__DEFAULT').setVisible(false));
    this.ballI = s.add.image(0, 0, 'ball').setVisible(false);
    this.g = s.add.graphics().setDepth(5000);
    this.makeJets();
    this.makeDetail();
    this.kb = s.add.image(0, 0, '__DEFAULT').setOrigin(0).setScrollFactor(0).setDepth(6000).setVisible(false);
    this.kk = s.add.image(0, 0, '__DEFAULT').setScrollFactor(0).setDepth(6001).setVisible(false);
    this.kbB = s.add.image(0, 0, 'ball').setScrollFactor(0).setDepth(6003).setVisible(false);
    this.kg = s.add.graphics().setScrollFactor(0).setDepth(6002);
  }
  tex(k, c, fr) {
    const T = this.s.textures;
    if (T.exists(k)) {
      for (const o of [...this.pl, ...(this.shd || []), ...(this.sideI || [])]) if (o.texture.key === k) o.setTexture('__DEFAULT');
      T.remove(k);
    }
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
    document.body.classList.remove('rep');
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
    this.light = this.V().light;
    this.startDetail();
    this.kickBg();
    this.camera(opt.camera);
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
      this.tex('bg' + i, FL.ground(n, this.homeKits(), [0.07, 0.32, 0.62, 0.92][i], this.V(), this.m.paint));
      this.bg[i].setTexture('bg' + i);
    });
    this.tex('posts', FL.postsTex(n));
    this.posts.forEach((p, i) => {
      const [x, y] = C.px(i ? 100 : 0, FL.FIELD.MID + 2.75);
      p.setTexture('posts')
        .setPosition(Math.round(x), Math.round(y))
        .setScale(C.S)
        .setOrigin(this.near ? 22 / 40 : 6 / 44, this.near ? 1 : 40 / 46)
        .setDepth(y);
    });
    this.pl.forEach((s, i) => {
      s.setTexture('c' + i)
        .setOrigin(0.5, 57 / 60)
        .setVisible(true);
    });
    this.cx = null;
    this.camDetail();
  }
  V() {
    return FL.venue(this.m.venue);
  }
  frame(p) {
    const m = this.m,
      B = m.ball,
      b = B.c === p ? '_b' : '',
      sp = Math.hypot(p.vx, p.vy),
      v = this.vs[p.id] || (this.vs[p.id] = { st: '', t: 0, up: 9 }),
      beat = Math.floor(this.clk * 2 + p.id * 0.37) % 2;
    if (v.st !== p.st) {
      v.up = p.st === 'up' && ['down', 'fly', 'hold', 'miss'].includes(v.st) ? 0 : 9;
      v.st = p.st;
      v.t = 0;
    }
    if (p.bin) return sp > 1 ? 'jog' + (Math.floor(p.dist * 2.3) % 8) : 'sad';
    const own = this.pose(p, v);
    if (own) return own;
    switch (p.st) {
      case 'down':
        return (v.t < 0.16 ? 'fall' : 'down') + b;
      case 'fly':
        return p.tm > 2.65 ? 'fly' : 'down' + b;
      case 'dive':
        return m.phase === 'try' && m.timer < 1.5 ? (m.timer > 1.3 ? 'rise' : 'cheer_b') : 'dive_b';
      case 'hold':
        return v.t < 0.2 ? 'wrap' : p.tm > 0.18 ? 'lie' : 'rise';
      case 'ptb':
        return m.timer > 0.62 ? 'down' : m.timer > 0.42 ? 'rise' : 'ptb';
      case 'miss':
        return p.kn ? 'down' : p.tm < 0.22 ? 'rise' : v.t < 0.3 ? 'hit' : 'lie';
    }
    if (v.up < 0.12 && !b) return 'rise';
    if (m.phase === 'kickoff' && p.id === m.ko)
      return p.wind ? 'kick0' : m.timer > 1.15 && m.timer < 1.7 ? 'signal' : sp > 1 ? 'run' + (Math.floor(p.dist * 1.7) % 8) : 'idle';
    if (m.phase === 'try' && m.scorer && p.t !== m.scorer.t && sp < 1.2) return 'sad';
    if (this.m.phase === 'try' && this.m.scorer && p.t === this.m.scorer.t && sp < 1.5)
      return (this.clk * 3 + p.id * 0.4) % 1 < 0.5 ? 'cheer' : 'win';
    if (p.animT > 0) {
      if (p.anim === 'kick') return p.animT > 0.2 ? 'kick' : 'kick2';
      if (p.anim === 'pass') return p.animT > 0.14 ? 'pass' : 'pass2';
      return p.anim + (p.anim === 'catch' ? b : '');
    }
    if (p.fend > 0) return b ? 'fend_b' : 'fend';
    if (p.step > 0) return b ? 'step_b' : 'step';
    if (m.phase === 'live' && B.mode === 'air' && B.vz < 0 && B.z > 0.8 && B.z < 6 && Math.hypot(p.x - B.lx, p.y - B.ly) < 2.2)
      return 'reach';
    if (m.phase === 'ptb' && p === m.dh && Math.hypot(p.x - B.x, p.y - B.y) < 2.2 && m.timer < 0.5) return 'scoop';
    if (sp > 1) {
      let n = Math.floor(p.dist * (sp > 6 ? 1.7 : 2.3)) % 8;
      if (p.back) n = 7 - n;
      return (sp > 6 && !p.back ? 'run' : 'jog') + n + b;
    }
    return p.t !== m.poss && m.phase !== 'stop' && m.phase !== 'kickoff' ? (beat ? 'def' : 'def1') : (beat ? 'idle' : 'idle1') + b;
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
        e.p.mud = e.p.mudL = 0;
      }
      if (e.e === 'tackle' || e.e === 'late') {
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
      if (e.e === 'try') {
        if (m.neutral || e.t === (m.homeT || 0)) this.fireJets(m.ball.x > 50 ? 1 : 0, [this.kits[e.t].t, this.kits[e.t].j]);
        this.hot = 5;
        shake(350, 0.01);
        const cols = [this.kits[e.t].j, this.kits[e.t].t, [255, 255, 255], [229, 169, 16]];
        for (let i = 0; i < 60; i++)
          this.addFx('conf', x + (Math.random() - 0.5) * 240, y - 90 - Math.random() * 90, {
            vx: (Math.random() - 0.5) * 20,
            vy: 45 + Math.random() * 40,
            d: 2 + Math.random(),
            c: cols[i % 4]
          });
      }
      this.detailEvent(e);
      this.react(e);
      FL.ui.event(e, m);
      const snd = {
        msg: 0,
        tackle: 'tackle',
        late: 'tackle',
        half: 0,
        fire: 'fire',
        convres: e.ok ? 'good' : 'bad',
        fg: 'good',
        intercept: 'fire',
        regather: 'beat',
        foul: 'whistle',
        back: 0,
        under: 0,
        fight: 'tackle',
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
    if (this.rep) return this.playRep(this.paused ? 0 : dt);
    if (!this.paused) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= 1 / 60 && n++ < 5) {
        m.step(PACE / 60, FL.input.read());
        if (m.sent) {
          m.sent = 0;
          FL.input.passed();
        }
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
          ? Math.max(0, p.tm - 2.6) * 25
          : f === 'cheer' || f === 'cheer_b'
            ? Math.round(Math.abs(Math.sin(this.clk * 9 + i)) * 7)
            : 0;
      if (p.skid > 0 && dt && Math.random() < 0.5)
        this.addFx('dust', x - Math.sign(p.vx) * 4 + (Math.random() - 0.5) * 8, y, {
          vx: Math.sign(p.vx) * 14,
          vy: -6,
          r: 1 + Math.random() * 2,
          d: 0.25
        });
      s.setFrame(f)
        .setPosition(x, y - lift)
        .setFlipX((p.st === 'miss' && p.kn ? -p.face : p.face) < 0)
        .setDepth(y);
      sh.fillStyle(0x001400, 0.35)
        .fillRect(x - 10, y - 2, 20, 4)
        .fillRect(x - 7, y - 3, 14, 6);
      this.shadowOf(i, s, x, y);
      if (m.fire[p.t] > 0 && b.c === p && m.phase === 'live' && Math.random() < 0.5)
        this.addFx('dust', x - p.face * 6, y - 8 - Math.random() * 16, {
          vx: -p.face * 30,
          vy: -10,
          r: 2 + Math.random() * 2,
          d: 0.3,
          c: Math.random() < 0.5 ? 0xff8a1f : 0xffd83a
        });
    });
    const [bx, by] = C.px(b.x, b.y),
      loose = !b.c;
    this.ballI.setVisible(loose && m.phase !== 'half');
    if (loose) {
      const soar = b.mode === 'air' && !b.bounced,
        z = (soar ? lift(b.z, b.up) : b.z) * C.z,
        top = this.s.cameras.main.scrollY + 12,
        hid = soar && by - 4 - z < top;
      this.ballI
        .setPosition(Math.round(bx), Math.round(hid ? top : by - 4 - z))
        .setDepth(b.mode === 'ptb' ? by - 3 : by + z + 1)
        .setAngle(b.mode === 'air' || b.mode === 'fg' ? Math.floor(this.clk * 14) * 45 : m.phase === 'kickoff' ? 90 : 0)
        .setScale(1 + (soar ? Math.min(0.6, z / 340) : 0));
      if (m.phase === 'kickoff') {
        this.ballI.y -= 3;
        sh.fillStyle(0x14121c)
          .fillRect(bx - 4, by - 3, 8, 4)
          .fillStyle(0xd8352a)
          .fillRect(bx - 3, by - 2, 6, 2);
      }
      {
        const w = soar ? Math.max(5, 8 - z / 50) : 8;
        sh.fillStyle(0x001400, 0.4).fillRect(bx - w / 2, by - 1, w, 3);
      }
    }
    if (b.mode === 'air' && !b.bounced && !m.cat && m.phase === 'live' && b.lx !== undefined) {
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
    this.drawDetail(dt);
    // camera
    const lead = m.phase === 'live' || m.phase === 'ptb' ? (m.poss ? -1 : 1) * this.W * 0.12 : 0,
      zt = m.phase === 'try' ? 1.45 : 1;
    let tx = bx + lead,
      ty = by - 26;
    if (b.mode === 'air' && b.kind === 'bomb' && !b.bounced && b.lx !== undefined) {
      const [lx, ly] = C.px(b.lx, b.ly);
      tx = bx + (lx - bx) * 0.6;
      ty = by + (ly - by) * 0.6 - 26 - lift(b.z, b.up) * C.z * 0.3;
    }
    if (m.phase === 'try') {
      tx = bx + (b.x > 50 ? 1 : -1) * this.W * 0.07;
      ty = by + (b.y < FL.FIELD.WID * 0.58 ? 30 : -62);
    }
    if (m.pAim) {
      const p = m.fgSet.k,
        [ax, ay] = C.px(p.x + (m.poss ? -1 : 1) * m.pAim.dx, p.y + m.pAim.dy);
      tx = bx + (ax - bx) * 0.6;
      ty = (by + ay) / 2 - 40;
    } else if (m.fgSet && !m.fgSet.punt && m.phase !== 'stop') {
      const s = m.poss ? -1 : 1;
      tx = (bx + C.px(m.poss ? 0 : 100, b.y)[0]) / 2 - s * this.W * 0.02;
    }
    if (m.aim) {
      const p = m.p[m.ctl],
        [ax, ay] = C.px(p.x + m.aim.dx, p.y + m.aim.dy);
      tx = Math.max(bx, bx + (ax - bx) * 0.66);
      ty = (by + ay) / 2 - 26;
    }
    if (this.cx === null) {
      this.cx = tx;
      this.cy = ty;
      this.zz = 1;
    }
    const k = 1 - Math.exp(-dt * (b.mode === 'air' ? 5 : 3.6));
    this.cx += (tx - this.cx) * k;
    this.cy += (ty - this.cy) * k;
    this.zz += (zt - this.zz) * (1 - Math.exp(-dt * 6));
    if (Math.abs(this.zz - 1) < 0.01) this.zz = 1;
    const hw = this.W / 2 / this.zz,
      hh = this.H / 2 / this.zz;
    cam.setZoom(this.zz);
    const gap = m.phase === 'try' ? 9 : 0;
    cam.centerOn(Math.round(Math.max(hw + gap, Math.min(C.w - hw - gap, this.cx))), Math.round(Math.max(hh, Math.min(C.h - hh, this.cy))));
    const L = cam.scrollX,
      T = cam.scrollY;
    for (const q of this.fl) this.flash(sh, L + q.u * this.W, 3 + q.v * (this.near ? 40 : 30), q.t);
    // markers
    if (m.human && ['live', 'ptb', 'kickoff'].includes(m.phase)) {
      const p = m.p[m.ctl];
      if (p) {
        const [x, y] = C.px(p.x, p.y),
          h = this.top(p),
          q = Math.floor(this.clk * 5) % 2;
        const e = this.near ? 0 : 3;
        this.tri(x, y - h - q - e, 6 + e, 1, 0x14121c);
        this.tri(x, y - h - q - e, 4 + e, 1, 0xffd83a);
        sh.lineStyle(1, 0xffd83a, 1).strokeEllipse(x, y, 26, 9);
        if (m.phase === 'live' && b.c === p && !m.fgSet && this.opt.passHelp === 'On')
          for (const [s, lg] of [
            [-1, 0],
            [1, 0],
            [-1, 1],
            [1, 1]
          ]) {
            const t = lg ? m.longMate(p, s) : m.mates(p, s);
            if (!t || (lg && t === m.mates(p, s))) continue;
            let [a, c] = C.px(t.x, t.y);
            const off = a < L + 8;
            a = Math.max(L + 10, a);
            c = off ? c - 20 : c - this.top(t) + 4;
            const w = this.near ? 1 : 4;
            this.tri(a, c - w, 6 + w, s, 0x14121c);
            this.tri(a, c - w + (s < 0 ? 0 : 1), 4 + w, s, lg ? 0xffd83a : 0xffffff);
            if (off) {
              g.fillStyle(0xffffff).fillRect(a - 8, c - 1, 4, 2);
            }
          }
      }
      if (m.phase === 'live' && b.c && b.c.t === 1) {
        const [x, y] = C.px(b.c.x, b.c.y),
          h = this.top(b.c);
        this.tri(x, y - h, 4, 1, 0x14121c);
        this.tri(x, y - h, 2, 1, 0xd8352a);
      }
    }
    if (m.fgSet && m.poss === 0 && m.phase === 'ptb') {
      const [x, y] = C.px(m.fgSet.k.x, m.fgSet.k.y);
      sh.lineStyle(3, 0x14121c, 1).strokeEllipse(x, y, 34, 13).lineStyle(1, 0xffd83a, 1).strokeEllipse(x, y, 34, 13);
    }
    if (m.fgAim && m.fgAim.me) {
      const f = m.fgAim,
        p = m.fgSet.k,
        M = FL.FIELD.MID,
        off = Math.abs(f.a) < f.win ? (f.a / f.win) * 2.3 : Math.sign(f.a) * (3.3 + (Math.abs(f.a) - f.win) * 7),
        T = 1.35,
        h = 10 * T + 1.5,
        big = this.near ? 2 : 3;
      for (let i = 1; i < 15; i++) {
        const u = i / 15,
          t = u * T,
          z = h * t - 10 * t * t,
          [x, y] = C.px(p.x + (102 - p.x) * u, p.y + (M + off - p.y) * u),
          X = Math.round(x),
          Y = Math.round(y - 5 - z * C.z);
        g.fillStyle(0x14121c)
          .fillRect(X - 1 - big, Y - 1 - big, 2 + big * 2, 2 + big * 2)
          .fillStyle(Math.abs(f.a) < f.win ? 0xffd83a : 0xffffff)
          .fillRect(X - big, Y - big, big * 2, big * 2);
      }
      const [x, y] = C.px(100, M + off),
        Y = y - (this.near ? 104 : 78);
      this.tri(x, Y, 11, 1, 0x14121c);
      this.tri(x, Y + 1, 8, 1, 0xffd83a);
    }
    // the kick on the last tackle: the aim swings across the green patch, that is the moment to kick
    if (m.pAim && m.pAim.me) {
      const q = m.pAim,
        p = m.fgSet.k,
        off = q.a * FL.SWING,
        good = Math.abs(q.a) < q.win,
        { T, h, up } = m.arc(p, q),
        big = this.near ? 2 : 3,
        [gx, gy] = C.px(p.x + q.dx, p.y + q.dy),
        [, y1] = C.px(p.x + q.dx, p.y + q.dy + q.win * FL.SWING),
        [ex, ey] = C.px(p.x + q.dx, p.y + q.dy + off),
        rh = Math.max(9, (y1 - gy) * 2 + 8);
      sh.fillStyle(0x14121c, 0.4)
        .fillEllipse(gx, gy, 58, rh + 6)
        .fillStyle(0x36c95a, good ? 0.95 : 0.7)
        .fillEllipse(gx, gy, 52, rh);
      for (let i = 1; i < 15; i++) {
        const u = i / 15,
          t = u * T,
          [x, y] = C.px(p.x + q.dx * u, p.y + (q.dy + off) * u),
          X = Math.round(x),
          Y = Math.round(y - 5 - lift(h * t - 10 * t * t, up) * C.z);
        g.fillStyle(0x14121c)
          .fillRect(X - 1 - big, Y - 1 - big, 2 + big * 2, 2 + big * 2)
          .fillStyle(good ? 0xffd83a : 0xffffff)
          .fillRect(X - big, Y - big, big * 2, big * 2);
      }
      for (const [w, c] of [
        [6, 0x14121c],
        [3, good ? 0xffd83a : 0xffffff]
      ])
        sh.lineStyle(w, c, 1).strokeEllipse(ex, ey, 30, 14);
    }
    // the high ball: a ring closes on the spot where it lands. Inside the green band it is time to press CATCH
    if (m.cat && m.phase === 'live' && b.mode === 'air') {
      const q = m.cat,
        [X, Y] = C.px(b.lx, b.ly),
        x = Math.round(X),
        y = Math.round(Y),
        k = this.near ? 1 : 1.35,
        in0 = 13 * k,
        per = 74 * k,
        ell = (r) => [x, y, Math.round(r * 2), Math.round(r * 0.95)],
        band = in0 + q.win * per,
        now = q.left <= q.win,
        R = in0 + Math.max(0, Math.min(1.7, q.left)) * per,
        good = q.done ? q.ok : now;
      sh.fillStyle(0x14121c, 0.35)
        .fillEllipse(...ell(band + 3))
        .fillStyle(q.done && !q.ok ? 0xd8352a : 0x36c95a, good ? 0.95 : 0.7)
        .fillEllipse(...ell(band))
        .fillStyle(0x14121c, 0.55)
        .fillEllipse(...ell(in0));
      sh.fillStyle(0xffffff)
        .fillRect(x - 5, y - 1, 11, 2)
        .fillRect(x - 1, y - 4, 2, 8);
      if (!q.done)
        for (const [w, c] of [
          [7, 0x14121c],
          [3, now ? 0xffffff : 0xffd83a]
        ])
          sh.lineStyle(w, c, 1).strokeEllipse(...ell(R));
    }
    if (m.aim) {
      const p = m.p[m.ctl],
        a = m.aim,
        { T, h, up } = m.arc(p, a),
        n = 15,
        big = this.near ? 2 : 3;
      for (let i = 1; i < n; i++) {
        const u = i / n,
          t = u * T,
          z = a.grub ? 0.15 : lift(h * t - 10 * t * t, up),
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
        [3, a.grub ? 0xffffff : 0xffd83a]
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
  drawFx(dt) {
    const g = this.g;
    this.fxl = this.fxl.filter((f) => (f.t += dt) < f.d);
    for (const f of this.fxl) {
      const u = f.t / f.d;
      if (f.g) f.vy += f.g * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const X = Math.round(f.x),
        Y = Math.round(f.y);
      if (f.k === 'ball') {
        g.fillStyle(0x14121c)
          .fillRect(X - 5, Y - 4, 11, 8)
          .fillStyle(0xfaf8f0)
          .fillRect(X - 4, Y - 3, 9, 6)
          .fillStyle(0xd63c32)
          .fillRect(X - 2, Y - 3, 1, 6)
          .fillRect(X + 2, Y - 3, 1, 6);
      } else if (f.k === 'dust') {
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
  top(p) {
    return 49 + Math.round(36 * (FL.tallK(p.d.look) - 1));
  } // just above his head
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
      S = c.side,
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
      .setOrigin(0.5, 57 / 60)
      .setScale(1.6);
    const at = (v) => (Math.abs(v) < c.win ? (v / c.win) * 22 : Math.sign(v) * (34 + (Math.abs(v) - c.win) * 75)),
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
              30 +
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
      .setAngle(u > 0 && u < 1 ? c.ct * 700 : 90);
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
