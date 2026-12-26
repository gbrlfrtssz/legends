// Little pixel-art scenes after a match: win, loss, draw, a title and a lost final. They use the real nine, their looks and their shirts.
// FL.scene.play({ type, title, sub, us: { kit, men }, them: { kit, men }, prize: 'cup' | 'shield', home }, done)
(() => {
  const S = FL.save,
    H = 260,
    FLOOR = 128,
    R = Math.round,
    css = (c) => `rgb(${c.map(R)})`;
  const GOLD = ['#FFE27A', '#F2B51D', '#B97A08'],
    AUTO = { win: 4.2, loss: 4.2, draw: 3.4, out: 5 }; // the two finals stay until a tap
  let raf = 0,
    el = null;
  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return [c, x];
  };
  // prizes of our own design, drawn in blocks of two
  const cup = (x, X, Y) => {
    const b = (c, a, d, w, h) => {
        x.fillStyle = c;
        x.fillRect(X + a * 2, Y + d * 2, w * 2, h * 2);
      },
      K = '#14121C';
    b(K, -9, -20, 18, 11);
    b(K, -7, -9, 14, 3);
    b(K, -4, -6, 8, 6);
    b(K, -7, -2, 14, 5);
    b(K, -13, -18, 26, 7);
    b(GOLD[1], -12, -17, 3, 5);
    b(GOLD[1], 9, -17, 3, 5);
    b(K, -11, -16, 2, 3);
    b(K, 9, -16, 2, 3);
    b(GOLD[1], -8, -19, 16, 10);
    b(GOLD[1], -6, -9, 12, 2);
    b(GOLD[0], -7, -18, 3, 8);
    b(GOLD[2], 5, -18, 3, 9);
    b(GOLD[1], -2, -7, 4, 6);
    b(GOLD[2], 1, -7, 1, 6);
    b(GOLD[1], -6, -1, 12, 3);
    b(GOLD[0], -6, -1, 12, 1);
    b('#fff', -6, -17, 1, 3);
  };
  const shield = (x, X, Y) => {
    const row = (c, d, w) => {
      x.fillStyle = c;
      x.fillRect(X - w * 2, Y + d * 2, w * 4, 2);
    };
    for (let i = 0; i < 22; i++) row('#14121C', i - 21, i < 12 ? 11 : 11 - (i - 11));
    for (let i = 1; i < 20; i++) row(i < 3 ? GOLD[0] : GOLD[1], i - 21, i < 12 ? 9.5 : 9.5 - (i - 11));
    for (let i = 4; i < 17; i++) row('#7A4A1E', i - 21, i < 12 ? 7 : 7 - (i - 11));
    x.fillStyle = GOLD[0];
    x.fillRect(X - 6, Y - 28, 12, 8);
    x.fillRect(X - 3, Y - 32, 6, 16);
  };
  const play = (o, done) => {
    stop();
    const stage = document.querySelector('#stage'),
      W = Math.max(420, R(stage.offsetWidth / 1.5)),
      calm = S.opt.anim === 'Off' || matchMedia('(prefers-reduced-motion:reduce)').matches,
      big = o.type === 'champ',
      near = o.type === 'runner',
      sad = near || o.type === 'loss' || o.type === 'out';
    el = document.createElement('button');
    el.id = 'scene';
    el.className = o.type;
    el.setAttribute('aria-label', `${o.title}. ${o.sub || ''} Continue`);
    const [cv, x] = make(W, H);
    el.append(cv);
    const tx = document.createElement('div'),
      h = document.createElement('b'),
      p = document.createElement('span'),
      go = document.createElement('i');
    h.textContent = o.title;
    if (o.title.length > 16) h.className = 'long';
    p.textContent = o.sub || '';
    p.hidden = !o.sub;
    go.textContent = 'TAP TO CONTINUE';
    tx.append(h, p);
    el.append(tx, go);
    stage.append(el);
    try {
      el.focus({ preventScroll: true });
    } catch {
      /* fine */
    }
    const kit = [o.us.kit, o.them.kit],
      crowdOf = [kit[o.home ? 1 : 0], kit[o.home ? 0 : 1]],
      stands = [0.12, 0.55, 0.97].map((u) => FL.crowdTex(W, FLOOR, crowdOf, u, FL.venue(o.venue), 0.3));
    const load = (s, n) => s.men.slice(0, n).map((d) => FL.behindSheet(s.kit, d)),
      us = load(o.us, 9),
      them = load(o.them, near ? 5 : o.type === 'draw' ? 4 : 5);
    const put = (sh, f, X, Y, z = 2, a = 1) => {
        const q = sh[1][f] || sh[1].fidle;
        x.globalAlpha = a;
        x.drawImage(sh[0], ...q, R(X - 20 * z), R(Y - 56 * z), 40 * z, 60 * z);
        x.globalAlpha = 1;
      },
      shade = (X, Y, z = 2) => {
        x.fillStyle = 'rgba(0,20,0,.35)';
        x.fillRect(R(X - 11 * z), R(Y - z), 22 * z, 3 * z);
        x.fillRect(R(X - 8 * z), R(Y - 2 * z), 16 * z, 5 * z);
      };
    // confetti, sparks and rain share one list
    let bits = [];
    const cols = (k) => [css(k.j), css(k.t), '#FFFFFF', '#FFD83A'],
      rnd = (a, b) => a + Math.random() * (b - a),
      add = (b) => bits.length < 420 && bits.push(b);
    const shots = (k, X, dir) => {
      for (let i = 0; i < 46; i++)
        add({
          x: X,
          y: H - 4,
          vx: dir * rnd(20, 230),
          vy: -rnd(150, 330),
          g: 190,
          c: cols(k)[i % 4],
          s: i % 3 ? 3 : 2,
          l: rnd(2.4, 4.2),
          d: 1.4
        });
    };
    const burst = (k) => {
      const X = rnd(W * 0.1, W * 0.9),
        Y = rnd(18, 74),
        c = cols(k)[Math.floor(rnd(0, 4))];
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * 6.283,
          v = rnd(38, 62);
        add({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 26, c, s: 2, l: rnd(0.6, 1.1), d: 1.2 });
      }
      FL.sound.play('firework');
    };
    const flashes = [];
    let t = calm ? 3.2 : 0,
      last = 0,
      next = 0,
      fired = 0,
      lift = 0;
    const pos = us.map((_, i) => ({ x: W / 2 + (i - 4) * Math.min(58, W / 9.6), y: 236 + (i % 2 ? -14 : 0) }));
    const sfx = {
      win: ['try', 'roar'],
      loss: ['bad', o.home ? 'groan' : 'roar'],
      out: ['sad', 'groan'],
      runner: ['sad', 'roar'],
      draw: ['good', ''],
      champ: ['try', 'roar']
    }[o.type];
    FL.sound.play(sfx[0]);
    if (sfx[1]) FL.sound.fan(sfx[1], 1, 0.15);
    const ground = (dark) => {
      const m = big || near || o.type === 'win' ? 1 + (Math.floor(t * 4.2) % 2) : Math.floor(t * 2) % 2 && !sad ? 1 : 0;
      x.drawImage(stands[m], 0, 0);
      for (let i = 0; i < 6; i++) {
        x.fillStyle = i % 2 ? '#3FA34A' : '#4BB457';
        x.fillRect(0, FLOOR + i * i * 3.6, W, H);
      }
      x.fillStyle = '#E6F8E2';
      x.fillRect(0, FLOOR + 6, W, 2);
      if (dark) {
        x.fillStyle = `rgba(14,18,48,${dark})`;
        x.fillRect(0, 0, W, H);
      }
    };
    const beams = () => {
      for (const [a, w, s] of [
        [0.12, 60, 0.7],
        [0.5, 74, -0.5],
        [0.88, 60, 0.6]
      ]) {
        const c = W * a + Math.sin(t * s) * 34;
        x.fillStyle = 'rgba(255,240,170,.13)';
        x.beginPath();
        x.moveTo(W * a - 5, 0);
        x.lineTo(W * a + 5, 0);
        x.lineTo(c + w, H);
        x.lineTo(c - w, H);
        x.fill();
      }
    };
    const hop = (i, v = 7) => Math.abs(Math.sin(t * v + i * 1.3)),
      prize = o.prize === 'shield' ? shield : cup;
    const frame = () => {
      x.clearRect(0, 0, W, H);
      if (o.type === 'win' || o.type === 'draw') {
        ground(0);
        const run = Math.min(1, t / 0.75);
        if (o.type === 'win')
          us.forEach((s, i) => {
            const q = pos[i],
              side = i < 4.5 ? -1 : 1,
              X = q.x + side * (1 - run) * 260,
              j = run < 1 ? 0 : hop(i) * 16;
            shade(X, q.y);
            put(s, run < 1 ? 'frun' + (Math.floor(t * 14 + i) % 8) : j > 5 ? 'fup' : 'fidle', X, q.y - j);
          });
        else
          [...us.slice(0, 4), ...them].forEach((s, i) => {
            const l = i < 4,
              k = l ? 3 - i : i - 4,
              X = W / 2 + (l ? -1 : 1) * (34 + k * 58 + (1 - run) * 160);
            shade(X, 236);
            put(
              s,
              run < 1 ? 'frun' + (Math.floor(t * 9 + i) % 8) : 'fidle',
              X,
              236 + (Math.floor(t * 2 + i * 0.4) % 2 && run >= 1 ? 1 : 0)
            );
          });
      } else if (o.type === 'loss' || o.type === 'out') {
        ground(0.42);
        them.forEach((s, i) => {
          const X = W / 2 + (i - 2) * 34,
            j = hop(i, 8) * 8;
          shade(X, 166, 1);
          put(s, j > 3 ? 'fup' : 'fidle', X, 166 - j, 1);
        });
        x.fillStyle = 'rgba(14,18,48,.3)';
        x.fillRect(0, 0, W, H);
        us.forEach((s, i) => {
          const q = pos[i],
            down = i % 4 === 2;
          shade(q.x, q.y);
          put(s, down ? 'fcrouch' : 'fsad', q.x, q.y + (Math.floor(t * 1.4 + i * 0.37) % 2 && !down ? 2 : 0));
        });
      } else if (near) {
        ground(0.3);
        beams();
        const c = W / 2,
          up = Math.min(1, t / 0.5);
        x.fillStyle = '#14121C';
        x.fillRect(c - 78, 168, 156, 14);
        x.fillStyle = css(kit[1].t);
        x.fillRect(c - 76, 170, 152, 4);
        x.fillStyle = css(kit[1].j);
        x.fillRect(c - 76, 174, 152, 8);
        them.forEach((s, i) => {
          const mid = i === 2,
            X = c + (i - 2) * 32,
            j = mid ? 0 : hop(i, 8) * 9;
          put(s, mid || j > 3 ? 'fup' : 'fidle', X, 169 - j, 1);
        });
        x.save();
        x.translate(c, 134 - up * 2);
        x.scale(0.75, 0.75);
        prize(x, 0, 0);
        x.restore();
        x.fillStyle = 'rgba(14,18,48,.34)';
        x.fillRect(0, 0, W, H);
        us.slice(0, 8).forEach((s, i) => {
          const l = i < 4,
            k = l ? i : 7 - i,
            X = l ? 40 + k * 50 : W - 40 - k * 50,
            Y = 240 - (k % 2) * 12,
            down = k % 3 === 2;
          shade(X, Y);
          put(s, down ? 'fcrouch' : 'fsad', X, Y + (Math.floor(t * 1.3 + i * 0.4) % 2 && !down ? 2 : 0));
        });
      } else {
        ground(0.36);
        beams();
        const c = W / 2,
          base = 224,
          run = Math.min(1, t / 1.05),
          k = t < 1.5 ? 0 : Math.min(1, (t - 1.5) / 0.32);
        lift = k < 1 ? k * k * 1.12 : 1 + Math.sin(t * 4) * 0.02;
        x.fillStyle = '#14121C';
        x.fillRect(c - 122, base - 2, 244, 40);
        x.fillStyle = css(kit[0].t);
        x.fillRect(c - 119, base + 1, 238, 6);
        x.fillStyle = css(kit[0].j);
        x.fillRect(c - 119, base + 7, 238, 32);
        x.fillStyle = 'rgba(255,255,255,.14)';
        for (let i = 0; i < 6; i++) x.fillRect(c - 112 + i * 40, base + 12, 24, 20);
        if (lift > 0.9) {
          x.save();
          x.translate(c, 122);
          x.rotate(t * 0.35);
          for (let i = 0; i < 12; i++) {
            x.rotate(Math.PI / 6);
            x.fillStyle = i % 2 ? 'rgba(255,226,122,.3)' : 'rgba(255,255,255,.16)';
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(-13, -150);
            x.lineTo(13, -150);
            x.fill();
          }
          x.restore();
        }
        const cap = o.capI ?? o.us.men.findIndex((d) => d === o.captain),
          C = cap < 0 ? 0 : cap,
          rest = us.filter((_, i) => i !== C);
        rest.forEach((s, i) => {
          const l = i < 4,
            n = l ? 4 - i : i - 3,
            on = n <= 1,
            X0 = c + (l ? -1 : 1) * (on ? 78 : 148 + ((n - 2) * (W / 2 - 180)) / 2),
            X = X0 + (l ? -1 : 1) * (1 - run) * 280,
            Y = on ? base + 2 : 246 - (n % 2) * 10,
            j = run < 1 || lift < 0.5 ? 0 : hop(i, 7.5) * 18;
          if (!on) shade(X, Y);
          put(s, run < 1 ? 'frun' + (Math.floor(t * 14 + i) % 8) : j > 6 ? 'fup' : 'fidle', X, Y - j);
        });
        const j = lift > 0.95 ? hop(0, 5) * 7 : 0;
        put(us[C], t < 1.12 ? 'fidle' : lift < 0.25 ? 'fcrouch' : 'fup', c, base + 2 - j);
        prize(x, c, R(base - 2 - lift * 74 - j));
        if (lift > 0.95 && Math.floor(t * 3) % 2) {
          x.fillStyle = '#fff';
          const g = [
              [-16, -34],
              [14, -22],
              [0, -44]
            ][Math.floor(t * 1.5) % 3],
            X = c + g[0],
            Y = R(base - 74 - j) + g[1] + 8;
          x.fillRect(X - 5, Y, 11, 1);
          x.fillRect(X, Y - 5, 1, 11);
          x.fillRect(X - 1, Y - 1, 3, 3);
        }
      }
      for (const b of bits) {
        x.fillStyle = b.c;
        if (b.rain) x.fillRect(R(b.x), R(b.y), 1, 7);
        else x.fillRect(R(b.x), R(b.y), Math.sin(b.l * 9 + b.x) > 0 || b.s < 3 ? b.s : 1, b.s);
      }
      if (S.opt.flash === 'On') {
        for (const f of flashes) {
          const r = f.t < 0.06 ? 4 : 2;
          x.fillStyle = '#fff';
          x.fillRect(f.x - r - 1, f.y, r * 2 + 3, 1);
          x.fillRect(f.x, f.y - r - 1, 1, r * 2 + 3);
          x.fillRect(f.x - 1, f.y - 1, 3, 3);
        }
        if (big && t > 1.8 && t < 1.95) {
          x.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - 1.8) / 0.15)})`;
          x.fillRect(0, 0, W, H);
        }
      }
    };
    const live = (dt) => {
      bits = bits.filter((b) => {
        b.l -= dt;
        b.vy += b.g * dt;
        const k = Math.exp(-dt * b.d);
        b.vx *= k;
        if (!b.rain) b.vy *= k;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        return b.l > 0 && b.y < H + 8;
      });
      for (let i = flashes.length; i--;) if ((flashes[i].t += dt) > 0.13) flashes.splice(i, 1);
      const many = big ? 9 : near ? 5 : o.type === 'win' ? 4 : 0;
      if (many && Math.random() < dt * many) flashes.push({ t: 0, x: R(rnd(0, W)), y: R(rnd(6, FLOOR - 24)) });
      if (sad && !near && Math.random() < dt * 90)
        add({ rain: 1, x: rnd(0, W + 30), y: -8, vx: -36, vy: 330, g: 0, d: 0, c: 'rgba(170,200,255,.5)', s: 1, l: 1.2 });
      const drift = (k, r, a = 0, b = W) => {
        if (Math.random() < dt * r)
          add({
            x: rnd(a, b),
            y: -4,
            vx: rnd(-14, 14),
            vy: rnd(24, 50),
            g: 14,
            c: cols(k)[Math.floor(rnd(0, 4))],
            s: Math.random() < 0.6 ? 3 : 2,
            l: 6,
            d: 0.4
          });
      };
      if (o.type === 'win' && t > 0.7) {
        drift(kit[0], 34);
        if (!fired) {
          fired = 1;
          shots(kit[0], 0, 1);
          shots(kit[0], W, -1);
        }
      }
      if (near) drift(kit[1], 20, W * 0.28, W * 0.72);
      if (big && t > 1.8) {
        drift(kit[0], 46);
        if (!fired) {
          fired = 1;
          shots(kit[0], 0, 1);
          shots(kit[0], W, -1);
          FL.sound.play('champ');
          FL.sound.fan('roar', 1.3);
          el.classList.add('in');
        }
        if (t > next) {
          next = t + rnd(0.45, 0.95);
          burst(kit[0]);
          if (Math.random() < 0.3) FL.sound.fan('roar', 0.9);
        }
        if (t > 6 && fired < 2) {
          fired = 2;
          shots(kit[0], 0, 1);
          shots(kit[0], W, -1);
        }
      }
      FL.sound.crowd(big ? (t > 1.6 ? 1.3 : 0.5) : o.type === 'win' ? 0.9 : near ? 0.7 : 0.2, 0.3);
    };
    const finish = () => {
      if (!el) return;
      stop();
      done();
    };
    const ready = big ? 2.4 : 0.5;
    if (!big) el.classList.add('in');
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (t >= ready || calm) finish();
    });
    if (calm) {
      el.classList.add('in', 'ok');
      frame();
      return;
    }
    const tick = (now) => {
      if (!el) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      t += dt;
      live(dt);
      frame();
      if (t > Math.max(ready, 1)) el.classList.add('ok');
      if (AUTO[o.type] && t > AUTO[o.type]) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    if (el) {
      el.remove();
      el = null;
      FL.sound.crowd(0);
    }
  };
  FL.scene = { play, stop };
})();
