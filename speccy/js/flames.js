// Flame jets behind the goals, fired when the home side scores. Drawn once to a sheet of small pictures.
window.FL = window.FL || {};
(() => {
  const N = 26,
    W = 46,
    H = 104,
    PAL = ['#FFFDE8', '#FFF0A0', '#FFD23A', '#FF9E1B', '#F2641A', '#C9321F', '#6E1C1E'];
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  let sheet;
  FL.flameSheet = () => {
    if (sheet) return sheet;
    const [c, x] = mk(W * N, H),
      r = FL.rng(21),
      ps = [];
    for (let f = 0; f < N; f++) {
      for (let s = 0; s < 3; s++) {
        // three small steps per picture
        const t = f + s / 3,
          on = t < 15;
        if (on)
          for (let i = 0; i < 6; i++)
            ps.push({
              x: (r() - 0.5) * 4,
              y: 0,
              vx: (r() - 0.5) * 1.0,
              vy: -(3.4 + r() * 1.9) * Math.min(1, 0.45 + t / 5) * (t > 11 ? 1 - (t - 11) * 0.13 : 1),
              l: 0,
              m: 13 + r() * 9,
              s: 2.2 + r() * 1.6
            });
        for (const p of ps) {
          p.x += p.vx + Math.sin(p.y / 9 + t * 1.3) * 0.35;
          p.y += p.vy;
          p.vy *= 0.955;
          p.l++;
        }
      }
      const [q, g] = mk(W, H),
        live = ps.filter((p) => p.l < p.m).sort((a, b) => b.l / b.m - a.l / a.m);
      const disc = (X, Y, R, col) => {
        g.fillStyle = col;
        for (let j = -Math.ceil(R); j <= R; j++) {
          const w = Math.sqrt(Math.max(0, R * R - j * j));
          if (w > 0.3) g.fillRect(Math.round(W / 2 + X - w), Math.round(H - 9 + Y + j), Math.max(1, Math.round(w * 2)), 1);
        }
      };
      for (const p of live) {
        const k = p.l / p.m,
          R = p.s * (1 + Math.sin(Math.min(1, k * 1.25) * Math.PI) * 1.25) * (k > 0.75 ? (1 - k) * 3.2 : 1);
        disc(p.x, p.y, R + 1, k > 0.55 ? PAL[6] : PAL[5]);
      }
      for (let lay = 5; lay >= 0; lay--)
        for (const p of live) {
          const k = p.l / p.m,
            b = Math.min(5, Math.floor(k * 5.4 + Math.abs(p.x) * 0.09));
          if (b <= lay) {
            const R = p.s * (1 + Math.sin(Math.min(1, k * 1.25) * Math.PI) * 1.25) * (k > 0.75 ? (1 - k) * 3.2 : 1);
            disc(p.x, p.y, Math.max(0.6, R * (1 - (5 - lay) * 0.1)), PAL[lay]);
          }
        }
      x.drawImage(q, f * W, 0);
    }
    return (sheet = c);
  };
  // the little black machine that throws it, and its light on the grass
  const box = () => {
    const [c, x] = mk(12, 11),
      b = (q, X, Y, w, h) => {
        x.fillStyle = q;
        x.fillRect(X, Y, w, h);
      };
    b('#0E0C14', 0, 2, 12, 8);
    b('#3A3A48', 1, 3, 10, 5);
    b('#5C5C6E', 1, 3, 10, 1);
    b('#FFD23A', 2, 6, 2, 1);
    b('#FFD23A', 6, 6, 2, 1);
    b('#0E0C14', 4, 0, 4, 3);
    return c;
  };
  const glow = () => {
    const [c, x] = mk(108, 38);
    for (const [r, a] of [
      [54, 0.05],
      [44, 0.05],
      [34, 0.06],
      [22, 0.08]
    ]) {
      x.fillStyle = `rgba(255,120,20,${a})`;
      for (let j = Math.ceil(-r * 0.34); j <= r * 0.34; j++) {
        const w = Math.sqrt(1 - (j / (r * 0.34)) ** 2) * r;
        x.fillRect(Math.round(54 - w), 19 + j, Math.round(w * 2), 1);
      }
    }
    return c;
  };
  const YS = [24, 28.5, 33, 47, 51.5, 56],
    P = FL.View.prototype;
  // when jet i fires: all together, a wave from the far side to the near side, all together
  const at = (i) => [0.35, 1.35 + i * 0.13, 2.55];
  P.makeJets = function () {
    const s = this.s,
      T = s.textures;
    const t = T.addCanvas('flame', FL.flameSheet());
    for (let i = 0; i < N; i++) t.add(i, 0, i * W, 0, W, H);
    T.addCanvas('fbox', box());
    T.addCanvas('fglow', glow());
    this.jets = YS.map((y, i) => ({
      y,
      i,
      fire: s.add.image(0, 0, 'flame', 0).setOrigin(0.5, 1).setVisible(false),
      glow: s.add.image(0, 0, 'fglow').setBlendMode(Phaser.BlendModes.ADD).setDepth(-890).setVisible(false)
    }));
    this.boxes = [-4.6, FL.FIELD.LEN + 4.6].flatMap((x) =>
      YS.map((y) => ({ x, y, im: s.add.image(0, 0, 'fbox').setOrigin(0.5, 10 / 11) }))
    );
    this.jt = -1;
  };
  // side = 0 left end, 1 right end; col = two shirt colours for the sparks
  P.fireJets = function (side, col) {
    if (this.opt.flash !== 'On') return;
    this.jt = 0;
    this.jside = side;
    this.jcol = col.map((c) => Phaser.Display.Color.GetColor(...c));
  };
  P.drawJets = function (dt) {
    const C = this.C,
      m = this.m,
      on = this.opt.flash === 'On';
    for (const b of this.boxes) {
      const [x, y] = C.px(b.x, b.y);
      b.im.setVisible(on).setPosition(Math.round(x), Math.round(y)).setDepth(y);
    }
    if (m.phase !== 'try') this.jt = -1;
    const t0 = this.jt;
    if (t0 >= 0) {
      this.jt += dt;
      for (const s of [0.35, 1.35, 1.75, 2.55]) if (t0 < s && this.jt >= s) FL.sound.play('flame');
    }
    for (const j of this.jets) {
      const f =
          t0 < 0
            ? -1
            : Math.floor(
                at(j.i)
                  .map((s) => (this.jt - s) * 24)
                  .find((q) => q >= 0 && q < N) ?? -1
              ),
        hot = f < 0 ? 0 : f < 3 ? (f + 1) / 4 : f < 14 ? 1 : Math.max(0, 1 - (f - 14) / 8);
      j.fire.setVisible(f >= 0);
      j.glow.setVisible(hot > 0);
      if (f < 0) continue;
      const [a, b] = C.px(this.jside ? FL.FIELD.LEN + 4.6 : -4.6, j.y),
        x = Math.round(a),
        y = Math.round(b);
      j.fire
        .setFrame(f)
        .setPosition(x, y + 1)
        .setDepth(y + 0.5);
      j.glow.setPosition(x, y).setAlpha(hot);
      if (hot) {
        const r = FL.rng(j.i * 77 + 5);
        for (let k = 0; k < 9; k++) {
          const u = (this.jt * 1.6 + r()) % 1,
            sx = (r() - 0.5) * 34 * (0.4 + u);
          this.g
            .fillStyle(r() < 0.5 ? this.jcol[0] : r() < 0.5 ? this.jcol[1] : 0xfff0a0)
            .fillRect(Math.round(x + sx), Math.round(y - 20 - u * 92), 2, 2);
        }
      }
    }
  };
})();
