// The crowd: home and away fans react on their own, get up for a runner in space, and take photos.
(() => {
  const P = FL.View.prototype,
    LOST = /FULL|LAST TOUCH|HOLDING|HIGH/;
  // m.homeT is the team playing at home (0 or 1). About one seat in four belongs to an away fan.
  // People need a moment to see what happened: every reaction has a delay, grows, stays a while and then dies down.
  // up(team that is happy, how much, sound of the home fans if it is their team, or if it is not, delay, seconds it lasts)
  P.react = function (e) {
    const m = this.m,
      H = m.homeT || 0,
      up = (t, v, wait = 0.35, hold = 1.2, home = 'roar', away = 'groan') => {
        this.todo.push({
          in: wait,
          f: () => {
            this.want[t] = Math.max(this.want[t], v);
            this.want[1 - t] *= 0.35;
            this.hold = Math.max(this.hold, hold);
          }
        });
        if (t === H) FL.sound.fan(home, v, wait);
        else FL.sound.fan(away, v * 0.75, wait);
      };
    const calm = () => {
      if (this.rise) {
        this.rise.fade(1.1);
        this.rise = null;
      }
    };
    switch (e.e) {
      case 'conv':
        this.hold = Math.min(this.hold, 1.2);
        break; // quiet down for the kicker
      case 'msg':
        if (LOST.test(e.text)) {
          calm();
          up(e.t, e.t === H ? 0.62 : 0.45, 0.35, 1.3, 'roar', /HIGH/.test(e.text) ? 'boo' : 'groan');
        }
        break;
      case 'mark':
        if (e.contested || e.int) up(e.p.t, e.contested ? 0.6 : 0.4, 0.2, 0.9, e.contested ? 'roar' : '', '');
        break;
      case 'speccy':
        calm();
        up(e.p.t, 1.15, 0.12, 2.6, 'try', 'roar');
        this.pop(24);
        break;
      case 'behind':
        calm();
        up(e.t, 0.4, 0.3, 0.8, 'groan', '');
        break;
      case 'under':
        if (e.pack) this.pop(2);
        break;
      case 'htb':
        up(e.p.t, 0.7, 0.2, 1.4, 'roar', 'boo');
        break;
      case 'post':
        FL.sound.fan('groan', 0.9, 0.1);
        break;
      case 'intercept':
        calm();
        up(e.p.t, 0.85, 0.25, 1.8);
        this.pop(5);
        break;
      case 'beat':
        up(e.p.t, 0.42, 0.25, 0.8, '', '');
        break;
      case 'try':
        calm();
        up(e.t, e.t === H ? 1.2 : 0.85, 0.2, e.t === H ? 4.5 : 2.5, 'try');
        this.pop(e.t === H ? 26 : 10);
        break;
      case 'convres':
        if (!e.ok && e.kind !== 'behind') up(1 - e.t, 0.55, 0.3, 1);
        break;
      case 'bighit':
        up(e.d.t, 0.5, 0.18, 0.8, 'groan', 'groan');
        this.pop(4);
        break;
      case 'foul':
        up(e.t, e.far ? 0.8 : 0.55, 0.55, 1.6, 'boo', '');
        this.pop(3);
        break;
      case 'full': {
        calm();
        const w = m.score[0] > m.score[1] ? 0 : 1;
        if (m.score[0] !== m.score[1]) up(w, 1.15, 0.3, 5, 'try');
        this.pop(20);
        break;
      }
      case 'kick':
        if (m.phase === 'conv' || e.big) this.pop(5);
        break;
    }
  };
  P.pop = function (n) {
    this.snap = Math.min(40, (this.snap || 0) + n);
  };
  // called once a frame
  P.fans = function (dt) {
    const m = this.m,
      f = this.fan,
      w = this.want,
      H = m.homeT || 0,
      c = m.ball.c;
    if (!dt) return;
    this.todo = this.todo.filter((q) => {
      q.in -= dt;
      if (q.in <= 0) q.f();
      return q.in > 0;
    });
    if (this.hold > 0) this.hold -= dt;
    else for (const t of [0, 1]) w[t] = Math.max(0, w[t] - dt * 0.2);
    const run = m.phase === 'live' && c && c.st === 'up';
    let clear = false;
    if (run) {
      const x = m.fx(c.t, c.x),
        d = m.dir(c.t);
      clear =
        !m.mk &&
        Math.abs(c.x - c.gx) > 6 &&
        !m.team(1 - c.t).some((q) => {
          const g = (q.x - c.x) * d,
            l = Math.abs(q.y - c.y);
          return q.st === 'up' && ((g > -1 && g < 13 && l < 4 + g * 0.35) || Math.hypot(g, l) < 2.2);
        });
      if (clear) {
        this.free += dt;
        if (this.free > 0.45) {
          w[c.t] = Math.max(w[c.t], Math.min(1.1, x / 260 + this.free * 0.13));
          if (!this.rise && c.t === H) this.rise = FL.sound.fan('build', 0.9);
          if (Math.random() < dt * 3) this.pop(1);
        }
      } // nobody in front of him: the noise grows with every metre
      else if (x > 88) w[c.t] = Math.max(w[c.t], 0.35);
    }
    if (!clear) {
      this.free = Math.max(0, this.free - dt * 2);
      if (this.rise && !this.free && m.phase !== 'try') {
        this.rise.fade(1.4);
        this.rise = null;
        if (c && c.st !== 'up') FL.sound.fan('groan', 0.5, 0.25);
      }
    }
    for (const t of [0, 1]) f[t] += (w[t] - f[t]) * (1 - Math.exp(-dt / (w[t] > f[t] ? 0.55 : 1.7))); // quick to get up, slow to sit down
    const hum = 0.2 + 0.05 * Math.sin(this.clk * 0.37) + 0.04 * Math.sin(this.clk * 0.83 + 2);
    FL.sound.crowd(this.paused ? 0 : hum + f[H] * 0.85 + f[1 - H] * 0.3, 0.35);
    // camera flashes
    this.fl = this.fl.filter((q) => (q.t += dt) < 0.13);
    if (this.opt.flash !== 'On') {
      this.snap = 0;
      return;
    }
    if (this.snap > 0 && Math.random() < dt * 11) {
      this.snap--;
      this.fl.push({ t: 0, u: Math.random(), v: Math.random(), k: Math.random() });
    } else if (Math.random() < dt * (0.35 + Math.max(...f) * 1.4))
      this.fl.push({ t: 0, u: Math.random(), v: Math.random(), k: Math.random() });
  };
  P.flash = function (g, x, y, t, s = 1) {
    x = Math.round(x);
    y = Math.round(y);
    const r = Math.round((t < 0.05 ? 4 : t < 0.09 ? 3 : 1) * s);
    g.fillStyle(0xffffff, 0.35)
      .fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1)
      .fillStyle(0xffffff, 1)
      .fillRect(x - r - 1, y, r * 2 + 3, 1)
      .fillRect(x, y - r - 1, 1, r * 2 + 3)
      .fillRect(x - 1, y - 1, 3, 3);
  };
  // 0 seated to 3 nearly everybody up. One step at a time, so people get up and sit down in groups; at the top some of them jump.
  P.mood = function (dt = 0) {
    const H = this.m.homeT || 0,
      l = Math.max(this.fan[H], this.fan[1 - H] * 0.6),
      to = l > 0.78 ? 3 : l > 0.5 ? 2 : l > 0.26 ? 1 : 0;
    this.sit = (this.sit || 0) + dt;
    if (to !== this.lev && this.sit > (to > this.lev ? 0.3 : 0.9)) {
      this.lev += Math.sign(to - this.lev);
      this.sit = 0;
    }
    return this.lev === 3 && Math.floor(this.clk * 4.2) % 2 ? 2 : this.lev;
  };
  P.homeKits = function () {
    return this.m.homeT ? [this.kits[1], this.kits[0]] : this.kits;
  };
})();
